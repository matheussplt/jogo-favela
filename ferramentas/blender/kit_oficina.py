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
           'escada_externa', 'pilotis', 'churrasqueira', 'tanque', 'escada_lances', 'triangulos', 'limpar_cena', 'salvar', 'rua', 'poste', 'fio', 'pessoa', 'carro', 'mota', 'mesa_plastico', 'engradados', 'letreiro', 'grafite', 'nuvens', 'modelo', 'MODELOS_VIDA', 'terreno']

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


# ---------------- vida na rua: peças prontas (não reinventar em cada tarefa) ----------------
PELES = [(0.87, 0.68, 0.53), (0.72, 0.5, 0.36), (0.55, 0.36, 0.24), (0.38, 0.24, 0.16)]
CORES_CARRO = [(0.8, 0.8, 0.78), (0.15, 0.15, 0.16), (0.55, 0.06, 0.06), (0.62, 0.62, 0.64), (0.12, 0.25, 0.5), (0.85, 0.7, 0.12)]


def _caixa_girada(c, x, y, eixo):
    """caixa em coordenadas locais (frente = +x); eixo='y' gira 90 graus (frente = +y)."""
    def b(a0, a1, b0, b1, z0, z1, cor):
        if eixo == 'y':
            c.caixa(x - b1, x - b0, y + a0, y + a1, z0, z1, 'cores', cor)
        else:
            c.caixa(x + a0, x + a1, y + b0, y + b1, z0, z1, 'cores', cor)
    return b


def pessoa(c, x, y, z=0.15, semente=0, sentado=False, andando=False):
    """Pessoa de 1,7 m (ou sentada, 1,3 m) de pé em (x, y) com os pés em z (0.15 = em cima da calçada).
    Roupa, pele e cabelo sorteados pela semente. Precisa de mats(...) já chamado."""
    r = random.Random(semente)
    pele, roupa = r.choice(PELES), r.choice(ROUPAS)
    calca = r.choice([(0.18, 0.24, 0.4), (0.12, 0.12, 0.13), (0.45, 0.4, 0.32), pele])
    if sentado:
        c.caixa(x - 0.2, x + 0.2, y - 0.15, y + 0.3, z + 0.42, z + 0.55, 'cores', calca)       # coxas
        c.caixa(x - 0.2, x + 0.2, y + 0.18, y + 0.3, z, z + 0.45, 'cores', calca)             # pernas
        t0 = z + 0.55
    else:
        passo = 0.16 if andando else 0.0                     # a andar: uma perna à frente, a outra atrás
        for dx, dy in ((-0.11, -passo), (0.03, passo)):
            c.caixa(x + dx, x + dx + 0.09, y + dy - 0.07, y + dy + 0.07, z, z + 0.85, 'cores', calca)
        t0 = z + 0.85
    c.caixa(x - 0.2, x + 0.2, y - 0.11, y + 0.11, t0, t0 + 0.55, 'cores', roupa)               # tronco
    for dx, dy in ((-0.27, 0.12 if andando else 0), (0.2, -0.12 if andando else 0)):
        c.caixa(x + dx, x + dx + 0.07, y + dy - 0.05, y + dy + 0.05, t0 + 0.05, t0 + 0.52, 'cores', pele)  # braços
    c.cilindro(x, y, t0 + 0.55, 0.06, 0.07, pele, lados=6)                                     # pescoço
    c.cilindro(x, y, t0 + 0.6, 0.11, 0.22, pele, lados=8)                                       # cabeça
    c.cilindro(x, y + 0.01, t0 + 0.75, 0.12, 0.09, r.choice([(0.08, 0.06, 0.05), (0.2, 0.13, 0.08), (0.05, 0.05, 0.05)]), lados=8)


