import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit_marcos import *
import math

m = Marco(semente=11)

# ---------- 1) CHÃO ----------
m.caixa(-0.48, 0.48, -0.48, 0.48, 0.0, 0.010, '#c8c5bd', topo='#c8c5bd')

# pista do BRT na frente
m.caixa(-0.48, 0.48, -0.48, -0.28, 0.010, 0.014, '#b3b0a8', topo='#b3b0a8')
# faixa amarela tracejada na beira da pista (junto à plataforma)
for i in range(12):
    x0 = -0.46 + i * 0.08
    m.caixa(x0, x0 + 0.045, -0.285, -0.275, 0.014, 0.016, '#e0b72c')
# tachões na pista
for i in range(6):
    x = -0.40 + i * 0.15
    m.caixa(x - 0.008, x + 0.008, -0.40, -0.384, 0.014, 0.020, '#e8e4d8')

# canteiro de grama atrás
m.caixa(-0.48, 0.48, 0.20, 0.48, 0.010, 0.014, '#7f9a45', topo='#7f9a45')
# 3 palmeirinhas baixas em vasos de barro
for i, x in enumerate((-0.30, 0.0, 0.30)):
    m.tronco(x, 0.34, 0.014, 0.045, 0.030, 0.036, '#b0603f', 8)
    m.tronco(x, 0.34, 0.045, 0.050, 0.036, 0.030, '#8a4a30', 8)
    m.palmeira(x, 0.34, 0.050, 0.16)

# ---------- 2) PLATAFORMA ----------
m.caixa(-0.46, 0.30, -0.26, 0.02, 0.0, 0.05, '#d5d2ca', topo='#d5d2ca')
# beira amarela tátil
m.caixa(-0.46, 0.30, -0.26, -0.248, 0.05, 0.056, '#e0b72c', topo='#e0b72c')

# ---------- 3) CORPO (vidro + veneziana + portas + ponta esquerda) ----------
# parede de vidro nas duas faces compridas, recuada 0.02
# frente: y = -0.24 (recuada 0.02 da beira -0.26)
yf = -0.24
yb = 0.00
z0, z1 = 0.05, 0.21

# frente: metade esquerda veneziana, metade direita vidro com portas
# veneziana: x -0.44..-0.10 (8 lâminas)
for k in range(8):
    zz = z0 + 0.01 + k * 0.018
    m.caixa(-0.44, -0.10, yf - 0.006, yf, zz, zz + 0.010, '#eef0ee')
# montantes brancos da veneziana
for x in (-0.44, -0.27, -0.10):
    m.caixa(x - 0.004, x + 0.004, yf - 0.008, yf, z0, z1, '#eef0ee')

# vidro escuro na frente (x -0.10..0.28) com montantes a cada 0.06
m.caixa(-0.10, 0.28, yf - 0.004, yf, z0, z1, '#33424a')
for i in range(7):
    x = -0.10 + i * 0.06
    m.caixa(x - 0.003, x + 0.003, yf - 0.008, yf, z0, z1, '#eef0ee')
m.caixa(0.28 - 0.003, 0.28 + 0.003, yf - 0.008, yf, z0, z1, '#eef0ee')

# 4 portas deslizantes de vidro azul-claro com moldura laranja na frente
for i in range(4):
    cx = -0.04 + i * 0.075
    # moldura laranja
    m.caixa(cx - 0.028, cx + 0.028, yf - 0.010, yf - 0.004, z0, z0 + 0.006, '#e58a1f')
    m.caixa(cx - 0.028, cx + 0.028, yf - 0.010, yf - 0.004, z1 - 0.006, z1, '#e58a1f')
    m.caixa(cx - 0.028, cx - 0.022, yf - 0.010, yf - 0.004, z0, z1, '#e58a1f')
    m.caixa(cx + 0.022, cx + 0.028, yf - 0.010, yf - 0.004, z0, z1, '#e58a1f')
    # folha de vidro azul-claro
    m.caixa(cx - 0.022, cx + 0.022, yf - 0.008, yf - 0.005, z0 + 0.006, z1 - 0.006, '#8fc0cf')

