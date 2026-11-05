#!/usr/bin/env python
from kit_oficina import Casa, volume, mats, salvar, ar_condicionado, caixa_dagua, varanda, limpar_cena

limpar_cena()

# --- Materiais (chamada única no início) ---
mats(dict(
    tijolo='#d9c0b0',
    reboco='#b0a898',
    laje='#9d978c',
    concreto='#c9c5bb',
    pintada='#5a82ad',
    pintada2='#d2ad55',
))

c = Casa()

# ---------------------------------------------------------
# CASA 1: 2 andares, pintada, com varanda de grade e ar_condicionado encostado à parede
# ---------------------------------------------------------
# 7m largura × 9m fundo, frente para -y
# Posição: x=-7 a 0, y=11 a 20
V1 = dict(x0=-7, x1=0, y0=11, y1=20, andares=2,
          acab=['pintada', 'pintada'],
          frente=[3, 3], lado=[0, 0], fundo=[2, 2], lado_esq=2)
t1 = volume(c, V1, 0.05)

# Varanda de grade na frente (1º andar, z = ANDAR = 3)
varanda(c, -7, 0, 11, 3, mat='pintada', porta=True)

# Ar-condicionado encostado à parede da casa 1 (lado +x)
ar_condicionado(c, -0.5, 16, 5, '+x')

# ---------------------------------------------------------
# CASA 2: 1 andar, tijolo, com laje e caixa_dagua
# ---------------------------------------------------------
# 6m largura × 9m fundo, frente para -y, colada à casa 1
# Posição: x=0 a 6, y=11 a 20
V2 = dict(x0=0, x1=6, y0=11, y1=20, andares=1,
          acab=['tijolo',],
          frente=[3], lado=[0], fundo=[2], lado_esq=2)
t2 = volume(c, V2, 0.05)

# Caixa d'água no topo da laje
cx_dagua = (t2[0] + t2[1]) / 2
cy_dagua = t2[3] - 1.0
cz_dagua = t2[4]  # topo da laje (z = ANDAR = 3)
caixa_dagua(c, cx_dagua, cy_dagua, cz_dagua, r=0.6, h=0.8, base=0.2)

# ---------------------------------------------------------
# ASFALTO E CALÇADA (tudo acima de z=0, pois a prévia põe plano em z=0)
# ---------------------------------------------------------
# Asfalto: 7m largo, entre as calçadas, em y=2 a 9
c.caixa(-10, 10, 2, 9, 0, 0.15, 'concreto', (1, 1, 1))

# Calçada lateral (lado de casa 1): y=0 a 2
c.caixa(-10, 10, 0, 2, 0, 0.15, 'concreto', (1, 1, 1))

# Calçada lateral (outro lado): y=9 a 11
c.caixa(-10, 10, 9, 11, 0, 0.15, 'concreto', (1, 1, 1))

# Meio-fio/cobiça nas transversais entre asfalto e calçada
c.caixa(-10, 10, 0, 0.05, 0, 0.1, 'cores', (1, 1, 1))
c.caixa(-10, 10, 2, 2.05, 0, 0.1, 'cores', (1, 1, 1))
c.caixa(-10, 10, 9, 9.05, 0, 0.1, 'cores', (1, 1, 1))
c.caixa(-10, 10, 11, 11.05, 0, 0.1, 'cores', (1, 1, 1))

# ---------------------------------------------------------
# 2 POSTES DE CONCRETO NA CALÇADA com fios finos
# ---------------------------------------------------------
# Poste 1: próximo à casa 1 (lado -x do grupo), na calçada y=2 a 0 zona
# Poste: caixa de concreto, altura 8m (do chão ao topo)
c.caixa(-7.5 - 0.3, -7.5 + 0.3, 2 - 0.5, 2 + 0.5, 0, 8, 'concreto')
# Fios finos entre poste e casa 1 (tiras c.quad em 'cores')
for x in [-7.5, -7, -6.5, -6]:
    c.quad([(x, 2, 0), (x, 2, 3), (x, 11, 3), (x, 11, 0)],
           [(0, 0), (0, 1), (1, 1), (1, 0)], 'cores', (1, 1, 1))

# Poste 2: próximo à casa 2 área, na calçada
c.caixa(6.5 - 0.3, 6.5 + 0.3, 2 - 0.5, 2 + 0.5, 0, 8, 'concreto')
# Fios entre poste e casa 2
for x in [6.5, 6.6, 6.7, 6.8]:
    c.quad([(x, 2, 0), (x, 2, 3), (x, 11, 3), (x, 11, 0)],
           [(0, 0), (0, 1), (1, 1), (1, 0)], 'cores', (1, 1, 1))

# Fio entre os postes (tiras intermediárias)
for x in [-5, 0, 5]:
    c.quad([(x, 2, 0), (x, 2, 3), (x, 11, 3), (x, 11, 0)],
           [(0, 0), (0, 1), (1, 1), (1, 0)], 'cores', (1, 1, 1))

# ---------------------------------------------------------
# OBJETO FINAL E SALVAR
# ---------------------------------------------------------
ob = c.objeto('rua_suburbio_01')

# Câmara: vista de 3/4 da rua inteira
# Posicionamento para enquadrar toda a rua (casas de x=-7 a 6, y=11 a 20, z até 6)
salvar(ob, 'rua_suburbio_01',
       cam_loc=(10, -15, 18),
       cam_rot=(50, 0, 40),
       lente=38)

print('OFICINA_RESULTADO rua_suburbio_01 triangulos', end='')