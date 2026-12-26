# Decisões por sessão (v0.1 a v0.8.7)

> Conteúdo movido do CLAUDE.md (18/12/2026) sem alterações de texto, para o CLAUDE.md ficar enxuto. Resumo das regras vivas: [`CLAUDE.md`](../../CLAUDE.md).

## Decisões tomadas

### v0.1 (sessão 1)
- **Nome provisório:** "Morro Acima". **Mapa 16x16** isométrico em "diorama"; rua do asfalto + mar na frente; topo = mata.
- **Acesso:** construção precisa encostar numa escadaria ligada à rua.
- **Água:** caixa d'água abastece raio 3. Laje e puxadinhos exigem água.
- **Moradores:** +1/dia se satisfação ≥ 40, +2/dia se ≥ 70.
- **Dinheiro:** R$ 3 por morador/dia + birosca (R$ 10 + R$ 1 por morador no raio). Caixa d'água R$ 4/dia.
- **Encosta íngreme:** +50% no custo. **Autoconstrução:** barraco feliz vira alvenaria sozinho (4%/dia).
- **Não é possível demolir casa com moradores** (remoções são trauma real). Mantido como prefeito; revisitar (ver roadmap: remoções).
- **Tempo:** 1 dia = 12 s em 1x (sessão 13: 36 s; sessão 23: **2,4 min**). Dia/noite. Objetivos em sequência (tutorial).

### v0.2 prévia (sessão 2)
- Facções fictícias, zonas, mapa de território (tecla T), clubes do Rio.

### v0.2 (sessão 3) — prefeito, facções, licitações, sátira
- **Papel:** prefeito do Rio (escolha do dono; nenhuma das opções A/B/C anteriores).
- **Só 3 facções** (Conexão Dourada removida). Território redistribuído: 2 zonas cada.
- **Satisfação base 45 → 50** (com facção em todas as zonas, casas sem água ficavam paradas).
- Novos recursos na barra: 🛡️ segurança (média) e 🚨 risco PF.
- **Jornal** em faixa abaixo da barra de cima (clique = últimas 30 notícias). Manchetes aleatórias ~30% dos dias.
- **Licitações** (tecla L) e **acordos/operações** por zona (painel).
- Objetivo novo "Assine uma licitação" (sem prêmio — o prêmio é o próprio dinheiro).
- Ícones de aviso no canvas: clarões amarelos (tiroteio), zona a piscar, plaquinhas "TIROTEIO"/"OPERAÇÃO POLICIAL",
  caveirão na rua com sirene, porta de aço nas biroscas fechadas.

### v0.3 (sessão 4) — de volta ao city builder
- Prioridade do dono: o city builder é o centro. Chuva/deslizamento/desabamento/baile passam para a 0.4.
- **Comércio dos moradores** (6 tipos), **praças e enfeites** (4 tipos), **mapa favela + subúrbio**.
- **Barra de ferramentas por grupos** (como o SimCity): 🛒 Comércio e 🌳 Praças abrem uma segunda barra;
  o botão do grupo lembra a última opção. Teclas 1 a 8.
- "Barraco" virou **"Moradia"** (barraco no morro, casa no subúrbio).
- Objetivos novos: abra um comércio, praça no morro, 3 tipos de comércio, casa no subúrbio.
- Janela de ajuda com scroll (estava maior que o ecrã em monitores baixos).
- Mensagens subiram (bottom 200px) para não ficarem por baixo da segunda barra.

### v0.4 (sessão 5) — economia e escada social
- O dono pediu para **fechar o motor económico** antes de desastres (chuva passa para a 0.5).
- Dividido em **0.4** (motor, escada social, transporte, comércio por escala, procura, mudanças) e
  **0.4.1** (Largo comercial, shopping, afinação).
- Autoconstrução antiga (barraco → alvenaria por sorte) foi substituída pelo motor (sobe sozinha com requisitos).
- "Arrecadação R$ 3/morador" virou **R$ 2/morador + 20% da renda** (emprego dá mais dinheiro à prefeitura).
- Coluna da esquerda: objetivo + procura. Mensagens voltaram para bottom 120px.
- Manchete "Patrulha sobe andar sem licença": no máximo 1 por dia.
- Objetivos novos: ponto de transporte, 40 com emprego, casa do subúrbio vira prédio.

### v0.4.1 (sessão 6) — cidade integrada e celular
- Pedido do dono: tirar o mapa do "quadrado" e integrar a cidade, mantendo o mar; versão para testar no celular.
- **Arredores:** serra com teto ondulado que desce suave até a avenida (sem paredão); costa em enseada
  (a beira do mar recua longe do centro); subúrbio de enfeite (casas, prédios leves, árvores, ruas com carros).
