# CASA-MODELO DA FAVELA ("hero house") — 2026-11-01
# Base: a casa do jogo favela-n4-v17 (3 pisos de tijolo, volumes divididos, laje com caixas d'água).
# Mantém a LINGUAGEM do jogo (as mesmas texturas, desenhadas pelo jogo e gravadas por ferramentas/exportar-texturas.js;
# andar de 3 m; lote de ~9,7 m; janelas do atlas) e melhora proporções, leitura dos pisos, silhueta e detalhes.
# Tudo vem de PARÂMETROS (dicionário P): mudar um número = uma variante nova. É isto que o OpenCode vai escalar.
#
# Uso:  blender -b -P ferramentas/blender/casa_modelo.py -- saida.glb [previa.png] [variante]
#   ou: python ferramentas/blender/casa_modelo.py saida.glb [previa.png] [variante]   (pacote bpy 4.2)
#   variante: base (padrão) | baixa | rebocada | sem_escada   (ver VARIANTES no fim)
import bpy, bmesh, math, os, random, sys
import numpy as np

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
SAIDA = args[0] if args else 'casa_modelo.glb'
PREVIA = args[1] if len(args) > 1 and args[1] != '-' else None
VARIANTE = args[2] if len(args) > 2 else 'base'
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'texturas')

ANDAR = 3.0          # = ANDAR3D 0,3 do jogo (1 unidade = 10 m)
REP_ATLAS = 5.0      # largura de uma repetição do atlas da fachada (JANELA3D × 2 = 0,5 no jogo)
LINHAS_ATLAS = 4     # 0 janela com grade · 1 veneziana · 2 quase cega · 3 térreo com portão

# ---------------- parâmetros da casa-base ----------------
P = dict(
    semente=17,
    # volume A (frente-esquerda, o "corpo" da casa): 3 pisos, o último recuado (sobra terraço com varal e bandeira)
    A=dict(x0=-4.7, x1=0.25, y0=-4.7, y1=1.1, andares=3, recuo_ultimo=1.6, acab=['tijolo', 'tijolo', 'tijolo']),
    # volume B (frente-direita, mais recuado): térreo rebocado (a parte "antiga"), 1.º andar no tijolo (a ampliação)
    B=dict(x0=0.35, x1=3.85, y0=-4.15, y1=1.1, andares=2, acab=['reboco', 'tijolo']),
    # volume C (fundo, colado no barranco): 2 pisos, telha de fibrocimento em meia-água caindo para trás
    C=dict(x0=-4.7, x1=4.7, y0=1.1, y1=4.7, andares=2, acab=['tijolo', 'tijolo']),
    varanda=True,          # varanda de laje com grade no 1.º andar do volume A
    escada=True,           # escada externa de concreto ao lado do volume B, até à laje dele
    inacabado=True,        # 2.º andar do B começado: 3 fiadas de bloco + ferros de espera
    caixas=2,              # caixas d'água na laje do B (sobre base de concreto)
    varal=True, bandeira='flamengo', pixo='pixo_flamengo_0',
    tijolo='#d9c0b0', reboco='#b0a898', laje='#9d978c', concreto='#c9c5bb',
)
VARIANTES = {
    'base': {},
    'baixa': dict(A=dict(P['A'], andares=2, acab=['tijolo', 'tijolo']), B=dict(P['B'], andares=1, acab=['reboco']), inacabado=False),
    'rebocada': dict(A=dict(P['A'], acab=['reboco', 'reboco', 'tijolo']), B=dict(P['B'], acab=['reboco', 'reboco']), reboco='#d2ad55'),
    'sem_escada': dict(escada=False, varanda=False, bandeira='vasco', pixo='pixo_vasco_0', caixas=1),
}
P.update(VARIANTES[VARIANTE])
random.seed(P['semente'])


def hex2lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


# ---------------- materiais (as texturas do jogo, com a cor do jogo já "pintada" na imagem) ----------------
def imagem(nome, cor=None, novo=None):
    img = bpy.data.images.load(os.path.join(TEX, nome + '.png'))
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


