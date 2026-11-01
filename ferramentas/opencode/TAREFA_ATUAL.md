# TAREFA ATUAL DO OPENCODE — biblioteca de casas: 4 e 5 pisos

> Escrita pelo Claude em 01/11/2026, a pedido do dono. **OpenCode: faz SÓ o que está aqui, pela ordem.**
> Se algo não bater certo (comando falha, ficheiro não existe), **para e escreve isso no relatório**: não inventes outro caminho.
> Fala português nos ficheiros e comentários (como o resto do repositório).
>
> **ATUALIZAÇÃO 01/11/2026 (pedido do dono): esta tarefa é o GRUPO 1 de um programa de 7 grupos — ver §7 no fim.**
> O PC é o portátil do Matheus (não o Dell): os comandos certos estão no §6. A base NÃO é a `main`: é a branch
> `claude/biblioteca-casas-favela` (ignora o `git checkout main` do §1; o script `loop.ps1` já cria a branch de cada grupo).

## 0. Contexto em 5 linhas
1. O jogo (Morro Acima) é HTML + JS + three.js, abre com duplo clique no `index.html`. **O jogo NÃO muda nesta tarefa.**
2. As casas novas da favela são feitas no **Blender por script** e saem em **GLB**: `ferramentas/blender/biblioteca_casas.py`
   usa as peças de `ferramentas/blender/pecas_casa.py` e grava em `ferramentas/glb/biblioteca/`.
3. Hoje há 7 tipos (1 a 5 pisos) + a casa-modelo (3 pisos). Resultado e números em `docs/PLANO_DELL_OPENCODE_BLENDER.md` §8 e §9.
4. Problema a resolver: **para 4 e 5 pisos só existe 1 modelo de cada** (`torre_em_obra`, `escalonada`), e numa favela cheia
   a mesma casa repete-se dezenas de vezes.
5. As casas só aparecem numa **página de teste** (`testes/biblioteca.js`). Ligar no jogo de verdade: **proibido** sem o dono.

## 1. Preparar (uma vez, no Dell)
```powershell
git checkout main; git pull
git checkout -b opencode/biblioteca-4-5-pisos
# Blender por script — usar UM destes:
blender --version                      # Blender 4.2 instalado → comando: blender -b -P <script> -- <args>
python -c "import bpy; print(bpy.app.version)"   # ou o pacote bpy 4.2 (Python 3.11) → comando: python <script> <args>
# Testes (Node + Playwright):
npm i --no-save playwright; npx playwright install chromium
$env:PLAYWRIGHT = "playwright"
```
Confirmar que funciona ANTES de mexer em código (tem de imprimir 7 linhas "N piso(s), … triângulos"):
```powershell
python ferramentas/blender/biblioteca_casas.py $env:TEMP\bib -    # ou: blender -b -P ferramentas/blender/biblioteca_casas.py -- $env:TEMP\bib -
```

## 2. A tarefa
Criar **4 tipos novos** em `ferramentas/blender/biblioteca_casas.py`: **2 de 4 pisos e 2 de 5 pisos**.
Cada um tem de ser DIFERENTE DE VERDADE dos que já existem — não vale só mudar cor ou somar um andar. Para cada tipo, muda
pelo menos 3 destas 5 coisas em relação a TODOS os outros tipos:
1. **Silhueta** (vista de longe): ex. torre fina, casa larga e baixa com 1 bloco alto atrás, L, degraus, balanço.
2. **Aberturas**: linhas do atlas por piso (`frente`, `lado`: 0 janela com grade · 1 veneziana · 2 quase cega · 3 térreo com portão)
   e a posição (o `frente_desloc` do `volume`).
3. **Cobertura**: laje com caixa d'água, telha de fibrocimento (`telha`), zinco, área coberta (`cobertura_leve`), esqueleto de obra.
4. **Terraços**: recuo do último piso (`recuo_ultimo`), laje de um volume mais baixo com `mureta`, varanda (`varanda`).
5. **Acabamento / estado da obra**: tijolo cru, reboco cinza, pintada (`pintada`, `pintada2`), piso em obra (`aberto`).

Ideias (podes escolher outras, desde que cumpram as regras):
- 4 pisos: **"prédio de aluguel"** — 4 pisos iguais com escada externa de um lado servindo cada piso (portas na lateral),
  térreo com 2 portões (garagem/loja), laje com caixas e varal.
- 4 pisos: **"puxadinho sobre o beco"** — corpo de 2 pisos + 2 pisos em balanço (`piso0`, `pilotis`) que avançam para o lado,
  último piso no tijolo e telha de zinco.
- 5 pisos: **"torre com terraço coberto"** — 4 pisos fechados + 5.º só meio piso, o resto é terraço coberto de fibrocimento.
- 5 pisos: **"duas casas grudadas"** — 2 volumes de alturas diferentes (5 e 3 pisos) lado a lado, cores diferentes, uma com varandas.

