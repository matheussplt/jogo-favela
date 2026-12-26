import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit_marcos import *
import math

m = Marco(semente=11)
m.passo = 0.12

# ---------- 1) CHÃO ----------
m.caixa(-0.48, 0.48, -0.48, 0.48, 0.0, 0.012, '#bdb09a', topo='#bdb09a')
# caminho central mais claro
m.caixa(-0.045, 0.045, -0.46, -0.18, 0.012, 0.016, '#d6cbb4')
# 2 canteiros verdes
m.caixa(-0.44, -0.34, -0.42, -0.20, 0.012, 0.020, '#5c7a3c')
m.caixa(0.36, 0.44, -0.42, -0.20, 0.012, 0.020, '#5c7a3c')

# ---------- 2) CORPO ----------
BRANCO = '#f4f1e8'; OCRE = '#a89a6c'; OCRE_CL = '#cbb98a'; ESCURO = '#4a3a2c'
# paredes (holofote)
m.peca = 'holofote'
m.caixa(-0.12, 0.34, -0.18, 0.44, 0.0, 0.36, BRANCO)
# soco ocre
m.caixa(-0.124, 0.344, -0.184, 0.444, 0.0, 0.03, OCRE)
# cunhais ocre salientes
for (cx0, cx1, cy0, cy1) in [(-0.128, -0.085, -0.188, -0.145), (0.305, 0.348, -0.188, -0.145),
                              (-0.128, -0.085, 0.405, 0.448), (0.305, 0.348, 0.405, 0.448)]:
    m.caixa(cx0, cx1, cy0, cy1, 0.03, 0.36, OCRE)
m.peca = 'solido'

# cornija ocre a z=0.36
m.caixa(-0.135, 0.355, -0.195, 0.455, 0.36, 0.38, OCRE)

# FRONTÃO triangular (base 0.46, altura 0.20) na frente y=-0.18
# base do frontão: x de -0.12 a 0.34 (largura 0.46), centro x=0.11
fx0, fx1 = -0.12, 0.34; fcx = 0.11; fz0 = 0.38; fh = 0.20
m.peca = 'holofote'
m.prisma_frente([(fx0, fz0), (fx1, fz0), (fcx, fz0 + fh)], -0.186, -0.15, BRANCO)
m.prisma_frente([(fx0, fz0), (fx1, fz0), (fcx, fz0 + fh)], 0.42, 0.44, BRANCO)
m.peca = 'solido'
# moldura ocre nas duas inclinações (saliente)
m.cano((fx0, -0.185, fz0), (fcx, -0.185, fz0 + fh), 0.008, OCRE, 4)
m.cano((fx1, -0.185, fz0), (fcx, -0.185, fz0 + fh), 0.008, OCRE, 4)
# óculo redondo escuro com moldura ocre em trevo (4 círculos)
ocx, ocz = fcx, fz0 + 0.075
for a in range(4):
    ang = math.pi / 2 * a
    m.disco(ocx + math.cos(ang) * 0.016, -0.186, ocz + math.sin(ang) * 0.016, 0.019, OCRE, sai=0.006)
for a in range(4):
    ang = math.pi / 2 * a
    m.disco(ocx + math.cos(ang) * 0.012, -0.186, ocz + math.sin(ang) * 0.012, 0.013, '#3b3a36', sai=0.010 + a * 0.0004)
# pedestal + cruz
m.caixa(fcx - 0.012, fcx + 0.012, -0.19, -0.166, fz0 + fh, fz0 + fh + 0.07, OCRE)
m.cruz(fcx, -0.178, fz0 + fh + 0.07, 0.09, '#d9d5c6', 0.005)
# pináculos nos cantos do frontão
for px in (fx0 + 0.02, fx1 - 0.02):
    m.caixa(px - 0.012, px + 0.012, -0.19, -0.166, fz0, fz0 + 0.03, OCRE)
    m.bola(px, -0.178, fz0 + 0.045, 0.012, OCRE, 6)
    m.tronco(px, -0.178, fz0 + 0.057, fz0 + 0.085, 0.006, 0.0, OCRE, 6)

