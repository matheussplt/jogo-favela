# VEICULOS V2 — Morro Acima (01/11/2026)
# Gera 4 modelos de veículos reutilizando Casa class e materiais de pecas_casa.py
# Uso: blender -b -P ferramentas/blender/veiculos_v2.py -- saida/glb/hatchback.glb [previa.png]
import bpy, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas_casa import Casa, mats, volume, telha, caixa_dagua, ar_condicionado, varanda, mureta, ferros, pixo, triangulos, exportar, previa

args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = args[0] if args else os.path.join(RAIZ, 'ferramentas', 'glb', 'hatchback.glb')
PREVIA = args[1] if len(args) > 1 and args[1] != '-' else None

# Semente determinística
random.seed(20261103)

# Cores de veículos (sem marcas registadas, paleta V2)
CORES_VEICULOS = {
    'hatchback': '#c77e5c',   # laranja queimado
    'sedã': '#6a9666',        # verde salvia
    'carrinha': '#d2ad55',    # amarelo esverdeado
    'moto': '#8aaec4',        # azul claro
}

def mats_veiculos(cor_principal):
    """Cria materiais reutilizando o atlas do jogo, com cores por veículo."""
    mats.clear()
    # Cor principal aplicada na textura via multiplicação (tinta)
    mats['carroceria'] = material('carroceria', imagem('favelaTijolo'), tinta=cor_principal)
    mats['vidro'] = material('vidro', None, cor='#1a1a2e', rugosidade=0.3, alfa=True)
    mats['borracha'] = material('borracha', None, cor='#2a2a2a', rugosidade=0.4, alfa=False)
    mats['chrome'] = material('chrome', None, cor='#b8b8b8', rugosidade=0.1, alfa=False)
    mats['cores'] = material('cores', cores_vertice=True, rugosidade=0.7)
    return mats


def make_cilindro_bb(cx, cy, z0, r, h, cor, lados=12):
    """Versão简易 do cilindro usando quads (sem bpy.ops)."""
    vs0 = [(cx + r * __import__('math').cos(2 * __import__('math').pi * i / lados),
            cy + r * __import__('math').sin(2 * __import__('math').pi * i / lados)) 
           for i in range(lados)]
    for i in range(lados):
        x0, y0 = vs0[i]
        x1, y1 = vs0[(i + 1) % lados]
        # lateral
        c = Casa().bm.faces.new([
            Casa().bm.verts.new((x0, y0, z0)),
            Casa().bm.verts.new((x1, y1, z0)),
            Casa().bm.verts.new((x1, y1, z0 + h)),
            Casa().bm.verts.new((x0, y0, z0 + h)),
        ])
        c.material_index = mats['borracha'].index
        # topo
        topo = Casa().bm.faces.new([Casa().bm.verts.new((x, y, z0 + h)) 
                                    for x, y in vs0])
        topo.material_index = mats['borracha'].index


def building_hatchback():
    """Hatchback compacto popular — 2 volumes conectados"""
    c = Casa()
    
    # Corpo principal (traseira)
    A = dict(x0=-2.5, x1=2.5, y0=-4.5, y1=-1.5, andares=1,
             acab=['pintada'], frente=[3], lado=[0], torto=0.0)
    # Corpo da cabine
    B = dict(x0=-2.2, x1=2.2, y0=-1.5, y1=1.5, andares=1,
             acab=['pintada'], frente=[3], lado=[0], torto=0.0)
    
    volume(c, A, 0.10)
    volume(c, B, 0.55)
    
    # Telhado baixo
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    telha(c, X0, X1, Y0, Y1, Z, Z+0.50, Z+0.15, mat='amianto', beiral=(0.08,0.05,0.15), pedras=1)
    
    # Porta traseira (linha 0 do atlas = portão)
    c.parede((X0+0.1, Y0-0.1), (X1-0.1, Y0-0.1), 0, 'pintada', 0, 0.10, altura=1.8)
    
    # Janelas
    c.parede((X0+0.2, Y0), (X1-0.2, Y0), 0, 'pintada', 3, 0.10, altura=1.6)
    c.parede((X0+0.2, Y0), (X0+0.4, Y0), 0, 'pintada', 3, 0.10, altura=1.6)
    
    # Faróis
    c.caixa(X0 - 0.1, X0 + 0.1, Y0 + 0.5, Y0 + 0.8, Z, Z+0.6, 'chrome')
    c.caixa(X0 - 0.1, X0 + 0.1, Y1 - 0.8, Y1 - 0.5, Z, Z+0.6, 'chrome')
    
    # Retrovisores
    c.caixa(X1 - 0.3, X1 - 0.2, Y0 + 0.2, Y0 + 0.4, Z, Z+0.8, 'chrome')
    c.caixa(-X1 + 0.3, -X1 + 0.2, Y0 + 0.2, Y0 + 0.4, Z, Z+0.8, 'chrome')
    
    # Rodas (4)
    for k in range(4):
        ang = (k * 90) * __import__('math').pi / 180
        rx, ry = 0.8 * __import__('math').cos(ang), 0.8 * __import__('math').sin(ang)
        c.caixa(0.5+rx-0.4, 0.5+rx+0.4, -4.5+ry-0.4, -4.5+ry+0.4, Z, Z+0.8, 'borracha')
    
    # Para-choques
    c.caixa(X0 - 0.5, X1 + 0.5, Y0 - 0.3, Y0 + 0.1, Z-0.1, Z+0.2, 'concreto')
    c.caixa(X0 - 0.5, X1 + 0.5, Y1 + 0.2, Y1 + 0.5, Z-0.1, Z+0.2, 'concreto')
    
    return c.objeto('hatchback_V2')


