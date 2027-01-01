// =============================================================
// MAPA.JS — Cria o terreno do morro e ajuda a navegar pelos quadrados.
// Cada quadrado do mapa se chama "tile" e guarda:
//   x, y   → posição na grade
//   h      → altura do terreno (em degraus)
//   tipo   → 'morro', 'rua' ou 'mata'
//   obra   → o que foi construído ali (ou null se está vazio)
// =============================================================

const N = CONFIG.tamanhoMapa;
const TW = CONFIG.larguraTile;
const TH = CONFIG.alturaTile;
const HZ = CONFIG.alturaDegrau;

const M = CONFIG.tamanhoMorro; // tamanho do morro (ele fica no canto de trás do mapa)

// Gera o mapa. É sempre igual (não usa sorteio), então o mapa é sempre o mesmo.
//   - Morro (favela): quadrados com x e y menores que 15. Sobe para o fundo.
//   - Subúrbio: o resto, plano, com ruas em grade a cada 4 quadrados.
//   - As ruas x = 15 e y = 15 são a avenida que separa a favela do subúrbio.
//   - As bordas da frente (x = 35 e y = 35) são a orla, com calçadão e mar.
//   - v0.6: o trem do subúrbio corta o mapa (fileiras y = 25 e 26) e um canal desce até o mar (coluna x = 30).
//     Onde a rua cruza o trem: passagem de nível (t.trilho). Onde cruza o canal: ponte (t.ponte).
const LINHA_TREM = CONFIG.linhaTrem, COLUNA_CANAL = CONFIG.colunaCanal;

// ---------- Geografia (v0.8) ----------
// - Subúrbio antigo (x e y < 36): ruas em grade a cada 4 quadrados, como sempre foi.
// - Áreas novas (x ou y >= 36): terreno vazio. Quem faz as ruas é o jogador (como no Cities: Skylines).
//   Só existem as "estradas antigas" (tortas, como a Estrada do Engenho da Pedra ou a Estrada da Água Grande),
//   a avenida da orla e a avenida ao lado do trem (como a Av. Pastor Martin Luther King em Vicente de Carvalho).
// - Arredores (fora do mapa) ao lado das áreas novas: subúrbio de enfeite com ruas tortas e quarteirões
//   de tamanhos diferentes (o subúrbio de verdade não é uma grade certinha: olhe Inhaúma, Del Castilho, Olaria).
const LADO_COM_RUAS = CONFIG.ladoComRuas;
const mod = (v, m) => ((v % m) + m) % m;

function ehAreaNova(x, y) {
  return x >= LADO_COM_RUAS || y >= LADO_COM_RUAS;
}

// As estradas antigas das áreas novas: linhas com pontos (x, y). Entre dois pontos a estrada anda em "escadinha",
// que o desenho transforma numa rua diagonal de verdade.
const ESTRADAS_ANTIGAS = [
  { nome: 'Estrada do Engenho Velho', pontos: [[36, 11], [41, 11], [46, 16], [50, 16], [55, 21], [N - 1, 21]] },
  { nome: 'Estrada da Água Grande', pontos: [[7, 36], [7, 40], [13, 46], [20, 46], [26, 52], [31, 52], [36, 57], [36, N - 1]] },
  { nome: 'Estrada do Quitungo', pontos: [[36, 31], [44, 31], [50, 37], [50, 45], [56, 51], [N - 1, 51]] },
  { nome: 'Avenida Beira-Trem', pontos: [[36, 27], [N - 1, 27]] },
  { nome: 'Avenida do Morro', pontos: [[15, 36], [15, N - 1]] },
  { nome: 'Avenida Beira-Mar', pontos: [[N - 1, 0], [N - 1, N - 1]] },
  { nome: 'Avenida Beira-Mar', pontos: [[0, N - 1], [N - 1, N - 1]] },
];

