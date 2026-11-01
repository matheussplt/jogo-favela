# BIBLIOTECA DE EDIFICIOS V2 — Morro Acima (01/11/2026)
# Gera 12 edifícios distintos reutilizando Casa class e materiais de pecas_casa.py
# Uso: blender -b -P ferramentas/blender/biblioteca_edificios.py -- saida/glb/loteA_12ed.glb [previa.png]
import bpy, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas_casa import Casa, mats, volume, telha, caixa_dagua, ar_condicionado, varanda, mureta, varal, ferros, pixo, triangulos, exportar, previa

args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = args[0] if args else os.path.join(RAIZ, 'ferramentas', 'glb', 'loteA_12ed.glb')
PREVIA = args[1] if len(args) > 1 and args[1] != '-' else None

# Semente deterministica para reproducibilidade
random.seed(20261102)

# Materiais V2 — mesma base do jogo mas variações de cor por edifício
MATERIALS_PALLETE = {
    'tijolo': '#d9c0b0',     # vermelho tijolo tradicional
    'reboco': '#b0a898',      # bege claro
    'pintada': '#c77e5c',     # laranja queimado
    'pintada2': '#6a9666',    # verde salvia
    'laje': '#9d978c',        # cinza laje
    'concreto': '#c9c5bb',    # concreto aparente
    'amianto': True,
    'zinco': True,
}

def mats_v2(P=None):
    """Cria materiais reutilizando o mesmo atlas/imagem, mas com cores diferentes por edifício."""
    if P is None:
        P = MATERIALS_PALLETE
    mats.clear()
    # Tijolo/Reboco/Laje compartilham a mesma imagem de fachada, só a cor muda
    mats['tijolo'] = material('tijolo', imagem('favelaTijolo'), tinta=P.get('tijolo', '#d9c0b0'))
    mats['reboco'] = material('reboco', imagem('favelaReboco'), tinta=P.get('reboco', '#b0a898'))
    if P.get('pintada'): mats['pintada'] = material('pintada', imagem('favelaReboco'), tinta=P['pintada'])
    if P.get('pintada2'): mats['pintada2'] = material('pintada2', imagem('favelaReboco'), tinta=P['pintada2'])
    mats['laje'] = material('laje', imagem('laje'), tinta=P.get('laje', '#9d978c'))
    mats['concreto'] = material('concreto', imagem('laje'), tinta=P.get('concreto', '#c9c5bb'))
    if P.get('amianto', True): mats['amianto'] = material('amianto', imagem('amianto'))
    if P.get('zinco'): mats['zinco'] = material('zinco', imagem('zinco'))
    mats['cores'] = material('cores', cores_vertice=True, rugosidade=0.7)
    return mats


def building_A_pequena():
    """Casa pequena/barraco de alvenaria — 1 piso"""
    c = Casa()
    # Corpo unico de 1 andar, frente estreita, fundo aberto ao barranco
    A = dict(x0=-4.0, x1=2.0, y0=-4.0, y1=1.5, andares=1,
             acab=['tijolo'], frente=[3], lado=[0], torto=0.0)
    volume(c, A, 0.10)
    # Telhado simples
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    telha(c, X0, X1, Y0, Y1, Z, Z+0.85, Z+0.30, mat='amianto', beiral=(0.12,0.10,0.25), pedras=2)
    # Porta no térreo
    c.parede((X0+0.2, Y0-0.05), (X1-0.2, Y0-0.05), 0, 'pintada', 3, 0.15, altura=2.7)
    # Mureta minima
    mureta(c, X0+0.1, X1-0.1, Y0, Z+0.85, lados=('-y'), altura=0.5, mat='reboco')
    return c.objeto('edif_A_pequena')


def building_B_sobrado():
    """Sobrado residencial — 2 pisos"""
    c = Casa()
    A = dict(x0=-5.0, x1=1.0, y0=-5.0, y1=1.5, andares=2,
             acab=['tijolo','tijolo'], frente=[3,0], lado=[0,2], torto=0.03)
    B = dict(x0=1.1, x1=5.0, y0=-4.0, y1=1.5, andares=1,
             acab=['pintada'], frente=[1], lado=[2], torto=0.02)
    volume(c, A, 0.05)
    volume(c, B, 0.55)
    # Telhado: meia-água no A, simples no B
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    telha(c, X0, X1, Y0, Y1, Z, Z+0.95, Z+0.35, mat='amianto', beiral=(0.16,0.12,0.35), pedras=3)
    # Varanda no A
    varanda(c, A['x0'], A['x1'], A['y0'], 3.0, mat='tijolo', prof=0.75, desloc=0.12)
    return c.objeto('edif_B_sobrado')


