# Diagnóstico do Lote Suburbano V2 — Experimental

## Contexto Atual

O sistema suburbiano existente (`js/visual3d.js`, `js/modelos3d.js`, `js/mapa.js`, `js/simulacao.js`) já suporta:
- Terreno plano do subúrbio com ruas a cada 5 células
- Casas de 1-2 andares (níveis 1-4 no save, mas visualmente sobrados de 1-2)
- Comércios no térreo (`loja3d`) virados para a rua
- Árvores de amendoeira em lotes
- Muro baixo do subúrbio com textura variada
- Predios de até 4 andares

### Pontos fortes atuais
- Geração determinística por célula (mesmo mapa a cada carregamento)
- Custo baixo: mesmas chamadas de desenho da versão anterior (±1%)
- Variedade de acabamentos (pastilha, tijolinho, reboco)
- Muralha baixa com pichações inventadas

### Limitações atuais
- Casas sempre alinhadas ao mesmo eixo (+z); não viram para a rua automaticamente (correção pendente: `giroParaRua3d`)
- Silhuetas repetidas; pouca variação de 1-3 andares com comércio + garage
- Lotes grandes vazios sem padrões de quarteirão orgânico
- Fachadas de comercio sempre viradas para +z (letreiro de costas para rua)
- Árvores apenas no "subúrbio antigo" (áreas já compradas), não em lotes novos

## Referências Geográficas

Consultas ao `referencias/CATALOGO.md` e fotos reais:

| Bairro | Elementos-chave observados |
|---|---|
| **Vicente de Carvalho** (fotos 3-8) | Casas coladas de 1-3 andares; loja embaixo com porta de aço; varandas com grade de cobogó; predinho de 3 andares com varandas de cerâmica (losangos); amendoeiras no canteiro central; poste de concreto com braço curvo; kombis estacionadas; murais baixos pintados |
| **Vila da Penha** (fotos 1-2) | Canal com mureta de cobogó rosa; prédios baixos; fiação em emaranhado; amendoeiras grandes; poste de braço curvo; murais desbotados e pichados |
| **Irajá** (fotos 9-11) | Fileira de sobrados colados de cores diferentes; porta de aço no térreo; último andar ainda no tijolo cru; toldinho de metal acima da janela; cores vibrantes (verde, amarelo); frades em 35% dos cruzamentos |
| **Madureira** (foto 7) | Rua comercial colada no trem; lojas com letreiros grandes; toldos; ambulantes; torre da catenária; kombi |

## Proposta Visual — Quarteirão Experimental V2

### Layout do Quarteirão (grade 10×10 células)

```
[Ruá] [Casa] [Casa] [Comércio] [Casa] [Casa] [Casa] [Árvore] [Casa] [Ruá]
[Casa] [Garagem] [Varanda] [Casa] [Lote Vazio/Árvore] [Casa] [Comércio] [Varanda] [Casa] [Casa]
[Casa] [Casa] [Calçada] [Casa] [Garagem] [Varanda] [Casa] [Lote Vazio] [Casa] [Ruá]
[Ruá] [Varanda] [Casa] [Casa] [Calçada] [Comércio] [Casa] [Garagem] [Varanda] [Casa]
[Casa] [Casa] [Varanda] [Árvore] [Casa] [Casa] [Casa] [Calçada] [Comércio] [Casa]
[Ruá] [Casa] [Garagem] [Varanda] [Casa] [Lote Vazio/Árvore] [Casa] [Casa] [Casa] [Ruá]
[Casa] [Varanda] [Casa] [Casa] [Garagem] [Varanda] [Lote Vazio] [Casa] [Casa] [Casa]
[Casa] [Casa] [Calçada] [Comércio] [Casa] [Garagem] [Varanda] [Casa] [Árvore] [Ruá]
[Ruá] [Varanda] [Casa] [Lote Vazio] [Casa] [Varanda] [Casa] [Casa] [Garagem] [Casa]
[Casa] [Casa] [Casa] [Calçada] [Comércio] [Casa] [Garagem] [Varanda] [Casa] [Ruá]
```

### Tipos de edificações (1-3 andares)

1. **Casa de divisa (1 andar)** — frente para a rua, lateral colada no vizinho
   - Variante A: platibanda (só 1 andar, telhado de telha aparente)
   - Variante B: sobrado (2 andares; último andar em tijolo cru)
   - Variante C: laje com puxadinho (3 andares; 2º em tijolo, 3º varanda)

2. **Comércio no térreo (1-2 andares)** — loja com porta de aço, letreiro virado para a rua
   - Lado ímpar: letreiro colorido com letra branca (cobre fachada)
   - Lado par: toldo em metade dos casos; mercadoria pendurada ou caixotes na calçada
   - Camelô (mesa + lona colorida) em 40% dos comércios (some de noite)

