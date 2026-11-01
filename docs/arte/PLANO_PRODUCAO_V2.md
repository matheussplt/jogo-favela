# Plano de Produção V2 — Morro Acima

**Data:** 01/11/2026  
**Branch:** opencode/piloto-arte-favela-v2  
**Fase atual:** 1 (Fundação Artística e Casa-Piloto)  

---

## 1. Visão Geral

Este plano descreve a produção de um protótipo artístico V2 para o Morro Acima, seguindo a direção visual aprovada em `DIRECAO_VISUAL_FAVELA_V2.md`. O plano tem três fases:

- **Fase 1:** Casa-piloto — uma casa que comprove a nova direção artística
- **Fase 2:** Quarteirão artístico — 6 a 12 edifícios formando um pequeno conjunto urbano
- **Fase 3:** Biblioteca modular — sistema de produção repetível com parâmetros

---

## 2. Fase 1 — Casa-Piloto

### 2.1. Objetivo
Produzir uma única casa que demonstre a nova direção artística V2, com silhueta melhorada, fachadas com personalidade e pelo menos três diferenças estruturais em relação ao modelo anterior (casas_favela.py / casa_modelo.py).

### 2.2. Tarefas
| # | Tarefa | Status | Observações |
|---|--------|--------|-------------|
| 1 | Selecionar casa-base técnica | Pendente | Usar casa_modelo.py como base técnica, não estética |
| 2 | Produzir nova direção em Blender | Pendente | Aplicar regras V2: geometria variada, materiais selecionados, detalhes urbanos |
| 3 | Exportar para GLB | Pendente | Usar ferramenta existente ou adaptá-la |
| 4 | Validar no browser/teste | Pendente | Verificar escala, materiais, desempenho |
| 5 | Capturar screenshots | Pendente | Três ângulos: frente, perspectiva, vista elevada |

### 2.3. Critérios de Aprovação
- Silhueta claramente melhor que o modelo anterior
- Fachada com personalidade e variedade de materiais
- Pelo menos três diferenças estruturais relevantes vs. modelo anterior
- Materiais coerentes com as referências (tijolo, reboco, concreto, etc.)
- Ausência de erros de exportação
- Dimensões compatíveis (lote ~9,7 m, andar ~3 m)
- Desempenho adequado

### 2.4. Entregáveis
- `ferramentas/blender/piloto_v2/casa_piloto.blend` (arquivo Blender)
- `ferramentas/glb/piloto_v2/casa_piloto.glb` (GLB exportado)
- `testes/piloto_v2/casa_piloto_*.png` (capturas de três ângulos)
- `docs/arte/HANDOFF_V2.md` (atualizado com estado)

---

## 3. Fase 2 — Quarteirão Artístico

### 3.1. Objetivo
Testar a nova linguagem visual como composição urbana, produzindo entre 6 e 12 edifícios que formem um pequeno bairro ou encosta.

### 3.2. Composição Desejada
| Tipo | Quantidade | Descrição |
|---|---|---|
| Casa de 1 piso | 2 | Pequenas, variadas |
| Residencial 2 pisos | 2 | Casas de rua |
| Residencial 3 pisos | 2 | Edifícios médios |
| Residencial 4 pisos | 1 | Edifício mais alto |
| Comércio térreo | 1 | Comércio na frente |
| Comercial/misto adicional | 1 | Segundo comércio ou mista |
| Adicionais (opcional) | 0-3 | Se contribuírem para diversidade |

### 3.3. Tarefas
| # | Tarefa | Status |
|---|--------|--------|
| 1 | Reutilizar peças aprovadas da Fase 1 | Pendente |
| 2 | Produzir variações de altura e função | Pendente |
| 3 | Incorporar edifícios comerciais | Pendente |
| 4 | Organizar em pequeno conjunto urbano | Pendente |
| 5 | Acrescentar detalhes urbanos | Pendente |
| 6 | Criar demonstração navegável | Pendente |
| 7 | Preparar capturas comparativas | Pendente |

### 3.4. Critérios de Aprovação
- As construções são reconhecivelmente distintas
- Composição sem padrões repetitivos óbvios
- Detalhes urbanos ajudam a contar a história do lugar
- Coerência de materiais e escala
- Não parece cidade genérica nem cenário pós-apocalíptico
- Melhoria visual perceptível em relação à biblioteca anterior

