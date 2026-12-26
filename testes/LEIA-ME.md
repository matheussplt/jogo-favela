# Testes do Morro Acima

Validação operacional (04/11/2026): `node ferramentas/orquestracao/validar.cjs` e `node --test testes/orquestracao.test.cjs`. Depois de `python testes/publicar.py`, `PLAYWRIGHT=<caminho> node testes/orquestracao-smoke.cjs` confere início normal, cidade de teste, três dias e save no fonte e no arquivo único, apenas desktop/clássico. Tem assertions e falha com código de saída diferente de zero. A validação completa do jogo depende do assunto alterado; não inferir GPU/3D nem qualidade visual a partir deste smoke.

Testes automáticos com **Playwright** (já instalado no ambiente do Claude em `/opt/node22/lib/node_modules/playwright`;
em outro lugar: `PLAYWRIGHT=/caminho/do/playwright node testes/x.js`). O Chromium roda em modo software
(`--enable-unsafe-swiftshader --use-angle=swiftshader`), então medidas de velocidade servem só para COMPARAR versões.

Rode sempre de uma pasta de saída (as fotos `.png` caem na pasta atual):

```bash
bash testes/rodar-todos.sh          # todos os testes de regressão (~10 min)
mkdir -p /tmp/s && cd /tmp/s && node /caminho/jogo-favela/testes/ref.js antes   # fotos no ângulo da referência
python3 testes/publicar.py          # gera dist/morro-acima.html (arquivo único para o link do celular)
```

