import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit_marcos import *
import math

# ---------- peças comuns ----------
def calçada(m):
    m.caixa(-0.5, 0.5, -0.5, -0.40, 0.0, 0.012, '#b9b2a5', topo='#c2bbae')

def corpo(m, cor, alt, x0=-0.492, x1=0.492, y0=-0.40, y1=0.46):
    m.caixa(x0, x1, y0, y1, 0.0, alt, cor, topo='#8a8378')

def manchas_laterais(m, cor, alt, y0=-0.40, y1=0.46):
    """paredes laterais: escorridos que descem do topo, reboco remendado e dois basculantes de banheiro"""
    for lado in (-1, 1):
        x = lado * 0.492; f = lambda ya, yb, za, zb, c, g=0.003: m.caixa(*sorted((x, x + lado * g)), ya, yb, za, zb, c)
        y = y0 + .05
        while y < y1 - .05:
            w = m.sorte.uniform(.015, .05); f(y, y + w, alt - m.sorte.uniform(.12, .45) * alt, alt - .004, mistura(cor, '#000000', m.sorte.uniform(.06, .15))); y += w + m.sorte.uniform(.03, .16)
        f(y0 + .01, y1 - .01, .012, .07, mistura(cor, '#000000', .16), .002)
        for q in range(2):
            ya = m.sorte.uniform(y0 + .1, y1 - .25); za = .45 + q * .27
            if za + .07 < alt: f(ya, ya + .075, za, za + .055, '#39444a', .006); f(ya - .006, ya + .081, za - .008, za, '#cfc8b8', .010)

def fundos(m, cor, alt, janelas=3):
    """fundos simples: 3 janelas + área de serviço"""
    y = 0.46
    esc = mistura(cor, '#2a2a22', 0.3)
    for k in range(janelas):
        cx = -0.30 + k * 0.30
        m.vao(cx, y, 0.14, 0.10, 0.14, '#3a4a55', moldura='#d8d2c0', borda=0.012, sai=0.010)
    # área de serviço: varal + tanque
    m.caixa(-0.10, 0.10, y - 0.002, y + 0.004, 0.02, 0.10, esc)
    m.caixa(-0.08, 0.08, y + 0.004, y + 0.02, 0.02, 0.06, '#c8c2b0')
    m.cano((-0.12, y + 0.01, 0.20), (0.12, y + 0.01, 0.20), 0.003, '#555')
    for k in range(3):
        x = -0.08 + k * 0.08
        m.caixa(x - 0.02, x + 0.02, y + 0.008, y + 0.012, 0.13, 0.20, ['#c8443c', '#f0efe8', '#2f6fb0'][k])

def loja_aberta(m, cx, larg, y=-0.40, z0=0.012, alt=0.36):
    """porta de aço de enrolar aberta: interior escuro + mercadoria em caixinhas"""
    x0, x1 = cx - larg / 2, cx + larg / 2
    # fundo da loja e prateleiras cheias, que acendem de noite
    m.caixa(x0, x1, y - 0.002, y + 0.01, z0, z0 + alt - 0.03, '#3b332a')
    cores = ['#c8443c', '#e8b83a', '#2f6fb0', '#3c8a57', '#d97a9b', '#f0efe8', '#d9822b']; sorte = m.sorte
    m.peca = 'luz'
    m.caixa(x0 + .01, x1 - .01, y - 0.005, y, z0 + alt - 0.055, z0 + alt - 0.045, '#fff2cf')
    for j in range(3):
        zz = z0 + 0.03 + j * 0.075; xx = x0 + 0.015
        while xx < x1 - 0.03:
            w = sorte.uniform(.014, .03); h = sorte.uniform(.03, .055)
            if not (abs(xx + w / 2 - cx) < larg * .13 and j < 2): m.caixa(xx, xx + w, y - 0.007, y - 0.001, zz, zz + h, mistura(sorte.choice(cores), '#6b5a48', .25))
            xx += w + .004
    m.peca = 'solido'
    m.caixa(cx - larg * .12, cx + larg * .12, y - 0.006, y, z0, z0 + 0.17, '#241f1a')   # passagem para dentro
    # parte enrolada em cima
    m.caixa(x0, x1, y - 0.014, y, z0 + alt - 0.03, z0 + alt, '#8a8a86')
    # guias laterais
    m.caixa(x0 - 0.012, x0, y - 0.015, y, z0, z0 + alt, '#6a6a66')
    m.caixa(x1, x1 + 0.012, y - 0.015, y, z0, z0 + alt, '#6a6a66')

