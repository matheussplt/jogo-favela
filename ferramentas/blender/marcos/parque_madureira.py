import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit_marcos import *
import math

m = Marco(semente=11)
m.passo = 0.5

# ---------- 1) CHÃO ----------
m.caixa(-1.47, 1.47, -1.47, 1.47, 0.0, 0.012, '#7f9a45', topo='#7f9a45')

# calçada de saibro na frente
m.caixa(-1.47, 1.47, -1.47, -1.12, 0.012, 0.016, '#d8c9a4', topo='#d8c9a4')

# caminho curvo de 0.22 de largura a dar a volta ao lago
cx_lago, cy_lago = -0.1, 0.0
rx_lago, ry_lago = 0.95, 0.52
N_cam = 40
pts_cam = []
for i in range(N_cam):
    a = 2 * math.pi * i / N_cam
    r = 1.0 + 0.06 * math.sin(3 * a) + 0.04 * math.cos(5 * a)
    pts_cam.append((cx_lago + (rx_lago + 0.16) * r * math.cos(a), cy_lago + (ry_lago + 0.16) * r * math.sin(a)))
for i in range(N_cam):
    p, q = pts_cam[i], pts_cam[(i + 1) % N_cam]
    dx, dy = q[0] - p[0], q[1] - p[1]
    L = math.hypot(dx, dy) or 1e-6
    nx, ny = -dy / L * 0.11, dx / L * 0.11
    m.face([(p[0] - nx, p[1] - ny, 0.016), (q[0] - nx, q[1] - ny, 0.016), (q[0] + nx, q[1] + ny, 0.016), (p[0] + nx, p[1] + ny, 0.016)], '#d8c9a4')

# ciclovia vermelha em y = -1.00
m.caixa(-1.47, 1.47, -1.055, -0.945, 0.016, 0.017, '#b5503c', topo='#b5503c')
# linha tracejada branca
x = -1.44
while x < 1.44:
    m.caixa(x, x + 0.06, -1.004, -0.996, 0.017, 0.018, '#f2f2ee', topo='#f2f2ee')
    x += 0.12

# ---------- 2) LAGO ----------
N_lago = 28
def contorno_lago(escala):
    pts = []
    for i in range(N_lago):
        a = 2 * math.pi * i / N_lago
        r = 1.0 + 0.07 * math.sin(3 * a) + 0.05 * math.cos(5 * a) + 0.03 * math.sin(7 * a)
        pts.append((cx_lago + rx_lago * escala * r * math.cos(a), cy_lago + ry_lago * escala * r * math.sin(a)))
    return pts

# anel de pedra (borda) entre contorno externo e interno
ext = contorno_lago(1.06)
int_ = contorno_lago(1.0)
for i in range(N_lago):
    p0, p1 = ext[i], ext[(i + 1) % N_lago]
    q0, q1 = int_[i], int_[(i + 1) % N_lago]
    # topo do anel
    m.face([(p0[0], p0[1], 0.034), (p1[0], p1[1], 0.034), (q1[0], q1[1], 0.034), (q0[0], q0[1], 0.034)], '#c9bfae')
    # parede externa
    m.face([(p0[0], p0[1], 0.012), (p1[0], p1[1], 0.012), (p1[0], p1[1], 0.034), (p0[0], p0[1], 0.034)], '#b8ae9c')
    # parede interna
    m.face([(q1[0], q1[1], 0.012), (q0[0], q0[1], 0.012), (q0[0], q0[1], 0.034), (q1[0], q1[1], 0.034)], '#b8ae9c')

# água: beira (mais clara) e interior (mais escura)
agua_beira = contorno_lago(0.98)
agua_meio = contorno_lago(0.72)
m.prisma_chao(agua_beira, 0.012, 0.024, '#7fb4b0', topo='#7fb4b0')
m.prisma_chao(agua_meio, 0.024, 0.027, '#4f8f9b', topo='#4f8f9b')

# 2 ilhotas com palmeira
for (ix, iy, ir) in ((-0.55, 0.05, 0.09), (0.35, -0.12, 0.075)):
    m.tronco(ix, iy, 0.024, 0.036, ir, ir * 0.95, '#7f9a45', 10, topo=True)
    m.tronco(ix, iy, 0.036, 0.04, ir * 0.95, ir * 0.9, '#6f8a3c', 10, topo=True)
    m.palmeira(ix, iy, 0.04, 0.28)

