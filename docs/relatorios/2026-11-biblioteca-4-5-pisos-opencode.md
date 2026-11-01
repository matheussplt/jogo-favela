# Biblioteca de casas de 4 e 5 pisos — OpenCode (01/11/2026)

Branch: `opencode/biblioteca-4-5-pisos` · Grupo 1 de `ferramentas/opencode/TAREFA_ATUAL.md` · PC: portátil do Matheus
(Windows, Blender 4.2.3 portátil, Chromium por software e com placa de vídeo).

> **Nota de método:** neste PC o agente não consegue *ver* imagens (as prévias `.png` foram geradas mas não abertas).
> No lugar do olho, a comparação foi medida: silhueta (render de recorte em fundo transparente, 320×320, e sobreposição
> com o tipo antigo mais parecido) e caixa envolvente (lote). Os números estão na parte 6.

## 1. Os 4 tipos novos

Todos são feitos com as peças de `pecas_casa.py`, cores das paletas do jogo, textura do jogo sem tinta (`mats(P)`),
frente para −Y, dentro do lote (−4,85 a +4,85 m) e com varandas (onde as há) até 1,2 m de fundo.

| Tipo | Pisos | O que o distingue (1 frase) | Triângulos | Materiais |
|---|---|---|---|---|
| `predio_aluguel` | 4 | 4 pisos iguais de casa de vila, com **escada externa de concreto em ziguezague** (patamar de meia-volta por andar, porta em cada patamar), 2 portões no térreo com marquise e janelas de grade. | 1.230 | 7 |
| `puxadinho_beco` | 4 | Corpo de 2 pisos e mais 2 que **avançam 3,8 m para o lado em balanço sobre o beco** (pilares finos), último piso de tijolo com telha de zinco e a laje do corpo baixo como terraço. | 430 | 8 |
| `torre_terraco` | 5 | 4 pisos fechados e o 5.º só em **meio piso** (metade de trás); o resto da laje é um terraço grande **coberto de fibrocimento** com churrasqueira, tanque e varal. | 570 | 8 |
| `duas_casas` | 5 | **Duas casas coladas**: uma baixa e larga de 3 pisos (laje virada em área coberta) e uma alta e estreita de 5 pisos recuada, com varandas de ferro nos 2 andares de cima e 2 caixas d'água. | 976 | 9 |

Limites: ≤ 1.500 triângulos e ≤ 10 materiais por casa — os quatro passam, com folga.

## 2. Ficheiros e funções tocados

- `ferramentas/blender/biblioteca_casas.py` (só acrescentar): funções `predio_aluguel`, `puxadinho_beco`,
  `torre_terraco`, `duas_casas`; 4 entradas novas em `TIPOS` (sementes 91, 97, 103, 109) e a lista "Tipos" do topo.
- `ferramentas/blender/pecas_casa.py` (só acrescentar): **uma** peça nova, `escada_lances` — escada de concreto em
  ziguezague com 2 faixas, patamar de meia-volta em cada ponta e corrimão de ferro (usada pelo `predio_aluguel`).
  Nada do que já existia foi alterado.
- `ferramentas/glb/biblioteca/` (4 ficheiros novos): `predio_aluguel.glb`, `puxadinho_beco.glb`, `torre_terraco.glb`,
  `duas_casas.glb`.
- `testes/biblioteca.js`: só a lista `BIB` (4 linhas novas, sem tocar no resto do teste).
- `docs/PLANO_DELL_OPENCODE_BLENDER.md` §9: 4 linhas novas na tabela de tipos.
- `ferramentas/opencode/TAREFA_ATUAL.md`: tabela "Estado".

## 3. Os antigos não mudaram (passo 4.1)

Saída do exportador (mesmas contagens de antes):

```
barraco_telha: 1 piso(s), 476 triângulos, 7 materiais
laje_pronta: 1 piso(s), 490 triângulos, 7 materiais
sobrado_estreito: 2 piso(s), 764 triângulos, 9 materiais
casa_em_L: 2 piso(s), 412 triângulos, 9 materiais
balanco: 3 piso(s), 738 triângulos, 8 materiais
torre_em_obra: 4 piso(s), 1360 triângulos, 8 materiais
escalonada: 5 piso(s), 736 triângulos, 9 materiais
casa-modelo base triângulos: 1482 materiais: 8        (casa_modelo.py)
```

