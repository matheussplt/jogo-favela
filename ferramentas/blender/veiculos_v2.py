# Morro Acima — Lote B, veículos V2 (revisão de qualidade 02/11/2026)
# Quatro modelos originais estilizados: hatch, sedã, carrinha, moto.
# Uso local (1 comando gera os 4 GLBs):
# blender -b -P ferramentas/blender/veiculos_v2.py -- ferramentas/glb/loteB_veiculos/hatchback.glb
# Blender 4.2 LTS; sem dependências externas; preserva main e simulação.
import bpy
import math
import os
import sys
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
DEST = os.path.abspath(ARGS[0]) if ARGS else os.path.join(ROOT,"ferramentas","glb","loteB_veiculos","hatchback.glb")
OUT = os.path.dirname(DEST) if DEST.lower().endswith(".glb") else DEST

def rgba(hexcolor):
    h = hexcolor.lstrip("#")
    v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    def lin(x): return x/12.92 if x<0.04045 else ((x+.055)/1.055)**2.4
    return tuple(lin(x) for x in v)+(1.0,)

def mat(name, hx, metal=0.0, rough=.63):
    m=bpy.data.materials.new(name)
    m.diffuse_color=rgba(hx)
    m.use_nodes=True
    node=m.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value=rgba(hx)
    node.inputs["Metallic"].default_value=metal
    node.inputs["Roughness"].default_value=rough
    return m

def materials(color):
    return {
      "paint":mat("01_pintura_automotiva",color,.13,.38),
      "paint_dark":mat("02_pintura_sombra","#715e56",.10,.65),
      "glass":mat("03_vidro_azul_petróleo","#365568",.05,.27),
      "glass_hi":mat("04_reflexo_vidro","#7895a0",.0,.42),
      "rubber":mat("05_borracha","#24282b",.0,.92),
      "arch":mat("06_paralamas_escuros","#30373a",.0,.81),
      "chrome":mat("07_aluminio","#9b9f9c",.55,.42),
      "hub":mat("08_aro","#b9beb9",.6,.36),
      "lights":mat("09_farol","#e9e2c0",.0,.4),
      "red":mat("10_lanternas","#be433b",.04,.43),
      "orange":mat("11_seta","#e0a453",.01,.43),
      "dark":mat("12_grade","#161d22",.12,.69),
      "seat":mat("13_estofamento","#3c4141",.02,.8),
      "frame":mat("14_quadro_moto","#44494a",.2,.6),
      "tyreline":mat("15_detalhe_pneu","#54575a",.0,.8),
      "white":mat("16_placa","#e9e4d5",.0,.65)
    }

def mesh_obj(name, verts, faces, m, root):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    ob.parent=root;mesh.materials.append(m)
    return ob

def box(name,center,size,m,root,bevel=0.0):
    x,y,z=center; sx,sy,sz=size
    vertices=[(x+sx*i/2,y+sy*j/2,z+sz*k/2)
       for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),
                     (-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
    faces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    ob=mesh_obj(name,vertices,faces,m,root)
    if bevel:
        mod=ob.modifiers.new("cantinhos_limpidos","BEVEL")
        mod.width=bevel;mod.segments=1
        mod.affect="EDGES"
        mod2=ob.modifiers.new("normais","WEIGHTED_NORMAL")
        mod2.keep_sharp=True
    return ob

def panel(name, points, m, root):
    return mesh_obj(name,points,[tuple(range(len(points)))],m,root)

def tube(name, p0, p1, radius, m, root, sides=8):
    p0,p1=Vector(p0),Vector(p1)
    delta=p1-p0
    if delta.length<.001: return None
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=radius,
       depth=delta.length, location=(p0+p1)/2)
    ob=bpy.context.object
    ob.rotation_euler=delta.to_track_quat("Z","Y").to_euler()
    ob.name=name;ob.data.materials.append(m);ob.parent=root
    return ob

def cylinder_x(name,at,r,depth,m,root,n=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=depth,
       location=at,rotation=(0,math.pi/2,0))
    ob=bpy.context.object;ob.name=name;ob.data.materials.append(m);ob.parent=root
    return ob

def loft(name,sections,m,root):
    # Cada secção=(y, semi_largura, zbaixo, zcima), oito cantos facetados.
    vertices=[]
    for y,w,zlow,zhigh in sections:
        ch=.075
        vertices += [
          (-w+.10,y,zlow),(w-.10,y,zlow),(w,y,zlow+ch),
          (w,y,zhigh-ch),(w-.10,y,zhigh),(-w+.10,y,zhigh),
          (-w,y,zhigh-ch),(-w,y,zlow+ch)
        ]
    faces=[tuple(reversed(tuple(range(8))))]
    for j in range(len(sections)-1):
        for k in range(8):
            a=j*8+k;b=j*8+(k+1)%8
            faces.append((a,b,b+8,a+8))
    offset=(len(sections)-1)*8
    faces.append(tuple(range(offset,offset+8)))
    return mesh_obj(name,vertices,faces,m,root)