def letreiro(m, cx, larg, y=-0.40, z=0.30, alt=0.10, cor='#2a4a6a', texto='LOJA', cor_letra='#f0efe8'):
    """caixa saliente 0.02 com barrinhas a imitar letras"""
    x0, x1 = cx - larg / 2, cx + larg / 2
    m.caixa(x0, x1, y - 0.02, y, z, z + alt, cor)
    letras(m, texto, cx, y - 0.02, z + alt * 0.2, alt * 0.6, cor_letra, larg_max=larg * 0.88)

def toldo(m, cx, larg, y=-0.40, z=0.30, cor='#a8281f', cor2='#f0efe8'):
    """toldo inclinado de lona"""
    x0, x1 = cx - larg / 2, cx + larg / 2
    m.face([(x0, y, z), (x1, y, z), (x1, y - 0.10, z - 0.06), (x0, y - 0.10, z - 0.06)], cor)
    m.face([(x0, y - 0.10, z - 0.06), (x1, y - 0.10, z - 0.06), (x1, y - 0.10, z - 0.075), (x0, y - 0.10, z - 0.075)], cor2)
    # faixas
    for k in range(1, 4):
        xx = x0 + k * (x1 - x0) / 4
        m.caixa(xx - 0.004, xx + 0.004, y - 0.10, y - 0.098, z - 0.075, z - 0.06, cor2)

def marquise(m, cx, larg, y=-0.40, z=0.30, cor='#c8c2b0'):
    """marquise de concreto"""
    x0, x1 = cx - larg / 2, cx + larg / 2
    m.caixa(x0, x1, y - 0.10, y, z, z + 0.03, cor, topo='#d8d2c0')

def janela_madeira(m, cx, y, z, w=0.10, h=0.16, cor='#3a4a55', moldura='#d8d2c0', veneziana='#e8e2d0'):
    """janela alta com veneziana branca-suja"""
    m.vao(cx, y, z, w, h, cor, moldura=moldura, borda=0.012, sai=0.010, divisao=moldura)
    # venezianas dos lados
    for lado in (-1, 1):
        xa = cx + lado * (w / 2 + 0.014)
        xb = xa + lado * 0.035
        m.caixa(min(xa, xb), max(xa, xb), y - 0.012, y, z, z + h, veneziana)
        # ripas
        for k in range(4):
            zz = z + 0.02 + k * (h - 0.04) / 3
            m.caixa(min(xa, xb), max(xa, xb), y - 0.014, y - 0.012, zz, zz + 0.004, mistura(veneziana, '#888', 0.3))
    # mancha de chuva debaixo do peitoril
    m.caixa(cx - w / 2 - 0.01, cx + w / 2 + 0.01, y - 0.004, y, z - 0.04, z - 0.005, mistura(moldura, '#555', 0.35))

def ar_condicionado(m, cx, y, z):
    m.caixa(cx - 0.04, cx + 0.04, y - 0.05, y, z, z + 0.05, '#d8d8d0')
    m.caixa(cx - 0.03, cx + 0.03, y - 0.052, y - 0.05, z + 0.01, z + 0.04, '#555')
    # suporte
    m.caixa(cx - 0.035, cx - 0.03, y - 0.05, y, z - 0.02, z, '#666')
    m.caixa(cx + 0.03, cx + 0.035, y - 0.05, y, z - 0.02, z, '#666')

