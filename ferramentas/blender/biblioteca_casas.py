# BIBLIOTECA DE CASAS DA FAVELA (2026-11-01) — tipos de casa de 1 a 5 pisos, feitos com as MESMAS peças e materiais
# da casa-modelo (pecas_casa.py). Cada tipo é uma casa DIFERENTE de verdade (silhueta, aberturas, cobertura, terraço,
# estado da obra), não a mesma caixa com outra cor ou mais um andar. As cores vêm das paletas do jogo.
# As 36 casas originais (ferramentas/glb/favela/) continuam como estão: isto é uma alternativa, testada só na página de teste.
#
# Uso:  python ferramentas/blender/biblioteca_casas.py [pasta-de-saída] [pasta-das-prévias | -] [tipo,tipo...]
#   padrão: ferramentas/glb/biblioteca/  →  <tipo>.glb  (e <tipo>.png na pasta das prévias, se for dada)
# Tipos (pisos → nível do jogo onde cabe):
#   barraco_telha 1 · laje_pronta 1 · sobrado_estreito 2 · casa_em_L 2 · balanco 3 · torre_em_obra 4 · escalonada 5
#   predio_aluguel 4 · puxadinho_beco 4 · torre_terraco 5 · duas_casas 5
#   (a casa-modelo de 3 pisos fica em ferramentas/glb/casa_modelo/ e entra na mesma biblioteca)
import bpy, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas_casa import *

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = args[0] if args else os.path.join(RAIZ, 'ferramentas', 'glb', 'biblioteca')
PREVIAS = args[1] if len(args) > 1 and args[1] != '-' else None
SO = args[2].split(',') if len(args) > 2 else None

BASE = dict(tijolo='#d9c0b0', reboco='#b0a898', laje='#9d978c', concreto='#c9c5bb', amianto=True)


# ---------------- 1 piso ----------------
def barraco_telha(c):
    """Barraco de alvenaria: 1 piso de tijolo cru, telha de fibrocimento caindo para a FRENTE, puxadinho de chapa de zinco
    ao lado, quintal cimentado com muro baixo, tanque e varal, caixa d'água num suporte de madeira."""
    V = dict(x0=-3.4, x1=1.9, y0=-2.4, y1=3.9, andares=1, acab=['tijolo'], frente=[3], lado=[0])
    X0, X1, Y0, Y1, Z = volume(c, V, 0.3)
    telha(c, X0, X1, Y0, Y1, Z, Z + 0.75, Z + 0.2, cai='-y', beiral=(0.35, 0.15, 0.6), pedras=5)
    # puxadinho de chapa (zinco) encostado no lado +x, mais baixo
    c.caixa(X1, 4.4, -0.6, 3.9, 0, 2.35, 'zinco', escala_uv=2.0, faces=['-y', '+y', '+x'])
    telha(c, X1, 4.4, -0.6, 3.9, 2.35, 2.55, 2.3, mat='zinco', beiral=(0.1, 0.1, 0.2), pedras=2, pontaletes=False)
    # quintal da frente: chão de cimento, muro baixo de bloco com vão do portão, tanque, varal
    c.caixa(-4.6, 4.4, -4.7, Y0, 0, 0.06, 'laje', escala_uv=1.5, faces=['cima', '-y', '-x', '+x'])
    c.muro((-4.6, -4.7), (-1.6, -4.7), 0.06, 1.2, desloc=0.1)
    c.muro((-0.4, -4.7), (4.4, -4.7), 0.06, 1.2, desloc=0.5)
    c.muro((4.4, -4.7), (4.4, -0.6), 0.06, 1.2, desloc=0.8)
    c.muro((-4.6, Y0), (-4.6, -4.7), 0.06, 1.2, desloc=0.2)
    tanque(c, 3.5, -1.3, 0.06)
    varal(c, -2.8, 2.6, -3.6, 0.06, altura=1.9)
    caixa_no_suporte(c, -4.0, 2.8, 0, altura=1.6)
    pixo(c, 0.4, 3.6, -4.7, 0.25, 1.1)


