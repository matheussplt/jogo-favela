# Morro Acima — Lote D, infraestrutura urbana V2 (revisão)
# Blender 4.2 LTS, standalone. Nao altera terreno/simulacao do jogo.
# Uma execucao: escadaria.glb, beco.glb, rua.glb, pecas.glb, conjunto_demo.glb
# Exemplo na raiz do projeto:
# & "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P "ferramentas/blender/infraestrutura_v2.py" -- "ferramentas/glb/loteD_infraestrutura/conjunto_demo.glb"
#
# COORDENADAS: Blender Z vertical, X longitudinal, Y lateral. O exportador glTF
# converte a orientacao para Three.js, cuja altura e Y.
# Escala visual experimental: 10 metros Blender = ~1 tile de jogo; galeria .1.
# ALT=0.3 jogo => desnivel de 3m Blender, mas NAO ha leitura real da altura do mapa.
# Os trechos sao amostras independentes, sem mudanca na geometria de producao.
import bpy
import json
import math
import os
import random
import sys
from mathutils import Vector

PROJECT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARGS = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
DEST = os.path.abspath(ARGS[0]) if ARGS else os.path.join(PROJECT,"ferramentas","glb","loteD_infraestrutura","conjunto_demo.glb")
OUT = os.path.dirname(DEST) if DEST.lower().endswith(".glb") else DEST
RNG = random.Random(20261101)

def rgba(value):
    h=value.lstrip("#")
    vals=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    def linear(c): return c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
    return tuple(linear(c) for c in vals)+(1.0,)