def material(nome, img=None, cor=None, rugosidade=0.9, alfa=False, cores_vertice=False):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rugosidade
    if img:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img
        if img.name.startswith(('favela', 'laje', 'amianto', 'concreto')): t.extension = 'REPEAT'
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
def mats():
    MATS['tijolo'] = material('tijolo', imagem('favelaTijolo', P['tijolo'], 'favelaTijolo_cor'))
    MATS['reboco'] = material('reboco', imagem('favelaReboco', P['reboco'], 'favelaReboco_cor'))
    MATS['laje'] = material('laje', imagem('laje', P['laje'], 'laje_cor'))
    MATS['concreto'] = material('concreto', imagem('laje', P['concreto'], 'concreto_cor'))
    MATS['amianto'] = material('amianto', imagem('amianto'))
    MATS['cores'] = material('cores', cores_vertice=True, rugosidade=0.7)   # caixa d'água, ferro, roupa, ar-condicionado: 1 material só
    if P['bandeira']: MATS['bandeira'] = material('bandeira', imagem('bandeira_' + P['bandeira']), rugosidade=0.8)
    if P['pixo']: MATS['pixo'] = material('pixo', imagem(P['pixo']), alfa=True)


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


CINZA_FERRO = tuple(hex2lin('#3a3633'))
AZUL_CAIXA = tuple(hex2lin('#1f6fc5'))
AZUL_TAMPA = tuple(hex2lin('#2b7fd6'))
ROUPAS = [tuple(hex2lin(c)) for c in ('#c8102e', '#f2f2f2', '#1e5bb8', '#f2c94c', '#2e7d32', '#111111')]


def volume(c, V, nome, frente_desloc):
    """Um volume de casa: andares de parede com o atlas, borda de laje saliente em cada piso, pilares de concreto nas quinas."""
    x0, x1, y0, y1 = V['x0'], V['x1'], V['y0'], V['y1']
    topo = None
    for i in range(V['andares']):
        z = i * ANDAR
        ult = i == V['andares'] - 1
        # recuo do último andar (sobra terraço na frente): a casa "cresceu" depois
        yy0 = y0 + (V.get('recuo_ultimo', 0) if ult and V['andares'] > 1 else 0)
        # cada andar sai um pouco torto em relação ao de baixo (autoconstrução): ±4 cm
        dx = random.uniform(-0.04, 0.04) if i else 0
        X0, X1 = x0 + dx, x1 + dx
        mat = V['acab'][i] if i < len(V['acab']) else V['acab'][-1]
        # linha do atlas por lado: frente (−y) e lado de baixo (+x) com janelas; fundo (+y) e −x quase cegos
        frente = 3 if i == 0 else random.choice([0, 0, 1])
        lado = 0 if i else random.choice([0, 2])
        c.parede((X0, yy0), (X1, yy0), z, mat, frente, frente_desloc + i * 0.13)          # −y
        c.parede((X1, yy0), (X1, y1), z, mat, lado, 0.2 + i * 0.31)                       # +x
        c.parede((X1, y1), (X0, y1), z, mat, 2, 0.1)                                       # +y
        c.parede((X0, y1), (X0, yy0), z, mat, 2, 0.4)                                      # −x
        # borda da laje: faixa de concreto saliente (8 cm) que marca cada piso (o que mais faltava na leitura dos andares)
        c.caixa(X0 - 0.08, X1 + 0.08, yy0 - 0.08, y1 + 0.08, z + ANDAR - 0.18, z + ANDAR, 'laje', escala_uv=1.5,
                faces=['-y', '+y', '-x', '+x', 'baixo'] + (['cima'] if ult else []))   # o topo só no último (é a laje de cobertura)
        # pilares de concreto aparente nas quinas, nos andares de tijolo (a estrutura que segura a laje)
        if mat == 'tijolo':
            for px in (X0, X1):
                for py in (yy0, y1):
                    c.caixa(px - 0.13, px + 0.13, py - 0.13, py + 0.13, z, z + ANDAR - 0.18, 'concreto', escala_uv=1.0,
                            faces=['-y', '+y', '-x', '+x'])
        topo = (X0, X1, yy0, y1, z + ANDAR)
        # terraço que sobra na frente do andar recuado: laje + mureta baixa de tijolo cru
        if ult and V.get('recuo_ultimo') and V['andares'] > 1:
            c.caixa(X0 - 0.08, X1 + 0.08, y0 - 0.08, yy0, z - 0.02, z, 'laje', escala_uv=1.5, faces=['cima'])
            for (a, b) in (((X0, y0), (X1, y0)), ((X1, y0), (X1, yy0)), ((X0, yy0), (X0, y0))):
                c.muro(a, b, z, 0.9)
    return topo


