# Morro Acima — Roadmap V2 de Infraestrutura e Bairros

**Data:** 01/11/2026 — **Branch:** `opencode/piloto-arte-favela-v2`
**Regra:** referências visuais ≠ assets implementados ≠ integração no jogo. Tudo permanece experimental, sem alterar a `main` ou quebrar simulação/saves.

## Lacuna observada pelo proprietário

Mesmo que os 12 edifícios do Lote A, os 4 veículos do Lote B e os 4 personagens planeados no Lote C estejam visualmente bons na galeria, **não teremos um bairro convincente** enquanto as **escadarias, vias, becos, muros, bordas, passeios e transições do terreno** continuarem com aspecto diferente. Os lotes A–D tiveram provas experimentais no Blender/Chrome; isso NÃO equivale a acabamento final ou integração na simulação.

O **subúrbio** e a **área nobre** existem apenas como **direção artística em SVG/WEBP e documentação**. Não presumir que receberam bibliotecas V2 ou implementação. O contraste entre zonas será essencial na câmera afastada.

## Ordem sugerida de desenvolvimento (após Lote C)

### Lote D — Escadarias, ruas e circulação (PRIORIDADE ARTÍSTICA)

Primeiro **inventariar** o sistema existente de terreno, escadas, ruas, becos e caminhos. Separar o que é *geometria visual* do que é *lógica de navegação/crescimento/colisão*. Não substituir o sistema procedural do jogo por GLBs indiscriminadamente.

Criar uma prova isolada que inclua:
- **Escadarias de morro:** largura plausível, patamares, desníveis, corrimãos e guarda-corpos, desgaste do concreto, laterais e muros de contenção; transição limpa entre degraus e ruas; variantes de escala/ângulo.
- **Becos e vielas:** chão de concreto/asfalto remendado, canaletas de água, caixas de inspeção ocasionais, marcas discretas, paredes de contenção, acessos às casas e juntas.
- **Ruas inclinadas e planas:** largura coerente com circulação de veículos e pessoas; perfis e cruzamentos adaptados à inclinação; lancis/sarjetas, passeio quando couber, pontos de ligação sem degraus flutuantes.
- **Conexões com lotes e terreno:** evitar casas suspensas, veículos enterrados, escadas sem destino, fendas entre trechos, geometria sobreposta e ruas que não chegam às portas.
- **Peças de apoio:** postes, luminárias, fios, hidrantes/sarjetas e pequenos muros (preferir sistema urbano único, não duplicado em cada modelo).

**Técnica:** usar Blender 4.2 para módulos GLB quando isso trouxer geometria, UVs e materiais melhores. Para trechos variáveis de estrada/escada dependentes do relevo, uma solução procedural no Three.js com materiais/peças artísticas compartilhadas pode ser superior. Escolher depois de verificar o sistema atual. **Blender não é obrigatório para cada metro de rua, mas o resultado visual precisa de tratamento e teste equivalente.**

**Entrega:** protótipo isolado com casa + escadaria + beco + rua inclinada, screenshots de vários ângulos e comparação com `referencias_mood/`. Sem integrar na `main`.

### Lote E — Subúrbio V2

Criar **uma biblioteca distinta** da favela: casas de 1–3 pisos, lojas, oficinas, garagens, pequenos prédios, telhados, passeios, árvores e vias de bairro. Confirmar diferença de densidade, organização de lotes e acabamentos. Primeiro **um quarteirão teste**, depois escala de biblioteca, com GLBs/modular/procedural conforme apropriado.

### Lote F — Área nobre V2

Criar **uma biblioteca distinta**: edifícios residenciais de 5–15 pisos com varandas e entradas, lojas/serviços de base, avenidas arborizadas, passeios, muros/grades, portarias e espaços entre prédios. A silhueta urbana deve contrastar com a favela sem parecer cidade estrangeira/futurista. Testar **uma avenida curta** primeiro.

### Lote G — Cena urbana integrada para aprovação

Somente após avaliar C, D, E e F isoladamente:
1. Cena piloto do morro: edifícios V2 + escadaria + viela + rua + pessoas + carros, coerente com terreno.
2. Vista ampliada: morro próximo, subúrbio intermediário, prédios altos ao longe.
3. Avaliar 3 escalas de câmera: detalhe, quarteirão e cidade inteira.
4. Medir FPS, memória, draw calls, triângulos, materiais e impacto do navegador no portátil de baixo desempenho.
5. Decidir individualmente cada mudança integrada, com rollback e aprovação explícita do proprietário.

## Estado atual sem confundir fases

| Lote | Escopo | Estado |
|---|---|---|
| A | 12 edifícios da favela | Exportados e vistos isoladamente; acabamento ainda experimental |
| B | 4 veículos | Segunda versão exportada e vista isoladamente; base experimental |
| C | 4 personagens | 4/4 exportados e validados experimentalmente no Blender/Chrome |
| D | Escadarias, ruas, becos e terreno | 5/5 GLBs exportados; prova topográfica isolada revista no Chrome (6/6 assets carregados). **Aceite como prova técnica**, NÃO como arte final nem integração no motor de jogo |
| E | Subúrbio | **Não trabalhado na V2** |
| F | Área nobre | **Não trabalhada na V2** |
| G | Cena integrada e otimização | **Pendente** |

## Fontes oficiais e restrições

- `docs/arte/REFERENCIAS_VISUAIS_V2.md` (SVGS de composição).
- `docs/arte/referencias_mood/` (WEBPs cinematográficos: atmosfera, materiais, densidade e acabamentos).
- `docs/arte/DIRECAO_VISUAL_FAVELA_V2.md` (regras artísticas e técnicas).
- `docs/arte/HANDOFF_V2.md` (próximo trabalho e estado verificável).

Cada agente deve **dizer explicitamente o que ainda não foi feito**. Não prometer que o resultado final se parece com os WEBPs apenas porque gerou uma biblioteca de GLBs. Não mexer em navegação, saves, economia, construção nem mapas de produção sem teste isolado e autorização.


### Implementação de demonstração D (02/11/2026; prova técnica validada com ressalvas)

O gerador `infraestrutura_v2.py` foi reconstruído para exportar quatro módulos isolados e uma cena `conjunto_demo.glb`; botão de prévia incluído em `galeria_v2.html`. **Estes são protótipos Blender com alturas fixas, não geometria associada às alturas de `estado.tiles`**. A demonstração em `galeria_v2.html` valida isoladamente os GLBs. Já o `piloto-arte-favela-v2.html` usa `criarTerreno()`/`alturaNoPonto3d()` do motor para amostrar um trecho real e colocar 3 módulos D + 3 modelos A clonados em 7 casas. O último screenshot com a circulação isolada, após `a728365`, confirmou o encadeamento rua → beco → escadaria, 6/6 GLBs carregados e ~10.288 triângulos reportados pelo visualizador. **Fechamos a prova técnica isolada, não a arte final.** As junções têm diferenças de largura/material; faltam acesso às portas, variantes procedurais, colisões, movimentação, testes de desempenho e integração no jogo. A `main`, economia e saves não foram alterados. Consultar `HANDOFF_V2.md` para o histórico e limitações. Não continuar retoques à página de prova sem um defeito objetivo novo: próximo lote planejado é E, mantendo a integração de produção para o futuro Lote G.
