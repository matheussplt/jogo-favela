# Morro Acima (v0.8.7)

Um jogo de construir cidade, no estilo SimCity 3000 / Cities: Skylines, passado numa favela do Rio de Janeiro.
Aqui a cidade cresce **para cima**: barraco → casa de alvenaria → laje → puxadinho de vários andares.
Em volta do morro há um **subúrbio** plano, com ruas, casas de telhado, a **linha do trem**, um **canal** e a orla.
O mapa cresce como no Cities: Skylines: a prefeitura **compra áreas novas** quando a cidade cresce.
O jogo é em **3D**, no estilo do **Cities: Skylines**: sol com sombras, o Cristo e o Pão de Açúcar ao fundo,
trem e carros andando, e a cidade continuando até as montanhas, com favelas nos morros e mata atlântica.
(O botão 🧊/🗺️ lá em cima troca para o desenho clássico, em 2D. O botão ⚙️ escolhe a qualidade dos gráficos.)
Você é o **prefeito do Rio**. O morro é disputado por três facções e a Polícia Federal está de olho nas suas licitações.

> Jogo com temas adultos, em tom de sátira (estilo GTA). Facções, políticos, empresas e marcas são paródias inventadas.

## Como abrir

**No computador (o jeito principal):**
1. Baixe a pasta do jogo (no GitHub: botão **Code → Download ZIP**) e descompacte.
2. Dê **duplo clique em `index.html`**.
3. Pronto. Não precisa instalar nada nem ter internet.

**Dois jeitos de começar** (na janela de início):
- **▶️ Jogar** — o jogo normal: começa pela favela e vai liberando tudo aos poucos (objetivos guiam você).
- **🧪 Testar tudo** (v0.8.6) — a cidade já vem pronta: favela e subúrbio construídos, todas as áreas compradas, tudo liberado e
  R$ 1 milhão. Para experimentar qualquer construção sem passar pela progressão. Para voltar ao jogo normal: 🔄 Novo.

**No celular (versão de teste):** abra o link do jogo que o Claude publicou (claude.ai).
- Toque para construir ou ver · arraste com 1 dedo para mover · pinça com 2 dedos para zoom.
- Toque no objetivo (canto de cima) para abrir/fechar o painel de objetivo e procura.

> O jogo grava sozinho no navegador (a cada dia do jogo e quando você fecha a página).
> Se trocar de navegador ou limpar os dados do navegador, o progresso some.

## Como jogar

| Passo | O que fazer | Por quê |
|---|---|---|
| 1 | **🪜 Vias → Escadaria** — comece encostado na **rua** (faixa cinza na beira do mar) e suba o morro | Sem acesso à rua, ninguém consegue morar |
| 2 | **Moradia** — no morro, barraco do lado de uma escadaria | Os moradores chegam sozinhos com o tempo |
| 3 | **Caixa d'água** — perto das casas (raio de 3 quadrados) | Água deixa as famílias felizes e é obrigatória para bater laje |
| 4 | **Empregos** — lojas e transporte perto das casas | Com emprego e serviços, a casa sobe de nível sozinha |
| 5 | **🛒 Comércio** — lojas perto das casas | Geram renda e alegram a vizinhança |
| 6 | **🚌 Transporte** — mototáxi no morro, ônibus/van no asfalto | Sem transporte, ninguém chega ao emprego |
| 7 | **🌳 Praças** — praça, árvore, banco, poste | Deixam o lugar bonito e os vizinhos felizes |
| 8 | **🏛️ Serviços** — escola, polícia, bombeiros, esgoto | No subúrbio, sem esgoto a casa não cresce; prédio precisa de escola |
| 9 | **🏭 Indústria** — galpão e fábrica no subúrbio | Muito emprego e imposto, mas fumaça para os vizinhos |

Olhe o **📊 Procura** (à esquerda): as barrinhas dizem o que falta na cidade.

Siga o **🎯 Objetivo** no canto de cima: ele vai te guiando passo a passo.

### Recursos