def arara(m, x, y, z=0.012):
    """arara com roupa na calçada"""
    m.cano((x, y, z), (x, y, z + 0.14), 0.004, '#555')
    m.cano((x - 0.06, y, z + 0.14), (x + 0.06, y, z + 0.14), 0.004, '#555')
    for k in range(4):
        xx = x - 0.045 + k * 0.03
        m.caixa(xx - 0.012, xx + 0.012, y - 0.008, y + 0.008, z + 0.06, z + 0.13, ['#c8443c', '#2f6fb0', '#f0efe8', '#e8b83a'][k])

def cesto(m, x, y, z=0.012):
    m.tronco(x, y, z, z + 0.06, 0.03, 0.035, '#8b6a3a', 8)
    m.tronco(x, y, z + 0.06, z + 0.065, 0.035, 0.03, '#6a4a2a', 8)

def caixa_chao(m, x, y, z=0.012, cor='#b08a5a'):
    m.caixa(x - 0.04, x + 0.04, y - 0.04, y + 0.04, z, z + 0.06, cor)

def fios(m, alt, y=-0.40):
    """fios/canos finos na fachada"""
    m.cano((-0.45, y - 0.01, alt - 0.02), (0.45, y - 0.01, alt - 0.02), 0.003, '#333')
    m.cano((-0.45, y - 0.01, alt - 0.06), (0.45, y - 0.01, alt - 0.06), 0.0025, '#333')
    # cano de descida
    m.cano((0.46, y - 0.01, 0.02), (0.46, y - 0.01, alt - 0.02), 0.004, '#666')

# ---------- SOBRADO A ----------
def sobrado_a(nome='sobrado_a', loja1='ARMAZEM', loja2='TECIDOS', placa1='#2a4a6a', placa2='#6a2a2a'):
    m = Marco(11)
    cor = '#7aa392'
    calçada(m)
    corpo(m, cor, 1.00)
    manchas_laterais(m, cor, 1.00)
    fundos(m, cor, 1.00)
    # pilastras salientes
    for x in (-0.47, 0.0, 0.47):
        m.caixa(x - 0.02, x + 0.02, -0.412, -0.40, 0.42, 1.00, '#d8d2c0')
    # cornija
    m.caixa(-0.492, 0.492, -0.43, -0.40, 0.98, 1.005, '#d8d2c0')
    # platibanda com 3 ressaltos
    m.caixa(-0.492, 0.492, -0.40, -0.38, 1.0, 1.10, cor)
    for x in (-0.32, 0.0, 0.32):
        m.caixa(x - 0.08, x + 0.08, -0.42, -0.38, 1.10, 1.16, '#d8d2c0')
    # ano 1928 em relevo
    letras(m, '1928', 0.0, -0.42, 1.112, 0.036, '#6f6a5c')
    # telhado de 4 águas atrás da platibanda
    b = [(-.49, -.37, 1.00), (.49, -.37, 1.00), (.49, .47, 1.00), (-.49, .47, 1.00)]; c1, c2 = (-.12, .05, 1.17), (.12, .05, 1.17)
    m.face([b[0], b[1], c2, c1], '#b5563a'); m.face([b[2], b[3], c1, c2], '#a34c33'); m._f([b[1], b[2], c2], '#ab5136', False); m._f([b[3], b[0], c1], '#ab5136', False)
    for q in range(1, 12):   # fiadas de telha
        x = -.49 + q * .98 / 12; f = max(0, (abs(x) - .12) / .37)
        m.cano((x, -.37, 1.00 + .004), (max(-.12, min(.12, x)) if f == 0 else x, .05 - (.05 - (-.37)) * f, 1.17 - (1.17 - 1.00) * f + .004), .005, '#8f412b', 3)
    # lojas: 2 lojas
    loja_aberta(m, -0.24, 0.34)
    loja_aberta(m, 0.24, 0.34)
    letreiro(m, -0.24, 0.44, z=0.31, alt=0.095, cor=placa1, texto=loja1)
    letreiro(m, 0.24, 0.44, z=0.31, alt=0.095, cor=placa2, texto=loja2)
    toldo(m, -0.24, 0.42, z=0.30, cor='#a8281f')
    toldo(m, 0.24, 0.42, z=0.30, cor='#2a6a4a')
    # janelas: 4 por andar, 2 andares
    for andar in range(2):
        z = 0.46 + andar * 0.29
        for k in range(4):
            cx = -0.36 + k * 0.24
            janela_madeira(m, cx, -0.40, z, w=0.10, h=0.16)
    # ar-condicionado
    ar_condicionado(m, 0.12, -0.40, 0.655)
    fios(m, 1.00)
    # mercadorias na calçada
    arara(m, -0.30, -0.45)
    cesto(m, -0.10, -0.45)
    caixa_chao(m, 0.30, -0.45)
    m.salvar(nome)