def laje_pronta(c):
    """Casa com laje: 1 piso rebocado e pintado, ocupa o lote todo; a laje é o "quintal de cima" (mureta baixa, ferros de
    espera nas quinas à espera do 2.º andar, caixa d'água, tanque). Toldinho de zinco por cima da porta; 2 portas na frente."""
    V = dict(x0=-4.6, x1=4.6, y0=-3.4, y1=4.6, andares=1, acab=['pintada'], frente=[3], lado=[0], fundo=2)
    X0, X1, Y0, Y1, Z = volume(c, V, 0.72)
    # a fachada é larga: um 2.º trecho de térreo com outra porta (entrada do aluguel dos fundos)
    c.parede((X0 + 0.02, Y0 - 0.006), (X0 + 2.6, Y0 - 0.006), 0, 'pintada', 3, 0.15)
    mureta(c, X0, X1, Y0, Y1, Z, lados=('-y', '+x', '-x'), altura=0.55, mat='reboco')
    for (x, y) in ((X0 + 0.15, Y0 + 0.15), (X1 - 0.15, Y0 + 0.15), (X0 + 0.15, Y1 - 0.15), (X1 - 0.15, Y1 - 0.15), (0, Y0 + 0.15)):
        ferros(c, x, y, Z, 1.2)
    caixa_dagua(c, X1 - 1.2, Y1 - 1.3, Z)
    tanque(c, X0 + 1.0, Y1 - 0.8, Z)
    varal(c, X0 + 0.6, X1 - 2.4, 0.6, Z, altura=1.7)
    # toldinho de zinco em cima da porta principal (mão-francesa de ferro)
    telha(c, 1.2, 3.4, Y0 - 0.9, Y0, 2.45, 2.55, 2.3, mat='zinco', beiral=(0.0, 0.0, 0.0), pedras=0, pontaletes=False, cai='-y')
    for x in (1.3, 3.3):
        c.caixa(x - 0.02, x + 0.02, Y0 - 0.8, Y0, 2.32, 2.36, 'cores', CINZA_FERRO)
    ar_condicionado(c, X1, 1.5, 1.8, lado='+x')
    pixo(c, -2.0, 0.6, Y0, 0.3, 1.2)


# ---------------- 2 pisos ----------------
def sobrado_estreito(c):
    """Sobrado estreito e fundo (4,3 m de frente) com telha meia-água no topo; ao lado, um corredor com escada externa
    até à laje de um anexo baixo pintado, onde fica a área coberta de zinco (tanque, varal)."""
    V = dict(x0=-4.7, x1=-0.4, y0=-4.3, y1=4.6, andares=2, acab=['reboco', 'tijolo'], frente=[3, 1], lado=[2, 0])
    X0, X1, Y0, Y1, Z = volume(c, V, 0.55)
    telha(c, X0, X1, Y0, Y1, Z, Z + 1.0, Z + 0.4, beiral=(0.3, 0.3, 0.45), pedras=4)
    A = dict(x0=0.7, x1=4.7, y0=-1.6, y1=4.6, andares=1, acab=['pintada'], frente=[3], lado=[0], lado_esq=0)
    ax0, ax1, ay0, ay1, az = volume(c, A, 0.2)
    escada_externa(c, -0.3, 0.6, -0.3, 4.2, az, degraus=13, corrimao='+x')
    cobertura_leve(c, ax0 + 0.4, ax1 - 0.3, ay0 + 2.8, ay1 - 0.3, az, h=2.25, mat='zinco')
    tanque(c, ax1 - 0.9, ay1 - 0.9, az)
    varal(c, ax0 + 0.5, ax1 - 0.5, ay0 + 1.2, az, altura=1.7)
    mureta(c, ax0, ax1, ay0, ay1, az, lados=('-y', '+x'), altura=0.9)
    caixa_dagua(c, ax0 + 1.0, ay0 + 1.0, az, r=0.5, h=0.75)
    ar_condicionado(c, X0, 1.5, ANDAR + 1.9)
    pixo(c, 1.0, 3.6, ay0, 0.4, 1.3)


