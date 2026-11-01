# Veículos V2 — Morro Acima, low-poly Blender 4.2
# Cada execução exporta 4 modelos GLB individuais. Não altera edifícios nem main.
# Blender Windows (a partir da pasta do jogo):
# & "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P "ferramentas/blender/veiculos_v2.py" -- "ferramentas/glb/loteB_veiculos/hatchback.glb"
#
# O argumento é usado para determinar a PASTA; os quatro nomes de saída são fixos.
# Unidades Blender em metros: export_yup=True; galeria usa scale=.1.
import bpy
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
DEST = ARGS[0] if ARGS else os.path.join(ROOT, "ferramentas", "glb", "loteB_veiculos", "hatchback.glb")
DEST = os.path.abspath(DEST)
OUT_DIR = os.path.dirname(DEST) if DEST.lower().endswith(".glb") else DEST

def rgb(hex_color):
    h = hex_color.lstrip("#")
    vals = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    def linear(u):
        return u / 12.92 if u <= 0.04045 else ((u + 0.055) / 1.055) ** 2.4
    return tuple(linear(v) for v in vals) + (1.0,)

def mat(name, color, metallic=0.0, roughness=0.75):
    m = bpy.data.materials.new(name)
    m.diffuse_color = rgb(color)
    m.use_nodes = True
    principled = m.node_tree.nodes.get("Principled BSDF")
    principled.inputs["Base Color"].default_value = rgb(color)
    principled.inputs["Metallic"].default_value = metallic
    principled.inputs["Roughness"].default_value = roughness
    m.use_backface_culling = False
    return m

def materials(body_hex):
    return {
        "body": mat("carroceria", body_hex, 0.12, 0.55),
        "glass": mat("vidros_fumados", "#344c59", 0.05, 0.35),
        "tire": mat("borracha", "#242527"),
        "hub": mat("aro_metal", "#8b9298", 0.65, 0.36),
        "black": mat("borracha_preta", "#101719"),
        "white": mat("farol", "#ecdfac"),
        "red": mat("lanterna", "#bc3b35"),
        "orange": mat("seta", "#e8a23a"),
        "seat": mat("assento", "#303236"),
    }

def obj(name, mesh, material, root):
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(ob)
    ob.parent = root
    ob.data.materials.append(material)
    return ob

def cube(name, position, size, material, root):
    x, y, z = position
    sx, sy, sz = size
    verts = [(x+sx*i/2, y+sy*j/2, z+sz*k/2)
             for i,j,k in ((-1,-1,-1), (1,-1,-1), (1,1,-1), (-1,1,-1),
                           (-1,-1,1), (1,-1,1), (1,1,1), (-1,1,1))]
    faces = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    return obj(name, mesh, material, root)

def polygon(name, coords, material, root):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(coords, [], [list(range(len(coords)))])
    mesh.update()
    return obj(name, mesh, material, root)

def cylinder(name, xyz, radius, depth, material, root, vertices=12):
    # Primitiva com eixo X para rodas girarem em torno do próprio eixo.
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius,
        depth=depth, end_fill_type="NGON", location=xyz,
        rotation=(0, math.pi/2, 0))
    ob = bpy.context.object
    ob.name = name
    ob.data.materials.append(material)
    ob.parent = root
    return ob

def rodas(root, mt, largura, y_dianteiro, y_traseiro, raio=.35):
    for eixo, y in (("front",y_dianteiro), ("rear",y_traseiro)):
        for side, sign in (("L",-1), ("R",1)):
            x = sign * (largura / 2 - .06)
            cylinder("wheel_" + eixo + "_" + side, (x,y,raio), raio,.20,mt["tire"],root,14)
            cylinder("hub_" + eixo + "_" + side, (x+sign*.11,y,raio),
                     raio*.50,.035,mt["hub"],root,10)

