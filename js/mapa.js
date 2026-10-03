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

// O que existe neste ponto do subúrbio (também usado nos arredores): rua, trilho, canal ou terreno
function geografiaDoSuburbio(x, y) {
  const mod4 = v => ((v % 4) + 4) % 4;
  const rua = mod4(x) === 3 || mod4(y) === 3;
  const trem = LINHA_TREM.includes(y);
  const canal = x === COLUNA_CANAL;
  if (trem) return { tipo: rua && !canal ? 'rua' : 'trilho', trilho: true, ponte: canal };
  if (canal) return rua ? { tipo: 'rua', ponte: true } : { tipo: 'canal' };
  return { tipo: rua ? 'rua' : 'suburbio' };
}

function criarTerreno() {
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

// Quadrado em (x, y) na área jogável OU nos arredores (null = mar)
function quadradoEm(x, y) {
  return tileEm(x, y) || arredoresPorPos.get(x + ',' + y) || null;
}

// =============================================================
// ÁREAS DO MAPA (sessão 9) — como no Cities: Skylines, o mapa é maior do que o começo:
// as áreas novas são compradas pela prefeitura quando a cidade cresce.
// =============================================================
const AREAS = [
  { id: 'inicial', nome: 'Morro e Centro do Bairro', custo: 0, pop: 0,
    dentro: (x, y) => x < 24 && y < 24, descricao: 'Onde tudo começa.' },
  { id: 'canal', nome: 'Beira do Canal', custo: 3000, pop: 100,
    dentro: (x, y) => x >= 24 && y < 24,
    descricao: 'Ruas compridas na beira do canal, como em Irajá e Acari. Bom lugar para galpão e fábrica.' },
  { id: 'trem', nome: 'Linha do Trem', custo: 3500, pop: 150,
    dentro: (x, y) => x < 24 && y >= 24,
    descricao: 'O trem do subúrbio passa aqui, como em Madureira e no Méier. Dá para fazer uma estação.' },
  { id: 'orla', nome: 'Orla Nova', custo: 5000, pop: 250,
    dentro: (x, y) => x >= 24 && y >= 24,
    descricao: 'Onde o canal e o trem chegam ao mar. Calçadão e terreno para prédios.' },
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
