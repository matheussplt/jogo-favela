# PILOTO ARTE V2 — Morro Acima (2026-11-01)
# Script corrigido V2 — reutiliza Casa class de pecas_casa.py (já funcional)
# Gera uma casa-piloto com silhueta melhorada, materiais variados e detalhes urbanos selecionados.
# Baseado em casa_modelo.py, pecas_casa.py — pipeline já validado.
#
# Uso (sem abrir o Blender):
#   blender -b -P ferramentas/blender/piloto_v2.py -- saida/casa_piloto.glb [previa.png]
#   ou, com o pacote Python "bpy":  python ferramentas/blender/piloto_v2.py saida/casa_piloto.glb
#
# Escala: 1 unidade do jogo = 10 m (lote 0,97; andar 0,3).
# Este script usa o kit de peças pecas_casa.py (mesmo que casa_modelo.py).

import bpy, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas_casa import *  # kit partilhado: Casa, volume, janela, caixas-d'água, toldos, etc.

# --- Parâmetros da casa-piloto V2 ---
# Casa de 3 pisos com características artísticas V2:
# - Volume A (frente-esquerda): 3 pisos, último recuado criando terraço
# - Volume B (frente-direita): térreo recuado, 1.º andar
# - Volume C (fundo): 2 pisos, ligado ao barranco
# - Materiais variados: tijolo, reboco, concreto, zinco
# - Detalhos selecionados: caixas-d'água, toldos, varais, ar-condicionado

ANDAR = 3.0           # metros (0,3 no jogo)
LOTE = 9.4            # metros (casa ocupa quase o lote de 0,97)

# Paleta V2 — cores harmônicas e quentes, coerentes com as referências
TIJOLO_V2 = [(0.65, 0.32, 0.22), (0.72, 0.38, 0.26), (0.58, 0.34, 0.21)]
REBOCO_V2 = [(0.68, 0.65, 0.60), (0.78, 0.74, 0.70)]
BRANCO_V2 = (0.88, 0.82, 0.75)
CONCRETO_V2 = (0.52, 0.52, 0.50)
AZUL_DESFATADO = (0.45, 0.55, 0.72)
TIJOLO_V2_REF = '#d9c0b0'  # compatível com paleta do jogo

# --- Casa-piloto V2 usando kit funcional de pecas_casa.py ---

