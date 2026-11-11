# Experimento: economia com pressão + crescer para cima (para o DeepSeek continuar)

Branch: `claude/experimento-economia-vertical`. **Não mexer na `main`, não fazer merge.**
Objetivo: mostrar que as DECISÕES do jogador importam, sem reescrever sistemas.

## O que já foi feito (11/11/2026)
Tudo atrás de um interruptor: `CONFIG.equilibrio.ativo` em `js/config.js` (`false` = jogo igual à v0.8.7).
1. **Custo urbano** (`custoUrbanoDe` em `js/simulacao.js`): a cidade gasta R$ por morador/dia, que cresce até `custoCheioCom` moradores. Aparece em `resumo().custoUrbano`.
2. **Satisfação:** base 50 → 40; desemprego (< 35%) −10 → −18; "pouco emprego" (< 55%) −6.
3. **Caixa d'água com limite:** cada caixa abastece até 45 moradores (casa mais perto primeiro). Casa sem vaga fica `t.faltaAgua` → sem água → não aguenta laje e desce.
4. **Fogo e altura:** casa alta da favela pega fogo mais; sem bombeiro, o fogo passa para uma casa vizinha.
5. **Teste:** `testes/experimento.js` — 3 robôs (equilibrada, so-casas, vertical) × modo atual/novo, mesma sorte. Também calcula, só como conceito, os votos de uma "eleição" a cada 40 dias (não mexe no jogo).

## Onde ficámos (não te percas)
Primeiro teste, 120 dias e 1 semente. Resultado-chave: no jogo atual "só casas" ganha mais dinheiro do que jogar bem; no modo novo isso já não acontece (vai à falência) — mas o modo novo ficou **duro demais**.

| modo | estratégia | dinheiro | pop | sat | emprego | dias saldo<0 | votos 40/80/120 |
|---|---|---|---|---|---|---|---|
| atual | equilibrada | 54.846 | 1662 | 75 | 26% | 0 | 66/68/61 |
| atual | so-casas | 138.823 | 981 | 69 | 0% | 0 | 53/53/40 |
| atual | vertical | 22.928 | 2043 | 72 | 37% | 0 | 53/73/66 |
| novo | equilibrada | 588 | 459 | 66 | 61% | 0 | 21/45/66 |
| novo | so-casas | −211 | 512 | 50 | 0% | 9 | 43/45/44 |
| novo | vertical | 503 | 901 | 51 | 32% | 0 | 69/71/54 |

Leitura: no atual, "só casas" (sem emprego nenhum) fica com MAIS dinheiro = decisões não importam. No novo, o preguiçoso vai à falência (bom), mas a boa estratégia caiu para **459** moradores (era **1662**) e o dinheiro quase acaba (588) — sinal de que o custo urbano está alto demais.

**Próximo passo:** baixar o custo por morador e voltar a medir. Não mudar mecânica; só números.

## O que o DeepSeek deve fazer (passo a passo)

### 1. Correr o experimento
Dentro da pasta do jogo (`jogo-favela/`), na branch certa:

```bash
git checkout claude/experimento-economia-vertical
node testes/experimento.js 120 2
```

- Argumentos: `[DIAS] [SEMENTES]`. Usar **120 dias e 2 sementes** para comparar com a tabela acima (e, no fim, 3 sementes se houver tempo).
- Demora ~3 min. Se o Playwright não for encontrado, apontar a variável `PLAYWRIGHT` para o módulo (`PLAYWRIGHT=/caminho/para/playwright node testes/experimento.js 120 2`).
- Guardar a tabela final que o script imprime no stdout (as linhas JSON + o resumo por modo × estratégia). É isso que vai para a secção "Resultados".
- Se der erro, copiar as 3 primeiras linhas de `erros [...]` e não inventar resultados.

### 2. Afinar SÓ os números de `CONFIG.equilibrio`
Ficheiro: `js/config.js`, objeto `equilibrio`. **Não alterar o código** de `js/simulacao.js` nesta fase (o interruptor e a lógica já estão feitos; o trabalho é calibrar).

