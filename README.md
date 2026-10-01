# Morro Acima (v0.2)

Um jogo de construir cidade, no estilo SimCity 3000 / Cities: Skylines, passado numa favela do Rio de Janeiro.
Aqui a cidade cresce **para cima**: barraco → casa de alvenaria → laje → puxadinho de vários andares.
Você é o **prefeito do Rio**. O morro é disputado por três facções e a Polícia Federal está de olho nas suas licitações.

> Jogo com temas adultos, em tom de sátira (estilo GTA). Facções, políticos, empresas e marcas são paródias inventadas.

## Como abrir

1. Baixe a pasta do jogo.
2. Dê **duplo clique em `index.html`**.
3. Pronto. Não precisa instalar nada nem ter internet.

> O jogo grava sozinho no navegador (a cada dia do jogo e quando você fecha a página).
> Se trocar de navegador ou limpar os dados do navegador, o progresso some.

## Como jogar

| Passo | O que fazer | Por quê |
|---|---|---|
| 1 | **Escadaria** — comece encostado na **rua** (faixa cinza na beira do mar) e suba o morro | Sem acesso à rua, ninguém consegue morar |
| 2 | **Barraco** — construa do lado de uma escadaria | Os moradores chegam sozinhos com o tempo |
| 3 | **Caixa d'água** — perto das casas (raio de 3 quadrados) | Água deixa as famílias felizes e é obrigatória para bater laje |
| 4 | **Subir andar** — clique numa casa | Mais andares = mais famílias = mais renda |
| 5 | **Birosca** — perto das casas | Gera renda e alegra a vizinhança |

Siga o **🎯 Objetivo** no canto de cima: ele vai te guiando passo a passo.

### Recursos

- 💰 **Dinheiro** — os cofres da prefeitura. Cada morador rende R$ 3 por dia; biroscas rendem mais.
- 👥 **Moradores** — chegam quando a casa tem acesso. Mais rápido se tiver água.
- 💧 **Água** — porcentagem das casas abastecidas por uma caixa d'água.
- 🙂 **Satisfação** — média de como os moradores estão se sentindo.
- 🛡️ **Segurança** — cai com facções, tiroteios e operações. Muito baixa = famílias vão embora.
- 🚨 **Risco PF** — risco de investigação da Polícia Federal. Acima de 40%, o prefeito pode ser preso.

### Sinais no mapa

- 🔴 **!** vermelho — sem acesso à rua (ligue a uma escadaria que chegue lá embaixo).
- ⚪ **gotinha azul** — casa sem água.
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

### Evolução de uma casa

| Nível | Capacidade | Custo para chegar | Precisa |
|---|---|---|---|
| Barraco | 3 pessoas | R$ 80 | acesso |
| Casa de alvenaria | 5 | R$ 150 | acesso |
| Casa com laje | 7 | R$ 300 | água |
| Puxadinho 2 andares | 11 | R$ 500 | água |
| Puxadinho 3 andares | 15 | R$ 700 | água |
| Puxadinho 4 andares | 19 | R$ 900 | água |

Construir em **encosta íngreme** (terreno de barro, com desnível grande) custa 50% a mais.

### Controles

| Ação | Como |
|---|---|
| Mover o mapa | Arrastar com botão direito (ou esquerdo, na ferramenta "Olhar"), ou W A S D / setas |
| Zoom | Rodinha do mouse, ou + e − |
| Escolher ferramenta | Clicar na barra de baixo, ou teclas 1 a 7 |
| Várias escadarias seguidas | Segurar o botão e arrastar |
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
js/prefeitura.js← licitações, risco da PF, jornal
js/save.js      ← gravar e carregar
js/desenho.js   ← os desenhos (casas, céu, mar...)
js/interface.js ← botões, mouse e painéis
js/main.js      ← liga tudo
```
