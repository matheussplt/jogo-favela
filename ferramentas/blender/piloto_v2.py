# PILOTO ARTE V2 — Morro Acima (2026-11-01)
# Script adaptado para direção artística V2.
# Gera uma casa-piloto com silhueta melhorada, materiais variados e detalhes urbanos selecionados.
# Baseado em casas_favela.py e casa_modelo.py, mas com direção V2 aplicada.
#
# Uso (sem abrir o Blender):
#   blender -b -P ferramentas/blender/piloto_v2.py -- saida/casa_piloto.glb [previa.png]
#   ou, com o pacote Python "bpy":  python ferramentas/blender/piloto_v2.py saida/casa_piloto.glb
#
# Escala: 1 unidade do jogo = 10 m (lote 0,97; andar 0,3).
# Este script NÃO usa bpy diretamente quando chamado sem pacote,
# mas pode ser executado com: blender -b -P ferramentas/blender/piloto_v2.py

import bpy, bmesh, math, random, sys
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
SAIDA = args[0] if args else 'casa_piloto.glb'
PREVIA = args[1] if len(args) > 1 else None

# --- Parâmetros da casa-piloto V2 ---
# Casa de 3 pisos com características artísticas V2:
# - Volume A (frente-esquerda): 3 pisos, último recuado criando terraço
# - Volume B (frente-direita): térreo com comércio/porta, 1.º andar recuado
# - Volume C (fundo): 2 pisos, ligado ao barranco
# - Materiais variados: tijolo, reboco, concreto, zinco
# - Detalhos selecionados: caixa-d'água, toldo, varal, ar-condicionado

ANDAR = 3.0           # metros (0,3 no jogo)
LOTE = 9.4            # metros (casa ocupa quase o lote de 0,97)

# Paleta V2 — cores harmônicas e quentes, coerentes com as referências
# Tijolo cerâmico aparente
TIJOLO_V2 = [(0.65, 0.32, 0.22), (0.72, 0.38, 0.26), (0.58, 0.34, 0.21)]
# Reboco bege e areia  
REBOCO_V2 = [(0.68, 0.65, 0.60), (0.78, 0.74, 0.70)]
# Branco ligeiramente envelhecido
BRANCO_V2 = (0.88, 0.82, 0.75)
# Cinza-concreto
CONCRETO_V2 = (0.52, 0.52, 0.50)
# Rosa queimado (accento)
ROSA_QUEIMADO = (0.75, 0.40, 0.48)
# Azul desbotado (accento)
AZUL_DESFATADO = (0.45, 0.55, 0.72)
# Verde-claro
VERDE_CLARO = (0.55, 0.68, 0.52)
# Terracota
TERRACOTA = (0.68, 0.42, 0.28)
# Amarelo suave
AMARELO_SUAVE = (0.85, 0.75, 0.35)

# Cores para diferentes partes da fachada
COR_TIJOLOS = TIJOLO_V2
COR_REBOCO = REBOCO_V2
COR_BRANCO = BRANCO_V2
COR_CONCRETO = CONCRETO_V2

# --- Classe de malha (igual ao original) ---
class MalhaV2:
    """Junta tudo numa bmesh só, com cor por face (sem textura = 1 material = 1 desenho por casa)."""
    def __init__(self):
        self.bm = bmesh.new()
        self.cor = self.bm.loops.layers.color.new('Col')

    def caixa(self, cx, cy, z0, w, d, h, cor, rot=0.0):
        r = bmesh.ops.create_cube(self.bm, size=1.0)
        vs = r['verts']
        c, s = math.cos(rot), math.sin(rot)
        for v in vs:
            x, y, z = v.co.x * w, v.co.y * d, (v.co.z + 0.5) * h
            v.co = Vector((cx + x * c - y * s, cy + x * s + y * c, z0 + z))
        self._pinta(vs, cor)

    def _pinta(self, vs, cor, var=0.03):
        faces = {f for v in vs for f in v.link_faces}
        for f in faces:
            k = 1 + random.uniform(-var, var)      # leve variação por face
            for l in f.loops:
                l[self.cor] = (min(1, cor[0] * k), min(1, cor[1] * k), min(1, cor[2] * k), 1)


# --- Peças V2 ---