# ---------- SOBRADO B ----------
def sobrado_b():
    m = Marco(22)
    cor = '#dcd2ac'
    calçada(m)
    corpo(m, cor, 0.68)
    manchas_laterais(m, cor, 0.68)
    fundos(m, cor, 0.68)
    # frisos brancos
    for z in (0.40, 0.66):
        m.caixa(-0.492, 0.492, -0.42, -0.40, z, z + 0.02, '#f0efe8')
    # platibanda com balaustres
    m.caixa(-0.492, 0.492, -0.40, -0.38, 0.68, 0.72, '#f0efe8')
    m.balaustres(-0.48, -0.10, -0.39, 0.72, 0.10, '#f0efe8', passo=0.04, esp=0.02)
    m.balaustres(0.10, 0.48, -0.39, 0.72, 0.10, '#f0efe8', passo=0.04, esp=0.02)
    # frontão curvo no meio
    pts = [(-0.10, 0.72), (0.10, 0.72), (0.10, 0.80), (0.06, 0.86), (0.0, 0.88), (-0.06, 0.86), (-0.10, 0.80)]
    m.prisma_frente(pts, -0.42, -0.38, '#f0efe8')
    # telhado de 4 águas atrás da platibanda
    b = [(-.49, -.37, .68), (.49, -.37, .68), (.49, .47, .68), (-.49, .47, .68)]; c1, c2 = (-.12, .05, .87), (.12, .05, .87)
    m.face([b[0], b[1], c2, c1], '#b5563a'); m.face([b[2], b[3], c1, c2], '#a34c33'); m._f([b[1], b[2], c2], '#ab5136', False); m._f([b[3], b[0], c1], '#ab5136', False)
    for q in range(1, 12):   # fiadas de telha
        x = -.49 + q * .98 / 12; f = max(0, (abs(x) - .12) / .37)
        m.cano((x, -.37, .68 + .004), (max(-.12, min(.12, x)) if f == 0 else x, .05 - (.05 - (-.37)) * f, .87 - (.87 - .68) * f + .004), .005, '#8f412b', 3)
    # lojas: 3 lojas
    for k, cx in enumerate((-0.30, 0.0, 0.30)):
        loja_aberta(m, cx, 0.24)
        letreiro(m, cx, 0.29, z=0.31, alt=0.075, cor=['#2a4a6a', '#6a2a2a', '#2a6a4a'][k], texto=['PADARIA', 'FARMACIA', 'BAR'][k])
    marquise(m, 0.0, 0.96, z=0.275, cor='#c8c2b0')
    # 5 janelas em arco pleno
    for k in range(5):
        cx = -0.40 + k * 0.20
        m.vao(cx, -0.40, 0.45, 0.10, 0.17, '#3a4a55', moldura='#f0efe8', arco=True, borda=0.012, sai=0.010, divisao='#f0efe8')
        # mancha de chuva
        m.caixa(cx - 0.06, cx + 0.06, -0.404, -0.40, 0.424, 0.436, mistura('#f0efe8', '#555', 0.35))
    # 2 balcõezinhos de ferro
    for cx in (-0.40, 0.0, 0.40):
        m.caixa(cx - 0.08, cx + 0.08, -0.46, -0.40, 0.42, 0.44, '#c8c2b0')
        m.grade((cx - 0.08, -0.46, 0.44), (cx + 0.08, -0.46, 0.44), 0.10, '#222', passo=0.03, r=0.003, canos=2)
        m.grade((cx - 0.08, -0.46, 0.44), (cx - 0.08, -0.40, 0.44), 0.10, '#222', passo=0.03, r=0.003, canos=2)
        m.grade((cx + 0.08, -0.46, 0.44), (cx + 0.08, -0.40, 0.44), 0.10, '#222', passo=0.03, r=0.003, canos=2)
    fios(m, 0.68)
    arara(m, -0.35, -0.45)
    cesto(m, 0.35, -0.45)
    m.salvar('sobrado_b')

