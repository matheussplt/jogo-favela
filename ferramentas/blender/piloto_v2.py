# CASA-PILOTO V2 — Morro Acima (01/11/2026)
# Usa as funções e as texturas funcionais de pecas_casa.py.
# Uso: blender -b -P ferramentas/blender/piloto_v2.py -- ferramentas/glb/piloto_v2/casa_piloto.glb [previa.png]
import bpy, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas_casa import Casa, mats, volume, telha, caixa_dagua, ar_condicionado, varanda, mureta, varal, ferros, pixo, triangulos, exportar, previa

args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = args[0] if args else os.path.join(RAIZ, 'ferramentas', 'glb', 'piloto_v2', 'casa_piloto.glb')
PREVIA = args[1] if len(args) > 1 and args[1] != '-' else None
P = dict(tijolo='#d9c0b0', reboco='#b0a898', pintada='#c77e5c', pintada2='#6a9666', laje='#9d978c', concreto='#c9c5bb', amianto=True, zinco=True, pixo='pixo_flamengo_0')

def construir():
    c = Casa()
    # Três corpos em alturas distintas. O último piso do primeiro corpo recua e cria terraço.
    A = dict(x0=-4.55, x1=0.75, y0=-4.50, y1=1.65, andares=3, recuo_ultimo=1.35,
             acab=['reboco','tijolo','tijolo'], frente=[3,0,1], lado=[0,1,2], torto=0.045)
    B = dict(x0=0.88, x1=4.55, y0=-3.20, y1=1.65, andares=2,
             acab=['pintada','pintada2'], frente=[3,1], lado=[0,2], torto=0.025)
    C = dict(x0=-4.55, x1=4.55, y0=1.80, y1=4.55, andares=1,
             acab=['tijolo'], frente=[2], lado=[2], torto=0)
    a0,a1,ay0,ay1,az = volume(c,A,0.15)
    b0,b1,by0,by1,bz = volume(c,B,0.62)
    f0,f1,fy0,fy1,fz = volume(c,C,0.24)
    # Telhado de meia-água ao fundo, evitando silhueta inteiramente quadrada.
    telha(c,f0,f1,fy0,fy1,fz,fz+0.92,fz+0.30,mat='amianto',beiral=(0.16,0.12,0.30),pedras=3)
    # Terraço e varanda do volume alto.
    varal(c,a0+0.40,a1-0.40,A['y0']+0.60,6.0,altura=1.7)
    varanda(c,A['x0'],A['x1'],A['y0'],3.0,mat='tijolo',prof=0.75,desloc=0.12)
    caixa_dagua(c,a1-0.95,ay1-0.95,az,r=0.47,h=0.70)
    ar_condicionado(c,a0,-1.30,4.85,lado='-x')
    # Volume menor pintado, com entrada de comércio e laje de serviço.
    c.parede((b0+0.12,by0-0.008),(b1-0.10,by0-0.008),0,'pintada',3,0.83)
    mureta(c,b0,b1,by0,by1,bz,lados=('-y','+x'),altura=0.67,mat='reboco')
    caixa_dagua(c,b1-0.92,by1-0.88,bz,r=0.42,h=0.68)
    for x,y in ((a0+0.18,ay1-0.18),(a1-0.18,ay1-0.18)):
        ferros(c,x,y,az,0.65)
    pixo(c,b0+0.25,b1-0.20,by0,0.42,1.20)
    return c.objeto('casa_piloto_v2')

def main():
    random.seed(20261101)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats(P)
    ob = construir()
    print('CASA PILOTO V2:',triangulos(ob),'triângulos',len(ob.data.materials),'materiais')
    os.makedirs(os.path.dirname(os.path.abspath(SAIDA)),exist_ok=True)
    exportar(SAIDA,ob)
    print('GLB gravado em:',os.path.abspath(SAIDA))
    if PREVIA:
        os.makedirs(os.path.dirname(os.path.abspath(PREVIA)),exist_ok=True)
        previa(PREVIA,res=(900,650),amostras=20)
        print('Prévia gravada em:',os.path.abspath(PREVIA))

if __name__ == '__main__':
    main()