# FACHADA: porta central (0.075 x 0.15) em x=0.11
m.peca = 'holofote'
m.vao(0.11, -0.18, 0.03, 0.075, 0.15, '#c2ad7c', moldura=OCRE, arco=True, borda=0.012, sai=0.010, divisao='#8a7448')
m.peca = 'solido'
# 3 janelas a z=0.21 (0.055 x 0.085)
for jx in (0.02, 0.11, 0.20):
    m.peca = 'holofote'
    m.vao(jx, -0.18, 0.21, 0.055, 0.085, ESCURO, moldura=OCRE_CL, arco=False, borda=0.010, sai=0.008, divisao='#e8e0c8')
    m.peca = 'solido'
    # verga curva saliente (arquinho achatado)
    m.prisma_frente([(jx - 0.032, 0.295), (jx + 0.032, 0.295), (jx + 0.032, 0.305), (jx, 0.315), (jx - 0.032, 0.305)], -0.192, -0.178, OCRE_CL)

# TELHADO de duas águas (telha cerâmica) até y=0.44
TELHA = '#a5583a'; TELHA_ESC = '#7d3f28'
# duas águas: cumeeira em x=0.11, z=0.583; beirado em x=-0.12 e x=0.34, z=0.38
m.peca = 'solido'
# água esquerda
# usar faces inclinadas: construir como prisma ao longo de y
def agua(x0, z0, x1, z1, y0, y1, cor):
    # face de cima inclinada
    m.face([(x0, y0, z0), (x1, y0, z1), (x1, y1, z1), (x0, y1, z0)], cor)
    # face de baixo (beiral)
    m.face([(x0, y1, z0 - 0.012), (x1, y1, z1 - 0.012), (x1, y0, z1 - 0.012), (x0, y0, z0 - 0.012)], TELHA_ESC)
    # frente e fundo triangulares
    m.face([(x0, y0, z0 - 0.012), (x1, y0, z1 - 0.012), (x1, y0, z1), (x0, y0, z0)], cor)
    m.face([(x0, y1, z0), (x1, y1, z1), (x1, y1, z1 - 0.012), (x0, y1, z0 - 0.012)], cor)
agua(-0.135, 0.372, 0.11, 0.583, -0.152, 0.44, TELHA)
agua(0.11, 0.583, 0.355, 0.372, -0.152, 0.44, TELHA)
# riscos de telha a cada 0.03 ao longo de y
for yy in [(-0.15 + 0.03 * k) for k in range(1, 20)]:
    if yy > 0.44: break
    m.cano((-0.12, yy, 0.38), (0.11, yy, 0.583), 0.003, TELHA_ESC, 3)
    m.cano((0.11, yy, 0.583), (0.34, yy, 0.38), 0.003, TELHA_ESC, 3)

# LATERAL direita: 3 janelas na nave baixa (olhando +x)
for jy in (-0.10, 0.10, 0.30):
    m.giro = math.pi / 2; m.origem = (0.43, jy + 0.05, 0.0)
    m.peca = 'holofote'
    m.vao(0.0, 0.0, 0.09, 0.055, 0.085, ESCURO, moldura=OCRE_CL, arco=False, borda=0.010, sai=0.008, divisao='#e8e0c8')
    m.peca = 'solido'
m.giro = 0.0; m.origem = (0, 0, 0)

# NAVE LATERAL mais baixa à direita (x 0.34 a 0.43, altura 0.22, telhado de uma água)
m.peca = 'holofote'
m.caixa(0.34, 0.43, -0.10, 0.40, 0.0, 0.22, BRANCO)
m.peca = 'solido'
m.caixa(0.34, 0.434, -0.104, 0.404, 0.0, 0.03, OCRE)
# telhado de uma água (do corpo para fora, descendo)
m.face([(0.34, -0.10, 0.30), (0.44, -0.10, 0.22), (0.44, 0.40, 0.22), (0.34, 0.40, 0.30)], TELHA)
m.face([(0.34, 0.40, 0.30), (0.44, 0.40, 0.22), (0.44, 0.40, 0.21), (0.34, 0.40, 0.29)], TELHA_ESC)
m.face([(0.34, -0.10, 0.29), (0.44, -0.10, 0.21), (0.44, -0.10, 0.22), (0.34, -0.10, 0.30)], TELHA)
for yy in [(-0.10 + 0.03 * k) for k in range(1, 18)]:
    if yy > 0.40: break
    m.cano((0.34, yy, 0.30), (0.44, yy, 0.22), 0.003, TELHA_ESC, 3)