# fundo: vidro escuro + veneziana (espelhado)
m.caixa(-0.44, 0.28, yb, yb + 0.004, z0, z1, '#33424a')
for i in range(13):
    x = -0.44 + i * 0.06
    m.caixa(x - 0.003, x + 0.003, yb, yb + 0.008, z0, z1, '#eef0ee')
# veneziana no fundo (metade direita)
for k in range(8):
    zz = z0 + 0.01 + k * 0.018
    m.caixa(0.10, 0.28, yb + 0.004, yb + 0.010, zz, zz + 0.010, '#eef0ee')

# ponta esquerda: parede branca inclinada com painel BRT
# parede inclinada (prisma na fachada esquerda, virada para -x)
m.giro = -math.pi / 2
m.origem = (-0.46, 0.0, 0.0)
# parede branca inclinada: base em x=0 (que é -0.46 no mundo), topo inclinado
m.prisma_frente([(-0.13, 0.05), (0.13, 0.05), (0.13, 0.21), (-0.13, 0.21)], -0.02, 0.02, '#eef0ee')
# painel azul-escuro
m.prisma_frente([(-0.10, 0.09), (0.10, 0.09), (0.10, 0.17), (-0.10, 0.17)], -0.024, -0.018, '#1f3a63')
# nome de paródia (como no resto do jogo)
letras(m, 'BRTALVEZ', 0.0, -0.024, 0.112, 0.036, '#ffffff', larg_max=0.18)
m.giro = 0.0
m.origem = (0, 0, 0)

# ---------- 4) COBERTURA em 3 módulos curvos ----------
# módulos ao longo de x: -0.46..-0.16, -0.15..0.15, 0.16..0.46 (0.015 de espaço)
mods = [(-0.46, -0.16), (-0.145, 0.145), (0.16, 0.46)]
y_c0, y_c1 = -0.36, 0.10
flecha = 0.035
z_beira = 0.235
esp = 0.012
nseg = 8

def z_arco(y):
    # arco baixo: z máximo no meio
    t = (y - y_c0) / (y_c1 - y_c0)
    return z_beira + flecha * math.sin(math.pi * t)

for (xa, xb) in mods:
    # chapa curva (topo e baixo)
    for i in range(nseg):
        ya = y_c0 + (y_c1 - y_c0) * i / nseg
        yb2 = y_c0 + (y_c1 - y_c0) * (i + 1) / nseg
        za, zb = z_arco(ya), z_arco(yb2)
        # topo
        m.face([(xa, ya, za + esp), (xb, ya, za + esp), (xb, yb2, zb + esp), (xa, yb2, zb + esp)], '#eceeec')
        # baixo
        m.face([(xa, yb2, zb), (xb, yb2, zb), (xb, ya, za), (xa, ya, za)], '#d8dad8')
    # beiras laterais (alumínio)
    for i in range(nseg):
        ya = y_c0 + (y_c1 - y_c0) * i / nseg
        yb2 = y_c0 + (y_c1 - y_c0) * (i + 1) / nseg
        za, zb = z_arco(ya), z_arco(yb2)
        m.face([(xa, ya, za), (xa, yb2, zb), (xa, yb2, zb + esp), (xa, ya, za + esp)], '#b9bec1')
        m.face([(xb, yb2, zb), (xb, ya, za), (xb, ya, za + esp), (xb, yb2, zb + esp)], '#b9bec1')
    # beira da frente e de trás
    m.face([(xa, y_c0, z_arco(y_c0)), (xb, y_c0, z_arco(y_c0)), (xb, y_c0, z_arco(y_c0) + esp), (xa, y_c0, z_arco(y_c0) + esp)], '#b9bec1')
    m.face([(xb, y_c1, z_arco(y_c1)), (xa, y_c1, z_arco(y_c1)), (xa, y_c1, z_arco(y_c1) + esp), (xb, y_c1, z_arco(y_c1) + esp)], '#b9bec1')
    # nervuras por baixo (3 por módulo)
    for k in range(3):
        xn = xa + (xb - xa) * (k + 0.5) / 3
        for i in range(nseg):
            ya = y_c0 + (y_c1 - y_c0) * i / nseg
            yb2 = y_c0 + (y_c1 - y_c0) * (i + 1) / nseg
            za, zb = z_arco(ya), z_arco(yb2)
            m.cano((xn, ya, za - 0.004), (xn, yb2, zb - 0.004), 0.004, '#c8ccce', 4)
    # mastro em V por cima do módulo
    xm = (xa + xb) / 2
    ym = (y_c0 + y_c1) / 2
    zm = z_arco(ym) + esp
    topo_z = zm + 0.16
    # pernas do V
    m.cano((xm - 0.03, ym, zm), (xm, ym, topo_z), 0.005, '#eef0ee', 5)
    m.cano((xm + 0.03, ym, zm), (xm, ym, topo_z), 0.005, '#eef0ee', 5)
    # 4 tirantes até às pontas do módulo
    for (tx, ty) in ((xa, y_c0), (xb, y_c0), (xa, y_c1), (xb, y_c1)):
        m.cano((xm, ym, topo_z), (tx, ty, z_arco(ty) + esp), 0.0025, '#c8ccce', 3)

