# Experimento: economia com pressão + crescer para cima (para o DeepSeek continuar)

Branch: `claude/experimento-economia-vertical`. **Não mexer na `main`, não fazer merge.**
Objetivo: mostrar que as DECISÕES do jogador importam, sem reescrever sistemas.

## O que já foi feito (11/11/2026)
Tudo atrás de um interruptor: `CONFIG.equilibrio.ativo` em `js/config.js` (`false` = jogo igual à v0.8.7).
1. **Custo urbano** (`custoUrbanoDe` em `js/simulacao.js`): a cidade gasta R$ por morador/dia, que cresce até 500 moradores. Aparece em `resumo().custoUrbano`.
2. **Satisfação:** base 50 → 40; desemprego (< 35%) −10 → −18; "pouco emprego" (< 55%) −6.
3. **Caixa d'água com limite:** cada caixa abastece até 45 moradores (casa mais perto primeiro). Casa sem vaga fica `t.faltaAgua` → sem água → não aguenta laje e desce.
4. **Fogo e altura:** casa alta da favela pega fogo mais; sem bombeiro, o fogo passa para uma casa vizinha.
5. **Teste:** `testes/experimento.js` — 3 robôs (equilibrada, so-casas, vertical) × modo atual/novo, mesma sorte. Também calcula, só como conceito, os votos de uma "eleição" a cada 40 dias (não mexe no jogo).

## Primeiro resultado (120 dias, 1 semente)
| modo | estratégia | dinheiro | pop | sat | emprego | dias saldo<0 | votos 40/80/120 |
|---|---|---|---|---|---|---|---|
| atual | equilibrada | 54.846 | 1662 | 75 | 26% | 0 | 66/68/61 |
| atual | so-casas | 138.823 | 981 | 69 | 0% | 0 | 53/53/40 |
| atual | vertical | 22.928 | 2043 | 72 | 37% | 0 | 53/73/66 |
| novo | equilibrada | 588 | 459 | 66 | 61% | 0 | 21/45/66 |
| novo | so-casas | −211 | 512 | 50 | 0% | 9 | 43/45/44 |
| novo | vertical | 503 | 901 | 51 | 32% | 0 | 69/71/54 |

Leitura: no jogo atual, "só casas" (sem emprego nenhum) fica com MAIS dinheiro = decisões não importam. No novo, o preguiçoso vai à falência (bom), mas o novo está **duro demais**: a boa estratégia ficou com 459 moradores (era 1662).

## O que o DeepSeek deve fazer (passo a passo)
1. Correr: `node testes/experimento.js 120 2` (dentro de qualquer pasta; demora ~3 min). Guardar a tabela final.
2. Afinar SÓ os números de `CONFIG.equilibrio` (não mudar código) até passar nos **critérios de aceitação**:
   - A. **Decisões importam:** no modo novo, `equilibrada` termina com mais população E mais dinheiro que `so-casas`.
   - B. **Não é só mais difícil:** `equilibrada` no novo chega a pelo menos **70% da população** do atual (≥ ~1150 em 120 dias) e nunca fica com dinheiro < 0.
   - C. **Pressão real:** dinheiro final da `equilibrada` no novo ≤ **15 dias de saldo** (acabou o "dinheiro infinito").
   - D. **Vertical com escolha:** `vertical` cresce mais em gente, mas tem casas `semAguaPorLimite` > 0 ou menos satisfação — subir tem custo.
   - E. `so-casas` tem `diasNegativos` > 0 (sem emprego a cidade não se paga).
   Sugestão de início: `custoPorMorador` 2.4 → 1.6; se B falhar, `custoCheioCom` 500 → 800.
3. Correr os testes base para não quebrar nada: `node testes/orquestracao-smoke.cjs` e `node testes/modoteste.js`.
4. Commit na mesma branch com a tabela antes/depois neste ficheiro (secção "Resultados"). Não fazer merge.
5. Mandar ao dono: a tabela final e quais critérios A–E passaram.

## Resultados
(preencher)
