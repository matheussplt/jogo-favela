# CLAUDE.md — Morro Acima

Leia isto antes de mexer no jogo. Atualize no fim de cada sessão (seção "Decisões" e "Roadmap").

## Sobre o dono do projeto

- É leigo em programação: explicar de forma simples, sem jargão.
- Tem TDAH: respostas curtas, em passos, e **sempre relembrar onde estamos** (versão atual, o que foi feito, próximo passo).
- Escreve em português de Portugal; os **textos do jogo são em português do Brasil**.
- No fim de cada sessão: resumo em 3 linhas (o que foi feito + proposta para a próxima versão).

## Visão do jogo (atualizada na sessão 4)

**City builder** isométrico estilo SimCity 3000 / Cities: Skylines, numa favela do Rio de Janeiro,
com **sátira no estilo GTA**. O foco continua a ser CONSTRUIR e GERIR a favela.

> **Prioridade (sessão 4): o CITY BUILDER é o centro do jogo.** Facções, licitações e sátira são camadas
> por cima. Antes de acrescentar mais eventos, garantir que construir, comércio e decoração são bons.

- **Mecânica central:** a cidade cresce PARA CIMA. Barraco → alvenaria → laje → puxadinho com mais andares.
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
- **Facções: camada POR CIMA do city builder, não o centro.** Inspiração Age of Empires, muito simples:
  influência por zona, expansão para zonas vizinhas, disputas (tiroteios), operações policiais.
- **Tom:** adulto, sátira à GTA. Violência só com **ícones, avisos e efeitos simples**, nunca gráfica.
  Os moradores continuam no centro: são eles que sofrem com tiroteios, cobranças e obras paradas.
- **Recursos:** dinheiro, população, água, satisfação, segurança, risco PF (luz e saneamento: futuro).
- **Construções (meta final):** casas, escadaria, comércio (6 tipos), praças e enfeites, quadra, escola,
  posto de saúde, associação de moradores, igreja, espaço para baile.
- **Eventos (meta final):** tiroteios, operações, chuva forte com deslizamento, mutirões, eleições.

### Regras de sátira (obrigatórias)
- **Nada de nomes reais** de facções, políticos, empreiteiras, empresas ou marcas. Tudo **paródia/trocadilho**
  que um carioca reconhece logo (estilo GTA). Listas em `js/satira.js`.
- **Facções nunca** com nomes/siglas reais (CV, TCP, ADA, PCC, "milícia" como nome próprio...).
- **Políticos de paródia:** só satirizar figuras públicas com escândalos de **conhecimento público**
  (prisões, operações, a farra dos guardanapos). Não inventar crimes novos sobre pessoas reais
  identificáveis; evitar políticos em funções sem escândalo público.
- **Clubes de futebol:** nomes reais permitidos (cores, apelidos), **sem escudos** e **sem ligação a facções**.
- **Manchetes:** curtas, com trocadilho, estilo jornal popular carioca (Extra/O Dia), sempre em jornais de paródia.

## Regras técnicas (obrigatórias)

- Roda abrindo `index.html` com duplo clique: **sem servidor, sem instalar nada, sem build**.
  - Por isso: scripts normais `<script src>` (NÃO usar `type="module"`, que não funciona em `file://`).
  - Ordem dos scripts importa: config → mapa → satira → faccoes → simulacao → prefeitura → save → desenho → desenho-cidade → interface → main.
- **Sem imagens externas**: tudo desenhado com formas no canvas 2D. **Emoji só na interface HTML**, nunca no canvas.
- Progresso gravado no `localStorage` (chave em `CONFIG.chaveSave`). `estado.versao` = 4.
  Saves antigos (versão < 3) abrem, mas recebem o território novo. Saves de mapa 16x16 são encaixados
  no mapa 24x24 (cada quadrado volta ao mesmo x, y — o morro não mudou de lugar).