# ---------- 5) ENTRADA na ponta direita: rampa + bilheteria ----------
# rampa de x=0.30 (topo z=0.05) até x=0.46 (chão z=0.01)
m.rampa((0.30, -0.14, 0.05), (0.46, -0.14, 0.01), 0.20, 0.012, '#d5d2ca', topo='#d5d2ca')
# corrimões de inox (3 canos) dos dois lados
m.grade((0.30, -0.24, 0.05), (0.46, -0.24, 0.01), 0.09, '#c3c8ca', 0.04, 0.003, 3)
m.grade((0.30, -0.04, 0.05), (0.46, -0.04, 0.01), 0.09, '#c3c8ca', 0.04, 0.003, 3)

# bilheteria laranja na ponta direita (junto à plataforma)
m.caixa(0.30, 0.40, -0.02, 0.06, 0.05, 0.20, '#e58a1f', topo='#e58a1f')
# janela da bilheteria (frente -y)
m.vao(0.35, -0.02, 0.10, 0.06, 0.06, '#8fc0cf', moldura='#c8c8c8', divisao='#c8c8c8')
# placa azul por cima da porta
m.caixa(0.31, 0.39, -0.024, -0.020, 0.17, 0.195, '#1f3a63')

# ---------- 6) PASSARELA elevada (z=0.34) ----------
# tabuleiro x -0.48..0.40, y 0.10..0.18
m.caixa(-0.48, 0.40, 0.10, 0.18, 0.335, 0.345, '#dfe1dd', topo='#dfe1dd')
# 4 pilares redondos com capitel em T
for x in (-0.40, -0.15, 0.10, 0.35):
    m.tronco(x, 0.14, 0.014, 0.30, 0.018, 0.016, '#b8b5ad', 8)
    # capitel em T
    m.caixa(x - 0.04, x + 0.04, 0.10, 0.18, 0.30, 0.335, '#b8b5ad', topo='#b8b5ad')

# guarda-corpo branco de barras (dos dois lados)
for y in (0.10, 0.18):
    m.caixa(-0.48, 0.40, y - 0.004, y + 0.004, 0.345, 0.355, '#eef0ee')
    m.caixa(-0.48, 0.40, y - 0.004, y + 0.004, 0.42, 0.43, '#eef0ee')
    for i in range(30):
        x = -0.48 + i * 0.03
        m.caixa(x - 0.002, x + 0.002, y - 0.003, y + 0.003, 0.355, 0.42, '#eef0ee')

