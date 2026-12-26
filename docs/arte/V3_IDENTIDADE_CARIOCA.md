# Missão V3 — Identidade urbana carioca (diagnóstico + plano)

> Pedido do dono (12/11/2026): fazer um carioca reconhecer a Zona Norte **sem placas**. Não recomeçar, não mexer em
> simulação/economia/saves, medir desempenho antes/depois, trabalhar em lotes pequenos e reversíveis.
> Base desta análise: branch `arte/loop-grafico` @ `f9cb74e` (ciclo 06 do loop de arte, por cima da main `2276874`).
> Quem faz o trabalho braçal: **DeepSeek** (loop de arte, `docs/arte/LOOP_ARTE.md`). Claude só compara, aprova e revê.

## 0. Ponto-chave em 3 linhas
1. O morro já está bom de densidade. O que mais "denuncia" que é um jogo é o **subúrbio cheio de torres brancas**.
2. Causa verificada no código: a **altura do prédio = nível da casa**. Na cidade "Testar tudo", 61% das casas do subúrbio
   estão no nível 3–4 → viram prédios de 3 a 8 andares em todas as ruas ("Manhattan"). Nas referências é o contrário.
3. 1.º lote proposto: **altura por bairro** (só desenho): prédio alto só nos corredores (avenidas, trem); no miolo do bairro
   o mesmo nível vira sobrado/predinho baixo. Simulação e capacidade não mudam.

## 1. Referências desta missão
Ficheiros: `docs/arte/referencias_v3/v3-01..06.jpg`. **São imagens geradas por IA (ChatGPT)**: servem para
composição, escala e clima — não para arquitetura exata (ver regra "Foto real primeiro" no `CLAUDE.md`).

| Ref | O que mostra | O que tiramos dela |
|---|---|---|
| v3-01 | Aérea de dia: avenida, praça com coreto, subúrbio baixo, favela no morro | ~70% casas de 1–2 andares com **telha cerâmica laranja**; prédios de 6–10 andares soltos, não em todas as ruas |
| v3-02 | Beco-escadaria ao fim da tarde, boteco, mural, varais, caixas d'água azuis | corrimão **amarelo**, degraus largos com patamar, fios cruzando, vista para o subúrbio (só nível de rua) |
| v3-03 | Aérea: avenida com comércio, quadra com grafite, favela subindo | **transição**: rua larga → lojas → quadra/praça → primeiras casas de tijolo → becos |
| v3-04 | Pôr do sol: subúrbio em 1.º plano, escola com quadra, favela e pedra no morro | silhueta em camadas; **escola com quadra** como marco; pedra de granito exposta no morro |
| v3-05 | Encosta da favela de perto | **tijolo dominante**, poucas pintadas, lajes com cobertura de telha ondulada, **muros de contenção**, escadarias amarelas, **árvores no meio das casas** |
| v3-06 | Rua do subúrbio à altura do peão | pedra portuguesa, toldos, ponto de ônibus, canteiro central, ar-condicionado, ônibus |

## 2. Estado atual (fotos do ciclo 06: `docs/arte/ciclos/06/c-*.jpg`, qualidade Média)
- **morro:** densidade boa, cores variadas, caixas d'água. Faltam árvores entre as casas, escadarias legíveis, contenções.
  No pé do morro: **muralha de prédios brancos de 5–8 andares** tapa a favela.
- **suburbio:** prédios altos e iguais em quase todo o quarteirão; poucas casas de telha; árvores = bolas verdes.
- **horizonte:** grade regular de torres até o fundo; lê-se "cidade planejada", não Vila da Penha.
- **favela (perto):** boa. Chão entre casas ainda claro em partes; falta vegetação e degraus com corrimão.

## 3. Auditoria do repositório (verificado no código)

| Pergunta | Resposta | Evidência |
|---|---|---|
| Como a cidade é gerada? | Terreno e ruas determinísticos (`geografiaDoSuburbio`, `ESTRADAS_ANTIGAS`); construções são **postas pelo jogador** (ou por `prepararModoTeste`). Cada lote → 1 modelo 3D gerado por código. | `js/mapa.js`, `js/simulacao.js` |
| Lotes / edifícios | 1 quadrado = 1 lote. Forma do prédio = `casaSuburbio3d(t, o)` escolhe a variante pelo **nível** + sorteio `rnd(o.var, k)`. Nível 1 casa, 2 sobrado, 3 conjunto/predinho/pilotis, 4 Tijuca 8 and. / prédio 5 and. / condomínio 5–8 and. | `js/modelos3d.js` 1270–1580 |
| Ruas | Grade `x%4==3 / y%4==3` no subúrbio antigo; áreas novas desenhadas pelo jogador; diagonais nas esquinas. | `js/mapa.js` |
| Terreno × favela | Morro = x,y < 15. Casa da favela encaixa na encosta com embasamento; becos = `escadaria3d`; muros de arrimo por diferença de altura. | `cantos3d`, `casaFavela3d` (845), `escadaria3d` (1766) |
| Modelos Blender | **Existe, parcial:** só 1 casa (`casa_suburbio_03`) embutida em `js/modelos-glb-dados.js`, usada em ~1/3 das casas nível 1–2 (liga/desliga `CASAS_GLB_ATIVAS`). Resto é geometria gerada no código. | `js/modelos-glb.js` |
| Instancing | **Existe:** árvores, mato, veículos, gente, postes, cidade de longe, mata. **Não existe** para os prédios dos lotes. | vários `InstancedMesh` |
| Batching | **Parcial:** `mesclarGrupo3d` junta as peças de UM prédio por material. Não junta prédios diferentes → milhares de chamadas. | `modelos3d.js` 2281 |
| LOD | **Parcial:** só na mata de longe (`longeRedondas`) e no alcance da cidade de longe por qualidade. Prédios do mapa não têm LOD. | `visual3d.js` |
| Qualidade | Baixa/Média/Alta/Ultra (`QUALIDADES`). | `visual3d.js:19` |
| Medição | `testes/ciclo.js` dá chamadas de desenho e triângulos por vista. **Não há** FPS real nem memória (máquina de teste sem GPU). | `ciclo.js:67` |

