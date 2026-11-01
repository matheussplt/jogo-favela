# Registro — V2 Protótipo Artístico Favela

**Data:** 01/11/2026  
**Branch:** opencode/piloto-arte-favela-v2  

---

## 1. Visão Geral da Missão

Missão de direção artística V2 para transformar a identidade visual do Morro Acima, um city-builder 3D inspirado nas favelas do Rio de Janeiro. O objetivo é produzir um protótipo artístico que demonstre qualidade visual superior à biblioteca GLB anterior, seguindo uma direção que combina referências de composição (Little Favelas) e acabamento (Poly Pro Favela).

---

## 2. Decisões Artísticas Principais

### 2.1. Direção Visual Aprovada
- **Data:** 01/11/2026
- **Referência A (Composição):** Little Favelas — geometria estilizada, silhuetas reconhecíveis, paleta calorosa, simplicidade geométrica inteligente
- **Referência B (Acabamento):** Poly Pro Favela — fachadas brasileiras reconhecíveis, reboco, tijolo aparente, concreto, pintura envelhecida, portas metálicas, grades, comércio integrado, toldos, letreiros, ar-condicionado, caixas-d'água, fios e postes
- **Síntese:** Favela brasileira estilizada, modular e calorosa, com formas simples e legíveis, riqueza de detalhes urbanos selecionados, fachadas variadas e crescimento arquitetônico irregular

### 2.2. Princípios Consolidados
- Cada construção deve ter forma reconhecível independentemente dos materiais
- Silhuetas com volumes de diferentes alturas, pisos recuados, puxadinhos laterais, anexos improvisados
- Paleta de materiais: tijolo cerâmico, reboco bege, branco envelhecido, cinza-concreto, rosa queimado, azul desbotado, verde-claro, terracota, amarelo suave
- Variação de janelas: horizontais, verticais estreitas, esquadrias metálicas, venezianas, grades, portas em posições diferentes, aberturas desalinhadas
- Detalhes urbanos selecionados: caixas-d'água, toldos, varais, ar-condicionado, antenas, escadas, corrimões, grades, portões, placas de comércio, postes e cabos, muros
- Atmosfera: luz diurna suave, sombras legíveis, contraste moderado, cores naturais, profundidade visual

---

## 3. Diagnóstico do Pipeline Anterior

### 3.1. Problemas Identificados (Resultado do Proprietário)
1. **Repetição de edifícios semelhantes** — Casas com volumes monolíticos e pouca diferenciação
2. **Fachadas com padrões de cores demasiado previsíveis** — Combinações de cores que seguem padrão óbvio
3. **Construções com volumes monolíticos** — Falta de recuos, assimetrias, elementos que quebrem a forma monolítica
4. **Ausência de hierarquia visual convincente** — Nenhum elemento cria hierarquia ou ordem visual clara
5. **Detalhes aplicados sobre formas pouco interessantes** — Detalhes sobre geometria fraca não agregam valor
6. **Diferenças insuficientes entre famílias arquitetônicas** — Tipos de casa muito semelhantes entre si
7. **Pouca sensação de construção progressiva** — Edifícios parecem prontos, não crescidos ao longo do tempo
8. **Ausência de composição urbana desenhada artisticamente** — Os edifícios não formam um bairro coerente

### 3.2. Pipeline Técnico Existente
- **Blender scripts:** `ferramentas/blender/casas_favela.py`, `ferramentas/blender/casa_modelo.py`, `ferramentas/blender/biblioteca_casas.py`, `ferramentas/blender/pecas_casa.py`
- **Exportador GLB:** `ferramentas/exportar-glb.js` — Usa Playwright para abrir o jogo, ativar modo teste e exportar GLBs das casas geradas
- **Texturas:** `ferramentas/exportar-texturas.js` — Exporta texturas do jogo (fachadas, laje, telha) para o Blender usar exatamente as mesmas
- **GLBs existentes:** `ferramentas/glb/favela/` (36 variantes × 6 níveis), `ferramentas/glb/biblioteca/` (36 tipos de casa), `ferramentas/glb/casa_modelo/` (4 variantes da casa-modelo)

