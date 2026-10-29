# ▶️ PRÓXIMA SESSÃO — diário da sessão 23 (histórico)

> **Ponto de entrada atual:** [`README.md`](README.md) → [`docs/HANDOFF_CODEX.md`](docs/HANDOFF_CODEX.md) → [`AGENTS.md`](AGENTS.md).
> Este arquivo continua valendo como diário dos ciclos de arte; a seção de branch abaixo foi substituída pelas regras do `AGENTS.md`.

> Arquivo de passagem de bastão (escrito na sessão 19 e atualizado na sessão 20, out/2026). Quem abrir uma sessão nova neste repositório:
> leia isto **inteiro** antes de mexer em qualquer coisa, depois o `CLAUDE.md` (regras do projeto e do dono).
> Quando uma etapa terminar, **atualize a seção 3 ("O que já está pronto") e a seção 1** com a nova situação.

## 1. Onde estamos (resumo para o dono, que tem TDAH: relembre isto em 3 linhas no começo da conversa)

- **Versão atual:** **v0.8.7** + **22 ciclos de direção de arte da sessão 23** (só visual, tudo publicado no link):
  passarela de Madureira pela foto (`referencias/15`); favela: borda de laje, lajes cinza gastas, caixas d'água, giro, pilares
  de concreto aparente, puxadinho em balanço sobre o beco, churrasco na laje, noite com janelas variadas e lâmpada na porta;
  becos: cadeira, cachorro, moto, lixo; subúrbio: terreno baldio, ar-condicionado, grade, prédios de reboco/tijolinho/cobogó,
  asfalto remendado e calçada irregular, fiação com cabos de internet e rolos; mata em manchas com quaresmeira/ipê raros e
  copas redondas de perto; canal = valão; gente com corpo e tons de pele; palmeira e amendoeira; trem de inox + catenária.
  Ciclos 18–22 com fotos reais: estação e trem, escadaria do Juramento/Alemão, ruas e lojas do subúrbio virando para a rua,
  camelôs, **pedra portuguesa** (praça, calçada das lojas e calçadão de ondas de Copacabana na Av. Beira-Mar — pronto para a orla).
  **Revisão do subúrbio** (pedido do dono): passarela com 2 escadas, toldos, camisas de time, faixas, trilho, passagem de nível,
  pixo, amendoeira, cobogó, abrigo de ônibus/mototáxi, placas sem texto espelhado (detalhes no CLAUDE.md).
  **Casas do subúrbio** (fotos de Vila da Penha, Irajá, Valqueire, Vicente de Carvalho): casas coladas, alpendre, sobrado com
  varanda de grade, puxadinho no tijolo, loja embaixo, predinho com varanda de cerâmica. Maquete: `node testes/casas.js PREFIXO`.
  **Prédios:** condomínio fechado de vários blocos (estilo Minha Casa Minha Vida, pós-2018) e prédio da Tijuca com toldos nas varandas.
  **Boteco de esquina** (mesas nas 2 calçadas) e **praia** (areia, espuma, guarda-sóis, gente, quiosques). **Mar**: cor turquesa perto da areia → azul-escuro, ondas andando
  e quebrando, cargueiros passando longe de vez em quando (sem lanchas: regra do dono).
  **Gente da praia** de verdade (sunga/biquíni, sentada, deitada, dentro d'água, frescobol, ambulantes, barracas com bandeira).
  **ORLA (mecânica nova):** a quadra de frente para o mar (3 quadrados antes da Av. Beira-Mar) virou "🌊 Orla": +20 no valor do
  terreno, níveis próprios (casarão → art déco 4 andares → 8 → paredão de 12, até 44 moradores) e exige mais serviço. Teste `testes/orla.js`.
  **Custo medido** (vista do morro, Baixa, cidade cheia): chamadas de desenho 3.287 → 3.856 (+17%), triângulos 1,12 → 1,37 mi
  (+22%), tempo por quadro igual (software). Todos os testes passaram.
- **Direção de arte (regra do dono, sessão 23):** seção no topo do `CLAUDE.md` — pesquisar o ELEMENTO em foto real, catálogo
  `referencias/CATALOGO.md` com **Observado / Inferido / Decisão artística**, comparar 2 técnicas, fotos antes/depois com
  `node testes/ciclo.js PREFIXO [vistas]` (rodar dentro de `testes/saida/ciclo/`).
- **Rede liberada pelo dono (2026-10-10):** agora dá para baixar e ver fotos reais (Wikimedia Commons via API — ver catálogo).
  Refazer com foto real o que está como "Inferido" no catálogo.
- **Ordem do dono:** 1º gráficos (seguindo o ciclo); 2º **mar e praia**; **Maracanã e Cristo** = monumentos construíveis.
- **Monumentos (landmarks, pedido do dono):** 🏟️ Monumentos (tecla K): **Maracanã** (3 × 3 quadrados no plano, encostado na rua,
  R$ 25 mil, libera com 500 moradores, turismo R$ 220/dia e o dobro no clássico semanal) e **Cristo Redentor** (só no alto do
  morro, R$ 18 mil, libera com 350, turismo R$ 260/dia). Únicos; valorizam e alegram tudo no raio. Teste `testes/monumentos.js`.
- **Dia mais longo (pedido do dono):** 1 dia = **2,4 minutos** em 1x (`segundosPorHora` = 6; era 36 s). Dinheiro e crescimento por minuto real ficaram 4x mais lentos; ▶▶▶ = 48 s por dia.
- **Próximo passo:** ouvir o dono sobre os ciclos; seguir com o que falta (seção 4).
- **Ramo de trabalho (sessão 23):** `claude/modest-maxwell-cpqpep`. Hoje cada agente usa a sua própria branch (ver `AGENTS.md`).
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
2. **Continuar lapidando os gráficos** pelo ciclo da direção de arte. Maiores problemas visuais que ainda faltam (sessão 23):
   - casas da favela ainda são caixas no geral: falta telhado de fibrocimento mais comum nas casas baixas, piscininha na laje,
     janelas que não sejam sempre no mesmo lugar (atlas com mais variantes);
   - a névoa quente de fim de tarde deixa o horizonte rosado (decidir com o dono se quer mais azul/limpo);
   - vagão e estação ainda simples (sem foto real: sites de trem bloqueados);
   - churrasco/gente na laje custa desenho a mais por casa (juntar em instâncias se pesar no celular);
   - **falta foto real** de: favela à noite, escadaria de beco, trem da SuperVia, rua do subúrbio com amendoeira.
3. ~~**Mar e praia**~~ (feito na sessão 23: praia, mar com cor e ondas no shader, cargueiros). **Sem lanchas** (o dono disse que o
   mar do Rio "não é tão vivo"). Se quiser mais: reflexo do céu/sol na água, ondas com volume de perto.
   O **calçadão de pedra portuguesa já existe** (`calcadaoDaOrla3d`, `matPedra3d('pedraOrla' | 'pedraIpanema')`): a areia entra entre ele e o mar.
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