// Passa a linha de pontos para quadrados vizinhos (sempre encostados pelo lado, para a rua ficar ligada)
function quadradosDaLinha(pontos) {
  const lista = [];
  for (let i = 0; i < pontos.length - 1; i++) {
    let [x, y] = pontos[i];
    const [x1, y1] = pontos[i + 1];
    lista.push([x, y]);
    while (x !== x1 || y !== y1) {
      const dx = x1 - x, dy = y1 - y;
      // anda no eixo que está mais "atrasado" (assim a diagonal sai em escadinha certinha)
      if (dy === 0 || (dx !== 0 && Math.abs(dx) >= Math.abs(dy))) x += Math.sign(dx); else y += Math.sign(dy);
      lista.push([x, y]);
    }
  }
  return lista;
}
const ESTRADAS_POR_POS = new Map();
for (const e of ESTRADAS_ANTIGAS) for (const [x, y] of quadradosDaLinha(e.pontos)) ESTRADAS_POR_POS.set(x + ',' + y, e.nome);

// Ruas tortas do subúrbio de enfeite (fora do mapa, ao lado das áreas novas): uma grade "entortada",
// com quarteirões compridos e ruas que dão degraus (o desenho faz a esquina virar diagonal)
function ruaTortaDeEnfeite(x, y) {
  const desvioX = v => Math.round(2.2 * Math.sin(v * 0.23 + 1.7));
  const desvioY = v => Math.round(2.4 * Math.sin(v * 0.19 + 0.4));
  const col = mod(x + desvioX(y), 5) === 0 || mod(x + desvioX(y - 1), 5) === 0;
  const lin = mod(y + desvioY(x), 7) === 0 || mod(y + desvioY(x - 1), 7) === 0;
  return col || lin;
}

// O que existe neste ponto do subúrbio (também usado nos arredores): rua, trilho, canal ou terreno
function geografiaDoSuburbio(x, y) {
  let rua;
  if (!ehAreaNova(x, y)) rua = mod(x, 4) === 3 || mod(y, 4) === 3;          // subúrbio antigo: grade
  else if (x >= 0 && y >= 0 && x < N && y < N) rua = ESTRADAS_POR_POS.has(x + ',' + y); // área nova: só as estradas
  else rua = ruaTortaDeEnfeite(x, y);                                       // enfeite em volta das áreas novas
  const trem = LINHA_TREM.includes(y);
  const canal = x === COLUNA_CANAL;
  if (trem) return { tipo: rua && !canal ? 'rua' : 'trilho', trilho: true, ponte: canal };
  if (canal) return rua ? { tipo: 'rua', ponte: true } : { tipo: 'canal' };
  return { tipo: rua ? 'rua' : 'suburbio' };
}

function criarTerreno() {
  if (MAPA_REAL) return criarTerrenoRio();
  const tiles = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let tipo, h, area;
      const noMorro = x < M - 1 && y < M - 1;
      if (noMorro) {
        tipo = 'morro';
        area = 'favela';
        // Quanto mais para o fundo, mais alto. As ondas fazem o morro irregular.
        const base = ((M - 2 - x) + (M - 2 - y)) * 0.58;
        const ondas = Math.sin(x * 0.9 + 1.3) * 0.8 + Math.cos(y * 0.7 + 0.4) * 0.8 + Math.sin((x - y) * 0.5) * 0.7;
        h = Math.max(1, Math.round(base + ondas));
      } else {
        const g = geografiaDoSuburbio(x, y);
        tipo = g.tipo;
        area = { rua: 'asfalto', suburbio: 'suburbio', trilho: 'ferrovia', canal: 'agua' }[tipo];
        h = tipo === 'canal' ? -1 : 0;
        if (g.trilho || g.ponte) {
          tiles.push({ x, y, h, tipo, area, obra: null, trilho: !!g.trilho, ponte: !!g.ponte });
          continue;
        }
      }
      tiles.push({ x, y, h, tipo, area, obra: null });
    }
  }
  // O topo do morro é mata atlântica (preservada, não se constrói lá)
  const alturaMax = Math.max(...tiles.map(t => t.h));
  for (const t of tiles) {
    if (t.tipo === 'morro' && t.h >= alturaMax - 3) t.tipo = 'mata';
  }
  // Guarda o tipo original (para saber se uma rua foi feita pelo jogador) e a área do mapa (compra de áreas)
  for (const t of tiles) {
    t.tipoOriginal = t.tipo;
    t.areaMapa = areaDoMapa(t.x, t.y);
  }
  // O subúrbio já começa com algumas árvores e uma praça
  for (const t of tiles) {
    if (t.tipo !== 'suburbio') continue;
    if (t.x === 17 && t.y === 17) t.obra = { tipo: 'praca', nivel: 0, moradores: 0, var: 101 };
    else if (Math.abs(Math.sin(t.x * 12.9898 + t.y * 78.233) * 43758.5453) % 1 < 0.14) {
      t.obra = { tipo: 'arvore', nivel: 0, moradores: 0, var: t.x * 31 + t.y * 7 };
    }
  }
  return tiles;
}

