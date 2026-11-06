# KIT DA OFICINA (2026-11-05) — a porta de entrada do Nemotron para o kit de peças (pecas_casa.py).
# O script do executor só importa daqui: `from kit_oficina import Casa, volume, ..., salvar`.
# Este ficheiro e o pecas_casa.py são código de confiança (revistos pelo coordenador): o executor não os pode editar,
# e o adaptador recusa correr o Blender se mudarem. Os caminhos de saída são decididos AQUI, nunca pelo script.
import math
import os
import random
import re

import bpy

from pecas_casa import (  # noqa: F401  (reexportadas para o executor)
    ANDAR, BANDA, CINZA_FERRO, AZUL_CAIXA, MADEIRA, BRANCO_AC, ROUPAS,
    PINTADAS_FAVELA, CINZAS_FAVELA, CORES_LAJE,
    Casa, mats, volume, mureta, esqueleto, caixa_dagua, caixa_no_suporte, ferros, telha, cobertura_leve,
    varal, bandeira, ar_condicionado, varanda, escada_externa, pilotis, churrasqueira, tanque, escada_lances,
    triangulos, exportar, previa,
)

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = os.path.join(RAIZ, 'ferramentas', 'glb', 'oficina')
# o que o executor pode importar deste módulo (o verificador usa a mesma lista)
PUBLICO = ['ANDAR', 'BANDA', 'CINZA_FERRO', 'AZUL_CAIXA', 'MADEIRA', 'BRANCO_AC', 'ROUPAS', 'PINTADAS_FAVELA',
           'CINZAS_FAVELA', 'CORES_LAJE', 'Casa', 'mats', 'volume', 'mureta', 'esqueleto', 'caixa_dagua',
           'caixa_no_suporte', 'ferros', 'telha', 'cobertura_leve', 'varal', 'bandeira', 'ar_condicionado', 'varanda',
           'escada_externa', 'pilotis', 'churrasqueira', 'tanque', 'escada_lances', 'triangulos', 'limpar_cena', 'salvar', 'rua', 'poste', 'fio']

ASFALTO = (0.2, 0.2, 0.21)
CALCADA = (0.55, 0.53, 0.5)
MEIO_FIO = (0.7, 0.68, 0.64)
FAIXA = (0.75, 0.62, 0.15)
PRETO_FIO = (0.03, 0.03, 0.03)
CINZA_POSTE = (0.6, 0.59, 0.56)


def rua(c, x0, x1, y0, y1, calcada=2.0):
    """Rua ao longo de x, de y0 a y1 (largura total), com calçada de cada lado (largura `calcada`, 15 cm acima),
    meio-fio claro e faixa amarela tracejada no meio. Precisa de mats(...) já chamado. Devolve (y_calcada_baixo, y_calcada_cima):
    o y da beira de dentro de cada calçada (onde pões os postes)."""
    ya, yb = y0 + calcada, y1 - calcada
    c.caixa(x0, x1, ya, yb, -0.05, 0.02, 'cores', ASFALTO, faces=('cima',))
    for (a, b) in ((y0, ya), (yb, y1)):
        c.caixa(x0, x1, a, b, 0.0, 0.15, 'cores', CALCADA, faces=('cima',))
    c.caixa(x0, x1, ya - 0.15, ya, 0.0, 0.16, 'cores', MEIO_FIO, faces=('cima', '+y'))
    c.caixa(x0, x1, yb, yb + 0.15, 0.0, 0.16, 'cores', MEIO_FIO, faces=('cima', '-y'))
    ym, x = (ya + yb) / 2, x0 + 0.5
    r = random.Random(int(x0 * 7 + y0 * 13))
    while x + 2.0 <= x1:                               # faixa amarela gasta: tracejado irregular e desbotado
        if r.random() > 0.2:
            f = r.uniform(0.55, 1.0)
            cor = tuple(ASFALTO[i] + (FAIXA[i] - ASFALTO[i]) * f for i in range(3))
            c.caixa(x, x + r.uniform(1.2, 2.0), ym - 0.06, ym + 0.06, 0.0, 0.03, 'cores', cor, faces=('cima',))
        x += 4.0
    for n in range(int((x1 - x0) * (yb - ya) / 12)):   # remendos de asfalto (mais escuros e mais claros) e manchas de óleo
        px, py = r.uniform(x0, x1 - 1.5), r.uniform(ya, yb - 1.0)
        w, h, k = r.uniform(0.5, 1.6), r.uniform(0.3, 0.9), r.choice((0.88, 0.93, 1.08, 1.14))   # tom perto do asfalto: não parecer placa solta
        c.caixa(px, min(px + w, x1), py, min(py + h, yb), 0.0, 0.0205 + n * 0.0004, 'cores', tuple(v * k for v in ASFALTO), faces=('cima',))
    return ya - 0.4, yb + 0.4


