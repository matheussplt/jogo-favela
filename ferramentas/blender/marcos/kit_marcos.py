"""Kit dos MARCOS dos bairros (Igreja da Penha, Mercadão, igreja de Irajá...). Corre no Blender 4.2 (ou `pip install bpy==4.2.0`).

Medidas = unidades do JOGO: 1 lote = 1 x 1; um andar = 0,30; uma pessoa = 0,09. x = direita, y = fundo (a FRENTE é -y), z = altura.
Tudo é cor por vértice ('#rrggbb'), sem texturas. O kit escurece os cantos (oclusão calculada com raios no Blender) e grava um .glb
com até 3 peças: 'solido', 'holofote' (parede iluminada à noite) e 'luz' (acende à noite: globos, janelas).
"""
import bpy, math, os, random, sys
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

def rgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(k * 2 for k in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))

def mistura(a, b, f):
    a, b = rgb(a), rgb(b)
    return '#%02x%02x%02x' % tuple(int(255 * (x + (y - x) * f)) for x, y in zip(a, b))


# ---------- letras em matriz 5x7 (barrinhas) ----------
FONTE = {
 '0': ["01110","10001","10011","10101","11001","10001","01110"],
 '1': ["00100","01100","00100","00100","00100","00100","01110"],
 '2': ["01110","10001","00001","00010","00100","01000","11111"],
 '3': ["11110","00001","00001","01110","00001","00001","11110"],
 '4': ["00010","00110","01010","10010","11111","00010","00010"],
 '5': ["11111","10000","11110","00001","00001","10001","01110"],
 '6': ["00110","01000","10000","11110","10001","10001","01110"],
 '7': ["11111","00001","00010","00100","01000","01000","01000"],
 '8': ["01110","10001","10001","01110","10001","10001","01110"],
 '9': ["01110","10001","10001","01111","00001","00010","01100"],
 'A': ["01110","10001","10001","11111","10001","10001","10001"],
 'B': ["11110","10001","10001","11110","10001","10001","11110"],
 'C': ["01110","10001","10000","10000","10000","10001","01110"],
 'D': ["11110","10001","10001","10001","10001","10001","11110"],
 'E': ["11111","10000","10000","11110","10000","10000","11111"],
 'F': ["11111","10000","10000","11110","10000","10000","10000"],
 'G': ["01110","10001","10000","10111","10001","10001","01110"],
 'H': ["10001","10001","10001","11111","10001","10001","10001"],
 'I': ["01110","00100","00100","00100","00100","00100","01110"],
 'J': ["00111","00010","00010","00010","00010","10010","01100"],
 'K': ["10001","10010","10100","11000","10100","10010","10001"],
 'L': ["10000","10000","10000","10000","10000","10000","11111"],
 'M': ["10001","11011","10101","10101","10001","10001","10001"],
 'N': ["10001","11001","10101","10011","10001","10001","10001"],
 'O': ["01110","10001","10001","10001","10001","10001","01110"],
 'P': ["11110","10001","10001","11110","10000","10000","10000"],
 'Q': ["01110","10001","10001","10001","10101","10010","01101"],
 'R': ["11110","10001","10001","11110","10100","10010","10001"],
 'S': ["01111","10000","10000","01110","00001","00001","11110"],
 'T': ["11111","00100","00100","00100","00100","00100","00100"],
 'U': ["10001","10001","10001","10001","10001","10001","01110"],
 'V': ["10001","10001","10001","10001","10001","01010","00100"],
 'W': ["10001","10001","10001","10101","10101","11011","10001"],
 'X': ["10001","10001","01010","00100","01010","10001","10001"],
 'Y': ["10001","10001","01010","00100","00100","00100","00100"],
 'Z': ["11111","00001","00010","00100","01000","10000","11111"],
 ' ': ["00000"]*7,
}

def letras(m, texto, cx, y, z, alt, cor, larg_max=9, prof=0.004):
    """palavra em caixinhas na fachada y (virada para -y), centrada em cx, base z, altura alt; encolhe na largura para caber em larg_max"""
    n = len(texto); u = min(alt / 7, larg_max / (n * 6 - 1)); v = alt / 7; x0 = cx - u * (n * 6 - 1) / 2
    for k, ch in enumerate(texto):
        for r, linha in enumerate(FONTE.get(ch.upper(), FONTE[' '])):
            c = 0
            while c < 5:                      # junta os quadradinhos seguidos numa barra só (menos triângulos)
                if linha[c:c + 1] != '1': c += 1; continue
                d = c
                while linha[d:d + 1] == '1': d += 1
                xa = x0 + (k * 6 + c) * u; za = z + (6 - r) * v
                m._f([(xa, y - prof, za), (xa + (d - c) * u, y - prof, za), (xa + (d - c) * u, y - prof, za + v), (xa, y - prof, za + v)], cor, False)
                c = d


