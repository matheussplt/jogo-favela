# Ciclo 04 — prédios do subúrbio com topos e fachadas variados

Topo: nova `topoDePredio3d` — metade das lajes ganha manta asfáltica escura, a casa de máquinas muda de tamanho/canto e
~28% têm um telhadinho de fibrocimento (ou telha) sobre metade do topo. Fachada: paleta `CORES_PREDIO` ganhou 3 tons
gastos (salmão desbotado, verde-água, cinza esverdeado) e agora vale também para os prédios de 3 andares (antes usavam
a paleta das casas). Onde: `js/modelos3d.js` — `topoDePredio3d` (nova), `CORES_PREDIO`, `casaSuburbio3d` (prédio da
Tijuca, prédio genérico e predinho de Vicente de Carvalho). Reaproveita `matTex`/`matFachada`, sem material novo por prédio.

por vista MEDIDO em Média (o ciclo.js imprime 1/2 nessa qualidade — ver ciclos/03):
antes (03/antes): morro 11566 · favela 6134 · suburbio 7070 · horizonte 15356
depois:           morro 12283 (+6,2%) · favela 6170 (+0,6%) · suburbio 7152 (+1,2%) · horizonte 15596 (+1,6%) — dentro dos 10%.

por vista: {"morro":{"chamadas":12283,"triangulos":4392921},"favela":{"chamadas":6170,"triangulos":4138737},"suburbio":{"chamadas":7152,"triangulos":4180263},"horizonte":{"chamadas":15596,"triangulos":4558579}}
