# CLAUDE.md — Morro Acima

Leia isto antes de mexer no jogo. Atualize no fim de cada sessão (seção "Decisões" e "Roadmap").

## Sobre o dono do projeto

- É leigo em programação: explicar de forma simples, sem jargão.
- Tem TDAH: respostas curtas, em passos, e **sempre relembrar onde estamos** (versão atual, o que foi feito, próximo passo).
- Escreve em português de Portugal; os **textos do jogo são em português do Brasil**.
- No fim de cada sessão: resumo em 3 linhas (o que foi feito + proposta para a próxima versão).

## Visão do jogo

City builder isométrico estilo SimCity 3000 / Cities: Skylines, numa favela do Rio de Janeiro.

- **Mecânica central:** a cidade cresce PARA CIMA. Barraco → alvenaria → laje → puxadinho com mais andares.
- **Mapa:** encosta de um morro, becos, escadarias, rua do asfalto na beira do mar, vista para o mar,
  Dois Irmãos, Pedra da Gávea e Ilhas Cagarras no horizonte.
- **Segunda mecânica principal — disputa de território entre facções** (mudança de visão na sessão 2):
  retrata uma particularidade real do Rio. O morro é dividido em zonas, cada uma controlada por uma facção
  fictícia (ou neutra). Pontos de venda dão dinheiro a quem controla a zona mas pesam nos moradores
  (satisfação, segurança, comércio). Disputas periódicas: tiroteios fecham birosca e escola temporariamente,
  moradores podem ir embora, e podem vir operações policiais.
- **Tom:** adulto, mais perto de GTA do que de "family friendly" — mas continua um **jogo de gestão de cidade**.
  A violência aparece com **ícones, avisos e efeitos simples** (o jogo é desenhado com formas), nunca gráfica.
  Continua a haver respeito pela comunidade e pela criatividade de quem constrói: os moradores são o centro.
- **Facções sempre fictícias:** nomes e siglas inventados, com referências reconhecíveis por cores e estilo.
  **Nunca** usar nomes ou siglas reais (CV, TCP, ADA, PCC, "milícia" como nome próprio, etc.).
- **Papel do jogador:** ⏳ EM ABERTO — o dono do projeto vai escolher entre as opções propostas na sessão 2
  (ver "Pergunta em aberto" abaixo). Não programar pontos de venda/disputas antes dessa escolha.
- **Recursos (meta final):** dinheiro, população, água, luz, saneamento, satisfação, segurança.
- **Construções (meta final):** casas, birosca, escadaria, quadra, escola, posto de saúde,
  associação de moradores, igreja, espaço para baile.
- **Eventos (meta final):** chuva forte com risco de deslizamento em encostas sem muro de contenção; mutirões.

## Regras técnicas (obrigatórias)

- Roda abrindo `index.html` com duplo clique: **sem servidor, sem instalar nada, sem build**.
  - Por isso: scripts normais `<script src>` (NÃO usar `type="module"`, que não funciona em `file://`).
  - Ordem dos scripts importa: config → mapa → faccoes → simulacao → save → desenho → interface → main.
- **Sem imagens externas**: tudo desenhado com formas no canvas 2D. Emoji só na interface HTML.
- Progresso gravado no `localStorage` (chave em `CONFIG.chaveSave`).
- Código e comentários em português, simples, para o dono conseguir ler.

## Estrutura do código

| Arquivo | Responsabilidade |
|---|---|
| `js/config.js` | Todos os números: preços, capacidades, níveis de casa, ferramentas, cores |
| `js/mapa.js` | Gera o terreno (determinístico), `tileEm`, `vizinhos4`, `ehIngreme`, `projetar` (isométrico) |
| `js/faccoes.js` | `FACCOES` (fictícias), `ZONAS`, `TERRITORIO_INICIAL`, `atribuirZonas`, `faccaoDoTile` |
| `js/simulacao.js` | `estado` global, `recalcular()` (acesso/água/satisfação), ações, `novoDia()`, objetivos |
| `js/save.js` | `salvarJogo` / `carregarJogo` / `apagarJogo` |
| `js/desenho.js` | Todo o desenho. Cores passam por `C(hex)` para aplicar a luz do dia/noite |
| `js/interface.js` | `ui`, barra de ferramentas, mouse/teclado, câmera, painel de info, mensagens |
| `js/main.js` | Inicia e roda o loop (`requestAnimationFrame`) |