def casa_em_L(c):
    """Casa de duas cores em L: corpo de 2 pisos (térreo amarelo, 1.º andar verde, cada um pintado numa época) com telha
    caindo para a frente; a ala de 1 piso no tijolo vira TERRAÇO (mureta, churrasqueira, bandeira, varal)."""
    V = dict(x0=-4.7, x1=0.6, y0=-4.4, y1=4.6, andares=2, acab=['pintada', 'pintada2'], frente=[3, 0], lado=[0, 1])
    X0, X1, Y0, Y1, Z = volume(c, V, 0.85)
    telha(c, X0, X1, Y0, Y1, Z, Z + 0.95, Z + 0.35, cai='-y', beiral=(0.3, 0.2, 0.55), pedras=4)
    B = dict(x0=0.7, x1=4.7, y0=-2.2, y1=4.6, andares=1, acab=['tijolo'], frente=[3], lado=[0], lado_esq=2)
    bx0, bx1, by0, by1, bz = volume(c, B, 0.45)
    mureta(c, bx0, bx1, by0, by1, bz, lados=('-y', '+x', '+y'), altura=1.0)
    churrasqueira(c, bx1 - 0.8, by1 - 0.7, bz)
    varal(c, bx0 + 0.4, bx1 - 0.6, by0 + 1.6, bz, altura=1.75)
    bandeira(c, bx1 - 0.35, by0 + 0.3, bz + 0.6, altura=3.0, larg=1.4)
    caixa_dagua(c, bx0 + 1.0, by1 - 1.2, bz, r=0.5, h=0.75)
    # porta do 1.º andar para o terraço (a parede +x do corpo, no 1.º andar, ganha a linha da porta)
    c.parede((X1 + 0.006, by0 + 0.6), (X1 + 0.006, by0 + 3.1), ANDAR, 'pintada2', 3, 0.35)
    ar_condicionado(c, X0, -1.0, ANDAR + 1.9)
    pixo(c, bx0 + 0.6, bx1 - 0.6, by0, 0.3, 1.25)


# ---------------- 3 pisos ----------------
def balanco(c):
    """Térreo recuado; os 2 andares de cima AVANÇAM 1,9 m sobre a frente (balanço sobre pilares, como sobre o beco).
    1.º andar no tijolo, 2.º pintado de azul com sacada. Na laje: área coberta de fibrocimento, churrasco e caixas."""
    T = dict(x0=-4.0, x1=3.8, y0=-2.4, y1=4.6, andares=1, acab=['reboco'], frente=[3], lado=[2], lado_esq=0)
    tx0, tx1, ty0, ty1, _ = volume(c, T, 0.1)
    c.parede((tx0 + 0.02, ty0 - 0.006), (tx0 + 3.0, ty0 - 0.006), 0, 'reboco', 3, 0.6)    # 2.ª porta (loja/garagem)
    S = dict(x0=-4.7, x1=4.4, y0=-4.3, y1=4.6, andares=2, piso0=1, acab=['tijolo', 'pintada'], frente=[0, 1], lado=[0, 0], torto=0.06)
    X0, X1, Y0, Y1, Z = volume(c, S, 0.4)
    pilotis(c, (X0 + 0.2, 0.0, X1 - 0.2), (Y0 + 0.2,), 0, ANDAR - BANDA, r=0.16)
    pilotis(c, (X0 + 0.2, X1 - 0.2), (ty0 + 0.2,), 0, ANDAR - BANDA, r=0.16)
    varanda(c, -2.6, 1.6, Y0, 2 * ANDAR, mat='pintada', prof=0.8, desloc=0.2)
    cobertura_leve(c, X0 + 0.3, X0 + 4.2, Y1 - 3.4, Y1 - 0.3, Z, h=2.3, mat='amianto', queda=0.3)
    churrasqueira(c, X0 + 3.4, Y1 - 0.7, Z)
    caixa_dagua(c, X1 - 1.0, Y1 - 1.0, Z)
    caixa_dagua(c, X1 - 2.4, Y1 - 1.0, Z, r=0.45, h=0.7)
    mureta(c, X0, X1, Y0, Y1, Z, lados=('-y', '+x'), altura=0.6, mat='tijolo')
    for (x, y) in ((X1 - 0.2, Y0 + 0.2), (X0 + 0.2, Y0 + 0.2)):
        ferros(c, x, y, Z, 0.9)
    ar_condicionado(c, X1, 0.0, 2 * ANDAR + 1.9, lado='+x')
    tanque(c, X1 - 0.6, Y0 + 1.2, 0)
    pixo(c, tx0 + 3.4, tx1 - 0.4, ty0, 0.35, 1.25)


