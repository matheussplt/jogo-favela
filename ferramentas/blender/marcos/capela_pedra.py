import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit_marcos import *
import math

m = Marco(semente=11)
m.passo = 0.12

# ---------- 1) PEDRA ----------
from mathutils import noise
def ruido(x, y, z=0.0): return noise.noise((x, y, z))
P0, P1, P2 = (0.17, -0.46, 0.03), (-0.13, -0.17, 0.19), (0.05, 0.0, 0.34)   # escadaria: pé, patamar, adro

def perto_da_escada(x, y):
    """(distância ao eixo da escada, altura dela ali)"""
    melhor = (9.0, 0.0)
    for a, b in ((P0, P1), (P1, P2)):
        vx, vy = b[0] - a[0], b[1] - a[1]
        t = max(0.0, min(1.0, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy)))
        d = math.hypot(x - a[0] - vx * t, y - a[1] - vy * t)
        if d < melhor[0]: melhor = (d, a[2] + (b[2] - a[2]) * t)
    return melhor

BLOCOS = [(0.05, 0.10, 0.27, 0.355, 5.0), (-0.27, 0.12, 0.20, 0.27, 3.0), (0.33, 0.20, 0.17, 0.24, 3.0), (-0.12, 0.36, 0.17, 0.25, 3.0),
          (0.30, -0.12, 0.13, 0.17, 3.0), (-0.34, -0.20, 0.12, 0.13, 3.0)]   # matacões: x, y, raio, altura, quadradura

def altura(x, y):
    """matacões de granito arredondados, amontoados (como a Pedra de São José, em Madureira)"""
    z = 0.03
    for bx, by, r, h, q in BLOCOS:
        d = math.hypot(x - bx, y - by) / (r * (1 + 0.18 * ruido(x * 5 + bx, y * 5, by)))
        if d < 1: z = max(z, h * (1 - d ** q) ** 0.55)
    z += 0.05 * max(0.0, 1 - math.hypot(x, y - 0.1) / 0.45)
    if math.hypot(x - 0.05, y - 0.10) < 0.21: z = 0.34
    d, ze = perto_da_escada(x, y)
    if d < 0.10 and z < 0.339:   # o terreno encosta por baixo da escada
        f = min(1.0, (0.10 - d) / 0.04); z = z + (ze - 0.022 - z) * f
    f = min(1.0, max(0.0, min(0.48 - abs(x), 0.48 - abs(y)) / 0.07))
    return -0.02 if f == 0 else 0.03 * f + max(0.0, z - 0.03) * f

def cor_pedra(x, y, z, incl):
    n, r = ruido(x * 9, y * 9, z * 9), ruido(x * 22, y * 22, z * 5)
    pedra = mistura(mistura('#8b8272', '#5f584d', max(0, min(1, .4 + n * 1.3))), '#aa9f8b', max(0, r) * .8)
    mato = mistura('#5b7036', '#97914f', max(0, min(1, .4 + r * 1.4)))
    return mistura(mato, pedra, max(0, min(1, (z - .075 + n * .06) / .04)))

m.terreno(-0.48, 0.48, -0.48, 0.48, altura, cor_pedra, n=52)

# ---------- 2) ESCADARIA ----------
# 2 lances com patamar em (-0.02, -0.18)
# lance 1: de (0.10, -0.47, 0.03) até (-0.02, -0.18, ~0.16)
# lance 2: de (-0.02, -0.18, ~0.16) até adro em (0.05, 0.02, 0.34)
cor_esc = '#b3aa99'
larg = 0.09

def lance(a, b, n):
    """degraus girados na direção do lance, com mureta branca de um lado e corrimão azul do outro"""
    vx, vy = b[0] - a[0], b[1] - a[1]; L = math.hypot(vx, vy)
    m.giro = math.atan2(vy, vx) - math.pi / 2; m.origem = (a[0], a[1], 0)
    for i in range(n):
        z = a[2] + (b[2] - a[2]) * (i + 1) / n
        m.caixa(-larg / 2, larg / 2, L * i / n, L * (i + 1) / n + 0.004, max(0.0, z - 0.05), z, cor_esc, topo='#c9c1b0')
    m.rampa((-larg / 2 - 0.008, 0, a[2] - 0.02), (-larg / 2 - 0.008, L, b[2] - 0.02), 0.014, 0.06, '#f6f4ec')
    m.grade((larg / 2 + 0.004, 0, a[2]), (larg / 2 + 0.004, L, b[2]), 0.055, '#2f66a8', passo=0.05, r=0.003)
    m.giro = 0; m.origem = (0, 0, 0)
lance(P0, P1, 12)
lance(P1, P2, 11)
m.tronco(P1[0], P1[1], P1[2] - 0.06, P1[2] + 0.002, 0.066, 0.066, '#c9c1b0', 12)   # patamar

