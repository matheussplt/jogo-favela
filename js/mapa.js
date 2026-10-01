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

// Gera o morro. É sempre igual (não usa sorteio), então o mapa é sempre o mesmo.
function criarTerreno() {
  const tiles = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let tipo = 'morro';
      let h;
      if (x === N - 1 || y === N - 1) {
        // As duas bordas da frente são a rua do asfalto, na beira do mar
        tipo = 'rua';
        h = 0;
      } else {
        // Quanto mais para o fundo, mais alto. As ondas fazem o morro irregular.
        const base = ((N - 2 - x) + (N - 2 - y)) * 0.58;
        const ondas = Math.sin(x * 0.9 + 1.3) * 0.8 + Math.cos(y * 0.7 + 0.4) * 0.8 + Math.sin((x - y) * 0.5) * 0.7;
        h = Math.max(1, Math.round(base + ondas));
      }
      tiles.push({ x, y, h, tipo, obra: null });
    }
  }
  // O topo do morro é mata atlântica (preservada, não se constrói lá)
  const alturaMax = Math.max(...tiles.map(t => t.h));
  for (const t of tiles) {
    if (t.tipo === 'morro' && t.h >= alturaMax - 3) t.tipo = 'mata';
  }
  return tiles;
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