def cabine(root, mt, width, y_f, y_r, base_z, top_z, inset_f=.35, inset_r=.35):
    # Prisma trapezoidal (para-brisas inclinado), não caixa de edifício.
    w = width*.5
    wt = max(.2,w-.12)
    yf2, yr2 = y_f+inset_f, y_r-inset_r
    verts = [
        (-w,y_f,base_z),(w,y_f,base_z),(w,y_r,base_z),(-w,y_r,base_z),
        (-wt,yf2,top_z),(wt,yf2,top_z),(wt,yr2,top_z),(-wt,yr2,top_z)
    ]
    faces = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    mesh=bpy.data.meshes.new("cabin_mesh")
    mesh.from_pydata(verts, [], faces); mesh.update()
    obj("cabine_trapezoidal",mesh,mt["body"],root)
    # Superfícies de vidro externas, com pequeno afastamento para evitar z-fighting.
    polygon("windshield",[
        (-wt+.06,yf2-.008,top_z-.06),(wt-.06,yf2-.008,top_z-.06),
        (w-.08,y_f-.015,base_z+.12),(-w+.08,y_f-.015,base_z+.12)
    ],mt["glass"],root)
    polygon("rear_window",[
        (-wt+.07,yr2+.008,top_z-.08),(wt-.07,yr2+.008,top_z-.08),
        (w-.1,y_r+.015,base_z+.13),(-w+.1,y_r+.015,base_z+.13)
    ],mt["glass"],root)
    for sign,side in ((-1,"L"),(1,"R")):
        polygon("side_window_"+side,[
            (sign*(w+.015),y_f+.16,base_z+.16),
            (sign*(wt+.015),yf2+.08,top_z-.09),
            (sign*(wt+.015),yr2-.08,top_z-.09),
            (sign*(w+.015),y_r-.16,base_z+.16)
        ],mt["glass"],root)

def detalhes_carro(root, mt, width, length, wheel_yf, wheel_yr):
    front,back=-length/2,length/2
    for sign,side in ((-1,"L"),(1,"R")):
        cube("headlamp_"+side,(sign*(width/2-.24),front-.03,.91),(.35,.07,.19),mt["white"],root)
        cube("tail_lamp_"+side,(sign*(width/2-.22),back+.03,.87),(.31,.065,.20),mt["red"],root)
        cube("mirror_"+side,(sign*(width/2+.11),wheel_yf+.47,1.30),(.19,.18,.11),mt["black"],root)
        cube("handle_"+side,(sign*(width/2+.007),wheel_yf+.72,1.08),(.02,.13,.025),mt["hub"],root)
    cube("front_bumper",(0,front-.07,.56),(width*.94,.12,.14),mt["black"],root)
    cube("rear_bumper",(0,back+.07,.56),(width*.94,.12,.14),mt["black"],root)
    rodas(root,mt,width,wheel_yf,wheel_yr)

def carro(nome, root, mt):
    if nome=="hatchback":
        width,length=1.67,3.55
        cube("lower_body",(0,0,.79),(width,length,.70),mt["body"],root)
        cube("hood",(0,-1.27,1.12),(width*.95,1.02,.18),mt["body"],root)
        cabine(root,mt,width*.92,-.85,1.55,1.11,1.73,.37,.16)
        detalhes_carro(root,mt,width,length,-1.06,1.08)
    elif nome=="sedan":
        width,length=1.83,4.43
        cube("lower_body",(0,0,.78),(width,length,.72),mt["body"],root)
        cube("hood",(0,-1.63,1.14),(width*.96,1.06,.20),mt["body"],root)
        cube("trunk",(0,1.71,1.12),(width*.96,1.0,.19),mt["body"],root)
        cabine(root,mt,width*.94,-1.15,1.18,1.10,1.69,.42,.42)
        detalhes_carro(root,mt,width,length,-1.40,1.45)
    elif nome=="carrinha":
        width,length=1.92,4.65
        cube("lower_body",(0,0,.78),(width,length,.70),mt["body"],root)
        cube("cargo_box",(0,.59,1.53),(width,3.35,1.24),mt["body"],root)
        cabine(root,mt,width*.96,-2.29,-.81,1.11,2.06,.25,.12)
        # Porta lateral e separação traseira de carga.
        for sign,side in ((-1,"L"),(1,"R")):
            cube("sliding_door_seam_"+side,(sign*(width/2+.008),.70,1.34),(.022,.025,1.16),mt["black"],root)
        detalhes_carro(root,mt,width,length,-1.43,1.50)

