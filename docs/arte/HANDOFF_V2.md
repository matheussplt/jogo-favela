> **GATE DE ENCERRAMENTO DA PROVA TÉCNICA ISOLADA — 02/11/2026 00:07:** O proprietário apresentou screenshot superior no Chrome de `piloto-arte-favela-v2.html`, após a correção `a728365`. O painel mostrou **6/6 GLBs carregados** e **10.288 triângulos estimados**. Com casas ocultas, identificam-se claramente as três partes (rua → beco → escadaria V2) e os quatro pontos de ligação; a continuidade de altitude foi exercitada com `alturaNoPonto3d`. **Decisão do revisor:** missão de *prova técnica isolada* cumprida; congelar esta versão como baseline experimental. **NÃO aprovar como arte final ou integração em produção:** ainda há mudança brusca de largura/material, remendos nas bocas, implantação/acessos por refinar, sem colisões/pathfinding, sem testes de FPS ou renderização pelo jogo principal. Os GLBs A–D não foram alterados na revisão. Próximo passo do roadmap: **Lote E — quarteirão de subúrbio V2 isolado**; o Lote G será a integração urbana ampla após E e F. Manter `main`, economia, saves e simulação intactos. Notas anteriores abaixo constituem histórico, NÃO tarefas ainda pendentes.

> **REVISÃO DA CIRCULAÇÃO ISOLADA — 02/11/2026 00:01:** O screenshot do Chrome confirma 6/6 GLBs e 10.256 triângulos estimados; a sequência rua → beco → escada ficou legível, porém os muros laterais terminavam demasiado perto das entradas e faltavam patamares de transição. Correção isolada na página experimental no commit `a728365`: encurta visualmente (só no preview) os muros/coroamentos do GLB do beco a 0,65 m de cada extremidade e usa duas pequenas fitas curvas de pavimento nos pontos de junção. A escadaria V2 e os GLBs exportados **não foram alterados**. JavaScript validado estaticamente, **resultado no Chrome ainda por confirmar**. Próxima ação do proprietário: `git pull --ff-only`, `Ctrl+F5`, screenshot de cima no modo «Isolar circulação» (marcadores podem ficar visíveis). Não mexer em main, economia, saves ou simulação. Não aprovar integração antes do novo print.

> **DIAGNÓSTICO APÓS ISOLAR A CIRCULAÇÃO — 01/11/2026 23:57:** Print de cima, sem casas, mostra que o problema não era apenas oclusão: rua/beco/escadaria aparecem como peças com transições bruscas, a topografia guarda marcas das plataformas de casas ocultas, e o conjunto permanece com aspeto de maquete. Correção `2a93e92` EXCLUSIVAMENTE no HTML piloto: (1) edifícios ocultos deixam de deformar o terreno ao clicar «Isolar circulação»; (2) a câmara aproxima a rota e revela os 4 pontos de ancoragem; (3) inclinação geométrica dos GLBs segue cotas reais de início/fim sem empenar degraus em cada vértice; (4) o terreno sob o corredor sofre apenas nivelamento local transitório no preview, nunca em `estado.tiles`; (5) faixas estreitadas e juntas amostradas no relevo substituem discos planos; (6) postes/cabos escondidos na inspeção. JS validado estaticamente, **sem execução no Chrome** até nova avaliação. Próximo comando único `git pull --ff-only`, `Ctrl+F5`, usar «Isolar circulação» e produzir UM print de cima. Sem tocar nos GLBs, `main`, economia, saves ou simulação. Não aprovar arte antes do print.

> **REVISÃO DE SCREENSHOTS 01/11/2026, 23:50 — CIRCULAÇÃO V2:** O proprietário mostrou novamente o Chrome após patamares rasos (`f7d9c17`): **6/6 GLBs** e **10.100 triângulos aproximados**. Melhor implantação e menos arrimos altos, porém percurso rua→beco→escada continua visualmente desarticulado e frentes das casas pouco legíveis. Revisão independente em commit `01ec1b7` da **página isolada apenas**: faixa estreita sob os três módulos com amostragem do relevo original, transições discretas e quatro casas do lado oposto reorientadas para o corredor (hipótese a confirmar por screenshots). Botão de **isolar circulação** esconde casas/arrimos para inspeção. Sintaxe JavaScript verificada estaticamente; **ainda NÃO testado no Chrome**. Pedir `git pull --ff-only`, `Ctrl+F5`, screenshot com casas e screenshot com circulação isolada. Não alterar `main`, saves, economia, GLBs existentes, nem aprovar sem teste.