Testar: abrir `index.html` no navegador. Na sessão do Claude dá para usar Playwright com
`file:///.../index.html` e chamar funções do jogo pelo `page.evaluate` (ex.: `novoDia()`, `construir('casa', tileEm(6,12))`).

## Facções (fictícias)

| Id | Nome | Sigla | Cor | Estilo / referência |
|---|---|---|---|---|
| `rubra` | Frente Rubra | FR | vermelho `#c62828` | A mais antiga do morro, vermelho em tudo |
| `mar` | Tropa do Mar | TDM | azul `#1e5bb8` | Rival histórica da FR, quer a parte da praia |
| `dourada` | Conexão Dourada | CXD | amarelo `#d4a017` | Pequena, negociadora, alia-se a quem ganha |
| `patrulha` | Patrulha do Bairro | PDB | verde-oliva `#6b7a3a` | Estilo "milícia": diz que protege, cobra taxa de gás, internet, van |

**Zonas** (6, geradas por proximidade a uma "semente", com fronteira ondulada): Pé do Morro, Grota, Valão,
Vila Nova, Pedreira, Mirante. A rua do asfalto não tem zona. Território inicial (provisório):
Pé do Morro + Grota = FR, Pedreira = TDM, Valão = PDB, Vila Nova + Mirante = neutras. CXD começa sem território.
Gravado em `estado.territorio` (`{ zona: idFaccao | null }`).

## Clubes do Rio (só visual)

Flamengo (rubro-negro, listras deitadas), Fluminense (tricolor: grená/branco/verde), Vasco (preto com faixa
diagonal branca, cruz-maltino), Botafogo (alvinegro, listras em pé).
- Aparecem como **bandeira na laje**, **muro pintado** no térreo, **camisa no estendal** e **pixação**
  (apelidos e abreviaturas com ano: MENGÃO, CRF 1895, FFC 1902, CRVG 1898, BFR 1904, GLORIOSO...).
- **Nunca** escudos oficiais. **Nenhum clube associado a nenhuma facção**: a torcida de cada casa é sorteada
  pela semente da casa (`clubeDaCasa(o)`), independente da zona.

## Decisões tomadas

### v0.1 (sessão 1)
- **Nome provisório:** "Morro Acima" (trocadilho com crescer para cima).
- **Mapa 16x16**, isométrico em "diorama": o morro sobe para o fundo (canto de cima da tela);
  as duas bordas da frente são a rua do asfalto, com calçadão de ondas e o mar.
  Terreno em degraus inteiros (fica com cara de morro em patamares). Topo = mata atlântica (não se constrói).
- **Acesso:** uma construção só funciona se encostar (4 lados) numa escadaria ligada à rua (busca em largura a partir da rua).
- **Água:** caixa d'água comunitária abastece casas num raio de 3 (distância "Chebyshev"). Sem limite de capacidade por enquanto.
- **Satisfação por casa:** base 45, +30 água, +15 birosca perto, +5 casa de tijolo, +5 vista (altura ≥ 8). Sem acesso = 0.
- **Moradores:** +1/dia se satisfação ≥ 40, +2/dia se ≥ 70, até a capacidade do nível. Sem acesso, saem 2/dia.
- **Dinheiro:** R$ 3 por morador por dia + birosca (R$ 10 + R$ 1 por morador no raio). Caixa d'água custa R$ 4/dia.
- **Subir andar:** pago pelo jogador. Laje e puxadinhos exigem água. Encosta íngreme: +50% no custo.
- **Autoconstrução:** barraco cheio e feliz tem 4%/dia de virar alvenaria sozinho (os moradores constroem).
- **Respeito:** não é possível demolir casa com moradores ("Ninguém vai ser tirado de casa") — remoções são um trauma real nas favelas.
- **Tempo:** 1 hora = 0,5 s em 1x (1 dia = 12 s). Dia/noite muda a cor de tudo; janelas acendem à noite.
- **Objetivos em sequência** (tipo tutorial) com prêmio em dinheiro — guiam o jogador passo a passo.
- **Referências visuais desenhadas:** tijolo baiano laranja, laje com ferros de espera, caixa d'água azul,
  varal, parabólica, barraco de madeira com zinco + lona azul + pneus, escadaria de concreto com corrimão,
  postes com "gato" (fios emaranhados), birosca com toldo listrado e engradados, calçadão de ondas.
