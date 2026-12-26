"""Embute modelos GLB (feitos no Blender com o kit da oficina) dentro do jogo, sem servidor nem internet.

O que faz: lê cada .glb, guarda só a GEOMETRIA (posições, normais, UV, cores) em base64 dentro de
js/modelos-glb-dados.js. As imagens do .glb NÃO entram: o kit usa as mesmas texturas que o jogo já
desenha (favelaTijolo, favelaReboco, laje, zinco...), então o jogo usa as dele (fica leve).

Uso:  python3 ferramentas/glb/embutir_no_jogo.py [--manter] nome=caminho.glb [nome2=caminho2.glb ...]
--manter acrescenta modelos aos dados existentes sem substituir nomes já embutidos.
"""
import base64, json, struct, sys

TIPOS = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}
NUM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
MAX = {5121: 255.0, 5123: 65535.0}


def ler(caminho):
    d = open(caminho, 'rb').read()
    tam = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + tam])
    p = 20 + tam
    binario = d[p + 8:p + 8 + struct.unpack('<I', d[p:p + 4])[0]]
    return j, binario


def acessor(j, b, i):
    a = j['accessors'][i]
    bv = j['bufferViews'][a['bufferView']]
    n, t = NUM[a['type']], a['componentType']
    passo = bv.get('byteStride') or n * struct.calcsize(TIPOS[t])
    ini = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    out = []
    for k in range(a['count']):
        v = struct.unpack_from('<' + TIPOS[t] * n, b, ini + k * passo)
        if a.get('normalized') or (t in MAX and n > 1):
            v = [x / MAX[t] for x in v]
        out.append(v)
    return out


def b64(valores, fmt):
    return base64.b64encode(struct.pack('<%d%s' % (len(valores), fmt), *valores)).decode()


def modelo(caminho):
    j, b = ler(caminho)
    for nd in j.get('nodes', []):
        if any(k in nd for k in ('translation', 'rotation', 'scale', 'matrix')):
            raise SystemExit('o nó %s tem transformação: aplique (Ctrl+A) no Blender antes de exportar' % nd.get('name'))
    pecas = []
    for me in j['meshes']:
        for pr in me['primitives']:
            at = pr['attributes']
            pos = acessor(j, b, at['POSITION'])
            pc = {'pos': b64([c for v in pos for c in v], 'f'),
                  'nor': b64([c for v in acessor(j, b, at['NORMAL']) for c in v], 'f')}
            if 'TEXCOORD_0' in at:
                pc['uv'] = b64([c for v in acessor(j, b, at['TEXCOORD_0']) for c in v], 'f')
            if 'COLOR_0' in at:
                cores = [v[:3] for v in acessor(j, b, at['COLOR_0'])]
                if any(c < 0.98 for v in cores for c in v):   # só guarda se não for tudo branco
                    pc['cor'] = b64([c for v in cores for c in v], 'f')
            if 'indices' in pr:
                pc['ind'] = b64([v[0] for v in acessor(j, b, pr['indices'])], 'I')
            m = j['materials'][pr['material']] if 'material' in pr else {}
            pbr = m.get('pbrMetallicRoughness', {})
            pc['mat'] = {'nome': m.get('name', ''), 'cor': pbr.get('baseColorFactor', [1, 1, 1, 1])[:3],
                         'rug': pbr.get('roughnessFactor', 0.9)}
            if 'baseColorTexture' in pbr:
                img = j['images'][j['textures'][pbr['baseColorTexture']['index']]['source']]
                pc['mat']['tex'] = img.get('name', '')
            pecas.append(pc)
    return pecas


if __name__ == '__main__':
    args = sys.argv[1:]
    manter = '--manter' in args
    args = [a for a in args if a != '--manter']
    saida = {}
    if manter:
        with open('js/modelos-glb-dados.js', encoding='utf-8') as f:
            linha = f.read().split('const MODELOS_GLB = ', 1)[1].split(';', 1)[0]
        saida = json.loads(linha)
    for arg in args:
        nome, caminho = arg.split('=', 1)
        if nome in saida:
            raise SystemExit('modelo já existe: %s' % nome)
        saida[nome] = modelo(caminho)
    with open('js/modelos-glb-dados.js', 'w', encoding='utf-8') as f:
        f.write('// GERADO por ferramentas/glb/embutir_no_jogo.py — não editar à mão.\n')
        f.write('// Geometria dos modelos feitos no Blender (kit da oficina). As texturas são as do próprio jogo.\n')
        f.write('const MODELOS_GLB = ' + json.dumps(saida, separators=(',', ':')) + ';\n')
    print('ok:', ', '.join('%s (%d peças)' % (k, len(v)) for k, v in saida.items()))