- **Toque:** toque rápido = construir/ver; 1 dedo arrastando = mover mapa (com escadaria/árvore/banco/poste/demolir
  = pintar vários quadrados); 2 dedos = pinça (zoom + mover). Zoom mínimo 0,35.
- **Layout celular:** barra de cima rolável sem textos, jornal menor, coluna da esquerda encolhível (toque) e
  já encolhida em telas < 600px, barra de ferramentas rolável embaixo, painel como "folha" embaixo (em pé) ou
  à direita (deitado), mensagens no alto à direita (máx. 2).
- Publicado como **link do Claude (Artifact)** para abrir no celular sem baixar nada.
- Largo comercial e shopping passaram para a **0.4.2**.

### v0.4.2 (sessão 7) — visual estilo Cities: Skylines
- Pedido do dono: o fundo "descolava" do mapa ao arrastar; gráficos mais parecidos com o Cities: Skylines;
  a quebra de altura onde se faz escadaria devia ser mais suave. A mecânica ficou como estava.
- **Fundo preso ao mapa** (horizonte, mar, Dois Irmãos, Pedra da Gávea, Cagarras e serra ao longe andam com o mapa).
- **Terreno suave:** o morro virou rampa contínua (cantos com alturas próprias) com luz e sombra da encosta;
  cor do chão em manchas grandes (sem "xadrez"). Lote construído fica plano com **muro de arrimo** de concreto;
  barranco na beira da avenida também é muro de arrimo.
- **Escadaria acompanha a encosta** (degraus de um lado ao outro da rampa, corrimão); degraus no muro quando desce para a rua.
- **Grade só ao construir.** Polos comerciais (Largo, shopping) passaram para a **0.4.3**.
- Anotação do dono: faltam **indústria, escola, polícia, bombeiro e esgoto** — mecânicas essenciais (ver roadmap 0.5).

### v0.4.3 + v0.5 (sessão 8) — polos comerciais, serviços públicos, indústria e trânsito
- Pedido do dono: fazer as duas versões juntas "se der para fazer bem feito e com as referências certas", e os carros andarem.
- **0.4.3:** Largo comercial (+40% nas lojas em volta) e shopping (40 empregos, mas −25% nas lojinhas perto).
- **0.5:** 7 serviços + 2 indústrias (tabela acima), esgoto obrigatório só no subúrbio, incêndios, escola fecha em tiroteio,
  cabine da PM enfraquece a facção, poluição, 5ª barra de procura, 2 objetivos novos, save versão 6.
- **Trânsito:** carros, Kombis, ônibus e (com indústria) caminhões andando nas ruas, com faróis à noite. Só visual.
- Escolas com nomes de homenagem a sambistas e ao jongo da Serrinha (Mestre Darcy do Jongo, Clementina de Jesus, Tia Ciata, Cartola).
- "UPP" e "Brizolão" não aparecem no jogo: usamos "Cabine da PM" e "CIEP".

### v0.6 (sessão 9) — cidade maior e viva
- Pedido do dono: mais vida no mapa, mapa maior e poder fazer ruas no subúrbio; seguir sempre a geografia do Rio,
  o Cities: Skylines e o visual de Valqueire, Tijuca, Méier, Vila da Penha, Irajá e Bangu (virou regra fixa, no topo).
- Mapa 36x36 com linha do trem, canal, pontes e passagens de nível; 3 áreas novas para comprar.
- Grupo **🪜 Vias** (tecla 2): Escadaria e Rua. Estação de trem. Trem, pedestres, cadeiras na calçada e pipas.
- Objetivos novos no fim: comprar uma área e fazer 5 quadrados de rua nova.
- Renumeração: mapa de calor e afinação → 0.6.1; chuva → 0.7; luz → 0.8; vida comunitária → 0.9; polimento → 1.0.

### v0.6.1 (sessão 10) — visual mais perto do Cities: Skylines
- O dono mandou um print de referência (Juramento, Serrinha, Vila da Penha com estação e trem, Cristo e baía ao fundo)
  e disse: "a maior diferença é a qualidade dos prédios e do gráfico, ainda está muito anos 90". Mecânicas intactas.
