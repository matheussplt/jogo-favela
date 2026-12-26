import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit_marcos import *
import math

m = Marco(semente=11)
m.passo = 0.35

# ---------- 1) PISO: calçada + pedra portuguesa ----------
m.caixa(-1.45, 1.45, -1.45, 1.45, 0.0, 0.012, '#b9b2a5')
# faixas de pedra portuguesa junto às duas frentes
for k in range(9):
    d = 0.02 + k * 0.16
    if d < 0.30:
        m.caixa(-1.45, 1.45, -1.45 + d, -1.45 + d + 0.02, 0.012, 0.014, '#6d675f')
        m.caixa(-1.45 + d, -1.45 + d + 0.02, -1.45, 1.45, 0.012, 0.014, '#6d675f')

# ---------- 2) PLANTA em L com quina chanfrada ----------
# contorno do L (visto de cima, anti-horário)
# ala frente: y -1.20..-0.42, x -1.2..1.40 ; ala esquerda: x -1.2..-0.42, y -1.20..1.40
# quina frente-esquerda: arco raio 0.30, 6 segmentos, centro em (-0.90, -0.90)
cx_q, cy_q, r_q = -0.90, -0.90, 0.30
arco = []
for i in range(7):
    a = math.pi + (math.pi / 2) * i / 6  # de 180° a 270°
    arco.append((cx_q + r_q * math.cos(a), cy_q + r_q * math.sin(a)))
# contorno: começa no canto frente-direita, vai para esquerda até arco, arco, sobe, etc.
contorno_L = arco + [(1.40, -1.20), (1.40, -0.42), (-0.42, -0.42), (-0.42, 1.40), (-1.20, 1.40)]
# garantir anti-horário (visto de cima): inverter se necessário
def area2(p):
    s = 0
    for i in range(len(p)):
        x1, y1 = p[i]; x2, y2 = p[(i + 1) % len(p)]
        s += x1 * y2 - x2 * y1
    return s
if area2(contorno_L) < 0:
    contorno_L = list(reversed(contorno_L))

# ---------- 3) TÉRREO: altura 0.36, vidro recuado 0.05, colunas, lojas ----------
# corpo do térreo (recuado 0.05 nas frentes) - usamos caixas simples para as duas alas
# ala frente
arco_t = [(cx_q + 0.25 * math.cos(math.pi * (1 + i / 12)), cy_q + 0.25 * math.sin(math.pi * (1 + i / 12))) for i in range(7)]
m.caixa(-0.90, 1.35, -1.15, -0.42, 0.012, 0.36, '#3a3836')
# ala esquerda
m.caixa(-1.15, -0.42, -0.90, 1.35, 0.012, 0.36, '#3a3836')
# quina: preencher com prisma
m.prisma_chao(arco_t + [(-0.90, -0.90)], 0.012, 0.36, '#6f8fa0')
for a in arco_t[::2]: m.tronco(a[0], a[1], 0.012, 0.36, 0.022, 0.022, '#cfc6b2', 6)

# colunas a cada 0.24 nas frentes
def colunas_frente(x0, x1, y, z0, z1):
    n = max(1, int(round((x1 - x0) / 0.24)))
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        m.caixa(x - 0.018, x + 0.018, y - 0.02, y + 0.02, z0, z1, '#cfc6b2')

colunas_frente(-0.90, 1.35, -1.15, 0.012, 0.36)
def colunas_lado(y0, y1, x, z0, z1):
    n = max(1, int(round((y1 - y0) / 0.24)))
    for i in range(n + 1):
        y = y0 + (y1 - y0) * i / n
        m.caixa(x - 0.02, x + 0.02, y - 0.018, y + 0.018, z0, z1, '#cfc6b2')
colunas_lado(-0.90, 1.35, -1.15, 0.012, 0.36)

# lojas entre colunas: alterna porta de aço, vitrine, boca aberta
cores_letreiro = ['#1f5fa8', '#c8322b', '#e8b52a', '#ffffff', '#2f8a4e', '#d9622b', '#7a2f7d']
s = m.sorte

