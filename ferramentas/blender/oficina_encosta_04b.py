from kit_oficina import terreno, Casa, mats, volume, telha, mureta, varanda, escada_externa, rua, poste, fio, salvar, modelo
mats(dict(tijolo='#c4693e', reboco='#aaa69c', pintada='#e8730f', pintada2='#f0c000', laje='#9d978c', concreto='#a9a59c', zinco=True))
c = Casa()
B = c.caixa
K = 'cores'
T, R, P, A = 'tijolo', 'reboco', 'pintada', 'pintada2'
CORES = [T, P, T, R, A, T, 'verde', P, T, R, 'azul', A]
PLANA = {'verde': (0.13, 0.55, 0.33), 'azul': (0.2, 0.42, 0.68)}
LARG = [4, 3, 5, 3.5, 4.5, 3, 5]
ALT = [2, 3, 1, 2, 1, 3, 2, 1]
DESV = [0.0, 1.1, -0.8, 0.5, -1.2, 0.9, -0.3]
CAIXAS = [(0.1, 0.3, 0.7), (0.55, 0.55, 0.55), (0.08, 0.08, 0.09)]
a0, b0 = 0.5257, 0.8507
W = [(-a0,b0,0),(a0,b0,0),(-a0,-b0,0),(a0,-b0,0),(0,-a0,b0),(0,a0,b0),(0,-a0,-b0),(0,a0,-b0),(b0,0,-a0),(b0,0,a0),(-b0,0,-a0),(-b0,0,a0)]
F = [(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
def onda(t):
    f = t % 2.0
    g = f if f < 1 else 2 - f
    return g * g * (3 - 2 * g)
def liso(t):
    t = 0 if t < 0 else (1 if t > 1 else t)
    return t * t * (3 - 2 * t)
def alt(x, y):
    if y <= 0:
        return 0.02
    b = 0.36 * y if y < 72 else 26 + (y - 72) * 0.04
    p = liso(y / 25) * (12 * liso((x - 58) / 6) + 10 * liso((-48 - x) / 6))
    z = liso((y - 150) / 25) * (6 + 6 * onda(x / 70)) + liso((y - 220) / 25) * (4 + 6 * onda(x / 90 + 0.7)) + liso((y - 280) / 25) * (3 + 5 * onda(x / 110 + 0.3))
    return 0.02 + liso(y / 12) * (b + 3 * onda(x / 23 + y / 37) + 0.6 * onda(x / 11 - y / 17)) + p + z
terreno(c, alt, -90, 90, -1, 90, passo=1.5)
terreno(c, alt, -400, -90, -1, 90, passo=3.0)
terreno(c, alt, 90, 400, -1, 90, passo=3.0)
terreno(c, alt, -400, 400, 90, 320, passo=3.0)
terreno(c, alt, -400, 400, -90, -11, passo=3.0)
rua(c, -120, 120, -11, -1)
def copa(cx, cy, cz, r, cor):
    for f in F:
        c.quad([(cx + r * W[n][0], cy + r * W[n][1], cz + r * W[n][2]) for n in f], [(0, 0)] * 3, K, cor)
def arvore(x, y, r):
    z = alt(x, y) - 0.2
    c.cilindro(x, y, z, 0.2, 5, (0.33, 0.22, 0.13))
    copa(x, y, z + 6, r, (0.14, 0.42, 0.14))
    copa(x + 0.7 * r, y + 0.3, z + 5, 0.7 * r, (0.24, 0.55, 0.18))
def plana(x0, x1, y0, y1, z, a, cor, sem):
    t = z + 3 * a
    B(x0, x1, y0, y1, z, t, K, cor)
    for f in range(a):
        for q in range(2 + sem % 2):
            xj = x0 + (x1 - x0) * (0.14 + 0.32 * q)
            lg = 0.9 + 0.4 * ((sem + q) % 3)
            B(xj, xj + lg, y0 - 0.03, y0, z + 3 * f + 1 + 0.2 * (q % 2), z + 3 * f + 2.2, K, (0.06, 0.08, 0.1))
    return (x0, x1, y0, y1, t)
for k in range(13):
    yk = 1.5 + 5.2 * k
    meia = 50 - 1.5 * k
    x = -meia - 3 + (k * 5) % 7
    for n in range(40):
        if x > meia:
            break
        m = n * 3 + k * 5
        w = LARG[(n + 2 * k) % 7]
        if m % 13 == 0:
            arvore(x + 1.8, yk + 2, 2.2)
            x = x + 3.6
            continue
        y0 = yk + DESV[m % 7]
        y1 = y0 + 4 + (n % 3) * 0.4
        z = alt(x + w / 2, (y0 + y1) / 2) - 0.2
        a = ALT[(n * 2 + k) % 8]
        a = 2 if k >= 6 and a > 2 else a
        s = (n * 7 + k * 3) % 10
        cor = CORES[(n * 5 + k * 7) % 12]
        B(x, x + w, y0, y1, z - 6, z, K, (0.5, 0.38, 0.3), faces=('-y', '+x', '-x'))
        if cor in PLANA:
            t = plana(x, x + w, y0, y1, z, a, PLANA[cor], m)
        else:
            t = volume(c, dict(x0=x, x1=x + w, y0=y0, y1=y1, andares=a, acab=[cor] * a, piso0=z / 3.0, frente=[3 if f == 0 and s % 2 else (n + 2 * f + k) % 3 for f in range(a)], lado=[(n + f) % 3 for f in range(a)]), 0.3)
            if a >= 2 and m % 5 == 1:
                varanda(c, x + 0.3, x + w - 0.3, y0, z + 3, mat=cor)
        if s < 5:
            telha(c, x, x + w, y0, y1, t[4], t[4] + 0.8, t[4] + 0.15, mat='zinco' if (n + k) % 10 < 3 else 'amianto', cai='+y' if n % 2 else '-y', ondas=0.08)
        else:
            mureta(c, x, x + w, y0, y1, t[4], altura=0.6, mat='concreto')
            if s < 8:
                c.cilindro(x + w * 0.6, (y0 + y1) / 2, t[4], 0.55, 0.85, CAIXAS[(n + k) % 3])
        if m % 5 == 0 and a >= 2:
            escada_externa(c, x + w + 0.1, x + w + 1.2, y0, y1 - 0.5, z + 3, degraus=12, z_base=z)
        x = x + w + (1.3 if m % 5 == 0 else 0)
for i in range(70):
    arvore(-150 + 4.3 * i, 76 + (i * 13) % 60, 2.4 + (i % 3) * 0.7)
p1 = poste(c, x=-20, y=-1.4)
p2 = poste(c, x=0, y=-1.4, transformador=True)
for i in range(3):
    fio(c, p1[i], p2[i], grossura=0.05)
FOLHAS = [(3, 0), (2, 2), (0, 3), (-2, 2), (-3, 0), (-2, -2), (0, -3), (2, -2)]
def palma(x, y, h):
    c.cilindro(x, y, 0.02, 0.28, h, (0.36, 0.28, 0.2))
    for d in FOLHAS:
        c.quad([(x - 0.3, y - 0.3, h), (x + 0.3, y + 0.3, h), (x + d[0] + 0.3, y + d[1] + 0.3, h - 1.2), (x + d[0] - 0.3, y + d[1] - 0.3, h - 1.2)], [(0, 0)] * 4, K, (0.14, 0.42, 0.16))
palma(16, -12.5, 13)
palma(26, -13, 11)
for n in range(7):
    x = -10 + 5 * n
    volume(c, dict(x0=x, x1=x + 4.5, y0=-22, y1=-15, andares=1 + n % 2, acab=[CORES[n]] * 2 if CORES[n] not in PLANA else [T, T]), 0.3)
modelo('adulta', -6, -2.2, z=0.15, giro=30)
modelo('jovem', 7, -2, z=0.15, giro=-40)
modelo('moto', 3, -3.6, z=0.0, giro=90)
modelo('hatchback', -8, -4.6, z=0.0, giro=90)
ob = c.objeto('encosta_04b')
salvar(ob, 'encosta_04b', cam_loc=(38, -30, 14), cam_rot=(82, 0, 30), lente=18, tarde=True)