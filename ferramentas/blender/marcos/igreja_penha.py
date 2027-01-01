import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_marcos import *
import math
from mathutils import noise

m = Marco(semente=11)

# ---------- parâmetros gerais ----------
CX, CY = 0.0, 0.50          # centro do adro
RX, RY = 0.54, 0.52         # meia-largura do adro
Z_ADRO = 1.50
Y_ADRO_FRENTE = -0.02
Y_PE = -1.36
X_ESC = 0.30                # meia-largura da escadaria
X_TRILHO = 0.46

def z_crista(y):
    # reta da crista: (0.02, 1.25) -> (-1.36, 0)
    if y >= Y_ADRO_FRENTE: return Z_ADRO
    if y <= Y_PE: return 0.0
    t = (Y_ADRO_FRENTE - y) / (Y_ADRO_FRENTE - Y_PE)
    return Z_ADRO * (1 - t)

def dentro_adro(x, y):
    # retângulo de cantos redondos
    dx = abs(x - CX); dy = abs(y - CY)
    if dx <= RX - 0.12 and dy <= RY: return True
    if dy <= RY - 0.12 and dx <= RX: return True
    cx = RX - 0.12; cy = RY - 0.12
    return (dx - cx) ** 2 + (dy - cy) ** 2 <= 0.12 ** 2

def na_escadaria(x, y):
    return abs(x) < X_ESC + 0.02 and y < Y_ADRO_FRENTE + 0.02

def no_trilho(x, y):
    return abs(x - X_TRILHO) < 0.09 and y < Y_ADRO_FRENTE + 0.02

def ruido(x, y, z=0.0): return noise.noise((x, y, z))

def altura(x, y):
    """pedra arredondada (um domo de granito, como na foto penha-3): cai redonda para os lados e para trás, e na frente
    faz uma crista larga onde corre a escadaria"""
    if dentro_adro(x, y): return Z_ADRO
    if na_escadaria(x, y): return max(0.0, z_crista(y) - 0.05)
    # distância ao adro (0 na beira dele, 1 na beira do lote), por setor
    fx = max(0.0, abs(x) - RX * 0.92) / (1.40 - RX * 0.92)
    fy = max(0.0, y - (CY + RY)) / (1.42 - CY - RY)
    ondula = ruido(x * 1.7 + 4, y * 1.7, 1.0) * 0.16 + ruido(x * 5, y * 5, 2.0) * 0.05
    if y >= Y_ADRO_FRENTE:
        s = math.sqrt(fx * fx + fy * fy)
        base = Z_ADRO
    else:
        # na frente: a crista desce com a escadaria e a encosta abre-se para os lados
        base = z_crista(y) - 0.02
        s = max(0.0, abs(x) - 0.36) / 1.04
    s = max(0.0, min(1.0, s + ondula * min(1.0, s * 4)))
    z = base * (1 - s ** 1.75) ** 0.85 if s < 1 else 0.0
    # rachas e degraus da rocha onde é alto
    z += (ruido(x * 7, y * 7, 5.0) * 0.05 + ruido(x * 2.6, y * 2.6, 7.0) * 0.10) * min(1.0, s * 4) * min(1.0, z * 3)
    beira = min(1.0, max(0.0, (1.45 - max(abs(x), abs(y))) / 0.10))
    return -0.02 if beira <= 0 else max(0.008, min(z, Z_ADRO - 0.004) * beira)

def cor_terreno(x, y, z, inc):
    if dentro_adro(x, y): return '#b8ab93'
    if na_escadaria(x, y): return '#5a5048'
    # granito: cinza-acastanhado com escorridos escuros que descem a pedra e manchas claras
    escorre = ruido(math.atan2(y - CY, x - CX) * 7, z * 1.6, 3.0) * 0.6 + ruido(x * 11, y * 11, z * 2.5) * 0.5
    mancha = ruido(x * 4, y * 4, z * 4)
    pedra = mistura('#857d72', '#55504a', max(0.0, min(1.0, 0.40 + escorre * 1.3)))
    pedra = mistura(pedra, '#a59c8d', max(0.0, mancha - 0.10) * 1.3)
    mato = mistura('#4b6130', '#7a7f3d', max(0.0, min(1.0, 0.45 + mancha * 1.2)))
    if z < 0.10: return mistura(mato, '#3f5029', 0.5)
    k = max(0.0, min(1.0, (inc - 0.20 + ruido(x * 3, y * 3, 9.0) * 0.22 + (z - 0.45) * 0.35) / 0.10))
    return mistura(mato, pedra, k)