def lojas_frente(x0, x1, y, z0, z1, frente_neg_y=True):
    n = max(1, int(round((x1 - x0) / 0.24)))
    for i in range(n):
        xa = x0 + (x1 - x0) * i / n + 0.02
        xb = x0 + (x1 - x0) * (i + 1) / n - 0.02
        tipo = i % 3
        yy = y - 0.005 if frente_neg_y else y + 0.005
        if tipo == 0:
            # porta de aço
            m.caixa(xa, xb, yy - 0.004, yy + 0.004, z0, z1 - 0.02, '#8c8f92')
            for k in range(5):
                zz = z0 + 0.03 + k * 0.055
                m.caixa(xa + 0.01, xb - 0.01, yy - 0.006, yy - 0.004, zz, zz + 0.008, '#5f6265')
        elif tipo == 1:
            # vitrine
            m.caixa(xa, xb, yy - 0.004, yy + 0.004, z0 + 0.02, z1 - 0.04, '#6f8fa0')
            m.caixa(xa, xb, yy - 0.006, yy - 0.004, z0, z0 + 0.02, '#cfc6b2')
        else:
            # boca aberta com mercadorias
            m.caixa(xa, xb, yy - 0.004, yy + 0.004, z0, z1 - 0.02, '#2a2826')
            for k in range(4):
                xx = xa + 0.02 + k * (xb - xa - 0.04) / 3
                cor_m = s.choice(['#c8322b', '#e8b52a', '#2f8a4e', '#1f5fa8', '#d9622b', '#7a2f7d', '#ffffff'])
                hh = s.uniform(0.02, 0.05)
                m.caixa(xx - 0.012, xx + 0.012, yy - 0.02, yy - 0.004, z0 + 0.01, z0 + 0.01 + hh, cor_m)
        # letreiro por cima
        cor_l = cores_letreiro[i % len(cores_letreiro)]
        lw = (xb - xa) * s.uniform(0.92, 1.1)
        lx = (xa + xb) / 2
        m.caixa(lx - lw / 2, lx + lw / 2, yy - 0.112, yy - 0.094, z1 - 0.085, z1, cor_l)
        # letras: barrinhas
        nl = s.randint(5, 8)
        cor_txt = '#ffffff' if cor_l != '#ffffff' else '#1f5fa8'
        for k in range(nl):
            xx = lx - lw / 2 + 0.015 + k * (lw - 0.03) / max(1, nl - 1)
            hh = s.uniform(0.02, 0.045)
            m.caixa(xx - 0.004, xx + 0.004, yy - 0.115, yy - 0.112, z1 - 0.066, z1 - 0.06 + hh, cor_txt)

lojas_frente(-0.90, 1.35, -1.15, 0.012, 0.36, True)

def lojas_lado(y0, y1, x, z0, z1):
    n = max(1, int(round((y1 - y0) / 0.24)))
    for i in range(n):
        ya = y0 + (y1 - y0) * i / n + 0.02
        yb = y0 + (y1 - y0) * (i + 1) / n - 0.02
        tipo = i % 3
        xx = x - 0.005
        if tipo == 0:
            m.caixa(xx - 0.004, xx + 0.004, ya, yb, z0, z1 - 0.02, '#8c8f92')
            for k in range(5):
                zz = z0 + 0.03 + k * 0.055
                m.caixa(xx - 0.006, xx - 0.004, ya + 0.01, yb - 0.01, zz, zz + 0.008, '#5f6265')
        elif tipo == 1:
            m.caixa(xx - 0.004, xx + 0.004, ya, yb, z0 + 0.02, z1 - 0.04, '#6f8fa0')
            m.caixa(xx - 0.006, xx - 0.004, ya, yb, z0, z0 + 0.02, '#cfc6b2')
        else:
            m.caixa(xx - 0.004, xx + 0.004, ya, yb, z0, z1 - 0.02, '#2a2826')
            for k in range(4):
                yy = ya + 0.02 + k * (yb - ya - 0.04) / 3
                cor_m = s.choice(['#c8322b', '#e8b52a', '#2f8a4e', '#1f5fa8', '#d9622b', '#7a2f7d', '#ffffff'])
                hh = s.uniform(0.02, 0.05)
                m.caixa(xx - 0.02, xx - 0.004, yy - 0.012, yy + 0.012, z0 + 0.01, z0 + 0.01 + hh, cor_m)
        cor_l = cores_letreiro[i % len(cores_letreiro)]
        lw = (yb - ya) * s.uniform(0.92, 1.1)
        ly = (ya + yb) / 2
        m.caixa(xx - 0.112, xx - 0.094, ly - lw / 2, ly + lw / 2, z1 - 0.085, z1, cor_l)
        nl = s.randint(5, 8)
        cor_txt = '#ffffff' if cor_l != '#ffffff' else '#1f5fa8'
        for k in range(nl):
            yy = ly - lw / 2 + 0.015 + k * (lw - 0.03) / max(1, nl - 1)
            hh = s.uniform(0.02, 0.045)
            m.caixa(xx - 0.115, xx - 0.112, yy - 0.004, yy + 0.004, z1 - 0.066, z1 - 0.066 + hh, cor_txt)