### 3.3. Resultado Observado
Os GLBs funcionam tecnicamente, mas a aparência geral piora quando são ativados em relação ao sistema procedural original. A direção V2 foi criada especificamente para corrigir esses problemas artísticos.

---

## 4. Marcos e Progresso

### 4.1. Marcos Concluídos
| Data | Marco | Status |
|---|---|---|
| 01/11/2026 | Criada branch `opencode/piloto-arte-favela-v2` | Concluído |
| 01/11/2026 | Criado `docs/arte/DIRECAO_VISUAL_FAVELA_V2.md` | Concluído |
| 01/11/2026 | Criado `docs/arte/PLANO_PRODUCAO_V2.md` | Concluído |
| 01/11/2026 | Criado `docs/arte/HANDOFF_V2.md` | Concluído |
| 01/11/2026 | Criado `docs/arte/REGISTRO_V2.md` | Concluído |
| — | Estrutura de pastas criada | Concluído |
| — | Documentos de direção e plano definidos | Concluído |

### 4.2. Próximos Marcos
| Marco | Critério de Conclusão |
|---|---|
| Casa-piloto produzida | GLB exportado com direção V2 visivelmente superior |
| Avaliação artística | Proprietário aprova a casa-piloto |
| Quarteirão artístico | 6-12 edifícios formando conjunto urbano coerente |
| Biblioteca modular | Sistema de produção parametrizada e testado |

### 4.3. Histórico de Abordagens Descartadas
- **Não alterar sistema procedural existente** — Preservar como prova técnica, não como padrão artístico
- **Não apagar modelos antigos** — Eles são referência de desempenho e prova técnica
- **Não usar dependências grandes** — Manter HTML + JS + Three.js sem frameworks adicionais
- **Não instalar Blender se não disponível** — Usar alternativas ou trabalhar dentro das ferramentas disponíveis

---

## 5. Próximas Etapas (Fase 1)

### 5.1. Tarefa Imediata: Casa-Piloto
Produzir uma casa-piloto em Blender que demonstre a direção artística V2.

**Requisitos técnicos da casa-piloto:**
- Silhueta claramente melhor que o modelo anterior (casas_favela.py / casa_modelo.py)
- Pelo menos 3 diferenças estruturais relevantes vs. modelo anterior
- Fachada com personalidade e variedade de materiais coerentes com referências
- Dimensões compatíveis: lote ~9,7 m, andar ~3 m
- Materiais: tijolo cerâmico, reboco, concreto, zinco, laje — distribuídos de forma variada
- Detalhes urbanos: pelo menos 2 dos itens listados em DIRECAO_VISUAL_FAVELA_V2.md seção 2.4
- Ausência de erros de exportação
- Desempenho adequado no contexto do jogo

