# TAREFA ATUAL DO OPENCODE — biblioteca de casas: 4 e 5 pisos

> **Estado em 04/11/2026:** tarefa histórica, não iniciar automaticamente. A preparação atual é [`../../docs/ORQUESTRACAO_AGENTES.md`](../../docs/ORQUESTRACAO_AGENTES.md). O coordenador escolhe uma tarefa explicitamente e confirma capacidades antes de a delegar. O adaptador Nemotron inicial só recebe texto e não tem ferramentas para executar este guião Blender.

> Escrita pelo Claude em 01/11/2026, a pedido do dono. **OpenCode: faz SÓ o que está aqui, pela ordem.**
> Se algo não bater certo (comando falha, ficheiro não existe), **para e escreve isso no relatório**: não inventes outro caminho.
> Fala português nos ficheiros e comentários (como o resto do repositório).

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
3. Depois disto **parar**. O Claude revê, mostra ao dono, e só o dono decide o passo seguinte.

## Depois desta (NÃO fazer agora — só para saberes o que vem)
- Janelas acesas de noite nas casas GLB (o jogo usa a textura `favelaNoite`).
- Integrar no jogo de verdade (carregar os GLB no `dist/`), **só com autorização do dono**.
