# Redesign da barra de construção — UI V4

**Data:** 2026-11-15
**Projeto:** Morro Acima / Favela City (v0.8.7)
**Autor:** DeepSeek Harness (`lead`), a pedido do dono
**Branch:** `deepseek/redesign-barra-construcao`
**Commits de código:** `adbb8dc` — “UI V4: barra de construção compacta e catálogo contextual com abas” · `e976b79` — limpeza de uma regra CSS duplicada · `80e5d37` — contraste das cartas bloqueadas
**Base:** `arte/loop-grafico` @ `708d470` (PR #39, draft)
**PR:** `#41` (draft, base `arte/loop-grafico`)

> **Dependência explícita:** o print de referência e a cidade das capturas correspondem à versão de arte do PR #39
> (`arte/loop-grafico`). O PR desta interface deve ser revisto contra essa base e **não deve ser integrado antes do #39**.
> Os ficheiros de interface são idênticos na `main` (`81ff870`) e em `arte/loop-grafico` (`708d470`); o diff deste trabalho
> contra qualquer uma das duas é só de UI, testes e documentação. Não houve merge nem publicação.

---

## 1. Diagnóstico da interface anterior

A barra funcionava (abria categorias, escolhia construções, recolhia o painel e mantinha a ferramenta), mas a apresentação
tinha problemas claros no print do dono e no código:

- **Barra inferior com aparência de dashboard:** botões de 78 px, cantos de 10 px, cartões com preço em todas as entradas,
  contorno amarelo grosso de 2 px no item ativo e emojis como ícone principal (🪜, 🛒, 🚌, 🌳, 🏛️, 🏭, 🏟️, ⬆️, 🔨).
- **Catálogo grande e cortado:** as 13 opções de Comércio ocupavam uma grelha de 6 colunas com altura máxima de 40 % do ecrã
  (330 px). Em 1366×555 a segunda linha ficava cortada e nomes como “Salão / barbearia”, “Depósito de bebidas” e
  “Oficina de moto” apareciam truncados. O scroll existia, mas sem hierarquia e sem separação por tipo de loja.
- **Sem subcategorias:** as 13 lojas ficavam todas na mesma lista, apesar de o dono já ter aprovado agrupá-las
  (roadmap: “Básico / Alimentação / Varejo / Serviços”).
- **Preço repetido na barra:** cada botão tinha uma linha de preço ou “N opções ▲”, o que aumentava a altura e o ruído.
- **Cabeçalho do painel** com emoji + nome + “Recolher”, mas sem indicar a ferramenta ativa quando recolhido.
- **Estados pouco claros:** o item ativo do catálogo era um cartão com contorno amarelo; item bloqueado era um cartão
  esbatido com “🔒 N moradores” no lugar do preço.

O mecanismo **Recolher** já era o correto e foi tratado como contrato: `alternarSubBarra()` alterna a classe `.recolhida`,
esconde `.sub-lista` e mantém `ui.ferramenta`; clicar de novo no grupo aberto também recolhe/abre. Nada disso foi reimplementado.

## 2. Objetivo e referência visual

A referência é a barra do **Cities: Skylines 1**: horizontal, baixa, encostada ao fundo, fundo cinza-carvão fosco,
ícones simples e planos, texto pequeno, item ativo discreto e catálogo contextual compacto acima da barra.

Decisões de identidade:

- manter o **âmbar** do Favela City como acento (linha fina no ativo, não contorno grosso);
- manter as **miniaturas isométricas geradas pelo jogo** nas cartas do catálogo (identidade própria, nada de arte nova);
- usar **SVG traçado** na barra, sem emojis e sem bibliotecas;
- usar **abas horizontais** no catálogo de Comércio (Básico / Alimentação / Varejo / Serviços), mais compactas do que a
  coluna lateral do mockup e sem esconder o mapa.

A imagem anexada serviu de referência de conceito; o resultado foi intencionalmente mais limpo (sem brilhos, sem cartões
gigantes, sem contorno amarelo, sem emojis).

## 3. Ficheiros modificados

| Ficheiro | Responsabilidade |
|---|---|
| `js/interface.js` | Ícones SVG, construção da barra, catálogo contextual, abas, cartas, recolher/mostrar, estados. Reutiliza `FERRAMENTAS`/`OBRAS`, `desenharIcone`, `desbloqueado`, `construir`, `demolir`, `escolherFerramenta`. |
| `estilo.css` | Nova barra, catálogo, cartas, estado recolhido, responsividade (1024/1366/1920 e regras móveis herdadas). |
| `index.html` | Apenas `role`/`aria-label` na barra e no catálogo; ordem dos scripts inalterada. |
| `testes/ui-barra.js` | **Novo** teste de interação real: 13 ícones, abas, seleção, recolher, construir/demolir, bloqueio, dinheiro, Olhar, atalhos, save e arquivo único. |
| `testes/menus.js` | Ajustado ao catálogo com abas (só cartas visíveis contam; a roda só rola quando a lista transborda) sem perder o teste de comportamento. |
| `testes/LEIA-ME.md` | Linha do novo teste e descrição atualizada do `menus.js`. |
| `docs/ui/evidencias/**` | Capturas antes/depois em JPG + recortes da barra/catálogo. |
| `docs/HANDOFF_CODEX.md` | Resumo, links e estado do PR. |

**Não modificado:** simulação, economia, população, `estado`, `construir`/`demolir`, regras de desbloqueio, saves, terreno,
modelos 3D, texturas, `main.js` e `dist/` (ignorado pelo git).

## 4. Arquitetura atual da barra e do catálogo

```
FERRAMENTAS (js/config.js)
  └── montarFerramentas() ................ cria 13 botões + 3 separadores
        └── clique:
              grupo?  -> escolherFerramenta(grupo)
                         └── resolve ui.escolhaGrupo[grupo] (última opção usada)
                             └── montarSubBarra(grupo)
              simples -> escolherFerramenta(id)
                         └── montarSubBarra(null)  (esconde catálogo ocioso)

OBRAS (js/config.js) ...................... dados reais de nome, custo e desbloqueio
  └── criarCarta(id) ...................... miniatura (desenharIcone) + nome + preço + cadeado/requisito
```

### Funções principais (`js/interface.js`)

- `criarBotaoBarra(f)` — botão da barra com `data-id`, `svg.icone-svg`, `.nome` e triângulo discreto se for grupo.
- `montarFerramentas()` — limpa e reconstrói a barra; inicializa `ui.escolhaGrupo`/`ui.abaGrupo`; insere separadores
  depois de `caixa`, `asfalto` e `monumentos`.
- `escolherFerramenta(id)` — mantém o comportamento original: resolve grupo, aplica bloqueio, grava `ui.escolhaGrupo`,
  define `ui.ferramenta`, abre/fecha o catálogo e marca `.ativa` na barra e nas cartas.
- `montarSubBarra(grupo)` — cabeçalho, abas (só Comércio), cartas e estado inicial. Reutiliza as 13 opções reais.
- `criarCarta(id, abas)` — carta com `canvas` de 56×46 (`desenharIcone`), nome, preço, `data-aba`, classe `.bloqueada`,
  `aria-pressed`; o clique bloqueado mostra a mensagem existente e não muda a ferramenta.
- `mostrarAba(grupo, abaId, abas)` — filtra cartas com `hidden`, atualiza `aria-selected`, repõe o scroll da lista e
  recalcula as colunas visíveis.
- `ajustarColunasSubBarra()` — `--colunas` = cartas visíveis (máx. 7 e as que cabem na janela).
- `alternarSubBarra()` — alterna `.recolhida`, sincroniza a aba ao reabrir e atualiza o cabeçalho. **Não mexe na ferramenta.**
- `atualizarSubBarraRecolher(grupo)` — aberto: “Categoria · N opções”; recolhido: ícone + nome + preço da ferramenta ativa
  e botão “Mostrar”.
- `subcategoriasDe(grupo)` — devolve as abas só se **todas** as opções do grupo estiverem classificadas uma única vez;
  caso contrário devolve `null` e o catálogo mostra a lista completa (fallback seguro se `config.js` mudar).
- `isolarPaineisDoMapa()` / `acompanharAlturaDaBarra()` — **inalterados**; continuam a impedir que cliques/rodinha/toque
  nos painéis cheguem ao mapa e a manter `--barra-h` correto.

## 5. Estados expandido, recolhido e ferramenta selecionada

### Expandido

`#sub-ferramentas` visível, sem `.recolhida`. Mostra:

- cabeçalho com ícone da categoria, `.sub-titulo` (“Comércio · 13 opções”), abas (quando existem) e `.sub-recolher`;
- `.sub-lista` com as cartas da aba ativa (5 em Básico, 3 em Alimentação, 3 em Varejo, 2 em Serviços);
- carta ativa com borda âmbar e marca de visto.

### Recolhido

`#sub-ferramentas.recolhida`: só o cabeçalho (≈38 px). Mostra a ferramenta ativa (ex.: “Birosca · R$ 300”) e o botão
“Mostrar”. A lista fica com `display:none`; `ui.ferramenta` não muda; a barra continua com o grupo marcado. Clicar em
“Mostrar”, no grupo aberto ou noutra categoria reabre o catálogo no estado correto.

### Ferramenta selecionada

`ui.ferramenta` guarda o id real (`birosca`, `padaria`, `casa`, `demolir`...). `ui.escolhaGrupo[grupo]` lembra a última
opção usada; `ui.abaGrupo[grupo]` lembra a aba. Ao reabrir, a aba é sincronizada com a ferramenta (inclusive se ela mudou
por teclado com o painel recolhido). O mapa continua a receber exatamente os mesmos eventos de antes.

**Não existe recolha automática** na versão anterior nem nesta; não foi acrescentada.

## 6. Contrato a preservar por futuros agentes

### Seletores e classes usados por testes/outros ficheiros

| Seletor | Uso |
|---|---|
| `#barra-ferramentas` | barra inferior; `role="toolbar"` |
| `#barra-ferramentas .ferramenta[data-id]` | cada categoria/ferramenta; `.ativa` no item/grupo ativo |
| `#sub-ferramentas` | catálogo contextual; `.escondido`, `.recolhida`, `.tem-mais` |
| `#sub-ferramentas .sub-cabecalho` | cabeçalho |
| `#sub-ferramentas .sub-titulo` | texto exato usado por `menus.js` (“Serviços · 7 opções”) |
| `#sub-ferramentas .sub-recolher` | botão Recolher/Mostrar |
| `#sub-ferramentas .sub-lista` | lista/scroll |
| `#sub-ferramentas .ferramenta.carta[data-id]` | carta de construção |
| `#sub-ferramentas .cat-aba[data-aba]` | abas de Comércio |
| `#sub-ferramentas .separador` | separadores da barra (3) |
| `--barra-h` | altura medida da barra, usada para posicionar o catálogo |

### Funções/eventos que não podem ser substituídos sem atualizar os testes

`montarFerramentas`, `escolherFerramenta`, `montarSubBarra`, `alternarSubBarra`, `mostrarAba`, `ajustarColunasSubBarra`,
`atualizarSubBarraRecolher`, `grupoDe`, `textoPreco`, `subcategoriasDe`, `desenharIcone`, `desbloqueado`,
`isolarPaineisDoMapa`, `acompanharAlturaDaBarra`.

Eventos: `click` em `.ferramenta`, `.sub-recolher`, `.cat-aba`; teclado `1`–`9`, `0`, `P`, `I`, `K`, `Esc`, `Espaço`
(inalterados); `mousedown`/`mouseup`/`wheel`/`touch*` no canvas e os `stopPropagation` dos painéis.

**Regra de ouro:** qualquer alteração visual deve manter `ui.ferramenta`, `ui.escolhaGrupo`, `ui.abaGrupo`, `subBarraGrupo`
e o par `.recolhida`/`.escondido` funcionando. O teste `testes/ui-barra.js` cobre o contrato de ponta a ponta.

## 7. Decisões de design e justificações

| Decisão | Justificação |
|---|---|
| Barra full-width de 62 px (66 px a partir de 1600 px), botões de 58 px (64 px) | CS1: presença discreta, sem cartões gigantes; ao mesmo tempo, 13 comandos cabem em 1024 px sem scroll. |
| Ícones SVG traçados de 23/25 px, `stroke-width: 1.8` | Remove emojis inconsistentes entre sistemas; mesmo peso visual em todos os ícones. |
| Texto de 10,5 px (11 px em ecrãs grandes) | Legível sem aumentar a altura; nomes completos em uma linha. |
| Sem preços na barra | O preço vive no catálogo (pedido da missão) e no balão do cursor ao passar no mapa (comportamento existente). A barra fica limpa como no CS1. |
| Três separadores (depois de Água, Asfalto e Monumentos) | Separam modo/construção, comércio, serviços e ações sem linhas decorativas. |
| Item ativo: fundo âmbar a 12 % + linha de 2 px na base | Substitui o contorno amarelo grosso; continua visível no meio do mapa. |
| Catálogo de 562×156 px em 1366×555 | Deixa ~250 px de mapa livre acima do painel; 51 % da altura livre (medido por `menus.js`). |
| Abas de Comércio em vez de coluna lateral | Mais compacto e legível em 1366×555; o mockup tinha coluna, mas a versão horizontal usa melhor a largura. |
| Cartas de 104 px, miniatura de 54×44, nome, preço e requisito | Usa o desenho isométrico que o jogo já gera; preço e bloqueio ficam visíveis ao mesmo tempo. |
| Subcategorias só de apresentação, com fallback | Não inventa edifícios, custos ou desbloqueios. Se `config.js` ganhar uma loja, o catálogo volta à lista completa em vez de esconder a loja. |
| Sem `backdrop-filter`, filtros ou animações novas | O 3D não paga custo por uma camada de UI; só há trabalho de DOM quando o jogador abre/troca categoria/recolhe. |
| Estado recolhido como pílula com ferramenta + preço + “Mostrar” | Cumpre “identificar discretamente a ferramenta ativa” e dá caminho claro de volta sem ocupar o mapa. |
| `aria-selected`, `aria-pressed`, `aria-expanded`, `focus-visible` | Navegação por teclado e leitores de ecrã sem alterar a lógica. |

## 8. Testes executados, resultados e limitações

Todos os testes de UI correram em **Chromium por software** (`--enable-unsafe-swiftshader --use-angle=swiftshader`),
no modo clássico para a parte funcional e no 3D Baixa para as capturas de 1366×555/768. Comandos (Windows, deste PC):

```powershell
$env:PLAYWRIGHT='C:\Users\Matheus\Dev\ferramentas\playwright-1.58.2\node_modules\playwright'
cd testes/saida
node ../ui-barra.js ui          # 1366×555, 1366×768 e 1920×1080
JANELA=pc1366x555 node ../menus.js menus
node ../barra.js barra
```

### Resultados

| Teste / cenário | Resultado |
|---|---|
| `ui-barra.js` — 1366×555 | **Todas as verificações OK**, `FALHAS: []`, `erros []` |
| `ui-barra.js` — 1366×768 | **Todas OK**, `FALHAS: []`, `erros []` |
| `ui-barra.js` — 1920×1080 | **Todas OK**, `FALHAS: []`, `erros []` |
| Abrir Comércio | Catálogo correto, “Comércio · 13 opções”, Básico ativo, 5 cartas |
| Selecionar Birosca | `ui.ferramenta === 'birosca'`, carta ativa, barra Comércio ativa |
| Recolher catálogo | `.recolhida`, lista `display:none`, altura 38 px, ferramenta mantida |
| Construir com painel recolhido | Clique real no mapa construiu Birosca e debitou R$ 300 |
| Reabrir catálogo | Aba e ferramenta recuperadas; “Mostrar” funciona |
| Trocar de categoria | Serviços abre “Serviços · 7 opções”, ferramenta `escola` |
| Item bloqueado | Cadeado + “20 hab.”; clique não ativa, mensagem “liberado com 20 moradores” |
| Comprar sem dinheiro | Nada construído; mensagem “Falta dinheiro (custa R$ 300).” |
| Demolir | Construção removida com a barra nova |
| Voltar a Olhar | `selecionar`, catálogo escondido |
| Atalho `5` / `Esc` | Comércio abre; `Esc` volta a Olhar |
| Gravar e carregar | `carregarJogo()` devolve dinheiro/dia/obra iguais |
| Arquivo HTML único | `python testes/publicar.py` + `ALVO=dist node ../ui-barra.js` — **todas OK** |
| Cliques na UI não constroem | Contagem de obras igual antes/depois de clicar no cabeçalho/barra/cartas |
| `menus.js` — 7 janelas (1024×600, 1366×555, 1366×768, 1920×1080, tablet 820×1180, 390×844, 844×390) | `FALHAS: []`, `erros []`; painel dentro da janela, acima da barra, última opção alcançável |
| `barra.js` — 1366×555 × normal/teste/valores enormes | `FALHAS: []`, `erros []` (barra de cima intacta) |
| `orquestracao-smoke.cjs` | `index.html` e `dist/morro-acima.html`: início, cidade de teste, 3 dias e save OK |
| `modoteste.js` | `erros []`, exit 0; cidade pronta, save e confirmações OK |
| Migração de save (desktop) | Save versão 5 → objetivo 14, notícia nova, versão 8, sem erros |
| `validar.cjs` | “316 ficheiros verificados” |
| c3d funcional (sem fotos) | Clique 81 ok / 0 erros, `escadaria` construída, 3D ↔ clássico OK, `erros []` |

### Limitações honestas

- **Sem GPU real:** as medidas de tempo/FPS não têm valor; o Chromium de teste é software. Não foi medido FPS no jogo 3D.
- **`testes/c3d.js` completo não terminou:** a fotografia de 30 s estoura no renderizador por software (problema já conhecido
  e registado no handoff). A parte funcional foi executada à parte: 81/0, construção e alternância 3D/clássico OK.
- **`testes/migra.js`**: a migração desktop passou; o passo móvel (`goto` do arquivo único no iPhone) estourou o tempo de
  navegação. O móvel está parado por decisão do dono e não é uma regressão desta alteração.
- **Captura de 1920×1080**: feita em modo clássico (a mesma barra/catálogo) porque o 3D por software a 1920 é demasiado
  lento para o screenshot; 1366×555 e 1366×768 estão em 3D Baixa.
- **Avaliação visual** é comparação de capturas, não um teste automático de estética; não houve revisão independente
  (o PR fica em draft para isso).
- **Móvel**: as regras antigas continuam a funcionar e o `menus.js` móvel passou, mas o foco e a validação são desktop.

## 9. Manutenção e extensão

### Acrescentar uma construção

1. Acrescentar a obra em `OBRAS` (`js/config.js`) com os dados reais (custo, desbloqueio, categoria, `grupo`).
2. Se for de um grupo existente, acrescentar o id a `FERRAMENTAS[].grupo` (ou à lista derivada, ex.: `GRUPO_COMERCIO`).
3. Se for de Comércio, acrescentar o id a uma aba em `SUBCATEGORIAS` (`js/interface.js`). Se não acrescentar, o fallback
   mostra a lista completa — nunca esconde a obra.
4. O ícone da barra é o id da ferramenta em `ICONES_SVG`; acrescentar um `<path>` novo (sem emoji). As cartas usam
   automaticamente `desenharIcone(canvas, id)`.
5. Correr `node testes/ui-barra.js` e `node testes/menus.js` em 1366×555.

### Alterar o aspeto

- As medidas vivem em `estilo.css`: `.ferramenta` da barra, `.sub-cabecalho`, `.cat-aba`, `.carta`, `.sub-lista`.
- Não voltar a pôr preços/“N opções” em cada botão da barra; o preço é do catálogo e do cursor.
- Manter a altura da barra baixa (≤ 70 px) e a linha ativa fina.
- Não usar `filter`, `backdrop-filter` ou animações contínuas na barra; o jogo 3D partilha o mesmo quadro.

### Alterar o comportamento

- O único caminho para recolher/abrir é `alternarSubBarra()` + `.recolhida`; não criar um segundo estado paralelo.
- A ferramenta ativa é sempre `ui.ferramenta`; o catálogo não deve ter estado próprio de seleção.
- Se mudar `FERRAMENTAS`/`OBRAS`, atualizar `testes/menus.js` e `testes/ui-barra.js` (os textos “Serviços · 7 opções” e
  “Comércio · 13 opções” são verificados).
- Testar sempre os cliques reais na barra, no cabeçalho e no mapa: `testes/ui-barra.js` foi escrito para falhar se um
  clique na UI construir no terreno.

## 10. Referências, commits e capturas

### Git

- Base: `arte/loop-grafico` @ `708d470` — PR #39 (draft, “não fazer merge”).
- `main` equivalente para a UI: `81ff870` (os ficheiros `js/interface.js`, `estilo.css`, `index.html` são idênticos).
- Branch: `deepseek/redesign-barra-construcao`.
- Commit de código: `adbb8dc` (UI), `e976b79` (limpeza CSS) e `80e5d37` (contraste das bloqueadas).
- Commit de documentação/evidências: `1f8e203`.
- PR: `#41` (draft, base `arte/loop-grafico`; depende do #39).

### Evidências (antes → depois)

**1366×555 — barra sem catálogo**

![Antes — barra 1366×555](evidencias/antes/antes-01-barra-1366x555.jpg)
![Depois — barra 1366×555](evidencias/depois/depois-01-barra-1366x555.jpg)

**1366×555 — Comércio expandido**

![Antes — Comércio 1366×555](evidencias/antes/antes-02-comercio-1366x555.jpg)
![Depois — Comércio 1366×555](evidencias/depois/depois-02-comercio-1366x555.jpg)

Recorte da barra + catálogo:

![Recorte — barra e catálogo](evidencias/depois/depois-02-comercio-recorte-1366x555.jpg)

**1366×555 — construção selecionada com catálogo recolhido**

![Antes — recolhido 1366×555](evidencias/antes/antes-03-recolhido-1366x555.jpg)
![Depois — recolhido 1366×555](evidencias/depois/depois-03-recolhido-1366x555.jpg)

**Outras resoluções**

- 1366×768: `evidencias/antes/antes-01-barra-1366x768.jpg` … `evidencias/depois/depois-03-recolhido-1366x768.jpg`
- 1920×1080: `evidencias/antes/antes-01-barra-1920x1080.jpg` … `evidencias/depois/depois-04-servicos-1920x1080.jpg`
  (as imagens “depois” de 1920×1080 foram feitas em modo clássico por limitação do renderizador por software; a barra e o
  catálogo são os mesmos).

### Reproduzir as capturas

```powershell
cd work
node cenas.js "C:\...\work\favela-repo\docs\ui\evidencias\depois" depois
# só uma janela:
$env:JANELA='1366x555'; node cenas.js "C:\...\docs\ui\evidencias\depois" depois
# 1920 em clássico (layout):
$env:JANELA='1920x1080'; $env:MODO='classico'; node cenas.js "C:\...\docs\ui\evidencias\depois" depois
```

As cenas usam “Testar tudo” (cidade cheia), dia 4, 07:00, 3D Baixa; a barra/catálogo não dependem do modo de desenho.

### PR #39

O ciclo de arte (`arte/loop-grafico`) não foi alterado. O PR desta interface é empilhado sobre ele apenas para que as
capturas correspondam à versão visual do print; o diff é exclusivamente de UI/testes/docs. **Não integrar antes do #39.**
