> **Referência visual obrigatória:** [REFERENCIAS_VISUAIS_V2.md](./REFERENCIAS_VISUAIS_V2.md) contém panoramas originais, permanentes e versionados do morro/favela, subúrbio e área nobre. Consultar com este documento antes de criar novos modelos ou cenários.

---

# Direção Artística V2 — Morro Acima

**Data:** 01/11/2026  
**Branch:** opencode/piloto-arte-favela-v2  
**Objetivo:** Estabelecer uma linguagem visual comprovada antes de produzir a biblioteca definitiva.

---

## 1. Princípios Fundamentais

A direção visual combina duas referências:

### A. Little Favelas — Composição
- Geometria estilizada e reconhecível à distância
- Silhuetas interessantes com variações de altura e proporção
- Edificações de alturas diferentes criando sensação de bairro diverso
- Paleta harmoniosa e calorosa
- Simplicidade geométrica inteligente
- Sensação de bairro formado por muitas casas distintas
- Volumes que se sobrepõem organicamente

**Evitar:** visual infantil, cores demasiadamente saturadas, aparência de brinquedo, limpeza artificial.

### B. Poly Pro Favela — Acabamento
- Fachadas brasileiras reconhecíveis: reboco, tijolo aparente, concreto, pintura envelhecida
- Portas metálicas e grades de janela
- Comércio integrado aos edifícios
- Toldos, letreiros e estabelecimentos populares
- Ar-condicionado, caixas-d'água, fios e postes
- Pequenos elementos de utilização cotidiana
- Detalhes que diferenciam funções das construções

**Evitar:** copiar modelos/texturas protegidas, geometria excessivamente complexa, excesso de objetos por edifício, realismo fotográfico.

### Síntese Artística
- Favela brasileira estilizada, modular e calorosa
- Formas simples e legíveis
- Riqueza de detalhes urbanos selecionados
- Fachadas variadas
- Crescimento arquitetônico irregular ao longo de décadas
- Cidade que parece habitada e transformada pelos moradores

---

## 2. Restrições Visuais Obrigatórias

### 2.1. Silhueta e Geometria
Cada construção deve possuir uma forma reconhecível independentemente dos materiais.

**Priorizar:**
- Volumes de diferentes alturas
- Pisos recuados
- Puxadinhos laterais
- Anexos improvisados
- Terraços parcialmente cobertos
- Telhados de zinco, fibrocimento e cerâmica
- Lajes com muretas
- Escadas externas ocasionais
- Pequenas assimetrias
- Variação entre construções estreitas e largas
- Obras parcialmente concluídas

**A irregularidade deve parecer consequência de decisões construtivas plausíveis, não de deformações aleatórias.**

### 2.2. Materiais e Fachadas
Paleta coesa baseada em:
- Tijolo cerâmico aparente
- Reboco bege e areia
- Branco ligeiramente envelhecido
- Cinza-concreto
- Rosa queimado
- Azul desbotado
- Verde-claro e verde envelhecido
- Terracota
- Amarelo suave

**Distribuir materiais com variação, sem repetir combinações em intervalos previsíveis.**

**Uma casa poderá ter:** térreo pintado, segundo piso em reboco e último andar em tijolo, desde que faça sentido arquitetônico.

**Evitar:** fachadas perfeitamente uniformes, paredes sem espessura visual, cores que façam edifícios parecerem peças de plástico.

### 2.3. Janelas e Aberturas
Variedade real:
- Janelas horizontais
- Janelas verticais estreitas
- Esquadrias metálicas
- Venezianas
- Grades simples
- Portas em diferentes posições
- Portões de garagem
- Portas comerciais
- Aberturas desalinhadas entre pisos
- Áreas sem acabamento

**Não colocar sempre as mesmas janelas na mesma posição.**

### 2.4. Detalhes Urbanos
Conjunto pequeno de peças reutilizáveis:
- Caixas-d'água
- Toldos
- Varais
- Aparelhos de ar-condicionado
- Antenas
- Escadas
- Corrimões
- Grades
- Portões
- Placas de comércio
- Postes e cabos
- Muros
- Pequenos objetos nas lajes

