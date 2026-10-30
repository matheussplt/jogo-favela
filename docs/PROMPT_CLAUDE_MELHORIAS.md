# Prompt para Claude — três melhorias aprovadas pelo dono

Decisão do dono em 2026-10-29, após análise do Codex. Estado: **implementado em 2026-10-30** (branch `claude/melhorias-pr3`, commits `a93baad`, `ea936c9`, `27662e5`; detalhes, testes e imagens em `HANDOFF_CODEX.md`). Falta revisão e merge pelo dono; este documento continua a ser a fonte do escopo.
Este documento é a fonte do escopo desta etapa. Copie o bloco abaixo para o Claude.

---

Trabalha exclusivamente no Jogo Favela / Morro Acima, repositório `matheussplt/jogo-favela`.
Implementa as três melhorias abaixo, aprovadas pelo dono. Mantém a intervenção pequena e focada.

## 1. Localiza a versão certa antes de editar

- Faz `git fetch`, lê `README.md`, `AGENTS.md`, `docs/HANDOFF_CODEX.md`, `docs/VISAO_E_ROADMAP.md` e este documento. Consulta `CLAUDE.md`, `PROXIMA_SESSAO.md` e o catálogo por assunto, distinguindo pendências históricas de trabalho já concluído.
- Consulta os PRs abertos e as branches relevantes: não assumes que a main tem sempre o trabalho mais recente. Confirma no relatório inicial a branch e o commit de base e eventuais trabalhos sobrepostos do Codex.
- Referência conhecida: v0.8.7, handoff original em `161f7efc26b091a5a1e522fdfebeda0bc5435b8d`, integrado pelo PR #1 em `35d43123ea9e82d3372e2e98121240e03df7000b`. O PR #2 levou o mesmo conteúdo para a main em `541af442020a8b3aeaa13d5a0243a5d76f5e5865`. Confirma se já houve alterações posteriores.
- O plano do Codex está na branch `codex/plano-melhorias-claude`. Se ainda estiver em PR, lê essa versão da documentação. Cria a tua própria branch `claude/<assunto>` a partir da base adequada; não faças push na branch do Codex.
- Stack: HTML/CSS/JavaScript puro e three.js local, sem bundler ou npm install. Servidor: `python3 -m http.server 8000`. Foco exclusivo em navegador de computador; mobile continua parado.

## 2. Implementa apenas estas três melhorias

### A. Barra superior que caiba durante toda a partida

Observação verificada pelo Codex no Chromium: em 1366 px de largura, com a cidade de teste e R$ 1.000.000, a barra mede cerca de 1436 px; o botão Novo começa em x≈1373 e fica fora da janela. No início normal os valores menores cabem.

- Faz a barra acomodar dinheiro, saldo, população e textos maiores sem cortar comandos ou reduzir tudo a letras minúsculas.
- Escolhe a solução mais simples e limpa dentro da interface atual; se agrupares ações secundárias, mantém nomes claros, acesso fácil e os atalhos existentes.
- Mantém recursos principais e controlos de tempo legíveis. Considera também o indicador de save quando aparece.
- Critério de pronto: comandos acessíveis e sem sobreposição/corte em 1024×600, 1366×555, 1366×768 e 1920×1080, tanto no início normal como na cidade de teste, incluindo valores maiores. Não é uma tarefa de layout mobile.

### B. Diagnóstico da casa selecionada, muito clean

Observação verificada: o painel já explica emprego, água, serviços e requisitos para evoluir, mas a ação principal fica abaixo de muitos detalhes. Numa casa de 3 andares, “falta um quarto tipo de comércio” estava fora da área inicialmente visível em 1366×555. O mapa de calor já tem coberturas e percentagens (ex.: esgoto com 84% das casas atendidas); não recries esses sistemas.

Condição expressa do dono: **“tem que ser algo bem clean, porque tem risco de ficar muito poluído quando forem muitas casas atingidas”.**

- Mostra no topo do painel da **casa selecionada** uma síntese curta do bloqueio ou necessidade mais relevante, usando as regras existentes. Deixa os detalhes secundários numa área expansível, se isso ajudar.
- Distingue problema atual (como falta de acesso/água ou decadência) de requisito opcional para subir de nível. Se houver várias causas, mostra uma principal e uma indicação discreta de mais detalhes; não acumules cartões ou avisos.
- Quando útil, oferece uma ação contextual discreta para abrir o mapa de calor existente correspondente. Não executes construções nem prometas cobertura garantida.
- **Não acrescentes ícones, etiquetas, balões ou painéis em todas as casas atingidas.** Nesta etapa o novo diagnóstico é contextual à seleção; reutiliza os alertas existentes no mapa. Não abras automaticamente overlays ao selecionar uma casa.
- Não acrescentes painel global de serviços, minimapa, lista massiva de casas, notificações repetidas ou novas regras de simulação.
- Critério de pronto: a informação prioritária aparece sem rolar o painel nos tamanhos de computador acima; os detalhes continuam acessíveis. Com muitas casas sem serviço, a quantidade de novo ruído visual não cresce com o número de casas. Verifica casa saudável, sem acesso/água, em decadência e com vários requisitos de evolução em falta.