### Regras do modelo (iguais às dos tipos que já existem)
- Usar as funções de `pecas_casa.py`. Peça nova que faltar → acrescentar **em `pecas_casa.py`**, com comentário de 1 linha.
- Lote: x e y entre **−4,85 e +4,85 m** (varanda pode sair até 1,2 m). Andar = 3 m (`ANDAR`). **Frente = lado −Y.**
- Cores só das paletas do jogo (`PINTADAS_FAVELA`, `CINZAS_FAVELA`, `CORES_LAJE` em `pecas_casa.py`).
- Texturas só as de `ferramentas/blender/texturas/` e sempre pela função `mats(P)` (a cor vai como `tinta`; **nunca** pintar uma cópia
  da imagem — isso multiplica a memória).
- Clubes: bandeira/pichação só com as texturas que já existem (Flamengo, Vasco). **Nunca escudo.**
- Limites por casa: **≤ 1.500 triângulos**, **≤ 10 materiais**.
- Registar cada tipo em `TIPOS` (com `semente` nova e o número de pisos) e no topo do ficheiro (lista "Tipos").

## 3. Ficheiros
- **Podes mexer:** `ferramentas/blender/biblioteca_casas.py`, `ferramentas/blender/pecas_casa.py` (só ACRESCENTAR peças),
  `ferramentas/glb/biblioteca/` (os GLB novos), `testes/biblioteca.js` (só a lista `BIB`), `docs/PLANO_DELL_OPENCODE_BLENDER.md` (§9).
- **Proibido:** tudo em `js/`, `index.html`, `css/`, as 36 originais (`ferramentas/glb/favela/`), a casa-modelo
  (`ferramentas/glb/casa_modelo/`, `casa_modelo.py`), `CLAUDE.md`, `AGENTS.md`, simulação/economia/saves, apagar ficheiros,
  `git push --force`, fazer merge.
- `pecas_casa.py`: **não mudar o que já existe** (os 7 tipos e a casa-modelo têm de sair iguais). Confirmar no fim (passo 4.1).

## 4. Testar (colar as saídas no relatório)
1. **Os antigos não mudaram:**
   `python ferramentas/blender/casa_modelo.py $env:TEMP\h.glb - base` → tem de dizer **1482 triângulos, 8 materiais**.
   E os 7 tipos antigos com os mesmos triângulos de antes: barraco_telha 476 · laje_pronta 490 · sobrado_estreito 764 ·
   casa_em_L 412 · balanco 738 · torre_em_obra 1360 · escalonada 736.
2. **Gerar tudo + prévias:** `python ferramentas/blender/biblioteca_casas.py ferramentas/glb/biblioteca testes/saida/biblioteca`
   → olhar as `.png` de cada tipo novo. Se dois tipos parecem a mesma casa, refazer.
3. **Acrescentar os 4 tipos à lista `BIB`** de `testes/biblioteca.js` (nome, ficheiro, pisos).
4. **Comparação no jogo, com a placa de vídeo:**
   ```powershell
   mkdir testes/saida/biblioteca -Force; cd testes/saida/biblioteca
   $env:GPU = "1"; node ../../biblioteca.js dell
   ```
   (abre uma janela do Chromium: não mexer no rato até acabar, ~5 min).
   Correr **2 vezes** e usar a média do FPS. Correr também **sem** `GPU` (modo software) 1 vez, para comparar com o §9.
5. **Limites para aceitar** (contra as originais, na mesma corrida): chamadas de desenho **não sobem**; triângulos **≤ +2%**;
   textura na placa **≤ +3 MB**; FPS com GPU **não cai mais de 5%**; `erros []`.

## 5. Entrega
1. Commit na branch `opencode/biblioteca-4-5-pisos` (mensagem em português) e `git push -u origin opencode/biblioteca-4-5-pisos`.
   **Não** fazer merge nem abrir nada na `main`.
2. Gravar o relatório em `docs/relatorios/2026-11-biblioteca-4-5-pisos-opencode.md` (a pasta `testes/saida/` não vai para o git) e incluí-lo no commit:
   1. Os 4 tipos novos: nome, pisos, 1 frase do que os distingue, triângulos e materiais de cada.
   2. Ficheiros e funções tocados (e peças novas em `pecas_casa.py`).
   3. Saída do passo 4.1 (antigos iguais).
   4. A tabela do `biblioteca.js` com GPU (2 corridas) e sem GPU: chamadas, triângulos, memória, FPS.
   5. Nomes das fotos (`dell-originais-*.png`, `dell-biblioteca-*.png`, prévias).
   6. O que não deu, ficou em dúvida ou não foi testado.
3. Depois disto **acaba a tua corrida** (o `loop.ps1` lança o grupo seguinte). Integrar no jogo: só o dono decide.

## Depois desta (NÃO fazer agora — só para saberes o que vem)
- Janelas acesas de noite nas casas GLB (o jogo usa a textura `favelaNoite`).
- Integrar no jogo de verdade (carregar os GLB no `dist/`), **só com autorização do dono**.

