from kit_oficina import Casa, mats, volume, telha, caixa_dagua, ar_condicionado, varanda, poste, fio, limpar_cena, salvar, rua

# Limpar cena e configurar materiais
limpar_cena()
mats(dict(tijolo='#d9c0b0', reboco='#9b968c', pintada='#8aaec4', laje='#9d978c', concreto='#c9c5bb'))

# Criar objeto Casa
c = Casa()

# 1. Trecho de rua do subúrbio
rua(c, -12, 16, -10, -1)

# 2. Casa azul gasta (2 andares, pintada)
t1 = volume(c, dict(x0=-7, x1=0, y0=0, y1=9, andares=2, acab=['pintada', 'pintada']), 0.3)

# 3. Varanda na casa azul
varanda(c, x0=-7, x1=0, y0=0, z=3.0, mat='pintada')

# 4. Ar-condicionado na casa azul
ar_condicionado(c, x=-1.2, y=0, z=4.0, lado='-y')

# 5. Casa de tijolo colada (1 andar)
t2 = volume(c, dict(x0=0, x1=7, y0=0, y1=9, andares=1, acab=['tijolo']), 0.3)

# 6. Caixa d'água em cima da casa de tijolo
caixa_dagua(c, x=(t2[0]+t2[1])/2, y=(t2[2]+t2[3])/2, z=t2[4])

# 7. Casa de reboco cinza colada à direita (2 andares)
t3 = volume(c, dict(x0=7, x1=14, y0=0, y1=9, andares=2, acab=['reboco', 'reboco']), 0.3)

# 8. Telha de amianto na casa cinza
telha(c, t3[0], t3[1], t3[2], t3[3], t3[4], t3[4] + 1.0, t3[4] + 0.4, mat='amianto')

# 9. 2 postes na calçada do lado das casas
p1 = poste(c, x=-3.5, y=-1.4, transformador=True)
p2 = poste(c, x=3.5, y=-1.4)

# 10. Fios entre os 3 pontos dos postes (i = 0, 1, 2)
for i in range(3):
    fio(c, p1[i], p2[i])

# 11. Feixe baixo de telecom: fio 1 m abaixo da cruzeta (ponto médio de cada poste)
fio(c, (p1[1][0], p1[1][1], p1[1][2] - 1.0), (p2[1][0], p2[1][1], p2[1][2] - 1.0))

# 12. 4 fios para as casas a partir de p1[1] e p2[1] até os pontos da fachada
fio(c, p1[1], (-3.5, 0, 5.0))          # p1[1] → fachada da casa azul
fio(c, p1[1], (3.5, 0, 2.6))            # p1[1] → fachada da casa de tijolo
fio(c, p2[1], (-3.5, 0, 5.0))          # p2[1] → fachada da casa azul
fio(c, p2[1], (3.5, 0, 2.6))            # p2[1] → fachada da casa de tijolo

# Obter objeto e salvar cena
ob = c.objeto('rua_suburbio_04')
salvar(ob, 'rua_suburbio_04', cam_loc=(14, -26, 10), cam_rot=(75, 0, 28), lente=32)