Os 7 GLB antigos foram regerados no teste e **revertidos** (`git checkout --`): o conteúdo era byte-idêntico
(meshes, accessors, binário); só mudava o campo `asset.generator` do exportador (`v4.2.57` → `v4.2.70`, mesma versão do
Blender, outro build do addon). Para o diff ficar mínimo, ficaram como estavam.

## 4. Comparação no jogo

`node testes/biblioteca.js PREFIXO` — modo "Testar tudo", cidade de teste com os níveis espalhados de 0 a 5, qualidade
**baixa**, as 45 casas da favela trocadas pelos modelos da biblioteca (agora com 3 modelos nos 4 pisos e 3 nos 5).
Uma corrida **com placa de vídeo** (`GPU=1`, janela aberta) e uma **sem** (software), como manda o §6 desta máquina.

**Com placa de vídeo** (`log-gpu.txt`):

| Medida | Originais | Biblioteca | Variação | Limite |
|---|---|---|---|---|
| Chamadas de desenho — favela | 6.019 | 5.778 | −4,0% | não subir ✔ |
| Chamadas de desenho — morro | 11.498 | 11.139 | −3,1% | ✔ |
| Chamadas de desenho — cima | 6.438 | 6.185 | −3,9% | ✔ |
| Chamadas de desenho — perto | 2.488 | 2.383 | −4,2% | ✔ |
| Triângulos — favela | 3.053.947 | 3.069.067 | +0,5% | ≤ +2% ✔ |
| Triângulos — morro | 3.260.665 | 3.277.995 | +0,5% | ✔ |
| Triângulos — cima | 3.072.639 | 3.087.717 | +0,5% | ✔ |
| Triângulos — perto | 2.928.411 | 2.932.129 | +0,1% | ✔ |
| FPS (vista morro, 10 s) | 14,03 | 14,00 | −0,2% | ≥ −5% ✔ |
| Textura na placa | 20,3 MB | 21,8 MB | +1,5 MB | ≤ +3 MB ✔ |
| Malha das casas na placa | 35,5 MB | 37,4 MB | +1,9 MB | — |
| Malha total na placa | 45,2 MB | 47,2 MB | +2,0 MB | — |
| Geometrias / texturas no renderer | 10.419 / 130 | 10.871 / 140 | +452 / +10 | — |
| Memória do JavaScript | 115 MB | 134 MB | +19 MB (parte é do teste, que guarda os GLB em texto) | — |
| `erros` | — | — | — | `[]` ✔ |

**Sem placa (software)** (`log-semgpu.txt`) — serve só para comparar com o §9:

| Medida | Originais | Biblioteca | Variação |
|---|---|---|---|
| Chamadas — favela / morro / cima / perto | 6.038 / 11.443 / 6.438 / 2.479 | 5.799 / 11.084 / 6.185 / 2.372 | −4,0% / −3,1% / −3,9% / −4,3% |
| Triângulos — favela / morro / cima / perto | 3.055.221 / 3.258.909 / 3.072.237 / 2.928.295 | 3.071.393 / 3.276.239 / 3.087.315 / 2.931.861 | +0,5% / +0,5% / +0,5% / +0,1% |
| FPS | 0,84 | 0,10 | −88% (**não vale**: software nesta máquina, 0,1–1 fps) |
| Textura / malha das casas | 20,3 MB / 35,5 MB | 21,8 MB / 37,4 MB | +1,5 MB / +1,9 MB |
| `erros` | — | — | `[]` |

**Leitura:** com placa de vídeo, **todos os limites passam** — desenha 3–4% menos chamadas, +0,5% triângulos, +1,5 MB de
textura e o FPS fica igual (−0,2%). A diferença é pequena de propósito: o peso da favela são as casas dos becos
(`escadaria3d`), que não mudaram; o que muda é a variedade (3 modelos em vez de 1 em cada nível de 4 e 5 pisos).