def building_C_puxadinho():
    "Casa com puxadinho e terraço — 2 pisos com recuo"
    c = Casa()
    A = dict(x0=-4.5, x1=1.5, y0=-4.5, y1=1.8, andares=2,
             acab=['pintada','tijolo'], frente=[3,0], lado=[0,2], torto=0.045,
             recuo_ultimo=1.20)
    B = dict(x0=1.6, x1=5.0, y0=-3.5, y1=1.8, andares=1,
             acab=['pintada2'], frente=[1], lado=[2], torto=0.02)
    volume(c, A, 0.05)
    volume(c, B, 0.60)
    # Terraço no ultimo piso recuado
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    # Telhado assimetrico
    telha(c, X0, X1, Y0, Y1, Z, Z+0.92, Z+0.28, mat='zinco', beiral=(0.14,0.10,0.28), pedras=3)
    # Varal no terraco
    varal(c, a0+0.30, a1-0.30, A['y0']+A.get('recuo_ultimo',0)+0.50, 6.0, altura=1.5)
    # Aberturas desalinhadas entre pisos
    c.parede((X0+0.15, Y0), (X1-0.15, Y0), 0, 'pintada', 3, 0.10, altura=2.8)  # térreo
    c.parede((X0+0.15, Y0), (X1-0.15, Y0), 2.8, 'reboco', 1, 0.10, altura=2.8)  # 1.º andar
    # Caixa d'água
    caixa_dagua(c, X1-0.90, Y1-0.90, Z, r=0.45, h=0.65)
    return c.objeto('edif_C_puxadinho')


def building_D_3andares():
    "Edifício de 3 a 4 pisos — volume principal com recuos alternados"
    c = Casa()
    # Três volumes empilhados com recuos diferentes
    A = dict(x0=-4.8, x1=-0.8, y0=-5.0, y1=-1.0, andares=1,
             acab=['reboco'], frente=[1], lado=[2], torto=0.02)
    B = dict(x0=-0.7, x1=1.5, y0=-2.0, y1=0.5, andares=1,
             acab=['tijolo'], frente=[3], lado=[0], torto=0.03)
    C = dict(x0=1.6, x1=5.0, y0=-0.5, y1=2.0, andares=1,
             acab=['pintada2'], frente=[0], lado=[2], torto=0.04)
    volume(c, A, 0.05)
    volume(c, B, 0.55)
    volume(c, C, 0.65)
    # Telhado em camadas: amianto no primeiro, zinco no último
    X0, X1, Y0, Y1, Z = C['x0'], C['x1'], C['y0'], C['y1'], 0.0
    telha(c, X0, X1, Y0, Y1, Z, Z+0.90, Z+0.32, mat='amianto', beiral=(0.15,0.11,0.30), pedras=3)
    # Varanda no volume B
    varanda(c, B['x0'], B['x1'], B['y0'], 2.8, mat='tijolo', prof=0.6, desloc=0.10)
    # Escada externa simplificada
    for sx in (-1, 1):
        for k in range(8):
            y = B['y1'] - 0.8 - k * 0.3
            c.caixa(sx * 0.4 + B['x1'] + 0.1, sx * 0.4 + B['x1'] + 0.9, y - 0.02, y + 0.02,
                    0.8 + k * 0.35, 1.1 + k * 0.35, 'concreto', faces=['-y', '+y', '-x', '+x'])
    return c.objeto('edif_D_3andares')


