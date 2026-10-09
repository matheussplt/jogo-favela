# ▶️ PRÓXIMA SESSÃO — comece por aqui

> Arquivo de passagem de bastão (escrito na sessão 19 e atualizado na sessão 20, out/2026). Quem abrir uma sessão nova neste repositório:
> leia isto **inteiro** antes de mexer em qualquer coisa, depois o `CLAUDE.md` (regras do projeto e do dono).
> Quando uma etapa terminar, **atualize a seção 3 ("O que já está pronto") e a seção 1** com a nova situação.

## 1. Onde estamos (resumo para o dono, que tem TDAH: relembre isto em 3 linhas no começo da conversa)

- **Versão atual:** **v0.8.6** (sessão 22): **modo "🧪 Testar tudo"** (cidade pronta e equilibrada, tudo liberado, R$ 1 milhão —
  pedido do dono para testar tudo de início; a progressão normal continua no "▶️ Jogar"), prédios que estavam no mar saíram
  (a outra margem da baía virou terra), chão sem "xadrez", capim, granito e bananeiras no morro, prédios coloridos, mata de longe
  arredondada. Antes, na sessão 21: v0.8.4 (morro = favela, não subúrbio) e v0.8.5 (favela estilo Santa Marta).
- **Ordem do dono (sessão 22):** 1º continuar lapidando os gráficos; 2º **mar e praia**. **Maracanã e Cristo** vão virar
  **monumentos construíveis** (como os "landmarks" do Cities: Skylines). Meta final: `referencias/12-META-FINAL-...jpg`.
- **v0.8.6 APROVADA pelo dono (fim da sessão 22)**, com **2 erros óbvios para corrigir PRIMEIRO** (seção 4, item 0).
- **Próximo passo:** corrigir os 2 erros (v0.8.7), depois seguir a ordem do dono: lapidar gráficos → mar e praia → monumentos.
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

## 3. O que foi feito (v0.8.3 — sessões 19 e 20)

Tudo em **`js/visual3d.js`** (só desenho; o 3D só LÊ o estado) + ganchos pequenos em `desenho3d.js`. Detalhes técnicos no
`CLAUDE.md` (notas "Sessão 19" e "Sessão 20" das Regras técnicas). Resumo:
- **Etapa 1 — luz/atmosfera/pós:** `QUALIDADES` (⚙️ Baixa/Média/Alta/Ultra), névoa exponencial (`trocarNevoa3d`) puxada para
  cinza-azulado ao longe (`NEVOA_FRIA`), céu com nuvens, montanhas no horizonte, luz do céu (environment map, só Média+:
  dobrava o custo na Baixa), filtro de cinema (ACES, contraste em potência que some de noite, vinheta), SSAO em meia resolução
  (Alta/Ultra). Valores afinados comparando fotos com a referência (constantes `POS_*`, `AMBIENTE_FORCA`...).
- **Etapa 2 — escala e horizonte:** `celulasLonge3d` + `montarCidadeLonge3d` (subúrbio, torres e favela colada até as montanhas,
  janelas acesas de noite, prédios da baía com janela), `montarMataLonge3d` (mata nos morros), `montarMataPerto3d` (mata nas áreas
  não compradas e rala nas áreas novas vazias; some onde se constrói), `bordaDasAreas3d` (borda tracejada).
- **Etapa 3 — câmera:** inclinação `10 + f × 34` (deita mais de longe), R/F de −25 a +25 (F várias vezes = vista do horizonte).
- **Bug antigo corrigido:** `g3.luz || 1` → janelas e postes apagavam na noite fechada. Regra: usar `g3.luz != null ? g3.luz : 1`.
- Testes: todos passam (`bash testes/rodar-todos.sh`). Na máquina de teste (sem placa de vídeo) a Baixa ficou ~10–30% mais
  lenta por quadro com a cidade ao longe; Alta/Ultra só dá para avaliar num PC de verdade.

## 4. Próximos passos (ordem do dono, sessão 22)

