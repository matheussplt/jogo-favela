#!/usr/bin/env python
# Favela City - Suburbio Rua 08
# Script para Blender usando o kit_oficina

from kit_oficina import Casa, mats, volume, varanda, ar_condicionado, caixa_dagua, varal, telha, rua, poste, fio, salvar

# Define materiais da casa ANTES de criar o objeto Casa
mats(dict(tijolo='#d9c0b0', reboco='#c9c0ae', pintada='#e8a79c', pintada2='#e0b95f', laje='#9d978c', concreto='#c9c5bb'))

c = Casa()

# Rua principal
rua(c, -95, 16, -10, -1)

# Helper function V: cria dicionário para volume() e chama o volume do kit
def V(x0, x1, y0, y1, ac, frente=None, piso0=0):
    d = dict(x0=x0, x1=x1, y0=y0, y1=y1, andares=len(ac), acab=ac)
    if frente:
        d['frente'] = frente
    if piso0:
        d['piso0'] = piso0
    return volume(c, d, 0.3)

# Alias B = c.caixa para códigos mais compactos
B = c.caixa

# Varandas e ar condicionado sobre o volume V(-7, 0, 0, 9)
V(-7, 0, 0, 9, ['pintada', 'pintada'])
varanda(c, x0=-7, x1=0, y0=0, z=3.0, mat='pintada')
ar_condicionado(c, x=-1.2, y=0, z=4.0, lado='-y')
ar_condicionado(c, x=-5.5, y=0, z=4.0, lado='-y')

# Caixa d'água e varal (base sobre o topo t2)
t2 = V(0, 7, 0, 9, ['tijolo', 'tijolo'])
caixa_dagua(c, x=3.5, y=4.5, z=t2[4])
varal(c, 1, 6, 7, t2[4])

# Telhado sobre volume V(7, 14, 0, 9)
t3 = V(7, 14, 0, 9, ['reboco', 'reboco'], frente=[3, 0])
telha(c, 7, 14, 0, 9, t3[4], t3[4] + 0.6, t3[4] + 0.1, mat='amianto')

# Porta de aço (serie de painéis)
B(8, 10.6, -0.06, 0.01, 0.15, 2.55, 'cores', (0.6, 0.62, 0.64))
for k in range(12):
    z = 0.25 + 0.19*k
    B(8, 10.6, -0.08, -0.06, z, z + 0.05, 'cores', (0.42, 0.44, 0.46))
B(7.9, 10.7, -0.2, 0.01, 2.55, 2.8, 'cores', (0.5, 0.52, 0.54))

# Função toldo (awning)
def toldo(xa):
    for k in range(10):
        x0 = xa + 0.5*k
        x1 = x0 + 0.5
        cor = (0.75, 0.12, 0.1) if k % 2 == 0 else (0.92, 0.88, 0.75)
        c.quad([(x0, -1, 2.5), (x1, -1, 2.5), (x1, 0, 2.9), (x0, 0, 2.9)], [(0, 0)]*4, 'cores', cor)

toldo(1)
toldo(-16)

# Placas lisas
B(1, 6, -0.08, 0, 2.95, 3.5, 'cores', (0.1, 0.45, 0.55))
B(-16, -11, -0.08, 0, 2.95, 3.5, 'cores', (0.85, 0.3, 0.1))

# Postes e fios da rua
p1 = poste(c, x=-3.5, y=-1.4, transformador=True)
p2 = poste(c, x=3.5, y=-1.4)
p3 = poste(c, x=-14, y=-1.4)
for i in range(3):
    fio(c, p1[i], p2[i])
    fio(c, p3[i], p1[i])
for p in (p1, p2):
    for q in ((-3.5, 0, 5.0), (3.5, 0, 5.0)):
        fio(c, p[1], q)

# Fileiras de edifícios na frente da rua (lado -y)
V(-11, -7, 0, 9, ['reboco', 'reboco', 'tijolo'])
V(-16, -11, 0, 9, ['pintada', 'pintada'])
V(-20, -16, 0, 9, ['tijolo', 'tijolo', 'laje'])
V(-25, -20, 0, 9, ['laje'])
V(-30, -25, 0, 9, ['reboco', 'reboco'])
V(-45, -30, 0, 9, ['tijolo', 'tijolo'])
V(-60, -45, 0, 9, ['laje', 'laje', 'laje'])
V(-75, -60, 0, 9, ['reboco', 'pintada'])
V(-95, -75, 0, 9, ['pintada', 'pintada', 'pintada'])

# Lado de lá da rua (outro lado, y negativo)
V(-12, -4, -19, -10, ['reboco', 'reboco'])
V(-20, -12, -19, -10, ['laje', 'laje', 'laje'])
V(-30, -20, -19, -10, ['pintada', 'pintada'])
V(-40, -30, -19, -10, ['tijolo', 'tijolo'])
V(-60, -40, -19, -10, ['laje', 'laje'])
V(-95, -60, -19, -10, ['reboco', 'reboco', 'tijolo'])

# Morro ao fundo com blocos de massa
B(-110, 25, 14, 60, 0, 6, 'cores', (0.28, 0.42, 0.2))
B(-105, 15, 24, 60, 6, 14, 'cores', (0.25, 0.38, 0.18))
B(-100, 5, 36, 60, 14, 24, 'cores', (0.22, 0.34, 0.16))

# Padrões de fachada variada (listras horizontais)
L = ['tijolo', 'pintada', 'reboco', 'pintada', 'laje']
for i in range(16):
    x = -98 + 7.5*i
    k = L[i % 5]
    V(x, x + 5.5, 12, 14, [k] * (1 + i % 2))