> **REVISÃO ARTÍSTICA DO PILOTO — 01/11/2026 23:43:** Quatro novos screenshots após `f1f03bd` confirmam 6/6 GLBs e ~8.812 triângulos reportados no visualizador. Densidade melhorou, mas as bases artificiais altas, a circulação parcialmente tapada e a implantação pouco convincente continuam **não aprovadas**. Commit `f7d9c17` altera APENAS `piloto-arte-favela-v2.html` da branch experimental: reposiciona 7 edifícios V2 afastados do corredor, cria pequenos patamares no terreno do preview (altitudes de produção permanecem inalteradas), reduz muros expostos, conserva os GLBs e acompanha melhor a topografia. JS inspecionado estaticamente; **resultado visual ainda NÃO testado**. Próxima ação: `git pull --ff-only` e `Ctrl+F5` com o servidor local ativo. Sem nova execução do Blender, sem merge, sem mudanças na main/economia/saves.

> **REVISÃO DE SCREENSHOTS 01/11/2026, 23:37 — PROVA TOPOGRÁFICA:** O proprietário confirmou carregamento real **6/6 GLBs** no Chrome e capturas de três ângulos. Prova técnica funcional, mas **reprovada artisticamente**: terreno praticamente branco, baixa densidade urbana, modelos visualmente separados, suportes/encaixes por melhorar. Em `f1f03bd`, apenas `piloto-arte-favela-v2.html` experimental foi ajustado: pavimentos amostrados por vértice de `alturaNoPonto3d`, bases de arrimo dos edifícios, 7 casas por clonagem de 3 GLBs Lote A, aproximação da câmara, cores/iluminação mais contidas e pequenos remendos/postes. Sintaxe JavaScript verificada; **Blender não requer nova execução** e **nova versão ainda não validada visualmente**. Pedir `git pull --ff-only`, atualizar a página no Chrome (`Ctrl+F5`) e avaliar capturas; não aprovar integração nem mexer na main/saves.

> **PROVA TOPOGRÁFICA EXPERIMENTAL — REVISÃO INDEPENDENTE 01/11/2026:** O HTML inicial do Nemotron (`piloto-arte-favela-v2.html`, commits 849b816–572f26b) era uma galeria plana, não usava `alturaNoPonto3d` nem `estado.tiles` e continha erro fatal (`const targetY` reatribuído); a afirmação de integração real não estava sustentada. Corrigido exclusivamente na branch V2 em commit `c7eae35`: nova página isolada carrega os scripts existentes `config.js`, `mapa.js`, `desenho3d.js`, executa `criarTerreno()` numa cópia descartável e obtém altitude com `alturaNoPonto3d(t,fx,fy)*ALT`. Desenha amostra do relevo e distribui módulos V2 de rua/beco/escadaria entre pontos georreferenciados, com deformação suave das cotas inicial/final, mais três GLBs reais do Lote A. **Sem alteração da main, economia, saves, simulação ou código JS de produção.** É prova técnica estática, não substitui o terreno do motor de jogo nem integra pathfinding. **Validação em Chrome/prints e GLBs locais PENDENTE**; não aprovar arte/colisão antes de testar. Próximo comando único do proprietário na raiz da branch: `git pull --ff-only`; depois inspecionar `http://localhost:8000/piloto-arte-favela-v2.html` com servidor já ativo. Se o Nemotron tiver alterações locais não publicadas, preservar antes de puxar.

> **LOTE D — SEGUNDA REVISÃO VISUAL DA ESCADARIA, 01/11/2026 23:18:** O proprietário executou novamente o Blender após correção do perfil em `infraestrutura_v2.py` e apresentou screenshot da `escadaria.glb` na galeria. A nova versão tem degraus separados, apoios laterais bem menos maciços, patamar, montantes e travessas nos corrimãos. Leitura muito superior ao primeiro protótipo (galeria: **1.764 triângulos, 6 materiais, 0,42 unidades de altura visual**). **Avaliação independente: 8/10 como base modular experimental, não como infraestrutura definitiva ou adaptada ao mapa.** Recomendação: **não voltar a reconstruir a escadaria isolada**; o próximo gargalo é demonstrar transição de escada/beco/rua com relevo real ou amostras reais de `alturaNoPonto3d`, bem como trocar casas-placeholder por modelos Lote A e tratar muros/cortes do terreno, mantendo simulação e saves intactos. As imagens WEBP de direção artística continuam a ser o alvo. Subúrbio e área nobre não iniciados.

