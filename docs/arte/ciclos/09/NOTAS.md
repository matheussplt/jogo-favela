# Ciclo 09 — V3 lote 3: árvores entre as casas da favela e granito no alto

**Feito pelo DeepSeek no PC do dono** (loop de arte), sem revisão do Claude. Qualidade **Baixa** (a mesma dos ciclos 07/08).

- O que mudou (`js/modelos3d.js`, só desenho): interruptores `VEGETACAO_NA_FAVELA` e `GRANITO_NO_TOPO` (false = volta ao de antes).
  Na favela cheia **não existe lote vazio** (medido na cidade "Testar tudo": 0 de 215 quadrados do morro), por isso a árvore de
  quintal nasce na fresta entre dois lotes (34% dos lotes com obra): tronco alto e duas copas de mangueira/jaqueira, acima dos
  telhados de 1–3 andares. No alto do morro (10 quadrados de mata), 45% dos quadrados perdem as árvores e ganham lajes de granito
  (`listas.pedra`, uma só chamada de desenho).
- Medido (chamadas de desenho, antes → depois): favela 2437 → 2440 · morro 4292 → 4295 · suburbio 3808 → 3809 · rua 2035 → 2038 ·
  horizonte 6784 → 6787. Pior caso **+3 chamadas (+0,1%)**; triângulos +0,2%. Smoke test passou.
- Limite honesto: o ganho lê-se na vista `morro` (a câmara do jogo). Na vista `favela` (de perto) as copas ficam ao nível dos
  telhados e parecem arbustos em cima da laje — não há chão livre na favela cheia para uma árvore de rua. O granito do topo quase
  não aparece nesta câmara (o mapa só tem 10 quadrados de mata).
- Fotos: `antes-*.jpg` (código anterior), `c-*.jpg` (código novo), `lado-*.jpg` (lado a lado).

por vista: {"morro":{"chamadas":4295,"triangulos":1903823},"favela":{"chamadas":2440,"triangulos":1833825},"suburbio":{"chamadas":3809,"triangulos":1889931},"horizonte":{"chamadas":6787,"triangulos":1999077},"rua":{"chamadas":2038,"triangulos":1822641}}