def cabin(root,mt,base_half,yf,yr,zb,zt,front_slope,rear_slope,window_count=2):
    # Volume real trapezoidal, duas faces de vidro laterais com pilares.
    wt=base_half-.135
    tf=yf+front_slope;tr=yr-rear_slope
    verts=[
      (-base_half,yf,zb),(base_half,yf,zb),
      (base_half,yr,zb),(-base_half,yr,zb),
      (-wt,tf,zt),(wt,tf,zt),
      (wt,tr,zt),(-wt,tr,zt)
    ]
    faces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    mesh_obj("cabine_esculpida",verts,faces,mt["paint"],root)
    tlo=.12;tup=.10
    zlo=zb+tlo;zhi=zt-tup
    ratio_lo=(zlo-zb)/(zt-zb)
    ratio_hi=(zhi-zb)/(zt-zb)
    yfl=yf+front_slope*ratio_lo;yfh=yf+front_slope*ratio_hi
    yrl=yr-rear_slope*ratio_lo;yrh=yr-rear_slope*ratio_hi
    xlo=base_half-(base_half-wt)*ratio_lo
    xhi=base_half-(base_half-wt)*ratio_hi
    # Para-brisas: vidro trapezoidal único inclinado.
    panel("para_brisa",[
      (-xlo*.88,yfl-.014,zlo),(xlo*.88,yfl-.014,zlo),
      (xhi*.91,yfh-.014,zhi),(-xhi*.91,yfh-.014,zhi)
    ],mt["glass"],root)
    panel("vidro_traseiro",[
      (xlo*.84,yrl+.014,zlo),(-xlo*.84,yrl+.014,zlo),
      (-xhi*.88,yrh+.014,zhi),(xhi*.88,yrh+.014,zhi)
    ],mt["glass"],root)
    for sign,side in ((-1,"E"),(1,"D")):
        # 2 ou 3 janelas laterais. Os pilares continuam visíveis.
        for j in range(window_count):
            aa=j/window_count; bb=(j+1)/window_count
            margin=.055
            al=aa+(margin if j else .03)
            bl=bb-(margin if j<window_count-1 else .035)
            low0=yfl+(yrl-yfl)*al; low1=yfl+(yrl-yfl)*bl
            high0=yfh+(yrh-yfh)*al;high1=yfh+(yrh-yfh)*bl
            panel("vidro_lateral_"+side+"_"+str(j),[
               (sign*(xlo+.012),low0,zlo),
               (sign*(xlo+.012),low1,zlo),
               (sign*(xhi+.012),high1,zhi),
               (sign*(xhi+.012),high0,zhi)
            ],mt["glass"],root)
        # Friso horizontal na base das janelas.
        tube("friso_janela_"+side,
             (sign*(base_half+.015),yf+.035,zb+.06),
             (sign*(base_half+.015),yr-.035,zb+.06),.015,mt["arch"],root,5)
    # Reflexo discreto no parabrisas (não cartoon brilhante).
    tube("reflexo_parabrisa",
         (-xlo*.63,yfl-.019,zlo+.045),
         (-xhi*.28,yfh-.019,zhi-.05),.013,mt["glass_hi"],root,5)

def arch(root,mt,sign,width,yc,zcen,r):
    # Linha contínua do para-lama: arco superior escuro no lado do veículo.
    x=sign*(width/2+.012)
    pts=[]
    for i in range(11):
        angle=math.pi*i/10
        y=yc+math.cos(angle)*(r+.065)
        z=zcen+math.sin(angle)*(r+.065)
        pts.append((x,y,z))
    for i in range(len(pts)-1):
        tube("arco_da_roda",pts[i],pts[i+1],.035,mt["arch"],root,6)

def wheels(root,mt,width,front,rear,r=.35):
    for side,sign in (("E",-1),("D",1)):
      for axle,y in (("frente",front),("traseira",rear)):
        x=sign*(width/2-.04)
        cylinder_x("roda_"+axle+"_"+side,(x,y,r),r,.23,mt["rubber"],root,16)
        cylinder_x("calota_"+axle+"_"+side,(x+sign*.125,y,r),
                   r*.61,.038,mt["hub"],root,12)
        cylinder_x("centro_"+axle+"_"+side,(x+sign*.151,y,r),
                   r*.20,.05,mt["arch"],root,10)
        for i in range(5):
            angle=math.pi*2*i/5
            yy=y+math.cos(angle)*r*.42
            zz=r+math.sin(angle)*r*.42
            tube("raio_aro", (x+sign*.16,y,r),
                 (x+sign*.16,yy,zz),.023,mt["chrome"],root,5)
        arch(root,mt,sign,width,y,r,r)