> **REVISÃO VISUAL ESCADARIA LOTE D — 01/11/2026, 23:13:** Screenshot real do módulo `escadaria.glb`: 1.044 triângulos, 5 materiais e 0,44 unidades de altura na galeria. Geometria-base e percurso reconhecíveis, porém o preenchimento até ao chão criava **enormes massas triangulares sob os degraus**, com escada pouco legível, guarda-corpo demasiado esquemático e sem textura de desgaste. Corrigido gerador em commit `c3f2b6f`: degraus com espessura limitada, espelhos explícitos, apoios laterais mais discretos, patamares finos, corrimãos e travessas melhorados. **Ainda NÃO executado no Blender nem aprovado visualmente**. Próximo teste: `git pull --ff-only`, executar `infraestrutura_v2.py` (5/5), atualizar galeria e comparar a escadaria isolada e o `conjunto_demo` com screenshots anteriores. A cena continua isolada e com alturas fixas; sem integração real no jogo.

> **LOTE D — TESTE LOCAL 01/11/2026 (23:11):** O proprietário executou o gerador corrigido `infraestrutura_v2.py` no Blender 4.2 e confirmou **RESULTADO 5/5**. A galeria V2 carregou **`conjunto_demo.glb`** no Chrome; screenshot real confirma modelo renderizado (2.240 triângulos, 18 materiais, altura de 0,70 unidades do jogo na galeria). Mostra rua inclinada asfaltada, beco, escadaria com dois lances, patamar, guarda-corpos, casas de contexto. **Avaliação preliminar:** êxito técnico de exportação e carregamento; visual ainda experimental, precisa trocar casas placeholder pelos edifícios do Lote A, resolver a aparência desconectada da faixa lateral castanha e muros demasiado esquemáticos, melhorar continuidade pavimento/beco/escada e densidade urbana. **Não aprovar integração definitiva** nem declarar ligação real com `estado.tiles`; a cena possui alturas predeterminadas. Próxima prioridade: validação de detalhe da escadaria (print próximo) e protótipo de ligação com altitude procedural real em cena isolada, sem alterar main/saves.

> **ESTADO VIGENTE DO LOTE D — 01/11/2026, REVISÃO INDEPENDENTE:** O gerador inicial do Nemotron **não exportava nenhum GLB** (comando do export comentado), tinha símbolos indefinidos (`beeco_pos`, `inclangle`, `step_obj_list`), confundia eixo vertical e usava peças aleatórias sem conexão. Foi **substituído** por `ferramentas/blender/infraestrutura_v2.py` com exportação efetiva de **cinco GLBs**: `escadaria.glb`, `beco.glb`, `rua.glb`, `pecas.glb` e `conjunto_demo.glb`, além de `manifest.json`. A `galeria_v2.html` agora tem os cinco botões do Lote D. **O código ainda NÃO foi executado no Blender local e os visuais NÃO foram aprovados.** O conjunto demo usa alturas de teste coerentes ao longo de uma rota (rua com desnível de 1,2 m, beco plano, escada subindo 3 m) e casas de contexto **não equivalentes aos edifícios Lote A**. Isto **não** adapta os módulos ao mapa real, não modifica `mapa.js`, `modelos3d.js`, navegação nem saves. Primeiro `git pull --ff-only`, executar Blender, verificar `RESULTADO 5 / 5 módulos Lote D`, abrir galeria e rever prints reais; só depois estudar integração procedural híbrida. Referências WEBP oficiais continuam sendo o alvo artístico.

