# AGENTS.md — Morro Acima (para Claude, Codex e outros agentes)

Jogo de construir cidade numa favela do Rio, em HTML + JavaScript puro + three.js. Sem build, sem dependências.
Comece por: [`README.md`](README.md) → [`docs/HANDOFF_CODEX.md`](docs/HANDOFF_CODEX.md) → [`docs/VISAO_E_ROADMAP.md`](docs/VISAO_E_ROADMAP.md).
Regras do dono e diário técnico longo: [`CLAUDE.md`](CLAUDE.md) (consulte por assunto; não precisa ler inteiro).

> **NOVO OBJETIVO ESTRATÉGICO APROVADO (04/11/2026) — orquestração autónoma do Favela City.** Antes de propor mudanças na infraestrutura ou na comunicação entre agentes, ler [`docs/estrategia/OBJETIVO_ORQUESTRACAO_AUTONOMA.md`](docs/estrategia/OBJETIVO_ORQUESTRACAO_AUTONOMA.md) e [`docs/estrategia/ESTADO_ORQUESTRACAO.md`](docs/estrategia/ESTADO_ORQUESTRACAO.md). **Nesta fase só documentação; sem alterações globais.** `matheussplt/teste-nuvem` é estritamente leitura; escrita e futuros merges automatizados só em `matheussplt/jogo-favela` após validações. Não substituir a tarefa operacional corrente do OpenCode.

> **OpenCode: a tua tarefa de agora está em [`ferramentas/opencode/TAREFA_ATUAL.md`](ferramentas/opencode/TAREFA_ATUAL.md).** Lê-a primeiro e faz só o que lá está.

## Regras de ouro

- **Agentes (decisão do dono, 2026-10-31):** o Codex só está disponível até **19/11/2026** (assinatura não renovada): não planear trabalho que dependa dele. O **OpenCode** pode executar tarefas escritas pelo Claude, numa branch `opencode/<assunto>` (ver [`docs/PLANO_DELL_OPENCODE_BLENDER.md`](docs/PLANO_DELL_OPENCODE_BLENDER.md)).

- **Foco só no NAVEGADOR DE COMPUTADOR (decisão do dono, 2026-10-29).** A versão para celular está **parada**: não gastar tempo,
  testes nem código novo com celular/toque/layout pequeno. Não quebrar de propósito o que já existe, mas não corrigir nem testar
  celular (ex.: `cel3d.js`, `cl-t21.js`, janelas `cel*` do `menus.js`). Só retomar se o dono pedir.

- **Projeto independente do DAP.** Não importar código, dados, configurações, nomes ou documentos do projeto DAP.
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
- **Desempenho:** 3D roda no celular. Antes de acrescentar detalhe, pense em instancing/LOD e nas qualidades (`QUALIDADES` em `js/visual3d.js`).
  Meça chamadas de desenho/triângulos com `node testes/ciclo.js` e compare antes/depois. Nada de laços pesados por quadro.
- **Interface:** painéis ficam dentro da janela, nunca tapam o mapa inteiro, e rodinha/clique/toque sobre eles não chegam ao mapa
  (ver `isolarPaineisDoMapa` em `js/interface.js`). Teste em 1366×555, 1366×768, tablet e celular (`testes/menus.js`).
- Arquivos grandes (`CLAUDE.md`, `js/desenho3d.js`, `js/modelos3d.js`): leia só a parte necessária (busque por nome de função).

## Branches e coordenação (Claude e Codex)

- **Contexto partilhado no GitHub (pedido do dono, 2026-10-29):** no início, consulte handoff, visão e PRs abertos/recentes; ao terminar, registe decisões, descobertas verificadas, hipóteses e abordagens descartadas relevantes, com branch/commit/PR. Não dependa apenas do histórico privado da conversa. Plano aprovado atual: [`docs/PROMPT_CLAUDE_MELHORIAS.md`](docs/PROMPT_CLAUDE_MELHORIAS.md).

- **Cada agente trabalha na sua própria branch** (`claude/<assunto>` ou `codex/<assunto>`), a partir da branch de referência
  indicada no handoff. Não fazer push na branch do outro nem direto na `main`.
- Antes de editar, `git fetch` e veja o que a outra branch mudou. **Arquivos de alto conflito:** `js/interface.js`, `estilo.css`,
  `js/config.js`, `js/modelos3d.js`, `js/desenho3d.js`, `CLAUDE.md`. Se precisar mexer neles, avise no PR/descrição
  e mantenha o diff pequeno; prefira commits pequenos e frequentes.
- Mudanças em PRs separados por assunto. **Merge e publicação só com ordem do dono.**
- Ao terminar: atualize `docs/HANDOFF_CODEX.md` (estado, o que mudou, testes feitos / não feitos) e `docs/VISAO_E_ROADMAP.md` se algo foi decidido.
- Diga com clareza o que foi **testado** e o que ficou **por verificar**.

## Dono do projeto (importante para o tom)

Tem TDAH e não é programador: explique em passos curtos, sem jargão, e relembre onde estamos (versão, o que foi feito, próximo passo).
Responda em português. Decisões de produto são do dono: proponha, não decida sozinho.
