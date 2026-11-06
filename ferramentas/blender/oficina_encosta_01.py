from kit_oficina import Casa, mats, volume, telha, caixa_dagua, rua, poste, fio, salvar, nuvens, modelo
mats(dict(tijolo='#c4754a', reboco='#3f9a6a', pintada='#e8902f', pintada2='#e8c52f', laje='#9d978c', concreto='#b9b4a8', zinco=True))
c = Casa()
B = c.caixa
K = 'cores'
T, R, P, A = 'tijolo', 'reboco', 'pintada', 'pintada2'
LARG = [5, 4, 6, 4.5, 5.5, 3.5, 6.5]
ALT = [2, 1, 3, 2, 1, 3, 2]
CORES = [P, T, R, A, T]
W = [(-0.5257, 0.8507, 0), (0.5257, 0.8507, 0), (-0.5257, -0.8507, 0), (0.5257, -0.8507, 0), (0, -0.5257, 0.8507), (0, 0.5257, 0.8507), (0, -0.5257, -0.8507), (0, 0.5257, -0.8507), (0.8507, 0, -0.5257), (0.8507, 0, 0.5257), (-0.8507, 0, -0.5257), (-0.8507, 0, 0.5257)]
F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
def copa(cx, cy, cz, r, cor):
    for f in F:
        c.quad([(cx + r * W[n][0], cy + r * W[n][1], cz + r * W[n][2]) for n in f], [(0, 0)] * 3, K, cor)
def arvore(x, y, z, r):
    c.cilindro(x, y, z, 0.18, 2.2, (0.33, 0.22, 0.13))
    copa(x, y, z + 2.8, r, (0.2, 0.42, 0.16))
    copa(x + 0.7 * r, y + 0.2, z + 2.4, 0.7 * r, (0.28, 0.52, 0.2))
    copa(x - 0.7 * r, y - 0.2, z + 2.4, 0.7 * r, (0.16, 0.36, 0.14))
rua(c, -60, 60, -11, -1)
for k in range(7):
    z = 3.0 * k
    if k > 0:
        B(-60, 60, 8 * k, 8 * k + 8, 0, z, K, (0.3, 0.46, 0.2))
        B(-60, 60, 8 * k - 0.1, 8 * k, 0, z, K, (0.62, 0.58, 0.5))
    B(-60, 60, 8 * k, 8 * k + 2, z, z + 0.05, K, (0.6, 0.57, 0.52))
    x = -44 + (k * 3) % 7
    for n in range(17):
        if x > 44:
            break
        w = LARG[(n + k) % 7]
        if (n * 3 + k * 5) % 7 == 0:
            arvore(x + 1.5, 8 * k + 5, z, 1.5)
            x = x + 3
            continue
        a = ALT[(n * 2 + k) % 7]
        cor = CORES[(n + 2 * k) % 5]
        y0 = 8 * k + 2.4
        y1 = y0 + 4.6 + (n % 3) * 0.4
        t = volume(c, dict(x0=x, x1=x + w, y0=y0, y1=y1, andares=a, acab=[cor] * a, piso0=k), 0.3)
        if (n + k) % 3 != 0:
            telha(c, x, x + w, y0, y1, t[4], t[4] + 0.7, t[4] + 0.15, mat='amianto' if n % 2 else 'zinco')
        else:
            caixa_dagua(c, x=x + w / 2, y=(y0 + y1) / 2, z=t[4])
        x = x + w
B(-120, 120, 56, 100, 0, 24, K, (0.26, 0.42, 0.18))
B(-120, 120, 100, 140, 0, 30, K, (0.22, 0.36, 0.17))
B(20, 50, 55.6, 58, 10, 23, K, (0.78, 0.72, 0.6))
for i in range(40):
    arvore(-56 + i * 2.9, 58 + (i * 7) % 20, 24, 1.6 + (i % 3) * 0.5)
p1 = poste(c, x=-10, y=-1.4)
p2 = poste(c, x=8, y=-1.4, transformador=True)
for i in range(3):
    fio(c, p1[i], p2[i], grossura=0.05)
modelo('hatchback', 4, -5, z=0.0, giro=90)
nuvens(c)
ob = c.objeto('encosta_01')
salvar(ob, 'encosta_01', cam_loc=(16, -26, 42), cam_rot=(58, 0, 18), lente=18, tarde=True)