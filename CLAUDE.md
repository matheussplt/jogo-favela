# CLAUDE.md — Morro Acima

> **Atualização operacional 04/11/2026:** [`docs/ORQUESTRACAO_AGENTES.md`](docs/ORQUESTRACAO_AGENTES.md) e `AGENTS.md` prevalecem sobre notas antigas de coordenação/merge. Codex ou Opus coordena; Nemotron é opcional e subordinado. Merges de desenvolvimento no jogo estão autorizados após testes e revisão. `teste-nuvem` é exclusivamente referência de leitura; nunca escrever nele nem usar a sua Bridge para o jogo. Não confundir execução da CLI local com inferência local do modelo NVIDIA.

> **DeepSeek pela API (12/11/2026):** a partir da nuvem, chamar `python3 ferramentas/deepseek/deepseek.py` (ver [`ferramentas/deepseek/README.md`](ferramentas/deepseek/README.md)). Modelagem e trabalho braçal vão sempre para o DeepSeek; o Claude revê. Só código e textos do jogo, nunca dados do DAP.

> **▶️ SESSÃO NOVA? Leia primeiro o [`README.md`](README.md), o [`AGENTS.md`](AGENTS.md) e o [`docs/HANDOFF_CODEX.md`](docs/HANDOFF_CODEX.md)**
> (estado, arquitetura, próximo passo); o diário da última sessão de arte está em [`PROXIMA_SESSAO.md`](PROXIMA_SESSAO.md). Testes automáticos em [`testes/`](testes/LEIA-ME.md); fotos de referência do dono em `referencias/`.

Leia isto antes de mexer no jogo. Atualize no fim de cada sessão (seção "Decisões" e "Roadmap").

## Sobre o dono do projeto

- **Foco só no navegador de computador (decisão de 2026-10-29): a versão mobile está PARADA.** Não priorizar celular/toque nem seus testes até o dono pedir. (Substitui as menções a "versão de teste no celular" abaixo.)

- É leigo em programação: explicar de forma simples, sem jargão.
- Tem TDAH: respostas curtas, em passos, e **sempre relembrar onde estamos** (versão atual, o que foi feito, próximo passo).
- Escreve em português (de Portugal ou do Brasil — responder no mesmo tom); os **textos do jogo são em português do Brasil**.
- No fim de cada sessão: resumo em 3 linhas (o que foi feito + proposta para a próxima versão).

## Regras de referência (OBRIGATÓRIAS — o dono não precisa repetir)

Toda construção, mapa ou mecânica nova segue sempre estas 3 regras:
1. **Geografia real do Rio de Janeiro:** morro com favela, subúrbio plano em volta, linha do trem, canais/rios,
   avenidas e o mar. Antes de inventar, pesquisar como é na cidade de verdade.
   **No Rio NÃO existe subúrbio no morro** (dono, sessão 21): encosta = favela (casinhas baixas coladas, tijolo, reboco
   cinza, algumas pintadas) ou mata/pedra. Subúrbio (ruas em grade, sobrados, prédios, torres) só no plano.
2. **Cities: Skylines** como molde de **gráfico** (terreno suave, lotes planos, grade só ao construir, vida nas ruas)
   e de **mecânica** (áreas compradas, ruas desenhadas pelo jogador, serviços com raio, procura, trânsito).
3. **Visual dos bairros do subúrbio carioca:** Vila Valqueire, Tijuca, Méier, Vila da Penha, Irajá, Bangu
   (e as favelas Juramento, Serrinha, Rocinha). Pesquisar nas fontes: Extra, Fala Roça, Voz das Comunidades,
   Maré de Notícias, RioOnWatch.

## Direção de arte (OBRIGATÓRIA — pedido do dono, sessão 23)

O Claude também é **diretor de arte / artista de cenário / técnico de arte** do jogo. Objetivo: o 3D parecer o subúrbio e
a favela do Rio de verdade, sem perder velocidade, jogabilidade nem o navegador/celular.
1. **Foto real primeiro.** Antes de criar ou mudar algo visual importante, pesquisar fotos REAIS (Santa Marta, Serrinha, Penha,
   Juramento, subúrbio: rua, beco, escadaria, fachada, vista aérea; luz e conservação diferentes). **Favela = de preferência as
   do subúrbio (Juramento, Penha/Alemão, Serrinha)** — o jogo se passa na Zona Norte (dono, sessão 23). A meta final
   (`referencias/12-...`) é imagem gerada por IA: serve para **composição e clima**, não para inventar arquitetura — conferir
   em foto real. Anotar tudo em **`referencias/CATALOGO.md`** (link, lugar, o que se observou, data).
   **Pesquisar o ELEMENTO, não só o lugar** ("Santa Marta" é amplo demais). Buscar separado: escadarias e becos (Santa Marta,
   Providência); fachadas e construções sobrepostas (Rocinha); casas, muros e ruas do subúrbio; passarelas do trem, canais e
   infraestrutura (Penha, Vila da Penha, Madureira). Assim não se mistura coisa de contextos diferentes só porque é tudo Rio.
   **No catálogo, separar:** **Observado** (visível na foto) · **Inferido** (provável, não confirmado) · **Decisão artística**
   (adaptação para o jogo: escala, desempenho, jogabilidade). Suposição nunca vira regra de arquitetura.
2. **Observar antes de modelar:** listar o que a foto mostra (forma, inclinação, largura, materiais, desgaste, corrimão,
   pilar, fios, plantas) e seguir a foto, não o "parece plausível".
3. **Procurar antes de reinventar:** modelos glTF/GLB, texturas PBR (ex.: Poly Haven, CC0), ferramentas compatíveis com
   three.js. Conferir **licença** (uso comercial, redistribuição) e custo. Regra do projeto continua: tudo **dentro da pasta**
   (nada carregado da internet) e sem build; asset de fora só com licença conferida e anotada no catálogo, e só se ganhar da
   solução atual em resultado/peso.
3b. **Escolha de técnica:** antes de um elemento importante, comparar pelo menos 2 caminhos quando fizer sentido — geometria
   gerada no código, modelo 3D pronto, ou mistura (modelo + geometria + textura). Não escolher geometria gerada só porque o código
   já existe, nem importar asset só porque é mais detalhado. Comparar: resultado esperado, fidelidade às fotos, custo de fazer,
   desempenho e manutenção. Fazer um protótipo pequeno com fotos antes de espalhar pelo mapa. Se primitivas simples continuam
   com cara artificial, criar/importar um modelo melhor em vez de empilhar remendos na mesma geometria.
4. **Evitar:** casa-caixa repetida; escadaria maciça; vegetação uniforme; mancha aleatória que não é desgaste real; repetição
   de modelo/cor/fachada; enfeite genérico que não é do Rio. **Buscar:** silhuetas e alturas variadas, casas coladas umas nas
   outras e no morro, fachadas com anexos/varandas/grades/telhados variados, becos e escadarias que seguem o terreno,
   vegetação irregular, identidade coerente entre favela, subúrbio, centro, mar e praia.
5. **Desempenho:** olhar draw calls, memória e custo antes de pôr coisa nova; reaproveitar geometria/material; instancing no
   que repete; nada pesado no celular; não quebrar saves.
6. **Ciclo:** analisar → achar a maior diferença com as fotos → implementar → **fotos antes/depois nos mesmos ângulos**
   (scripts em `testes/`) → comparar com a referência → corrigir erros/regressões → repetir. Sintaxe ok NÃO é "pronto":
   olhar a foto. Se a abordagem não melhora, trocar de estratégia.