> **ESTADO VIGENTE (01/11/2026, após prints locais): LOTE C 4/4 EXPORTADO E APROVADO COMO BASE EXPERIMENTAL.** O proprietário executou `personagens_v2.py` no Blender 4.2 local e reportou `RESULTADO 4/4`. A galeria `galeria_v2.html` abriu no Chrome e foram inspecionados os quatro modelos (`jovem`, `adulta`, `trabalhador`, `comerciante`), com contagens visíveis de 924, 796, 724 e 748 triângulos. Feedback literal: **“ficaram muito bons para bases”**. Isto confirma exportação, carregamento e aceitação artística **provisória**. Rostos, poses, animação, zoom da galeria e otimização podem ser refinados depois. **PRÓXIMA PRIORIDADE: Lote D — escadarias, ruas, becos, passeios e interface com terreno**, seguindo `docs/arte/ROADMAP_AMBIENTES_V2.md`. Antes de criar ativos, inventariar geometria e lógica de circulação do jogo, preservando simulação/saves. Depois: Lote E subúrbio e Lote F área nobre (ainda não construídos em V2). O Lote G e a `main` continuam sem alterações.

> **LOTE C — CORREÇÃO APÓS PUSH (01/11/2026):** O Nemotron publicou o commit `9152687` com `personagens_v2.py` e a galeria, mas a revisão independente encontrou **falhas de execução e geometria**: acesso a `root.materials` num Empty, `locate_feet(root)` consultando `root.data` nulo, peças planas sobrepostas, e caminhos `ferramenta/glb/` sem o “s”. O script foi substituído por personagens 3D volumétricos com geometria e escala Z coerentes, partes separadas, vestuário e acessórios próprios; a galeria recebeu correção de caminhos e câmara. **Ainda NÃO rodado no Blender local e NÃO aprovado visualmente**. Próximos passos: `git pull --ff-only`, Blender exportar, verificar `RESULTADO 4 / 4 personagens`, abrir galeria, enviar prints. Não avançar para Lote D antes de avaliar o C. Ver também `docs/arte/ROADMAP_AMBIENTES_V2.md` para escadarias/ruas/subúrbio/área nobre.

> **REVISÃO VISUAL DO LOTE B — 01/11/2026 (substitui o bloqueio anterior):** A **segunda versão** de `veiculos_v2.py` foi executada com `RESULTADO 4 / 4 veículos` no Blender 4.2 local. O proprietário apresentou prints reais do **hatchback, sedã, moto e carrinha** na galeria e reagiu aos três primeiros com **“boa melhora!”**. A carrinha amarela também carrega e é reconhecível como veículo de entregas (2.456 triângulos, 13 materiais, de acordo com a galeria). O lote B está **tecnicamente validado e artisticamente utilizável como base experimental**, mas **não há aprovação definitiva** nem integração na simulação. A carrinha ainda tem lateral muito lisa e deve ganhar detalhe contextual futuramente; veículos pesam ~1.776–2.456 triângulos e até 13 materiais, acima das metas iniciais, pelo que o desempenho com muitos veículos precisa de medição. É razoável iniciar o Lote C isolado, sem merge na main.

> **BLOQUEIO ARTÍSTICO (01/11/2026):** O proprietário avaliou no Chrome o Lote B inicial (hatchback, sedã e moto; carrinha ainda não foi inspecionada neste feedback) e considerou os modelos **muito ruins**. Tinham silhuetas quadradas, janelas genéricas, detalhes fracos e moto pouco reconhecível. **Não integrar estes GLBs, nem avançar ao Lote C por enquanto.** O gerador `ferramentas/blender/veiculos_v2.py` foi **reescrito novamente** em commit `cd4c444`, com corpos facetados, para-brisas inclinados, janelas laterais separadas, portas, frisos, faróis, para-lamas e moto inteiramente redesenhada. **Ainda NÃO executado no Blender local nem aprovado visualmente**; requer `git pull --ff-only`, regenerar os quatro GLBs e rever prints reais da galeria. Esta é uma tentativa, não validação estética.

> **Referências visuais permanentes adicionadas em 01/11/2026:** `docs/arte/REFERENCIAS_VISUAIS_V2.md` com três panoramas SVG originais em `docs/arte/referencias/` (morro→subúrbio→área nobre, rua suburbana e avenida da área nobre). Devem ser consultados antes de modelagem ou cenário. As imagens são conceitos, não GLBs validados.

# HANDOFF — Morro Acima, direção artística V2 / Lote A

**Atualizado:** 2026-11-01
**Branch:** `opencode/piloto-arte-favela-v2`
**Fase:** Lotes A/B exportados e visualizados; Lote C gerador e galeria corrigidos na branch, aguardando Blender local e validação visual; D/E/F pendentes.
**Main:** não alterada. Sem merge autorizado.

## Situação confirmada

