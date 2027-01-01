"""Embute os MARCOS dos bairros (ferramentas/blender/marcos/saida/*.glb) em js/marcos-dados.js, em formato compacto.

Cada marco guarda até 3 peças (solido, holofote, luz). Posições em 16 bits, normais e cores em 8 bits: ~4x mais leve que o
formato das casas (js/modelos-glb-dados.js). O jogo abre-os em js/marcos3d.js.
Uso: python3 ferramentas/glb/embutir_marcos.py igreja_penha mercadao ...   (os que já lá estão e não são citados ficam)
"""
import base64, json, os, re, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from embutir_no_jogo import ler, acessor

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SAIDA = os.path.join(RAIZ, 'js', 'marcos-dados.js')


def b64(fmt, vals):
    return base64.b64encode(struct.pack('<%d%s' % (len(vals), fmt), *vals)).decode()


def marco(caminho):
    j, b = ler(caminho)
    pecas, maior = [], 0.0
    for me in j['meshes']:
        for pr in me['primitives']:
            at = pr['attributes']
            p = [c for v in acessor(j, b, at['POSITION']) for c in v]
            maior = max(maior, max(abs(c) for c in p))
            pecas.append((me['name'], p, acessor(j, b, at['NORMAL']), acessor(j, b, at['COLOR_0']), [v[0] for v in acessor(j, b, pr['indices'])]))
    esc = maior * 1.0001 / 32767
    q = lambda v, m: max(-m, min(m, round(v)))
    out = []
    for nome, p, n, c, ind in pecas:
        if len(p) // 3 > 65535: raise SystemExit('%s: pontos a mais (%d)' % (nome, len(p) // 3))
        out.append({'n': nome, 'p': b64('h', [q(v / esc, 32767) for v in p]), 'o': b64('b', [q(k * 127, 127) for v in n for k in v]),
                    'c': b64('B', [max(0, min(255, round(k * 255))) for v in c for k in v[:3]]), 'i': b64('H', ind)})
    return {'e': esc, 'pecas': out}, sum(len(x[4]) // 3 for x in pecas)


if __name__ == '__main__':
    dados = {}
    if os.path.exists(SAIDA):
        for m in re.finditer(r'^MARCOS_GLB\.(\w+) = (.*);$', open(SAIDA, encoding='utf-8').read(), re.M): dados[m[1]] = m[2]
    for nome in sys.argv[1:]:
        d, tri = marco(os.path.join(RAIZ, 'ferramentas', 'blender', 'marcos', 'saida', nome + '.glb'))
        dados[nome] = json.dumps(d, separators=(',', ':'))
        print('%s: %d triângulos, %d KB' % (nome, tri, len(dados[nome]) // 1024))
    with open(SAIDA, 'w', encoding='utf-8') as f:
        f.write('// GERADO por ferramentas/glb/embutir_marcos.py — não editar à mão.\n// Marcos dos bairros modelados no Blender (ferramentas/blender/marcos). Só geometria e cor; nada da internet.\nconst MARCOS_GLB = {};\n')
        for k in sorted(dados): f.write('MARCOS_GLB.%s = %s;\n' % (k, dados[k]))