7. **No fim de cada ciclo, dizer:** o que melhorou, que referências usou, que técnicas/assets, que testes e resultados,
   e os maiores problemas visuais que ainda faltam. Princípio: **não é mais polígono, é ficar reconhecível como o Rio.**

## Regras de arquitetura (OBRIGATÓRIAS — decisão do dono, sessão 16)

1. **Continua web: JavaScript + three.js** durante todo o desenvolvimento. **Não migrar** para Unity, Godot ou engine nativa.
2. **Núcleo separado da tela:** simulação, dados, economia, população, cidade e saves ficam **desacoplados** do desenho
   (2D/3D) e da interface (HTML, mouse, toque). O núcleo não pode depender de `document`, `window`, `canvas`, `ui`,
   `camera`, `g3`, three.js nem de funções de desenho. A tela só **lê** o `estado` e **chama ações** do núcleo
   (`construir`, `demolir`, `novoDia`, `comprarArea`...).
3. **Objetivo:** no futuro, empacotar para **desktop (Steam)** e **celular (Android/iOS)** sem reescrever o núcleo
   (ex.: Electron/Tauri no PC, Capacitor no celular). Só trocam a "casca": tela, controles e onde se grava o save.
4. Código novo já nasce assim. Código antigo vai sendo separado aos poucos (ver "Dívida de acoplamento").

### Dívida de acoplamento (o que ainda está misturado — levantamento da sessão 16)
- O núcleo chama **`avisar()`** (mensagens da interface) ~30 vezes em simulacao, economia, faccoes e prefeitura.
  → trocar por um aviso de eventos (`eventos.emitir('aviso', texto, tipo)`) que a interface escuta.
- `chaoDeGrama` está em `desenho.js` mas é usado pela simulação → mover para `config.js`/núcleo.
- A simulação faz `transito = null` (estado do desenho) quando muda rua → emitir evento `'ruasMudaram'`.
- `desenho3d.js` embrulha `window.recalcular` para saber que o mapa mudou → o 3D deve escutar um evento `'mapaMudou'`.
- `save.js` usa `localStorage` direto e chama `mostrarSalvo()` (UI) → criar um "guarda-save" trocável
  (localStorage na web; arquivo no Steam; armazenamento do aparelho no celular) e um evento `'salvou'`.
- `prefeitura.js` usa `formatarDinheiro` (interface) → mover a formatação para o núcleo.

## Meta gráfica (sessão 11 — decisão do dono)

**A meta gráfica é o print de referência** que o dono mandou: cidade em **3D de verdade**, estilo Cities: Skylines,
com o Morro do Juramento / Serrinha, Vila da Penha com a estação e o trem, o Cristo e a baía ao fundo, luz de fim de tarde.
A regra antiga "só formas no canvas 2D, sem imagens" **foi tirada**. Agora o jogo desenha em **WebGL com three.js**
(biblioteca guardada em `js/lib/three.min.js`, licença MIT em `js/lib/LICENSE-three.txt`). O desenho 2D antigo
continua como **modo clássico** (botão 🧊/🗺️ na barra de cima; também é usado sozinho se o navegador não tiver WebGL).

### Objetivo visual permanente (dono, 2026-11-06): `referencias/16-META-favela-na-encosta-fim-de-tarde.png`
Favela em encosta vista do alto, colorida e densa, com luz de fim de tarde. Serve para composição, cor, luz e relevo; a arquitetura e a vegetação continuam a ser conferidas em foto real (ficha em `referencias/CATALOGO.md`).

### Meta final (sessão 21 — dono): `referencias/12-META-FINAL-copacabana-santa-marta-centro-corcovado-e-UI.jpg`
Quatro prints de "Metrópole Carioca" no estilo Cities: Skylines, **fiéis à geografia e ao mapa do Rio**:
1. **Praia de Copacabana:** mar azul-esverdeado com ondas e lanchas, areia com gente e barracas, calçadão, Av. Atlântica com
   prédios de 10–15 andares e palmeiras; Pão de Açúcar, Morro da Urca e as ilhas ao fundo.
2. **Favela de perto (Morro Santa Marta / Leme):** casas pintadas de cores fortes (azul, verde, amarelo, laranja) misturadas com
   tijolo, escadarias de concreto tortas com gente, telhas de amianto/zinco, caixas d'água, plantas e árvores entre as casas,
   vista para a baía de Botafogo.
3. **Centro:** arranha-céus, Theatro Municipal (cúpula neoclássica), VLT nos trilhos, porto (Píer Mauá) com navios de cruzeiro.
4. **Vista do Corcovado:** o Cristo de perto, o Maracanã, a serra da Tijuca coberta de mata, a baía e a cidade densa.
**Interface (UI) de referência:** barra no alto à esquerda com nome da cidade, bairro, população, dinheiro, felicidade, hora e
data; "Demandas" (Residencial/Comercial/Industrial) no canto de cima à direita; **minimapa** com alertas (trânsito, energia) no
canto de baixo à esquerda; painel de construção no meio embaixo (zoneamento + ferrovias, parques, serviços, demolir);
**"Service Info"** no canto de baixo à direita (energia, água, esgoto em %, usuários de transporte por semana).

## Visão do jogo (atualizada na sessão 5)

**City builder** isométrico estilo SimCity 3000 / Cities: Skylines, numa favela do Rio de Janeiro,
com **sátira no estilo GTA**. O foco continua a ser CONSTRUIR e GERIR a favela.

> **Prioridade (sessão 4): o CITY BUILDER é o centro do jogo.** Facções, licitações e sátira são camadas
> por cima. Antes de acrescentar mais eventos, garantir que construir, comércio e decoração são bons.
>
> **Sessão 5: o MOTOR ECONÓMICO está fechado** — emprego → renda → nível da casa, com escada social.
> Chuva e desastres só na 0.5.

- **Mecânica central:** a cidade cresce PARA CIMA. Barraco → alvenaria → laje → puxadinho com mais andares.
- **O MOTOR (como residencial/comercial/industrial do SimCity):** lojas, posto, supermercado e transporte
  dão EMPREGOS → os empregos dão RENDA às famílias → renda + serviços (água, comércio, transporte, praças)
  fazem a casa SUBIR de nível sozinha. Se faltar emprego ou serviço, a casa DESCE.
- **Escada social:** a favela cresce para cima; o subúrbio sobe de casa simples a prédio com portaria.
  A família da favela que prospera muda-se para o subúrbio.
- **Transporte = acesso a empregos:** mototáxi no morro, ônibus e van no asfalto. Sem transporte, o morador
  só chega a empregos a 4 quadrados a pé. A maioria trabalha "lá fora" (Zona Sul/Centro), como na Rocinha.
- **Papel do jogador: PREFEITO DO RIO.** Constrói a favela e gere, ao mesmo tempo, os problemas dela.
- **Economia (o "SimCity" carioca):**
  - Onde o SimCity tem **indústria**, aqui há a **economia paralela**: rede de tráfico (pontos de venda)
    e cobranças da milícia aos moradores. Dá muito dinheiro — ao prefeito, só via acordo ("vista grossa"),
    que faz subir o risco de investigação — e pesa nos moradores (satisfação, segurança, comércio).
  - **Economia normal — COMÉRCIO DOS MORADORES (obrigatório, como as zonas comerciais do SimCity):**
    birosca, mercadinho, hortifruti, loja de roupa, loja de celular, carrinho de pipoca na praça
    (e bailes, ainda por fazer). A milícia cobra taxa a estes comércios e os tiroteios fecham-nos.
  - Arrecadação por morador (R$ 3/dia).
  - **Empréstimos do SimCity → LICITAÇÕES:** obra superfaturada = dinheiro rápido no caixa, mas o
    **risco de investigação da PF** sobe. Risco alto demais → operação da PF → **prefeito preso**.
