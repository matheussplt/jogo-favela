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
- **Tom:** respeito pela comunidade e pela criatividade de quem constrói. **Sem tráfico nem violência como mecânica.**
  O jogador representa a comunidade/associação de moradores, não um governo ou "dono".
- **Recursos (meta final):** dinheiro, população, água, luz, saneamento, satisfação.
- **Construções (meta final):** casas, birosca, escadaria, quadra, escola, posto de saúde,
  associação de moradores, igreja, espaço para baile.
- **Eventos (meta final):** chuva forte com risco de deslizamento em encostas sem muro de contenção; mutirões.

## Regras técnicas (obrigatórias)

- Roda abrindo `index.html` com duplo clique: **sem servidor, sem instalar nada, sem build**.
  - Por isso: scripts normais `<script src>` (NÃO usar `type="module"`, que não funciona em `file://`).
  - Ordem dos scripts importa: config → mapa → simulacao → save → desenho → interface → main.
- **Sem imagens externas**: tudo desenhado com formas no canvas 2D. Emoji só na interface HTML.
- Progresso gravado no `localStorage` (chave em `CONFIG.chaveSave`).
- Código e comentários em português, simples, para o dono conseguir ler.

## Estrutura do código

| Arquivo | Responsabilidade |
|---|---|
| `js/config.js` | Todos os números: preços, capacidades, níveis de casa, ferramentas, cores |
| `js/mapa.js` | Gera o terreno (determinístico), `tileEm`, `vizinhos4`, `ehIngreme`, `projetar` (isométrico) |
| `js/simulacao.js` | `estado` global, `recalcular()` (acesso/água/satisfação), ações, `novoDia()`, objetivos |
| `js/save.js` | `salvarJogo` / `carregarJogo` / `apagarJogo` |
| `js/desenho.js` | Todo o desenho. Cores passam por `C(hex)` para aplicar a luz do dia/noite |
| `js/interface.js` | `ui`, barra de ferramentas, mouse/teclado, câmera, painel de info, mensagens |
| `js/main.js` | Inicia e roda o loop (`requestAnimationFrame`) |

Testar: abrir `index.html` no navegador. Na sessão do Claude dá para usar Playwright com
`file:///.../index.html` e chamar funções do jogo pelo `page.evaluate` (ex.: `novoDia()`, `construir('casa', tileEm(6,12))`).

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

## Roadmap

### ✅ 0.1 — Base jogável (feito)
Grade isométrica do morro, 4 construções (escadaria, barraco, caixa d'água, birosca), subir andar até 4 andares,
dinheiro + população + água + satisfação, ciclo dia/noite, objetivos, save automático.

### 0.2 — Chuva e encostas (próxima)
- Evento **chuva forte** (céu escuro, chuva animada) com risco de **deslizamento** em encostas íngremes sem proteção.
- Construção **muro de contenção** (protege tiles vizinhos).
- **Mutirão**: evento em que os moradores constroem/consertam algo de graça.
- Barra de eventos/notícias ("Rádio comunitária").
- Balanceamento da economia após jogar um pouco.

### 0.3 — Luz e saneamento
- **Luz:** postes/transformador; casas sem luz fazem "gato" (mais barato, mas risco de curto/incêndio).
- **Saneamento:** valas → rede de esgoto. Sem saneamento: doenças, satisfação cai.
- Painel de recursos completo (água, luz, saneamento).

### 0.4 — Vida comunitária
- Quadra, escola, posto de saúde, associação de moradores, igreja, espaço para baile.
- Cada uma com raio de efeito e bônus diferentes (educação, saúde, lazer, cultura).
- Baile no fim de semana (evento visual + satisfação).

### 0.5 — Gente no mapa e polimento
- Moradores andando nas escadarias, mototáxi, kombi na rua.
- Sons simples (gerados no navegador, sem arquivos).
- Becos estreitos entre casas, puxadinhos que avançam por cima do beco.
- Mapa maior ou escolha de morros diferentes.
