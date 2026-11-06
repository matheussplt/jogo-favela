# PEÇAS DAS CASAS DA FAVELA (2026-11-01) — o "kit" partilhado pela casa-modelo (casa_modelo.py) e pela
# biblioteca de casas (biblioteca_casas.py). Aqui ficam: as texturas/materiais do jogo, o construtor de malha (Casa)
# e as peças prontas (volume de andares, telha, caixa d'água, varal, bandeira, varanda, escada, esqueleto de obra...).
# Regra: uma peça nova entra AQUI, para todas as casas a poderem usar. Medidas em METROS (andar = 3 m, lote ≈ 9,7 m).
# Frente da casa = lado −Y (no jogo vira +z: virada para baixo do morro).
import bpy, bmesh, math, os, random
import numpy as np

TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'texturas')
ANDAR = 3.0          # = ANDAR3D 0,3 do jogo (1 unidade = 10 m)
REP_ATLAS = 5.0      # largura de uma repetição do atlas da fachada (JANELA3D × 2 = 0,5 no jogo)
LINHAS_ATLAS = 4     # 0 janela com grade · 1 veneziana · 2 quase cega · 3 térreo com portão
BANDA = 0.18         # altura da borda da laje (faixa de concreto que marca cada piso)


def hex2lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


CINZA_FERRO = tuple(hex2lin('#3a3633'))
AZUL_CAIXA = tuple(hex2lin('#1f6fc5'))
AZUL_TAMPA = tuple(hex2lin('#2b7fd6'))
MADEIRA = tuple(hex2lin('#6b5440'))
BRANCO_AC = tuple(hex2lin('#e2e0da'))
ROUPAS = [tuple(hex2lin(c)) for c in ('#c8102e', '#f2f2f2', '#1e5bb8', '#f2c94c', '#2e7d32', '#111111')]
# as paletas do jogo (js/modelos3d.js), para as casas novas não fugirem das cores que o jogo já usa
PINTADAS_FAVELA = ['#5a82ad', '#d2ad55', '#6a9666', '#c77e5c', '#b96a7e', '#8aaec4', '#d8c779', '#c9a08a']
CINZAS_FAVELA = ['#a29d93', '#9b968c', '#b0a898', '#8f8a82', '#b9b3a7']
CORES_LAJE = ['#a29f98', '#94918a', '#b1aea6', '#878580', '#9d978c', '#7c7a76', '#6a6966']


# ---------------- materiais (as texturas do jogo, com a cor do jogo já "pintada" na imagem) ----------------
def imagem(nome, cor=None, novo=None):
    img = bpy.data.images.load(os.path.join(TEX, nome + '.png'), check_existing=True)
    if cor:
        w, h = img.size
        px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)
        c = [int(cor[i:i + 2], 16) / 255 for i in (1, 3, 5)]   # multiplica em sRGB, como o "color" do material do jogo
        px[..., :3] *= c
        img2 = bpy.data.images.new(novo or nome + '_cor', w, h, alpha=True)
        img2.pixels[:] = px.ravel()
        img2.pack()
        return img2
    img.pack()
    return img


def material(nome, img=None, cor=None, rugosidade=0.9, alfa=False, cores_vertice=False, tinta=None):
    """tinta = cor que multiplica a textura (vai no GLB como baseColorFactor): assim TODAS as casas usam a MESMA imagem
    de tijolo/reboco/laje e o jogo só carrega cada textura uma vez (antes a cor ia "pintada" numa cópia da imagem)."""
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rugosidade
    if img:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img
        if img.name.startswith(('favela', 'laje', 'amianto', 'concreto', 'zinco')): t.extension = 'REPEAT'
        if tinta:
            mix = m.node_tree.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
            mix.inputs['Factor'].default_value = 1.0
            mix.inputs['B'].default_value = (*hex2lin(tinta), 1)
            m.node_tree.links.new(t.outputs['Color'], mix.inputs['A'])
            m.node_tree.links.new(mix.outputs['Result'], b.inputs['Base Color'])
        else:
            m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if alfa:
            m.node_tree.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
            m.blend_method = 'CLIP'; m.alpha_threshold = 0.5
    elif cores_vertice:
        a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
        m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color'])
    elif cor:
        b.inputs['Base Color'].default_value = (*hex2lin(cor), 1)
    return m