# ---------------- 4 pisos ----------------
def torre_em_obra(c):
    """Casa alta e estreita: 3 pisos prontos (2 pintados de verde, o 3.º ainda no tijolo) e o 4.º em OBRA — só pilares,
    vigas e ferros de espera, com umas fiadas de bloco. Varandas de tamanhos diferentes em 2 andares; anexo baixo de zinco."""
    V = dict(x0=-3.4, x1=2.5, y0=-3.9, y1=4.6, andares=4, aberto=True, acab=['pintada', 'pintada', 'tijolo', 'tijolo'],
             frente=[3, 1, 0, 0], lado=[2, 0, 1, 0])
    volume(c, V, 0.25)
    X0, X1 = -3.4, 2.5
    varanda(c, X0, X1, V['y0'], ANDAR, mat='pintada', prof=0.9)
    varanda(c, X0 + 1.4, X1, V['y0'], 2 * ANDAR, mat='tijolo', prof=1.2, desloc=0.3)
    z3 = 3 * ANDAR
    caixa_dagua(c, X0 + 1.1, 3.2, z3)
    caixa_dagua(c, X0 + 2.4, 3.2, z3, r=0.45, h=0.7)
    bandeira(c, X1 - 0.2, V['y0'] + 0.2, z3 + 2.6, altura=2.4, larg=1.3)
    # anexo de 1 piso no lado +x: tijolo, telha de zinco
    A = dict(x0=2.6, x1=4.7, y0=-0.8, y1=4.6, andares=1, acab=['tijolo'], frente=[3], lado=[0], lado_esq=2)
    ax0, ax1, ay0, ay1, az = volume(c, A, 0.6)
    telha(c, ax0, ax1, ay0, ay1, az, az + 0.5, az + 0.1, mat='zinco', beiral=(0.15, 0.2, 0.35), pedras=2)
    ar_condicionado(c, X0, 0.5, ANDAR + 1.9)
    ar_condicionado(c, X0, -1.5, 2 * ANDAR + 1.9)
    pixo(c, ax0 + 0.2, ax1 - 0.1, ay0, 0.35, 1.2)