0. **⚠️ CORRIGIR PRIMEIRO (pedido do dono ao aprovar a v0.8.6, prints `referencias/13-...png` e `14-...png`):**
   - **(a) A água do canal não passa por baixo da rua.** Hoje o quadrado da rua sobre o canal (`t.ponte`, tipo 'rua' — e também o
     trilho sobre o canal, tipo 'trilho' com `ponte`) é chão maciço na altura 0 com muro de arrimo dos lados que dão para o canal
     (h = −1): a água "bate" na rua. Fazer em `montarTerreno3d` (desenho3d.js): para `t.ponte`, o chão vai na altura do fundo do
     canal (−1 × ALT, a água é o plano do mar a −0,15 por cima) e **sem paredes nos lados do canal**; por cima, uma **laje fina de
     concreto** na altura da rua (≈ 0,06 de espessura, com a face de lado visível) onde a "pele" da rua/trilho é desenhada
     (hoje `y0 = k[0] + 0,012` — usar a altura da laje). **NADA de ponte elaborada** (dono: "é o subúrbio do RJ"): no máximo
     **corrimão azul** de cano dos dois lados da laje, ao longo da rua (como a ponte da **Rua Oliveira Belo, na Vila da Penha**):
     2 canos horizontais azuis + montantes finos, ~0,12 de altura. Conferir trânsito, clique (`tileNaTela3d`) e o desenho 2D (não mexer).
   - **(b) A passarela da estação não se liga a nada.** Em `modelos3d.js` (~linha 982, case da `estacao`): a torre da escada do
     outro lado fica em `zz = 0,4 + comp − 0,45` = 2,35 → em cima do 2º trilho, e o tabuleiro termina no ar sobre a avenida.
     A estação fica encostada nos 2 trilhos (y = 25 e 26): a torre de lá tem de ficar **depois dos dois trilhos** (≈ 2,75 do
     centro da estação, na calçada do outro lado), com o tabuleiro indo de uma torre à outra (comprimento ≈ 2,5) e **uma escada
     descendo até a calçada** (degraus, como em Madureira). A torre de cá liga na plataforma/cobertura da estação. Se do outro lado
     for rua (a Avenida Beira-Trem é y = 27), a escada desce na calçada, sem bloquear a rua. Simples, concreto + cobertura azul.
   - Depois: testes (`bash testes/rodar-todos.sh`), fotos de perto das duas coisas (canal x = 30 cruzando ruas; estação), v0.8.7,
     commit, publicar no MESMO link.
1. **Ouvir o dono** depois de ele testar a v0.8.7 (o botão 🧪 Testar tudo mostra tudo de uma vez).
2. **Continuar lapidando os gráficos** (prioridade do dono): casas de longe com 3–4 formas em vez de só caixas; mata de longe mais
   densa e contínua; gente e Kombi no beco; escadarias tortas com corrimão; varandinhas com grade.
3. **Mar e praia de verdade** (2ª escolha): água com ondas e cor de praia, areia com gente e barracas, calçadão, lanchas e navios
   (meta: print de Copacabana na referência 12). Hoje o mar é um plano com textura (`criarMar3d`).
4. **Monumentos construíveis** (decisão do dono): **Maracanã** e **Cristo Redentor** como "landmarks" do Cities — únicos, caros,
   liberados por população, com bônus grande de beleza/valor do terreno num raio. Mecânica nova no núcleo (`OBRAS`) + modelo 3D.
5. Depois: interface estilo Cities (minimapa, painel de serviços), geografia fiel (Copacabana, Centro), separar núcleo da tela.

## 5. Como trabalhar neste projeto (lembretes rápidos)

- Responder em **português**, curto, em passos, sem jargão; sempre lembrar versão / o que foi feito / próximo passo;
  fechar com **resumo em 3 linhas**. Ver "Sobre o dono do projeto" no `CLAUDE.md`.
- Testes: `testes/LEIA-ME.md` (rodar sempre dentro de `testes/saida/`, que não vai para o git).
- Fotos de referência do dono: pasta `referencias/` (01 = meta gráfica; 02 = Acari, muro do trem; 09–11 = favela colada,
  beco com Kombi; 04–08 = mapas/Street View do subúrbio).
- Commits terminam com as linhas de atribuição que o sistema pedir. Não abrir PR sem o dono pedir.
- Pendências maiores fora desta etapa: separar núcleo da tela ("Dívida de acoplamento" no CLAUDE.md), afinar economia
  depois que o dono jogar, pessoas com braços/pernas, mototáxi subindo o morro, granito à mostra no morro.
