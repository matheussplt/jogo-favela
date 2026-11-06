from kit_oficina import Casa, mats, volume, telha, mureta, rua, poste, fio, salvar, nuvens, modelo
mats(dict(tijolo='#c4693e', reboco='#1f9a55', pintada='#e8730f', pintada2='#f0c000', laje='#9d978c', concreto='#a9a59c', zinco=True))
c = Casa()
B = c.caixa
K = 'cores'
T, R, P, A, G = 'tijolo', 'reboco', 'pintada', 'pintada2', 'concreto'
CORES = [T, P, A, T, R, G, 'azul', P, T, A, R, 'azul']
LARG = [7, 5, 8, 6, 9, 5.5, 7.5]
ALT = [2, 3, 1, 2, 4, 2, 3, 1]
DESV = [0.0, 1.1, -0.8, 0.5, -1.2, 0.9, -0.3]
CAIXAS = [(0.1, 0.3, 0.7), (0.55, 0.55, 0.55), (0.08, 0.08, 0.09)]
W = [(-0.5257, 0.8507, 0), (0.5257, 0.8507, 0), (-0.5257, -0.8507, 0), (0.5257, -0.8507, 0), (0, -0.5257, 0.8507), (0, 0.5257, 0.8507), (0, -0.5257, -0.8507), (0, 0.5257, -0.8507), (0.8507, 0, -0.5257), (0.8507, 0, 0.5257), (-0.8507, 0, -0.5257), (-0.8507, 0, 0.5257)]
F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
def onda(t):
    f = t % 2.0
    g = f if f < 1 else 2 - f
    return g * g * (3 - 2 * g)
def alt(x, y):
    if y <= 0:
        return 0.02
    d = y / 12 if y < 12 else 1
    b = 0.33 * y if y < 62 else 20.5 + (y - 62) * 0.08
    return 0.02 + d * (b + 3.2 * onda(x / 23 + y / 37) + 1.4 * onda(x / 11 - y / 17))
def cor_chao(x, y, h):
    n = onda(x / 7 + y / 11) + onda(x / 13 - y / 5)
    if y > 110:
        return (0.2, 0.36, 0.36)
    if y > 62:
        return (0.16, 0.38, 0.17) if n < 1.5 else (0.24, 0.45, 0.2)
    if n > 1.72:
        return (0.48, 0.47, 0.44)
    if x > -58 and x < 58 and n > 0.8:
        return (0.55, 0.43, 0.29)
    return (0.3, 0.47, 0.2)
for i in range(80):
    for j in range(40):
        x0, x1, y0, y1 = -320 + 8 * i, -312 + 8 * i, -1 + 6 * j, 5 + 6 * j
        c.quad([(x0, y0, alt(x0, y0)), (x1, y0, alt(x1, y0)), (x1, y1, alt(x1, y1)), (x0, y1, alt(x0, y1))], [(0, 0)] * 4, K, cor_chao(x0, y0, 0))
B(-320, 320, -90, -11, 0, 0.03, K, (0.42, 0.4, 0.37), faces=('cima',))
rua(c, -120, 120, -11, -1)
def copa(cx, cy, cz, r, cor):
    for f in F:
        c.quad([(cx + r * W[n][0], cy + r * W[n][1], cz + r * W[n][2]) for n in f], [(0, 0)] * 3, K, cor)
def arvore(x, y, r):
    z = alt(x, y) - 0.2
    c.cilindro(x, y, z, 0.2, 2.4, (0.33, 0.22, 0.13))
    copa(x, y, z + 3, r, (0.14, 0.42, 0.14))
    copa(x + 0.7 * r, y + 0.3, z + 2.5, 0.7 * r, (0.24, 0.55, 0.18))
    copa(x - 0.7 * r, y - 0.3, z + 2.5, 0.7 * r, (0.1, 0.34, 0.13))
def azul(x0, x1, y0, y1, z, a):
    t = z + 3 * a
    B(x0, x1, y0, y1, z, t, K, (0.12, 0.42, 0.78))
    for f in range(a):
        for q in range(2):
            xj = x0 + (x1 - x0) * (0.2 + 0.45 * q)
            B(xj, xj + 1.1, y0 - 0.03, y0, z + 3 * f + 1.1, z + 3 * f + 2.2, K, (0.06, 0.08, 0.1))
    B(x0 - 0.05, x1 + 0.05, y0 - 0.05, y1 + 0.05, t, t + 0.12, K, (0.6, 0.58, 0.54))
    return (x0, x1, y0, y1, t)
for k in range(9):
    yk = 1.5 + 7.2 * k
    meia = 56 - 3.5 * k
    x = -meia + (k * 5) % 7
    for n in range(24):
        if x > meia:
            break
        m = n * 3 + k * 5
        w = LARG[(n + 2 * k) % 7]
        if m % 11 == 0:
            arvore(x + 1.8, yk + 3, 1.9)
            x = x + 3.6
            continue
        y0 = yk + DESV[m % 7]
        y1 = y0 + 6.2 + (n % 3) * 0.5
        z = alt(x, y0)
        for v in (alt(x + w, y0), alt(x, y1), alt(x + w, y1)):
            z = v if v < z else z
        z = z - 0.25
        a = ALT[(n * 2 + k) % 8]
        a = 2 if k >= 6 and a > 2 else a
        cor = CORES[(n * 5 + k * 7) % 12]
        if cor == 'azul':
            t = azul(x, x + w, y0, y1, z, a)
        else:
            t = volume(c, dict(x0=x, x1=x + w, y0=y0, y1=y1, andares=a, acab=[cor] * a, piso0=z / 3.0), 0.3)
        s = (n * 7 + k * 3) % 10
        if s < 7:
            telha(c, x, x + w, y0, y1, t[4], t[4] + 0.8, t[4] + 0.15, mat='amianto' if s % 2 else 'zinco')
        else:
            mureta(c, x, x + w, y0, y1, t[4], altura=0.6, mat='concreto')
        if s == 7 or s == 9 or s == 1:
            c.cilindro(x + w * 0.6, (y0 + y1) / 2, t[4] + 0.7 if s == 1 else t[4], 0.55, 0.85, CAIXAS[(n + k) % 3])
        x = x + w + (1.3 if m % 5 == 0 else 0)
for i in range(70):
    x = -150 + 4.3 * i
    y = 66 + (i * 13) % 70
    arvore(x, y, 2.4 + (i % 3) * 0.7)
for i in range(10):
    x = -70 + 16 * i
    y = 58 + (i * 7) % 9
    copa(x, y, alt(x, y) + 0.3, 1.8 + i % 3, (0.5, 0.49, 0.46))
p1 = poste(c, x=-20, y=-1.4)
p2 = poste(c, x=0, y=-1.4, transformador=True)
p3 = poste(c, x=20, y=-1.4)
for i in range(3):
    fio(c, p1[i], p2[i], grossura=0.05)
    fio(c, p2[i], p3[i], grossura=0.05)
modelo('adulta', -6, -2.2, z=0.15, giro=30)
modelo('jovem', 7, -2, z=0.15, giro=-40)
modelo('trabalhador', 15, -2.3, z=0.15, giro=90)
modelo('comerciante', -13, -1.8, z=0.15, giro=0)
modelo('moto', 3, -3.6, z=0.0, giro=90)
modelo('hatchback', -8, -4.6, z=0.0, giro=90)
nuvens(c)
ob = c.objeto('encosta_02')
salvar(ob, 'encosta_02', cam_loc=(14, -33, 32), cam_rot=(70, 0, 15), lente=18, tarde=True)