- Casa-piloto V2: `ferramentas/blender/piloto_v2.py` executada **localmente** no Samsung do proprietário com Blender 4.2.23. Exportou `ferramentas/glb/piloto_v2/casa_piloto.glb` (956 triângulos, 10 materiais), render PNG gerado. Render analisado e considerado base suficiente para continuar, mas ainda não padrão artístico definitivo.
- Lote A: `ferramentas/blender/biblioteca_edificios.py` refeito para utilizar o kit funcional `pecas_casa.py`. **12/12 edifícios exportados com sucesso** no Blender local. Observações artísticas:
  - G_5andares: estrutura vertical bem-sucedida, varandas alternadas e mureta funcionais, boa leitura de pisos. Referência de altura.
  - E_comercio: precisa de identidade comercial (letreiro/ sinal distintivo); fachadas muito genéricas, necessitam de variações de aberturas e detalhes de frente de loja.
  - L_estilo_favela_grande: a mais promissora pela composição irregular de 3 volumes desalinhados; telhado zincado, varais e anexos laterais dão personalidade. Modelo mais bem-sucedido artisticamente.
- Galeria: `galeria_v2.html` reescrita com Three.js e GLTFLoader locais, seleção individual, arrastar para girar e scroll para zoom. **Testada no Chrome local com os 12 GLBs**: prints de A_pequena, G_5andares, E_comercio e L_favela_grande analisados. Falta avaliação do lote completo e medição de desempenho real.
- Os primeiros scripts do Nemotron tinham erros reais (mats como função tratada como dicionário, variáveis não definidas, chamada Blender inexistente, galeria incompleta). Foram substituídos na branch experimental por implementações coerentes com as APIs existentes. Nunca declarar produção/validação até executar.

## Arquivos principais

- `docs/arte/DIRECAO_VISUAL_FAVELA_V2.md`: referências Little Favelas + Poly Pro Favela; linguagem original estilizada brasileira.
- `ferramentas/blender/pecas_casa.py`: kit de malha, atlas de fachadas, materiais e exportação.
- `ferramentas/blender/piloto_v2.py`: casa-piloto aprovada apenas como ponto de partida.
- `ferramentas/blender/biblioteca_edificios.py`: **12 modelos V2** em produção.
- `galeria_v2.html`: galeria local de comparação, sem alterar o jogo.
- `ferramentas/glb/loteA_v2/edif_<tipo>.glb`: 12 saídas esperadas.
- `ferramentas/glb/loteA_12ed.glb`: cena com 12 edifícios em grelha (arquivo de referência, não prefab para o jogo).

## Para executar no Samsung (PowerShell)

Diretório local: `C:\Users\Matheus\ClaudePC\jogo-favela`.

1. `git status -sb` — preservar arquivos locais não rastreados, inclusive `preview-biblioteca-favela.html`, `RESUMO_MISSAO_V2.md` e `PUSH_CONFIRMATION.md`.
2. `git pull --ff-only` na branch acima para obter as correções.
3. Executar **sem prévia pesada**:

```powershell
& "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P "ferramentas/blender/biblioteca_edificios.py" -- "ferramentas/glb/loteA_12ed.glb"
```

4. Verificar no terminal a linha `RESULTADO 12 / 12 edifícios`, ausência de traceback e arquivos `ferramentas/glb/loteA_v2/edif_*.glb`.
5. Iniciar servidor local na raiz da pasta: `py -m http.server 8000`. Abrir `http://localhost:8000/galeria_v2.html`. A galeria usa JS local e necessita dos GLBs exportados.
6. Enviar prints e/ou erros ao agente revisor. Não julgar qualidade apenas pelo relatório textual; comparar visuais.

O código da galeria e o script foram **revistos estaticamente**, mas não foi possível executá-los aqui, pois Blender não está presente no ambiente remoto. Capturar screenshots reais após rodar no Samsung.

---

## Lote B — Próxima tarefa (próximo agente)

**Objetivo:** gerar 4 modelos de veículos (hatchback, sedã, carrinha, moto) em GLB, reutilizando materiais V2 e técnicas de baixa poligonal.