lojas_lado(-0.90, 1.35, -1.15, 0.012, 0.36)

# ---------- 4) MARQUISE de concreto a z=0.36, saliente 0.12, espessura 0.025 ----------
# contorno da marquise: acompanha as duas frentes e a quina, saliente 0.12
# frente: y de -1.27 a -1.15 ; lado: x de -1.27 a -1.15
volta = lambda r: [(cx_q + r * math.cos(math.pi * (1 + i / 12)), cy_q + r * math.sin(math.pi * (1 + i / 12))) for i in range(7)]
marq = [(-1.27, 1.40)] + volta(0.37) + [(1.40, -1.27), (1.40, -1.15)] + list(reversed(volta(0.25))) + [(-1.15, 1.40)]
m.prisma_chao(marq, 0.36, 0.385, '#d9d2c2')

# ---------- 5) CORPO: 5 andares de 0.27, z 0.385 a 1.735 ----------
VERDE, ROSA = '#cbc79c', '#dcb29a'   # as duas cores do prédio na foto (madureira-3)
z_corpo0 = 0.385
z_corpo1 = 1.735
n_and = 5
h_and = (z_corpo1 - z_corpo0) / n_and

# corpo em L (bege-esverdeado e rosado)
# ala frente: x -1.2..1.40, y -1.20..-0.42
# metade x < 0.15 bege-esverdeado, x > 0.15 rosado
m.caixa(-0.90, 0.15, -1.20, -0.42, z_corpo0, z_corpo1, VERDE)
m.caixa(0.15, 1.40, -1.20, -0.42, z_corpo0, z_corpo1, ROSA)
# ala esquerda: x -1.2..-0.42, y -1.20..1.40 (bege-esverdeado)
m.caixa(-1.20, -0.42, -0.90, 1.40, z_corpo0, z_corpo1, VERDE)
# quina chanfrada: preencher com prisma bege-esverdeado
m.prisma_chao(arco + [(-0.90, -0.90)], z_corpo0, z_corpo1, VERDE)

# janelas em faixa: em cada andar e tramo de 0.20
def janelas_frente(x0, x1, y, z0, z1, cor_parede, frente_neg_y=True):
    n_and_local = 5
    for a in range(n_and_local):
        za = z0 + a * h_and
        zb = za + h_and
        # peitoril contínuo
        m.caixa(x0, x1, y - 0.008 if frente_neg_y else y - 0.008, y + 0.008, za + 0.01, za + 0.025, '#e8e2d0')
        n = max(1, int(round((x1 - x0) / 0.20)))
        for i in range(n):
            xa = x0 + (x1 - x0) * i / n + 0.02
            xb = x0 + (x1 - x0) * (i + 1) / n - 0.02
            cx = (xa + xb) / 2
            w = min(0.16, xb - xa)
            h = 0.13
            zj = za + 0.04
            cor_vidro = s.choice(['#4d6470', '#6f878f', '#35424a', '#35424a', '#4d6470', '#cfc6b0'])
            yy = y - 0.004 if frente_neg_y else y + 0.004
            m.vao(cx, yy, zj, w, h, cor_vidro, acende=cor_vidro == '#cfc6b0', moldura='#d8d2bf', arco=False, borda=0.006, sai=0.006, divisao='#c9ccc8')
            # mancha de chuva por baixo
            if s.random() < 0.35:
                m.caixa(cx - w / 2, cx + w / 2, yy - 0.002, yy + 0.002, zj - 0.03, zj - 0.005, '#b3ad8a')
            # ar-condicionado 30%
            if s.random() < 0.30:
                m.caixa(cx - 0.025, cx + 0.025, yy - 0.03, yy - 0.004, zj - 0.02, zj + 0.015, '#f0f0f0')
                m.caixa(cx - 0.02, cx + 0.02, yy - 0.032, yy - 0.03, zj - 0.015, zj + 0.01, '#a0a0a0')