### 3.5. Entregáveis
- `ferramentas/blender/piloto_v2/` (todos os arquivos .blend)
- `ferramentas/glb/piloto_v2/` (todos os .glb exportados)
- `testes/piloto_v2/` (capturas e página de demonstração)
- `docs/arte/HANDOFF_V2.md` (atualizado)

---

## 4. Fase 3 — Biblioteca Modular e Integração Experimental

### 4.1. Objetivo
Transformar a linguagem V2 num sistema de produção repetível, com peças parametrizadas e geração automática.

### 4.2. Tarefas
| # | Tarefa | Status |
|---|--------|--------|
| 1 | Identificar peças parametrizáveis | Pendente |
| 2 | Consolidar kit de componentes partilhados | Pendente |
| 3 | Criar variações de fachadas, coberturas e alturas | Pendente |
| 4 | Implementar geração automática com sementes determinísticas | Pendente |
| 5 | Evitar duplicação desnecessária de materiais | Pendente |
| 6 | Exportar e validar GLBs automaticamente | Pendente |
| 7 | Preparar testes de integração no Three.js | Pendente |
| 8 | Comparar versão procedural original com biblioteca V2 | Pendente |
| 9 | Medir chamadas de desenho, triângulos, memória e FPS | Pendente |
| 10 | Preparar recomendação para integração definitiva | Pendente |

### 4.3. Critérios de Integração
- Versão começa com pequena percentagem de construções
- Dentro de página experimental (não substitui main permanentemente)
- Nova autorização necessária para substituição definitiva

### 4.4. Entregáveis
- `ferramentas/blender/piloto_v2/` (versão finalizada)
- `ferramentas/glb/piloto_v2/` (biblioteca completa)
- `docs/arte/HANDOFF_V2.md` (final)
- `testes/piloto_v2/` (testes de integração)

---

## 5. Controle de Estado

### 5.1. Marco Atual
- **Data:** 01/11/2026
- **Fase:** 1 — Casa-Piloto
- **Próximo trabalho:** Produzir casa-piloto em Blender com direção V2
- **Estado do teste visual:** Aguardando produção da casa-piloto

### 5.2. Riscos Conhecidos
- Ferramentas Blender/Python podem não estar disponíveis no ambiente atual
- Necessidade de aprovação artística antes de escalar
- Limitantes de contexto de IA entre sessões

### 5.3. Dependências
- Blender com pacote Python (bpy) ou script alternativo
- Acesso ao jogo para teste de escala e desempenho
- Avaliação do proprietário/artista antes de avançar fases

---

## 6. Próximos Passos Imediatos

1. Verificar disponibilidade de Blender/Python no ambiente
2. Recuperar pipeline GLB existente
3. Produzir casa-piloto com direção V2
4. Exportar e validar
5. Capturar screenshots para avaliação
## Aviso prioritário — infraestruturas e zonas da cidade AINDA NÃO TRABALHADAS

**Decisão do proprietário (01/11/2026):** Não considerar a V2 artisticamente completa com 12 edifícios, 4 veículos e 4 personagens. **Escadarias, ruas, becos, passeios e interfaces com o terreno não passaram pela revisão V2 nem por tratamento no Blender**, e serão essenciais para a coerência visual. O **subúrbio** e a **área nobre** ainda só têm referências SVG/WEBP: nenhuma biblioteca V2 aprovada. Esses temas são bloqueadores da futura cena completa.

**Plano permanente:** `docs/arte/ROADMAP_AMBIENTES_V2.md`. A ordem artística é: Lote C personagens → **Lote D PRIORITÁRIO escadarias/ruas/becos** → Lote E subúrbio → Lote F área nobre → Lote G cena integrada. Pode fazer uma micro-prova de circulação antes das pessoas se necessário, mas nunca declarar cidade pronta antes de D/E/F. Reutilizar geometria procedural onde beneficia integração com o relevo, e Blender onde peças modulares/UVs justificam; **não é obrigatório importar toda a malha de ruas do Blender**. Não mexer nas regras de navegação/construção/saves/terreno em produção sem testes e autorização.