- O desenho só percorre os quadrados visíveis no ecrã (o mapa é grande).
- Código e comentários em português, simples, para o dono conseguir ler.

## Estrutura do código

| Arquivo | Responsabilidade |
|---|---|
| `js/config.js` | Números do city builder: `OBRAS` (com `categoria`: infra, moradia, comercio, decoracao), níveis de casa, `FERRAMENTAS` (com grupos), cores, clubes |
| `js/mapa.js` | Terreno (morro + subúrbio, determinístico), `tileEm`, `vizinhos4`, `ehIngreme`, `noSuburbio`, `projetar` |
| `js/satira.js` | Nomes de paródia (jornais, empreiteiras, marcas, políticos, operações da PF) e manchetes do dia a dia |
| `js/faccoes.js` | 3 facções, `EFEITOS_FACCAO`, `ZONAS` (com `no`/`do`/`o` para a gramática), IA das disputas, operações, acordos |
| `js/simulacao.js` | `estado` global, `recalcular()` (acesso, água, comércio perto, beleza), satisfação, renda das lojas, construir, `novoDia()`, objetivos |
| `js/prefeitura.js` | Jornal (`noticiar`), licitações, risco PF, advogado, prisão/vice, prédios irregulares da milícia |
| `js/save.js` | `salvarJogo` / `carregarJogo` / `apagarJogo` |
| `js/desenho.js` | Motor de desenho: terreno, ruas, casas do morro, céu/mar, tiroteio, caveirão. Cores passam por `C(hex)` (luz do dia/noite). `desenharObraEm` escolhe o desenho de cada tipo |
| `js/desenho-cidade.js` | Desenhos do city builder: lojas, praça, árvores, banco, poste, casa de subúrbio, carros e calçadas |
| `js/interface.js` | `ui`, barra de ferramentas com segunda barra (grupos), mouse/teclado, câmera, painéis, modais, jornal, legenda |
| `js/main.js` | Inicia e roda o loop (`requestAnimationFrame`) |

Testar: abrir `index.html`. Na sessão do Claude: Playwright com `file:///.../index.html` e `page.evaluate`
(ex.: `novoDia()`, `construir('casa', tileEm(6,12))`, `estado.disputa = {zona:'vila', atacante:'rubra', dias:3}`, `prenderPrefeito()`).

## Mapa (sessão 4)

- **24 x 24**. Morro = quadrados com x e y < 15 (o mesmo terreno da v0.1, não mudou de lugar).
- **Avenida** x = 15 e y = 15 separa favela e subúrbio (é lá que estão os postes com "gato" e para o caveirão).
- **Subúrbio** (`area: 'suburbio'`, `tipo: 'suburbio'`): plano (h = 0), ruas onde `x % 4 === 3` ou `y % 4 === 3`
  (quarteirões de 3 x 3). **Orla** nas bordas x = 23 e y = 23, com calçadão de ondas.