1. Script `ferramentas/blender/veiculos_v2.py` já existe; versão inicial do Nemotron estava incorreta (reutilizava paredes/telhados de casas e funções inexistentes). Foi **substituída na branch V2** por geometria própria de veículos, rodas cilíndricas, materiais e GLBs individuais. **Executada no Blender local em 01/11/2026 com RESULTADO 4 / 4 veículos**, sem erro. A moto reportou 376 triângulos e 18 partes. Não inspecionada visualmente ainda.
2. O script já foi executado com êxito no Samsung (RESULTADO 4 / 4). Manter comando abaixo para reconstrução eventual; os GLBs foram produzidos localmente, **não assumir que estão versionados no GitHub**.
3. GLBs individuais em `ferramentas/glb/loteB_veiculos/<tipo>.glb`.
4. Galeria com veículos já testada no Chrome. **O primeiro lote foi reprovado** (prints de hatch, sedã e moto). Refazer os GLBs usando o novo gerador da branch; recarregar a galeria e reavaliar visualmente, incluindo a carrinha.
5. Validar a hierarquia para animações futuras (rodas separadas e eixos) e a escala visual lado a lado com os edifícios.
6. Não integrar na simulação nem modificar `main`.

### Para executar no Samsung (PowerShell) — Lote B

```powershell
& "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P "ferramentas/blender/veiculos_v2.py" -- "ferramentas/glb/loteB_veiculos/hatchback.glb"
```

### Tipos solicitados

| Tipo | Descrição |
|------|-----------|
| hatchback | Compacto popular, 4 portas, proportions reconhecíveis |
| sedã | Urbano, 4 portas, malha limpa, vidros e faróis leitura clara |
| carrinha | De entregas, volume distinct, possíveis grades e faróis altos |
| moto | Urbana, estrutura de quadro, rodas separadas para animação |

### Materiais reutilizáveis

- Mesmos do V2: `tijolo`, `reboco`, `pintada`, `pintada2`, `laje`, `concreto`, `amianto`, `zinco`
- Cores de base: `#d9c0b0`, `#b0a898`, `#c77e5c`, `#6a9666`, `#9d978c`, `#c9c5bb`
- Evitar marcas registadas; geometrias originais low-poly.

Validação: triângulos por modelo < 2000; materiais compartilhados; hierarquia com partes separadas (rodas, portas, faróis).

## Lote C — Personagens estilizadas (depois do Lote B)

**Status:** Script `ferramentas/blender/personagens_v2.py` criado e sintaxe verificada. Galeria `galeria_v2.html` atualizada com botões dos 4 personagens. Próxima etapa: execução no Blender local para gerar os 4 GLBs.

Quatro modelos-base: jovem, adulta, trabalhador, comerciante. Silhuetas reconhecíveis, acessórios simples, combinações de vestuário, cores de pele variadas. Geometria e hierarquia preparadas para animações simples posteriores. Priorizar modelos estáticos leves.

| Personagem | Características |
|---|---|
| Jovem | Roupa casual, sapatilhas, postura descontraída, cabelo curto |
| Adulta | Vestuário cotidiano, penteado diferente, brincos |
| Trabalhador | Uniforme funcional, calças de trabalho, boné, ferramenta no bolso |
| Comerciante | Avental, camisa detalhes, colar, cabelo arrumado |

**Não produzir quatro bonecos idênticos com roupas de cores diferentes.**

Após cada lote: commit, push na branch V2 e atualizar este HANDOFF. **Visual permanente da cidade:** ler `docs/arte/REFERENCIAS_VISUAIS_V2.md` e as três imagens SVG de `docs/arte/referencias/` antes de modelar zonas do morro, subúrbio ou área nobre.

## Expectativa e critérios

Tipos: A_pequena, B_sobrado, C_puxadinho, D_3andares, E_comercio, F_oficina, G_5andares, H_terrace_house, I_misto, J_galpao, K_torre_mista, L_estilo_favela_grande.

- Os 12 GLBs individuais de arquitetura já carregaram no Chrome local. Os quatro veículos iniciais foram exportados no Blender e vistos parcialmente no Chrome, mas **reprovados artisticamente**. O script redesenhado ainda não foi executado. Sem validação de personagens.
- Verificar variedade real, tamanho no lote (medidas em metros → escala 0.1 no jogo), materiais, orientação, estruturas sem teto no chão, nenhum modelo vazio.
- Não integrar definitivamente a biblioteca enquanto não houver avaliação visual e medição de desempenho (triângulos e chamadas).
- Depois do Lote A, começar Lote B (4 veículos), Lote C (4 personagens) em sessões separadas, com checkpoint e handoff após cada lote.
- Não alterar `main`, economia, saves ou simulação. Não publicar site externo ainda; proprietário pediu deixar a distribuição portátil para depois de melhorar o visual.- **Fidelidade às Referências Visuais Oficiais:** consultar `referencia_01_direcao_cinematica.webp`, `referencia_02_board_gui.webp` e `referencia_03_estilo_cinematico.webp` (em `docs/arte/referencias_mood/`) em cada validação de asset. Assets devem estar alinhados com o espírito de pelo menos uma referência por fase.