janelas_frente(-0.90, 0.15, -1.20, z_corpo0, z_corpo1, '#cfcaa2', True)
janelas_frente(0.15, 1.40, -1.20, z_corpo0, z_corpo1, '#dcb9a2', True)

def janelas_lado(y0, y1, x, z0, z1, frente_neg_x=True):
    for a in range(5):
        za = z0 + a * h_and
        zb = za + h_and
        m.caixa(x - 0.008, x + 0.008, y0, y1, za + 0.01, za + 0.025, '#e8e2d0')
        n = max(1, int(round((y1 - y0) / 0.20)))
        for i in range(n):
            ya = y0 + (y1 - y0) * i / n + 0.02
            yb = y0 + (y1 - y0) * (i + 1) / n - 0.02
            cy = (ya + yb) / 2
            w = min(0.16, yb - ya)
            h = 0.13
            zj = za + 0.04
            cor_vidro = s.choice(['#4d6470', '#6f878f', '#35424a', '#35424a', '#4d6470', '#cfc6b0'])
            xx = x - 0.004 if frente_neg_x else x + 0.004
            # janela virada para -x: usar giro
            m.giro = -math.pi / 2
            m.origem = (xx, cy, 0)
            m.vao(0, 0, zj, w, h, cor_vidro, acende=cor_vidro == '#cfc6b0', moldura='#d8d2bf', arco=False, borda=0.006, sai=0.006, divisao='#c9ccc8')
            m.giro = 0; m.origem = (0, 0, 0)
            if s.random() < 0.35:
                m.caixa(xx - 0.002, xx + 0.002, cy - w / 2, cy + w / 2, zj - 0.03, zj - 0.005, '#b3ad8a')
            if s.random() < 0.30:
                m.caixa(xx - 0.03, xx - 0.004, cy - 0.025, cy + 0.025, zj - 0.02, zj + 0.015, '#f0f0f0')
                m.caixa(xx - 0.032, xx - 0.03, cy - 0.02, cy + 0.02, zj - 0.015, zj + 0.01, '#a0a0a0')

janelas_lado(-0.90, 1.40, -1.20, z_corpo0, z_corpo1, True)

# janelas na quina curva (gira para cada segmento)
for i in range(6):
    a0 = math.pi + (math.pi / 2) * i / 6
    a1 = math.pi + (math.pi / 2) * (i + 1) / 6
    am = (a0 + a1) / 2
    px = cx_q + 0.30 * math.cos(am)
    py = cy_q + 0.30 * math.sin(am)
    ang = am + math.pi / 2  # normal para fora
    for a in range(5):
        za = z_corpo0 + a * h_and
        zj = za + 0.04
        m.giro = ang
        m.origem = (px, py, 0)
        cor_vidro = s.choice(['#4d6470', '#6f878f', '#35424a', '#35424a', '#4d6470', '#cfc6b0'])
        m.vao(0, 0, zj, 0.052, 0.13, cor_vidro, acende=cor_vidro == '#cfc6b0', moldura='#f0ece0', arco=False, borda=0.008, sai=0.008, divisao='#ffffff')
        m.giro = 0; m.origem = (0, 0, 0)

# fachadas de trás (mais simples): fundo da ala frente (y=-0.42) e fundo da ala esquerda (x=-0.42)
# fundo ala frente: y=-0.42, x -1.2..1.40, virado para +y
for a in range(5):
    za = z_corpo0 + a * h_and
    zj = za + 0.04
    n = int(round((1.40 - (-1.20)) / 0.25))
    for i in range(n):
        xa = -1.20 + (1.40 - (-1.20)) * i / n + 0.03
        xb = -1.20 + (1.40 - (-1.20)) * (i + 1) / n - 0.03
        cx = (xa + xb) / 2
        m.giro = math.pi
        m.origem = (cx, -0.42, 0)
        cor_vidro = s.choice(['#4d6470', '#6f878f', '#35424a'])
        m.vao(0, 0, zj, 0.14, 0.12, cor_vidro, acende=cor_vidro == '#cfc6b0', moldura='#e8e2d0', arco=False, borda=0.01, sai=0.006, divisao='#ffffff')
        m.giro = 0; m.origem = (0, 0, 0)