## 6. Ambiente NESTE PC (portátil do Matheus, Windows) — usar estes comandos
- Blender 4.2 portátil: `C:\Users\Matheus\ClaudePC\ferramentas-locais\blender-4.2.3-windows-x64\blender.exe`
  → onde a tarefa diz `python <script> <args>`, usar: `& "<blender.exe>" -b -P <script> -- <args>`
  (a variável `$env:BLENDER` aponta para ele). Não há Python solto neste PC.
- Node 20 portátil: `C:\Users\Matheus\ClaudePC\ferramentas-locais\node-v20.18.0-win-x64` (já está no PATH do loop).
  Playwright + Chromium já instalados (`node_modules/`, não vai para o git). `$env:PLAYWRIGHT = "playwright"`.
- Os testes `testes/*.js` recebem um nome de máquina (`dell`): aqui usar `portatil`.
- Placa de vídeo: NVIDIA Optimus antiga. Se `GPU=1` falhar, correr sem GPU e escrever isso no relatório.
- O portátil é lento: corre os testes de fotos UMA vez com GPU e uma sem (não 2×).

## 7. PROGRAMA COMPLETO — remodelar TODOS os assets 3D em Blender → GLB (pedido do dono, 01/11/2026)
Um grupo de cada vez, pela ordem. Cada corrida do OpenCode faz **só o grupo indicado** pelo `loop.ps1`.

**Antes de cada grupo, ler:** `CLAUDE.md` (secções "Direção de arte" e "Regras de referência"), `referencias/CATALOGO.md`
e as imagens em `referencias/` (incluindo a meta final `referencias/12-...`). Seguir a foto real e as regras do dono:
favela da Zona Norte (Juramento, Penha, Alemão, Serrinha); subúrbio só no plano; **nada de nomes ou marcas reais**;
clubes **sem escudo**; **sem lanchas**.

| # | Grupo (branch `opencode/<id>`) | O que remodelar (modelo original em `js/modelos3d.js` / `js/desenho3d.js` — só LER) |
|---|---|---|
| 1 | `biblioteca-4-5-pisos` | casas de 4–5 pisos (§2 a §5 acima) |
| 2 | `becos-escadaria` | casas coladas dos becos e a escadaria/beco (`escadaria3d`) |
| 3 | `suburbio-orla` | casas e prédios do subúrbio e da orla (`casaSuburbio3d`, `predioDaOrla3d`, condomínio, boteco) |
| 4 | `lojas-comercio` | lojas e comércio (`loja3d`, camelôs, toldos) |
| 5 | `servicos-industria` | escola, CIEP, DP, bombeiros, ETE, fábrica, galpão, estação de trem e passarela |
| 6 | `monumentos` | Maracanã e Cristo (`maracana3d`, `cristo3d`) |
| 7 | `veiculos-gente-rua` | veículos, gente, árvores, postes e mobiliário de rua |

**Método (igual ao das casas):**
1. Script em `ferramentas/blender/` (peças novas em `pecas_casa.py` — só ACRESCENTAR — ou num kit novo do mesmo estilo,
   ex. `pecas_suburbio.py`). Texturas do jogo partilhadas (cor no material, via `mats(P)`), nunca cópias pintadas.
2. GLB em `ferramentas/glb/<grupo>/`.
3. Um teste em `testes/` (copiar o estilo de `testes/biblioteca.js`) que troca o grupo **SÓ na página de teste** e mede contra
   o original: fotos antes/depois nos mesmos ângulos, chamadas de desenho, triângulos, memória, FPS com `GPU=1`.
4. **Limites para aceitar:** chamadas de desenho **não sobem**; triângulos **≤ +2%**; textura **≤ +3 MB**; FPS **não cai mais de 5%**.
   Se falhar um limite ou ficar com cara pior que o original nas fotos: escrever isso no relatório com **"FALHOU"** no título.
5. Relatório em `docs/relatorios/2026-11-<grupo>-opencode.md` (mesmas 6 partes do §5.2).
6. Commit (português) e `git push -u origin opencode/<grupo>` — **sem force, SEM merge, sem PR para a main**.
7. No fim, atualizar a tabela "Estado" abaixo (grupo feito / próximo) e incluir no commit.

**Proibido (todos os grupos):** mexer no jogo de verdade (`js/`, `index.html`, `css/`), simulação, economia, saves,
as 36 casas originais (`ferramentas/glb/favela/`), `CLAUDE.md`, `AGENTS.md`, apagar ficheiros, `git push --force`, merge.
Integrar no jogo só depois de o dono aprovar e autorizar por escrito.
Nunca abrir ficheiros/pastas chamados Senhas, senha ou metamask. Nada do projeto DAP.

### Estado
| # | Grupo | Estado |
|---|---|---|
| 1 | biblioteca-4-5-pisos | **feito (01/11/2026)** — branch `opencode/biblioteca-4-5-pisos`; ver `docs/relatorios/2026-11-biblioteca-4-5-pisos-opencode.md` |
| 2 | becos-escadaria | por fazer — **próximo** |
| 3 | suburbio-orla | por fazer |
| 4 | lojas-comercio | por fazer |
| 5 | servicos-industria | por fazer |
| 6 | monumentos | por fazer |
| 7 | veiculos-gente-rua | por fazer |
