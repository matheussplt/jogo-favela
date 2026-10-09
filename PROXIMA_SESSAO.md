# ▶️ PRÓXIMA SESSÃO — comece por aqui

> Arquivo de passagem de bastão (escrito no fim da sessão 19, out/2026). Quem abrir uma sessão nova neste repositório:
> leia isto **inteiro** antes de mexer em qualquer coisa, depois o `CLAUDE.md` (regras do projeto e do dono).
> Quando esta etapa terminar, **apague a seção "Trabalho em andamento"** e escreva a nova situação aqui.

## 1. Onde estamos (resumo para o dono, que tem TDAH: relembre isto em 3 linhas no começo da conversa)

- **Versão estável e publicada:** **v0.8.2** (clubes do Rio, subúrbio vivo, carros novos). É a que está no link do jogo.
- **Em andamento:** a **"grande evolução visual do 3D"** (pedido da sessão 19). Etapa 1 começada e **ainda não conferida**.
- **Ramo de trabalho:** `claude/modest-maxwell-cpqpep` (sempre desenvolver e dar push nele).
- **Link do jogo (Artifact):** https://claude.ai/artifact/FimikBjEQZRGjsMAkam87U — numa sessão nova, para atualizar o
  MESMO link: `Artifact action:"read"` nesse url e depois publicar com `url` + `file_path: dist/morro-acima.html`
  (gerado por `python3 testes/publicar.py`). Publicar sem `url` cria um link novo (não queremos).

## 2. O pedido do dono (sessão 19) — resumo fiel

O dono mandou **`referencias/01-META-GRAFICA-print-cities-skylines-juramento-vila-da-penha.jpg`** (abra e olhe!) como
referência de **QUALIDADE VISUAL** (não de interface nem de gameplay): cidade brasileira densíssima até o horizonte,
morros com favela (Juramento, Serrinha), Vila da Penha com a estação e o trem, vegetação tropical, relevo,
Cristo e a baía ao fundo, luz de fim de tarde cinematográfica, haze/atmosfera aumentando com a distância,
materiais com sujeira e variação, câmera alta de city-builder. Critério de sucesso dele:
**"abrir o 3D e sentir que é um city-builder 3D de verdade, não um protótipo web com objetos 3D".**

Regras que ele deu (obrigatórias):
- **Não mexer** em simulação, economia, população, saves, progressão nem no modo clássico 2D. O 3D só LÊ o estado.
- Continuar em **three.js/WebGL** (não migrar de engine). Pode usar técnicas/bibliotecas extras se precisar.
- **Nada de imagem de fundo** fingindo a cidade: tudo renderizado de verdade.
- Funcionar em desktop, navegador **e celular** → **presets de qualidade** (Baixa/Média/Alta/Ultra), instancing, LOD.
- Priorizar por impacto: **P0** muda a cara do jogo → P1 realismo → P2 polimento → P3 detalhe.
- Depois de cada grande etapa: rodar os testes e confirmar 2D, 3D, celular e saves antigos funcionando.
- No fim: mostrar **o que mudou, técnicas usadas, limitações e o próximo maior salto visual**.

Diagnóstico feito (os maiores gargalos, em ordem):
1. **P0 Horizonte vazio:** depois dos arredores só há um terreno pintado (`criarPaisagemLonge3d`) e névoa. Falta a cidade
   gigante continuando até as montanhas.
2. **P0 Luz de protótipo:** sem luz ambiente do céu (environment map), sem sombra de contato (AO), névoa linear.
3. **P0 Morros pelados:** serra e mata são chão verde liso (sem floresta).
4. **P0 Áreas não compradas** (x ou y ≥ 36) aparecem como um gramado vazio enorme.
5. **P1** céu sem nuvens, câmera não mostra horizonte, sem montanhas distantes. **P2** presets de qualidade.

## 3. Trabalho em andamento (o que JÁ foi feito — commits `4e2536e` e o seguinte)

Arquivo novo **`js/visual3d.js`** (carregado depois de `modelos3d.js` no `index.html`). Contém:
- `QUALIDADES` (baixa/media/alta/ultra: pixel ratio, tamanho da sombra, pós on/off, amostras de SSAO, MSAA, densidade
  `cidade` e `floresta` — essas duas AINDA NÃO são usadas por nada), `iniciarVisual3d`, `aplicarQualidade3d`,
  `proximaQualidade3d`. Escolha guardada em `localStorage['morro-acima-qualidade']`; celular começa em Baixa.
  Botão **⚙️** na barra de cima (`#btn-qualidade`, `#txt-qualidade`, ligado em `interface.js`; texto inicial em `main.js`).