def car_front(root,mt,w,front,rear,grille=True):
    for side,sgn in (("E",-1),("D",1)):
       x=sgn*(w/2-.26)
       box("farol_"+side,(x,front-.033,.87),(.38,.06,.16),mt["lights"],root,bevel=.025)
       box("seta_"+side,(sgn*(w/2-.065),front-.025,.84),(.08,.055,.11),mt["orange"],root)
       box("lanterna_traseira_"+side,(x,rear+.035,.86),(.29,.065,.20),mt["red"],root)
       box("espelho_"+side,(sgn*(w/2+.08),front+.95,1.27),(.18,.22,.10),mt["arch"],root,bevel=.027)
    if grille:
       box("grade_frontal",(0,front-.042,.67),(w*.38,.055,.16),mt["dark"],root)
       for i in range(3):
          box("lamina_da_grade",(0,front-.08,.63+i*.035),(w*.34,.018,.014),mt["chrome"],root)
    box("parachoque_frontal",(0,front-.12,.48),(w*.96,.13,.15),mt["arch"],root,bevel=.03)
    box("parachoque_traseiro",(0,rear+.09,.48),(w*.96,.11,.14),mt["arch"],root,bevel=.03)
    box("placa_frontal",(0,front-.09,.54),(.33,.014,.085),mt["white"],root)
    box("placa_traseira",(0,rear+.095,.58),(.33,.014,.085),mt["white"],root)

def side_details(root,mt,w,front,rear,n_doors):
    for side,sign in (("E",-1),("D",1)):
       x=sign*(w/2+.017)
       box("borracha_lateral_"+side,(x,(front+rear)/2,.55),(.017,rear-front-.18,.035),mt["arch"],root)
       for i in range(1,n_doors+1):
           y=front+(.75+(rear-front-1.5)*(i-.5)/n_doors)
           box("macaneta_"+side,(x+sign*.012,y,1.02),(.026,.115,.027),mt["chrome"],root)
           if i<n_doors:
               seam=front+.75+(rear-front-1.5)*i/n_doors
               box("linha_porta_"+side,(x,seam,.83),(.012,.016,.43),mt["paint_dark"],root)
       # Retrovisor na região da porta frontal
       box("marcador_lateral_"+side,(x,front+.32,.89),(.025,.12,.055),mt["orange"],root)

def hatch(root,mt):
    W,L=1.70,3.75
    front,rear=-L/2,L/2
    loft("carroceria_hatch",[
        (front,W*.455,.44,.86),(front+.18,W*.49,.39,.96),
        (-.72,W*.50,.36,1.10),(.90,W*.50,.38,1.09),
        (rear-.14,W*.49,.43,1.05),(rear,W*.465,.47,.87)
    ],mt["paint"],root)
    cabin(root,mt,W*.465,-.85,1.50,1.09,1.68,.53,.26,2)
    car_front(root,mt,W,front,rear)
    side_details(root,mt,W,front,rear,2)
    wheels(root,mt,W,-1.08,1.11,.34)
    box("aerofolio_discreto",(0,1.47,1.70),(W*.80,.13,.06),mt["paint_dark"],root)
    for side,sgn in (("E",-1),("D",1)):
        tube("costura_do_teto", (sgn*.60,-.29,1.71),(sgn*.60,1.20,1.71),.013,mt["paint_dark"],root,5)

def sedan(root,mt):
    W,L=1.81,4.65
    front,rear=-L/2,L/2
    loft("carroceria_sedan",[
       (front,W*.44,.45,.81),(front+.17,W*.49,.40,.92),
       (-.98,W*.50,.36,1.09),(.91,W*.50,.36,1.08),
       (rear-.75,W*.49,.41,1.04),(rear-.12,W*.48,.44,.97),
       (rear,W*.44,.49,.78)
    ],mt["paint"],root)
    cabin(root,mt,W*.466,-1.04,1.08,1.07,1.65,.48,.45,2)
    car_front(root,mt,W,front,rear)
    side_details(root,mt,W,front,rear,2)
    wheels(root,mt,W,-1.49,1.41,.36)
    box("tampa_do_porta_malas",(0,1.71,1.08),(W*.86,.93,.045),mt["paint"],root,bevel=.017)
    for side,sgn in (("E",-1),("D",1)):
        tube("friso_cromado_"+side,(sgn*(W/2+.013),-.90,1.10),
             (sgn*(W/2+.013),1.13,1.09),.012,mt["chrome"],root,6)

