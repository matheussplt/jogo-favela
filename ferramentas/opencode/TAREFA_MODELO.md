# Modelo de tarefa para o OpenCode

> **04/11/2026:** o guião abaixo é histórico para um executor com ferramentas previamente verificadas. Para o adaptador Nemotron atual usar `tarefa-texto.exemplo.json` e `node ferramentas/orquestracao/executor.cjs ask <pedido.json>`. Apenas texto, sem leitura automática do repo nem execução dos comandos abaixo. Ler `docs/ORQUESTRACAO_AGENTES.md`; Codex ou Opus coordena.

> O Claude preenche, grava como `testes/saida/opencode/<data>-<assunto>.md` e corre:
> `opencode run "Lê e executa testes/saida/opencode/<data>-<assunto>.md"`
> (confirmar a sintaxe na versão instalada). O dono não precisa mexer aqui.

## Tarefa
<uma frase: o que mudar e porquê>

## Onde
- Branch: `opencode/<assunto>` (criar a partir da `main`; nunca fazer push noutra branch)
- Arquivos permitidos: <ex.: só `js/modelos3d.js`, função `casaFavela3d`>
- Proibido: simulação, economia, saves, `CLAUDE.md`, qualquer coisa do DAP, `git push --force`, apagar arquivos

## Regras do projeto
Ler `AGENTS.md` antes de começar. Código no estilo do arquivo vizinho (português, comentários curtos). Mudança pequena.

## Resultado esperado
- <o que deve aparecer na tela>
- Custo: chamadas de desenho e triângulos sobem no máximo <x>%

## Como testar
```bash
mkdir -p testes/saida/ciclo && cd testes/saida/ciclo
node ../../ciclo.js <PREFIXO>
```

## Entrega (gravar em `testes/saida/opencode/<data>-<assunto>-RELATORIO.md`)
1. O que mudou (3 linhas)
2. Arquivos e funções tocados
3. Resultado dos testes (colar `erros: [...]`) e números de custo antes/depois
4. Nomes das fotos geradas
5. O que não foi testado ou ficou em dúvida