m.terreno(-1.45, 1.45, -1.45, 1.45, altura, cor_terreno, n=72)

# ---------- ESCADARIA ----------
N_DEG = 56
y0_esc = Y_PE
y1_esc = Y_ADRO_FRENTE
dy = (y1_esc - y0_esc) / N_DEG
dz = Z_ADRO / N_DEG
patamares = set()  # índices de patamar

for i in range(N_DEG):
    ya = y0_esc + i * dy
    yb = ya + dy
    zt = (i + 1) * dz
    if i in patamares:
        yb += dy * 0.6
        zt = (i + 1) * dz
    zb = zt - 0.06
    m.caixa(-X_ESC, X_ESC, ya, yb, max(0.0, zb), zt, '#5a5048', topo='#6d6257')
    # faixa clara no bordo da frente
    m.caixa(-X_ESC, X_ESC, ya - 0.004, ya + 0.004, zt, zt + 0.004, '#b9ae9c')

# muretas laterais inclinadas, acompanhando a escadaria
for sx in (-1, 1):
    x = sx * (X_ESC + 0.018)
    m.rampa((x, Y_PE, -0.02), (x, Y_ADRO_FRENTE, Z_ADRO - 0.02), 0.032, 0.085, '#cdbd92', topo='#e2d5ae')

# corrimão do meio em 3 pedaços
for k in range(3):
    ya = y0_esc + k * (N_DEG / 3) * dy
    yb = y0_esc + (k + 1) * (N_DEG / 3) * dy
    za = z_crista(ya) + 0.06
    zb = z_crista(yb) + 0.06
    m.grade((0, ya, za - 0.06), (0, yb, zb - 0.06), 0.06, '#2b2b2b', passo=0.09, r=0.003, canos=2)

# fitinhas coloridas no corrimão do meio
cores_fita = ['#f2c230', '#2f6fb0', '#c8443c', '#3c8a57', '#f0efe8']
for i in range(18):
    y = y0_esc + (i + 0.5) * (y1_esc - y0_esc) / 18
    z = z_crista(y) + 0.06
    c = cores_fita[i % len(cores_fita)]
    m.caixa(-0.006, 0.006, y - 0.004, y + 0.004, z - 0.03, z, c)

# postes globo dos dois lados a cada ~8 degraus
for i in range(0, N_DEG, 8):
    y = y0_esc + (i + 0.5) * dy
    z = z_crista(y)
    for sx in (-1, 1):
        m.poste_globo(sx * (X_ESC + 0.05), y, z, h=0.20)

# 14 pessoas a subir
for i in range(14):
    y = y0_esc + (i + 0.7) * (y1_esc - y0_esc) / 14
    x = m.sorte.uniform(-0.22, 0.22)
    z = z_crista(y)
    m.pessoa(x, y, z)

# ---------- PORTAL no pé ----------
for sx in (-1, 1):
    px = sx * 0.36
    m.caixa(px - 0.035, px + 0.035, Y_PE - 0.05, Y_PE + 0.02, 0.0, 0.16, '#e0b766')
    m.caixa(px - 0.045, px + 0.045, Y_PE - 0.06, Y_PE + 0.03, 0.16, 0.18, '#e0b766')
    m.poste_globo(px, Y_PE - 0.02, 0.18, h=0.14)

# ---------- TRILHO DO BONDINHO ----------
# viga inclinada de concreto ao lado da escadaria, com 2 carris, pilares e a casinha de máquinas em cima (foto penha-2)
XT = X_TRILHO + 0.02
YT0, YT1 = -1.18, 0.06
ZT = lambda y: z_crista(y) + 0.05 if y < Y_ADRO_FRENTE else Z_ADRO + 0.05
m.rampa((XT, YT0, ZT(YT0)), (XT, Y_ADRO_FRENTE, ZT(-0.0201)), 0.10, 0.035, '#a39d90')
for k in (-0.028, 0.028): m.rampa((XT + k, YT0, ZT(YT0) + 0.035), (XT + k, Y_ADRO_FRENTE, ZT(-0.0201) + 0.035), 0.008, 0.008, '#4a4a4a')
for yp in (-1.10, -0.85, -0.60, -0.35, -0.12):
    m.caixa(XT - 0.025, XT + 0.025, yp - 0.02, yp + 0.02, max(0.0, altura(XT, yp) - 0.05), ZT(yp) + 0.01, '#8d877b')
