from kit_oficina import Casa, mats, volume, varanda, ar_condicionado, caixa_dagua, varal, telha, rua, poste, fio, salvar

# Set materials with exact colors from the specification
mats(dict(tijolo='#d9c0b0', reboco='#c9c0ae', pintada='#e8a79c', pintada2='#e0b95f', laje='#9d978c', concreto='#c9c5bb'))

# Create Casa instance (after mats() so slots include all materials)
c = Casa()

# V function wrapper as specified: V(x0, x1, y0, y1, ac, frente=None, piso0=0)
def V(x0, x1, y0, y1, ac, frente=None, piso0=0):
    d = dict(x0=x0, x1=x1, y0=y0, y1=y1, andares=len(ac), acab=ac)
    if frente:
        d['frente'] = frente
    if piso0:
        d['piso0'] = piso0
    return volume(c, d, 0.3)

# Street with colored asphalt
rua(c, -60, 16, -10, -1)

# First volume + varanda
V(-7, 0, 0, 9, ['pintada', 'pintada'])
varanda(c, x0=-7, x1=0, y0=0, z=3.0, mat='pintada')

# Air conditioning units
ar_condicionado(c, x=-1.2, y=0, z=4.0, lado='-y')
ar_condicionado(c, x=-5.5, y=0, z=4.0, lado='-y')

# t2 volume (tijolo)
t2 = V(0, 7, 0, 9, ['tijolo', 'tijolo'])
caixa_dagua(c, x=3.5, y=4.5, z=t2[4])
varal(c, 1, 6, 7, t2[4])

# t3 volume (reboco) with frente=[3, 0]
t3 = V(7, 14, 0, 9, ['reboco', 'reboco'], frente=[3, 0])
telha(c, 7, 14, 0, 9, t3[4], t3[4] + 0.6, t3[4] + 0.1, mat='amianto')

# Porta de aço: B = c.caixa
B = c.caixa
# Main door
B(8, 10.6, -0.06, 0.01, 0.15, 2.55, 'cores', (0.6, 0.62, 0.64))
# Door panels - horizontal rows
for k in range(12):
    z = 0.25 + 0.19*k
    B(8, 10.6, -0.08, -0.06, z, z + 0.05, 'cores', (0.42, 0.44, 0.46))
# Door frame/trim
B(7.9, 10.7, -0.2, 0.01, 2.55, 2.8, 'cores', (0.5, 0.52, 0.54))

# Toldo (awning) - exact loop from specification
for k in range(10):
    x0 = 1 + 0.5*k
    x1 = x0 + 0.5
    # k par -> (0.75, 0.12, 0.1), k impar -> (0.92, 0.88, 0.75)
    cor = (0.75, 0.12, 0.1) if k % 2 == 0 else (0.92, 0.88, 0.75)
    c.quad([(x0, -1, 2.5), (x1, -1, 2.5), (x1, 0, 2.9), (x0, 0, 2.9)],
           [(0, 0)]*4, 'cores', cor)

# Placa lisa (smooth panel)
B(1, 6, -0.08, 0, 2.95, 3.5, 'cores', (0.1, 0.45, 0.55))

# Postes and fios
p1 = poste(c, x=-3.5, y=-1.4, transformador=True)
p2 = poste(c, x=3.5, y=-1.4)
p3 = poste(c, x=-14, y=-1.4)
# Wires between postes
for i in range(3):
    fio(c, p1[i], p2[i])
    fio(c, p3[i], p1[i])
# Wires from postes to house facades
for p in (p1, p2):
    for q in ((-3.5, 0, 5.0), (3.5, 0, 5.0)):
        fio(c, p[1], q)

# Fileira colada (row of houses) using V function
# From original: P='pintada', A='pintada2', T='tijolo', R='reboco'
V(-11, -7, 0, 9, ['pintada2', 'pintada2', 'reboco'])  # A, A, R
V(-16, -11, 0, 9, ['pintada', 'pintada'])            # P, P
V(-20, -16, 0, 9, ['reboco', 'reboco', 'tijolo'])    # R, R, T
V(-25, -20, 0, 9, ['tijolo'])                          # T
V(-30, -25, 0, 9, ['pintada2', 'pintada2'])           # A, A
V(-45, -30, 0, 9, ['reboco', 'reboco'])                # R, R
V(-60, -45, 0, 9, ['tijolo', 'tijolo', 'tijolo'])     # T, T, T

# Morro (hill) in the distance using B = c.caixa
B(-75, 25, 14, 60, 0, 6, 'cores', (0.28, 0.42, 0.2))
B(-70, 15, 24, 60, 6, 14, 'cores', (0.25, 0.38, 0.18))
B(-60, 5, 36, 60, 14, 24, 'cores', (0.22, 0.34, 0.16))

# Column of houses L = [T, P, R, A, T] mapped to material keys
L = ['tijolo', 'pintada', 'reboco', 'pintada2', 'tijolo']
# Row at andar 12 (z=12 a 14)
for i in range(12):
    x = -68 + 7.5*i
    k = L[i % 5]
    V(x, x + 5.5, 12, 14, [k] * (1 + i % 2))
