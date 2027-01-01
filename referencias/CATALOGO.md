# Catálogo de referências — Morro Acima

> Regra de direção de arte (CLAUDE.md, sessão 23): toda referência usada para o visual entra aqui.
> **Foto** = só para olhar (não vai para o jogo). **Asset** = entra no jogo (precisa de licença conferida).
> Cada ficha separa **Observado** (visível na foto) · **Inferido** (provável, não confirmado) · **Decisão artística** (adaptação
> para o jogo). Pesquisar o ELEMENTO (escadaria, fachada, passarela...), não só o bairro.

## Fotos e prints do dono (pasta `referencias/`)

| Arquivo | Lugar | O que observar | Tipo |
|---|---|---|---|
| 01-META-GRAFICA-... | Juramento / Vila da Penha (print do Cities: Skylines) | densidade até o horizonte, luz de fim de tarde, névoa | composição |
| 02-acari-muro-entre-rua-e-trem | Acari | muro de placas de concreto pichado entre a rua e o trem | foto |
| 04 a 08 (subúrbio) | subúrbio carioca (mapas / Street View) | ruas em grade, sobrados, fios, calçadas | foto |
| 10-favela-vista-de-cima | favela carioca | casas coladas, lajes, caixas d'água | foto |
| 11-beco-com-gente-e-kombi | beco de favela | largura do beco, gente, Kombi | foto |
| 12-META-FINAL-... | Copacabana, Santa Marta, Centro, Corcovado | **imagem gerada por IA**: só composição/clima, conferir arquitetura em foto real | composição |
| 13-print-v086-canal... | jogo v0.8.6 | erro: a água do canal não passava por baixo da rua | print de erro |
| 14-print-v086-passarela... | jogo v0.8.6 | erro: passarela da estação solta no ar | print de erro |
| 15-passarela-de-madureira-1974-e-2019 | passarela da estação de Madureira (página "Madureira Ontem & Hoje", mandada pelo dono) | ver ficha abaixo | foto |

## Fichas por elemento

### Passarela do trem — Madureira (`15-passarela-de-madureira-1974-e-2019.jpg`, recebida em 2026-10-09)
- **Observado:** passarela **aberta, sem cobertura** (1974 e 2019); laterais de **viga de concreto grossa** (mais ou menos meia
  altura de uma pessoa), com **grade de metal de barras em pé** por cima (cinza em 1974, **azul** em 2019); **escada em lance reto
  e comprido** com paredes laterais de concreto e a mesma grade; **pilares quadrados** de concreto; concreto claro encardido;
  **lotada de gente** (4–5 pessoas lado a lado); placa azul "Mercadão de Madureira" num pilar.
- **Inferido:** a escada é uma laje inclinada apoiada em pilares (a parte de baixo aparece pouco); a escada desce até a calçada.
- **Decisão artística (v0.8.7):** escada com **0,12 de largura** (≈ 2 pessoas) para caber na calçada da rua do jogo sem fechar a
  rua; 13 bonequinhos parados (9 na passarela, 4 na escada) em vez de multidão; torre do lado da estação mantida (liga na
  plataforma); barras da grade a cada ~0,09 (de longe viram a faixa azul da foto).

### Casa da favela, laje e beco (fotos `10` e `11` do dono + meta `12`, ciclo 1 da sessão 23)
- **Observado (foto 10, de cima):** lajes de concreto **cinza** (não bege), muitas encardidas; **1 a 6 caixas d'água azuis por
  laje**; telhados de fibrocimento cinza aqui e ali, poucas telhas de barro; casas de tijolo e reboco cinza dominam, poucas
  pintadas (rosa, branco); quase nenhum chão à mostra; vielas estreitíssimas; nada alinhado.
- **Observado (foto 11, beco):** chão de **cimento cinza** molhado com poça; **portas de aço/ferro** no térreo virado para o beco;
  janela com grade; reboco cinza manchado, pichação; poste com fios; gente sentada em cadeira de plástico, criança com bola.
- **Observado (meta 12, Santa Marta — imagem de IA, só clima):** a borda de cada laje aparece como **faixa de concreto** entre
  os andares; cores fortes, mas gastas.
- **Inferido:** a borda da laje passa uns 10–20 cm da parede (laje moldada no lugar, sem acabamento); a escada externa existe
  porque cada andar é de uma família.
- **Decisão artística:** borda de laje em cada andar (na casa toda de tijolo, só metade); cores pintadas desbotadas (paleta
  nova `PINTADAS_FAVELA`); lajes cinza (`CORES_LAJE`) com textura de desgaste real (limo nas bordas, marca de poça, rachadura —
  sem bolinhas); 0–4 caixas por laje; giro de até ±2° por casinha; área coberta de amianto em pilaretes (28%); escada externa
  de concreto até o 1º andar (22%); casinhas dos becos com a mesma fachada do atlas e a porta virada para o beco.

### Vida nos becos (ciclo 2 da sessão 23)
- **Observado (foto 11):** cadeira de plástico na porta com morador sentado; criança com bola; chão molhado.
- **Observado (texto, Favelagrafia / Meio & Mensagem):** crianças soltando pipa e jogando bola na viela, varal, gato na porta.
- **Observado (texto, Censo 2022 do IBGE via Brasil de Fato):** 19,1% dos moradores de favela vivem em vias onde só passa moto,
  bicicleta e gente a pé (becos, vielas, escadarias).
- **Inferido:** sem coleta dentro do beco, o lixo desce em sacos até a rua (visto em reportagem de Recife; não confirmado no Rio).
  O vira-lata caramelo no beco é conhecimento geral, sem foto de referência ainda.
- **Decisão artística:** em cada patamar de beco, 30% morador na cadeira de plástico (some de noite) e 12% cachorro deitado;
  na entrada do beco encostada na rua, 45% moto parada na calçada e 55% monte de 3–6 sacos de lixo (preto, azul, ráfia).
  Tudo instanciado (1 desenho por tipo).

### Rua e prédios do subúrbio (fotos `04`–`08` do dono, ciclo 3 da sessão 23)
- **Observado (foto 07, Street View da R. Dona Maria Enfermeira, 2018):** rua sem árvore alinhada; calçada estreita e irregular,
  com mato nas juntas; muro baixo pintado (verde); poste de concreto com dezenas de fios e transformador; casas de 2 andares no
  alinhamento da calçada, varanda gradeada no 2º andar, cobertura de telha sobre a calçada na frente de loja, porta de aço;
  carros parados dos dois lados ao longo do meio-fio; telhado de barro; morro com favela ao fundo.
- **Observado (fotos 04, 05, 06 e 08, aéreas de Olaria, Ramos, Bonsucesso, Inhaúma, Del Castilho e Juramento):** mar de telhado de
  barro e laje cinza; quase nenhum gramado (só praças, campos e o morro); lotes pequenos ocupados quase inteiros.
- **Inferido:** ar-condicionado aparente na fachada e grade em cima do muro dos prédios (conhecimento geral do Rio quente e da
  segurança; não aparece com nitidez nessas fotos).
- **Decisão artística:** lote vazio ou só com árvore no subúrbio antigo = terreno baldio (capim seco + terra), áreas novas
  continuam verdes; grade de ferro em cima do muro dos prédios; 38% de chance de ar-condicionado por andar e lado (0,07 × 0,045:
  maior que o real, para ler de longe, como a gente do jogo); escorrido de sujeira embaixo das janelas na textura `predio`.

### Mata das serras (ciclo 4 da sessão 23)
- **Observado (foto 01, meta gráfica):** morros atrás do subúrbio verdes e cheios, copas que se encostam; favela subindo a encosta.
- **Observado (texto, Embrapa — Espécies Arbóreas Brasileiras, Quaresmeira):** quaresmeira nativa da mata atlântica (inclusive
  RJ), copa arredondada verde-escura, flores que abrem brancas e passam a roxo/rosa.
- **Inferido:** a mata fecha nas grotas e vales (onde junta água) e o capim colonião ocupa os espigões nas serras degradadas da
  Zona Norte (Serra da Misericórdia) — não achei fonte nem foto; o ipê amarelo nas encostas é conhecimento geral.
- **Defeito encontrado (medido por raio na tela):** a "pele" de favela pintada no chão de longe vazava meio transparente por cima
  da mata (peso 0–0,3, onde não existem casinhas) e deixava a serra bege.
- **Decisão artística:** `manchaMataLonge(x, z)` (ruído) com `MATA_LIMITE` −0,35 → ~70% de mata fechada (mais copas, maiores),
  o resto capim verde-amarelado com árvore solta; mesma regra na serra de longe, na serra dos arredores e na cor do chão; 1%
  quaresmeira (roxo escuro, para não virar rosa com a luz dourada) e 0,8% ipê amarelo; pele de favela só com peso > 0,3.

### Canal / valão do subúrbio (ciclo 5 da sessão 23)
- **Observado (texto, Wikipedia "Acari River" e reportagem de 2025 citada nela):** moradores chamam o Rio Acari de **valão** —
  canal de esgoto e lixo a céu aberto; corta área urbana densa. **(Tupi FM):** a Rio-Águas faz **desassoreamento** (tirar a lama
  acumulada do leito) e reforça **muros de contenção** do Acari.
- **Inferido:** água turva cinza-esverdeada/marrom, bancos de lama com capim dentro do canal, lixo boiando (garrafa PET,
  isopor, saco) — conhecimento geral, sem foto no catálogo ainda.
- **Decisão artística:** água do canal separada do mar (`aguaDoCanal3d`, plano a −0,13 com cor `#5a604c`, reflexo do céu na
  Média+), 35% dos quadrados com banco de lama + 3 touceiras de capim, até 4 lixos boiando por quadrado (instanciados).

### Gente, palmeira e amendoeira (ciclos 6 e 7 da sessão 23)
- **Observado (texto, CEFET-RJ e Bahiana):** amendoeira (*Terminalia catappa*, "sete-copas") muito comum no litoral do Rio; copa
  **estratificada** (andares que se sobrepõem); folhas amarelam em agosto e ficam **vermelhas** antes de cair; raiz quebra calçada.
