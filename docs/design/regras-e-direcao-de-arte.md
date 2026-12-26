# Regras do dono, referência, arquitetura e direção de arte

> Conteúdo movido do CLAUDE.md (18/12/2026) sem alterações de texto, para o CLAUDE.md ficar enxuto. Resumo das regras vivas: [`CLAUDE.md`](../../CLAUDE.md).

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


### Regras de sátira (obrigatórias)
- **Nada de nomes reais** de facções, políticos, empreiteiras, empresas ou marcas. Tudo **paródia/trocadilho**
  que um carioca reconhece logo (estilo GTA). Listas em `js/satira.js`.
- **Facções nunca** com nomes/siglas reais (CV, TCP, ADA, PCC, "milícia" como nome próprio...).
- **Políticos de paródia:** só satirizar figuras públicas com escândalos de **conhecimento público**
  (prisões, operações, a farra dos guardanapos). Não inventar crimes novos sobre pessoas reais
  identificáveis; evitar políticos em funções sem escândalo público.
- **Clubes de futebol:** nomes reais permitidos (cores, apelidos), **sem escudos** e **sem ligação a facções**.
- **Manchetes:** curtas, com trocadilho, estilo jornal popular carioca (Extra/O Dia), sempre em jornais de paródia.

