# CASAS DA FAVELA FEITAS NO BLENDER POR SCRIPT (protótipo, 2026-10-31)
# Gera variantes de casa de favela, low-poly, com UMA cor por vértice (sem textura = 1 material = 1 desenho por casa),
# sombra de contato (AO) "assada" nas cores e exporta tudo num GLB só (um objeto por variante).
#
# Uso (sem abrir o Blender):
#   blender -b -P ferramentas/blender/casas_favela.py -- saida/casas.glb [saida/previa.png]
#   ou, com o pacote Python "bpy":  python ferramentas/blender/casas_favela.py saida/casas.glb [saida/previa.png]
#
# Escala: 1 unidade do jogo = 10 m (lote 0,97; andar 0,3). Aqui modela-se em METROS e o jogo multiplica por 0,1.
import bpy, bmesh, math, random, sys
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
SAIDA = args[0] if args else 'casas.glb'
PREVIA = args[1] if len(args) > 1 else None
VARIANTES = 8
ANDAR = 3.0           # metros (0,3 no jogo)
LOTE = 9.4            # metros (casa ocupa quase o lote de 0,97)

# paleta (mesmos tons do jogo: tijolo, reboco cinza, cores fortes de Santa Marta)
TIJOLO = [(0.62, 0.30, 0.20), (0.70, 0.36, 0.24), (0.55, 0.27, 0.19)]
REBOCO = [(0.62, 0.61, 0.58), (0.70, 0.68, 0.64)]
PINTADA = [(0.85, 0.72, 0.30), (0.30, 0.55, 0.75), (0.75, 0.40, 0.45), (0.45, 0.65, 0.45), (0.92, 0.88, 0.80)]
CONCRETO = (0.55, 0.55, 0.53)
LAJE = (0.50, 0.50, 0.48)
ESCURO = (0.08, 0.09, 0.10)
GRADE = (0.15, 0.15, 0.15)
ESQUADRIA = (0.80, 0.80, 0.78)
FIBRO = (0.66, 0.66, 0.63)
AZUL_CAIXA = (0.12, 0.33, 0.70)
FERRO = (0.35, 0.22, 0.15)
ROUPAS = [(0.85, 0.15, 0.15), (0.95, 0.85, 0.2), (0.2, 0.4, 0.85), (0.95, 0.95, 0.95), (0.2, 0.6, 0.3)]