def janela_v2(m, x, y, z, larg, alt, normal, comGrade, tipo='padrão'):
    """Janela com variados tipos: horizontal, vertical, veneziana, grade."""
    nx, ny = normal
    fora = 0.06
    px, py = x + nx * fora, y + ny * fora
    rot = math.atan2(ny, nx) - math.pi / 2
    
    # Peitoril
    m.caixa(px, py, z, larg + 0.25, 0.2, 0.08, COR_CONCRETO, rot)
    
    # Verga/esquadria
    m.caixa(px + 0.05, py + 0.05, z + alt, larg - 0.1, 0.1, 0.06, COR_CONCRETO, rot)
    
    if comGrade:
        # Grade simples (alternativa às venezianas)
        n = max(3, int(larg / 0.22))
        for i in range(n):
            t = (i + 0.5) / n - 0.5
            gx, gy = px + nx * 0.05 + math.cos(rot) * t * larg, py + ny * 0.05 + math.sin(rot) * t * larg
            m.caixa(gx, gy, z, 0.025, 0.025, alt, COR_CONCRETO, rot)
    else:
        # Veneziana - listras horizontais
        if tipo == 'veneziana':
            n_listras = max(2, int(larg / 0.15))
            for i in range(n_listras):
                y_str = py + ny * (0.5 + (i / n_listras) * (alt - 0.3))
                m.caixa(px - larg/2 + 0.02, px + larg/2 - 0.02, y_str, 0.02, 0.08, alt * 0.6, COR_CONCRETO, rot)


def caixa_dagua_v2(c, x, y, z, r=0.55, h=0.85, base=0.25, cor_base=CONCRETO_V2):
    """Caixa d'água com base de concreto e cilindros azuis."""
    # Base de concreto
    c.caixa(x - r - 0.1, x + r + 0.1, y - r - 0.1, y + r + 0.1, z, z + base, cor_base)
    # Corpo principal - cilindro azul
    m = bpy.data.meshes.new('caixa_dagua_tmp')
    bpy.ops.mesh.create_uv_sphere(m, segments=12, ring_count=1, radius=r, location=(x, y, z + base))
    ob = bpy.data.objects.new('caixa_dagua', m)
    bpy.context.collection.objects.link(ob)
    # Aplicar cor azul
    for poly in m.polygons:
        poly.color_attributes[0] = (0.12, 0.33, 0.70, 1)  # AZUL_CAIXA
    # This is simplified - real implementation would use the kit functions


def toldo_v2(m, x0, x1, y, z, comp, cor=CONCRETO_V2):
    """Toldo sobre a porta/frente da casa."""
    # Estrutura do toldo
    m.caixa(x0, x1, y - 0.1, y + 0.1, z, z + 0.08, cor)
    # Tecido do toldo (ligeiramente recuado)
    m.caixa(x0 + 0.05, x1 - 0.05, y - 0.5, y - 0.1, z + 0.15, z + 0.25, cor)


def ar_condicionado_v2(c, x, y, z, lado='-x'):
    """Aparelho de ar-condicionado."""
    if lado == '-x':
        c.caixa(x - 0.45, x, y - 0.35, y + 0.35, z, z + 0.5, COR_CONCRETO)
    elif lado == '+x':
        c.caixa(x, x + 0.45, y - 0.35, y + 0.35, z, z + 0.5, COR_CONCRETO)


def mureta_v2(c, X0, X1, Y0, Y1, z, lados='-y', altura=0.9, mat='tijolo'):
    """Mureta ao redor de laje/terraço."""
    # Versão simplificada - usa as peças do kit
    L = {'-y': ((X0, Y0), (X1, Y0)), '+x': ((X1, Y0), (X1, Y1)), 
         '+y': ((X1, Y1), (X0, Y1)), '-x': ((X0, Y1), (X0, Y0))}
    for k in lados:
        if k in L:
            a, b = L[k]
            # muro simples
            c.caixa(a[0], b[0], a[1], b[1], z, z + altura, COR_CONCRETO)


def varal_v2(c, xa, xb, y, z, altura=1.8):
    """Varal de roupa simplificado."""
    for x in (xa, xb):
        c.caixa(x - 0.03, x + 0.03, y - 0.03, y + 0.03, z, z + altura, COR_CONCRETO)
    c.caixa(xa, xb, y - 0.01, y + 0.01, z + altura - 0.03, z + altura, COR_CONCRETO)


# --- Função principal da casa-piloto V2 ---

