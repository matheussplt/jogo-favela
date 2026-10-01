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
//   - As bordas da frente (x = 23 e y = 23) são a orla, com calçadão e mar.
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
      } else if (x % 4 === 3 || y % 4 === 3) {
        tipo = 'rua';
        area = 'asfalto';
        h = 0;
      } else {
        tipo = 'suburbio';
        area = 'suburbio';
        h = 0;
      }
      tiles.push({ x, y, h, tipo, area, obra: null });
    }
  }
  // O topo do morro é mata atlântica (preservada, não se constrói lá)
  const alturaMax = Math.max(...tiles.map(t => t.h));
  for (const t of tiles) {
    if (t.tipo === 'morro' && t.h >= alturaMax - 3) t.tipo = 'mata';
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
function ordemDeDesenho() {
  return [...estado.tiles].sort((a, b) => (a.x + a.y) - (b.x + b.y) || a.x - b.x);
}
