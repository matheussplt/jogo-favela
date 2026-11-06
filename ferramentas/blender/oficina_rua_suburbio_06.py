from kit_oficina import Casa, mats, volume, varanda, ar_condicionado, caixa_dagua, varal, telha, rua, poste, fio, salvar

mats(dict(tijolo='#d9c0b0', reboco='#9b968c', pintada='#8aaec4', pintada2='#c9a36b', laje='#9d978c', concreto='#c9c5bb'))
c = Casa()

# (1) Rua do subúrbio
rua(c, -32, 16, -10, -1)

# (2) Casa azul de dois andares
t1 = volume(c, dict(x0=-7, x1=0, y0=0, y1=9, andares=2, acab=['pintada', 'pintada']), 0.3)

# (3) Varanda da casa azul
varanda(c, x0=-7, x1=0, y0=0, z=3.0, mat='pintada')

# (4) Ar-condicionado na casa azul
ar_condicionado(c, x=-1.2, y=0, z=4.0, lado='-y')

# (5) Casa de tijolo de um andar (colada ao lado da azul)
t2 = volume(c, dict(x0=0, x1=7, y0=0, y1=9, andares=1, acab=['tijolo']), 0.3)

# (6) Caixa d'água em cima da casa de tijolo
caixa_dagua(c, x=(t2[0]+t2[1])/2, y=(t2[2]+t2[3])/2, z=t2[4])

# (7) Varal de roupa em cima da caixa d'água
varal(c, t2[0]+1, t2[1]-1, t2[3]-2, t2[4])

# (8) Casa da frente de reboco cinza, com loja no térreo
t3 = volume(c, dict(x0=7, x1=14, y0=0, y1=9, andares=2, acab=['reboco', 'reboco'], frente=[3, 0]), 0.3)

# (9) Porta de aço de enrolar e listras horizontais na fachada
c.caixa(8, 10.6, -0.06, 0.01, 0.01, 2.55, 'cores', (0.6, 0.62, 0.64))
for k in range(12):
    z = 0.25 + 0.19*k
    c.caixa(8, 10.6, -0.08, -0.06, z, z + 0.05, 'cores', (0.42, 0.44, 0.46))
c.caixa(7.9, 10.7, -0.2, 0.01, 2.55, 2.8, 'cores', (0.5, 0.52, 0.54))

# (10) Telha de amianto sobre a casa da frente
telha(c, t3[0], t3[1], t3[2], t3[3], t3[4], t3[4] + 0.6, t3[4] + 0.1, mat='amianto')

# (11) Dois postes de energia
p1 = poste(c, x=-3.5, y=-1.4, transformador=True)
p2 = poste(c, x=3.5, y=-1.4)

# (12) Fios ligando os postes entre si
for i in range(3):
    fio(c, p1[i], p2[i])

# (13) Quatro fios adicionais ligando postes a pontos na fachada
fio(c, p1[1], (-3.5, 0, 5.0))
fio(c, p1[1], (3.5, 0, 2.6))
fio(c, p2[1], (-3.5, 0, 5.0))
fio(c, p2[1], (3.5, 0, 2.6))

# (14) Fileira de casas coladas ao fundo, à esquerda
volume(c, dict(x0=-30, x1=-25, y0=6, y1=9, andares=2, acab=['pintada2', 'pintada2']), 0.3)
volume(c, dict(x0=-25, x1=-20, y0=6, y1=9, andares=1, acab=['tijolo']), 0.3)
volume(c, dict(x0=-20, x1=-16, y0=6, y1=9, andares=3, acab=['reboco', 'reboco', 'tijolo']), 0.3)
volume(c, dict(x0=-16, x1=-11, y0=6, y1=9, andares=2, acab=['pintada', 'pintada']), 0.3)
volume(c, dict(x0=-11, x1=-7, y0=6, y1=9, andares=3, acab=['pintada2', 'pintada2', 'reboco']), 0.3)

# (15) Chão cimentado à frente da fileira de casas
c.caixa(-32, -7, -1, 6, 0, 0.15, 'cores', (0.55, 0.53, 0.5), faces=('cima',))

# (16) Função copa de árvore (icosaedro) - definida neste script
def copa(c, cx, cy, cz, r):
    a, b = 0.5257, 0.8507
    V = [(-a,b,0),(a,b,0),(-a,-b,0),(a,-b,0),(0,-a,b),(0,a,b),(0,-a,-b),(0,a,-b),(b,0,-a),(b,0,a),(-b,0,-a),(-b,0,a)]
    F = [(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    for (i, j, k) in F:
        c.quad([(cx + r*V[n][0], cy + r*V[n][1], cz + r*V[n][2]) for n in (i, j, k)], [(0, 0)]*3, 'cores', (0.25, 0.45, 0.2))

# (17) Duas árvores na calçada
c.cilindro(-5.5, -2, 0.15, 0.14, 3.2, (0.33, 0.22, 0.13))
copa(c, -5.5, -2, 4.4, 1.5)
copa(c, -4.8, -2.2, 3.9, 1.0)
c.cilindro(5.5, -2, 0.15, 0.14, 3.2, (0.33, 0.22, 0.13))
copa(c, 5.5, -2, 4.4, 1.4)
copa(c, 6.0, -1.8, 3.9, 0.9)

# (18) Carro simples estacionado em cima da calçada
c.caixa(-2.6, 1.6, -2.9, -1.2, 0.4, 1.0, 'cores', (0.7, 0.72, 0.74))
c.caixa(-1.7, 0.7, -2.8, -1.3, 1.0, 1.55, 'cores', (0.25, 0.3, 0.34))
for x in (-2.2, 0.6):
    for y in (-2.95, -1.27):
        c.caixa(x, x + 0.6, y, y + 0.12, 0.15, 0.6, 'cores', (0.08, 0.08, 0.08))

# (19) Nome do objeto para exportação
ob = c.objeto('rua_suburbio_06')

# (20) Salvar cena (GLB + render)
salvar(ob, 'rua_suburbio_06', cam_loc=(9, -11.5, 1.7), cam_rot=(84, 0, 32), lente=20, tarde=True)