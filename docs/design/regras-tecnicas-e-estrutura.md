# Regras técnicas detalhadas e estrutura do código

> Conteúdo movido do CLAUDE.md (18/12/2026) sem alterações de texto, para o CLAUDE.md ficar enxuto. Resumo das regras vivas: [`CLAUDE.md`](../../CLAUDE.md).

## Regras técnicas (obrigatórias)

- Roda abrindo `index.html` com duplo clique: **sem servidor, sem instalar nada, sem build**.
  - Por isso: scripts normais `<script src>` (NÃO usar `type="module"`, que não funciona em `file://`).
  - Ordem dos scripts importa: config → mapa → satira → faccoes → simulacao → economia → prefeitura → save → desenho → desenho-cidade → desenho-servicos → lib/three.min.js → desenho3d → modelos3d → visual3d → interface → main.
- **Nada da internet:** bibliotecas e texturas ficam dentro da pasta (texturas são geradas pelo próprio jogo em canvas).
  **Emoji só na interface HTML.**
- **Motor 3D (sessão 11):** `js/desenho3d.js` (cena, câmera, sol/lua com sombras, céu, névoa, mar, paisagem ao longe com
  Corcovado + Cristo, Pão de Açúcar, prédios da baía; terreno a partir de `cantosDe` com muros de arrimo; ruas/trilho com
  textura; clique por raio `tileNaTela3d`; destaques e avisos desenhados no canvas 2D transparente por cima;
  trânsito/trem instanciados usando `prepararTransito`). `js/modelos3d.js` (fachadas geradas: reboco, tijolo, prédio,
  loja, vidro, telha, laje; casas da favela/subúrbio, lojas, serviços, indústria, escadaria com degraus, árvores;
  `mesclarGrupo3d` junta as peças; cidade de enfeite e mata instanciadas; `montarMato3d`).
  Mundo: quadrado (x, y) → X = x, Z = y, altura Y = h × `ALT` (0,3); andar = `ANDAR3D` (0,3).
  `recalcular` sobe `g3.versaoMapa` → terreno remontado; construções só refeitas quando a `assinaturaObra3d` muda.
  Câmera: arrastar/rodinha como antes (camera.x/y/zoom viram movimento do alvo), **Q/E giram, R/F inclinam**.
  Escolha 3D/clássico guardada em `localStorage['morro-acima-modo']`. Celular: pixel ratio 1,5 e sombra 1024.
  Testes: Chromium com `--enable-unsafe-swiftshader --use-angle=swiftshader`; testes do 2D usam o modo clássico.
- **3D mais perto do print (sessão 12):** `cantos3d(t)` / `alturaNoPonto3d` = chão do 3D. Na favela o lote **não é
  aplainado**: a casa se encaixa na encosta (chão a 60% entre o ponto baixo e o alto) com **embasamento** de tijolo
  descendo até o chão. `descidaDaBorda` faz o morro descer suave nos 4 últimos quadrados antes da avenida (sem paredão;
  só desenho, `t.h` não muda). `puxadinhos3d` cola 1 a 3 puxadinhos em volta da casa (favela amontoada).
  Paisagem ao longe: duas "peles" com textura (`texturaFavelaLonge`, `texturaSuburbioLonge`) e transparência por ponto.
  `luzDeCinema3d`: névoa dourada no alto e cantos escuros. Ícone de "sem água" só aparece de perto.
  Estação de trem com passarela por cima das linhas. Caixas d'água menores.
- **Sessão 13 (v0.7.2):** `segundosPorHora` 0,5 → **1,5** (o dia dura 36 s em 1x). **Sessão 23: → 6** (o dia dura **2,4 min** em 1x, 48 s em 3x). Escadaria 3D (`escadaria3d`) segue o
  caminho: patamar no meio + trechos até cada lado que continua (`ladosDaEscada`: outra escadaria ou rua), com degraus e
  muretas; a `assinaturaObra3d` inclui os lados (refaz quando vira curva/T). **Muro do trem** (`muroDoTrem3d`): placas de
  concreto encardidas com pichação dos dois lados da linha, abre nas passagens de nível e na estação. Subúrbio: variantes
  sobrado com varanda + telhado e prédio de conjunto ocre com telhado de 4 águas (`telhado4Aguas3d`). Trânsito 3D com
  **motos** (piloto de colete laranja); **fumaça e chamas em 3D** (`atualizarFumaca3d`: chaminé da fábrica e fogo).
- **Sessão 14 (v0.7.3):** `postesEFios3d` (desenho3d.js, montado junto com o terreno): poste a cada 2 quadrados na calçada
  das ruas retas (não em cruzamento, ponte ou passagem de nível), 4 fios com "barriga" até o próximo poste, fios para as
  casas (`ehCasa`: obra fora de `SEM_FIO` ou enfeite de `CASA_DE_ENFEITE`), bolo do "gato" em 35% dos postes, transformador,
  luminária (entra em `g3.lampadas`). No morro: poste em escadaria com (x+y) % 3 = 0, ligado aos 2 postes mais perto
  (até 3,5) e às casas dos 8 vizinhos, "gato" em 70%. Fios = `LineSegments`; a opacidade de `g3.mat.fio` cai com
  `g3.dist` (some de longe). **Gente nas escadarias** em `atualizarTransito3d`: até 2 por escadaria, vai e volta entre
  dois lados (`ladosDaEscada`) passando pelo patamar; menos gente de noite; `pessoa` agora tem 800 instâncias.