def van(root,mt):
    W,L=1.97,4.85
    front,rear=-L/2,L/2
    loft("base_utilitario",[
       (front,W*.45,.45,.89),(front+.25,W*.5,.38,1.04),
       (-.90,W*.50,.40,1.04),(rear-.18,W*.5,.43,1.00),
       (rear,W*.46,.48,.88)
    ],mt["paint"],root)
    # Carroçaria de carga quase vertical, recuo discreto do teto.
    loft("caixa_de_carga",[
       (-.69,W*.49,1.00,2.12),
       (rear-.16,W*.49,1.00,2.12),
       (rear,W*.465,1.00,2.03)
    ],mt["paint"],root)
    cabin(root,mt,W*.475,-2.23,-.71,1.05,2.11,.37,.07,1)
    car_front(root,mt,W,front,rear)
    side_details(root,mt,W,front,rear,1)
    wheels(root,mt,W,-1.62,1.52,.39)
    for sign,side in ((-1,"E"),(1,"D")):
        x=sign*(W*.5+.012)
        box("porta_deslizante_limite_"+side,(x,.57,1.51),(.012,.024,.86),mt["paint_dark"],root)
        box("porta_deslizante_puxador_"+side,(x+.009*sign,.30,1.35),(.017,.17,.06),mt["arch"],root)
        box("vinco_da_lateral_"+side,(x,.67,1.06),(.012,2.9,.027),mt["chrome"],root)
        # Pequeno retrovisor alto do utilitário.
        box("espelho_utilitario_"+side,(sign*(W/2+.16),-1.30,1.60),(.25,.17,.18),mt["arch"],root)
    box("friso_traseiro",(0,rear+.02,1.13),(W*.93,.033,.08),mt["arch"],root)
    box("divisao_portas_traseiras",(0,rear+.022,1.62),(.028,.035,1.03),mt["arch"],root)
    box("luz_freio_central",(0,rear+.026,2.02),(.28,.032,.07),mt["red"],root)

def moto_wheel(root,mt,yloc):
    r=.355
    cylinder_x("pneu_moto",(0,yloc,r),r,.18,mt["rubber"],root,20)
    cylinder_x("aro_moto",(0,yloc,r),r*.67,.192,mt["hub"],root,16)
    cylinder_x("cubo_moto",(0,yloc,r),r*.19,.215,mt["arch"],root,12)
    for i in range(8):
        a=i*2*math.pi/8
        tube("raio",(-.11,yloc,r),
            (-.11,yloc+math.cos(a)*r*.60,r+math.sin(a)*r*.60),.013,mt["chrome"],root,5)
    # Curved little mudguard
    verts=[]
    for i in range(9):
        a=math.pi*.15+i*math.pi*.70/8
        for xx in (-.17,.17):
            verts.append((xx,yloc+math.cos(a)*(r+.07),r+math.sin(a)*(r+.07)))
    faces=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(8)]
    mesh_obj("paralama_curvo",verts,faces,mt["paint"],root)

