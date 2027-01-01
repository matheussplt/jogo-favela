#!/usr/bin/env python3
"""
GERAR_MAPA.PY — transforma dados reais (OpenStreetMap + Prefeitura/IPP + relevo) num mapa do jogo.

Ideia simples: o pedaço da cidade vira uma grade de quadrados (ex.: 120 x 120, cada um com 40 m).
Para cada quadrado o script decide o que ele é (rua, trilho, canal, favela, mata ou subúrbio),
a altura do terreno e de que bairro / favela ele faz parte. O resultado vai para js/mapa-rio-dados.js.

Uso:
  python3 ferramentas/mapa-rio/gerar_mapa.py DADOS RELEVO.npy [saida.js] [previa.png]
    (opcional) RELEVO_GRANDE.npy + caixa: relevo de ~18 km em volta, para a paisagem de longe (serras e baía reais)
    DADOS      = pasta com ruas.json, trem.json, agua_natureza.json, uso_solo.json (Overpass, "out geom")
                 e favelas_ipp.geojson, bairros_ipp.geojson (IPP). Estão na branch dados/mapa-rio-osm (.gz).
    RELEVO.npy = altitude em metros (numpy), da caixa CAIXA abaixo (ver baixar_relevo.py).

Orientação (para o morro ficar no fundo da tela, como no jogo de sempre):
  x cresce para OESTE e y cresce para NORTE. O canto (0, 0) é o sudeste do recorte (Tomás Coelho / Engenho da Rainha).
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

# ---------- o recorte ----------
CAIXA = (-22.895, -43.365, -22.815, -43.265)     # sul, oeste, norte, leste da caixa dos dados baixados
CENTRO = (-43.3229, -22.8584)                    # lon, lat do centro (Vila da Penha, Vicente, Juramento, Irajá e Madureira cabem)
N = 120                                          # quadrados por lado (o jogo aguenta bem até ~120)
METROS = 40                                      # tamanho de cada quadrado em metros
BORDA = 10                                       # arredores (só desenho) em volta
METROS_DEGRAU = 13                               # 13 m de altura = 1 degrau do jogo
K = 4                                            # sub-pixels por quadrado para os polígonos

S, W, Nn, E = CAIXA
LAT0 = CENTRO[1]
MX = 111320 * math.cos(math.radians(LAT0))
MY = 110574
TOT = N + 2 * BORDA


# A grade é GIRADA para ficar alinhada com as ruas: na Vila da Penha, em Vicente de Carvalho e em Irajá
# quase todas as ruas correm a ~42° do norte (medido nos dados). Com a grade girada, essas ruas saem RETAS
# no jogo, em vez de escadinhas. GIRO = ângulo da grade em graus.
GIRO = 42
_c, _s = math.cos(math.radians(GIRO)), math.sin(math.radians(GIRO))


def para_grade(lon, lat):
    """lon/lat -> posição contínua na grade (já com a borda somada)."""
    leste = (lon - CENTRO[0]) * MX
    norte = (lat - CENTRO[1]) * MY
    # gira (leste, norte) para os eixos da grade
    u = leste * _c + norte * _s
    v = -leste * _s + norte * _c
    gx = (N * METROS / 2 - u) / METROS
    gy = (N * METROS / 2 + v) / METROS
    return gx + BORDA, gy + BORDA


def de_grade(i, j):
    """centro do quadrado (i, j) da grade total -> lon, lat"""
    u = N * METROS / 2 - (i - BORDA + 0.5) * METROS
    v = (j - BORDA + 0.5) * METROS - N * METROS / 2
    leste = u * _c - v * _s
    norte = u * _s + v * _c
    return CENTRO[0] + leste / MX, CENTRO[1] + norte / MY


def ler(pasta, nome):
    with open(os.path.join(pasta, nome), encoding='utf-8') as f:
        return json.load(f)


def pontos_way(e):
    return [(p['lon'], p['lat']) for p in e.get('geometry', []) if p]


def aneis_externos(e):
    if e['type'] == 'way':
        return [pontos_way(e)]
    return [[(p['lon'], p['lat']) for p in m['geometry'] if p] for m in e.get('members', []) if m.get('role') == 'outer' and 'geometry' in m]


def aneis_geojson(g):
    if g['type'] == 'Polygon':
        return [g['coordinates'][0]]
    if g['type'] == 'MultiPolygon':
        return [p[0] for p in g['coordinates']]
    return []


# ---------- rasterizar ----------
def mascara_poligonos(lista_aneis):
    """fração (0..1) de cada quadrado coberta pelos polígonos"""
    img = Image.new('L', (TOT * K, TOT * K), 0)
    d = ImageDraw.Draw(img)
    for anel in lista_aneis:
        if len(anel) < 3:
            continue
        d.polygon([tuple(v * K for v in para_grade(lo, la)) for lo, la in anel], fill=255)
    a = np.asarray(img, dtype=np.float32).reshape(TOT, K, TOT, K).mean(axis=(1, 3)) / 255
    return a  # a[j, i]


def quadrados_da_linha(pts):
    """quadrados por onde a linha passa, sempre encostados pelo lado (rua ligada)"""
    out = []
    for (lo0, la0), (lo1, la1) in zip(pts, pts[1:]):
        x0, y0 = para_grade(lo0, la0)
        x1, y1 = para_grade(lo1, la1)
        passos = max(1, int(math.hypot(x1 - x0, y1 - y0) * 8))
        for s in range(passos + 1):
            t = s / passos
            q = (int(math.floor(x0 + (x1 - x0) * t)), int(math.floor(y0 + (y1 - y0) * t)))
            if out and q == out[-1]:
                continue
            if out and abs(q[0] - out[-1][0]) == 1 and abs(q[1] - out[-1][1]) == 1:
                out.append((q[0], out[-1][1]))      # vira a esquina: escadinha
            out.append(q)
    return [(i, j) for i, j in out if 0 <= i < TOT and 0 <= j < TOT]


def afinar_ruas(rua, fixos, principal=None):
    """Tira os 'bolos' de asfalto: onde 4 quadrados de rua formam um bloco 2 x 2, apaga um deles
    se isso não cortar a rua (o resto continua ligado). Repete até não ter mais o que tirar."""
    rua = rua.copy()
    H, Wd = rua.shape
    anel = [(-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0)]
    def componentes(j, i):
        viz = {(dx, dy) for dx, dy in anel if 0 <= i + dx < Wd and 0 <= j + dy < H and rua[j + dy, i + dx]}
        vistos, n = set(), 0
        for c in viz:
            if c in vistos:
                continue
            n += 1
            pilha = [c]
            while pilha:
                a = pilha.pop()
                if a in vistos:
                    continue
                vistos.add(a)
                for b in viz:
                    if b not in vistos and abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1:
                        pilha.append(b)
        return n, viz
    if principal is None:
        principal = np.zeros_like(rua)
    # 1ª volta: só tira quadrados de rua comum; depois, se ainda sobrar bolo, tira também de avenida
    for volta in range(12):
        tirou = 0
        so_comum = volta < 6
        for j in range(1, H - 1):
            for i in range(1, Wd - 1):
                if not rua[j, i] or fixos[j, i] or (so_comum and principal[j, i]):
                    continue
                bloco = any(rua[j + a, i + b] and rua[j + a, i] and rua[j, i + b] for a in (-1, 1) for b in (-1, 1))
                if not bloco:
                    continue
                n, viz = componentes(j, i)
                lados = sum(1 for d in [(0, -1), (1, 0), (0, 1), (-1, 0)] if d in viz)
                if n == 1 and lados >= 2:
                    rua[j, i] = False
                    tirou += 1
        if not tirou and not so_comum:
            break
    return rua


def escolher_ruas(vias, trilho):
    """Com 40 m por quadrado, duas ruas paralelas a 20 m (pista dupla de avenida, rua de serviço ao lado) caem em
    quadrados vizinhos e viram um 'bolo' de asfalto. Aqui: (1) a rua que passa quase toda COLADA noutra sai
    (a mais curta primeiro); (2) os bolos 2 x 2 que sobrarem são afinados; (3) tocos de 1 quadrado num
    cruzamento (sobra da escadinha) saem. Devolve rua, principal e o nome de cada quadrado."""
    H, Wd = trilho.shape
    conta = np.zeros((H, Wd), dtype=np.int32)
    for v in vias:
        for i, j in v['qs']:
            conta[j, i] += 1
    ordem = sorted(vias, key=lambda v: (v['k'] in RUAS_PRINCIPAIS, v['comp']))
    for v in ordem:
        dela = set(v['qs'])
        proprios = [(i, j) for i, j in v['qs'] if conta[j, i] == 1]
        if len(proprios) < 2 or v['k'] == 'busway':
            continue
        colado = 0
        for i, j in proprios:
            for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a, b = i + di, j + dj
                if 0 <= a < Wd and 0 <= b < H and conta[b, a] and (a, b) not in dela:
                    colado += 1
                    break
        # principal só sai se for a 2ª pista colada na 1ª (quase tudo colado)
        limite = 0.8 if v['k'] in RUAS_PRINCIPAIS else 0.5
        if colado >= limite * len(proprios):
            for i, j in v['qs']:
                conta[j, i] -= 1
            v['fora'] = True
    rua = conta > 0
    principal = np.zeros((H, Wd), dtype=bool)
    nomes_rua = {}
    for v in vias:
        if v.get('fora'):
            continue
        for i, j in v['qs']:
            if v['k'] in RUAS_PRINCIPAIS:
                principal[j, i] = True
            if v['nome'] and (v['k'] in RUAS_PRINCIPAIS or (j, i) not in nomes_rua):
                nomes_rua[(j, i)] = v['nome']
    rua = afinar_ruas(rua, trilho, principal)
    rua = tirar_tocos(rua, trilho)
    principal &= rua
    nomes_rua = {c: n for c, n in nomes_rua.items() if rua[c]}
    return rua, principal, nomes_rua


def tirar_tocos(rua, fixos):
    """Toco = quadrado de rua com 1 só vizinho de rua, encostado num cruzamento (3+ vizinhos): é sobra da escadinha."""
    rua = rua.copy()
    H, Wd = rua.shape
    def viz(j, i):
        return [(j + b, i + a) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= i + a < Wd and 0 <= j + b < H and rua[j + b, i + a]]
    for _ in range(2):
        for j in range(H):
            for i in range(Wd):
                if not rua[j, i] or fixos[j, i]:
                    continue
                v = viz(j, i)
                if len(v) == 0 or (len(v) == 1 and len(viz(*v[0])) >= 3):
                    rua[j, i] = False
    return rua


# largura (em quadrados, na escala que se VÊ no jogo: 1 quadrado ~ 10 m de rua) de cada tipo de via
LARGURA_VIA = {'rua': 0.72, 'av': 0.9, 'avdupla': 1.5, 'brt': 1.9}


def simplificar(pts, tol, fixos):
    """Ramer-Douglas-Peucker, sem tirar os pontos fixos (cruzamentos)."""
    if len(pts) < 3:
        return list(range(len(pts)))
    manter = {0, len(pts) - 1} | set(fixos)
    def rdp(a, b):
        (x0, y0), (x1, y1) = pts[a], pts[b]
        dx, dy = x1 - x0, y1 - y0
        L = math.hypot(dx, dy) or 1e-9
        melhor, im = -1, None
        for i in range(a + 1, b):
            d = abs(dy * (pts[i][0] - x0) - dx * (pts[i][1] - y0)) / L
            if i in fixos:
                d = 1e9
            if d > melhor:
                melhor, im = d, i
        if im is not None and melhor > tol:
            manter.add(im)
            rdp(a, im)
            rdp(im, b)
    rdp(0, len(pts) - 1)
    return sorted(manter)


def vias_desenhadas(vias, trilho):
    """As vias que ficaram, com a linha real em coordenadas do jogo, o tipo (rua, av, avdupla, brt), as faixas,
    mão única e quais pontos são cruzamento (nó do OSM em 2+ vias). Devolve também os quadrados que a faixa ocupa."""
    H, Wd = trilho.shape
    ficam = [v for v in vias if not v.get('fora')]
    # avenida de pista dupla: a 2ª pista saiu (colada); a que ficou desenha as duas mãos com canteiro.
    # Pista de carro colada no corredor do BRT também saiu: o BRT desenha o corredor inteiro.
    for v in vias:
        if not v.get('fora') or v['k'] not in RUAS_PRINCIPAIS:
            continue
        dela = set(v['qs'])
        perto = lambda w: sum(1 for i, j in w['qs'] if any((i + a, j + b) in dela for a in (-1, 0, 1) for b in (-1, 0, 1)))
        for w in ficam:
            if w['k'] in RUAS_PRINCIPAIS and perto(w) >= 0.5 * len(w['qs']):
                w['dupla'] = True
    conta_no = {}
    for v in ficam:
        for n in set(v['nos']):
            conta_no[n] = conta_no.get(n, 0) + 1
    saida = []
    ocupa = np.zeros((H, Wd), dtype=bool)
    # o BRT vem em 2 linhas (uma por sentido, a ~15 m): desenha o corredor uma vez só
    brt_feitos = []
    def perto_de_brt(g):
        def dist(p, linha):
            best = 1e9
            for (x0, y0), (x1, y1) in zip(linha, linha[1:]):
                L2 = (x1 - x0) ** 2 + (y1 - y0) ** 2 or 1e-9
                u = max(0, min(1, ((p[0] - x0) * (x1 - x0) + (p[1] - y0) * (y1 - y0)) / L2))
                best = min(best, math.hypot(p[0] - x0 - u * (x1 - x0), p[1] - y0 - u * (y1 - y0)))
            return best
        return any(sum(1 for p in g if dist(p, l) < 0.8) >= 0.7 * len(g) for l in brt_feitos)
    for v in ficam:
        t = v['tags']
        if v['k'] == 'busway':
            g0 = [(x - BORDA, y - BORDA) for x, y in (para_grade(lo, la) for lo, la in v['pts'])]
            if perto_de_brt(g0):
                continue
            brt_feitos.append(g0)
        if v['k'] == 'busway':
            c = 'brt'
        elif v['k'] in RUAS_PRINCIPAIS:
            c = 'avdupla' if v.get('dupla') else 'av'
        else:
            c = 'rua'
        larg = LARGURA_VIA[c]
        g = [para_grade(lo, la) for lo, la in v['pts']]
        g = [(x - BORDA, y - BORDA) for x, y in g]
        nos = v['nos'] if len(v['nos']) == len(g) else [None] * len(g)
        cruz = [i for i, n in enumerate(nos) if n is not None and conta_no.get(n, 0) >= 2]
        idx = simplificar(g, 0.04, cruz)
        pts = [g[i] for i in idx]
        juncoes = [k for k, i in enumerate(idx) if i in set(cruz)]
        try:
            faixas = int(str(t.get('lanes', '0')).split(';')[0])
        except ValueError:
            faixas = 0
        saida.append({'c': c, 'f': faixas, 'o': 1 if t.get('oneway') == 'yes' else 0,
                      'p': [round(c2 * 20) for xy in pts for c2 in xy], 'j': juncoes})
        # quadrados cobertos pela faixa (centro a menos de meia largura + folga da linha)
        r = larg / 2 + 0.05
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            L = math.hypot(x1 - x0, y1 - y0) or 1e-9
            for j in range(int(min(y0, y1) - r) - 1, int(max(y0, y1) + r) + 2):
                for i in range(int(min(x0, x1) - r) - 1, int(max(x0, x1) + r) + 2):
                    cx, cy = i + 0.5, j + 0.5
                    u = max(0, min(1, ((cx - x0) * (x1 - x0) + (cy - y0) * (y1 - y0)) / (L * L)))
                    if math.hypot(cx - (x0 + u * (x1 - x0)), cy - (y0 + u * (y1 - y0))) <= r:
                        a, b = i + BORDA, j + BORDA
                        if 0 <= a < Wd and 0 <= b < H and not trilho[b, a]:
                            ocupa[b, a] = True
    return saida, ocupa


RUAS_PRINCIPAIS = {'motorway', 'trunk', 'primary', 'secondary'}
RUAS = RUAS_PRINCIPAIS | {'tertiary', 'residential', 'unclassified', 'living_street', 'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link'}


def gerar(pasta, relevo_npy):
    # ---------- relevo ----------
    dem = np.load(relevo_npy)
    hD, wD = dem.shape
    alt = np.zeros((TOT, TOT), dtype=np.float32)
    for j in range(TOT):
        for i in range(TOT):
            lon, lat = de_grade(i, j)
            # média num quadrado de 40 m (5 x 5 pixels do relevo)
            py = (Nn - lat) / (Nn - S) * hD
            px = (lon - W) / (E - W) * wD
            y0, x0 = int(py) - 2, int(px) - 2
            bloco = dem[max(0, y0):max(0, y0) + 5, max(0, x0):max(0, x0) + 5]
            alt[j, i] = float(bloco.mean()) if bloco.size else 0

    # ---------- polígonos ----------
    fav_ipp = ler(pasta, 'favelas_ipp.geojson')['features']
    fav_ipp = [f for f in fav_ipp if f.get('geometry')]
    favela_id = np.zeros((TOT, TOT), dtype=np.int32)
    favelas = []
    cobertura = np.zeros((TOT, TOT), dtype=np.float32)
    for f in fav_ipp:
        aneis = aneis_geojson(f['geometry'])
        # só as que tocam o recorte (com a borda)
        dentro = False
        for anel in aneis:
            for lo, la in anel[::5]:
                gx, gy = para_grade(lo, la)
                if -2 <= gx < TOT + 2 and -2 <= gy < TOT + 2:
                    dentro = True
                    break
            if dentro:
                break
        if not dentro:
            continue
        m = mascara_poligonos(aneis)
        ok = (m >= 0.35) & (m > cobertura)
        if not ok.any():
            continue
        p = f['properties']
        favelas.append({'nome': p.get('nome'), 'complexo': p.get('complexo'), 'bairro': p.get('bairro'),
                        'populacao': p.get('pop_sabren'), 'domicilios': p.get('dom_sabren'), 'upp': p.get('upp')})
        favela_id[ok] = len(favelas)
        cobertura[ok] = m[ok]

    bairros_f = ler(pasta, 'bairros_ipp.geojson')['features']
    bairro_id = np.zeros((TOT, TOT), dtype=np.int32)
    bairros = []
    melhor = np.zeros((TOT, TOT), dtype=np.float32)
    for f in bairros_f:
        aneis = aneis_geojson(f['geometry'])
        m = mascara_poligonos(aneis)
        ok = (m > 0.01) & (m > melhor)
        if not ok.any():
            continue
        bairros.append({'nome': f['properties']['nome'], 'regiao': f['properties'].get('regiao_adm')})
        bairro_id[ok] = len(bairros)
        melhor[ok] = m[ok]

    verde = []
    agua = []
    for nome in ('uso_solo.json', 'agua_natureza.json'):
        for e in ler(pasta, nome)['elements']:
            t = e.get('tags', {})
            if t.get('landuse') in ('forest',) or t.get('natural') in ('wood', 'scrub', 'grassland', 'heath', 'bare_rock'):
                verde += aneis_externos(e)
            if t.get('natural') == 'water' or t.get('landuse') == 'reservoir':
                agua += aneis_externos(e)
    mata = mascara_poligonos(verde) >= 0.5
    lago = mascara_poligonos(agua) >= 0.5

    # ---------- linhas ----------
    tipo = np.full((TOT, TOT), 's', dtype='<U1')
    nomes_rua = {}

    canal = np.zeros((TOT, TOT), dtype=bool)
    for e in ler(pasta, 'agua_natureza.json')['elements']:
        if e['type'] == 'way' and e.get('tags', {}).get('waterway') in ('river', 'canal'):
            for i, j in quadrados_da_linha(pontos_way(e)):
                canal[j, i] = True
    canal |= lago

    trilho = np.zeros((TOT, TOT), dtype=bool)
    linhas_trem = []
    for e in ler(pasta, 'trem.json')['elements']:
        t = e.get('tags', {})
        if e['type'] != 'way' or t.get('railway') not in ('rail', 'subway'):
            continue
        if t.get('service') in ('yard', 'siding', 'spur') or t.get('tunnel') == 'yes':
            continue
        qs = quadrados_da_linha(pontos_way(e))
        for i, j in qs:
            trilho[j, i] = True
        linhas_trem.append({'m': 1 if t.get('railway') == 'subway' else 0, 'pts': pontos_way(e)})
    # (27/12, dono: "linhas de trem mais reais") cada via de verdade (Via A, B, C... e as do metrô) e as plataformas,
    # em coordenadas do jogo, para o 3D desenhar os trilhos pela linha real
    # No mapa as vias ficam a ~4 m uma da outra (0,1 quadrado): no desenho (≈ 10 m por unidade) iam ficar umas por cima
    # das outras. Então juntamos as vias paralelas num CORREDOR (a linha mais comprida) e contamos quantas vias
    # passam em cada ponto dele (n): o 3D desenha n trilhos lado a lado com o espaçamento do desenho.
    def denso(g, passo=0.25):
        out = []
        for (x0, y0), (x1, y1) in zip(g, g[1:]):
            k = max(1, int(math.hypot(x1 - x0, y1 - y0) / passo))
            out += [(x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k) for i in range(k)]
        return out + g[-1:]
    def dist_linha(p, linha):
        best = 1e9
        for (x0, y0), (x1, y1) in zip(linha, linha[1:]):
            L2 = (x1 - x0) ** 2 + (y1 - y0) ** 2 or 1e-9
            u = max(0, min(1, ((p[0] - x0) * (x1 - x0) + (p[1] - y0) * (y1 - y0)) / L2))
            best = min(best, math.hypot(p[0] - x0 - u * (x1 - x0), p[1] - y0 - u * (y1 - y0)))
        return best
    gs = []
    for l in linhas_trem:
        g = [(x - BORDA, y - BORDA) for x, y in (para_grade(lo, la) for lo, la in l['pts'])]
        comp = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(g, g[1:]))
        gs.append((comp, l['m'], g))
    gs.sort(key=lambda z: -z[0])
    corredores = []
    for comp, m, g in gs:
        d = denso(g)
        if any(sum(1 for p in d if dist_linha(p, c['g']) < 0.6) >= 0.6 * len(d) for c in corredores):
            continue
        corredores.append({'m': m, 'g': g})
    trem_vetor = []
    for c in corredores:
        idx = simplificar(c['g'], 0.02, [])
        pts = [c['g'][k] for k in idx]
        ns = []
        for p in pts:
            n = sum(1 for _, m2, g2 in gs if dist_linha(p, g2) < 0.45)
            ns.append(max(2 if c['m'] == 0 else 2, min(4, n)))
        # sem pulos: o número de vias muda devagar (máximo dos vizinhos)
        ns = [max(ns[max(0, i - 1):i + 2]) for i in range(len(ns))]
        trem_vetor.append({'m': c['m'], 'p': [round(v * 20) for xy in pts for v in xy], 'n': ns})
    plataformas = []
    for e in ler(pasta, 'trem.json')['elements']:
        t = e.get('tags', {})
        if e['type'] == 'way' and t.get('railway') == 'platform' and e.get('geometry'):
            g = [(x - BORDA, y - BORDA) for x, y in (para_grade(lo, la) for lo, la in pontos_way(e))]
            plataformas.append([round(c * 20) for xy in g for c in xy])
    estacoes = []
    for e in ler(pasta, 'trem.json')['elements']:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('railway') == 'station' and t.get('name'):
            gx, gy = para_grade(e['lon'], e['lat'])
            if 0 <= gx < TOT and 0 <= gy < TOT:
                estacoes.append({'nome': t['name'], 'x': round(gx - BORDA, 1), 'y': round(gy - BORDA, 1), 'metro': t.get('station') == 'subway' or t.get('subway') == 'yes'})

    # cada rua do OSM vira uma lista de quadrados; depois escolhemos quais ficam (com 40 m por quadrado nem todas cabem)
    vias = []
    for e in ler(pasta, 'ruas.json')['elements']:
        t = e.get('tags', {})
        k = t.get('highway')
        # alças e retornos (_link) só servem para o trevo: no tamanho do jogo viram um "bolo" de asfalto
        if (k not in RUAS and k != 'busway') or k.endswith('_link') or t.get('tunnel') == 'yes':
            continue
        pts = pontos_way(e)
        # ruinha curta (vila, travessa sem saída < 60 m) não vira quadrado de rua: com 40 m por quadrado
        # ela comeria o quarteirão inteiro
        comp = sum(math.hypot((b[0] - a[0]) * MX, (b[1] - a[1]) * MY) for a, b in zip(pts, pts[1:]))
        if k in ('residential', 'living_street', 'unclassified') and comp < 60:
            continue
        qs = quadrados_da_linha(pts)
        # rua que corre AO LADO da linha do trem (divide quadrados com ela por um bom trecho) não pisa no trilho;
        # só a rua que CRUZA a linha (poucos quadrados em comum) vira passagem de nível
        em_comum = sum(1 for i, j in qs if trilho[j, i])
        if em_comum > 3:
            qs = [(i, j) for i, j in qs if not trilho[j, i]]
        if qs:
            vias.append({'k': k, 'nome': t.get('name'), 'qs': list(dict.fromkeys(qs)), 'comp': comp, 'pts': pts,
                         'nos': e.get('nodes') or [], 'tags': t})
    rua, principal, nomes_rua = escolher_ruas(vias, trilho)
    # (27/12, dono: "só temos escadarias ou ruas") a via de verdade: tipo, largura e a linha real, para o 3D desenhar
    # a rua pela curva do mapa (por cima dos quadrados). O chão de rua passa a ser a faixa que essa via ocupa.
    vias_vetor, rua_vetor = vias_desenhadas(vias, trilho)
    rua |= rua_vetor

    # becos e escadarias de verdade dentro das favelas (caminhos a pé do OSM + ruas que viram beco na favela)
    beco = np.zeros((TOT, TOT), dtype=bool)
    linhas_beco = []   # (27/12) a linha real de cada beco/escadaria, para o 3D desenhar a faixa fina pelo morro
    for e in ler(pasta, 'ruas.json')['elements']:
        t = e.get('tags', {})
        if t.get('highway') in {'footway', 'path', 'steps', 'pedestrian', 'service', 'track'} | RUAS:
            for i, j in quadrados_da_linha(pontos_way(e)):
                beco[j, i] = True
            if t.get('highway') in {'footway', 'path', 'steps', 'pedestrian', 'service', 'track', 'residential', 'unclassified', 'living_street'}:
                linhas_beco.append((e, 1 if t.get('highway') == 'steps' else 0))

    # ---------- O QUE EXISTE em cada lote hoje (para a "cidade real pronta" e o Testar tudo) ----------
    # letra: H casa · A prédio de apartamentos · G galpão/indústria · E escola · B bombeiros · D polícia
    #        S shopping · M supermercado/mercado · P praça/campo · K igreja · O hospital · . sem dado (a cidade enche com casa)
    ocup = np.full((TOT, TOT), '.', dtype='<U1')
    area_predio = np.zeros((TOT, TOT), dtype=np.float32)
    n_apto = np.zeros((TOT, TOT), dtype=np.int32)
    andares = np.zeros((TOT, TOT), dtype=np.float32)
    for e in ler(pasta, 'predios.json')['elements']:
        t = e.get('tags', {})
        pts = pontos_way(e)
        if len(pts) < 3:
            continue
        gs = [para_grade(lo, la) for lo, la in pts]
        cx = sum(g[0] for g in gs) / len(gs); cy = sum(g[1] for g in gs) / len(gs)
        i, j = int(cx), int(cy)
        if not (0 <= i < TOT and 0 <= j < TOT):
            continue
        a = 0.0
        for (x0, y0), (x1, y1) in zip(gs, gs[1:] + gs[:1]):
            a += x0 * y1 - x1 * y0
        a = abs(a) / 2 * METROS * METROS
        area_predio[j, i] += a
        b = t.get('building')
        try:
            lv = float(t.get('building:levels', '0').split(';')[0])
        except ValueError:
            lv = 0
        andares[j, i] = max(andares[j, i], lv)
        if b == 'apartments' or lv >= 3:
            n_apto[j, i] += 1
        if b in ('industrial', 'warehouse'):
            ocup[j, i] = 'G'
        elif b in ('school',):
            ocup[j, i] = 'E'
        elif b in ('church',):
            ocup[j, i] = 'K'
    for e in ler(pasta, 'uso_solo.json')['elements']:
        t = e.get('tags', {})
        letra = {'industrial': 'G', 'recreation_ground': 'P', 'village_green': 'P', 'grass': 'P'}.get(t.get('landuse'))
        if not letra:
            continue
        m = mascara_poligonos(aneis_externos(e)) >= 0.5
        ocup[m & (ocup == '.')] = letra
    for nome in ('agua_natureza.json',):
        for e in ler(pasta, nome)['elements']:
            if e.get('tags', {}).get('leisure') in ('park', 'pitch', 'playground'):
                m = mascara_poligonos(aneis_externos(e)) >= 0.5
                ocup[m & (ocup == '.')] = 'P'
    pontos_letra = {'school': 'E', 'fire_station': 'B', 'police': 'D', 'hospital': 'O', 'place_of_worship': 'K',
                    'marketplace': 'M', 'mall': 'S', 'supermarket': 'M'}
    for e in ler(pasta, 'pontos.json')['elements']:
        t = e.get('tags', {})
        letra = pontos_letra.get(t.get('amenity')) or pontos_letra.get(t.get('shop'))
        if not letra:
            continue
        if e['type'] == 'node':
            lon, lat = e['lon'], e['lat']
        elif e['type'] == 'way' and e.get('geometry'):
            pts = pontos_way(e); lon = sum(p[0] for p in pts) / len(pts); lat = sum(p[1] for p in pts) / len(pts)
        else:
            continue
        gx, gy = para_grade(lon, lat)
        i, j = int(gx), int(gy)
        if 0 <= i < TOT and 0 <= j < TOT:
            ocup[j, i] = letra
    for j in range(TOT):
        for i in range(TOT):
            if ocup[j, i] != '.':
                continue
            if n_apto[j, i] >= 1 or andares[j, i] >= 3:
                ocup[j, i] = 'A'
            elif area_predio[j, i] > 0:
                ocup[j, i] = 'H'

    # ---------- altura em degraus ----------
    # o chão da Zona Norte fica entre 5 e 30 m; o que passa disso é morro
    chao = np.percentile(alt[BORDA:-BORDA, BORDA:-BORDA], 30)
    h = np.round((alt - chao) / METROS_DEGRAU).astype(np.int32)
    h = np.clip(h, 0, 25)

    # ---------- tipo de cada quadrado ----------
    fav = favela_id > 0
    tipo[fav] = 'f'
    # mata: polígono de mata do OSM ou morro alto sem favela e sem rua
    tipo[(mata | (h >= 7)) & ~fav & ~rua] = 'm'
    tipo[rua] = 'r'
    # rua de favela só fica se for principal (o resto vira beco/escadaria que o jogador faz)
    tipo[rua & fav & ~principal] = 'f'
    tipo[canal & ~rua] = 'c'
    tipo[canal & rua] = 'p'      # ponte
    tipo[trilho & ~rua] = 't'
    tipo[trilho & rua] = 'T'     # passagem de nível
    # plano onde precisa ser plano: rua, trilho e subúrbio baixo
    plano = np.isin(tipo, ['t', 'T', 'c', 'p'])
    h[plano] = np.minimum(h[plano], 1)
    h[tipo == 'c'] = 0
    # o asfalto (rua e subúrbio) fica todo no chão: no jogo, quadrado plano em cima de degrau vira muro de arrimo,
    # e o subúrbio de verdade é quase plano. Quem sobe é o morro (favela e mata), com a altura real.
    h[~np.isin(tipo, ['f', 'm'])] = 0

    # serviço que caiu em cima da rua/trilho passa para o lote vizinho
    for j in range(1, TOT - 1):
        for i in range(1, TOT - 1):
            if ocup[j, i] in 'EBDOKMS' and tipo[j, i] not in ('s', 'f'):
                for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if tipo[j + dj, i + di] in ('s', 'f') and ocup[j + dj, i + di] in '.HA':
                        ocup[j + dj, i + di] = ocup[j, i]
                        break
    beco &= (tipo == 'f')
    # becos em faixa fina: só o trecho da linha que fica dentro da favela (e fora da rua de carro)
    becos_vetor = []
    for e, degrau in linhas_beco:
        g = [(x - BORDA, y - BORDA) for x, y in (para_grade(lo, la) for lo, la in pontos_way(e))]
        trecho = []
        tem_favela = [False]
        def fecha():
            if len(trecho) >= 2 and tem_favela[0]:
                idx = simplificar(trecho, 0.03, [])
                becos_vetor.append({'e': degrau, 'p': [round(c * 20) for k in idx for c in trecho[k]]})
        for x, y in g:
            i, j = int(math.floor(x + BORDA)), int(math.floor(y + BORDA))
            dentro = 0 <= i < TOT and 0 <= j < TOT and tipo[j, i] == 'f'
            if dentro:
                trecho.append((x, y)); tem_favela[0] = True
            else:
                if trecho:
                    trecho.append((x, y)); fecha()
                tem_favela[0] = False
                trecho = [(x, y)] if 0 <= i < TOT and 0 <= j < TOT and tipo[j, i] == 'r' else []
        fecha()
    # (31/12, dono: "vias e túneis ... reproduzir fielmente") viadutos e túneis reais das ruas de carro: a linha e o
    # nível (layer). Ponte curta (< 90 m, quase sempre sobre canal) não entra: no jogo ela já é a laje da ponte.
    elevados = []
    for e in ler(pasta, 'ruas.json')['elements']:
        t = e.get('tags', {})
        k = t.get('highway', '')
        if e['type'] != 'way' or (k not in RUAS and k != 'busway' and not k.endswith('_link')):
            continue
        tunel = t.get('tunnel') == 'yes'
        ponte = t.get('bridge') in ('yes', 'viaduct')
        if not (tunel or ponte):
            continue
        pts = pontos_way(e)
        comp = sum(math.hypot((b[0] - a[0]) * MX, (b[1] - a[1]) * MY) for a, b in zip(pts, pts[1:]))
        if ponte and comp < 90 and t.get('bridge') != 'viaduct':
            continue
        try:
            camada = int(t.get('layer', '-1' if tunel else '1'))
        except ValueError:
            camada = -1 if tunel else 1
        g = [(x - BORDA, y - BORDA) for x, y in (para_grade(lo, la) for lo, la in pts)]
        if not any(0 <= x < N and 0 <= y < N for x, y in g):
            continue
        elevados.append({'l': max(-2, min(3, camada if camada else (-1 if tunel else 1))), 'n': t.get('name', ''),
                         'p': [round(c * 20) for xy in g for c in xy]})
    print('viadutos/túneis no mapa:', len(elevados), sorted({x['n'] for x in elevados if x['n']}))
    return {'elevados': elevados, 'becos': becos_vetor, 'trem': trem_vetor, 'plataformas': plataformas, 'chao': float(chao), 'ocup': ocup, 'beco': beco, 'tipo': tipo, 'h': h, 'favela_id': favela_id, 'favelas': favelas, 'bairro_id': bairro_id,
            'bairros': bairros, 'estacoes': estacoes, 'nomes_rua': nomes_rua, 'principal': principal, 'alt': alt,
            'vias': vias_vetor}


# ---------- paisagem de longe ----------
# Grade grossa (1 ponto a cada LONGE_PASSO quadrados) de LONGE_DE até LONGE_ATE, em coordenadas do jogo.
# Cada ponto: altura em degraus (letra; 0 = mar) e se é favela (1) ou não (0), pelos limites do IPP da cidade toda.
LONGE_PASSO, LONGE_DE, LONGE_ATE = 3, -400, 520


def paisagem_longe(pasta, dem_grande, caixa_grande, chao):
    Sg, Wg, Ng, Eg = caixa_grande
    hG, wG = dem_grande.shape
    n = (LONGE_ATE - LONGE_DE) // LONGE_PASSO
    alt = np.zeros((n, n), dtype=np.int32)
    for b in range(n):
        for a in range(n):
            x = LONGE_DE + (a + 0.5) * LONGE_PASSO
            z = LONGE_DE + (b + 0.5) * LONGE_PASSO
            lon, lat = de_grade(x + BORDA - 0.5, z + BORDA - 0.5)
            py = int((Ng - lat) / (Ng - Sg) * hG)
            px = int((lon - Wg) / (Eg - Wg) * wG)
            if 0 <= py < hG and 0 <= px < wG:
                e = float(dem_grande[max(0, py - 1):py + 2, max(0, px - 1):px + 2].mean())
            else:
                e = chao
            # 0 = mar; senão 1 + degraus acima do chão do subúrbio (podem ser 70+ no Maciço da Tijuca)
            alt[b, a] = 0 if e < 1.0 else 1 + max(0, min(60, int(round((e - chao) / METROS_DEGRAU))))
    img = Image.new('L', (n, n), 0)
    d = ImageDraw.Draw(img)
    for f in ler(pasta, 'favelas_ipp.geojson')['features']:
        if not f.get('geometry'):
            continue
        for anel in aneis_geojson(f['geometry']):
            pts = []
            for lo, la in anel:
                gx, gy = para_grade(lo, la)
                pts.append(((gx - BORDA - LONGE_DE) / LONGE_PASSO, (gy - BORDA - LONGE_DE) / LONGE_PASSO))
            if len(pts) > 2:
                d.polygon(pts, fill=255)
    fav = np.asarray(img) > 100
    return alt, fav


CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'


def cod(v):
    """número -> 1 ou 2 letras (até 62*62)"""
    return CHARS[v] if v < 62 else None


def escrever_js(r, saida):
    linhas_tipo = [''.join(r['tipo'][j]) for j in range(TOT)]
    linhas_h = [''.join(CHARS[v] for v in r['h'][j]) for j in range(TOT)]
    def dois(v):
        return CHARS[v // 62] + CHARS[v % 62]
    linhas_fav = [''.join(dois(v) for v in r['favela_id'][j]) for j in range(TOT)]
    linhas_bai = [''.join(CHARS[v] for v in r['bairro_id'][j]) for j in range(TOT)]
    principal = [''.join('1' if v else '0' for v in r['principal'][j]) for j in range(TOT)]
    nomes = {}
    for (j, i), n in r['nomes_rua'].items():
        nomes.setdefault(n, []).append((i - BORDA, j - BORDA))
    # para cada rua, um quadrado "de referência" basta para o painel; guardamos todos os quadrados da rua em ruas[]
    ruas = [{'nome': n, 'q': [c for xy in qs for c in xy]} for n, qs in sorted(nomes.items())]
    dados = {
        'versao': 1, 'n': N, 'borda': BORDA, 'metros': METROS, 'metrosDegrau': METROS_DEGRAU,
        'centro': CENTRO, 'giro': GIRO, 'orientacao': 'grade girada GIRO graus; sem giro x cresce para oeste e y para norte',
        'fonte': 'OpenStreetMap (ODbL, (c) contribuidores OpenStreetMap), IPP/Prefeitura do Rio (Limites de Favelas 2022, Limite de Bairros), relevo AWS Terrain Tiles (SRTM)',
        'tipo': linhas_tipo, 'h': linhas_h, 'favela': linhas_fav, 'bairro': linhas_bai, 'principal': principal,
        'favelas': r['favelas'], 'bairros': r['bairros'], 'estacoes': r['estacoes'], 'ruas': ruas,
        'chaoMetros': round(r['chao'], 1),
        'ocupacao': [''.join(r['ocup'][j]) for j in range(TOT)],
        'beco': [''.join('1' if v else '0' for v in r['beco'][j]) for j in range(TOT)],
        'vias': r['vias'],
        'becos': r['becos'],
        'elevados': r['elevados'],
        'trem': r['trem'], 'plataformas': r['plataformas'],
    }
    if 'longe_alt' in r:
        dados['longe'] = {'de': LONGE_DE, 'passo': LONGE_PASSO, 'n': r['longe_alt'].shape[0],
                          'h': [''.join(CHARS[v] for v in linha) for linha in r['longe_alt']],
                          'favela': [''.join('1' if v else '0' for v in linha) for linha in r['longe_fav']]}
    with open(saida, 'w', encoding='utf-8') as f:
        f.write('// MAPA-RIO-DADOS.JS — gerado por ferramentas/mapa-rio/gerar_mapa.py (não editar à mão).\n')
        f.write('// Recorte real: Irajá, Vila da Penha, Vicente de Carvalho, Vaz Lobo, Juramento, Tomás Coelho, Madureira.\n')
        f.write('// ' + dados['fonte'] + '\n')
        f.write('const MAPA_RIO = ' + json.dumps(dados, ensure_ascii=False, separators=(',', ':')) + ';\n')


CORES = {'s': (226, 214, 190), 'r': (90, 90, 90), 'f': (214, 110, 60), 'm': (80, 140, 70), 'c': (60, 120, 210), 'p': (120, 150, 200), 't': (30, 30, 30), 'T': (150, 60, 150)}


def previa(r, saida, escala=6):
    tipo, h = r['tipo'], r['h']
    img = np.zeros((TOT, TOT, 3), dtype=np.uint8)
    for k, c in CORES.items():
        img[tipo == k] = c
    luz = np.clip(1 - h / 30, 0.55, 1)[..., None]
    img = (img * luz).astype(np.uint8)
    img[:BORDA, :] //= 2; img[-BORDA:, :] //= 2; img[:, :BORDA] //= 2; img[:, -BORDA:] //= 2
    # prévia na orientação do jogo: (0, 0) no canto de cima à esquerda, x para a direita, y para baixo
    Image.fromarray(img).resize((TOT * escala, TOT * escala), Image.NEAREST).save(saida)


if __name__ == '__main__':
    pasta, relevo = sys.argv[1], sys.argv[2]
    saida = sys.argv[3] if len(sys.argv) > 3 else 'js/mapa-rio-dados.js'
    r = gerar(pasta, relevo)
    grande = os.environ.get('RELEVO_GRANDE')   # caminho.npy;sul,oeste,norte,leste
    if grande:
        arq, cx = grande.split(';')
        r['longe_alt'], r['longe_fav'] = paisagem_longe(pasta, np.load(arq), tuple(float(v) for v in cx.split(',')), r['chao'])
    escrever_js(r, saida)
    if len(sys.argv) > 4:
        previa(r, sys.argv[4])
    from collections import Counter
    c = Counter(''.join(''.join(l) for l in r['tipo'][BORDA:-BORDA, BORDA:-BORDA]))
    print('quadrados:', dict(c), '| favelas:', len(r['favelas']), '| bairros:', [b['nome'] for b in r['bairros']], '| estações:', [e['nome'] for e in r['estacoes'] if 0 <= e['x'] < N and 0 <= e['y'] < N], '| altura máx:', int(r['h'].max()))