# ---------- 3) CHAFARIZ ----------
fx, fy = -0.1, 0.0
# espuma
m.tronco(fx, fy, 0.027, 0.031, 0.09, 0.085, '#eaf6f8', 12, topo=True)
m.tronco(fx, fy, 0.031, 0.033, 0.05, 0.045, '#ffffff', 10, topo=True)
# jato grande
m.tronco(fx, fy, 0.033, 0.42, 0.006, 0.022, '#eaf6f8', 6, topo=False)
for k in range(6):
    a = 2 * math.pi * k / 6
    m.bola(fx + math.cos(a) * 0.03, fy + math.sin(a) * 0.03, 0.40, 0.008, '#eaf6f8', 5)
# 4 jatos pequenos
for k in range(4):
    a = 2 * math.pi * k / 4 + 0.4
    jx, jy = fx + math.cos(a) * 0.055, fy + math.sin(a) * 0.055
    m.tronco(jx, jy, 0.033, 0.16, 0.004, 0.012, '#eaf6f8', 5, topo=False)
    m.bola(jx, jy, 0.165, 0.006, '#eaf6f8', 5)

# ---------- 4) PALMEIRAS IMPERIAIS ----------
def palmeira(x, y, h):
    """palmeira imperial: tronco cinza e reto, palmito verde e folhas finas que se dobram para baixo"""
    s = m.sorte; z = 0.016; m.tronco(x, y, z, z + h * .84, .016, .011, '#a89a86', 6, topo=False); m.tronco(x, y, z + h * .84, z + h, .012, .008, '#6f9446', 6)
    for k in range(13):
        a = 2 * math.pi * k / 13 + s.uniform(-.12, .12); q = s.uniform(-.25, 1); L = s.uniform(.15, .19); ca, sa = math.cos(a), math.sin(a)
        P = [(x + ca * L * u, y + sa * L * u, z + h + L * v) for u, v in ((0, 0), (.34, .30 * q + .12), (.70, .22 * q - .02), (.95, -.18 + .1 * q))]
        for i in range(3):
            w0, w1 = (.006, .017, .013, .002)[i], (.006, .017, .013, .002)[i + 1]; A, B = P[i], P[i + 1]
            quad = [(A[0] + sa * w0, A[1] - ca * w0, A[2]), (B[0] + sa * w1, B[1] - ca * w1, B[2]), (B[0] - sa * w1, B[1] + ca * w1, B[2]), (A[0] - sa * w0, A[1] + ca * w0, A[2])]
            cor = '#55852f' if k % 2 else '#446f2b'; m._f(quad, cor, True); m._f([(p, q_, r - .001) for p, q_, r in reversed(quad)], mistura(cor, '#1d2a18', .25), True)

# fila ao longo de y = -1.10 (8)
for i in range(8):
    x = -1.30 + i * 0.37
    h = 0.75 + 0.25 * ((i * 7) % 5) / 4
    palmeira(x, -1.10, h)

# fila ao fundo do lago (6)
for i in range(6):
    x = -1.15 + i * 0.42
    h = 0.78 + 0.22 * ((i * 3) % 4) / 3
    palmeira(x, 0.72, h)

# ---------- 5) TORRES DE ALTA TENSÃO ----------
def torre(tx, ty):
    H = 1.9
    base_hw = 0.13
    top_hw = 0.025
    def hw(z):
        return base_hw + (top_hw - base_hw) * (z / H)
    # 4 pernas
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.cano((tx + sx * base_hw, ty + sy * base_hw, 0.012), (tx + sx * top_hw, ty + sy * top_hw, H), 0.008, '#8f969b', 5)
    # travessas em X em 6 níveis nas 4 faces
    niveis = [0.15, 0.45, 0.75, 1.05, 1.35, 1.65]
    for z in niveis:
        w = hw(z)
        w2 = hw(z + 0.25)
        # face frente/trás (x varia)
        for sy in (-1, 1):
            m.cano((tx - w, ty + sy * w, z), (tx + w2, ty + sy * w2, z + 0.25), 0.005, '#8f969b', 4)
            m.cano((tx + w, ty + sy * w, z), (tx - w2, ty + sy * w2, z + 0.25), 0.005, '#8f969b', 4)
        # face esquerda/direita (y varia)
        for sx in (-1, 1):
            m.cano((tx + sx * w, ty - w, z), (tx + sx * w2, ty + w2, z + 0.25), 0.005, '#8f969b', 4)
            m.cano((tx + sx * w, ty + w, z), (tx + sx * w2, ty - w2, z + 0.25), 0.005, '#8f969b', 4)
    # 3 braços horizontais em Y (cabos correm em X)
    bracos = [(1.55, 0.62), (1.72, 0.52), (1.88, 0.42)]
    for zb, comp in bracos:
        # braço em y (dois lados)
        for sy in (-1, 1):
            m.cano((tx, ty, zb), (tx, ty + sy * comp / 2, zb), 0.006, '#8f969b', 4)
            # isoladores (bolinhas marrons) nas pontas
            m.bola(tx, ty + sy * comp / 2, zb - 0.02, 0.012, '#7a4a2a', 5)
            m.bola(tx, ty + sy * comp / 2, zb - 0.04, 0.010, '#7a4a2a', 5)
    return bracos