MATS = {}
def mats(P):
    """Os materiais de UMA casa. Só entram os que a casa usa (cada material = 1 chamada de desenho no jogo)."""
    MATS.clear()
    MATS['tijolo'] = material('tijolo', imagem('favelaTijolo'), tinta=P['tijolo'])
    MATS['reboco'] = material('reboco', imagem('favelaReboco'), tinta=P['reboco'])
    if P.get('pintada'): MATS['pintada'] = material('pintada', imagem('favelaReboco'), tinta=P['pintada'])
    if P.get('pintada2'): MATS['pintada2'] = material('pintada2', imagem('favelaReboco'), tinta=P['pintada2'])
    MATS['laje'] = material('laje', imagem('laje'), tinta=P['laje'])
    MATS['concreto'] = material('concreto', imagem('laje'), tinta=P['concreto'])
    if P.get('amianto', True): MATS['amianto'] = material('amianto', imagem('amianto'))
    if P.get('zinco'): MATS['zinco'] = material('zinco', imagem('zinco'))
    MATS['cores'] = material('cores', cores_vertice=True, rugosidade=0.7)   # caixa d'água, ferro, roupa, madeira: 1 material só
    if P.get('bandeira'): MATS['bandeira'] = material('bandeira', imagem('bandeira_' + P['bandeira']), rugosidade=0.8)
    if P.get('pixo'): MATS['pixo'] = material('pixo', imagem(P['pixo']), alfa=True)


