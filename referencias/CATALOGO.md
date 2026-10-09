# Catálogo de referências — Morro Acima

> Regra de direção de arte (CLAUDE.md, sessão 23): toda referência usada para o visual entra aqui.
> **Foto** = só para olhar (não vai para o jogo). **Asset** = entra no jogo (precisa de licença conferida).
> Cada ficha separa **Observado** (visível na foto) · **Inferido** (provável, não confirmado) · **Decisão artística** (adaptação
> para o jogo). Pesquisar o ELEMENTO (escadaria, fachada, passarela...), não só o bairro.

## Fotos e prints do dono (pasta `referencias/`)

| Arquivo | Lugar | O que observar | Tipo |
|---|---|---|---|
| 01-META-GRAFICA-... | Juramento / Vila da Penha (print do Cities: Skylines) | densidade até o horizonte, luz de fim de tarde, névoa | composição |
| 02-acari-muro-entre-rua-e-trem | Acari | muro de placas de concreto pichado entre a rua e o trem | foto |
| 04 a 08 (subúrbio) | subúrbio carioca (mapas / Street View) | ruas em grade, sobrados, fios, calçadas | foto |
| 10-favela-vista-de-cima | favela carioca | casas coladas, lajes, caixas d'água | foto |
| 11-beco-com-gente-e-kombi | beco de favela | largura do beco, gente, Kombi | foto |
| 12-META-FINAL-... | Copacabana, Santa Marta, Centro, Corcovado | **imagem gerada por IA**: só composição/clima, conferir arquitetura em foto real | composição |
| 13-print-v086-canal... | jogo v0.8.6 | erro: a água do canal não passava por baixo da rua | print de erro |
| 14-print-v086-passarela... | jogo v0.8.6 | erro: passarela da estação solta no ar | print de erro |
| 15-passarela-de-madureira-1974-e-2019 | passarela da estação de Madureira (página "Madureira Ontem & Hoje", mandada pelo dono) | ver ficha abaixo | foto |

## Fichas por elemento

### Passarela do trem — Madureira (`15-passarela-de-madureira-1974-e-2019.jpg`, recebida em 2026-10-09)
- **Observado:** passarela **aberta, sem cobertura** (1974 e 2019); laterais de **viga de concreto grossa** (mais ou menos meia
  altura de uma pessoa), com **grade de metal de barras em pé** por cima (cinza em 1974, **azul** em 2019); **escada em lance reto
  e comprido** com paredes laterais de concreto e a mesma grade; **pilares quadrados** de concreto; concreto claro encardido;
  **lotada de gente** (4–5 pessoas lado a lado); placa azul "Mercadão de Madureira" num pilar.
- **Inferido:** a escada é uma laje inclinada apoiada em pilares (a parte de baixo aparece pouco); a escada desce até a calçada.
- **Decisão artística (v0.8.7):** escada com **0,12 de largura** (≈ 2 pessoas) para caber na calçada da rua do jogo sem fechar a
  rua; 13 bonequinhos parados (9 na passarela, 4 na escada) em vez de multidão; torre do lado da estação mantida (liga na
  plataforma); barras da grade a cada ~0,09 (de longe viram a faixa azul da foto).

## Pesquisas na internet

| Data | Link | Lugar | O que se observou / onde foi usado |
|---|---|---|---|
| 2026-10-09 | https://diariodorio.com/pista-de-caminhada-na-vila-da-penha-tem-sinalizacao-revitalizada/ | Rua Oliveira Belo, Vila da Penha | o Rio Quitungo corre canalizado no meio da Oliveira Belo; travessias simples sobre o canal. Usado na v0.8.7: laje fina + corrimão azul de cano (descrição do dono). |
| 2026-10-09 | https://en.wikipedia.org/wiki/List_of_SuperVia_stations | estações da SuperVia (Madureira) | só a lista; não achei foto da passarela. A passarela da v0.8.7 segue a descrição do dono (concreto, cobertura azul, escada na calçada). **Falta:** foto real de passarela de estação do subúrbio. |

## Assets de fora (entram no jogo)

Nenhum até agora: texturas e modelos são gerados pelo próprio jogo (canvas + three.js). Biblioteca: three.js (MIT, `js/lib/LICENSE-three.txt`).