def mat(name,color,rough=.92,metal=0.0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=rgba(color)
    bsdf=m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value=rgba(color)
    bsdf.inputs["Roughness"].default_value=rough
    bsdf.inputs["Metallic"].default_value=metal
    return m

def palette():
    return {
      "concrete":mat("concreto_gasto","#86837c"),
      "concrete_light":mat("concreto_claro","#a6a097"),
      "concrete_dark":mat("concreto_escuro","#696961"),
      "plaster":mat("reboco_envelhecido","#c9b99e"),
      "ochre":mat("pintura_ocre","#c6a476"),
      "brick":mat("tijolo","#aa684d"),
      "brick_light":mat("tijolo_claro","#c17b5d"),
      "asphalt":mat("asfalto_gasto","#535450"),
      "patch":mat("asfalto_remendo","#676862"),
      "curb":mat("sarjeta_concreto","#918e84"),
      "iron":mat("ferro_cinza","#51575a",.62,.35),
      "iron_dark":mat("ferro_escuro","#343c3f",.66,.4),
      "drain":mat("dreno","#373e41",.75,.2),
      "paint":mat("porta_azul_envelhecido","#61898d"),
      "mark":mat("marcacao_gasta","#b5a97e"),
      "glass":mat("janela","#466070",.5,.15),
      "white":mat("luz_poste","#e4dbba",.5),
      "water":mat("caixa_agua_azul","#4973a1"),
      "soil":mat("terra_encosta","#806d59"),
      "grass":mat("vegetacao","#6f8259")
    }

def empty(name):
    o=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(o)
    return o

def mesh(name,verts,faces,material,root):
    m=bpy.data.meshes.new(name)
    m.from_pydata(verts,[],faces)
    m.update()
    ob=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(ob)
    m.materials.append(material)
    ob.parent=root
    return ob

def block(name,x,y,z,sx,sy,sz,material,root):
    v=[(x+sx*i*.5,y+sy*j*.5,z+sz*k*.5) for i,j,k in
       [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),
        (-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
    f=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return mesh(name,v,f,material,root)

def surface(name,x0,x1,y0,y1,z0,z1,thickness,material,root):
    # Placa inclinada com bordo inferior; faces superiores ligam as altitudes
    v=[(x0,y0,z0),(x0,y1,z0),(x1,y1,z1),(x1,y0,z1),
       (x0,y0,z0-thickness),(x0,y1,z0-thickness),
       (x1,y1,z1-thickness),(x1,y0,z1-thickness)]
    faces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return mesh(name,v,faces,material,root)

def tube(name,p0,p1,radius,material,root,segments=6):
    a,b=Vector(p0),Vector(p1)
    d=b-a
    if d.length<.0001: return None
    axis=d.normalized()
    across=axis.cross(Vector((0,0,1)))
    if across.length < .001: across=axis.cross(Vector((0,1,0)))
    across.normalize()
    up=axis.cross(across).normalized()
    verts=[]
    for p in (a,b):
        for i in range(segments):
            theta=2*math.pi*i/segments
            q=p+radius*(across*math.cos(theta)+up*math.sin(theta))
            verts.append(tuple(q))
    faces=[tuple(reversed(tuple(range(segments)))),
           tuple(range(segments,2*segments))]
    faces.extend((i,(i+1)%segments,(i+1)%segments+segments,i+segments)
                 for i in range(segments))
    return mesh(name,verts,faces,material,root)

def cobble(root,M,x0,x1,half,z,seed=0):
    # Marcas discretas e reproduciveis (nao deixar rasgos na geometria).
    local=random.Random(100+seed)
    for i in range(10):
        x=local.uniform(x0+.25,x1-.25)
        y=local.uniform(-half+.20,half-.20)
        length=local.uniform(.10,.34)
        block("mancha_concreto_"+str(i),x,y,z+.009,length,.12,.012,
              M["concrete_light"] if i%3 else M["concrete_dark"],root)

def build_stairs(root,M,x0=0.0,z0=0.0,width=1.90):
    # Dois lances com dez degraus, subida total 3m e patamar entre lances.
    # V2b: os degraus possuem apenas a espessura fisica da laje; nunca
    # extrudir cada um ate a base do morro (isso criava paredes triangulares).
    n = 10
    rise = .15
    run = .32
    for flight in range(2):
        xa = x0 + (0 if flight == 0 else 4.8)
        base = z0 + flight*1.5
        for j in range(n):
            xleft = xa + j*run
            top = base + (j+1)*rise
            # Espelho vertical e piso horizontal separados: leitura clara
            # de cada degrau a partir dos lados e da camera elevada.
            surface("piso_degrau_"+str(flight)+"_"+str(j),
                    xleft,xleft+run,-width/2,width/2,
                    top,top,.145,M["concrete"],root)
            block("espelho_degrau_"+str(flight)+"_"+str(j),
                  xleft+.023,0,top-.075,
                  .045,width-.045,.150,
                  M["concrete_dark"] if j%5==2 else M["concrete"],root)
            if j % 4 == 2:
                block("remendo_piso_"+str(flight)+"_"+str(j),
                      xleft+.19,-width*.20,top+.011,
                      .20,.24,.015,M["concrete_light"],root)
            if j % 5 == 0:
                block("borda_desgastada_"+str(flight)+"_"+str(j),
                      xleft+.30,width*.11,top+.012,
                      .033,width*.62,.015,M["concrete_dark"],root)
        # Faixas estruturais de apoio debaixo da linha dos degraus,
        # em vez de um unico macico triangular de betao.
        for side in (-1,1):
            y=side*(width/2+.055)
            surface("apoio_lateral_"+str(flight)+"_"+str(side),
                    xa,xa+n*run,y-.066,y+.066,
                    base+.015,base+1.515,.29,
                    M["concrete_dark"],root)
            # Patches de argamassa sobre a faixa lateral
            for j in (2,6,8):
                x=xa+(j+.45)*run
                z=base+(j+.6)*rise-.16
                block("reparo_apoio",x,y+side*.073,z,
                      .17,.022,.055,M["concrete_light"],root)
    # Patamares com lajes finas. Conservam as mesmas cotas da v2 anterior.
    surface("patamar_intermediario",
            x0+3.2,x0+4.8,-width*.55,width*.55,
            z0+1.5,z0+1.5,.20,M["concrete_light"],root)
    surface("patamar_superior",
            x0+8,x0+9,-width*.57,width*.57,
            z0+3,z0+3,.20,M["concrete_light"],root)
    # Corrimaos escuros, postes visiveis e um apoio baixo da mesma
    # inclinacao dos lances. Nenhum elemento atravessa a linha central.
    for side in (-1,1):
        y=side*(width/2+.095)
        for flight in range(2):
            xa=x0+(0 if flight==0 else 4.8)
            za=z0+flight*1.5
            for j in range(5):
                x=xa+j*.8
                tread=za+min(1.5,.15+(j/4)*1.35)
                tube("montante_corrimao",
                     (x,y,tread+.025),(x,y,tread+.88),
                     .039,M["iron_dark"],root,8)
            tube("corrimao_inclinado",
                 (xa,y,za+1.055),
                 (xa+3.2,y,za+2.405),
                 .045,M["iron"],root,8)
            # Segunda barra corta, tipica do guarda-corpo rustico.
            tube("travessa_corrimao",
                 (xa,y,za+.61),
                 (xa+3.2,y,za+1.96),
                 .023,M["iron_dark"],root,6)
        for x in (x0+3.2,x0+4.8):
            tube("montante_patamar",(x,y,z0+1.51),
                 (x,y,z0+2.40),.038,M["iron_dark"],root,8)
        tube("corrimao_patamar",
             (x0+3.2,y,z0+2.40),
             (x0+4.8,y,z0+2.40),
             .045,M["iron"],root,8)
        tube("travessa_patamar",
             (x0+3.2,y,z0+1.95),
             (x0+4.8,y,z0+1.95),
             .022,M["iron_dark"],root,6)
    # A drenagem fica sobre o patamar e nao atravessa os degraus.
    surface("canaleta_patamar",x0+3.29,x0+4.69,
            width*.44,width*.51,
            z0+1.512,z0+1.512,.012,M["drain"],root)

def build_alley(root,M,x0=0,z0=0,length=6,width=1.90):
    x1=x0+length
    # Em Blender, pisos acompanham x; em jogo o modelo e meramente exemplar.
    surface("piso_beco",x0,x1,-width/2,width/2,z0,z0,.16,M["concrete"],root)
    for i in range(9):
        x=x0+(i+.45)*length/9
        y=(.23 if i%2 else -.25)
        mat_=M["concrete_light"] if i%3 else M["concrete_dark"]
        block("remendo_beco",x,y,z0+.014,.34,.46,.020,mat_,root)
    # Piso com canaleta e grelhas, junto a um muro.
    surface("canaleta_beco",x0,x1,-width*.47,-width*.39,
            z0+.016,z0+.016,.026,M["drain"],root)
    for i in range(4):
        x=x0+(i+.5)*length/4
        for j in range(2):
            block("ralo_beco",x+(.08*j),-width*.431,
                  z0+.032,.025,.11,.010,M["iron"],root)
    for side in (-1,1):
        y=side*(width/2+.12)
        # Deixar abertura no muro direito para porta de uma casa.
        intervals=[(0,2.0),(2.95,length)] if side==1 else [(0,length)]
        for k,(a,b) in enumerate(intervals):
            block("muro_beco_"+str(side)+"_"+str(k),
                  x0+(a+b)/2,y,z0+.92,b-a,.22,1.84,
                  M["plaster"] if side>0 else M["brick"],root)
            block("coroamento_muro",x0+(a+b)/2,y,z0+1.865,b-a+.05,.26,.065,
                  M["concrete_dark"],root)
        # Textura arquitetonica: patches e pequeno tubo lateral.
        if side<0:
            for i in range(4):
                x=x0+(i+.4)*length/4
                block("tijolo_aparente",x,y+.12,z0+.64,.44,.025,.39,
                      M["brick_light"],root)
        else:
            block("soleira_casa",x0+2.46,y-.26*side,z0+.075,
                  .88,.52,.15,M["concrete_light"],root)
        tube("tubo_drenagem",(x0+.35,y-.14*side,z0+.15),
             (x1-.35,y-.14*side,z0+.15),.035,M["iron_dark"],root,6)
    # Porta posicionada do lado de fora do beco — acesso plausivel.
    block("porta_casa_beco",x0+2.47,width*.66,z0+.93,
          .75,.065,1.75,M["paint"],root)
    block("macaneta",x0+2.75,width*.61,z0+.96,.035,.030,.050,
          M["iron"],root)

def build_road(root,M,x0=0,z0=0,length=10,rise=1.2,width=3.8):
    # Superficie QUAD (nao degraus): integra 2 alturas de exemplo, sem ler save.
    x1=x0+length
    surface("asfalto_rampa",x0,x1,-width/2,width/2,z0,z0+rise,.20,M["asphalt"],root)
    for side in (-1,1):
        yo=side*(width/2+.04)
        ys=side*(width/2+.42)
        low,high=sorted([yo,ys])
        surface("passeio_rampa",x0,x1,low,high,z0+.145,z0+rise+.145,
                .22,M["concrete_light"],root)
        # Guia/sarjeta na borda asfaltada.
        surface("guia_rampa",x0,x1,yo-.04,yo+.04,
                z0+.07,z0+rise+.07,.10,M["curb"],root)
        tube("friso_terreno",(x0,side*(width/2+.53),z0+.10),
             (x1,side*(width/2+.53),z0+rise+.10),.018,M["concrete_dark"],root)
    # Marca de via desgastada; inclina-se junto ao asfalto.
    for i in range(5):
        a=x0+.70+i*1.80
        b=min(a+.82,x1-.25)
        z_a=z0+(a-x0)/length*rise+.012
        z_b=z0+(b-x0)/length*rise+.012
        surface("linha_rua",a,b,-.022,.022,z_a,z_b,.006,M["mark"],root)
    for i in range(7):
        x=x0+.45+(i*1.37)
        if x>=x1-.2:continue
        z=z0+(x-x0)/length*rise
        y=(.71 if i%2 else -.81)
        surface("remendo_asfalto",x,x+.25,y,y+.43,
                z+.013,z+.013+rise*.25/length,.008,M["patch"],root)
    # Drenagem em duas grelhas na sarjeta.
    for x in (x0+2.15,x0+7.6):
        z=z0+(x-x0)/length*rise
        block("grade_agua",x,width/2-.17,z+.02,.37,.16,.025,M["drain"],root)
        for j in range(4):
            block("ranhura_grade",x-.125+j*.075,width/2-.17,
                  z+.038,.026,.11,.006,M["iron"],root)

def build_complements(root,M):
    # Amostras individuais de modularidade, em metros.
    block("muro_modular",1.75,0,.58,3.5,.22,1.16,M["plaster"],root)
    block("rodape_concreto",1.75,-.115,.20,3.5,.08,.4,M["concrete_dark"],root)
    for i in range(4):
        x=.43+i*.81
        block("tijolos_reparo",x,-.132,.82,.29,.027,.23,M["brick"],root)
    y=1.4
    for x in (0,1.16,2.34,3.5):
        tube("poste_guarda_corpo",(x,y,0),(x,y,1.08),.045,M["iron"],root)
    tube("barra_guarda_corpo",(0,y,1.08),(3.5,y,1.08),.054,M["iron"],root)
    tube("segunda_barra",(0,y,.50),(3.5,y,.50),.027,M["iron_dark"],root)
    surface("sarjeta_peca",0,3.5,-1.5,-1.24,.03,.03,.075,M["concrete"],root)
    surface("canaleta_peca",0,3.5,-1.41,-1.33,.039,.039,.015,M["drain"],root)
    for i in range(4):
        block("grampo_sarjeta",.3+i*.8,-1.37,.054,.035,.13,.013,M["iron"],root)
    # Poste e luminaria (peca de escala exemplificativa).
    tube("poste_luz",(5,0,0),(5,0,4.2),.075,M["iron_dark"],root,8)
    tube("braco_luminaria",(5,0,4.10),(5.75,0,4.10),.05,M["iron"],root,6)
    block("lampada",5.75,0,4.04,.48,.25,.13,M["white"],root)

def placeholder_house(root,M,x,y,z,w=2.6,height=2.8):
    # Volumes de CONTEXTO para demonstrar acesso, NAO substituem os edifícios A.
    block("casa_placeholder",x,y,z+height/2,w,2.5,height,M["plaster"],root)
    block("laje_casa",x,y,z+height+.07,w+.22,2.72,.14,M["concrete_dark"],root)
    front=y-1.27 if y>0 else y+1.27
    block("porta_contexto",x-.38,front,z+.90,.70,.04,1.78,M["paint"],root)
    block("janela_contexto",x+.60,front,z+1.78,.56,.05,.62,M["glass"],root)
    block("grade_janela",x+.60,front-.065 if y>0 else front+.065,z+1.78,
          .62,.033,.08,M["iron"],root)
    tube("cano_casa",(x+.9,front,z+height-.12),
         (x+.9,front,z+.20),.025,M["iron_dark"],root,6)
    block("caixa_agua",x+.53,y,z+height+.39,.48,.47,.53,M["water"],root)

def build_demo(root,M):
    # Conexao linear, com cotas coerentes nas interfaces:
    # rua (-16..-6): de -1.2 a 0; beco (-6..0): 0; escada (0..8): 0 a +3.
    build_road(root,M,x0=-16,z0=-1.2,length=10,rise=1.2,width=3.8)
    build_alley(root,M,x0=-6,z0=0,length=6,width=1.9)
    build_stairs(root,M,x0=0,z0=0,width=1.9)
    # Terraço de encosta inferior (sem colidir com pavimento)
    surface("base_terreno_a",-16,-6,-5.35,-2.5,-1.35,-.15,
            .25,M["soil"],root)
    surface("base_terreno_b",-6,0,-4.05,-1.50,-.15,-.15,
            .25,M["soil"],root)
    surface("base_terreno_c",0,9,1.35,4.6,.25,3.2,
            .25,M["soil"],root)
    # Casas indicativas: portas viradas para o beco e escada.
    placeholder_house(root,M,-3.55,3.0,0,w=2.7,height=2.8)
    placeholder_house(root,M,1.32,2.85,.50,w=2.6,height=3.2)
    placeholder_house(root,M,5.7,-3.10,1.78,w=2.8,height=3.0)
    # Pequenos muros de transicao/vegetacao sem obstruir a faixa de passagem.
    for x,y,z in [(-13.6,-2.55,-1.05),(-8.9,2.50,-.2),
                  (3.2,3.55,1.4),(8.3,-2.7,3.05)]:
        block("mureta_apoio",x,y,z+.34,.90,.24,.68,M["concrete_dark"],root)
        block("mato_muro",x+.12,y,z+.73,.45,.48,.32,M["grass"],root)

def all_parts(root):
    return [root]+list(root.children_recursive)

def tri_count(root):
    return sum(max(0,len(f.vertices)-2) for o in root.children_recursive
               if o.type=="MESH" for f in o.data.polygons)

def export_one(root,filepath):
    bpy.ops.object.select_all(action="DESELECT")
    for o in all_parts(root): o.select_set(True)
    bpy.context.view_layer.objects.active=root
    bpy.ops.export_scene.gltf(filepath=filepath,export_format="GLB",
                              use_selection=True,export_yup=True,export_apply=True)
    if not os.path.isfile(filepath) or os.path.getsize(filepath)<1000:
        raise RuntimeError("Export GLB falhou: "+filepath)

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    os.makedirs(OUT,exist_ok=True)
    M=palette()
    jobs=[
      ("escadaria",build_stairs),
      ("beco",build_alley),
      ("rua",build_road),
      ("pecas",build_complements),
      ("conjunto_demo",build_demo)
    ]
    metadata=[]
    for name,builder in jobs:
        root=empty("loteD_"+name)
        builder(root,M)
        filename=os.path.join(OUT,name+".glb")
        export_one(root,filename)
        tri=tri_count(root)
        metadata.append({"modelo":name,"triangulos":tri,"objetos":len(root.children_recursive),
                         "arquivo":name+".glb"})
        print("OK",name,tri,"triângulos",len(root.children_recursive),"partes ->",filename)
        for ob in list(root.children_recursive)+[root]:
            bpy.data.objects.remove(ob,do_unlink=True)
    manifest={
       "estado":"prototipo_glb_isolado_nao_integrado_ao_terreno",
       "escala_galeria":0.1,
       "observacao":"Topografia de teste com desnivel fixo; nao lê mapa ou saves",
       "modulos":metadata
    }
    with open(os.path.join(OUT,"manifest.json"),"w",encoding="utf-8") as f:
        json.dump(manifest,f,ensure_ascii=False,indent=2)
    print("RESULTADO",len(metadata),"/ 5 módulos Lote D")

if __name__=="__main__":main()