# ---------------- 5 pisos ----------------
def escalonada(c):
    """Casa que sobe o morro em DEGRAUS: 2 pisos no lote todo, mais 2 recuados 2,4 m, e o 5.º só no fundo. Cada recuo
    deixa um terraço (mureta, varal, bandeira, área coberta). Térreo rebocado, 1.º rosa, o resto no tijolo: cresceu por fases."""
    A = dict(x0=-4.7, x1=4.7, y0=-4.6, y1=4.7, andares=2, acab=['reboco', 'pintada'], frente=[3, 0], lado=[2, 0])
    X0, X1, Y0, Y1, Z1 = volume(c, A, 0.15)
    B = dict(x0=-4.6, x1=4.5, y0=-2.2, y1=4.7, andares=2, piso0=2, acab=['tijolo', 'tijolo'], frente=[1, 0], lado=[0, 1])
    bx0, bx1, by0, by1, Z2 = volume(c, B, 0.6)
    C = dict(x0=-4.6, x1=0.9, y0=0.6, y1=4.7, andares=1, piso0=4, acab=['tijolo'], frente=[0], lado=[2])
    cx0, cx1, cy0, cy1, Z3 = volume(c, C, 0.33)
    # terraço 1 (em cima dos 2 primeiros pisos, na frente): mureta, varal, bandeira
    mureta(c, X0, X1, Y0, by0, Z1, lados=('-y', '+x', '-x'), altura=1.0)
    varal(c, X0 + 0.5, X1 - 2.0, Y0 + 1.1, Z1, altura=1.8)
    bandeira(c, X1 - 0.4, Y0 + 0.3, Z1 + 0.7)
    # terraço 2 (em cima do 4.º piso, ao lado do 5.º): área coberta de fibrocimento e caixas d'água
    mureta(c, cx1, bx1, by0, by1, Z2, lados=('-y', '+x'), altura=0.9)
    mureta(c, bx0, cx1, by0, cy0, Z2, lados=('-y', '-x'), altura=0.9)
    cobertura_leve(c, cx1 + 0.3, bx1 - 0.3, by0 + 2.6, by1 - 0.3, Z2, h=2.3, mat='amianto', queda=0.35)
    caixa_dagua(c, cx0 + 1.2, cy0 + 1.4, Z3)
    caixa_dagua(c, cx0 + 2.7, cy0 + 1.4, Z3)
    for (x, y) in ((cx1 - 0.2, cy0 + 0.2), (cx0 + 0.2, cy0 + 0.2)):
        ferros(c, x, y, Z3, 1.0)
    ar_condicionado(c, X1, -2.5, ANDAR + 1.9, lado='+x')
    ar_condicionado(c, bx0, 1.0, 3 * ANDAR + 1.9)
    pixo(c, -1.5, 1.6, Y0, 0.4, 1.35)


# ---------------- 4 pisos (biblioteca 2) ----------------
def predio_aluguel(c):
    """PRÉDIO DE ALUGUEL: 4 pisos iguais, um por família. Térreo rebocado com 2 PORTÕES (moradia + garagem/loja) e marquise;
    os andares de cima pintados, com janela de grade na frente (veneziana no último). A ESCADA EXTERNA de concreto corre do lado
    direito em ZIGUEZAGUE (2 faixas, patamar de meia-volta por andar) e cada patamar dá numa porta no lado da casa. Na laje:
    mureta, 2 caixas d'água e varal."""
    V = dict(x0=-4.7, x1=2.15, y0=-4.5, y1=4.6, andares=4, acab=['reboco', 'pintada', 'pintada', 'tijolo'],
             frente=[3, 0, 0, 1], lado=[3, 3, 3, 3], lado_esq=2)
    X0, X1, Y0, Y1, Z = volume(c, V, 0.28)
    # 2.º portão do térreo (garagem/loja) e marquise de concreto por cima dos dois
    c.parede((X0 + 0.02, Y0 - 0.006), (X0 + 2.5, Y0 - 0.006), 0, 'reboco', 3, 0.55)
    c.caixa(X0, X0 + 2.7, Y0 - 0.55, Y0 - 0.02, 2.45, 2.55, 'laje', escala_uv=1.2, faces=['baixo', '-y', '+x', '-x'])
    escada_lances(c, X1, Y0 + 0.1, Y0 + 4.0, 4 * ANDAR, larg=1.05)
    # laje de cobertura: mureta, caixas d'água e varal
    mureta(c, X0, X1, Y0, Y1, 4 * ANDAR, lados=('-y', '+y'), altura=0.6, mat='reboco')
    caixa_dagua(c, X0 + 1.2, Y1 - 1.4, 4 * ANDAR)
    caixa_dagua(c, X0 + 2.7, Y1 - 1.4, 4 * ANDAR, r=0.45, h=0.7)
    varal(c, X0 + 0.5, X1 - 0.9, Y0 + 1.6, 4 * ANDAR, altura=1.7)
    ar_condicionado(c, X0, -1.2, ANDAR + 1.9)
    ar_condicionado(c, X0, 0.8, 2 * ANDAR + 1.9)
    pixo(c, X0 + 0.6, X0 + 3.4, Y0, 0.25, 1.15)


