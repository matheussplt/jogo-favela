# Visão e Roadmap — Morro Acima

> Operação aprovada em 04/11/2026: Codex ou Opus coordena com Nemotron opcional e merges de desenvolvimento após testes/revisão, exclusivamente no jogo. Ver [`ORQUESTRACAO_AGENTES.md`](ORQUESTRACAO_AGENTES.md). Esta preparação não inicia as tarefas de arte/Blender nem muda prioridades de produto.

Duas partes bem separadas: **(A) o que o dono já decidiu** (fonte: `CLAUDE.md` e `PROXIMA_SESSAO.md`, com a sessão em que foi dito) e
**(B) sugestões** de quem escreveu este documento (**NÃO aprovadas**: precisam do OK do dono antes de virarem trabalho).
Estado atual do código e como rodar: [`HANDOFF_CODEX.md`](HANDOFF_CODEX.md).

---

## A. Decisões e pedidos do dono (já definidos)

### Conceito e identidade
- Jogo de construir cidade, isométrico/3D, nos moldes de **SimCity 3000 e Cities: Skylines**, numa **favela do Rio de Janeiro**.
  O centro do jogo é **construir e gerir** a favela; facções, licitações e sátira são camadas por cima (sessões 4 e 5).
- A cidade cresce **para cima**: barraco → alvenaria → laje → puxadinho com mais andares.
- O jogador é o **prefeito do Rio**; tom adulto de **sátira à GTA**, sem violência gráfica (só ícones, avisos e efeitos simples).
- **Sátira obrigatória:** nada de nomes reais de facções, políticos, empresas ou marcas (paródias que um carioca reconhece);
  clubes de futebol podem ter nome e cores, **sem escudo** e **sem ligação com facção**.
- **Geografia real do Rio** (sessão 21): no Rio não existe subúrbio no morro. Encosta = favela ou mata; subúrbio só no plano.
  Referências de bairros: Vila Valqueire, Tijuca, Méier, Vila da Penha, Irajá, Bangu; favelas Juramento, Serrinha, Rocinha, Santa Marta,
  Alemão (referência de favela = **Zona Norte**, sessão 23).
- Idioma dos textos do jogo: **português do Brasil**.

### Experiência pretendida
- Meta gráfica (sessões 11, 19 e 21): abrir o 3D e sentir **"um city-builder 3D de verdade, não um protótipo web com objetos 3D"** —
  cidade densa até o horizonte, morros com favela, Cristo e baía ao fundo, luz de fim de tarde, atmosfera, materiais sujos e variados.
  Referências: `referencias/01-META-GRAFICA-...jpg` e `referencias/12-META-FINAL-...jpg`.
- Direção de arte (sessão 23): pesquisar o elemento em **foto real**, registrar no `referencias/CATALOGO.md`
  (Observado / Inferido / Decisão artística), comparar técnicas, fotos antes/depois. "Não é mais polígono, é ficar reconhecível como o Rio."
- **Foco só no navegador de computador; a versão para celular está parada** (decisão do dono, 2026-10-29). O código de toque/celular existe, mas não recebe correções nem testes novos. Presets de qualidade (Baixa a Ultra) continuam.
- Dia do jogo dura **2,4 minutos** em 1x (pedido do dono, sessão 23).
- Mar sem lanchas ("o mar do Rio não é tão vivo"); praia, orla (Copacabana/Ipanema) e **Maracanã e Cristo Redentor construíveis**.

### Ciclo principal (já implementado)
Rua/escadaria → moradia → água → **lojas e transporte dão emprego → emprego dá renda → renda + serviços fazem a casa subir (ou descer)** →
famílias prósperas mudam-se para o subúrbio (casa → muro → prédio → prédio com portaria) → mais impostos/IPTU → novas áreas compradas.
Por cima: facções disputando zonas, tiroteios/operações, **licitações** (dinheiro rápido) que sobem o **risco da Polícia Federal**
(passou de 40%: pode haver prisão e o vice assume). Guia completo: [`GUIA_DO_JOGADOR.md`](GUIA_DO_JOGADOR.md).

### Restrições de arquitetura (sessão 16)
- Continuar **web: JavaScript + three.js**; **não migrar** de engine.
- **Núcleo separado da tela** (simulação, economia, saves) para, no futuro, empacotar para desktop (Steam) e celular (Android/iOS).
- Mudanças visuais **não** mexem em simulação, economia, saves nem progressão (regra da sessão 19).

### Ordem de prioridade dada pelo dono (sessão 22)
1º gráficos (pelo ciclo da direção de arte) → 2º mar e praia (**feito** na sessão 23) → monumentos Maracanã e Cristo (**feito**) →
"ouvir o dono depois de ele testar a v0.8.7".

### Ideias que o dono aceitou como roadmap (do `CLAUDE.md`; ainda **não implementadas**, ordem a combinar)
Chuva e deslizamento, muro de contenção, desabamento de prédio irregular da milícia (0.9); luz e gatos (0.10); quadra, posto de saúde,
igreja, associação, eleições (0.11); sons gerados no navegador, mototáxi subindo o morro (1.0); interface estilo Cities (minimapa, painel de serviços);
bairros novos jogáveis (orla, Centro com porto e VLT); separar o núcleo da tela.