| número | valor atual | o que faz | para onde mexer |
|---|---|---|---|
| `custoPorMorador` | 2.4 | R$/morador/dia da cidade grande | **começar por aqui: 2.4 → 1.6** (é a causa provável dos 459) |
| `custoCheioCom` | 500 | a partir de quantos moradores o custo está "cheio" | se B falhar, 500 → 800 (custo sobe mais devagar) |
| `baseSatisfacao` | 40 | satisfação base (era 50) | subir só se a `equilibrada` parar de construir por `sat < 45` |
| `desempregoForte` | −18 | castigo com emprego < 35% | não suavizar: é o que faz "só casas" falir |
| `desempregoMedio` | −6 | castigo com emprego 35–55% | idem |
| `moradoresPorCaixa` | 45 | limite de abastecimento por caixa | subir (60–80) só se `semAguaPorLimite` travar o crescimento sem escolha |
| `fogoPorAndar` | 0.6 | fogo extra por andar na favela | baixar só se o vertical ruir por fogos, não por escolha |

Regras de calibração:
- Mexer **um número de cada vez**, correr, comparar com a tabela anterior.
- `custoPorMorador` é o botão principal; `custoCheioCom` é o segundo.
- Nunca desligar `ativo` no resultado final (o `false` serve só para a coluna "atual" do teste).
- Manter a mesma semente e os mesmos 120 dias para as comparações serem válidas.

### 3. Critérios de aceitação (têm de passar A–E, no modo novo)
Tudo medido na tabela do `experimento.js` ao fim de 120 dias.

- **A. Decisões importam:** no modo novo, `equilibrada` termina com **mais população E mais dinheiro** que `so-casas`.
- **B. Não é só mais difícil:** `equilibrada` no novo chega a **≥ 70% da população** da `equilibrada` no atual (**≥ ~1150** moradores em 120 dias) e **nunca** fica com dinheiro < 0 (`minDinheiro ≥ 0`).
- **C. Pressão real:** o dinheiro final da `equilibrada` no novo é **≤ 15 dias de saldo** (acabou o "dinheiro infinito"). Ler na coluna `dinheiro` vs `saldo/dia`; se `saldo/dia ≤ 0`, falha (a cidade não se paga).
- **D. Vertical com escolha:** `vertical` cresce mais em gente que a `equilibrada`, **mas** paga um custo visível — `semAguaPorLimite > 0` **ou** satisfação menor que a da `equilibrada`. Subir tem consequência, não é só "mais casas".
- **E. Sem emprego a cidade não se paga:** `so-casas` tem `diasNegativos > 0` no modo novo.

Se A–E passarem, o experimento está pronto a mostrar ao dono. Se B continuar a falhar depois de `custoPorMorador` 1.6 e `custoCheioCom` 800, parar e reportar (não compensar baixando o desemprego ou o limite da água, que são o ponto do experimento).

### 4. Não quebrar o resto
```bash
node testes/orquestracao-smoke.cjs
node testes/modoteste.js
```

### 5. Registar e reportar
- Commit na **mesma branch** (`claude/experimento-economia-vertical`) com a tabela antes/depois e os valores finais de `CONFIG.equilibrio` na secção "Resultados" deste ficheiro. **Não fazer merge na `main`.**
- Mandar ao dono: tabela final, valores afinados e **quais dos critérios A–E passaram** (um a um).

## Perguntas do dono a responder com os resultados
Estas duas ficaram em aberto de propósito — responder **depois** de A–E estarem medidos, não antes:

1. **"Mais interessante ou só mais difícil?"** — responder com números: se A–E passarem e a `equilibrada` no novo tiver decisões diferentes ao longo dos 120 dias (não só menos dinheiro), é "mais interessante"; se só baixar população e dinheiro em todas as estratégias por igual, é "só mais difícil".
2. **Prints 3D** — os resultados da economia não devem ser usados para justificar mudanças visuais. Reportar à parte se o modo novo muda o que se vê na cidade (ex.: favela mais alta, casas a descer por falta de água) e deixar a decisão dos prints para o dono.

## Resultados
(preencher: data, valores finais de `CONFIG.equilibrio`, tabela, A–E um a um)