def building_E_comercio():
    "Construção comercial — bar/mercado/padaria com fachada mais aberta"
    c = Casa()
    # Volume principal com comércio no térreo
    A = dict(x0=-4.0, x1=3.0, y0=-5.0, y1=1.0, andares=2,
             acab=['pintada','pintada2'], frente=[3,0], lado=[0,2], torto=0.025)
    volume(c, A, 0.05)
    # Aberto no térreo do lado da rua para comércio
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    # Térreo em aberto (porta larga) — linha 0 do atlas = portão/entrada comercial
    c.parede((X0+0.15, Y0-0.10), (X1-0.15, Y0-0.10), 0, 'pintada', 0, 0.15, altura=2.5)  # portão aberto
    # Janelas acima
    c.parede((X0+0.20, Y0), (X1-0.20, Y0), 2.8, 'reboco', 1, 0.10, altura=2.8)
    c.parede((X0+0.20, Y0), (X0+0.35, Y0), 2.8, 'reboco', 1, 0.10, altura=2.8)  # variação
    # Telhado
    telha(c, X0, X1, Y0, Y1, Z, Z+0.88, Z+0.30, mat='amianto', beiral=(0.14,0.11,0.30), pedras=3)
    # Letreiro/sinal simplificado no topo
    c.caixa(0.5, 1.2, Y1 + 0.05, Y1 + 0.15, Z + 0.88 + 0.4, Z + 0.88 + 0.55, 'concreto')
    c.caixa(1.5, 2.2, Y1 + 0.05, Y1 + 0.15, Z + 0.88 + 0.4, Z + 0.88 + 0.55, 'concreto')
    # Caixa d'água
    caixa_dagua(c, X1-0.85, Y1-0.85, Z, r=0.40, h=0.60)
    # Varanda small
    varanda(c, X0+0.3, X1-0.3, Y0, 2.5, mat='tijolo', prof=0.5, desloc=0.08)
    return c.objeto('edif_E_comercio')


def building_F_oficina():
    "Oficina/garagem — volumes baixos, industriais"
    c = Casa()
    # Dois volumes conectados: oficina à esquerda, garagem à direita
    A = dict(x0=-5.0, x1=-1.0, y0=-5.0, y1=0.5, andares=1,
             acab=['concreto'], frente=[3], lado=[0], torto=0.02)
    B = dict(x0=-0.8, x1=1.0, y0=-2.0, y1=0.5, andares=1,
             acab=['tijolo'], frente=[0], lado=[2], torto=0.03)
    volume(c, A, 0.05)
    volume(c, B, 0.55)
    # Telhado de lona/simple
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    telha(c, X0, X1, Y0, Y1, Z, Z+0.70, Z+0.25, mat='amianto', beiral=(0.10,0.08,0.20), pedras=1)
    # Porta de garagem no volume A
    c.parede((A['x0']+0.1, A['y0']-0.05), (A['x1']-0.1, A['y0']-0.05), 0, 'concreto', 2, 0.20, altura=2.2)
    # Janela pequena no volume B
    c.parede((B['x0']+0.2, B['y0']), (B['x0']+0.8, B['y0']), 0.8, 'reboco', 1, 0.08, altura=1.2)
    # Ferramentas/objetos na fachada
    for k in range(3):
        c.caixa(A['x0'] + 0.5 + k * 0.9, A['x0'] + 0.7 + k * 0.9, A['y0'] + 0.3, A['y0'] + 0.4,
                0.5, 0.6, 'cores', cor=(0.8, 0.7, 0.6))
    # Caixa d'água desalinhada
    caixa_dagua(c, B['x1'] + 0.3, Y1 - 0.80, Z, r=0.40, h=0.65)
    return c.objeto('edif_F_oficina')


def building_G_5andares():
    "Prédio residencial de 5 pisos — vertical, marcado"
    c = Casa()
    A = dict(x0=-4.5, x1=4.5, y0=-5.0, y1=-0.5, andares=5,
             acab=['tijolo','tijolo','tijolo','reboco','tijolo'], frente=[3,0,1,2,3], lado=[0,2,0,2,0], torto=0.03)
    volume(c, A, 0.05)
    # Telhado especial: topo marcado
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    # Telha aparecendo apenas na frente frontal
    telha(c, X0, X1, Y0, Y1, Z, Z+0.95, Z+0.35, mat='zinco', beiral=(0.18,0.14,0.35), pedras=4)
    # Mureta ao redor da laje topo
    mureta(c, X0, X1, Y0, Y1, Z + 15.0, lados=('-y', '+x', '+y', '-x'), altura=0.7, mat='reboco')
    # Varandas alternadas: 1.º e 3.º andares têm varanda
    varanda(c, A['x0']+0.5, A['x1']-0.5, A['y0'], 3.0, mat='tijolo', prof=0.7, desloc=0.08)
    # Portal de entrada no térreo
    c.parede((X0+0.3, Y0-0.10), (X0+1.0, Y0-0.10), 0, 'concreto', 2, 0.15, altura=2.8)
    # Caixas d'água alinhadas no topo
    for k in range(2):
        caixa_dagua(c, -4.0 + k * 2.2, Y1 - 0.85, Z + 4*3.0, r=0.42, h=0.70)
    # Grade simples na frente do último andar
    for k in range(5):
        c.caixa(X0 + 0.1 + k * 0.7, X0 + 0.3 + k * 0.7, Y0 - 0.15, Y0 - 0.05, Z + 4*3.0, Z + 4*3.0 + 1.2, 'cores', cor=(0.7, 0.7, 0.7))
    return c.objeto('edif_G_5andares')