---

## A.1. Etapa aprovada após análise do Codex (dono, 2026-10-29)

Implementar: (1) barra superior que caiba com valores maiores; (2) diagnóstico prioritário no painel da casa selecionada, muito clean, com detalhes opcionais e sem multiplicar marcadores nas casas atingidas; (3) variação das silhuetas dos conjuntos da favela, pelo ciclo de arte e sem mexer nas mecânicas.

Estado: **implementado em 2026-10-30 e integrado na `main`** pelos PRs #3 (`f19a1e8`) e #4 (`5ba563b`); confirmado em 04/11/2026 na main `e47db81` (ver `HANDOFF_CODEX.md`: barra de cima, diagnóstico da casa e silhuetas da favela). Prompt e critérios: [`PROMPT_CLAUDE_MELHORIAS.md`](PROMPT_CLAUDE_MELHORIAS.md). O item visual 10 da tabela B fica substituído por este escopo limitado; não significa aprovação de cada exemplo antigo (como piscininhas).

As propostas 4 e 5 da análise do Codex (tutorial e minimapa) **não foram aprovadas nesta etapa**. As ideias históricas abaixo não autorizam a sua implementação. A proposta de diagnóstico não inclui um painel global de serviços.

---

## B. Sugestões (NÃO aprovadas — para discutir com o dono)

Prioridade = impacto para quem joga ÷ esforço. Esforço: **P** pequeno (horas), **M** médio (1–2 dias), **G** grande (vários dias).

| # | Sugestão | Tipo | Impacto | Esforço | Depende de | Pronto quando |
|---|---|---|---|---|---|---|
| 1 | Jogar a v0.8.7 de ponta a ponta e anotar o que incomoda (o robô não substitui) | Processo | Alto | P | — | Lista de 5–10 pontos do dono |
| 2 | Menus: **categorias/abas no painel de Comércio** (13 opções: "bebidas e gás", "serviços pessoais"...) e atalho de teclado para recolher | Interface | Médio | P | OK do dono para agrupar | Todas as opções a ≤ 1 clique, sem rolar no 1366×768 |
| 3 | Minimapa com alertas e painel de serviços (água/esgoto/luz em %) estilo Cities | Interface | Alto | M | #1 | Minimapa clicável; alertas somem ao resolver; não tapa o mapa |
| 4 | Revisar a sequência de objetivos/tutorial (`OBJETIVOS` em `js/simulacao.js`, hoje 22 objetivos com prêmio e dica) | Progressão | Alto | M | #1 | Primeiras 30 min jogáveis sem ler a ajuda |
| 5 | Afinar economia depois de o dono jogar (`testes/robo.js` ajuda a achar extremos) | Mecânica | Alto | M | #1 | Curva de dinheiro/população sem "quebra" em 100 dias de teste |
| 6 | Chuva forte + deslizamento + muro de contenção (já no roadmap do dono, 0.9) | Mecânica | Alto | G | #5 | Teste automático da chuva e do risco por encosta |
| 7 | Som simples gerado no navegador (sem arquivos) | Experiência | Médio | M | — | Liga/desliga; não pesa no celular |
| 8 | Separar o núcleo da tela (eventos no lugar de `avisar`, guarda-save trocável) | Arquitetura | Médio (futuro Steam/celular) | G | — | Núcleo roda em Node sem `window` (teste novo) |
| 9 | Orçamento de desempenho: medir em PC real (com GPU) e criar gancho de FPS por qualidade | Desempenho | Alto | M | PC real | Tabela de FPS por qualidade/aparelho no `HANDOFF` |
| 10 | Silhuetas da favela: escopo limitado aprovado em A.1 (ver prompt); restantes exemplos antigos não aprovados | Visual | Médio | M | Fotos reais (catálogo) | Antes/depois com o ciclo de arte |
| 11 | Instanciar gente/churrasco da laje para aliviar o desenho | Desempenho | Médio | M | #9 | Chamadas de desenho ≤ valor atual (3.856 na vista do morro/Baixa) |
| 12 | Mais monumentos (Pão de Açúcar com bondinho, Arcos da Lapa, Igreja da Penha, Madureira) | Conteúdo | Médio | M cada | OK do dono | Teste no estilo `testes/monumentos.js` |

Observações:
- 1 vem antes de tudo: o próprio dono pediu para "ouvi-lo" após testar a v0.8.7.
- 6, 8 e 12 já aparecem como ideias no `CLAUDE.md`; as demais são **minhas** e só valem se o dono aprovar.
- O "próximo maior salto visual" e os maiores problemas visuais conhecidos estão em `PROXIMA_SESSAO.md`, seção 4.

## Como manter este documento
Ao fechar uma tarefa, mova o item para a seção A (se o dono decidiu) ou marque como feito; nunca promova uma sugestão da seção B
a "decisão" sem registrar quando e como o dono aprovou.
