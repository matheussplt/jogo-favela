# AGENTS.md — Morro Acima (para Claude, Codex e outros agentes)

Jogo de construir cidade numa favela do Rio, em HTML + JavaScript puro + three.js. Sem build, sem dependências.
Comece por: [`README.md`](README.md) → [`docs/HANDOFF_CODEX.md`](docs/HANDOFF_CODEX.md) → [`docs/VISAO_E_ROADMAP.md`](docs/VISAO_E_ROADMAP.md).
Regras do dono e diário técnico longo: [`CLAUDE.md`](CLAUDE.md) (consulte por assunto; não precisa ler inteiro).

> **Operação atual (04/11/2026):** ler [`docs/ORQUESTRACAO_AGENTES.md`](docs/ORQUESTRACAO_AGENTES.md). Codex ou Opus coordena, OpenCode/Nemotron é executor opcional. `TAREFA_ATUAL.md` é uma tarefa anterior de Blender, não uma ordem de arranque automático.

> **Diretriz de 09/11/2026:** Codex e Opus são coordenadores paritários, com igual autonomia efetiva dentro das permissões disponíveis. Se um atingir limites, o outro pode assumir após verificar checkpoint, branches e processos ativos, sem trabalho duplicado. O protocolo e os limites do failover estão em [`docs/COORDENACAO_PARITARIA_AGENTES_2026-11-09.md`](docs/COORDENACAO_PARITARIA_AGENTES_2026-11-09.md).

## Regras de ouro

- **Agentes (decisão atual, 04/11/2026):** Codex também pode coordenar este projeto com autonomia de desenvolvimento, commits, pushes e merges após testes/revisão. Opus pode assumir com o mesmo protocolo, sem depender da continuidade da assinatura Codex. A nota de disponibilidade até 19/11 é histórica, não impede esta tarefa.

- **Foco só no NAVEGADOR DE COMPUTADOR (decisão do dono, 2026-10-29).** A versão para celular está **parada**: não gastar tempo,
  testes nem código novo com celular/toque/layout pequeno. Não quebrar de propósito o que já existe, mas não corrigir nem testar
  celular (ex.: `cel3d.js`, `cl-t21.js`, janelas `cel*` do `menus.js`). Só retomar se o dono pedir.

- **Projeto independente do DAP.** `matheussplt/teste-nuvem` só pode ser lido para aprendizagem: zero alterações, commits, PRs, issues, pushes, merges ou tarefas na sua Bridge. Adaptar princípios sem copiar código, dados, configurações, sessões ou documentos operacionais. Único destino de escrita GitHub: `matheussplt/jogo-favela`. Confirmar caminho e URLs fetch/push antes de escrever; não assumir acesso a outro computador.
- **Núcleo separado da tela.** `config`, `mapa`, `simulacao`, `economia`, `faccoes`, `prefeitura`, `save` não podem
  depender de `document`, `window`, `canvas`, `ui`, `camera`, `g3` nem de three.js. A tela só lê `estado` e chama ações do núcleo.
- **Continuar em three.js/WebGL.** Não migrar de engine. Nada de imagem de fundo fingindo cenário: tudo renderizado.
- **Não mexer sem pedido do dono** em simulação, economia, saves e progressão ao fazer mudanças visuais.
- **Textos do jogo em português do Brasil.** Sátira: nomes de empresas, marcas, políticos e facções são inventados.
- **Geografia real do Rio** como referência (morro = favela ou mata; subúrbio só no plano). Ver "Regras de referência" no `CLAUDE.md`.
- Mudança pequena e focada. Sem refatorações não relacionadas. Código novo no estilo do arquivo vizinho (português, comentários curtos).

## Comandos

```bash
python3 -m http.server 8000                    # rodar (ou abrir index.html direto)
python3 testes/publicar.py                     # arquivo único dist/morro-acima.html (não vai para o git)
mkdir -p testes/saida && cd testes/saida       # rode os testes SEMPRE daqui (fotos caem na pasta atual; saida/ é ignorada pelo git)
node ../menus.js nome                          # menus / painel de opções
bash ../rodar-todos.sh                         # regressão completa (~10 min); "erros: []" / "ERROS: []" = passou
```

Playwright vem de `/opt/node22/lib/node_modules/playwright` (ou `PLAYWRIGHT=/caminho`). Chromium em modo software: serve para
comparar versões, **não** para medir desempenho real. Teste novo = arquivo novo em `testes/` + linha em `testes/LEIA-ME.md`.
Qualidade nos testes: `QUALIDADE=baixa` (padrão); Alta/Ultra são lentas demais sem GPU.