def carro(c, x, y, z=0.0, cor=None, eixo='x', semente=0):
    """Carro popular (4,0 x 1,7 m) com o centro em (x, y), rodas no chão z (0.0 = asfalto). eixo='x' ao longo da rua."""
    r = random.Random(semente)
    cor = cor or r.choice(CORES_CARRO)
    b = _caixa_girada(c, x, y, eixo)
    vidro, pneu = (0.08, 0.1, 0.12), (0.05, 0.05, 0.05)
    for a in (-1.35, 1.0):
        for lb in (-0.88, 0.63):
            b(a, a + 0.6, lb, lb + 0.25, z, z + 0.6, pneu)                     # rodas
    b(-2.0, 2.0, -0.85, 0.85, z + 0.3, z + 0.85, cor)                          # carroceria
    b(-1.0, 0.9, -0.78, 0.78, z + 0.85, z + 1.35, vidro)                        # vidros
    b(-0.95, 0.85, -0.8, 0.8, z + 1.33, z + 1.42, cor)                          # teto
    b(1.98, 2.03, -0.75, -0.45, z + 0.6, z + 0.75, (0.95, 0.95, 0.85))          # faróis
    b(1.98, 2.03, 0.45, 0.75, z + 0.6, z + 0.75, (0.95, 0.95, 0.85))
    b(-2.03, -1.98, -0.75, -0.5, z + 0.62, z + 0.76, (0.7, 0.05, 0.05))         # lanternas
    b(-2.03, -1.98, 0.5, 0.75, z + 0.62, z + 0.76, (0.7, 0.05, 0.05))


def mota(c, x, y, z=0.0, cor=None, eixo='x', semente=0):
    """Mota de 2,0 m (tipo CG) com o centro em (x, y), rodas no chão z. Rodas = discos em pé (não caixas largas)."""
    r = random.Random(semente)
    cor = cor or r.choice([(0.7, 0.05, 0.05), (0.1, 0.1, 0.12), (0.12, 0.25, 0.55), (0.85, 0.85, 0.85)])
    b = _caixa_girada(c, x, y, eixo)
    pneu, metal = (0.04, 0.04, 0.04), (0.55, 0.56, 0.58)
    for a in (-0.95, 0.65):
        b(a, a + 0.3, -0.05, 0.05, z + 0.12, z + 0.48, pneu)                   # roda (perfil)
        b(a + 0.05, a + 0.25, -0.05, 0.05, z, z + 0.6, pneu)
    b(-0.6, 0.6, -0.1, 0.1, z + 0.45, z + 0.62, metal)                          # quadro
    b(-0.15, 0.4, -0.16, 0.16, z + 0.6, z + 0.85, cor)                          # tanque
    b(-0.75, -0.1, -0.15, 0.15, z + 0.72, z + 0.82, (0.06, 0.06, 0.06))         # banco
    b(0.62, 0.7, -0.05, 0.05, z + 0.4, z + 1.05, metal)                         # garfo
    b(0.6, 0.68, -0.38, 0.38, z + 1.0, z + 1.05, metal)                         # guidão


def mesa_plastico(c, x, y, z=0.15, cor=(0.92, 0.92, 0.9), cadeiras=4, gente=0, semente=0):
    """Mesa de plástico de bar (0,7 m) com até 4 cadeiras em volta e `gente` pessoas sentadas. z = 0.15 na calçada."""
    for dx, dy in ((-0.3, -0.3), (0.26, -0.3), (-0.3, 0.26), (0.26, 0.26)):
        c.caixa(x + dx, x + dx + 0.04, y + dy, y + dy + 0.04, z, z + 0.7, 'cores', cor)
    c.caixa(x - 0.36, x + 0.36, y - 0.36, y + 0.36, z + 0.7, z + 0.74, 'cores', cor)
    lugares = [(0, -0.65, 0), (0, 0.65, 1), (-0.65, 0, 2), (0.65, 0, 3)][:cadeiras]
    for k, (dx, dy, lado) in enumerate(lugares):
        cx, cy = x + dx, y + dy
        c.caixa(cx - 0.22, cx + 0.22, cy - 0.22, cy + 0.22, z + 0.42, z + 0.46, 'cores', cor)      # assento
        ox, oy = [(0, -0.22), (0, 0.22), (-0.22, 0), (0.22, 0)][lado]
        if lado < 2:
            c.caixa(cx - 0.22, cx + 0.22, cy + oy - 0.02, cy + oy + 0.02, z + 0.46, z + 0.85, 'cores', cor)
        else:
            c.caixa(cx + ox - 0.02, cx + ox + 0.02, cy - 0.22, cy + 0.22, z + 0.46, z + 0.85, 'cores', cor)
        for lx in (-0.2, 0.17):
            for ly in (-0.2, 0.17):
                c.caixa(cx + lx, cx + lx + 0.03, cy + ly, cy + ly + 0.03, z, z + 0.42, 'cores', cor)
        if k < gente:
            pessoa(c, cx, cy, z, semente=semente + k, sentado=True)


