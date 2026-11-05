# Referências visuais permanentes — Morro Acima V2

> **Fonte de verdade para composição visual de ambientes.** Todos os agentes que criarem cenários, assets, prédios, veículos ou personagens devem consultar esta página, junto de [DIRECAO_VISUAL_FAVELA_V2.md](./DIRECAO_VISUAL_FAVELA_V2.md), **antes** de começar uma nova fase artística.
>
> Estas ilustrações são **originais, vetoriais e versionadas neste repositório**. São conceitos de composição, não capturas reais do jogo nem modelos GLB aprovados. Não copiar assets, nomes de lojas ou texturas de terceiros.

## 1. Panorama geral — morro → subúrbio → área nobre

![Panorama de referência da transição entre morro, subúrbio e área nobre](referencias/01_morro_transicao.svg)

[Ver imagem em tamanho total](referencias/01_morro_transicao.svg)

**Leitura pretendida:** da esquerda para a direita, uma favela que cresce acompanhando a encosta; uma zona suburbana mais aberta e horizontal, com ruas, casas, comércio e pequenos prédios; e, mais afastada, uma silhueta de edifícios altos em área valorizada. Entre zonas deve haver transições e vegetação, **não** um corte artificial nem arranha-céus plantados no interior do morro.

- **Morro:** densidade e verticalização irregulares; lajes, telhas, puxadinhos, tijolo e cores desbotadas. Casas compactas e vias estreitas. Volumes sobrepostos, sem aspeto de grelha industrial.
- **Subúrbio:** sobretudo 1–3 pisos, com algumas construções de 4 pisos. Lotes com pequenas folgas, lojas de rua, casas geminadas, garagem, pavimento e árvores.
- **Área nobre:** edifícios residenciais de médio/alto porte, afastamentos entre prédios, varandas, árvores, passeios mais largos, vias bem organizadas. **Contraste de planeamento urbano**, não futurismo ou luxo de vidro genérico.
- **Montanhas/cidade distante:** fundo atmosférico com camadas e contraste suavizado. Silhueta legível em câmaras afastadas.

## 2. Subúrbio — bairro misto e uso quotidiano

![Rua suburbana brasileira, casas e comércio de baixa altura](referencias/02_suburbio_rua.svg)

[Ver imagem em tamanho total](referencias/02_suburbio_rua.svg)

**Referência para edifícios do subúrbio:**

- Casas de 1 a 3 pisos, lojas de bairro, padarias, mercados, oficinas, garagem e pequenos prédios residenciais.
- Fachadas pintadas, rebocadas, gastas pelo tempo, telhados cerâmicos ou telhas de fibrocimento; letreiros com escrita original quando legível.
- Passeios irregulares mas transitáveis; sinais de transporte público, postes e fios **nos corredores da rua**, não individualmente em cada casa.
- Carros urbanos, motos e pedestres em quantidade moderada; não sobrecarregar o desempenho com objetos de detalhe pouco visíveis.
- Mais largura de rua e espaço entre estruturas que na favela. A geometria de cada lote deve fazer sentido.

**Evitar:** subúrbio que parece favela espalhada horizontalmente, suburbanização norte-americana, repetição de condomínios idênticos, parques de estacionamento enormes.

## 3. Área nobre — edifícios e avenida arborizada

![Avenida arborizada e edifícios residenciais de área nobre](referencias/03_area_nobre.svg)

[Ver imagem em tamanho total](referencias/03_area_nobre.svg)

**Referência para prédios da área nobre:**

- Edifícios residenciais preferencialmente de 5–15 pisos; variação de altura no skyline, volumes mais retos e materiais mais regulares do que no morro.
- Balcões, frisos simples, janelas repetidas de modo coerente com a estrutura, entrada principal, portaria, garagens discretas e vegetação urbana.
- Paleta de branco envelhecido, areia, bege, cinza claro, azul acinzentado, verdes naturais e vidro com reflexo controlado.
- Ruas de maior capacidade, passeios largos, árvores alinhadas e alguma distância entre edifícios.
- Densidade percebida no horizonte, mas com **menor ruído visual por prédio** e materiais partilhados.

**Evitar:** cidade norte-americana com torres espelhadas, arranha-céus futuristas, estética Dubai/Metropolis, prédios massivos em locais sem infraestrutura, luxo caricatural.

