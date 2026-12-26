// =============================================================
// MAPA-RIO.JS — o MAPA REAL (dez/2026): um pedaço de verdade da Zona Norte do Rio.
// Liga com ?mapa=rio no endereço (ou MAPA_REAL_FORCADO = true antes do config.js).
// Os dados vêm de js/mapa-rio-dados.js (gerado por ferramentas/mapa-rio/gerar_mapa.py a partir do
// OpenStreetMap, dos limites de favelas e bairros da Prefeitura/IPP e do relevo de satélite).
//
// Como ler os dados: MAPA_RIO.tipo[j][i] é uma letra por quadrado, com j = y + borda e i = x + borda.
//   s = subúrbio · r = rua · f = favela · m = mata · c = canal/rio · p = ponte · t = trilho · T = rua cruzando o trilho
// x cresce para OESTE e y cresce para NORTE: o canto de trás da tela (0, 0) é o sudeste (Tomás Coelho).
// =============================================================

const RIO_LETRAS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

function rioLetra(x, y) {
  const B = MAPA_RIO.borda, i = x + B, j = y + B;
  const linha = MAPA_RIO.tipo[j];
  if (!linha || i < 0 || i >= linha.length) return null;
  return linha[i];
}
function rioAltura(x, y) {
  const B = MAPA_RIO.borda;
  const l = MAPA_RIO.h[y + B];
  return l ? RIO_LETRAS.indexOf(l[x + B]) : 0;
}
// número da favela (1, 2, ...) ou 0; índice em MAPA_RIO.favelas = número − 1
function rioFavela(x, y) {
  const B = MAPA_RIO.borda, l = MAPA_RIO.favela[y + B];
  if (!l) return 0;
  const k = (x + B) * 2;
  return RIO_LETRAS.indexOf(l[k]) * 62 + RIO_LETRAS.indexOf(l[k + 1]);
}
function rioBairro(x, y) {
  const B = MAPA_RIO.borda, l = MAPA_RIO.bairro[y + B];
  return l ? RIO_LETRAS.indexOf(l[x + B]) : 0;
}
// Nome do bairro e da favela de um quadrado (para o painel e para as facções)
function nomeDoBairroRio(x, y) {
  const b = rioBairro(x, y);
  return b ? MAPA_RIO.bairros[b - 1].nome : null;
}
function favelaRio(x, y) {
  const f = rioFavela(x, y);
  return f ? MAPA_RIO.favelas[f - 1] : null;
}

// O que cada letra vira no jogo
function quadradoDoRio(x, y) {
  const L = rioLetra(x, y) || 's';
  let h = rioAltura(x, y);
  const q = { x, y, h, obra: null };
  switch (L) {
    case 'r': q.tipo = 'rua'; q.area = 'asfalto'; break;
    case 'p': q.tipo = 'rua'; q.area = 'asfalto'; q.ponte = true; q.h = 0; break;
    case 'T': q.tipo = 'rua'; q.area = 'asfalto'; q.trilho = true; break;
    case 't': q.tipo = 'trilho'; q.area = 'ferrovia'; q.trilho = true; break;
    case 'c': q.tipo = 'canal'; q.area = 'agua'; q.h = -1; break;
    case 'f': q.tipo = 'morro'; q.area = 'favela'; q.h = Math.max(1, h); break;
    case 'm': q.tipo = 'mata'; q.area = 'favela'; q.h = Math.max(1, h); break;
    default: q.tipo = 'suburbio'; q.area = 'suburbio';
  }
  return q;
}

function criarTerrenoRio() {
  const tiles = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const q = quadradoDoRio(x, y);
    q.tipoOriginal = q.tipo;
    q.areaMapa = areaDoMapa(x, y);
    const f = rioFavela(x, y);
    if (f && q.area === 'favela') q.favela = f;
    tiles.push(q);
  }
  // árvores soltas no subúrbio (como no mapa de sempre)
  for (const t of tiles) {
    if (t.tipo !== 'suburbio') continue;
    if (Math.abs(Math.sin(t.x * 12.9898 + t.y * 78.233) * 43758.5453) % 1 < 0.1) {
      t.obra = { tipo: 'arvore', nivel: 0, moradores: 0, var: t.x * 31 + t.y * 7 };
    }
  }
  return tiles;
}