# estação de baixo e casinha de cima
m.caixa(XT - 0.07, XT + 0.07, YT0 - 0.14, YT0, 0.0, ZT(YT0) + 0.13, '#d9cfb6', topo='#8f8b82')
m.vao(XT, YT0 - 0.14, 0.03, 0.06, 0.10, '#3f79a8', moldura='#f5f1e4')
m.caixa(XT - 0.055, XT + 0.055, Y_ADRO_FRENTE, Y_ADRO_FRENTE + 0.13, Z_ADRO, Z_ADRO + 0.17, '#5f6a70', topo='#4a5257')
# carrinho a meio do caminho (caixa em degrau, sempre na horizontal)
yc = -0.62; zc = ZT(yc) + 0.075
m.caixa(XT - 0.042, XT + 0.042, yc - 0.07, yc + 0.07, zc, zc + 0.035, '#2f6fb0')
m.caixa(XT - 0.042, XT + 0.042, yc - 0.07, yc + 0.07, zc + 0.035, zc + 0.075, '#9cc4da')
m.caixa(XT - 0.046, XT + 0.046, yc - 0.075, yc + 0.075, zc + 0.075, zc + 0.09, '#f0ede4', fundo=True)

# ---------- IGREJA ----------
Z0 = Z_ADRO
Y_FACH = 0.12
Y_FUND = 0.90
AMARELO = '#f0d27a'
BRANCO = '#f7f3e6'
AZUL = '#2f6c9e'
MOLD = '#d3bf92'
m.peca = 'holofote'

# corpo central
m.caixa(-0.22, 0.22, Y_FACH, Y_FUND, Z0, Z0 + 0.42, AMARELO)
# alas laterais recuadas
for sx in (-1, 1):
    xa = sx * 0.22; xb = sx * 0.36
    m.caixa(min(xa, xb), max(xa, xb), 0.18, Y_FUND, Z0, Z0 + 0.30, AMARELO)
    # platibanda branca
    m.caixa(min(xa, xb) - 0.005, max(xa, xb) + 0.005, 0.175, Y_FUND + 0.005, Z0 + 0.30, Z0 + 0.32, BRANCO)

# frisos/cornijas brancos salientes
m.caixa(-0.235, 0.235, Y_FACH - 0.012, Y_FACH + 0.005, Z0 + 0.20, Z0 + 0.215, BRANCO)
m.caixa(-0.235, 0.235, Y_FACH - 0.012, Y_FACH + 0.005, Z0 + 0.42, Z0 + 0.435, BRANCO)

# pilastras brancas nos cantos e entre vãos
for px in (-0.22, -0.075, 0.075, 0.22):
    m.caixa(px - 0.012, px + 0.012, Y_FACH - 0.010, Y_FACH + 0.005, Z0, Z0 + 0.42, BRANCO)

# 1º piso: 3 portas em arco
for px in (-0.15, 0.0, 0.15):
    m.vao(px, Y_FACH, Z0 + 0.02, 0.075, 0.15, AZUL, moldura=BRANCO, arco=True, borda=0.012, sai=0.010)

# 2º piso: 3 janelas retangulares altas
for px in (-0.15, 0.0, 0.15):
    m.vao(px, Y_FACH, Z0 + 0.24, 0.07, 0.13, AZUL, moldura=MOLD, arco=False, borda=0.010, sai=0.010, divisao=BRANCO)
    # balaústres por baixo
    m.balaustres(px - 0.045, px + 0.045, Y_FACH - 0.015, Z0 + 0.215, 0.025, BRANCO, passo=0.018, esp=0.012)

# relógio redondo entre os dois pisos
m.disco(0.0, Y_FACH - 0.014, Z0 + 0.215, 0.022, '#fbf9f2', moldura='#8b8478', borda=0.005)

# frontão triangular
z_fr = Z0 + 0.42
base_fr = 0.44; alt_fr = 0.24
pts_fr = [(-base_fr / 2, z_fr), (base_fr / 2, z_fr), (0, z_fr + alt_fr)]
m.prisma_frente(pts_fr, Y_FACH - 0.005, Y_FACH + 0.02, AMARELO)
# moldura branca inclinada
for sx in (-1, 1):
    xa = sx * base_fr / 2; xb = 0
    m.cano((xa, Y_FACH - 0.012, z_fr), (xb, Y_FACH - 0.012, z_fr + alt_fr), 0.010, BRANCO, 4)