**Procedimento:**
1. Abrir Blender (se disponível) ou usar script Python para gerar geometria
2. Aplicar direção V2: geometria variada, recuos, puxadinhos, detalhes selecionados
3. Aplicar materiais V2: distribuição variada da paleta (tijolo, reboco, concreto, etc.)
4. Adicionar detalhes urbanos selecionados (caixas-d'água, toldos, varais, ar-condicionado, etc.)
5. Exportar para GLB usando ferramenta existente ou adaptação
6. Validar no browser/teste page
7. Capturar screenshots de três ângulos

### 5.2. Critério de Decisão
A casa-piloto será considerada **aprovada** se:
- Visualmente transmitir "parece uma favela brasileira viva, com construções diferentes, materiais interessantes e identidade própria"
- Atenda a pelo menos 70% dos critérios de aprovação da seção 5.1
- O proprietário/artista dê aprovação explícita

Se a casa-piloto for **insatisfatória**, não avançar para a Fase 2. Retornar à direção artística e reworking.

### 5.3. Entregáveis da Fase 1
- `ferramentas/blender/piloto_v2/casa_piloto.blend` — Arquivo Blender da casa-piloto
- `ferramentas/glb/piloto_v2/casa_piloto.glb` — GLB exportado
- `testes/piloto_v2/casa_piloto_frente.png` — Screenshot frente
- `testes/piloto_v2/casa_piloto_perspectiva.png` — Screenshot perspectiva
- `testes/piloto_v2/casa_piloto_elevada.png` — Screenshot vista elevada
- `docs/arte/HANDOFF_V2.md` — Atualizado com estado da casa-piloto

---

## 6. Referências Cruzadas

## 7. Referências Visuais Oficiais

## 7.5. Lote C — Personagens (01/11/2026)

- **Script criado:** `ferramentas/blender/personagens_v2.py` — gera 4 personagens (jovem, adulta, trabalhador, comerciante) low-poly stylized
- **Galeria atualizada:** `galeria_v2.html` — adicionados 4 botões de seleção de personagens no Lote C
- **Sintaxe verificada:** script Python compilado sem erros
- **Próxima etapa:** executar no Blender 4.2.23 local para gerar GLBs e validar visualmente
- **Materiais usados:** 4 cores de pele distintas (`#f5d5c7`, `#e8c1b0`, `#d4a89e`, `#bda59e`), 4 cores de roupa distintas
- **Hierarquia:** partes do corpo nomeadas (cabeca, tronco, braco_direito, braco_esquerdo, perna_direita, perna_esquerda, pe_direita, pe_esquerda, etc.)
- **Escala:** 0.1 escala padrão do jogo, pés alinhados ao chão (y=0)
- **Galeria:** botões em `ferramentas/glb/loteC_personagens/` nomeados jovem.glb, adulta.glb, trabalhador.glb, comerciante.glb

As seguintes imagens foram adicionadas como referência visual oficial da Missão V2 em 01/11/2026 e devem ser consultadas em cada fase de produção:

- `referencia_01_direcao_cinematica.webp` — Iluminação artística/cinemática com contraste moderado, sombras legíveis e sensação de calor. Define o objetivo de iluminação: luz diurna suave, contraste moderado, sombras legíveis, profundidade atmosférica.

- `referencia_02_board_gui.webp` — Board de composição urbana mostrando contraste entre área popular e área nobre com prédios ao fundo, vistas amplas mostrando o bairro inteiro e transição para zonas mais nobres, leitura urbana com fios, postes, caixas-d'água, comércio e detalhes de rua, favela/subúrbio com volumetria modular mais rica.

- `referencia_03_estilo_cinematico.webp` — Estabelece paleta de cores coerente e calorada, formas simples e legíveis com riqueza de detalhes urbanos selecionados, cidade que parece habitada e transformada pelos moradores, crescimento arquitetônico irregular ao longo de décadas, fachadas variadas e silhuetas interessantes.

**Princípio de fidelidade:** Em cada lote de produção (A, B, C), antes de validar novos assets, os agentes devem consultar pelo menos uma destas três referências e garantir que o output visual está alinhado com o espírito de cada imagem. Nenhum modelo deve ser considerado definitivo se divergir substantially de todas três referências simultaneamente.



- `docs/arte/DIRECAO_VISUAL_FAVELA_V2.md` — Direção artística completa
- `docs/arte/PLANO_PRODUCAO_V2.md` — Plano de produção em três fases
- `docs/arte/HANDOFF_V2.md` — Documento de retoma curto
- `ferramentas/blender/casa_modelo.py` — Referência técnica de pipeline
- `ferramentas/blender/casas_favela.py` — Referência de geração anterior
- `ferramentas/exportar-glb.js` — Exportador GLB existente
- `ferramentas/exportar-texturas.js` — Exportador de texturas

## 8. Avaliação visual negativa do Lote B — 01/11/2026

- **Feedback explícito do proprietário:** “muito ruins” após prints no Chrome do hatchback, sedã e moto do primeiro gerador de veículos.
- Causas observadas: volumetria de caixas, teto e vidros grosseiros, falta de identidade por categoria e moto visualmente incoerente.
- **Decisão:** não integrar GLBs iniciais nem passar ao Lote C antes de corrigir a base do Lote B.
- **Correção em branch:** refeito `ferramentas/blender/veiculos_v2.py` para usar corpos facetados, cabines trapezoidais, janelas separadas, rodas com aros, para-lamas e moto com quadro/tanque/banco/garfo. **A correção ainda não foi executada no Blender nem aprovada esteticamente.**
- **Critério para reabrir produção:** regenerar, verificar 4/4, capturar de vários ângulos no Chrome, comparar com `docs/arte/referencias_mood/` e obter aprovação do proprietário.


## 9. Revisão independente do Lote C (01/11/2026)

- Commit `9152687` do Nemotron recebido no remoto; ficheiros de script e galeria presentes.
- Script original não era executável: `root.materials` e `locate_feet(root)` sobre objeto `EMPTY`, além de geometria planar duplicada, eixos incoerentes e pré-escala indevida.
- Galeria original tinha URLs de GLB com diretório incorreto `ferramenta/` (o correto é `ferramentas/`).
- Foi criado gerador substituto para quatro figuras estilizadas tridimensionais, com volumes de corpo, cabelo, roupa e acessórios distintos, numa orientação de metros-Blender compatível com as casas/veículos. URLs e zoom de galeria corrigidos na branch experimental.
- **Estado:** revisão estática concluída, teste Blender e prints pendentes. Não há aprovação visual ainda.

## 9.5. Lote D — Infraestrutura Urbana V2 (01/11/2026)

**Data:** Data da execução atual  
**Branch:** opencode/piloto-arte-favela-v2  
**Agente:** Nemotron via OpenCode  

**Objetivo:** Produzir biblioteca experimental de infraestrutura urbana estilizada brasileira (escadarias, becos, ruas inclinadas e peças complementares), integrada ao terreno variável do morro (ALT = 0.3 por degrau) sem alterar a simulação principal.

**Arquivos criados:**
- `ferramentas/blender/infraestrutura_v2.py` — gerador Blender 4.2 para módulos V2
- `ferramentas/glb/loteD_infraestrutura/` — diretório de saída GLB
- `ferramentas/glb/loteD_infraestrutura/infraestrutura_v2.glb` — GLB consolidado (pending export)
- `docs/arte/HANDOFF_V2.md` — atualizado com status do Lote D

**O que foi produzido (diagnóstico e protótipo):**
1. **Diagnóstico do sistema atual:**
   - Escadarias: `escadaria3d(t)` em `js/modelos3d.js` gera degraus de concreto com mureta e corrimão opcional, apenas em áreas `favela`. Altura baseada em `alturaNoPonto3d(t, fx, fy)` que interpola entre 4 cantos do tile via `cantos3d(t)`. Número de degraus: `n = max(2, min(9, round(queda / 0.04))`. Patamar no meio: `hMeio = h(0.5, 0.5)`.
   - Ruas: seguem terreno via `alturaDoCanto(cx, cy)` e `cantosDe(t)`. Em subúrbio usam grade; em morro conectam-se a escadarias.
   - Becos: detectados quando vizinho de casa é escadaria (`v.obra.tipo === 'escadaria'`). Piso irregular, muros laterais, acessos às casas.
   - Cálculo de altitude: `ALT = 0.3` por degrau (config.js), `ANDAR3D = 0.3` por andar. Terrain height por canto via `alturaDoCanto()` que média os `h` dos tiles vizinhos, ignorando canais.
   - Riscos de integração: mismatch de altura entre GLB e terreno procedural, escala 0.1 no jogo vs. Blender em metros, gaps de colisão, performance (draw calls).

2. **Lote D — o que foi criado:**
   - Script Blender `infraestrutura_v2.py` com módulos: `create_escadaria_morro()`, `create_beco_section()`, `create_inclined_street_section()`, `create_modular_wall_segment()`, `create_guardrail_segment()`, `create_drainage_gully()`.
   - Cores seguem paleta V2: concreto `#86837c`, mureta `#76736c`, ferro `#4a4c4e`, tons de tijolo e reboco da paleta `CORES_PINTURA`.
   - Variações plausíveis: largura de escadaria, patamares intermediários, inclinação de rua, remendos no piso, canaletas laterais, ralos, postes.
   - Estrutura de pastas preparada em `ferramentas/glb/loteD_infraestrutura/`.

**Próximos passos (pendentes):**
1. Executar Blender local para gerar GLBs reais e capturar prints no Chrome
2. Validar compatibilidade de altura (ALT=0.3) entre novos GLBs e terreno existente
3. Integrar (ou não) na galeria `galeria_v2.html` como seção isolada de infraestrutura
4. Após aprovação visual: registrar nos HANDOFF e REGISTRO, preparar caminho para Lote E (subúrbio)

**Restrições mantidas:** Sem alterações em `main`, economia, saves, simulação. Experiência isolada na branch V5. Não avançar para Lote E/F/G até aprovação visual do D.

---
## 10. Referências Cruzadas

- `docs/arte/DIRECAO_VISUAL_FAVELA_V2.md` — Direção artística completa
- `docs/arte/PLANO_PRODUCAO_V2.md` — Plano de produção em três fases
- `docs/arte/HANDOFF_V2.md` — Documento de retoma curto
- `docs/arte/REGISTRO_V2.md` — Este histórico de decisões e alterações
- `ferramentas/blender/infraestrutura_v2.py` — Gerador Lote D (criado nesta missão)
- `ferramentas/glb/loteD_infraestrutura/` — Assets GLB Lote D
- `js/modelos3d.js` — Sistema procedural existente de escadarias/ruas
- `js/config.js` — CONFIG: ALT=0.3, ANDAR3D=0.3, tamanhoMapa=60
- `js/mapa.js` — `alturaDoCanto()`, `cantosDe()`, `cantos3d()`
- `js/desenho3d.js` — `alturaNoPonto3d()`, renderização 3D
- `referencias_mood/` — Referências visuais permanentes (WEBPs)

## 10. Referências Visuais Oficiais

(as seções anteriores permanecem inalteradas)


## 10. Revisão independente: Lote D corrigido e demonstração conectada (01/11/2026)

- Entrega inicial do Nemotron tinha erros de tempo de execução: `beeco_pos`, `inclangle`, `step_obj_list` indefinidos; confusão entre eixo vertical Y e Z no Blender; a suposta exportação GLB era só comentário, sem ficheiros criados. A galeria não recebeu Lote D.
- O gerador `ferramentas/blender/infraestrutura_v2.py` foi refeito no GitHub. Uma execução tenta produzir `escadaria.glb`, `beco.glb`, `rua.glb`, `pecas.glb`, `conjunto_demo.glb` e `manifest.json`, numa pasta local `ferramentas/glb/loteD_infraestrutura/`.
- Escadaria com dois lances e patamar, beco com muro e drenagem, rua inclinada com passeios/sarjetas. Cena experimental liga rua, beco e escada com alturas predeterminadas e fachadas indicativas de acesso. Os módulos são exemplos para validação visual; **não há integração real com o relevo procedural**.
- `galeria_v2.html` recebeu secção e botões para os cinco modelos, incluindo cena experimental.
- **Pendente:** executar no Blender 4.2 local, corrigir traceback se existir, ver screenshots no Chrome e confirmar qualidade/escala. Não avançar para E nem substituir trechos do jogo antes de aprovar D.