# ---------- 3) TORRE SINEIRA à ESQUERDA ----------
# x de -0.31 a -0.12, y de -0.18 a 0.01, altura 0.66 até piso dos sinos
TX0, TX1, TY0, TY1 = -0.31, -0.12, -0.18, 0.01
m.peca = 'holofote'
m.caixa(TX0, TX1, TY0, TY1, 0.0, 0.66, BRANCO)
m.peca = 'solido'
# soco ocre
m.caixa(TX0 - 0.004, TX1 + 0.004, TY0 - 0.004, TY1 + 0.004, 0.0, 0.03, OCRE)
# cunhais ocre largos (0.035)
for (cx0, cx1, cy0, cy1) in [(TX0 - 0.008, TX0 + 0.035, TY0 - 0.008, TY0 + 0.035),
                              (TX1 - 0.035, TX1 + 0.008, TY0 - 0.008, TY0 + 0.035),
                              (TX0 - 0.008, TX0 + 0.035, TY1 - 0.035, TY1 + 0.008),
                              (TX1 - 0.035, TX1 + 0.008, TY1 - 0.035, TY1 + 0.008)]:
    m.caixa(cx0, cx1, cy0, cy1, 0.03, 0.66, OCRE)
# 2 janelinhas estreitas escuras na frente (z 0.18 e 0.36)
tcx = (TX0 + TX1) / 2
for jz in (0.18, 0.36):
    m.peca = 'holofote'
    m.vao(tcx, TY0, jz, 0.030, 0.075, '#2c2a28', moldura=OCRE_CL, arco=True, borda=0.008, sai=0.006)
    m.peca = 'solido'

# PISO DOS SINOS 0.66 a 0.86
m.peca = 'holofote'
m.caixa(TX0, TX1, TY0, TY1, 0.66, 0.86, BRANCO)
m.peca = 'solido'
# 2 arcos abertos em cada um dos 4 lados (0.055 x 0.13)
def sinos_lado(giro, ox, oy):
    m.giro = giro; m.origem = (ox, oy, 0.0)
    for jx in (-0.045, 0.045):
        m.peca = 'holofote'
        m.vao(jx, 0.0, 0.68, 0.055, 0.13, '#2c2a28', moldura=OCRE, arco=True, borda=0.010, sai=0.008)
        m.peca = 'solido'
        # sino de bronze à frente do escuro
        m.tronco(jx, -0.012, 0.715, 0.765, 0.016, 0.008, '#8a763f', 8)
    m.giro = 0.0; m.origem = (0, 0, 0)

# frente (y=TY0, olhando -y)
sinos_lado(0.0, tcx, TY0)
# direita (x=TX1, olhando +x)
sinos_lado(math.pi / 2, TX1, (TY0 + TY1) / 2)
# esquerda (x=TX0, olhando -x)
sinos_lado(-math.pi / 2, TX0, (TY0 + TY1) / 2)
# fundo (y=TY1, olhando +y)
sinos_lado(math.pi, tcx, TY1)

# cornija ocre-escura saliente a z=0.86
m.caixa(TX0 - 0.02, TX1 + 0.02, TY0 - 0.02, TY1 + 0.02, 0.86, 0.88, '#6f6a55')
# 4 pináculos nos cantos
for (px, py) in [(TX0 + 0.02, TY0 + 0.02), (TX1 - 0.02, TY0 + 0.02), (TX0 + 0.02, TY1 - 0.02), (TX1 - 0.02, TY1 - 0.02)]:
    m.caixa(px - 0.012, px + 0.012, py - 0.012, py + 0.012, 0.88, 0.91, OCRE)
    m.bola(px, py, 0.925, 0.012, OCRE, 6)
    m.tronco(px, py, 0.937, 0.965, 0.006, 0.0, OCRE, 6)
# CÚPULA branca (raio 0.075, altura 0.075)
m.cupula(tcx, (TY0 + TY1) / 2, 0.88, 0.075, '#e9e6dc', altura=0.075, lados=12, aneis=4)
# lanternim pequeno + bico
m.tronco(tcx, (TY0 + TY1) / 2, 0.955, 0.985, 0.020, 0.018, '#e9e6dc', 8)
m.cupula(tcx, (TY0 + TY1) / 2, 0.985, 0.020, '#e9e6dc', altura=0.022, lados=8, aneis=3)
m.tronco(tcx, (TY0 + TY1) / 2, 1.007, 1.045, 0.006, 0.0, '#d9d5c6', 6)
m.cruz(tcx, (TY0 + TY1) / 2, 1.045, 0.05, '#d9d5c6', 0.004)