# triângulo menor, só a moldura branca
for q, w in (((-0.10, 0.035), (0.10, 0.035)), ((-0.10, 0.035), (0, 0.15)), ((0.10, 0.035), (0, 0.15))):
    m.cano((q[0], Y_FACH - 0.010, z_fr + q[1]), (w[0], Y_FACH - 0.010, z_fr + w[1]), 0.007, BRANCO, 4)
# rendilhado: pontas ao longo das inclinações
for sx in (-1, 1):
    for k in range(8):
        t = (k + 0.5) / 8
        x = sx * base_fr / 2 * (1 - t)
        z = z_fr + alt_fr * t
        m.tronco(x, Y_FACH - 0.008, z, z + 0.034, 0.010, 0.0, '#6d6a66', lados=4, giro=math.pi / 4)
# cruz no bico
m.cruz(0, Y_FACH - 0.008, z_fr + alt_fr, 0.07, '#2d2d2d', r=0.005)

# telhado de duas águas atrás do frontão
z_tel = z_fr + alt_fr
for sx in (-1, 1):
    # água do telhado
    xa = sx * 0.22; xb = 0
    m.prisma_frente([(xa, z_fr), (xb, z_tel), (xb, z_tel - 0.01), (xa, z_fr - 0.01)], Y_FACH + 0.02, Y_FUND, '#9c5a3c')
m.caixa(-0.006, 0.006, Y_FACH + 0.02, Y_FUND, z_tel - 0.004, z_tel + 0.006, '#7d432c')
# empena do fundo
m.prisma_frente([(-0.22, z_fr), (0.22, z_fr), (0, z_tel)], Y_FUND - 0.02, Y_FUND, AMARELO)

# 2 TORRES
for sx in (-1, 1):
    tx = sx * 0.27; ty = 0.25
    # base quadrada
    m.caixa(tx - 0.065, tx + 0.065, ty - 0.065, ty + 0.065, Z0, Z0 + 0.40, AMARELO)
    # friso branco
    m.caixa(tx - 0.070, tx + 0.070, ty - 0.070, ty + 0.070, Z0 + 0.38, Z0 + 0.40, BRANCO)
    # janelinha em arco azul na frente
    m.vao(tx, ty - 0.065, Z0 + 0.20, 0.04, 0.08, AZUL, moldura=BRANCO, arco=True, borda=0.008, sai=0.008)
    # tambor octogonal
    m.tronco(tx, ty, Z0 + 0.40, Z0 + 0.47, 0.055, 0.055, AMARELO, lados=8, giro=math.pi / 8)
    m.tronco(tx, ty, Z0 + 0.47, Z0 + 0.48, 0.058, 0.058, BRANCO, lados=8, giro=math.pi / 8)
    # agulha em 7 faixas alternando cores, xadrez face a face
    z_ag = Z0 + 0.48
    h_ag = 0.46
    n_faixas = 7
    r_base = 0.052
    for f in range(n_faixas):
        za = z_ag + h_ag * f / n_faixas
        zb = z_ag + h_ag * (f + 1) / n_faixas
        ra = r_base * (1 - f / n_faixas)
        rb = r_base * (1 - (f + 1) / n_faixas)
        lados = 8
        giro = math.pi / 8
        p = [(math.cos(giro + 2 * math.pi * i / lados), math.sin(giro + 2 * math.pi * i / lados)) for i in range(lados)]
        for i in range(lados):
            (a, b), (c, d) = p[i], p[(i + 1) % lados]
            cor_f = '#a8776c' if (f + i) % 2 == 0 else '#5f626b'
            if rb < 1e-5:
                m._f([(tx + a * ra, ty + b * ra, za), (tx + c * ra, ty + d * ra, za), (tx, ty, zb)], cor_f, False)
            else:
                m._f([(tx + a * ra, ty + b * ra, za), (tx + c * ra, ty + d * ra, za), (tx + c * rb, ty + d * rb, zb), (tx + a * rb, ty + b * rb, zb)], cor_f, False)
    # nervuras escuras nas 8 arestas
    for i in range(8):
        ang = math.pi / 8 + 2 * math.pi * i / 8
        xa = tx + math.cos(ang) * r_base; ya = ty + math.sin(ang) * r_base
        m.cano((xa, ya, z_ag), (tx, ty, z_ag + h_ag), 0.003, '#3b3a3d', 4)
    # cruz no topo
    m.cruz(tx, ty, z_ag + h_ag, 0.06, '#2d2d2d', r=0.004)