## Regras de continuidade

Para qualquer novo agente:
1. Ler primeiro este HANDOFF, `DIRECAO_VISUAL_FAVELA_V2.md` e a próxima tarefa objetiva.
2. Verificar branch, último commit e `git status`; não assumir que assets gerados localmente estão no GitHub.
3. Não reler o repositório inteiro nem reproduzir análises anteriores.
4. Validar execução do Blender com erro/linha/arquivo reais; não confundir `ast.parse` com validação de execução.
5. Fazer commit/push na branch V2 apenas após verificação; manter este documento atualizado.

## Estado de execução em 01/11/2026 — retorno do Samsung

- O utilizador mostrou saída real do PowerShell após execução do script de veículos; terminal confirmou `RESULTADO 4 / 4 veículos` e `Blender quit`, com GLBs em `ferramentas/glb/loteB_veiculos/`.
- A galeria experimental foi atualizada para incluir os quatro botões de veículos; os assets são locais e não são importados na `main` nem na simulação.
- **Próxima tarefa:** `git pull --ff-only`, regenerar Lote B com o comando Blender documentado acima (esperar `RESULTADO 4 / 4 veículos`), garantir `py -m http.server 8000` ativo, abrir `http://localhost:8000/galeria_v2.html`, inspecionar veículos e enviar capturas. Não declarar qualidade artística antes dos prints.

## Próximo checkpoint para o Lote C

- Criar quatro personagens visualmente distinguíveis por silhueta e roupa, com anatomia estilizada proporcional (não bonecos de caixas); materiais de pele e tecido reutilizáveis.
- Reutilizar a referência `docs/arte/referencias_mood/` e `REFERENCIAS_VISUAIS_V2.md` antes de desenhar.
- Renderizar os quatro personagens na `galeria_v2.html` e avaliar capturas antes de compor rua-piloto.
- Medir impacto de veículos com 13 materiais por asset e considerar consolidar materiais/instancing antes da integração em grande escala.
- **Main permanece intacta.**

## Aviso prioritário — infraestruturas e zonas da cidade

**Decisão do proprietário (01/11/2026):** Escadarias, ruas, becos, passeios e interfaces com o terreno são essenciais para a coerência visual do Morro Acima e ainda não passaram pela revisão V2. Estes assets serão o foco do **Lote D** — infraestrutura urbana estilizada brasileira.

**Status atual (início do Lote D):** Escadarias procedurais existem em `js/modelos3d.js` (`escadaria3d`) mas carecem de tratamento visual V2 (desgaste, corrimãos, variações). Ruas seguem o terreno mas sem acabamento artístico. Becos e módulos complementares ainda não foram gerados. O terreno usa `ALT = 0.3` por degrau e `ANDAR3D = 0.3` por andar (config.js).

**Planejado para o Lote D:**
- **D1 — Escadaria do morro:** degraus de concreto com patamares, bordas gastas, muros laterais de contenção, corrimão metálico ocasional, conexões entre níveis do terreno.
- **D2 — Beco e viela:** piso de concreto irregular com remendos, canaletas laterais, muros de contenção, acessos plausíveis às casas, detalhes discretos (ralos, postes, pequenos degraus).
- **D3 — Rua inclinada:** asfalto/concreto envelhecido, inclinação plausível, bordas e sarjetas, ligação com escadarias e becos, largura adequada, materiais coerentes com edifícios V2.
- **D4 — Peças modulares complementares:** muros baixos, guarda-corpos, corrimãos, lancis e sarjetas, pequenos patamares, ralos e caixas de inspeção, poste/luminária simples.

**Arquivos novos:**
- `ferramentas/blender/infraestrutura_v2.py` — gerador Blender 4.2 para infraestrutura V2
- `ferramentas/glb/loteD_infraestrutura/` — GLBs individuais gerados
- `ferramenta/glb/loteD_infraestrutura/infraestrutura_v2.glb` — GLB consolidado
- `docs/arte/REGISTRO_V2.md` — registro de decisões e assets do Lote D

