#!/usr/bin/env python3
"""
GERAR_MAPA.PY — transforma dados reais (OpenStreetMap + Prefeitura/IPP + relevo) num mapa do jogo.

Ideia simples: o pedaço da cidade vira uma grade de quadrados (ex.: 120 x 120, cada um com 40 m).
Para cada quadrado o script decide o que ele é (rua, trilho, canal, favela, mata ou subúrbio),
a altura do terreno e de que bairro / favela ele faz parte. O resultado vai para js/mapa-rio-dados.js.

Uso:
  python3 ferramentas/mapa-rio/gerar_mapa.py DADOS RELEVO.npy [saida.js] [previa.png]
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


def afinar_ruas(rua, fixos):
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
    for _ in range(6):
        tirou = 0
        for j in range(1, H - 1):
            for i in range(1, Wd - 1):
                if not rua[j, i] or fixos[j, i]:
                    continue
                bloco = any(rua[j + a, i + b] and rua[j + a, i] and rua[j, i + b] for a in (-1, 1) for b in (-1, 1))
                if not bloco:
                    continue
                n, viz = componentes(j, i)
                lados = sum(1 for d in [(0, -1), (1, 0), (0, 1), (-1, 0)] if d in viz)
                if n == 1 and lados >= 2:
                    rua[j, i] = False
                    tirou += 1
        if not tirou:
            break
    return rua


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
    estacoes = []
    for e in ler(pasta, 'trem.json')['elements']:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('railway') == 'station' and t.get('name'):
            gx, gy = para_grade(e['lon'], e['lat'])
            if 0 <= gx < TOT and 0 <= gy < TOT:
                estacoes.append({'nome': t['name'], 'x': round(gx - BORDA, 1), 'y': round(gy - BORDA, 1), 'metro': t.get('station') == 'subway' or t.get('subway') == 'yes'})

    rua = np.zeros((TOT, TOT), dtype=bool)
    principal = np.zeros((TOT, TOT), dtype=bool)
    for e in ler(pasta, 'ruas.json')['elements']:
        t = e.get('tags', {})
        k = t.get('highway')
        if k not in RUAS or t.get('tunnel') == 'yes':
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
        for i, j in qs:
            rua[j, i] = True
            if k in RUAS_PRINCIPAIS:
                principal[j, i] = True
            if t.get('name') and (k in RUAS_PRINCIPAIS or (j, i) not in nomes_rua):
                nomes_rua[(j, i)] = t['name']

    rua = afinar_ruas(rua, principal | trilho)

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

    return {'tipo': tipo, 'h': h, 'favela_id': favela_id, 'favelas': favelas, 'bairro_id': bairro_id,
            'bairros': bairros, 'estacoes': estacoes, 'nomes_rua': nomes_rua, 'principal': principal, 'alt': alt}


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
    }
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
    escrever_js(r, saida)
    if len(sys.argv) > 4:
        previa(r, sys.argv[4])
    from collections import Counter
    c = Counter(''.join(''.join(l) for l in r['tipo'][BORDA:-BORDA, BORDA:-BORDA]))
    print('quadrados:', dict(c), '| favelas:', len(r['favelas']), '| bairros:', [b['nome'] for b in r['bairros']], '| estações:', [e['nome'] for e in r['estacoes'] if 0 <= e['x'] < N and 0 <= e['y'] < N], '| altura máx:', int(r['h'].max()))