- `trocarNevoa3d`: substitui `THREE.ShaderChunk.fog_fragment` por névoa exponencial (`fogNear`/`fogFar` viram início/escala).
  `atualizarAtmosfera3d` (chamada no fim de `atualizarLuz3d`) põe near = dist×0,45 e far = dist×4,2+120.
- `trocarCeu3d`: céu novo (esfera 900) com nuvens (fbm), brilho do sol; abaixo do horizonte = cor da névoa.
- `criarMontanhasLonge3d`: 2 anéis de montanhas (raio 330 e 470) sem névoa, cor misturada com a névoa a cada quadro.
- `atualizarAmbiente3d`: **environment map** (PMREM) gerado de um céu simples a cada hora do jogo → `cena.environment`;
  a luz hemisférica é multiplicada por 0,55 (já que o ambiente ilumina).
- **Pós-processamento** (`criarPos3d`, `redimensionarPos3d`, `renderizarCena3d`): render num `WebGLRenderTarget`
  HalfFloat (+MSAA no WebGL2, + `DepthTexture`) e um quad com: SSAO só com profundidade, ACES + exposição (o three NÃO
  aplica tone mapping/sRGB quando desenha em render target, então o filtro faz isso), correção de cor de cinema e vinheta.
  Com o pós ligado, a vinheta 2D de `luzDeCinema3d` é pulada. `desenharCena3d` chama `renderizarCena3d()`.
- Câmera: `g3.cam.far = 1000`.

**NADA disso foi conferido visualmente ainda** (só que o jogo abre sem erros). Pontos para conferir primeiro:
- Rodar `QUALIDADE=media node testes/ref.js m` e `QUALIDADE=baixa node testes/ref.js b` (dentro de `testes/saida/`) e
  comparar com `referencias/01-...jpg`. Brilho geral (ambiente + hemi 0,55 + ACES) pode ter ficado claro/escuro demais.
- **SSAO com MSAA + DepthTexture** no r149: confirmar que a profundidade chega (se a imagem ficar preta/estranha em Alta,
  usar MSAA 0 quando `ssao > 0`, ou desenhar a profundidade num passo separado).
- **Na máquina de teste (sem placa de vídeo) Alta/Ultra com a cidade cheia são lentíssimas** (o screenshot estourou 30 s).
  Use `QUALIDADE=media` ou `baixa` nos testes; o `testes/ref.js` já aceita isso e espera até 180 s.
- Primeiro teste (fim da sessão 19): em **Baixa** a foto `ref` saiu igual à v0.8.2 (ok). Em **Média** a foto saiu com o
  morro e o subúrbio ainda SEM casas e a câmera fora do lugar — o quadro está tão lento na máquina de teste que a foto
  pegou a cena antes de montar. Antes de concluir que é bug: aumentar as esperas do `testes/ref.js` (waitForTimeout)
  ou medir quantos ms leva cada quadro em Média; se for o pós/SSAO pesado, otimizar (SSAO em meia resolução etc.).
  A luz em Média já parecia mais quente e com sombra mais bonita no morro.
- **ATENÇÃO — testes do 3D ficaram lentos depois do visual3d.js:** mesmo em Baixa, cada `page.screenshot` levou ~30 s
  no `testes/c3d.js` (antes o teste todo levava ~1 min) e chegou a estourar o tempo padrão de 30 s do Playwright — confirmado: o `c3d.js` falha na foto da
  "vista cinema" (linha ~39: `camera.zoom = 0.9`, câmera longe, olhando o horizonte), ou seja, piora com a câmera afastada.
  Medido dentro da página, um quadro em Baixa leva só ~41 ms (céu 4 ms, montanhas ~0, PMREM 74 ms por hora de jogo),
  então a lentidão é em outro lugar — suspeitas: o PMREM sendo refeito toda hora quando o teste muda `estado.hora`,
  o céu de 900 de raio com `cam.far = 1000`, ou a primeira compilação dos shaders novos. **Primeiro passo da próxima
  sessão: achar e resolver isso** (comparar com `git checkout 3a28fae -- js/` num worktree), depois rodar
  `bash testes/rodar-todos.sh` e conferir que tudo passa como antes (valores esperados em `testes/LEIA-ME.md`).