- 💰 **Dinheiro** — os cofres da prefeitura: R$ 2 por morador + 20% da renda das famílias + as lojas + o IPTU do subúrbio.
- 💲 **Valor do terreno** — **perto da favela é barato, longe é valorizado** (veja abaixo).
- 👥 **Moradores** — chegam quando a casa tem acesso. Mais rápido se tiver água.
- 💧 **Água** — porcentagem das casas abastecidas por uma caixa d'água.
- 🙂 **Satisfação** — média de como os moradores estão se sentindo.
- 🛡️ **Segurança** — cai com facções, tiroteios e operações. Muito baixa = famílias vão embora.
- 🪁 **Vida no mapa** — trem passando, gente na calçada e subindo e descendo as escadarias, cadeira de praia na calçada e pipas no céu do morro.
- 🏘️ **Favela colada** — as casas ocupam o lote todo, coladas umas nas outras; a escadaria é um beco estreito entre as paredes; sem grama no meio (v0.8.1).
- 🎨 **Favela de cores** (v0.8.5, como o Morro Santa Marta) — casas pintadas de azul, amarelo, verde, laranja e rosa misturadas com
  tijolo à vista e reboco cinza; janelas com grade, basculante e veneziana; portão de ferro no térreo; telha de amianto e de zinco
  enferrujado; vasos de planta na laje e mangueiras e bananeiras nos quintais.
- ⚽ **Clubes do Rio** — bandeira na laje, muro pintado, varal com camisa do time e pichações (MENGÃO, CRVG 1898, FOGÃO, FFC 1902...). Só cores e nomes, nunca escudo.
- 🚗 **Subúrbio vivo** — carros e Kombis estacionados, vizinho na cadeira de praia, mesa de bar na calçada e pelada no meio da rua.
- 🔌 **Postes com fiação** — fios caídos entre os postes, fios para as casas e o bolo de fios do "gato" (como em Acari); no morro, mais bagunçado ainda. De longe os fios somem para não pesar.
- 🌆 **Cidade até o horizonte** (v0.8.3) — o subúrbio, os prédios e as favelas continuam fora do mapa até as montanhas,
  com mata atlântica nos morros; de noite, milhares de janelas acendem. Como no Rio de verdade, **morro é favela ou mata**
  (casinhas baixas coladas, tijolo, reboco e algumas pintadas); subúrbio só no plano (v0.8.4). As áreas que a prefeitura ainda não comprou são
  **mata** (como no Cities: Skylines), com uma borda tracejada; a mata some onde você constrói ou abre rua.
- ⚙️ **Qualidade dos gráficos** (v0.8.3) — **Baixa** (celular: leve), **Média**, **Alta** e **Ultra** (computador com placa
  de vídeo): da Média para cima entram a luz do céu, a cor de cinema e (Alta/Ultra) a sombra de contato entre as casas.
- 🔥 **Incêndio** — de vez em quando algo pega fogo. Com bombeiro perto, é só susto.
- 🚨 **Risco PF** — risco de investigação da Polícia Federal. Acima de 40%, o prefeito pode ser preso.

### 💼 O motor: emprego → renda → nível da casa

Como no SimCity: **lojas e transporte dão empregos**, os **empregos dão renda** às famílias, e
**renda + serviços** (água, comércio, transporte, praças) fazem a casa **subir de nível sozinha**.
Se faltar emprego ou serviço, a casa **desce** (depois de 5 dias). Clique numa casa para ver o que falta.

- **A pé**, o morador só chega a empregos a 4 quadrados.
- **Com transporte** perto, chega a todos os empregos do mapa.
- **Ônibus e van** levam aos empregos **lá fora** (Zona Sul, Centro). O mototáxi leva até eles.
- Família da favela que prospera **muda-se para o subúrbio**.

### 🏡 Escada social do subúrbio

| Nível | O que é | Precisa |
|---|---|---|
| 1 | Casa simples | — |
| 2 | Casa com muro e portão | emprego 40%, 1 tipo de comércio |
| 3 | Prédio baixo (3 andares) | emprego 60%, 2 tipos, transporte, esgoto, escola, **terreno 30+** |
| 4 | Prédio com portaria e varandas | emprego 80%, 3 tipos, transporte, praças/árvores, esgoto, escola, polícia, **terreno 50+** |

No subúrbio, **sem emprego perto a casa só enche até a metade** (ninguém aluga sem trabalho por perto).

### 💲 Valor do terreno (v0.8)

Como no Cities: Skylines, cada pedaço do mapa tem um valor de 0 a 100 — com a regra carioca:

- **Perto da favela é barato**: aluguel baixo, a casa enche mais rápido, não paga IPTU (na favela) e a casa do subúrbio sai mais em conta.
- **Longe da favela é valorizado**: a casa custa mais, paga mais **IPTU** (R$ 3 × valor/100 por morador por dia) e só lá dá **prédio com portaria** (terreno 50+).
- **Valorizam:** praça e árvore, escola, polícia, bombeiros, esgoto, estação de trem, ônibus, comércio, shopping e a praia.
- **Desvalorizam:** fábrica e galpão (fumaça), barulho do trem e tiroteio perto.

Clique em qualquer terreno para ver o valor e o porquê.