- **Sessão 15 (v0.8):** mapa **60x60** (`CONFIG.tamanhoMapa`; `CONFIG.ladoComRuas` = 36). `geografiaDoSuburbio`: subúrbio antigo
  (x e y < 36) em grade; **áreas novas** (`ehAreaNova`) só com `ESTRADAS_ANTIGAS` (linhas de pontos → `quadradosDaLinha`, escadinha
  ligada pelo lado); arredores ao lado das áreas novas com `ruaTortaDeEnfeite` (grade entortada). **Rua diagonal**: `formaDaRua(q)`
  (mapa.js) devolve 'reta' / 'cruz' / 'diagonal' (esquina com só 2 vizinhas, uma de lado e outra de frente); `pontosDaDiagonal`
  dá o triângulo de asfalto; o canto de fora é grama (3D: `corDoChao3d`; 2D: `desenharRua` e `detalhesDoLote`). Trânsito:
  esquinas não entram nos trechos retos; cadeias de ≥ 4 esquinas viram `faixa.diagonal` com `pontos` (carros com `angulo`, só no 3D).
  `pintarAte` (interface.js): arrastar Rua/Escadaria preenche a escadinha entre dois quadrados. Árvore/banco/poste saem do caminho
  ao construir. `areasVizinhas(id)`: só compra área encostada numa comprada. **Valor do terreno** (`calcularValorDoTerreno`,
  economia.js, no fim de `recalcular`): `t.valor` (0–100, null em rua/trilho/canal/mata), `t.fatoresValor`, `t.vz` (o que chega:
  beleza, escola, polícia, bombeiro, esgoto, transporte, lojas, shopping, largo, poluição, tiroteio, trem); números em
  `CONFIG.valorTerreno`; `distanciaDaFavela` (busca em largura, uma vez); `fatorDoTerreno(t)` (custo da casa e do "adiantar" no
  subúrbio); `custoDeSubir`. **Mapa de calor**: `MODOS_CALOR`, `ui.mapaCalor`, `valorDoCalor`, `corDoCalor` (interface.js);
  3D `atualizarCalor3d` (chão `montarChaoDoCalor3d` + troca de material dos prédios, guarda o original em `userData.matOriginal`);
  2D: chão pintado em `desenharTile` + plaquinha colorida em `desenharAvisos`. `resumo()` guardado até `versaoCalculo` mudar.
- **Sessão 17 (v0.8.1, polish visual da favela):** `casaFavela3d` ocupa o lote quase todo (`LADO_FAVELA` = 0,97) dividido em
  1–3 casinhas coladas de alturas/cores diferentes (lajes em `CORES_LAJE`, tijolo em `TONS_TIJOLO`, varal, ferro de espera);
  barraco com puxadinho de madeira; `puxadinhos3d` saiu. `escadaria3d` virou **beco**: degraus de 0,24 de largura, concreto escuro,
  e casas coladas nos cantos do quadrado (e nos lados sem escada) quando o vizinho é construído (`construido3d`,
  `andaresDoVizinho3d`, máx. 2 andares para o beco aparecer); a assinatura inclui `vizinhosDaEscada3d`. Chão: beco cimentado,
  lote vazio no meio das casas (`favelaEmVolta`, ≥ 2 vizinhos construídos) vira terra batida e não ganha mato. Favela de enfeite
  da serra também colada (2–3 peças por quadrado). Textura de tijolo mais "suja" (massa cinza, manchas de chuva); telha velha.
  Subúrbio: casas maiores no lote, metade com laje, quintal cimentado, portão; árvores nas calçadas (amendoeira/palmeira,
  dentro de `postesEFios3d`). Só visual: nenhuma mecânica mudou.
- **Sessão 18 (v0.8.2):** clubes no 3D (modelos3d.js): `pintarListrasClube`, `pixoNoCanvas` (letra de pixo apertada),
  texturas `texturaBandeiraClube` / `texturaMuroClube` / `texturaPixoClube` (fundo transparente), `decal3d` (plano colado na parede,
  material `matDecal` com alphaTest e polygonOffset), `bandeiraClube3d` (mastro na laje). Casa com torcida (`clubeDaCasa`): parede
  pintada 40%, bandeira 65%, varal com camisas nas cores do time; pichação de time nas laterais e nas paredes do beco; muro do trem com
  pixos variados (textura de 4 placas, `u0 = x/4`). Nunca escudo. **Veículos 3D** (desenho3d.js): `modelosVeiculos3d` (carro com estufa
  de vidro inclinado, 4 rodas, faróis e lanternas; Kombi saia colorida + branco; ônibus e caminhão com rodas), `juntarGeo3d`,
  `instanciasDoVeiculo3d` (uma InstancedMesh por peça, `frustumCulled = false` — instanciado com culling some!), `colocarVeiculo3d`,
  `fecharVeiculos3d`; modelo olha para +x, sentido negativo gira 180°. **Vida no subúrbio** (`montarVidaDoSuburbio3d`, junto com o
  terreno): carros/Kombis estacionados no meio-fio (42%), cadeira de praia com vizinho sentado na calçada, mesa de plástico com
  fregueses na porta de bar/lanchonete/padaria (`g3.grupoGente` some de 23h às 8h), peladas na rua (`g3.peladas`: 4 crianças e a
  bola, de 8h às 18h, em `atualizarTransito3d`). Trânsito 1 veículo a cada 6 quadrados (era 9). Palmeira com folhas (não cone).
- **Sessão 19 (v0.8.3, ver também PROXIMA_SESSAO.md):** `js/visual3d.js` = direção de arte do 3D: presets de qualidade
  (`QUALIDADES`, botão ⚙️, `localStorage['morro-acima-qualidade']`), névoa exponencial (troca `THREE.ShaderChunk.fog_fragment`),
  céu com nuvens, montanhas ao longe, environment map do céu (PMREM), pós-processamento (render target + SSAO + ACES + cor de
  cinema + vinheta; `renderizarCena3d`). Ganchos em desenho3d.js: fim de `iniciar3d`, `ajustarTamanho3d`, `desenharCena3d`,
  fim de `atualizarLuz3d`. Testes agora ficam no repositório: `testes/` (`rodar-todos.sh`, `publicar.py` → `dist/`).
- **Sessão 20 (Etapa 1 conferida):** a luz do céu (environment map) **dobra o custo de cada pixel** → só de Média para cima
  (`ambiente` em `QUALIDADES`); a Baixa (celular e testes) ficou igual à v0.8.2 em velocidade e cara. Luz afinada contra a
  referência (constantes `POS_*`, `AMBIENTE_FORCA`, `HEMI_COM_AMBIENTE`, `SSAO_FORCA` no `visual3d.js`). Contraste do filtro
  é em potência (nunca vira preto puro) e some de noite. SSAO em meia resolução com normal da profundidade + alisamento 4x4.
  **Regra:** para saber se é noite use `g3.luz != null ? g3.luz : 1` — nunca `g3.luz || 1` (luz 0 = noite fechada).
  **Cidade ao longe** (`visual3d.js`, seção 4): `celulasLonge3d` = grade de células de 1,6 sobre `alturaLonge`, fora do mapa e
  dos arredores (`foraDoMapa3d` ≥ 2,5) até `alcanceLonge3d()` (30 + 120 × `cidade` da qualidade); plano → subúrbio em quarteirões
  (rua a cada 5 células, torres onde `torreAqui`), encosta com a mesma mancha da pele de favela (`pesoFavelaLonge`) → favela colada
  (4 casinhas por célula, `VAZIO_FAVELA_LONGE` vazias), resto → mata. Tudo `InstancedMesh` com `frustumCulled = false` e sem sombra.
  Caixa sem fundo em 2 grupos (`caixaLongeGeo`): parede com UV pela posição no mundo (`matParedeLonge3d`, `onBeforeCompile`; janelas
  de noite via `g3.matNoite`) e teto de laje que quase ignora a cor da cópia (`matTetoLonge3d`). Os prédios da baía de
  `criarPaisagemLonge3d` (`g3.prediosBaia`) viram prédios com janela. **Mata:** `montarMataLonge3d` (chave = qualidade; copas
  grandes que se encostam: `3 × floresta` por célula, tamanho ÷ √n) e `montarMataPerto3d` (chave = qualidade + `estado.areas` +
  `g3.versaoMapa`: mata densa nas áreas não compradas, rala nas áreas novas compradas e vazias; some onde tem obra ou rua).
  `bordaDasAreas3d` (desenho3d.js): borda tracejada entre área comprada e não comprada; véu da área fechada 0,14.
  Névoa de longe puxada para cinza-azulado (`NEVOA_FRIA` 0,35). **Câmera:** inclinação `10 + f × 34` (era `11 + f × 42`), mínimo 6°,
  R/F de −25 a +25 (F várias vezes = vista do horizonte). Custo na Baixa (máquina de teste sem placa): ~+10–30% por quadro.
