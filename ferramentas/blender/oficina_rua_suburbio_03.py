from kit_oficina import Casa, mats, volume, varanda, ar_condicionado, limpar_cena, salvar, rua, poste, fio, caixa_dagua

limpar_cena()

# Materiais: pintada com tom azul
mats(dict(tijolo='#d9c0b0', reboco='#b0a898', pintada='#0000ff', laje='#9d978c', concreto='#c9c5bb'))

c = Casa()

# 1. Rua do subúrbio (eixo X, de y=-10 a y=-1)
rua_ret = rua(c, -12, 12, -10, -1)
# rua_ret = (ya-0.4, yb+0.4); yb (borda interna da calçada, onde ficam os postes) = -3.0

# 2. Casa azul colada (2 andares, pintada)
t1 = volume(c, dict(x0=-7, x1=0, y0=0, y1=9, andares=2, acab=['pintada', 'pintada']), 0.3)

# 3. Varanda no 2.º andar (z=3.0 é o início do 2.º andar)
varanda(c, x0=-7, x1=0, y0=0, z=3.0, mat='pintada')

# 4. Ar-condicionado preso na fachada do 2.º andar (lado -y = frente da casa)
ar_condicionado(c, x=-1.2, y=0, z=4.0, lado='-y')

# 5. Casa de tijolo colada (1 andar)
t2 = volume(c, dict(x0=0, x1=7, y0=0, y1=9, andares=1, acab=['tijolo']), 0.3)

# 6. Caixa d'água no meio da laje do tijolo
caixa_dagua(c, x=(t2[0]+t2[1])/2, y=(t2[2]+t2[3])/2, z=t2[4])

# 7. 2 postes na calçada do lado das casas
# yb = -3.0 (borda interna da calçada, closest to houses)
p1_points = poste(c, x=-3.5, y=rua_ret[1] - 0.4, transformador=True)  # poste esq, com transformador
p2_points = poste(c, x=3.5, y=rua_ret[1] - 0.4)  # poste dir, sem transformador

# 8. fio() entre os 3 pontos dos postes (ligações cruzadas da cruzeta)
fio(c, p1_points[0], p2_points[0])  # ponto esquerdo da cruzeta
fio(c, p1_points[1], p2_points[1])  # ponto central da cruzeta
fio(c, p1_points[2], p2_points[2])  # ponto direito da cruzeta

# 9. Feixe baixo de telecom: fio 1 m abaixo da cruzeta
z_crossbar = p1_points[1][2]  # z da cruzeta central (~8.45)
z_low = z_crossbar - 1.0       # 1 m abaixo (~7.45)
p1_low = (p1_points[1][0], p1_points[1][1], z_low)
p2_low = (p2_points[1][0], p2_points[1][1], z_low)
fio(c, p1_low, p2_low)

# 10. 1 fio() de cada poste para cada casa = 4 fios, terminando na fachada (y=0)
# Ponto central de cada poste como origem
fio(c, p1_points[1], (-3.5, 0, 0))  # poste 1 → casa azul (frente x=-3.5)
fio(c, p1_points[1], (3.5, 0, 0))   # poste 1 → casa de tijolo (frente x=3.5)
fio(c, p2_points[1], (-3.5, 0, 0))  # poste 2 → casa azul (frente x=-3.5)
fio(c, p2_points[1], (3.5, 0, 0))   # poste 2 → casa de tijolo (frente x=3.5)

# 11. Salvar cena com câmera posicionada
ob = c.objeto('rua_suburbio_03')
salvar(ob, 'rua_suburbio_03', cam_loc=(14, -26, 10), cam_rot=(75, 0, 28), lente=32)