# fundo ala esquerda: x=-0.42, y -1.20..1.40, virado para +x
for a in range(5):
    za = z_corpo0 + a * h_and
    zj = za + 0.04
    n = int(round((1.40 - (-1.20)) / 0.25))
    for i in range(n):
        ya = -1.20 + (1.40 - (-1.20)) * i / n + 0.03
        yb = -1.20 + (1.40 - (-1.20)) * (i + 1) / n - 0.03
        cy = (ya + yb) / 2
        m.giro = math.pi / 2
        m.origem = (-0.42, cy, 0)
        cor_vidro = s.choice(['#4d6470', '#6f878f', '#35424a'])
        m.vao(0, 0, zj, 0.14, 0.12, cor_vidro, acende=cor_vidro == '#cfc6b0', moldura='#e8e2d0', arco=False, borda=0.01, sai=0.006, divisao='#ffffff')
        m.giro = 0; m.origem = (0, 0, 0)

# ---------- 6) TOPO: platibanda 0.05, laje, casas de máquinas, caixas d'água, antenas ----------
# platibanda ao longo do contorno do L
m.prisma_chao(contorno_L, z_corpo1, z_corpo1 + 0.012, '#a8a399')
for q in range(len(contorno_L)):   # platibanda
    (xa, ya), (xb, yb) = contorno_L[q], contorno_L[(q + 1) % len(contorno_L)]; L = math.hypot(xb - xa, yb - ya)
    m.giro = math.atan2(yb - ya, xb - xa); m.origem = (xa, ya, 0); m.caixa(0, L, 0, 0.03, z_corpo1, z_corpo1 + 0.07, '#cdc6b3')
m.giro = 0; m.origem = (0, 0, 0)
# 3 casas de máquinas recuadas
m.caixa(-0.80, -0.50, -0.80, -0.50, z_corpo1, z_corpo1 + 0.12, '#b8b2a5')
m.caixa(0.30, 0.60, -0.80, -0.50, z_corpo1, z_corpo1 + 0.12, '#b8b2a5')
m.caixa(-0.80, -0.50, 0.30, 0.60, z_corpo1, z_corpo1 + 0.12, '#b8b2a5')
# 4 caixas d'água azuis/cinza
for (cx, cy, cor) in [(-0.65, -0.65, '#3a6fa8'), (0.38, -0.65, '#8a8f92'), (-0.65, 0.45, '#3a6fa8'), (0.52, -0.65, '#3a6fa8')]:
    m.tronco(cx, cy, z_corpo1 + 0.12, z_corpo1 + 0.22, 0.06, 0.06, cor, 8)
    m.tronco(cx, cy, z_corpo1 + 0.22, z_corpo1 + 0.24, 0.06, 0.0, cor, 8)
# antenas
for (cx, cy) in [(-0.60, -0.95), (0.80, -0.55), (-0.60, 0.90)]:
    m.cano((cx, cy, z_corpo1), (cx, cy, z_corpo1 + 0.30), 0.004, '#555555', 4)
    m.cano((cx - 0.03, cy, z_corpo1 + 0.25), (cx + 0.03, cy, z_corpo1 + 0.25), 0.003, '#555555', 4)
    m.cano((cx, cy - 0.03, z_corpo1 + 0.20), (cx, cy + 0.03, z_corpo1 + 0.20), 0.003, '#555555', 4)

