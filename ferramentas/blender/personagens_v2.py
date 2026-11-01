# Morro Acima — Lote C, personagens V2 (01/11/2026)
# Quatro modelos originais stylized low-poly: jovem, adulta, trabalhador, comerciante.
# Uso local (1 comando gera os 4 GLBs):
# blender -b -P ferramentas/blender/personagens_v2.py -- ferramentas/glb/loteC_personagens/jovem.glb
# Blender 4.2 LTS; sem dependências externas; preserva main e simulação.
import bpy
import math
import os
import sys
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
DEST = os.path.abspath(ARGS[0]) if ARGS else os.path.join(ROOT,"ferramentas","glb","loteC_personagens","jovem.glb")
OUT = os.path.dirname(DEST) if DEST.lower().endswith(".glb") else DEST

# Cores de pele variadas para os quatro personagens
PELE_CORs = ["#f5d5c7", "#e8c1b0", "#d4a89e", "#bda59e"]
# Cores de roupas distintas
ROUPA_CORs = ["#4a90e2", "#7ed321", "#d46a6a", "#f5a623"]
# Cores de cabelo
CABELO_CORs = ["#2a3a5c", "#2d4a3d", "#5b463c", "#3d2b1f"]

def make_material(name, hex_color, metallic=0.0, roughness=0.6):
    """Cria um material Principled BSDF com cor base."""
    m = bpy.data.materials.new(name)
    m.diffuse_color = (int(hex_color[1:3],16)/255, int(hex_color[3:5],16)/255, int(hex_color[5:7],16)/255)
    m.use_nodes = True
    node = m.node_tree.nodes.get("Principled BSDF")
    if node:
        node.inputs["Base Color"].default_value = (int(hex_color[1:3],16)/255, int(hex_color[3:5],16)/255, int(hex_color[5:7],16)/255, 1.0)
        node.inputs["Metallic"].default_value = metallic
        node.inputs["Roughness"].default_value = roughness
    return m