| Teste | O que confere | Resultado esperado |
|---|---|---|
| `c3d.js` | clique no 3D (80 quadrados), construir, trocar 3D ↔ clássico | `{"clique":{"ok":80,"erro":0}...}` e `[]` |
| `cel3d.js` | celular em pé e deitado no 3D (toque, arrastar) | `erros: []` |
| `servicos.js`, `servicos2.js` | serviços públicos, fogo, bombeiro, escola, esgoto | `erros []` |
| `mapa6.js` | mapa grande, áreas, rua nova, estação | `erros []` |
| `migra.js` | save antigo abre na versão nova; arquivo único no celular | `[]` e `celular ok []` |
| `modoteste.js` | botão 🧪 Testar tudo: cidade pronta, tudo liberado, simulação rodando, save, confirmação | `"faltando": []`, `"modoTeste": true` e `erros []` |
| `cl-clique.js` | clique no modo clássico (2D) em todo o mapa | `{ ok: 3599, erro: 1 }` (esse 1 erro é antigo e conhecido) |
| `cl-t21.js`, `cl-t22.js` | celular no modo clássico | `erros: []` |
| `teste*.js` | economia, facções, licitações, prisão/vice, saves antigos | `ERROS: []` |
| `emb3d.js` | o arquivo único (dist/) abre em 3D no PC e no celular | `pc 3D: true []` e `cel 3D: true []` |
| `ref.js NOME` | fotos `NOME-ref/ref2/alto/perto.png` com a cidade cheia, no ângulo do print de referência | só fotos |
| `casas.js PREFIXO` | maquete das casas do subúrbio: uma casa de CADA variante lado a lado (área nova, y = 30) + uma rua com todos os níveis; fotos de perto, de longe, de tarde e de noite | só fotos e `erros []` |
| `monumentos.js PREFIXO [vistas]` | MONUMENTOS: ergue o Maracanã (quarteirão x 20–22, y 28–30) e o Cristo (2, 0) no "Testar tudo", confere as regras (único, 3 × 3, só no alto, turismo) e fotografa (3D, noite e clássico) | `MONUMENTOS OK` e `erros []` |
| `orla.js PREFIXO [vistas]` | a ORLA: enche a quadra de frente para o mar com casas de todos os níveis, confere `naOrla`, os níveis da orla e o valor do terreno; fotos do mar, de perto, de cima e de noite; `orlaRua`, `nobreMar`, `nobrePerto`, `nobreCasa` e `nobreNoite` = parte nobre (Ipanema/Leblon) | `ORLA OK` e `erros []` |
| `barra.js PREFIXO` | a barra de cima em 4 janelas de PC (1024×600, 1366×555, 1366×768, 1920×1080) × início normal, Testar tudo e valores enormes: nada fora da janela, sem sobreposição, fonte ≥ 12 px; foto só da barra | `FALHAS: []` e `erros []` |
| `diagnostico.js PREFIXO` | painel da casa selecionada em 5 situações × 4 janelas: síntese visível sem rolar, Detalhes recolhidos, 1 só diagnóstico (mesmo com 281 casas sem escola), botão "Ver no mapa" liga/desliga o calor sem construir | `FALHAS: []` e `erros []` |
| `silhuetas.js PREFIXO [vistas]` | fotos fixas dos conjuntos da favela + chamadas de desenho/triângulos por vista + conferência de gravar/ler o save (rode também num worktree do commit anterior para comparar; `SEM_FOTO=1` só números) | `save: casas com a mesma identidade = true`, `erros []` |
| `menus.js PREFIXO` | o catálogo de opções (Comércio, com abas Básico/Alimentação/Varejo/Serviços) em várias janelas e o comportamento (rodinha, clique, recolher); `JANELA=pc1366x555` roda só uma | `FALHAS: []` e `erros []` |
| `ui-barra.js PREFIXO` | redesign da barra de construção: 13 ícones SVG sem emoji, barra compacta, catálogo por abas, seleção, Recolher/Mostrar, construir/demolir com o painel recolhido, bloqueios, dinheiro, Olhar, atalhos, save; `ALVO=dist` testa o arquivo único | `FALHAS: []` e `erros []` |
| `ciclo.js PREFIXO [vistas]` | fotos fixas da direção de arte (beco, favela, cima, morro, suburbio, horizonte, estacao, canal) sem a interface + chamadas de desenho do último quadro | só fotos e `erros []` |
| `comercio.js PREFIXO [vistas]` | vitrine do comércio e dos serviços (dez/2026): 16 lojas, 3 tipos de escola, CIEP, bombeiros, `posto`, `grandes` (shopping), `dp` e `mercado`, de dia e de noite, sempre nos mesmos ângulos | só fotos e `erros []` |
| `ponte.js` | fotos do canal passando sob as ruas (laje + corrimão azul) e da passarela das estações; confere o clique na laje | `clique na ponte [30,23,"rua",true]` e `erros []` |
| `favela.js`, `comeco.js`, `close.js`, `carros.js`, `calor.js` | fotos de partes específicas (favela, começo de jogo, becos, subúrbio, mapa de calor) | só fotos |
| `robo.js [dias]` | robô joga sozinho e imprime a economia a cada 10 dias (para afinar números) | relatório |
| `perfcheia.js`, `perf3d.js` | tempo de montar a favela cheia e de cada quadro | comparar com a versão anterior |
| `glb.js casas.glb [PREFIXO]` | protótipo Blender: troca só na página de teste as casas soltas da favela pelas do GLB (`ferramentas/blender/casas_favela.py`) e fotografa antes/depois com o custo | `GLB: {...}`, custo antes/depois e `erros []` |
| `casa_modelo.js PREFIXO [fração] [vistas]` | a casa-modelo do Blender (`ferramentas/glb/casa_modelo/`) no lugar de parte das casas de 3+ pisos, só na página de teste; fotos antes/depois e custo | custo antes/depois e `erros []` |
| `biblioteca.js PREFIXO [vistas\|-] [misturada\|teste]` | BIBLIOTECA × 36 originais: tabela por modelo (triângulos, materiais, texturas, KB) e, no jogo, todas as casas da favela trocadas: fotos, chamadas de desenho, triângulos, memória e FPS. `GPU=1` = placa de vídeo de verdade (FPS que vale) | tabela, números antes → depois e `erros []` |
