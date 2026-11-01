# Plano: Dell + OpenCode + Blender para o Morro Acima

> Origem: brainstorm do dono com o ChatGPT (31/10/2026), analisado pelo Claude contra o código real deste repositório.
> **Estado:** decisões do dono tomadas a 31/10/2026 (ver §6). Prova do Blender por script feita na nuvem (§7).
> Este documento é para agentes (Claude e OpenCode) e para o dono consultar.

## 1. Em 3 linhas

1. A ideia boa do brainstorm é **o Claude coordenar e o OpenCode executar** tarefas repetitivas, com o dono só a aprovar. Isso é viável e simples.
2. O jogo não tem nenhum arquivo 3D (tudo é código em `js/modelos3d.js`), mas o dono quer testar o **Blender gerando GLB por script**. A prova (§7) mostra que **funciona e é barato**; falta as casas ficarem mais bonitas que as atuais.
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

## 6. Decisões do dono (31/10/2026)

1. **Protótipo aprovado.**
2. **Estilo e Blender:** quer o visual **próximo das imagens de referência** (detalhes urbanos tipo "POLY PRO Favela", favela colorida) e acredita que o **Blender gerando GLB por script, operado pelo OpenCode**, pode ser o grande salto visual. Por isso o protótipo passa a usar o Blender (§7), e não só código JS.
3. **Medir FPS no Dell: sim**, assim que estiver montado.

## 7. Prova do Blender por script (feita na nuvem, 31/10/2026)

