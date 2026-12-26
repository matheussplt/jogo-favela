# Handoff para o Codex — Morro Acima

## Nuvem — 26/12/2026: marcos dos bairros da Zona Norte (branch `claude/bairros-zona-norte`)

Quatro monumentos novos, modelados no Blender por fotos reais (`referencias/bairros/`): **Igreja da Penha** (3 × 3, com a pedra, a escadaria e o bondinho),
**Mercadão do Madureirão** (3 × 3), **Igreja antiga de Irajá** e **Capela da Pedra** (1 lote). Também: mureta de cobogó no canal (`muretaDoCanal3d`) e Kombi verde e branca.
- Receita: `ferramentas/blender/marcos/kit_marcos.py` + um script por marco → `python3 ferramentas/glb/embutir_marcos.py nome` → `js/marcos-dados.js` → `js/marcos3d.js`.
- Regras: só entradas novas em `OBRAS` (`js/config.js`); `semRua`, `orgulho`, `do`, `icone` e `inauguracao` substituem os casos especiais do Cristo e do Maracanã no núcleo.
  Sem construir os marcos, 60 dias dão os mesmos números da `main`. "Testar tudo" já traz os quatro.
- 2ª leva: **Parque Madureira** (monumento 3 × 3), **Estação do BRTalvez** (1 lote) e **Estação de metrô** de Irajá (3 × 3), as duas em Transporte e mais caras por vaga
  do que o ônibus e o trem; **sobrados antigos de Madureira** (`SOBRADOS_ANTIGOS`, `sobradoAntigo3d`) no lugar de algumas casas de nível 2 ou mais (só desenho; no mapa real
  usa `nomeDoBairroRio` e são muito mais comuns em Madureira e Vaz Lobo). Peças soltas prontas para o mapa: `semaforo` e `antenas_morro` (`pecasDoMarco3d(nome)`).
- `deepseek.py --sem-pensar`: para código longo; sem isso o modelo gastava os tokens todos a pensar e devolvia vazio.

## Nuvem — 26/12/2026: a versão de testes passa para o jogo principal (PR #44)

