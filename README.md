# Morro Acima (v0.1)

Um jogo de construir cidade, no estilo SimCity 3000 / Cities: Skylines, passado numa favela do Rio de Janeiro.
Aqui a cidade cresce **para cima**: barraco → casa de alvenaria → laje → puxadinho de vários andares.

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

- 💰 **Dinheiro** — o caixa da comunidade. Cada morador ajuda com R$ 3 por dia; biroscas rendem mais.
- 👥 **Moradores** — chegam quando a casa tem acesso. Mais rápido se tiver água.
- 💧 **Água** — porcentagem das casas abastecidas por uma caixa d'água.
- 🙂 **Satisfação** — média de como os moradores estão se sentindo.

### Sinais no mapa

- 🔴 **!** vermelho — sem acesso à rua (ligue a uma escadaria que chegue lá embaixo).
- ⚪ **gotinha azul** — casa sem água.
- Quadrado **vermelho** sob o mouse — não dá para fazer aquilo ali (a dica ao lado do mouse explica o porquê).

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

## Arquivos

```
index.html      ← abra este
estilo.css      ← cores e botões
js/config.js    ← TODOS os números do jogo (preços, capacidades...)
js/mapa.js      ← o terreno do morro
js/simulacao.js ← as regras (moradores, dinheiro, objetivos)
js/save.js      ← gravar e carregar
js/desenho.js   ← os desenhos (casas, céu, mar...)
js/interface.js ← botões, mouse e painéis
js/main.js      ← liga tudo
```
