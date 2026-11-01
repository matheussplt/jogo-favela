# Casas do jogo em GLB

Gerado por `node ferramentas/exportar-glb.js` (2026-11-01). São **as mesmas casas que o jogo desenha por código**
(`casaFavela3d` + `mesclarGrupo3d`), com as texturas do jogo dentro de cada ficheiro. O jogo **não** carrega estes ficheiros.

- `favela/favela-n<nível>-v<semente>.glb`: uma casa da favela (nível 0 = barraco … 5 = puxadinho de 4 andares; 6 sementes por nível).
- `favela/favela-todas.glb`: as 36 lado a lado (abrir tudo de uma vez no Blender).
- Escala em **metros** (o jogo usa 1 unidade = 10 m). Abrir no Blender: File → Import → glTF 2.0.
- Fica de fora: o embasamento na encosta (é posto pelo jogo conforme o terreno) e o efeito das janelas acesas de noite.