def puxadinho_beco(c):
    """PUXADINHO SOBRE O BECO: corpo de 2 pisos (térreo rebocado, 1.º pintado) e mais 2 pisos que AVANÇAM PARA O LADO em
    balanço sobre o vazio, apoiados em pilares finos — o puxadinho que cresce por cima do beco vizinho. O piso de cima é tijolo
    cru com telha de zinco e a laje do corpo baixo virou terraço (mureta, caixa d'água, varal e a porta do puxadinho)."""
    A = dict(x0=-4.7, x1=0.9, y0=-4.4, y1=4.6, andares=2, acab=['reboco', 'pintada'], frente=[3, 0], lado=[2, 0])
    X0, X1, Y0, Y1, Z = volume(c, A, 0.62)
    B = dict(x0=-1.7, x1=4.7, y0=-2.5, y1=4.6, andares=2, piso0=2, acab=['tijolo', 'tijolo'], frente=[1, 0],
             lado=[0, 1], torto=0.05)
    bx0, bx1, by0, by1, ZB = volume(c, B, 0.4)
    # pilares finos segurando o balanço sobre o beco (o corpo de cima passa 3,8 m para o lado)
    pilotis(c, (X1 + 0.1, (X1 + bx1) / 2, bx1 - 0.15), (by0 + 0.15,), 0, 2 * ANDAR - BANDA, r=0.14)
    telha(c, bx0, bx1, by0, by1, 4 * ANDAR, 4 * ANDAR + 0.55, 4 * ANDAR + 0.15, mat='zinco',
          beiral=(0.2, 0.2, 0.4), pedras=3, pontaletes=False)
    # terraço na laje do corpo baixo: mureta, caixa d'água, varal e a porta do puxadinho
    mureta(c, X0, X1, Y0, Y1, Z, lados=('-y', '-x'), altura=0.85, mat='reboco')
    caixa_dagua(c, X0 + 2.1, Y1 - 1.0, Z)
    varal(c, X0 + 0.5, X1 - 0.4, Y0 + 0.7, Z, altura=1.75)
    c.parede((bx0 + 0.6, by0 - 0.006), (bx0 + 1.9, by0 - 0.006), Z, 'tijolo', 3, 0.55)
    ar_condicionado(c, X0, -1.0, ANDAR + 1.9)
    pixo(c, X0 + 1.6, X1 - 0.5, Y0, 0.3, 1.2)