- **Sessão 21 (v0.8.4) — "no Rio não tem subúrbio no morro":** a favela de longe tinha virado torres finas em grade (o
  embasamento da encosta ganhava janelas = "prédio no morro"). Agora `casinhasFavelaLonge(c)` dá 5–7 casinhas por célula em
  lugares sorteados, pequenas (0,4–0,66), tortas (giro ±0,35 rad), 1–3 andares, embasamento curto (`max(hMin, hCentro − 0,22)`);
  cores: 55% tijolo, ~27% reboco cinza (`CINZAS_FAVELA`), ~18% pintadas (`PINTADAS_FAVELA`, Santa Marta) — paletas em
  `modelos3d.js`. A mata usa a mesma lista para pôr árvore nas casinhas vazias. Célula inclinada (soma das diferenças de
  altura > 0,45) nunca é subúrbio. A favela de enfeite da serra (`montarEnfeite3d`, arredores) segue a mesma receita
  (3–5 casinhas por quadrado, `giro` nas cópias instanciadas).
- **Sessão 21 (v0.8.5) — favela de perto estilo Santa Marta** (`modelos3d.js`): **atlas de fachada** `favelaReboco` /
  `favelaTijolo` / `favelaNoite` (256×512, 4 linhas = `ATLAS_FAVELA`: 0 janela de alumínio com grade + basculante, 1 veneziana,
  2 parede quase cega, 3 térreo com portão de ferro + janelinha; `janelaFavela`, `texturasFavela`). `caixaFavela3d(w, d, mat,
  matTopo, linhas)` = UM andar com a linha de cada lado ([+x, −x, +z, −z]; v = (n − 1 − linha + v)/n); `matFachadaFavela(tijolo,
  cor)` = um material por cor (leve). Em `casaFavela3d` cada casinha tem um acabamento: 40% tijolo, 20% reboco cinza
  (`CINZAS_FAVELA`), 40% pintada de cor forte (`PINTADAS_FAVELA`); 35% com o último andar ainda no tijolo; frente (+x/+z, morro
  abaixo) com porta no térreo, fundo (−x/−z) quase cego. Telhado: 40% telha ondulada (`amianto` 70% / `zinco` enferrujado 30%),
  inclinada, com tijolos em cima; laje com mureta (35%) e vasos de planta (35%). Becos (`escadaria3d`): mesmas paletas.
  `montarMato3d`: lote vazio no meio da favela ganha árvore grande (55%) ou bananeiras. `materialDoAndar` (desenho.js) continua
  só no 2D. **Instanciados sem `frustumCulled = false` sumiam** quando o canto 0,0 saía da tela: corrigido no enfeite
  (`montarEnfeite3d`), no mato e nos postes/árvores de rua (`postesEFios3d`).
- **Sessão 22 (v0.8.6):** **modo "Testar tudo"** = `prepararModoTeste()` (simulacao.js, núcleo puro): `estado.modoTeste`
  (gravado no save), R$ 1 milhão, `popMaxima` 1000 (tudo liberado), todas as áreas compradas, `objetivo` = fim. Favela: escadarias
  a cada 3 colunas + travessas, caixas d'água em grade; depois `cobrir(lotes, tipo, maximo)` põe cada serviço até toda casa ficar
  no raio dele (escolhe o lugar que cobre mais lotes livres; só onde `motivoLugar` deixa e com acesso: no morro encostado em
  escadaria, no subúrbio na beira da rua); no subúrbio usa as versões de raio maior (1 ETE + elevatórias, CIEP, bombeiros, DP,
  van, shopping ≤ 3, supermercado, mercadinho, farmácia); `colocar` põe 1 de cada tipo que faltou + 3 estações + indústria.
  Casas em todo lote que sobrou, começando no nível máximo e descendo 4 vezes até `nivelSustentavel` → cidade estável (emprego
  ~100%, satisfação alta, cresce sozinha). Áreas novas (x ou y ≥ 36) ficam vazias (para testar ruas). Janela de início:
  `#btn-comecar` ("Jogar" / no meio do jogo "Continuar") e `#btn-modo-teste` (com jogo andando, confirma no 2º clique).
  Teste `testes/modoteste.js`. **Prédios no mar** saíram (`g3.prediosBaia` escondido); `OUTRA_MARGEM` (112) = a outra margem da
  baía em `alturaLonge`; fora do mapa, do lado de terra, a borda rebaixa só −0,08 (senão aparecia o mar como "faixa de canal"),
  mas por baixo do mapa/arredores (`sobOMapa`) e do lado do mar continua −0,6 (senão a paisagem aparecia pelo canal); a cidade de
  longe pula células com h < 0,05. **Chão:** natureza (grama/terra/pedra/mata) mistura a cor nos cantos com os vizinhos de natureza
  (`misturaNoCanto` em `montarTerreno3d`; `quad` aceita 4 cores) — acabou o xadrez; rua/trilho/canal/lote cimentado com borda
  nítida. Grama do morro mais natural com manchas de capim seco. `montarMato3d`: touceiras de capim (3 folhas), pedras de granito
  nas encostas íngremes e nas pedras da serra, bananeira com 6 folhas largas (`juntarGeo3d`). Prédio com portaria em `CORES_PREDIO`.
  Mata de longe com normal suave (copa redonda, sem facetas).