// O quadrado é do subúrbio (plano, com rede de água)?
function noSuburbio(t) {
  return t && t.area === 'suburbio';
}

// O quadrado é da ORLA (a quadra de frente para o mar, antes da Avenida Beira-Mar)? É plano como o subúrbio
// (noSuburbio continua verdadeiro: rede de água, sem facção), mas tem nome, valor e prédios próprios.
function naOrla(t) {
  if (MAPA_REAL) return false;   // no pedaço real da Zona Norte não tem praia
  if (!noSuburbio(t) || t.tipo === 'rua') return false;
  const dMar = Math.min(N - 1 - t.x, N - 1 - t.y);   // a avenida da praia fica em x = N − 1 e y = N − 1
  return dMar >= 1 && dMar <= CONFIG.profundidadeOrla;
}

// Devolve o tile na posição (x, y), ou null se estiver fora do mapa
function tileEm(x, y) {
  if (x < 0 || y < 0 || x >= N || y >= N) return null;
  return estado.tiles[y * N + x];
}

// Os 4 vizinhos (cima, baixo, esquerda, direita)
function vizinhos4(t) {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dx, dy]) => tileEm(t.x + dx, t.y + dy))
    .filter(Boolean);
}

// Distância em "quadrados" (conta também a diagonal como 1)
function distancia(a, b) {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

// Encosta íngreme = tem um vizinho com 2 ou mais degraus de diferença.
// (Na versão 0.2 é aqui que a chuva forte vai causar deslizamentos.)
function ehIngreme(t) {
  if (t.tipo === 'rua') return false;
  return vizinhos4(t).some(v => Math.abs(v.h - t.h) >= 2);
}

// Converte posição da grade (x, y, altura) em posição na tela (isométrica)
function projetar(x, y, h) {
  return [(x - y) * TW / 2, (x + y) * TH / 2 - h * HZ];
}

// Ordem de desenho: de trás para a frente (o que está na frente cobre o que está atrás)
// (os arredores entram na mesma fila, para tudo se cobrir na ordem certa)
function ordemDeDesenho() {
  if (!arredores.length) criarArredores();
  return [...estado.tiles, ...arredores].sort((a, b) => (a.x + a.y) - (b.x + b.y) || a.x - b.x);
}

// =============================================================
// ARREDORES — a cidade continua para além da área jogável (só desenho, não dá para construir).
//   - Atrás e ao lado do morro: a serra com mata atlântica e pedras de granito.
//   - Ao lado do subúrbio: mais subúrbio (ruas, casas, prédios, árvores) até a orla.
//   - Na frente continua o mar.
// Assim o mapa deixa de ser um "quadrado flutuando" e parece um pedaço do Rio.
// =============================================================
const RAIO_ARREDORES = 10;
let arredores = [];
const arredoresPorPos = new Map();

function criarArredores() {
  arredores = [];
  arredoresPorPos.clear();
  if (MAPA_REAL) return criarArredoresRio(arredores, arredoresPorPos, RAIO_ARREDORES);
  const mod4 = v => ((v % 4) + 4) % 4;
  const sorte = (x, y, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  for (let y = -RAIO_ARREDORES; y < N; y++) {
    for (let x = -RAIO_ARREDORES; x < N; x++) {
      if (x >= 0 && y >= 0) continue; // a área jogável
      const d = Math.max(-x, -y);
      // a costa faz uma curva para trás (enseada): longe do centro, a beira do mar recua
      if (x < 0 && y >= M - 1 && (N - 1 - y) < d - 5) continue;
      if (y < 0 && x >= M - 1 && (N - 1 - x) < d - 5) continue;
      const t = { x, y, h: 0, fundo: true, distancia: d };
      if (x < M - 1 && y < M - 1) {
        // a serra: mesma fórmula do morro, com um teto ondulado (picos e vales)...
        const base = ((M - 2 - x) + (M - 2 - y)) * 0.58;
        const ondas = Math.sin(x * 0.9 + 1.3) * 0.8 + Math.cos(y * 0.7 + 0.4) * 0.8 + Math.sin((x - y) * 0.5) * 0.7;
        const teto = 17 + Math.round(Math.sin(x * 0.45) * 3 + Math.cos(y * 0.5) * 3);
        const alto = Math.min(teto, base + ondas);
        // ...que desce suave até a avenida (sem paredão)
        const perto = Math.min(1, Math.max(0, (M - 2 - Math.max(x, y)) / 7));
        const suave = perto * perto * (3 - 2 * perto);
        t.h = Math.max(1, Math.round(1 + (alto - 1) * suave));
        t.tipo = Math.sin(x * 1.1 + y * 0.6) + Math.cos(x * 0.5 - y * 1.3) > 1.62 ? 'pedra' : 'serra';
        // favela de enfeite subindo a serra (como o Juramento e a Serrinha vistos do subúrbio):
        // muita casa embaixo, menos no meio, e a mata e as pedras lá no alto
        const zonaFavela = Math.sin(x * 0.33 + 1) + Math.cos(y * 0.41 + 2) > -0.5;
        const chance = t.h <= 6 ? 0.85 : t.h <= 10 ? 0.55 : 0.1;
        if (t.tipo === 'serra' && zonaFavela && sorte(x, y, 5) < chance) {
          t.enfeite = 'favela';
          t.semente = Math.floor(sorte(x, y, 6) * 1e6);
        }
      } else if (geografiaDoSuburbio(x, y).tipo !== 'suburbio') {
        const g = geografiaDoSuburbio(x, y);
        t.tipo = g.tipo;
        t.area = 'asfalto';
        t.trilho = !!g.trilho;
        t.ponte = !!g.ponte;
        if (t.tipo === 'canal') t.h = -1;
      } else {
        t.tipo = 'lote';
        const r = sorte(x, y, 1);
        // subúrbio de enfeite cheio (Vicente de Carvalho, Irajá): sobrado de laje com caixa d'água é o mais comum
        t.enfeite = r < 0.4 ? 'sobrado' : r < 0.6 ? 'casa' : r < 0.78 ? 'predio' : r < 0.93 ? 'arvore' : null;
        t.andares = 2 + Math.floor(sorte(x, y, 2) * 4);
        t.semente = Math.floor(sorte(x, y, 3) * 1e6);
      }
      arredores.push(t);
      arredoresPorPos.set(x + ',' + y, t);
    }
  }
}

// Altura do terreno em qualquer ponto (área jogável ou arredores). null = mar.
function alturaEm(x, y) {
  const t = tileEm(x, y);
  if (t) return t.h;
  const a = arredoresPorPos.get(x + ',' + y);
  return a ? a.h : null;
}

// =============================================================
// TERRENO SUAVE (sessão 7) — como no Cities: Skylines.
// Cada quadrado tem 4 cantos com alturas próprias: o morro vira uma rampa contínua
// em vez de "degraus de bloco". A altura de um canto é a média dos quadrados que o tocam.
//   cantos = [topo (x, y), direita (x+1, y), baixo (x+1, y+1), esquerda (x, y+1)]
// Lote com construção (casa, loja...) e rua ficam PLANOS na altura do quadrado:
// a diferença para o terreno em volta vira um muro de arrimo.
// =============================================================
const cantosBase = new Map();

function alturaDoCanto(cx, cy) {
  let soma = 0, n = 0;
  for (const [dx, dy] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) {
    const q = quadradoEm(cx + dx, cy + dy);
    if (q && q.tipo !== 'canal') { soma += q.h; n++; } // o canal é mais fundo: não puxa o terreno para baixo
  }
  return n ? soma / n : 0;
}

// O quadrado fica plano? (rua e lote construído; árvore, banco, poste e escadaria seguem a encosta)
function achatado(t) {
  if (t.tipo === 'rua' || t.tipo === 'trilho' || t.tipo === 'canal') return true;
  if (t.fundo) return t.tipo === 'lote';
  return !!(t.obra && t.obra.tipo !== 'escadaria' && t.obra.tipo !== 'arvore' && t.obra.tipo !== 'banco' && t.obra.tipo !== 'poste');
}

function cantosDe(t) {
  if (t.preview || achatado(t)) return [t.h, t.h, t.h, t.h];
  const chave = t.x + ',' + t.y;
  let c = cantosBase.get(chave);
  if (!c) {
    c = [alturaDoCanto(t.x, t.y), alturaDoCanto(t.x + 1, t.y), alturaDoCanto(t.x + 1, t.y + 1), alturaDoCanto(t.x, t.y + 1)];
    cantosBase.set(chave, c);
  }
  return c;
}

// Altura num ponto dentro do quadrado (fx, fy de 0 a 1), seguindo a rampa
function alturaNoPonto(t, fx, fy) {
  const [a, b, c, d] = cantosDe(t);
  return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * fx * fy + d * (1 - fx) * fy;
}

function alturaCentro(t) {
  return alturaNoPonto(t, 0.5, 0.5);
}

// Ponto na tela de um lugar dentro do quadrado, em cima do chão
function noChao(t, fx, fy, extra) {
  return projetar(t.x + fx, t.y + fy, alturaNoPonto(t, fx, fy) + (extra || 0));
}

// Forma da rua neste quadrado (para o desenho, 2D e 3D):
//   'reta' (eixo 'x' ou 'y'), 'cruz' (cruzamento, T ou ponta solta) ou
//   'diagonal': esquina com só 2 ruas vizinhas (uma do lado, outra na frente). Vira um pedaço de rua em diagonal:
//   várias esquinas em escadinha formam uma rua diagonal de verdade (como as ruas tortas do subúrbio).
//   dx, dy = para onde a rua sai (dx: 1 = leste, -1 = oeste · dy: 1 = sul, -1 = norte).
function formaDaRua(q) {
  const r = (a, b) => { const v = quadradoEm(a, b); return !!(v && v.tipo === 'rua'); };
  const L = r(q.x - 1, q.y), R = r(q.x + 1, q.y), U = r(q.x, q.y - 1), D = r(q.x, q.y + 1);
  const n = L + R + U + D;
  if (!q.trilho && !q.ponte && n === 2 && (L || R) && (U || D)) return { forma: 'diagonal', dx: R ? 1 : -1, dy: D ? 1 : -1 };
  const lx = L || R, ly = U || D;
  if (lx && !ly) return { forma: 'reta', eixo: 'x' };
  if (ly && !lx) return { forma: 'reta', eixo: 'y' };
  return { forma: 'cruz' };
}
// Os 3 pontos do asfalto de um pedaço diagonal (o resto do quadrado é calçada)
//   [ponta da borda de x, canto de dentro, ponta da borda de y] e o canto de fora (a calçada)
function pontosDaDiagonal(q, f) {
  const xe = q.x + (f.dx > 0 ? 1 : 0), ye = q.y + (f.dy > 0 ? 1 : 0);   // canto de dentro
  const xo = q.x + (f.dx > 0 ? 0 : 1), yo = q.y + (f.dy > 0 ? 0 : 1);   // canto de fora
  return { a: [xe, yo], c: [xe, ye], b: [xo, ye], fora: [xo, yo] };
}

// Quadrado em (x, y) na área jogável OU nos arredores (null = mar)
function quadradoEm(x, y) {
  return tileEm(x, y) || arredoresPorPos.get(x + ',' + y) || null;
}

// =============================================================
// ÁREAS DO MAPA (sessão 9) — como no Cities: Skylines, o mapa é maior do que o começo:
// as áreas novas são compradas pela prefeitura quando a cidade cresce.
// =============================================================
const AREAS = MAPA_REAL ? areasDoRio() : [
  { id: 'inicial', nome: 'Morro e Centro do Bairro', custo: 0, pop: 0,
    dentro: (x, y) => x < 24 && y < 24, descricao: 'Onde tudo começa.' },
  { id: 'canal', nome: 'Beira do Canal', custo: 3000, pop: 100,
    dentro: (x, y) => x >= 24 && x < 36 && y < 24,
    descricao: 'Ruas compridas na beira do canal, como em Irajá e Acari. Bom lugar para galpão e fábrica.' },
  { id: 'trem', nome: 'Linha do Trem', custo: 3500, pop: 150,
    dentro: (x, y) => x < 24 && y >= 24 && y < 36,
    descricao: 'O trem do subúrbio passa aqui, como em Madureira e no Méier. Dá para fazer uma estação.' },
  { id: 'orla', nome: 'Encontro do Trem com o Canal', custo: 5000, pop: 250,
    dentro: (x, y) => x >= 24 && x < 36 && y >= 24 && y < 36,
    descricao: 'Onde o canal passa por baixo da linha do trem. Ruas prontas, terreno para prédios.' },
  // v0.8: áreas novas SEM ruas — o jogador desenha o bairro (só tem as estradas antigas e as avenidas)
  { id: 'esperanca', nome: 'Loteamento Vila Esperança', custo: 6000, pop: 300, nova: true,
    dentro: (x, y) => x >= 36 && x < 48 && y < 24,
    descricao: 'Terreno vazio cortado pela Estrada do Engenho Velho. Você desenha as ruas. Longe do morro: terreno valorizado.' },
  { id: 'operaria', nome: 'Vila Operária', custo: 6000, pop: 300, nova: true,
    dentro: (x, y) => x < 24 && y >= 36 && y < 48,
    descricao: 'Ao sul do trem, como a vila operária de Bangu. Ruas por fazer, ao longo da Estrada da Água Grande.' },
  { id: 'beiralinha', nome: 'Beira da Linha', custo: 7000, pop: 400, nova: true,
    dentro: (x, y) => x >= 36 && y >= 24 && y < 36,
    descricao: 'O trem continua para o leste. Tem a Avenida Beira-Trem pronta; o resto você desenha.' },
  { id: 'margemcanal', nome: 'Margem do Canal', custo: 7000, pop: 400, nova: true,
    dentro: (x, y) => x >= 24 && x < 36 && y >= 36,
    descricao: 'O canal desce até o mar. Cuidado: na 0.9 o canal vai transbordar na chuva forte.' },
  { id: 'belavista', nome: 'Jardim Bela Vista', custo: 9000, pop: 500, nova: true,
    dentro: (x, y) => x >= 48 && y < 24,
    descricao: 'Bem longe da favela, na beira-mar. O terreno mais caro do leste: lugar de prédio com portaria.' },
  { id: 'recreio', nome: 'Recreio da Baía', custo: 9000, pop: 500, nova: true,
    dentro: (x, y) => x < 24 && y >= 48,
    descricao: 'Beira-mar ao sul, cortada pela Avenida do Morro. Terreno valorizado, ruas por fazer.' },
  { id: 'orlanova', nome: 'Orla Nova da Baía', custo: 14000, pop: 700, nova: true,
    dentro: (x, y) => x >= 36 && y >= 36,
    descricao: 'O canto mais longe do morro, de frente para a baía. O metro quadrado mais caro do mapa.' },
];

function areaDoMapa(x, y) {
  return (AREAS.find(a => a.dentro(x, y)) || AREAS[0]).id;
}
function areaPorId(id) {
  return AREAS.find(a => a.id === id);
}
// O quadrado está numa área que a prefeitura já comprou?
function areaLiberada(t) {
  return !t.areaMapa || !!(estado.areas && estado.areas[t.areaMapa]);
}
// Como no Cities: Skylines, só dá para comprar uma área encostada numa que já é da prefeitura
const VIZINHAS_DA_AREA = {};
function areasVizinhas(id) {
  if (VIZINHAS_DA_AREA[id]) return VIZINHAS_DA_AREA[id];
  const viz = new Set();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (areaDoMapa(x, y) !== id) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ax = x + dx, ay = y + dy;
      if (ax < 0 || ay < 0 || ax >= N || ay >= N) continue;
      const outra = areaDoMapa(ax, ay);
      if (outra !== id) viz.add(outra);
    }
  }
  return (VIZINHAS_DA_AREA[id] = [...viz]);
}