# ---------------- 5 pisos (biblioteca 2) ----------------
def torre_terraco(c):
    """TORRE COM TERRAÇO COBERTO: 4 pisos fechados e o 5.º só em MEIO PISO (metade de trás do lote); o resto da laje é um
    terraço grande coberto de fibrocimento — churrasqueira, tanque, varal e a porta do 5.º piso. Térreo rebocado, 2.º pintado,
    os 2 últimos no tijolo; as caixas d'água ficam em cima do meio piso."""
    A = dict(x0=-4.6, x1=4.6, y0=-4.4, y1=4.6, andares=4, acab=['reboco', 'pintada', 'tijolo', 'tijolo'],
             frente=[3, 0, 1, 0], lado=[2, 0, 1, 0])
    X0, X1, Y0, Y1, Z = volume(c, A, 0.35)
    B = dict(x0=-4.5, x1=1.0, y0=-4.2, y1=4.6, andares=1, piso0=4, acab=['tijolo'], frente=[1], lado=[0])
    bx0, bx1, by0, by1, ZB = volume(c, B, 0.5)
    # terraço no resto da laje (lado +x): mureta, área coberta de fibrocimento, churrasco, tanque, varal
    mureta(c, bx1, X1, Y0, Y1, Z, lados=('-y', '+x', '+y'), altura=0.9)
    cobertura_leve(c, bx1 + 0.35, X1 - 0.3, by0 + 1.2, by1 - 0.3, Z, h=2.35, mat='amianto', queda=0.4)
    churrasqueira(c, X1 - 1.1, Y1 - 0.9, Z)
    tanque(c, X1 - 0.7, by0 + 0.8, Z)
    varal(c, bx1 + 0.5, X1 - 1.6, by0 + 0.7, Z, altura=1.7)
    # porta do 5.º piso virada para o terraço
    c.parede((bx1 + 0.006, by0 + 0.7), (bx1 + 0.006, by0 + 2.0), Z, 'tijolo', 3, 0.3)
    caixa_dagua(c, bx0 + 1.4, by1 - 1.2, ZB)
    caixa_dagua(c, bx0 + 2.9, by1 - 1.2, ZB, r=0.45, h=0.7)
    ar_condicionado(c, X0, -1.0, ANDAR + 1.9)
    ar_condicionado(c, X0, 1.4, 3 * ANDAR + 1.9)
    pixo(c, X0 + 1.0, X0 + 4.0, Y0, 0.3, 1.3)


def duas_casas(c):
    """DUAS CASAS GRUDADAS: casa BAIXA e larga de 3 pisos (pintada, último no tijolo) com a laje virada em área coberta de
    fibrocimento, colada a uma casa ALTA e estreita de 5 pisos (outra cor, mais recuada, último andar no tijolo) com varandas
    de ferro nos 2 andares de cima e as caixas d'água na laje — a fileira de sobrados colados de Irajá, cada metade de um
    dono. A porta do 3.º andar da alta abre para a laje da baixa."""
    L = dict(x0=-4.7, x1=1.2, y0=-4.5, y1=4.6, andares=3, acab=['reboco', 'pintada', 'tijolo'],
             frente=[3, 0, 1], lado=[2, 1, 0])
    lx0, lx1, ly0, ly1, ZL = volume(c, L, 0.3)
    A = dict(x0=1.3, x1=4.7, y0=-3.4, y1=4.6, andares=5, acab=['reboco', 'pintada2', 'pintada2', 'tijolo', 'tijolo'],
             frente=[3, 0, 1, 0, 1], lado=[2, 1, 0, 1, 0], lado_esq=2, torto=0.05)
    ax0, ax1, ay0, ay1, ZA = volume(c, A, 0.75)
    varanda(c, ax0 + 0.3, ax1 - 0.3, ay0, ANDAR, mat='pintada2', prof=0.85, desloc=0.2)
    varanda(c, ax0 + 0.7, ax1 - 0.6, ay0, 2 * ANDAR, mat='pintada2', prof=0.6, desloc=0.45)
    # laje da casa baixa: área coberta de fibrocimento no fundo, tanque e varal
    mureta(c, lx0, lx1, ly0, ly1, ZL, lados=('-y', '-x'), altura=0.85)
    cobertura_leve(c, lx0 + 0.5, lx1 - 0.5, ly1 - 3.2, ly1 - 0.4, ZL, h=2.3, mat='amianto', queda=0.35)
    tanque(c, lx1 - 0.9, ly1 - 0.9, ZL)
    varal(c, lx0 + 0.5, lx1 - 1.2, ly0 + 0.8, ZL, altura=1.75)
    # porta do 3.º andar da casa alta para a laje da casa baixa
    c.parede((ax0 - 0.006, ay0 + 1.5), (ax0 - 0.006, ay0 + 0.1), ZL, 'tijolo', 3, 0.3)
    # laje da casa alta: mureta, 2 caixas d'água
    mureta(c, ax0, ax1, ay0, ay1, ZA, lados=('-y', '+x'), altura=0.7, mat='reboco')
    caixa_dagua(c, ax0 + 1.0, ay1 - 1.2, ZA)
    caixa_dagua(c, ax0 + 2.3, ay1 - 1.2, ZA, r=0.45, h=0.7)
    ar_condicionado(c, lx0, 0.2, 2 * ANDAR + 1.9)
    ar_condicionado(c, ax1, -1.0, 3 * ANDAR + 1.9, lado='+x')
    pixo(c, lx0 + 1.0, lx0 + 3.4, ly0, 0.3, 1.3)