### C. Silhuetas menos repetidas na favela

Observação visual do Codex na qualidade Baixa: já há muitos detalhes e materiais, mas os conjuntos ainda repetem volumes retangulares. O ganho esperado é uma favela mais orgânica e reconhecível; é uma avaliação estética a confirmar por comparação visual, não prova de ausência de telhados ou variantes.

- Começa por um conjunto pequeno de variantes de cobertura, recuos e volumes, coerentes com casas coladas e sobrepostas da Zona Norte. Não espalhes detalhes por todo o mapa antes de validar o resultado.
- Segue o ciclo de direção de arte do projeto: fotos reais do elemento → Observado/Inferido/Decisão artística no catálogo → comparar pelo menos duas técnicas quando fizer sentido → protótipo → capturas antes/depois nos mesmos ângulos.
- Reutiliza materiais/geometrias e variantes determinísticas. Preserva a identidade visual da mesma casa ao recarregar, os níveis de construção e a leitura dos becos, acessos e lotes.
- Não alteres terrenos, área ocupada, acesso, custos, capacidade, economia, saves ou progressão. Mantém geografia: favela/mata no morro, subúrbio no plano.
- Evita sobreposições, telhados a tapar becos, modelos a flutuar e custo gráfico desproporcionado. Mede chamadas de desenho e triângulos antes/depois na mesma vista/qualidade; não tires conclusões de FPS de GPU a partir de Chromium por software.
- Critério de pronto: melhoria visível na silhueta do conjunto, de perto e à distância habitual de jogo; não apenas mais objetos pequenos. Mostra comparação visual e relata o custo e as limitações.

## 3. Fora do escopo

O dono **não aprovou nesta etapa** as propostas 4 (tutorial/guiamento no mapa) e 5 (minimapa). Não as implementes, nem as incluas como dependência destas melhorias.
Não acrescentes mecânicas, refatorações gerais, novos monumentos ou categorias de Comércio. Não repitas trabalho já concluído: menus com rolagem/recolher/isolamento do mapa, canal sob as pontes, passarelas, praia/mar, Maracanã/Cristo, pessoas com corpo e referências de trem já trabalhadas. Confirma o histórico antes de afirmar que algo falta.

## 4. Validação e entrega

- Abre o jogo e avalia visualmente início normal e Testar tudo, nos tamanhos de computador indicados. Usa qualidade Baixa para comparações no ambiente sem GPU.
- Confere menus, seleção da casa e ações contextuais, 3D↔clássico, gravação/leitura e preservação de saves. Usa os testes relevantes existentes; não executes a matriz mobile. Regista novos testes necessários em `testes/LEIA-ME.md`.
- Corre capturas/testes em `testes/saida/`; não commites saídas geradas nem `dist/`. Adapta caminhos de Playwright/Chromium no ambiente ou em cópias temporárias, sem modificar o jogo apenas para acomodar a máquina de teste.
- Referência da análise do Codex: início normal e Testar tudo sem erros JS; leitura do save preservou dia e 995 construções. O teste dos oito menus em 1366×555 confirmou limites, última opção e recolher; o passo de rodinha falhou com espera de 150 ms, mas a confirmação pontual com espera maior rolou 134 px sem mudança de zoom. Não classifiques isso como regressão confirmada sem reproduzir.
- Entrega commits pequenos e separáveis por assunto. Identifica no PR os arquivos de maior conflito, especialmente `js/interface.js`, `estilo.css`, `js/modelos3d.js` e `js/desenho3d.js`.
- Atualiza `docs/HANDOFF_CODEX.md` com branch, commits, o que mudou, decisões relevantes, testes realizados/não realizados, limitações e próximo passo. Atualiza o estado deste plano e `docs/VISAO_E_ROADMAP.md`, sem marcar trabalho incompleto como concluído.
- Mantém no GitHub o contexto que o outro agente precisa: referências de PR/branch, decisões do dono, observações verificadas, hipóteses e abordagens descartadas relevantes com motivo. Não dependas só da conversa privada.
- Faz push na tua branch e abre PR(s) para revisão. **Não faças merge nem publiques o jogo sem ordem do dono.**
- Responde em português, com um resumo curto, links dos PRs, imagens antes/depois e limitações. Se algo ficar por verificar, diz explicitamente.
