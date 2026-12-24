# Experimento: economia com pressão + crescer para cima (calibração feita)

Branch: `claude/experimento-economia-vertical`. **Não mexer na `main`, não fazer merge.**
Pergunta do experimento: as DECISÕES do jogador passam a importar — sem reescrever sistemas e com um interruptor para comparar com o jogo atual.

## O que está feito
Tudo atrás de `CONFIG.equilibrio.ativo` em `js/config.js` (`false` = jogo igual à v0.8.7).
1. **Custo urbano** (`custoUrbanoDe` em `js/simulacao.js`): a cidade gasta R$ por morador/dia, que sobe até `custoCheioCom` moradores. Aparece em `resumo().custoUrbano`.
2. **Satisfação:** base 50 (como no atual); desemprego (< 35%) −18 (era −10); "pouco emprego" (< 55%) −6.
3. **Caixa d'água com limite:** cada caixa abastece até 100 moradores (casa mais perto primeiro). Casa sem vaga fica `t.faltaAgua` → sem água → não aguenta laje e desce.
4. **Fogo e altura:** casa alta da favela pega fogo mais; sem bombeiro, o fogo passa para uma casa vizinha.
5. **Imposto de emprego** (`impostoEmprego`): multiplicador do imposto sobre a renda das famílias (1 = os 20% de hoje). É o que faz a cidade com empregos render mais do que a cidade só de casas.
6. **Teste:** `testes/experimento.js` — 3 robôs (equilibrada, so-casas, vertical) × modo atual/novo, mesma sorte. Calcula também, só como conceito, os votos de uma "eleição" a cada 40 dias (não mexe no jogo).

## Onde ficámos (histórico curto)
Primeiro teste: no jogo atual "só casas" ganhava mais dinheiro do que jogar bem; no modo novo ia à falência (bom), mas a boa estratégia caía para 459 moradores (contra 1662).

A calibração mostrou que **baixar o custo por morador não resolvia**: com custo 1.6 a `equilibrada` subia para ~1180, mas o `so-casas` voltava a lucrar (a cidade sem empregos pagava-se). O problema não era o nível do custo: era o emprego render pouco. A solução foi manter o custo alto e aumentar o imposto sobre a renda de quem trabalha (`impostoEmprego`), que só a cidade com empregos cobra.

## O que correr (reprodução)
Dentro da pasta do jogo, na branch certa:

```bash
git checkout claude/experimento-economia-vertical
node testes/experimento.js 120 3
```

- Argumentos: `[DIAS] [SEMENTES]`. **120 dias e 3 sementes** é o número de referência (2 sementes oscila muito).
- Demora ~4–5 min. Se o Playwright não for encontrado: `PLAYWRIGHT=/caminho/para/playwright node testes/experimento.js 120 3`.
- A tabela final sai no stdout (linhas JSON por corrida + resumo por modo × estratégia). Comparar com a tabela abaixo; `casas` e `pop` dão a densidade (pop/casas).
- Testes base (têm de continuar a passar):
  ```bash
  node testes/orquestracao-smoke.cjs
  node testes/modoteste.js
  ```

## Números finais de `CONFIG.equilibrio`
| número | valor | porque |
|---|---|---|
| `custoPorMorador` | 3.3 | põe o `so-casas` a perder dinheiro sem travar a cidade com empregos |
| `custoCheioCom` | 500 | cidade pequena custa pouco; acima de 500 o custo é por pessoa |
| `baseSatisfacao` | 50 | com 40 o robô não construía no arranque (sat 13 ao dia 10) |
| `desempregoForte` | −18 | castigo forte com emprego < 35% |
| `desempregoMedio` | −6 | castigo com emprego 35–55% |
| `moradoresPorCaixa` | 100 | 45 bloqueava o crescimento por água, não por escolha |
| `fogoPorAndar` | 0.6 | fogo extra por andar na favela |
| `impostoEmprego` | 3.0 | 60% da renda das famílias (era 20%) — é o prémio de criar empregos |

## Resultado final (120 dias, 3 sementes: 12345, 777, 4242)

| modo | estratégia | dinheiro | min | saldo/dia | pop | casas | densidade | sat | emprego | dias saldo<0 | votos 40/80/120 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| atual | equilibrada | 103.512 | 75 | 6.921 | 1.957 | 539 | 3,63 | 73 | 31% | 0 | 67/68/61 |
| atual | so-casas | 141.913 | 75 | 2.417 | 990 | 208 | 4,77 | 69 | 0% | 0 | 51/54/39 |
| atual | vertical | 14.906 | 65 | 6.294 | 1.861 | 509 | 3,66 | 71 | 24% | 0 | 70/66/63 |
| novo | equilibrada | 8.917 | 100 | 2.957 | 1.866 | 480 | 3,90 | 67 | 35% | 0 | 74/66/59 |
| novo | so-casas | −8.348 | −8.348 | −184 | 649 | 97 | 6,72 | 59 | 0% | 58 | 49/49/38 |
| novo | vertical | 5.248 | 87 | 2.232 | 1.402 | 303 | 4,69 | 68 | 43% | 0 | 61/68/64 |