# tipo: (função, parâmetros de cor/material, semente, pisos)
TIPOS = {
    'barraco_telha': (barraco_telha, dict(BASE, zinco=True, pixo='pixo_vasco_0', tijolo='#cdb4a4'), 11, 1),
    'laje_pronta': (laje_pronta, dict(BASE, pintada='#8aaec4', reboco='#b9b3a7', laje='#a29f98', pixo='pixo_flamengo_1', zinco=True, amianto=False), 23, 1),
    'sobrado_estreito': (sobrado_estreito, dict(BASE, pintada='#c77e5c', reboco='#9b968c', zinco=True, pixo='pixo_flamengo_0'), 31, 2),
    'casa_em_L': (casa_em_L, dict(BASE, pintada='#d2ad55', pintada2='#6a9666', bandeira='flamengo', pixo='pixo_vasco_0', tijolo='#e8d6cb'), 47, 2),
    'balanco': (balanco, dict(BASE, pintada='#5a82ad', reboco='#a29d93', laje='#94918a', pixo='pixo_flamengo_1'), 53, 3),
    'torre_em_obra': (torre_em_obra, dict(BASE, pintada='#6a9666', zinco=True, bandeira='vasco', pixo='pixo_flamengo_0', laje='#878580'), 67, 4),
    'escalonada': (escalonada, dict(BASE, pintada='#b96a7e', reboco='#b0a898', bandeira='flamengo', pixo='pixo_vasco_0'), 79, 5),
    'predio_aluguel': (predio_aluguel, dict(BASE, pintada='#8aaec4', reboco='#a29d93', laje='#9d978c', amianto=False,
                                            pixo='pixo_vasco_0'), 91, 4),
    'puxadinho_beco': (puxadinho_beco, dict(BASE, pintada='#d2ad55', reboco='#b0a898', zinco=True, amianto=False,
                                            pixo='pixo_flamengo_1', tijolo='#e8d6cb'), 97, 4),
    'torre_terraco': (torre_terraco, dict(BASE, pintada='#c77e5c', reboco='#9b968c', laje='#b1aea6',
                                          pixo='pixo_vasco_0'), 103, 5),
    'duas_casas': (duas_casas, dict(BASE, pintada='#b96a7e', pintada2='#6a9666', reboco='#8f8a82', laje='#94918a',
                                    pixo='pixo_flamengo_0'), 109, 5),
}


def construir(nome):
    f, P, semente, pisos = TIPOS[nome]
    random.seed(semente)
    mats(P)
    c = Casa()
    f(c)
    return c.objeto(nome)


if __name__ == '__main__':
    os.makedirs(SAIDA, exist_ok=True)
    nomes = [n for n in TIPOS if not SO or n in SO]
    for n in nomes:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        ob = construir(n)
        pisos = TIPOS[n][3]
        print(f'{n}: {pisos} piso(s), {triangulos(ob)} triângulos, {len(ob.data.materials)} materiais')
        if PREVIAS:
            k = 1.0 + 0.12 * max(0, pisos - 2)   # casa alta: câmera mais longe
            os.makedirs(PREVIAS, exist_ok=True)
            previa(os.path.join(PREVIAS, n + '.png'), cam_loc=(17 * k, -19 * k, 14 * k + 1.2 * pisos), res=(900, 900), amostras=32)
        exportar(os.path.join(SAIDA, n + '.glb'), ob)
