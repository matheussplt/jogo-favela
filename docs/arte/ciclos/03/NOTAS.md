# Ciclo 03 — fotos em qualidade Média + luz de fim de tarde

Fotos agora em Média (a que o jogador vê): `03/antes/` é a base nova (sem mudança de código) e `03/*.jpg` o depois.
Luz de fim de tarde (hora 16,5): sol desce e fica de lado (sombras ~2× a altura atravessando ruas e becos), luz direta
dourada com sombra azulada, e névoa de distância mais forte e quente (morro de trás mais claro e menos saturado).
Ficheiros: `js/desenho3d.js` — `forcaTarde3d` (nova) e `atualizarLuz3d`; `js/visual3d.js` — `atualizarAtmosfera3d`.
Só números de luz/névoa; nenhum passe novo. `suburbio` (9h) ficou igual, como esperado.

`por vista` MEDIDO à parte em Média: o `renderer.info` do jogo fica a 1 chamada/2 triângulos nessa qualidade (o último
passe do filtro de cinema é um quad de tela cheia), por isso o ciclo.js imprime 1/2. Números reais por moldura:
antes (03/antes): morro 11566 / 4351009 · favela 6134 / 4137103 · suburbio 7070 / 4179387 · horizonte 15356 / 4543531
depois:           morro 12175 / 4390493 · favela 6158 / 4139223 · suburbio 7075 / 4180247 · horizonte 15430 / 4551547
Maior subida: morro +5,3% (o sol baixo põe mais casas dentro do frustum da sombra) — dentro do limite de 10%.

por vista: {"morro":{"chamadas":12175,"triangulos":4390493},"favela":{"chamadas":6158,"triangulos":4139223},"suburbio":{"chamadas":7075,"triangulos":4180247},"horizonte":{"chamadas":15430,"triangulos":4551547}}