**Os detalhes devem melhorar a leitura da construção, não funcionar como decoração aleatória.**

**Os fios e elementos coletivos devem respeitar a lógica espacial da rua e evitar duplicar elementos já gerados pelo jogo.**

### 2.5. Atmosfera
- Cidade carioca com iluminação agradável
- Alguma profundidade atmosférica
- Sensação de calor
- Luz diurna suave
- Sombras legíveis
- Contraste moderado
- Cores naturais
- Boa leitura das fachadas
- Profundidade visual entre diferentes planos da encosta

**Não alterar a névoa, o céu e o pós-processamento nesta primeira experiência, salvo ajustes isolados indispensáveis à comparação.**

A geometria deverá funcionar com a iluminação que já existe no jogo.

---

## 3. Protótipo — Quarteirão-Modelo

### 3.1. Composição Desejada
- 2 casas pequenas de um piso
- 2 construções residenciais de dois pisos
- 2 edifícios residenciais de três pisos
- 1 edifício residencial de quatro pisos
- 1 edifício com comércio no térreo
- 1 segundo edifício comercial ou misto
- Até 3 construções adicionais, apenas se contribuírem para a diversidade

**O conjunto pode representar um beco, uma rua inclinada ou uma pequena encosta.**

### 3.2. Critérios de Qualidade entre Modelos Principais
Diferenças visíveis de:
- Silhueta
- Aberturas (janelas/portas)
- Cobertura
- Recuos
- Acabamento

**É preferível entregar seis construções excelentes a doze construções medianas.**

### 3.3. O que o Conjunto Deve Demonstrar
1. Coerência artística
2. Identidade brasileira
3. Variação arquitetônica
4. Escala compatível com o jogo
5. Materiais adequados
6. Acabamento superior ao protótipo GLB anterior
7. Potencial de reutilização
8. Boa leitura à distância e de perto

---

## 4. Plano de Produção em Três Fases

### FASE 1 — Fundação Artística e Casa-Piloto
**Objetivo:** Estabelecer uma linguagem visual comprovada antes de produzir em quantidade.

**Atividades:**
1. Verificar estado atual do repositório e branch de referência
2. Consultar apenas os ficheiros diretamente relevantes
3. Recuperar pipeline Blender/GLB existente
4. Criar nova direção artística em documentação
5. Escolher construção existente como ponto de partida técnico
6. Produzir nova casa-piloto com direção V2
7. Exportar para GLB
8. Abrir em visualizador isolado ou página de teste
9. Produzir imagens de três ângulos: frente, perspectiva e vista elevada
10. Comparar visualmente com casa original e biblioteca anterior

**Critérios de aprovação:**
- Silhueta claramente melhor
- Fachada com personalidade
- Pelo menos três diferenças estruturais relevantes em relação ao modelo anterior
- Materiais coerentes com as referências
- Ausência de erros de exportação
- Dimensões compatíveis com a escala do jogo
- Desempenho adequado ao cenário de teste

**Ponto de controlo:** Guardar resultados e pedir avaliação artística do proprietário antes de multiplicar a solução.

Não executar fase seguinte se a casa-piloto for visualmente insatisfatória.

### FASE 2 — Quarteirão Artístico
**Objetivo:** Testar a nova linguagem como composição urbana.

**Atividades:**
1. Reutilizar as peças aprovadas
2. Produzir entre 6 e 12 edifícios
3. Criar variações de altura e função
4. Incorporar edifícios comerciais
5. Organizar construções num pequeno conjunto urbano
6. Acrescentar detalhes que façam sentido na escala da cena
7. Criar demonstração navegável no browser
8. Preparar capturas comparativas

**Critérios de aprovação:**
- As construções são reconhecivelmente distintas
- A composição não apresenta padrões repetitivos óbvios
- Os detalhes urbanos ajudam a contar a história do lugar
- Existe coerência de materiais e escala
- Não parece uma cidade genérica nem um cenário pós-apocalíptico
- O conjunto representa uma melhoria visual perceptível