**Registro do Lote D — Escadarias, Ruas e Becos V2**

**Data:** Data da execução atual  
**Objetivo:** Produzir biblioteca experimental de infraestrutura urbana estilizada brasileira, com qualidade visual compatível com a direção V2 estabelecida em `DIRECAO_VISUAL_FAVELA_V2.md` e as referências em `referencias_mood/`.

**O que foi feito:**
1. Diagnóstico do sistema atual de escadarias, ruas e terreno (altura `ALT=0.3`, sistema de cantos `cantos3d`, função `alturaNoPonto3d`).
2. Criação do gerador Blender `ferramentas/blender/infraestrutura_v2.py` com módulos para:
   - Escadarias com patamares e corrimãos
   - Becos irregulares com canaletas e remendos
   - Ruas inclinadas com sarjetas e postes
   - Peças modulares (muretas, guarda-corpos, drenagem)
3. Preparação de diretório `ferramentas/glb/loteD_infraestrutura/` para saída GLB.
4. Atualização de `HANDOFF_V2.md` com novo status e próximos passos.

**O que ainda falta:**
1. Execução do Blender no Samsung local para gerar os GLBs reais
2. Capturas de tela no Chrome/Three.js para validação visual
3. Integração dos GLBs na galeria `galeria_v2.html` (secção isolada ou página de teste)
4. Validação de que alturas e escala coincidem com o sistema existente (`ALT=0.3`, escala 0.1 no jogo)
5. Verificação de que não há geometria sobreposta ou deformações artificiais com o terreno

**Realizações técnicas verificadas:**
- Sintaxe do script `infraestrutura_v2.py` conferida (Python 3, compatível com Blender 4.2)
- Estrutura de pastas criada corretamente
- Cores e materiais definidos seguem paleta V2 (concreto cinza-médio, mureta escura, ferro escurecido)
- Lógica de variação de largura de escadaria, patamares intermediários, e inclinação de rua integrada ao cálculo de altitude existente
- Peças modulares criadas com reutilização de materiais (concreto, tijolo, ferro) alinhadas com a paleta `CORES_PINTURA` e referências visuais

**Próximo checkpoint:**
1. Executar Blender: `& "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P "ferramentas/blender/infraestrutura_v2.py" -- "ferramentas/glb/loteD_infraestrutura/infraestrutura_v2.glb"`
2. Verificar saída: `RESULTADO ... assets gerados`
3. Abrir galeria: `py -m http.server 8000` → `http://localhost:8000/galeria_v2.html`
4. Inspecionar no Chrome e enviar prints ao proprietário
5. Confirmar compatibilidade de alturas (terreno existente vs. novos GLBs)
6. Atualizar `REGISTRO_V2.md` com resultados

**Restrições:** Não alterar `main`, economia, saves, simulação. Manter experiência isolada na branch V2. Não avançar para Lote E (subúrbio) nem Lote F (área nobre) até aprovação visual do Lote D.

---
## Próximo checkpoint para o Lote D

- Executar o script Blender `ferramentas/blender/infraestrutura_v2.py` e gerar GLBs
- Validar visualmente no Chrome/Three.js (galeria_v2.html)
- Confirmar compatibilidade de escala e altura com o sistema existente
- Capturar prints de ângulos múltiplos (frente, perspectiva, vista elevada)
- Decidir sobre integração parcial ou plena com a simulação
- Após aprovação: atualizar `REGISTRO_V2.md` e preparar o caminho para Lote E (subúrbio)

**Main permanece intacta.**

## Lote C — comando para validar no Samsung (substitui versões antigas)

```powershell
& "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P "ferramentas/blender/personagens_v2.py" -- "ferramentas/glb/loteC_personagens/jovem.glb"
```

- Uma execução deve produzir `jovem.glb`, `adulta.glb`, `trabalhador.glb` e `comerciante.glb` em `ferramentas/glb/loteC_personagens/`.
- A galeria `galeria_v2.html` contém botões para os quatro modelos e câmara de zoom própria.
- **Não declarar sucesso antes de executar.** Se surgir `Traceback`, interromper e corrigir; não tentar outros comandos Blender sem diagnóstico.