- **Sessão 23 (v0.8.7):** **ponte do subúrbio** (desenho3d.js, `montarTerreno3d`): `chao3d(q)` = chão do 3D, igual a `cantos3d`
  menos na ponte (`t.ponte`), que desce até o fundo do canal (−ALT) com a cor do canal → a água (plano do mar a −0,15) passa por
  baixo; os vizinhos de rua ganham o muro da margem. `lajeDaPonte3d` põe a laje (topo 0, espessura `LAJE_PONTE` 0,06, lados só
  onde o vizinho é canal, face de baixo) na MESMA malha do chão (o clique acha a rua em cima da laje); a pele da rua/trilho fica
  em 0,012. `corrimaoDasPontes3d`: 2 canos azuis + 5 montantes, ~0,12, na beira que dá para o canal (`canalAoLado3d`).
  `cantos3d` NÃO mudou (carros, postes e obras continuam em 0). **Passarela da estação** (modelos3d.js, case `estacao`), pela foto de Madureira (`referencias/15`): ABERTA (sem cobertura),
  tabuleiro de 0,24 de z = 0,25 (torre na plataforma) a 2,56 (calçada do outro lado dos 2 trilhos), vigas laterais de concreto com
  grade azul de barras em pé (`grade`), pilar quadrado entre as linhas (1,5), patamar em 2 pilares e escada de 12 degraus descendo ao
  longo da calçada (para −x) com laje inclinada, paredes laterais de concreto, corrimão/grade azul e pilar; 13 bonequinhos parados.
  Fotos: `testes/ponte.js` (canal x = 30 e estações).
