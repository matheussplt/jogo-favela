# Visão do jogo e mecânicas (mapa, economia, serviços, facções, prefeitura)

> Conteúdo movido do CLAUDE.md (18/12/2026) sem alterações de texto, para o CLAUDE.md ficar enxuto. Resumo das regras vivas: [`CLAUDE.md`](../../CLAUDE.md).

## Visão do jogo (atualizada na sessão 5)

**City builder** isométrico estilo SimCity 3000 / Cities: Skylines, numa favela do Rio de Janeiro,
com **sátira no estilo GTA**. O foco continua a ser CONSTRUIR e GERIR a favela.

> **Prioridade (sessão 4): o CITY BUILDER é o centro do jogo.** Facções, licitações e sátira são camadas
> por cima. Antes de acrescentar mais eventos, garantir que construir, comércio e decoração são bons.
>
> **Sessão 5: o MOTOR ECONÓMICO está fechado** — emprego → renda → nível da casa, com escada social.
> Chuva e desastres só na 0.5.

- **Mecânica central:** a cidade cresce PARA CIMA. Barraco → alvenaria → laje → puxadinho com mais andares.
- **O MOTOR (como residencial/comercial/industrial do SimCity):** lojas, posto, supermercado e transporte
  dão EMPREGOS → os empregos dão RENDA às famílias → renda + serviços (água, comércio, transporte, praças)
  fazem a casa SUBIR de nível sozinha. Se faltar emprego ou serviço, a casa DESCE.
- **Escada social:** a favela cresce para cima; o subúrbio sobe de casa simples a prédio com portaria.
  A família da favela que prospera muda-se para o subúrbio.
- **Transporte = acesso a empregos:** mototáxi no morro, ônibus e van no asfalto. Sem transporte, o morador
  só chega a empregos a 4 quadrados a pé. A maioria trabalha "lá fora" (Zona Sul/Centro), como na Rocinha.
- **Papel do jogador: PREFEITO DO RIO.** Constrói a favela e gere, ao mesmo tempo, os problemas dela.
- **Economia (o "SimCity" carioca):**
  - Onde o SimCity tem **indústria**, aqui há a **economia paralela**: rede de tráfico (pontos de venda)
    e cobranças da milícia aos moradores. Dá muito dinheiro — ao prefeito, só via acordo ("vista grossa"),
    que faz subir o risco de investigação — e pesa nos moradores (satisfação, segurança, comércio).
  - **Economia normal — COMÉRCIO DOS MORADORES (obrigatório, como as zonas comerciais do SimCity):**
    birosca, mercadinho, hortifruti, loja de roupa, loja de celular, carrinho de pipoca na praça
    (e bailes, ainda por fazer). A milícia cobra taxa a estes comércios e os tiroteios fecham-nos.
  - Arrecadação por morador (R$ 3/dia).
  - **Empréstimos do SimCity → LICITAÇÕES:** obra superfaturada = dinheiro rápido no caixa, mas o
    **risco de investigação da PF** sobe. Risco alto demais → operação da PF → **prefeito preso**.
- **Decoração (referência SimCity 3000 / Cities: Skylines):** praças, árvores, bancos, postes e
  pequenos detalhes que dão vida ao mapa (carros estacionados, árvores na calçada, calçadão).
- **Mapa: FAVELA + SUBÚRBIO.** A favela (o morro) é o centro; à volta, um subúrbio carioca plano
  com ruas em grade, casas de telhado com muro e a orla com calçadão.
- **Cidade integrada (sessão 6):** o mapa não é mais um "quadrado flutuando". Em volta da área jogável há
  ARREDORES só de enfeite: a serra (mata atlântica + pedras de granito) atrás do morro e o subúrbio continuando
  dos lados, com névoa ao longe. O mar fica na frente.
- **Plataforma:** o jogo é para **desktop**, mas tem uma **versão de teste no celular** (toque + layout pequeno).
- **Facções: camada POR CIMA do city builder, não o centro.** Inspiração Age of Empires, muito simples:
  influência por zona, expansão para zonas vizinhas, disputas (tiroteios), operações policiais.
