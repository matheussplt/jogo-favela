# Casas do jogo em GLB

Gerado por `node ferramentas/exportar-glb.js` (2026-11-01). São **as mesmas casas que o jogo desenha por código**
(`casaFavela3d` + `mesclarGrupo3d`), com as texturas do jogo dentro de cada ficheiro. O jogo **não** carrega estes ficheiros.

- `favela/favela-n<nível>-v<semente>.glb`: uma casa da favela (nível 0 = barraco … 5 = puxadinho de 4 andares; 6 sementes por nível).
- `favela/favela-todas.glb`: as 36 lado a lado (abrir tudo de uma vez no Blender).
- Escala em **metros** (o jogo usa 1 unidade = 10 m). Abrir no Blender: File → Import → glTF 2.0.
- Fica de fora: o embasamento na encosta (é posto pelo jogo conforme o terreno) e o efeito das janelas acesas de noite.

## Casa-modelo (feita no Blender, 2026-11-01)

- `casa_modelo/casa-modelo-<variante>.glb` (base · baixa · rebocada · sem_escada): a 1.ª casa "de autor", a partir da `favela-n4-v17`.
  Gerada por `ferramentas/blender/casa_modelo.py` com as **mesmas texturas do jogo** (exportadas por `node ferramentas/exportar-texturas.js`
  para `ferramentas/blender/texturas/`). ~0,8–1,5 mil triângulos, 8 materiais, 340–415 KB.
- Ver no jogo (só na página de teste, o jogo não muda): `node testes/casa_modelo.js PREFIXO [fração]`.