def engradados(c, x, y, z=0.15, n=4, cor=(0.75, 0.1, 0.08)):
    """Pilha de `n` engradados de cerveja (0,4 x 0,3 x 0,3 m) encostada em (x, y), a partir de z."""
    for i in range(n):
        dz, dx = z + (i % 3) * 0.3, (i // 3) * 0.42
        c.caixa(x + dx, x + dx + 0.4, y, y + 0.3, dz, dz + 0.29, 'cores', cor)
        c.caixa(x + dx + 0.03, x + dx + 0.37, y + 0.03, y + 0.27, dz + 0.29, dz + 0.3, 'cores', (0.35, 0.25, 0.08))


# ---------------- letreiros e grafites (letras de verdade, sem fonte externa) ----------------
# letra 5 x 7 em "pixels" (# = tinta). Acentos são tirados (Á -> A, Ç -> C).
_F = {
 'A': ' ### #   ##   #######   ##   ##   #',
 'B': '#### #   ##   ##### #   ##   ##### ',
 'C': ' ### #   ##    #    #    #   # ### ',
 'D': '#### #   ##   ##   ##   ##   ##### ',
 'E': '######    #    #### #    #    #####',
 'F': '######    #    #### #    #    #    ',
 'G': ' ### #   ##    # ####   ##   # ### ',
 'H': '#   ##   ##   #######   ##   ##   #',
 'I': ' ###   #    #    #    #    #   ### ',
 'J': '  ###   #    #    #    # #  #  ##  ',
 'K': '#   ##  # # #  ##   # #  #  # #   #',
 'L': '#    #    #    #    #    #    #####',
 'M': '#   ### ### # ## # ##   ##   ##   #',
 'N': '#   ###  ## # ##  ###   ##   ##   #',
 'O': ' ### #   ##   ##   ##   ##   # ### ',
 'P': '#### #   ##   ##### #    #    #    ',
 'Q': ' ### #   ##   ##   ## # ##  #  ## #',
 'R': '#### #   ##   ##### # #  #  # #   #',
 'S': ' #####    #     ###     #    ##### ',
 'T': '#####  #    #    #    #    #    #  ',
 'U': '#   ##   ##   ##   ##   ##   # ### ',
 'V': '#   ##   ##   ##   ##   # # #   #  ',
 'W': '#   ##   ##   ## # ## # ## # # # # ',
 'X': '#   ##   # # #   #   # # #   ##   #',
 'Y': '#   ##   # # #   #    #    #    #  ',
 'Z': '#####    #   #   #   #   #    #####',
 '0': ' ### #   ##  ### # ###  ##   # ### ',
 '1': '  #   ##    #    #    #    #   ### ',
 '2': ' ### #   #    #   #   #   #   #####',
 '3': '#####   #   #     #     ##   # ### ',
 '4': '   #   ##  # # #  # #####   #    # ',
 '5': '######    ####     #    ##   # ### ',
 '6': '  ##  #   #    #### #   ##   # ### ',
 '7': '#####    #   #   #   #    #    #   ',
 '8': ' ### #   ##   # ### #   ##   # ### ',
 '9': ' ### #   ##   # ####    #   #  ##  ',
 '!': '  #    #    #    #    #         #  ',
 '-': '                ###                ',
 '.': '                                #  ',
 "'": '  #    #                           ',
 '&': ' ##  #  # # #   #   # # ##  #  ## #',
}
_ACENTOS = str.maketrans('ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç', 'AAAAEEIOOOUCaaaaeeiooouc')


def _letras(c, texto, x0, y, z0, px, cor, face='-y', jitter=0.0, semente=0, contorno=None):
    """Desenha o texto com letras de 5 x 7 quadradinhos de lado `px`, a começar em x0 (base em z0), na face `face`
    ('-y' = parede virada para -y, letras saem 1 cm para fora). Devolve a largura usada."""
    r = random.Random(semente)
    x = x0
    sinal = -1 if face == '-y' else 1
    for ch in texto.translate(_ACENTOS).upper():
        g = _F.get(ch)
        if g is None:
            x += 4 * px
            continue
        g = g.ljust(35)
        dz = r.uniform(-jitter, jitter) * 7 * px
        for i, k in enumerate(g[:35]):
            if k != '#':
                continue
            col, lin = i % 5, i // 5
            a, b = x + col * px, z0 + dz + (6 - lin) * px
            if contorno is not None:
                c.caixa(a - px * 0.35, a + px * 1.35, y + sinal * 0.006 - 0.003, y + sinal * 0.006 + 0.003, b - px * 0.35, b + px * 1.35,
                        'cores', contorno, faces=(face,))
            j = px * 0.12 * r.random() if jitter else 0
            c.caixa(a - j, a + px + j, y + sinal * 0.012 - 0.003, y + sinal * 0.012 + 0.003, b - j, b + px + j, 'cores', cor, faces=(face,))
        x += 6 * px
    return x - x0


def letreiro(c, x0, x1, y, z0, z1, texto, fundo=(0.95, 0.8, 0.15), cor_letra=(0.7, 0.08, 0.05), face='-y', faixa=None):
    """Placa pintada de loja/bar presa na fachada (de x0 a x1, de z0 a z1, na parede y), com o TEXTO em letras de
    verdade, centrado. `faixa` = cor de uma faixa fina em baixo (opcional). Ex.: letreiro(c, 1, 5, 0, 3.0, 3.6, 'BAR DO ZE')."""
    sinal = -1 if face == '-y' else 1
    c.caixa(x0, x1, min(y, y + sinal * 0.05), max(y, y + sinal * 0.05), z0, z1, 'cores', fundo)
    yf = y + sinal * 0.05
    if faixa:
        c.caixa(x0, x1, yf + sinal * 0.004 - 0.002, yf + sinal * 0.004 + 0.002, z0 + 0.03, z0 + 0.09, 'cores', faixa, faces=(face,))
    n = max(1, len(texto))
    px = min((x1 - x0) * 0.9 / (6 * n), (z1 - z0) * 0.7 / 7)
    larg = 6 * n * px - px
    _letras(c, texto, (x0 + x1) / 2 - larg / 2, yf, (z0 + z1) / 2 - 3.5 * px, px, cor_letra, face)


def grafite(c, x0, y, z0, texto, altura=0.7, cor=None, contorno=(0.05, 0.05, 0.05), face='-y', semente=0):
    """Pichação/grafite de spray na parede: letras tortas (sobem e descem), com contorno escuro.
    altura = altura das letras em metros. Ex.: grafite(c, 2, 0, 0.6, 'MENGAO', cor=(0.8, 0.05, 0.05))."""
    r = random.Random(semente)
    cor = cor or r.choice([(0.85, 0.1, 0.1), (0.1, 0.35, 0.8), (0.95, 0.75, 0.1), (0.1, 0.6, 0.25), (0.92, 0.92, 0.9), (0.6, 0.15, 0.6)])
    return _letras(c, texto, x0, y, z0, altura / 7, cor, face, jitter=0.06, semente=semente, contorno=contorno)


def nuvens(c, n=6, distancia=140, semente=3):
    """Nuvens baixas e achatadas ao longe (atrás das casas), para o céu não ficar liso. Ficam no mesmo objeto."""
    r = random.Random(semente)
    for k in range(n):
        ang = math.radians(r.uniform(40, 140))
        cx, cy, cz = math.cos(ang) * distancia, math.sin(ang) * distancia, r.uniform(25, 45)
        for _ in range(4):
            dx, dz = r.uniform(-12, 12), r.uniform(-2, 3)
            rr = r.uniform(5, 10)
            c.caixa(cx + dx - rr, cx + dx + rr, cy - rr * 0.5, cy + rr * 0.5, cz + dz, cz + dz + rr * 0.45, 'cores', (0.97, 0.97, 0.98))
# ---------------- modelos prontos da biblioteca (pessoas e veículos aprovados pelo dono) ----------------
VIDA = os.path.join(RAIZ, 'ferramentas', 'glb', 'vida')
MODELOS_VIDA = ('adulta', 'jovem', 'trabalhador', 'comerciante', 'moto', 'hatchback', 'sedan', 'carrinha')
_IMPORTADOS = []


def modelo(nome, x, y, z=0.0, giro=0.0, escala=1.0):
    """Põe um modelo pronto da biblioteca na cena: pessoas 'adulta', 'jovem', 'trabalhador', 'comerciante' e veículos
    'moto', 'hatchback', 'sedan', 'carrinha' (tamanho real, em metros). (x, y, z) = onde fica o pé/as rodas
    (z = 0.15 em cima da calçada, 0.0 no asfalto). giro em graus à volta do eixo vertical (0 = de frente para -y,
    para a câmara; 90 = de frente para +x). Entra no mesmo .glb quando se chama salvar()."""
    if nome not in MODELOS_VIDA:
        raise ValueError('KIT: modelo desconhecido %r; use um de %s' % (nome, ', '.join(MODELOS_VIDA)))
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(VIDA, nome + '.glb'))
    novos = [o for o in bpy.data.objects if o not in antes]
    raizes = [o for o in novos if o.parent is None]
    for r in raizes:
        r.location = (r.location[0] * escala + x, r.location[1] * escala + y, r.location[2] * escala + z)
        r.rotation_mode = 'XYZ'
        r.rotation_euler[2] += math.radians(giro)
        r.scale = tuple(v * escala for v in r.scale)
    _IMPORTADOS.extend(novos)