class Marco:
    def __init__(self, semente=1):
        self.v, self.f, self.c, self.p, self.liso = [], [], [], [], []
        self.peca = 'solido'          # muda para 'holofote' ou 'luz' e as peças seguintes vão para lá
        self.passo = 0.22             # faces grandes são cortadas neste tamanho (para a sombra dos cantos aparecer)
        self.sorte = random.Random(semente)
        self.giro, self.origem = 0.0, (0, 0, 0)   # tudo o que vier depois é girado (radianos, em z) e deslocado

    # ---------- base ----------
    def _pt(self, p):
        c, s = math.cos(self.giro), math.sin(self.giro)
        return (p[0] * c - p[1] * s + self.origem[0], p[0] * s + p[1] * c + self.origem[1], p[2] + self.origem[2])

    def face(self, pts, cor, liso=False):
        """polígono plano (3+ pontos, no sentido anti-horário visto de FORA)"""
        if len(pts) == 4 and not liso:
            a, b, c, d = [Vector(p) for p in pts]
            nu = max(1, min(12, math.ceil(max((b - a).length, (c - d).length) / self.passo)))
            nv = max(1, min(12, math.ceil(max((d - a).length, (c - b).length) / self.passo)))
            if nu * nv > 1:
                q = lambda u, v: tuple((a.lerp(b, u)).lerp(d.lerp(c, u), v))
                for i in range(nu):
                    for j in range(nv):
                        self._f([q(i / nu, j / nv), q((i + 1) / nu, j / nv), q((i + 1) / nu, (j + 1) / nv), q(i / nu, (j + 1) / nv)], cor, False)
                return
        self._f(pts, cor, liso)

    def _f(self, pts, cor, liso):
        i = len(self.v)
        self.v += [self._pt(p) for p in pts]
        self.f.append(tuple(range(i, i + len(pts))))
        self.c.append([rgb(cor)] * len(pts) if isinstance(cor, str) else [rgb(k) for k in cor])
        self.p.append(self.peca); self.liso.append(liso)

    def _antihorario(self, pts):
        area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
        return list(pts) if area > 0 else list(reversed(pts))

    # ---------- formas ----------
    def caixa(self, x0, x1, y0, y1, z0, z1, cor, topo=None, fundo=False):
        """caixa reta; topo = cor da face de cima (senão a mesma); fundo=True fecha por baixo"""
        a = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        for i in range(4):
            p, q = a[i], a[(i + 1) % 4]
            self.face([(*p, z0), (*q, z0), (*q, z1), (*p, z1)], cor)
        self.face([(*p, z1) for p in a], topo or cor)
        if fundo: self.face([(*p, z0) for p in reversed(a)], cor)

    def prisma_frente(self, pts, y0, y1, cor, lado=None):
        """polígono desenhado na fachada [(x, z)...] em sentido ANTI-HORÁRIO visto da frente, com espessura de y0 (frente) a y1.
        Bom para frontão, empena, arco, moldura."""
        pts = self._antihorario(pts)
        self._f([(x, y0, z) for x, z in pts], cor, False)
        self._f([(x, y1, z) for x, z in reversed(pts)], cor, False)
        for i in range(len(pts)):
            (xa, za), (xb, zb) = pts[i], pts[(i + 1) % len(pts)]
            self.face([(xb, y0, zb), (xa, y0, za), (xa, y1, za), (xb, y1, zb)], lado or cor)

    def prisma_chao(self, pts, z0, z1, cor, topo=None):
        """polígono visto de cima [(x, y)...] ANTI-HORÁRIO, levantado de z0 a z1 (laje, prédio de planta torta)"""
        pts = self._antihorario(pts)
        for i in range(len(pts)):
            p, q = pts[i], pts[(i + 1) % len(pts)]
            self.face([(*p, z0), (*q, z0), (*q, z1), (*p, z1)], cor)
        self._f([(*p, z1) for p in pts], topo or cor, False)
        self._f([(*p, z0) for p in reversed(pts)], cor, False)

    def tronco(self, x, y, z0, z1, r0, r1, cor, lados=8, liso=False, giro=0.0, topo=True):
        """cilindro/cone/torre: raio r0 embaixo e r1 em cima (r1 = 0 faz ponta). lados=4 + giro=pi/4 = pirâmide alinhada"""
        p = [(math.cos(giro + 2 * math.pi * i / lados), math.sin(giro + 2 * math.pi * i / lados)) for i in range(lados)]
        for i in range(lados):
            (a, b), (c, d) = p[i], p[(i + 1) % lados]
            if r1 < 1e-5: self._f([(x + a * r0, y + b * r0, z0), (x + c * r0, y + d * r0, z0), (x, y, z1)], cor, liso)
            else: self._f([(x + a * r0, y + b * r0, z0), (x + c * r0, y + d * r0, z0), (x + c * r1, y + d * r1, z1), (x + a * r1, y + b * r1, z1)], cor, liso)
        if topo and r1 > 1e-5: self._f([(x + a * r1, y + b * r1, z1) for a, b in p], cor, False)

    def cupula(self, x, y, z, r, cor, altura=None, lados=12, aneis=4):
        """meia-esfera (altura diferente de r = achatada ou esticada)"""
        h = altura or r
        for j in range(aneis):
            a0, a1 = math.pi / 2 * j / aneis, math.pi / 2 * (j + 1) / aneis
            self.tronco(x, y, z + h * math.sin(a0), z + h * math.sin(a1), r * math.cos(a0), r * math.cos(a1) if j < aneis - 1 else 0, cor, lados, True, topo=False)

    def bola(self, x, y, z, r, cor, lados=8):
        for s0, s1 in ((-1, -.5), (-.5, .5), (.5, 1)):
            f = lambda s: r * math.sqrt(max(0, 1 - s * s))
            if s0 == -1:
                p = [(math.cos(2 * math.pi * i / lados), math.sin(2 * math.pi * i / lados)) for i in range(lados)]
                for i in range(lados):
                    (a, b), (c, d) = p[i], p[(i + 1) % lados]
                    self._f([(x, y, z - r), (x + c * f(s1), y + d * f(s1), z + s1 * r), (x + a * f(s1), y + b * f(s1), z + s1 * r)], cor, True)
            else: self.tronco(x, y, z + s0 * r, z + s1 * r, f(s0), f(s1), cor, lados, True, topo=False)

    def cano(self, a, b, r, cor, lados=5):
        """cano/barra de a até b (pontos (x, y, z))"""
        a, b = Vector(a), Vector(b); d = (b - a).normalized()
        u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .95 else Vector((1, 0, 0))).normalized(); w = d.cross(u)
        p = [u * math.cos(2 * math.pi * i / lados) * r + w * math.sin(2 * math.pi * i / lados) * r for i in range(lados)]
        for i in range(lados):
            q = p[(i + 1) % lados]
            self._f([tuple(a + p[i]), tuple(a + q), tuple(b + q), tuple(b + p[i])], cor, True)

    # ---------- pedaços de arquitetura (na fachada: plano y, virada para -y) ----------
    def _arco(self, cx, z0, w, h, n=8):
        """contorno de porta/janela em arco pleno, base z0, largura w, altura total h (anti-horário visto da frente)"""
        r = w / 2; zc = z0 + h - r
        return [(cx - r, z0), (cx + r, z0)] + [(cx + r * math.cos(math.pi * i / n), zc + r * math.sin(math.pi * i / n)) for i in range(n + 1)]

    def vao(self, cx, y, z0, w, h, cor, moldura=None, arco=False, borda=0.015, sai=0.012, divisao=None, acende=False):
        """janela ou porta na parede y: moldura saliente + folha colorida. arco=True = topo redondo.
        divisao = cor dos caixilhos (uma linha em pé e duas deitadas); acende = a folha brilha à noite (usar cor clara)"""
        f = lambda b: self._arco(cx, z0 - b, w + 2 * b, h + 2 * b) if arco else [(cx - w / 2 - b, z0 - b), (cx + w / 2 + b, z0 - b), (cx + w / 2 + b, z0 + h + b), (cx - w / 2 - b, z0 + h + b)]
        if moldura: self.prisma_frente(f(borda), y - sai, y + .002, moldura)
        antes = self.peca
        if acende: self.peca = 'luz'
        self._f([(x, y - (sai + .003 if moldura else .003), z) for x, z in f(0)], cor, False)
        self.peca = antes
        if divisao:
            yy = y - (sai if moldura else 0) - .006; e = min(.006, w * .06)
            topo = z0 + h - (w * .5 if arco else 0)
            self.caixa(cx - e, cx + e, yy, y, z0, z0 + h - .003, divisao)
            for k in (1, 2):
                z = z0 + (topo - z0) * k / 2.2
                self.caixa(cx - w / 2, cx + w / 2, yy, y, z - e, z + e, divisao)

    def disco(self, cx, y, z, r, cor, sai=0.004, lados=14, moldura=None, borda=0.008):
        """círculo na fachada (óculo, relógio), virado para -y"""
        f = lambda q: [(cx + q * math.cos(2 * math.pi * i / lados), z + q * math.sin(2 * math.pi * i / lados)) for i in range(lados)]
        if moldura: self.prisma_frente(f(r + borda), y - sai, y + .002, moldura)
        self._f([(a, y - sai - .003, b) for a, b in f(r)], cor, False)

    def rampa(self, a, b, larg, alto, cor, topo=None):
        """barra inclinada (mureta de escada, viga de trilho) de a até b = (x, y, z) da linha de BAIXO, ao longo de y; largura em x"""
        (x, ya, za), (_, yb, zb) = a, b; h = larg / 2; P = lambda s, y, z: (x + s * h, y, z)
        self.face([P(-1, ya, za + alto), P(1, ya, za + alto), P(1, yb, zb + alto), P(-1, yb, zb + alto)], topo or cor)
        self.face([P(1, ya, za), P(1, yb, zb), P(1, yb, zb + alto), P(1, ya, za + alto)], cor)
        self.face([P(-1, yb, zb), P(-1, ya, za), P(-1, ya, za + alto), P(-1, yb, zb + alto)], cor)
        self.face([P(-1, ya, za), P(1, ya, za), P(1, ya, za + alto), P(-1, ya, za + alto)], cor)
        self.face([P(1, yb, zb), P(-1, yb, zb), P(-1, yb, zb + alto), P(1, yb, zb + alto)], cor)
        self.face([P(-1, yb, zb), P(1, yb, zb), P(1, ya, za), P(-1, ya, za)], cor)

    def balaustres(self, x0, x1, y, z, altura, cor, passo=0.03, esp=0.02):
        """balaustrada ao longo de x"""
        self.caixa(x0, x1, y - esp / 2, y + esp / 2, z, z + altura * .18, cor)
        self.caixa(x0, x1, y - esp / 2, y + esp / 2, z + altura * .8, z + altura, cor, fundo=True)
        n = max(1, int((x1 - x0) / passo))
        for i in range(n):
            x = x0 + (i + .5) * (x1 - x0) / n
            self.tronco(x, y, z + altura * .18, z + altura * .8, esp * .32, esp * .2, cor, 4, topo=False)

    def grade(self, a, b, altura, cor, passo=0.045, r=0.0035, canos=2):
        """gradil/corrimão de ferro de a até b (pontos (x, y, z) do pé; pode subir ladeira)"""
        A, B = Vector(a), Vector(b); n = max(1, round((B - A).length / passo)); up = Vector((0, 0, 1))
        for k in range(canos): h = altura * (1 - k * (.75 / max(1, canos - 1) if canos > 1 else 0)); self.cano(A + up * h, B + up * h, r * 1.3, cor, 4)
        for i in range(n + 1):
            p = A.lerp(B, i / n); self.cano(p, p + up * altura, r, cor, 3)

    def cruz(self, x, y, z, h, cor, r=0.006):
        self.caixa(x - r, x + r, y - r, y + r, z, z + h, cor)
        self.caixa(x - h * .28, x + h * .28, y - r, y + r, z + h * .62, z + h * .62 + 2 * r, cor, fundo=True)

    def poste_globo(self, x, y, z, h=0.24, cor='#23272b'):
        """poste preto de ferro com globo branco (acende à noite)"""
        self.tronco(x, y, z, z + .02, .012, .009, cor, 6); self.cano((x, y, z), (x, y, z + h), .0045, cor)
        a = self.peca; self.peca = 'luz'; self.bola(x, y, z + h + .014, .017, '#fff6dd', 6); self.peca = a

    def pessoa(self, x, y, z, giro=None):
        s = self.sorte
        roupa = s.choice(['#c8443c', '#2f6fb0', '#f0efe8', '#e8b83a', '#3c8a57', '#2d2f36', '#d97a9b', '#7fa8c9'])
        calca = s.choice(['#2b3550', '#3a3a3d', '#8b7a5c', '#5c6b80']); pele = s.choice(['#8a5a3c', '#a9714b', '#5f3d29', '#c99470'])
        self.caixa(x - .009, x + .009, y - .006, y + .006, z, z + .038, calca)
        self.caixa(x - .013, x + .013, y - .008, y + .008, z + .038, z + .07, roupa)
        self.bola(x, y, z + .08, .0095, pele, 5)

    def arvore(self, x, y, z, r=0.12, h=None, cor=None):
        """amendoeira/mangueira: tronco + 3 a 5 copas irregulares"""
        s = self.sorte; h = h or r * .95; cor = cor or s.choice(['#4c8433', '#437a2f', '#5a9138', '#3d6f2f'])
        self.cano((x, y, z - .03), (x, y, z + h), r * .09, '#5b4a3a', 5)
        for i in range(4):
            a = s.random() * 6.28; d = r * (.45 if i else 0); k = r * (.62 if i else .8)
            self._folha(x + math.cos(a) * d, y + math.sin(a) * d, z + h + s.uniform(-.1, .35) * r, k, mistura(cor, '#86a848', s.random() * .3))

    def _folha(self, x, y, z, r, cor):
        s = self.sorte; n = 7
        an = [(-.62, .55), (0, 1), (.6, .74), (.85, 0)]
        P = [[(x + math.cos(6.283 * i / n + j) * r * q * s.uniform(.82, 1.15), y + math.sin(6.283 * i / n + j) * r * q * s.uniform(.82, 1.15), z + r * 1.0 * k) for i in range(n)] for j, (k, q) in enumerate(an[:3])]
        t = (x, y, z + r * .98)
        esc = mistura(cor, '#1d2a18', .22)
        for j in range(2):
            for i in range(n): self._f([P[j][i], P[j][(i + 1) % n], P[j + 1][(i + 1) % n], P[j + 1][i]], esc if j == 0 else cor, True)
        for i in range(n): self._f([P[2][i], P[2][(i + 1) % n], t], mistura(cor, '#b7c26a', .2), True)

    def palmeira(self, x, y, z, h=0.45):
        s = self.sorte; self.cano((x, y, z), (x, y, z + h), .011, '#8b7f6d', 5)
        for i in range(9):
            a = 6.283 * i / 9 + s.random() * .3; L = h * .38; e = .02
            p = [(x + math.cos(a) * L * k, y + math.sin(a) * L * k, z + h + L * q) for k, q in ((0, 0), (.45, .22), (.85, .02), (1.05, -.25))]
            n = (-math.sin(a) * e, math.cos(a) * e)
            for k in range(3):
                A, B = p[k], p[k + 1]; w0, w1 = (.5, 1, .7, .1)[k], (.5, 1, .7, .1)[k + 1]
                q = [(A[0] - n[0] * w0, A[1] - n[1] * w0, A[2]), (B[0] - n[0] * w1, B[1] - n[1] * w1, B[2]), (B[0] + n[0] * w1, B[1] + n[1] * w1, B[2]), (A[0] + n[0] * w0, A[1] + n[1] * w0, A[2])]
                self._f(q, '#4f7a36', True); self._f([(a_, b_, c_ - .001) for a_, b_, c_ in reversed(q)], '#3c5f2c', True)

    def terreno(self, x0, x1, y0, y1, altura, cor, n=48):
        """relevo suave: altura(x, y) -> z e cor(x, y, z, inclinação 0..1) -> '#hex'. As cores misturam-se entre os pontos.
        Quadradinhos com z <= 0.004 nos 4 cantos não são desenhados."""
        m = max(2, round(n * (y1 - y0) / (x1 - x0)))
        X = lambda i: x0 + (x1 - x0) * i / n; Y = lambda j: y0 + (y1 - y0) * j / m
        H = [[altura(X(i), Y(j)) for i in range(n + 1)] for j in range(m + 1)]
        e = (x1 - x0) / n
        def C(i, j):
            gx = (H[j][min(n, i + 1)] - H[j][max(0, i - 1)]) / (2 * e); gy = (H[min(m, j + 1)][i] - H[max(0, j - 1)][i]) / (2 * e)
            return cor(X(i), Y(j), H[j][i], 1 - 1 / math.sqrt(1 + gx * gx + gy * gy))
        K = [[C(i, j) for i in range(n + 1)] for j in range(m + 1)]
        for j in range(m):
            for i in range(n):
                q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                if max(H[b][a] for a, b in q) <= .004: continue
                self._f([(X(a), Y(b), H[b][a]) for a, b in q], [K[b][a] for a, b in q], True)

    # ---------- oclusão + exportar ----------
    def salvar(self, nome, sombra=0.45, raios=40, alcance=0.5, pasta=None):
        bvh = BVHTree.FromPolygons([Vector(v) for v in self.v], self.f)
        s = random.Random(7); dirs = []
        while len(dirs) < raios:
            d = Vector((s.uniform(-1, 1), s.uniform(-1, 1), s.uniform(-1, 1)))
            if .05 < d.length < 1: dirs.append(d.normalized())
        chao = Vector((0, 0, 1)); guarda = {}
        def ao(p, n, centro):
            k = (round(p.x, 3), round(p.y, 3), round(p.z, 3), round(n.x, 1), round(n.y, 1), round(n.z, 1))
            if k in guarda: return guarda[k]
            o = p.lerp(centro, .06) + n * .004; bate = tot = 0
            for d in dirs:
                w = d.dot(n)
                if w <= 0: d, w = -d, -w
                tot += w
                if d.z < 0 and o.z / -d.z < alcance: bate += w * (1 - o.z / -d.z / alcance) * .6; continue
                h = bvh.ray_cast(o, d, alcance); ja = 0.0
                for _ in range(3):   # ponto tapado por uma janela ou friso colado na parede: atravessa e continua
                    if h[0] is None or ja + h[3] > .03: break
                    ja += h[3] + .001; h = bvh.ray_cast(o + d * ja, d, alcance)
                if h[0] is not None: bate += w * (1 - min(1, (ja + h[3]) / alcance)) ** .7
            guarda[k] = 1 - sombra * min(1, bate / tot * 1.25)
            return guarda[k]
        bpy.ops.wm.read_factory_settings(use_empty=True)
        total = 0
        for peca in ('solido', 'holofote', 'luz'):
            fs = [i for i, p in enumerate(self.p) if p == peca]
            if not fs: continue
            me = bpy.data.meshes.new(peca); vs, faces, cores, lisos = [], [], [], []
            for i in fs:
                pts = [Vector(self.v[k]) for k in self.f[i]]; b = len(vs); vs += pts
                faces.append(tuple(range(b, b + len(pts)))); lisos.append(self.liso[i])
                nr = Vector((0, 0, 0))
                for k in range(len(pts)): nr += (pts[k] - pts[0]).cross(pts[(k + 1) % len(pts)] - pts[0])
                nr = nr.normalized() if nr.length > 1e-12 else chao; ce = sum(pts, Vector()) / len(pts)
                for k, p in enumerate(pts):
                    f = 1 if peca == 'luz' else ao(p, nr, ce)
                    cores.append((*[c * f for c in self.c[i][k]], 1))
            me.from_pydata(vs, [], faces); me.polygons.foreach_set('use_smooth', lisos)
            at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); at.data.foreach_set('color', [x for c in cores for x in c])
            import bmesh
            bm = bmesh.new(); bm.from_mesh(me)
            # junta só os pontos das superfícies lisas (o resto fica com arestas vivas)
            bmesh.ops.remove_doubles(bm, verts=list({v for f in bm.faces if f.smooth for v in f.verts}), dist=1e-4)
            bm.to_mesh(me); bm.free()
            ob = bpy.data.objects.new(peca, me); bpy.context.collection.objects.link(ob)
            mt = bpy.data.materials.new(peca); mt.use_nodes = True
            nt = mt.node_tree; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
            bsdf = nt.nodes['Principled BSDF']; nt.links.new(vc.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = .85
            me.materials.append(mt); total += sum(len(p.vertices) - 2 for p in me.polygons)
        pasta = pasta or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'saida'); os.makedirs(pasta, exist_ok=True)
        arq = os.path.join(pasta, nome + '.glb')
        bpy.ops.export_scene.gltf(filepath=arq, export_format='GLB', export_yup=True, export_apply=True)
        print('MARCO %s: %d triângulos -> %s' % (nome, total, arq))