# ---------- 3) CAPELA ----------
cx, cy = 0.05, 0.17
larg_c = 0.17; fund_c = 0.20
x0 = cx - larg_c / 2; x1 = cx + larg_c / 2
y0 = cy - fund_c / 2; y1 = cy + fund_c / 2
z_base = 0.34
h_par = 0.13
z_topo = z_base + h_par

# paredes (holofote)
m.peca = 'holofote'
# parede da frente (com vãos) - construída em 4 faixas
# frente em y0
# faixa inferior (z_base a z_base+0.02)
m.caixa(x0, x1, y0, y0 + 0.02, z_base, z_base + 0.02, '#f6f4ec')
# faixa superior
m.caixa(x0, x1, y0, y0 + 0.02, z_base + 0.10, z_topo, '#f6f4ec')
# pilares laterais da frente
m.caixa(x0, x0 + 0.03, y0, y0 + 0.02, z_base + 0.02, z_base + 0.10, '#f6f4ec')
m.caixa(x1 - 0.03, x1, y0, y0 + 0.02, z_base + 0.02, z_base + 0.10, '#f6f4ec')
# entre porta e janelas
m.caixa(x0 + 0.03, cx - 0.0225, y0, y0 + 0.02, z_base + 0.02, z_base + 0.10, '#f6f4ec')
m.caixa(cx + 0.0225, x1 - 0.03, y0, y0 + 0.02, z_base + 0.02, z_base + 0.10, '#f6f4ec')

# parede de trás
m.caixa(x0, x1, y1 - 0.02, y1, z_base, z_topo, '#f6f4ec')
# paredes laterais
m.caixa(x0, x0 + 0.02, y0, y1, z_base, z_topo, '#f6f4ec')
m.caixa(x1 - 0.02, x1, y0, y1, z_base, z_topo, '#f6f4ec')

# frontão triangular pontudo com recorte curvo dos lados
# frente do frontão em y0
pts_frontao = [
    (x0, z_topo),
    (x1, z_topo),
    (x1 - 0.01, z_topo + 0.04),
    (cx + 0.03, z_topo + 0.09),
    (cx, z_topo + 0.15),
    (cx - 0.03, z_topo + 0.09),
    (x0 + 0.01, z_topo + 0.04),
]
m.prisma_frente(pts_frontao, y0, y0 + 0.02, '#f6f4ec')
# fundo do frontão (atrás)
m.prisma_frente(pts_frontao, y1 - 0.02, y1, '#f6f4ec')

# friso azul-claro
m.caixa(x0 - 0.005, x1 + 0.005, y0 - 0.005, y0 + 0.005, z_topo - 0.008, z_topo, '#9fc0d6')

# cruz branca em cima
m.cruz(cx, y0 + 0.01, z_topo + 0.15, 0.05, '#f6f4ec', r=0.005)

# porta em arco azul
m.peca = 'solido'
m.vao(cx, y0, z_base + 0.02, 0.045, 0.09, '#3f79a8', moldura='#f6f4ec', arco=True, borda=0.008, sai=0.008, divisao='#2c5a80')

# janelinhas em arco dos lados da porta
m.vao(cx - 0.055, y0, z_base + 0.04, 0.022, 0.05, '#3f79a8', moldura='#f6f4ec', arco=True, borda=0.006, sai=0.006, divisao='#2c5a80')
m.vao(cx + 0.055, y0, z_base + 0.04, 0.022, 0.05, '#3f79a8', moldura='#f6f4ec', arco=True, borda=0.006, sai=0.006, divisao='#2c5a80')

# janelas laterais (giro para +x e -x)
for lado in (-1, 1):
    m.giro = lado * math.pi / 2; m.origem = (cx + lado * larg_c / 2, cy, 0)
    for q in (-0.045, 0.045): m.vao(q, 0, z_base + 0.04, 0.03, 0.055, '#3f79a8', moldura='#dfe9ee', arco=True, borda=0.006, sai=0.006)
m.giro = 0; m.origem = (0, 0, 0)

# telhado de duas águas atrás (telha)
# cumeeira ao longo de y, do fundo até o frontão
z_cum = z_topo + 0.13
# água esquerda
m.prisma_frente([(x0 - 0.01, z_topo), (cx, z_cum), (cx, z_cum + 0.01), (x0 - 0.01, z_topo + 0.01)], y0 + 0.02, y1, '#a5583a')
# água direita
m.prisma_frente([(cx, z_cum), (x1 + 0.01, z_topo), (x1 + 0.01, z_topo + 0.01), (cx, z_cum + 0.01)], y0 + 0.02, y1, '#a5583a')
# cumeeira
m.caixa(cx - 0.008, cx + 0.008, y0 + 0.02, y1, z_cum, z_cum + 0.012, '#8a4630')