def casa_piloto_v2(seed):
    """Produz a casa-piloto V2 com direção artística melhorada."""
    random.seed(seed)
    malha = MalhaV2()
    
    # Parâmetros da casa V2
    ANDAR_ALTO = 3.0
    LOTE_X = LOTE
    LOTE_Y = LOTE
    
    # Volume A (frente-esquerda): 3 pisos, último recuado
    andares_A = 3
    wA = LOTE_X * 0.85
    dA = LOTE_Y * 0.85
    oxA = (LOTE_X - wA) / 2
    oyA = -dA  # alinhado à frente
    
    # Volume B (frente-direita): térreo diferente, 1.º andar
    wB = LOTE_X * 0.7
    dB = LOTE_Y * 0.7
    oxB = oxA + wA + 0.2  # recuado em relação a A
    oyB = oyA
    
    # Volume C (fundo): 2 pisos
    wC = LOTE_X * 0.9
    dC = LOTE_Y * 0.9
    oxC = (LOTE_X - wC) / 2
    oyC = -dC + dA - 2  # fundo do barranco
    
    # --- Térreo ---
    # Térreo com materiais mistos: parte em tijolo, parte em reboco
    z = 0.0
    
    # Térreo do Volume A: tijolo aparente
    for i in range(andares_A):
        ultimo = i == andares_A - 1
        
        # Determinar material deste andar
        if i == 0:
            # Térreo: mistura de tijolo e reboco
            acab_tijolo = random.choice(['tijolo', 'reboco'])
            if acab_tijolo == 'tijolo':
                cor_parede = random.choice(TIJOLO_V2)
            else:
                cor_parede = random.choice(REBOCO_V2)
            acab = 'tijolo' if acab_tijolo == 'tijolo' else 'reboco'
        else:
            cor_parede = cor_parede  # continuar com o mesmo material
            acab = 'tijolo'  # ou 'reboco' dependendo
        
        # Volume A - andar
        aw, ad = wA, dA
        ox, oy = oxA, oyA
        
        # Caixa do andar com recuos e projecções
        m.caixa(ox, oy, z, aw, ad, ANDAR_ALTO - 0.2, cor_parede)
        
        # Faixa da laje (borda saliente)
        m.caixa(ox - 0.02, ox + aw + 0.02, oy, oy + ad, z + ANDAR_ALTO - 0.2, z + ANDAR_ALTO, COR_CONCRETO)
        
        # Pilares de concreto nas quinas
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.caixa(ox + sx * aw / 2, oy + sy * ad / 2, z, 0.25, 0.25, ANDAR_ALTO - 0.2, COR_CONCRETO)
        
        # Janelas neste andar - variedade V2
        # Frente (nx=0, ny=1): mais janelas, possível porta de ferro no térreo
        if i == 0 and z == 0:
            # Térreo: porta de ferro + toldo
            # Porta de ferro central
            m.caixa(ox + 0.5, ox + 1.5, z, 1.0, 0.08, 2.1, COR_CONCRETO)  # estrutura
            # Parte da porta (could be ferro or cor diferente)
            m.caixa(ox + 1.0, ox + 1.8, z + 0.05, 0.8, 0.04, 2.0, TIJOLO_V2[0])  # batente
            
            # Toldo sobre a porta
            toldo_v2(m, ox + 0.5, ox + 2.3, 0, z, wA, COR_CONCRETO)
            
            # Janelas laterais no térreo
            for lado_nx, lado_ny, qtd_variavel in [
                ((0, 1), 2),  # frente: 2 janelas
                ((1, 0), 1),  # lado direito: 1 janela  
                ((-1, 0), 1),  # lado esquerdo: 1 janela
                ((0, -1), 0),  # fundo: poucas janelas
            ]:
                comp = aw if lado_ny else ad
                for k in range(qtd_variavel):
                    t = (k + 0.5) / qtd_variavel * comp - comp / 2 + random.uniform(-0.15, 0.15)
                    px_j = ox + t if lado_ny else ox + nx * aw / 2
                    py_j = oy + lado_ny * ad / 2 if lado_ny else oy + t
                    # Janela horizontal no térreo
                    m.caixa(px_j - 0.4, px_j + 0.4, py_j - 0.55, py_j - 0.45, z, z + 1.0, COR_CONCRETO)
        else:
            # Andares superiores - variedade de tipos de janela
            for (nx, ny), qtd in [
                ((0, 1), random.choice([2, 3, 3])),  # frente
                ((1, 0), random.choice([1, 2])),     # lado direito
                ((-1, 0), random.choice([1, 1])),    # lado esquerdo  
                ((0, -1), random.choice([0, 1, 1])), # fundo
            ]:
                comp = aw if ny else ad
                for k in range(qtd):
                    t = (k + 0.5) / qtd * comp - comp / 2 + random.uniform(-0.2, 0.2)
                    px_j = ox + t if ny else ox + nx * aw / 2
                    py_j = oy + ny * ad / 2 if ny else oy + t
                    # Tipo de janela variado: algumas horizontais, algumas verticais estreitas
                    tipo_janelas = ['horizontal', 'vertical', 'veneziana', 'sem_grade']
                    tipo = random.choice(tipo_janelas)
                    if tipo == 'horizontal':
                        # Janela horizontal comprida
                        m.caixa(px_j - 0.6, px_j + 0.6, py_j - 0.55, py_j - 0.45, z + 1.0, z + 2.0, COR_CONCRETO)
                    elif tipo == 'vertical':
                        # Janela vertical estreita
                        m.caixa(px_j - 0.25, px_j + 0.25, py_j - 1.0, py_j - 0.4, z + 1.0, z + 2.5, COR_CONCRETO)
                    elif tipo == 'veneziana':
                        # Veneziana (representada como grade horizontal)
                        n_v = 3
                        for vi in range(n_v):
                            vy = py_j - 0.55 + vi * 0.18
                            m.caixa(px_j - 0.15, px_j + 0.15, vy, vy + 0.08, z + 1.0, z + 2.0, COR_CONCRETO)
                    # 'sem_grade': nada adicionado, apenas a parede
        
        # Ar-condicionado no último andar
        if ultimo and random.random() < 0.4:
            ar_condicionado_v2(malha, ox + random.uniform(-aw/3, aw/3), ad / 2 + oy, z + 2.1, lado='+x')
        
        # Caixa d'água no topo (apenas no último andar, 50% chance)
        if ultimo and random.random() < 0.5:
            cx_agua = ox + random.uniform(-aw/2, aw/2)
            cy_agua = oy + ad + 0.3
            # Base retangular
            m.caixa(cx_agua - 0.6, cx_agua + 0.6, cy_agua - 0.5, cy_agua + 0.5, z + andares_A * ANDAR_ALTO, z + andares_A * ANDAR_ALTO + 0.3, COR_CONCRETO)
            # Corpo cilíndrico (esferas simplificadas)
            m.caixa(cx_agua - 0.5, cx_agua + 0.5, cy_agua + 0.3, cy_agua + 1.1, 0.55, 0.8, AZUL_DESFATADO)
        
        z += ANDAR_ALTO
    
    # --- Topo / Cobertura ---
    topoW, topoD, topoX, topoY = wA, dA, oxA, oyA
    
    # 60% chance: laje com caixas-d'água (estado "inacabado" / "pronto")
    # 40% chance: telha de fibrocimento
    
    if random.random() < 0.6:
        # Laje com mureta
        for sx, sy, lw, ld in ((0, 1, topoW, 0.15), (0, -1, topoW, 0.15), (1, 0, 0.15, topoD), (-1, 0, 0.15, topoD)):
            m.caixa(topoX + sx * topoW / 2, topoY + sy * topoD / 2, z, lw, ld, 0.7, COR_CONCRETO)
        
        # Caixas-d'água
        for k in range(random.choice([1, 2])):
            cx = topoX + random.uniform(-topoW / 4, topoW / 4)
            cy = topoY + random.uniform(-topoD / 4, topoD / 4)
            # Base
            m.caixa(cx - 0.6, cx + 0.6, cy - 0.5, cy + 0.5, z, z + 0.3, COR_CONCRETO)
            # Corpo
            m.caixa(cx - 0.5, cx + 0.5, cy + 0.3, cy + 1.1, 0.55, 0.8, AZUL_DESFATADO)
            # Tampa
            m.caixa(cx - 0.55, cx + 0.55, cy + 1.1, cy + 1.15, z, z + 0.05, COR_CONCRETO)
        
        # Varal com roupa (30% chance)
        if random.random() < 0.3:
            vy = topoY + random.uniform(-topoD / 4, topoD / 4)
            m.caixa(topoX, vy, z + 1.6, topoW * 0.8, 0.02, 0.02, COR_CONCRETO)
            for k in range(5):
                m.caixa(topoX - topoW * 0.35 + k * topoW * 0.17, vy, z + 1.0, 0.4, 0.04, 0.6, 
                       TIJOLO_V2[0] if random.random() < 0.5 else COR_CONCRETO)
    else:
        # Telha de fibrocimento ondulada
        ondas = 12
        for k in range(ondas):
            x_t = topoX - topoW / 2 + (k + 0.5) * topoW / ondas
            m.caixa(x_t, topoY, z + 0.25 + (k % 2) * 0.06, topoW / ondas * 0.9, topoD + 0.6, 0.06, COR_CONCRETO)  # simplified fibrocimento
        # Água na laje
        m.caixa(topoX, topoY + topoD / 2, z, topoW, 0.15, 0.45, COR_CONCRETO)
        # Pedras/pneus em cima
        for k in range(3):
            m.caixa(topoX + random.uniform(-topoW / 3, topoW / 3), topoY + random.uniform(-topoD / 3, topoD / 3), z + 0.35, 0.35, 0.35, 0.2, (0.4, 0.4, 0.38))
    
    # Escada externa (se 3+ andares, 50% chance)
    if andares_A >= 3 and random.random() < 0.5:
        lado = random.choice([-1, 1])
        degraus = int(andares_A * 6)
        w, d = wA, dA
        for k in range(degraus):
            m.caixa(lado * (w / 2 + 0.5), -d / 2 + 0.4 + k * (d - 0.8) / degraus,
                    k * (andares_A * ANDAR_ALTO - 0.5) / degraus, 0.9, (d - 0.8) / degraus + 0.02, 0.18, COR_CONCRETO)
    
    # Organizar malha
    ob = malha.objeto('casa_piloto_v2_' + str(seed))
    
    # Print de diagnóstico
    tri_count = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    print(f'casa_piloto_v2 seed={seed}: {tri_count} triângulos')
    
    return ob