- **Tom:** adulto, sátira à GTA. Violência só com **ícones, avisos e efeitos simples**, nunca gráfica.
  Os moradores continuam no centro: são eles que sofrem com tiroteios, cobranças e obras paradas.
- **Recursos:** dinheiro, população, água, satisfação, segurança, risco PF; serviços (escola, polícia, bombeiros, esgoto) desde a 0.5 (luz: futuro).
- **Construções (meta final):** casas, escadaria, comércio (6 tipos), praças e enfeites, quadra, escola,
  posto de saúde, associação de moradores, igreja, espaço para baile.
- **Eventos (meta final):** tiroteios, operações, chuva forte com deslizamento, mutirões, eleições.


## Mapa (sessão 4, aumentado nas sessões 9 e 15)

- **60 x 60** desde a v0.8 (era 36). O subúrbio antigo (x e y < 36) continua em grade, com ruas prontas.
  **Áreas novas (x ou y ≥ 36) vêm SEM ruas** (pedido do dono): o jogador desenha o bairro. Só existem as estradas antigas,
  tortas (Estrada do Engenho Velho, da Água Grande, do Quitungo), a Avenida Beira-Trem (y = 27, como a Av. Pastor Martin
  Luther King em Vicente de Carvalho), a Avenida do Morro (x = 15 descendo) e a Avenida Beira-Mar (x = 59 e y = 59).
  O subúrbio de verdade não é uma grade (ver os mapas de Inhaúma, Del Castilho, Olaria, Juramento que o dono mandou):
  esquina vira rua diagonal no desenho; o enfeite em volta das áreas novas tem ruas tortas.
- Áreas novas (todas só compráveis se encostarem numa área já comprada): Loteamento Vila Esperança (x 36–47, y < 24: 300 hab.,
  R$ 6.000) · Vila Operária (x < 24, y 36–47: 300, R$ 6.000) · Beira da Linha (x ≥ 36, y 24–35: 400, R$ 7.000) · Margem do Canal
  (x 24–35, y ≥ 36: 400, R$ 7.000) · Jardim Bela Vista (x ≥ 48, y < 24: 500, R$ 9.000) · Recreio da Baía (x < 24, y ≥ 48: 500,
  R$ 9.000) · Orla Nova da Baía (x e y ≥ 36: 700, R$ 14.000). A antiga "Orla Nova" (id `orla`) virou "Encontro do Trem com o Canal".
- Morro = quadrados com x e y < 15 (o mesmo terreno da v0.1, não mudou de lugar).
- **Geografia nova (sessão 9):** linha do trem nas fileiras **y = 25 e 26** (ramal tipo Deodoro: Madureira, Méier),
  com catenária e passagens de nível com cancela; **canal** na coluna **x = 30** (como o Rio Acari / Rio Irajá),
  com pontes nas ruas; orla agora em x = 35 / y = 35.
- **Áreas (como no Cities: Skylines):** Morro e Centro do Bairro (x, y < 24, já é sua) · Beira do Canal (x ≥ 24, y < 24:
  100 moradores, R$ 3.000) · Linha do Trem (x < 24, y ≥ 24: 150, R$ 3.500) · Orla Nova (x, y ≥ 24: 250, R$ 5.000).
- **Ruas novas:** R$ 40 por quadrado, manutenção R$ 0,50/dia, só no subúrbio, encostada numa rua (arrastar faz várias).
  Árvore/banco/poste saem do caminho. Demolir desfaz a rua nova (as ruas originais não).
- **Estação de trem** (🚌 Transporte, libera com 100): encostada no trilho, R$ 2.500, raio 6, 80 vagas lá fora.
- **Vida no mapa:** trem passando, carros/ônibus/caminhões, gente na calçada e na escadaria, moradores com cadeira
  de praia na calçada do subúrbio (Irajá), **pipas** no céu do morro (de dia).
