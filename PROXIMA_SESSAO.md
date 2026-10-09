# ▶️ PRÓXIMA SESSÃO — comece por aqui

> Arquivo de passagem de bastão (escrito na sessão 19 e atualizado na sessão 20, out/2026). Quem abrir uma sessão nova neste repositório:
> leia isto **inteiro** antes de mexer em qualquer coisa, depois o `CLAUDE.md` (regras do projeto e do dono).
> Quando uma etapa terminar, **atualize a seção 3 ("O que já está pronto") e a seção 1** com a nova situação.

## 1. Onde estamos (resumo para o dono, que tem TDAH: relembre isto em 3 linhas no começo da conversa)

- **Versão estável e publicada:** **v0.8.2** (clubes do Rio, subúrbio vivo, carros novos). É a que está no link do jogo.
- **Em andamento:** a **"grande evolução visual do 3D"** (pedido da sessão 19). **Etapa 1 (luz/atmosfera/pós) TERMINADA
  e conferida na sessão 20.** **Etapa 2 (cidade até o horizonte + mata) FEITA na sessão 20** (commit "WIP ... etapa 2"):
  falta só conferir as fotos finais e rodar todos os testes. Depois: Etapa 3 (câmera + publicar) — ver seção 4.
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

## 3. O que já está pronto (Etapa 1 — sessões 19 e 20)

Arquivo **`js/visual3d.js`** (carregado depois de `modelos3d.js` no `index.html`). Contém:
- `QUALIDADES` (baixa/media/alta/ultra: pixel ratio, sombra, **`ambiente`** (luz do céu), pós on/off, amostras de SSAO,
  MSAA, densidade `cidade` e `floresta` — essas duas AINDA NÃO são usadas: são para a Etapa 2). Escolha guardada em
  `localStorage['morro-acima-qualidade']`; celular começa em Baixa, PC em Alta. Botão **⚙️** na barra de cima.
- `trocarNevoa3d`: névoa exponencial (`fogNear`/`fogFar` viram início/escala). `atualizarAtmosfera3d` (fim de `atualizarLuz3d`).
- `trocarCeu3d`: céu com nuvens (fbm) e brilho do sol. `criarMontanhasLonge3d`: 2 anéis de montanhas (raio 330 e 470).
- `atualizarAmbiente3d`: **luz do céu** (environment map PMREM, refeito a cada hora do jogo), **só de Média para cima**.
- **Pós-processamento** (Média+): `criarPos3d` → ACES + exposição, cor de cinema, vinheta. **SSAO** (Alta/Ultra) em
  `criarSsao3d`: passo separado em meia resolução, com normal tirada da profundidade e espiral 4x4; o filtro final alisa
  com 4x4 vizinhos que estão na mesma distância. `apagarPos3d` limpa tudo ao trocar a qualidade.

**Sessão 20 (o que foi conferido e corrigido):**
- **Lentidão dos testes resolvida:** a culpada era a **luz do céu (environment map)** — dobrava o custo de cada pixel
  (1,2 s → 2,2 s por quadro na máquina sem placa de vídeo). Agora fica **desligada na Baixa** (celular e testes) →
  Baixa voltou à velocidade da v0.8.2. O `c3d.js` passa de novo (80/0) em Baixa e Média.
- **Afinação da luz** comparando fotos com a referência (ela é bem mais escura e contrastada; o 3D antigo era claro e
  lavado = cara de protótipo). Valores no topo da seção "Pós-processamento" do `visual3d.js`:
  `POS_EXPOSICAO 0,8`, `POS_CONTRASTE 1,3` (contraste "proporcional", em potência, que some de noite),
  `POS_SATURACAO 0,95`, `POS_CALOR 0,35`, `NEVOA2D_COM_POS 0,4` (a névoa dourada 2D de `luzDeCinema3d` fica fraquinha
  com o pós), `AMBIENTE_FORCA 0,65`, `HEMI_COM_AMBIENTE 0,42` (só de dia; de noite o hemisfério fica inteiro), `SSAO_FORCA 1`.
- **SSAO refeito** (o antigo tinha granulado e escurecia telhados retos por engano).
- **Bug antigo corrigido:** `g3.luz || 1` tratava a noite fechada (luz 0, das 19h30 às 5h) como dia → **janelas e postes
  apagavam no meio da noite** (`modelos3d.js`), gente nas escadarias e o filtro de cinema também erravam. Agora `!= null`.
- A Baixa continua com a cara da v0.8.2 (de propósito: celular). Média/Alta/Ultra têm a luz nova.
- Scripts de medição usados (podem ser refeitos): medir o quadro real com `gl.readPixels` depois de `desenharCena3d`
  (o tempo do JavaScript sozinho engana: a placa trabalha depois); fotos só do 3D com `renderer.domElement.toDataURL()`
  logo depois de `renderizarCena3d()`.

## 4. Plano das próximas etapas (em ordem)

**Etapa 1 — ✅ feita** (sessão 20): conferida, afinada, testes completos, commit.

**Etapa 2 — FEITA na sessão 20 (falta conferir/testar).** O que ficou no `visual3d.js` (seções 4 e 5):
`celulasLonge3d` (grade de células 1,6 sobre `alturaLonge`, fora do mapa+arredores até `alcanceLonge3d()` = 30 + 120 × `cidade`:
plano → 'suburbio'/'rua' (rua a cada 5 células), encosta com `pesoFavelaLonge` > 0,3 → 'favela', resto → 'mata', h > 17 → 'pedra');
`montarCidadeLonge3d` (caixa sem fundo em 2 grupos parede/teto `caixaLongeGeo`, parede com UV pela posição no mundo
`matParedeLonge3d` + janelas de noite, teto `matTetoLonge3d`; telhado 4 águas; caixas d'água só perto na Baixa; prédios da baía
de `criarPaisagemLonge3d` viram prédios com janela); `montarMataLonge3d` (copas grandes que se encostam; menos e maiores na Baixa;
árvores nos vazios da favela) e `montarMataPerto3d` (no mapa: densa nas áreas não compradas, rala nas áreas novas compradas e vazias;
chave = qualidade + áreas + `g3.versaoMapa`). `bordaDasAreas3d` (desenho3d.js): borda tracejada; véu da área fechada 0,14.
`NEVOA_FRIA` 0,35 (névoa de longe azulada). Plano original abaixo (para referência):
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
