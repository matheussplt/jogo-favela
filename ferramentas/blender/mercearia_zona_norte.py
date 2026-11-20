"""Protótipo de mercearia de esquina para a transição avenida-beco da missão V3."""
from kit_oficina import Casa, mats, volume, telha, caixa_dagua, letreiro, limpar_cena, salvar

limpar_cena()
P = dict(tijolo='#c9b4a5', reboco='#a29d93', pintada='#d2ad55',
         laje='#878580', concreto='#9b968c', amianto=True, zinco=True)
mats(P)
c = Casa()

# Comércio no térreo e habitação recuada no piso de cima.
base = dict(x0=-4.35, x1=4.35, y0=-3.25, y1=4.35, andares=1,
            acab=['pintada'], frente=[3], lado=[0])
volume(c, base, 0.18)
casa = dict(x0=-3.85, x1=3.15, y0=-2.05, y1=4.15, andares=1,
            piso0=1, acab=['tijolo'], frente=[0], lado=[1])
_, _, _, _, topo = volume(c, casa, 0.26)

# Toldo proposto pelo DeepSeek, corrigido após detectar faces de espessura zero.
c.caixa(-4.0, 4.0, -4.2, -3.2, 2.60, 2.65, 'zinco')
letreiro(c, -3.5, 3.5, -4.21, 2.08, 2.57, 'MERCADO DO MORRO',
         fundo=(0.16, 0.35, 0.28), cor_letra=(0.95, 0.88, 0.58))
telha(c, -3.85, 3.15, -2.05, 4.15, topo, topo + 0.72, topo + 0.18,
      mat='amianto', cai='+y', pedras=3, ondas=0.05)
caixa_dagua(c, 2.3, 3.15, topo + 0.3, r=0.42, h=0.65)

ob = c.objeto('mercearia_zona_norte')
salvar(ob, 'mercearia_zona_norte', previa_png=True)