# ---------- SOBRADO C ----------
def sobrado_c():
    m = Marco(33)
    cor = '#cf9a6c'
    calçada(m)
    corpo(m, cor, 1.00)
    manchas_laterais(m, cor, 1.00)
    fundos(m, cor, 1.00)
    # faixa vertical central saliente mais alta (torrinha)
    m.caixa(-0.10, 0.10, -0.44, 0.0, 0.0, 1.16, '#e2d6ba')
    # 3 frisos na torrinha
    for z in (1.00, 1.05, 1.10):
        m.caixa(-0.11, 0.11, -0.45, -0.44, z, z + 0.02, '#f0e0c0')
    # quina com janelas em fita de ferro 0.30 x 0.14
    for andar in range(2):
        z = 0.47 + andar * 0.28
        for lado in (-1, 1):
            x0 = 0.13 if lado > 0 else -0.46
            x1 = 0.46 if lado > 0 else -0.13
            m.caixa(x0, x1, -0.42, -0.40, z, z + 0.14, '#3a4a55')
            # caixilhos de ferro
            for k in range(4):
                xx = x0 + (k + 0.5) * (x1 - x0) / 4
                m.caixa(xx - 0.004, xx + 0.004, -0.424, -0.42, z, z + 0.14, '#222')
            m.caixa(x0, x1, -0.424, -0.42, z + 0.06, z + 0.07, '#222')
    # marquise contínua
    marquise(m, 0.0, 0.96, z=0.275, cor='#c8c2b0')
    # lojas: 2 lojas
    loja_aberta(m, -0.26, 0.30)
    loja_aberta(m, 0.26, 0.30)
    letreiro(m, -0.30, 0.36, z=0.31, alt=0.095, cor='#2a4a6a', texto='SAPATOS')
    letreiro(m, 0.30, 0.36, z=0.31, alt=0.095, cor='#6a2a2a', texto='MODAS')
    # laje com caixa d'água azul
    m.caixa(-0.492, 0.492, -0.40, 0.46, 1.00, 1.04, '#c8c2b0', topo='#9c968a')
    m.tronco(-0.30, 0.10, 1.04, 1.20, 0.08, 0.08, '#2a6a9a', 10)
    m.tronco(-0.30, 0.10, 1.20, 1.22, 0.08, 0.06, '#1a4a7a', 10)
    # puxadinho com telha de amianto cinza no terraço
    m.caixa(0.10, 0.46, 0.10, 0.44, 1.04, 1.14, '#b8b8b0')
    m.face([(0.10, 0.10, 1.14), (0.46, 0.10, 1.14), (0.46, 0.44, 1.18), (0.10, 0.44, 1.18)], '#8a8a86')
    # varal de roupa
    m.cano((0.10, 0.20, 1.20), (0.46, 0.20, 1.20), 0.003, '#555')
    for k in range(4):
        xx = 0.14 + k * 0.08
        m.caixa(xx - 0.02, xx + 0.02, 0.19, 0.21, 1.12, 1.20, ['#c8443c', '#f0efe8', '#2f6fb0', '#e8b83a'][k])
    fios(m, 1.00)
    arara(m, -0.30, -0.45)
    caixa_chao(m, 0.30, -0.45)
    m.salvar('sobrado_c')