def building_H_terrace_house():
    "Casa com terraço laterais — perfil assimétrico"
    c = Casa()
    A = dict(x0=-4.2, x1=2.0, y0=-5.0, y1=1.2, andares=2,
             acab=['pintada','tijolo'], frente=[3,0], lado=[2,0], torto=0.04)
    volume(c, A, 0.05)
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    # Telhado assimétrico: beirada diferente em cada lado
    telha(c, X0, X1, Y0, Y1, Z, Z+0.90, Z+0.32, mat='amianto', beiral=(0.20,0.08,0.35), pedras=3, cai='+y')
    # Puxadinho lateral no segundo andar
    c.parede((X1-0.3, Y0), (X1-0.1, Y0), 2.8, 'pintada', 3, 0.05, altura=2.8)
    # Varal alongado
    varal(c, X0+0.2, X1-0.2, Y0 + 0.80, 7.0, altura=1.6)
    # Janelas desalinhadas
    c.parede((X0+0.15, Y0), (X1-0.15, Y0), 0, 'pintada', 3, 0.12, altura=2.7)  # térreo
    c.parede((X0+0.15, Y0), (X1-0.15, Y0), 2.8, 'reboco', 1, 0.12, altura=2.7)  # 1.º andar
    # Entrada recuada
    c.parede((X0+0.2, Y0-0.15), (X0+0.8, Y0-0.15), 0, 'concreto', 2, 0.10, altura=2.5)
    # Caixa d'água deslocada para o fundo
    caixa_dagua(c, X1-0.7, Y1-0.7, Z, r=0.45, h=0.68)
    return c.objeto('edif_H_terrace_house')


def building_I_misto():
    "Construção mista: comércio embaixo, moradia em cima"
    c = Casa()
    A = dict(x0=-4.5, x1=2.5, y0=-5.0, y1=1.5, andares=3,
             acab=['pintada','tijolo','tijolo'], frente=[3,1,0], lado=[2,0,2], torto=0.03)
    volume(c, A, 0.05)
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    # Térreo em aberto para comércio (linha 0 = portão/entrada)
    c.parede((X0+0.2, Y0-0.10), (X1-0.2, Y0-0.10), 0, 'pintada', 0, 0.18, altura=2.5)
    # 1.º andar em tijolo
    c.parede((X0+0.15, Y0), (X1-0.15, Y0), 3.0, 'tijolo', 3, 0.10, altura=3.0)
    # 2.º andar em reboco
    c.parede((X0+0.15, Y0), (X1-0.15, Y0), 6.0, 'reboco', 1, 0.10, altura=3.0)
    # Telhado
    telha(c, X0, X1, Y0, Y1, Z, Z+0.92, Z+0.30, mat='amianto', beiral=(0.14,0.11,0.30), pedras=3)
    # Varanda no 2.º andar (lado -y)
    varanda(c, X0+0.3, X1-0.3, Y0, 5.0, mat='tijolo', prof=0.7, desloc=0.08)
    # Letreiro pequeno
    c.caixa(2.0, 2.8, Y1 + 0.02, Y1 + 0.12, Z + 0.92 + 0.3, Z + 0.92 + 0.4, 'concreto')
    # Caixa d'água
    caixa_dagua(c, X1-0.85, Y1-0.85, Z + 6.0, r=0.45, h=0.70)
    return c.objeto('edif_I_misto')