- `ferramentas/blender/casas_favela.py`: gera 8 variantes de casa (1 a 4 andares, tijolo/reboco/pintada, janelas com grade, pilares,
  laje com caixa d'água, vergalhão e varal ou telha de fibrocimento, escada externa), com **sombra de contato assada nas cores**
  e **1 material só** por casa. Corre **sem abrir o Blender** (`blender -b -P ...` ou pacote Python `bpy` 4.2). 20 s para as 8. GLB: 0,9 MB (sem compressão).
- `testes/glb.js`: troca, **só na página de teste**, as casas soltas da favela pelas do GLB e fotografa antes/depois. O jogo **não foi alterado**.
- **Resultado medido** (Baixa, Chromium por software, 45 casas trocadas):

| Vista | Chamadas de desenho antes → depois | Triângulos antes → depois |
|---|---|---|
| morro | 4.259 → 3.686 (**−13%**) | 1,90 M → 1,93 M (+1,6%) |
| favela | 2.435 → 2.108 (−13%) | 1,83 M → 1,86 M (+1,6%) |

- **Conclusão honesta:** o caminho **funciona e é barato** (até alivia o desenho). Mas esta 1.ª versão das casas **ainda não é mais bonita**
  que as casas atuais: são grandes demais (1 bloco no lote inteiro), só têm cor lisa (sem textura de tijolo) e ficam mais escuras.
  O salto visual não vem do Blender sozinho; vem de **modelar bem** (tamanho certo, casinhas divididas no lote, textura/atlas, detalhes).
- Só as casas soltas mudaram; a maior parte da massa da favela são as fileiras junto aos becos (`escadaria3d`), que ficaram iguais.
- **Próximos passos do protótipo:** (a) casas menores e divididas como as atuais; (b) textura de tijolo/reboco num atlas pequeno;
  (c) comparar de novo; (d) só se ganhar na foto, ligar no jogo de verdade (carregar GLB embutido no `dist/`, sem biblioteca extra:
  o leitor mínimo do `testes/glb.js` chega). Este trabalho repetitivo de "afinar o script e refazer a foto" é o que o OpenCode pode fazer.

## 8. Casa-modelo (1.ª casa "de autor" no Blender, 01/11/2026)

- **Base escolhida:** `favela-n4-v17` (exportada do código, §7/PR #7): tijolo aparente, 3 pisos, laje reta, janelas simples, caixa d'água.
  É a casa "média" da favela: nem barraco, nem especial, nem loja. Se ficar boa, serve de molde para as outras.
- **Script:** `ferramentas/blender/casa_modelo.py` (parâmetros no topo + `VARIANTES`). Usa **as mesmas texturas do jogo**
  (`node ferramentas/exportar-texturas.js` → `ferramentas/blender/texturas/`), por isso não destoa.
- **O que melhorou:** 3 volumes de alturas diferentes (A 3 pisos com o último recuado, B 2 pisos, C no fundo com telha meia-água);
  borda de laje saliente em cada piso (lê-se "andar a andar"); pilares de concreto nas quinas do tijolo; cada piso um pouco torto
  (autoconstrução); térreo rebocado + andar de cima no tijolo; piso inacabado com ferros de espera; varanda de laje com grade;
  escada externa de degraus soltos; 2 caixas d'água sobre base de concreto; varal com roupa; bandeira (Flamengo/Vasco, sem escudo);
  pichação; ar-condicionado.
- **Custo:** 760–1.480 triângulos, 8 materiais, 340–415 KB por GLB (sem compressão). 4 variantes: base, baixa, rebocada, sem_escada.
- **No jogo** (`node testes/casa_modelo.js PREFIXO`, só na página de teste, 12 de 45 casas trocadas, Baixa, Chromium por software):

| Vista | Chamadas de desenho | Triângulos |
|---|---|---|
| morro | 11.557 → 11.393 (−1,4%) | +0,2% |
| favela | 6.108 → 5.993 (−1,9%) | +0,2% |
| noite | 6.276 → 6.155 (−1,9%) | +0,2% |

- **Leitura honesta:** encaixa no estilo (mesmas texturas e cores) e não pesa. Falta: (a) janelas acesas de noite (o jogo usa uma
  textura própria; o GLB ainda não); (b) a casa tem 3 pisos — não serve para as casas de nível 5 (precisa de variante alta);
  (c) o embasamento na encosta continua a ser posto pelo jogo. Ainda **não está ligada no jogo de verdade**: isso só com o OK do dono.
- **Próximo (bom para o OpenCode no Dell):** variantes por nível (1 a 5 pisos), cores pintadas (`PINTADAS_FAVELA`), janelas de noite,
  e só depois ligar no jogo (carregar o GLB embutido no `dist/`).

## 9. Biblioteca de casas de 1 a 5 pisos (01/11/2026)

Pedido do dono: poucas casas, mas **diferentes de verdade** (silhueta, aberturas, cobertura, terraço, estado da obra), com as
mesmas peças e materiais; as 36 originais ficam como alternativa; nada muda no jogo sem nova autorização; comparar antes de integrar.

- **Peças partilhadas:** `ferramentas/blender/pecas_casa.py` (volume de andares, telha, cobertura leve, caixa d'água no suporte,
  varal, bandeira, varanda, escada externa, pilotis, esqueleto de obra, churrasqueira, tanque, pichação). A casa-modelo passou a usar
  o mesmo kit (sai igual: mesmos 1.482 triângulos).
- **Tipos** (`ferramentas/blender/biblioteca_casas.py` → `ferramentas/glb/biblioteca/`):

| Pisos | Tipo | O que a distingue |
|---|---|---|
| 1 | barraco_telha | telha caindo para a frente, puxadinho de zinco, quintal com muro, caixa num suporte de madeira |
| 1 | laje_pronta | pintada, laje com mureta e ferros de espera (à espera do 2.º andar), 2 portas, toldinho de zinco |
| 2 | sobrado_estreito | 4,3 m de frente, telha no topo, corredor com escada externa até à laje de um anexo com área coberta |
| 2 | casa_em_L | duas cores (cada piso pintado numa época), ala de 1 piso vira terraço com churrasqueira e bandeira |
| 3 | balanco | térreo recuado, 2 pisos em balanço sobre pilares, sacada, área coberta na laje |
| 3 | casa-modelo (+ sem_escada) | a já aprovada |
| 4 | torre_em_obra | estreita, 4.º piso só com pilares/vigas/ferros, varandas de tamanhos diferentes, anexo de zinco |
| 4 | predio_aluguel | 4 pisos iguais de casa de vila, escada externa em ziguezague, 2 portões com marquise, janelas de grade |
| 4 | puxadinho_beco | 2 pisos que avançam em balanço sobre o beco (pilares), telha de zinco em cima, laje do corpo baixo é terraço |
| 5 | escalonada | sobe o morro em degraus, cada recuo é um terraço |
| 5 | torre_terraco | 4 pisos fechados + meio piso; o resto da laje é terraço coberto de fibrocimento com churrasqueira |
| 5 | duas_casas | duas casas coladas: baixa e larga de 3 pisos + alta e estreita de 5 recuada, com varandas |

- **Texturas partilhadas:** a cor passou a ir no material (`baseColorFactor`) e a imagem é a do jogo sem tinta. Assim as casas usam
  as MESMAS 10 imagens. Sem isto, a biblioteca gastava +17 MB de textura; com isto, +1,5 MB.
- **Comparação no jogo** (`node testes/biblioteca.js PREFIXO`, modo "Testar tudo" com níveis espalhados de 0 a 5, as 45 casas da
  favela trocadas, Baixa, Chromium por software):

| Medida | Originais | Biblioteca |
|---|---|---|
| Chamadas de desenho (favela / morro / cima / perto) | 6.030 / 11.455 / 6.433 / 2.478 | −4,0% / −3,1% / −4,0% / −4,4% |
| Triângulos | 3,05–3,26 M | +0,1% a +0,5% |
| Malha das casas na placa | 35,5 MB | 37,4 MB |
| Textura na placa | 20,3 MB | 21,8 MB |
| Memória do JavaScript | 111 MB | 126 MB (parte é do próprio teste, que carrega os GLB em texto) |
| FPS | não confiável nesta máquina (sem placa de vídeo: 1–3 FPS, varia ±50% entre corridas) | medir no Dell |

- **Leitura honesta:** desenha MENOS chamadas, quase os mesmos triângulos, pouca memória a mais. De longe a diferença é pequena
  (a massa da favela são as casas junto aos becos, `escadaria3d`, que não mudaram); de perto, as casas novas leem-se muito melhor.
  Falta: janelas acesas de noite, mais de 1 modelo para 4 e 5 pisos (na cidade de teste, a torre repetia-se 27 vezes) e integrar
  (só com OK do dono).

- **4 tipos novos de 4 e 5 pisos (01/11/2026, OpenCode, branch `opencode/biblioteca-4-5-pisos`):** `predio_aluguel` (1.230 tri),
  `puxadinho_beco` (430), `torre_terraco` (570) e `duas_casas` (976); peça nova `escada_lances` em `pecas_casa.py`.
  Números, fotos e limites em `docs/relatorios/2026-11-biblioteca-4-5-pisos-opencode.md`.

**Próximo (decisão do dono, 01/11/2026): fica para o Dell com o OpenCode.** A tarefa exata (2 casas novas de 4 pisos e 2 de 5,
regras, limites, testes com a placa de vídeo e o relatório) está em `ferramentas/opencode/TAREFA_ATUAL.md`; o `AGENTS.md` aponta para lá.