## 4. Regras de câmera e escala

- Manter legibilidade em câmera elevada do city-builder: reconhecer cada bairro pela **silhueta e organização espacial**, antes mesmo de ver texturas.
- Respeitar unidades do jogo (modelos no Blender em metros, geralmente escala 0,1 na prévia Three.js). Verificar cada classe de asset; medidas citadas aqui são metas visuais, não contratos de geometria.
- Testar pelo menos **três níveis de zoom**: vista de morro inteiro, rua/quarteirão e detalhe de construção.
- Texturas e cores funcionam como informação de época e de uso. Variação deve parecer consequência histórica, não aleatória.
- Não transformar estas referências SVG em assets de fundo obrigatórios, nem usar as imagens diretamente como texturas do jogo. Criar **geometria original e leve** baseada nos princípios.

## 5. Relação com a biblioteca V2

A galeria `galeria_v2.html` e os GLBs dos lotes A/B/C são *provas de implementação*, não referências finais por si sós. A casa-piloto V2 validou o pipeline Blender → GLB; os 12 edifícios do lote A carregaram no navegador, mas ainda são artisticamente experimentais. Carros e personagens devem respeitar **a mesma proporção de escala e o mesmo acabamento estilizado**, sendo visualizados em conjunto antes de integração permanente.

**Ordem de decisão artística:** (1) estas imagens para a composição da cidade; (2) `DIRECAO_VISUAL_FAVELA_V2.md` para regras e restrições; (3) capturas/testes do jogo para comprovar execução; (4) `HANDOFF_V2.md` para o estado técnico atual.

## 6. Proveniência e direitos

Estas três ilustrações SVG foram produzidas originalmente como documentação interna do projeto, não foram copiadas de modelos 3D ou imagens de terceiros. **Little Favelas** e **Poly Pro Favela** são inspirações externas mencionadas apenas como orientação de linguagem visual; não copiar assets, texturas, sinais, personagens ou imagens dos respetivos criadores.

Aprovação estética e integração no jogo principal continuam dependentes de avaliação. Não fazer merge na `main` nem publicar externamente o projeto sem decisão do proprietário.

## 7. Referências de imagem finais (`referencias_mood/`) — confirmadas em 05/11/2026

O proprietário reenviou e confirmou estas imagens como **alvo estético final permanente**. As 01 e 02 enviadas são idênticas (mesmo MD5) às já versionadas; 04 e 05 foram acrescentadas nesta data.

| Ficheiro | O que mostra | Usar para |
| --- | --- | --- |
| [`referencia_01_direcao_cinematica.webp`](referencias_mood/referencia_01_direcao_cinematica.webp) | Cena cinematográfica do morro | Luz, calor, profundidade |
| [`referencia_02_board_gui.webp`](referencias_mood/referencia_02_board_gui.webp) | Composição da cidade com interface | Leitura urbana em câmara de city-builder |
| [`referencia_03_estilo_cinematico.webp`](referencias_mood/referencia_03_estilo_cinematico.webp) | Estilo e paleta | Paleta, formas simples com detalhe selecionado |
| [`referencia_04_detalhe_rua_poly_pro_favela.webp`](referencias_mood/referencia_04_detalhe_rua_poly_pro_favela.webp) | **Captura de terceiros (Poly Pro Favela)**: rua com fachadas reboco/tijolo, fios, ar-condicionado, grafite, comércio de calçada, moto e carro | Densidade de detalhe ao nível da rua (Lote A/D/E) |
| [`referencia_05_salto_visual_board.webp`](referencias_mood/referencia_05_salto_visual_board.webp) | Board "O salto visual" (captura de conversa): edifícios modulares, detalhes urbanos, iluminação, biblioteca de assets | Lista dos quatro eixos de melhoria |

**Regras:** a 04 (e as miniaturas da 05) contêm imagens de terceiros e são só inspiração interna: **não copiar** geometria, texturas, letreiros, logótipos ("POLY PRO", "The Bakery Shop") nem grafites; não usar como textura nem publicar fora do repo privado. Cada validação artística compara o resultado (screenshot no mesmo ângulo) com pelo menos uma destas imagens.