**Números base (ciclo 06, Média):** morro 7827 chamadas / 4,27 M triângulos · favela 3450 / 4,04 M · suburbio 5757 / 4,16 M ·
horizonte 11052 / 4,42 M. São altos: o maior ganho de desempenho futuro é juntar prédios por material (ver P2 abaixo).

**Distribuição de níveis na cidade "Testar tudo" (medido):** subúrbio 89 nível 1 · 4 nível 2 · 47 nível 3 · 96 nível 4
→ 61% prédios. Favela: quase tudo nível 5 (puxadinho 3 andares).

## 4. Plano priorizado

| P | Melhoria | Dificuldade | Custo de desempenho | Ficheiros |
|---|---|---|---|---|
| **P0-a** | **Altura por bairro** (lote 1): prédios altos só em corredores; miolo baixo | baixa | ≈0 (menos andares) | `modelos3d.js` (`casaSuburbio3d`) |
| **P0-b** | **Telha cerâmica** na maioria das casas/sobrados baixos; predinhos com telhado de 4 águas em parte | baixa | ≈0 | `modelos3d.js` |
| P0-c | **Árvores no meio da favela** (lotes vazios e quintais) + pedra de granito exposta no topo | baixa | +instâncias (barato) | `montarMato3d` |
| P1-a | **Transição** avenida → comércio → praça/quadra → becos: lojas no térreo dos lotes de beira de avenida (x/y = 15) | média | baixo | `modelos3d.js`, `montarVidaDoSuburbio3d` |
| P1-b | Escadarias legíveis: corrimão amarelo, patamar maior, muro de contenção nos becos | média | baixo | `escadaria3d` |
| P1-c | Variar largura aparente dos lotes (casa geminada = 2 casas estreitas num lote) | média | +peças | `casaSuburbio3d` |
| P2-a | Juntar prédios do mesmo material por bloco de 8×8 (batching) — baixa as chamadas de desenho | alta | **ganho** grande | `desenho3d.js` (sincronizar obras) |
| P2-b | Árvores de rua com copa melhor (não bolas) | média | baixo | `postesEFios3d` |
| P2-c | Quadra de futebol com grafite, coreto na praça | média | baixo | novos modelos |

**Quick wins:** P0-a, P0-b, P0-c (1 função cada, sem novo material).
**Estruturais:** P1-c (lotes), P2-a (batching), qualquer mudança no gerador de terreno ou no sistema viário (não tocar agora).

## 5. Lote 1 — "Altura por bairro" (tarefa para o DeepSeek)

**Objetivo visual:** na vista `suburbio` e `horizonte`, a maioria dos lotes passa a ser casa/sobrado de 1–3 andares;
prédios de 5–8 andares ficam em fila ao longo das avenidas e perto do trem, como em Vicente de Carvalho e Vila da Penha.

**Regras:**
1. Em `js/modelos3d.js`, criar `const ALTURA_POR_BAIRRO = true;` (desliga tudo = volta ao de antes) e
   `function corredor3d(t)` = verdadeiro se o lote está a **≤ 1 quadrado** de: avenida x = 15 ou y = 15, linha do trem
   (y 24–28), Avenida Beira-Trem, ou estação; **ou** se o quarteirão (`Math.floor(t.x/4), Math.floor(t.y/4)`) foi sorteado
   (`rnd(semente do quarteirão, 7) < 0.15`) — um ou outro prédio no meio das casas é real.
2. No início de `casaSuburbio3d`, depois da orla: `let nivelDesenho = nivel;` e, se `ALTURA_POR_BAIRRO` e
   **não** `corredor3d(t)` e **não** condomínio: nível 4 → desenha como 3 (predinho/conjunto, 3 andares);
   nível 3 → 50% desenha como 2 (sobrado). Usar `nivelDesenho` **só** na escolha da forma.
3. `ehCondominio3d` só vale em corredor (condomínio de blocos fica na beira da avenida).
4. **Proibido:** mudar `o.nivel`, capacidade, `config.js`, simulação, saves, interface. Nenhum material novo.
5. Fotos: as 4 vistas de sempre + `rua`. Linha `por vista:`. Chamadas de desenho não podem subir.
6. Commit: `arte V3 lote 1: altura por bairro (predios altos so nos corredores)`.

**Critério de aceite (Claude):** na vista `suburbio`, ≤ 1/3 dos lotes visíveis com 5+ andares; avenidas com fila de
prédios; nenhuma regressão no smoke test; chamadas ≤ base.

## 6. Depois do lote 1
Lote 2 = P0-b (telha cerâmica) · Lote 3 = P0-c (árvores na favela) · depois P1-a (transição). Um lote por ciclo do loop.

**Avanço de 20/11/2026:** o P1-a ganhou um primeiro conjunto de quatro modelos Blender para os lotes de corredor (mercearia e prédios de 3, 5 e 8 pisos), na branch `codex/deepseek-blender-loop` / PR #42. A distribuição foi vista no jogo e manteve o custo abaixo do ciclo 09; ver `BLENDER_LOOP_2026-11-20.md`. Ainda falta compor uma transição espacial clara até à praça/quadra e aos becos: os modelos, por si só, não concluem o P1-a.
