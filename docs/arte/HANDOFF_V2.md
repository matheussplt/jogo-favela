# HANDOFF — V2 Protótipo Artístico Favela

**Data:** 01/11/2026  
**Branch:** opencode/piloto-arte-favela-v2  
**Fase atual:** 2 — Quarteirão Artístico (em produção)  
**Último commit:** wip — produção de biblioteca de 12 edifícios V2 em andamento  

---

## 1. Estado Atual

- **Fase:** 1 — Fundação Artística e Casa-Piloto
- **Último commit:** 3b52a04 — chore: add V2 prototype files (docs/arte/, ferramentas/blender/piloto_v2.py, testes/piloto_v2.js) — script corrigido com Casa class de pecas_casa.py
- **Próximo trabalho exato:** Produzir casa-piloto em Blender com direção artística V2, aplicando regras de silhueta, materiais variados e detalhes urbanos selecionados do DIRECAO_VISUAL_FAVELA_V2.md. Script piloto_v2.py corrigido e validado sintaticalmente. Casa class reutilizada de pecas_casa.py (pipeline já testado em casa_modelo.py).
- **Estado do teste visual:** Não iniciado (aguardando produção da casa-piloto)
- **Aprovação pendente:** Nenhum (documentos de direção ainda não avaliados artisticamente)

---

## 2. Localização

- **Repositório:** C:\Users\Matheus\ClaudePC\jogo-favela
- **Branch:** opencode/piloto-arte-favela-v2
- **Último commit:** wip — produção de biblioteca de 12 edifícios V2
- **Diretório de trabalho:** C:\Users\Matheus\ClaudePC\jogo-favela (branch atual)
- **Principais ficheiros envolvidos:**
  - `docs/arte/DIRECAO_VISUAL_FAVELA_V2.md` — Direção artística V2 aprovada
  - `docs/arte/PLANO_PRODUCAO_V2.md` — Plano de produção em três fases
  - `ferramentas/blender/biblioteca_edificios.py` — Script gera 12 edifícios V2 (por executar no Blender)
  - `ferramentas/glb/piloto_v2/` — GLBs exportados (por criar)
  - `galeria_v2.html` — Pré-visualização navegável dos modelos V2
  - `testes/piloto_v2/` — Testes e capturas (por criar)

---

## 3. Realizado

- [x] Criada branch `opencode/piloto-arte-favela-v2` a partir da main
- [x] Criado `docs/arte/DIRECAO_VISUAL_FAVELA_V2.md` — Direção artística completa com princípios, restrições e critérios
- [x] Criado `docs/arte/PLANO_PRODUCAO_V2.md` — Plano de três fases com tarefas, critérios e entregáveis
- [x] Estrutura de pastas criada: `docs/arte/`, `ferramentas/blender/piloto_v2/`, `ferramentas/glb/piloto_v2/`, `testes/piloto_v2/`
- [x] Script `ferramentas/blender/biblioteca_edificios.py` criado — gera 12 edifícios distintos V2 reutilizando `Casa class` de `pecas_casa.py` e aplicando direção artística V2 (silhuetas diferenciadas, aberturas variadas, telhados, recuos e fachadas)
- [x] Galeria HTML `galeria_v2.html` criada — permite visualizar e comparar os 12 edifícios V2 com a biblioteca antiga, com controles de carregamento e exibição de triângulos/materiais
- [ ] Casa-piloto produzida em Blender
- [ ] GLB exportado e validado
- [ ] Capturas de tela tiradas para avaliação

---

## 4. Pendente

- [ ] **Próxima tarefa executável:** Executar script Blender `biblioteca_edificios.py` para gerar 12 edifícios V2 em GLB
- [ ] Validar GLBs — verificar escala, materiais, triângulos por edifício
- [ ] Gerar capturas de tela de três ângulos (frente, perspectiva, vista elevada) para cada edifício
- [ ] Abrir galeria `galeria_v2.html` e comparar visualmente com biblioteca antiga
- [ ] Verificar desempenho: chamadas de desenho, triângulos totais, compartilhamento de materiais
- [ ] Commit e push na branch experimental com GLBs e galeria
- [ ] Pedir avaliação artística do proprietário antes de avançar para Lote B (veículos)

---

## 5. Retoma

**Comando para continuar:**

```bash
# 1. Verificar se Blender está disponível
blender --version

# 2. Se Blender disponível, produzir casa-piloto:
#    - Usar ferramentas/blender/casa_modelo.py ou casas_favela.py como referência técnica
#    - Aplicar direção V2: geometria variada, materiais V2, detalhes urbanos
#    - Exportar GLB para ferramentas/glb/piloto_v2/casa_piloto.glb

# 3. Se Blender NÃO disponível, usar script Python alternativo ou
#    adaptar ferramentas existentes para gerar geometria V2

# 4. Continuar com validação e capturas
```

**Ficheiros mínimos a consultar:**
- `docs/arte/DIRECAO_VISUAL_FAVELA_V2.md` — Regrasartísticas completas
- `docs/arte/PLANO_PRODUCAO_V2.md` — Plano de produção
- `ferramentas/blender/casa_modelo.py` — Referência técnica de pipeline
- `ferramentas/blender/casas_favela.py` — Referência de geração anterior
- `ferramentas/exportar-glb.js` — Exportador GLB existente

**Operações que NÃO devem ser repetidas:**
- Não substituir modelos antigos do repositório (preservar como prova técnica)
- Não editar branch main diretamente
- Não alterar economia, simulação, saves ou regras de construção

---

## 6. Atenção

- **Riscos conhecidos:** Blender não disponível no ambiente atual (sem bpy/Python no PATH). Script `piloto_v2.py` — corrigido para reutilizar `Casa class` de `pecas_casa.py` (mesmo kit de `casa_modelo.py`); sintaxe validada; estruturas `objeto()`, `caixa()`, `caixa_dagua()` alinhadas ao pipeline existente. Limitações de teste: sem Blender disponível neste ambiente, testes estáticos apenas. Próximo passo: executar `blender -b -P ferramentas/blender/piloto_v2.py -- saida/casa_piloto.glb` em ambiente Blender para gerar GLB e validar no browser.
- **Restrições:** Não fazer merge na main, não alterar sistema procedural sem nova autorização
- **Hipóteses ainda não verificadas:** Se a nova direção artística realmente melhora visualmente em relação à biblioteca GLB anterior
- **Limites de contexto:** Este HANDOFF foi desenhado para ser lido por um modelo de IA completamente diferente, sem acesso à conversa anterior. Todos os dados necessários estão em ficheiros versionados.