// Arredores = a cidade real continua em volta (só desenho): os 4 lados, com os mesmos dados
function criarArredoresRio(lista, porPos, raio) {
  const sorte = (x, y, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  for (let y = -raio; y < N + raio; y++) for (let x = -raio; x < N + raio; x++) {
    if (x >= 0 && y >= 0 && x < N && y < N) continue;
    const d = Math.max(-x, -y, x - N + 1, y - N + 1);
    const q = quadradoDoRio(x, y);
    const t = { x, y, h: q.h, fundo: true, distancia: d };
    if (q.tipo === 'morro' || q.tipo === 'mata') {
      t.tipo = 'serra';
      if (q.tipo === 'morro') { t.enfeite = 'favela'; t.semente = Math.floor(sorte(x, y, 6) * 1e6); }
    } else if (q.tipo === 'suburbio') {
      t.tipo = 'lote';
      const r = sorte(x, y, 1);
      t.enfeite = r < 0.4 ? 'sobrado' : r < 0.6 ? 'casa' : r < 0.78 ? 'predio' : r < 0.93 ? 'arvore' : null;
      t.andares = 2 + Math.floor(sorte(x, y, 2) * 3);
      t.semente = Math.floor(sorte(x, y, 3) * 1e6);
    } else {
      t.tipo = q.tipo;
      t.area = 'asfalto';
      t.trilho = !!q.trilho;
      t.ponte = !!q.ponte;
    }
    lista.push(t);
    porPos.set(x + ',' + y, t);
  }
}

// ÁREAS = os BAIRROS de verdade. Começa em Vicente de Carvalho (onde fica o Morro do Juramento);
// os outros bairros são comprados, mais caros quanto mais longe do começo.
const RIO_BAIRRO_INICIAL = 'Vicente de Carvalho';
function areasDoRio() {
  const n = MAPA_RIO.n;
  const soma = {};   // bairro → [quadrados, soma x, soma y]
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const b = rioBairro(x, y);
    if (!b) continue;
    const s = soma[b] || (soma[b] = [0, 0, 0]);
    s[0]++; s[1] += x; s[2] += y;
  }
  // bairro com só uma pontinha no mapa (< 60 quadrados) junta-se ao vizinho maior
  const grandes = Object.keys(soma).filter(b => soma[b][0] >= 60).map(Number);
  const inicial = MAPA_RIO.bairros.findIndex(b => b.nome === RIO_BAIRRO_INICIAL) + 1;
  const [, ix, iy] = soma[inicial].map(v => v / soma[inicial][0]);
  const centro = b => [soma[b][1] / soma[b][0], soma[b][2] / soma[b][0]];
  const dono = {};
  for (const b of Object.keys(soma).map(Number)) {
    if (grandes.includes(b)) { dono[b] = b; continue; }
    const [cx, cy] = centro(b);
    let melhor = grandes[0], dm = Infinity;
    for (const g of grandes) { const [gx, gy] = centro(g); const d = (gx - cx) ** 2 + (gy - cy) ** 2; if (d < dm) { dm = d; melhor = g; } }
    dono[b] = melhor;
  }
  const areas = grandes.map(b => {
    const nome = MAPA_RIO.bairros[b - 1].nome;
    const [cx, cy] = centro(b);
    const dist = Math.hypot(cx - ix, cy - iy);
    const id = b === inicial ? 'inicial' : 'rio' + b;
    const custo = b === inicial ? 0 : Math.round((2500 + dist * 120) / 500) * 500;
    return { id, nome, custo, pop: b === inicial ? 0 : Math.round(80 + dist * 6), bairro: b, nova: false,
      dentro: (x, y) => dono[rioBairro(x, y)] === b,
      descricao: `Bairro de verdade da Zona Norte (${soma[b][0]} quadrados de 40 m).` };
  });
  areas.sort((a, b) => a.custo - b.custo);
  return areas;
}