- **Observado (fotos do dono, 07 e 11):** gente de todos os tons de pele na rua; roupa colorida, bermuda/calça escura.
- **Inferido:** palmeira de rua com folhas em arco caídas, folha seca marrom pendurada e cacho de coco (conhecimento geral).
- **Defeito encontrado:** a palmeira dos lotes saía **preta** — `mesclarGrupo3d` jogava fora a cor por vértice.
- **Decisão artística:** gente = tronco e braços na cor da roupa + cabeça e pernas em 8 tons de pele (2 malhas instanciadas);
  palmeira = `geoCopaPalmeira3d` (9 folhas em arco dobradas em "V" e recortadas + 2 secas + 3 cocos); amendoeira = 3 discos
  achatados em andares (65% das árvores de calçada; 18% delas avermelhadas).

### Noite na favela e no subúrbio (ciclo 8 da sessão 23)
- **Observado (foto 11):** lâmpada simples na porta/fachada e poste no beco.
- **Inferido:** dentro de casa a lâmpada fria (fluorescente/LED) é a mais comum nas casas populares; de noite parte das janelas
  fica apagada; TV acesa dá luz azulada — conhecimento geral, sem foto noturna no catálogo ainda (**falta**: foto da favela à noite).
- **Defeito encontrado:** todas as janelas do subúrbio acendiam iguais (um pedaço de textura repetido); na favela, só janelinhas.
- **Decisão artística:** favela com 3 versões do mapa de noite (16% apagadas, 39% fria, 38% quente, 7% TV) + lâmpada na porta
  com halo na parede (75%) + halo leve nas janelas; prédios do subúrbio com sorteio por janela no shader (`janelasVariadas3d`).

### Mata de longe, revisão (ciclo 9 da sessão 23)
- **Defeitos encontrados (fotos `longe`):** quaresmeiras roxas em excesso (o sorteio dava a mesma cor para sementes vizinhas) e
  manchas roxas grandes no meio da favela de longe; copas de longe com a mesma silhueta sextavada ("campo de pedras").
- **Decisão artística:** sorteio de cor com hash bem misturado (0,6% roxo, 0,5% amarelo), sem flor nas árvores da favela/subúrbio
  de longe; copas giradas em todos os eixos e esticadas diferente; na Média+, as copas a menos de 30 do mapa usam 80 faces (LOD).
- **Custo medido (copas de longe):** Alta 6.769 redondas + 29.307 simples ≈ 1,13 milhão de triângulos (antes 0,72); Baixa igual.

### Trem e catenária da SuperVia (ciclo 10 da sessão 23)
- **Observado (texto, Rail Journal / Railway Gazette / JB via busca):** trens da SuperVia série 3000 (CNR Changchun) de **aço inox**,
  4 carros por trem, 1.200 passageiros; a linha é eletrificada.
- **Inferido:** caneluras no inox, faixa de janelas escura, 3 portas de correr por lado, ar-condicionado no teto, pantógrafo;
  pórticos de aço atravessando as linhas — sem foto confirmada (sites de trem bloqueados pela rede).
- **Decisão artística:** textura `vagao2` (inox canelado, janelas, portas, filete azul neutro — a cor real da faixa não foi
  confirmada), teto com 2 aparelhos de ar e truques escuros, pantógrafo até o fio a 0,42; `catenaria3d`: pórtico a cada 3
  quadrados (fora de passagem de nível e ponte), fio de contato + mensageiro com barriga.

### Fachadas dos prédios do subúrbio (ciclo 11 da sessão 23)
- **Observado (foto 07 e aéreas 04–08):** prédios baixos de reboco pintado e de tijolo; muita variedade de cor e acabamento.
- **Inferido:** pastilha (anos 60–80, Tijuca/Méier), tijolinho aparente (anos 70) e cobogó na parede da escada são acabamentos
  típicos dos prédios cariocas — conhecimento geral de arquitetura, **falta** foto de referência guardada.
- **Decisão artística:** texturas `predioReboco` e `predioTijolinho` com as janelas no mesmo lugar da `predio` (o mapa da noite
  serve para as três); sorteio de acabamento por prédio; torre de escada de cobogó em 60% dos prédios de 5 andares; árvores dos
  lotes: metade amendoeira em andares tortos.

### Estrutura de concreto aparente (ciclo 12 da sessão 23)
- **Observado (fotos 10 e 11; meta 12):** casas de tijolo com faixas cinza de concreto entre os andares e nas quinas.
- **Inferido:** a casa autoconstruída é de concreto armado (pilar + viga + laje) com tijolo furado de fechamento; o pilar fica
  aparente enquanto a casa não é rebocada.
- **Decisão artística:** pilar de 0,032 nas 4 quinas de todo andar de tijolo cru (inclusive o último andar "ainda no tijolo"),
  com o material da laje (sem desenho a mais).

### Laje como quintal (ciclo 13 da sessão 23)
- **Observado (meta 12, foto 10):** gente e plantas nas lajes; a laje é área de lazer e de serviço.
- **Inferido:** churrasco na laje com a família é costume carioca (conhecimento geral; **falta** foto guardada).
- **Decisão artística:** 30% das casas principais (nível ≥ 2, laje grande) e 8% das casinhas dos becos têm churrasqueira de
  tijolo + 2–4 pessoas em pé + cadeira branca (`gentNaLaje3d`); pessoas paradas (não andam).

### Asfalto e calçada do subúrbio (ciclo 14 da sessão 23)
- **Observado (foto 07):** calçada estreita de cimento com placas irregulares, mato nas juntas, meio-fio sujo; asfalto gasto.
- **Inferido:** remendos de asfalto mais escuros (operação tapa-buraco), mancha de óleo no meio da faixa, faixa amarela apagada.
- **Decisão artística:** textura `rua2` (256×256, mesmas proporções da antiga: calçada = 30/256) substitui `rua`.

### Fiação (ciclo 15 da sessão 23)
- **Observado (texto, O Globo via Tribuna do Sertão, out/2025, Rocinha):** emaranhado de fios que tira o sol dos becos; a rede da
  Light fica no alto do poste e os cabos mais baixos são de outras empresas (TV/internet), com **"rolos de reserva técnica"**
  (sobra de cabo enrolada) que poluem a paisagem; mutirões de moradores retiram fios abandonados.
- **Observado (foto 02, Acari; foto 07):** poste de concreto com dezenas de fios e transformador.
- **Decisão artística:** 3 fios da Light no alto + feixe de 2–5 cabos de TV/internet mais baixos, cada um com barriga própria;
  rolo de cabo (toro) em 45% dos postes de rua e 50% dos do morro; no morro, fios atravessando por cima do beco de casa a casa.

### Puxadinho em balanço sobre o beco (ciclo 16 da sessão 23)
- **Observado (texto, Rocinha — catálogo acima):** "prédios um sobre o outro, sem alinhamento"; becos com menos de 2 m.
- **Inferido:** andares de cima avançam sobre a viela apoiados em laje em balanço/mão-francesa (conhecimento geral; **falta** foto).
- **Decisão artística:** 35% das casas principais com beco ao lado avançam 0,10–0,16 sobre ele a partir do 2º ou 3º andar
  (largura 55–85% da parede), com laje embaixo e 2 mãos-francesas; um balanço por casa; a assinatura da casa inclui os becos
  vizinhos (refaz quando o jogador faz/desfaz uma escadaria ao lado).

### Favela de longe, cor (ciclo 17 da sessão 23)
- **Observado (fotos 01 e 10):** de longe a favela é marrom-avermelhada (tijolo) e cinza (laje e reboco), não rosa.
- **Defeito encontrado:** os tons claros de tijolo usados de perto (`TONS_TIJOLO`), com a névoa quente, viravam um tapete rosado;
  a "pele" pintada no chão tinha bege claro demais.
- **Decisão artística:** `TIJOLO_LONGE` (4 tons mais escuros e vermelhos) nas casinhas de longe; pele com mais tijolo e cinza e
  vãos mais escuros.