### 🌡️ Mapa de calor (tecla M)

Botão **🌡️ Calor** lá em cima. Pinta o mapa de **vermelho (ruim) a verde (bom)**: valor do terreno, satisfação, segurança,
emprego, água, esgoto, escola, polícia, bombeiros, transporte, comércio e poluição. Nos serviços, verde = o serviço chega;
vermelho = construção que está sem ele. No 3D os prédios ficam da cor, como no Cities.

### 🛒 Comércio dos moradores

Botão **Comércio** (tecla 5) abre uma segunda barra com as lojas:

| Loja | Preço | Alcance | O que tem |
|---|---|---|---|
| Birosca | R$ 300 | 3 | O bar da esquina |
| Mercadinho | R$ 400 | 4 | Arroz, feijão, gás e pão |
| Hortifruti | R$ 250 | 3 | Frutas e verduras |
| Loja de roupa | R$ 350 | 3 | Bazar, chinelo, camisa de time |
| Loja de celular | R$ 450 | 3 | Capinha, chip e conserto |
| Pipoca | R$ 120 | 2 | Para as crianças — **precisa de uma praça do lado** |

- Cada loja ganha com os **clientes** que moram no alcance dela (área amarela).
- **Lojas iguais** perto umas das outras **dividem os clientes**.
- **Lojas diferentes** perto de casa deixam os moradores **mais felizes** (até +20).
- Na zona da Patrulha, a milícia leva 30% da renda. Num tiroteio, as lojas baixam a porta de aço.

**Comércio novo é liberado quando a cidade cresce** (aparece com 🔒 até lá):

| Onde | Lojas (moradores para liberar) |
|---|---|
| 🛒 No morro | padaria (20), salão/barbearia (30), açougue (40), depósito de gás (50), depósito de bebidas (60), oficina de moto (80) |
| 🛣️ No asfalto (encostado numa rua) | lanchonete (60), farmácia (100), posto de gasolina (150) |
| 🛣️ No subúrbio | supermercado (200) |

Na zona da Patrulha o gás é **monopólio da milícia** (10–18% mais caro) e não dá para abrir depósito.

### 🗺️ Mapa maior e áreas novas

As partes **escuras** do mapa estão à venda. Clique nelas com 👆 **Olhar** para ver o preço:

| Área | Libera com | Preço | O que tem |
|---|---|---|---|
| Beira do Canal | 100 moradores | R$ 3.000 | O canal (como o Rio Acari, em Irajá) com pontes |
| Linha do Trem | 150 moradores | R$ 3.500 | O trem do subúrbio (como em Madureira e no Méier): dá para fazer estação |
| Encontro do Trem com o Canal | 250 moradores | R$ 5.000 | Onde o canal passa por baixo do trem |
| Loteamento Vila Esperança | 300 | R$ 6.000 | **Sem ruas**: você desenha o bairro (Estrada do Engenho Velho) |
| Vila Operária | 300 | R$ 6.000 | **Sem ruas**, ao longo da Estrada da Água Grande (como a vila operária de Bangu) |
| Beira da Linha | 400 | R$ 7.000 | **Sem ruas**, só a Avenida Beira-Trem |
| Margem do Canal | 400 | R$ 7.000 | **Sem ruas**, o canal descendo até o mar |
| Jardim Bela Vista | 500 | R$ 9.000 | **Sem ruas**, beira-mar bem longe do morro (terreno caro) |
| Recreio da Baía | 500 | R$ 9.000 | **Sem ruas**, beira-mar ao sul |
| Orla Nova da Baía | 700 | R$ 14.000 | **Sem ruas**, o canto mais longe do morro: o terreno mais caro |

O mapa agora tem **60 x 60** quadrados. Só dá para comprar uma área **encostada** numa que já é sua (como no Cities).
O subúrbio de verdade não é uma grade certinha: nas áreas novas, **arraste na diagonal** e a rua sai torta, em diagonal.

### 🛣️ Ruas novas

Botão **🪜 Vias → Rua** (R$ 40 por quadrado): só no subúrbio, começando encostada numa rua. Segure e arraste para fazer
várias. Arrastando na diagonal, a rua sai em diagonal (cada esquina vira um pedaço de rua torta). Árvore no caminho sai sozinha. Casa encostada na rua nova já tem acesso. **Demolir** desfaz a rua nova.

### 🚉 Trem

A **Estação de trem** (🚌 Transporte, libera com 100 moradores) fica encostada no trilho e leva 80 trabalhadores para os
empregos do Centro. A cancela da passagem de nível desce quando o trem vem.

### 🎪 Polos comerciais

