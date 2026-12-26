"""Estação de metrô elevada de Irajá, pela foto referencias/bairros/iraja-2.jpg: pilares grossos de concreto, parede de pastilha cinza com
mosaicos (o casal dançando, as penas), telhado de chapa com a aba inclinada, viaduto que entra no prédio, camelôs de lona azul e frades."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit_marcos import *

m = Marco(semente=42); s = m.sorte; m.passo = 0.35
CONC, CLARO, PAST = '#a8a297', '#c6c0b3', '#b4b9be'

# calçada de cimento, com juntas; por trás, grama
m.caixa(-1.47, 1.47, -1.47, 1.10, 0, .012, '#b9b1a3'); m.caixa(-1.47, 1.47, 1.10, 1.47, 0, .016, '#7f9a45')
for i in range(1, 9): m.caixa(-1.47, 1.47, -1.47 + i * .13, -1.466 + i * .13, .012, .0128, '#a29a8c')
for i in range(1, 12): m.caixa(-1.47 + i * .245, -1.466 + i * .245, -1.47, -.36, .012, .0128, '#a29a8c')

# prédio: x de -1.08 a 1.08, frente em y = -0.34, fundo em 0.98
ZP, ZT = .64, .86   # topo da parede e base do telhado
def mosaico(cx, tipo):
    """desenho em pastilhas (quadradinhos) na parede da frente"""
    u = .0125
    def p(i, j, c): m._f([(cx + i * u, -.343, .05 + j * u), (cx + (i + .86) * u, -.343, .05 + j * u), (cx + (i + .86) * u, -.343, .05 + (j + .86) * u), (cx + i * u, -.343, .05 + (j + .86) * u)], c, False)
    B, V, O, A = '#eceae2', '#a5523f', '#d9a441', '#6f8fb0'
    if tipo == 0:      # a dançarina: saia rendada em losango, blusa, braço levantado; e o par, listrado de vermelho
        for j in range(17):
            w = 9 - abs(j - 7) * .95
            for i in range(-10, 11):
                if abs(i) <= w and ((i + j) % 3 != 0 or abs(i) > w - 1): p(i - 3, j + 2, B if (i * j) % 4 else V)
        for j in range(12):
            for i in range(-2, 3):
                if abs(i) <= 2 - abs(j - 6) * .2 and (i + j) % 2 == 0: p(i - 3 + j // 5, j + 20, B)
        for j in range(11):
            for i in range(-2, 3):
                if abs(i) <= 2.4 - abs(j - 5) * .35: p(i + 1 + j // 3, j + 33, B if (i + j) % 2 else A)
        for j in range(34): p(8 + (j // 9), j + 1, V); p(9 + (j // 9), j + 1, B if j % 3 else V)
        for j in range(4):
            for i in range(4): p(-9 + i, 33 + j, O)
    elif tipo == 1:    # as penas: três ramos com folhas em V
        for r, (x0, alt, c) in enumerate(((-9, 30, B), (0, 40, V), (9, 26, B))):
            for j in range(alt):
                p(x0, j + 1, c)
                if j % 5 == 2 and j > 5:
                    for q in range(1, 5): p(x0 - q, j + 1 + q, c); p(x0 + q, j + 1 + q, c)
    else:              # pastilhas soltas coloridas
        for i in range(-13, 14, 3):
            for j in range(2, 44, 4):
                if s.random() < .55: p(i, j, s.choice([B, V, O, A, '#8b8f94']))
for a, b, c, d in ((-1.08, 1.08, -.34, -.30), (-1.08, 1.08, .94, .98), (-1.08, -1.04, -.30, .94), (1.04, 1.08, -.30, .94)): m.caixa(a, b, c, d, .012, ZP, PAST)
m.caixa(-1.04, 1.04, -.30, .94, .36, .40, '#5b5a57')                      # plataforma (chão) vista pelo vão
X = [-1.03 + i * 2.06 / 5 for i in range(6)]
for x in X:
    for y0, y1 in ((-.42, -.30), (.94, 1.05)): m.caixa(x - .058, x + .058, y0, y1, .012, ZT + .03, CLARO)
    m.caixa(x - .02, x + .02, -.424, -.42, .1, .5, mistura(CLARO, '#8a847a', .5))   # escorrido
for y in (.0, .32, .62):
    for x in (-1.06, 1.06): m.caixa(x - .03, x + .03, y - .05, y + .05, ZP, ZT + .03, CLARO)
for i, t in enumerate((0, 1, None, 0, 1)):
    if t is not None: mosaico((X[i] + X[i + 1]) / 2, t)
m.giro = math.pi / 2
for y in (-.1, .2): m.caixa(y, y + .2, -1.084, -1.08, .3, .36, '#3a3f42')
m.giro = 0

# luz da plataforma e gente à espera
m.peca = 'luz'
for x in (-.8, -.4, 0, .4, .8): m.caixa(x - .12, x + .12, -.2, -.185, ZT - .015, ZT - .005, '#fff4d6', fundo=True)
m.peca = 'solido'

# telhado: aba inclinada de chapa em toda a volta e topo plano; por baixo, treliça avermelhada
fo = [(-1.24, -.60), (1.24, -.60), (1.24, 1.16), (-1.24, 1.16)]; de = [(-1.0, -.30), (1.0, -.30), (1.0, .86), (-1.0, .86)]
za, zb = ZT + .03, ZT + .25
for i in range(4):
    j = (i + 1) % 4; m.face([(*fo[i], za), (*fo[j], za), (*de[j], zb), (*de[i], zb)], '#c3c7c6')
    n = 24 if i % 2 == 0 else 17
    for k in range(n):   # as ondas da chapa
        t = (k + .5) / n; P = Vector((*fo[i], za)).lerp(Vector((*fo[j], za)), t); Q = Vector((*de[i], zb)).lerp(Vector((*de[j], zb)), t)
        m.cano(P + Vector((0, 0, .003)), Q + Vector((0, 0, .003)), .006, '#aab0b0', 3)
m._f([(*p, zb) for p in de], '#b7bcbb', False)
for k in range(13): x = -.96 + k * .16; m.caixa(x - .006, x + .006, -.30, .86, zb, zb + .01, '#a6acac')
m._f([(*p, za) for p in reversed(fo)], '#4a2f2a', False)
for k in range(9): x = -1.12 + k * .28; m.cano((x, -.58, za - .012), (x, 1.14, za - .012), .007, '#7a3d33', 4)
for y in (-.5, -.1, .3, .7, 1.08): m.cano((-1.2, y, za - .022), (1.2, y, za - .022), .007, '#7a3d33', 4)

# viaduto que entra no prédio pelos dois lados, com pilar em T e o metrô parado
for sx in (-1, 1):
    a, b = sorted((sx * 1.06, sx * 1.47))
    m.caixa(a, b, .02, .60, .34, .40, '#9c968b', fundo=True); m.caixa(a, b, .12, .50, .24, .34, CONC, fundo=True)
    for y in (.0, .58): m.caixa(a, b, y, y + .04, .32, .52, CONC, fundo=True); m.caixa(a, b, y - .004, y + .044, .505, .52, CLARO)
    x = sx * 1.30; m.caixa(x - .06, x + .06, .22, .40, .012, .20, CLARO); m.caixa(x - .07, x + .07, .10, .52, .20, .24, CLARO, fundo=True)
    for y in (.13, .19, .39, .45): m.caixa(a, b, y - .004, y + .004, .405, .412, '#7d7f80')
def trem(x0, x1, y0, y1):
    z = .415; m.caixa(x0, x1, y0, y1, z, z + .155, '#c9cdcf', topo='#a9aeb0', fundo=True)
    for y, d in ((y0, -1), (y1, 1)):
        f = lambda a, b, c, e, cor, g=.002: m.caixa(a, b, *sorted((y, y + d * g)), c, e, cor)
        f(x0, x1, z + .045, z + .06, '#e07b1f'); f(x0, x1, z + .062, z + .068, '#2a62b8')
        k = x0 + .05
        while k < x1 - .06: f(k, k + .05, z + .08, z + .125, '#22303a', .003); f(k + .062, k + .096, z + .01, z + .135, '#9ea5a8', .004); k += .115
    for x, d in ((x0, -1), (x1, 1)):
        a = sorted((x, x + d * .012)); m.caixa(*a, y0 + .012, y1 - .012, z + .02, z + .14, '#e7e4da'); a = sorted((x, x + d * .015)); m.caixa(*a, y0 + .03, y1 - .03, z + .07, z + .125, '#1d272e')
        m.peca = 'luz'; a = sorted((x, x + d * .016))
        for q in (y0 + .025, y1 - .037): m.caixa(*a, q, q + .012, z + .035, z + .047, '#fff6d8')
        m.peca = 'solido'
trem(-1.44, .55, .10, .22); trem(-.40, 1.44, .36, .48)

# entrada (3º vão): porta escura com luz, rampa de concreto com corrimão azulado e a placa branca do metrô
c = (X[2] + X[3]) / 2
m.caixa(c - .13, c + .13, -.352, -.34, .05, .34, '#8d887e'); m.caixa(c - .11, c + .11, -.356, -.35, .05, .32, '#1c1e20')
m.peca = 'luz'; m.caixa(c - .10, c + .10, -.36, -.355, .295, .31, '#fff2c8'); m.peca = 'solido'
m.caixa(c - .17, c + .17, -.50, -.342, .012, .05, CONC); m.caixa(c - .17, c + .17, -.55, -.50, .012, .031, CONC)
r0, r1 = c + .17, c + .86   # rampa ao longo da fachada
m.prisma_frente([(r0, .012), (r1, .012), (r0, .05)], -.50, -.426, CONC)
for y in (-.50,): m.grade((r0, y, .05), (r1, y, .014), .055, '#6f8798', passo=.05, canos=3)
m.grade((c - .17, -.50, .05), (c - .17, -.36, .05), .055, '#6f8798', canos=3)
for cx in (c, (X[3] + X[4]) / 2 + .02):
    z = .42 if cx == c else .47
    m.caixa(cx - .15, cx + .15, -.372, -.34, z, z + .085, '#eeeeea'); m.caixa(cx - .14, cx - .075, -.376, -.372, z + .01, z + .075, '#22324a')
    letras(m, 'M', cx - .1075, -.376, z + .022, .04, '#ffffff'); letras(m, 'IRAJA', cx + .035, -.372, z + .022, .042, '#22324a')

# rua: frades brancos, postes de 4 lâmpadas, placa verde, camelôs de lona azul, banca, árvores, gente
for i in range(15): x = -1.38 + i * .197; m.tronco(x, -1.40, .012, .05, .016, .015, '#efeee8', 7); m.cupula(x, -1.40, .05, .015, '#efeee8', lados=7, aneis=2)
for x in (-1.15, -.35, .45, 1.2):
    m.cano((x, -.80, .012), (x, -.80, .40), .006, '#c9cbc6'); m.cano((x - .05, -.80, .40), (x + .05, -.80, .40), .004, '#c9cbc6'); m.cano((x, -.85, .40), (x, -.75, .40), .004, '#c9cbc6')
    m.peca = 'luz'
    for dx, dy in ((-.05, 0), (.05, 0), (0, -.05), (0, .05)): m.caixa(x + dx - .013, x + dx + .013, -.80 + dy - .013, -.80 + dy + .013, .392, .402, '#fff6dd', fundo=True)
    m.peca = 'solido'
for x in (-.93, -.75): m.cano((x, -1.30, .012), (x, -1.30, .30), .005, '#2f7a52')
m.caixa(-.98, -.70, -1.31, -1.30, .21, .31, '#1f8a5a')
for z, t in ((.28, 'V CARVALHO'), (.25, 'MADUREIRA'), (.22, 'PAVUNA')): letras(m, t, -.84, -1.31, z, .017, '#ffffff', larg_max=.22)
def camelo(x, y, cor):
    z = .09; m.caixa(x - .06, x + .06, y - .025, y + .025, .06, .068, '#8a7a5c', fundo=True)
    for a in (-.055, .055):
        for b in (-.02, .02): m.cano((x + a, y + b, .012), (x + a, y + b, .06), .002, '#6b6b68', 3)
    for k in range(7): a = x - .054 + k * .016; m.caixa(a, a + .012, y - .02, y + .018, .068, .068 + s.uniform(.012, .035), s.choice(['#c8443c', '#e8b83a', '#3c8a57', '#f0efe8', '#d97a9b', '#d9822b']))
    # lona presa por 4 cantos, cada um numa altura (torta, como na foto)
    q = [(x - .095, y - .075, s.uniform(.125, .15)), (x + .095, y - .075, s.uniform(.115, .15)), (x + .09, y + .07, s.uniform(.155, .18)), (x - .09, y + .07, s.uniform(.155, .18))]; t = (x + s.uniform(-.02, .02), y, .195)
    for i in range(4): m._f([q[i], q[(i + 1) % 4], t], cor if i % 2 else mistura(cor, '#ffffff', .12), False); m._f([t, q[(i + 1) % 4], q[i]], mistura(cor, '#000000', .3), False)
    for a, b, h in q: m.cano((a * .97 + x * .03, b, .012), (a, b, h), .0025, '#8b8b86', 3)
    m.pessoa(x + s.uniform(-.03, .03), y + .05, .012); m.pessoa(x + s.uniform(-.07, .07), y - .06, .012)
for x, y in ((-1.28, -.66), (-1.02, -.70), (-.62, -.62), (-.36, -.66), (.74, -.70), (1.0, -.64), (1.27, -.68), (.12, -1.12), (.40, -1.16)): camelo(x, y, '#2f6fc0' if s.random() < .8 else s.choice(['#d8b23a', '#c9443a']))
m.caixa(1.05, 1.25, -1.20, -1.08, .012, .15, '#2f6b4a'); m.caixa(1.03, 1.27, -1.23, -1.06, .15, .165, '#24563b', fundo=True)
for k in range(15): a = 1.06 + (k % 5) * .037; z = .03 + (k // 5) * .037; m.caixa(a, a + .03, -1.204, -1.20, z, z + .03, s.choice(['#c8443c', '#e8b83a', '#2f6fb0', '#f0efe8', '#d97a9b']))
for x, y in ((-1.32, -1.15), (-.45, -1.20), (.72, -1.18)): m.arvore(x, y, .012, r=.12, h=.17)
for x in (-1.1, 0, 1.0): m.arvore(x, 1.28, .016, r=.13)
for k in range(8): x = -.45 + k * .05; m.cano((x, 1.06, .012), (x, 1.06, .06), .003, '#8b8f92', 3); m.cano((x, 1.06, .06), (x + .03, 1.06, .06), .003, '#8b8f92', 3)
for i in range(44):
    x, y = s.uniform(-1.4, 1.4), s.choice([s.uniform(-1.34, -1.24), s.uniform(-1.02, -.86), s.uniform(-.60, -.54)]); m.pessoa(x, y, .012)
for i in range(12): m.pessoa(s.uniform(-.95, .95), -.25, .40)
m.salvar('metro_iraja')