- **Sessão 23 — ciclo 1 de direção de arte (favela):** `casaFavela3d`: borda da laje em cada andar e na laje de cima (`bloco`
  0,026 maior, material `matTex('laje', corLaje)` = sem custo extra), `PINTADAS_FAVELA` desbotada, `CORES_LAJE` cinza, textura
  `laje` com desgaste real, 0–4 caixas d'água, área coberta de amianto, escada externa, e cada casinha gira até ±0,04 rad em
  volta do centro dela (`n0` = filhos da peça). `escadaria3d`: as casinhas do beco usam `caixaFavela3d` (porta virada para o beco,
  fundo cego), embasamento de tijolo, borda de laje e giro. Chão do beco cinza (`corDoChao3d`). Custo medido no ângulo "morro":
  +6,6% de chamadas de desenho, +4% triângulos. Fotos fixas antes/depois: `testes/ciclo.js PREFIXO [vistas]`.
  **Ciclo 2 (vida nos becos)** em `montarVidaDoSuburbio3d`: patamar de beco da favela ganha cadeira+morador (30%, entra em
  `cadeiras`/`sentados`, some de noite) ou vira-lata (12%, `caes`); entrada do beco na rua: moto parada na calçada (`motos`) e
  sacos de lixo (`lixo`). Instanciados com `inst` (geometrias `cao`, `motoP`, `saco` feitas com `juntarGeo3d`).
  **Ciclo 3 (subúrbio):** `corDoChao3d`: lote vazio/árvore do subúrbio antigo = terreno baldio (`#8f805c` misturado; área nova
  continua verde). `arCondicionado3d(g, semente, w, d, de, ate, oz)` (modelos3d.js) usa `matTex('laje')` (sem custo extra) no
  prédio, no conjunto e no sobrado de laje; grade em cima do muro do prédio; textura `predio` com escorrido sob as janelas.
  **Ciclo 4 (mata):** `manchaMataLonge(x, z)` + `MATA_LIMITE` (desenho3d.js) = onde a serra tem mata fechada ou capim; usada em
  `criarPaisagemLonge3d` (cor do chão), `montarMataLonge3d` (porCelula + 1 copas na mancha, 30% de árvore solta fora),
  `montarEnfeite3d` (serra dos arredores: 3 copas ou 0–1) e `corDoChao3d` (serra). `corDaCopa3d(sem, cor)` (visual3d.js) dá as
  cores (`TONS_MATA` + 1% quaresmeira + 0,8% ipê). Pele de favela de longe só com peso > 0,3 (antes vazava na mata).
  **Ciclo 5 (valão):** `aguaDoCanal3d()` (desenho3d.js, montado com o terreno): plano de água turva a −0,13 nos quadrados de
  canal e ponte (material `g3.mat.valao`), bancos de lama (meia-esfera achatada) com capim e lixo boiando, instanciados.
  **Ciclo 6 (gente):** `g3.frota.pessoa` = tronco+braços (cor da roupa) e `g3.frota.pessoaPele` = cabeça+pernas
  (`geoPeleDaGente3d`, cor por vértice × tom de pele por vaga); a pele copia as matrizes da pessoa no fim de `atualizarTransito3d`.
  **Ciclo 7 (árvores):** `geoCopaPalmeira3d()` (desenho3d.js, guardada em `g3.geoPalmeira`, cor por vértice) usada nas palmeiras
  de rua e em `arvore3d`; amendoeira em andares (3 peças por árvore de calçada em `postesEFios3d`). `mesclarGrupo3d` agora guarda
  o atributo `color` quando o material usa `vertexColors` (antes a palmeira dos lotes saía preta).
  **Ciclo 8 (noite):** texturas `favelaNoite`, `favelaNoite1`, `favelaNoite2` (sorteio por cor em `matFachadaFavela`) com janelas
  apagadas/frias/quentes, lâmpada da porta com halo. `matFachada(tex, cor, noite, variante)` + `janelasVariadas3d(m, semente)`:
  `onBeforeCompile` troca `emissivemap_fragment` e sorteia cada janela por `floor(vUv × (2, 1))` (three r149: a luz usa o mesmo UV
  da cor). Prédios/sobrados do subúrbio passam `o.var` como variante.
  **Ciclo 9 (mata de longe):** `corDaCopa3d` com hash misturado (`Math.imul`); itens com `semFlor` (árvores da favela/subúrbio de
  longe) só verde; `copasInstanciadas3d` gira em x/y/z e estica x/z; `montarMataLonge3d` com LOD: Média+ e `fora` < 30 → icosaedro
  subdividido (80 faces), o resto 20 faces (`g3.infoFloresta.longeRedondas`).
  **Ciclo 10 (trem):** textura `vagao2` (inox), `g3.frota.vagaoTeto` (`geoTetoDoVagao3d`: teto, ar, truques, pantógrafo; copia as
  matrizes do vagão no fim de `atualizarTransito3d`), `catenaria3d()` montada com o terreno (pórticos + fios em `g3.mat.fio`).
  **Ciclo 11 (prédios):** texturas `predioReboco`, `predioTijolinho`, `cobogo`; `casaSuburbio3d` sorteia o acabamento
  (`rnd(o.var, 71)`) e põe torre de cobogó; `arvore3d`: 50% amendoeira em andares.
  **Ciclo 12 (estrutura aparente):** `casaFavela3d` põe pilar cinza nas 4 quinas de cada andar `cru` (tijolo).
  **Ciclo 13 (laje):** `gentNaLaje3d(g, cx, y, cz, sorte)` (churrasqueira + gente parada + cadeira) nas lajes da favela e dos becos.
  **Ciclo das casas do subúrbio (fotos de Vila da Penha, Irajá, Valqueire, Vicente de Carvalho):** `casaSuburbio3d` reescrita:
  casa COLADA nas divisas (`W` 0,96), frente em `zF` 0,3 com `frenteDoLote` (muro baixo + portão de garagem + murinhos do recuo);
  peças `corpo`, `toldinhos` (toldinho de metal nas janelas, posições `JANELAS` da textura), `varanda` (laje + parapeito de grade
  `matGrade3d(cor)` com textura `gradeVaranda` transparente, ou de cerâmica `ceramicaVaranda`), `laje` (+ caixa d'água),
  `muroEmVolta` (prédio e conjunto). Variantes por `rnd(o.var, k)`: nível 1 = platibanda (80) / alpendre / laje + puxadinho /
  telhado (52); nível 2 = sobrado de Valqueire / 2º andar no tijolo + escada de 8 degraus / sobrado de laje com ou sem loja (60, 2);
  nível 3 = conjunto (61) / predinho de Vicente de Carvalho (62) / pilotis; nível 4 = metade com varandas (73). Helpers globais
  `caixaRep3d`, `planoRep3d` (textura repetida sem esticar). Maquete com uma casa de cada variante: `testes/casas.js`.
  **Prédios — condomínio de blocos e Tijuca (pedido do dono):** `ehCondominio3d(q)` = casa nível ≥ 3 do subúrbio num quarteirão
  sorteado (`quarteiraoCondo3d`, 25%); `casaSuburbio3d` desenha bloco de 5 andares (ou torre de 8 em 40% dos condomínios, nível 4)
  com textura `condo`/`condoNoite` (`matCondo3d`), faixas verticais escuras (`CORES_CONDO`), platibanda, estacionamento de
  concregrama com carros, MURO de bloco + gradil só na divisa com o que não é condomínio (no grupo externo, em coordenadas do mundo) e
  a portaria com nome inventado no 1º lote do quarteirão que dá para a rua (`portariaDoCondo3d`); a assinatura inclui
  `vizinhosCondo3d`. Prédio da Tijuca (nível 4 fora de condomínio, `rnd(var, 75)` < 0,45): 8 andares na calçada, lojas, varandas
  corridas com grade e toldos de lona. **Área de lazer** (pedido do dono: "torre no meio do quarteirão não existe"): o lote do
  condomínio sem rua do lado (`lazerDoCondo3d`) não tem prédio — `areaDeLazer3d` (piscina com textura `piscina`, deck, espreguiçadeiras,
  guarda-sol, parquinho, quiosque com churrasqueira, salão de festas, palmeiras); só visual, os moradores do lote continuam contando.
  Maquete: `node testes/casas.js PREFIXO [vistas]` (vistas condo1..4, lazer, lazer2, condoNoite, tijuca).
  **Boteco de esquina e praia (pedido do dono; fotos do Botequim Gato Preto, Copacabana e Ipanema):** `ehBotecoDeEsquina3d(t)` =
  casa nível 1–2 do subúrbio em lote com 2 ruas que se cruzam (`ruasDoLote3d`) e `rnd(var, 86)` < 0,5 → `botecoDeEsquina3d` (no grupo
  externo, sem giro: textura `botequim` nas faces que dão para a rua, letreiro `NOMES_BOTECO`, `toldoLoja3d`, engradados, freezer;
  sobrado no nível 2); mesas na calçada das DUAS ruas em `montarVidaDoSuburbio3d`; a assinatura ganha 'B'. **Praia** (`praia3d`, chamada
  por `calcadaoDaOrla3d`, que perdeu o paredão e ganhou meio-fio): areia de `LARGURA_PRAIA` 2,4 com perfil `alturaDaAreia3d(f)` e
  cor `corDaAreia3d(f)` (seca → molhada), quina arredondada, 2 faixas de espuma (`texturaEspuma3d`, quarto de anel na quina), e
  instanciados: guarda-sóis, cadeiras e deitados virados para o MAR (`lugar`: giro π/2 no lado x, 0 no lado z), cangas, gente em pé, quiosques redondos (a cada 6),
  rede de vôlei; `g3.grupoPraia` some das 19h às 7h. **Correção do dono:** não existe posto de salva-vidas no meio da areia (saiu). Fotos: `ciclo.js` vistas praia, praia2, praiaQuina; `casas.js` boteco, boteco2.
  **O mar (pedido do dono: "não é tão vivo, sem lanchas; cargueiros no horizonte às vezes; ondas e cor perto da praia"):**
  `criarMar3d` = o mesmo plano, com `onBeforeCompile` (cache `marDoRio`): `d` = distância até a linha d'água (caixa arredondada
  em `uQuina` = N + LARGURA_CALCADAO, raio `uRaio` = 0,79 × LARGURA_PRAIA, igual à curva da praia); cor `uRaso` → `uVerde` → `uFundo`
  → `uLonge`; ondas = `fract(fase)` com frente nítida e espuma atrás, picada pela textura, em trechos ao longo da praia (`ao`), só até
  3,2 da beira; espuma da beira mexendo. `g3.marUniforms.uTempo` e os cargueiros andam em `atualizarMar3d()` (chamada no fim de
  `atualizarTransito3d`, tempo de verdade: mexe com o jogo pausado; também mexe a textura `espuma` da praia). `criarCargueiros3d`:
  2 navios (1 malha com cor por vértice + luz do mastro), `g3.cargueiros` com rota/período/atraso, afundam nas pontas da rota.
  **Sem lanchas** (regra do dono). Fotos: `ciclo.js` vistas mar, marLonge, cargueiro.
  **Gente da praia (fotos: barraca de Copacabana, frescobol no Leblon, futevôlei, multidão):** em `praia3d`, `listas.gente` (boneco
  em pé: `corpo` de pele + `sunga` + `sutia` só no biquíni + `cabelo`, cor por cópia; `rx` = deitado de costas/de bruços na canga),
  `listas.sentados` (`sentadoCorpo`… nas cadeiras, 60%), gente andando na areia molhada, **dentro d'água** (mesmo boneco com y
  −0,19: o plano do mar esconde as pernas), frescobol (dupla + `raquete`), ambulantes (camisa+bermuda, chapéu, `isopor` ou `galao`),
  barraca a cada 4 quadrados (balcão colorido, toldo, 2 `mastro` com `bandeira`), guarda-sol listrado (`listra`, 50%). `instP` =
  instanciado com giro e rx (Euler 'YXZ'). Tudo em `g3.grupoPraia` (some de noite). Fotos: `ciclo.js` vista praiaGente.
  **ORLA (pedido do dono: "a quadra da orla é sempre mais valorizada… já não é subúrbio, novo nome e requisitos"):** núcleo:
  `naOrla(t)` (mapa.js) = subúrbio a 1–`CONFIG.profundidadeOrla` (3) quadrados da Avenida Beira-Mar (x ou y = N − 1);
  `noSuburbio` continua verdadeiro (água da rede, sem facção, IPTU). `NIVEIS_ORLA` (config.js) e `niveisDe` (economia.js);
  `fatoresValor`: +`VT.orla` (20) "Frente para o mar". Painel: "🌊 Orla (frente para o mar)". 3D: `predioDaOrla3d` (modelos3d.js,
  chamado no começo de `casaSuburbio3d` do nível 2 para cima; o nível 1 desenha o sobrado do subúrbio): textura `orla`/`orlaNoite`
  (`matOrla3d`), térreo recuado com pilotis e vidro, marquise, toldo de restaurante (40%), art déco com varandas curvas na quina
  (nível 2 e 35% do 3), varanda corrida com peitoril de alvenaria ou vidro, hotel de vidro (12% do nível 4), ar-condicionado,
  casa de máquinas. `ehCondominio3d` e o boteco não valem na orla. `postesEFios3d`: na Avenida Beira-Mar só poste de luz, sem
  fio nem "gato" (a fiação da Atlântica é enterrada), e palmeira/amendoeira. Teste: `node testes/orla.js PREFIXO`.
  **MONUMENTOS / landmarks (pedido do dono: "vamos para as primeiras landmarks"; fotos no catálogo):** `OBRAS.maracana` e
  `OBRAS.cristo` (categoria `'monumento'`, grupo 🏟️ Monumentos, tecla **K**, `TIPOS_MONUMENTO`), `unico`, `turismo` (R$/dia),
  `valor` e `satisfacao` no `raio`. Núcleo (simulacao.js): `ehMonumento`, `monumentoAtivo` (Maracanã precisa de rua; Cristo
  não, "trem do Corcovado"; tiroteio/operação fecha), `pecasDoMonumento(t, tamanho)` e `principalDe(t)`. **Maracanã = 3 × 3**
  (`tamanho: 3`): o centro guarda a obra e os 8 vizinhos guardam `{ tipo: 'parte', de: [x, y] }` (`OBRAS.parte`, fora da barra);
  `podeConstruir` exige os 9 quadrados livres de subúrbio plano e rua do lado; o acesso do centro vem de qualquer pedaço (passo
  2b do `recalcular`); demolir um pedaço derruba o estádio inteiro. **Cristo** só no alto do morro (`onde: 'alto'`: altura ≥
  `alturaDoTopo()` − 3, pode ser na mata: `naMata`). Efeitos: `t.monumentos` (satisfação "Orgulho: o Maracanã do bairro" /
  "O Cristo de braços abertos"), `vz.monumentos` → "Perto do …" no valor do terreno, `rendaTurismo` no `resumo()` (Maracanã ×2 em
  `diaDeClassico()`, 1 vez por semana, com manchete de clássico em `novoDia`). Monumento não paga acréscimo de encosta, mas paga a
  taxa de obra da Patrulha. 3D (modelos3d.js): `maracana3d` (elipse 1,3 × 1,1, fachada `maracanaFachada`, arquibancada azul/amarela
  `anelElipse3d`, gramado `gramado`, cobertura de membrana branca, refletores em `g3.lampadas`, 2 rampas, placa, palmeiras),
  `cristo3d` (mirante em 2 terraços com grade, turistas, pedestal escuro, estátua em `LatheGeometry` com dobras, escala 3,4, material
  `pedraSabao` que acende de noite, virado para a cidade); embasamento de pedra; o Cristo do Corcovado (`g3.cristo`) some quando o
  jogador ergue o dele; `montarEnfeite3d` é remontado sem as árvores da mata a 1 quadrado do Cristo (clareira). 2D: `desenharMaracana`
  (desenhado junto com o pedaço da FRENTE, senão o chão cobria) e `desenharCristo` em desenho-servicos.js. Teste: `testes/monumentos.js`.
  **Revisão do subúrbio (pedido do dono: "revisão geral antes de avançar"):** passarela da estação com ESCADA NOS DOIS LADOS
  (`escada(nDeg, pisada, larg, gente)` dentro do case `estacao`; do lado da estação desce ao lado da bilheteria) e bonequinhos com
  pernas/tronco/cabeça (`boneco`). A passarela é parte da obra **Estação de trem** (🚌, libera com 100 moradores) — não surge sozinha.
  `toldoLoja3d(largura, cor, yTopo, zParede)`: toldo em rampa suave LOGO ABAIXO do letreiro, sanefa e braços; loja com vitrine só na
  frente (lados de reboco) e a laje não flutua mais (bug do piso de pedra: `sobrado`). **Camisas de time:** `texturaCamisas3d` (atlas
  de 8: comum, Flamengo, Fluminense, Vasco, Botafogo, Flamengo branca, Vasco preta, amarelinha), `matCamisas3d` (atributo instanciado
  `aCamisa` desloca o u), `vestir3d` (~35% de camisa de time); pelada com um clube por time. `juntarGeo3d` agora guarda o `uv`.
  Esquinas: `cruzamento` (faixa gasta, sem "+" nos cantos) só em avenidas e ~40%; o resto `cruzamento2`. Trilho: textura nova
  (dormente de concreto, trilho de aço fino, bitola menor que o vagão); passagem de nível = lista `passagem` (placas de concreto,
  fundo transparente, a rua aparece). `pixoNoCanvas` desenha letra por letra (fina, alta, torta, borrada, escorrendo). Amendoeira
  com andares grossos e inclinados (não "pratos"). Cobogó embutido no prédio e na cor dele. Ponto de ônibus/van = abrigo de metal
  virado para a rua (`giroParaAcesso3d`, entra na assinatura); mototáxi = barraquinha laranja com coletes e motos. `placa3d` tem
  costas lisas (o texto não aparece espelhado).
  **Ciclo 22 (pedra portuguesa, fotos de Copacabana, Ipanema, Largo da Carioca, Bangu):** `pintarPedraPortuguesa(g, x0, y0, w, h,
  padrao, r, tam)` + `PADROES_PEDRA` (copacabana, ipanema, praca, losango) + `texturaPedra3d(nome)` / `matPedra3d(nome)` (desenho3d.js,
  feitas na 1ª vez que alguém usa). Praça com `pedraPraca`; loja fora da favela com piso `pedraCalcada`; `calcadaoDaOrla3d()` (montado
  com o terreno): faixa de `LARGURA_CALCADAO` 0,5 de `pedraOrla` (ondas de Copacabana) do lado de fora da Av. Beira-Mar (x = 59 / y = 59),
  com mureta e paredão até o mar. **Reaproveitar na orla** (mar e praia): é só chamar `matPedra3d('pedraOrla' | 'pedraIpanema')`.
  **Ciclo 21 (comércio de rua, fotos do Méier, Bangu, Campo Grande):** `loja3d` devolve grupo externo girado por
  `giroParaAcesso3d(t)` (rua; no morro, escadaria; entra na assinatura), letreiro `COR_LETREIRO`, mercadoria na porta; camelôs
  (`camelos`, `barraca` + `lona`) em `montarVidaDoSuburbio3d`, dentro de `g3.grupoGente` (somem de noite).
  **Ciclo 20 (ruas do subúrbio, 11 fotos reais):** `casaSuburbio3d` devolve um grupo externo com o interno girado por
  `giroParaRua3d(t)` (a assinatura inclui o giro); muro com `muroSub`/`muroSub1..3` × `CORES_MURO_SUB`; casa de platibanda (50% do
  nível 1); frades em `montarVidaDoSuburbio3d`; braço curvo das luminárias em `postesEFios3d` (`lampadas` = [x, y, z, ângulo]).
  **Ciclo 19 (escadaria e morros do subúrbio, 11 fotos reais do Juramento e do Alemão/Penha):** `escadaria3d` com degrau e
  mureta mais escuros e corrimão de ferro num lado; `montarTorresLonge3d()` (visual3d.js, `LINHAS_TRANSMISSAO`,
  `geoTorreTransmissao3d`) chamada depois da mata de longe. **Regra do dono:** referência de favela = favelas do SUBÚRBIO
  (Juramento, Penha, Alemão, Serrinha), não Zona Sul/Centro.
  **Ciclo 18 (estação e trem, 9 fotos reais):** case `estacao` com texturas `plataforma` e `zebrado`, linha amarela, telha em
  pilares azuis, `placa3d` com o nome; `g3.frota.cabine` + `parabrisa` nas pontas do trem (`it.primeiro`/`it.ultimo`, `it.linha`
  vindos de `prepararTransito`).
  **Ciclo 17 (favela de longe):** `TIJOLO_LONGE` (visual3d.js) e cores novas em `texturaFavelaLonge`.
  **Ciclo 16 (balanço):** `casaFavela3d` (peça k = 0) avança sobre um vizinho escadaria; `assinaturaObra3d` da casa da favela
  inclui quais vizinhos são becos.
  **Ciclo 15 (fiação):** `postesEFios3d`: feixe `telecom` (2–5 cabos baixos), `rolos` (TorusGeometry instanciada), fios de casa
  a casa por cima do beco no morro.
  **Ciclo 14 (rua):** textura `rua2` (remendos, óleo, faixa amarela gasta, calçada de placas irregulares com mato) em `g3.tex.rua`.
