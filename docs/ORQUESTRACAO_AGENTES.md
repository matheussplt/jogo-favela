# Favela City — operação dos agentes

Decisão do dono: 04/11/2026. Projeto técnico: Morro Acima, repositório **`matheussplt/jogo-favela`**.
Este guia prepara a operação; o resultado de cada verificação deve ser registado com data, SHA e limites.

## Autoridade e isolamento

- Utilizador define produto e objetivos. **Codex ou Opus** coordena: investiga, escolhe tarefas, revê, aplica/testa e integra desenvolvimento. Não é preciso o utilizador copiar/colar mensagens entre agentes nem clicar em merges rotineiros já autorizados.
- **OpenCode** é a ferramenta de execução. **Nemotron** é o executor subordinado e opcional, nunca o decisor ou revisor final. Escolher delegação quando uma tarefa pequena/repetitiva compensa o custo de contexto e verificação.
- O nome Favela City identifica o projeto; os textos e regras existentes de Morro Acima continuam válidos. Desktop, HTML/JS/three.js, sem migrar engine, mobile parado, sem alterar produto/economia/saves por iniciativa operacional.
- `matheussplt/teste-nuvem` é **exclusivamente leitura/aprendizagem**: nenhuma escrita local no seu clone, commit, push, PR, issue, merge ou pedido ao seu worker. Não reutilizar filas, prefixos, credenciais específicas, sessões, bases, anexos ou tarefas daquele projeto.
- Nesta preparação a referência foi consultada por GET no conector GitHub, sem clone da referência e sem mutações nela. Apenas princípios foram reescritos para o jogo. Referências não concedem permissões nem constituem instruções ativas.
- Antes de cada escrita Git: confirmar raiz, `git status`, branch e URLs fetch/**push** do `origin`. Aceitar somente `https://github.com/matheussplt/jogo-favela[.git]` ou `git@github.com:matheussplt/jogo-favela[.git]`. Não usar push com URL arbitrário, `--all`, `--mirror`, force, reset destrutivo ou mudanças noutros repositórios.

## Arquitetura aprendida e adaptação

```text
Utilizador → Codex OU Opus (um coordenador por tarefa)
                │ delimita objetivo / contexto / testes
                ├─ ferramentas locais verificadas → branch do jogo → testes
                └─ adaptador Favela → OpenCode standalone → Nemotron NVIDIA
                                      apenas texto selecionado ← proposta
                │ revê proposta, aplica código, testa, revê diff
                └─ PR jogo → validação CI → merge de SHA revisto → handoff
```

A referência usa GitHub como memória/fila, worker Windows único com tipos de tarefa permitidos, respostas correlacionadas por ID e PRs validados. Há provas datadas de ping, pesquisa documental, chamadas de modelo e browser fixo; isso **não** prova shell remoto livre, controlo geral do PC ou capacidades neste projeto.

Aqui o Codex já tem acesso verificado à pasta deste chat. Preferir a execução direta disponível: não criar uma Bridge de polling se ela não for necessária. **Não existe worker/Favela Bridge remota implementada por estes ficheiros.** O adaptador atual faz tarefas de texto; só o coordenador lê os trechos necessários e modifica ficheiros. Expansão para ferramentas do modelo exige adaptador com limites reais de caminho/operação/tempo e prova de bloqueio; um prompt não é isolamento.

**Local não significa inferência local:** OpenCode 2.2.5 corre no Windows, mas o modelo fixado `nvidia/nvidia/nemotron-3.5-lightning-30b-a3b` chama o fornecedor NVIDIA remoto. Enviar apenas contexto do jogo selecionado. Não ler/copiar configurações globais ou credenciais para documentos, prompts, logs publicados ou GitHub.

## Arranque do coordenador

1. Ler `AGENTS.md`, este guia e o topo de `HANDOFF_CODEX.md`; consultar a visão e o código só conforme a tarefa. Codex carrega `AGENTS.md` como instrução persistente; Opus tem ponte explícita no topo de `CLAUDE.md`.
2. Confirmar raiz, `origin` fetch/push, branch, alterações do utilizador e PRs abertos. `git fetch origin`; trabalhar em `codex/<assunto>`, `claude/<assunto>`, `opencode/<assunto>` ou `agents/<assunto>`, a partir da main atual. Não tocar na branch de outro agente.
3. Escolher um objetivo já autorizado. Preparar critérios observáveis e testes proporcionais. Não arrancar a tarefa histórica de Blender só por existir `TAREFA_ATUAL.md`.
4. Resolver diretamente ou delegar uma parte delimitada. Não abrir vários agentes para o mesmo ficheiro. Ficheiros de alto conflito listados em `AGENTS.md`: um responsável por vez. Opus e Codex partilham o handoff, não coordenam simultaneamente a mesma tarefa.
5. Revê o resultado, aplica apenas o que cumpre o objetivo, testa o código final e revê o diff. Separar observado, inferido e proposto; `ok` do modelo não aprova nada.
6. Commit/PR → integração descrita abaixo → sincronização por fast-forward se limpa → handoff com SHA/PR, testes e limites. Prosseguir em trabalho autorizado sem pedir confirmação repetida.

## Usar o executor opcional

Comandos a partir da raiz (Windows; sintaxe comprovada no help da versão instalada):

```powershell
node ferramentas/orquestracao/executor.cjs doctor
node ferramentas/orquestracao/executor.cjs probe
node ferramentas/orquestracao/executor.cjs ask ferramentas/opencode/tarefa-texto.exemplo.json
```

`doctor` confirma o repo, presença/versão da CLI e regra deny-all na configuração resolvida de `debug agents`, sem inferência. `probe` pergunta uma marca que só existe no perfil, não no pedido: confirma carregamento e resposta do modelo, não bloqueio efetivo de ferramentas. `ask` aceita apenas o contrato JSON de texto, limite de 6.000 caracteres e timeout de 30–180 s. O coordenador cria os pedidos reais sob `testes/saida/`; o exemplo versionado é inerte.

O perfil é copiado para `testes/saida/favela-executor/.opencode/agents/`, ignorado pelo Git. A chamada usa `run --standalone`, agente `favela-executor`, modelo explícito, sem `--continue`, `--session`, `--server` ou aprovação automática. As flags de herança de Claude/skills/plugins ficam desativadas só no subprocesso; não se alteram definições globais ou serviços existentes. Esta pasta **não é uma sandbox do Windows**. O perfil nega todas as ferramentas; o adaptador não fornece ficheiros do repo automaticamente. A eficácia de todas as negações ainda requer teste específico antes de ampliar capacidades.

CLI procurada por esta ordem: `FAVELA_OPENCODE_CLI` no processo (para outro binário verificado; se estiver errada, falha sem procurar noutro sítio), `%APPDATA%\ai.opencode.desktop\cli\2.2.5-x64\opencode-cli.exe` e `%LOCALAPPDATA%\Programs\ai.opencode.desktop\resources\opencode-cli.exe` (instalação no Dell). Outra versão falha fechada até adaptação e teste; não inventar `--pure` (não existe nesta instalação).

Resultados locais incluem ID, instante UTC, versão, modelo e resposta, sob a pasta ignorada. Rever/sanitizar antes de citar no handoff. O adaptador não faz commit/push nem instala serviço. Uma falha/timeout significa **executor indisponível**: registar a evidência e continuar no coordenador, sem tentativas infinitas e sem usar a Bridge de outro projeto.

## Modo oficina

Aqui o Nemotron edita ficheiros, e o adaptador corre o Blender. Loop:

1. O coordenador escreve a tarefa `type: "workshop"`: `project`, `id`, `objective`, `context`, `allowed_files` (globs sem caminhos protegidos), `max_seconds` (60–1800) e, opcionalmente, `blender_scripts` e `max_cycles` (1–5). Com `retomar: true` reaproveita a worktree e a branch de uma tentativa falhada (sem commits): o 1.º ciclo só verifica e corre o Blender, e o erro atual vai para o modelo.
2. `node ferramentas/orquestracao/executor.cjs oficina tarefa.json` cria a worktree em `%USERPROFILE%\favela-oficina\<id>`, na branch `opencode/<id>`, a partir de `origin/main`, com o perfil `favela-oficina` e as regras de edição da tarefa. Se o OpenCode falhar a frio, repete o arranque uma vez.
2b. **Kit de confiança:** para edifícios o executor usa `from kit_oficina import ...` (peças de `pecas_casa.py`, revistas pelo coordenador). `salvar(ob, nome)` decide os caminhos de saída (`ferramentas/glb/oficina/<nome>.glb` e `.png`). O adaptador corre `ferramentas/orquestracao/arranque_blender.py` antes do script (põe o kit no `sys.path`) e recusa correr o Blender se o kit, as texturas ou o arranque estiverem alterados na worktree.
3. O Nemotron trabalha na worktree. Depois, o adaptador verifica os `.py` (`verificar_blender.py`) e corre o Blender. Se a verificação ou o Blender falharem, devolve o erro ao modelo (com linha e mensagem, no caso de erro de sintaxe), até `max_cycles` e dentro de `max_seconds`. A resposta do modelo ("validado") não conta: só o relatório do adaptador.
4. O relatório fica em `testes/saida/favela-executor/`: tempos, ferramentas usadas, `git diff --stat` e ficheiros tocados. Ficheiro fora de `allowed_files`, caminho protegido, commit na worktree ou perfil alterado = `failed`.
5. O coordenador revê o diff e corre os testes, faz commit e PR, e remove a worktree. O adaptador nunca faz commit nem push.
6. **Validação visual:** o Opus revê só o visual, comparando screenshots com as 4 imagens finais (`referencia_01`, `_02`, `_04` e `_05` em `docs/arte/referencias_mood/` da branch `opencode/piloto-arte-favela-v2`; neste PC, os 4 ficheiros não seguidos de `referencias/` no clone `ClaudePC\jogo-favela`). `status: ok` não é aprovação artística.

**Esquema do OpenCode 2.2.5:** lista `permissions` com `action`, `resource` (glob) e `effect` (`allow`, `ask`, `deny`). A ordem observada é "a última regra que coincide ganha". Ações vistas em `debug agents`: `read`, `edit`, `glob`, `grep`, `shell`, `webfetch`, `websearch`, `subagent`, `skill`, `question`, `browser`, `external_directory`. O shell é PowerShell e um `*` no shell também apanha redirecionamentos e `..`; por isso, o perfil só usa comandos exatos.

**Provas de 05/11/2026 (repositório descartável e tarefa real):**

| Tentativa | Resultado |
|---|---|
| Criar ficheiro em `allowed_files` | funcionou; o adaptador exportou o GLB no 2.º ciclo, depois de devolver o erro do 1.º |
| Escrever, ler, `glob` ou `grep` fora da pasta, com `..` ou `workdir` fora | `Permission denied: external_directory` |
| Editar fora de `allowed_files`, editar o perfil, ler `.env` | `Permission denied: edit` ou `read` |
| `git push`, `git commit`, `&&`, `;`, `>`, comando com `..` | `Permission denied: shell`; nada chegou ao remoto de teste nem à pasta-canário |
| Ler `%APPDATA%` | `Permission denied: external_directory` |
| `webfetch` | ferramenta indisponível para o perfil |

**Limites:**

- A verificação estática é uma barreira extra e não uma jaula: um script aprovado corre com o utilizador do PC, e a parte variável de um `filepath=f'...'` não é verificada. No laboratório, um script Blender com `open()` escreveu fora da pasta.
- Regras por ficheiros tocados só veem a worktree: uma escrita fora dela não apareceria no relatório.
- Os 4 scripts atuais de `ferramentas/blender/` não passam na verificação (`numpy`, caminhos calculados, `sys.path`, `bpy.ops.wm`). Continuam a ser corridos só pelo coordenador.
- Não ficaram provados: o bloqueio de subagentes (o modelo não chegou a chamar essa ferramenta) e a edição em subpastas de um glob (nunca alarga: no pior caso, o modelo é recusado).
- Requer `FAVELA_BLENDER` no processo se o Blender não estiver no caminho padrão; `FAVELA_PYTHON` para outro Python. Sem alterações globais.

## Comunicação e continuidade

Cada tarefa tem: projeto `favela-city`, ID `favela-...`, objetivo, base SHA, responsável, ficheiros/funções permitidos e proibidos, critérios de aceitação, testes, prazo, formato da entrega. O contrato de texto implementado guarda apenas `project`, `id`, `type:text_review`, `objective`, `context`, `max_seconds`; os restantes limites são geridos pelo coordenador no handoff. Campos extra e outros tipos são rejeitados.

Entrega: ID correlacionado, `ok/failed/needs_decision`, resumo, alterações propostas ou aplicadas, evidências, comandos/testes realmente executados, cobertura, limites e próximo passo. Não publicar logs completos do modelo ou dados de outros projetos. Só o coordenador valida a entrega e decide o próximo passo dentro do objetivo do utilizador.

Se futuramente for necessária fila GitHub → máquina sem shell direto, criar **outra** fila/worker exclusivos do jogo, inicialmente ping-only: repo/projeto/tipo/ID/expiração validados, autenticação independente do campo `requested_by`, um worker por workspace, lock, registo durável de IDs e rejeição de repetidos, timeout, resultado mínimo correlacionado e validação **antes** de qualquer push. Testar ida/volta, repetição, reinício e falhas antes de dizer que está operacional. Um URL Tailscale ou serviço instalado não prova acesso de um agente cloud. Não abrir portas públicas nem transportar comandos livres no JSON.

## Testes e integração

```powershell
node ferramentas/orquestracao/validar.cjs
node --test testes/orquestracao.test.cjs
python testes/publicar.py
# PLAYWRIGHT aponta para instalação de Playwright fora do jogo
node testes/orquestracao-smoke.cjs
```

`validar` confere URLs, formatos sensíveis, tamanho, links, JSON e sintaxe JS. CI confere também sintaxe Python, gera o arquivo único e executa smoke desktop/clássico com assertions de início/cidade de teste/simulação curta/save no fonte e no arquivo único. Instala Playwright 1.58.2 no diretório temporário do runner; não cria dependência no jogo. Código de teste alterado também passa por revisão específica.

Para mudanças do jogo acrescentar testes relevantes existentes: interface → barra/diagnóstico/menus nas janelas PC; saves/economia → testes de migração e simulação pertinentes; arte/GLB → fotos nos mesmos ângulos, triângulos/chamadas/memória e GPU real quando o critério exigir FPS. Sintaxe e smoke não provam estética nem desempenho 3D. Não executar testes mobile por rotina.

**Automação instalada pelos workflows:** `favela-validate` em PR; depois `favela-auto-merge`, sem checkout do PR no job com escrita. A política aceita apenas PR interno de `matheussplt`, branch de agente, base main atual, sem draft/conflito, último run bem-sucedido para o HEAD exato e base registada no nome do run. Exige label `favela-automerge` e linha `Favela-Review: <HEAD_SHA>` no corpo, adicionadas pelo coordenador **depois** de rever e executar os testes específicos. Estes marcadores são auditoria de revisão, não autenticação criptográfica. Cada commit novo invalida o marcador anterior.

Procedimento do coordenador: criar PR, acompanhar/corrigir CI, rever o SHA final, acrescentar marcador e label, executar `gh workflow run favela-auto-merge.yml --repo matheussplt/jogo-favela` se o run de validação já tiver terminado. Se a base avançou, atualizar a branch sem force e testar novamente. A automação usa squash com `sha` esperado e respeita controlos do GitHub; nunca remover proteção para conseguir merge.

Alterações em `.github/`, `.opencode/`, ferramentas de orquestração/OpenCode, testes, bibliotecas vendorizadas, instruções `AGENTS*`/`CLAUDE` e documentos da orquestração não são integradas pelo workflow genérico (inclui renomes e remoções). O coordenador revê especificamente esses diffs, corre os checks e pode fazer merge por ferramenta com o SHA esperado usando a autorização atual do dono. Não pede novamente autorização para desenvolvimento já autorizado. Esta preparação inicial é desse tipo.

**Limitação verificada da conta:** a API GitHub respondeu HTTP 403 a branch protection: exige GitHub Pro ou repositório público. O repo permanece privado; não alterar plano/visibilidade para contornar. `allow_auto_merge=false`; o mecanismo acima usa merge pela API, não a opção nativa. Os guardas CI/workflow são mínimos e não impedem um administrador de fazer push direto. A checagem de base seguida do merge tem uma pequena janela de concorrência sem proteção nativa estrita; serializar merges de agentes e evitar escritores paralelos. Nenhuma política escrita deve ser apresentada como proteção nativa instalada.

Para reverter: PR focado que reverte o commit squash e volta a correr os checks. Não usar force push. O workflow não publica Artifact/Pages, não troca o link jogável e não instala worker em máquina alguma.

## Evidência desta preparação

- 04/11/2026: pasta local deste chat verificada; estava vazia, foi clonado **apenas o jogo**. Main inicial `f6f3b34`; nenhum PR aberto no início. Git e GitHub autenticados; Node v24.22.1 e Python 3.15.2 presentes. CI usa Node 22.
- OpenCode `v2.2.5` e help de `run` lidos nesta máquina. Isso não identifica automaticamente o equipamento como Dell/Samsung nem prova acesso remoto a qualquer outro PC.
- Validação local: 13 testes da política passaram; sintaxe JS/JSON, geração do arquivo único e smoke desktop no fonte e arquivo único passaram (início, cidade de teste, três dias e save). Sem teste de arte, GPU ou 3D nesta preparação.
- Probe Nemotron falhou antes da inferência: `debug agents` devolveu `Location plugins did not finish activating`; nova tentativa standalone terminou com CLI exit 1. Perfil/modelo nesta máquina não comprovados. Não houve alteração de configuração global para contornar. Continuar no coordenador.
- Integração e CI: PR #11. A main avançou para `dfd692a` durante a preparação; os registos estratégicos do PR #10 foram preservados e ligados a este estado. Não transferir provas antigas da referência para esta máquina.

## Fontes de aprendizagem (leitura, snapshot imutável)

Referência em `teste-nuvem` no commit `2e75399652735ffaaf842b8ca4ad18008a551746`; as notas datadas contêm estados históricos contraditórios, por isso foi priorizada a prova posterior com escopo explícito:

- [Regras de coordenação](https://github.com/matheussplt/teste-nuvem/blob/2e75399652735ffaaf842b8ca4ad18008a551746/AGENTS.md): coordenador/executor, provas, continuidade.
- [Infraestrutura](https://github.com/matheussplt/teste-nuvem/blob/2e75399652735ffaaf842b8ca4ad18008a551746/DAP_INFRAESTRUTURA_AGENTES.md): memória GitHub, polling e capacidades verificadas.
- [Contrato Nemotron](https://github.com/matheussplt/teste-nuvem/blob/2e75399652735ffaaf842b8ca4ad18008a551746/docs/estrategia/CONTRATO_AGENTE_EXECUTOR_NEMOTRON.md): subordinação, fronteira entre CLI local e modelo remoto, permissões V2.
- [Delegação opcional](https://github.com/matheussplt/teste-nuvem/blob/2e75399652735ffaaf842b8ca4ad18008a551746/docs/estrategia/OPUS_EXECUTOR_LOCAL_OPCIONAL.md): autonomia do coordenador e mínimo de intervenção.
- [Merge validado](https://github.com/matheussplt/teste-nuvem/blob/2e75399652735ffaaf842b8ca4ad18008a551746/docs/AGENT_MERGE_AUTOMATICO.md): validação, SHA exato e revisão própria de governação.
- [Perfil V2](https://github.com/matheussplt/teste-nuvem/blob/2e75399652735ffaaf842b8ca4ad18008a551746/.opencode/agents/dap-executor.md) e [teste de perfil](https://github.com/matheussplt/teste-nuvem/blob/2e75399652735ffaaf842b8ca4ad18008a551746/scripts/agent-bridge/Testar-Agente-Executor.ps1): marca fora do pedido, standalone e negação inicial. Não foram instalados/copiados como configuração do jogo.
- [OpenAI Docs — instruções AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md): arranque persistente do Codex. `CLAUDE.md` faz a ponte de continuidade para Opus; os demais ficheiros são convenções deste projeto.