- **Decoração (referência SimCity 3000 / Cities: Skylines):** praças, árvores, bancos, postes e
  pequenos detalhes que dão vida ao mapa (carros estacionados, árvores na calçada, calçadão).
- **Mapa: FAVELA + SUBÚRBIO.** A favela (o morro) é o centro; à volta, um subúrbio carioca plano
  com ruas em grade, casas de telhado com muro e a orla com calçadão.
- **Cidade integrada (sessão 6):** o mapa não é mais um "quadrado flutuando". Em volta da área jogável há
  ARREDORES só de enfeite: a serra (mata atlântica + pedras de granito) atrás do morro e o subúrbio continuando
  dos lados, com névoa ao longe. O mar fica na frente.
- **Plataforma:** o jogo é para **desktop**, mas tem uma **versão de teste no celular** (toque + layout pequeno).
- **Facções: camada POR CIMA do city builder, não o centro.** Inspiração Age of Empires, muito simples:
  influência por zona, expansão para zonas vizinhas, disputas (tiroteios), operações policiais.
- **Tom:** adulto, sátira à GTA. Violência só com **ícones, avisos e efeitos simples**, nunca gráfica.
  Os moradores continuam no centro: são eles que sofrem com tiroteios, cobranças e obras paradas.
- **Recursos:** dinheiro, população, água, satisfação, segurança, risco PF; serviços (escola, polícia, bombeiros, esgoto) desde a 0.5 (luz: futuro).
- **Construções (meta final):** casas, escadaria, comércio (6 tipos), praças e enfeites, quadra, escola,
  posto de saúde, associação de moradores, igreja, espaço para baile.
- **Eventos (meta final):** tiroteios, operações, chuva forte com deslizamento, mutirões, eleições.

### Regras de sátira (obrigatórias)
- **Nada de nomes reais** de facções, políticos, empreiteiras, empresas ou marcas. Tudo **paródia/trocadilho**
  que um carioca reconhece logo (estilo GTA). Listas em `js/satira.js`.
- **Facções nunca** com nomes/siglas reais (CV, TCP, ADA, PCC, "milícia" como nome próprio...).
- **Políticos de paródia:** só satirizar figuras públicas com escândalos de **conhecimento público**
  (prisões, operações, a farra dos guardanapos). Não inventar crimes novos sobre pessoas reais
  identificáveis; evitar políticos em funções sem escândalo público.
- **Clubes de futebol:** nomes reais permitidos (cores, apelidos), **sem escudos** e **sem ligação a facções**.
- **Manchetes:** curtas, com trocadilho, estilo jornal popular carioca (Extra/O Dia), sempre em jornais de paródia.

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

## Mapa (sessão 4, aumentado nas sessões 9 e 15)

- **60 x 60** desde a v0.8 (era 36). O subúrbio antigo (x e y < 36) continua em grade, com ruas prontas.
  **Áreas novas (x ou y ≥ 36) vêm SEM ruas** (pedido do dono): o jogador desenha o bairro. Só existem as estradas antigas,
  tortas (Estrada do Engenho Velho, da Água Grande, do Quitungo), a Avenida Beira-Trem (y = 27, como a Av. Pastor Martin
  Luther King em Vicente de Carvalho), a Avenida do Morro (x = 15 descendo) e a Avenida Beira-Mar (x = 59 e y = 59).
  O subúrbio de verdade não é uma grade (ver os mapas de Inhaúma, Del Castilho, Olaria, Juramento que o dono mandou):
  esquina vira rua diagonal no desenho; o enfeite em volta das áreas novas tem ruas tortas.
- Áreas novas (todas só compráveis se encostarem numa área já comprada): Loteamento Vila Esperança (x 36–47, y < 24: 300 hab.,
  R$ 6.000) · Vila Operária (x < 24, y 36–47: 300, R$ 6.000) · Beira da Linha (x ≥ 36, y 24–35: 400, R$ 7.000) · Margem do Canal
  (x 24–35, y ≥ 36: 400, R$ 7.000) · Jardim Bela Vista (x ≥ 48, y < 24: 500, R$ 9.000) · Recreio da Baía (x < 24, y ≥ 48: 500,
  R$ 9.000) · Orla Nova da Baía (x e y ≥ 36: 700, R$ 14.000). A antiga "Orla Nova" (id `orla`) virou "Encontro do Trem com o Canal".
- Morro = quadrados com x e y < 15 (o mesmo terreno da v0.1, não mudou de lugar).
- **Geografia nova (sessão 9):** linha do trem nas fileiras **y = 25 e 26** (ramal tipo Deodoro: Madureira, Méier),
  com catenária e passagens de nível com cancela; **canal** na coluna **x = 30** (como o Rio Acari / Rio Irajá),
  com pontes nas ruas; orla agora em x = 35 / y = 35.
- **Áreas (como no Cities: Skylines):** Morro e Centro do Bairro (x, y < 24, já é sua) · Beira do Canal (x ≥ 24, y < 24:
  100 moradores, R$ 3.000) · Linha do Trem (x < 24, y ≥ 24: 150, R$ 3.500) · Orla Nova (x, y ≥ 24: 250, R$ 5.000).
- **Ruas novas:** R$ 40 por quadrado, manutenção R$ 0,50/dia, só no subúrbio, encostada numa rua (arrastar faz várias).
  Árvore/banco/poste saem do caminho. Demolir desfaz a rua nova (as ruas originais não).
- **Estação de trem** (🚌 Transporte, libera com 100): encostada no trilho, R$ 2.500, raio 6, 80 vagas lá fora.
- **Vida no mapa:** trem passando, carros/ônibus/caminhões, gente na calçada e na escadaria, moradores com cadeira
  de praia na calçada do subúrbio (Irajá), **pipas** no céu do morro (de dia).
- **Avenida** x = 15 e y = 15 separa favela e subúrbio (é lá que estão os postes com "gato" e para o caveirão).
- **Subúrbio** (`area: 'suburbio'`, `tipo: 'suburbio'`): plano (h = 0), ruas onde `x % 4 === 3` ou `y % 4 === 3`
  (quarteirões de 3 x 3). **Orla** nas bordas x = 23 e y = 23, com calçadão de ondas.
