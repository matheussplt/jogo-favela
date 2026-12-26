# CLAUDE.md — Morro Acima

Jogo de construir cidade numa favela do Rio, em HTML + JavaScript puro + three.js, sem build e sem dependências. Este ficheiro só guarda o que não se vê no código. O resto está em `docs/` (tabela no fim).

## O dono e como trabalhar com ele

- O Matheus não é programador e tem TDAH. Explica em passos curtos, sem jargão, porque textos longos e técnicos o perdem.
- Escreve em português. Responde no mesmo tom (Portugal ou Brasil). Os textos do jogo são sempre em português do Brasil.
- Começa pelo urgente e pelo que está pendente. Uma ação concreta por ponto. Perguntas só no fim.
- Em cada resposta relembra onde estamos: versão, o que foi feito, próximo passo. No fim de cada sessão dá um resumo em 3 linhas com uma proposta para a próxima versão.
- Decisões de produto são dele. Propõe, não decidas sozinho.
- Diz com clareza o que foi testado e o que ficou por verificar.

## Regras que não se veem no código

- Só existe o navegador de computador. A versão de celular está parada por decisão do dono (29/10/2026): não gastes tempo, testes nem código novo com celular ou toque, porque ele não a quer agora. Não a quebres de propósito.
- Mantém three.js/WebGL e a abertura por duplo clique em `index.html`. Isso quer dizer scripts normais `<script src>` (nunca `type="module"`, que não corre em `file://`), nada da internet e nenhuma imagem de fundo a fingir cenário, porque tudo é gerado por código.
- O núcleo (`config`, `mapa`, `simulacao`, `economia`, `faccoes`, `prefeitura`, `save`) não pode usar `document`, `window`, `canvas`, `ui`, `camera`, `g3` nem three.js. Assim o núcleo pode ir um dia para Steam e celular sem reescrita. A tela só lê `estado` e chama ações do núcleo.
- Não mexas em simulação, economia, saves ou progressão ao fazer mudanças visuais sem pedido dele, porque o equilíbrio já foi afinado.
- Se mudares o formato do `estado`, os saves antigos têm de continuar a abrir (`js/save.js`, teste `testes/migra.js`). Acrescenta campos novos com valor padrão.
- Geografia real do Rio como referência. No Rio não há subúrbio no morro: a encosta é favela (casinhas baixas coladas) ou mata; subúrbio (ruas em grade, sobrados, prédios) só no plano. Pesquisa como é na cidade real antes de inventar. Moldes: Cities: Skylines para gráfico e mecânica.
- Sátira: empresas, marcas, políticos e facções são sempre inventados.
- Antes de acrescentar detalhe 3D pensa em instancing, LOD e nas qualidades (`QUALIDADES` em `js/visual3d.js`), e compara chamadas de desenho com `node testes/ciclo.js`. Nada de laços pesados por quadro.
- Os painéis ficam dentro da janela e não tapam o mapa todo. Testa em 1366×555 e 1366×768 (`testes/menus.js`).
- `matheussplt/teste-nuvem` é só leitura, para aprender. Nunca escrever nele nem usar a sua Bridge, porque o projeto é independente do DAP. O único destino de escrita no GitHub é `matheussplt/jogo-favela`. Não ponhas dados do DAP em código ou textos do jogo.
- Não faças commit de `dist/` nem de `testes/saida/`. Fotos novas em `referencias/` entram com licença e fonte em `referencias/CATALOGO.md`.
- Nunca desatives guardas ou verificações para fazer um teste passar.

## Comandos

```bash
python3 -m http.server 8000                    # correr (ou abrir index.html)
mkdir -p testes/saida && cd testes/saida       # corre os testes sempre daqui: as fotos caem na pasta atual
node ../menus.js nome                          # exemplo: menus / painel de opções
bash ../rodar-todos.sh                         # regressão completa (~10 min); "erros: []" = passou
python3 testes/publicar.py                     # arquivo único dist/morro-acima.html
powershell -NoProfile -File scripts/check.ps1  # verificação rápida (~15 s), a mesma do hook Stop
```

- A verificação rápida corre: `node ferramentas/orquestracao/validar.cjs`, `node --test testes/orquestracao.test.cjs testes/oficina.test.cjs`, sintaxe de todos os `.py` e `node --check js/*.js`.
- O CI (`.github/workflows/favela-validate.yml`) corre isso mais `publicar.py` e `node testes/orquestracao-smoke.cjs` com Playwright 1.58.2. Localmente o Playwright está em `/opt/node22/lib/node_modules/playwright` ou em `PLAYWRIGHT=/caminho`.
- Chromium em modo software serve para comparar versões, não para medir desempenho real. Usa `QUALIDADE=baixa` nos testes.
- Teste novo é um ficheiro novo em `testes/` mais uma linha em `testes/LEIA-ME.md`.
- O hook Stop em `.claude/settings.json` corre a verificação rápida: se falhar, o Claude continua a trabalhar; ao fim de 3 falhas seguidas desiste. Os testes de porta (`orquestracao*`, `oficina.test.cjs`, `rodar-todos.sh`), `.claude/settings.json` e `scripts/check.ps1` estão protegidos por `permissions.deny`: se for mesmo preciso mudá-los, pede ao dono.

## Branches e merges

- Cada agente trabalha na sua branch (`claude/<assunto>` ou `codex/<assunto>`), a partir da `main` atualizada. Nada de push direto na `main` nem na branch do outro agente.
- Antes de editar faz `git fetch`. Ficheiros de alto conflito: `js/interface.js`, `estilo.css`, `js/config.js`, `js/modelos3d.js`, `js/desenho3d.js`, `CLAUDE.md`. Mexe neles com diffs pequenos e avisa no PR.
- PRs pequenos, um por assunto. O coordenador (Codex ou Opus) revê o diff, corre os testes e integra o SHA revisto. Mudanças à governação ou ao CI pedem revisão específica. A política de merge automático está em `docs/ORQUESTRACAO_AGENTES.md`.
- Ao terminar, atualiza `docs/HANDOFF_CODEX.md` (estado, o que mudou, testado e não testado) e `docs/VISAO_E_ROADMAP.md` se algo foi decidido.
- O DeepSeek (`python3 ferramentas/deepseek/deepseek.py`, ver o README da pasta) faz trabalho braçal de código e textos do jogo, e o Claude revê.

## Onde está cada coisa

| Preciso de | Ficheiro |
|---|---|
| Estado atual e próximo passo | `docs/HANDOFF_CODEX.md`, `PROXIMA_SESSAO.md` |
| Visão e roadmap resumidos | `docs/VISAO_E_ROADMAP.md` |
| Roadmap detalhado por versão | `docs/ROADMAP_DETALHADO.md` |
| Regras do dono, referência, arquitetura, direção de arte, meta gráfica | `docs/design/regras-e-direcao-de-arte.md` |
| Mecânicas: mapa, economia, serviços, facções, prefeitura, sátira | `docs/design/visao-e-mecanicas.md` |
| Regras técnicas do 3D e estrutura do código | `docs/design/regras-tecnicas-e-estrutura.md` |
| Pesquisas e referências reais, clubes | `docs/design/referencias-e-pesquisas.md` |
| Decisões por sessão (v0.1 a v0.8.7) | `docs/design/decisoes-por-sessao.md` |
| Operação dos agentes, merges, CI | `docs/ORQUESTRACAO_AGENTES.md`, `AGENTS.md` |
| Testes e o que cada um confere | `testes/LEIA-ME.md` |
| Fotos de referência do dono | `referencias/` |
| Passos de validação antes de entregar | skill `.claude/skills/verificar-antes-de-entregar` |