def poste(c, x, y, altura=9.0, transformador=False):
    """Poste de concreto fino (r 12 cm) com cruzeta e braço de luz. Devolve a lista dos 3 pontos (x, y, z) da cruzeta
    onde se prendem os fios (passa-os a fio())."""
    c.cilindro(x, y, 0.15, 0.13, altura - 0.15, CINZA_POSTE, lados=8)
    zc = altura - 0.6
    c.caixa(x - 0.06, x + 0.06, y - 0.8, y + 0.8, zc - 0.08, zc + 0.04, 'cores', CINZA_POSTE)   # cruzeta
    c.caixa(x - 0.04, x + 0.04, y, y + 1.4, altura - 1.6, altura - 1.52, 'cores', CINZA_FERRO)  # braço da luz
    c.caixa(x - 0.12, x + 0.12, y + 1.25, y + 1.6, altura - 1.7, altura - 1.6, 'cores', (0.9, 0.9, 0.85))
    if transformador:
        c.cilindro(x, y - 0.45, altura - 2.6, 0.28, 0.8, (0.45, 0.47, 0.46), lados=10)
    return [(x, y - 0.7, zc + 0.05), (x, y, zc + 0.05), (x, y + 0.7, zc + 0.05)]


def fio(c, a, b, barriga=0.35, grossura=0.025, cor=PRETO_FIO, pedacos=10):
    """Cabo fino e preto de a até b (pontos (x, y, z)), caindo `barriga` metros no meio (catenária).
    Use para ligar poste a poste e poste a casa. Nunca faças fios com caixas largas ou planos."""
    g = grossura / 2
    pts = []
    for i in range(pedacos + 1):
        t = i / pedacos
        pts.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
                    a[2] + (b[2] - a[2]) * t - barriga * 4 * t * (1 - t)))
    for p, q in zip(pts, pts[1:]):
        dx, dy = q[0] - p[0], q[1] - p[1]
        n = math.hypot(dx, dy) or 1.0
        ox, oy = -dy / n * g, dx / n * g          # lado (horizontal, perpendicular ao fio)
        cima = [(p[0] + ox, p[1] + oy, p[2] + g), (q[0] + ox, q[1] + oy, q[2] + g), (q[0] - ox, q[1] - oy, q[2] + g), (p[0] - ox, p[1] - oy, p[2] + g)]
        baixo = [(p[0] - ox, p[1] - oy, p[2] - g), (q[0] - ox, q[1] - oy, q[2] - g), (q[0] + ox, q[1] + oy, q[2] - g), (p[0] + ox, p[1] + oy, p[2] - g)]
        lado1 = [(p[0] + ox, p[1] + oy, p[2] - g), (q[0] + ox, q[1] + oy, q[2] - g), (q[0] + ox, q[1] + oy, q[2] + g), (p[0] + ox, p[1] + oy, p[2] + g)]
        lado2 = [(p[0] - ox, p[1] - oy, p[2] + g), (q[0] - ox, q[1] - oy, q[2] + g), (q[0] - ox, q[1] - oy, q[2] - g), (p[0] - ox, p[1] - oy, p[2] - g)]
        for vs in (cima, baixo, lado1, lado2):
            c.quad(vs, [(0, 0)] * 4, 'cores', cor)


def limpar_cena():
    """Começa de uma cena vazia (sem o cubo, a câmara e a luz de fábrica)."""
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)


def salvar(ob, nome, previa_png=True, cam_loc=(21, -24, 17), cam_rot=(62, 0, 41), lente=38, tarde=True):
    """Exporta o objeto para ferramentas/glb/oficina/<nome>.glb e (opcional) faz o render <nome>.png.
    nome: só letras minúsculas, algarismos e _ (3 a 40). tarde=True (padrão): luz de fim de tarde das referências.
    Devolve o nº de triângulos e imprime-o."""
    if not re.fullmatch(r'[a-z0-9_]{3,40}', nome or ''):
        raise ValueError('nome inválido para salvar: use a-z, 0-9 e _')
    os.makedirs(SAIDA, exist_ok=True)
    tri = triangulos(ob)
    exportar(os.path.join(SAIDA, nome + '.glb'), so_selecionado=ob)
    if previa_png:
        previa(os.path.join(SAIDA, nome + '.png'), cam_loc=cam_loc, cam_rot=cam_rot, lente=lente, res=(1280, 720), amostras=24, tarde=tarde)
    print('OFICINA_RESULTADO', nome, 'triangulos', tri)
    return tri