- Subúrbio **não tem facção** (zona = null), tem **água da rede** (não precisa de caixa d'água),
  e a casa nasce de alvenaria (R$ 220). O lote do meio de cada quarteirão precisa de um **beco**
  (a ferramenta Escadaria, que no plano vira beco cimentado).
- Começa com árvores espalhadas e uma praça (17, 17) no subúrbio. Ruas do subúrbio têm meio-fio,
  Fusca e Kombi estacionados e amendoeiras na calçada (só desenho, determinístico).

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

## Referências reais (pesquisa da sessão 3)

- **Cobranças da milícia:** "taxa de segurança", gatonet (TV/internet clandestina), botijão de gás, vans,
  água, aluguel; a milícia lucra com a expansão imobiliária (mais moradores = mais taxas).
  Fontes: [CartaCapital](https://www.cartacapital.com.br/sociedade/entenda-como-e-a-exploracao-imobiliaria-da-milicia-apontada-como-motivacao-para-o-assassinato-de-marielle/),
  [SíndicoNet](https://www.sindiconet.com.br/informese/condominios-populares-sao-dominados-pela-milicia-no-rj-noticias-seguranca).
- **Muzema (2019):** prédios irregulares atribuídos à milícia desabaram, 24 mortos → mecânica "Patrulha sobe andar sem licença"
  (e, na 0.3, risco de desabamento). Fonte: [Agência Brasil](https://agenciabrasil.ebc.com.br/geral/noticia/2019-05/policia-prende-envolvido-no-desabamento-de-predio-na-muzema).
- **Obras e corrupção:** Operação Calicute (2016) — obras do PAC Favelas, Arco Metropolitano e reforma do Maracanã;
  Operação Boca de Lobo (2018) — governador preso no cargo. Fontes: [Wikipedia – Calicute](https://pt.wikipedia.org/wiki/Opera%C3%A7%C3%A3o_Calicute),
  [Wikipedia – Pezão](https://en.wikipedia.org/wiki/Luiz_Fernando_Pez%C3%A3o).
- **"QG da propina" (2020):** prefeito do Rio preso de madrugada; empresas pagavam para fechar contratos e receber.
  Fonte: [CartaCapital](https://www.cartacapital.com.br/politica/crivella-e-preso-em-operacao-que-investiga-qg-da-propina-no-rio/).
- **Jornal Extra:** famoso pelas capas criativas e manchetes com trocadilho. Fonte: [Wikipedia – Extra](https://en.wikipedia.org/wiki/Extra_(newspaper)).

## Clubes do Rio (só visual)

Flamengo (rubro-negro), Fluminense (tricolor), Vasco (faixa diagonal), Botafogo (alvinegro):
bandeira na laje, muro pintado, camisa no estendal, pixação (MENGÃO, CRF 1895, FFC 1902, CRVG 1898, BFR 1904...).
Nunca escudos. Torcida sorteada pela semente da casa (`clubeDaCasa(o)`), **independente da facção**.

## Decisões tomadas

### v0.1 (sessão 1)
- **Nome provisório:** "Morro Acima". **Mapa 16x16** isométrico em "diorama"; rua do asfalto + mar na frente; topo = mata.
- **Acesso:** construção precisa encostar numa escadaria ligada à rua.
- **Água:** caixa d'água abastece raio 3. Laje e puxadinhos exigem água.
- **Moradores:** +1/dia se satisfação ≥ 40, +2/dia se ≥ 70.
- **Dinheiro:** R$ 3 por morador/dia + birosca (R$ 10 + R$ 1 por morador no raio). Caixa d'água R$ 4/dia.
- **Encosta íngreme:** +50% no custo. **Autoconstrução:** barraco feliz vira alvenaria sozinho (4%/dia).
- **Não é possível demolir casa com moradores** (remoções são trauma real). Mantido como prefeito; revisitar (ver roadmap: remoções).
- **Tempo:** 1 dia = 12 s em 1x. Dia/noite. Objetivos em sequência (tutorial).

### v0.2 prévia (sessão 2)
- Facções fictícias, zonas, mapa de território (tecla T), clubes do Rio.

### v0.2 (sessão 3) — prefeito, facções, licitações, sátira
- **Papel:** prefeito do Rio (escolha do dono; nenhuma das opções A/B/C anteriores).
- **Só 3 facções** (Conexão Dourada removida). Território redistribuído: 2 zonas cada.
- **Satisfação base 45 → 50** (com facção em todas as zonas, casas sem água ficavam paradas).
- Novos recursos na barra: 🛡️ segurança (média) e 🚨 risco PF.
- **Jornal** em faixa abaixo da barra de cima (clique = últimas 30 notícias). Manchetes aleatórias ~30% dos dias.
- **Licitações** (tecla L) e **acordos/operações** por zona (painel).
- Objetivo novo "Assine uma licitação" (sem prêmio — o prêmio é o próprio dinheiro).
- Ícones de aviso no canvas: clarões amarelos (tiroteio), zona a piscar, plaquinhas "TIROTEIO"/"OPERAÇÃO POLICIAL",
  caveirão na rua com sirene, porta de aço nas biroscas fechadas.

### v0.3 (sessão 4) — de volta ao city builder
- Prioridade do dono: o city builder é o centro. Chuva/deslizamento/desabamento/baile passam para a 0.4.
- **Comércio dos moradores** (6 tipos), **praças e enfeites** (4 tipos), **mapa favela + subúrbio**.
- **Barra de ferramentas por grupos** (como o SimCity): 🛒 Comércio e 🌳 Praças abrem uma segunda barra;
  o botão do grupo lembra a última opção. Teclas 1 a 8.
- "Barraco" virou **"Moradia"** (barraco no morro, casa no subúrbio).
- Objetivos novos: abra um comércio, praça no morro, 3 tipos de comércio, casa no subúrbio.
- Janela de ajuda com scroll (estava maior que o ecrã em monitores baixos).
- Mensagens subiram (bottom 200px) para não ficarem por baixo da segunda barra.

## Roadmap

### ✅ 0.1 — Base jogável
Grade isométrica do morro, escadaria, barraco, caixa d'água, birosca, subir andar até 4, dia/noite, objetivos, save.

### ✅ 0.2 — Prefeito, facções e licitações (feito na sessão 3)
3 facções + IA de território, tiroteios, operações, acordos, licitações, risco PF, prisão/vice, jornal satírico, clubes.

### ✅ 0.3 — City builder: comércio, praças e subúrbio (feito na sessão 4)
6 tipos de comércio com clientes e concorrência, praça/árvore/banco/poste, mapa 24x24 com subúrbio,
barra de ferramentas por grupos, detalhes de rua (carros, calçadas, árvores).

### 0.4 — Chuva, encostas e baile (próxima)
- **Chuva forte** (céu escuro, chuva animada) com risco de **deslizamento** em encostas íngremes sem proteção.
- **Muro de contenção** (protege tiles vizinhos) — boa licitação "de verdade" (que a empreiteira pode não entregar).
- **Prédios irregulares da milícia** (`obra.irregular`) com risco de **desabamento** (referência Muzema).
- **Espaço do baile**: economia normal no fim de semana (renda + satisfação), mas pode atrair operação.
- **Mutirão**: moradores constroem/consertam algo de graça.
- Balanceamento da economia depois de jogar (o dono joga e diz o que achou).

### Ideias de city builder para a seguir (escolher com o dono)
- Indicador de **procura** tipo RCI do SimCity (falta comércio? falta moradia?).
- Mais enfeites: canteiro de flores, ponto de ônibus, orelhão, bica d'água, quadra de pelada, grafite em muro.
- Casa de subúrbio que vira sobrado com garagem; vila de casas.
- Mapa de calor (satisfação, segurança, comércio) como no Cities: Skylines.

### 0.5 — Luz, saneamento e taxas
- **Luz:** postes/transformador da Laite Energia; sem luz → gato (risco de incêndio).
- **Saneamento:** valas → rede de esgoto. Sem saneamento: doenças, satisfação cai.
- Cobranças da milícia detalhadas (gás, gatonet, van) como linhas separadas no painel.

### 0.6 — Vida comunitária e eleições
- Quadra, escola, posto de saúde, associação de moradores, igreja.
- A escola fecha durante tiroteios.
- **Eleição a cada X dias:** satisfação + manchetes decidem se o prefeito continua. Milícia pode "apoiar campanha".
- Remoções (sátira às remoções para obras olímpicas)? Discutir com o dono antes.

### 0.7 — Gente no mapa e polimento
- Moradores andando nas escadarias, mototáxi, kombi, caveirão subindo a escadaria.
- Sons simples (gerados no navegador, sem arquivos).
- Becos estreitos, puxadinhos que avançam por cima do beco. Mapa maior ou morros diferentes.