**Ponto de controlo:** Revisão visual do proprietário antes de transformar o protótipo numa biblioteca geral.

### FASE 3 — Biblioteca Modular e Integração Experimental
**Objetivo:** Transformar a linguagem aprovada num sistema de produção repetível.

**Atividades:**
1. Identificar quais peças podem ser parametrizadas
2. Consolidar o kit de componentes partilhados
3. Criar variações de fachadas, coberturas e alturas
4. Implementar geração automática com sementes determinísticas
5. Evitar duplicação desnecessária de materiais e texturas
6. Exportar e validar GLBs automaticamente
7. Preparar testes de integração no Three.js
8. Comparar versão procedural original com biblioteca V2
9. Medir chamadas de desenho, triângulos, memória e FPS quando possível
10. Preparar recomendação documentada para integração definitiva

**A integração deve começar apenas com uma pequena percentagem de construções, dentro de uma página experimental.**

Não substituir permanentemente o sistema procedural sem nova autorização.

---

## 5. Requisitos Técnicos

**Preservar o motor atual:**
- HTML e JavaScript
- Three.js/WebGL
- Sistema existente de mapas e construções
- Simulação e progressão originais
- Compatibilidade com navegador de computador
- Possibilidade de publicar como ficheiro HTML único

**Manter, sempre que possível:**
- Lote de aproximadamente 9,7 m de lado
- Pisos com aproximadamente 3 m de altura
- Conversão entre escala do Blender e escala do jogo
- Posição e orientação adequadas ao sistema de construção
- Materiais e texturas reutilizáveis

**Usar como referência de orçamento inicial os limites dos assets anteriores, mas sem assumir que um número fixo de triângulos define sozinho a qualidade.**

**A meta é atingir qualidade visual superior com custo aceitável.**

**Reutilizar instancing, atlas, materiais partilhados e técnicas de otimização quando fizer sentido.**

**Não aumentar a complexidade geométrica indiscriminadamente.**

**Não instalar frameworks ou dependências grandes sem necessidade.**

---

## 6. Estrutura de Trabalho e Git

**Branch independente:** `opencode/piloto-arte-favela-v2`

**Organizar os ficheiros novos de maneira clara, preferencialmente em:**
- `ferramentas/blender/piloto_v2/`
- `ferramentas/glb/piloto_v2/`
- `testes/piloto_v2/`
- `docs/arte/`

**Não eliminar nem substituir os modelos anteriores.**

**Não editar diretamente a main.**

**Não fazer merge.**

**Não alterar economia, simulação, saves ou regras de construção nesta missão.**

**Fazer commits pequenos e significativos na branch de trabalho.**

**Enviar a branch ao GitHub depois de cada etapa estável.**

---

## 7. Continuidade entre Modelos de IA — Obrigatório

Todos os ficheiros de direção e continuidade devem existir em ficheiros versionados no repositório, de modo que um modelo de IA completamente diferente possa retomar o trabalho sem acesso à conversa anterior.

### Ficheiros Obrigatórios:

**`docs/arte/DIRECAO_VISUAL_FAVELA_V2.md`** — Já criado acima.

**`docs/arte/PLANO_PRODUCAO_V2.md`** — Plano de três fases, tarefas detalhadas, estado de execução e critérios de aprovação.

**`docs/arte/HANDOFF_V2.md`** — Documento de retoma, curto e atualizado após cada etapa. Ver formato obrigatório na seção 9.

**`docs/arte/REGISTRO_V2.md`** — Histórico de decisões, alterações importantes, erros, resultados e abordagens rejeitadas.

### Formato Obrigatório do HANDOFF_V2.md

O ficheiro deve incluir:

**ESTADO ATUAL:** Fase atual, último trabalho concluído, próximo trabalho exato, estado do teste visual, aprovação pendente se existir.

**LOCALIZAÇÃO:** Repositório, branch, último commit, diretório de trabalho, principais ficheiros envolvidos.

**REALIZADO:** Modificações efetivamente implementadas, assets gerados, testes executados, resultados obtidos.