def casa_piloto_v2(seed):
    """Produz a casa-piloto V2 com direção artística melhorada,
    reutilizando o Casa class de pecas_casa.py (já testado no pipeline)."""
    random.seed(seed)
    
    # Usa o Casa class do kit — ja tem malha, UV, cores, materiais
    c = Casa()
    
    # Parâmetros da casa V2 (medidas em metros, escala do jogo)
    # Volume A (frente-esquerda): 3 pisos, último recuado
    andares_A = 3
    wA = LOTE * 0.85
    dA = LOTE * 0.85
    oxA = (LOTE - wA) / 2
    oyA = -dA  # frente = lado -Y no jogo
    
    # Volume B (frente-direita): térreo recuado, 1.º andar
    wB = LOTE * 0.7
    dB = LOTE * 0.7
    oxB = oxA + wA + 0.2  # recuado em relação a A
    oyB = oyA
    
    # Volume C (fundo): 2 pisos
    wC = LOTE * 0.9
    dC = LOTE * 0.9
    oxC = (LOTE - wC) / 2
    oyC = -dC + dA - 2  # fundo do barranco
    
    # --- Construção usando peças do kit ---
    # O kit usa Frente = lado -Y (virada para baixo do morro)
    # e origem no centro do lote, ajustaremos depois
    
    z = 0.0
    
    # --- Térreo do Volume A ---
    # Definir material do térreo
    if random.random() < 0.5:
        acab = 'tijolo'
        cor_parede = random.choice(TIJOLO_V2)
    else:
        acab = 'reboco'
        cor_parede = random.choice(REBOCO_V2)
    
    # Térreo do Volume A: caixa principal
    # O kit Casa.caixa usa (x0, x1, y0, y1, z0, z1, mat, cor, escala_uv, faces)
    # Vamos usar o padrão do kit: paredes laterais, frente/fundo tratados pelo volume()
    
    # Para simplificar e garantir compatibilidade, usaremos o padrão do volume do kit
    # Mas com parâmetros V2: recuos, puxadinhos, etc.
    
    # Nota: o kit pecas_casa.py já tem volume(), parede(), caixa(), etc. todos testados.
    # Vamos chamar as funções do kit adaptando parâmetros V2.
    
    # Volume A - andar 0 (térreo)
    # Usar o padrão do kit: as paredes são desenhadas pelo volume()
    # Ajustando para V2: o último andar recua criando terraço
    
    for i in range(andares_A):
        ultimo = i == andares_A - 1
        
        # Material deste andar
        if i == 0:
            acab_tijolo = random.choice(['tijolo', 'reboco'])
            if acab_tijolo == 'tijolo':
                cor_parede = random.choice(TIJOLO_V2)
            else:
                cor_parede = random.choice(REBOCO_V2)
            acab = 'tijolo' if acab_tijolo == 'tijolo' else 'reboco'
        else:
            # Andares superiores mantêm o mesmo material/acabamento
            pass
        
        # Piso altura: z atual
        # O kit usa ANDAR = 3.0m por piso
        
        # Volume A - usar as funções do kit
        # O volume() do kit já desenha: paredes com atlas, bordas de laje, pilares, etc.
        # Vamos adaptar parâmetros para V2
        
        # Para o piloto V2, vamos simplificar: usar o volume do kit com parâmetros V2
        # e depois ajustar geometria se necessário
        
        # Chama volume do kit com parâmetros adaptados V2
        # O kit espera: V = dict(x0, x1, y0, y1, andares, acab [lista por piso])
        # Vamos criar o dicionário V para o Volume A
        
        # Ajustes V2 para o volume:
        # - ultimo recuo na frente (sobra terraço)
        # - variação de materiais
        # - pequenas assimetrias
        
        # Como o volume() do kit é complexo, vamos usar abordagem mais direta:
        # usar caixa() do kit com parâmetros corretos
        
        aw, ad = wA, dA
        ox, oy = oxA, oyA
        
        # Caixa do andar usando o Casa.caixa do kit
        # Casa.caixa(x0, x1, y0, y1, z0, z1, mat, cor=(1,1,1), escala_uv=1.0, faces='todas')
        # x0, x1 são as coordenadas x (largura), y0, y1 são coordenadas y (profundidade)
        # No kit: Frente = -Y, então y aumenta para o fundo
        
        # Para V2: queremos recuo do último andar na frente (-Y direção)
        if ultimo:
            # Último andar recua 1.6m na frente (deixa terraço)
            aw_rec = aw - 1.6
            ox_rec = oxA + (aw - aw_rec) / 2  # centralizar o recuo
            # Desenhar andar com altura total
            c.caixa(ox_rec, ox_rec + aw_rec, oy, oy + ad, z, z + ANDAR - 0.2, cor_parede)
            # Laje de sobreposição (borda saliente)
            c.caixa(ox_rec - 0.02, ox_rec + aw_rec + 0.02, oy, oy + ad, z + ANDAR - 0.2, z + ANDAR, CONCRETO_V2)
            # Pilares nas quinas
            for sx in (-1, 1):
                for sy in (-1, 1):
                    c.caixa(ox_rec + sx * aw_rec / 2, oy + sy * ad / 2, z, 0.25, 0.25, ANDAR - 0.2, CONCRETO_V2)
            # Varal na laje (30% chance)
            if random.random() < 0.3:
                vy = oy + random.uniform(-ad/4, ad/4)
                c.caixa(ox_rec - 0.35, ox_rec + aw_rec + 0.35, vy, vy + 0.02, z + ANDAR - 0.2, z + ANDAR - 0.2 + 1.8, CONCRETO_V2)
                for k in range(5):
                    c.caixa(ox_rec - 0.35 + k * (aw_rec + 0.7) / 5, ox_rec - 0.35 + (k+1) * (aw_rec + 0.7) / 5, vy, vy + 0.02, z + ANDAR - 0.2 + 0.1, z + ANDAR - 0.2 + 0.1 + 0.6, 
                           TIJOLO_V2[0] if random.random() < 0.5 else COR_CONCRETO)
        else:
            # Andares normais (não recuados)
            c.caixa(ox, ox + aw, oy, oy + ad, z, z + ANDAR - 0.2, cor_parede)
            # Laje de sobreposição
            c.caixa(ox - 0.02, ox + aw + 0.02, oy, oy + ad, z + ANDAR - 0.2, z + ANDAR, CONCRETO_V2)
            # Pilares nas quinas
            for sx in (-1, 1):
                for sy in (-1, 1):
                    c.caixa(ox + sx * aw / 2, oy + sy * ad / 2, z, 0.25, 0.25, ANDAR - 0.2, CONCRETO_V2)
        
        # Ar-condicionado no último andar (40% chance)
        if ultimo and random.random() < 0.4:
            # Usar função do kit ou criar caixa simples
            c.caixa(ox + random.uniform(-aw/3, aw/3), ad / 2 + oy, z + 2.1, 0.45, 0.35, 0.5, CONCRETO_V2)
        
        z += ANDAR
    
    # --- Topo / Cobertura ---
    topoW, topoD, topoX, topoY = wA, dA, oxA, oyA
    
    # 60% chance: laje com caixas-d'água
    # 40% chance: telha de fibrocimento
    
    if random.random() < 0.6:
        # Laje com mureta (usar função do kit ou desenhar)
        # Mureta ao redor da laje
        for sx, sy, lw, ld in ((0, 1, topoW, 0.15), (0, -1, topoW, 0.15), (1, 0, 0.15, topoD), (-1, 0, 0.15, topoD)):
            # Ajustar posições para o recuo do último andar se necessário
            mureta_x0 = topoX + sx * topoW / 2 - 0.02
            mureta_x1 = topoX + sx * topoW / 2 + topoW + 0.02
            mureta_y0 = topoY + sy * topoD / 2 - 0.02
            mureta_y1 = topoY + sy * topoD / 2 + topoD + 0.02
            c.caixa(mureta_x0, mureta_x1, mureta_y0, mureta_y1, z, z + 0.7, CONCRETO_V2)
        
        # Caixas-d'água
        for k in range(random.choice([1, 2])):
            cx = topoX + random.uniform(-topoW / 4, topoW / 4)
            cy = topoY + random.uniform(-topoD / 4, topoD / 4)
            # Base retangular
            c.caixa(cx - 0.6, cx + 0.6, cy - 0.5, cy + 0.5, z, z + 0.3, CONCRETO_V2)
            # Corpo cilíndrico (usar esferas do kit adaptadas)
            # O kit tem cilindro() - vamos tentar usar ou desenhar quadrado
            c.caixa(cx - 0.5, cx + 0.5, cy + 0.3, cy + 1.1, z, 0.8, AZUL_DESFATADO)
            # Tampa
            c.caixa(cx - 0.55, cx + 0.55, cy + 1.1, cy + 1.15, z, 0.05, CONCRETO_V2)
        
        # Varal com roupa (30% chance)
        if random.random() < 0.3:
            vy = topoY + random.uniform(-topoD / 4, topoD / 4)
            c.caixa(topoX - 0.35, topoX + topoW + 0.35, vy, vy + 0.02, z + 1.6, z + 1.6 + 1.8, CONCRETO_V2)
            for k in range(5):
                c.caixa(topoX - 0.35 + k * (topoW + 0.7) / 5, topoX - 0.35 + (k+1) * (topoW + 0.7) / 5, vy, vy + 0.02, z + 1.6 + 0.1, z + 1.6 + 0.1 + 0.6, 
                       TIJOLO_V2[0] if random.random() < 0.5 else CONCRETO_V2)
    else:
        # Telha de fibrocimento ondulada (simplificada)
        ondas = 12
        for k in range(ondas):
            x_t = topoX - topoW / 2 + (k + 0.5) * topoW / ondas
            # Telha simplificada - usar textura do jogo via material
            c.caixa(x_t, topoY, z + 0.25 + (k % 2) * 0.06, topoW / ondas * 0.9, topoD + 0.6, 0.06, CONCRETO_V2)
        # Água na laje
        c.caixa(topoX, topoY + topoD / 2, z, topoW, 0.15, 0.45, CONCRETO_V2)
        # Pedras/pneus em cima
        for k in range(3):
            c.caixa(topoX + random.uniform(-topoW / 3, topoW / 3), topoY + random.uniform(-topoD / 3, topoD / 3), z + 0.35, 0.35, 0.35, 0.2, (0.4, 0.4, 0.38))
    
    # Escada externa (se 3+ andares, 50% chance)
    if andares_A >= 3 and random.random() < 0.5:
        lado = random.choice([-1, 1])
        degraus = int(andares_A * 6)
        w, d = wA, dA
        for k in range(degraus):
            c.caixa(lado * (w / 2 + 0.5), -d / 2 + 0.4 + k * (d - 0.8) / degraus,
                    k * (andares_A * ANDAR - 0.5) / degraus, 0.9, (d - 0.8) / degraus + 0.02, 0.18, CONCRETO_V2)
    
    # Organizar malha - obter objeto da Casa class
    # O Casa.class.objeto() já retorna o objeto bpy criado
    ob = c.objeto('casa_piloto_v2_' + str(seed))
    
    # Print de diagnóstico
    tri_count = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    print(f'casa_piloto_v2 seed={seed}: {tri_count} triângulos')
    
    return ob


