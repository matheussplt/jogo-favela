"""Três silhuetas para os corredores urbanos da missão V3, em metros."""
import random

from kit_oficina import (Casa, mats, volume, telha, caixa_dagua, letreiro,
                         varanda, ar_condicionado, mureta, limpar_cena, salvar)


def preparar(p, semente):
    limpar_cena()
    random.seed(semente)
    mats(p)
    return Casa()


# Prédio comercial baixo: loja ao nível da rua e dois pisos habitados.
c = preparar(dict(tijolo='#b9a898', reboco='#a29d93', pintada='#c77e5c',
                 laje='#878580', concreto='#9b968c', amianto=True, zinco=True), 11)
v = dict(x0=-4.4, x1=4.4, y0=-3.7, y1=4.2, andares=3,
         acab=['pintada', 'reboco', 'tijolo'], frente=[3, 0, 1], lado=[0, 1, 0],
         recuo_ultimo=0.65)
x0, x1, y0, y1, z = volume(c, v, 0.32)
c.caixa(-4.15, 4.15, -4.25, -3.65, 2.62, 2.69, 'zinco')
letreiro(c, -3.8, 3.8, -4.26, 2.07, 2.58, 'ARMAZEM DA ESQUINA',
         fundo=(0.25, 0.38, 0.18), cor_letra=(0.97, 0.86, 0.58))
mureta(c, x0, x1, y0, y1, z, lados=('-y', '+x', '-x'), altura=0.62, mat='reboco')
caixa_dagua(c, 2.65, 2.6, z, r=0.42, h=0.63)
ar_condicionado(c, x1, 0.4, 4.7, lado='+x')
salvar(c.objeto('predio_comercial_03'), 'predio_comercial_03', cam_loc=(22, -26, 19))


# Edifício de cinco pisos: base de comércio, dois tons de reboco e varanda curta.
c = preparar(dict(tijolo='#cdb4a4', reboco='#b0a898', pintada='#8aaec4',
                 pintada2='#d2ad55', laje='#7c7a76', concreto='#a29f98',
                 amianto=False, zinco=True), 23)
v = dict(x0=-4.2, x1=4.1, y0=-3.9, y1=4.05, andares=5,
         acab=['reboco', 'pintada', 'pintada', 'pintada2', 'pintada2'],
         frente=[3, 0, 1, 0, 1], lado=[0, 1, 0, 1, 0], recuo_ultimo=1.05)
x0, x1, y0, y1, z = volume(c, v, 0.21)
for piso in (1, 3):
    varanda(c, -2.9, 2.9, -3.9, piso * 3.0, mat='pintada', prof=0.55)
letreiro(c, -3.7, 3.6, -4.50, 2.28, 2.86, 'LOJAS DO BAIRRO',
         fundo=(0.13, 0.24, 0.43), cor_letra=(0.93, 0.92, 0.80))
mureta(c, x0, x1, y0, y1, z, lados=('-y', '+x', '+y', '-x'), altura=0.55, mat='reboco')
caixa_dagua(c, 2.35, 2.3, z, r=0.45, h=0.68)
for piso in (2, 4):
    ar_condicionado(c, x1, 0.8, piso * 3.0 + 1.8, lado='+x')
salvar(c.objeto('predio_misto_05'), 'predio_misto_05', cam_loc=(27, -32, 26))


# Torre solta de oito pisos para avenida: bandas alternadas e último piso recuado.
c = preparar(dict(tijolo='#c9a08a', reboco='#b0a898', pintada='#d8c779',
                 pintada2='#8aaec4', laje='#6a6966', concreto='#9b968c',
                 amianto=False, zinco=False), 31)
v = dict(x0=-3.85, x1=3.85, y0=-3.55, y1=3.75, andares=8,
         acab=['reboco', 'pintada', 'pintada', 'pintada2', 'pintada2', 'pintada', 'pintada', 'reboco'],
         frente=[3, 0, 1, 0, 1, 0, 1, 0], lado=[0, 1, 0, 1, 0, 1, 0, 1],
         recuo_ultimo=1.1)
x0, x1, y0, y1, z = volume(c, v, 0.25)
for piso in (2, 4, 6):
    varanda(c, -2.6, 2.6, -3.55, piso * 3.0, mat='pintada', prof=0.48)
mureta(c, x0, x1, y0, y1, z, lados=('-y', '+x', '+y', '-x'), altura=0.7, mat='reboco')
c.caixa(-1.2, 0.9, 0.3, 2.8, z, z + 1.15, 'concreto')
caixa_dagua(c, 2.15, 2.25, z, r=0.43, h=0.65)
for piso in (1, 3, 5, 7):
    ar_condicionado(c, x1, 1.2, piso * 3.0 + 1.7, lado='+x')
salvar(c.objeto('predio_corredor_08'), 'predio_corredor_08',
       cam_loc=(48, -52, 48), lente=35)