# janelas em arco nas alas (4 por lado), nas janelinhas altas do corpo e contrafortes brancos
for sx in (-1, 1):
    for k in range(4):
        yj = 0.36 + k * 0.15
        m.giro = sx * math.pi / 2; m.origem = (sx * 0.36, yj, 0)
        m.vao(0, 0, Z0 + 0.07, 0.05, 0.14, AZUL, moldura=BRANCO, arco=True, borda=0.008, sai=0.008)
        m.origem = (sx * 0.22, yj, 0)
        m.vao(0, 0, Z0 + 0.335, 0.04, 0.055, AZUL, moldura=BRANCO, arco=True, borda=0.006, sai=0.006)
        m.giro = 0; m.origem = (0, 0, 0)
    for k in range(5):
        yc = 0.285 + k * 0.15
        m.caixa(min(sx * 0.36, sx * 0.375), max(sx * 0.36, sx * 0.375), yc - 0.012, yc + 0.012, Z0, Z0 + 0.30, BRANCO)
# fundo: porta e janela
m.giro = math.pi; m.origem = (0, Y_FUND, 0)
m.vao(0, 0, Z0 + 0.01, 0.07, 0.13, AZUL, moldura=BRANCO, arco=True)
m.vao(0, 0, Z0 + 0.25, 0.07, 0.10, AZUL, moldura=BRANCO, arco=True)
m.giro = 0; m.origem = (0, 0, 0)
m.peca = 'solido'

# ---------- ADRO ----------
# piso
m.caixa(-RX, RX, CY - RY, CY + RY, Z_ADRO, Z_ADRO + 0.008, '#b8ab93')

# balaustrada em volta (frente, lados, fundo)
z_bal = Z_ADRO + 0.008
# frente (com abertura para a escadaria)
m.balaustres(-RX, -X_ESC - 0.05, CY - RY + 0.02, z_bal, 0.06, '#e6d6a4', passo=0.03, esp=0.02)
m.balaustres(X_ESC + 0.05, RX, CY - RY + 0.02, z_bal, 0.06, '#e6d6a4', passo=0.03, esp=0.02)
# fundo
m.balaustres(-RX, RX, CY + RY - 0.02, z_bal, 0.06, '#e6d6a4', passo=0.03, esp=0.02)
# lados (girados)
for sx in (-1, 1):
    m.giro = sx * math.pi / 2
    m.origem = (sx * (RX - 0.02), CY, 0)
    m.balaustres(-RY + 0.05, RY - 0.05, 0, z_bal, 0.06, '#e6d6a4', passo=0.03, esp=0.02)
    m.giro = 0; m.origem = (0, 0, 0)

# 5 arbustos/árvores pequenas
for ax, ay in ((-0.46, 0.20), (0.46, 0.36), (-0.46, 0.80), (0.46, 0.84), (0.2, 0.96)):
    m.arvore(ax, ay, z_bal, r=0.06)

# 6 pessoas no adro
for px, py in ((-0.40, 0.06), (-0.10, 0.05), (0.14, 0.07), (0.24, 0.03), (-0.44, 0.50), (0.44, 0.60)):
    m.pessoa(px, py, z_bal)

# 2 palmeiras de 0.2
m.palmeira(-0.44, 0.07, z_bal, h=0.20)
m.palmeira(0.33, 0.06, z_bal, h=0.20)

# 4 postes globo
for px, py in ((-0.49, 0.03), (0.49, 0.20), (-0.49, 0.97), (0.49, 0.97)):
    m.poste_globo(px, py, z_bal, h=0.22)

# ---------- MATA nas encostas ----------
# fechada no pé da pedra em toda a volta; mais rala e pequena onde a rocha aparece
s = m.sorte
postas = []
for tentativa in range(3000):
    if len(postas) >= 74: break
    x, y = s.uniform(-1.38, 1.38), s.uniform(-1.38, 1.40)
    if dentro_adro(x, y) or (abs(x) < 0.42 and y < 0.1) or (0.36 < x < 0.62 and y < 0.1) or (abs(x) < 0.5 and y < -1.28): continue
    z = altura(x, y)
    if z > 0.62 and s.random() < 0.85: continue
    r = s.uniform(0.075, 0.13) * (1.0 if z < 0.35 else 0.7)
    if any((x - a) ** 2 + (y - b) ** 2 < (0.62 * (r + c)) ** 2 for a, b, c in postas): continue
    if abs(x) + r > 1.46 or abs(y) + r > 1.46: continue
    postas.append((x, y, r))
    m.arvore(x, y, z, r=r)

# repõe transformações
m.giro = 0
m.origem = (0, 0, 0)

m.salvar('igreja_penha')