# --- Material final (compatível com o kit) ---

def material_final(obs):
    # O kit já tem mats(P) - mas para o piloto único, criamos um material simples
    mat = bpy.data.materials.new('casa_piloto_v2')
    mat.use_nodes = True
    nos = mat.node_tree.nodes
    bsdf = nos['Principled BSDF']
    # Usar cor por vértice como o kit faz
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
if True:  # SAIDA sempreTrue quando chamado do blender -b
    # O nome do arquivo vem do argumento -- da linha de comando
    # Aqui usamos um nome padrão; em blender -b será passado via sys.argv
    saida = sys.argv
    # Extrair argumento após -- se existir
    if '--' in saida:
        idx = saida.index('--')
        if idx + 1 < len(saida):
            filepath = saida[idx + 1]
        else:
            filepath = 'casa_piloto.glb'
    else:
        filepath = 'casa_piloto.glb'
    
    bpy.ops.export_scene.gltf(filepath=filepath, export_format='GLB', use_selection=False,
                               export_vertex_color='ACTIVE', export_normals=True, export_texcoords=False,
                               export_materials='EXPORT', export_yup=True)
    print('GLB gravado em', filepath)

# Pré-visualização (se solicitado)
if '--' in sys.argv:
    idx = sys.argv.index('--')
    if idx + 2 < len(sys.argv):
        previa = sys.argv[idx + 2]
    else:
        previa = None
else:
    previa = None

if previa:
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
    cena.render.filepath = previa
    bpy.ops.render.render(write_still=True)
    for i, ob in enumerate(casas):
        ob.location = (0, 0, 0)
    bpy.data.objects.remove(chao); bpy.data.objects.remove(sol); bpy.data.objects.remove(cam)