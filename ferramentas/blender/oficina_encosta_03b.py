from kit_oficina import Casa, mats, volume, telha, mureta, varanda, escada_externa, rua, poste, fio, salvar, modelo
mats(dict(tijolo='#c4693e', reboco='#aaa69c', pintada='#e8730f', pintada2='#f0c000', laje='#9d978c', concreto='#a9a59c', zinco=True))
c = Casa()
B = c.caixa
K = 'cores'
T, R, P, A = 'tijolo', 'reboco', 'pintada', 'pintada2'
CORES = [T, P, T, R, A, T, 'verde', P, T, R, 'azul', A]
PLANA = {'verde': (0.13, 0.55, 0.33), 'azul': (0.2, 0.42, 0.68)}
LARG = [7, 5, 8, 6, 9, 5.5, 7.5]
ALT = [2, 3, 1, 2, 4, 2, 3, 1]
DESV = [0.0, 1.1, -0.8, 0.5, -1.2, 0.9, -0.3]
CAIXAS = [(0.1, 0.3, 0.7), (0.55, 0.55, 0.55), (0.08, 0.08, 0.09)]
a0, b0 = 0.5257, 0.8507
W = [(-a0,b0,0),(a0,b0,0),(-a0,-b0,0),(a0,-b0,0),(0,-a0,b0),(0,a0,b0),(0,-a0,-b0),(0,a0,-b0),(b0,0,-a0),(b0,0,a0),(-b0,0,-a0),(-b0,0,a0)]
F = [(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
def onda(t):
    f = t % 2.0
    g = f if f < 1 else 2 - f
    return g * g * (3 - 2 * g)
def alt(x, y):
    if y <= 0:
        return 0.02
    d = y / 12 if y < 12 else 1
    b = 0.66 * y if y < 72 else 47.5 + (y - 72) * 0.09
    return 0.02 + d * (b + 3 * onda(x / 23 + y / 37) + 0.6 * onda(x / 11 - y / 17))
def chao(x0, x1, y0, y1):
    n = onda(x0 / 19 + y0 / 23) * 0.6 + onda(x0 / 41 - y0 / 29) * 0.4
    cor = (0.2, 0.36, 0.38) if y0 > 120 else (0.14 + 0.14 * n, 0.34 + 0.16 * n, 0.14 + 0.06 * n)
    if y0 < 72 and x0 > -60 and x0 < 60 and n > 0.45:
        cor = (0.5 + 0.1 * n, 0.4 + 0.07 * n, 0.28)
    c.quad([(x0, y0, alt(x0, y0)), (x1, y0, alt(x1, y0)), (x1, y1, alt(x1, y1)), (x0, y1, alt(x0, y1))], [(0, 0)] * 4, K, cor)
for i in range(50):
    for j in range(32):
        chao(-100 + 4 * i, -96 + 4 * i, -1 + 4 * j, 3 + 4 * j)
for i in range(54):
    for j in range(21):
        x0, y0 = -324 + 12 * i, -1 + 12 * j
        if not (x0 >= -96 and x0 + 12 <= 96 and y0 + 12 <= 127):
            chao(x0, x0 + 12, y0, y0 + 12)
B(-320, 320, -90, -11, 0, 0.03, K, (0.42, 0.4, 0.37), faces=('cima',))
rua(c, -120, 120, -11, -1)
def rocha(xa, xb, y, h):
    def r(p, t):
        return 0 if t == 0 else h * t / 3 * (0.8 + 0.2 * onda(p / 5 + t))
    for i in range(int((xb - xa) / 3)):
        p, q = xa + 3 * i, xa + 3 * i + 3
        for t in range(3):
            s = 0.84 + 0.16 * onda(p / 4 + t)
            za, zb = alt(p, y) - 2, alt(q, y) - 2
            yp, yq = y + 1.5 * onda(p / 4), y + 1.5 * onda(q / 4)
            c.quad([(p, yp + r(p, t) * 0.4, za + r(p, t)), (q, yq + r(q, t) * 0.4, zb + r(q, t)), (q, yq + r(q, t + 1) * 0.4, zb + r(q, t + 1)), (p, yp + r(p, t + 1) * 0.4, za + r(p, t + 1))], [(0, 0)] * 4, K, (0.8 * s, 0.75 * s, 0.67 * s))
rocha(40, 96, 52, 18)
rocha(-92, -50, 44, 14)
rocha(-18, 26, 76, 13)
def copa(cx, cy, cz, r, cor):
    for f in F:
        c.quad([(cx + r * W[n][0], cy + r * W[n][1], cz + r * W[n][2]) for n in f], [(0, 0)] * 3, K, cor)
def arvore(x, y, r):
    z = alt(x, y) - 0.2
    c.cilindro(x, y, z, 0.2, 2.4, (0.33, 0.22, 0.13))
    copa(x, y, z + 3, r, (0.14, 0.42, 0.14))
    copa(x + 0.7 * r, y + 0.3, z + 2.5, 0.7 * r, (0.24, 0.55, 0.18))
def plana(x0, x1, y0, y1, z, a, cor, sem):
    t = z + 3 * a
    B(x0, x1, y0, y1, z, t, K, cor)
    for f in range(a):
        for q in range(2 + sem % 2):
            xj = x0 + (x1 - x0) * (0.14 + 0.32 * q)
            lg = 0.9 + 0.4 * ((sem + q) % 3)
            B(xj, xj + lg, y0 - 0.03, y0, z + 3 * f + 1 + 0.2 * (q % 2), z + 3 * f + 2.2, K, (0.06, 0.08, 0.1))
    return (x0, x1, y0, y1, t)
for k in range(10):
    yk = 1.5 + 7.2 * k
    meia = 56 - 3 * k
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
        y1 = y0 + 5.5 + (n % 3) * 0.4
        z = alt(x + w / 2, (y0 + y1) / 2) - 0.2
        a = ALT[(n * 2 + k) % 8]
        a = 2 if k >= 6 and a > 2 else a
        s = (n * 7 + k * 3) % 10
        cor = CORES[(n * 5 + k * 7) % 12]
        B(x, x + w, y0, y1, z - 6, z, K, (0.5, 0.38, 0.3), faces=('-y', '+x', '-x'))
        if cor in PLANA:
            t = plana(x, x + w, y0, y1, z, a, PLANA[cor], m)
        else:
            t = volume(c, dict(x0=x, x1=x + w, y0=y0, y1=y1, andares=a, acab=[cor] * a, piso0=z / 3.0, frente=[3 if f == 0 and s % 2 else (n + 2 * f + k) % 3 for f in range(a)]), 0.3)
            if a >= 2 and m % 5 == 1:
                varanda(c, x + 0.3, x + w - 0.3, y0, z + 3, mat=cor)
        if s < 5:
            telha(c, x, x + w, y0, y1, t[4], t[4] + 0.8, t[4] + 0.15, mat='zinco' if (n + k) % 10 < 3 else 'amianto', cai='+y' if n % 2 else '-y')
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
modelo('adulta', -6, -2.2, z=0.15, giro=30)
modelo('jovem', 7, -2, z=0.15, giro=-40)
modelo('moto', 3, -3.6, z=0.0, giro=90)
modelo('hatchback', -8, -4.6, z=0.0, giro=90)
ob = c.objeto('encosta_03b')
salvar(ob, 'encosta_03b', cam_loc=(15, -48, 52), cam_rot=(70, 0, 15), lente=18, tarde=True)