from kit_oficina import Casa, mats, volume, varanda, ar_condicionado, caixa_dagua, telha, rua, poste, fio, salvar, pessoa, carro, mota, mesa_plastico, engradados
mats(dict(tijolo='#c98f6c', reboco='#b9b4a8', pintada='#eda593', pintada2='#6f9fbe', laje='#9d978c', concreto='#c9c5bb'))
c = Casa()
rua(c, -45, 34, -10, -1)
B = c.caixa
K = 'cores'
P, A, T, R = 'pintada', 'pintada2', 'tijolo', 'reboco'
def V(x0, x1, ac, frente=None, y0=0, y1=9, piso0=0):
    d = dict(x0=x0, x1=x1, y0=y0, y1=y1, andares=len(ac), acab=ac)
    if frente:
        d['frente'] = frente
    if piso0:
        d['piso0'] = piso0
    return volume(c, d, 0.3)
t = V(7, 14, [P, P, P], frente=[3, 0, 0])
u = V(14, 21, [T, T, T])
V(21, 28, [R, R])
r = V(0, 7, [R, R, T])
a = V(-7, 0, [A, A])
V(-14, -7, [T, T, R])
V(-22, -14, [A, A])
V(-32, -22, [R, R, R])
V(-45, -32, [T, T])
telha(c, 0, 7, 0, 9, r[4], r[4] + 0.6, r[4] + 0.1, mat='amianto')
telha(c, 14, 21, 0, 9, u[4], u[4] + 0.6, u[4] + 0.1, mat='amianto')
caixa_dagua(c, x=10.5, y=5, z=t[4])
caixa_dagua(c, x=-3.5, y=5, z=a[4])
varanda(c, x0=-7, x1=0, y0=0, z=3.0, mat=A)
ar_condicionado(c, x=9, y=0, z=7.2, lado='-y')
ar_condicionado(c, x=16, y=0, z=4.2, lado='-y')
ar_condicionado(c, x=3, y=0, z=4.2, lado='-y')
B(-90, 40, 14, 70, 0, 12, K, (0.27, 0.43, 0.2))
B(-90, 40, 26, 70, 12, 21, K, (0.23, 0.38, 0.18))
L = [T, P, R, A, T]
for i in range(14):
    x = -60 + 7 * i
    V(x, x + 5.5, [L[i % 5]] * (1 + i % 2), y0=15, y1=18, piso0=4)
    V(x + 2, x + 7.5, [L[(i + 2) % 5]] * (1 + (i + 1) % 2), y0=27, y1=30, piso0=7)
B(7.05, 7.2, -0.12, 0, 0.15, 8.8, K, (0.72, 0.7, 0.68))
B(13.8, 13.95, -0.12, 0, 0.15, 8.8, K, (0.72, 0.7, 0.68))
B(10.6, 13.2, -0.06, 0.01, 0.15, 2.55, K, (0.6, 0.62, 0.64))
for n in range(12):
    z = 0.25 + 0.19 * n
    B(10.6, 13.2, -0.08, -0.06, z, z + 0.05, K, (0.42, 0.44, 0.46))
B(10.9, 12.9, -0.1, -0.08, 0.7, 1.7, K, (0.2, 0.6, 0.25))
B(11.3, 12.5, -0.11, -0.1, 0.95, 1.45, K, (0.95, 0.8, 0.15))
for n in range(7):
    x = 14.7 + 0.4 * n
    B(x, x + 0.3, -0.04, 0, 3.5 + 0.1 * (n % 2), 3.9 + 0.12 * (n % 3), K, (0.95, 0.65, 0.1))
    y = 7.8 + 0.34 * n
    B(y, y + 0.26, -0.04, 0, 5.4 + 0.09 * (n % 3), 5.8 + 0.1 * (n % 2), K, (0.35, 0.8, 0.75))
