from kit_oficina import limpar_cena, mats, Casa, rua, poste, fio, volume, salvar, ar_condicionado, varanda, caixa_dagua

limpar_cena()

mats(dict(tijolo='#d9c0b0', reboco='#b0a898', pintada='#5a82ad', laje='#9d978c', concreto='#c9c5bb'))

c = Casa()

# Rua do subúrbio
ya, yb = rua(c, -12, 12, -10, -1)

# Casa 1: 2 andares, pintada azul, varanda de grade, ar_condicionado encostado à parede
t1 = volume(c, dict(x0=-7, x1=0, y0=0, y1=9, andares=2, acab=['pintada', 'pintada']), 0.3)
varanda(c, x0=-7, x1=0, y0=0, z=0)
ar_condicionado(c, x=-5, y=0, z=0, lado='-x')

# Casa 2: 1 andar de tijolo, com laje e caixa_dagua
t2 = volume(c, dict(x0=0, x1=7, y0=0, y1=9, andares=1, acab=['tijolo']), 0.3)
caixa_dagua(c, x=3, y=0, z=3)

# Postes com fios
post1 = poste(c, x=-3, y=yb, transformador=False)
post2 = poste(c, x=3, y=yb, transformador=True)

# Fio entre os 3 pontos dos postes
for i in range(3):
    fio(c, post1[i], post2[i])

# 1 fio de cada poste para a fachada mais próxima
fio(c, post1[0], (-3, 0, 0))
fio(c, post2[0], (3, 0, 0))

# Objeto final e salvar
ob = c.objeto('rua_suburbio_02')
salvar(ob, 'rua_suburbio_02', cam_loc=(14, -26, 10), cam_rot=(75, 0, 28), lente=32)