# Plano: Dell + OpenCode + Blender para o Morro Acima

> Origem: brainstorm do dono com o ChatGPT (31/10/2026), analisado pelo Claude contra o código real deste repositório.
> **Estado: proposta.** Nada aqui está aprovado como trabalho até o dono dizer "sim" (ver as 3 decisões no fim).
> Este documento é para agentes (Claude e OpenCode) e para o dono consultar.

## 1. Em 3 linhas

1. A ideia boa do brainstorm é **o Claude coordenar e o OpenCode executar** tarefas repetitivas, com o dono só a aprovar. Isso é viável e simples.
2. O **Blender não é o primeiro passo**: o jogo não tem nenhum arquivo 3D, tudo é gerado por código (`js/modelos3d.js`). O OpenCode pode escrever esse código direto, no mesmo estilo.
3. O primeiro uso real do Dell para o jogo é **medir o FPS numa placa de vídeo de verdade** (Intel UHD 620). Nunca foi medido.

## 2. O que o código mostra (fatos verificados)

| Fato | Onde | Porque importa |
|---|---|---|
| Não há modelos 3D nem imagens no jogo; casas, caixas d'água, fios etc. são funções JS | `AGENTS.md` ("Assets"), `js/modelos3d.js` (ex.: `caixaDagua3d`, `caixaFavela3d`) | Blender → GLB seria uma arquitetura nova, não um encaixe |
| O three.js do projeto não inclui o leitor de GLB (`GLTFLoader`) | `js/lib/three.min.js` | Para usar GLB era preciso juntar mais uma biblioteca |
| O jogo publicado é **um arquivo só** (`dist/morro-acima.html`) | `testes/publicar.py` | Cada GLB teria de ir embutido (base64) no HTML, e o link fica mais pesado |
| Já existe o ciclo "pedir → programar → fotografar antes/depois → medir custo" | `testes/ciclo.js`, `testes/casas.js`, `referencias/CATALOGO.md` | É exatamente o fluxo que o brainstorm queria inventar; já está pronto |
| Vista do morro (Baixa): ~4.260 chamadas de desenho e ~1,9 milhões de triângulos | `docs/HANDOFF_CODEX.md` (melhoria C) | É o orçamento atual de referência |
| FPS nunca foi medido com GPU (só Chromium por software) | `docs/VISAO_E_ROADMAP.md`, sugestão 9 | O Dell resolve isto |

### Sobre as imagens de referência do brainstorm

- **Prédio do CGTrader** ("Favela Inspired Old Post Apocalyptic"): **826 mil triângulos num prédio só**. É cerca de 40% da vista inteira do morro hoje. Não serve para o navegador sem refazer do zero. Serve como referência visual.
- **"Little Favelas" e "POLY PRO Favela"** (lojas de assets da Unity): são pagos e a licença tem de ser lida antes de usar fora da Unity. Estilo cartoon/low-poly, diferente da meta atual do jogo (realista, tipo Cities: Skylines). Ver decisão 2.
- O que essas imagens mostram de bom (fios, postes, ar-condicionado, toldos, lojinhas, pichação, caixas d'água) **já existe em grande parte** no jogo (sessão 23). O ganho está em variação e acabamento, não em itens novos.

## 3. O fluxo proposto (o mais simples que funciona)

```
Dono (iPhone, app Claude) → Claude escreve a tarefa num arquivo
  → Claude corre:  opencode run "<tarefa>"   (no Dell, via Remote Control)
  → OpenCode altera código numa branch opencode/<assunto> e grava relatório
  → Claude corre os testes e fotos (testes/ciclo.js), mede custo, revê o diff
  → Claude mostra ao dono antes/depois no telemóvel → dono aprova → PR
```

- **Sem** servidores, filas, painéis ou Tailscale nesta fase: o acesso pelo iPhone já existe (app Claude + Remote Control no portátil).
- Pasta de trabalho: `ferramentas/opencode/` (modelo de tarefa) e `testes/saida/opencode/` (resultados, fora do git).
- `opencode run` precisa ser **confirmado na versão instalada** no Dell (`opencode --help`).
- Modelos grátis do OpenCode: listar no Dell com `opencode models`. Os nomes do brainstorm (GLM, DeepSeek, MiMo, Nemotron) **não foram verificados**. Modelos grátis podem guardar o que recebem: **só para este jogo, nunca para o DAP**.
- **Codex fora do plano (decisão do dono, 31/10/2026):** a assinatura acaba a **19/11/2026** e não será renovada. Nenhuma etapa depende dele; a revisão fica com o Claude.

## 4. Primeiro protótipo (pequeno, 1 tarde)

Escolha: **telhado de fibrocimento nas casas baixas da favela**. Já está na lista de problemas visuais (`PROXIMA_SESSAO.md` §4) e é uma função só.

1. Claude escreve a tarefa com `ferramentas/opencode/TAREFA_MODELO.md`.
2. OpenCode altera só `casaFavela3d` em `js/modelos3d.js`, numa branch própria.
3. Claude roda `node testes/ciclo.js` (antes/depois) e compara chamadas de desenho e triângulos.
4. Critério de sucesso: o dono vê a diferença na foto **e** o custo sobe menos de 2%.
5. Se o OpenCode falhar ou fizer pior que o Claude sozinho, registamos e paramos (sem insistir).

**Blender só entra depois**, se uma peça não der para fazer bem por código (ex.: algo muito orgânico). Aí o teste é 1 GLB pequeno, medido.

## 5. Ordem no Dell (só o que toca o jogo)

| Fase | O quê | Tempo | Quem |
|---|---|---|---|
| 1 | Migração (já preparada noutro repo) | — | feito à parte |
| 2 | Abrir o jogo no Chrome do Dell e medir FPS em Baixa e Média (`testes/perf3d.js` ou contador do navegador) | ~15 min | Claude via Remote Control |
| 3 | `opencode --help` e `opencode models`: confirmar `run` e quais modelos grátis existem | ~10 min | Claude |
| 4 | Protótipo do §4 | ~1 tarde | Claude + OpenCode |
| 5 | Blender (só se o §4 pedir) | — | depois |

Fora deste repositório (não misturar): Steam/GeForce NOW, auditoria de hardware do Dell, Cities: Skylines II.
Nota honesta: Cities: Skylines II na UHD 620 **não é realista**; o caminho é ver se está no GeForce NOW.

## 6. Decisões do dono (pendentes)

1. **Aprovar o protótipo do §4** (OpenCode faz o telhado, Claude revê)?
2. **Estilo:** continuar realista (meta Cities: Skylines, como até agora) ou mudar para cartoon/low-poly como "Little Favelas"? Recomendação: continuar realista.
3. **Medir FPS no Dell** assim que ele estiver montado? Recomendação: sim, é o passo mais útil e não mexe em nada.