def moto(root, mt):
    # Rodas autónomas, cilindros a girar no eixo X; silhueta leve.
    for axle,y in (("front",-0.80),("rear",0.83)):
        cylinder("wheel_"+axle,(0,y,.40),.38,.18,mt["tire"],root,16)
        cylinder("hub_"+axle,(0,y,.40),.18,.205,mt["hub"],root,12)
    cube("engine",(0,.06,.62),(.42,.50,.45),mt["hub"],root)
    cube("tank",(0,-.20,1.02),(.52,.70,.33),mt["body"],root)
    cube("seat",(0,.47,1.10),(.49,.72,.14),mt["seat"],root)
    cube("rear_fender",(0,.89,.83),(.36,.34,.08),mt["body"],root)
    cube("front_fender",(0,-.82,.84),(.35,.36,.08),mt["body"],root)
    # Garfo, quadro diagonal, faróis e guidão.
    cube("fork",(0,-.71,.91),(.10,.11,.96),mt["hub"],root)
    cube("frame",(0,.13,.78),(.13,1.10,.11),mt["black"],root)
    cube("handlebar",(0,-.82,1.47),(.86,.10,.08),mt["hub"],root)
    cube("headlight",(0,-1.00,1.26),(.25,.10,.23),mt["white"],root)
    cube("tail",(0,1.10,1.03),(.21,.10,.12),mt["red"],root)
    for sign,side in ((-1,"L"),(1,"R")):
        cube("mirror_stem_"+side,(sign*.41,-.75,1.60),(.035,.035,.30),mt["hub"],root)
        cube("mirror_"+side,(sign*.42,-.75,1.77),(.17,.10,.11),mt["black"],root)

def descendants(root):
    return [root] + list(root.children_recursive)

def export_one(root, filename):
    bpy.ops.object.select_all(action="DESELECT")
    for ob in descendants(root): ob.select_set(True)
    bpy.context.view_layer.objects.active=root
    bpy.ops.export_scene.gltf(filepath=filename, export_format="GLB",
        use_selection=True, export_yup=True, export_apply=True)

def tris(root):
    result=0
    for o in root.children_recursive:
        if o.type!="MESH": continue
        result += sum(max(0,len(p.vertices)-2) for p in o.data.polygons)
    return result

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    os.makedirs(OUT_DIR,exist_ok=True)
    modelos=[
        ("hatchback","#c77e5c"),
        ("sedan","#6a9666"),
        ("carrinha","#d2ad55"),
        ("moto","#8aaec4"),
    ]
    feitos=[]
    for nome,cor in modelos:
        root=bpy.data.objects.new("veiculo_"+nome,None)
        bpy.context.collection.objects.link(root)
        mt=materials(cor)
        if nome=="moto": moto(root,mt)
        else: carro(nome,root,mt)
        target=os.path.join(OUT_DIR,nome+".glb")
        export_one(root,target)
        print("OK",nome,":",tris(root),"triângulos,",len(root.children_recursive),"partes ->",target)
        feitos.append(nome)
        # Exportação seguinte nunca inclui os objetos anteriores.
        for o in reversed(descendants(root)): bpy.data.objects.remove(o,do_unlink=True)
    print("RESULTADO",len(feitos),"/ 4 veículos")
    if len(feitos)!=4: raise RuntimeError("Lote B incompleto")

if __name__=="__main__":
    main()