# ---------------- construtor de malha: tudo numa malha só, com UV e cor por vértice ----------------
class Casa:
    def __init__(self):
        self.bm = bmesh.new()
        self.uv = self.bm.loops.layers.uv.new('UVMap')
        self.col = self.bm.loops.layers.color.new('Col')
        self.slots = list(MATS)

    def quad(self, vs, uvs, mat, cor=(1, 1, 1)):
        f = self.bm.faces.new([self.bm.verts.new(v) for v in vs])
        f.material_index = self.slots.index(mat)
        for l, uv in zip(f.loops, uvs):
            l[self.uv].uv = uv
            l[self.col] = (*cor, 1)
        return f

    def caixa(self, x0, x1, y0, y1, z0, z1, mat, cor=(1, 1, 1), escala_uv=1.0, faces='todas'):
        """Caixa com UV "pelo mundo" (textura repetida sem esticar): útil para laje, concreto, telha."""
        s = escala_uv
        F = {
            'baixo': ([(x0, y0, z0), (x0, y1, z0), (x1, y1, z0), (x1, y0, z0)], lambda v: (v[0] / s, v[1] / s)),
            'cima': ([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], lambda v: (v[0] / s, v[1] / s)),
            '-y': ([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], lambda v: (v[0] / s, v[2] / s)),
            '+y': ([(x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1)], lambda v: (-v[0] / s, v[2] / s)),
            '-x': ([(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)], lambda v: (-v[1] / s, v[2] / s)),
            '+x': ([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], lambda v: (v[1] / s, v[2] / s)),
        }
        for k, (vs, f) in F.items():
            if faces != 'todas' and k not in faces: continue
            self.quad(vs, [f(v) for v in vs], mat, cor)

    def parede(self, a, b, z0, mat, linha, desloc=0.0, altura=ANDAR):
        """Parede de UM andar com o atlas do jogo: a → b no chão (sentido anti-horário visto de cima = face para fora)."""
        if isinstance(linha, bool) or not isinstance(linha, int) or not 0 <= linha < LINHAS_ATLAS:
            raise TypeError(f'KIT: a linha do atlas da parede tem de ser UM número inteiro de 0 a {LINHAS_ATLAS - 1} '
                            f'(recebi {linha!r}). Em volume(), "frente" e "lado" são listas com UM número por piso (ex.: [3, 0, 0]); '
                            f'"fundo" e "lado_esq" aceitam um número ou uma lista assim; nunca listas dentro da lista.')
        (ax, ay), (bx, by) = a, b
        comp = math.hypot(bx - ax, by - ay)
        v0 = (LINHAS_ATLAS - 1 - linha) / LINHAS_ATLAS
        v1 = v0 + (altura / ANDAR) / LINHAS_ATLAS
        u0, u1 = desloc, desloc + comp / REP_ATLAS
        self.quad([(ax, ay, z0), (bx, by, z0), (bx, by, z0 + altura), (ax, ay, z0 + altura)],
                  [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], mat)

    def muro(self, a, b, z0, altura, mat='tijolo', esp=0.14, desloc=0.37):
        """Muro baixo de verdade (com espessura): face de fora, face de dentro e o topo de concreto."""
        (ax, ay), (bx, by) = a, b
        comp = math.hypot(bx - ax, by - ay)
        nx, ny = (by - ay) / comp, -(bx - ax) / comp          # normal para fora (à direita de a→b)
        ia, ib = (ax - nx * esp, ay - ny * esp), (bx - nx * esp, by - ny * esp)
        self.parede(a, b, z0, mat, 2, desloc, altura=altura)
        self.parede(ib, ia, z0, mat, 2, desloc + 0.2, altura=altura)
        zt = z0 + altura
        self.quad([(ax, ay, zt), (ia[0], ia[1], zt), (ib[0], ib[1], zt), (bx, by, zt)], [(0, 0), (0, 0.1), (comp / 1.5, 0.1), (comp / 1.5, 0)], 'concreto')

    def cilindro(self, cx, cy, z0, r, h, cor, lados=12, mat='cores'):
        vs0 = [(cx + r * math.cos(2 * math.pi * i / lados), cy + r * math.sin(2 * math.pi * i / lados)) for i in range(lados)]
        for i in range(lados):
            (x0, y0), (x1, y1) = vs0[i], vs0[(i + 1) % lados]
            self.quad([(x0, y0, z0), (x1, y1, z0), (x1, y1, z0 + h), (x0, y0, z0 + h)], [(0, 0)] * 4, mat, cor)
        f = self.bm.faces.new([self.bm.verts.new((x, y, z0 + h)) for x, y in vs0])
        f.material_index = self.slots.index(mat)
        for l in f.loops: l[self.col] = (*cor, 1)

    def objeto(self, nome):
        me = bpy.data.meshes.new(nome)
        self.bm.to_mesh(me); self.bm.free()
        for k in self.slots: me.materials.append(MATS[k])
        ob = bpy.data.objects.new(nome, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob


# ---------------- peças ----------------
def por_piso(v, i):
    """Aceita um número (vale para todos os pisos) ou uma lista com um número por piso."""
    return (v[i] if i < len(v) else v[-1]) if isinstance(v, (list, tuple)) else v


def volume(c, V, frente_desloc):
    """Um volume de casa: andares de parede com o atlas, borda de laje saliente em cada piso, pilares de concreto nas quinas.
    V: x0, x1, y0, y1, andares, acab (lista por piso: tijolo | reboco | pintada | pintada2)
    opcionais: recuo_ultimo (m, o último piso recua na frente e sobra terraço com mureta), piso0 (começa num andar de cima:
    balanço sobre pilotis), frente / lado (lista por piso: linha do atlas), torto (±m por piso, padrão 0,04),
    sem_terraco (não faz a mureta do terraço), aberto (último piso = ESQUELETO de obra: só pilares, viga e ferros)."""
    x0, x1, y0, y1 = V['x0'], V['x1'], V['y0'], V['y1']
    p0 = V.get('piso0', 0)
    torto = V.get('torto', 0.04)
    topo = None
    n = V['andares']
    if p0:   # laje de baixo do volume em balanço (vê-se de baixo)
        z = p0 * ANDAR
        c.caixa(x0 - 0.08, x1 + 0.08, y0 - 0.08, y1 + 0.08, z - BANDA, z, 'laje', escala_uv=1.5, faces=['-y', '+y', '-x', '+x', 'baixo'])
    for i in range(n):
        z = (p0 + i) * ANDAR
        ult = i == n - 1
        yy0 = y0 + (V.get('recuo_ultimo', 0) if ult and n > 1 else 0)
        dx = random.uniform(-torto, torto) if i else 0
        X0, X1 = x0 + dx, x1 + dx
        mat = V['acab'][i] if i < len(V['acab']) else V['acab'][-1]
        frente = V['frente'][i] if 'frente' in V else (3 if i == 0 and not p0 else random.choice([0, 0, 1]))
        lado = V['lado'][i] if 'lado' in V else (0 if i else random.choice([0, 2]))
        if ult and V.get('aberto'):
            esqueleto(c, X0, X1, yy0, y1, z)
            break
        c.parede((X0, yy0), (X1, yy0), z, mat, frente, frente_desloc + i * 0.13)          # −y (frente)
        c.parede((X1, yy0), (X1, y1), z, mat, lado, 0.2 + i * 0.31)                       # +x
        c.parede((X1, y1), (X0, y1), z, mat, por_piso(V.get('fundo', 2), i), 0.1)         # +y (fundo, quase cego)
        c.parede((X0, y1), (X0, yy0), z, mat, por_piso(V.get('lado_esq', 2), i), 0.4)     # −x
        c.caixa(X0 - 0.08, X1 + 0.08, yy0 - 0.08, y1 + 0.08, z + ANDAR - BANDA, z + ANDAR, 'laje', escala_uv=1.5,
                faces=['-y', '+y', '-x', '+x', 'baixo'] + (['cima'] if ult or (V.get('aberto') and i == n - 2) else []))   # o topo só na laje de cobertura
        if mat == 'tijolo':
            for px in (X0, X1):
                for py in (yy0, y1):
                    c.caixa(px - 0.13, px + 0.13, py - 0.13, py + 0.13, z, z + ANDAR - BANDA, 'concreto', escala_uv=1.0,
                            faces=['-y', '+y', '-x', '+x'])
        topo = (X0, X1, yy0, y1, z + ANDAR)
        if ult and V.get('recuo_ultimo') and n > 1:
            c.caixa(X0 - 0.08, X1 + 0.08, y0 - 0.08, yy0, z - 0.02, z, 'laje', escala_uv=1.5, faces=['cima'])
            if not V.get('sem_terraco'):
                for (a, b) in (((X0, y0), (X1, y0)), ((X1, y0), (X1, yy0)), ((X0, yy0), (X0, y0))):
                    c.muro(a, b, z, 0.9)
    return topo


def mureta(c, X0, X1, Y0, Y1, z, lados=('-y', '+x', '-x'), altura=0.9, mat='tijolo'):
    """Mureta em volta de uma laje/terraço (só nos lados pedidos), com espessura e topo de concreto."""
    L = {'-y': ((X0, Y0), (X1, Y0)), '+x': ((X1, Y0), (X1, Y1)), '+y': ((X1, Y1), (X0, Y1)), '-x': ((X0, Y1), (X0, Y0))}
    for k in lados:
        a, b = L[k]
        c.muro(a, b, z, altura, mat)


def esqueleto(c, x0, x1, y0, y1, z, altura=ANDAR):
    """Piso em obra: só pilares de concreto nas quinas e no meio, viga em volta e ferros de espera saindo dos pilares."""
    xs = [x0, (x0 + x1) / 2, x1] if x1 - x0 > 4.5 else [x0, x1]
    ys = [y0, (y0 + y1) / 2, y1] if y1 - y0 > 4.5 else [y0, y1]
    for px in xs:
        for py in ys:
            if px not in (x0, x1) and py not in (y0, y1): continue
            c.caixa(px - 0.13, px + 0.13, py - 0.13, py + 0.13, z, z + altura - 0.3, 'concreto', faces=['-y', '+y', '-x', '+x'])
            ferros(c, px - 0.04, py - 0.04, z + altura - 0.3, 0.7)
    for (a0, a1, b0, b1) in ((x0, x1, y0 - 0.13, y0 + 0.13), (x0, x1, y1 - 0.13, y1 + 0.13), (x0 - 0.13, x0 + 0.13, y0, y1), (x1 - 0.13, x1 + 0.13, y0, y1)):
        c.caixa(a0, a1, b0, b1, z + altura - 0.6, z + altura - 0.3, 'concreto', faces=['-y', '+y', '-x', '+x', 'baixo', 'cima'])
    # umas fiadas de bloco já levantadas num canto (a obra continua)
    c.muro((x0 + 0.13, y1), (x0 + 0.13 + (x1 - x0) * 0.45, y1), z, 0.8)


def caixa_dagua(c, x, y, z, r=0.55, h=0.85, base=0.25):
    if base: c.caixa(x - r - 0.1, x + r + 0.1, y - r - 0.1, y + r + 0.1, z, z + base, 'concreto')   # base de concreto (integrada à laje)
    c.cilindro(x, y, z + base, r, h, AZUL_CAIXA)
    c.cilindro(x, y, z + base + h, r + 0.05, 0.08, AZUL_TAMPA)


def caixa_no_suporte(c, x, y, z, altura=1.4, r=0.45):
    """Caixa d'água de casa baixa: em cima de um suporte de madeira (4 pés + estrado)."""
    for dx in (-r + 0.05, r - 0.05):
        for dy in (-r + 0.05, r - 0.05):
            c.caixa(x + dx - 0.05, x + dx + 0.05, y + dy - 0.05, y + dy + 0.05, z, z + altura, 'cores', MADEIRA, faces=['-y', '+y', '-x', '+x'])
    c.caixa(x - r - 0.05, x + r + 0.05, y - r - 0.05, y + r + 0.05, z + altura, z + altura + 0.08, 'cores', MADEIRA)
    caixa_dagua(c, x, y, z + altura + 0.08, r=r, h=0.7, base=0)


def ferros(c, x, y, z, h=1.1):
    for k in range(4):
        c.caixa(x + (k % 2) * 0.08 - 0.04, x + (k % 2) * 0.08 - 0.02, y + (k // 2) * 0.08 - 0.04, y + (k // 2) * 0.08 - 0.02,
                z, z + h + random.uniform(-0.2, 0.2), 'cores', CINZA_FERRO, faces=['-y', '+y', '-x', '+x'])


def _telha_ondulada(c, vs, mat, w, d, ondas, passo=0.3):
    """Topo da telha com ondas de verdade (cristas a descer o telhado), vértices ligados e sombreado suave."""
    (ax, ay, az), (bx_, by, bz), (cx, cy, cz), (dx, dy, dz) = vs
    n = max(2, int(round(math.hypot(bx_ - ax, by - ay) / (passo / 2))))
    linha = []
    for i in range(n + 1):
        f = i / n
        sobe = ondas if i % 2 == 0 else -ondas
        a = (ax + (bx_ - ax) * f, ay + (by - ay) * f, az + (bz - az) * f + sobe)
        b = (dx + (cx - dx) * f, dy + (cy - dy) * f, dz + (cz - dz) * f + sobe)
        linha.append((c.bm.verts.new(a), c.bm.verts.new(b), f))
    for (a0, b0, f0), (a1, b1, f1) in zip(linha, linha[1:]):
        fc = c.bm.faces.new([a0, a1, b1, b0])
        fc.material_index = c.slots.index(mat)
        fc.smooth = True
        for l, uv in zip(fc.loops, [(f0 * w, 0), (f1 * w, 0), (f1 * w, d), (f0 * w, d)]):
            l[c.uv].uv = uv
            l[c.col] = (1, 1, 1, 1)


def telha(c, X0, X1, Y0, Y1, Z, alto, baixo, mat='amianto', beiral=(0.3, 0.1, 0.45), pedras=4, cai='+y', pontaletes=True, ondas=0.0):
    """Telhado de meia-água (fibrocimento ou zinco) por cima de uma laje ou de paredes: cai para trás (+y) ou para a frente (−y).
    alto/baixo = altura (absoluta) das duas beiradas. Pedras/tijolos em cima para o vento não levar.
    ondas = altura da ondulação em metros (0 = liso; 0.05 = telha ondulada que se vê de longe, como na ref 16)."""
    bx, b0, b1 = beiral
    if cai == '+y':
        vs = [(X0 - bx, Y0 - b0, alto), (X1 + bx, Y0 - b0, alto), (X1 + bx, Y1 + b1, baixo), (X0 - bx, Y1 + b1, baixo)]
    else:
        vs = [(X0 - bx, Y0 - b1, baixo), (X1 + bx, Y0 - b1, baixo), (X1 + bx, Y1 + b0, alto), (X0 - bx, Y1 + b0, alto)]
    w, d = X1 - X0, (Y1 - Y0) * 0.48
    if ondas > 0:
        _telha_ondulada(c, vs, mat, w, d, min(float(ondas), 0.15))
    else:
        c.quad(vs, [(0, 0), (w, 0), (w, d), (0, d)], mat)
    c.quad([(x, y, z - 0.03) for (x, y, z) in vs[::-1]], [(0, 0), (0, d), (w, d), (w, 0)], mat)   # por baixo, 3 cm abaixo
    if pontaletes:
        yp = Y0 + 0.16 if cai == '+y' else Y1 - 0.16
        for x in (X0 + 0.3, (X0 + X1) / 2, X1 - 0.3):                                            # pontaletes de madeira
            c.caixa(x - 0.06, x + 0.06, yp - 0.06, yp + 0.06, Z, max(alto, baixo) - 0.03, 'cores', MADEIRA)
    for k in range(pedras):
        x, y = random.uniform(X0 + 0.5, X1 - 0.5), random.uniform(Y0 + 0.5, Y1 - 0.5)
        f = (y - Y0 + b0) / (Y1 - Y0 + b0 + b1)
        zt = alto + (baixo - alto) * f if cai == '+y' else baixo + (alto - baixo) * f
        c.caixa(x - 0.18, x + 0.18, y - 0.1, y + 0.1, zt, zt + 0.12, 'concreto')


def cobertura_leve(c, X0, X1, Y0, Y1, Z, h=2.3, mat='zinco', queda=0.35, ondas=0.0):
    """Área coberta na laje (churrasco, tanque): telha leve sobre canos de ferro, sem paredes."""
    for x in (X0, X1):
        for y in (Y0, Y1):
            c.caixa(x - 0.04, x + 0.04, y - 0.04, y + 0.04, Z, Z + h - (queda if y == Y1 else 0), 'cores', CINZA_FERRO, faces=['-y', '+y', '-x', '+x'])
    telha(c, X0, X1, Y0, Y1, Z, Z + h, Z + h - queda, mat=mat, beiral=(0.15, 0.15, 0.2), pedras=2, pontaletes=False, ondas=ondas)


def varal(c, xa, xb, y, z, altura=1.8):
    for x in (xa, xb):
        c.caixa(x - 0.03, x + 0.03, y - 0.03, y + 0.03, z, z + altura, 'cores', CINZA_FERRO)
    c.caixa(xa, xb, y - 0.01, y + 0.01, z + altura - 0.03, z + altura, 'cores', CINZA_FERRO)
    x = xa + 0.25
    while x < xb - 0.55:
        w = random.uniform(0.35, 0.6); h = random.uniform(0.45, 0.8)
        cor = random.choice(ROUPAS)
        c.caixa(x, x + w, y - 0.015, y + 0.015, z + altura - 0.03 - h, z + altura - 0.03, 'cores', cor)
        x += w + random.uniform(0.08, 0.25)


def bandeira(c, mx, my, zb, altura=3.3, larg=1.6):
    """Mastro + bandeira do clube (só cores e nome, nunca escudo)."""
    c.caixa(mx - 0.03, mx + 0.03, my - 0.03, my + 0.03, zb, zb + altura, 'cores', CINZA_FERRO)
    vs = [(mx, my, zb + altura - 1.0), (mx + larg, my, zb + altura - 1.0), (mx + larg, my, zb + altura), (mx, my, zb + altura)]
    c.quad(vs, [(0, 0), (1, 0), (1, 1), (0, 1)], 'bandeira')
    c.quad([(x, y + 0.02, z) for (x, y, z) in vs[::-1]], [(0, 1), (1, 1), (1, 0), (0, 0)], 'bandeira')   # verso, 2 cm atrás


def ar_condicionado(c, x, y, z, lado='-x'):
    if lado == '-x': c.caixa(x - 0.45, x, y - 0.35, y + 0.35, z, z + 0.5, 'cores', BRANCO_AC)
    elif lado == '+x': c.caixa(x, x + 0.45, y - 0.35, y + 0.35, z, z + 0.5, 'cores', BRANCO_AC)
    else: c.caixa(x - 0.35, x + 0.35, y - 0.45, y, z, z + 0.5, 'cores', BRANCO_AC)


def varanda(c, x0, x1, y0, z, mat='tijolo', prof=1.1, desloc=0.05, porta=True):
    """Varanda de laje na frente (−y) com grade de ferro e mão-francesa; a parede de trás ganha a porta (linha 3 do atlas)."""
    if porta: c.parede((x0 + 0.02, y0 - 0.005), (x1 - 0.02, y0 - 0.005), z, mat, 3, desloc)
    xs0, xs1 = x0 + 0.4, x1 - 0.4
    c.caixa(xs0, xs1, y0 - prof, y0, z - 0.05, z + 0.1, 'laje', escala_uv=1.2)
    c.caixa(xs0, xs1, y0 - prof, y0 - prof + 0.05, z + 1.0, z + 1.05, 'cores', CINZA_FERRO)
    for xx in (xs0, xs1):
        c.caixa(xx - 0.025, xx + 0.025, y0 - prof, y0, z + 1.0, z + 1.05, 'cores', CINZA_FERRO)
    n = max(1, int((xs1 - xs0) / 0.25))
    for k in range(n + 1):
        x = xs0 + k * (xs1 - xs0) / n
        c.caixa(x - 0.015, x + 0.015, y0 - prof + 0.01, y0 - prof + 0.04, z + 0.1, z + 1.0, 'cores', CINZA_FERRO)
    for x in (xs0 + 0.2, xs1 - 0.2):                                                       # mão-francesa de concreto
        c.caixa(x - 0.08, x + 0.08, y0 - prof * 0.45, y0, z - 0.5, z - 0.05, 'concreto')


def escada_externa(c, xe0, xe1, y_ini, y_fim, z_topo, degraus=15, z_base=0.0, corrimao='+x'):
    """Escada de concreto encostada numa parede, subindo de y_fim (chão) até y_ini (patamar em z_topo):
    degraus soltos sobre uma laje inclinada (não um bloco maciço), patamar e corrimão de ferro do lado de fora."""
    passo, alt = (y_fim - y_ini) / degraus, (z_topo - z_base) / degraus
    lado = xe1 if corrimao == '+x' else xe0
    sinal_faces = ['cima', '-y', '+x', '-x']
    for k in range(degraus):
        y = y_fim - (k + 1) * passo
        c.caixa(xe0, xe1, y, y + passo + 0.01, z_base + k * alt, z_base + (k + 1) * alt, 'concreto', escala_uv=1.0, faces=sinal_faces)
    zt = z_base + alt * degraus
    for (dz, ordem) in ((0.0, 1), (-0.15, -1)):
        vs = [(xe0, y_fim, z_base + dz), (xe1, y_fim, z_base + dz), (xe1, y_ini, zt - alt + dz), (xe0, y_ini, zt - alt + dz)]
        if ordem < 0: vs = vs[::-1]
        c.quad(vs, [(0, 0), (0.85, 0), (0.85, 4), (0, 4)], 'concreto')
    for xx, sinal in ((xe1, 1), (xe0, -1)):
        vs = [(xx, y_fim, z_base - 0.15), (xx, y_ini, zt - alt - 0.15), (xx, y_ini, zt - alt), (xx, y_fim, z_base)]
        if sinal < 0: vs = vs[::-1]
        c.quad(vs, [(0, 0), (4, 0), (4, 0.1), (0, 0.1)], 'concreto')
    c.caixa(xe0, xe1, y_ini - 0.6, y_ini + 0.01, zt - 0.2, zt, 'concreto', faces=['cima', '-y', '+x', 'baixo'])   # patamar
    m0, m1 = (lado - 0.05, lado - 0.01) if corrimao == '+x' else (lado + 0.01, lado + 0.05)
    for k in range(0, degraus + 1, 5):                                                      # corrimão inclinado com montantes
        y = y_fim - k * passo
        c.caixa(m0, m1, y - 0.02, y + 0.02, z_base + k * alt, z_base + k * alt + 0.9, 'cores', CINZA_FERRO)
    for k in range(degraus):
        y = y_fim - (k + 1) * passo
        c.caixa(m0, m1, y, y + passo, z_base + (k + 1) * alt + 0.85, z_base + (k + 1) * alt + 0.9, 'cores', CINZA_FERRO)


def pilotis(c, xs, ys, z0, z1, mat='concreto', r=0.12):
    """Pilares finos que seguram o balanço (comum quando o andar de cima avança sobre o beco)."""
    for x in xs:
        for y in ys:
            c.caixa(x - r, x + r, y - r, y + r, z0, z1, mat, faces=['-y', '+y', '-x', '+x'])


def churrasqueira(c, x, y, z):
    c.caixa(x - 0.45, x + 0.45, y - 0.3, y + 0.3, z, z + 1.0, 'tijolo', escala_uv=2.5)
    c.caixa(x - 0.18, x + 0.18, y - 0.12, y + 0.12, z + 1.0, z + 2.1, 'tijolo', escala_uv=2.5, faces=['-y', '+y', '-x', '+x'])


def pixo(c, x0, x1, y, z0, z1, sentido='-y'):
    """Pichação colada numa parede virada para −y (frente) ou +y (fundo), 2 cm à frente dela."""
    if sentido == '-y':
        vs = [(x0, y - 0.02, z0), (x1, y - 0.02, z0), (x1, y - 0.02, z1), (x0, y - 0.02, z1)]
    else:
        vs = [(x1, y + 0.02, z0), (x0, y + 0.02, z0), (x0, y + 0.02, z1), (x1, y + 0.02, z1)]
    c.quad(vs, [(0, 0), (1, 0), (1, 1), (0, 1)], 'pixo')


def tanque(c, x, y, z):
    """Tanque de lavar roupa no quintal/laje (cimento) com a torneira."""
    c.caixa(x - 0.35, x + 0.35, y - 0.3, y + 0.3, z, z + 0.85, 'concreto')
    c.caixa(x - 0.03, x + 0.03, y + 0.2, y + 0.26, z + 0.85, z + 1.1, 'cores', CINZA_FERRO)


def escada_lances(c, xe0, y_ini, y_fim, z_topo, z_base=0.0, larg=1.05, degraus=7, patamar=0.85):
    """Escada externa de PRÉDIO DE ALUGUEL: lances retos de concreto em ZIGUEZAGUE dentro de uma faixa estreita do lote
    (2 larguras em x), um patamar de meia-volta em cada ponta e corrimão de ferro no lado de fora. Sobe de z_base até z_topo
    em meias-voltas de 1,5 m (1 lance por meia-volta) — como a escada que serve cada andar alugado de uma casa de vila.
    y_ini = ponta do fundo, y_fim = ponta da frente; a escada ocupa xe0..xe0+2*larg em x."""
    n = max(2, int(round((z_topo - z_base) / (ANDAR / 2))))
    alt = (z_topo - z_base) / n
    yb, yf = y_ini + patamar, y_fim - patamar          # os patamares ficam nas duas pontas
    dc = (yf - yb) / degraus
    for i in range(n):
        x0 = xe0 + (larg if i % 2 else 0.0)
        x1 = x0 + larg
        z0 = z_base + i * alt
        d = -1 if i % 2 == 0 else 1                    # par: sobe para o fundo; ímpar: volta para a frente
        y_ini_l = yf if d < 0 else yb
        for k in range(degraus):
            ya = y_ini_l + d * k * dc
            yy0, yy1 = sorted((ya, ya + d * dc))
            c.caixa(x0, x1, yy0 - 0.01, yy1 + 0.01, z0 + k * alt / degraus, z0 + (k + 1) * alt / degraus, 'concreto',
                    escala_uv=1.0, faces=['cima', '-y', '+x', '-x'])
        # laje inclinada por baixo do lance (fecha o vão; é o que se vê de baixo)
        y_end = y_ini_l + d * (yf - yb)
        for vs in ([(x0, y_ini_l, z0 - 0.12), (x1, y_ini_l, z0 - 0.12), (x1, y_end, z0 + alt - 0.12), (x0, y_end, z0 + alt - 0.12)],
                   [(x0, y_end, z0 + alt - 0.12), (x1, y_end, z0 + alt - 0.12), (x1, y_ini_l, z0 - 0.12), (x0, y_ini_l, z0 - 0.12)]):
            c.quad(vs, [(0, 0), (1.2, 0), (1.2, 1), (0, 1)], 'concreto')
        # patamar de meia-volta na ponta (liga as duas faixas; fica na ponta da frente ou do fundo)
        yp = y_ini if d < 0 else yf
        c.caixa(xe0, xe0 + 2 * larg, yp, yp + patamar, z0 + alt - 0.18, z0 + alt, 'concreto', escala_uv=1.0,
                faces=['cima', '-y', '+y', '+x', '-x'])
        # corrimão: montantes de ferro + barra inclinada (quad fino, dos 2 lados)
        for k in range(0, degraus, 3):
            y = y_ini_l + d * k * dc
            c.caixa(x1 - 0.05, x1 - 0.01, min(y, y + 0.04), max(y, y + 0.04), z0 + k * alt / degraus,
                    z0 + k * alt / degraus + 0.9, 'cores', CINZA_FERRO, faces=['-y', '+y', '-x', '+x'])
        xr = x1 - 0.03
        for vs in ([(xr, y_ini_l, z0 + 0.9), (xr, y_end, z0 + alt + 0.9), (xr, y_end, z0 + alt + 0.94), (xr, y_ini_l, z0 + 0.94)],
                   [(xr, y_end, z0 + alt + 0.9), (xr, y_ini_l, z0 + 0.9), (xr, y_ini_l, z0 + 0.94), (xr, y_end, z0 + alt + 0.94)]):
            c.quad(vs, [(0, 0), (4, 0), (4, 0.1), (0, 0.1)], 'cores', CINZA_FERRO)


# ---------------- prévia e exportação ----------------
def luz_e_ceu(tarde=False):
    """tarde=True: sol baixo e alaranjado de fim de tarde (sombras compridas), céu quente; senão luz neutra de meio-dia."""
    cena = bpy.context.scene
    sol = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN'))
    cena.collection.objects.link(sol)
    cena.world = bpy.data.worlds.new('ceu'); cena.world.use_nodes = True
    fundo = cena.world.node_tree.nodes['Background']
    if tarde:
        sol.data.energy = 7.5; sol.data.color = (1.0, 0.66, 0.4); sol.data.angle = math.radians(1)
        sol.rotation_euler = (math.radians(74), 0, math.radians(-28))
        # céu azul de verdade (ref. IMG_1394): textura de céu física; a luz dela também clareia as sombras (enchimento)
        ceu = cena.world.node_tree.nodes.new('ShaderNodeTexSky'); ceu.sky_type = 'NISHITA'
        ceu.sun_elevation = math.radians(9); ceu.sun_rotation = math.radians(-28 + 180); ceu.sun_disc = False
        ceu.air_density = 1.0; ceu.dust_density = 1.0   # sol baixo e dourado com neblina ao longe (ref. 16)
        cena.world.node_tree.links.new(ceu.outputs['Color'], fundo.inputs['Color'])
        fundo.inputs['Strength'].default_value = 0.35
    else:
        sol.data.energy = 3.8; sol.rotation_euler = (math.radians(48), 0, math.radians(-35))
        fundo.inputs['Color'].default_value = (0.6, 0.7, 0.85, 1)
    return sol


def previa(caminho, cam_loc=(17, -19, 14), cam_rot=(62, 0, 42), lente=40, chao=60, res=(1200, 900), amostras=48, tarde=False):
    cena = bpy.context.scene
    bpy.ops.mesh.primitive_plane_add(size=chao, location=(0, 0, 0))
    pl = bpy.context.active_object
    m = bpy.data.materials.new('chao'); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.32, 0.31, 0.29, 1)
    pl.data.materials.append(m)
    sol = luz_e_ceu(tarde)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cena.collection.objects.link(cam); cena.camera = cam
    cam.location = cam_loc; cam.rotation_euler = tuple(math.radians(a) for a in cam_rot); cam.data.lens = lente
    cena.render.engine = 'CYCLES'; cena.cycles.device = 'CPU'; cena.cycles.samples = amostras
    cena.render.resolution_x, cena.render.resolution_y = res
    cena.render.filepath = caminho
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(pl); bpy.data.objects.remove(sol); bpy.data.objects.remove(cam)


def triangulos(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def exportar(caminho, so_selecionado=None):
    if so_selecionado is not None:
        for o in bpy.context.scene.objects: o.select_set(o == so_selecionado)
    bpy.ops.export_scene.gltf(filepath=caminho, export_format='GLB', export_vertex_color='MATERIAL', export_yup=True,
                              export_image_format='AUTO', use_selection=so_selecionado is not None)