bracos = torre(-0.95, 1.05)
torre(0.95, 1.05)

# 6 cabos pretos finos entre as duas torres com barriga (5 segmentos) e continuação até x = ±1.47
for zb, comp in bracos:
    for sy in (-1, 1):
        y_cabo = 1.05 + sy * comp / 2
        z_cabo = zb - 0.06
        # entre torres
        xs = [-0.95 + i * (1.9 / 5) for i in range(6)]
        for i in range(5):
            x0, x1 = xs[i], xs[i + 1]
            sag0 = 0.06 * math.sin(math.pi * i / 5)
            sag1 = 0.06 * math.sin(math.pi * (i + 1) / 5)
            m.cano((x0, y_cabo, z_cabo - sag0), (x1, y_cabo, z_cabo - sag1), 0.0025, '#1a1a1a', 4)
        # continuação para fora
        m.cano((-0.95, y_cabo, z_cabo), (-1.47, y_cabo, z_cabo - 0.04), 0.0025, '#1a1a1a', 4)
        m.cano((0.95, y_cabo, z_cabo), (1.47, y_cabo, z_cabo - 0.04), 0.0025, '#1a1a1a', 4)

# ---------- 6) PISTA DE SKATE ----------
# laje de concreto
m.caixa(0.35, 1.40, 0.55, 1.00, 0.012, 0.022, '#c9c6bf', topo='#c9c6bf')

# bowl redondo: anel elevado + interior em degraus
bx, by = 0.72, 0.78
m.tronco(bx, by, 0.022, 0.072, 0.16, 0.15, '#b8b5ae', 14, topo=True)
m.tronco(bx, by, 0.072, 0.075, 0.15, 0.14, '#a7a49d', 14, topo=True)
m.tronco(bx, by, 0.075, 0.055, 0.13, 0.12, '#9a9790', 14, topo=True)
m.tronco(bx, by, 0.055, 0.035, 0.11, 0.10, '#8d8a83', 14, topo=True)
m.tronco(bx, by, 0.035, 0.022, 0.09, 0.08, '#807d76', 14, topo=True)

# 2 rampas (quarter)
def rampa_skate(x0, x1, y0, y1, z0, z1, cor):
    m.face([(x0, y0, z0), (x1, y0, z0), (x1, y1, z1), (x0, y1, z1)], cor)
    m.face([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], '#b0ada6')
    m.face([(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z0)], '#b0ada6')
    m.face([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z0)], '#b0ada6')

rampa_skate(0.40, 0.55, 0.60, 0.95, 0.022, 0.12, '#c9c6bf')
rampa_skate(1.20, 1.35, 0.60, 0.95, 0.022, 0.12, '#c9c6bf')

# corrimão
m.cano((0.60, 0.70, 0.022), (0.60, 0.70, 0.14), 0.005, '#5a5a5a', 4)
m.cano((1.15, 0.70, 0.022), (1.15, 0.70, 0.14), 0.005, '#5a5a5a', 4)
m.cano((0.60, 0.70, 0.14), (1.15, 0.70, 0.14), 0.005, '#5a5a5a', 4)

# grafite: 4 retângulos coloridos na lateral (face y = 0.55)
cores_graf = ['#e8b83a', '#c8443c', '#2f6fb0', '#3c8a57']
for i, c in enumerate(cores_graf):
    x0 = 0.42 + i * 0.24
    m.caixa(x0, x0 + 0.20, 0.548, 0.552, 0.03, 0.10, c, topo=c)

