# Casas do jogo em GLB

Gerado por `node ferramentas/exportar-glb.js` (2026-11-01). São **as mesmas casas que o jogo desenha por código**
(`casaFavela3d` + `mesclarGrupo3d`), com as texturas do jogo dentro de cada ficheiro. O jogo **não** carrega estes ficheiros.

- `favela/favela-n<nível>-v<semente>.glb`: uma casa da favela (nível 0 = barraco … 5 = puxadinho de 4 andares; 6 sementes por nível).
- `favela/favela-todas.glb`: as 36 lado a lado (abrir tudo de uma vez no Blender).
- Escala em **metros** (o jogo usa 1 unidade = 10 m). Abrir no Blender: File → Import → glTF 2.0.
- Fica de fora: o embasamento na encosta (é posto pelo jogo conforme o terreno) e o efeito das janelas acesas de noite.

## Casa-modelo (feita no Blender, 2026-11-01)

- `casa_modelo/casa-modelo-<variante>.glb` (base · baixa · rebocada · sem_escada): a 1.ª casa "de autor", a partir da `favela-n4-v17`.
  (Desde a biblioteca, a cor vai no material e a imagem é a do jogo sem tinta: todas as casas partilham as mesmas texturas.)
  Gerada por `ferramentas/blender/casa_modelo.py` com as **mesmas texturas do jogo** (exportadas por `node ferramentas/exportar-texturas.js`
  para `ferramentas/blender/texturas/`). ~0,8–1,5 mil triângulos, 8 materiais, 340–415 KB.
- Ver no jogo (só na página de teste, o jogo não muda): `node testes/casa_modelo.js PREFIXO [fração]`.

## Biblioteca de casas (feita no Blender, 2026-11-01)

- `biblioteca/<tipo>.glb`: 7 tipos de 1 a 5 pisos (+ a casa-modelo de 3 pisos acima), cada um com silhueta, aberturas,
  cobertura, terraço e estado de obra próprios. Gerados por `python ferramentas/blender/biblioteca_casas.py` com as peças de
  `ferramentas/blender/pecas_casa.py` (as mesmas da casa-modelo). As 36 originais em `favela/` continuam iguais (são a alternativa).
- Comparar com as originais no jogo (só página de teste): `node testes/biblioteca.js PREFIXO`.

## Corredores urbanos V3 (20/11/2026)

`oficina/mercearia_zona_norte.glb`, `predio_comercial_03.glb`, `predio_misto_05.glb` e `predio_corredor_08.glb` são gerados pelos scripts `ferramentas/blender/mercearia_zona_norte.py` e `predios_zona_norte.py`. As prévias PNG ficam ao lado. Foram embutidos em `js/modelos-glb-dados.js` com `embutir_no_jogo.py --manter` e aparecem em parte dos lotes dos corredores do subúrbio. Ver `docs/arte/BLENDER_LOOP_2026-11-20.md` para comparação e limites.