def building_J_galpao():
    "Galpão industrial — volume baixo e alongado"
    c = Casa()
    A = dict(x0=-5.5, x1=-0.5, y0=-5.5, y1=2.0, andares=1,
             acab=['concreto','tijolo'], frente=[3], lado=[2], torto=0.02)
    volume(c, A, 0.05)
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    # Telhado mono-pente caindo para a frente
    telha(c, X0, X1, Y0, Y1, Z, Z+0.60, Z+0.15, mat='amianto', beiral=(0.15,0.06,0.25), pedras=1, cai='-y')
    # Portas grandes de galpão
    c.parede((X0+0.2, Y0-0.20), (X1-0.2, Y0-0.20), 0, 'concreto', 2, 0.25, altura=2.4)
    c.parede((X0+0.2, Y0-0.55), (X1-0.2, Y0-0.55), 0, 'concreto', 2, 0.25, altura=2.4)
    # Faixa de delimitação em concreto ao longo da laje
    c.caixa(X0 - 0.1, X1 + 0.1, Y0 - 0.1, Y0 + 0.05, Z, Z + 0.15, 'concreto')
    # Paredes laterais com pequenas janelas
    for side in ['-x', '+x']:
        for k in range(2):
            off = 0.3 if side == '-x' else -0.3
            c.parede((X0 + off, Y0 + 0.5 * k), (X0 + off + 0.4, Y0 + 0.5 * k + 0.8), 0.5, 'reboco', 1, 0.05, altura=0.9)
    # Caixa d'água no canto
    caixa_dagua(c, X1 - 0.3, Y1 - 0.85, Z, r=0.40, h=0.65)
    return c.objeto('edif_J_galpao')


def building_K_torre_mista():
    "Prédio residencial médio com mix de acabamentos"
    c = Casa()
    A = dict(x0=-4.0, x1=4.0, y0=-5.5, y1=0.5, andares=4,
             acab=['tijolo','reboco','pintada','tijolo'], frente=[3,1,0,2], lado=[0,2,0,2], torto=0.035)
    volume(c, A, 0.05)
    X0, X1, Y0, Y1, Z = A['x0'], A['x1'], A['y0'], A['y1'], 0.0
    # Telhado misto: amianto + zinco intercalados
    telha(c, X0, X1, Y0, Y1, Z, Z+0.90, Z+0.32, mat='amianto', beiral=(0.16,0.12,0.30), pedras=3)
    # Recuo no último piso criando terraço
    if A['andares'] > 3:
        ultimo_z = (A['andares'] - 1) * 3.0
        c.caixa(X0 - 0.1, X1 + 0.1, Y0 - 0.1, A['y0'] + 0.5, ultimo_z - 0.02, ultimo_z, 'laje', escala_uv=1.5, faces=['cima'])
        # Mureta no recuo
        mureta(c, X0, X1, A['y0'] + 0.5, Y1, ultimo_z, lados=('-y', '+x'), altura=0.6, mat='reboco')
    # Varandas: 1.º e 3.º andares
    varanda(c, A['x0']+0.5, A['x1']-0.5, A['y0'], 3.0, mat='tijolo', prof=0.7, desloc=0.08)
    varanda(c, A['x0']+0.5, A['x1']-0.5, A['y0'], 9.0, mat='tijolo', prof=0.7, desloc=0.08)  # 3.º andar
    # Pequenas grades nas varandas
    for k in range(3):
        c.caixa(A['x0'] + 0.5 + k * 1.1, A['x0'] + 0.8 + k * 1.1, A['y0'] - 0.6, A['y0'] - 0.45, 9.0, 9.5, 'cores', cor=(0.8, 0.8, 0.8))
    # Entrada principal
    c.parede((X0+0.3, Y0-0.15), (X0+1.2, Y0-0.15), 0, 'concreto', 2, 0.15, altura=2.8)
    # Caixas d'água no topo (2)
    for k in range(2):
        caixa_dagua(c, -2.5 + k * 1.8, Y1 - 0.85, Z + 3*3.0, r=0.42, h=0.70)
    return c.objeto('edif_K_torre_mista')