# ---------- 4) MURO DA FRENTE em y=-0.46 ----------
MY = -0.46
# mureta branca 0.05 altura
m.caixa(-0.46, -0.06, MY - 0.012, MY + 0.012, 0.0, 0.05, BRANCO)
m.caixa(0.06, 0.46, MY - 0.012, MY + 0.012, 0.0, 0.05, BRANCO)
# pilares a cada 0.19 com chapéu piramidal
pilares_x = [-0.46, -0.27, -0.08, 0.08, 0.27, 0.46]
for px in pilares_x:
    m.caixa(px - 0.015, px + 0.015, MY - 0.015, MY + 0.015, 0.0, 0.14, BRANCO)
    m.tronco(px, MY, 0.14, 0.17, 0.022, 0.0, '#d9d5c6', 4, giro=math.pi / 4)
# grade de ferro preta entre pilares (exceto portão central)
for i in range(len(pilares_x) - 1):
    xa, xb = pilares_x[i] + 0.015, pilares_x[i + 1] - 0.015
    if xa < 0 < xb:  # portão aberto no meio
        continue
    m.grade((xa, MY, 0.05), (xb, MY, 0.05), 0.09, '#26282b', passo=0.02, r=0.0025, canos=2)
# portão aberto: 2 folhas abertas para dentro
m.grade((-0.06, MY, 0.05), (-0.06, MY + 0.10, 0.05), 0.09, '#26282b', passo=0.02, r=0.0025, canos=2)
m.grade((0.06, MY, 0.05), (0.06, MY + 0.10, 0.05), 0.09, '#26282b', passo=0.02, r=0.0025, canos=2)

# muro baixo branco nos lados e atrás
m.caixa(-0.46, -0.44, -0.46, 0.46, 0.0, 0.05, BRANCO)   # lado esquerdo
m.caixa(0.44, 0.46, -0.46, 0.46, 0.0, 0.05, BRANCO)     # lado direito
m.caixa(-0.46, 0.46, 0.44, 0.46, 0.0, 0.05, BRANCO)     # fundo

# ---------- 5) BANDEIRINHAS de festa junina ----------
cores_band = ['#3c8a57', '#e8b83a', '#2f6fb0', '#f0efe8']
# 5 cordões do meio da janela central (x=0.11, z=0.30, y=-0.18) para os pilares do muro
alvos = [(-0.46, MY, 0.14), (-0.27, MY, 0.14), (-0.08, MY, 0.14), (0.27, MY, 0.14), (0.46, MY, 0.14)]
origem_b = (0.11, -0.18, 0.30)
for idx, alvo in enumerate(alvos):
    # cordão (cano fino)
    m.cano(origem_b, alvo, 0.002, '#3a3a3a', 3)
    # bandeirinhas ao longo do cordão
    n = 12
    for k in range(1, n):
        t = k / n
        px = origem_b[0] + (alvo[0] - origem_b[0]) * t
        py = origem_b[1] + (alvo[1] - origem_b[1]) * t
        pz = origem_b[2] + (alvo[2] - origem_b[2]) * t
        cor = cores_band[(k + idx) % 4]
        # triângulo pendurado (duas faces)
        w = 0.012; h = 0.022
        a = (px - w, py, pz)
        b = (px + w, py, pz)
        c = (px, py, pz - h)
        m._f([a, b, c], cor, False)
        m._f([b, a, c], cor, False)

# ---------- 6) VEGETAÇÃO, PESSOAS, BANCO ----------
# 2 coqueiros à esquerda da torre
m.palmeira(-0.40, -0.30, 0.012, h=0.34)
m.palmeira(-0.42, -0.10, 0.012, h=0.34)
# 1 árvore à direita atrás
m.arvore(0.40, 0.30, 0.012, r=0.10)
# 4 arbustos r 0.03
for (bx, by) in [(-0.40, -0.38), (0.40, -0.38), (-0.40, 0.20), (0.40, 0.10)]:
    m.bola(bx, by, 0.012 + 0.03, 0.03, '#4a6b35', 6)
# 6 pessoas
for (px, py) in [(-0.20, -0.35), (-0.10, -0.30), (0.05, -0.35), (0.15, -0.32), (0.25, -0.36), (0.30, -0.25)]:
    m.pessoa(px, py, 0.012)
# 1 banco
m.caixa(0.20, 0.32, -0.42, -0.38, 0.012, 0.030, '#8a6a44')
m.caixa(0.20, 0.32, -0.42, -0.415, 0.030, 0.060, '#8a6a44')
m.caixa(0.20, 0.215, -0.42, -0.38, 0.012, 0.030, '#6a5030')
m.caixa(0.305, 0.32, -0.42, -0.38, 0.012, 0.030, '#6a5030')

m.giro = 0.0; m.origem = (0, 0, 0)
m.salvar('igreja_iraja')