for i in range(14):
    x = -92 + 7.5*i
    k = L[(i + 2) % 5]
    V(x, x + 5.5, 22, 24, [k] * (1 + (i + 1) % 2), piso0=2)

for i in range(12):
    x = -85 + 7.5*i
    k = L[(i + 3) % 5]
    V(x, x + 5.5, 34, 36, [k] * (1 + i % 2), piso0=5)

# --- Definições de objetos adicionais (copa deve vir antes de arvore e pessoa) ---

def copa(cx, cy, cz, r, cor):
    """Cria uma esfera (geodesic) usando quads da Casa."""
    a, b = 0.5257, 0.8507
    W = [(-a,b,0),(a,b,0),(-a,-b,0),(a,-b,0),(0,-a,b),(0,a,b),(0,-a,-b),(0,a,-b),(b,0,-a),(b,0,a),(-b,0,-a),(-b,0,a)]
    F = [(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    for (i, j, k) in F:
        c.quad([(cx + r*W[n][0], cy + r*W[n][1], cz + r*W[n][2]) for n in (i, j, k)], [(0, 0)]*3, 'cores', cor)

def arvore(x, y):
    """Cria um tronco de cilindro e copa com esferas."""
    c.cilindro(x, y, 0.15, 0.11, 3.0, (0.33, 0.22, 0.13))
    for (dx, dy, dz, r, cor) in [(0, 0, 3.6, 0.8, (0.25, 0.45, 0.2)), (0.7, 0.2, 3.3, 0.6, (0.3, 0.52, 0.22)), (-0.7, -0.1, 3.3, 0.6, (0.22, 0.4, 0.18)), (0.2, 0.6, 3.2, 0.55, (0.28, 0.48, 0.2)), (0.1, 0, 4.2, 0.55, (0.34, 0.56, 0.24))]:
        copa(x + dx, y + dy, dz, r, cor)

arvore(-8.5, -2.5)
arvore(-17.5, -2.5)
arvore(-27, -2.5)
arvore(-42, -2.5)

def carro(x, y, cor):
    """Cria carro usando caixas B (= c.caixa)."""
    B(x, x + 4.2, y, y + 1.7, 0.42, 0.95, 'cores', cor)
    B(x + 0.2, x + 3, y, y + 1.7, 0.95, 1.1, 'cores', cor)
    B(x + 0.6, x + 2.8, y + 0.12, y + 1.58, 1.1, 1.5, 'cores', (0.08, 0.12, 0.16))
    B(x + 0.6, x + 2.8, y + 0.1, y + 1.6, 1.5, 1.58, 'cores', cor)
    for px in (x + 0.45, x + 3.1):
        for py in (y - 0.05, y + 1.65):
            B(px, px + 0.65, py, py + 0.1, 0.1, 0.68, 'cores', (0.05, 0.05, 0.05))

carro(-11, -4.8, (0.75, 0.72, 0.68))
carro(-19, -4.8, (0.55, 0.1, 0.1))

def pessoa(x, y, roupa, pele):
    """Cria figura de pessoa usando caixas e copa da cabeça."""
    z = 0.15
    B(x - 0.13, x - 0.02, y - 0.07, y + 0.07, z, z + 0.75, 'cores', (0.14, 0.17, 0.3))
    B(x + 0.02, x + 0.13, y - 0.07, y + 0.07, z, z + 0.75, 'cores', (0.14, 0.17, 0.3))
    B(x - 0.16, x + 0.16, y - 0.09, y + 0.09, z + 0.75, z + 1.3, 'cores', roupa)
    B(x - 0.22, x - 0.16, y - 0.05, y + 0.05, z + 0.7, z + 1.28, 'cores', pele)
    B(x + 0.16, x + 0.22, y - 0.05, y + 0.05, z + 0.7, z + 1.28, 'cores', pele)
    copa(x, y, z + 1.43, 0.12, pele)

pessoa(2.5, -2.2, (0.95, 0.75, 0.1), (0.45, 0.28, 0.18))
pessoa(3.3, -2, (0.8, 0.1, 0.12), (0.7, 0.5, 0.36))
pessoa(-1.5, -1.8, (0.15, 0.5, 0.75), (0.3, 0.19, 0.12))
pessoa(-9, -2.2, (0.95, 0.95, 0.92), (0.55, 0.36, 0.24))
pessoa(11.5, -1.6, (0.2, 0.65, 0.35), (0.62, 0.42, 0.28))

# Mota e mesa (elementos de rua)
B(5.7, 7.1, -2.75, -2.55, 0.55, 0.85, 'cores', (0.1, 0.25, 0.6))
B(5.8, 6.4, -2.75, -2.55, 0.85, 0.98, 'cores', (0.05, 0.05, 0.05))
B(5.55, 6.05, -2.7, -2.6, 0.15, 0.62, 'cores', (0.05, 0.05, 0.05))
B(6.8, 7.3, -2.7, -2.6, 0.15, 0.62, 'cores', (0.05, 0.05, 0.05))

B(4.6, 5.4, -2.3, -1.5, 0.85, 0.9, 'cores', (0.92, 0.75, 0.1))
c.cilindro(5, -1.9, 0.15, 0.05, 0.7, (0.5, 0.5, 0.5))

# Salvar cena final
ob = c.objeto('rua_suburbio_08')
salvar(ob, 'rua_suburbio_08', cam_loc=(14, -8.6, 1.7), cam_rot=(90, 0, 62), lente=22, tarde=True)