3. **Garagem** — muro baixo com portão de carro (40% dos lotes)
   - Concreto aparente; gradil laterais
   - Às vezes ocupa a vaga lateral da casa de divisa

4. **Lote vazio / terreno baldio** — capim seco/terra; árvore solta (amendoeira ou palmeira)
   - Apenas em áreas novas (não subúrbio antigo já comprado)

### Elementos de infraestrutura

- **Calçada (pedra portuguesa)**: padrão de losangos pretos e brancos (9 cm = 4 px em quadrado 512)
  - Apenas do lado da rua; calçada estreita e irregular (como fotos 04-08 do CATALOGO)
  - Remendos de cimento na junção dos losangos
  - 1,2% das "pedras" faltando para naturalidade

- **Arvores de calçada**:
  - Amendoeira (Terminalia catappa): 50% das árvores; copa estratificada (andares sobrepostos); folhas vermelhas em agosto; raiz quebra calçada
  - Palma real: 18%; folhas em arco; folha seca marrom pendurada; coco; pode sair preta (bug conhecido, não corrigir)

- **Postes de concreto com braço curvo**: a cada 8-10 quadros da rua
  - Lâmpada na ponta (halo suave na parede abaixo ao acender)
  - 3 fios da Light no alto + feixe de 2-5 cabos de TV/internet mais baixos
  - Ro-lo de cabo em 45% dos postes

- **Muro baixo (0,3m)**: pintado, desbotado, com pichação de "crew" inventada e tags de torcida
  - 4 versões de textura; cores desbotadas: `#a8a094`, `#9c9286`, `#8f857a`, `#76736c`
  - Não há muro na frente de comércio (acesso direto da calçada)

### Esquema de cores (paleta V2)

- `CORES_MURO_SUB`: 4 tons desbotados (referência Vicente de Carvalho / Vila da Penha)
- `CORES_SOBRADO`: tons de cinza claro com variação por lote
- `CORES_PINTURA`: cores vivas para casas de 1 andar (amarelo, azul claro, rosa desbotado)
- `COR_LETREIRO`: cor do ramo (vermelho para lanches, azul para serviços, verde para mercearia)
- `TONS_TIJOLO_LONGE`: tons mais escuros e vermelhos para casas de longe (substitui o bege rosado)

### Padrões de variação (sorteio determinístico por casa)

| Atributo | Probabilidade | Valores |
|---|---|---|
| Casa tem loja no térreo | 60% | Sim/Não |
| Casa tem garage | 40% | Sim/Não |
| Varanda com grade de cobogó | 35% | Sim/Não (apenas sobrado/3 andares) |
| Toldo sobre a loja | 50% | Sim/Não |
| Último andar em tijolo cru | 30% | Apenas casas ≥ 2 andares |
| Árvore na calçada | 25% por lote | Amendoeira/Palma |
| Pichação no muro | 70% | Tags inventadas (ZN, CRIA, etc.) ou tags de torcida |
| Letreiro virado para rua | 100% | Obrigatório em comércios |

### Custo de performance (estimativa Baixa/Chrome)

- **Instancing**: todas as casas usam instancedMesh com geometria compartilhada
- **Texturas**: 256×128 px cada; máximo 4 texturas diferentes por bloco (reboco, tijolo, predio, predioTijolinho)
- **Chamadas de desenho**: ~300-400 por quarteirão (vs. ~1.000+ na vista do morro antiga)
- **Triângulos**: ~250K por quarteirão (Baixa qualidade)
- **Instâncias**: casas variam por cor/silhueta usando `instanceColor` e sorteio por vértice

### Não implementado (para revisão artística)

- Não gerar assets antes da revisão artística (texturas, modelos 3D)
- Não alterar núcleo (economia, simulação, saves)
- Não mexer em `js/config.js`, `js/simulacao.js`, `js/economia.js`, `js/save.js`
- Calçada de pedra portuguesa só nas áreas novas (subúrbio antigo mantém textura `rua2`)
- Varanda de cerâmica (`ceramicaVaranda`) só em predinhos de Vicente de Carvalho (1 em cada 4 quarteirões)

## Próximos Passos (após aprovação artística)

1. Revisão das texturas e silhouetas com a paleta referenciada
2. Implementação do gerador de quarteirão em `js/visual3d.js` ou novo módulo `js/lote-suburbio-v3.js`
3. Integração com `motivoLugar` e `construir()` do `js/simulacao.js` (apenas validação visual, não mecânica)
4. Testes de performance em Chrome (Baixa qualidade)
5. Validação visual em janelas 1366×555 e 1366×768