def building_L_estilo_favela_grande():
    "Grande construção estilo favela — perfil irregular, vários anexos"
    c = Casa()
    # Composição de 3 volumes desalinhados
    A = dict(x0=-5.0, x1=-1.0, y0=-5.5, y1=-1.5, andares=2,
             acab=['tijolo','tijolo'], frente=[3,0], lado=[0,2], torto=0.04, recuo_ultimo=1.50)
    B = dict(x0=-0.7, x1=2.0, y0=-3.0, y1=0.5, andares=1,
             acab=['pintada2'], frente=[0], lado=[2], torto=0.03)
    C = dict(x0=2.1, x1=5.5, y0=-2.5, y1=1.0, andares=3,
             acab=['reboco','tijolo','tijolo'], frente=[1,2,3], lado=[0,2,0], torto=0.04)
    volume(c, A, 0.05)
    volume(c, B, 0.55)
    volume(c, C, 0.65)
    # Telhado em meia-água sobre o volume C (o mais alto)
    X0, X1, Y0, Y1, Z = C['x0'], C['x1'], C['y0'], C['y1'], 0.0
    telha(c, X0, X1, Y0, Y1, Z, Z+0.95, Z+0.35, mat='zinco', beiral=(0.18,0.14,0.35), pedras=4)
    # Anexos: varal, caixa d'água, ar-condicionado
    varal(c, A['x0']+0.3, A['x1']-0.3, A['y0']+A.get('recuo_ultimo',0)+0.5, 5.0, altura=1.7)
    caixa_dagua(c, A['x1'] - 0.7, A['y1'] - 0.85, (A.get('recuo_ultimo',0)+1)*3.0 - 0.5, r=0.45, h=0.70)
    ar_condicionado(c, -1.5, -0.5, (A.get('recuo_ultimo',0)+1)*3.0 + 1.9, lado='-x')
    # Aberturas variadas por volume
    # Volume A: tijolo, grades simples
    for k in range(2):
        c.parede((A['x0']+0.2 + k*1.5, A['y0']), (A['x1']-0.2 - k*1.5, A['y0']), 0, 'tijolo', 3, 0.10, altura=2.8)
        c.parede((A['x0']+0.2 + k*1.5, A['y0']), (A['x0']+0.2 + k*1.5, A['y1']), 0, 'tijolo', 1, 0.10, altura=2.8)
    # Volume B: pintada, janelas simples
    c.parede((B['x0']+0.15, B['y0']), (B['x1']-0.15, B['y0']), 0, 'pintada', 3, 0.10, altura=2.7)
    # Volume C: reboco, variações
    c.parede((C['x0']+0.15, C['y0']), (C['x1']-0.15, C['y0']), 0, 'reboco', 1, 0.10, altura=2.8)
    c.parede((C['x0']+0.15, C['y0']), (C['x0']+0.45, C['y0']), 3.0, 'tijolo', 3, 0.10, altura=3.0)
    return c.objeto('edif_L_estilo_favela_grande')


def main():
    mats_v2()
    
    # Gerar os 12 edifícios
    edificios = [
        ('A_pequena', building_A_pequena),
        ('B_sobrado', building_B_sobrado),
        ('C_puxadinho', building_C_puxadinho),
        ('D_3andares', building_D_3andares),
        ('E_comercio', building_E_comercio),
        ('F_oficina', building_F_oficina),
        ('G_5andares', building_G_5andares),
        ('H_terrace_house', building_H_terrace_house),
        ('I_misto', building_I_misto),
        ('J_galpao', building_J_galpao),
        ('K_torre_mista', building_K_torre_mista),
        ('L_estilo_favela_grande', building_L_estilo_favela_grande),
    ]
    
    objetos = []
    for nome, func in edificios:
        try:
            ob = func()
            ob.name = f'edif_V2_{nome}'
            objetos.append(ob)
            print(nome + ': criado OK')
        except Exception as e:
            print(nome + ': ERRO - ' + str(e))
    
    # Agrupar todos num só objeto para instancing no jogo (um GLB com múltiplos objetos)
    if objetos:
        # Selecionar todos e criar grupo
        for i, ob in enumerate(objetos):
            ob.select_set(True)
        bpy.ops.object.group_link_new()
        grupo = bpy.context.active_object
        grupo.name = 'edif_V2_grupo'
        
        # Contar triângulos total
        total_tris = sum(triangulos(ob) for ob in objetos)
        print('Total de objetos: ' + str(len(objetos)))
        print('Total de triângulos: ' + str(total_tris))
        
        # Exportar
        os.makedirs(os.path.dirname(os.path.abspath(SAIDA)), exist_ok=True)
        exportar(SAIDA, None)  # exportar seleção (o grupo)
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