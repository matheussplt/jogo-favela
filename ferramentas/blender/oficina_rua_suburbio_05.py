from kit_oficina import Casa, mats, volume, varanda, ar_condicionado, caixa_dagua, varal, telha, poste, fio, salvar, limpar_cena, rua

limpar_cena()
mats(dict(tijolo='#d9c0b0', reboco='#9b968c', pintada='#8aaec4', laje='#9d978c', concreto='#c9c5bb'))
c = Casa()

# (1) Rua
rua(c, -12, 16, -10, -1)

# (2) Casa azul gasta: t1 = volume(...)
t1 = volume(c, dict(x0=-7, x1=0, y0=0, y1=9, andares=2, acab=['pintada', 'pintada']), 0.3)

# (3) Varanda na casa azul
varanda(c, x0=-7, x1=0, y0=0, z=3.0, mat='pintada')

# (4) Ar condicionado na casa azul
ar_condicionado(c, x=-1.2, y=0, z=4.0, lado='-y')

# (5) Casa de tijolo colada: t2 = volume(...)
t2 = volume(c, dict(x0=0, x1=7, y0=0, y1=9, andares=1, acab=['tijolo']), 0.3)

# (6) Caixa d'água em cima da casa de tijolo
caixa_dagua(c, x=(t2[0]+t2[1])/2, y=(t2[2]+t2[3])/2, z=t2[4])

# (7) Varal na laje de tijolo
varal(c, t2[0]+1, t2[1]-1, t2[3]-2, t2[4])

# (8) Casa de reboco cinza colada à direita, com loja no térreo
t3 = volume(c, dict(x0=7, x1=14, y0=0, y1=9, andares=2, acab=['reboco', 'reboco'], frente=[3, 0]), 0.3)

# (9) Toldo listrado inclinado na loja, a toda a largura da fachada, com 1,2 m de fundo, a z ≈ 2.6
for k in range(10):
    x0 = 7 + 0.7*k
    x1 = x0 + 0.7
    cor = (0.55, 0.12, 0.08) if k % 2 == 0 else (0.85, 0.82, 0.72)
    c.quad([(x0, -1.2, 2.4), (x1, -1.2, 2.4), (x1, 0, 2.8), (x0, 0, 2.8)], [(0, 0)]*4, 'cores', cor)

# Barra da frente do toldo
c.caixa(7, 14, -1.25, -1.2, 2.2, 2.4, 'cores', (0.55, 0.12, 0.08))

# (10) Telha de amianto assente na casa cinza, com pontaletes baixos
telha(c, t3[0], t3[1], t3[2], t3[3], t3[4], t3[4] + 0.6, t3[4] + 0.1, mat='amianto')

# (11) 2 postes na calçada do lado das casas
p1 = poste(c, x=-3.5, y=-1.4, transformador=True)
p2 = poste(c, x=3.5, y=-1.4)

# Fio entre os 3 pontos dos postes
for i in range(3):
    fio(c, p1[i], p2[i])

# (12) Feixe baixo de telecom: fio entre os 2 postes, a cerca de 1 m abaixo da cruzeta
# A cruzeta fica em zc = 8.4 (altura do poste 9.0 menos 0.6m), pontos em zc+0.05 = 8.45
# 1 m abaixo da cruzeta = 7.4
# Usar p1[1] e p2[1] (pontos centrais da cruzeta) com z ajustado
p1_baixo = (p1[1][0], p1[1][1], 7.4)   # x, y do ponto central, z = 7.4
p2_baixo = (p2[1][0], p2[1][1], 7.4)   # x, y do ponto central, z = 7.4
fio(c, p1_baixo, p2_baixo, barriga=0.2, grossura=0.02, cor=(0.03, 0.03, 0.03), pedacos=5)

# (13) 4 fios para as casas, a partir de p1[1] e de p2[1], cada um para estes 2 pontos da fachada
# Casa azul: (-3.5, 0, 5.0)
# Casa de tijolo: (3.5, 0, 2.6)
fio(c, p1[1], (-3.5, 0, 5.0))
fio(c, p1[1], (3.5, 0, 2.6))
fio(c, p2[1], (-3.5, 0, 5.0))
fio(c, p2[1], (3.5, 0, 2.6))

# (14) Termina com salvar
ob = c.objeto('rua_suburbio_05')
salvar(ob, 'rua_suburbio_05', cam_loc=(16, -30, 11), cam_rot=(75, 0, 28), lente=28)