def caixa_dagua(c, x, y, z):
    c.caixa(x - 0.65, x + 0.65, y - 0.65, y + 0.65, z, z + 0.25, 'concreto')             # base de concreto (integrada à laje)
    c.cilindro(x, y, z + 0.25, 0.55, 0.85, AZUL_CAIXA)
    c.cilindro(x, y, z + 1.10, 0.6, 0.08, AZUL_TAMPA)


def ferros(c, x, y, z, h=1.1):
    for k in range(4):
        c.caixa(x + (k % 2) * 0.08 - 0.04, x + (k % 2) * 0.08 - 0.02, y + (k // 2) * 0.08 - 0.04, y + (k // 2) * 0.08 - 0.02,
                z, z + h + random.uniform(-0.2, 0.2), 'cores', CINZA_FERRO, faces=['-y', '+y', '-x', '+x'])


def casa():
    c = Casa()
    A, B, C = P['A'], P['B'], P['C']
    tA = volume(c, A, 'A', 0.05)
    tB = volume(c, B, 'B', 0.62)
    tC = volume(c, C, 'C', 0.3)
    # C: telha de fibrocimento em meia-água por cima da laje, caindo para trás (silhueta: nem tudo é caixa)
    X0, X1, Y0, Y1, Z = tC
    alto, baixo = Z + 0.9, Z + 0.35
    vs = [(X0 - 0.3, Y0 - 0.1, alto), (X1 + 0.3, Y0 - 0.1, alto), (X1 + 0.3, Y1 + 0.45, baixo), (X0 - 0.3, Y1 + 0.45, baixo)]
    c.quad(vs, [(0, 0), (X1 - X0, 0), (X1 - X0, 2.4), (0, 2.4)], 'amianto')
    c.quad([(x, y, z - 0.03) for (x, y, z) in vs[::-1]], [(0, 0), (0, 2.4), (X1 - X0, 2.4), (X1 - X0, 0)], 'amianto')   # por baixo, 3 cm abaixo
    for x in (X0 + 0.3, (X0 + X1) / 2, X1 - 0.3):                                            # pontaletes de madeira
        c.caixa(x - 0.06, x + 0.06, Y0 + 0.1, Y0 + 0.22, Z, alto - 0.03, 'cores', tuple(hex2lin('#6b5440')))
    # pedras/tijolos em cima da telha (para o vento não levar)
    for k in range(4):
        x, y = random.uniform(X0 + 0.5, X1 - 0.5), random.uniform(Y0 + 0.5, Y1 - 0.5)
        zt = alto + (baixo - alto) * (y - Y0 + 0.1) / (Y1 - Y0 + 0.55)
        c.caixa(x - 0.18, x + 0.18, y - 0.1, y + 0.1, zt, zt + 0.12, 'concreto')

    # B: laje com caixas d'água, ferros de espera e o 2.º andar só começado (3 fiadas de bloco)
    X0, X1, Y0, Y1, Z = tB
    for k in range(P['caixas']):
        caixa_dagua(c, X1 - 0.9 - k * 1.45, Y1 - 1.0, Z)
    for (x, y) in ((X0 + 0.15, Y0 + 0.15), (X1 - 0.15, Y0 + 0.15), (X0 + 0.15, Y1 - 0.15)):
        ferros(c, x, y, Z)
    if P['inacabado']:
        c.muro((X0 + 0.04, Y0 + 0.04), (X0 + 2.0, Y0 + 0.04), Z, 0.6)
        c.muro((X0 + 0.04, Y1 - 0.04), (X0 + 0.04, Y0 + 0.04), Z, 0.9)

    # A: terraço do andar recuado com varal, bandeira no mastro, e uma "marquise" de fibrocimento no último piso
    X0, X1, Y0, Y1, Z = tA
    zt = (A['andares'] - 1) * ANDAR
    yt = A['y0'] + A['recuo_ultimo'] * 0.5
    if P['varal']:
        for x in (X0 + 0.35, X1 - 0.35):
            c.caixa(x - 0.03, x + 0.03, yt - 0.03, yt + 0.03, zt, zt + 1.8, 'cores', CINZA_FERRO)
        c.caixa(X0 + 0.35, X1 - 0.35, yt - 0.01, yt + 0.01, zt + 1.77, zt + 1.8, 'cores', CINZA_FERRO)
        x = X0 + 0.6
        while x < X1 - 0.9:
            w = random.uniform(0.35, 0.6); h = random.uniform(0.45, 0.8)
            cor = random.choice(ROUPAS)
            c.caixa(x, x + w, yt - 0.015, yt + 0.015, zt + 1.77 - h, zt + 1.77, 'cores', cor)
            x += w + random.uniform(0.08, 0.25)
    if P['bandeira']:
        mx, my = X1 - 0.3, A['y0'] + 0.25
        c.caixa(mx - 0.03, mx + 0.03, my - 0.03, my + 0.03, zt + 0.9, zt + 4.2, 'cores', CINZA_FERRO)
        vs = [(mx, my, zt + 3.2), (mx + 1.6, my, zt + 3.2), (mx + 1.6, my, zt + 4.2), (mx, my, zt + 4.2)]
        c.quad(vs, [(0, 0), (1, 0), (1, 1), (0, 1)], 'bandeira')
        c.quad([(x, y + 0.02, z) for (x, y, z) in vs[::-1]], [(0, 1), (1, 1), (1, 0), (0, 0)], 'bandeira')   # verso, 2 cm atrás
    # ar-condicionado de caixa no lado do volume A
    c.caixa(X0 - 0.45, X0, -2.6, -1.9, ANDAR + 1.9, ANDAR + 2.4, 'cores', tuple(hex2lin('#e2e0da')))

    # varanda de laje no 1.º andar do A (com porta: linha 3 do atlas na frente desse andar) e grade de ferro simples
    if P['varanda'] and A['andares'] >= 3:   # (com 2 pisos o 1.º andar já é o recuado: não cabe varanda)
        y0 = A['y0']
        c.parede((A['x0'] + 0.02, y0 - 0.005), (A['x1'] - 0.02, y0 - 0.005), ANDAR, 'tijolo', 3, 0.05)
        c.caixa(A['x0'] + 0.4, A['x1'] - 0.4, y0 - 1.1, y0, ANDAR - 0.05, ANDAR + 0.1, 'laje', escala_uv=1.2)
        xs0, xs1 = A['x0'] + 0.4, A['x1'] - 0.4
        c.caixa(xs0, xs1, y0 - 1.1, y0 - 1.05, ANDAR + 1.0, ANDAR + 1.05, 'cores', CINZA_FERRO)
        for (a, b) in (((xs0, y0 - 1.1), (xs0, y0)), ((xs1, y0 - 1.1), (xs1, y0))):
            c.caixa(a[0] - 0.025, a[0] + 0.025, y0 - 1.1, y0, ANDAR + 1.0, ANDAR + 1.05, 'cores', CINZA_FERRO)
        n = int((xs1 - xs0) / 0.25)
        for k in range(n + 1):
            x = xs0 + k * (xs1 - xs0) / n
            c.caixa(x - 0.015, x + 0.015, y0 - 1.09, y0 - 1.06, ANDAR + 0.1, ANDAR + 1.0, 'cores', CINZA_FERRO)
        for x in (xs0 + 0.2, xs1 - 0.2):                                                       # mão-francesa de concreto
            c.caixa(x - 0.08, x + 0.08, y0 - 0.5, y0, ANDAR - 0.5, ANDAR - 0.05, 'concreto')

    # escada externa de concreto ao lado do B até à laje dele (só o lado de fora; a parede do B fecha o outro lado)
    if P['escada']:
        xe0, xe1 = B['x1'] + 0.1, B['x1'] + 0.95
        degraus = 15
        y_ini, y_fim = B['y0'] + 0.1, B['y1'] - 0.3
        passo, alt = (y_fim - y_ini) / degraus, (B['andares'] * ANDAR) / degraus
        for k in range(degraus):                                     # degraus soltos sobre uma laje inclinada (não um bloco maciço)
            y = y_fim - (k + 1) * passo
            c.caixa(xe0, xe1, y, y + passo + 0.01, k * alt, (k + 1) * alt, 'concreto', escala_uv=1.0,
                    faces=['cima', '-y', '+x', '-x'])
        # laje inclinada por baixo dos degraus (de y_fim no chão até y_ini no topo), 15 cm de espessura
        zt = alt * degraus
        for (dz, ordem) in ((0.0, 1), (-0.15, -1)):
            vs = [(xe0, y_fim, dz), (xe1, y_fim, dz), (xe1, y_ini, zt - alt + dz), (xe0, y_ini, zt - alt + dz)]
            if ordem < 0: vs = vs[::-1]
            c.quad(vs, [(0, 0), (0.85, 0), (0.85, 4), (0, 4)], 'concreto')
        for xx, sinal in ((xe1, 1), (xe0, -1)):                         # lados da laje inclinada
            vs = [(xx, y_fim, -0.15), (xx, y_ini, zt - alt - 0.15), (xx, y_ini, zt - alt), (xx, y_fim, 0.0)]
            if sinal < 0: vs = vs[::-1]
            c.quad(vs, [(0, 0), (4, 0), (4, 0.1), (0, 0.1)], 'concreto')
        c.caixa(xe0, xe1, y_ini - 0.6, y_ini + 0.01, zt - 0.2, zt, 'concreto', faces=['cima', '-y', '+x', 'baixo'])   # patamar
        for k in range(0, degraus + 1, 5):                                                      # corrimão inclinado com montantes
            y = y_fim - k * passo
            c.caixa(xe1 - 0.05, xe1 - 0.01, y - 0.02, y + 0.02, k * alt, k * alt + 0.9, 'cores', CINZA_FERRO)
        for k in range(degraus):
            y = y_fim - (k + 1) * passo
            c.caixa(xe1 - 0.05, xe1 - 0.01, y, y + passo, (k + 1) * alt + 0.85, (k + 1) * alt + 0.9, 'cores', CINZA_FERRO)

    # pichação colada na parede rebocada do térreo do B (frente) e outra no fundo
    if P['pixo']:
        y = B['y0'] - 0.02
        vs = [(B['x0'] + 0.5, y, 0.5), (B['x0'] + 3.0, y, 0.5), (B['x0'] + 3.0, y, 1.45), (B['x0'] + 0.5, y, 1.45)]
        c.quad(vs, [(0, 0), (1, 0), (1, 1), (0, 1)], 'pixo')
        y = C['y1'] + 0.02
        vs = [(C['x1'] - 0.6, y, 1.6), (C['x1'] - 3.4, y, 1.6), (C['x1'] - 3.4, y, 2.6), (C['x1'] - 0.6, y, 2.6)]
        c.quad(vs, [(0, 0), (1, 0), (1, 1), (0, 1)], 'pixo')
    return c.objeto('casa_modelo_' + VARIANTE)


def previa(ob, caminho):
    cena = bpy.context.scene
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0))
    chao = bpy.context.active_object
    m = bpy.data.materials.new('chao'); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.32, 0.31, 0.29, 1)
    chao.data.materials.append(m)
    sol = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN'))
    sol.data.energy = 3.8; sol.rotation_euler = (math.radians(48), 0, math.radians(-35))
    cena.collection.objects.link(sol)
    cena.world = bpy.data.worlds.new('ceu'); cena.world.use_nodes = True
    cena.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.7, 0.85, 1)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cena.collection.objects.link(cam); cena.camera = cam
    cam.location = (17, -19, 14); cam.rotation_euler = (math.radians(62), 0, math.radians(42)); cam.data.lens = 40
    cena.render.engine = 'CYCLES'; cena.cycles.device = 'CPU'; cena.cycles.samples = 48
    cena.render.resolution_x, cena.render.resolution_y = 1200, 900
    cena.render.filepath = caminho
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(chao); bpy.data.objects.remove(sol); bpy.data.objects.remove(cam)


bpy.ops.wm.read_factory_settings(use_empty=True)
mats()
ob = casa()
tri = sum(len(p.vertices) - 2 for p in ob.data.polygons)
print('casa-modelo', VARIANTE, 'triângulos:', tri, 'materiais:', len(ob.data.materials))
if PREVIA:
    previa(ob, PREVIA)
bpy.ops.export_scene.gltf(filepath=SAIDA, export_format='GLB', export_vertex_color='MATERIAL', export_yup=True,
                          export_image_format='AUTO')
print('GLB gravado em', SAIDA)