**PENDENTE:** Próxima tarefa executável, erros por resolver, dependências em falta, decisões que requerem o proprietário.

**RETOMA:** Comando ou procedimento exato para continuar, ficheiros mínimos a consultar, operações que não devem ser repetidas.

**ATENÇÃO:** Riscos conhecidos, restrições, alterações proibidas, hipóteses ainda não verificadas.

### Limite e Gestão de Contexto
- Nunca reler automaticamente o repositório inteiro
- Não incluir o histórico integral das conversas
- Ler apenas trechos relevantes de ficheiros grandes
- Guardar descobertas importantes no repositório
- Dividir tarefas complexas em unidades pequenas
- Evitar repetir diagnósticos concluídos
- Preferir scripts determinísticos para geração e validação
- Usar respostas curtas e operacionais durante a execução
- Proferir trabalhar em sessões com contexto reduzido, idealmente abaixo de 30-50 mil tokens
- Se o contexto estiver a crescer excessivamente, interromper de forma controlada, guardar o estado e atualizar o HANDOFF

### Protocolo de Substituição de Modelo
Quando um agente ficar sem quota, apresentar erros repetidos ou atingir um limite de contexto:
1. Parar novas modificações
2. Verificar os ficheiros alterados e o estado do Git
3. Guardar os resultados válidos
4. Checkpoint na branch
5. Atualizar o HANDOFF
6. Registrar o que foi testado e o que não foi
7. Indicar os próximos comandos exatos
8. Terminar a sessão sem iniciar tarefas novas

O próximo agente deve começar pelo HANDOFF, não pela reconstrução completa da investigação.

### Recuperação Automática
1. Consultar `docs/arte/HANDOFF_V2.md`
2. Confirmar a branch e o último commit
3. Verificar se existem trabalhos não guardados
4. Identificar a próxima tarefa pendente
5. Ler apenas os ficheiros diretamente relacionados
6. Continuar a execução
7. Atualizar o HANDOFF antes de terminar

Se o HANDOFF estiver desatualizado, reconciliar com o estado real dos ficheiros e do Git.

Não inventar resultados para preencher lacunas.

---

## 8. Referências Visuais Oficiais

As seguintes imagens são o alvo visual oficial da Missão V2 e devem ser consultadas em cada fase de produção para garantir fidelidade artística:

### A. `referencia_01_direcao_cinematica.webp`
Iluminação artística/cinemática com contraste moderado, sombras legíveis e sensação de calor. Cidade carioca com iluminação agradável e profundidade atmosférica. Esta referência define o objetivo de iluminação: luz diurna suave, contraste moderado, sombras legíveis.

### B. `referencia_02_board_gui.webp`
Board de interface e composição urbana mostrando:
- Contraste entre área popular e área nobre com prédios ao fundo
- Vistas amplas mostrando o bairro inteiro e a transição para zonas mais nobres
- Leitura urbana com fios, postes, caixas-d'água, comércio e detalhes de rua
- Favela/subúrbio com volumetria modular mais rica
Esta referência define a composição urbana desejada: modularidade rica, transição de zonas, elementos de leitura urbana (fios, postes, caixas-d'água, comércio).

### C. `referencia_03_estilo_cinematico.webp`
Estilo visual cinematográfico que estabelece:
- Paleta de cores coerente e calorosa
- Formas simples e legíveis com riqueza de detalhes urbanos selecionados
- Cidade que parece habitada e transformada pelos moradores
- Crescimento arquitetônico irregular ao longo de décadas
- Fachadas variadas e silhuetas interessantesEsta referência define a direção estilizada: paleta calorosa, formas legíveis, detalhes selecionados, crescimento irregular, cidade habitada.

---

**Princípio de fidelidade:** Em cada fase de produção (Lote A, B, C), antes de validar novos assets, os agentes devem consultar pelo menos uma destas três referências e garantir que o output visual está alinhado com o espírito de cada imagem. Nenhum modelo deve ser considerado definitivo se divergir substantially de todas três referências simultaneamente.