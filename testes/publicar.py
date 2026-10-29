#!/usr/bin/env python3
# Gera o jogo num ARQUIVO SÓ (dist/morro-acima.html): CSS e todos os scripts embutidos.
# É esse arquivo que vai para o link do Claude (Artifact) para o dono abrir no celular.
# Uso (na raiz do repositório):  python3 testes/publicar.py
import os, re
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(raiz)
s = open('index.html', encoding='utf-8').read()
s = s.replace('<link rel="stylesheet" href="estilo.css">', '<style>\n' + open('estilo.css', encoding='utf-8').read() + '\n</style>')
s = re.sub(r'<script src="([^"]+)"></script>',
           lambda m: '<script>\n' + open(m.group(1), encoding='utf-8').read().replace('</script', '<\\/script') + '\n</script>', s)
os.makedirs('dist', exist_ok=True)
open('dist/morro-acima.html', 'w', encoding='utf-8').write(s)
print('dist/morro-acima.html', len(s), 'bytes')