| Construção | Onde | Libera com | O que faz |
|---|---|---|---|
| Largo comercial | morro | 60 moradores | Barracas de feira: as lojas a até 3 quadrados vendem **40% a mais** |
| Shopping | subúrbio | 250 moradores | 40 empregos e atende longe, mas as lojinhas a até 4 quadrados perdem 25% |

### 🏛️ Serviços públicos (tecla P)

| Serviço | Onde | Preço | O que faz |
|---|---|---|---|
| Escola municipal | qualquer lugar | R$ 700 | Escola perto (+5). Puxadinho de 3 andares e prédio precisam. **Fecha no tiroteio** |
| CIEP | encostado na rua | R$ 1.800 | Escola de horário integral que atende longe (raio 7) |
| Cabine da PM | morro | R$ 400 | Segurança +15 e a facção da zona perde força. Mas tem abordagem (−2) |
| Delegacia (DP) | encostada na rua | R$ 1.400 | Segurança +20. O prédio com portaria precisa de polícia perto |
| Quartel de bombeiros | encostado na rua | R$ 1.500 | Apaga incêndio rápido. Sem bombeiro, o fogo derruba um andar |
| Estação de esgoto (ETE) | subúrbio | R$ 1.500 | Trata o esgoto e faz as elevatórias funcionarem |
| Elevatória de esgoto | qualquer lugar | R$ 300 | Leva o esgoto até a ETE. No morro, acaba com a vala negra (+5) |

- **Esgoto:** no subúrbio é **obrigatório** (a casa não passa de "casa simples" sem ele). No morro é opcional.
- Todo serviço tem **manutenção por dia** (aparece no painel). Na v0.8 ela dobrou: serviço público é o grande gasto da prefeitura, como no Cities.

### 🏭 Indústria (tecla I)

| Indústria | Libera com | Empregos | Imposto | Fumaça |
|---|---|---|---|---|
| Galpão de logística | 80 moradores | 20 | R$ 25/dia | −4 até 2 quadrados |
| Fábrica | 150 moradores | 35 | R$ 50/dia | −8 até 3 quadrados |

Só no subúrbio, encostada na rua, e **precisa de esgoto** para funcionar.

### 🚌 Transporte

| Ponto | Onde | Preço | O que faz |
|---|---|---|---|
| Mototáxi | morro | R$ 250 | 8 empregos; leva aos empregos do mapa e até o ônibus/van |
| Ônibus | asfalto | R$ 300 | 30 vagas de emprego lá fora (manutenção R$ 3/dia) |
| Van | asfalto (libera com 50) | R$ 450 | 25 vagas lá fora (R$ 3/dia); na zona da Patrulha, a van é dela |

### 🌳 Praças e enfeites

Botão **Praças** (tecla 6): praça (R$ 120), árvore (R$ 20), banco (R$ 15) e poste de luz (R$ 30).
Deixam as casas perto mais felizes (área verde). Segure e arraste para plantar várias árvores seguidas.

### 🏡 Subúrbio (o terreno)