def motorcycle(root,mt):
    # Moto urbana compacta: eixo dianteiro -1,04, traseiro +0,82, comprimento ~2,20 m.
    yf,yr=-1.04,.82
    moto_wheel(root,mt,yf)
    moto_wheel(root,mt,yr)
    tube("quadro_superior",(-.08,-.48,.99),(-.08,.55,.76),.070,mt["frame"],root,8)
    tube("quadro_inferior",(-.08,-.48,.99),(-.08,.05,.52),.063,mt["frame"],root,8)
    tube("quadro_retorno",(-.08,.05,.52),(-.08,.55,.76),.058,mt["frame"],root,8)
    for sign,side in ((-1,"E"),(1,"D")):
       x=sign*.14
       tube("braco_traseiro_"+side,(x,.12,.56),(x,yr,.355),.054,mt["chrome"],root)
       tube("garfo_"+side,(x*.94,yf,.355),(x*.94,-.79,1.45),.062,mt["hub"],root,10)
       tube("suspensao_"+side,(x,.46,.54),(x,.62,1.00),.045,mt["frame"],root,8)
    # Motor formado por dois volumes facetados.
    box("motor_bloco",(0,.01,.60),(.48,.53,.43),mt["chrome"],root,bevel=.075)
    for z in (.45,.51,.57,.63,.69):
        box("aleta_motor",(0,-.015,z),(.51,.48,.028),mt["frame"],root)
    # Tanque esculpido, não uma caixa única.
    loft("tanque_organico",[
      (-.67,.13,1.03,1.15),
      (-.43,.28,.99,1.27),
      (-.09,.29,1.02,1.30),
      (.20,.20,1.07,1.19)
    ],mt["paint"],root)
    # Assento longo com traseira levantada
    loft("banco_duplo",[
      (.05,.22,1.13,1.19),
      (.28,.30,1.13,1.25),
      (.71,.30,1.19,1.28),
      (.89,.22,1.23,1.30)
    ],mt["seat"],root)
    # Tampa lateral e escapamento.
    for sign,side in ((-1,"E"),(1,"D")):
        panel("tampa_lateral_"+side,[
           (sign*.245,.29,1.02),(sign*.25,.74,.90),
           (sign*.21,.52,.63),(sign*.22,.16,.72)
        ],mt["paint"],root)
    tube("escapamento",( .26,.12,.46),(.29,1.00,.43),.072,mt["frame"],root,10)
    tube("ponteira_escapamento",(.29,.76,.43),(.29,1.05,.43),.081,mt["chrome"],root,10)
    # Guidão e comandos.
    tube("coluna_direcao",(0,-.78,1.42),(0,-.77,1.52),.07,mt["frame"],root,8)
    tube("guidao",(-.47,-.77,1.50),(.47,-.77,1.50),.042,mt["chrome"],root,9)
    for sign,side in ((-1,"E"),(1,"D")):
       tube("manopla_"+side,(sign*.33,-.77,1.50),(sign*.49,-.77,1.50),.052,mt["seat"],root,8)
       tube("haste_espelho_"+side,(sign*.36,-.77,1.52),(sign*.48,-.70,1.78),.024,mt["chrome"],root,6)
       box("espelho_"+side,(sign*.50,-.70,1.80),(.18,.10,.13),mt["arch"],root,bevel=.027)
       tube("pedaleira_"+side,(sign*.24,.10,.67),(sign*.39,.10,.67),.028,mt["rubber"],root,8)
    # Farol redondo orientado para a dianteira, setas e lanterna.
    cylinder_x("carenagem_farol",(0,-.93,1.24),.19,.24,mt["frame"],root,16)
    box("lente_do_farol",(0,-1.08,1.24),(.30,.06,.26),mt["lights"],root,bevel=.07)
    for sign,side in ((-1,"E"),(1,"D")):
       box("seta_frontal_"+side,(sign*.30,-.94,1.25),(.13,.12,.10),mt["orange"],root,bevel=.025)
    box("lanterna_traseira",(0,1.02,1.18),(.27,.10,.14),mt["red"],root,bevel=.03)
    box("suporte_matricula",(0,1.11,.93),(.30,.08,.28),mt["arch"],root)
    box("placa_moto",(0,1.16,.94),(.25,.018,.17),mt["white"],root)

def descendants(root):
    return [root]+list(root.children_recursive)

def triangles(root):
    result=0
    for ob in root.children_recursive:
        if ob.type=="MESH":
            result+=sum(max(0,len(f.vertices)-2) for f in ob.data.polygons)
    return result

def export(root,filename):
    bpy.ops.object.select_all(action="DESELECT")
    for ob in descendants(root):ob.select_set(True)
    bpy.context.view_layer.objects.active=root
    bpy.ops.export_scene.gltf(filepath=filename,export_format="GLB",
        use_selection=True,export_yup=True,export_apply=True)

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    os.makedirs(OUT,exist_ok=True)
    jobs=[
      ("hatchback","#bd7154",hatch),
      ("sedan","#699482",sedan),
      ("carrinha","#d1a84d",van),
      ("moto","#6c9dba",motorcycle)
    ]
    made=[]
    for name,color,builder in jobs:
        root=bpy.data.objects.new("veiculo_V2_"+name,None)
        bpy.context.collection.objects.link(root)
        mt=materials(color)
        builder(root,mt)
        filepath=os.path.join(OUT,name+".glb")
        export(root,filepath)
        print("OK",name,triangles(root),"triângulos",len(root.children_recursive),"partes ->",filepath)
        if not os.path.exists(filepath) or os.path.getsize(filepath)<1000:
            raise RuntimeError("GLB não foi criado corretamente: "+filepath)
        made.append(name)
        for ob in reversed(descendants(root)):
            bpy.data.objects.remove(ob,do_unlink=True)
    print("RESULTADO",len(made),"/ 4 veículos")
    if len(made)!=4:raise RuntimeError("Lote B incompleto")

if __name__=="__main__":main()