- **Avenida** x = 15 e y = 15 separa favela e subúrbio (é lá que estão os postes com "gato" e para o caveirão).
- **Subúrbio** (`area: 'suburbio'`, `tipo: 'suburbio'`): plano (h = 0), ruas onde `x % 4 === 3` ou `y % 4 === 3`
  (quarteirões de 3 x 3). **Orla** nas bordas x = 23 e y = 23, com calçadão de ondas.
- Subúrbio **não tem facção** (zona = null), tem **água da rede** (não precisa de caixa d'água),
  e a casa nasce de alvenaria (R$ 220). O lote do meio de cada quarteirão precisa de um **beco**
  (a ferramenta Escadaria, que no plano vira beco cimentado).
- Começa com árvores espalhadas e uma praça (17, 17) no subúrbio. Ruas do subúrbio têm meio-fio,
  Fusca e Kombi estacionados e amendoeiras na calçada (só desenho, determinístico).

## Valor do terreno e mapa de calor (sessão 15, v0.8) — molde: "land value" e "info views" do Cities: Skylines

Regra do dono: **quanto mais perto da favela, mais barato de se morar; quanto mais longe, mais valorizado.**

| Fator | Valor |
|---|---|
| Favela | 8 (nunca passa de 35) |
| Subúrbio | 12 + 1,6 por quadrado de distância do morro (até +48) |
| Perto da praia (até 4 quadrados) | até +14 |
| **Orla** (3 quadrados antes da Av. Beira-Mar, sessão 23) | +20 fixo ("Frente para o mar") |
| Praças e árvores | beleza × 1,5 (até +15) |
| Escola / delegacia / cabine / bombeiros / esgoto | +6 / +6 / +2 / +3 / +6 (favela +3) |
| Estação de trem / ônibus ou van / mototáxi | +10 / +4 / +2 |
| Comércio (tipos) / shopping / Largo | +1,5 por tipo (até +8) / +8 / +4 |
| Fumaça da indústria / barulho do trem / tiroteio perto | poluição × 2 (até −20) / −6 / −10 |

Efeitos: **IPTU** no subúrbio = R$ 3 × valor/100 por morador/dia (a favela não paga) · casa do subúrbio e "adiantar" custam
× (0,6 + valor/100) · prédio de 3 andares exige valor 30, prédio com portaria 50 · aluguel barato (< 25): +1 morador/dia;
aluguel caro (≥ 60): só chega gente com satisfação ≥ 60 · família que sai da favela vai para a casa mais barata ·
loja rende × (0,8 + valor/250) · subúrbio sem emprego (< 35%) só enche até a metade.

**Mapa de calor** (🌡️ na barra de cima, tecla M): valor do terreno, satisfação, segurança, emprego, água, esgoto, escola,
polícia, bombeiros, transporte, comércio, poluição. Vermelho = ruim/baixo, verde = bom/alto; nos serviços, verde = chega
e vermelho = construção sem o serviço. No 3D os prédios ficam da cor (como no Cities); no 2D o chão e uma plaquinha.

## Comércio dos moradores (sessão 4)

| Tipo | Custo | Raio | Renda base | R$/cliente | Satisfação | Detalhe |
|---|---|---|---|---|---|---|
| Birosca | 300 | 3 | 10 | 1,0 | +8 | toldo listrado, engradados |
| Mercadinho | 400 | 4 | 15 | 1,2 | +8 | prateleiras, botijões de gás |
| Hortifruti | 250 | 3 | 8 | 0,8 | +5 | caixotes de feira |
| Loja de roupa | 350 | 3 | 10 | 0,9 | +4 | arara na calçada, manequim |
| Loja de celular | 450 | 3 | 12 | 1,1 | +4 | capinhas, placa com celular |
| Pipoca | 120 | 2 | 6 | 0,6 | +6 | **precisa de praça ao lado**; balões |

- **Clientes** = moradores das casas no raio. Se várias lojas **iguais** atendem a mesma casa, dividem
  esse cliente (concorrência — é a "procura" do SimCity, simples).
- **Satisfação:** soma dos bônus dos tipos **diferentes** de loja perto de casa, até **+20** (incentiva variedade).
- **Ligação às facções:** milícia tira 30% da renda (taxa); tiroteio/operação baixam a porta de aço (renda 0, sem bônus).
- Nome de cada loja sorteado da lista `nomes` em `OBRAS` (guardado em `obra.nome`).

## Praças e enfeites (sessão 4)

| Tipo | Custo | Raio | Beleza | Extra |
|---|---|---|---|---|
| Praça | 120 | 2 | +6 | pedra portuguesa, amendoeira, bancos, poste |
| Árvore | 20 | 1 | +2 | amendoeira (65%) ou palmeira |
| Banco | 15 | 1 | +1 | |
| Poste de luz | 30 | 2 | +1 | "Rua iluminada" +3; acende à noite |

Beleza somada até **+10**. Árvore, banco e poste ficam na grama (não cimentam o chão). Dá para arrastar
o mouse para plantar várias árvores/bancos/postes seguidos.

## O motor económico (sessão 5) — em `js/economia.js` e `CONFIG`

1. **Vagas:** cada loja/posto/supermercado/mototáxi/van tem `empregos`. Ônibus e van têm `vagasFora`
   (empregos "lá fora": 40 e 30). Loja fechada (tiroteio/operação) ou sem acesso = 0 vagas.
2. **Trabalhadores:** 60% dos moradores. Distribuição em 3 rodadas: a pé (raio 4) → com transporte (mapa todo)
   → lá fora (casa perto de ônibus/van, ou de mototáxi quando existe ônibus/van no mapa).
3. **Emprego da casa** = empregados / trabalhadores, mínimo 20% (o "bico", trabalho informal).
4. **Renda da família** = empregados × R$ 15 + desempregados × R$ 3 (bico). Na zona da milícia:
   gás caro (−5 a −9%) e van/mototáxi dela (−12%).
5. **Arrecadação da prefeitura** = R$ 2 por morador + 20% da renda das famílias + renda das lojas + IPTU do subúrbio (v0.8).
6. **Nível sustentável:** o nível mais alto cujos requisitos (`exige`) a casa cumpre.
   - Abaixo dele e casa ≥ 80% cheia: 8%/dia de **subir sozinha** (grátis).
   - Acima dele: depois de 5 dias **desce** um nível (sobram moradores → vão embora). Prédios irregulares
     da milícia não descem.
   - O botão "Subir nível" (pago) só adianta até o nível sustentável.
7. **Escada social:** casa da favela de nível ≥ 3 com emprego ≥ 70% → 10%/dia de mandar 2 moradores para
   uma casa do subúrbio com vaga (`estado.mudancasSuburbio`).
8. **Satisfação nova:** transporte perto +4, desemprego (emprego < 35%) −10 (v0.8: era −8), van/mototáxi da Patrulha −3,
   gás da Patrulha −3.

| Favela | Capacidade | Exige |
|---|---|---|
| Barraco | 3 | — |
| Alvenaria | 5 | emprego 20% |
| Laje | 7 | água, emprego 35%, 1 tipo de comércio |
| Puxadinho 2 | 11 | água, emprego 50%, 2 tipos |
| Puxadinho 3 | 15 | água, emprego 65%, 3 tipos, transporte |
| Puxadinho 4 | 19 | água, emprego 80%, 4 tipos, transporte |

| Subúrbio | Capacidade | Custo (adiantar) | Exige | Visual |
|---|---|---|---|---|
| 1 Casa simples | 4 | (constrói R$ 220) | — | telhado de telha, cerquinha |
| 2 Casa com muro e portão | 6 | 300 | emprego 40%, 1 tipo | muro alto, portão de garagem, grade nas janelas |
| 3 Prédio baixo (3 andares) | 14 | 900 | emprego 60%, 2 tipos, transporte | pilotis/garagem, pastilhas, varanda de grade |
| 4 Prédio com portaria (5 andares) | 24 | 1600 | emprego 80%, 3 tipos, transporte, beleza +4 | portaria de vidro, guarita, varandas de vidro verde (Tijuca) |

| Orla (sessão 23) | Capacidade | Custo (adiantar) | Exige | Visual |
|---|---|---|---|---|
| 1 Casarão de frente para o mar | 5 | (constrói) | — | sobrado do subúrbio |
| 2 Prédio art déco (4 andares) | 16 | 1200 | emprego 45%, 1 tipo, transporte, esgoto | quina arredondada (Copacabana) |
| 3 Prédio da orla (8 andares) | 30 | 2600 | emprego 65%, 2 tipos, transporte, esgoto, escola, beleza +2, valor 60 | varandas corridas, pilotis |
| 4 Edifício de frente para o mar (12 andares) | 44 | 4500 | emprego 80%, 3 tipos, transporte, beleza +4, esgoto, escola, polícia, valor 75 | o "paredão" da Av. Atlântica |

### Comércio por escala (liberado pela população máxima já alcançada — `estado.popMaxima`)

| Onde | Loja | Libera com | Empregos | Detalhe |
|---|---|---|---|---|
| qualquer | birosca, mercadinho, hortifruti, roupa, celular, pipoca | 0 | 1–6 | (sessão 4) |
| favela | padaria | 20 | 4 | pães na vitrine |
| favela | salão/barbearia | 30 | 3 | poste de barbeiro |
| favela | açougue | 40 | 3 | azulejo, carne pendurada |
| favela | depósito de gás | 50 | 3 | botijões; **proibido na zona da milícia** (monopólio dela) |
| favela | depósito de bebidas | 60 | 4 | engradados |
| favela | oficina de moto | 80 | 4 | +50% renda com mototáxi perto |
| asfalto (encostado numa rua) | lanchonete | 60 | 5 | balcão e banquinhos |
| asfalto | farmácia | 100 | 5 | cruz verde |
| asfalto | posto de gasolina | 150 | 8 | +50% com mototáxi perto; conveniência |
| subúrbio | supermercado | 200 | 15 | raio 6, carrinhos, vagas pintadas |

### Transporte

| Tipo | Onde | Libera | Raio | Empregos | Vagas lá fora |
|---|---|---|---|---|---|
| Ponto de mototáxi | favela | 0 | 3 | 8 | (leva ao ônibus/van se existir) |
| Ponto de ônibus | asfalto | 0 | 3 | 0 | 30 (v0.8: era 40; custo R$ 300, manutenção R$ 3/dia) |
| Ponto de van | asfalto | 50 | 4 | 4 | 25 (v0.8: era 30; custo R$ 450, manutenção R$ 3/dia) |

Na zona da milícia, van e mototáxi são dela (tarifa: renda −12%, satisfação −3).

### Indicador de PROCURA (painel à esquerda, como o RCI do SimCity)
Barras de 0 a 100% — alto = falta: 🏠 Moradia (casas lotadas / vagas sobrando), 💼 Emprego (desemprego),
🛒 Comércio (casas com menos de 2 tipos perto), 🚌 Transporte (casas sem ponto perto). Mostra "Falta mais: ...".

### Barra de ferramentas (sessão 5)
Olhar (1), Escadaria (2 — desde a sessão 9 é o grupo 🪜 Vias: Escadaria e Rua), Moradia (3), Caixa d'água (4), 🛒 Comércio (5, 13 opções num painel que rola por dentro — ver "Menus com muitas opções" no `docs/HANDOFF_CODEX.md`),
🛣️ Asfalto (6), 🚌 Transporte (7), 🌳 Praças (8), Subir nível (9), Demolir (0).
Opções ainda bloqueadas aparecem cinzentas com 🔒 e o número de moradores.
Sessão 8: + 🏛️ Serviços (P) e 🏭 Indústria (I).

## Polos comerciais (sessão 8, v0.4.3)

| Tipo | Onde | Libera | Custo | Raio | Empregos | Efeito |
|---|---|---|---|---|---|---|
| Largo comercial | favela | 60 | 600 | 3 | 10 | lojas no raio rendem **+40%** (`t.polo`); barracas de lona e bandeirinhas (Largo do Boiadeiro) |
| Shopping | subúrbio | 250 | 4000 | 8 | 40 | bônus +10; lojinhas a até 4 quadrados (menos supermercado) **−25%** (`t.shoppingPerto`) |

Nomes de paródia: Cariocão Shopping (Carioca Shopping, Vila da Penha), Nortão Shopping (NorteShopping), Madureirão Shopping.

## Serviços públicos e indústria (sessão 8, v0.5) — moldes do Cities: Skylines

Botões novos: **🏛️ Serviços (tecla P)** e **🏭 Indústria (tecla I)**. Todo serviço tem `manutencao` (R$/dia) e empregos.
**v0.8: a manutenção dos serviços dobrou** (escola 12, CIEP 24, cabine 8, DP 20, bombeiros 20, ETE 24, elevatória 6) — a tabela
abaixo mostra os números antigos.
Serviço só funciona com acesso, sem fogo e fora de tiroteio/operação (`t.servicoAtivo`, em `calcularServicos`).

| Tipo | Onde | Libera | Custo | Raio | Manut. | Efeito |
|---|---|---|---|---|---|---|
| Escola municipal | qualquer | 20 | 700 | 4 | 6 | `t.escola` (+5 satisfação); **fecha em tiroteio** (notícia "aulas suspensas") |
| CIEP | beira de rua | 120 | 1800 | 7 | 12 | escola integral, +7 (arcos de concreto pré-moldado) |
| Cabine da PM | favela | 40 | 400 | 3 | 4 | segurança +15, satisfação −2 ("abordagem"), facção da zona perde 1,5/dia de influência (até 2 cabines); influência 0 → zona neutra |
| Delegacia (DP) | beira de rua | 60 | 1400 | 6 | 10 | segurança +20, +3 "Policiamento" (estilo Delegacia Legal: aço e vidro) |
| Quartel de bombeiros | beira de rua | 50 | 1500 | 7 | 10 | `t.bombeiro`: incêndio apagado sem perdas |
| Estação de esgoto (ETE) | subúrbio | 0 | 1500 | 4 | 12 | `t.esgoto`; liga as elevatórias (Companhia Sedenta de Águas) |
| Elevatória de esgoto | qualquer | 0 | 300 | 4 | 3 | `t.esgoto`, **só com ETE no mapa** |
| Galpão de logística | subúrbio, beira de rua | 80 | 1200 | 2 | — | 20 empregos, imposto R$ 25/dia, poluição −4 |
| Fábrica | subúrbio, beira de rua | 150 | 2500 | 3 | — | 35 empregos, imposto R$ 50/dia, poluição −8 (chaminé) |

- **Esgoto:** obrigatório no **subúrbio** (nível 2+; sem esgoto: satisfação −5). Na **favela não** (vala negra), mas com esgoto: +5.
- **Requisitos novos:** favela puxadinho 3 e 4 → escola. Subúrbio: nível 2 → esgoto; 3 → esgoto + escola; 4 → esgoto + escola + polícia.
- **Indústria** precisa de esgoto para funcionar (`localFuncionando`); poluição somada até −10 nas casas do raio.
- **Segurança da casa** (`segurancaDaCasa`) = segurança da zona (ou 70 no subúrbio) + polícia perto.
- **Incêndios** (`incendios`, 1x/dia): chance = nº de construções × 0,3% (máx. 20%); barraco pesa 3, casa do morro 2,
  fábrica 2. Com bombeiro: só susto (fogo 1 dia). Sem: casa desce 1 nível e perde 2 moradores; loja/indústria fecha 2 dias.
- **Procura:** 5ª barra 🏛️ Serviços (casas sem escola, sem bombeiro e, no subúrbio, sem esgoto).
- **Objetivos novos** (antes de "Bata uma laje"): construa uma estação de esgoto (R$ 500) e uma escola (R$ 300).

## Facções (fictícias) — só 3

| Id | Nome | Sigla | Cor | Inspiração (só para nós, nunca no jogo) | Tipo |
|---|---|---|---|---|---|
| `rubra` | Frente Rubra | FR | vermelho `#c62828` | CV | tráfico |
| `mar` | Tropa do Mar | TDM | azul `#1e5bb8` | ADA | tráfico |
| `patrulha` | Patrulha do Bairro | PDB | verde-oliva `#6b7a3a` | milícia | milícia |

**Efeitos por tipo** (`EFEITOS_FACCAO`):
- **Tráfico** (pontos de venda): satisfação −8, segurança −30.
- **Milícia** (cobranças): satisfação −12, segurança −10, renda das biroscas −30% (taxa sobre comércio),
  **obras +25%** ("taxa de obra") e **sobe andares sem licença** sozinha (3%/dia por casa, nível 1→4; marca `obra.irregular`).

**Zonas** (6): Grota + Pedreira = FR · Pé do Morro + Vila Nova = TDM · Valão + Mirante = PDB.
Zonas podem ficar **neutras** quando uma operação zera a influência.

**IA das facções (versão mais simples que funciona):**
1. Influência do dono sobe +2/dia (+2 extra se o prefeito tem acordo nessa zona), até 100.
2. Força da facção = soma das zonas (influência × gente na zona) + 0,5.
3. Depois de 6 dias sem guerra, 15%/dia de começar um **tiroteio**: atacante sorteado pela força,
   alvo = zona vizinha mais fraca (com um pouco de sorte). Dura 3 dias.
4. Durante o tiroteio: satisfação −25, biroscas fechadas (porta de aço), segurança cai → famílias vão embora.
5. Resultado: chance 15–85% conforme força × defesa. Ganhou → zona muda de dono (influência 40, acordo cai).
6. 50% de chance de **operação policial** depois (2 dias, tudo fechado, influência −35; se zerar → neutra).

**Ações do prefeito numa zona** (painel ao clicar num quadrado):
- 🤝 **Fazer vista grossa** (acordo): +R$ (20 + 2 × moradores da zona)/dia, risco PF +0,8%/dia, facção cresce mais rápido.
- 🚓 **Pedir operação ao governador**: R$ 400, enfraquece a facção, fecha a zona 2 dias, cancela acordo.

## Prefeitura: licitações e risco PF

- 3 ofertas a cada 7 dias: obra + empreiteira de paródia + valor (R$ 1.000–5.000) + superfaturamento (30–300%).
  Risco = valor/300 + superfaturamento/20. Assinar: dinheiro entra na hora; dias depois sai notícia da "obra fantasma".
- **Risco PF** (0–100%): baixa 0,5/dia. Avisos no jornal aos 25/50/75%.
  Chance de prisão por dia = (risco − 40)² / 6000 → 0% até 40, ~15% a 70, ~60% a 100.
- **Advogado do Leblon**: R$ 800, −15% de risco.
- **Preso:** jogo pausa, manchete da operação. Escolha: **o vice assume** (metade do caixa, risco 10%,
  acordos cancelados, `mandato++`) ou jogo novo.

## Sátira: nomes usados (em `js/satira.js`)

- **Jornais:** O Extrato (Extra), O Dilema (O Dia), G-Zero Rio (G1), Recorde Rio (Record).
- **Empreiteiras:** Odebrecha Engenharia, Andaime Gutierrez, OAZ Obras Aditivas, Queijo Galvão, Carioca Engenhosa, Delta Contrações.
- **Marcas:** Guaravida, Biscoito Glóbulo, Mate Leitão, Supermercado Guanabarato, Companhia Sedenta de Águas (CEDAE),
  Laite Energia (Light), SuperVaga (SuperVia), BRTalvez (BRT), Rede Glóbulo.
- **Políticos:** Governador Pezudo, ex-governador Sérgio Cabrão, deputado Picciotto.
- **Operações PF:** Lava-Laje, Puxadinho, Ferro de Espera, Caixa d'Água, Boca de Bueiro, Telha de Amianto...