- Cidade em volta densa (favela subindo a serra, sobrados com caixa d'água), cores reais, luz dourada, sombras,
  texturas (reboco, tijolo, pastilha), janelas com reflexo, ar-condicionado, varandas, casa de máquinas, árvores cheias,
  mato no morro, calçadas, passarela na estação, trem branco e vermelho, Cristo Redentor no horizonte.
- Limite: é tudo desenhado com formas no canvas (regra do projeto), então não chega a ser foto-realista como o print.

### v0.7 (sessão 11) — o jogo vira 3D
- O dono: "tira essa regra, a meta gráfica agora é o print". Regra de "só formas no canvas" removida.
- Motor 3D com three.js (dentro da pasta, abre com duplo clique): sombras do sol, céu com degradê, névoa, mar,
  serra com favela pintada, Cristo no Corcovado, Pão de Açúcar, prédios da baía; todos os prédios em 3D com fachadas
  (janelas, tijolo, pastilha, lojas com toldo), escadaria com degraus, árvores, mato e bananeira no morro, trem e
  carros andando, janelas acendendo à noite e luz da lua. Mecânicas intactas (todos os testes passam).
- Modo clássico (2D) mantido no botão da barra de cima.
- Renumeração: a 0.7 virou "3D"; chuva → 0.8; luz → 0.9; vida comunitária → 0.10; polimento → 1.0.

### v0.7.1 (sessão 12) — 3D mais perto do print
- O dono: "prossiga até chegar visualmente o mais próximo possível".
- Favela encaixada no morro (sem degraus de lote), com puxadinhos colados e embasamentos; morro sem paredão na avenida;
  favela e subúrbio "vistos de longe" com textura nas montanhas; luz de cinema de fim de tarde; câmera um pouco mais baixa;
  passarela na estação; caixas d'água no tamanho certo; escadarias menos brancas. Mecânicas intactas.

### v0.7.2 (sessão 13) — ajustes do dono + polimento 3D
- O dono: velocidade boa; dia rápido demais; escadarias ruins nas curvas; mandou foto de Acari mostrando o muro entre a rua
  e a linha do trem. Feito: dia 3× mais lento, escadaria com curvas/T, muro do trem, prédios de conjunto (ocre, 4 águas)
  e sobrados com varanda, motos no trânsito, fumaça e fogo 3D.

### v0.7.3 (sessão 14) — fiação e gente nas escadarias
- O dono escolheu a opção (a): postes com fiação emaranhada e "gato" (da foto de Acari) e gente andando nas escadarias.
- Fios só aparecem de perto (de longe viravam uma grade preta). Mecânicas intactas.

### v0.8 (sessão 15) — valor do terreno, mapa de calor, mapa maior e afinação
- O dono mandou de novo o print de referência + Street View (Rua Dona Maria Enfermeira: postes e fios, morro ao fundo) e
  mapas do Juramento, Inhaúma, Del Castilho, Olaria e Bonsucesso. Pedidos: opção (b) mapa de calor + afinar a economia;
  **perto da favela mais barato, longe mais valorizado**; mapa bem maior; áreas novas **sem ruas** (o jogador faz);
  subúrbio **não é regular**. O subúrbio antigo com ruas prontas pode ficar como está.
- Feito: valor do terreno com efeitos (IPTU, custo, exigência de prédio, aluguel), mapa de calor com 12 modos (3D e 2D),
  mapa 60x60 com 7 áreas novas sem ruas, estradas antigas tortas, esquina = rua diagonal (3D e 2D), carros nas diagonais (3D),
  arrastar na diagonal faz rua em escadinha, árvore sai do caminho ao construir, 3 objetivos novos no fim.
- **Afinação (com um robô que joga 150 dias sozinho):** a cidade sem emprego dava lucro enorme (R$ 584 mil no dia 150) e o ônibus
  de R$ 150 dava 40 empregos. Agora: ônibus R$ 300 / 30 vagas / R$ 3 por dia; van R$ 450 / 25 vagas / R$ 3; IPTU R$ 3 × valor;
  desemprego −10; subúrbio sem emprego só enche até a metade; manutenção dos serviços × 2. O começo ficou um pouco mais
  lento e o fim de jogo bem menos "dinheiro infinito". Afinar mais quando o dono jogar.

### Sessão 16 — regra de arquitetura (sem mudança no jogo)
- O dono gostou da 0.8 ("tá lindo") e vai jogar antes de pedir ajustes.
- Decisão do dono: continuar em web/JS/three.js, não migrar de engine, e manter o núcleo (simulação, economia, saves)
  desacoplado da tela para empacotar depois para Steam e celular. Virou regra fixa (topo deste arquivo), com a lista
  do que ainda está misturado.

### v0.8.1 (sessão 17) — polish visual da favela
- O dono: "a mecânica está boa, é momento de investir no polish". Mandou print do jogo (escadaria larga e branca no meio da
  grama) e fotos reais (favela vista de cima: casas coladas, contínuas, sem grama; beco com gente e Kombi).
- Feito: casas coladas ocupando o lote, escadaria como beco estreito entre paredes, chão de cimento/terra, favela da serra
  colada, tijolo e telha mais realistas, subúrbio mais denso com árvores nas calçadas. Mecânicas intactas.

### v0.8.2 (sessão 18) — clubes, vida no subúrbio e carros
- O dono: "o beco ficou bom"; pediu reforçar os clubes do Rio nas construções e pichações, mais vida no subúrbio e carros
  mais bem modelados ("vamos aos poucos").
- Feito: bandeiras, muros pintados, varais e pixos dos 4 clubes (só cores e nomes, sem escudo); carros, Kombi, ônibus e
  caminhão novos; carros estacionados, cadeira na calçada, mesa de bar, pelada na rua, mais trânsito. Mecânicas intactas.

### v0.8.3 (sessões 19–20) — evolução visual do 3D
- O dono mandou de novo o print de referência como meta de **qualidade visual** ("sentir que é um city-builder 3D de verdade,
  não um protótipo web"): sem mexer em simulação/economia/saves/2D, continuar em three.js, nada de imagem de fundo, presets
  de qualidade para PC e celular.
- Feito: qualidade Baixa/Média/Alta/Ultra (⚙️), névoa exponencial e azulada ao longe, céu com nuvens, montanhas no horizonte,
  luz do céu (environment map), filtro de cinema (ACES, contraste, vinheta), SSAO; cidade e favelas até as montanhas com janelas
  acesas de noite; mata atlântica nos morros e nas áreas não compradas (borda tracejada); câmera que deita mais de longe e
  R/F até o horizonte. Bug antigo corrigido: janelas e postes apagavam na noite fechada.
- Limites: a cidade ao longe são caixas (sem varanda nem telhado variado) e a mata são copas simples; sombra só perto da câmera;
  a máquina de teste não tem placa de vídeo, então Alta/Ultra e o celular de verdade precisam ser testados pelo dono.

### v0.8.4 (sessão 21) — favela no morro, não subúrbio
- O dono gostou da 0.8.3 ("gostei do mapa maior") e apontou: **no Rio não existem subúrbios no morro**. Mandou 4 prints da
  meta final (Copacabana, Santa Marta, Centro, Corcovado) + a interface de referência (ver "Meta final").
- Feito: favela de longe e da serra refeitas como favela (casinhas baixas, coladas, tortas, tijolo/cinza/pintadas, árvores no meio);
  subúrbio de longe só no plano. Regra nova no topo deste arquivo.

### v0.8.5 (sessão 21) — favela de perto estilo Santa Marta
- O dono escolheu, das opções rumo à meta final, a **favela de perto** (print do Morro Santa Marta).
- Feito: casas pintadas de cores fortes misturadas com tijolo e reboco cinza, janelas variadas (grade, basculante, veneziana),
  portão de ferro no térreo, fundo cego, telha de amianto e zinco inclinada, mureta e vasos na laje, árvores e bananeiras nos
  vazios da favela. Mesma velocidade (atlas de fachada: um material por cor). Mecânicas intactas.

### v0.8.6 (sessão 22) — lapidar gráficos + modo "Testar tudo"
- O dono: "acho melhor seguir lapidando os gráficos"; **Maracanã e Cristo serão construíveis como pontos de interesse tipo Cities:
  Skylines** (monumentos); **mar e praia** é a segunda escolha depois da melhora gráfica; a "bagunça de prédios no mar no canto do
  mapa" (consertada); e "manda o jogo com algumas coisas para eu já poder testar tudo de início" — mantendo a progressão normal.
- Feito: modo "Testar tudo" (cidade pronta e equilibrada, tudo liberado), prédios fora do mar com a outra margem da baía, chão sem
  xadrez, capim, granito, bananeiras de verdade, prédios coloridos no subúrbio, mata de longe arredondada.

- **Fim da sessão 22: o dono APROVOU a v0.8.6** e apontou 2 erros (prints `referencias/13` e `14`): (a) a água do canal não passa
  por baixo da rua (ponte = bloco maciço); (b) a passarela da estação não se liga a nada (torre em cima do trilho, termina no ar).
  **Regra do dono para pontes e passarelas:** nada elaborado — é o subúrbio do Rio: laje simples com **corrimão azul** de cano,
  como a ponte da Rua Oliveira Belo (Vila da Penha). Plano detalhado em `PROXIMA_SESSAO.md` (seção 4, item 0).

### v0.8.7 (sessão 23) — canal sob a rua e passarela ligada
- Feito: a água do canal passa por baixo das ruas e do trem (laje fina + corrimão azul, nada de ponte elaborada); a passarela da
  estação atravessa os 2 trilhos e desce de escada na calçada do outro lado — refeita pela foto de Madureira (`referencias/15`): aberta, viga de concreto, grade azul, gente.
- O dono mandou uma **direção de arte** (texto feito pelo GPT) → virou a seção "Direção de arte" no topo deste arquivo, com o
  catálogo `referencias/CATALOGO.md`. Mandou de novo a meta final (é a mesma `referencias/12`).