## 5. Fotos

Tudo em `testes/saida/biblioteca/` (não vai para o git).

- **Prévias dos modelos** (Blender, 900×900): `barraco_telha.png`, `laje_pronta.png`, `sobrado_estreito.png`,
  `casa_em_L.png`, `balanco.png`, `torre_em_obra.png`, `escalonada.png`, **`predio_aluguel.png`, `puxadinho_beco.png`,
  `torre_terraco.png`, `duas_casas.png`**.
- **No jogo, antes (originais):** `portatil-originais-favela.png`, `-morro.png`, `-cima.png`, `-perto.png`
  (modo software) e `portatilgpu-originais-*.png` (placa de vídeo).
- **No jogo, depois (biblioteca com os 4 tipos novos):** `portatil-biblioteca-favela.png`, `-morro.png`, `-cima.png`,
  `-perto.png` e `portatilgpu-biblioteca-*.png`.
- Saídas em texto: `log-semgpu.txt`, `log-gpu.txt`.

## 6. O que não deu, ficou em dúvida ou não foi testado

1. **Não vi as imagens.** Este agente não tem visão de imagens: as prévias e as fotos foram geradas mas não abertas.
   Para não ficar só na fé, a comparação foi medida em imagens de recorte (fundo transparente, 320×320) contra o tipo antigo
   mais parecido — sobreposição da silhueta (IoU) e caixa envolvente:

   | Tipo novo | Mais parecido (antigo) | IoU da silhueta |
   |---|---|---|
   | predio_aluguel | torre_terraco | 0,769 |
   | puxadinho_beco | escalonada | 0,693 |
   | torre_terraco | escalonada | **0,880** |
   | duas_casas | escalonada | 0,802 |
   | (referência entre antigos) casa_em_L × sobrado_estreito | — | 0,879 |

   Ou seja: três ficam claramente abaixo do par antigo mais parecido (0,879); o `torre_terraco` empata (0,880).
   Ele difere no resto (meio piso + terraço coberto, aberturas, cobertura), mas **de silhueta ainda lembra a `escalonada`**:
   quem decide é o olho do dono, nas fotos.
2. **FPS:** o §5.2 pede 2 corridas com GPU (média); o §6 desta máquina manda correr UMA vez (o portátil é lento).
   Foi uma corrida com placa (14,03 → 14,00 fps, −0,2%) e uma sem. No modo software o FPS desta máquina não serve de
   medida (0,84 → 0,10 fps, 1 fotograma a cada 10 s); já estava escrito no §9 que sem placa o número varia ±50% entre corridas.
3. **Playwright/Chromium não estavam instalados** neste PC como dizia o §6: o módulo está em `node_modules/`, mas os
   binários não. Foram descarregados com `npx playwright install chromium` (fora do repositório). Além disso, o portátil
   é lento e o clique em "Testar tudo" estourava o limite de 30 s do Playwright; o teste foi corrido com um envelope
   (`PLAYWRIGHT=<ficheiro temporário>`) que só aumenta os tempos-limite — **o `testes/biblioteca.js` não foi tocado**
   além da lista `BIB`.
4. **`asset.generator`:** regerar os 7 GLB antigos com o Blender deste PC muda só o campo `asset.generator`
   (`v4.2.57` → `v4.2.70`). Reverti-os para o diff ficar pequeno.
5. **Não testado (proibido nesta tarefa):** carregar estes GLB no jogo de verdade, janelas acesas de noite, celular.
6. **Amostra da cidade de teste:** com 3 modelos por nível, a escolha é sorteada pela semente de cada casa. Das 45 casas
   trocadas, saíram 4 de 4 pisos (`torre_em_obra` 2, `predio_aluguel` 1, `puxadinho_beco` 1) e 6 de 5 pisos
   (`duas_casas` 4, `torre_terraco` 1, `escalonada` 1). É pouco para julgar variedade nas fotos; o peso real na favela
   depende de como o jogo for integrar depois.