# alpendre pequeno ao lado (direita) com 2 colunas
ax0 = x1 + 0.005; ax1 = x1 + 0.06
ay0 = y0 + 0.02; ay1 = y0 + 0.10
m.caixa(ax0, ax1, ay0, ay1, z_topo - 0.01, z_topo, '#a5583a')
m.tronco(ax0 + 0.01, ay0 + 0.01, z_base, z_topo - 0.01, 0.006, 0.006, '#f6f4ec', 6)
m.tronco(ax1 - 0.01, ay0 + 0.01, z_base, z_topo - 0.01, 0.006, 0.006, '#f6f4ec', 6)

# ---------- 4) ADRO ----------
# adro cimentado em frente à capela
m.caixa(cx - 0.12, cx + 0.12, y0 - 0.10, y0, z_base - 0.01, z_base, '#c3b9a6')

# mastro branco fino com bandeirinha
mx, my = cx + 0.10, y0 - 0.06
m.tronco(mx, my, z_base, z_base + 0.34, 0.004, 0.003, '#f6f4ec', 6)
# bandeirinha
m.prisma_frente([(mx, z_base + 0.30), (mx + 0.03, z_base + 0.31), (mx, z_base + 0.32)], my - 0.002, my + 0.002, '#3f79a8')

# sino num pequeno arco branco à esquerda
sx, sy = cx - 0.10, y0 - 0.05
m.caixa(sx - 0.02, sx + 0.02, sy - 0.015, sy + 0.015, z_base, z_base + 0.02, '#f6f4ec')
m.prisma_frente([(sx - 0.02, z_base + 0.02), (sx + 0.02, z_base + 0.02), (sx + 0.02, z_base + 0.05), (sx, z_base + 0.07), (sx - 0.02, z_base + 0.05)], sy - 0.015, sy + 0.015, '#f6f4ec')
# sino
m.tronco(sx, sy, z_base + 0.03, z_base + 0.055, 0.008, 0.012, '#b08a3a', 8)

# 2 postes globo
m.poste_globo(cx - 0.13, y0 - 0.02, z_base, 0.17)
m.poste_globo(cx + 0.13, y0 - 0.02, z_base, 0.17)

# 5 pessoas no adro
m.pessoa(cx - 0.04, y0 - 0.05, z_base)
m.pessoa(cx + 0.02, y0 - 0.07, z_base)
m.pessoa(cx + 0.05, y0 - 0.04, z_base)
m.pessoa(0.06, -0.353, 0.09)
m.pessoa(-0.03, -0.266, 0.14)

# ---------- 5) MATO ----------
# 9 árvores (r entre 0.06 e 0.12), duas grandes atrás da capela
m.arvore(-0.30, 0.30, altura(-0.30, 0.30), r=0.12)
m.arvore(0.30, 0.32, altura(0.30, 0.32), r=0.11)
m.arvore(-0.38, -0.10, altura(-0.38, -0.10), r=0.09)
m.arvore(0.38, -0.15, altura(0.38, -0.15), r=0.08)
m.arvore(-0.22, -0.38, altura(-0.22, -0.38), r=0.06)
m.arvore(0.35, 0.05, altura(0.35, 0.05), r=0.10)
m.arvore(-0.40, 0.35, altura(-0.40, 0.35), r=0.08)
m.arvore(0.16, 0.39, altura(0.16, 0.39), r=0.10)
m.arvore(0.40, -0.36, altura(0.40, -0.36), r=0.07)
m.arvore(-0.40, -0.38, altura(-0.40, -0.38), r=0.075)
m.arvore(-0.15, 0.38, altura(-0.15, 0.38), r=0.06)

# 6 arbustos r 0.03
for (bx, by) in [(-0.35, 0.20), (0.32, 0.20), (-0.25, -0.25), (0.28, -0.28), (0.40, 0.30), (-0.42, -0.20)]:
    m._folha(bx, by, altura(bx, by), 0.03, '#55753a')

# 6 agaves (tufos de 6 folhas pontudas verde-claro)
for (gx, gy) in [(-0.33, 0.05), (0.33, 0.12), (-0.18, -0.30), (0.22, -0.32), (0.42, -0.05), (-0.42, 0.25)]:
    gz = altura(gx, gy)
    for k in range(6):
        a = 6.283 * k / 6 + 0.3
        L = 0.035
        p0 = (gx, gy, gz)
        p1 = (gx + math.cos(a) * L * 0.5, gy + math.sin(a) * L * 0.5, gz + 0.02)
        p2 = (gx + math.cos(a) * L, gy + math.sin(a) * L, gz + 0.035)
        w = 0.006
        nx, ny = -math.sin(a) * w, math.cos(a) * w
        m._f([(p0[0] - nx, p0[1] - ny, p0[2]), (p1[0] - nx * 0.7, p1[1] - ny * 0.7, p1[2]), (p2[0], p2[1], p2[2]), (p1[0] + nx * 0.7, p1[1] + ny * 0.7, p1[2]), (p0[0] + nx, p0[1] + ny, p0[2])], '#8fa56a', True)

m.giro = 0
m.origem = (0, 0, 0)
m.peca = 'solido'

m.salvar('capela_pedra')