- Medir com `testes/perfcheia.js` e comparar com o v0.8.2 (`git worktree add /tmp/velho 3a28fae`).

## 4. Plano das próximas etapas (em ordem)

**Etapa 1 — terminar** (atmosfera/luz/pós): conferir e afinar o que está acima. Testes completos. Commit.

**Etapa 2 — escala e horizonte (P0, o maior salto):** tudo em `visual3d.js`, só desenho:
- `montarCidadeLonge3d(densidade)`: pontos numa grade (passo ~1,6) de ~140 unidades em volta do mapa, fora do mapa
  e dos arredores (x,z fora de [−R3−1, N+1]); altura de `alturaLonge(x,z)` (desenho3d.js; < −0,5 = mar, pular).
  Plano (h < 0,7) → subúrbio: caixas 0,9–1,4 de lado, 0,4–1,6 de altura (algumas torres), telhado 4 águas em ~30%.
  Encosta (0,7 < h < 9) com "mancha" de ruído → **favela** colada (caixas 0,5–0,8, seguindo a encosta).
  Resto → floresta. Densidade cai com a distância. Tudo `InstancedMesh` (`frustumCulled = false`!) com cor por cópia.
  **Janelas sem UV:** `material.onBeforeCompile` trocando `#include <uv_vertex>` por UV calculada da posição no mundo
  (`modelMatrix * instanceMatrix * vec4(position,1)`: u = (x+z)×1,2, v = y×3,3; no telhado, um ponto liso da textura)
  e `emissiveMap` com janelas acesas → a cidade ao longe acende de noite (somar o material em `g3.matNoite`).
  Caixas d'água azuis só nas mais perto (d < 100). Refazer quando a qualidade mudar (`g3.cidadeLongeChave`).
  Pode acrescentar morros em `alturaLonge` (lista `picos`) perto do mapa para ter mais "Serrinhas" com favela.
- `montarFloresta3d()`: mata atlântica instanciada (copas icosaedro de 2–3 formas/tons, escala e giro variados;
  detalhe 1 perto, 0 longe; palmeiras nas partes baixas) em: quadrados `mata` do morro, serra dos arredores sem
  `enfeite`, encostas de `alturaLonge` sem favela e **quadrados de áreas ainda não compradas** (natureza, como no
  Cities). Chave de refazer = `JSON(estado.areas) + qualidade` (NÃO pôr dentro de `montarMato3d`, que roda a cada obra).
- Talvez também: tirar a escuridão 2D das áreas fechadas no 3D e mostrar só a borda tracejada.

**Etapa 3 — câmera e acabamento:** curva da inclinação em `atualizarCamera3d` (hoje `11 + f*42`; algo como `10 + f*34`
deixa ver o horizonte de longe), deixar R/F inclinar mais para baixo (`inclinacaoExtra` mín. −25, incl ≥ 6°),
água da baía refletindo o céu (o environment map ajuda), testes completos (`bash testes/rodar-todos.sh`),
CLAUDE.md + README (versão **v0.9**? — combinar com o dono; o roadmap chama a chuva de 0.9), `index.html` (versão),
commit/push, `python3 testes/publicar.py` e republicar o MESMO link.

## 5. Como trabalhar neste projeto (lembretes rápidos)

- Responder em **português**, curto, em passos, sem jargão; sempre lembrar versão / o que foi feito / próximo passo;
  fechar com **resumo em 3 linhas**. Ver "Sobre o dono do projeto" no `CLAUDE.md`.
- Testes: `testes/LEIA-ME.md` (rodar sempre dentro de `testes/saida/`, que não vai para o git).
- Fotos de referência do dono: pasta `referencias/` (01 = meta gráfica; 02 = Acari, muro do trem; 09–11 = favela colada,
  beco com Kombi; 04–08 = mapas/Street View do subúrbio).
- Commits terminam com as linhas de atribuição que o sistema pedir. Não abrir PR sem o dono pedir.
- Pendências maiores fora desta etapa: separar núcleo da tela ("Dívida de acoplamento" no CLAUDE.md), afinar economia
  depois que o dono jogar, pessoas com braços/pernas, mototáxi subindo o morro, granito à mostra no morro.