### Estações e trens da SuperVia — 9 fotos reais (ciclo 18 da sessão 23, 2026-10-10)
Fotos do Wikimedia Commons (só para olhar; não estão no repositório):
| # | Foto | Licença | O que mostra |
|---|---|---|---|
| 1 | [Est. São Francisco Xavier, 2013](https://commons.wikimedia.org/wiki/File:2013-07-02_Esta%C3%A7%C3%A3o_S%C3%A3o_Francisco_Xavier.JPG) | CC BY 3.0 | cobertura de telha em pilares azuis, faixa amarela, muro descascado, banco de ripa |
| 2 | [Est. Cascadura, 2012](https://commons.wikimedia.org/wiki/File:2012-01-10_Esta%C3%A7%C3%A3o_Cascadura.JPG) | CC BY 3.0 | estação grande: treliça de aço amarela, letreiro azul "Cascadura", corrimão azul, cobogó |
| 3 | [Est. Cascadura, 2011](https://commons.wikimedia.org/wiki/File:Esta%C3%A7%C3%A3o_de_Cascadura_-_2011.jpg) | CC BY 3.0 | plataforma de concreto com linha amarela, cobertura azul, pilares de concreto, plataforma de pedra |
| 4 | [Penha Circular 2019 (1)](https://commons.wikimedia.org/wiki/File:Esta%C3%A7%C3%A3o_Penha_Circular_-_2019_-_01.jpg) | CC BY 3.0 | placa azul em 2 postes azuis, nome em branco, setas laranja; muro branco alto com arame |
| 5 | [Penha Circular 2019 (2)](https://commons.wikimedia.org/wiki/File:Esta%C3%A7%C3%A3o_Penha_Circular_-_2019_-_02.jpg) | CC BY 3.0 | placas de concreto rachadas, linha amarela, mato seco entre a plataforma e o muro, trem de inox |
| 6 | [Penha Circular 2019 (3)](https://commons.wikimedia.org/wiki/File:Esta%C3%A7%C3%A3o_Penha_Circular_-_2019_-_03.jpg) | CC BY 3.0 | abrigo com laje laranja em pilares de concreto, zebrado preto e amarelo, poste da catenária com braço |
| 7 | [Engenho de Dentro](https://commons.wikimedia.org/wiki/File:Esta%C3%A7%C3%A3o_Engenho_de_Dentro.JPG) | domínio público | placa azul, banco de ferro azul, grade, telha ondulada |
| 8 | [SuperVia Série 4000, 2014](https://commons.wikimedia.org/wiki/File:SuperVia_Serie_4000_%2810-01-2014%29.jpg) | CC BY 2.0 br | lateral de inox, cabine verde-água arredondada, portas com adesivo amarelo |
| 9 | [SuperVia Série 5000, 2018](https://commons.wikimedia.org/wiki/File:SuperVia_Serie_5000_%2810-04-2018%29_-_4.jpg) | CC BY 2.0 br | trem azul, catenária em pórticos de treliça (Central do Brasil) |
- **Observado:** ver a tabela. Plataforma = placas de concreto rachadas + **linha amarela** contínua + zebrado nas pontas; cobertura de
  telha ou laje em pilares **azuis** ou de concreto; placa azul padrão com o nome em branco; trens de inox com a **cabine colorida**.
- **Inferido:** nenhuma dessas estações tem a mesma cobertura (cada uma é de uma época); a passarela de Madureira (foto 15) é aberta.
- **Decisão artística:** plataforma com textura `plataforma` (placas rachadas), linha amarela, `zebrado`, telha escura em 3 pilares
  azuis com mão-francesa, placa azul com o nome da estação, 2 bancos, lixeira; trem com cabine nas 2 pontas (linha 1 verde-água
  = série 4000, linha 2 azul = série 5000). A plataforma continua do tamanho de 1 quadrado (a estação é 1 quadrado no jogo).
- **Também:** amendoeira avermelhada ficou rara (8%) e de cor apagada (antes parecia cogumelo laranja).

### Favelas do subúrbio: Juramento e Complexo do Alemão/Penha — 11 fotos reais (ciclo 19 da sessão 23, 2026-10-10)
Pedido do dono: usar favelas DO SUBÚRBIO (Juramento, Penha), não Santa Marta/Providência (Zona Sul e Centro).
| # | Foto | Licença | O que mostra |
|---|---|---|---|
| 1 | [Morro do Juramento](https://commons.wikimedia.org/wiki/File:Morro_do_Juramento_-_Rio_de_Janeiro.jpg) | CC BY-SA 4.0 | favela na encosta de baixo; **topo de capim com árvores soltas e torres de alta tensão**; subúrbio de prédios baixos na frente |
| 2 | [Alemão vista da Igreja da Penha](https://commons.wikimedia.org/wiki/File:View_over_Complexo_do_Alemao_(Favela)_-_From_Igreja_da_Penha_-_Rio_de_Janeiro_-_Brazil_-_01_(17369441090).jpg) | CC BY-SA 2.0 | mar de casas de tijolo e laje, prédios baixos pintados, telha de barro no pé, morros de capim com torres |
| 3 | [Caminhada Fotográfica Alemão 01](https://commons.wikimedia.org/wiki/File:Caminhada_Fotogr%C3%A1fica_Complexo_do_Alem%C3%A3o_01.jpg) | CC BY-SA 4.0 | escadaria de concreto cinza, ~1,5 m, lance reto, mureta/rampa ao lado, floreira de concreto, poste no beco, paredes verde e amarela |
| 4 | [Caminhada 02](https://commons.wikimedia.org/wiki/File:Caminhada_Fotogr%C3%A1fica_Complexo_do_Alem%C3%A3o_02.jpg) | CC BY-SA 4.0 | morro com casas amarelas e brancas subindo, céu limpo |
| 5 | [Caminhada 03](https://commons.wikimedia.org/wiki/File:Caminhada_Fotogr%C3%A1fica_Complexo_do_Alem%C3%A3o_03.jpg) | CC BY-SA 4.0 | **escadaria longa e reta morro acima com corrimão de ferro e postes de luz**; casas de tijolo cru com pilar/viga de concreto; caixas d'água azuis; telha escura |
| 6 | [Caminhada 04](https://commons.wikimedia.org/wiki/File:Caminhada_Fotogr%C3%A1fica_Complexo_do_Alem%C3%A3o_04.jpg) | CC BY-SA 4.0 | mirante com guarda-corpo de pilaretes de concreto + cano; favela nos dois morros |
| 7 | [Caminhada 05](https://commons.wikimedia.org/wiki/File:Caminhada_Fotogr%C3%A1fica_Complexo_do_Alem%C3%A3o_05.jpg) | CC BY-SA 4.0 | mar de tijolo e laje com dezenas de caixas azuis; estação do teleférico; Serra ao fundo |
| 8 | [Caminhada 06](https://commons.wikimedia.org/wiki/File:Caminhada_Fotogr%C3%A1fica_Complexo_do_Alem%C3%A3o_06.jpg) | CC BY-SA 4.0 | rua subindo o morro: carros parados dos 2 lados, motos, cachorro, emaranhado de fios e postes, cobertura de telha |
| 9 | [Morro do Adeus](https://commons.wikimedia.org/wiki/File:Morro_do_Adeus.jpg) | CC BY-SA 4.0 | muro rebocado com mofo preto escorrido, cachorro na laje |
| 10 | [Alemão rua 35](https://commons.wikimedia.org/wiki/File:Complexo_do_Alem%C3%A3o_rua_35.jpg) | CC BY-SA 4.0 | **gente na laje** com mureta; caixa d'água em suporte de concreto; telha ondulada escura; fachada com azulejo; ar-condicionado |
| 11 | [Complexo do Alemão](https://commons.wikimedia.org/wiki/File:Complexo_alemao_rj.jpg) | domínio público | encosta inteira de tijolo e laje cinza; Serra ao fundo |
- **Observado:** ver a tabela. Confirma o que já foi feito por inferência: estrutura de concreto aparente no tijolo (ciclo 12), gente
  na laje (ciclo 13), cachorro, carros e motos na rua do morro (ciclo 2), caixas azuis (ciclo 1).
- **Novo observado:** corrimão de **ferro** nas escadarias compridas; degraus cinza-médio (não claros); **torres de alta tensão**
  no topo de capim do Juramento e dos morros da Penha.
- **Decisão artística:** degrau `#86837c`, mureta `#76736c`, corrimão de cano de ferro com 3 montantes num dos lados (sorteado
  por escadaria, só nos trechos com degrau); 3 linhas de transmissão (`LINHAS_TRANSMISSAO`) com torre de treliça a cada ~7 onde
  o terreno de longe passa de 1,2 de altura, 3 cabos com barriga (2 desenhos no total).
- **Falta:** floreira de concreto e rampa ao lado do degrau (foto 3); caixa d'água em suporte (foto 10); azulejo de fachada.

### Ruas do subúrbio: Irajá, Vicente de Carvalho, Madureira, Inhaúma, Valqueire — 11 fotos reais (ciclo 20 da sessão 23, 2026-10-10)
| # | Foto | Licença | O que mostra |
|---|---|---|---|
| 1 | [Irajá (panoramio)](https://commons.wikimedia.org/wiki/File:Iraj%C3%A1,_Rio_de_Janeiro_-_State_of_Rio_de_Janeiro,_Brazil_-_panoramio.jpg) | CC BY 3.0 | loja de móveis revestida de pastilha preta, meio-fio pintado verde e amarelo, semáforo |
| 2 | [Apartamento em Irajá](https://commons.wikimedia.org/wiki/File:Apartment_in_Iraj%C3%A1_Rio_de_Janeiro_-_panoramio.jpg) | CC BY-SA 3.0 | vila: casa de reboco com toldo de lona, roupa no varal-sanfona, grade de ferro, prédio baixo com toldos |
| 3 | [Vicente de Carvalho (bairro)](https://commons.wikimedia.org/wiki/File:Vicente_de_Carvalho_(bairro).JPG) | domínio público | rua subindo para a favela: Kombi branca, muro baixo, caixa d'água de concreto pichada, fios, casas de laje |
| 4 | [Vicente de Carvalho 2](https://commons.wikimedia.org/wiki/File:Vicente_de_Carvalho_2.JPG) | domínio público | avenida com Kombi, palmeiras no canteiro, prédios de 10 andares, postes de concreto |
| 5 | [Vicente de Carvalho 3](https://commons.wikimedia.org/wiki/File:Vicente_de_Carvalho_3.JPG) | domínio público | sobrado comercial antigo de 3 andares com varandas de cobogó e loja embaixo, letreiros amarelos |
| 6 | [Av. Vicente de Carvalho / BRT](https://commons.wikimedia.org/wiki/File:Avenida_Vicente_de_Carvalho_(pista_sentido_Penha)_na_altura_da_Esta%C3%A7%C3%A3o_Vicente_de_Carvalho.jpg) | CC BY-SA 3.0 | estação do BRT e passarela |
| 7 | [Madureira, R. Carolina Machado](https://commons.wikimedia.org/wiki/File:Madureira_-_Rua_Carolina_Machado_-_07-05-2010.JPG) | domínio público | rua comercial colada no trem: lojas com letreiros grandes, toldos, ambulantes; torre da catenária; Kombi |
| 8 | [Inhaúma — posto](https://commons.wikimedia.org/wiki/File:Ruas_de_Inha%C3%BAma.JPG) | domínio público | casas térreas de telha de barro baixinhas, posto, postes com braço, calçada de pedra portuguesa |
| 9 | [Vista de Inhaúma](https://commons.wikimedia.org/wiki/File:Vista_de_Inha%C3%BAma.JPG) | domínio público | **frades amarelo e preto** na calçada, muro alto de placa, amendoeira, postes de concreto com luminária de braço, favela no morro |
| 10 | [Vila Valqueire](https://commons.wikimedia.org/wiki/File:Vila_Valqueire.JPG) | CC0 | rua de casas térreas com telha de barro, **muro pintado de azul com grafite**, amendoeira, poste com braço curvo |
| 11 | [Detalhe de Inhaúma](https://commons.wikimedia.org/wiki/File:Detalhe_de_Inha%C3%BAma.JPG) | domínio público | **casas antigas de platibanda** coladas na calçada, verde-água descascado, frades de concreto, placa verde de direção |
- **Observado:** muros pintados de cores desbotadas e pichados; casas de **platibanda** no alinhamento da calçada; **frades**
  amarelo e preto; **postes de concreto com luminária de braço curvo**; Kombis; amendoeiras grandes.
- **Defeito encontrado:** a casa do subúrbio olhava sempre para +z (o portão às vezes dava para o quintal do vizinho).
- **Decisão artística:** casa do subúrbio vira para a rua (`giroParaRua3d`); muro com textura `muroSub` (4 versões, 1 sem pixo)
  e 8 cores desbotadas (`CORES_MURO_SUB`); pichação com tags inventadas e de torcida (nunca facção); 50% da casa simples vira casa
  de platibanda colada na calçada (sem muro na frente, telhado escondido, cimalha clara, às vezes marquise); frades em 35% dos
  cruzamentos e na frente de comércio/posto/galpão; braço curvo no poste com a lâmpada na ponta.

### Comércio de rua do subúrbio — 6 fotos úteis (ciclo 21 da sessão 23, 2026-10-10)
Baixadas 10; 4 eram retratos de pessoas sem rua à vista (descartadas). Usadas:
| # | Foto | Licença | O que mostra |
|---|---|---|---|
| 1 | [Rua Dias da Cruz, Méier](https://commons.wikimedia.org/wiki/File:Rua_Dias_da_Cruz.JPG) | CC0 | prédios de 5–8 andares com comércio no térreo, **letreiros grandes de ponta a ponta** (fundo branco/vermelho), orelhão azul, carros na calçada |
| 2 | [Calçadão de Bangu 01](https://commons.wikimedia.org/wiki/File:Cal%C3%A7ad%C3%A3o_de_Bangu_01.jpg) | CC BY 3.0 br | letreiro vermelho grande, cobertura metálica sobre o calçadão, **camelô** com bolsas penduradas, piso de pedra portuguesa em desenho |
| 3 | [Calçadão de Bangu 02](https://commons.wikimedia.org/wiki/File:Cal%C3%A7ad%C3%A3o_de_Bangu_02.jpg) | CC BY 3.0 br | barracas com **lona azul** e listrada, mesa com mercadoria colorida |
| 4 | [Calçadão de Bangu 03](https://commons.wikimedia.org/wiki/File:Cal%C3%A7ad%C3%A3o_de_Bangu_03.jpg) | CC BY 3.0 br | **porta de aço enrolada** verde, prateleira com mercadoria pendurada na frente |
| 5 | [Calçadão de Campo Grande](https://commons.wikimedia.org/wiki/File:Cal%C3%A7ad%C3%A3o_de_Campo_Grande_(2892449969).jpg) | CC BY 2.0 | letreiro vermelho grande ("PACHECO"), roupas penduradas na fachada |
| 6 | [Estação Mercadão de Madureira](https://commons.wikimedia.org/wiki/File:Merc%C3%A3o_de_Madureira_esta%C3%A7%C3%A3o.jpg) | CC0 | plataforma com linha amarela, **torres de alta tensão** junto da linha, muro branco, ar-condicionado aparente |
- **Observado:** letreiro grande colorido com letra branca cobrindo a fachada inteira; porta de aço; mercadoria pendurada
  ou em caixotes na calçada; camelôs com lona azul/listrada; piso de pedra portuguesa nos calçadões.
- **Defeito encontrado:** as lojas ficavam sempre viradas para +z (letreiro de costas para a rua).
- **Decisão artística:** `loja3d` vira para a rua (ou para a escadaria, no morro) com `giroParaAcesso3d`; letreiro grande na cor
  do ramo (`COR_LETREIRO`) logo acima da porta; toldo em metade; roupa/capinha pendurada ou caixotes na frente; camelô (mesa + lona
  colorida) em 40% do comércio do subúrbio, some de noite. **Falta:** calçadão de pedra portuguesa e cobertura metálica.

### Pedra portuguesa: calçadão de Copacabana, Ipanema, Largo da Carioca e Bangu — 7 fotos úteis (ciclo 22 da sessão 23, 2026-10-10)
Pedido do dono: "calçadão de pedra, até porque ele será reutilizado na orla (Copacabana, Leme e Ipanema)". Baixadas 10; descartadas
3 (uma "Calçadão de Ipanema" era de **Porto Alegre**, outra da Praça Saens Peña só mostrava o chafariz, outra repetida).
| # | Foto | Licença | O que mostra |
|---|---|---|---|
| 1 | [Copacabana vista de cima 1](https://commons.wikimedia.org/wiki/File:Top_Down_View_of_Copacabana_Mosaic_and_Palm_Trees_1.jpg) | CC BY-SA 4.0 | ondas pretas e brancas **ao longo** da orla, ~4,5 faixas na largura, onda ≈ 2,4 × a largura da faixa; palmeiras na areia; ciclovia |
| 2 | [Calçadão de Copacabana 2002](https://commons.wikimedia.org/wiki/File:Cal%C3%A7ad%C3%A3o_de_Copacabana_2002.jpg) | CC BY-SA 4.0 | meio-fio de concreto na beira da areia, quiosque, palmeiras, ondas |
| 3 | [Curvas Cariocas](https://commons.wikimedia.org/wiki/File:Curvas_Cariocas.jpg) | CC BY-SA 4.0 | de perto: pedrinhas de ~5–8 cm, tortas, brancas (com tons creme/cinza) e pretas, junta de areia; o bojo da onda é uma **meia-lua** |
| 4 | [Copacabana com palmeiras](https://commons.wikimedia.org/wiki/File:Copacabana_Beach_Mosaic_and_Palm_Trees.jpg) | CC BY-SA 4.0 | o mesmo desenho, de lado |
| 5 | [Av. Vieira Souto (Ipanema)](https://commons.wikimedia.org/wiki/File:Avenida_Vieira_Souto.jpg) | CC BY-SA 4.0 | Ipanema: **fundo preto com "ovos" brancos desencontrados** (as ondas atravessadas) |
| 6 | [Praia de Ipanema](https://commons.wikimedia.org/wiki/File:Praia_de_Ipanema_(Ipanema_beach)_(3455000720).jpg) | CC BY 2.0 | o desenho de Ipanema no calçadão inteiro, ciclovia ao lado, postes altos |
| 7 | [Largo da Carioca (Burle Marx)](https://commons.wikimedia.org/wiki/File:Piso_de_Pedra_Portuguesa_Mosaico_de_Burle_Marx_do_Largo_da_Carioca_-_Rio_de_Janeiro_-_20211215124247.jpg) | CC BY-SA 4.0 | praça: faixas curvas largas pretas e brancas, **anéis em volta do monumento** |
| + | Calçadão de Bangu 01 (ciclo 21) | CC BY 3.0 br | subúrbio: placas vermelhas e cinzas em losango sob a cobertura; pedra portuguesa branca na frente da loja |
- **Observado:** pedra pequena, torta, assentada na areia; branco nunca é branco puro; o desenho de Copacabana corre ao longo da praia
  com bojos redondos; Ipanema tem o desenho atravessado; praça com faixas curvas e anéis; comércio do subúrbio com piso de losangos.
- **Inferido:** o Leme usa o mesmo desenho de Copacabana (é a mesma Av. Atlântica) — não achei foto do Leme sozinho.
- **Decisão artística:** um gerador só (`pintarPedraPortuguesa` + `PADROES_PEDRA` em desenho3d.js): pedra de ~9 cm (4 px num quadrado
  de 512), 1,2% de pedras faltando, manchas fracas. Usado em: **praça** (`pedraPraca`), **calçada das lojas do asfalto**
  (`pedraCalcada`, losangos + remendo de cimento) e **calçadão da Av. Beira-Mar** (`pedraOrla`, ondas de Copacabana com 3 ondas por
  quadrado e 4 faixas, numa faixa de 0,5 entre a avenida e o mar, com mureta e paredão). `pedraIpanema` já existe para a orla futura.

### Casas e prédios do subúrbio: Vila da Penha, Irajá, Valqueire, Vicente de Carvalho — 11 fotos úteis (ciclo das casas, sessão 23, 2026-10-10)
Pedido do dono: "invista nas casas e prédios do subúrbio, referências em Vila da Penha, Irajá, Valqueire, Vicente de Carvalho e
Brás de Pina". Baixadas 18; descartadas 7 (Brás de Pina no Commons só tem fotos de carnaval/desfile, sem casas; placa do Polo
Valqueire; reunião numa praça; uma foto repetida em preto e branco). **Falta:** foto real de rua de Brás de Pina.
| # | Foto | Licença | O que mostra |
|---|---|---|---|
| 1 | [Av. Oliveira Belo, Vila da Penha](https://commons.wikimedia.org/wiki/File:Av_Oliveira_Belo,_Vila_da_Penha.jpg) | CC BY-SA 4.0 | canal com mureta de cobogó rosa, prédios baixos, fiação, amendoeiras |
| 2 | [Prédio novo na Vila da Penha](https://commons.wikimedia.org/wiki/File:New_buildin_in_Vila_da_Penha_Rio_de_Janeiro_-_panoramio.jpg) | CC BY-SA 3.0 | prédio de 6–7 andares em obra, **varandas** em todos os andares, térreo de lojas |
| 3 | [Vila Valqueire](https://commons.wikimedia.org/wiki/File:Vila_Valqueire.JPG) | CC0 | rua de casas baixas de 1–2 andares, telhado de telha, muro pintado e pichado, casa verde |
| 4 | [Vila Valqueire 2](https://commons.wikimedia.org/wiki/File:Vila_Valqueire_(2683976584).jpg) | CC BY 2.0 | **sobrado rosa com varanda de grade branca** e telhado de telha |
| 5 | [Vicente de Carvalho, RJ](https://commons.wikimedia.org/wiki/File:Vicente_de_Carvalho,_RJ.jpg) | CC BY-SA 4.0 | vista de cima: casas COLADAS de 1–3 andares, lajes, telhas de amianto e de barro, o Juramento atrás |
| 6 | [Vicente de Carvalho (bairro)](https://commons.wikimedia.org/wiki/File:Vicente_de_Carvalho_(bairro).JPG) | domínio público | casas subindo o morro, Kombi, muro |
| 7 | [Vicente de Carvalho 2](https://commons.wikimedia.org/wiki/File:Vicente_de_Carvalho_2.JPG) | domínio público | torres de 12+ andares perto da avenida, palmeiras, Kombis |
| 8 | [Vicente de Carvalho 3](https://commons.wikimedia.org/wiki/File:Vicente_de_Carvalho_3.JPG) | domínio público | **predinho de 3 andares com lojas no térreo e varandas com parapeito de cerâmica** (losangos), prédio cinza de 5 andares |
| 9 | [Centro de Irajá](https://commons.wikimedia.org/wiki/File:Centro_iraja.jpg) | CC BY-SA 2.5 | esquina com sobrado verde de bar embaixo, prédio de 7 andares com varandas |
| 10 | [Irajá](https://commons.wikimedia.org/wiki/File:Iraj%C3%A1.jpg) | CC BY-SA 3.0 | **fileira de sobrados colados** de cores diferentes, porta de aço no térreo, último andar ainda no tijolo |
| 11 | [Apartamento em Irajá](https://commons.wikimedia.org/wiki/File:Apartment_in_Iraj%C3%A1_Rio_de_Janeiro_-_panoramio.jpg) | CC BY-SA 3.0 | **toldinho de metal sobre a janela**, grade, roupa no varal da janela |
- **Observado:** as casas são coladas nas divisas e a fachada fica perto da calçada (recuo curto com muro baixo e portão de
  garagem); fileira de alturas e cores diferentes; muita casa com loja embaixo (porta de aço direto na calçada); sobrado com
  varanda de grade branca e telhado de 4 águas; último andar no tijolo cru (a casa crescendo); toldinho de metal em cima da janela;
  predinho de 3 andares com varanda de cerâmica; prédios novos com varanda em todo andar.
- **Inferido:** a escada externa de alvenaria na frente do sobrado (comum, mas nenhuma das 11 fotos mostra de frente).
- **Decisão artística:** `casaSuburbio3d` com a casa de divisa a divisa (`W` 0,96) e a frente em `zF` 0,3; variantes sorteadas:
  nível 1 = platibanda / casa de vila com alpendre / laje com o puxadinho começando / telhado de 2 águas; nível 2 = sobrado de
  Valqueire / 2º andar no tijolo com escada externa / sobrado de laje com ou sem loja (a loja vai até a calçada, sem muro); nível 3 =
  conjunto / predinho de Vicente de Carvalho / prédio com pilotis; nível 4 = metade com varandas. Texturas novas: `gradeVaranda`
  (transparente) e `ceramicaVaranda`. Metade dos muros sem pichação. Maquete para conferir: `testes/casas.js`.

### Prédios: condomínio de blocos (estilo da maior construtora do Minha Casa Minha Vida) e prédios da Tijuca (sessão 23, 2026-10-10)
Pedido do dono: "para os prédios, Tijuca, Baixo Tijuca e condomínios da Zona Norte; o condomínio fechado com mais de um bloco no
estilo MRV, bem típico do subúrbio recente (pós-2018)". O Wikimedia Commons não tem foto desses condomínios (só o logotipo). Usei as
**imagens de divulgação do site da construtora** (página "imóveis no Rio de Janeiro") **só para observar** — são imagens com direitos
reservados, NÃO foram guardadas no repositório nem entram no jogo. No jogo o nome da construtora nunca aparece (regra de sátira).
| # | Fonte | Licença | O que mostra |
|---|---|---|---|
| 1 | site da construtora: Encantos da Zona Norte (Bonsucesso), fachada | direitos reservados (só observação) | 2 torres de ~18 andares, parede branca/cinza com faixas verticais cinza-escuras emoldurando colunas de janelas |
| 2 | idem: Ritmo de Pilares, portaria | idem | portaria baixa de vidro com o nome, muro de bloco de concreto aparente, faixa vertical marrom e verde |
| 3 | idem: Primor Carioca, fachada | idem | torres altas e finas, muro baixo com pilares e GRADIL, portaria com marquise e o nome |
| 4 | idem: Bosque das Amendoeiras, fachada | idem | **blocos de 5 andares sem elevador**, um ao lado do outro, muro de bloco com pilares, portão de carro, guarita com o nome |
| 5 | idem: Morada da Colina, fachada | idem | blocos de 5 andares rosados com faixa vertical mais escura, **estacionamento de concregrama** na frente |
| 6 | idem: Rio Mar (Santa Cruz), portaria | idem | fileira de blocos de 5 andares cinza com moldura marrom, gradil e pilares de tijolo, torre de alta tensão atrás |
| 7 | idem: Reserva Redentor, portaria e piscina | idem | torre de ~15 andares, muro com gradil, palmeiras, piscina |
| 8 | [Tijuca (panoramio)](https://commons.wikimedia.org/wiki/File:Tijuca,_Rio_de_Janeiro_-_State_of_Rio_de_Janeiro,_Brazil_-_panoramio.jpg) | CC BY-SA 3.0 | prédios de 8–12 andares colados na calçada, bege/cinza, **ar-condicionado de janela** em quase todo apartamento, lojas no térreo |
| 9 | [Praça Afonso Pena (2026)](https://commons.wikimedia.org/wiki/File:Pra%C3%A7a_Afonso_Pena_-_Vista_da_academia_ao_ar_livre_-_Fevereiro_de_2026.jpeg) | CC BY-SA 4.0 | prédio branco de ~10 andares com **varandas corridas e toldos de lona** (verdes e listrados) puxados em parte delas |
| 10 | [Praça Affonso Pena](https://commons.wikimedia.org/wiki/File:Pra%C3%A7a_Affonso_Pena.JPG) | CC BY-SA 3.0 | prédios de 10+ andares em volta da praça arborizada |
| + | Diário do Rio (jan/2026): a construtora entrega 7 condomínios no estado em 2026 (Pilares, Olaria, Inhoaíba, Barra Olímpica); o Minha Casa Minha Vida foi 42,9% dos lançamentos do estado (jan–set/2025) | texto | contexto: é o prédio novo mais comum do subúrbio |
- **Observado:** condomínio = vários blocos iguais, parede lisa clara com faixas verticais mais escuras, janelas pequenas em grade,
  platibanda reta, estacionamento de concregrama, muro de bloco de concreto com pilares e gradil, portaria com o nome; 5 andares
  sem elevador ou torres altas. Tijuca = 8–12 andares na calçada, ar-condicionado em todo canto, varandas com toldos de lona.
- **Área de lazer** (fotos de divulgação das piscinas do Encantos da Zona Norte e do Reserva Redentor): piscina retangular de
  azulejo azul com borda clara, deck de pedra, espreguiçadeiras, guarda-sol, palmeiras, quiosque/salão de festas. **Decisão do dono:**
  torre no meio do quarteirão não existe — o lote do meio do condomínio vira a área de lazer.
- **Inferido:** "Baixo Tijuca" segue o mesmo padrão da Tijuca (não achei foto livre só dele).
- **Decisão artística:** 1 em cada 4 quarteirões vira condomínio (`ehCondominio3d`): blocos de 5 andares; em 40% desses, o nível 4
  vira torre de 8 andares (as torres reais têm 15–20, mas na escala do jogo tapavam o morro). Prédio da Tijuca = 45% dos níveis 4
  fora de condomínio, 8 andares. Nomes de condomínio inventados (Residencial Parque Carioca, Ritmo da Penha...).

### Boteco de esquina e praia (Copacabana e Ipanema) — 10 fotos (sessão 23, 2026-10-10)
Pedido do dono: "boteco de esquina e praia; para a praia pesquisa Copacabana e Ipanema" (o mar fica para a próxima etapa).
| # | Foto | Licença | O que mostra |
|---|---|---|---|
| 1 | [Botequim Gato Preto](https://commons.wikimedia.org/wiki/File:Botequim_Gato_Preto.jpg) | CC BY-SA 3.0 | botequim NA ESQUINA, aberto para as duas ruas, letreiro pintado, toldo azul, mesas e cadeiras de madeira na calçada, sobrado em cima |
| 2 | [Botequim Informal, Copacabana](https://commons.wikimedia.org/wiki/File:Botequim_Informal_-_Copacabana.JPG) | CC BY-SA 3.0 | toldo verde, mesas cheias na calçada de pedra portuguesa |
| 3–5 | [Praia de Copacabana (3 fotos do alto)](https://commons.wikimedia.org/wiki/File:Praia_de_Copacabana_(3918862501).jpg) | CC BY 2.0 | areia larga e clara em curva, **faixa de espuma branca** na beira, prédios na avenida, a ponta do Leme |
| 6 | [Quiosque na orla](https://commons.wikimedia.org/wiki/File:Quiosque_Chopp_Brahma.jpg) | CC BY-SA 3.0 | **quiosque redondo** de vidro e branco com a faixa colorida da marca, no calçadão de ondas |
| 7–8 | [Ipanema beach 02 e 03](https://commons.wikimedia.org/wiki/File:Ipanema_beach_02.jpg) | CC BY-SA 4.0 | areia e calçadão ao entardecer, postes altos da orla |
| 9 | [Ipanema / Arpoador](https://commons.wikimedia.org/wiki/File:Ipanema_Arpoador_02_(3886565069).jpg) | CC BY 2.0 | **cadeira de praia listrada** e guarda-sol amarelo |
| 10 | [Ipanema](https://commons.wikimedia.org/wiki/File:Ipanema_(176566569).jpeg) | CC0 | **guarda-sóis azul com estrelas e listrado vermelho e branco**, gente deitada em canga, pranchas, ondas quebrando |
- **Observado:** boteco = esquina aberta nas duas ruas, porta de aço, balcão, prateleira de garrafas, azulejo, toldo, mesas na calçada;
  praia = areia clara seca e areia escura molhada na beira, espuma branca, guarda-sóis coloridos em grupinhos, cadeiras, cangas,
  gente deitada e andando na beira, quiosques redondos, postos de salva-vidas.
- **Correção do dono:** NÃO existe posto de salva-vidas no meio da areia nas praias do Rio (a cabine em pernas que eu tinha inferido saiu) e as cadeiras ficam viradas para o MAR.
- **Decisão artística:** boteco = metade das casas de nível 1–2 em lote de esquina do subúrbio (`ehBotecoDeEsquina3d`), nomes
  inventados (Bar do Zé, Bar Lusitano...). Praia de 2,4 de largura (`LARGURA_PRAIA`) entre o calçadão e o mar, com a quina arredondada;
  a gente da praia some de noite. O mar continua o de antes (próxima etapa).

### O mar (Copacabana, Ipanema e a baía) — sessão 23, 2026-10-10
Pedido do dono: "o mar não é tão vivo, não tem lanchas e barcos… passam cargueiros no horizonte às vezes, mas faz o movimento
das ondas e capricha na cor perto da praia". Fotos usadas: as mesmas da praia (3–5 e 10 acima: Copacabana do alto e Ipanema).
- **Observado:** perto da areia a água é verde-azulada clara (turquesa), numa faixa estreita; mais para fora vira azul-esverdeado
  e depois azul-escuro. As ondas chegam em linhas paralelas à praia, quebram em trechos (não numa linha só, inteira) e deixam
  espuma branca picada atrás; na beira a espuma espalha na areia molhada. Não há lancha nem barco perto da praia.
- **Inferido:** cargueiros de contêiner passam longe, a caminho do porto (casco escuro com a parte de baixo vermelha, contêineres
  coloridos, passadiço branco atrás). Vem da fala do dono, não de foto.
- **Decisão artística:** o mesmo plano do mar de antes, mas com a cor calculada pela distância até a linha d'água (a curva da quina
  igual à da praia) e as ondas desenhadas na própria cor da água (shader), andando para a areia — custo: o mesmo desenho de antes.
  2 cargueiros com rotas longe da costa, cada um passa de ~12 em ~12 min (tempo de verdade), "subindo do horizonte" nas pontas.

### A gente da praia e a orla (Copacabana, Leme, Leblon, Ipanema) — 10 fotos, sessão 23, 2026-10-10
Pedido do dono: "dá para melhorar a praia, busca mais fotos, melhora as pessoas… e a quadra da orla é sempre mais valorizada,
já não é subúrbio, talvez novo nome e requisitos melhores". Fotos do Wikimedia Commons (só observadas, não guardadas no repositório).

| # | Foto | Licença | O que se vê |
|---|---|---|---|
| 1 | [Barraca da Praia de Copacabana](https://commons.wikimedia.org/wiki/File:Barraca_da_Praia_de_Copacabana.jpg) | CC BY-SA 4.0 | barraca de aluguel: balcão com faixa colorida e número grande, toldo, **mastros altos com bandeiras** (é pela bandeira que se acha a barraca), cadeiras e guarda-sóis em volta |
| 2 | [Barraca da Praia do Leme](https://commons.wikimedia.org/wiki/File:Barraca_da_Praia_do_Leme.jpg) | CC BY-SA 4.0 | (mesma foto em outro recorte) |
| 3 | [Frescobol no Leblon](https://commons.wikimedia.org/wiki/File:Frescobol_no_Leblon.JPG) | domínio público | dupla de sunga, de frente uma para a outra, raquetes de madeira, na areia dura |
| 4 | [Futevôlei](https://commons.wikimedia.org/wiki/File:Futev%C3%B4lei_(5748540512).jpg) | CC BY 2.0 | redes, gente jogando, guarda-sóis em grupos atrás, o paredão de prédios brancos de 12–15 andares ao fundo |
| 5 | [Prédios em Copacabana](https://commons.wikimedia.org/wiki/File:Pr%C3%A9dios_em_Copacabana.jpg) | CC BY-SA 2.5 | art déco verde-água com **varandas curvas na quina**, faixas horizontais de janela |
| 6 | [Hotéis na Av. Atlântica](https://commons.wikimedia.org/wiki/File:Hoteis_na_Av_atl%C3%A2ntida_-_panoramio.jpg) | CC BY-SA 3.0 | prédios brancos/creme colados, janelas largas de alumínio com **ar-condicionado de caixa**, hotel de vidro azulado, calçadão de ondas, árvores |
| 7 | [Edifício Ypiranga](https://commons.wikimedia.org/wiki/File:Edif%C3%ADcio_Ypiranga.jpg) | CC BY-SA 3.0 | varandas curvas empilhadas, fitas de janela |
| 8 | [Público na praia de Copacabana](https://commons.wikimedia.org/wiki/File:P%C3%BAblico_congreg%C3%A1ndose_en_la_playa_de_Copacabana_antes_del_concierto_de_Lady_Gaga.jpg) | CC BY-SA 4.0 | multidão, **cadeiras dobráveis vermelhas e azuis, guarda-sol listrado de azul e branco** |
| 9 | [Arpoador](https://commons.wikimedia.org/wiki/File:Arpoador_-_RJ.JPG) | CC BY-SA 3.0 | gente dentro d'água: só cabeça e ombros para fora |
| 10 | [Frescobol](https://commons.wikimedia.org/wiki/File:Frescobol_(626989268).jpg) | CC BY 2.0 | raquete de madeira na mão, sunga/bermuda |

- **Observado:** banhista de sunga ou biquíni de cor forte, pele à mostra, cabelo escuro na maioria; gente sentada em cadeira de praia
  baixa, deitada em canga (de barriga para cima e de bruços), em pé conversando, andando na areia molhada, dentro d'água; frescobol
  em dupla; barraca com bandeira em mastro alto; guarda-sol listrado. Na Av. Atlântica: prédios colados formando um paredão, fachada
  clara, fita de janelas, ar-condicionado, varandas corridas, art déco de quina arredondada, térreo recuado com pilotis e portaria
  de vidro, restaurante de toldo; a avenida da praia **não tem fiação aérea**.
- **Inferido:** ambulante de mate/picolé/biscoito com isopor ou galões nas costas (não está nestas fotos; é conhecido de todo carioca).
- **Decisão artística:** pessoas da praia = boneco de pele + sunga/biquíni + cabelo (peças instanciadas; em pé, sentado e deitado);
  a gente dentro d'água é o mesmo boneco afundado no plano do mar. Orla = os 3 quadrados de terra antes da Avenida Beira-Mar:
  vale +20 no terreno e tem prédios próprios (casarão → art déco de 4 → prédio de 8 → paredão de 12 andares). Nomes inventados,
  nenhuma marca real (mate e biscoito sem marca).

### Monumentos: Maracanã e Cristo Redentor — 12 fotos, sessão 23, 2026-10-10
Pedido do dono: "vamos para as primeiras landmarks" (Maracanã e Cristo construíveis, como os landmarks do Cities: Skylines).
Fotos do Wikimedia Commons, só observadas (não guardadas no repositório).

| # | Foto | Licença | O que se vê |
|---|---|---|---|
| 1 | [Estádio do Maracanã from mountain](https://commons.wikimedia.org/wiki/File:Est%C3%A1dio_do_Maracan%C3%A3_from_mountain.jpg) | CC BY 2.0 | o anel branco no meio dos prédios da Zona Norte, o Maracanãzinho (cúpula) ao lado |
| 2–5 | [Maracanã 2014 (série)](https://commons.wikimedia.org/wiki/File:Maracan%C3%A3_2014.jpg) | CC BY 3.0 BR | vista aérea: **cobertura de membrana branca em anel** (larga, caindo para dentro), abertura oval no meio; fachada com **faixas horizontais claras** (vigas das arquibancadas) e pilares escuros entre elas; **rampas** retas compridas chegando ao estádio; esplanada de concreto, estacionamento, Maracanãzinho, parque aquático com piscinas azuis, a **linha do trem** passando do lado |
| 6 | [Estádio do Maracanã visto do alto](https://commons.wikimedia.org/wiki/File:Est%C3%A1dio_do_Maracan%C3%A3_visto_do_alto.jpg) | CC BY 2.0 | por dentro: **cadeiras azuis embaixo e amarelas em cima**, faixas brancas, gramado verde listrado |
| 7 | [Aerial view of Cristo Redentor](https://commons.wikimedia.org/wiki/File:Aerial_view_of_Cristo_Redentor,_Rio_de_Janeiro.jpg) | CC BY-SA 4.0 | estátua no pico de pedra coberto de mata, pedestal escuro, **mirante em terraços** com escadas e gente |
| 8 | [Christ the Redeemer - Cristo Redentor](https://commons.wikimedia.org/wiki/File:Christ_the_Redeemer_-_Cristo_Redentor.jpg) | CC BY-SA 3.0 DE | estátua cinza-clara (pedra-sabão), túnica com **dobras verticais**, braços retos abertos, mãos um pouco caídas; pedestal quadrado escuro (~1/4 da estátua); terraço com grade e turistas |
| 9–10 | [Cristo e turistas](https://commons.wikimedia.org/wiki/File:Cristo_Redentor_und_Touristen_2_(21928089300).jpg), [Cristo 2016](https://commons.wikimedia.org/wiki/File:Cristo_Redentor_Rio_de_Janeiro_2016.jpg) | CC BY-SA 2.0 / 4.0 | multidão no terraço; a estátua vista de baixo |
| 11 | [Cristo à noite](https://commons.wikimedia.org/wiki/File:Cristo_Redentor_a_Noite.jpg) | CC BY-SA 4.0 | iluminado de baixo por holofotes (às vezes colorido) |

- **Observado:** ver a tabela. O Maracanã é uma elipse (mais comprido que largo), cobertura branca contínua, arquibancada em
  anel; o Cristo é branco-acinzentado, de braços abertos, num pedestal escuro sobre o pico com mirante.
- **Inferido:** nada de arquitetura inventada; as cores das cadeiras seguem a foto 6.
- **Decisão artística:** o Maracanã de verdade tem ~300 × 250 m (vários quarteirões); no jogo ocupa **um quarteirão (3 × 3
  quadrados)**, como os landmarks do Cities, que também são encolhidos. O Cristo fica **no alto do morro do mapa** (só no topo);
  quando o jogador constrói, o Cristo do Corcovado ao longe some (só existe um). Nomes reais permitidos aqui (são monumentos
  públicos, não marcas); clubes só por nome e cor, sem escudo.

## Pesquisas na internet

| Data | Link | Lugar | O que se observou / onde foi usado |
|---|---|---|---|
| 2026-10-09 | https://diariodorio.com/pista-de-caminhada-na-vila-da-penha-tem-sinalizacao-revitalizada/ | Rua Oliveira Belo, Vila da Penha | o Rio Quitungo corre canalizado no meio da Oliveira Belo; travessias simples sobre o canal. Usado na v0.8.7: laje fina + corrimão azul de cano (descrição do dono). |
| 2026-10-09 | https://en.wikipedia.org/wiki/List_of_SuperVia_stations | estações da SuperVia (Madureira) | só a lista; não achei foto da passarela. A passarela da v0.8.7 segue a descrição do dono (concreto, cobertura azul, escada na calçada). **Falta:** foto real de passarela de estação do subúrbio. |

| 2026-10-09 | https://www.brasilparalelo.com.br/noticias/youtuber-gringo-viraliza-ao-gravar-dentro-da-favela-da-rocinha-e-entrevistar-traficante | Rocinha (becos) | texto: becos estreitos, escadarias quase verticais, degraus de até 35 cm, fios como teia |
| 2026-10-09 | https://clickpetroleoegas.com.br/rocinha-comunidade-mais-densa-brasil-rio-de-janeiro-dsca00/ | Rocinha (construções) | texto: ruas com menos de 2 m, prédios "um sobre o outro, sem alinhamento" → giro e desalinhamento das casinhas |
| 2026-10-09 | https://www.brasildefato.com.br/2025/12/05/quase-20-da-populacao-de-favelas-vivem-em-vias-onde-nao-passam-carros/ | favelas (Censo 2022) | 19,1% em vias só de moto/bicicleta/pedestre → moto parada na entrada do beco |
| 2026-10-09 | https://www.meioemensagem.com.br/opiniao/favelagrafia-um-novo-olhar-para-as-favelas-cariocas | favelas do Rio (Favelagrafia) | texto: pipa, bola na viela, varal, gato na porta |
| 2026-10-09 | https://publico.recife.pe.leg.br/sapl_documentos/proposicao/16393_signed.pdf | Recife (comparação) | lixo em sacos levado até um ponto de coleta porque o caminhão não entra nas vielas |
| 2026-10-09 | https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1140068/1/Especies-Arboreas-Brasileiras-vol-4-Quaresmeira.pdf | mata atlântica (RJ, SP, MG, BA) | quaresmeira nativa, copa redonda verde-escura, flor roxa/rosa |
| 2026-10-09 | https://en.wikipedia.org/wiki/Acari_River_(Rio_de_Janeiro) | Rio Acari (Zona Norte) | "valão": esgoto e lixo a céu aberto |
| 2026-10-09 | https://www.tupi.fm/?p=1552287 | Rio Acari | desassoreamento e muro de contenção → bancos de lama no canal |
| 2026-10-09 | https://cefet-rj.br/attachments/article/8821/36-Amendoeira_novo.pdf | Rio de Janeiro | amendoeira comum no litoral; plantio novo proibido em calçada (raiz quebra calçada) |
| 2026-10-09 | https://en.bahiana.edu.br/noticia/38322/amendoeira | Brasil (litoral) | "sete-copas": copa estratificada; folhas amarelas e vermelhas antes de cair |
| 2026-10-09 | https://www.railwaygazette.com/passenger/chinese-emu-enters-service-in-rio-de-janeiro/36804.article | SuperVia | (só o resumo da busca) trem de aço inox CNR, série 3000 |
| 2026-10-09 | https://www.jb.com.br/rio/noticias/2011/06/07/amp/chineses-apresentam-o-primeiro-dos-34-trens-comprados-pelo-governo-do-rio.html | SuperVia | 34 trens chineses, 4 carros cada |
| 2026-10-10 | https://www.tribunadosertao.com.br/rj-em-foco/2025/10/20/804455-devido-a-violencia-prefeitura-alega-dificuldade-de-concessionarias-em-recolher-fios-deixados-para-tras-nas-comunidades | Rocinha | (resumo da busca) fios da Light no alto, cabos de telecom embaixo, "rolos de reserva técnica", sol bloqueado nos becos |
| 2026-10-09 | https://rioonwatch.org/?p=42158 | Providência | memória fotográfica (Maurício Hora); não deu para ver as fotos |

**Rede (sessão 23):** o dono liberou o acesso total à rede em 2026-10-10. Agora dá para baixar e VER fotos (Wikimedia Commons
funciona pela API: `commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&prop=imageinfo`). Fotos baixadas
ficam no scratchpad (só para olhar); para guardar no repositório, só com licença livre anotada aqui.

### Plataforma de estação do subúrbio (primeira foto real baixada, 2026-10-10)
- **Fonte:** [Estação São Francisco Xavier, 2013](https://commons.wikimedia.org/wiki/File:2013-07-02_Esta%C3%A7%C3%A3o_S%C3%A3o_Francisco_Xavier.JPG) (CC BY 3.0).
- **Observado:** cobertura de telha ondulada escura em pilares azuis finos com mão-francesa; plataforma de concreto encardida com
  **faixa amarela** na beira; muro de fundo branco descascado com tijolo à mostra em cima; bancos de ripa com pé de ferro
  azul; lixeira azul; placa azul com o nome da estação; fios da catenária em cima.

### Silhuetas da favela — melhoria C (2026-10-30)
- **Observado (foto 10, aérea, reaberta; sem foto nova baixada):** as coberturas misturam lajes planas (com várias caixas azuis)
  e **telhados inclinados de fibrocimento cinza e de telha de barro laranja**, em direções diferentes; as alturas mudam de casa
  para casa e muitas lajes têm **volumes menores em cima** (quartinhos, caixas d'água, áreas cobertas); o último andar costuma ter
  menos área que o de baixo (sobra um terraço); nada alinhado nem com a mesma cobertura repetida.
- **Observado (fotos 2, 5, 7 e 11 do Alemão/Juramento, já catalogadas acima):** mar de tijolo e laje cinza com muita variação de altura.
- **Inferido:** o quartinho na laje é o puxadinho de 1 cômodo (cômodo extra da família); a meia-água cai para o lado do beco porque
  a água da chuva é jogada na viela.
- **Técnicas comparadas:** (1) variar a cobertura/recuo/anexo de cada casinha no gerador atual — custo ~zero, determinístico; (2) mais
  peças e lotes em L por casa — mais geometria e muda a leitura do lote/beco. Escolhida a (1).
- **Decisão artística:** telhado de duas águas (cumeeira no lado maior ou cruzada), meia-água com empena, telha de barro rara; recuo
  do último andar (~50 %); quartinho de laje com telha (30 % das lajes); nas fileiras do beco (`escadaria3d`) o recuo vai para o lado
  contrário ao beco e a meia-água cai para ele — nunca cobre a viela. Valores no `HANDOFF_CODEX.md`. **Falta:** foto real específica
  de telhado/recuo (esta etapa usou só as fotos já no catálogo) e `Inferido` ainda sem confirmação.

## 16 — META (dono, 06/11/2026): favela na encosta, vista alta, fim de tarde

`referencias/16-META-favela-na-encosta-vista-alta-fim-de-tarde.jpg` (imagem gerada por IA, mandada pelo dono como "nova referência
do objetivo"). Serve para **composição, cor e clima** (regra 1 da direção de arte), não para inventar arquitetura.
- **Observado:** vista de cima, em diagonal, de uma favela que sobe uma encosta seca; casas de 2–5 andares coladas, muito tijolo e
  laranja, algumas pintadas de verde e amarelo fortes; telhados de telha ondulada cinza (fibrocimento) quase sempre, poucas lajes;
  andares em balanço com varandas; muros e escadas entre os blocos; pedra clara exposta e capim seco na encosta; quadra
  poliesportiva em baixo à esquerda; torre de transmissão e linha de alta tensão; 2 palmeiras; sol baixo e quente da esquerda,
  sombras compridas; céu limpo azul-claro.
- **Inferido:** clima de fim de tarde seco (inverno). A encosta seca e as montanhas são mais de outro lugar do que do Rio
  (no Rio a encosta é mata verde ou granito): conferir em foto real antes de copiar o terreno.
- **Decisão artística:** usar como alvo de **luz** (sol baixo e quente, sombras longas), de **densidade** (casas coladas, alturas
  variadas, telha ondulada) e de **paleta** (tijolo, laranja, verde, amarelo); manter o verde da mata atlântica do Rio no terreno.

## Assets de fora (entram no jogo)

Nenhum até agora: texturas e modelos são gerados pelo próprio jogo (canvas + three.js). Biblioteca: three.js (MIT, `js/lib/LICENSE-three.txt`).

## Texturas CC0 do Poly Haven (dez/2026)
Licença: CC0 (domínio público, uso comercial e redistribuição livres) — https://polyhaven.com/license
Ficheiros em `ferramentas/texturas/cc0/` (512 px, tons ajustados aos do jogo), embutidos por `ferramentas/texturas/embutir_texturas.py` → `js/texturas-cc0-dados.js`.
Desligar: `TEXTURAS_CC0_ATIVAS = false` em `js/desenho3d.js`.
| Textura do jogo | Asset Poly Haven | Ajuste |
|---|---|---|
| amianto | corrugated_iron_02 | cinza médio (média 142,140,133) |
| zinco | corrugated_iron_02 | cinza acastanhado (ferrugem leve) |
| ceramica | clay_roof_tiles_02 | só luz, clara e quente (os 4 tons de TONS_TELHA continuam a pintar) |
| telha | clay_roof_tiles_02 | barro escuro (média 142,78,55) |
| chao | dry_ground_rocks | só luz, média 212 (detalhe do terreno inteiro) |
- **Decisão artística:** de perto o chão da favela ganha cascalho e terra de verdade; de longe quase não muda. Morros continuam verdes (mata atlântica da Zona Norte), não dourados como a META 16 (que é imagem de IA).

## Comércio, escolas e bombeiros da Zona Norte (24/12/2026)
Fotos vistas em Wikimedia Commons (só referência; nenhuma foto entra no jogo): *Escola Municipal Barão de Macaúbas.jpg* e *Escola Municipal
Tiradentes.jpg* (CC BY-SA 3.0); *CBMERJ (4867121647).jpg* e *CBMERJ (5310102619).jpg* (CC BY 2.0). Comércio: fotos do Méier, Bangu,
Madureira, Irajá e Vicente de Carvalho já catalogadas acima.
- **Observado:** escolas antigas = corpo simétrico creme, cunhais com faixas de tijolo ou bossagem amarela, janelas altas azul-acinzentadas em
  arco, platibanda com frontão, muro baixo com gradil. Bombeiros = viaturas vermelhas com faixa amarela, letreiro BOMBEIROS branco.
  Comércio = letreiro de ponta a ponta, porta de aço, mercadoria na calçada, sobrados colados de cores diferentes, prédio com loja embaixo.
- **Descrito em texto (sem foto vista):** escolas dos anos 1960 (Francisco Bolonha; avaliação pós-ocupação da FAU/UFRJ na E.M. Albert
  Schweitzer): telhado cerâmico, concreto e tijolo aparentes, cobogó, pátio coberto.
- **Inferido (sem foto conferida):** CIEP — molduras de cantos redondos, pilares inclinados no térreo, quadra e biblioteca octogonal, do
  projeto-tipo de Niemeyer; quartel — prédio vermelho e branco com vãos de garagem em arco e torre de exercício. **Falta conferir em foto real.**
- **Decisão artística:** `js/comercio3d.js` = 3 escolas (antiga, cobogó, quadra coberta), CIEP, quartel e 6 prédios de comércio (platibanda em
  degraus, sobrado de veneziana, tijolinho com marquise, laje com 3º andar começado, prédio de pastilha com cobogó, galeria). Uma cor de
  material por vértice (`pintarPorVertice3d`): menos chamadas de desenho que antes. Desligar: `COMERCIO_ZONA_NORTE = false`.

## Zona Norte e parte nobre conferidas em foto real (24/12/2026)
Pesquisa no Google Imagens, só para OLHAR (nenhuma foto copiada para o jogo nem guardada no repositório).
- **Delegacia (Observado):** 29ª DP Madureira (Extra, O Globo, O Dia, UOL): painel e pórtico amarelo-ocre, corpo creme, letras "Delegacia Policial" cinza no
  painel, placa branca "29ª DP", viaturas pretas com branco (Civil) e azul-clara com branco (PM). A 22ª DP também é creme e amarela. A versão azul anterior estava errada.
- **Bombeiros (Observado):** 14º GBM, 8º GBM e quartel de Madureira/Campinho (1925 e hoje): vermelho com pilastras e molduras brancas, frontão triangular.
- **CIEP (Observado):** Wikipédia, RioOnWatch, Agência Brasil, G1: vãos largos de canto redondo, peitoril colorido (amarelo, verde, azul), térreo em arcos. Sem pilar em V.
- **Escola (Observado):** E.M. José Veríssimo: azul forte com cobogó. **Por fazer:** uma variante toda azul.
- **Shopping (Observado):** Carioca Shopping: placas creme quase sem janela, volume curvo de vidro verde, tenda branca na entrada. Madureira Shopping: painéis coloridos.
- **Supermercado (Observado):** Guanabara e Mundial: chapa metálica em cima, letreiro vermelho enorme, vitrine corrida, táxis à porta.
  **Decisão artística:** losango amarelo e nome de paródia, sem copiar a marca.
- **Vieira Souto e Delfim Moreira (Observado):** prédios baixos (4–6 andares) dos anos 50/60 com janela em fita ao lado de torres de 12 a 17; parapeito maciço branco em
  faixas (mais comum que vidro verde); granito escuro com quinas curvas; novos com teto de madeira e plantas; jardim com palmeiras e grade preta.
- **Decisão artística:** o lado y = 59 da orla é Ipanema/Leblon (`ehOrlaNobre3d`, 4 estilos em `predioNobre3d`); o lado x = 59 continua Copacabana.
  As mansões são raras na avenida de verdade: ficam só no nível 1. Desligar: `ORLA_NOBRE = false`.
- **Posto:** só vi fotos soltas (cobertura larga com faixa colorida, totem de preços); não mudou.

## Ruas de comércio de Madureira e do Méier (24/12/2026)
Pesquisa no Google Imagens, só para OLHAR (nenhuma foto copiada nem guardada). Fontes vistas: O Globo, Extra, Pulsar Imagens, CBN e perfis de Madureira.
- **Observado (calçadão de Madureira, Estrada do Portela):** tendas de camelô azuis em fila com roupa pendurada em volta; lonas amarelas e brancas
  listradas; guarda-sol amarelo na carrocinha de comida; pano no chão com mercadoria; cartaz amarelo de preço; cestos brancos de arame e araras na porta;
  chapa enorme com o nome da loja tapando o 2º andar, com refletores em braço; calçada cheia de gente.
- **Observado (Rua Dias da Cruz, Méier):** letreiros largos, toldos, banca com guarda-sol colorido, prédios de 4 a 10 andares por cima das lojas.
- **Inferido:** quanto mais lojas juntas, mais camelôs (as fotos são dos trechos mais cheios).
- **Decisão artística:** `painelFachada3d` (5 estilos, a cor muda entre vizinhos) em cerca de 1/3 das lojas do asfalto; `geosCamelo3d` (tenda, guarda-sol,
  carrocinha, arara, canga, cestos) espalhado por `montarVidaDoSuburbio3d`, longe de poste e árvore, só de dia. Nomes de paródia. Desligar os painéis: `PAINEL_GIGANTE = false`.

## Marcos dos bairros da Zona Norte (26/12/2026)
25 fotos de licença livre do Wikimedia Commons em `referencias/bairros/` (autor, licença e link em `FONTES.md`). Servem para OLHAR; nenhuma entra no jogo.
- **Igreja da Penha (Observado, penha-1/2/3):** creme com frisos brancos, 3 portas em arco e 3 janelas azuis, frontão com pontas, 2 agulhas finas em xadrez rosado/cinza;
  escadaria larga com corrimão no meio e fitas, postes de globo, trilho do bondinho à direita; pedra de granito arredondada, sozinha no meio do bairro plano.
  **Decisão artística:** tudo em 3 × 3 lotes, por isso a escadaria é bem mais íngreme do que a verdadeira. O bondinho na escala do trilho é inferido.
- **Mercadão de Madureira (Observado, madureira-3):** prédio comprido de ~6 andares com a quina curva, metade verde-claro e metade rosado, janelas em fita, marquise corrida e
  letreiros coloridos no térreo. **Decisão artística:** nome de paródia, letreiro azul na quina e galpão atrás.
- **Igreja de N. S. da Apresentação, Irajá (Observado, iraja-1):** branca com cunhais ocre, uma torre à esquerda com 2 arcos de sino por lado e cúpula, óculo em trevo,
  gradil com pilares brancos e bandeirinhas presas na janela do meio.
- **Capela no alto da pedra (Observado, madureira-6):** branca, frontão pontudo, porta azul, escadaria estreita no meio do mato.
- **Mureta do canal (Observado, vilapenha-1):** cobogó de concreto entre pilaretes na Av. Oliveira Belo. **Kombi (Observado, complexo-penha-1):** branca com a frente verde.
- **Parque Madureira (Observado, madureira-8):** lago de contorno curvo com chafariz, palmeiras imperiais finas em fila, torres de alta tensão. **Inferido:** ciclovia, skate e pórtico.
- **BRT de Vicente de Carvalho (Observado, vicente-1/2/3, madureira-7):** cobertura branca em módulos com mastros e tirantes, veneziana branca, porta laranja, placa azul-escura, passarela
  branca com arcos. **Decisão artística:** tudo num lote; nome BRTalvez.
- **Metrô de Irajá (Observado, iraja-2):** pilares grossos de concreto, parede de pastilha cinza com mosaicos brancos e vermelhos, aba de chapa inclinada, treliça avermelhada por baixo,
  viaduto que entra no prédio, rampa com corrimão azulado, camelôs de lona azul, frades brancos, placa verde.
- **Sobrados de Madureira (Observado, madureira-4/5):** 2 a 3 andares, loja no térreo com letreiro enorme, verde/laranja/creme desbotados, platibanda. **Inferido:** ano 1928, 3º piso em tijolo.
- **Semáforo em braço (Observado, iraja-3)** e **antena no topo do morro (Observado, vicente-5; ser o Juramento é inferido).**
- **Por fazer:** viaduto Negrão de Lima, conjuntos de 4 andares com telha da Penha, Largo do Bicão (sem foto).
