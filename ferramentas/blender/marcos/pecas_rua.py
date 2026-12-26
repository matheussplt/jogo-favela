"""Peças soltas, para repetir pelo mapa: o semáforo em braço (referencias/bairros/iraja-3.jpg) e as antenas do alto do morro (vicente-5.jpg)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit_marcos import *

# semáforo: coluna cinza na esquina, braço por cima da pista (para +x), 2 grupos focais virados para -y e luminária no topo
m = Marco(3); C = '#9aa0a0'
m.tronco(0, 0, 0, .02, .02, .016, '#7f8585', 6); m.tronco(0, 0, .02, .50, .010, .007, C, 6)
m.cano((0, 0, .335), (.20, 0, .36), .006, C, 5); m.cano((.20, 0, .36), (.34, 0, .362), .005, C, 5)
m.cano((0, 0, .50), (.09, 0, .53), .005, C, 5); m.caixa(.08, .15, -.013, .013, .525, .535, '#b9bfbf', fundo=True)
m.peca = 'luz'; m.caixa(.095, .145, -.010, .010, .521, .5245, '#fff6dd', fundo=True); m.peca = 'solido'
for x, z in ((.33, .315), (.0, .20)):
    y = -.012; m.caixa(x - .019, x + .019, y - .012, y + .006, z, z + .088, '#23282b', fundo=True)
    m.peca = 'luz'
    for k, c in enumerate(('#3ddc6a', '#5a4a1a', '#4a1714')): m.disco(x, y - .012, z + .016 + k * .028, .0095, c, sai=.001, lados=8)
    m.peca = 'solido'
m.salvar('semaforo')

# antenas: 2 torres treliçadas vermelhas e brancas e a casinha dos equipamentos, no capim do topo (cabe em 1 lote)
m = Marco(5)
def torre(x, y, h, b):
    n = 7
    for k in range(n):
        z0, z1 = h * k / n, h * (k + 1) / n; r0, r1 = b * (1 - .8 * k / n), b * (1 - .8 * (k + 1) / n); cor = '#c8402f' if k % 2 == 0 else '#e9e6de'
        P = [[(x + r * math.cos(2.094 * i), y + r * math.sin(2.094 * i), z) for i in range(3)] for r, z in ((r0, z0), (r1, z1))]
        for i in range(3): m.cano(P[0][i], P[1][i], .006, cor, 4); m.cano(P[0][i], P[1][(i + 1) % 3], .0035, cor, 3); m.cano(P[1][i], P[1][(i + 1) % 3], .0035, cor, 3)
    m.cano((x, y, h), (x, y, h + .16), .004, '#e9e6de', 4)
    m.peca = 'luz'; m.bola(x, y, h + .165, .012, '#ff5a45', 6); m.peca = 'solido'
torre(-.16, .1, 1.25, .085); torre(.22, .16, .85, .06)
for z, a in ((.80, -1.9), (.92, -.9), (1.02, -2.4)): m.tronco(-.16 + .07 * math.cos(a), .1 + .07 * math.sin(a), z, z + .055, .028, .028, '#e6e8e8', 8)
for k in range(3): a = 2.094 * k; m.caixa(.22 + .05 * math.cos(a) - .01, .22 + .05 * math.cos(a) + .01, .16 + .05 * math.sin(a) - .006, .16 + .05 * math.sin(a) + .006, .70, .81, '#dfe2e2', fundo=True)
m.caixa(-.06, .20, -.18, .0, 0, .15, '#d9d3c3', topo='#8d8a82'); m.vao(.02, -.18, .0, .06, .11, '#5f7580'); m.caixa(.10, .17, -.186, -.18, .06, .10, '#8b8f92')
for a, b in (((-.38, -.32), (.40, -.32)), ((.40, -.32), (.40, .36)), ((.40, .36), (-.38, .36)), ((-.38, .36), (-.38, -.32))): m.grade((*a, 0), (*b, 0), .10, '#9aa0a0', passo=.13, r=.0025, canos=2)
m.salvar('antenas_morro')