- Progresso gravado no `localStorage` (chave em `CONFIG.chaveSave`). `estado.versao` = 8 (sessão 15: mapa 60x60, `estado.viuCalor`).
  Saves 36x36 abrem no mapa 60x60 (mesmo x, y); saves < 8 ganham a notícia do "valor do terreno".
  Saves com versão < 6: objetivo ≥ 11 anda +2 (entraram os objetivos de esgoto e escola) e sai a notícia da "nova lei".
  Ao carregar, casas do subúrbio com nível > 4 (da v0.3) descem para 4.
  Saves antigos (versão < 3) abrem, mas recebem o território novo. Saves de mapa 16x16 são encaixados
  no mapa 24x24 (cada quadrado volta ao mesmo x, y — o morro não mudou de lugar).
- O desenho só percorre os quadrados visíveis no ecrã (o mapa é grande).
- **Arredores** (`arredores` em `mapa.js`): quadrados com `fundo: true`, x ou y negativos (até −12), entram na
  mesma fila de desenho (`ordem`) mas **não são clicáveis** (`tileNaTela` ignora) e não estão em `estado.tiles`.
  Use `alturaEm(x, y)` para altura em qualquer ponto. Névoa via `nevoaAtual` dentro de `C()`.
- **Terreno suave (sessão 7, `mapa.js`):** cada quadrado tem 4 cantos — `cantosDe(t)` = [topo, direita, baixo, esquerda],
  média dos quadrados que tocam o canto (`cantosBase`, limpo em `iniciarEstado`). `achatado(t)` (rua e lote com obra,
  menos escadaria/árvore/banco/poste) deixa o quadrado plano em `t.h`; a diferença vira **muro de arrimo**.
  Para pôr algo no chão use `alturaCentro(t)`, `alturaNoPonto(t, fx, fy)` ou `noChao(t, fx, fy)`. `quadradoEm(x, y)` acha
  quadrado jogável ou dos arredores. O clique (`tileNaTela`) também usa os cantos.