- Subúrbio **não tem facção** (zona = null), tem **água da rede** (não precisa de caixa d'água),
  e a casa nasce de alvenaria (R$ 220). O lote do meio de cada quarteirão precisa de um **beco**
  (a ferramenta Escadaria, que no plano vira beco cimentado).
- Começa com árvores espalhadas e uma praça (17, 17) no subúrbio. Ruas do subúrbio têm meio-fio,
  Fusca e Kombi estacionados e amendoeiras na calçada (só desenho, determinístico).

## Valor do terreno e mapa de calor (sessão 15, v0.8) — molde: "land value" e "info views" do Cities: Skylines

Regra do dono: **quanto mais perto da favela, mais barato de se morar; quanto mais longe, mais valorizado.**

| Fator | Valor |
|---|---|
| Favela | 8 (nunca passa de 35) |
| Subúrbio | 12 + 1,6 por quadrado de distância do morro (até +48) |
| Perto da praia (até 4 quadrados) | até +14 |
| **Orla** (3 quadrados antes da Av. Beira-Mar, sessão 23) | +20 fixo ("Frente para o mar") |
| Praças e árvores | beleza × 1,5 (até +15) |
| Escola / delegacia / cabine / bombeiros / esgoto | +6 / +6 / +2 / +3 / +6 (favela +3) |
| Estação de trem / ônibus ou van / mototáxi | +10 / +4 / +2 |
| Comércio (tipos) / shopping / Largo | +1,5 por tipo (até +8) / +8 / +4 |
| Fumaça da indústria / barulho do trem / tiroteio perto | poluição × 2 (até −20) / −6 / −10 |

Efeitos: **IPTU** no subúrbio = R$ 3 × valor/100 por morador/dia (a favela não paga) · casa do subúrbio e "adiantar" custam
× (0,6 + valor/100) · prédio de 3 andares exige valor 30, prédio com portaria 50 · aluguel barato (< 25): +1 morador/dia;
aluguel caro (≥ 60): só chega gente com satisfação ≥ 60 · família que sai da favela vai para a casa mais barata ·
loja rende × (0,8 + valor/250) · subúrbio sem emprego (< 35%) só enche até a metade.

**Mapa de calor** (🌡️ na barra de cima, tecla M): valor do terreno, satisfação, segurança, emprego, água, esgoto, escola,
polícia, bombeiros, transporte, comércio, poluição. Vermelho = ruim/baixo, verde = bom/alto; nos serviços, verde = chega
e vermelho = construção sem o serviço. No 3D os prédios ficam da cor (como no Cities); no 2D o chão e uma plaquinha.

## Comércio dos moradores (sessão 4)

| Tipo | Custo | Raio | Renda base | R$/cliente | Satisfação | Detalhe |
|---|---|---|---|---|---|---|
| Birosca | 300 | 3 | 10 | 1,0 | +8 | toldo listrado, engradados |
| Mercadinho | 400 | 4 | 15 | 1,2 | +8 | prateleiras, botijões de gás |
| Hortifruti | 250 | 3 | 8 | 0,8 | +5 | caixotes de feira |
| Loja de roupa | 350 | 3 | 10 | 0,9 | +4 | arara na calçada, manequim |
| Loja de celular | 450 | 3 | 12 | 1,1 | +4 | capinhas, placa com celular |
| Pipoca | 120 | 2 | 6 | 0,6 | +6 | **precisa de praça ao lado**; balões |

- **Clientes** = moradores das casas no raio. Se várias lojas **iguais** atendem a mesma casa, dividem
  esse cliente (concorrência — é a "procura" do SimCity, simples).
- **Satisfação:** soma dos bônus dos tipos **diferentes** de loja perto de casa, até **+20** (incentiva variedade).
- **Ligação às facções:** milícia tira 30% da renda (taxa); tiroteio/operação baixam a porta de aço (renda 0, sem bônus).
- Nome de cada loja sorteado da lista `nomes` em `OBRAS` (guardado em `obra.nome`).

## Praças e enfeites (sessão 4)

| Tipo | Custo | Raio | Beleza | Extra |
|---|---|---|---|---|
| Praça | 120 | 2 | +6 | pedra portuguesa, amendoeira, bancos, poste |
| Árvore | 20 | 1 | +2 | amendoeira (65%) ou palmeira |
| Banco | 15 | 1 | +1 | |
| Poste de luz | 30 | 2 | +1 | "Rua iluminada" +3; acende à noite |

Beleza somada até **+10**. Árvore, banco e poste ficam na grama (não cimentam o chão). Dá para arrastar
o mouse para plantar várias árvores/bancos/postes seguidos.

## O motor económico (sessão 5) — em `js/economia.js` e `CONFIG`

1. **Vagas:** cada loja/posto/supermercado/mototáxi/van tem `empregos`. Ônibus e van têm `vagasFora`
   (empregos "lá fora": 40 e 30). Loja fechada (tiroteio/operação) ou sem acesso = 0 vagas.
2. **Trabalhadores:** 60% dos moradores. Distribuição em 3 rodadas: a pé (raio 4) → com transporte (mapa todo)
   → lá fora (casa perto de ônibus/van, ou de mototáxi quando existe ônibus/van no mapa).
3. **Emprego da casa** = empregados / trabalhadores, mínimo 20% (o "bico", trabalho informal).
4. **Renda da família** = empregados × R$ 15 + desempregados × R$ 3 (bico). Na zona da milícia:
   gás caro (−5 a −9%) e van/mototáxi dela (−12%).
5. **Arrecadação da prefeitura** = R$ 2 por morador + 20% da renda das famílias + renda das lojas + IPTU do subúrbio (v0.8).
6. **Nível sustentável:** o nível mais alto cujos requisitos (`exige`) a casa cumpre.
   - Abaixo dele e casa ≥ 80% cheia: 8%/dia de **subir sozinha** (grátis).
   - Acima dele: depois de 5 dias **desce** um nível (sobram moradores → vão embora). Prédios irregulares
     da milícia não descem.
   - O botão "Subir nível" (pago) só adianta até o nível sustentável.
7. **Escada social:** casa da favela de nível ≥ 3 com emprego ≥ 70% → 10%/dia de mandar 2 moradores para
   uma casa do subúrbio com vaga (`estado.mudancasSuburbio`).
8. **Satisfação nova:** transporte perto +4, desemprego (emprego < 35%) −10 (v0.8: era −8), van/mototáxi da Patrulha −3,
   gás da Patrulha −3.

| Favela | Capacidade | Exige |
|---|---|---|
| Barraco | 3 | — |
| Alvenaria | 5 | emprego 20% |
| Laje | 7 | água, emprego 35%, 1 tipo de comércio |
| Puxadinho 2 | 11 | água, emprego 50%, 2 tipos |
| Puxadinho 3 | 15 | água, emprego 65%, 3 tipos, transporte |
| Puxadinho 4 | 19 | água, emprego 80%, 4 tipos, transporte |

| Subúrbio | Capacidade | Custo (adiantar) | Exige | Visual |
|---|---|---|---|---|
| 1 Casa simples | 4 | (constrói R$ 220) | — | telhado de telha, cerquinha |
| 2 Casa com muro e portão | 6 | 300 | emprego 40%, 1 tipo | muro alto, portão de garagem, grade nas janelas |
| 3 Prédio baixo (3 andares) | 14 | 900 | emprego 60%, 2 tipos, transporte | pilotis/garagem, pastilhas, varanda de grade |
| 4 Prédio com portaria (5 andares) | 24 | 1600 | emprego 80%, 3 tipos, transporte, beleza +4 | portaria de vidro, guarita, varandas de vidro verde (Tijuca) |

| Orla (sessão 23) | Capacidade | Custo (adiantar) | Exige | Visual |
|---|---|---|---|---|
| 1 Casarão de frente para o mar | 5 | (constrói) | — | sobrado do subúrbio |
| 2 Prédio art déco (4 andares) | 16 | 1200 | emprego 45%, 1 tipo, transporte, esgoto | quina arredondada (Copacabana) |
| 3 Prédio da orla (8 andares) | 30 | 2600 | emprego 65%, 2 tipos, transporte, esgoto, escola, beleza +2, valor 60 | varandas corridas, pilotis |
| 4 Edifício de frente para o mar (12 andares) | 44 | 4500 | emprego 80%, 3 tipos, transporte, beleza +4, esgoto, escola, polícia, valor 75 | o "paredão" da Av. Atlântica |

### Comércio por escala (liberado pela população máxima já alcançada — `estado.popMaxima`)

| Onde | Loja | Libera com | Empregos | Detalhe |
|---|---|---|---|---|
| qualquer | birosca, mercadinho, hortifruti, roupa, celular, pipoca | 0 | 1–6 | (sessão 4) |
| favela | padaria | 20 | 4 | pães na vitrine |
| favela | salão/barbearia | 30 | 3 | poste de barbeiro |
| favela | açougue | 40 | 3 | azulejo, carne pendurada |
| favela | depósito de gás | 50 | 3 | botijões; **proibido na zona da milícia** (monopólio dela) |
| favela | depósito de bebidas | 60 | 4 | engradados |
| favela | oficina de moto | 80 | 4 | +50% renda com mototáxi perto |
| asfalto (encostado numa rua) | lanchonete | 60 | 5 | balcão e banquinhos |
| asfalto | farmácia | 100 | 5 | cruz verde |
| asfalto | posto de gasolina | 150 | 8 | +50% com mototáxi perto; conveniência |
| subúrbio | supermercado | 200 | 15 | raio 6, carrinhos, vagas pintadas |

### Transporte

| Tipo | Onde | Libera | Raio | Empregos | Vagas lá fora |
|---|---|---|---|---|---|
| Ponto de mototáxi | favela | 0 | 3 | 8 | (leva ao ônibus/van se existir) |
| Ponto de ônibus | asfalto | 0 | 3 | 0 | 30 (v0.8: era 40; custo R$ 300, manutenção R$ 3/dia) |
| Ponto de van | asfalto | 50 | 4 | 4 | 25 (v0.8: era 30; custo R$ 450, manutenção R$ 3/dia) |

Na zona da milícia, van e mototáxi são dela (tarifa: renda −12%, satisfação −3).

### Indicador de PROCURA (painel à esquerda, como o RCI do SimCity)
Barras de 0 a 100% — alto = falta: 🏠 Moradia (casas lotadas / vagas sobrando), 💼 Emprego (desemprego),
🛒 Comércio (casas com menos de 2 tipos perto), 🚌 Transporte (casas sem ponto perto). Mostra "Falta mais: ...".

### Barra de ferramentas (sessão 5)
Olhar (1), Escadaria (2 — desde a sessão 9 é o grupo 🪜 Vias: Escadaria e Rua), Moradia (3), Caixa d'água (4), 🛒 Comércio (5, 13 opções num painel que rola por dentro — ver "Menus com muitas opções" no `docs/HANDOFF_CODEX.md`),
🛣️ Asfalto (6), 🚌 Transporte (7), 🌳 Praças (8), Subir nível (9), Demolir (0).
Opções ainda bloqueadas aparecem cinzentas com 🔒 e o número de moradores.
Sessão 8: + 🏛️ Serviços (P) e 🏭 Indústria (I).

## Polos comerciais (sessão 8, v0.4.3)

| Tipo | Onde | Libera | Custo | Raio | Empregos | Efeito |
|---|---|---|---|---|---|---|
| Largo comercial | favela | 60 | 600 | 3 | 10 | lojas no raio rendem **+40%** (`t.polo`); barracas de lona e bandeirinhas (Largo do Boiadeiro) |
| Shopping | subúrbio | 250 | 4000 | 8 | 40 | bônus +10; lojinhas a até 4 quadrados (menos supermercado) **−25%** (`t.shoppingPerto`) |

Nomes de paródia: Cariocão Shopping (Carioca Shopping, Vila da Penha), Nortão Shopping (NorteShopping), Madureirão Shopping.

## Serviços públicos e indústria (sessão 8, v0.5) — moldes do Cities: Skylines

Botões novos: **🏛️ Serviços (tecla P)** e **🏭 Indústria (tecla I)**. Todo serviço tem `manutencao` (R$/dia) e empregos.
**v0.8: a manutenção dos serviços dobrou** (escola 12, CIEP 24, cabine 8, DP 20, bombeiros 20, ETE 24, elevatória 6) — a tabela
abaixo mostra os números antigos.
Serviço só funciona com acesso, sem fogo e fora de tiroteio/operação (`t.servicoAtivo`, em `calcularServicos`).

| Tipo | Onde | Libera | Custo | Raio | Manut. | Efeito |
|---|---|---|---|---|---|---|
| Escola municipal | qualquer | 20 | 700 | 4 | 6 | `t.escola` (+5 satisfação); **fecha em tiroteio** (notícia "aulas suspensas") |
| CIEP | beira de rua | 120 | 1800 | 7 | 12 | escola integral, +7 (arcos de concreto pré-moldado) |
| Cabine da PM | favela | 40 | 400 | 3 | 4 | segurança +15, satisfação −2 ("abordagem"), facção da zona perde 1,5/dia de influência (até 2 cabines); influência 0 → zona neutra |
| Delegacia (DP) | beira de rua | 60 | 1400 | 6 | 10 | segurança +20, +3 "Policiamento" (estilo Delegacia Legal: aço e vidro) |
| Quartel de bombeiros | beira de rua | 50 | 1500 | 7 | 10 | `t.bombeiro`: incêndio apagado sem perdas |
| Estação de esgoto (ETE) | subúrbio | 0 | 1500 | 4 | 12 | `t.esgoto`; liga as elevatórias (Companhia Sedenta de Águas) |
| Elevatória de esgoto | qualquer | 0 | 300 | 4 | 3 | `t.esgoto`, **só com ETE no mapa** |
| Galpão de logística | subúrbio, beira de rua | 80 | 1200 | 2 | — | 20 empregos, imposto R$ 25/dia, poluição −4 |
| Fábrica | subúrbio, beira de rua | 150 | 2500 | 3 | — | 35 empregos, imposto R$ 50/dia, poluição −8 (chaminé) |

- **Esgoto:** obrigatório no **subúrbio** (nível 2+; sem esgoto: satisfação −5). Na **favela não** (vala negra), mas com esgoto: +5.
- **Requisitos novos:** favela puxadinho 3 e 4 → escola. Subúrbio: nível 2 → esgoto; 3 → esgoto + escola; 4 → esgoto + escola + polícia.
- **Indústria** precisa de esgoto para funcionar (`localFuncionando`); poluição somada até −10 nas casas do raio.
- **Segurança da casa** (`segurancaDaCasa`) = segurança da zona (ou 70 no subúrbio) + polícia perto.
- **Incêndios** (`incendios`, 1x/dia): chance = nº de construções × 0,3% (máx. 20%); barraco pesa 3, casa do morro 2,
  fábrica 2. Com bombeiro: só susto (fogo 1 dia). Sem: casa desce 1 nível e perde 2 moradores; loja/indústria fecha 2 dias.
- **Procura:** 5ª barra 🏛️ Serviços (casas sem escola, sem bombeiro e, no subúrbio, sem esgoto).
- **Objetivos novos** (antes de "Bata uma laje"): construa uma estação de esgoto (R$ 500) e uma escola (R$ 300).

## Facções (fictícias) — só 3

| Id | Nome | Sigla | Cor | Inspiração (só para nós, nunca no jogo) | Tipo |
|---|---|---|---|---|---|
| `rubra` | Frente Rubra | FR | vermelho `#c62828` | CV | tráfico |
| `mar` | Tropa do Mar | TDM | azul `#1e5bb8` | ADA | tráfico |
| `patrulha` | Patrulha do Bairro | PDB | verde-oliva `#6b7a3a` | milícia | milícia |

**Efeitos por tipo** (`EFEITOS_FACCAO`):
- **Tráfico** (pontos de venda): satisfação −8, segurança −30.
- **Milícia** (cobranças): satisfação −12, segurança −10, renda das biroscas −30% (taxa sobre comércio),
  **obras +25%** ("taxa de obra") e **sobe andares sem licença** sozinha (3%/dia por casa, nível 1→4; marca `obra.irregular`).

**Zonas** (6): Grota + Pedreira = FR · Pé do Morro + Vila Nova = TDM · Valão + Mirante = PDB.
Zonas podem ficar **neutras** quando uma operação zera a influência.

**IA das facções (versão mais simples que funciona):**
1. Influência do dono sobe +2/dia (+2 extra se o prefeito tem acordo nessa zona), até 100.
2. Força da facção = soma das zonas (influência × gente na zona) + 0,5.
3. Depois de 6 dias sem guerra, 15%/dia de começar um **tiroteio**: atacante sorteado pela força,
   alvo = zona vizinha mais fraca (com um pouco de sorte). Dura 3 dias.
4. Durante o tiroteio: satisfação −25, biroscas fechadas (porta de aço), segurança cai → famílias vão embora.
5. Resultado: chance 15–85% conforme força × defesa. Ganhou → zona muda de dono (influência 40, acordo cai).
6. 50% de chance de **operação policial** depois (2 dias, tudo fechado, influência −35; se zerar → neutra).

**Ações do prefeito numa zona** (painel ao clicar num quadrado):
- 🤝 **Fazer vista grossa** (acordo): +R$ (20 + 2 × moradores da zona)/dia, risco PF +0,8%/dia, facção cresce mais rápido.
- 🚓 **Pedir operação ao governador**: R$ 400, enfraquece a facção, fecha a zona 2 dias, cancela acordo.

## Prefeitura: licitações e risco PF

- 3 ofertas a cada 7 dias: obra + empreiteira de paródia + valor (R$ 1.000–5.000) + superfaturamento (30–300%).
  Risco = valor/300 + superfaturamento/20. Assinar: dinheiro entra na hora; dias depois sai notícia da "obra fantasma".
- **Risco PF** (0–100%): baixa 0,5/dia. Avisos no jornal aos 25/50/75%.
  Chance de prisão por dia = (risco − 40)² / 6000 → 0% até 40, ~15% a 70, ~60% a 100.
- **Advogado do Leblon**: R$ 800, −15% de risco.
- **Preso:** jogo pausa, manchete da operação. Escolha: **o vice assume** (metade do caixa, risco 10%,
  acordos cancelados, `mandato++`) ou jogo novo.

## Sátira: nomes usados (em `js/satira.js`)

- **Jornais:** O Extrato (Extra), O Dilema (O Dia), G-Zero Rio (G1), Recorde Rio (Record).
- **Empreiteiras:** Odebrecha Engenharia, Andaime Gutierrez, OAZ Obras Aditivas, Queijo Galvão, Carioca Engenhosa, Delta Contrações.
- **Marcas:** Guaravida, Biscoito Glóbulo, Mate Leitão, Supermercado Guanabarato, Companhia Sedenta de Águas (CEDAE),
  Laite Energia (Light), SuperVaga (SuperVia), BRTalvez (BRT), Rede Glóbulo.
- **Políticos:** Governador Pezudo, ex-governador Sérgio Cabrão, deputado Picciotto.
- **Operações PF:** Lava-Laje, Puxadinho, Ferro de Espera, Caixa d'Água, Boca de Bueiro, Telha de Amianto...

## Referências reais (pesquisa da sessão 3)

- **Cobranças da milícia:** "taxa de segurança", gatonet (TV/internet clandestina), botijão de gás, vans,
  água, aluguel; a milícia lucra com a expansão imobiliária (mais moradores = mais taxas).
  Fontes: [CartaCapital](https://www.cartacapital.com.br/sociedade/entenda-como-e-a-exploracao-imobiliaria-da-milicia-apontada-como-motivacao-para-o-assassinato-de-marielle/),
  [SíndicoNet](https://www.sindiconet.com.br/informese/condominios-populares-sao-dominados-pela-milicia-no-rj-noticias-seguranca).
- **Muzema (2019):** prédios irregulares atribuídos à milícia desabaram, 24 mortos → mecânica "Patrulha sobe andar sem licença"
  (e, na 0.3, risco de desabamento). Fonte: [Agência Brasil](https://agenciabrasil.ebc.com.br/geral/noticia/2019-05/policia-prende-envolvido-no-desabamento-de-predio-na-muzema).
- **Obras e corrupção:** Operação Calicute (2016) — obras do PAC Favelas, Arco Metropolitano e reforma do Maracanã;
  Operação Boca de Lobo (2018) — governador preso no cargo. Fontes: [Wikipedia – Calicute](https://pt.wikipedia.org/wiki/Opera%C3%A7%C3%A3o_Calicute),
  [Wikipedia – Pezão](https://en.wikipedia.org/wiki/Luiz_Fernando_Pez%C3%A3o).
- **"QG da propina" (2020):** prefeito do Rio preso de madrugada; empresas pagavam para fechar contratos e receber.
  Fonte: [CartaCapital](https://www.cartacapital.com.br/politica/crivella-e-preso-em-operacao-que-investiga-qg-da-propina-no-rio/).
- **Jornal Extra:** famoso pelas capas criativas e manchetes com trocadilho. Fonte: [Wikipedia – Extra](https://en.wikipedia.org/wiki/Extra_(newspaper)).

### Pesquisa da sessão 9 (geografia do subúrbio)
- **Trem:** o ramal Deodoro da SuperVia (19 estações, intervalo de 6 a 8 min) passa por Méier, Engenho de Dentro, Cascadura,
  Madureira... Fontes: [Wikipedia – Deodoro Line](https://en.wikipedia.org/wiki/Deodoro_Line), [SuperVia – Madureira](https://www.supervia.com.br/sua-viagem-e-servicos/conheca-as-estacoes/madureira/?id_branch=deodoro).
- **Canais:** o Rio Acari corta Marechal Hermes, Guadalupe, Pavuna, Coelho Neto, Acari, Irajá; obras contra enchente.
  Fontes: [Wikipedia – Rio Acari](https://en.wikipedia.org/wiki/Acari_River_(Rio_de_Janeiro)), [Rio-Águas – Rio Acari](https://fundacaorioaguas.prefeitura.rio/noticias/um-novo-rio-acari-livre-de-enchentes/).
- **Pipas na laje:** uma das brincadeiras mais antigas da favela; na Rocinha se solta pipa das lajes porque as ruas são estreitas.
  Fontes: [ArchDaily – Pipasgrafia](https://www.archdaily.com/pt/957146/pipasgrafia-cartografia-afetiva-mapeia-soltura-de-pipas-no-rio-de-janeiro),
  [RioOnWatch – Festival de Pipa do Turano](https://rioonwatch.org.br/?p=65524), [Voz das Comunidades – pipa](https://vozdascomunidades.com.br/favelas/pipa-na-favela-perigos-em-meio-a-diversao/).
- **Irajá e Bangu:** casas com puxadinho de comércio, vizinhos com cadeira na calçada no fim de semana, botecos de esquina;
  Bangu nasceu com a vila operária da fábrica e tem ruas compridas com comércio misturado às casas.
  Fontes: [QuintoAndar – Irajá](https://www.quintoandar.com.br/regioes-atendidas/iraja-rio-de-janeiro-rj-brasil-xplwty1jdv),
  [Mackenzie – moradia e trabalho](https://editorarevistas.mackenzie.br/index.php/cpgau/article/download/arquitetura.moradia.trabalho.cadernos.pos.au.2020.2/10895),
  [Wikipedia – Bangu](https://pt.wikipedia.org/wiki/Bangu).

### Pesquisa da sessão 8 (serviços, polos, indústria)
- **CIEP:** escolas de horário integral dos anos 1980–90 (Darcy Ribeiro), projeto de Niemeyer com peças de concreto
  pré-moldado; capacidade ~1.000 alunos. Fontes: [Agência Brasil – 40 anos dos Cieps](https://agenciabrasil.ebc.com.br/educacao/noticia/2025-06/com-40-anos-modelo-dos-cieps-inspira-politicas-publicas),
  [A Terra é Redonda – Cieps](https://aterraeredonda.com.br/cieps-40-anos/).
- **Tiroteio fecha escolas:** no Morro do Juramento (Vicente de Carvalho), tiroteios suspendem aulas em várias escolas e fecham estações
  do metrô. Fontes: [Voz das Comunidades – Juramento](https://vozdascomunidades.com.br/casos-de-policia/morro-do-juramento-enfrenta-constantes-tiroteios-que-afetam-servicos-essenciais-e-a-rotina-dos-moradores/),
  [Tempo Real RJ](https://temporealrj.com/tiroteio-durante-guerra-entre-faccoes-afeta-escolas-e-deixa-ferido-no-morro-do-juramento/).
- **Saneamento na favela:** esgoto a céu aberto (vala negra) é comum; a Serrinha (Madureira) sofre com falta de saneamento.
  Fontes: [RioOnWatch – Serrinha](https://rioonwatch.org.br/?p=46244), [Agência Brasil – racismo ambiental](https://agenciabrasil.ebc.com.br/geral/noticia/2024-08/rio-falta-de-saneamento-em-favelas-confirma-racismo-ambiental),
  [Voz das Comunidades – saneamento](https://vozdascomunidades.com.br/destaques/eleicoes-2026-o-que-os-candidatos-a-governador-pensam-sobre-saneamento-basico-para-as-favelas-do-rj/).
- **Delegacia Legal:** programa estadual (1999) de delegacias novas com estrutura metálica e informatizadas.
  Fonte: [Programa Delegacia Legal](https://habitat.aq.upm.es/dubai/06/bp0925.html).
- **Shopping no subúrbio:** Carioca Shopping (Vila da Penha, 2001) foi feito no terreno da antiga fábrica Standard Elétrica;
  Madureira Shopping (1989); NorteShopping (1986). Fontes: [Sindilojas – Carioca Shopping 25 anos](https://sindilojas.rio/2026/05/15/carioca-shopping-completa-25-anos-acompanhando-as-transformacoes-da-zona-norte-carioca/),
  [Wikipedia – Norte Shopping](https://en.wikipedia.org/wiki/Norte_Shopping).
- **Indústria do subúrbio:** Fábrica de Tecidos Bangu (1889–2004) criou o bairro; hoje é o Bangu Shopping. Galpões da Avenida Brasil.
  Fontes: [Wikipedia – Fábrica Bangu](https://pt.wikipedia.org/wiki/F%C3%A1brica_de_Tecidos_Bangu), [MultiRio – Bangu](https://multi.rio/index.php/noticias/653-bangu-o-centro-geografico-do-rio-de-janeiro).

### Pesquisa da sessão 5 (economia)
- **Rocinha:** ~2.000 mototáxis, cada um ~60 passageiros/dia; muitos moradores trabalham na Zona Sul e descem
  de mototáxi para pegar ônibus. Fontes: [LatinAmerican Post](https://latinamericanpost.com/life/in-brazil-mototaxis-climb-where-rio-transit-cannot-reach-rocinha/),
  [RioOnWatch – Estrada da Gávea](https://rioonwatch.org.br/?p=33599), [data_labe – Profissão mototaxista](https://datalabe.org/profissao-mototaxista/).
- **Comércio:** Rocinha Empreende vai mapear ~2.000 negócios; comércio e oficinas de moto movimentam a economia.
  Fontes: [Fala Roça – Rocinha Empreende](https://falaroca.com/rocinha-empreende-vai-mapear-negocios-e-impulsionar-a-economia-ate-2027/),
  [Fala Roça – motos](https://falaroca.com/comercio-de-motos-e-servicos-automotivos-na-rocinha-movimenta-a-economia-da-favela/).
- **Largo/Feira do Boiadeiro** (para a 0.4.1): +150 barracas fixas, produtos nordestinos.
  Fonte: [Dicionário de Favelas – Feira do Boiadeiro](https://wikifavelas.com.br/index.php/Feira_do_Boiadeiro_(Rocinha)).
- **Gás da milícia:** botijão até ~30% mais caro em áreas dominadas (R$ 130–146 contra ~R$ 90–100 fora).
  Fontes: [Terra](https://www.terra.com.br/noticias/brasil/aqui-quem-manda-no-preco-do-gas-nao-e-a-petrobras-como-milicia-e-trafico-controlam-venda-de-botijao-em-comunidades-do-rj,b029988c81568f427aa5457ef9ec6771va3n0rdh.html),
  [Metrópoles](https://www.metropoles.com/colunas/mirelle-pinheiro/gas-internet-e-medo-conheca-o-imperio-das-milicias-no-rio-de-janeiro).
- **Subúrbio:** Vila Valqueire ("Ipanema do subúrbio"): prédios baixos de até 4 andares, casas modernas,
  ruas arborizadas, pracinhas; Vila da Penha: casas e prédios de até 5 andares.
  Fontes: [Diário do Rio](https://diariodorio.com/com-jeito-de-zona-sul-vila-valqueire-tem-imoveis-acima-de-r-1-milhao/),
  [MultiRio](https://multi.rio/index.php/noticias/611-valqueire-a-ipanema-suburbana), [Wikipedia – Vila da Penha](https://en.wikipedia.org/wiki/Vila_da_Penha).

## Clubes do Rio (só visual)

Flamengo (rubro-negro), Fluminense (tricolor), Vasco (faixa diagonal), Botafogo (alvinegro):
bandeira na laje, muro pintado, camisa no estendal, pixação (MENGÃO, CRF 1895, FFC 1902, CRVG 1898, BFR 1904...).
Nunca escudos. Torcida sorteada pela semente da casa (`clubeDaCasa(o)`), **independente da facção**.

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

## Roadmap

### ✅ 0.1 — Base jogável
Grade isométrica do morro, escadaria, barraco, caixa d'água, birosca, subir andar até 4, dia/noite, objetivos, save.

### ✅ 0.2 — Prefeito, facções e licitações (feito na sessão 3)
3 facções + IA de território, tiroteios, operações, acordos, licitações, risco PF, prisão/vice, jornal satírico, clubes.

### ✅ 0.3 — City builder: comércio, praças e subúrbio (feito na sessão 4)
6 tipos de comércio com clientes e concorrência, praça/árvore/banco/poste, mapa 24x24 com subúrbio,
barra de ferramentas por grupos, detalhes de rua (carros, calçadas, árvores).

### ✅ 0.4 — Economia e escada social (feito na sessão 5)
Motor emprego → renda → nível (sobe e desce), escada social do subúrbio (4 níveis com prédios),
transporte (mototáxi, ônibus, van) com vagas lá fora, 10 comércios novos liberados pela população,
gás e transporte da milícia, indicador de procura, famílias da favela que se mudam para o subúrbio.

### ✅ 0.4.1 — Cidade integrada e versão de teste no celular (feito na sessão 6)
Serra e subúrbio de enfeite em volta, costa em enseada, névoa ao longe; toque, pinça e layout de celular.

### ✅ 0.4.2 — Visual estilo Cities: Skylines (feito na sessão 7)
Fundo preso ao mapa, terreno em rampa com luz e sombra, lotes planos com muro de arrimo, escadaria seguindo a encosta,
grade só ao construir, serra ao longe com névoa.

### ✅ 0.4.3 — Polos comerciais (feito na sessão 8)
Largo comercial e shopping. Trânsito andando nas ruas.

### ✅ 0.5 — Serviços públicos essenciais e indústria (feito na sessão 8)
Escola, CIEP, cabine da PM, delegacia, bombeiros, ETE e elevatória; galpão e fábrica; incêndios; esgoto obrigatório
no subúrbio. Referências: Extra, Voz das Comunidades, RioOnWatch, Agência Brasil (ver "Pesquisa da sessão 8").

### ✅ 0.6 — Cidade maior e viva (feito na sessão 9)
Mapa 36x36, linha do trem com estação, canal com pontes, compra de áreas, ruas novas, trem/pedestres/pipas.

### ✅ 0.6.1 — Visual moderno (feito na sessão 10)
Texturas, luz e sombra, janelas com reflexo, cidade de enfeite densa, Cristo e baía no fundo.

### ✅ 0.7 — Jogo em 3D (feito na sessão 11)
Motor three.js, prédios e terreno 3D, sol e sombras, paisagem do Rio ao fundo, trânsito e trem 3D, modo clássico.

### ✅ 0.7.1 — 3D mais perto do print (feito na sessão 12)
Favela encaixada e amontoada, morro suave, paisagem com favela ao longe, luz de cinema, passarela da estação.

### ✅ 0.7.2 — Polir o 3D (feito na sessão 13)
Dia mais lento, escadarias com curvas, muro do trem, prédios de conjunto e sobrados com varanda, motos, fumaça e fogo 3D.

### ✅ 0.7.3 — Fiação e gente nas escadarias (feito na sessão 14)
Postes com fios caídos, fios para as casas e o "gato" (rua e morro); gente subindo e descendo as escadarias em 3D.

### ✅ 0.8 — Valor do terreno, mapa de calor, mapa maior e afinação (feito na sessão 15)
Perto da favela barato / longe valorizado (IPTU, custo, prédio com portaria só em terreno 50+), mapa de calor com 12 modos,
mapa 60x60 com 7 áreas novas sem ruas, ruas diagonais, estradas antigas tortas, economia afinada com robô.

### ✅ 0.8.1 — Polish visual da favela (feito na sessão 17)
Casas coladas, becos estreitos, sem grama no meio da favela, tijolo e telha realistas, subúrbio mais denso e arborizado.

### ✅ 0.8.2 — Clubes, vida no subúrbio e carros (feito na sessão 18)

### ✅ 0.8.3 — Evolução visual do 3D (sessões 19–20)
Qualidade dos gráficos, atmosfera e luz de cinema, SSAO, cidade e favelas até o horizonte, mata atlântica, câmera do horizonte.

### ✅ 0.8.4 — Favela no morro, não subúrbio (sessão 21)

### ✅ 0.8.5 — Favela de perto estilo Santa Marta (sessão 21)

### ✅ 0.8.6 — Lapidar gráficos + modo "Testar tudo" (sessão 22)

### ✅ 0.8.7 — Canal sob a rua (laje + corrimão azul) e passarela da estação ligada à calçada (sessão 23)

### Rumo à meta final (ordem do dono, sessão 22: 1º gráficos, 2º mar e praia)
- ~~**Monumentos construíveis:** Maracanã e Cristo Redentor~~ (feitos na sessão 23: tecla K). Próximos landmarks possíveis:
  Pão de Açúcar com bondinho, Maracanãzinho, Theatro Municipal, Arcos da Lapa, Igreja da Penha (Zona Norte!), Madureira (Parque).
- **Mar e praia de verdade** (2ª escolha do dono): água com ondas e cor de praia, areia com gente e barracas, lanchas e navios.
- ~~Favela de perto estilo Santa Marta~~ (feito na 0.8.5). Ainda dá para ir além: escadarias tortas com corrimão e mais gente,
  fios mais emaranhados, varandinhas com grade, casas mais estreitas e altas no topo do morro.
- **Interface estilo Cities:** minimapa com alertas, painel "Serviços" (água/esgoto/luz em %), demandas no canto, barra da cidade.
- **Geografia fiel / Metrópole Carioca:** paisagem ao longe no lugar certo (Cristo e serra da Tijuca, Maracanã, baía) e, depois,
  bairros novos jogáveis (orla de Copacabana/Leme, Centro com porto e VLT).

### Outras ideias (escolher com o dono)
- **Lapidar mais:** casas de longe com 3–4 formas (laje com puxadinho, telhado, prédio) em vez de só caixas; mata de longe mais
  densa e contínua; gente e Kombi no beco. (Granito, capim e bananeiras: feitos na 0.8.6.)
- Gente com braços/pernas (hoje são caixinhas), mototáxi subindo o morro, ônibus parando no ponto.
- Afinar a economia depois de o dono jogar a 0.8 (o robô não substitui um jogador).
- **Separar o núcleo da tela** (regras de arquitetura): eventos no lugar de `avisar`/`transito = null`/`window.recalcular`,
  guarda-save trocável, `chaoDeGrama` e `formatarDinheiro` no núcleo. Sem mudar nada que o jogador vê.
- Ruas com curva de verdade (raio maior que a esquina diagonal) e rotatória; becos no subúrbio novo.
- Mototáxi subindo o morro e ônibus parando no ponto (3D). Carros nas diagonais também no desenho clássico.
- Capacidade das escolas (vagas de alunos) e posto de saúde/UPA.

### 0.9 — Chuva, encostas e baile
- **Canal transborda** na chuva forte (enchente no subúrbio, como no Rio Acari).
- **Chuva forte** (céu escuro, chuva animada) com risco de **deslizamento** em encostas íngremes sem proteção.
- **Muro de contenção** (protege tiles vizinhos) — boa licitação "de verdade" (que a empreiteira pode não entregar).
- **Prédios irregulares da milícia** (`obra.irregular`) com risco de **desabamento** (referência Muzema).
- **Espaço do baile**: economia normal no fim de semana (renda + satisfação), mas pode atrair operação.
- **Mutirão**: moradores constroem/consertam algo de graça.

### Ideias de city builder para a seguir (escolher com o dono)
- **Construções novas sempre em moldes do Cities: Skylines**, mas pesquisadas nas fontes do Rio
  (Fala Roça, Voz das Comunidades, Maré de Notícias, RioOnWatch, Extra) para ficar fiel ao subúrbio e às favelas.
- Mapa de calor (satisfação, segurança, emprego, comércio) como no Cities: Skylines.
- Mais enfeites: canteiro de flores, orelhão, bica d'água, quadra de pelada, grafite em muro.

### 0.10 — Luz e taxas
- **Luz:** postes/transformador da Laite Energia; sem luz → gato (risco de incêndio).
- (Saneamento/esgoto passou para a 0.5.)
- Cobranças da milícia detalhadas (gatonet, "segurança") como linhas separadas no painel.

### 0.11 — Vida comunitária e eleições
- Quadra, posto de saúde, associação de moradores, igreja (escola passou para a 0.5).
- A escola fecha durante tiroteios.
- **Eleição a cada X dias:** satisfação + manchetes decidem se o prefeito continua. Milícia pode "apoiar campanha".
- Remoções (sátira às remoções para obras olímpicas)? Discutir com o dono antes.

### 1.0 — Gente no mapa e polimento
- (Feito na 0.6: moradores nas escadarias e calçadas, trem, pipas.) Falta: mototáxi subindo o morro, caveirão na escadaria.
- Sons simples (gerados no navegador, sem arquivos).
- Becos estreitos, puxadinhos que avançam por cima do beco. Mapa maior ou morros diferentes.
