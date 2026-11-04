# Morro Acima (v0.8.7)

Jogo de construir cidade (estilo SimCity / Cities: Skylines) passado numa **favela do Rio de Janeiro**: a cidade cresce
**para cima** (barraco → alvenaria → laje → puxadinho), cercada por um subúrbio plano com trem, canal e orla.
Você é o prefeito; facções e a Polícia Federal complicam a vida. Tom de **sátira** (nomes, marcas e facções são inventados).
**Foco atual: navegador de computador (a versão para celular está parada).** Roda no navegador, em **3D (three.js/WebGL)** ou no desenho clássico 2D (canvas). Em português do Brasil.

> Projeto **independente do DAP**: não usar código, dados ou configurações daquele projeto aqui.

Coordenação Codex/Opus, executor opcional Nemotron e merges de desenvolvimento: [`docs/ORQUESTRACAO_AGENTES.md`](docs/ORQUESTRACAO_AGENTES.md). Instruções persistentes em `AGENTS.md`; não é preciso voltar a explicar o protocolo em cada chat.

## Estado atual

- **Versão:** v0.8.7, jogável de ponta a ponta (economia, facções, licitações, serviços, indústria, monumentos, orla, mapa de calor, saves).
- **Trabalho recente:** 22+ ciclos de direção de arte (favela, subúrbio, praia/mar, Maracanã e Cristo construíveis) e,
  nesta etapa, a correção dos **menus com muitas opções** (painel com altura limitada, rolagem e botão de recolher).
- **Próximo passo recomendado e pendências:** [`docs/HANDOFF_CODEX.md`](docs/HANDOFF_CODEX.md) e [`docs/VISAO_E_ROADMAP.md`](docs/VISAO_E_ROADMAP.md).

## Rodar

Não há instalação, `npm install` nem compilação: é HTML + JavaScript puro (three.js já vem em `js/lib/`).

```bash
# opção 1: abrir o arquivo (funciona offline)
xdg-open index.html        # ou duplo clique em index.html

# opção 2: servidor local (útil para o Codex/agentes)
python3 -m http.server 8000   # depois abra http://localhost:8000/
```

Na janela de início: **▶️ Jogar** (progressão normal) ou **🧪 Testar tudo** (cidade pronta, tudo liberado, R$ 1 milhão).

## "Compilar" (arquivo único)

```bash
python3 testes/publicar.py     # gera dist/morro-acima.html (CSS e JS embutidos; dist/ não vai para o git)
```

É esse arquivo que vira o link jogável (Artifact do Claude). Não existe outro build.

## Testar

Testes automáticos com Playwright + Chromium (modo software). Pré-requisitos: Node 22+ e Playwright
(no ambiente do Claude já está em `/opt/node22/lib/node_modules/playwright`; em outro lugar: `PLAYWRIGHT=/caminho/do/playwright`).

```bash
mkdir -p testes/saida && cd testes/saida     # saída (fotos) fica fora do git
node ../menus.js depois                      # menus: painel de opções (≈ 5 min em máquina sem GPU)
bash ../rodar-todos.sh                       # todos os testes de regressão (~10 min)
```

Tabela de cada teste e o resultado esperado: [`testes/LEIA-ME.md`](testes/LEIA-ME.md).

## Variáveis de ambiente

Nenhuma é necessária para jogar. Só para os testes (todas opcionais, sem segredos):
`PLAYWRIGHT` (caminho do Playwright), `QUALIDADE` (`baixa`|`media`|`alta`|`ultra`, padrão `baixa`), `MODO3D=1` e `SO_MEDIDAS=1` (só em `testes/menus.js`).

## Versão jogável

Link do Claude (Artifact, conta do dono): <https://claude.ai/artifact/FimikBjEQZRGjsMAkam87U>.
**Fazer push não publica o jogo**: os workflows de orquestração validam PRs e integram desenvolvimento elegível; não fazem deploy do link jogável (detalhes em [`docs/HANDOFF_CODEX.md`](docs/HANDOFF_CODEX.md#publicação)).

## Mapa dos documentos

| Documento | Para quê |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Regras curtas para agentes (Claude e Codex): comandos, convenções, branches |
| [`docs/HANDOFF_CODEX.md`](docs/HANDOFF_CODEX.md) | Passagem de bastão: arquitetura, sistemas, correção dos menus, bugs, próximo passo |
| [`docs/VISAO_E_ROADMAP.md`](docs/VISAO_E_ROADMAP.md) | Conceito, identidade, objetivos do dono vs. sugestões, prioridades |
| [`docs/GUIA_DO_JOGADOR.md`](docs/GUIA_DO_JOGADOR.md) | Manual de quem joga (era o antigo README) |
| [`CLAUDE.md`](CLAUDE.md) | Regras do dono e diário técnico detalhado (sessões 1–23) — consulta, é longo |
| [`PROXIMA_SESSAO.md`](PROXIMA_SESSAO.md) | Diário da última sessão de arte (histórico; o ponto de entrada atual é o handoff) |
| [`referencias/CATALOGO.md`](referencias/CATALOGO.md) | Fotos de referência, licenças, Observado / Inferido / Decisão artística |
| [`docs/PLANO_DELL_OPENCODE_BLENDER.md`](docs/PLANO_DELL_OPENCODE_BLENDER.md) | Proposta (não aprovada): Claude coordena o OpenCode no Dell; Blender só depois |
| [`testes/LEIA-ME.md`](testes/LEIA-ME.md) | Lista e uso dos testes |