O dono aprovou ("pode acrescentar tudo no jogo principal, houve melhor estética significativa"; sobre o Modo Desafio: "sim, quero"). Entram na `main`: loop de
arte (#39), prédios Blender (#42), barra V4 (#41), texturas CC0, comércio/serviços da Zona Norte, orla nobre, ruas de comércio e a escolha Modo Tranquilo /
Modo Desafio (#38). **Padrão = Tranquilo**, com a economia de antes: com a mesma semente de sorte, 60 dias dão os mesmos números da `main` anterior.
Os PRs #38, #39, #41 e #42 ficam incorporados por este (podem ser fechados). Trabalho novo parte da `main`.

## Nuvem — 24/12/2026: comércio, escolas e bombeiros da Zona Norte (branch `claude/artefacto-dezembro`)

Junta o PR #42 (arte + Blender), o PR #41 (barra V4) e o PR #38 (Tranquilo/Desafio); acrescenta texturas CC0 do Poly Haven e `js/comercio3d.js`
(lojas, escolas, CIEP e quartel; só desenho). Interruptores: `TEXTURAS_CC0_ATIVAS`, `COMERCIO_ZONA_NORTE`. Fotos: `testes/comercio.js`.
Referências e o que falta conferir em `referencias/CATALOGO.md`.
2ª parte (mesmo dia): supermercado, shopping, delegacia e posto novos; **parte nobre** (`predioNobre3d`, `casaraoNobre3d`, `ORLA_NOBRE`) no lado y = 59 da orla,
com calçadão de Ipanema. Delegacia, quartel, CIEP, shopping, supermercado e orla foram depois corrigidos por foto real (ver o catálogo). `prepararModoTeste` (só o "Testar tudo") ganhou a rua de trás em y = 55 e os prédios já prontos; economia do jogo normal intacta.
3ª parte: **ruas de comércio de Madureira e do Méier**: painéis gigantes no 2º andar (`painelFachada3d`, `PAINEL_GIGANTE`) e camelôs/fregueses instanciados
(`geosCamelo3d` + `montarVidaDoSuburbio3d`). Peso: +9 chamadas de desenho por vista. No three r149, malhas instanciadas com e sem cor não podem dividir o mesmo material.

## Dell — 20/11/2026: DeepSeek + Blender, protótipo de mercearia

O estado recente da arte está em `arte/loop-grafico` @ `708d470` (ciclo 09; PR #39 em rascunho), ainda fora da `main`. Na branch `codex/deepseek-blender-loop` (PR #42), a mercearia e três prédios Blender para a transição urbana da missão V3 foram integrados no desenho do jogo e comparados na câmara real. Resultado, testes e limites em [`arte/BLENDER_LOOP_2026-11-20.md`](arte/BLENDER_LOOP_2026-11-20.md). A API DeepSeek funciona para pedidos curtos; pedidos de script completo devolveram resposta vazia. O link jogável não foi publicado.
## DeepSeek — 15/11/2026: UI V4, redesign da barra de construção (PR draft)

**Missão:** redesign só de interface da barra inferior e do catálogo contextual, na linha do Cities: Skylines 1.
**Branch:** `deepseek/redesign-barra-construcao` · **Base:** `arte/loop-grafico` @ `708d470` (PR #39) ·
**Commit de código principal:** `adbb8dc` (+ acabamento `e976b79`, `80e5d37`, `8fdfe25`) · **PR:** `#41` (draft, depende do #39).

- **Documentação completa (ler primeiro):** [`docs/ui/REDESIGN_BARRA_CONSTRUCAO_2026-11-15.md`](ui/REDESIGN_BARRA_CONSTRUCAO_2026-11-15.md)
  — diagnóstico, arquitetura, estados, contrato de seletores, decisões, testes, limitações, manutenção e capturas.
- **O que mudou:** barra full-width de 62 px (66 px ≥1600), 13 ícones SVG traçados (sem emojis), 3 separadores,
  linha âmbar fina no ativo; catálogo contextual compacto (562×156 em 1366×555) com abas de Comércio
  (Básico/Alimentação/Varejo/Serviços), cartas de 104 px com miniatura do jogo, nome, preço e requisito;
  recolhido vira uma pílula de 38 px com ferramenta ativa + preço + “Mostrar”.
- **Preservado:** `ui.ferramenta`, `ui.escolhaGrupo`, `ui.abaGrupo`, `subBarraGrupo`, `.recolhida`/`.escondido`,
  `alternarSubBarra`, `escolherFerramenta`, `montarSubBarra`, `isolarPaineisDoMapa`, `--barra-h`; atalhos, construção,
  demolição, Olhar, bloqueios, dinheiro, saves e eventos do mapa. **Não houve recolha automática nova.**
- **Testes:** `ui-barra.js` novo — 1366×555, 1366×768 e 1920×1080 com `FALHAS: []`/`erros []`, incluindo construir e
  demolir com clique real e o painel recolhido; `menus.js` nas 7 janelas — `FALHAS: []`; `barra.js` — `FALHAS: []`;
  arquivo único (`publicar.py` + `ALVO=dist`) — OK; `orquestracao-smoke` — OK; `modoteste` — `erros []`.
  `c3d` funcional à parte: 81/0, escadaria construída, 3D↔clássico OK (o teste completo com fotos estoura os 30 s do
  screenshot no software, já conhecido).
- **Limites:** sem GPU real/FPS; 1920×1080 “depois” em modo clássico; móvel parado (o `menus.js` móvel passou);
  PR em draft para revisão independente. **Não integrar antes do #39.**
- **Capturas:** `docs/ui/evidencias/antes/` e `docs/ui/evidencias/depois/` (1366×555, 1366×768, 1920×1080 + recortes).

## DeepSeek no PC — 15/11/2026: ciclo 09 (V3 lote 3) sem o Claude

O Claude ficou sem créditos; o dono autorizou o DeepSeek a continuar o loop sozinho, no PC, a partir da branch
`arte/loop-grafico` @ `9797b94` (ciclo 08). Commit `e0557b2`.

- **Feito:** `js/modelos3d.js` — `VEGETACAO_NA_FAVELA` (árvore de quintal na fresta entre dois lotes, 34% dos lotes do morro, copa
  acima dos telhados) e `GRANITO_NO_TOPO` (no alto do morro, 45% dos quadrados de mata perdem as árvores e ganham lajes de granito).
  Nenhuma mudança em simulação, economia, saves, interface ou config.
- **Medido:** chamadas de desenho +3 no pior caso (favela 2437→2440, morro 4292→4295, horizonte 6784→6787; +0,1%); triângulos +0,2%.
  Cidade "Testar tudo" tem **0 lotes vazios** no morro (215/215 com obra) — é por isso que a árvore vai para a fresta, e não para um quintal.
- **Testes feitos:** `node ferramentas/orquestracao/validar.cjs` (303 ficheiros, ok), `testes/orquestracao-smoke.cjs` (fonte e arquivo
  único: início, cidade de teste, 3 dias e save OK), `node --check` em todos os `js/*.js`, fotos `testes/ciclo.js` nas 5 vistas
  (qualidade Baixa; **o PC demora ~1 min a carregar e a foto estoura os 30 s do teste original** — usar uma cópia com timeout maior).
- **Não verificado:** GPU real, Alta/Ultra, celular (parado por decisão do dono), revisão independente (não houve Claude).
- **Limite honesto:** o ganho lê-se na vista `morro`; na vista `favela` (de perto) as copas ficam ao nível dos telhados. O próximo
  lote do plano V3 é o §6/P1-a (transição avenida → lojas → praça → becos), e a maior diferença que resta com as fotos continua
  a ser o **chão/platôs claros** e a **silhueta das casas** — ver `docs/arte/V3_IDENTIDADE_CARIOCA.md`.

## Dell — 06/11/2026: caminho do OpenCode

No Dell, o OpenCode Desktop instala a CLI em `%LOCALAPPDATA%\Programs\ai.opencode.desktop\resources\`. O `executor.cjs` e o `oficina.cjs` agora também procuram aí (`ferramentas/orquestracao/opencode-cli.cjs`). Por verificar no Dell: login do fornecedor e `probe` (chamada real ao modelo).

## Operação atual — 04/11/2026

Foi preparada a coordenação Codex/Opus → executor opcional OpenCode/Nemotron, documentada em [`ORQUESTRACAO_AGENTES.md`](ORQUESTRACAO_AGENTES.md). Ler essa secção operacional antes dos estados históricos abaixo.

- Base desta preparação: `main` em `f6f3b34`, sem PRs abertos no início. Branch: `codex/orquestracao-favela`.
- O pedido atual autoriza commits, pushes e merges automáticos **só** em `matheussplt/jogo-favela`. Substitui a antiga exigência de clique do dono para cada merge. Publicar o jogo é ação separada.
- O coordenador revê/prova; o modelo sugere. Adaptador inicial: somente tarefas em texto, perfil próprio sem ferramentas, diretório e sessão independentes. Não existe fila remota/worker Favela instalado por esta preparação.
- Foram criados validação de PR, política de merge, testes da política e smoke desktop com assertions (jogo normal/arquivo único, cidade de teste, simulação curta e save). Estes não substituem testes de arte/GPU/economia conforme o diff.
- A tarefa Blender de 01/11 continua como histórico delimitado; não foi executada nem foi autorizada por arranque automático. Nenhum código do jogo ou GLB foi alterado nesta preparação.
- O estado real das verificações e os passos de retoma estão em `ORQUESTRACAO_AGENTES.md`; os resultados do CI e SHA final ficam no PR desta branch. Não assumir que notas antigas de ausência de CI continuam atuais após a integração.

## Opus na cloud — 05/11/2026: capacidades e regressão base da v0.8.7

Sessão Claude Code (Opus) na cloud, coordenando. Só documentação; **nenhum código do jogo, GLB, simulação, economia ou save mudou.** Nada no `teste-nuvem`/Bridge DAP. Sem publicação do link jogável.

**O que uma sessão cloud com este repo consegue (verificado nesta sessão):**
- Clonar, criar branch, commit, push, abrir PR e usar a API REST do GitHub só em `matheussplt/jogo-favela` (GraphQL do `gh` é recusado; usar `gh api repos/...`).
- Correr o jogo e os testes Playwright/Chromium em modo software (sem GPU): Node 22, Playwright em `/opt/node22/lib/node_modules/playwright`, Python 3.
- Ler (com permissão do dono, pasta a pasta) ficheiros do PC dele quando o app desktop está ligado. Isto é leitura de ficheiros, não shell no Windows.
- **Não consegue:** correr comandos no Windows, OpenCode ou Nemotron; medir FPS/GPU real; testar Alta/Ultra com valor.
- **Cuidado prático:** o contentor pode reiniciar quando a sessão fica parada e perde processos em segundo plano. Testes longos: correr em primeiro plano, um de cada vez (ex.: `JANELA=pc1366x555`).

**Regressão contra a main `e47db81` (worktree limpo, Chromium software, Baixa, desktop):**
- Passaram à 1.ª: `validar.cjs`, 13 testes `orquestracao.test.cjs`, `publicar.py`, smoke (fonte + arquivo único: início, cidade de teste, 3 dias, save), `servicos2`, `mapa6`, `modoteste`, `cl-clique` (`ok 3599, erro 1` = o erro antigo conhecido), `teste`, `teste3`, `teste4`, `teste6`, `teste8`, `teste10`.
- Passaram com mais tempo: `c3d` (`clique ok 81, erro 0`, `[]`), `migra` (`[]`, `celular ok []`), `emb3d` (`pc 3D: true []`), `barra` (4 janelas, `FALHAS: []`), `diagnostico` e `menus` (janela `pc1366x555`, `FALHAS: []`, `erros []`). Na 1.ª tentativa falharam só por tempo (foto/carregamento > 30 s ou limite de 400 s do meu script), como já descrito para o `c3d` em 30/10. Usei um `-r` externo que sobe o timeout padrão do Playwright para 180 s, **sem alterar os testes**.
- Não corridos: mobile (`cel3d`, `cl-t21`, `cl-t22`; mobile parado), `diagnostico`/`menus` nas outras janelas, testes de fotos (ciclo, silhuetas...), GPU real.
- Conclusão: base limpa — nenhuma regressão encontrada na v0.8.7 em `e47db81`.

**Branches no remoto ainda não integradas nem revistas (não iniciar sem pedido):** `experimental/lote-suburbio-v2` (`5ad6d24`, demo HTML do subúrbio V2), `opencode/piloto-arte-favela-v2` (`7b74f2a`, documentos de arte V2 + script Blender) e `opencode/biblioteca-4-5-pisos` (`d2326b9`). A pasta local do dono `C:\Users\Matheus\ClaudePC\jogo-favela` está na branch `experimental/lote-suburbio-v2`, com ficheiros soltos não versionados (`RESUMO_MISSAO_V2.md`, `PUSH_CONFIRMATION.md`, páginas HTML de preview). Só foi lida; não foi alterada.

**Próximo passo:** o dono joga a v0.8.7 15–20 min e dá 5 pontos que incomodam → próxima tarefa. Diagnóstico do Nemotron só numa sessão no PC.

> Escrito para quem abre o repositório sem ter visto a conversa. Leia **README.md → este arquivo → AGENTS.md → VISAO_E_ROADMAP.md**.
> `CLAUDE.md` (108 KB) é o diário técnico; consulte por assunto.

> ⚠️ **Decisão do dono (2026-10-29): foco só no navegador de computador; o celular está PARADO.** Não gastar esforço com mobile.

## Atualização do Codex — 2026-10-29 (prevalece sobre os próximos passos históricos)

- O PR #2 já integrou o jogo na `main` em `541af442020a8b3aeaa13d5a0243a5d76f5e5865`, com conteúdo idêntico ao merge `35d4312` avaliado. O aviso antigo de que a main só tem README deixou de se aplicar.
- O dono aprovou três melhorias: barra superior que caiba com valores maiores; diagnóstico da casa selecionada muito clean; variação de silhuetas dos conjuntos da favela. Tutorial e minimapa **não aprovados nesta etapa**.
- Prompt completo, evidências, critérios de aceitação e validação: [`PROMPT_CLAUDE_MELHORIAS.md`](PROMPT_CLAUDE_MELHORIAS.md). Estado: implementado pelo Claude em 2026-10-30 (secção abaixo); **já integrado na main** pelos PRs #3 e #4 (confirmado em 04/11/2026).
- Branch deste registo: `codex/plano-melhorias-claude`, baseada na main `541af44`. Consultar o PR/`git log` para o commit final e confirmar atualizações posteriores antes de editar.
- A análise anterior do Codex não alterou código: executou início normal e Testar tudo (3D/Baixa), inspecionou casa e calor de esgoto (clássico), conferiu gravação/leitura, menus em 1366×555 e rodinha pontual. Sem erros JS nas sessões de inspeção. Capturas locais em `testes/saida/` não versionadas.
- Defeito confirmado: barra superior na cidade de teste mede ~1436 px numa janela de 1366; Novo começa em x≈1373, fora da janela. Diagnóstico de evolução já existe, mas fica abaixo de muitos detalhes. Silhuetas repetidas são uma avaliação visual, não ausência de variantes.
- Limites: sem campanha completa, suíte integral, GPU real, Alta/Ultra ou Firefox/Safari. Mobile parado. Um passo de rodinha do teste falhou com espera curta; a confirmação com espera maior passou. Detalhes no prompt.
- Esta atualização altera apenas documentação; não houve novos testes do jogo nesta tarefa, merge ou publicação. A pedido do dono, decisões e contexto relevante passam a ser registados no GitHub para ambos os agentes.

## Atualização do Claude — 2026-10-30: as três melhorias aprovadas estão implementadas (integradas na main pelos PRs #3/#4; o texto abaixo é o registo da época)

**Base e coordenação.** Trabalho feito sobre `codex/plano-melhorias-claude` @ `99f5818` (PR #3, ainda aberto; a `main` estava em `541af44`). Branch do Claude: `claude/melhorias-pr3`, PR para `codex/plano-melhorias-claude` (assim o diff mostra só o código; ao integrar o PR #3 na `main`, este vem a seguir). Não havia outro trabalho do Codex em curso (único PR aberto: #3; branches `claude/*` antigas já integradas). **Não houve merge nem publicação** do jogo; o link do Artifact continua na versão anterior.
Commits (um por assunto): `a93baad` barra · `ea936c9` diagnóstico da casa · `27662e5` silhuetas · mais o commit de documentação. Arquivos de maior conflito tocados: `js/interface.js`, `estilo.css`, `js/modelos3d.js` (e `js/economia.js` só com um refactor sem mudança de comportamento).

### A. Barra de cima (`a93baad`)
- **Reproduzido (Chromium, clássico):** na cidade de teste a barra mede 1440 px em 1366 (Ajuda e Novo fora; o Codex mediu ~1436) e **1167 px em 1024** (nem só ícones cabiam). Com R$ 987.654.321 chega a 1477/1205.
- **Solução:** `ajustarBarraTopo()` (`js/interface.js`) reavalia quando o texto da barra ou a janela mudam. `body.barra-compacta`: botões só com ícone (o nome continua no balão; a qualidade escrita fica). `body.barra-minima`: sem saldo/dia e sem o texto "salvo", margens menores. Sem JS novo por quadro além de uma comparação de comprimento de texto. Ids e atalhos dos botões não mudaram.
- **Medido depois (4 janelas × início normal / Testar tudo / valores enormes):** nada fora da janela, sem sobreposição, fonte mínima 12 px (`testes/barra.js`). Em 1366 até a cidade de teste mostra só ícones (fica dentro: 1358 px); em 1920 continua com texto.
- Imagens: `docs/img/melhorias/A-barra-1366-teste-antes.jpg` / `…-depois.jpg` e `A-barra-1024-teste-depois.jpg`.

### B. Diagnóstico da casa selecionada (`ea936c9`)
- **Design (condição do dono: "bem clean"):** no topo do painel da casa fica **uma** frase com cor (vermelho = problema atual, amarelo = requisito para subir, verde = ok/máximo), a linha "moradores · satisfação" e uma seção **Detalhes** fechada com a lista antiga completa (lembra se o jogador a abriu). Se há mais causas aparece só "+N em detalhes". Prioridade: sem acesso › fogo › decadência › sem água (favela) › requisito para o próximo nível › pronto/máximo. Problema atual e requisito opcional têm estilos diferentes.
- **Ação contextual:** botão discreto "Ver no mapa" liga o **mapa de calor existente** do requisito principal (água, emprego, comércio, transporte, esgoto, escola, polícia, valor) e desliga no 2.º clique. Não constrói, não gasta, não abre sozinho.
- **Sem ruído novo no mapa:** nenhum ícone/balão/painel por casa; reutiliza os alertas que já existiam. Verificado: com 281 casas sem escola continua a existir 1 só diagnóstico (só aparece na casa selecionada).
- **Regras reutilizadas, não novas:** `js/economia.js` ganhou `requisitosFaltandoDetalhe()` (mesmos testes de `requisitosFaltando`, devolvendo também chave e texto curto); `requisitosFaltando` agora chama essa função e devolve o mesmo resultado. O resto está em `diagnosticoDaCasa()` (interface).
- **Medido (`testes/diagnostico.js`, 5 situações × 4 janelas):** síntese visível sem rolar em todas; detalhes recolhidos; abrir a casa nunca liga o calor. Em 1366×555 o painel como um todo ainda rola (a seção da zona/facção por baixo é longa — já era assim); a informação prioritária e o botão "Adiantar" ficam à vista.
- Imagens: `B-casa-evolucao-antes.jpg` / `…-depois.jpg`, `B-casa-semAcesso-depois.jpg`, `B-casa-decadencia-depois.jpg`.

### C. Silhuetas da favela (`27662e5`)
- **Ciclo de arte** (entrada no `referencias/CATALOGO.md`, "Silhuetas da favela — melhoria C"): foto 10 (aérea) vista de novo; técnicas comparadas: (1) variação por casinha no gerador (coberturas, recuos, anexo na laje) × (2) mais peças/footprints em L por lote. Escolhida a 1 (custo ~zero; a 2 multiplica geometria e mexe na leitura do lote).
- **O que mudou (só desenho, determinístico por casa com o `var` existente):** em `casaFavela3d`: telha em duas águas (cumeeira no lado maior ou cruzada), meia-água com empena, telha de barro de vez em quando; ~50 % das casinhas altas recuam o último andar (sobra terraço); 30 % das lajes ganham um quartinho com telha. Em `escadaria3d` (as fileiras de casinhas junto aos becos, que são a maior parte da massa vista): recuo do andar de cima para o **lado contrário ao beco** e cobertura duas águas / meia-água caindo para o beco; caixas d'água só em laje plana. Nada cobre o beco.
- **Passou por 3 iterações:** a 1.ª (só `casaFavela3d`, 40 % telha) quase não se via no ângulo de jogo; a causa era que as fileiras do beco vêm de `escadaria3d` — foi aí que o ganho apareceu.
- **Custo (Baixa, Chromium por software, mesmas vistas):** vista do morro 4268 → 4261 chamadas e 1,92 M → 1,90 M triângulos; `favela` 2419 → 2435; `conjunto` 1442 → 1459 (±1 %, dentro do ruído de leitura). Sem conclusão de FPS (sem GPU).
- **Não alterado:** terreno, lote, acesso, custos, capacidade, economia, saves. Conferido: 995 construções e 3485 moradores iguais; gravar/ler o save devolve as mesmas casas (var, nível) e a mesma assinatura 3D.
- Imagens: `C-morro-*`, `C-conjunto-*`, `C-favela-*` (antes/depois nos mesmos ângulos).

### Testes realizados nesta etapa (todos em PC, Chromium por software, Baixa)
`testes/barra.js`, `testes/diagnostico.js`, `testes/silhuetas.js` (novos); `testes/menus.js` (1366×555 + passo da rodinha, ver abaixo), `c3d.js` (`construiu: "escadaria"`, `erros []`), `modoteste.js` (`erros []`).
- **Rodinha do `menus.js`:** o passo "rola a lista" falhou uma vez com espera fixa de 150 ms (como o Codex viu). **Não era defeito do jogo:** o teste agora espera até 4 s pelo scroll e passou 2/2 (scroll=129); sem alteração no jogo.
- **Save/reload:** em `file://` o `localStorage` às vezes não aparece logo após `page.reload()` (`bytes: 0`; visto no código original e uma vez no novo) — **não é regressão**; por isso `silhuetas.js` verifica o save com `carregarJogo()` sem recarregar a página.
- `c3d.js` expira a foto aos 30 s nesta máquina (também no original): usei uma cópia temporária com timeout maior (`testes/saida/`, não commitada). `cel3d.js` e os testes mobile não foram executados (mobile parado).

### Limitações e o que não foi verificado
GPU real, Alta/Ultra, Firefox/Safari; campanha longa; mobile (parado). Silhuetas avaliadas por comparação visual de ~7 vistas em Baixa, não por teste automático; as casas de **fora do mapa** (serra) e de longe não mudaram. O diagnóstico foi exercitado com estados forçados (campos da casa alterados na memória), não por uma partida jogada. A suíte `rodar-todos.sh` completa não foi executada.

### Decisões e abordagens descartadas
- Barra: **não** foi criado menu "Mais" (mudaria ids dos botões e testes); usar ícones só quando falta espaço mantém tudo a 1 clique.
- Diagnóstico: **não** colorir/rotular as casas atingidas no mapa (pedido do dono); **não** abrir overlays sozinho; **não** criar painel global.
- Silhuetas: footprints em L e mais peças por lote descartados (custo e leitura do lote); sem piscininha na laje (não aprovada).
- Recomendação para a revisão: abrir uma partida normal (não só Testar tudo) e olhar o painel de uma casa recém-construída e a favela em 1366×768 com a qualidade que o dono usa.

## 1. Referência

| Item | Valor |
|---|---|
| Data | 2026-10-29 |
| Branch deste trabalho | `claude/hopeful-einstein-2xh11i` (criada em cima da `claude/modest-maxwell-cpqpep`) |
| Base (último código do jogo) | `claude/modest-maxwell-cpqpep` @ `1521051` ("Monumentos: Maracanã e Cristo Redentor construíveis") |
| Commit deste trabalho | ver `git log -1` da branch (o hash final está no PR/resposta; um documento não pode citar o próprio commit) |
| `main` (atualizado pelo Codex) | Jogo integrado pelo PR #2 em `541af44`; ver atualização acima |
| Versão do jogo | v0.8.7 (`index.html`, `README.md`) |

## 2. Stack

- **HTML + JavaScript puro** (scripts clássicos, sem módulos, sem bundler, sem `package.json`), CSS em `estilo.css`.
- **three.js** embutido em `js/lib/three.min.js` (licença MIT em `js/lib/LICENSE-three.txt`). Sem internet para jogar.
- Dois renderizadores sobre o mesmo `estado`: **3D** (WebGL) e **clássico 2D** (canvas). O botão 🧊/🗺️ troca.
- Testes: Node 22 + Playwright (Chromium em modo software). `testes/publicar.py` (Python 3) gera o arquivo único.
- Todas as funções e variáveis são globais; **a ordem dos `<script>` em `index.html` importa**.

## 3. Arquitetura (arquivos e responsabilidades)

Ordem de carga e papel (resumo; tabela completa no `CLAUDE.md`, seção "Estrutura do código"):

| Camada | Arquivos | Responsabilidade |
|---|---|---|
| Dados | `js/config.js` | `CONFIG`, `OBRAS` (todas as construções e preços), `FERRAMENTAS` (barra de baixo e grupos), cores, clubes |
| Núcleo | `mapa.js`, `satira.js`, `faccoes.js`, `simulacao.js`, `economia.js`, `prefeitura.js`, `save.js` | Terreno determinístico, `estado` (global), `recalcular()`, `novoDia()`, `construir()`, motor emprego → renda → nível da casa, facções, licitações/PF, save |
| Desenho 2D | `desenho.js`, `desenho-cidade.js`, `desenho-servicos.js` | Canvas clássico |
| Desenho 3D | `desenho3d.js` (motor, câmera, clique), `modelos3d.js` (construções, fachadas, cidade de enfeite), `visual3d.js` (qualidade, céu, névoa, pós, cidade ao longe, mata) | three.js |
| Interface | `interface.js` | `ui`, `camera`, barra de ferramentas e painel de opções, mouse/teclado/toque, painéis, modais, jornal |
| Entrada | `main.js` | `iniciar()` e o loop `requestAnimationFrame` (`avancarTempo` → desenha 3D ou 2D → `atualizarInterface`) |

Regra do dono: o **núcleo não pode depender da tela** (`document`, `window`, `ui`, `camera`, `g3`, three.js). Existe dívida conhecida
(o núcleo chama `avisar()` ~30 vezes etc.; lista no `CLAUDE.md`, "Dívida de acoplamento").

## 4. Como cada parte funciona

- **Mapa:** grade de `estado.tiles` (altura `h`, `tipo`, `obra`). Favela no morro (encosta), subúrbio plano em volta, linha do trem, canal (valão),
  orla/praia e mar. Áreas novas são **compradas** (`comprarArea`) e chegam sem ruas. `tileEm(x,y)` acessa um quadrado.
- **Construção:** ferramenta escolhida em `ui.ferramenta` → clique no mapa → `aplicarFerramenta` → `construir(tipo, tile)` (valida lugar com
  `motivoLugar`, dinheiro e desbloqueio por `estado.popMaxima`). Escadaria/rua/árvore/banco/poste/demolir "pintam" arrastando.
- **Câmera:** 2D em `camera.{x,y,zoom}`; 3D usa `g3` (alvo, giro Q/E, inclinação R/F) e o mesmo `camera.zoom`. Rodinha e pinça → `mudarZoom`.
  `tileNaTela` decide qual quadrado está sob o mouse (projeção do 3D em `tileNaTela3d`).
- **Interface:** barra de cima (recursos, velocidade, botões), coluna esquerda (objetivo + procura), painel de info do quadrado, jornal,
  modais (ajuda, licitações, notícias, prisão), barra de baixo e o **painel de opções do grupo** (`#sub-ferramentas`).
- **Simulação:** `avancarTempo(dt)`; 1x = 6 s por hora de jogo (um dia = 2,4 min). A cada dia `novoDia()`: renda, crescimento, facções, incêndios, licitações, objetivos, salva.
- **Persistência:** `localStorage` — `morro-acima-save` (estado completo, grava a cada dia, ao esconder/fechar a aba e em ações-chave),
  `morro-acima-modo` (3D/clássico), `morro-acima-qualidade`. Saves antigos migram (teste `migra.js`).

## 5. Sistemas

**Implementados:** economia (emprego → renda → nível, escada social do subúrbio, valor do terreno, IPTU), comércio (13 opções por escala de população),
asfalto/transporte (mototáxi, ônibus, van, estação), serviços (escola, CIEP, PM, delegacia, bombeiros, esgoto), indústria, polos (largo, shopping),
praças, facções/território/tiroteios/operações, licitações e risco PF/prisão, jornal de sátira, mapa de calor, mapa maior com áreas compradas,
orla com níveis próprios, **monumentos** (Maracanã e Cristo), modo 🧪 Testar tudo, presets de qualidade, celular (toque/pinça), 3D e 2D.
**Incompletos:** núcleo ainda acoplado à tela; sem som; sem chuva/deslizamento; eventos de baile/mutirão/eleição só no roadmap.
**Planejados (aprovados pelo dono):** ver `VISAO_E_ROADMAP.md`, seção A. Sugestões novas ficam na seção B (não aprovadas).

## 6. Correção dos menus (esta etapa)

**Problema:** abrir Comércio (13 opções) mostrava um painel de ~520×326 px colado acima da barra de baixo. Em janelas baixas (o print do dono
tem ~555 px de altura útil) ele ocupava mais da metade da altura e tapava o centro do mapa.

**Causa** (`estilo.css`, `#sub-ferramentas` + `montarSubBarra` em `js/interface.js`): o painel era um `flex-wrap` com `max-width: 520px`, **sem altura máxima nem rolagem**:
cada linha extra de botões (~105 px) empurrava o painel para cima. Só o layout de celular tinha rolagem (horizontal).

**Solução escolhida** (a mais simples dentro da interface existente; sem esconder opções nem encolher botões):
1. **Altura limitada:** `max-height: min(40vh, 330px)` e a **lista rola por dentro** (`.sub-lista`, `overflow-y:auto`, `overscroll-behavior: contain`).
2. **Cabeçalho** com o nome do grupo e o número de opções ("🛒 Comércio · 13 opções") e botão **▾ Recolher / ▴ Mostrar**:
   recolhido, só sobra uma faixa fina e o mapa fica livre; a ferramenta escolhida continua valendo. Clicar de novo no botão do grupo aberto (barra de baixo) também recolhe/abre.
   Trocar de categoria sempre abre o painel.
3. **Sombra no fim da lista** (`.tem-mais`) avisa que há mais opções para rolar.
4. **Isolamento do mapa:** `isolarPaineisDoMapa()` impede que rodinha, clique e toque nos painéis de baixo cheguem aos controles do mapa.
5. **Celular (≤900 px de largura ou ≤520 de altura):** continua uma faixa horizontal rolável, agora com o mesmo cabeçalho/recolher.

Arquivos: `estilo.css` (bloco "Segunda barra" e o `@media` de celular), `js/interface.js` (`montarSubBarra`, `alternarSubBarra`, `atualizarSubBarraRecolher`,
`atualizarSubBarraRolagem`, `isolarPaineisDoMapa`, clique no botão do grupo em `montarFerramentas`), `testes/menus.js` (teste novo), docs.
Não mexe em simulação, economia, save nem nos outros painéis (`#painel-info`, `#painel-calor`, modais).

**Descartado:** categorias/abas dentro do painel (sugestão #2 do roadmap: pede decisão do dono sobre como agrupar as 13 lojas) e
só encolher botões (perde legibilidade e continua crescendo quando entram novas opções).

### Validações da correção

Fotos (3D, 1366×555, o tamanho do print do dono): [antes](img/menu-comercio-antes-3d-1366x555.png) · [depois](img/menu-comercio-depois-3d-1366x555.png).

**Medido** (`testes/menus.js`, Chromium por software, desenho clássico; painel de Comércio com 13 opções):

| Janela | Altura do painel antes → depois | Mapa livre acima do painel antes → depois |
|---|---|---|
| 1366×555 | 326 px (59 %) → 222 px (40 %) | 11 % → 26 % |
| 1366×768 | 326 px (42 %) → 307 px (40 %) | 36 % → 36 % (painel bem mais fino em relação ao conteúdo; rola) |
| 1024×600 | 326 px (54 %) → 240 px (40 %) | 18 % → 29 % |
| 1920×1080 | 326 px → 330 px | sem problema antes nem depois |

**Testado e passou** (PC: 1366×555, 1366×768, 1024×600; 1920×1080 passou na rodada anterior ao ajuste final do cabeçalho):
- todos os 8 menus (Comércio, Asfalto, Transporte, Praças, Serviços, Indústria, Monumentos, Vias): painel dentro da janela, acima da barra de baixo, **última opção alcançável**, sem rolagem lateral;
- rodinha sobre o painel não muda zoom/câmera (2D e 3D) e rola a lista; clique no cabeçalho não constrói nem mexe o mapa; clicar numa opção a seleciona;
- Recolher/Mostrar, clicar de novo no grupo aberto, trocar de categoria, Olhar fecha o painel; grupo pequeno = painel estreito (165 px);
- `testes/c3d.js` (clique/construção no 3D): `construiu: "escadaria"`, `erros []`; `testes/modoteste.js`: `erros []`.

**Defeito encontrado e corrigido durante a validação:** a barra de baixo tem 119 px (PC) e o painel era posicionado 13 px **por baixo** dela (já era assim no código original); agora a posição usa a altura medida (`--barra-h`).

**Não testado / limitações:**
- **Celular e tablet: parados por decisão do dono.** O teste `menus.js` mediu as janelas `cel*`/tablet e passou na rodada anterior, mas nada mais foi feito. `cel3d.js` é **intermitente também no código original** (`moveu` 0,00 ou 3,10/6,01 ao acaso, por tempo de quadro no Chromium lento); não é regressão.
- 3D: só confirmei uma foto e a rodinha (1366×555); o resto da matriz foi no desenho clássico (mesmo HTML/CSS).
- Não rodei `rodar-todos.sh` inteiro (≈10 min cada teste é lento aqui); rodei `c3d`, `modoteste`, `cel3d` e `cl-t21`. Em `c3d`, `clique.ok` deu 81 (a documentação diz 80; não investiguei se o original também dá 81).
- `c3d.js`/`cel3d.js` expiram aos 30 s na foto nesta máquina (também no original); usei cópias temporárias com timeout maior (não commitadas).
- Safari/Firefox e GPU real: não testados.

## 7. Bugs conhecidos e limitações

- `testes/cl-clique.js` espera `{ ok: 3599, erro: 1 }` (1 erro antigo e conhecido no modo clássico).
- Chromium de teste sem GPU: tempos servem só para comparar versões; **Alta/Ultra nunca foram medidas aqui**. Celular: parado por decisão do dono.
- O antigo problema de a `main` não conter o jogo foi resolvido pelo PR #2 (`541af44`).
- Pendências visuais registradas pelo dono/diretor de arte em `PROXIMA_SESSAO.md` seção 4 (casas da favela ainda "caixas", névoa rosada, estação/vagão simples...).
- O menu de **Asfalto, Transporte, Serviços, Indústria, Monumentos e Vias** usa o mesmo painel; foram medidos todos, mas só Comércio e Serviços foram fotografados.
- Nada neste repositório foi testado em Safari/iOS nem em Firefox.

## 8. Próximo passo histórico (substituído pelo plano aprovado no topo)

1. **O dono jogar a v0.8.7 + esta correção** (🧪 Testar tudo mostra tudo) e listar o que incomoda — é o que o próprio dono pediu na sessão 23.
2. Decidir com o dono se o painel de Comércio deve ganhar **categorias** (item 2 do roadmap) ou se rolar + recolher basta.
3. Depois: roadmap B, itens 3–5 (minimapa/serviços, tutorial, afinar economia).

## 9. Publicação

- **Não há CI, workflow (`.github/`) nem deploy automático**: `git push` **não publica** nem cria preview. Se o GitHub Pages/outro serviço estiver ligado
  nas configurações da conta, isso não aparece no repositório e **não foi verificado**.
- O link jogável é um **Artifact do Claude** (conta do dono): <https://claude.ai/artifact/FimikBjEQZRGjsMAkam87U>. Para atualizar o MESMO link:
  `python3 testes/publicar.py` e publicar `dist/morro-acima.html` com `url` desse Artifact (sem `url` cria um link novo — evitar).
  Só publicar com ordem do dono. Esta tarefa **não** publicou nada e não conferiu qual versão está no ar.