def body_part(name, verts, faces, material, root):
    """Cria um objeto de malha com material atribuído."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(ob)
    ob.parent = root
    if material:
        mesh.materials.append(material)
    return ob

def locate_feet(ob):
    """Ajusta posição do objeto para que pés fiquem no chão (y=0)."""
    bbox = [ob.matrix_world @ Vector(v) for v in ob.data.bounding_box]
    ys = [v.y for v in bbox]
    min_y = min(ys)
    # Move object so lowest point has y=0
    ob.location.y -= min_y

def create_head(material, root, skin_variation=0):
    """Cria cabeça estilizada low-poly."""
    skin_base = PELE_CORs[skin_variation]
    # Cabeça oval/round baixa poly
    vertices = [
        # Contorno da cabeça
        (-0.15, 0.25, 0.0), (0.15, 0.25, 0.0), (0.15, -0.15, 0.0), (-0.15, -0.15, 0.0),
        # Parte de trás da cabeça
        (-0.25, 0.10, -0.20), (0.25, 0.10, -0.20), (0.25, -0.30, -0.20), (-0.25, -0.30, -0.20),
        # Topo da cabeça
        (0.0, 0.55, 0.0),
    ]
    faces = [
        (0,1,2,3),  # base da cabeça
        (4,5,6,7),  # base traseira
        (0,4,5,1),  # lado direito frontal
        (1,5,6,2),  # topo frontal
        (2,6,7,3),  # lado esquerdo traseiro
        (7,3,0,4),  # trás conectando base
        (8,0,1,5),  # topo frontal
        (8,1,2,6),  # topo lateral
        (8,2,3,7),  # topo traseiro
        (8,3,0,4),  # topo conectando base
    ]
    ob = body_part("cabeca", vertices, faces, material, root)
    return ob

def create_torso(material, root, skin_variation=0):
    """Cria tronco estilizado low-poly."""
    skin_base = PELE_CORs[skin_variation]
    vertices = [
        # Parte frontal do tronco
        (-0.25, 0.25, 0.10), (0.25, 0.25, 0.10), (0.25, -0.60, 0.10), (-0.25, -0.60, 0.10),
        # Parte de trás do tronco
        (-0.30, 0.20, -0.20), (0.30, 0.20, -0.20), (0.30, -0.70, -0.20), (-0.30, -0.70, -0.20),
        # Costados
        (-0.28, 0.05, 0.05), (0.28, 0.05, 0.05), (0.28, -0.45, 0.05), (-0.28, -0.45, 0.05),
        # Topo do tronco (ombros)
        (-0.35, 0.55, 0.05), (0.35, 0.55, 0.05),
    ]
    faces = [
        (0,1,2,3),  # base frontal
        (4,5,6,7),  # base traseira
        (0,4,5,1),  # lado direito frontal
        (5,6,2,1),  # topo frontal direito
        (2,6,7,3),  # lado direito traseiro
        (7,3,0,4),  # trás conectando base
        # Costas
        (4,7,6,5),
        # Ombros
        (8,9,5,6),  # ombro direito
    ]
    ob = body_part("tronco", vertices, faces, material, root)
    return ob

def create_arms(material, root, skin_variation=0):
    """Cria braços estilizados low-poly."""
    skin_base = PELE_CORs[skin_variation]
    # Braço direito
    vertices_r = [
        (-0.15, 0.30, 0.0), (0.15, 0.30, 0.0), (0.15, -0.50, 0.0), (-0.15, -0.50, 0.0),
        # cotovelo
        (-0.12, 0.05, 0.0), (0.12, 0.05, 0.0),
    ]
    faces_r = [
        (0,1,2,3),  # upper arm
        (4,5),  # referencia cotovelo (linha)
    ]
    ob_r = body_part("braco_direito", vertices_r, faces_r, material, root)
    
    # Braço esquerdo (espeelhado)
    vertices_l = [
        (-0.15, 0.30, 0.0), (0.15, 0.30, 0.0), (0.15, -0.50, 0.0), (-0.15, -0.50, 0.0),
        # cotovelo
        (-0.12, 0.05, 0.0), (0.12, 0.05, 0.0),
    ]
    faces_l = [
        (0,1,2,3),  # upper arm
        (4,5),
    ]
    ob_l = body_part("braco_esquerdo", vertices_l, faces_l, material, root)
    
    return ob_r, ob_l

def create_legs(material, root, skin_variation=0):
    """Cria pernas estilizadas low-poly."""
    skin_base = PELE_CORs[skin_variation]
    # Perna direita
    vertices_d = [
        (-0.10, 0.80, 0.05), (0.10, 0.80, 0.05), (0.10, -1.20, 0.05), (-0.10, -1.20, 0.05),
        # tornozelo
        (-0.08, 0.30, 0.05), (0.08, 0.30, 0.05),
    ]
    faces_d = [
        (0,1,2,3),  # upper leg
        (4,5),
    ]
    ob_d = body_part("perna_direita", vertices_d, faces_d, material, root)
    
    # Perna esquerda (espeelhado)
    vertices_e = [
        (-0.10, 0.80, 0.05), (0.10, 0.80, 0.05), (0.10, -1.20, 0.05), (-0.10, -1.20, 0.05),
        # tornozelo
        (-0.08, 0.30, 0.05), (0.08, 0.30, 0.05),
    ]
    faces_e = [
        (0,1,2,3),  # upper leg
        (4,5),
    ]
    ob_e = body_part("perna_esquerda", vertices_e, faces_e, material, root)
    
    return ob_d, ob_e

def create_feet(material, root, skin_variation=0):
    """Cria pés baixos e planos."""
    skin_base = PELE_CORs[skin_variation]
    # Pé direito
    vertices_pd = [
        (-0.12, -1.22, 0.02), (0.12, -1.22, 0.02), (0.12, -1.35, 0.02), (-0.12, -1.35, 0.02),
    ]
    faces_pd = [(0,1,2,3)]
    ob_pd = body_part("pe_direita", vertices_pd, faces_pd, material, root)
    
    # Pé esquerdo (espeelhado)
    vertices_pe = [
        (-0.12, -1.22, 0.02), (0.12, -1.22, 0.02), (0.12, -1.35, 0.02), (-0.12, -1.35, 0.02),
    ]
    faces_pe = [(0,1,2,3)]
    ob_pe = body_part("pe_esquerda", vertices_pe, faces_pe, material, root)
    
    return ob_pd, ob_pe

def create_hair(name, root, location, color_hex, hair_type="curto"):
    """Cria cabelo estilizado low-poly."""
    vertices = [
        (0.0, location[1], 0.0),  # topo
        (-0.20, location[1] - 0.30, 0.0), (-0.10, location[1] - 0.10, 0.0), # esquerda
        (0.10, location[1] - 0.10, 0.0), (0.20, location[1] - 0.30, 0.0), # direita
    ]
    faces = [(0,1,2), (0,2,3)]  # dois triângulos
    
    ob = body_part(name, vertices, faces, root.materials[0] if root.materials else None, root)
    # Aplicar cor do cabelo através de material
    if not ob.data.materials:
        mat_hair = bpy.data.materials.new(name+"_hair")
        ob.data.materials.append(mat_hair)
    # Simples: atribuímos a cor como difusa
    hair_mat = ob.data.materials[-1]
    hair_mat.diffuse_color = (int(color_hex[1:3],16)/255, int(color_hex[3:5],16)/255, int(color_hex[5:7],16)/255)
    hair_mat.use_nodes = True
    node = hair_mat.node_tree.nodes.get("Principled BSDF")
    if node:
        node.inputs["Base Color"].default_value = (int(color_hex[1:3],16)/255, int(color_hex[3:5],16)/255, int(color_hex[5:7],16)/255, 1.0)
        node.inputs["Roughness"].default_value = 0.8
    ob.location = location
    return ob

def create_ropa_superior(name, root, material, skin_variation=0):
    """Cria roupa superior com volume próprio."""
    # Base da camisa/suja com volume
    cor_roupa = ROUPA_CORs[skin_variation]
    vertices = [
        # Frente
        (-0.30, 0.25, 0.15), (0.30, 0.25, 0.15), (0.30, -0.80, 0.15), (-0.30, -0.80, 0.15),
        # Costas (um pouco maior)
        (-0.35, 0.20, -0.15), (0.35, 0.20, -0.15), (0.35, -0.85, -0.15), (-0.35, -0.85, -0.15),
    ]
    faces = [
        (0,1,2,3),  # base frontal
        (4,5,6,7),  # base posterior
        (0,4,5,1),  # lado direito frontal
        (4,5,6,7),  # costas
        (2,6,7,3),  # lado traseiro baixo
    ]
    ob = body_part(name, vertices, faces, material, root)
    ob.location = (0, 0.1, 0.02)
    return ob

def create_calca(name, root, material, skin_variation=0):
    """Cria calças/calças de trabalho com volume."""
    cor_roupa = ROUPA_CORs[skin_variation]
    # Calças com pernas separadas
    vertices = [
        # Perna direita
        (-0.10, 0.75, 0.10), (0.10, 0.75, 0.10), (0.10, -1.25, 0.10), (-0.10, -1.25, 0.10),
        # Perna esquerda
        (-0.10, 0.75, -0.15), (0.10, 0.75, -0.15), (0.10, -1.25, -0.15), (-0.10, -1.25, -0.15),
    ]
    faces = [
        (0,1,2,3),  # perna direita base
        (4,5,6,7),  # perna esquerda base
        (0,4,5,1),  # conexão frontal
        (2,6,7,3),  # conexão traseira
    ]
    ob = body_part(name, vertices, faces, material, root)
    ob.location = (0, 0.0, 0.0)
    return ob

def create_sapatos(name, root, material, skin_variation=0):
    """Cria calçado simples."""
    cor_roupa = ROUPA_CORs[skin_variation]
    # Sapato direito
    vertices_pd = [
        (-0.10, -1.37, 0.03), (0.10, -1.37, 0.03), (0.10, -1.55, 0.03), (-0.10, -1.55, 0.03),
    ]
    faces_pd = [(0,1,2,3)]
    ob_pd = body_part("sapato_direita", vertices_pd, faces_pd, material, root)
    
    # Sapato esquerdo
    vertices_pe = [
        (-0.10, -1.37, -0.05), (0.10, -1.37, -0.05), (0.10, -1.55, -0.05), (-0.10, -1.55, -0.05),
    ]
    faces_pe = [(0,1,2,3)]
    ob_pe = body_part("sapato_esquerda", vertices_pe, faces_pe, material, root)
    
    return ob_pd, ob_pe

def criar_personagem(tipo, material_skin, material_ropa, root):
    """Cria um personagem completo baseado no tipo especificado."""
    # Posicionamento base
    base_y = 0.5  # pés no chão após ajuste
    
    if tipo == "jovem":
        # Morador jovem: sapatilhas, postura descontraída
        head = create_head(material_skin, root, skin_variation=0)
        torso = create_torso(material_skin, root, skin_variation=0)
        arm_r, arm_l = create_arms(material_skin, root, skin_variation=0)
        leg_d, leg_e = create_legs(material_skin, root, skin_variation=0)
        foot_r, foot_l = create_feet(material_skin, root, skin_variation=0)
        
        # cabelo curto estilo jovem
        create_hair("cabelo_jovem", root, (0, 0.70, 0.05), CABELO_CORs[0], "curto")
        
        # Ropa jovem: camiseta + calça
        ropa = create_ropa_superior("camiseta", root, material_ropa, skin_variation=0)
        calca = create_calca("calca_jovem", root, material_ropa, skin_variation=0)
        
        # Sapatos baixos
        sapato_r, sapato_l = create_sapatos("sapato_jovem", root, material_ropa, skin_variation=0)
        
        # Ajustar rotação de braços para postura relaxada
        arm_r.rotation_euler = (0, 0, -0.2)
        arm_l.rotation_euler = (0, 0, 0.2)
        
    elif tipo == "adulta":
        # Moradora adulta: vestuário quotidiano, silhueta e penteado diferentes
        head = create_head(material_skin, root, skin_variation=1)
        torso = create_torso(material_skin, root, skin_variation=1)
        arm_r, arm_l = create_arms(material_skin, root, skin_variation=1)
        leg_d, leg_e = create_legs(material_skin, root, skin_variation=1)
        foot_r, foot_l = create_feet(material_skin, root, skin_variation=1)
        
        # Cabelo longo/estilo adulto
        create_hair("cabelo_adulta", root, (0, 0.85, 0.05), CABELO_CORs[1], "longo")
        
        # Ropa: blusa + saia/calça
        ropa = create_ropa_superior("blusa", root, material_ropa, skin_variation=1)
        calca = create_calca("calca_adulta", root, material_ropa, skin_variation=1)
        
        # Acessório: brincos (geometria simples)
        create_hair("brinco_esq", root, (-0.15, 0.30, 0.10), "#ffd700")
        create_hair("brinco_dir", root, (0.15, 0.30, 0.10), "#ffd700")
        
        # Leve inclinação de cabeça
        head.rotation_euler = (0.05, 0, 0)
        
    elif tipo == "trabalhador":
        # Trabalhador: uniforme funcional, calças de trabalho, boné ou equipamento simples
        head = create_head(material_skin, root, skin_variation=2)
        torso = create_torso(material_skin, root, skin_variation=2)
        arm_r, arm_l = create_arms(material_skin, root, skin_variation=2)
        leg_d, leg_e = create_legs(material_skin, root, skin_variation=2)
        foot_r, foot_l = create_feet(material_skin, root, skin_variation=2)
        
        # Boné
        create_hair("boné", root, (0, 0.95, 0.15), CABELO_CORs[2], "boné")
        
        # Ropa de trabalho: camisa + calças de trabalho
        ropa = create_ropa_superior("camisa_trabalho", root, material_ropa, skin_variation=2)
        # Mangas dobradas
        arm_r.rotation_euler = (0.1, 0, -0.3)
        arm_l.rotation_euler = (0.1, 0, 0.3)
        
        calca = create_calca("calca_trabalho", root, material_ropa, skin_variation=2)
        
        # Ferramenta simples no bolso (retângulo pequeno)
        vertices_tool = [(-0.05, -0.15, 0.30), (0.05, -0.15, 0.30), (0.05, -0.40, 0.30), (-0.05, -0.40, 0.30)]
        faces_tool = [(0,1,2,3)]
        ob_tool = body_part("ferramenta_pocket", vertices_tool, faces_tool, material_ropa, root)
        ob_tool.location = (0.05, -0.35, 0.32)
        
    elif tipo == "comerciante":
        # Comerciante: avental ou roupa de pequeno comerciante, aparência distinta
        head = create_head(material_skin, root, skin_variation=3)
        torso = create_torso(material_skin, root, skin_variation=3)
        arm_r, arm_l = create_arms(material_skin, root, skin_variation=3)
        leg_d, leg_e = create_legs(material_skin, root, skin_variation=3)
        foot_r, foot_l = create_feet(material_skin, root, skin_variation=3)
        
        # Avental sobre a frente
        avental = body_part("avental", [
            (-0.35, 0.20, 0.20), (0.35, 0.20, 0.20), (0.35, -0.90, 0.20), (-0.35, -0.90, 0.20),
        ], material_ropa, root)
        avental.location = (0, 0.0, 0.10)
        
        # Cabelo arrumado
        create_hair("cabelo_comerciante", root, (0, 0.78, 0.0), CABELO_CORs[3], "curto_arrumado")
        
        # Ropa: camisa com detalhes + calça
        ropa = create_ropa_superior("camisa_comerciante", root, material_ropa, skin_variation=3)
        
        # Acessório: colar/garfo simples
        vertices_colar = [(-0.12, 0.40, 0.12), (0.12, 0.40, 0.12), (0.12, 0.35, 0.12), (-0.12, 0.35, 0.12)]
        faces_colar = [(0,1,2,3)]
        ob_colar = body_part("colar", vertices_colar, faces_colar, material_ropa, root)
        ob_colar.location = (0, 0.4, 0.12)
        
        # Leve inclinação para frente
        torso.rotation_euler = (0.02, 0, 0)
    
    # Ajustar todos os pés para chão
    for child in root.children:
        locate_feet(child)
    
    return root

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    os.makedirs(OUT, exist_ok=True)
    
    # Cores de pele e materiais compartilhados
    cores_pele = PELE_CORs
    cores_roupa = ROUPA_CORs
    
    jobs = [
        ("jovem", cores_pele[0], cores_roupa[0]),
        ("adulta", cores_pele[1], cores_roupa[1]),
        ("trabalhador", cores_pele[2], cores_roupa[2]),
        ("comerciante", cores_pele[3], cores_roupa[3]),
    ]
    
    made = []
    for name, cor_pele, cor_roupa in jobs:
        # Criar material de pele
        mat_skin = make_material("skin_"+name, cor_pele, metallic=0.02, roughness=0.55)
        # Criar material de roupa
        mat_ropa = make_material("roupa_"+name, cor_roupa, metallic=0.05, roughness=0.70)
        
        # Criar raiz do personagem
        root = bpy.data.objects.new("personagem_"+name, None)
        bpy.context.collection.objects.link(root)
        
        # Criar personagem
        criar_personagem(name, mat_skin, mat_ropa, root)
        
        # Posicionar personagem no chão
        root.location = (0, 0, 0)
        locate_feet(root)
        
        # Ajustar câmera/escala - personagens devem ser menores que edifícios
        # Escala 0.1 como usado nos veículos e edifícios
        root.scale = (0.1, 0.1, 0.1)
        
        filepath = os.path.join(OUT, name+".glb")
        export(root, filepath)
        print("OK", name, "- exportado para", filepath)
        made.append(name)
        
        # Limpar para próximo personagem
        for ob in root.children_recursive:
            bpy.data.objects.remove(ob, do_unlink=True)
    
    print("RESULTADO", len(made), "/ 4 personagens")
    if len(made) != 4:
        raise RuntimeError("Lote C incompleto")

def export(root, filepath):
    bpy.ops.object.select_all(action="DESELECT")
    for ob in root.children_recursive:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.export_scene.gltf(filepath=filepath, export_format="GLB",
        use_selection=True, export_yup=True, export_apply=True)

if __name__ == "__main__":
    main()