# ---------- 7) LETREIRO GRANDE na quina, virado para diagonal (giro -pi/4) ----------
# matriz 5x7 por letra para "MERCADÃO"
letras = {
    'M': ["10001","11011","10101","10101","10001","10001","10001"],
    'E': ["11111","10000","10000","11110","10000","10000","11111"],
    'R': ["11110","10001","10001","11110","10100","10010","10001"],
    'C': ["01111","10000","10000","10000","10000","10000","01111"],
    'A': ["01110","10001","10001","11111","10001","10001","10001"],
    'D': ["11110","10001","10001","10001","10001","10001","11110"],
    'O': ["01110","10001","10001","10001","10001","10001","01110"],
}
palavra = "MERCADÃO"
# placa azul 0.62 x 0.17
# posicionar na quina, virada para diagonal -pi/4
m.giro = -math.pi / 4
m.origem = (-0.90 - 0.36 * 0.7071, -0.90 - 0.36 * 0.7071, 0.02)
# placa
m.caixa(-0.31, 0.31, -0.02, 0.02, 0.42, 0.59, '#1c4f9c')
# letras brancas em peca 'luz'
m.peca = 'luz'
# calcular largura total: 8 letras, cada 5 colunas + 1 espaço = 6 colunas * 0.012 = 0.072 por letra
cw = 0.011  # tamanho da célula
ch = 0.011
total_w = len(palavra) * 6 * cw
x_start = -total_w / 2 + cw
z_start = 0.44
for li, ch_l in enumerate(palavra):
    if ch_l == 'Ã':
        # A com til
        mat = letras['A']
        base_x = x_start + li * 6 * cw
        for r in range(7):
            for c in range(5):
                if mat[r][c] == '1':
                    xx = base_x + c * cw
                    zz = z_start + (6 - r) * ch
                    m.caixa(xx, xx + cw * 0.85, -0.025, -0.02, zz, zz + ch * 0.85, '#ffffff')
        # til por cima
        m.caixa(base_x + 0.5 * cw, base_x + 3.5 * cw, -0.025, -0.02, z_start + 7 * ch + 0.005, z_start + 7 * ch + 0.015, '#ffffff')
    else:
        mat = letras[ch_l]
        base_x = x_start + li * 6 * cw
        for r in range(7):
            for c in range(5):
                if mat[r][c] == '1':
                    xx = base_x + c * cw
                    zz = z_start + (6 - r) * ch
                    m.caixa(xx, xx + cw * 0.85, -0.025, -0.02, zz, zz + ch * 0.85, '#ffffff')
m.peca = 'solido'
# 2 suportes
m.caixa(-0.25, -0.22, -0.01, 0.01, 0.36, 0.42, '#555555')
m.caixa(0.22, 0.25, -0.01, 0.01, 0.36, 0.42, '#555555')
m.giro = 0; m.origem = (0, 0, 0)

# ---------- 8) RUA: barracas de camelô, pessoas, amendoeiras ----------
# 9 barracas na calçada junto às duas frentes, a 0.12 da beira
cores_lona = ['#2467b3', '#c8372f', '#e6b32c']
def barraca(x, y, cor_lona, giro=0):
    m.giro = giro
    m.origem = (x, y, 0)
    # mesa
    m.caixa(-0.08, 0.08, -0.05, 0.05, 0.012, 0.06, '#8a7a5c')
    # 4 pés finos
    for (px, py) in [(-0.07, -0.04), (0.07, -0.04), (-0.07, 0.04), (0.07, 0.04)]:
        m.cano((px, py, 0.012), (px, py, 0.14), 0.004, '#555555', 4)
    # lona ligeiramente inclinada
    m.prisma_frente([(-0.09, 0.14), (0.09, 0.14), (0.09, 0.16), (-0.09, 0.16)], -0.06, 0.06, cor_lona)
    # mercadorias coloridas
    for k in range(5):
        xx = -0.06 + k * 0.03
        cor_m = s.choice(['#c8322b', '#e8b52a', '#2f8a4e', '#1f5fa8', '#d9622b', '#7a2f7d', '#ffffff'])
        hh = s.uniform(0.015, 0.035)
        m.caixa(xx - 0.012, xx + 0.012, -0.03, 0.03, 0.06, 0.06 + hh, cor_m)
    m.giro = 0; m.origem = (0, 0, 0)

# barracas na frente (y = -1.33, a 0.12 da beira -1.45)
for i in range(5):
    x = -0.95 + i * 0.5
    barraca(x, -1.37, cores_lona[i % 3], 0)
# barracas no lado esquerdo (x = -1.33)
for i in range(4):
    y = -0.8 + i * 0.5
    barraca(-1.37, y, cores_lona[(i + 1) % 3], -math.pi / 2)