# ---------- SOBRADO D ----------
def sobrado_d(nome='sobrado_d', loja='REI DO RETALHO', placa='#a8281f', letra='#f0efe8'):
    m = Marco(44)
    cor = '#9ab4bf'
    calçada(m)
    corpo(m, cor, 0.68)
    manchas_laterais(m, cor, 0.68)
    fundos(m, cor, 0.68)
    # letreiro vermelho enorme, de um lado ao outro, por cima das portas
    for cx in (-0.31, 0.0, 0.31): loja_aberta(m, cx, 0.26, z0=0.012, alt=0.26)
    m.caixa(-0.49, 0.49, -0.45, -0.40, 0.275, 0.415, placa); m.caixa(-0.49, 0.49, -0.452, -0.45, 0.275, 0.285, letra)
    letras(m, loja, 0.0, -0.45, 0.305, 0.085, letra, larg_max=.9)
    # 3 janelas de alumínio trocadas no andar de cima com grade
    for k in range(3):
        cx = -0.30 + k * 0.30
        m.vao(cx, -0.40, 0.46, 0.12, 0.15, '#6f8792', moldura='#a0a0a0', borda=0.010, sai=0.008, divisao='#888')
        # grade
        m.grade((cx - 0.07, -0.425, 0.45), (cx + 0.07, -0.425, 0.45), 0.17, '#4a4a48', passo=0.03, r=0.003, canos=2)
        m.grade((cx - 0.07, -0.425, 0.45), (cx - 0.07, -0.40, 0.45), 0.17, '#4a4a48', passo=0.03, r=0.003, canos=2)
        m.grade((cx + 0.07, -0.425, 0.45), (cx + 0.07, -0.40, 0.45), 0.17, '#4a4a48', passo=0.03, r=0.003, canos=2)
    # laje
    m.caixa(-0.492, 0.492, -0.40, 0.46, 0.68, 0.72, '#c8c2b0', topo='#9c968a')
    # 3º piso novo em tijolo aparente
    m.caixa(-0.40, 0.40, -0.30, 0.40, 0.72, 1.00, '#b0623f')
    for k in range(8):
        z = 0.745 + k * 0.032; m.caixa(-0.402, 0.402, -0.302, 0.402, z, z + 0.004, '#c9a58c')
    for x in (-0.40, 0.40):
        for yy in (-0.30, 0.40):
            m.caixa(x - .022, x + .022, yy - .022, yy + .022, 0.72, 1.01, '#a9a49a')
            for q in (-.01, .01): m.cano((x + q, yy, 1.0), (x + q * 1.4, yy, 1.09), .0025, '#6b4a3a', 3)
    m.caixa(-0.43, 0.43, -0.33, 0.43, 1.00, 1.025, '#b5b0a6', topo='#969085')
    # janela do 3º piso
    m.vao(0.0, -0.30, 0.80, 0.14, 0.14, '#3a4a55', moldura='#888', borda=0.010, sai=0.008)
    # antena parabólica
    m.cano((0.20, 0.20, 1.02), (0.20, 0.20, 1.12), 0.004, '#666')
    m.tronco(0.20, 0.20, 1.12, 1.15, 0.02, 0.06, '#d8d8d0', 10)
    fios(m, 0.68)
    arara(m, -0.30, -0.45)
    cesto(m, 0.30, -0.45)
    m.salvar(nome)

# e e f = as mesmas formas com outras lojas, para a rua não repetir letreiro
FAZER = {
    'a': sobrado_a, 'b': sobrado_b, 'c': sobrado_c, 'd': sobrado_d,
    'e': lambda: sobrado_a('sobrado_e', 'BAZAR', 'CALCADOS', '#8a5a1f', '#2f6b4a'),
    'f': lambda: sobrado_d('sobrado_f', 'LOJAO DO POVO', '#1f4f9a', '#ffd84a'),
}
# uso: python sobrados.py e f   (sem letras faz todos; o Blender às vezes cai com muitos seguidos)
for letra in (sys.argv[1:] or FAZER):
    FAZER[letra]()
