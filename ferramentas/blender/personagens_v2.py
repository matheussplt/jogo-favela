# Morro Acima — Lote C (personagens V2), revisão executável Blender 4.2 LTS
# Uma execução exporta: jovem.glb, adulta.glb, trabalhador.glb, comerciante.glb.
# Na raiz do projeto:
# & "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P "ferramentas/blender/personagens_v2.py" -- "ferramentas/glb/loteC_personagens/jovem.glb"
# Prototipagem experimental: personagens estáticos com partes nomeadas, sem armature ou animação.
import bpy
import math
import os
import sys
from mathutils import Vector

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
DEST = os.path.abspath(ARGS[0]) if ARGS else os.path.join(RAIZ, "ferramentas", "glb", "loteC_personagens", "jovem.glb")
OUT = os.path.dirname(DEST) if DEST.lower().endswith(".glb") else DEST

def cor(hex_color):
    h = hex_color.lstrip("#")
    def conv(v):
        c = int(v, 16) / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (conv(h[0:2]), conv(h[2:4]), conv(h[4:6]), 1.0)

def material(name, color, rough=.79):
    m = bpy.data.materials.new(name)
    m.diffuse_color = cor(color)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = cor(color)
    p.inputs["Roughness"].default_value = rough
    return m

def palette(name, skin, shirt, pants, shoes, hair, accent):
    return {k:material(name+"_"+k,v)
            for k,v in {
                "skin":skin,"shirt":shirt,"pants":pants,"shoes":shoes,
                "hair":hair,"accent":accent,"dark":"#32373a",
                "eye":"#25272a","white":"#e5e0d4","trim":"#8b928e"
            }.items()}

def make_mesh(name, vertices, faces, mat, root):
    m=bpy.data.meshes.new(name)
    m.from_pydata(vertices, [], faces)
    m.validate(verbose=False)
    m.update()
    ob=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(ob)
    ob.parent=root
    m.materials.append(mat)
    return ob