B(7.4, 10.4, -0.08, 0, 2.9, 3.6, K, (0.85, 0.12, 0.1))
B(7.4, 10.4, -0.1, -0.08, 3.05, 3.15, K, (0.98, 0.85, 0.2))
for n in range(6):
    x = 7.4 + 0.5 * n
    d = (0.85, 0.85, 0.82) if n % 2 == 0 else (0.55, 0.58, 0.6)
    c.quad([(x, -1.1, 2.4), (x + 0.5, -1.1, 2.4), (x + 0.5, 0, 2.85), (x, 0, 2.85)], [(0, 0)] * 4, K, d)
engradados(c, 7.5, -0.5, n=6, cor=(0.75, 0.12, 0.1))
engradados(c, 8.4, -0.5, n=4, cor=(0.15, 0.55, 0.25))
B(9, 10.2, -1.4, -0.7, 0.15, 1, K, (0.8, 0.1, 0.1))
mesa_plastico(c, 12, -2, cor=(0.1, 0.25, 0.6), cadeiras=4, gente=2, semente=3)
B(15.2, 16.7, -2.4, -1.4, 0.15, 1.15, K, (0.2, 0.3, 0.25))
B(15.15, 16.75, -2.45, -1.35, 1.15, 1.25, K, (0.1, 0.13, 0.12))
B(14.5, 14.55, -0.6, 0, 8.45, 8.5, K, (0.25, 0.25, 0.26))
B(20.5, 20.55, -0.6, 0, 8.45, 8.5, K, (0.25, 0.25, 0.26))
fio(c, (14.5, -0.6, 8.5), (20.5, -0.6, 8.5), barriga=0.04)
ROUPA = [(0.9, 0.25, 0.5), (0.2, 0.55, 0.65), (0.95, 0.95, 0.9), (0.85, 0.2, 0.2), (0.5, 0.3, 0.7)]
for n in range(5):
    x = 15 + 1.1 * n
    B(x + 0.12, x + 0.58, -0.61, -0.59, 7.75, 8.45, K, ROUPA[n])
    B(x - 0.05, x + 0.12, -0.61, -0.59, 8.2, 8.45, K, ROUPA[n])
    B(x + 0.58, x + 0.75, -0.61, -0.59, 8.2, 8.45, K, ROUPA[n])
p1 = poste(c, x=5.5, y=-1.4, transformador=True)
p2 = poste(c, x=20, y=-1.4)
p3 = poste(c, x=-9, y=-1.4)
p4 = poste(c, x=15, y=-8.4)
for i in range(3):
    fio(c, p1[i], p2[i], grossura=0.04)
    fio(c, p3[i], p1[i], grossura=0.04)
for i in range(3):
    fio(c, p4[i], p1[i], grossura=0.05)
fio(c, p4[0], p2[0], grossura=0.05)
fio(c, p4[2], p2[2], grossura=0.05)
fio(c, (-6.4, -0.9, 3.95), (-0.6, -0.9, 3.95), barriga=0.04)
for n in range(5):
    x = -6.2 + 1.1 * n
    B(x + 0.1, x + 0.6, -0.91, -0.89, 3.3, 3.9, K, ROUPA[4 - n])
fio(c, p1[1], (8, 0, 7), grossura=0.03)
fio(c, p1[1], (3, 0, 5), grossura=0.03)
fio(c, p2[1], (17, 0, 7), grossura=0.03)
pessoa(c, 9.6, -1.8, semente=1)
pessoa(c, 3, -2.2, semente=2)
pessoa(c, -2.2, -2, semente=4)
B(17.6, 18.2, -0.75, -0.25, 0.15, 0.55, K, (0.5, 0.48, 0.45))
pessoa(c, 17.9, -0.5, z=0.15, semente=5, sentado=True)
pessoa(c, 9, -5.5, z=0.02, semente=6)
carro(c, -3, -4.8, cor=(0.12, 0.13, 0.15), semente=1)
mota(c, 3.5, -3.6, cor=(0.75, 0.1, 0.1), semente=2)
ob = c.objeto('rua_suburbio_14')
salvar(ob, 'rua_suburbio_14', cam_loc=(25, -14, 3.0), cam_rot=(93, 0, 42), lente=24, tarde=True)