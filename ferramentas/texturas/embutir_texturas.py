#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Corre a partir da raiz do repo.
# Le os CC0 jpg e gera js/texturas-cc0-dados.js com data URIs base64.
import base64, glob, os, struct

CC0_DIR = 'ferramentas/texturas/cc0'
SAIDA   = 'js/texturas-cc0-dados.js'
ESCALA  = {'amianto': 0.5, 'zinco': 0.5, 'ceramica': 0.35, 'telha': 0.35}
PADRAO  = 1

def dim_jpeg(dados):
    # Le largura/altura pelo marcador SOF (0xFFC0 / 0xFFC2) sem PIL.
    i, n = 2, len(dados)  # salta SOI (FFD8)
    while i < n - 1:
        if dados[i] != 0xFF:
            i += 1
            continue
        m = dados[i + 1]
        if m == 0xFF:      # byte de enchimento; re-tenta
            i += 1
            continue
        if m in (0xC0, 0xC2) and i + 9 <= n:
            alt  = struct.unpack('>H', dados[i + 5:i + 7])[0]
            larg = struct.unpack('>H', dados[i + 7:i + 9])[0]
            return larg, alt
        # marcadores sem campo de comprimento
        if m in (0x01, 0xD8, 0xD9) or (0xD0 <= m <= 0xD7):
            i += 2
            continue
        if i + 4 > n:
            break
        seg = struct.unpack('>H', dados[i + 2:i + 4])[0]
        i += 2 + seg
    return 0, 0

def main():
    ficheiros = sorted(glob.glob(os.path.join(CC0_DIR, '*.jpg')))
    itens = []
    for caminho in ficheiros:
        nome = os.path.splitext(os.path.basename(caminho))[0]
        with open(caminho, 'rb') as f:
            dados = f.read()
        larg, alt = dim_jpeg(dados)
        b64 = base64.b64encode(dados).decode('ascii')
        esc = ESCALA.get(nome, PADRAO)
        itens.append((nome, larg, alt, esc, b64))
        print('%s: %d bytes (%dx%d, escala %s)' % (nome, len(dados), larg, alt, esc))

    linhas = [
        '// gerado por ferramentas/texturas/embutir_texturas.py - nao editar',
        'const TEXTURAS_CC0 = {',
    ]
    for nome, larg, alt, esc, b64 in itens:
        linhas.append('  "%s": { src: "data:image/jpeg;base64,%s", larg: %d, alt: %d, escala: %s },'
                      % (nome, b64, larg, alt, esc))
    linhas.append('};')

    pasta = os.path.dirname(SAIDA)
    if pasta:
        os.makedirs(pasta, exist_ok=True)
    with open(SAIDA, 'w', encoding='utf-8') as f:
        f.write('\n'.join(linhas) + '\n')

if __name__ == '__main__':
    main()