- **Fundo preso ao mapa (sessão 7, `desenharFundo`):** horizonte em `HORIZONTE_MUNDO` (pixels do mundo); mar, morros da
  Zona Sul, Cagarras, ondas, barcos e a serra ao longe (`desenharSerraLonge`, 2 camadas com névoa) andam e dão zoom
  com o mapa. Só céu, sol, lua e estrelas ficam parados.
- **Grade** só aparece com uma ferramenta de construir (`ui.ferramenta !== 'selecionar'`).
- **Mapa 36x36 (sessão 9):** `geografiaDoSuburbio(x, y)` (mapa.js) decide rua / trilho / canal / terreno, igual na área
  jogável e nos arredores. `t.trilho` = passagem de nível, `t.ponte` = ponte. Canal tem `h = −1` e não entra na média
  dos cantos (`alturaDoCanto`). `t.tipoOriginal` (rua feita pelo jogador = `ehRuaNova`) e `t.areaMapa` não são gravados:
  vêm de `criarTerreno`. Ao carregar, rua → `area = 'asfalto'`.
- **Áreas (sessão 9):** `AREAS` em mapa.js; `areaLiberada(t)`, `comprarArea(id)` (simulacao.js). Área fechada: chão
  escuro + borda tracejada (`desenharAreaFechada`), não constrói nem demole; o painel mostra o botão de comprar.