## Cuidados

- **Saves** (`localStorage`): `morro-acima-save` (jogo), `morro-acima-modo` (3D/clássico), `morro-acima-qualidade`.
  Mudou o formato do `estado`? Mantenha saves antigos abrindo (`js/save.js`, teste `testes/migra.js`) e acrescente campos com valor padrão.
- **Assets:** não há imagens no jogo (tudo é gerado por código). `referencias/` guarda fotos para consulta (não são carregadas pelo jogo);
  fotos novas entram com licença/fonte no `referencias/CATALOGO.md`. Não commitar `dist/` nem `testes/saida/`.
- **Desempenho desktop:** antes de acrescentar detalhe, pense em instancing/LOD e nas qualidades (`QUALIDADES` em `js/visual3d.js`).
  Meça chamadas de desenho/triângulos com `node testes/ciclo.js` e compare antes/depois. Nada de laços pesados por quadro.
- **Interface:** painéis ficam dentro da janela, nunca tapam o mapa inteiro, e rodinha/clique/toque sobre eles não chegam ao mapa
  (ver `isolarPaineisDoMapa` em `js/interface.js`). Teste em 1366×555 e 1366×768 (`testes/menus.js`, selecionar janelas PC).
- Arquivos grandes (`CLAUDE.md`, `js/desenho3d.js`, `js/modelos3d.js`): leia só a parte necessária (busque por nome de função).

## Branches e coordenação (Claude e Codex)

- **Contexto partilhado no GitHub (pedido do dono, 2026-10-29):** no início, consulte handoff, visão e PRs abertos/recentes; ao terminar, registe decisões, descobertas verificadas, hipóteses e abordagens descartadas relevantes, com branch/commit/PR. Não dependa apenas do histórico privado da conversa. Plano aprovado atual: [`docs/PROMPT_CLAUDE_MELHORIAS.md`](docs/PROMPT_CLAUDE_MELHORIAS.md).

- **Cada agente trabalha na sua própria branch** (`claude/<assunto>` ou `codex/<assunto>`), a partir da branch de referência
  indicada no handoff. Não fazer push na branch do outro nem direto na `main`.
- Antes de editar, `git fetch` e veja o que a outra branch mudou. **Arquivos de alto conflito:** `js/interface.js`, `estilo.css`,
  `js/config.js`, `js/modelos3d.js`, `js/desenho3d.js`, `CLAUDE.md`. Se precisar mexer neles, avise no PR/descrição
  e mantenha o diff pequeno; prefira commits pequenos e frequentes.
- Mudanças em PRs separados por assunto. **Merges de desenvolvimento já autorizados pelo dono em 04/11/2026:** coordenador revê o diff, executa os testes apropriados, corrige falhas e integra o SHA exato sem pedir cliques rotineiros. Pipeline automático exige a política de `docs/ORQUESTRACAO_AGENTES.md`. Alterações à própria governação/CI exigem revisão específica do coordenador, que pode integrar usando a autorização atual. Nunca desativar guardas para passar. Publicação do link jogável continua separada e só ocorre quando pedida.
- Delegar só quando compensar: objetivo, base SHA, ficheiros permitidos, testes, prazo e entrega delimitados; um responsável por ficheiro de alto conflito. Nemotron é opcional, não toma decisões de produto nem faz a revisão final. O adaptador atual é apenas texto, sem ferramentas; Codex/Opus aplica e testa propostas. Inferência NVIDIA é remota, mesmo com CLI local.
- Falhou ligação/modelo? Registar limite e continuar com as ferramentas disponíveis. Não inventar uma execução local, não usar a Bridge de outro projeto e não criar serviço/worker por pressuposto.
- Ao terminar: atualize `docs/HANDOFF_CODEX.md` (estado, o que mudou, testes feitos / não feitos) e `docs/VISAO_E_ROADMAP.md` se algo foi decidido.
- Diga com clareza o que foi **testado** e o que ficou **por verificar**.

## Dono do projeto (importante para o tom)

Tem TDAH e não é programador: explique em passos curtos, sem jargão, e relembre onde estamos (versão, o que foi feito, próximo passo).
Responda em português. Decisões de produto são do dono: proponha, não decida sozinho.