# ---------- 7) QUIOSQUE ----------
qx, qy = -0.95, -0.72
# base
m.caixa(qx - 0.14, qx + 0.14, qy - 0.14, qy + 0.14, 0.016, 0.18, '#e8dcc0', topo='#e8dcc0')
# balcão
m.caixa(qx - 0.15, qx + 0.15, qy - 0.15, qy - 0.12, 0.016, 0.10, '#8a6a4a', topo='#8a6a4a')
# telhado de 4 águas
m.tronco(qx, qy, 0.18, 0.30, 0.20, 0.0, '#b5563a', 4, giro=math.pi / 4, topo=False)
# mesinhas
for (mx, my) in ((qx - 0.25, qy + 0.05), (qx + 0.25, qy + 0.05), (qx, qy + 0.28)):
    m.tronco(mx, my, 0.016, 0.09, 0.008, 0.008, '#5a5a5a', 5, topo=False)
    m.tronco(mx, my, 0.09, 0.10, 0.06, 0.06, '#d8c9a4', 8, topo=True)

# PÓRTICO DE ENTRADA em y = -1.40
# pilar esquerdo: azul e branco (Portela)
m.caixa(-0.30, -0.24, -1.43, -1.37, 0.016, 0.22, '#2f6fb0', topo='#2f6fb0')
m.caixa(-0.30, -0.24, -1.43, -1.37, 0.22, 0.42, '#f2f2ee', topo='#f2f2ee')
# pilar direito: verde e branco (Império Serrano)
m.caixa(0.24, 0.30, -1.43, -1.37, 0.016, 0.22, '#2f8a4e', topo='#2f8a4e')
m.caixa(0.24, 0.30, -1.43, -1.37, 0.22, 0.42, '#f2f2ee', topo='#f2f2ee')
# viga/arco branco
m.caixa(-0.34, 0.34, -1.43, -1.37, 0.42, 0.50, '#f2f2ee', topo='#f2f2ee')
# palavra PARQUE em caixinhas (matriz 5x7) azul
letras = {
    'P': ["1111", "1001", "1001", "1111", "1000", "1000", "1000"],
    'A': ["0110", "1001", "1001", "1111", "1001", "1001", "1001"],
    'R': ["1110", "1001", "1001", "1110", "1010", "1001", "1001"],
    'Q': ["0110", "1001", "1001", "1001", "1011", "0110", "0001"],
    'U': ["1001", "1001", "1001", "1001", "1001", "1001", "0110"],
    'E': ["1111", "1000", "1000", "1110", "1000", "1000", "1111"],
}
palavra = "PARQUE"
px0 = -0.28
pz0 = 0.44
cw = 0.008
for li, ch in enumerate(palavra):
    mat = letras[ch]
    for r in range(7):
        for c in range(4):
            if mat[r][c] == '1':
                x0 = px0 + li * 0.095 + c * cw
                z0 = pz0 + (6 - r) * cw
                m.caixa(x0, x0 + cw * 0.9, -1.435, -1.425, z0, z0 + cw * 0.9, '#2f6fb0', topo='#2f6fb0')

# ---------- 8) PRAIA/ACADEMIA ----------
# 3 aparelhos de ginástica simples
def aparelho(x, y, tipo):
    if tipo == 0:  # barra
        m.cano((x - 0.06, y, 0.016), (x - 0.06, y, 0.14), 0.005, '#3a3a3d', 4)
        m.cano((x + 0.06, y, 0.016), (x + 0.06, y, 0.14), 0.005, '#3a3a3d', 4)
        m.cano((x - 0.06, y, 0.14), (x + 0.06, y, 0.14), 0.005, '#c8443c', 4)
    elif tipo == 1:  # paralelas
        m.cano((x - 0.05, y - 0.04, 0.016), (x - 0.05, y - 0.04, 0.10), 0.004, '#3a3a3d', 4)
        m.cano((x - 0.05, y + 0.04, 0.016), (x - 0.05, y + 0.04, 0.10), 0.004, '#3a3a3d', 4)
        m.cano((x + 0.05, y - 0.04, 0.016), (x + 0.05, y - 0.04, 0.10), 0.004, '#3a3a3d', 4)
        m.cano((x + 0.05, y + 0.04, 0.016), (x + 0.05, y + 0.04, 0.10), 0.004, '#3a3a3d', 4)
        m.cano((x - 0.05, y - 0.04, 0.10), (x - 0.05, y + 0.04, 0.10), 0.004, '#2f6fb0', 4)
        m.cano((x + 0.05, y - 0.04, 0.10), (x + 0.05, y + 0.04, 0.10), 0.004, '#2f6fb0', 4)
    else:  # escada
        m.cano((x - 0.04, y, 0.016), (x - 0.04, y, 0.16), 0.004, '#3a3a3d', 4)
        m.cano((x + 0.04, y, 0.016), (x + 0.04, y, 0.16), 0.004, '#3a3a3d', 4)
        for k in range(4):
            z = 0.04 + k * 0.03
            m.cano((x - 0.04, y, z), (x + 0.04, y, z), 0.003, '#3c8a57', 4)