- **Ruas novas:** ferramenta `rua` (grupo 🪜 Vias) — só em terreno do subúrbio, encostada numa rua; `desenharRua` olha
  as ruas vizinhas para saber a direção; mudou rua → `transito = null` (o trânsito se refaz).
- **Trânsito (sessão 8, `desenho-cidade.js`):** `montarTransito()` acha as ruas retas (faixas, também nos arredores);
  `prepararTransito(tempo)` move os veículos (para com o jogo pausado) e guarda em `transito.porTile` o quadrado da
  ponta da frente; `desenharTransitoDoTile` desenha junto com o quadrado (ordem certa de desenho). Só visual.
  Sessão 9: as faixas saem de qualquer trecho reto de rua (≥ 4); entram também pedestres na calçada e o **trem**
  (6 vagões por linha, `transito.tremX` baixa a cancela). Pessoinhas não são desenhadas com zoom < 0,55.
- **Visual moderno (sessão 10, desenho.js):** texturas geradas no jogo (`textura('grao'|'tijolo'|'pastilha')`,
  `texturaNaParede` inclina o padrão junto com a parede); `caixaIso(..., tex)` faz degradê de luz, sombra no pé e borda
  iluminada; `janela` com reflexo e peitoril; `arCondicionado`; `sombraDaObra` (sombra no chão, sol da esquerda);
  `desenharLuzDoFilme` (névoa quente no alto, luz dourada, cantos escuros); uma camada de grão por cima do mapa.
  Detalhe só com `comDetalhe()` (zoom ≥ 0,7 e fora dos arredores) para não pesar. `main.js` desenha um quadro sim,
  um não quando o desenho passa de 28 ms (a simulação não muda).
- **Cidade de enfeite (sessão 10):** serra dos arredores com favela (`enfeite: 'favela'`, `desenharFavelaDeFundo`) e
  granito nas encostas em pé; subúrbio de enfeite com `sobrado` (laje + caixa d'água + loja com toldo) e árvores nos lotes;
  serra ao longe com pontinhos de favela; Corcovado com o Cristo, Pão de Açúcar, Dois Irmãos e prédios na baía.
  Casa do subúrbio nível 2 virou sobrado de laje. `CORES_PINTURA` agora são tons reais (bege, terracota, creme...).
- **Celular:** eventos de toque em `ligarToque()` (interface.js); CSS em `@media (max-width: 900px), (max-height: 520px)`.
  `dpr` limitado a 2. Viewport sem zoom do navegador (o jogo faz o zoom).
- Código e comentários em português, simples, para o dono conseguir ler.

## Estrutura do código

| Arquivo | Responsabilidade |
|---|---|
| `js/config.js` | Números do city builder: `OBRAS` (com `categoria`: infra, moradia, comercio, decoracao), níveis de casa, `FERRAMENTAS` (com grupos), cores, clubes |
| `js/mapa.js` | Terreno (morro + subúrbio, determinístico), `tileEm`, `vizinhos4`, `ehIngreme`, `noSuburbio`, `projetar`, arredores, terreno suave (`cantosDe`, `achatado`, `noChao`) |
| `js/satira.js` | Nomes de paródia (jornais, empreiteiras, marcas, políticos, operações da PF) e manchetes do dia a dia |
| `js/faccoes.js` | 3 facções, `EFEITOS_FACCAO`, `ZONAS` (com `no`/`do`/`o` para a gramática), IA das disputas, operações, acordos |
| `js/simulacao.js` | `estado` global, `recalcular()` (acesso, `calcularServicos`, água, comércio perto, polos, beleza → chama `calcularEmpregos`), satisfação, `segurancaDaCasa`, renda das lojas, construir, `novoDia()`, `incendios()`, objetivos |
| `js/economia.js` | O MOTOR: `calcularEmpregos` (vagas, transporte, renda), `niveisDe`, `requisitosFaltando`, `nivelSustentavel`, `evoluirCasas`, `migrarParaSuburbio`, `calcularProcura`, desbloqueios, regras de lugar (`motivoLugar`), gás da milícia |
| `js/prefeitura.js` | Jornal (`noticiar`), licitações, risco PF, advogado, prisão/vice, prédios irregulares da milícia |
| `js/save.js` | `salvarJogo` / `carregarJogo` / `apagarJogo` |
| `js/desenho.js` | Motor de desenho: terreno em rampa (`desenharTile`, `paredeDaBorda`, `luzDaEncosta`), ruas, casas do morro, céu/mar presos ao mapa, tiroteio, caveirão. Cores passam por `C(hex)` (luz do dia/noite). `desenharObraEm` escolhe o desenho de cada tipo |
| `js/desenho-cidade.js` | Desenhos do city builder: lojas (`ESTILO_LOJA` + `DETALHE_LOJA`), posto, supermercado, mototáxi/ônibus/van, praça, árvores, banco, poste, escada social do subúrbio (casa → prédio), carros e calçadas, **trânsito** |
| `js/desenho-servicos.js` | Desenhos da 0.5: Largo, shopping, escola, CIEP, cabine, delegacia, bombeiros, ETE, elevatória, galpão, fábrica, caminhão, ônibus, viatura e o **fogo** |
| `js/desenho3d.js` | Motor 3D (three.js): cena, câmera, luz, céu, terreno, paisagem, clique, destaques, trânsito 3D |
| `js/modelos3d.js` | Modelos 3D das construções, fachadas geradas, cidade de enfeite e mata |
| `js/visual3d.js` | Direção de arte do 3D: qualidade, atmosfera, céu, luz ambiente, pós-processamento (SSAO), cidade ao longe, mata |
| `testes/` | Testes automáticos (Playwright) e `publicar.py` (arquivo único para o link do celular) — ver `testes/LEIA-ME.md` |
| `js/interface.js` | `ui`, barra de ferramentas com segunda barra (grupos), mouse/teclado, câmera, painéis, modais, jornal, legenda |
| `js/main.js` | Inicia e roda o loop (`requestAnimationFrame`) |

Testar: abrir `index.html`. Na sessão do Claude: Playwright com `file:///.../index.html` e `page.evaluate`
(ex.: `novoDia()`, `construir('casa', tileEm(6,12))`, `estado.disputa = {zona:'vila', atacante:'rubra', dias:3}`, `prenderPrefeito()`).