- **Dados de casa:** `obra = { tipo, nivel, moradores, var }` — `var` é uma semente para cada casa ter cores/detalhes próprios.

### v0.2 prévia (sessão 2)
- **Mudança de visão:** facções e disputa de território passam a ser mecânica principal; tom adulto (ver "Visão").
  Substitui a regra antiga "sem tráfico nem violência como mecânica".
- Preparado (não depende do papel do jogador): facções fictícias, 6 zonas, território gravado no save,
  zonas tingidas com a cor da facção + fronteiras tracejadas, **mapa de território** (tecla T / botão)
  com nomes das zonas e legenda, zona e facção no painel de informação, sigla da facção pixada em casas da zona.
- Clubes do Rio: bandeiras, muros, camisas e pixações (ver "Clubes do Rio").
- Saves da v0.1 continuam a abrir (recebem o território inicial).
- A regra "não demolir casa com moradores" fica por agora; rever quando o papel do jogador estiver escolhido.

## Pergunta em aberto (sessão 2) — papel do jogador

Opções propostas ao dono do projeto (aguardar escolha antes de programar facções a sério):
- **A. Chefe de facção:** comanda uma facção fictícia, conquista zonas, abre pontos de venda e decide quanto aperta os moradores.
- **B. Líder comunitário neutro:** constrói o morro no meio da guerra; as facções são controladas pelo jogo, como um "clima" perigoso.
- **C. Líder comunitário com acordos (recomendada):** constrói o morro e pode negociar com as facções
  (aceitar ponto de venda numa zona em troca de dinheiro/sossego, ou resistir) — escolhas com consequências.

## Roadmap

### ✅ 0.1 — Base jogável (feito)
Grade isométrica do morro, 4 construções (escadaria, barraco, caixa d'água, birosca), subir andar até 4 andares,
dinheiro + população + água + satisfação, ciclo dia/noite, objetivos, save automático.

### 0.2 — Facções e território (em andamento)
- ✅ Facções fictícias, zonas, mapa de território, pixações das siglas.
- ✅ Clubes do Rio (detalhes visuais).
- ⏳ Escolher o papel do jogador (A, B ou C acima).
- **Pontos de venda:** dão dinheiro a quem controla a zona; baixam satisfação/segurança e afastam o comércio.
- **Recurso segurança** por zona.
- **Disputas:** de tempos a tempos uma facção tenta tomar uma zona → tiroteio (ícones, avisos, efeitos simples),
  birosca e escola fecham por uns dias, moradores podem ir embora, a zona pode mudar de dono.
- **Operações policiais:** chegam depois de tiroteios; fecham tudo na zona por um tempo.
- Barra de eventos/notícias ("Rádio comunitária") para avisar o que está a acontecer.

### 0.3 — Chuva e encostas
- Evento **chuva forte** (céu escuro, chuva animada) com risco de **deslizamento** em encostas íngremes sem proteção.
- Construção **muro de contenção** (protege tiles vizinhos).
- **Mutirão**: evento em que os moradores constroem/consertam algo de graça.
- Balanceamento da economia após jogar um pouco.

### 0.4 — Luz e saneamento
- **Luz:** postes/transformador; casas sem luz fazem "gato" (mais barato, mas risco de curto/incêndio).
- **Saneamento:** valas → rede de esgoto. Sem saneamento: doenças, satisfação cai.
- Painel de recursos completo (água, luz, saneamento).

### 0.5 — Vida comunitária
- Quadra, escola, posto de saúde, associação de moradores, igreja, espaço para baile.
- Cada uma com raio de efeito e bônus diferentes (educação, saúde, lazer, cultura).
- A escola fecha durante tiroteios (liga-se às facções da 0.2).
- Baile no fim de semana (evento visual + satisfação).

### 0.6 — Gente no mapa e polimento
- Moradores andando nas escadarias, mototáxi, kombi na rua.
- Sons simples (gerados no navegador, sem arquivos).
- Becos estreitos entre casas, puxadinhos que avançam por cima do beco.
- Mapa maior ou escolha de morros diferentes.