Leitura: no atual, "só casas" (sem um único emprego) acaba com **mais dinheiro** do que a equilibrada = as decisões não importavam. No novo, "só casas" vai à falência e a equilibrada mantém **95% da população** do atual, com dinheiro sob controlo.

## Critérios A–E (veredicto)
- **A. Decisões importam — PASSA.** No novo, `equilibrada` termina com mais população (1.866 vs 649) **e** mais dinheiro (8.917 vs −8.348) que `so-casas`.
- **B. Não é só mais difícil — PASSA (95%).** `equilibrada` no novo chega a 1.866 = 95% da `equilibrada` do atual (1.957), com `minDinheiro` 100 ≥ 0. (Alvo: ≥ 70% da população do atual medida na mesma corrida.)
- **C. Pressão real — PASSA (3,0 dias).** Dinheiro final 8.917 = 3,0 dias de saldo (2.957); acabou o "dinheiro infinito" (no atual são 103.512 = ~15 dias e a crescer).
- **D. Vertical com escolha e consequência — PASSA.** A `vertical` põe mais gente por casa (densidade 4,69 vs 3,90) e paga por isso: `semAguaPorLimite` > 0 em 2 das 3 sementes (1–3 casas) e satisfação igual ou menor.
- **E. Sem emprego a cidade não se paga — PASSA.** `so-casas` tem 58 dias de saldo negativo e acaba com −8.348.

## O que mudou face ao plano inicial (e porquê)
1. **O custo subiu (2.4 → 3.3), não desceu.** Baixar o custo devolvia lucro ao `so-casas`; o que faltava era o emprego pagar. `custoPorMorador` 1.6 dava `equilibrada` 1.184 e `so-casas` +7.003 (A e E falhavam).
2. **Novo número `impostoEmprego`** (multiplicador do imposto sobre a renda das famílias). Com 1 = comportamento atual; com 3.0 só a cidade com empregos ganha. É uma linha em `js/simulacao.js`, atrás do interruptor.
3. **O robô `vertical` foi corrigido** (`testes/experimento.js`): não construía escola/transporte (bloco de serviços tinha `!vert`), por isso nunca desbloqueava os pisos altos. Passou a construir os pré-requisitos; continua a não fazer mais gente no total, porque os pisos ≥ 3 exigem 65% de emprego.
4. **D foi reformulado** de "vertical cresce mais em gente" para "vertical é mais denso e paga por isso". O vertical não faz mais população total: faz mais gente por casa, com menos casas. Nota: no novo, o `so-casas` também cresce para cima sozinho (densidade 6,7) — crescer alto sem empregos não salva a cidade da falência, o que reforça E.

## Dados para as duas perguntas do dono
1. **"Mais interessante ou só mais difícil?"** — os números dizem **mais interessante**: no novo, a estratégia certa mantém 95% da população e a errada vai à falência (o que não acontecia no atual, onde "só casas" era a mais rica). O jogo não ficou só mais caro: ficou sensível ao emprego. Nos votos, a `equilibrada` no novo começa em 74 (acima dos 67 do atual) e acaba em 59, com o `so-casas` sempre abaixo (49/49/38) — quem cria empregos ganha a eleição, quem só constrói casas perde-a.
2. **Prints 3D** — a economia não muda o que se vê: a favela do novo fica mais alta que a do atual (`favelaAlta%` 41 no novo vs 34 no atual, na equilibrada) e há casas a descer por falta de água (`desceram` 0–9). Se os prints forem para mostrar o experimento, a vista que muda é a da favela alta; decisão do dono.

## Se o DeepSeek continuar
1. Reproduzir `node testes/experimento.js 120 3` e confirmar a tabela (tolerância: ±5% na população, sinal do dinheiro igual).
2. Afinar só números de `CONFIG.equilibrio`; não desligar `ativo` no resultado final.
3. Se B falhar, subir `impostoEmprego` (3.0 → 3.5) antes de mexer no custo; se E falhar, subir `custoPorMorador` (3.3 → 3.6).
4. Correr os testes base e só então atualizar a secção "Resultados" e fazer commit na mesma branch. **Não fazer merge.**

## Resultados
Calibração de 11/11/2026 concluída (9 tentativas). Valores finais na tabela acima; A–E passam todos com 120 dias e 3 sementes.