def block(name,center,size,mat,root):
    x,y,z=center;sx,sy,sz=size
    pts=[(x+sx*i*.5,y+sy*j*.5,z+sz*k*.5)
         for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),
                       (-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
    faces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return make_mesh(name,pts,faces,mat,root)

def sphere(name,center,scale,mat,root,subdiv=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=1.0, location=center)
    ob=bpy.context.object
    ob.name=name
    ob.scale=scale
    ob.parent=root
    ob.data.materials.append(mat)
    return ob

def segment(name,start,end,r0,r1,mat,root,sides=8):
    p0,p1=Vector(start),Vector(end)
    direction=(p1-p0).normalized()
    side=direction.cross(Vector((0,1,0)))
    if side.length < 1e-4: side=direction.cross(Vector((1,0,0)))
    side.normalize()
    other=direction.cross(side).normalized()
    vertices=[]
    for p,r in ((p0,r0),(p1,r1)):
        for i in range(sides):
            theta=math.tau*i/sides
            v=p+r*(math.cos(theta)*side+math.sin(theta)*other)
            vertices.append(tuple(v))
    faces=[tuple(reversed(range(sides))),tuple(range(sides,sides*2))]
    faces += [(i,(i+1)%sides,(i+1)%sides+sides,i+sides) for i in range(sides)]
    return make_mesh(name,vertices,faces,mat,root)

def cloth_loft(name,levels,mat,root):
    # Levels (altura Z, semi-largura X, semi-profundidade Y).
    verts=[]
    for z,w,d in levels:
        verts.extend([(-w,-d,z),(w,-d,z),(w,d,z),(-w,d,z)])
    faces=[(3,2,1,0)]
    for j in range(len(levels)-1):
        k=4*j
        for i in range(4):
            faces.append((k+i,k+(i+1)%4,k+4+(i+1)%4,k+4+i))
    b=4*(len(levels)-1)
    faces.append((b,b+1,b+2,b+3))
    return make_mesh(name,verts,faces,mat,root)

def face(root,m):
    # Frente orientada para -Y no Blender, +Z no Three.js com export_yup.
    sphere("cabeca", (0,-.008,1.625),(.142,.126,.157),m["skin"],root,2)
    sphere("orelha_E",(-.145,.009,1.606),(.034,.037,.052),m["skin"],root)
    sphere("orelha_D",(.145,.009,1.606),(.034,.037,.052),m["skin"],root)
    sphere("nariz",(0,-.137,1.610),(.026,.026,.036),m["skin"],root)
    for side,x in (("E",-.054),("D",.054)):
        sphere("olho_"+side,(x,-.118,1.665),(.014,.012,.013),m["eye"],root)
        block("sobrancelha_"+side,(x,-.117,1.690),(.049,.011,.009),m["hair"],root)
    block("boca_sutil",(0,-.136,1.566),(.055,.009,.007),m["accent"],root)
    segment("pescoco",(0,0,1.443),(0,0,1.522),.070,.065,m["skin"],root)

def cabelo(root,m,style):
    if style=="curly":
        for i in range(11):
            a=math.pi*2*i/11
            sphere("cacho_"+str(i),(.105*math.cos(a),.086*math.sin(a),1.754),
                   (.066,.063,.061),m["hair"],root)
        sphere("cacho_centro",(0,0,1.775),(.112,.112,.065),m["hair"],root)
    elif style=="long":
        sphere("cabelo_coroa",(0,.018,1.748),(.150,.141,.083),m["hair"],root,2)
        for sign,side in ((-1,"E"),(1,"D")):
            sphere("cabelo_lateral_"+side,(sign*.114,.034,1.548),
                   (.062,.091,.168),m["hair"],root,1)
        sphere("cabelo_atras",(0,.095,1.550),(.133,.065,.18),m["hair"],root)
    elif style=="cap":
        sphere("bone_copa",(0,.009,1.770),(.158,.144,.083),m["hair"],root,1)
        block("bone_aba",(0,-.168,1.732),(.30,.19,.037),m["hair"],root)
        block("bone_selo",(0,-.185,1.750),(.067,.016,.028),m["accent"],root)
    else:
        sphere("cabelo_curto",(0,.025,1.757),(.139,.128,.070),m["hair"],root,1)
        sphere("topete",(0,-.071,1.747),(.092,.050,.053),m["hair"],root,1)

def sapatilhas(root,m,style):
    for sign,side in ((-1,"E"),(1,"D")):
        x=sign*.127
        sphere("calcado_"+side,(x,-.077,.074),(.116,.184,.071),m["shoes"],root,1)
        block("sola_"+side,(x,-.083,.024),(.209,.285,.035),m["white"] if style=="casual" else m["dark"],root)
        if style=="casual":
            block("atacador_"+side,(x,-.174,.121),(.055,.06,.013),m["white"],root)

def corpo(root,m,style):
    # Personagem da altura aproximada de 1,8 m (antes de aplicar escala).
    width = .235 if style=="adulta" else (.290 if style=="trabalhador" else .263)
    waist = .190 if style=="adulta" else (.230 if style=="trabalhador" else .215)
    cloth_loft("camisa",[ (.885,waist,.126),(1.30,width,.165),
                         (1.447,width*.86,.130) ],m["shirt"],root)
    segment("cintura",(0,0,.825),(0,0,.915),.185,.195,m["pants"],root,8)
    for sign,side in ((-1,"E"),(1,"D")):
        x=sign*(width+.012)
        shoulder=(x,0,1.397)
        elbow=(x+sign*.032,-.012,1.180)
        wrist=(x+sign*.060,-.063,.951)
        sleeve=1.125 if style=="trabalhador" else 1.285
        segment("braco_superior_"+side,shoulder,(x+sign*.03,0,sleeve),
                .101,.090,m["shirt"],root)
        if style=="trabalhador":
            segment("manga_comprida_"+side,(x+sign*.03,0,sleeve),wrist,
                    .088,.066,m["shirt"],root)
        else:
            segment("braco_pele_"+side,(x+sign*.03,0,sleeve),wrist,
                    .074,.057,m["skin"],root)
        sphere("mao_"+side,(wrist[0],wrist[1],.902),
               (.063,.054,.079),m["skin"],root)
    # Pernas fisicamente separadas; shorts no jovem, saia na adulta.
    for sign,side in ((-1,"E"),(1,"D")):
        hip=(sign*.126,0,.850)
        knee=(sign*.133,0,.485)
        ankle=(sign*.134,-.014,.149)
        if style=="jovem":
            segment("bermuda_"+side,hip,(knee[0],0,.650),.128,.113,m["pants"],root)
            segment("canela_"+side,(knee[0],0,.648),ankle,.082,.064,m["skin"],root)
        elif style=="adulta":
            segment("perna_"+side,hip,ankle,.118,.076,m["pants"],root)
        else:
            segment("calca_coxa_"+side,hip,knee,.133,.108,m["pants"],root)
            segment("calca_canela_"+side,knee,ankle,.111,.077,m["pants"],root)
    if style=="adulta":
        cloth_loft("saia",[(.615,.345,.252),(.883,.196,.145)],m["pants"],root)
    sapatilhas(root,m,"casual" if style=="jovem" else "outro")
    face(root,m)
    cabelo(root,m, {"jovem":"curly","adulta":"long","trabalhador":"cap","comerciante":"short"}[style])
    if style=="jovem":
        segment("alca_bolsa",(-.16,-.155,1.41),(.16,-.160,.97),
                .023,.023,m["dark"],root,6)
        sphere("bolsinha",(.17,-.132,.975),(.12,.065,.14),m["accent"],root)
    elif style=="adulta":
        sphere("bolsa",(-.36,-.016,.853),(.125,.064,.185),m["accent"],root,1)
        segment("alca_bolsa",(-.35,0,.94),(-.23,0,1.34),.016,.016,m["accent"],root,6)
        for sign,side in ((-1,"E"),(1,"D")):
            sphere("brinco_"+side,(sign*.147,-.013,1.563),
                   (.017,.017,.035),m["accent"],root)
    elif style=="trabalhador":
        # Uniforme e faixas refletoras discretas, sem texturas externas.
        for z in (1.08,1.24):
            block("faixa_uniforme_"+str(z),(0,-.171,z),(.44,.014,.041),m["accent"],root)
        for sign,side in ((-1,"E"),(1,"D")):
            block("faixa_manga_"+side,(sign*(width+.040),-.041,1.267),
                  (.13,.017,.038),m["accent"],root)
        block("bolso_uniforme",(.105,-.179,1.346),(.137,.015,.137),m["dark"],root)
    elif style=="comerciante":
        cloth_loft("avental",[ (.762,.244,.179),(1.235,.212,.178) ],m["accent"],root)
        # Plano da frente do avental e bolso: -Y é a frente.
        block("pano_avental",(0,-.190,.987),(.440,.028,.478),m["accent"],root)
        block("bolso_avental",(0,-.216,.927),(.235,.020,.150),m["dark"],root)
        segment("alca_avental_E",(-.180,-.160,1.27),(-.075,-.138,1.444),
                .018,.018,m["accent"],root,6)
        segment("alca_avental_D",(.180,-.160,1.27),(.075,-.138,1.444),
                .018,.018,m["accent"],root,6)
        block("gola_camisa",(0,-.165,1.391),(.17,.024,.055),m["white"],root)

def export(root,path):
    bpy.ops.object.select_all(action="DESELECT")
    objects=[root]+list(root.children_recursive)
    for o in objects:o.select_set(True)
    bpy.context.view_layer.objects.active=root
    bpy.ops.export_scene.gltf(filepath=path,export_format="GLB",use_selection=True,
                              export_yup=True,export_apply=True)

def triangles(root):
    return sum(max(0,len(p.vertices)-2) for ob in root.children_recursive
               if ob.type=="MESH" for p in ob.data.polygons)

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    os.makedirs(OUT,exist_ok=True)
    jobs=[
      ("jovem","#a87959","#658a9d","#ae9a79","#dcd9ce","#342c2a","#9c6b51",.975),
      ("adulta","#c68e6f","#cc846a","#4d6e82","#766352","#292321","#c7a05e",.931),
      ("trabalhador","#83543c","#4e7081","#344c59","#4d493f","#2b3538","#d4ba6b",1.018),
      ("comerciante","#d4a282","#c7c2ae","#4e5961","#726259","#564137","#9d5349",.965)
    ]
    made=[]
    for name,skin,shirt,pants,shoes,hair,accent,size in jobs:
        root=bpy.data.objects.new("personagem_V2_"+name,None)
        bpy.context.collection.objects.link(root)
        mat=palette(name,skin,shirt,pants,shoes,hair,accent)
        corpo(root,mat,name)
        root.scale=(size,size,size)  # metros reais, não pré-escalar GLB.
        target=os.path.join(OUT,name+".glb")
        export(root,target)
        if not os.path.exists(target) or os.path.getsize(target)<1000:
            raise RuntimeError("Falha ao gerar "+target)
        made.append(name)
        print("OK",name,triangles(root),"triângulos,",
              len(root.children_recursive),"partes ->",target)
        for ob in reversed(list(root.children_recursive)+[root]):
            bpy.data.objects.remove(ob,do_unlink=True)
    print("RESULTADO",len(made),"/ 4 personagens")
    if len(made)!=4:raise RuntimeError("Lote C incompleto")

if __name__=="__main__":
    main()