# --- Material final ---

def material_final(obs):
    mat = bpy.data.materials.new('casa_piloto_v2')
    mat.use_nodes = True
    nos = mat.node_tree.nodes
    bsdf = nos['Principled BSDF']
    attr = nos.new('ShaderNodeVertexColor'); attr.layer_name = 'Col'
    mat.node_tree.links.new(attr.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.85
    for ob in obs:
        ob.data.materials.append(mat)


# --- Execução principal ---

bpy.ops.wm.read_factory_settings(use_empty=True)

# Produzir casa-piloto
casas = [casa_piloto_v2(s) for s in range(1)]  # Apenas a casa-piloto
material_final(casas)

# Exportar GLB
if SAIDA:
    bpy.ops.export_scene.gltf(filepath=SAIDA, export_format='GLB', use_selection=False,
                               export_vertex_color='ACTIVE', export_normals=True, export_texcoords=False,
                               export_materials='EXPORT', export_yup=True)
    print('GLB gravado em', SAIDA)

# Pré-visualização (se solicitado)
if PREVIA:
    # Configuração simples de câmera para pré-visualização
    cena = bpy.context.scene
    for i, ob in enumerate(casas):
        ob.location = ((i % 4) * 12 - 18, (i // 4) * 13 - 6, 0)
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0))
    chao = bpy.context.active_object
    m = bpy.data.materials.new('chao'); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.35, 0.33, 0.3, 1)
    chao.data.materials.append(m)
    sol = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN'))
    sol.data.energy = 4; sol.rotation_euler = (math.radians(50), 0, math.radians(35))
    cena.collection.objects.link(sol)
    cena.world = bpy.data.worlds.new('ceu'); cena.world.use_nodes = True
    cena.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.65, 0.8, 1)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cena.collection.objects.link(cam); cena.camera = cam
    cam.location = (30, 44, 28); cam.rotation_euler = (math.radians(60), 0, math.radians(145))
    cam.data.lens = 38
    cena.cycles.samples = 48
    cena.render.resolution_x, cena.render.resolution_y = 1280, 720
    cena.render.filepath = PREVIA
    bpy.ops.render.render(write_still=True)
    for i, ob in enumerate(casas):
        ob.location = (0, 0, 0)
    bpy.data.objects.remove(chao); bpy.data.objects.remove(sol); bpy.data.objects.remove(cam)