def building_sedan():
    """Sedã urbano — perfil mais alongado, 4 volumes"""
    c = Casa()
    
    # Volume A (frente)
    A = dict(x0=-3.0, x1=-0.5, y0=-5.0, y1=-2.0, andares=1,
             acab=['pintada'], frente=[3], lado=[0], torto=0.0)
    # Volume B (cabine)
    B = dict(x0=-0.5, x1=2.5, y0=-2.0, y1=1.5, andares=1,
             acab=['pintada'], frente=[3], lado=[0], torto=0.0)
    # Volume C (traseira, menor)
    C = dict(x0=-1.5, x1=0.5, y0=1.5, y1=4.5, andares=1,
             acab=['pintada'], frente=[3], lado=[0], torto=0.0)
    
    volume(c, A, 0.10)
    volume(c, B, 0.55)
    volume(c, C, 0.65)
    
    # Telhado duplo nível
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    # Parte frontal do telhado mais alta
    telha(c, X0, X1, Y0, Y1, Z, Z+0.65, Z+0.20, mat='amianto', beiral=(0.10,0.07,0.20), pedras=1)
    # Parte traseira
    telha(c, X0, X1, Y0, Y1, Z+0.30, Z+0.70, Z+0.35, mat='amianto', beiral=(0.10,0.07,0.20), pedras=1)
    
    # Janelas: 4 laterais, desalinhadas
    # Frente
    c.parede((X0+0.25, Y0), (X1-0.25, Y0), 0, 'pintada', 3, 0.10, altura=1.7)
    c.parede((X0+0.25, Y0), (X0+0.45, Y0), 0, 'pintada', 3, 0.10, altura=1.7)
    # Lado esquerdo
    c.parede((X0+0.15, Y0), (X0+0.15, Y1), 0, 'pintada', 1, 0.08, altura=1.7)
    # Lado direito  
    c.parede((X1-0.15, Y0), (X1-0.15, Y1), 0, 'pintada', 1, 0.08, altura=1.7)
    # Traseira
    c.parede((X0+0.2, Y1-1.5), (X1-0.2, Y1-1.5), 0, 'pintada', 3, 0.10, altura=1.7)
    c.parede((X0+0.2, Y1-0.8), (X1-0.2, Y1-0.8), 0, 'pintada', 3, 0.10, altura=1.7)
    
    # Faróis duplos
    c.caixa(X0 + 0.3, X0 + 0.8, Y0 + 0.5, Y0 + 1.0, Z, Z+0.7, 'chrome')
    c.caixa(X0 + 1.5, X0 + 2.0, Y0 + 0.5, Y0 + 1.0, Z, Z+0.7, 'chrome')
    
    # Lanternas traseiras
    c.caixa(X1 - 0.5, X1 - 0.1, Y1 - 1.5, Y1 - 1.1, Z, Z+0.5, 'chrome')
    
    # Retrovisores
    c.caixa(X1 - 0.3, X1 - 0.2, -Y0 + 0.2, -Y0 + 0.4, Z, Z+0.8, 'chrome')
    c.caixa(-X1 + 0.3, -X1 + 0.2, -Y0 + 0.2, -Y0 + 0.4, Z, Z+0.8, 'chrome')
    
    # Rodas (5 raios simulados)
    for k in range(5):
        ang = (k * 72) * __import__('math').pi / 180
        rx, ry = 0.9 * __import__('math').cos(ang), 0.9 * __import__('math').sin(ang)
        c.caixa(0.5+rx-0.45, 0.5+rx+0.45, -5.0+ry-0.45, -5.0+ry+0.45, Z, Z+0.9, 'borracha')
    
    # Para-choques alongados
    c.caixa(X0 - 0.7, X1 + 0.7, Y0 - 0.4, Y0 + 0.2, Z-0.1, Z+0.3, 'concreto')
    c.caixa(X0 - 0.7, X1 + 0.7, Y1 + 0.1, Y1 + 0.6, Z-0.1, Z+0.3, 'concreto')
    
    # Grade da gradeira (lateral)
    c.caixa(X1 + 0.3, X1 + 0.5, Y0 + 0.5, Y1 - 0.5, Z, Z+1.2, 'concreto')
    
    return c.objeto('sedã_V2')