def _juntar_importados(ob):
    """Cola os modelos da biblioteca dentro do objeto principal (para exportar um .glb só)."""
    vivos = [o for o in _IMPORTADOS if o.name in bpy.data.objects]
    _IMPORTADOS.clear()
    if not vivos:
        return
    bpy.context.view_layer.update()
    malhas = []
    for o in vivos:
        if o.type == 'MESH':
            m = o.matrix_world.copy()
            o.parent = None
            o.data = o.data.copy()
            o.data.transform(m)
            o.matrix_world = m.__class__.Identity(4)
            malhas.append(o)
    for o in vivos:
        if o.type != 'MESH':
            bpy.data.objects.remove(o, do_unlink=True)
    if not malhas:
        return
    ob.data.transform(ob.matrix_world)
    ob.matrix_world = ob.matrix_world.__class__.Identity(4)
    bpy.ops.object.select_all(action='DESELECT')
    for o in malhas:
        o.select_set(True)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.join()


def limpar_cena():
    """Começa de uma cena vazia (sem o cubo, a câmara e a luz de fábrica)."""
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)


def salvar(ob, nome, previa_png=True, cam_loc=(21, -24, 17), cam_rot=(62, 0, 41), lente=38, tarde=True):
    """Exporta o objeto para ferramentas/glb/oficina/<nome>.glb e (opcional) faz o render <nome>.png.
    nome: só letras minúsculas, algarismos e _ (3 a 40). tarde=True (padrão): luz de fim de tarde das referências.
    Devolve o nº de triângulos e imprime-o."""
    for sobra in [o for o in bpy.data.objects if o.name in ('Cube', 'Camera', 'Light') and o is not ob]:
        bpy.data.objects.remove(sobra, do_unlink=True)   # o cubo/câmara/luz de fábrica do Blender (a "caixa branca")
    if not re.fullmatch(r'[a-z0-9_]{3,40}', nome or ''):
        raise ValueError('nome inválido para salvar: use a-z, 0-9 e _')
    _juntar_importados(ob)
    os.makedirs(SAIDA, exist_ok=True)
    tri = triangulos(ob)
    exportar(os.path.join(SAIDA, nome + '.glb'), so_selecionado=ob)
    if previa_png:
        previa(os.path.join(SAIDA, nome + '.png'), cam_loc=cam_loc, cam_rot=cam_rot, lente=lente, res=(1280, 720), amostras=24, tarde=tarde)
    print('OFICINA_RESULTADO', nome, 'triangulos', tri)
    return tri

