# ▶️ PRÓXIMA SESSÃO — comece por aqui

> Arquivo de passagem de bastão (escrito na sessão 19 e atualizado na sessão 20, out/2026). Quem abrir uma sessão nova neste repositório:
> leia isto **inteiro** antes de mexer em qualquer coisa, depois o `CLAUDE.md` (regras do projeto e do dono).
> Quando uma etapa terminar, **atualize a seção 3 ("O que já está pronto") e a seção 1** com a nova situação.

## 1. Onde estamos (resumo para o dono, que tem TDAH: relembre isto em 3 linhas no começo da conversa)

- **Versão atual:** **v0.8.7** (sessão 23): a água do canal passa por **baixo** das ruas e do trem (laje fina + corrimão azul
  de cano, estilo Rua Oliveira Belo) e a **passarela da estação** atravessa os 2 trilhos e desce de escada na calçada do outro
  lado. Antes: v0.8.6 (modo "🧪 Testar tudo", gráficos lapidados) — aprovada pelo dono.
- **Direção de arte (nova regra do dono, sessão 23):** seção "Direção de arte" no topo do `CLAUDE.md` — foto REAL antes de
  modelar, catálogo `referencias/CATALOGO.md`, fotos antes/depois nos mesmos ângulos, nada de escadaria maciça / casa-caixa.
  A meta final (`referencias/12`) é imagem de IA: serve para composição, arquitetura se confere em foto real.
- **Ordem do dono:** 1º continuar lapidando os gráficos; 2º **mar e praia**; **Maracanã e Cristo** = monumentos construíveis.
- **Próximo passo:** ouvir o dono sobre a v0.8.7; depois lapidar gráficos seguindo o ciclo da direção de arte (seção 4).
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

0. ~~Corrigir canal sob a rua e passarela da estação~~ — **feito na v0.8.7** (sessão 23). Fotos: `node testes/ponte.js`.
1. **Ouvir o dono** depois de ele testar a v0.8.7 (o botão 🧪 Testar tudo mostra tudo de uma vez).
2. **Continuar lapidando os gráficos** (prioridade do dono), **sempre pelo ciclo da "Direção de arte" do CLAUDE.md**
   (pesquisar fotos reais → anotar no catálogo → mudar → fotos antes/depois → comparar): casas de longe com 3–4 formas em vez de só caixas; mata de longe mais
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
