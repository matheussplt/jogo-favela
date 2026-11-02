# Proposição Visual — Quarteirão Suburbano Experimental V2

## Referências (fotos reais em `referencias/`)

- **Vicente de Carvalho** (fotos 3-8 CATALOGO): casas coladas 1-3 andares, loja térreo, varanda gradeada, predinho 3 andares com varanda cerâmica losanga, amendoeira, poste braço curvo
- **Vila da Penha** (fotos 1-2 CATALOGO): canal cobogó, prédios baixos, fiação emaranhada, amendoeira grande
- **Irajá** (fotos 9-11 CATALOGO): fileira sobrados cores diferentes, porta aço térreo, último andar tijolo cru, toldinho metal
- **Madureira** (foto 7 CATALOGO): lojas letreiro grande, toldos, kombi, catenária

## Elementos Visuais do Quarteirão

### 1. Casa de 1 andar (platibanda)
- Fachada colada na calçada, sem muro na frente
- Telhado de 4 águas de telha de barro
- Último andar em tijolo cru (caso tenha 2 andares)
- Cores: tons pastel desbotados (amarelo claro, azul poeira, rosa velho)
- Varanda optional (gradeVaranda textura branca transparente)

### 2. Casa de 2 andares (sobrado)
- Nível 1: loja ou apartamento; portas de aço no térreo
- Nível 2: último andar em tijolo cru; escada externa possível
- Varanda no nível 2 com grade de cobogó (35% chance) ou cerâmica losanga (15% — Vicente de Carvalho)
- Toldinho de metal acima da janela (15% — referência Irajá)

### 3. Predinho de 3 andares (estilo Vicente de Carvalho)
- Térreo: loja inteira aberta (porta de aço inteira); comércio ativo
- Andar 1: varanda em todos os andares (referência foto 2 da Vila da Penha)
- Andar 2: varanda com parapeito de cerâmica losanga (observado foto 8 VC)
- Cores vibrantes por lote (diferente de vizinho)
- Palmeira ou amendoeira no lote lateral

### 4. Comércio no térreo
- Fachada inteira coberta por letreiro colorido (cor do ramo)
- Letreiro com letra branca; visível dos dois sentidos (giroParaRua3d)
- Toldo metálico ou de lona em metade dos casos
- Portas de aço enrolada (cor: cinza escuro)
- Mercadoria pendurada ou caixotes na calçada (40% — referência foto 2-6 CATALOGO)
- Camelô (mesa + lona colorida) em 40% (some de noite)

### 5. Garagem
- Vaga para 1 carro; muro baixo (0,3m) com gradil laterais
- Portão de concreto aparente; sometimes com adesivo/number
- Ocorre em 40% dos lotes; pode estar lateral à casa de divisa

### 6. Calçada (pedra portuguesa)
- Padrão losangos: preto e branco; pedra ~9cm (4 px em quadrado 512)
- 1,2% das pedras faltando (naturalidade)
- Remendos de cimento entre losangos
- Apenas do lado da rua; calçada estreita e irregular
- Útil para delimitar área de comércio (cliente fica em pé na calçada)

### 7. Árvores de calçada
- **Amendoeira** (50%): copa estratificada (andares sobrepostos); folhas vermelhas em agosto; raiz quebra calçada (raiz visible saindo do asfalto)
- **Palmeira** (18%): copa em arco; folha seca marrom pendurada; 1-2 cocos; tronco grosso
- Posicionadas a cada 8-10 quadros da rua; vaso de concreto na base (opcional)

### 8. Poste de concreto com braço curvo
- A cada 8-10 quadros da rua
- 3 fios da Light no alto (cabeça de ganso)
- Feixe de 2-5 cabos de TV/internet mais baixos (cada um com "barriga")
- Lâmpada na ponta do braço; halo suave na parede abaixo ao acender
- Ro-lo de cabo em 45% dos postes

### 9. Muro baixo (limitante do lote)
- Altura 0,3m; 4 versões de textura (pintado/desbotado)
- Cores: `#a8a094`, `#9c9286`, `#8f857a`, `#76736c` (desbotado + pichação)
- Pichação: tags de "crew" inventadas (ZN, CRIA, BONDE, etc.) ou tags de torcida (Flu, Vasco, Fla)
- 30% dos muros sem pichação (recém-pintado)
- **Não há muro na frente de comércio** — acesso direto da calçada

### 10. Fiação aérea
- 3 fios da Light no alto do poste
- Feixe de 2-5 cabos de TV/internet mais baixos
- Ro-lo de cabo (toro) em 45% dos postes
- No morro: fios atravessam por cima do beco de casa a casa (não no subúrbio)

## Layout Modular do Quarteirão

Cada célula (quadrado do jogo) tem dimensão 1×1. O quarteirão 10×10 inclui:

```
[Ruá asfaltada] — calçada pedra portuguesa — [Lote] — [Lote] — [Ruá asfaltada]
  |                |                      |              |
 [Muro baixo]   [Casa 1 andar]   [Comércio]   [Casa 2 andares]
  |                |                      |
[Árvore]      [Varanda/Grade]   [Letreiro]   [Varanda/Cerâmica]
  |
[Poste com poste-lâmpada]
```

## Padrões de Variação (sorteio por casa, determinístico)

| Padrão | Probabilidade | Observação |
|---|---|---|
| Casa tem loja no térreo | 60% | Comércio ativo |
| Casa tem garage | 40% | Vaga individual |
| Varanda com grade cobogó | 35% | Apenas 2-3 andares |
| Toldo sobre loja | 50% | Metálico/lona |
| Último andar tijolo cru | 30% | Apenas ≥ 2 andares |
| Árvore na calçada | 25%/lote | Amendoeira/Palma |
| Pichação no muro | 70% | Tags inventadas/torcida |
| Letreiro virado para rua | 100% | Obrigatório em comércio |

## Restrições Técnicas (Baixo para Chrome)

- **Instancing**: todas as casas usam `InstancedMesh` com geometria compartilhada
- **Texturas**: máximo 4 variantes (reboco, tijolo, predio, predioTijolinho) 256×128 px
- **Chamadas de desenho**: ~300-400 por quarteirão (otimizado vs. ~1.000+ antigo)
- **Triângulos**: ~250K por quarteirão (Baixa qualidade)
- **Variedade por `instanceColor` e sorteio por vértice** (custo zero runtime)

## Não-fazer (revisão artística depois)

- ❌ Gerar assets (texturas/models) antes da revisão artística
- ❌ Alterar `js/config.js`, `js/simulacao.js`, `js/economia.js`, `js/save.js`
- ❌ Casas sempre viradas para +z (já corrigido com `giroParaRua3d`)
- ❌ Calçada pedra portuguesa em subúrbio antigo já comprado (apenas áreas novas)
- ❌ Piscininha na laje (não aprovada — roadmap dono)
- ❌ Som/chuva/eventos (fora escopo V2)

## Próxima Revisão

1. Aprovação da paleta de cores e silhouetas com referência fotográfica
2. Implementação do gerador de lote em `js/visual3d.js` (novo bloco `montarLoteSuburbioV2`)
3. Testes em Chrome Baixa qualidade (1366×555, 1366×768)
4. Validação visual: nenhuma casa de costas para a rua, calçada contínua, árvores não obstruem acesso