# 34 pessoas espalhadas pela calçada das duas frentes
for i in range(34):
    if i < 20:
        # frente
        x = s.uniform(-1.35, 1.35)
        y = s.uniform(-1.42, -1.22)
    else:
        # lado esquerdo
        x = s.uniform(-1.42, -1.22)
        y = s.uniform(-1.20, 1.35)
    m.pessoa(x, y, 0.012)

# 2 amendoeiras
m.arvore(-1.35, 1.20, 0.012, r=0.14)
m.arvore(1.30, -1.35, 0.012, r=0.13)

# ---------- GALPÃO do mercado atrás do L ----------
# caixa x -0.42..1.40, y -0.42..1.40, altura 0.62
m.caixa(-0.42, 1.40, -0.42, 1.40, 0.012, 0.62, '#b8b2a5')
# cobertura de 5 abóbadas/sheds de telha metálica
n_sheds = 5
larg = (1.40 - (-0.42)) / n_sheds
for i in range(n_sheds):
    xa = -0.42 + i * larg
    xb = xa + larg
    # shed: telha inclinada
    m.prisma_frente([(xa, 0.62), (xb, 0.62), (xb, 0.70), (xa, 0.66)], -0.42, 1.40, '#a9adb0')
    # claraboia
    m.caixa(xa + 0.05, xb - 0.05, -0.30, 1.30, 0.66, 0.70, '#cfe0e6')
# 2 exaustores
for (ex, ey) in [(0.0, 0.0), (0.8, 0.8)]:
    m.tronco(ex, ey, 0.62, 0.72, 0.04, 0.04, '#8a8f92', 8)
    m.tronco(ex, ey, 0.72, 0.74, 0.04, 0.0, '#8a8f92', 8)

# ---------- 9) LADOS DE TRÁS: empenas com janelas, e o galpão com portas de aço, faixa pintada e pichação ----------
def lado(giro, ox, oy, comp):
    m.giro = giro; m.origem = (ox, oy, 0)
    m.caixa(-comp / 2, comp / 2, -0.012, 0, 0.012, 0.09, '#6a6f73')
    m.caixa(-comp / 2, comp / 2, -0.010, 0, 0.50, 0.58, '#1f5fa8')
    n = int(comp / 0.30)
    for i in range(n):
        x = -comp / 2 + (i + 0.5) * comp / n
        if i % 4 == 3: m.vao(x, -0.012, 0.25, 0.16, 0.12, '#4d6470', moldura='#d8d2bf', divisao='#c9ccc8'); continue
        m.caixa(x - 0.10, x + 0.10, -0.018, 0, 0.012, 0.32, s.choice(['#8c8f92', '#7d8a94', '#9a8f7c']))
        for k in range(6): m.caixa(x - 0.095, x + 0.095, -0.021, -0.018, 0.04 + k * 0.045, 0.047 + k * 0.045, '#63676a')
        c = s.choice(cores_letreiro); m.caixa(x - 0.12, x + 0.12, -0.03, 0, 0.35, 0.43, c)
        for k in range(6): m.caixa(x - 0.09 + k * 0.034, x - 0.075 + k * 0.034, -0.033, -0.03, 0.37, 0.37 + s.uniform(0.02, 0.045), '#1f3f78' if c == '#ffffff' else '#ffffff')
    m.giro = 0; m.origem = (0, 0, 0)
lado(math.pi / 2, 1.40, 0.49, 1.80)    # olha para +x
lado(math.pi, 0.49, 1.40, 1.80)        # olha para +y
for giro, ox, oy in ((math.pi / 2, 1.40, -0.81), (math.pi, -0.81, 1.40)):   # as duas empenas do L
    m.giro = giro; m.origem = (ox, oy, 0)
    for a in range(5):
        for x in (-0.24, 0, 0.24): m.vao(x, 0, z_corpo0 + a * h_and + 0.06, 0.13, 0.12, s.choice(['#4d6470', '#35424a', '#6f878f']), moldura='#d8d2bf', borda=0.006, sai=0.006, divisao='#c9ccc8')
    m.caixa(-0.36, 0.30, 0.03, 0.06, 0.012, 0.35, '#8c8f92')
    for k in range(6): m.caixa(-0.35, 0.29, 0.026, 0.03, 0.04 + k * 0.05, 0.047 + k * 0.05, '#63676a')
m.giro = 0; m.origem = (0, 0, 0)

m.salvar('mercadao')