# cobertura em arco: 9 arcos de cano branco (semicírculo r=0.05, a 0.09 do piso)
z_piso = 0.345
z_arco_base = z_piso + 0.09
r_arco = 0.05
arcos_x = [-0.44 + i * 0.10 for i in range(9)]
for x in arcos_x:
    # semicírculo virado para cima, no plano x=const, ao longo de y
    n = 8
    pts = []
    for i in range(n + 1):
        a = math.pi * i / n
        pts.append((x, 0.14 - r_arco * math.cos(a), z_arco_base + r_arco * math.sin(a)))
    for i in range(n):
        m.cano(pts[i], pts[i + 1], 0.004, '#eef0ee', 4)
# 3 longarinas ao longo de x
for k in range(3):
    a = math.pi * k / 2
    yy = 0.14 - r_arco * math.cos(a)
    zz = z_arco_base + r_arco * math.sin(a)
    m.cano((-0.44, yy, zz), (0.36, yy, zz), 0.004, '#eef0ee', 4)
# chapas translúcidas por cima de metade dos arcos (entre arcos 0-1, 2-3, 4-5, 6-7)
for i in (0, 2, 4, 6):
    xa, xb = arcos_x[i], arcos_x[i + 1]
    n = 6
    for j in range(n):
        a0 = math.pi * j / n
        a1 = math.pi * (j + 1) / n
        y0, z0 = 0.14 - r_arco * math.cos(a0), z_arco_base + r_arco * math.sin(a0)
        y1, z1 = 0.14 - r_arco * math.cos(a1), z_arco_base + r_arco * math.sin(a1)
        m.face([(xa, y0, z0 + 0.006), (xb, y0, z0 + 0.006), (xb, y1, z1 + 0.006), (xa, y1, z1 + 0.006)], '#cfe0e6')

# rampa/escada da passarela na direita: 14 degraus de (0.40, 0.18, 0.34) até (0.40, 0.46, 0.01)
n_deg = 14
y_ini, y_fim = 0.18, 0.46
z_ini, z_fim = 0.34, 0.01
for i in range(n_deg):
    t0 = i / n_deg
    t1 = (i + 1) / n_deg
    ya = y_ini + (y_fim - y_ini) * t0
    yb2 = y_ini + (y_fim - y_ini) * t1
    za = z_ini + (z_fim - z_ini) * t0
    zb = z_ini + (z_fim - z_ini) * t1
    # degrau
    m.caixa(0.36, 0.44, ya, yb2, zb, za, '#dfe1dd', topo='#dfe1dd')
# laje inclinada por baixo
m.rampa((0.40, y_ini, z_ini - 0.02), (0.40, y_fim, z_fim - 0.02), 0.08, 0.015, '#c8c5bd', topo='#c8c5bd')
# guarda-corpo branco dos dois lados da escada
m.grade((0.36, y_ini, z_ini), (0.36, y_fim, z_fim), 0.09, '#eef0ee', 0.04, 0.003, 2)
m.grade((0.44, y_ini, z_ini), (0.44, y_fim, z_fim), 0.09, '#eef0ee', 0.04, 0.003, 2)

# ---------- 7) DETALHES ----------
# 5 paraciclos em arco de inox na frente-direita (na calçada, y ~ -0.30)
for i in range(5):
    x = 0.20 + i * 0.05
    # arco em U invertido
    n = 6
    pts = []
    for k in range(n + 1):
        a = math.pi * k / n
        pts.append((x, -0.32 - 0.02 * math.cos(a), 0.014 + 0.04 * math.sin(a)))
    for k in range(n):
        m.cano(pts[k], pts[k + 1], 0.003, '#c3c8ca', 4)

# 2 postes de luz altos (0.5) com braço curvo e luminária (peça 'luz')
for x in (-0.30, 0.20):
    m.tronco(x, -0.30, 0.014, 0.50, 0.006, 0.0045, '#a7adad', 6)
    # braço curvo
    m.cano((x, -0.30, 0.50), (x, -0.34, 0.52), 0.0035, '#a7adad', 4)
    m.cano((x, -0.34, 0.52), (x, -0.38, 0.51), 0.0035, '#a7adad', 4)
    # luminária
    a = m.peca; m.peca = 'luz'
    m.caixa(x - 0.015, x + 0.015, -0.40, -0.36, 0.50, 0.51, '#fff6dd')
    m.peca = a

