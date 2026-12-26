# Ciclo 05 — desempenho (imagem igual)

Corte de chamadas de desenho sem mexer na imagem: peças pequenas/chapas finas das obras (caixa d'água, antena,
ar-condicionado, vaso, decalque de picho) e as escadarias do beco deixaram de entrar no passe de sombra.
Onde: `js/modelos3d.js` — `mesclarGrupo3d` (regra pelo tamanho do balde de material) e `sincronizarObras3d`.

## Perfil da vista `morro` (Média) — chamadas por passe

| passe | antes (ciclo 04) | depois |
|---|---|---|
| cor | 4318 | 4318 |
| sombra | 7964 | 3490 |
| **total** | **12281** | **7807 (-36%)** |

## Perfil por tipo de objeto (vista `morro`, Média)

| tipo | antes (cor/sombra) | depois (cor/sombra) |
|---|---|---|
| favela: escadaria | 2072 / 2072 | 2072 / **0** |
| favela: casa | 725 / 725 | 725 / 401 |
| cidade: casa (subúrbio) | 532 / 2398 | 532 / 1506 |
| cidade: árvore | 90 / 797 | 90 / 958* |
| cidade: lojas/prédios (padaria, mototáxi, praça…) | 769 / 4456 | 769 / 1399 |
| cidade de longe, enfeite, trânsito/gente, pós | 141 | 141 |

\* varia de moldura para moldura (~774–958) por causa do frustum da sombra; é o mesmo conjunto de árvores.

## Chamadas por vista (Medido em Média; o ciclo.js imprime 1/2 por causa do passe de pós)

| vista | 03/antes (base) | ciclo 04 | ciclo 05 | vs base |
|---|---|---|---|---|
| morro | 11566 | 12283 | **7827** | −32,3% |
| favela | 6134 | 6170 | **3450** | −43,8% |
| suburbio | 7070 | 7152 | **5723** | −19,1% |
| horizonte | 15356 | 15596 | **11052** | −28,0% |

As 4 fotos continuam iguais a olho (nenhuma sombra de parede, telhado ou árvore foi tirada).

por vista: {"morro":{"chamadas":7827,"triangulos":4265435},"favela":{"chamadas":3450,"triangulos":4043217},"suburbio":{"chamadas":5723,"triangulos":4151337},"horizonte":{"chamadas":11052,"triangulos":4424373}}
