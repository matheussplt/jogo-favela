# ▶️ PRÓXIMA SESSÃO — comece por aqui

> Arquivo de passagem de bastão (escrito na sessão 19 e atualizado na sessão 20, out/2026). Quem abrir uma sessão nova neste repositório:
> leia isto **inteiro** antes de mexer em qualquer coisa, depois o `CLAUDE.md` (regras do projeto e do dono).
> Quando uma etapa terminar, **atualize a seção 3 ("O que já está pronto") e a seção 1** com a nova situação.

## 1. Onde estamos (resumo para o dono, que tem TDAH: relembre isto em 3 linhas no começo da conversa)

- **Versão atual:** **v0.8.3 — evolução visual do 3D** (sessões 19–20): as 3 etapas do plano estão **feitas e testadas**
  (luz/atmosfera/pós; cidade e favelas até o horizonte + mata; câmera). Publicada no link do jogo (ver abaixo).
- **Próximo passo:** o dono testar no PC (Alta) e no celular (Baixa) e dizer o que achou; depois escolher a 0.8.4
  (sugestão: granito e vegetação tropical variada + casas de longe com formas variadas — ver seção 4).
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

## 4. Próximos passos (para escolher com o dono)

1. **Ouvir o dono** depois de ele testar a v0.8.3 no PC e no celular (velocidade na Baixa, se a mata nas áreas não compradas
   agrada, se a câmera nova incomoda). Ajustar o que ele pedir antes de qualquer coisa nova.
2. **Próximo maior salto visual (sugestão para a 0.8.4):** granito à mostra nos morros (como o Juramento), vegetação tropical
   variada (palmeiras, bananeiras, copas largas, não só "bolas") e casas de longe com 3–4 formas (laje com puxadinho, telhado,
   prédio com varanda) em vez de só caixas; ruas de longe menos em grade.
3. Se o celular ficar pesado: dividir a cidade/mata de longe em pedaços com "bola" própria (para o three não desenhar o que está
   atrás da câmera) ou baixar `cidade`/`floresta` da Baixa.
4. Pendências maiores fora do visual: separar núcleo da tela ("Dívida de acoplamento" no CLAUDE.md), afinar economia depois que o
   dono jogar, pessoas com braços/pernas, mototáxi subindo o morro.

## 5. Como trabalhar neste projeto (lembretes rápidos)

- Responder em **português**, curto, em passos, sem jargão; sempre lembrar versão / o que foi feito / próximo passo;
  fechar com **resumo em 3 linhas**. Ver "Sobre o dono do projeto" no `CLAUDE.md`.
- Testes: `testes/LEIA-ME.md` (rodar sempre dentro de `testes/saida/`, que não vai para o git).
- Fotos de referência do dono: pasta `referencias/` (01 = meta gráfica; 02 = Acari, muro do trem; 09–11 = favela colada,
  beco com Kombi; 04–08 = mapas/Street View do subúrbio).
- Commits terminam com as linhas de atribuição que o sistema pedir. Não abrir PR sem o dono pedir.
- Pendências maiores fora desta etapa: separar núcleo da tela ("Dívida de acoplamento" no CLAUDE.md), afinar economia
  depois que o dono jogar, pessoas com braços/pernas, mototáxi subindo o morro, granito à mostra no morro.