A parte plana em volta do morro. Já tem **rua na porta** e **água da rede** (não precisa de caixa d'água),
não tem facção, e a casa já nasce de alvenaria (R$ 220). O terreno do meio de cada quarteirão
não toca na rua: faça um **beco** com a ferramenta Escadaria.

### Sinais no mapa

- 🔴 **!** vermelho — sem acesso à rua (ligue a uma escadaria que chegue lá embaixo).
- ⚪ **gotinha azul** — casa sem água.
- A **grade** dos quadrados só aparece quando você escolhe algo para construir.
- Quadrado **vermelho** sob o mouse — não dá para fazer aquilo ali (a dica ao lado do mouse explica o porquê).

### 🗺️ Território e facções

O morro tem **6 zonas**, cada uma dominada por uma facção (fictícia) ou neutra. Aperte **T** para ver o mapa.

| Facção | Sigla | Cor | O que faz com a zona |
|---|---|---|---|
| Frente Rubra | FR | vermelho | Pontos de venda: satisfação −8, segurança −30 |
| Tropa do Mar | TDM | azul | Pontos de venda: satisfação −8, segurança −30 |
| Patrulha do Bairro | PDB | verde-oliva | Cobranças (gás, gatonet, van, "segurança"): satisfação −12, birosca rende −30%, obras +25%, sobe andar sem licença |

- **Tiroteio:** de vez em quando uma facção ataca uma zona vizinha (3 dias). Biroscas fecham, satisfação despenca, famílias vão embora. A zona pode mudar de dono.
- **Operação policial:** pode vir depois do tiroteio. O caveirão aparece na rua; tudo fecha por 2 dias.
- **O que o prefeito pode fazer** (clique num quadrado da zona com **Olhar**):
  - 🤝 **Fazer vista grossa** — a facção paga todo dia, mas o 🚨 risco PF sobe e ela fica mais forte.
  - 🚓 **Pedir operação** (R$ 400) — enfraquece a facção, mas fecha a zona por 2 dias.

### 🏗️ Licitações (tecla L)

No lugar dos empréstimos do SimCity: obras superfaturadas com empreiteiras "de confiança".
**Assinar = dinheiro na hora**, mas o risco PF sobe. A obra? Vai aparecer no jornal... parada.

- O risco baixa sozinho devagar. **Advogado do Leblon** (R$ 800) baixa 15%.
- Acima de **40%** a PF pode bater na porta. Se o prefeito for preso, **o vice assume** (perde metade do caixa).

### 📰 Jornal

A faixa abaixo da barra de cima mostra a última manchete. Clique nela para ver as anteriores.

### Clubes do Rio

As casas torcem por Flamengo, Fluminense, Vasco ou Botafogo: veja as bandeiras nas lajes, os muros
pintados, as camisas no estendal e as pixações. Clique numa casa para ver a torcida dela.

### Evolução de uma casa da favela

A casa sobe sozinha quando tem o que precisa (ou pague para adiantar).

| Nível | Capacidade | Adiantar | Precisa |
|---|---|---|---|
| Barraco | 3 pessoas | (constrói R$ 80) | acesso |
| Casa de alvenaria | 5 | R$ 150 | emprego 20% (o bico já conta) |
| Casa com laje | 7 | R$ 300 | água, emprego 35%, 1 tipo de comércio |
| Puxadinho 2 andares | 11 | R$ 500 | água, emprego 50%, 2 tipos de comércio |
| Puxadinho 3 andares | 15 | R$ 700 | água, emprego 65%, 3 tipos, transporte |
| Puxadinho 4 andares | 19 | R$ 900 | água, emprego 80%, 4 tipos, transporte |

Construir em **encosta íngreme** (terreno de barro, com desnível grande) custa 50% a mais.

### Controles

| Ação | Como |
|---|---|
| Mover o mapa | Arrastar com botão direito (ou esquerdo, na ferramenta "Olhar"), ou W A S D / setas |
| Zoom | Rodinha do mouse, ou + e − |
| Escolher ferramenta | Clicar na barra de baixo, ou teclas 1 a 9 e 0 (5 Comércio, 6 Asfalto, 7 Transporte, 8 Praças, 9 Subir, 0 Demolir), P Serviços, I Indústria |
| Várias escadarias/árvores seguidas | Segurar o botão e arrastar |
| Girar a câmera (3D) | Q e E |
| Inclinar a câmera (3D) | R e F (aperte F várias vezes para ver o horizonte) |
| Qualidade dos gráficos (3D) | Botão ⚙️ na barra de cima (Baixa → Média → Alta → Ultra) |
| Pausar | Barra de espaço |
| Voltar para "Olhar" | Esc |
| Mapa de território | T |
| Licitações | L |

## Arquivos

```
index.html      ← abra este
estilo.css      ← cores e botões
js/config.js    ← TODOS os números do jogo (preços, capacidades...)
js/mapa.js      ← o terreno do morro
js/satira.js    ← nomes de paródia e manchetes
js/faccoes.js   ← facções fictícias, zonas e tiroteios
js/simulacao.js ← as regras (moradores, dinheiro, objetivos)
js/economia.js  ← o motor: empregos, renda, nível das casas, procura
js/prefeitura.js← licitações, risco da PF, jornal
js/save.js      ← gravar e carregar
js/desenho.js   ← os desenhos (morro, casas, céu, mar...)
js/desenho-cidade.js ← lojas, praças, árvores, subúrbio, carros e trânsito
js/desenho-servicos.js ← escola, polícia, bombeiros, esgoto, indústria, fogo
js/desenho3d.js ← o motor 3D (câmera, sol, céu, terreno, paisagem do Rio)
js/modelos3d.js ← as construções em 3D
js/visual3d.js  ← a "direção de arte" do 3D: qualidade, céu, névoa, luz, filtro de cinema, cidade ao longe, mata
js/lib/three.min.js ← biblioteca de 3D (three.js, licença MIT)
js/interface.js ← botões, mouse e painéis
js/main.js      ← liga tudo
testes/         ← testes automáticos (para o Claude conferir que nada quebrou) — ver testes/LEIA-ME.md
referencias/    ← fotos e prints de referência que o dono mandou
```