def building_carrinha():
    """Carrinha de entregas — volume retangular, telhado alto, laterais limpas"""
    c = Casa()
    
    # Volume principal (muito retangular)
    A = dict(x0=-3.5, x1=3.5, y0=-5.5, y1=-1.5, andares=1,
             acab=['concreto'], frente=[3], lado=[2], torto=0.02)
    volume(c, A, 0.10)
    
    # Telhado alto (mono-pente caindo para trás)
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    telha(c, X0, X1, Y0, Y1, Z, Z+0.80, Z+0.25, mat='zinco', beiral=(0.15,0.08,0.25), pedras=1, cai='+y')
    
    # Laterais laterais (sem janelas, apenas superfície lisa)
    for side in ['-x', '+x']:
        for k in range(2):
            off = 0.3 if side == '-x' else -0.3
            c.parede((X0 + off, Y0 + 0.5*k), (X0 + off + 0.6, Y0 + 0.5*k + 1.5), 
                     0.5, 'reboco', 1, 0.05, altura=1.5)
    
    # Portas laterais deslizantes (2)
    for k in range(2):
        c.parede((X0 + 0.5 + k * 1.8, Y0 - 0.1), (X0 + 1.3 + k * 1.8, Y0 - 0.1), 
                 0, 'concreto', 2, 0.15, altura=2.0)
     # Janelas pequenas (2) no meio das laterais
    c.parede((X0 + 1.0, Y0), (X0 + 1.6, Y0), 0, 'pintada', 1, 0.08, altura=1.2)
    c.parede((X0 + 2.2, Y0), (X0 + 2.8, Y0), 0, 'pintada', 1, 0.08, altura=1.2)
    
    # Para-choques reforçados
    c.caixa(X0 - 0.6, X1 + 0.6, Y0 - 0.4, Y0 + 0.2, Z-0.2, Z+0.3, 'concreto')
    c.caixa(X0 - 0.6, X1 + 0.6, Y1 + 0.1, Y1 + 0.5, Z-0.2, Z+0.3, 'concreto')
    
    # Rodas grandes (carrinha)
    for k in range(4):
        ang = (k * 90) * __import__('math').pi / 180
        rx, ry = 1.1 * __import__('math').cos(ang), 1.1 * __import__('math').sin(ang)
        c.caixa(0.7+rx-0.5, 0.7+rx+0.5, -5.5+ry-0.5, -5.5+ry+0.5, Z, Z+1.0, 'borracha')
    
    # Caixa de carga no teto (simbólica)
    c.caixa(-0.5, 0.5, Y1 + 0.1, Y1 + 0.3, Z + 0.6, Z + 0.8, 'concreto')
    
    # laterais listradas sugeridas
    for k in range(3):
        c.caixa(-1.5 + k * 2.0, -0.5 + k * 2.0, Y1 + 0.1, Y1 + 0.2, Z + 0.6, Z + 0.8, 'cores', cor=(1, 1, 1))
    
    return c.objeto('carrinha_V2')