# 16 pessoas (plataforma, passarela, entrada)
pos_pessoas = [
    (-0.35, -0.15, 0.05), (-0.25, -0.10, 0.05), (-0.15, -0.18, 0.05), (-0.05, -0.12, 0.05),
    (0.05, -0.16, 0.05), (0.15, -0.10, 0.05), (0.22, -0.18, 0.05),
    (-0.30, 0.14, 0.345), (-0.10, 0.14, 0.345), (0.10, 0.14, 0.345), (0.25, 0.14, 0.345),
    (0.35, -0.14, 0.05), (0.40, -0.14, 0.03), (0.44, -0.14, 0.01),
    (-0.20, -0.30, 0.014), (0.10, -0.30, 0.014),
]
for (x, y, z) in pos_pessoas:
    m.pessoa(x, y, z)

# totem azul-escuro com seta na calçada
m.caixa(-0.44, -0.40, -0.34, -0.30, 0.014, 0.14, '#1f3a63', topo='#1f3a63')
# seta branca (triângulo + haste)
m.prisma_frente([(-0.42, 0.10), (-0.42, 0.12), (-0.41, 0.12), (-0.41, 0.10)], -0.344, -0.340, '#ffffff')
m.prisma_frente([(-0.425, 0.11), (-0.415, 0.11), (-0.42, 0.13)], -0.344, -0.340, '#ffffff')

# ônibus articulado do BRT parado na pista
# x -0.42..0.16, y -0.44..-0.35, altura 0.13
bx0, bx1 = -0.42, 0.16
by0, by1 = -0.44, -0.35
bz0 = 0.014
# metade de baixo azul-claro
m.caixa(bx0, bx1, by0, by1, bz0, bz0 + 0.065, '#3d8fc4', topo='#3d8fc4')
# metade de cima branco-prata
m.caixa(bx0, bx1, by0, by1, bz0 + 0.065, bz0 + 0.13, '#e6e9ea', topo='#e6e9ea')
# janelas escuras corridas (dos dois lados)
m.caixa(bx0 + 0.02, bx1 - 0.02, by0 - 0.002, by0, bz0 + 0.075, bz0 + 0.115, '#1a2a33')
m.caixa(bx0 + 0.02, bx1 - 0.02, by1, by1 + 0.002, bz0 + 0.075, bz0 + 0.115, '#1a2a33')
# sanfona cinza-escura no meio
xm = (bx0 + bx1) / 2
m.caixa(xm - 0.015, xm + 0.015, by0 - 0.003, by1 + 0.003, bz0, bz0 + 0.13, '#4a4d50', topo='#4a4d50')
# 6 rodas
for x in (bx0 + 0.06, bx0 + 0.14, bx1 - 0.14, bx1 - 0.06):
    for y in (by0 + 0.01, by1 - 0.01):
        m.tronco(x, y, bz0, bz0 + 0.03, 0.018, 0.018, '#1a1a1a', 8)
# para-brisas (frente e trás)
m.caixa(bx0 - 0.002, bx0, by0 + 0.01, by1 - 0.01, bz0 + 0.075, bz0 + 0.115, '#1a2a33')
m.caixa(bx1, bx1 + 0.002, by0 + 0.01, by1 - 0.01, bz0 + 0.075, bz0 + 0.115, '#1a2a33')
# faróis (peça 'luz')
a = m.peca; m.peca = 'luz'
m.caixa(bx0 - 0.004, bx0 - 0.002, by0 + 0.015, by0 + 0.035, bz0 + 0.03, bz0 + 0.045, '#fff6dd')
m.caixa(bx0 - 0.004, bx0 - 0.002, by1 - 0.035, by1 - 0.015, bz0 + 0.03, bz0 + 0.045, '#fff6dd')
m.peca = a

# repor giro/origem
m.giro = 0.0
m.origem = (0, 0, 0)

m.salvar('estacao_brt')