# ---------------- terreno liso (encosta, morro, serra) ----------------
RELVA = (0.24, 0.40, 0.15)
CAPIM_SECO = (0.58, 0.52, 0.30)
TERRA = (0.50, 0.36, 0.22)
GRANITO = (0.62, 0.59, 0.55)


def terreno(c, altura, x0, x1, y0, y1, passo=1.0, semente=0, rocha=1.1, seco=0.45):
    """Chão LISO de encosta: vértices ligados e sombreado suave (sem facetas nem degraus).
    altura = função altura(x, y) -> z em metros (ex.: def alt(x, y): return 0.35 * max(0, y) + 2 * math.sin(x / 9)).
    Pinta sozinho pela inclinação: plano = relva, médio (> seco) = capim seco e terra, muito inclinado (> rocha) = granito claro.
    PAREDÃO DE PEDRA: faça a altura subir depressa (ex.: +10 m em 6 m) — fica granito sozinho.
    passo = tamanho de cada quadrado (1.0 perto; 2.0 para serra ao longe). Vai para o mesmo objeto (material 'cores')."""
    nx, ny = max(1, int(round((x1 - x0) / passo))), max(1, int(round((y1 - y0) / passo)))
    if nx * ny > 60000:
        raise ValueError('KIT: terreno grande demais (%d quadrados); aumente o passo' % (nx * ny))
    r = random.Random(semente)
    grade = {}

    def ruido(x, y, cel):                                   # manchas suaves (value noise), sem listras
        gx, gy = math.floor(x / cel), math.floor(y / cel)
        fx, fy = x / cel - gx, y / cel - gy
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
        def v(a, b):
            k = (a, b, cel)
            if k not in grade: grade[k] = r.random()
            return grade[k]
        return (v(gx, gy) * (1 - fx) * (1 - fy) + v(gx + 1, gy) * fx * (1 - fy)
                + v(gx, gy + 1) * (1 - fx) * fy + v(gx + 1, gy + 1) * fx * fy)
    mi = c.slots.index('cores')
    vs, cores = {}, {}
    for i in range(nx + 1):
        for j in range(ny + 1):
            x, y = x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny
            z = altura(x, y)
            gx = (altura(x + 0.5, y) - altura(x - 0.5, y))
            gy = (altura(x, y + 0.5) - altura(x, y - 0.5))
            inc = math.hypot(gx, gy)                       # 1.0 = 45 graus
            ru = 0.7 * ruido(x, y, 9.0) + 0.3 * ruido(x, y, 3.0)
            def suave(a, b, v):
                t = max(0.0, min(1.0, (v - a) / (b - a)))
                return t * t * (3 - 2 * t)
            mix = lambda p, q, t: tuple(a + (b - a) * t for a, b in zip(p, q))
            verde = mix(RELVA, CAPIM_SECO, 0.45 * ru)
            seca = mix(CAPIM_SECO, TERRA, suave(0.35, 0.75, ruido(x, y, 4.0)))
            pedra = tuple(v * (0.72 + 0.32 * ruido(x, y, 1.6)) for v in GRANITO)   # veios escuros na rocha
            cor = mix(verde, seca, suave(seco - 0.2, seco + 0.25, inc + 0.4 * (ru - 0.5)))
            cor = mix(cor, pedra, suave(rocha - 0.25, rocha + 0.2, inc + 0.3 * (ru - 0.5)))
            vs[i, j] = c.bm.verts.new((x, y, z))
            cores[i, j] = cor
    for i in range(nx):
        for j in range(ny):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            f = c.bm.faces.new([vs[k] for k in q])
            f.material_index = mi
            f.smooth = True
            for l, k in zip(f.loops, q):
                l[c.uv].uv = (0, 0)
                l[c.col] = (*cores[k], 1)