def building_moto():
    """Moto urbana — estrutura minimalista, rodas separadas"""
    c = Casa()
    
    # Quadro principal (visão lateral simplificada)
    # Tubo diagonal
    c.caixa(-1.0, -0.5, -4.0, -3.5, 0.0, 0.8, 'chrome')
    # Tubo horizontal superior
    c.caixa(-1.0, 1.0, -3.5, -3.0, 0.0, 0.5, 'chrome')
    # Tubo horizontal baixo
    c.caixa(-1.0, 1.0, -4.5, -4.0, 0.0, 0.5, 'chrome')
    # Suporte do motor (abaixo)
    c.caixa(-0.8, -0.3, -5.0, -4.5, 0.0, 0.6, 'chrome')
    
    # Guidão
    c.caixa(-0.8, 0.8, -2.5, -2.0, 0.0, 0.6, 'chrome')
    
    # Rodas (separadas, como pedido para animação)
    # Frente
    for k in range(8):
        ang = (k * 45) * __import__('math').pi / 180
        rx, ry = 0.7 * __import__('math').cos(ang), 0.7 * __import__('math').sin(ang)
        c.caixa(0.5+rx-0.35, 0.5+rx+0.35, -4.5+ry-0.35, -4.5+ry+0.35, 0.0, 0.7, 'borracha')
    # Trás
    for k in range(8):
        ang = (k * 45) * __import__('math').pi / 180
        rx, ry = 0.7 * __import__('math').cos(ang), 0.7 * __import__('math').sin(ang)
        c.caixa(0.5+rx-0.35, 0.5+rx+0.35, -1.5+ry-0.35, -1.5+ry+0.35, 0.0, 0.7, 'borracha')
    
    # Farol dianteiro
    c.caixa(0.8, 1.2, -4.8, -4.5, 0.0, 0.8, 'chrome')
    c.caixa(-0.8, -1.2, -4.8, -4.5, 0.0, 0.8, 'chrome')
    
    # Lanternas
    c.caixa(1.0, 1.3, -4.5, -4.2, 0.0, 0.3, 'chrome')
    c.caixa(-1.0, -1.3, -4.5, -4.2, 0.0, 0.3, 'chrome')
    
    # Assento (simplificado)
    c.caixa(-0.5, 0.5, -3.2, -2.8, 0.0, 0.4, 'cores', cor=(0.8, 0.7, 0.6))
    
    # Espelho retrovisor
    c.caixa(1.5, 1.7, -3.5, -3.3, 0.0, 0.5, 'chrome')
    
    return c.objeto('moto_V2')


def main():
    # Gerar os 4 veículos
    tipos = [
        ('hatchback', building_hatchback, CORES_VEICULOS['hatchback']),
        ('sedã', building_sedan, CORES_VEICULOS['sedã']),
        ('carrinha', building_carrinha, CORES_VEICULOS['carrinha']),
        ('moto', building_moto, CORES_VEICULOS['moto']),
    ]
    
    objetos = []
    for nome, func, cor in tipos:
        try:
            mats_veiculos(cor)
            ob = func()
            ob.name = f'veiculo_V2_{nome}'
            objetos.append(ob)
            print(nome + ': criado OK')
        except Exception as e:
            print(nome + ': ERRO - ' + str(e))
    
    # Agrupar em um objeto só (para instancing)
    if objetos:
        for i, ob in enumerate(objetos):
            ob.select_set(True)
        bpy.ops.object.group_link_new()
        grupo = bpy.context.active_object
        grupo.name = 'veiculos_V2_grupo'
        
        total_tris = sum(triangulos(ob) for ob in objetos)
        print('Total de veículos: ' + str(len(objetos)))
        print('Total de triângulos: ' + str(total_tris))
        
        # Exportar GLB individual por tipo (reexportar do grupo com seleção)
        # Cada veículo foi criado separadamente, então vamos exportar o grupo
        os.makedirs(os.path.dirname(os.path.abspath(SAIDA)), exist_ok=True)
        exportar(SAIDA, None)
        print('GLB gravado em: ' + os.path.abspath(SAIDA))
        
        # Prévia se solicitado
        if PREVIA:
            os.makedirs(os.path.dirname(os.path.abspath(PREVIA)), exist_ok=True)
            previa(PREVIA, res=(1200, 850), amostras=20)
            print('Prévia gravada em: ' + os.path.abspath(PREVIA))
    else:
        print('Nenhum objeto foi criado exitosamente.')


if __name__ == '__main__':
    main()