# Row at andar 22 (z=22 a 24) with piso0=2
for i in range(10):
    x = -62 + 7.5*i
    k = L[(i + 2) % 5]
    V(x, x + 5.5, 22, 24, [k] * (1 + (i + 1) % 2), piso0=2)
# Row at andar 34 (z=34 a 36) with piso0=5
for i in range(8):
    x = -55 + 7.5*i
    k = L[(i + 3) % 5]
    V(x, x + 5.5, 34, 36, [k] * (1 + i % 2), piso0=5)

#copa function: creates a hemispherical dome (ico-sphere) using c.quad
def copa(cx, cy, cz, r, cor):
    a, b = 0.5257, 0.8507
    W = [(-a,b,0),(a,b,0),(-a,-b,0),(a,-b,0),(0,-a,b),(0,a,b),(0,-a,-b),(0,a,-b),(b,0,-a),(b,0,a),(-b,0,-a),(-b,0,a)]
    F = [(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    for face in F:
        i, j, k = face
        verts = [(cx + r*W[i][0], cy + r*W[i][1], cz + r*W[i][2]),
                 (cx + r*W[j][0], cy + r*W[j][1], cz + r*W[j][2]),
                 (cx + r*W[k][0], cy + r*W[k][1], cz + r*W[k][2])]
        c.quad(verts, [(0, 0)]*3, 'cores', cor)

# Tree function - exact from specification
def arvore(x, y):
    c.cilindro(x, y, 0.15, 0.11, 3.0, (0.33, 0.22, 0.13))
    # Foliage clusters
    for (dx, dy, dz, r, cor) in [
        (0, 0, 3.6, 0.8, (0.25, 0.45, 0.2)),
        (0.7, 0.2, 3.3, 0.6, (0.3, 0.52, 0.22)),
        (-0.7, -0.1, 3.3, 0.6, (0.22, 0.4, 0.18)),
        (0.2, 0.6, 3.2, 0.55, (0.28, 0.48, 0.2)),
        (0.1, 0, 4.2, 0.55, (0.34, 0.56, 0.24))
    ]:
        copa(x + dx, y + dy, dz, r, cor)

arvore(-5.5, -2.5)
arvore(12.5, -2.5)

# Car function - exact from specification
def carro(x, y, cor):
    # Car body main
    B(x, x + 4.2, y, y + 1.7, 0.42, 0.95, 'cores', cor)
    # Car inner body
    B(x + 0.2, x + 3, y, y + 1.7, 0.95, 1.1, 'cores', cor)
    # Car bottom detail
    B(x + 0.6, x + 2.8, y + 0.12, y + 1.58, 1.1, 1.5, 'cores', (0.08, 0.12, 0.16))
    # Car bottom trim
    B(x + 0.6, x + 2.8, y + 0.1, y + 1.6, 1.5, 1.58, 'cores', cor)
    # Car windows
    for px in (x + 0.45, x + 3.1):
        for py in (y - 0.05, y + 1.65):
            B(px, px + 0.65, py, py + 0.1, 0.1, 0.68, 'cores', (0.05, 0.05, 0.05))

carro(-11, -4.8, (0.75, 0.72, 0.68))
carro(-19, -4.8, (0.55, 0.1, 0.1))

# Person function - exact from specification
def pessoa(x, y, roupa, pele):
    z = 0.15
    # Body base
    B(x - 0.14, x + 0.14, y - 0.09, y + 0.09, z, z + 0.8, 'cores', (0.14, 0.17, 0.3))
    # Body torso
    B(x - 0.2, x + 0.2, y - 0.11, y + 0.11, z + 0.8, z + 1.4, 'cores', roupa)
    # Body legs
    B(x - 0.27, x + 0.27, y - 0.06, y + 0.06, z + 0.8, z + 1.38, 'cores', pele)
    # Head
    copa(x, y, z + 1.56, 0.15, pele)

pessoa(2.5, -2.2, (0.95, 0.75, 0.1), (0.45, 0.28, 0.18))
pessoa(3.3, -2, (0.8, 0.1, 0.12), (0.7, 0.5, 0.36))
pessoa(-1.5, -1.8, (0.15, 0.5, 0.75), (0.3, 0.19, 0.12))
pessoa(-9, -2.2, (0.95, 0.95, 0.92), (0.55, 0.36, 0.24))
pessoa(11.5, -1.6, (0.2, 0.65, 0.35), (0.62, 0.42, 0.28))

# Mesa (table)
B(4.6, 5.4, -2.3, -1.5, 0.85, 0.9, 'cores', (0.92, 0.75, 0.1))
# Table leg
c.cilindro(5, -1.9, 0.15, 0.05, 0.7, (0.5, 0.5, 0.5))

# Save the scene with specified camera settings
ob = c.objeto('rua_suburbio_07')
salvar(ob, 'rua_suburbio_07', cam_loc=(9, -9.0, 1.7), cam_rot=(87, 0, 40), lente=22, tarde=True)