class Malha:
    """Junta tudo numa bmesh só, com cor por face (vira cor por vértice no GLB)."""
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

    def cilindro(self, cx, cy, z0, raio, h, cor, lados=8):
        r = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=lados, radius1=raio, radius2=raio, depth=h)
        for v in r['verts']:
            v.co.x += cx; v.co.y += cy; v.co.z += z0 + h / 2
        self._pinta(r['verts'], cor)

    def _pinta(self, vs, cor, var=0.04):
        faces = {f for v in vs for f in v.link_faces}
        for f in faces:
            k = 1 + random.uniform(-var, var)      # sujeira: cada face um pouco diferente
            for l in f.loops:
                l[self.cor] = (min(1, cor[0] * k), min(1, cor[1] * k), min(1, cor[2] * k), 1)

    def objeto(self, nome):
        me = bpy.data.meshes.new(nome)
        self.bm.to_mesh(me); self.bm.free()
        ob = bpy.data.objects.new(nome, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob


def janela(m, x, y, z, larg, alt, normal, comGrade):
    """Janela numa parede: vão escuro, moldura, peitoril e (às vezes) grade. normal = (nx, ny) para fora."""
    nx, ny = normal
    rot = math.atan2(ny, nx) - math.pi / 2
    fora = 0.06
    px, py = x + nx * fora, y + ny * fora
    m.caixa(px, py, z, larg, 0.05, alt, ESCURO, rot)
    m.caixa(x + nx * 0.1, y + ny * 0.1, z - 0.08, larg + 0.25, 0.2, 0.08, CONCRETO, rot)   # peitoril
    m.caixa(x + nx * 0.07, y + ny * 0.07, z + alt, larg + 0.1, 0.1, 0.06, ESQUADRIA, rot)   # verga
    if comGrade:
        n = max(3, int(larg / 0.18))
        for i in range(n):
            t = (i + 0.5) / n - 0.5
            gx, gy = px + nx * 0.05 + math.cos(rot) * t * larg, py + ny * 0.05 + math.sin(rot) * t * larg
            m.caixa(gx, gy, z, 0.03, 0.03, alt, GRADE, rot)


def casa(seed):
    random.seed(seed)
    m = Malha()
    andares = [1, 2, 2, 3, 3, 4][seed % 6] if seed < 6 else random.choice([2, 3])
    w, d = LOTE * random.uniform(0.82, 1.0), LOTE * random.uniform(0.82, 1.0)
    acab = random.choice(['tijolo', 'tijolo', 'reboco', 'pintada'])
    corParede = random.choice(TIJOLO if acab == 'tijolo' else REBOCO if acab == 'reboco' else PINTADA)
    z = 0.0
    for i in range(andares):
        ultimo = i == andares - 1
        cru = acab != 'tijolo' and ultimo and andares > 1 and random.random() < 0.4   # puxadinho que ainda não foi rebocado
        cor = random.choice(TIJOLO) if cru else corParede
        aw, ad = (w * 0.72, d * 0.75) if (ultimo and andares > 1 and random.random() < 0.45) else (w, d)
        ox = (w - aw) / 2 * random.choice([-1, 1]); oy = -(d - ad) / 2
        m.caixa(ox, oy, z, aw, ad, ANDAR - 0.2, cor)
        m.caixa(ox, oy, z + ANDAR - 0.2, aw + 0.2, ad + 0.2, 0.2, CONCRETO)     # faixa da laje (borda saliente)
        for sx in (-1, 1):                                                        # pilares de concreto aparente nas quinas
            for sy in (-1, 1):
                m.caixa(ox + sx * aw / 2, oy + sy * ad / 2, z, 0.28, 0.28, ANDAR - 0.2, CONCRETO)
        # janelas nos 4 lados (a frente tem mais; o fundo, colado no barranco, quase nenhuma), posições sorteadas
        for (nx, ny), qtd in (((0, 1), random.choice([1, 2, 2, 3])), ((1, 0), random.choice([1, 1, 2])),
                              ((-1, 0), random.choice([0, 1, 1])), ((0, -1), random.choice([0, 0, 1]))):
            comp = aw if ny else ad
            for k in range(qtd):
                t = (k + 0.5) / qtd * comp - comp / 2 + random.uniform(-0.25, 0.25)
                px, py = (ox + t, oy + ny * ad / 2) if ny else (ox + nx * aw / 2, oy + t)
                if i == 0 and k == 0 and (nx, ny) == (0, 1):   # porta de ferro no térreo
                    m.caixa(px, py + 0.05, z, 1.0, 0.08, 2.1, random.choice([(0.25, 0.3, 0.35), FERRO, (0.6, 0.15, 0.12)]))
                    if random.random() < 0.4:                   # toldo/marquise em cima da porta
                        m.caixa(px, py + 0.6, z + 2.35, 1.8, 1.2, 0.08, CONCRETO)
                else:
                    janela(m, px, py, z + 1.0, random.uniform(0.9, 1.5), 1.1, (nx, ny), random.random() < 0.6)
        if random.random() < 0.35:   # ar-condicionado de caixa
            m.caixa(ox + random.uniform(-aw / 3, aw / 3), oy + ad / 2 + 0.3, z + 2.1, 0.6, 0.5, 0.4, (0.88, 0.88, 0.85))
        z += ANDAR
        topoW, topoD, topoX, topoY = aw, ad, ox, oy
    # COBERTURA: laje com caixa d'água e vergalhão (a casa "à espera do próximo andar") ou telha de fibrocimento
    if random.random() < 0.55:
        # mureta da laje
        for sx, sy, lw, ld in ((0, 1, topoW, 0.15), (0, -1, topoW, 0.15), (1, 0, 0.15, topoD), (-1, 0, 0.15, topoD)):
            m.caixa(topoX + sx * topoW / 2, topoY + sy * topoD / 2, z, lw, ld, 0.7, CONCRETO)
        for k in range(random.choice([1, 2])):
            cx, cy = topoX + random.uniform(-topoW / 4, topoW / 4), topoY + random.uniform(-topoD / 4, topoD / 4)
            m.cilindro(cx, cy, z, 0.65, 0.9, AZUL_CAIXA)
            m.cilindro(cx, cy, z + 0.9, 0.7, 0.08, (0.10, 0.28, 0.62))
        for sx in (-1, 1):                         # vergalhões nas quinas
            for sy in (-1, 1):
                for e in range(3):
                    m.caixa(topoX + sx * (topoW / 2 - 0.05) + e * 0.06, topoY + sy * (topoD / 2 - 0.05), z, 0.03, 0.03, 1.2, FERRO)
        if random.random() < 0.6:                  # varal com roupa
            vy = topoY + random.uniform(-topoD / 4, topoD / 4)
            m.caixa(topoX, vy, z + 1.6, topoW * 0.8, 0.02, 0.02, GRADE)
            for k in range(5):
                m.caixa(topoX - topoW * 0.35 + k * topoW * 0.17, vy, z + 1.0, 0.5, 0.04, 0.6, random.choice(ROUPAS))
    else:
        # telha de fibrocimento ondulada, uma água, caindo para trás
        ondas = 12
        for k in range(ondas):
            x = topoX - topoW / 2 + (k + 0.5) * topoW / ondas
            m.caixa(x, topoY, z + 0.25 + (k % 2) * 0.06, topoW / ondas * 0.9, topoD + 0.6, 0.06, FIBRO)
        m.caixa(topoX, topoY + topoD / 2, z, topoW, 0.15, 0.45, CONCRETO)
        for k in range(3):                          # pedras/pneus em cima da telha (para o vento não levar)
            m.caixa(topoX + random.uniform(-topoW / 3, topoW / 3), topoY + random.uniform(-topoD / 3, topoD / 3), z + 0.35, 0.35, 0.35, 0.2, (0.4, 0.4, 0.38))
    # escada externa de concreto até à laje (marca registada da favela), num lado
    if andares >= 2 and random.random() < 0.6:
        lado = random.choice([-1, 1])
        degraus = int(andares * 6)
        for k in range(degraus):
            m.caixa(lado * (w / 2 + 0.5), -d / 2 + 0.4 + k * (d - 0.8) / degraus, k * (andares * ANDAR - 0.5) / degraus,
                    0.9, (d - 0.8) / degraus + 0.02, 0.18, CONCRETO)
    ob = m.objeto(f'casa_{seed}')
    # chão bruto: o modelo começa em z = 0 e fica centrado no lote
    return ob


def assar_ao(obs):
    """Sombra de contato (ambient occlusion) assada nas cores dos vértices: o jogo não paga nada por ela."""
    cena = bpy.context.scene
    cena.render.engine = 'CYCLES'
    cena.cycles.device = 'CPU'
    cena.cycles.samples = 64
    mat = bpy.data.materials.new('assar'); mat.use_nodes = True
    for ob in obs:
        ob.data.materials.append(mat)
        ao = ob.data.color_attributes.new('AO', 'FLOAT_COLOR', 'CORNER')
        ob.data.color_attributes.active_color = ao
        bpy.ops.object.select_all(action='DESELECT')
        ob.select_set(True); bpy.context.view_layer.objects.active = ob
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        col, ao = ob.data.color_attributes['Col'], ob.data.color_attributes['AO']
        for i in range(len(col.data)):
            a = 0.35 + 0.65 * ao.data[i].color[0]
            c = col.data[i].color
            col.data[i].color = (c[0] * a, c[1] * a, c[2] * a, 1)
        ob.data.color_attributes.remove(ob.data.color_attributes['AO'])
        ob.data.color_attributes.active_color = ob.data.color_attributes['Col']
        ob.data.materials.clear()


def material_final(obs):
    mat = bpy.data.materials.new('casa_favela')
    mat.use_nodes = True
    nos = mat.node_tree.nodes
    bsdf = nos['Principled BSDF']
    attr = nos.new('ShaderNodeVertexColor'); attr.layer_name = 'Col'
    mat.node_tree.links.new(attr.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.9
    for ob in obs:
        ob.data.materials.append(mat)


def previa(obs, caminho):
    cena = bpy.context.scene
    for i, ob in enumerate(obs):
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
    cena.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.8
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cena.collection.objects.link(cam); cena.camera = cam
    cam.location = (30, 44, 28); cam.rotation_euler = (math.radians(60), 0, math.radians(145))
    cam.data.lens = 38
    cena.cycles.samples = 48
    cena.render.resolution_x, cena.render.resolution_y = 1280, 720
    cena.render.filepath = caminho
    bpy.ops.render.render(write_still=True)
    for i, ob in enumerate(obs):
        ob.location = (0, 0, 0)
    bpy.data.objects.remove(chao); bpy.data.objects.remove(sol); bpy.data.objects.remove(cam)


bpy.ops.wm.read_factory_settings(use_empty=True)
casas = [casa(s) for s in range(VARIANTES)]
assar_ao(casas)
material_final(casas)
for ob in casas:
    print(ob.name, 'triângulos:', sum(len(p.vertices) - 2 for p in ob.data.polygons))
if PREVIA:
    previa(casas, PREVIA)
bpy.ops.export_scene.gltf(filepath=SAIDA, export_format='GLB', use_selection=False, export_vertex_color='ACTIVE',
                          export_normals=True, export_texcoords=False, export_materials='EXPORT', export_yup=True)
print('GLB gravado em', SAIDA)