aparelho(-1.25, -0.55, 0)
aparelho(-1.15, -0.55, 1)
aparelho(-1.05, -0.55, 2)

# 6 bancos de concreto
for i in range(6):
    bx_ = -1.30 + i * 0.52
    by_ = -1.20
    m.caixa(bx_ - 0.08, bx_ + 0.08, by_ - 0.025, by_ + 0.025, 0.016, 0.05, '#c9c6bf', topo='#c9c6bf')

# 8 postes globo ao longo do caminho
for i in range(8):
    a = 2 * math.pi * i / 8 + 0.3
    r = 1.0 + 0.06 * math.sin(3 * a) + 0.04 * math.cos(5 * a)
    px = cx_lago + (rx_lago + 0.30) * r * math.cos(a)
    py = cy_lago + (ry_lago + 0.30) * r * math.sin(a)
    if -1.45 < py < 1.45 and -1.45 < px < 1.45:
        m.poste_globo(px, py, 0.016, 0.24)

# 6 árvores
for (ax, ay) in ((-1.30, 0.30), (-1.20, 0.55), (1.25, 0.30), (1.30, 0.55), (0.55, -0.55), (-0.55, -0.55)):
    m.arvore(ax, ay, 0.016, 0.11)

# 34 pessoas no caminho e na calçada
s = m.sorte
for i in range(34):
    if i < 20:
        # na calçada
        px = s.uniform(-1.40, 1.40)
        py = s.uniform(-1.45, -1.15)
    else:
        # no caminho
        a = s.uniform(0, 2 * math.pi)
        r = 1.0 + 0.06 * math.sin(3 * a) + 0.04 * math.cos(5 * a)
        px = cx_lago + (rx_lago + 0.16) * r * math.cos(a)
        py = cy_lago + (ry_lago + 0.16) * r * math.sin(a)
    m.pessoa(px, py, 0.016)

# 3 bicicletas na ciclovia
def bicicleta(x, y):
    # 2 rodas finas
    m.tronco(x - 0.05, y, 0.017, 0.017 + 0.001, 0.025, 0.025, '#2a2a2a', 10, topo=False)
    m.tronco(x + 0.05, y, 0.017, 0.017 + 0.001, 0.025, 0.025, '#2a2a2a', 10, topo=False)
    # quadro
    m.cano((x - 0.05, y, 0.04), (x, y, 0.06), 0.003, '#c8443c', 4)
    m.cano((x, y, 0.06), (x + 0.05, y, 0.04), 0.003, '#c8443c', 4)
    m.cano((x - 0.05, y, 0.04), (x + 0.05, y, 0.04), 0.003, '#c8443c', 4)
    m.cano((x, y, 0.06), (x, y, 0.09), 0.003, '#2a2a2a', 4)
    m.cano((x - 0.02, y, 0.09), (x + 0.02, y, 0.09), 0.003, '#2a2a2a', 4)

for i in range(3):
    bx_ = -0.8 + i * 0.8
    bicicleta(bx_, -1.00)
    m.pessoa(bx_, -1.00, 0.017)

# 2 carrinhos de pipoca com guarda-sol
def carrinho(x, y):
    m.caixa(x - 0.05, x + 0.05, y - 0.04, y + 0.04, 0.016, 0.09, '#c8443c', topo='#e8b83a')
    m.tronco(x, y, 0.09, 0.22, 0.004, 0.004, '#5a5a5a', 4, topo=False)
    m.tronco(x, y, 0.22, 0.26, 0.10, 0.0, '#e8b83a', 8, topo=False)

carrinho(-0.55, -1.30)
carrinho(0.55, -1.30)

m.salvar('parque_madureira')
