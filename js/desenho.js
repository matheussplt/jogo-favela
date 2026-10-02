// =============================================================
// DESENHO.JS — Desenha tudo no canvas, só com formas (sem imagens).
// Referências visuais do Rio:
//   - tijolo baiano laranja à mostra, laje de concreto com ferros de espera
//   - caixa d'água azul em cima das lajes, varal, antena parabólica
//   - barraco de madeira com telhado de zinco e lona azul segura por pneus
//   - escadarias de concreto subindo o morro
//   - postes com "gato" (fios emaranhados) na rua
//   - calçadão com ondas pretas e brancas na beira do mar
//   - Morro Dois Irmãos, Pedra da Gávea e Ilhas Cagarras no horizonte
// =============================================================

const canvas = document.getElementById('tela');
const ctx = canvas.getContext('2d');
let dpr = window.devicePixelRatio || 1;
const camera = { x: 0, y: 0, zoom: 1 };
const FUNDO = -1.5;        // até onde vão as paredes de terra por baixo do mapa
let ordem = [];            // tiles em ordem de desenho (calculado quando o mapa é criado)
let pincel = ctx;          // onde estamos desenhando (o canvas principal ou um ícone)
let tempoAtual = 0;        // milissegundos desde o início (para as bandeiras balançarem)

// ---------- Cores e iluminação (dia / pôr do sol / noite) ----------

let fatorLuz = [1, 1, 1];
let chaveLuz = '';
const cacheCor = new Map();

// 1 = dia claro, 0 = noite
function luzDoDia(h) {
  if (h < 5 || h >= 19.5) return 0;
  if (h < 7) return (h - 5) / 2;
  if (h < 17.5) return 1;
  return 1 - (h - 17.5) / 2;
}
// Quanto de "luz laranja" de amanhecer/entardecer
function crepusculo(h) {
  return Math.max(0, 1 - Math.abs(h - 6) / 1.5) + Math.max(0, 1 - Math.abs(h - 18.5) / 1.5);
}

function definirIluminacao(hora) {
  const luz = luzDoDia(hora);
  const crep = crepusculo(hora);
  const r = (1 - (1 - luz) * 0.72);
  const g = (1 - (1 - luz) * 0.66) * (1 - crep * 0.12);
  const b = (1 - (1 - luz) * 0.42) * (1 - crep * 0.28);
  const chave = r.toFixed(2) + g.toFixed(2) + b.toFixed(2);
  if (chave !== chaveLuz) {
    chaveLuz = chave;
    fatorLuz = [r, g, b];
    cacheCor.clear();
  }
}

function hexParaRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbParaHex([r, g, b]) {
  const f = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
function misturar(hexA, hexB, t) {
  const a = hexParaRgb(hexA), b = hexParaRgb(hexB);
  return rgbParaHex(a.map((v, i) => v + (b[i] - v) * t));
}
function escurecer(hex, fator) {
  return rgbParaHex(hexParaRgb(hex).map(v => v * fator));
}

// C(cor) = a cor com a luz da hora do dia aplicada. Use em quase tudo.
// Névoa: os arredores mais longe ficam azulados, como uma cidade vista de longe (0 = sem névoa)
let nevoaAtual = 0;
const COR_NEVOA = [176, 196, 210];
function C(hex) {
  const chave = nevoaAtual ? hex + '|' + nevoaAtual : hex;
  let c = cacheCor.get(chave);
  if (!c) {
    let [r, g, b] = hexParaRgb(hex);
    if (nevoaAtual) {
      r += (COR_NEVOA[0] - r) * nevoaAtual;
      g += (COR_NEVOA[1] - g) * nevoaAtual;
      b += (COR_NEVOA[2] - b) * nevoaAtual;
    }
    c = `rgb(${Math.round(r * fatorLuz[0])},${Math.round(g * fatorLuz[1])},${Math.round(b * fatorLuz[2])})`;
    cacheCor.set(chave, c);
  }
  return c;
}

// Número "aleatório" fixo a partir de uma semente (a mesma casa sempre fica igual)
function rnd(semente, k) {
  const v = Math.sin(semente * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

// ---------- Formas básicas ----------

function poligono(pontos, preenchimento, contorno, espessura) {
  pincel.beginPath();
  pincel.moveTo(pontos[0][0], pontos[0][1]);
  for (let i = 1; i < pontos.length; i++) pincel.lineTo(pontos[i][0], pontos[i][1]);
  pincel.closePath();
  if (preenchimento) { pincel.fillStyle = preenchimento; pincel.fill(); }
  if (contorno) { pincel.strokeStyle = contorno; pincel.lineWidth = espessura || 1; pincel.stroke(); }
}

function linha(x1, y1, x2, y2, cor, espessura) {
  pincel.beginPath();
  pincel.moveTo(x1, y1);
  pincel.lineTo(x2, y2);
  pincel.strokeStyle = cor;
  pincel.lineWidth = espessura || 1;
  pincel.stroke();
}

// Uma "caixa" isométrica: s = tamanho da base (0 a 1), base = altura onde começa, alt = altura da caixa
function caixaIso(cx, cy, s, base, alt, corEsq, corDir, corTopo) {
  const a = TW / 2 * s, b = TH / 2 * s;
  const y0 = cy - base, y1 = cy - base - alt;
  poligono([[cx - a, y0], [cx, y0 + b], [cx, y1 + b], [cx - a, y1]], corEsq);
  poligono([[cx, y0 + b], [cx + a, y0], [cx + a, y1], [cx, y1 + b]], corDir);
  if (corTopo) poligono([[cx, y1 - b], [cx + a, y1], [cx, y1 + b], [cx - a, y1]], corTopo);
}

// Ponto numa parede: u vai de 0 a 1 ao longo da parede, v é a altura em pixels
function pFace(lado, cx, cy, s, u, v) {
  const a = TW / 2 * s, b = TH / 2 * s;
  return lado === 'esq' ? [cx - a + u * a, cy + u * b - v] : [cx + u * a, cy + b - u * b - v];
}

function quadFace(lado, cx, cy, s, u1, v1, u2, v2, cor) {
  poligono([pFace(lado, cx, cy, s, u1, v1), pFace(lado, cx, cy, s, u2, v1),
            pFace(lado, cx, cy, s, u2, v2), pFace(lado, cx, cy, s, u1, v2)], cor);
}

// Ponto no topo de uma caixa: fx e fy vão de -1 a 1
function pTopo(cx, cy, s, fx, fy) {
  return [cx + (fx - fy) * TW / 4 * s, cy + (fx + fy) * TH / 4 * s];
}

function cilindro(cx, yBase, r, alt, cor) {
  const ry = r * 0.5;
  const grad = pincel.createLinearGradient(cx - r, 0, cx + r, 0);
  grad.addColorStop(0, C(misturar(cor, '#ffffff', 0.25)));
  grad.addColorStop(0.55, C(cor));
  grad.addColorStop(1, C(escurecer(cor, 0.65)));
  pincel.beginPath();
  pincel.moveTo(cx - r, yBase - alt);
  pincel.lineTo(cx - r, yBase);
  pincel.ellipse(cx, yBase, r, ry, 0, Math.PI, 0, true);
  pincel.lineTo(cx + r, yBase - alt);
  pincel.closePath();
  pincel.fillStyle = grad;
  pincel.fill();
  pincel.beginPath();
  pincel.ellipse(cx, yBase - alt, r, ry, 0, 0, Math.PI * 2);
  pincel.fillStyle = C(misturar(cor, '#ffffff', 0.2));
  pincel.fill();
  pincel.beginPath();
  pincel.ellipse(cx, yBase - alt - 1, r * 0.55, ry * 0.55, 0, 0, Math.PI * 2);
  pincel.fillStyle = C(escurecer(cor, 0.8));
  pincel.fill();
}

// ---------- Fundo: céu, montanhas e mar ----------

function desenharFundo(W, H, hora, tempo) {
  const luz = luzDoDia(hora);
  const crep = Math.min(1, crepusculo(hora));
  const horizonte = Math.max(H * 0.15, Math.min(H * 0.6, H * 0.36 + camera.y * 0.05));

  // Céu
  let ceuTopo = misturar('#0b1530', '#4f9fe0', luz);
  let ceuBaixo = misturar('#1e2d55', '#cde8f5', luz);
  ceuTopo = misturar(ceuTopo, '#6a6fb5', crep * 0.5);
  ceuBaixo = misturar(ceuBaixo, '#f4a76b', crep * 0.8);
  const gCeu = ctx.createLinearGradient(0, 0, 0, horizonte);
  gCeu.addColorStop(0, ceuTopo);
  gCeu.addColorStop(1, ceuBaixo);
  ctx.fillStyle = gCeu;
  ctx.fillRect(0, 0, W, horizonte + 1);

  // Estrelas
  if (luz < 0.6) {
    ctx.fillStyle = `rgba(255,255,255,${(0.6 - luz) * 1.4})`;
    for (let i = 0; i < 70; i++) {
      const sx = rnd(7, i) * W, sy = rnd(9, i) * horizonte * 0.9;
      ctx.fillRect(sx, sy, 1.5, 1.5);
    }
  }

  // Sol (6h-18h) e lua (18h-6h)
  const hSol = (hora - 6) / 12;
  if (hSol > 0 && hSol < 1) {
    const sx = W * (0.08 + 0.84 * hSol), sy = horizonte - Math.sin(Math.PI * hSol) * horizonte * 0.8;
    ctx.fillStyle = misturar('#fff3b0', '#ff9a4d', crep);
    ctx.beginPath(); ctx.arc(sx, sy, 20, 0, Math.PI * 2); ctx.fill();
  } else {
    const hl = ((hora + 6) % 24) / 12;
    const sx = W * (0.08 + 0.84 * hl), sy = horizonte - Math.sin(Math.PI * hl) * horizonte * 0.75;
    ctx.fillStyle = '#f2f0e6';
    ctx.beginPath(); ctx.arc(sx, sy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ceuTopo;
    ctx.beginPath(); ctx.arc(sx + 5, sy - 3, 11, 0, Math.PI * 2); ctx.fill();
  }

  // Montanhas no horizonte (com um pouco de movimento quando a câmera anda)
  const mx = W * 0.72 + camera.x * 0.04;
  const corLonge = misturar(misturar('#14203a', '#93aba6', luz), '#c58a7a', crep * 0.3);
  const corPerto = misturar(misturar('#101a30', '#5e7f69', luz), '#8a6a60', crep * 0.3);
  // Pedra da Gávea (topo achatado, mais ao fundo)
  ctx.fillStyle = corLonge;
  ctx.beginPath();
  ctx.moveTo(mx + 120, horizonte);
  ctx.bezierCurveTo(mx + 170, horizonte - 60, mx + 190, horizonte - 120, mx + 230, horizonte - 128);
  ctx.lineTo(mx + 330, horizonte - 134);
  ctx.bezierCurveTo(mx + 360, horizonte - 120, mx + 380, horizonte - 50, mx + 440, horizonte);
  ctx.fill();
  // Morro Dois Irmãos (dois picos, o da direita maior)
  ctx.fillStyle = corPerto;
  ctx.beginPath();
  ctx.moveTo(mx - 200, horizonte);
  ctx.bezierCurveTo(mx - 150, horizonte - 40, mx - 125, horizonte - 112, mx - 95, horizonte - 112);
  ctx.bezierCurveTo(mx - 70, horizonte - 112, mx - 60, horizonte - 80, mx - 40, horizonte - 78);
  ctx.bezierCurveTo(mx - 25, horizonte - 120, mx - 10, horizonte - 165, mx + 20, horizonte - 165);
  ctx.bezierCurveTo(mx + 55, horizonte - 165, mx + 70, horizonte - 90, mx + 160, horizonte);
  ctx.fill();
  // Ilhas Cagarras (pequenas, à esquerda)
  ctx.fillStyle = corLonge;
  const ix = W * 0.12 + camera.x * 0.03;
  [[0, 34, 14], [48, 20, 8], [80, 14, 6]].forEach(([dx, larg, alt]) => {
    ctx.beginPath();
    ctx.ellipse(ix + dx, horizonte, larg, alt, 0, Math.PI, 0);
    ctx.fill();
  });

  // Mar
  const marCima = misturar(misturar('#1a2a4a', '#8cc6df', luz), '#e7a07a', crep * 0.5);
  const marBaixo = misturar('#0a1428', '#1d5f8a', luz);
  const gMar = ctx.createLinearGradient(0, horizonte, 0, H);
  gMar.addColorStop(0, marCima);
  gMar.addColorStop(1, marBaixo);
  ctx.fillStyle = gMar;
  ctx.fillRect(0, horizonte, W, H - horizonte);

  // Ondinhas
  ctx.strokeStyle = `rgba(255,255,255,${0.08 + luz * 0.14})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < 26; i++) {
    const y = horizonte + Math.pow(i, 1.6) * 3;
    if (y > H) break;
    const deslize = (tempo / 1000) * (4 + i) % 200;
    for (let k = 0; k < 14; k++) {
      const x = ((rnd(i, k) * W * 1.2 + deslize) % (W + 60)) - 30;
      const tam = 4 + i * 1.2;
      ctx.moveTo(x, y);
      ctx.lineTo(x + tam, y);
    }
  }
  ctx.stroke();

  // Barquinhos de pesca
  for (let i = 0; i < 2; i++) {
    const by = horizonte + 18 + i * 40;
    const bx = ((tempo / 1000) * (6 + i * 3) + i * W * 0.6) % (W + 80) - 40;
    ctx.fillStyle = misturar('#20242a', '#f5f1e6', luz);
    ctx.beginPath();
    ctx.moveTo(bx - 9, by); ctx.lineTo(bx + 9, by); ctx.lineTo(bx + 6, by + 4); ctx.lineTo(bx - 6, by + 4);
    ctx.fill();
    ctx.fillStyle = misturar('#20242a', '#c0392b', luz);
    ctx.fillRect(bx - 2, by - 6, 6, 6);
  }
}

// ---------- Terreno ----------

function desenharTile(t, raio) {
  const { x, y, h } = t;
  const p1 = projetar(x, y, h), p2 = projetar(x + 1, y, h), p3 = projetar(x + 1, y + 1, h), p4 = projetar(x, y + 1, h);
  const vEsq = tileEm(x, y + 1), vDir = tileEm(x + 1, y);
  const hEsq = vEsq ? Math.min(vEsq.h, h) : FUNDO;
  const hDir = vDir ? Math.min(vDir.h, h) : FUNDO;

  // Paredes de terra (ou de pedra, quando o barranco é alto; ou muro, na rua)
  if (h > hEsq) {
    const rocha = h - hEsq >= 3;
    const cor = t.tipo === 'rua' ? '#8d8a83' : rocha ? '#8b7b6b' : '#9a5a34';
    poligono([p4, p3, projetar(x + 1, y + 1, hEsq), projetar(x, y + 1, hEsq)], C(cor));
    desenharEstratos(x, y + 1, x + 1, y + 1, hEsq, h);
  }
  if (h > hDir) {
    const rocha = h - hDir >= 3;
    const cor = t.tipo === 'rua' ? '#77746e' : rocha ? '#706356' : '#7a4428';
    poligono([p3, p2, projetar(x + 1, y, hDir), projetar(x + 1, y + 1, hDir)], C(cor));
    desenharEstratos(x + 1, y + 1, x + 1, y, hDir, h);
  }

  // Escadaria descendo pela parede (degraus de concreto)
  if (t.obra && t.obra.tipo === 'escadaria') {
    if (vEsq && vEsq.h < h && (vEsq.tipo === 'rua' || (vEsq.obra && vEsq.obra.tipo === 'escadaria'))) {
      degrausNaParede(u => [x + u, y + 1], vEsq.h, h);
    }
    if (vDir && vDir.h < h && (vDir.tipo === 'rua' || (vDir.obra && vDir.obra.tipo === 'escadaria'))) {
      degrausNaParede(u => [x + 1, y + 1 - u], vDir.h, h);
    }
  }

  // Topo do quadrado
  let corTopo;
  if (t.tipo === 'rua') corTopo = '#55565c';
  else if (t.tipo === 'mata') corTopo = '#3d6b34';
  else if (t.tipo === 'suburbio' && (!t.obra || t.obra.tipo === 'casa' || chaoDeGrama(t.obra.tipo))) corTopo = ['#7fae5c', '#86b462', '#79a857'][(x * 7 + y * 13) % 3];
  else if (t.obra && t.obra.tipo !== 'escadaria' && !chaoDeGrama(t.obra.tipo)) corTopo = '#aba493';
  else if (ehIngreme(t)) corTopo = '#a5683f';
  else if (Math.sin(x * 1.7 + y * 2.3) + Math.cos(x * 0.9 - y * 1.4) > 1.1) corTopo = '#9c6a43'; // terra batida
  else corTopo = ['#6f9a4a', '#7a9a50', '#6a9446', '#86a05a'][(x * 7 + y * 13) % 4];
  poligono([p1, p2, p3, p4], C(corTopo), 'rgba(0,0,0,0.10)');

  // Beirada de grama
  if (t.tipo === 'morro' && (!t.obra || chaoDeGrama(t.obra.tipo))) {
    if (h > hEsq) linha(p4[0], p4[1] + 1, p3[0], p3[1] + 1, C('#4f7a32'), 2);
    if (h > hDir) linha(p3[0], p3[1] + 1, p2[0], p2[1] + 1, C('#4f7a32'), 2);
  }

  if (t.tipo === 'rua') desenharRua(t);

  // Território: cor da facção que manda na zona e a fronteira entre zonas
  if (t.zona) desenharTerritorio(t, [p1, p2, p3, p4]);

  // Área de alcance (caixa d'água / birosca)
  if (raio && distancia(t, raio.centro) <= raio.raio && t.tipo !== 'rua') {
    poligono([p1, p2, p3, p4], raio.cor);
  }

  // Quadrado sob o mouse
  if (t === ui.hover) {
    const valido = validadeHover();
    poligono([p1, p2, p3, p4], valido ? 'rgba(255,255,255,0.28)' : 'rgba(255,70,70,0.35)',
      valido ? 'rgba(255,255,255,0.9)' : 'rgba(255,90,90,0.9)', 1.5);
  }
  if (t === ui.selecionado && !t.obra) {
    poligono([p1, p2, p3, p4], null, '#ffd23f', 2);
  }
}

function desenharTerritorio(t, cantos) {
  const f = faccaoDoTile(t);
  const forte = ui.mapaTerritorio;
  if (f) poligono(cantos, corAlfa(f.cor, forte ? 0.4 : 0.1));
  else if (forte) poligono(cantos, 'rgba(255,255,255,0.14)');
  // tiroteio: a zona pisca em vermelho · operação: sirene azul e vermelha
  if (zonaEmTiroteio(t.zona)) {
    poligono(cantos, `rgba(255,40,20,${0.12 + 0.12 * Math.sin(tempoAtual / 140)})`);
  } else if (zonaEmOperacao(t.zona)) {
    const azul = Math.floor(tempoAtual / 350) % 2 === 0;
    poligono(cantos, azul ? 'rgba(40,90,255,0.2)' : 'rgba(255,40,40,0.16)');
  }
  const { x, y, h } = t, e = 0.08;
  const lados = [
    [0, -1, [x + e, y + e], [x + 1 - e, y + e]],
    [1, 0, [x + 1 - e, y + e], [x + 1 - e, y + 1 - e]],
    [0, 1, [x + 1 - e, y + 1 - e], [x + e, y + 1 - e]],
    [-1, 0, [x + e, y + 1 - e], [x + e, y + e]],
  ];
  const cor = f ? f.cor : '#eeeeee';
  pincel.setLineDash(forte ? [] : [4, 3]);
  for (const [dx, dy, a, b] of lados) {
    const v = tileEm(x + dx, y + dy);
    if (!v || v.tipo === 'rua' || v.zona === t.zona) continue;
    const pa = projetar(a[0], a[1], h), pb = projetar(b[0], b[1], h);
    linha(pa[0], pa[1], pb[0], pb[1], forte ? cor : corAlfa(cor, 0.75), forte ? 2.5 : 1.5);
  }
  pincel.setLineDash([]);
}

// Centro de uma zona na tela (média dos quadrados)
function centroDaZona(zonaId) {
  const tiles = estado.tiles.filter(t => t.zona === zonaId);
  let sx = 0, sy = 0;
  for (const t of tiles) { const p = projetar(t.x + 0.5, t.y + 0.5, t.h); sx += p[0]; sy += p[1]; }
  return [sx / tiles.length, sy / tiles.length];
}

// Clarões de tiro (tiroteio), caveirão na rua (operação) e as plaquinhas de aviso
function desenharConflitos() {
  // Tiroteio: clarões amarelos que aparecem e somem pelas casas da zona
  if (estado.disputa) {
    const zonaId = estado.disputa.zona;
    const tiles = estado.tiles.filter(t => t.zona === zonaId);
    const quadro = Math.floor(tempoAtual / 110);
    for (let i = 0; i < 3; i++) {
      const t = tiles[Math.floor(rnd(quadro, i) * tiles.length)];
      if (!t || rnd(quadro, i + 7) < 0.4) continue;
      const c = projetar(t.x + 0.3 + rnd(quadro, i + 3) * 0.4, t.y + 0.3 + rnd(quadro, i + 5) * 0.4, t.h);
      clarao(c[0], c[1] - alturaObra(t) * 0.6 - 4);
    }
    const [cx, cy] = centroDaZona(zonaId);
    plaquinha(cx, cy - 70, 'TIROTEIO', '#e53935');
  }
  // Operação: caveirão na rua mais perto da zona, com sirene
  for (const z of ZONAS) {
    if (!zonaEmOperacao(z.id)) continue;
    const [cx, cy] = centroDaZona(z.id);
    const ruas = estado.tiles.filter(t => (t.x === M - 1 && t.y < M - 1) || (t.y === M - 1 && t.x < M - 1));
    let melhor = ruas[0], menor = Infinity;
    for (const r of ruas) {
      const p = projetar(r.x + 0.5, r.y + 0.5, 0);
      const d = Math.hypot(p[0] - cx, p[1] - cy);
      if (d < menor) { menor = d; melhor = r; }
    }
    const p = projetar(melhor.x + 0.5, melhor.y + 0.5, 0);
    desenharCaveirao(p[0], p[1], melhor.x === M - 1);
    plaquinha(cx, cy - 70, 'OPERAÇÃO POLICIAL', '#1e5bb8');
  }
}

function clarao(x, y) {
  pincel.fillStyle = 'rgba(255,240,150,0.95)';
  pincel.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = i * Math.PI / 4, r = i % 2 ? 2 : 6;
    pincel.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
  }
  pincel.closePath();
  pincel.fill();
  pincel.fillStyle = 'rgba(255,140,40,0.9)';
  pincel.beginPath(); pincel.arc(x, y, 1.8, 0, Math.PI * 2); pincel.fill();
}

// O blindado preto da polícia (desenhado com caixas)
function desenharCaveirao(cx, cy, aoLongoDeY) {
  const comp = 0.32, larg = 0.18; // tamanho em "tiles"
  const [dx, dy] = aoLongoDeY ? [larg, comp] : [comp, larg];
  const base = (fx, fy, h) => { const p = projetar(fx, fy, 0); return [p[0] + cx, p[1] + cy - h]; };
  const caixa = (x0, y0, x1, y1, h0, h1, cores) => {
    poligono([base(x0, y1, h0), base(x1, y1, h0), base(x1, y1, h1), base(x0, y1, h1)], cores[0]);
    poligono([base(x1, y1, h0), base(x1, y0, h0), base(x1, y0, h1), base(x1, y1, h1)], cores[1]);
    poligono([base(x0, y0, h1), base(x1, y0, h1), base(x1, y1, h1), base(x0, y1, h1)], cores[2]);
  };
  caixa(-dx, -dy, dx, dy, 2, 16, [C('#1e1e22'), C('#2b2b30'), C('#3a3a40')]);
  // rodas
  pincel.fillStyle = C('#111111');
  const r1 = base(-dx * 0.6, dy, 3), r2 = base(dx * 0.6, dy, 3);
  [r1, r2].forEach(([x, y]) => { pincel.beginPath(); pincel.ellipse(x, y, 3, 2.2, 0, 0, Math.PI * 2); pincel.fill(); });
  // janelinhas de tiro
  pincel.fillStyle = C('#7a8088');
  const j = base(0, dy, 11);
  pincel.fillRect(j[0] - 6, j[1] - 1, 4, 2);
  pincel.fillRect(j[0] + 2, j[1] - 1, 4, 2);
  // sirene
  const topo = base(0, 0, 17);
  const azul = Math.floor(tempoAtual / 300) % 2 === 0;
  pincel.fillStyle = azul ? '#3b7bff' : '#ff3b3b';
  pincel.beginPath(); pincel.arc(topo[0], topo[1], 2.5, 0, Math.PI * 2); pincel.fill();
  const g = pincel.createRadialGradient(topo[0], topo[1], 0, topo[0], topo[1], 16);
  g.addColorStop(0, azul ? 'rgba(60,120,255,0.5)' : 'rgba(255,60,60,0.5)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  pincel.fillStyle = g;
  pincel.fillRect(topo[0] - 16, topo[1] - 16, 32, 32);
}

function plaquinha(x, y, texto, cor) {
  pincel.font = 'bold 12px sans-serif';
  const larg = pincel.measureText(texto).width + 14;
  const pulo = Math.sin(tempoAtual / 250) * 2;
  poligono([[x - larg / 2, y - 11 + pulo], [x + larg / 2, y - 11 + pulo], [x + larg / 2, y + 7 + pulo], [x - larg / 2, y + 7 + pulo]], cor, '#ffffff', 1.5);
  pincel.fillStyle = '#ffffff';
  pincel.textAlign = 'center';
  pincel.fillText(texto, x, y + 2 + pulo);
}

// Nome de cada zona e quem manda (só no modo "mapa de território")
function desenharRotulosZonas() {
  if (!ui.mapaTerritorio) return;
  for (const z of ZONAS) {
    const tiles = estado.tiles.filter(t => t.zona === z.id);
    if (!tiles.length) continue;
    const [mx, my] = centroDaZona(z.id);
    const cx = mx, cy = my - 30;
    const f = FACCOES[estado.territorio[z.id]];
    const l1 = z.nome.toUpperCase() + (estado.acordos[z.id] ? ' (ACORDO)' : '');
    const l2 = f ? `${f.sigla} · ${f.nome} · ${Math.round(estado.influencia[z.id])}%` : 'Neutra';
    pincel.font = 'bold 12px sans-serif';
    const larg = Math.max(pincel.measureText(l1).width, (pincel.font = '11px sans-serif', pincel.measureText(l2).width)) + 16;
    poligono([[cx - larg / 2, cy - 14], [cx + larg / 2, cy - 14], [cx + larg / 2, cy + 18], [cx - larg / 2, cy + 18]],
      'rgba(20,18,26,0.88)', f ? f.cor : '#bbbbbb', 2);
    pincel.textAlign = 'center';
    pincel.fillStyle = '#ffffff';
    pincel.font = 'bold 12px sans-serif';
    pincel.fillText(l1, cx, cy);
    pincel.fillStyle = f ? misturar(f.cor, '#ffffff', 0.35) : '#cccccc';
    pincel.font = '11px sans-serif';
    pincel.fillText(l2, cx, cy + 13);
  }
}

// Linhas horizontais na parede de terra, uma por degrau
function desenharEstratos(xa, ya, xb, yb, hBaixo, hCima) {
  pincel.beginPath();
  for (let k = Math.ceil(hBaixo + 0.01); k < hCima; k++) {
    const a = projetar(xa, ya, k), b = projetar(xb, yb, k);
    pincel.moveTo(a[0], a[1]);
    pincel.lineTo(b[0], b[1]);
  }
  pincel.strokeStyle = 'rgba(0,0,0,0.16)';
  pincel.lineWidth = 1;
  pincel.stroke();
}

// Faixa de degraus de concreto na parede. ponto(u) devolve a posição na grade.
function degrausNaParede(ponto, hBaixo, hCima) {
  const [ax, ay] = ponto(0.3), [bx, by] = ponto(0.7);
  poligono([projetar(ax, ay, hCima), projetar(bx, by, hCima), projetar(bx, by, hBaixo), projetar(ax, ay, hBaixo)], C('#c9c4b9'));
  pincel.beginPath();
  for (let k = hBaixo + 0.4; k < hCima; k += 0.4) {
    const a = projetar(ax, ay, k), b = projetar(bx, by, k);
    pincel.moveTo(a[0], a[1]);
    pincel.lineTo(b[0], b[1]);
  }
  pincel.strokeStyle = C('#8f8a80');
  pincel.lineWidth = 1;
  pincel.stroke();
  // corrimão
  const c1 = projetar(bx, by, hCima), c2 = projetar(bx, by, hBaixo);
  linha(c1[0] + 1, c1[1] - 5, c2[0] + 1, c2[1] - 5, C('#4a4a4a'), 1);
}

// Árvore, banco e poste ficam em cima da grama (não cimentam o chão)
function chaoDeGrama(tipo) {
  return tipo === 'arvore' || tipo === 'banco' || tipo === 'poste';
}

// Asfalto, faixa no meio, calçada, carros e o calçadão de ondas da orla (como em Copacabana)
function desenharRua(t) {
  const { x, y } = t;
  const mod4 = v => ((v % 4) + 4) % 4; // funciona também nos arredores (x ou y negativos)
  const vertical = mod4(x) === 3, horizontal = mod4(y) === 3;
  const cruzamento = vertical && horizontal;
  const aoLongoDeY = vertical && !horizontal;
  // faixa tracejada no meio (amarela na avenida e na orla, branca nas ruas do subúrbio)
  if (!cruzamento) {
    const avenida = x === M - 1 || y === M - 1 || x === N - 1 || y === N - 1;
    pincel.setLineDash([5, 5]);
    const a = aoLongoDeY ? projetar(x + 0.45, y, 0) : projetar(x, y + 0.45, 0);
    const b = aoLongoDeY ? projetar(x + 0.45, y + 1, 0) : projetar(x + 1, y + 0.45, 0);
    linha(a[0], a[1], b[0], b[1], C(avenida ? '#e8c547' : '#e8e8e8'), 1.2);
    pincel.setLineDash([]);
  }
  detalhesDaRua(t, aoLongoDeY, cruzamento);
  // calçadão na beira do mar
  if (x === N - 1) calcadao(u => projetar(x + 0.78, y + u, 0), u => projetar(x + 1, y + u, 0), v => projetar(x + v, y, 0));
  if (y === N - 1) calcadao(u => projetar(x + u, y + 0.78, 0), u => projetar(x + u, y + 1, 0), v => projetar(x, y + v, 0));
}

// Faixa branca com a onda preta de pedra portuguesa
function calcadao(dentro, fora) {
  poligono([dentro(0), dentro(1), fora(1), fora(0)], C('#efeae0'));
  pincel.beginPath();
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    const a = dentro(u), b = fora(u);
    const f = 0.5 + Math.sin(u * Math.PI * 4) * 0.28;
    const px = a[0] + (b[0] - a[0]) * f, py = a[1] + (b[1] - a[1]) * f;
    if (i === 0) pincel.moveTo(px, py); else pincel.lineTo(px, py);
  }
  pincel.strokeStyle = C('#222222');
  pincel.lineWidth = 1.6;
  pincel.stroke();
}

// ---------- Construções ----------

function desenharObra(t, noite) {
  const c = projetar(t.x + 0.5, t.y + 0.5, t.h);
  desenharObraEm(t, c[0], c[1], noite);
}

// Escolhe o desenho certo para cada tipo de construção
function desenharObraEm(t, cx, cy, noite) {
  const o = t.obra;
  const fechada = !t.preview && zonaFechada(t.zona);
  switch (o.tipo) {
    case 'casa':
      if (noSuburbio(t)) desenharCasaSuburbio(t, cx, cy, o, noite);
      else desenharCasa(cx, cy, o, noite, t.preview ? null : faccaoDoTile(t));
      break;
    case 'escadaria': desenharEscadaria(t); break;
    case 'caixa': desenharCaixaDagua(cx, cy); break;
    case 'birosca': desenharBirosca(cx, cy, o, noite, fechada); break;
    case 'mercadinho': desenharMercadinho(cx, cy, o, noite, fechada); break;
    case 'hortifruti': desenharHortifruti(cx, cy, o, noite, fechada); break;
    case 'roupa': desenharLojaRoupa(cx, cy, o, noite, fechada); break;
    case 'celular': desenharLojaCelular(cx, cy, o, noite, fechada); break;
    case 'pipoca': desenharPipoca(cx, cy, o, noite, fechada); break;
    case 'padaria': case 'salao': case 'acougue': case 'gas': case 'bebidas': case 'oficina':
    case 'lanchonete': case 'farmacia':
      desenharLojaPadrao(cx, cy, o, noite, fechada); break;
    case 'posto': desenharPosto(t, cx, cy, o, noite, fechada); break;
    case 'supermercado': desenharSupermercado(t, cx, cy, o, noite, fechada); break;
    case 'mototaxi': desenharMototaxi(cx, cy, o, noite, fechada); break;
    case 'onibus': desenharPontoOnibus(cx, cy, o, noite); break;
    case 'van': desenharPontoVan(cx, cy, o, noite, fechada); break;
    case 'praca': desenharPraca(t, cx, cy, noite); break;
    case 'arvore': desenharArvore(cx, cy, o); break;
    case 'banco': desenharBanco(cx, cy, false); break;
    case 'poste': desenharPoste(cx, cy, noite); break;
  }
}

// Altura de uma construção em pixels (para o mouse e os avisos)
function alturaObra(t) {
  if (t.tipo === 'mata') return 22;
  if (!t.obra) return 0;
  const o = t.obra;
  if (o.tipo === 'casa') {
    if (noSuburbio(t)) return [30, 30, 30, 58, 90][Math.min(4, o.nivel)];
    if (o.nivel === 0) return 20;
    return NIVEIS_CASA[Math.min(o.nivel, NIVEIS_CASA.length - 1)].andares * CONFIG.alturaAndar + (o.nivel >= 2 ? 14 : 4);
  }
  const alturas = { birosca: 34, mercadinho: 40, hortifruti: 34, roupa: 38, celular: 36, pipoca: 28,
    padaria: 38, salao: 38, acougue: 38, gas: 38, bebidas: 38, oficina: 38, lanchonete: 38, farmacia: 38,
    posto: 42, supermercado: 46, mototaxi: 36, onibus: 28, van: 32,
    caixa: 48, praca: 26, arvore: 26, banco: 8, poste: 30 };
  return alturas[o.tipo] || 0;
}

function desenharBarraco(cx, cy, o, noite) {
  const sem = o.var, s = 0.64, alt = 15;
  const madeira = rnd(sem, 1) < 0.5 ? '#a8743f' : '#c39a63';
  caixaIso(cx, cy, s, 0, alt, C(madeira), C(escurecer(madeira, 0.78)), null);
  // tábuas
  pincel.beginPath();
  for (let u = 0.14; u < 1; u += 0.17) {
    for (const lado of ['esq', 'dir']) {
      const a = pFace(lado, cx, cy, s, u, 0), b = pFace(lado, cx, cy, s, u, alt);
      pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
    }
  }
  pincel.strokeStyle = 'rgba(50,30,10,0.35)';
  pincel.lineWidth = 1;
  pincel.stroke();
  // porta e janelinha
  quadFace('esq', cx, cy, s, 0.2, 0, 0.42, 11, C('#4a3020'));
  const acesa = noite && o.moradores > 0;
  quadFace('dir', cx, cy, s, 0.45, 6, 0.72, 11, acesa ? '#ffd86b' : C('#3a2a1c'));
  // telhado de zinco, um pouco maior que a casa e inclinado
  const a = TW / 2 * (s + 0.1), b = TH / 2 * (s + 0.1), yT = cy - alt;
  const telhado = [[cx, yT - b - 4], [cx + a, yT - 2], [cx, yT + b], [cx - a, yT - 1]];
  poligono(telhado, C('#9ea7ad'));
  pincel.beginPath();
  for (let f = -0.8; f <= 0.8; f += 0.27) {
    const p = pTopo(cx, yT - 1.5, s + 0.1, f, -1), q = pTopo(cx, yT - 1.5, s + 0.1, f, 1);
    pincel.moveTo(p[0], p[1]); pincel.lineTo(q[0], q[1]);
  }
  pincel.strokeStyle = 'rgba(60,70,75,0.45)';
  pincel.stroke();
  // lona azul
  if (rnd(sem, 2) > 0.45) {
    poligono([[cx, yT - b - 4], [cx + a, yT - 2], [cx + a * 0.15, yT + b * 0.55]], C('#2c6fbf'));
  }
  // pneus segurando o telhado
  pincel.fillStyle = C('#1f1f1f');
  const qtd = 1 + Math.floor(rnd(sem, 3) * 2);
  for (let i = 0; i < qtd; i++) {
    const p = pTopo(cx, yT - 2, s, rnd(sem, 4 + i) - 0.5, rnd(sem, 6 + i) - 0.5);
    pincel.beginPath(); pincel.ellipse(p[0], p[1], 3.2, 1.8, 0, 0, Math.PI * 2); pincel.fill();
  }
}

// Cada andar escolhe um material: tijolo à mostra, reboco cinza ou parede pintada
function materialDoAndar(o, i, andares) {
  const tijolo = { cor: '#c4673d', tijolo: true };
  if (o.nivel === 1) return tijolo;
  if (i === andares - 1 && andares >= 2 && rnd(o.var, 40 + i) > 0.35) return tijolo; // último andar ainda sem reboco
  const r = rnd(o.var, 20 + i);
  if (r < 0.55) return { cor: CORES_PINTURA[Math.floor(rnd(o.var, 30 + i) * CORES_PINTURA.length)], tijolo: false };
  if (r < 0.8) return { cor: '#b9b4aa', tijolo: false };
  return tijolo;
}

function desenharCasa(cx, cy, o, noite, faccao) {
  if (o.nivel === 0) return desenharBarraco(cx, cy, o, noite);
  const def = NIVEIS_CASA[o.nivel];
  const AA = CONFIG.alturaAndar;
  // Detalhes do térreo: muro pintado do clube, pixação do clube, sigla da facção da zona
  const clube = clubeDaCasa(o);
  const muro = clube && rnd(o.var, 82) < 0.25 ? clube : null;
  const pixoClube = clube && !muro && rnd(o.var, 83) < 0.4 ? clube : null;
  const pixoFaccao = faccao && rnd(o.var, 85) < 0.45 ? faccao : null;
  let base = 0, s = 0.7;
  for (let i = 0; i < def.andares; i++) {
    // cada andar novo avança um pouquinho para fora: é o "puxadinho"
    s = Math.min(0.88, 0.7 + i * 0.05 + (i > 0 ? rnd(o.var, 10 + i) * 0.03 : 0));
    const mat = materialDoAndar(o, i, def.andares);
    const terreo = i === 0;
    desenharAndar(cx, cy, s, base, AA, mat, {
      porta: terreo, acesa: noite && o.moradores > 0, semente: o.var + i * 31,
      muro: terreo ? muro : null, pixoClube: terreo ? pixoClube : null, pixoFaccao: terreo ? pixoFaccao : null,
      textoPixo: clube ? clube.pixos[Math.floor(rnd(o.var, 84) * clube.pixos.length)] : '',
    });
    base += AA;
  }
  if (o.nivel === 1) telhadoFibrocimento(cx, cy, s, base, o);
  else desenharLaje(cx, cy, s, base, o, clube);
}

// Torcida da casa: sorteada pela semente da casa (nada a ver com a facção da zona)
function clubeDaCasa(o) {
  if (!o || o.tipo !== 'casa') return null;
  const r = rnd(o.var, 80);
  if (r < 0.30) return CLUBES.flamengo;
  if (r < 0.45) return CLUBES.vasco;
  if (r < 0.57) return CLUBES.fluminense;
  if (r < 0.67) return CLUBES.botafogo;
  return null;
}

// Pinta um retângulo com as listras do clube (bandeira, muro ou camisa)
function padraoClube(clube, x, y, l, a) {
  const [c1, c2, c3] = clube.cores;
  pincel.fillStyle = C(c1);
  pincel.fillRect(x, y, l, a);
  pincel.fillStyle = C(c2);
  if (clube.padrao === 'horizontal') {          // rubro-negro: listras deitadas
    for (let i = 1; i < 4; i += 2) pincel.fillRect(x, y + a * i / 4, l, a / 4);
  } else if (clube.padrao === 'vertical') {      // alvinegro: listras em pé
    for (let i = 1; i < 5; i += 2) pincel.fillRect(x + l * i / 5, y, l / 5, a);
  } else if (clube.padrao === 'tricolor') {      // grená, branco, verde, branco, grená
    [c1, c2, c3, c2, c1].forEach((c, i) => { pincel.fillStyle = C(c); pincel.fillRect(x + l * i / 5, y, l / 5 + 0.3, a); });
  } else if (clube.padrao === 'diagonal') {      // faixa diagonal branca no preto
    pincel.beginPath();
    pincel.moveTo(x, y); pincel.lineTo(x + l * 0.3, y); pincel.lineTo(x + l, y + a * 0.7);
    pincel.lineTo(x + l, y + a); pincel.lineTo(x + l * 0.7, y + a); pincel.lineTo(x, y + a * 0.3);
    pincel.closePath();
    pincel.fill();
  }
}

// Prepara o pincel para desenhar "deitado" numa parede (x ao longo da parede, y para baixo)
function naParede(lado, cx, cy, s, u, v) {
  const p = pFace(lado, cx, cy, s, u, v);
  pincel.save();
  pincel.translate(p[0], p[1]);
  pincel.transform(1, lado === 'esq' ? 0.5 : -0.5, 0, 1, 0, 0);
}

// Pixação: texto torto e apertado na parede
function pixar(lado, cx, cy, s, u, v, texto, cor, tamanho) {
  naParede(lado, cx, cy, s, u, v);
  pincel.font = `bold ${tamanho}px Impact, "Arial Narrow", sans-serif`;
  pincel.textAlign = 'left';
  const maximo = TW / 2 * s * (1 - u) - 1.5;
  const largura = pincel.measureText(texto).width;
  if (largura > maximo) pincel.scale(maximo / largura, 1);
  pincel.rotate(-0.04);
  pincel.fillStyle = cor;
  pincel.fillText(texto, 0, 0);
  pincel.restore();
}

function bandeira(x, y, clube) {
  linha(x, y, x, y - 17, C('#555555'), 1);
  const onda = Math.sin(tempoAtual / 260 + x * 0.3);
  pincel.save();
  pincel.translate(x, y - 17);
  pincel.transform(1, 0.1 + onda * 0.06, 0, 1, 0, 0);
  padraoClube(clube, 0, 0, 11, 7);
  pincel.restore();
}

function camisa(x, y, clube) {
  pincel.save();
  pincel.translate(x - 2.5, y);
  pincel.fillStyle = C(clube.cores[0]);
  pincel.fillRect(-1.3, 0, 7.6, 1.8); // mangas
  padraoClube(clube, 0, 0, 5, 5.5);
  pincel.restore();
}

function desenharAndar(cx, cy, s, base, alt, mat, op) {
  caixaIso(cx, cy, s, base, alt, C(mat.cor), C(escurecer(mat.cor, 0.78)), null);
  if (mat.tijolo) {
    pincel.beginPath();
    for (let v = base + 3; v < base + alt - 1; v += 3) {
      for (const lado of ['esq', 'dir']) {
        const a = pFace(lado, cx, cy, s, 0, v), b = pFace(lado, cx, cy, s, 1, v);
        pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
      }
    }
    pincel.strokeStyle = 'rgba(90,35,15,0.28)';
    pincel.lineWidth = 0.8;
    pincel.stroke();
  }
  // muro pintado com as cores do clube
  if (op.muro) {
    naParede('dir', cx, cy, s, 0, base);
    padraoClube(op.muro, 0, -(alt - 2), TW / 2 * s, alt - 2);
    pincel.restore();
  }
  // viga de concreto no topo do andar
  quadFace('esq', cx, cy, s, 0, base + alt - 2, 1, base + alt, C('#a7a39b'));
  quadFace('dir', cx, cy, s, 0, base + alt - 2, 1, base + alt, C('#8e8a83'));
  // porta (só no térreo)
  if (op.porta) quadFace('esq', cx, cy, s, 0.14, base, 0.34, base + alt * 0.72, C('#5b3a24'));
  // janelas: acesas à noite quando tem gente
  const vidro = k => (op.acesa && rnd(op.semente, k) > 0.3) ? '#ffd86b' : C('#34485c');
  const v1 = base + alt * 0.35, v2 = base + alt * 0.75;
  janela('esq', cx, cy, s, 0.55, v1, 0.82, v2, vidro(1));
  janela('dir', cx, cy, s, 0.2, v1, 0.45, v2, vidro(2));
  if (s > 0.76) janela('dir', cx, cy, s, 0.6, v1, 0.84, v2, vidro(3));
  // pixações no térreo
  if (op.pixoClube) pixar('dir', cx, cy, s, 0.08, base + 1.5, op.textoPixo, C(op.pixoClube.cores[0] === '#ffffff' ? '#111111' : op.pixoClube.cores[0]), 5);
  if (op.pixoFaccao) pixar('esq', cx, cy, s, 0.38, base + 1.5, op.pixoFaccao.sigla, C(escurecer(op.pixoFaccao.cor, 0.85)), 4.5);
}

function janela(lado, cx, cy, s, u1, v1, u2, v2, corVidro) {
  quadFace(lado, cx, cy, s, u1 - 0.03, v1 - 1, u2 + 0.03, v2 + 1, C('#e3dfd5'));
  quadFace(lado, cx, cy, s, u1, v1, u2, v2, corVidro);
}

// Casa de alvenaria ainda sem laje: telhado de telha ondulada com tijolos em cima
function telhadoFibrocimento(cx, cy, s, base, o) {
  const yT = cy - base;
  const a = TW / 2 * (s + 0.06), b = TH / 2 * (s + 0.06);
  poligono([[cx, yT - b - 3], [cx + a, yT - 1], [cx, yT + b], [cx - a, yT - 1]], C('#b8b6ae'));
  pincel.beginPath();
  for (let f = -0.8; f <= 0.8; f += 0.2) {
    const p = pTopo(cx, yT - 1, s + 0.06, -1, f), q = pTopo(cx, yT - 1, s + 0.06, 1, f);
    pincel.moveTo(p[0], p[1]); pincel.lineTo(q[0], q[1]);
  }
  pincel.strokeStyle = 'rgba(90,90,85,0.4)';
  pincel.stroke();
  pincel.fillStyle = C('#b5532f');
  const p = pTopo(cx, yT - 2, s, rnd(o.var, 50) - 0.5, rnd(o.var, 51) - 0.5);
  pincel.fillRect(p[0] - 2, p[1] - 2, 4, 3);
}

// A laje: concreto, ferros de espera (pronta para subir mais), caixa d'água azul, varal e antena
function desenharLaje(cx, cy, s, base, o, clube) {
  caixaIso(cx, cy, s + 0.03, base, 2, C('#9c9890'), C('#85817a'), C('#a8a49c'));
  const yT = cy - base - 2;
  const sl = s + 0.03;
  // ferros de espera nos cantos
  if (o.nivel < NIVEIS_CASA.length - 1) {
    pincel.beginPath();
    for (const [fx, fy] of [[-0.82, -0.82], [0.82, -0.82], [0.82, 0.82], [-0.82, 0.82]]) {
      const p = pTopo(cx, yT, sl, fx, fy);
      pincel.moveTo(p[0], p[1]); pincel.lineTo(p[0], p[1] - 6);
      pincel.moveTo(p[0] + 1.5, p[1]); pincel.lineTo(p[0] + 1.5, p[1] - 5);
    }
    pincel.strokeStyle = C('#5a4636');
    pincel.lineWidth = 1;
    pincel.stroke();
  }
  // varal com roupa colorida
  if (rnd(o.var, 60) > 0.4) {
    const a = pTopo(cx, yT, sl, -0.6, 0.5), b = pTopo(cx, yT, sl, 0.5, 0.5);
    linha(a[0], a[1], a[0], a[1] - 8, C('#6b6b6b'), 1);
    linha(b[0], b[1], b[0], b[1] - 8, C('#6b6b6b'), 1);
    linha(a[0], a[1] - 8, b[0], b[1] - 8, C('#dddddd'), 0.7);
    for (let i = 1; i <= 3; i++) {
      const u = i / 4;
      const px = a[0] + (b[0] - a[0]) * u, py = a[1] - 8 + (b[1] - a[1]) * u;
      if (clube && i <= 2) {
        camisa(px, py, clube); // camisa do time secando no varal
      } else {
        pincel.fillStyle = C(CORES_PINTURA[Math.floor(rnd(o.var, 61 + i) * CORES_PINTURA.length)]);
        pincel.fillRect(px - 1.5, py, 3, 4);
      }
    }
  }
  // antena parabólica
  if (rnd(o.var, 70) > 0.55) {
    const p = pTopo(cx, yT, sl, 0.55, -0.45);
    linha(p[0], p[1], p[0], p[1] - 5, C('#777777'), 1);
    pincel.beginPath();
    pincel.ellipse(p[0] - 1, p[1] - 7, 4, 2.5, -0.5, 0, Math.PI * 2);
    pincel.fillStyle = C('#d4d4d0');
    pincel.fill();
  }
  // caixa d'água azul (a famosa caixa de polietileno)
  const p = pTopo(cx, yT, sl, -0.45, -0.45);
  cilindro(p[0], p[1], 6, 7, '#1f6fc5');
  // bandeira do time na laje
  if (clube && rnd(o.var, 81) > 0.45) {
    const b = pTopo(cx, yT, sl, 0.75, 0.15);
    bandeira(b[0], b[1], clube);
  }
}

function desenharEscadaria(t) {
  const { x, y, h } = t;
  const k = 0.1;
  poligono([projetar(x + k, y + k, h), projetar(x + 1 - k, y + k, h), projetar(x + 1 - k, y + 1 - k, h), projetar(x + k, y + 1 - k, h)], C('#bcb7ac'));
  // Para que lado ela desce? (para o vizinho mais baixo)
  let direcao = null, menor = h;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const v = t.preview ? null : tileEm(x + dx, y + dy);
    if (v && v.h < menor) { menor = v.h; direcao = dx !== 0 ? 'x' : 'y'; }
  }
  if (t.preview) direcao = 'x';
  if (!direcao) return; // plano: é um beco cimentado
  pincel.beginPath();
  for (const f of [0.22, 0.38, 0.54, 0.7, 0.86]) {
    const a = direcao === 'x' ? projetar(x + f, y + 0.12, h) : projetar(x + 0.12, y + f, h);
    const b = direcao === 'x' ? projetar(x + f, y + 0.88, h) : projetar(x + 0.88, y + f, h);
    pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
  }
  pincel.strokeStyle = C('#8f8a80');
  pincel.lineWidth = 1;
  pincel.stroke();
}

function desenharBirosca(cx, cy, o, noite, fechada) {
  const s = 0.74, alt = 19;
  const cor = ['#f2c94c', '#94c973', '#7fb3d5', '#e9a3b5'][o.var % 4];
  caixaIso(cx, cy, s, 0, alt, C(cor), C(escurecer(cor, 0.78)), null);
  // faixa vermelha de propaganda
  quadFace('dir', cx, cy, s, 0.08, alt - 6, 0.92, alt - 1.5, C('#c0392b'));
  // balcão aberto
  quadFace('esq', cx, cy, s, 0.12, 4, 0.88, 14, noite ? '#ffcf6b' : C('#3b2a1e'));
  quadFace('esq', cx, cy, s, 0.1, 0, 0.9, 5, C('#d9d2c3'));
  // garrafas na prateleira
  pincel.fillStyle = C('#2e7d32');
  for (let u = 0.2; u < 0.85; u += 0.1) {
    const p = pFace('esq', cx, cy, s, u, 11);
    pincel.fillRect(p[0] - 0.7, p[1] - 3, 1.4, 3);
  }
  // fechada (tiroteio/operação): porta de aço baixada
  if (fechada) {
    quadFace('esq', cx, cy, s, 0.1, 0, 0.9, 15, C('#8d9196'));
    pincel.beginPath();
    for (let v = 1.5; v < 15; v += 1.8) {
      const a = pFace('esq', cx, cy, s, 0.1, v), b = pFace('esq', cx, cy, s, 0.9, v);
      pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
    }
    pincel.strokeStyle = 'rgba(40,40,40,0.45)';
    pincel.lineWidth = 0.7;
    pincel.stroke();
  }
  // toldo listrado
  const ox = -TW / 2 * 0.22, oy = TH / 2 * 0.22 + 3;
  for (let i = 0; i < 6; i++) {
    const u1 = 0.05 + i * 0.15, u2 = u1 + 0.15;
    const a = pFace('esq', cx, cy, s, u1, alt - 2), b = pFace('esq', cx, cy, s, u2, alt - 2);
    poligono([a, b, [b[0] + ox, b[1] + oy], [a[0] + ox, a[1] + oy]], C(i % 2 ? '#f4efe6' : '#d63c3c'));
  }
  // laje
  caixaIso(cx, cy, s + 0.03, alt, 2, C('#9c9890'), C('#85817a'), C('#a8a49c'));
  // placa
  const yp = cy - alt - 20;
  pincel.fillStyle = C('#fff4d6');
  pincel.fillRect(cx - 17, yp, 34, 10);
  pincel.strokeStyle = C('#c0392b');
  pincel.lineWidth = 1;
  pincel.strokeRect(cx - 17, yp, 34, 10);
  linha(cx - 10, yp + 10, cx - 10, yp + 15, C('#555555'), 1);
  linha(cx + 10, yp + 10, cx + 10, yp + 15, C('#555555'), 1);
  pincel.fillStyle = C('#c0392b');
  pincel.font = 'bold 7px sans-serif';
  pincel.textAlign = 'center';
  const letreiro = (o.nome || 'Birosca').split(' ')[0].toUpperCase();
  const largura = pincel.measureText(letreiro).width;
  pincel.save();
  pincel.translate(cx, yp + 7.5);
  if (largura > 31) pincel.scale(31 / largura, 1); // nome comprido: aperta para caber na placa
  pincel.fillText(letreiro, 0, 0);
  pincel.restore();
  // engradados de bebida
  caixaIso(cx + 25, cy + 4, 0.14, 0, 4, C('#d4a017'), C('#a87d0f'), C('#e8b923'));
  caixaIso(cx + 25, cy + 4, 0.14, 4, 4, C('#c0392b'), C('#962d22'), C('#d64535'));
}

function desenharCaixaDagua(cx, cy) {
  caixaIso(cx, cy, 0.5, 0, 3, C('#a19c92'), C('#8a857c'), C('#b3ada2'));
  const alt = 24;
  // os quatro pés
  pincel.beginPath();
  for (const [fx, fy] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) {
    const p = pTopo(cx, cy - 3, 0.5, fx, fy);
    pincel.moveTo(p[0], p[1]); pincel.lineTo(p[0], p[1] - alt);
  }
  pincel.strokeStyle = C('#5f5f5f');
  pincel.lineWidth = 2;
  pincel.stroke();
  caixaIso(cx, cy, 0.42, 3 + alt, 2, C('#7d7d7d'), C('#666666'), C('#8f8f8f'));
  cilindro(cx, cy - 5 - alt, 12, 16, '#1f6fc5');
}

function desenharMata(t) {
  const c = projetar(t.x + 0.5, t.y + 0.5, t.h);
  const sem = t.x * 31 + t.y * 17;
  const arvores = [];
  for (let i = 0; i < 4; i++) arvores.push([rnd(sem, i) * 1.3 - 0.65, rnd(sem, i + 10) * 1.3 - 0.65, i]);
  arvores.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
  for (const [fx, fy, i] of arvores) {
    const p = pTopo(c[0], c[1], 1, fx, fy);
    const r = 6 + rnd(sem, i + 20) * 5;
    linha(p[0], p[1], p[0], p[1] - r, C('#5b3b22'), 2);
    pincel.fillStyle = C(['#2f5a2a', '#3b6e32', '#467d3a', '#356329'][i % 4]);
    pincel.beginPath(); pincel.arc(p[0], p[1] - r - 3, r, 0, Math.PI * 2); pincel.fill();
    pincel.fillStyle = C('#4f8a40');
    pincel.beginPath(); pincel.arc(p[0] - r * 0.3, p[1] - r - 5, r * 0.45, 0, Math.PI * 2); pincel.fill();
  }
}

// Postes de luz com o "gato": fios emaranhados de poste em poste
// Lista dos postes da avenida (calculada uma vez): posição, topo e quadrado onde ficam
let postesGato = null;
function listaPostesGato() {
  if (postesGato) return postesGato;
  const pontos = [];
  for (let i = 1; i < M - 1; i += 3) pontos.push([i + 0.5, M - 1 + 0.15]);
  pontos.push([M - 1 + 0.15, M - 1 + 0.15]);
  for (let j = M - 3; j > 0; j -= 3) pontos.push([M - 1 + 0.15, j + 0.5]);
  postesGato = pontos.map(([x, y]) => {
    const b = projetar(x, y, 0);
    return { base: b, x: b[0], y: b[1] - 32, tileX: Math.floor(x), tileY: Math.floor(y) };
  });
  return postesGato;
}

// Desenha os postes que ficam neste quadrado (chamado na ordem de desenho,
// para as casas do subúrbio que estão na frente cobrirem os postes certinho)
function desenharPostesDoTile(t, noite) {
  const lista = listaPostesGato();
  lista.forEach((poste, i) => {
    if (poste.tileX !== t.x || poste.tileY !== t.y) return;
    // fios até o poste anterior (o emaranhado do "gato")
    if (i > 0) {
      const ant = lista[i - 1];
      pincel.strokeStyle = C('#1d1d1d');
      pincel.lineWidth = 0.8;
      for (let k = 0; k < 4; k++) {
        const queda = 5 + k * 3 + rnd(i, k) * 4;
        pincel.beginPath();
        pincel.moveTo(ant.x, ant.y + k * 1.5);
        pincel.quadraticCurveTo((ant.x + poste.x) / 2, (ant.y + poste.y) / 2 + queda, poste.x, poste.y + k * 1.5);
        pincel.stroke();
      }
    }
    const { x, y, base: b } = poste;
    linha(b[0], b[1], x, y - 2, C('#575757'), 2.2);
    linha(x - 6, y + 2, x + 6, y + 2, C('#575757'), 1.5);
    pincel.strokeStyle = C('#1d1d1d');
    pincel.lineWidth = 0.7;
    pincel.beginPath();
    for (let k = 0; k < 3; k++) {
      pincel.ellipse(x + (rnd(i, k + 5) - 0.5) * 6, y + 6 + k * 2, 3 + rnd(i, k) * 3, 1.5, rnd(i, k + 9), 0, Math.PI * 2);
    }
    pincel.stroke();
    if (noite) {
      const g = pincel.createRadialGradient(x, y - 3, 0, x, y - 3, 22);
      g.addColorStop(0, 'rgba(255,220,140,0.55)');
      g.addColorStop(1, 'rgba(255,220,140,0)');
      pincel.fillStyle = g;
      pincel.fillRect(x - 22, y - 25, 44, 44);
    }
    pincel.fillStyle = noite ? '#ffe7a0' : C('#dddddd');
    pincel.beginPath(); pincel.arc(x, y - 3, 2.2, 0, Math.PI * 2); pincel.fill();
  });
}

// Ícones de aviso em cima das construções com problema
function desenharAvisos(tempo) {
  const pulo = Math.sin(tempo / 300) * 2;
  for (const t of ordem) {
    if (!t.obra) continue;
    const o = t.obra;
    let tipo = null;
    if ((o.tipo === 'casa' || ehComercio(o.tipo) || ehTransporte(t)) && !t.acesso) tipo = 'acesso';
    else if (o.tipo === 'escadaria' && !t.conectado) tipo = 'acesso';
    else if (o.tipo === 'casa' && !t.agua) tipo = 'agua';
    if (!tipo) continue;
    const c = projetar(t.x + 0.5, t.y + 0.5, t.h);
    const x = c[0], y = c[1] - alturaObra(t) - 12 + pulo;
    pincel.beginPath();
    pincel.arc(x, y, tipo === 'acesso' && o.tipo === 'escadaria' ? 5 : 7, 0, Math.PI * 2);
    pincel.fillStyle = tipo === 'acesso' ? '#e53935' : '#ffffff';
    pincel.fill();
    pincel.strokeStyle = 'rgba(0,0,0,0.4)';
    pincel.lineWidth = 1;
    pincel.stroke();
    if (tipo === 'acesso') {
      pincel.fillStyle = '#ffffff';
      pincel.font = 'bold 10px sans-serif';
      pincel.textAlign = 'center';
      pincel.fillText('!', x, y + 3.5);
    } else {
      // gotinha azul (falta água)
      pincel.fillStyle = '#1f6fc5';
      pincel.beginPath();
      pincel.moveTo(x, y - 5);
      pincel.quadraticCurveTo(x + 4, y, x, y + 4);
      pincel.quadraticCurveTo(x - 4, y, x, y - 5);
      pincel.fill();
    }
  }
}

// Setinha em cima da construção sob o mouse / selecionada
function desenharMarcadores(tempo) {
  const alvos = [];
  if (ui.selecionado && ui.selecionado.obra) alvos.push([ui.selecionado, '#ffd23f']);
  if (ui.hover && (ui.hover.obra || ui.hover.tipo === 'mata') && ui.hover !== ui.selecionado) alvos.push([ui.hover, '#ffffff']);
  const pulo = Math.sin(tempo / 200) * 3;
  for (const [t, cor] of alvos) {
    const c = projetar(t.x + 0.5, t.y + 0.5, t.h);
    const y = c[1] - alturaObra(t) - 24 + pulo;
    poligono([[c[0] - 6, y], [c[0] + 6, y], [c[0], y + 8]], cor, 'rgba(0,0,0,0.5)', 1);
  }
}

// ---------- Cena completa ----------

// Área de alcance mostrada no mapa: azul = água, amarelo = comércio, verde = praças e enfeites
function raioPreview() {
  const temRaio = tipo => OBRAS[tipo] && OBRAS[tipo].raio;
  let centro = null, tipo = null;
  if (temRaio(ui.ferramenta) && ui.hover) {
    centro = ui.hover; tipo = ui.ferramenta;
  } else if (ui.selecionado && ui.selecionado.obra && temRaio(ui.selecionado.obra.tipo)) {
    centro = ui.selecionado; tipo = ui.selecionado.obra.tipo;
  }
  if (!centro) return null;
  const cat = OBRAS[tipo].categoria;
  const cor = tipo === 'caixa' ? 'rgba(80,160,255,0.28)' : cat === 'comercio' ? 'rgba(255,200,60,0.28)' : 'rgba(120,220,90,0.28)';
  return { centro, raio: OBRAS[tipo].raio, cor };
}

function desenharCena(tempo) {
  const W = canvas.clientWidth, H = canvas.clientHeight;
  const hora = horaAtual();
  definirIluminacao(hora);
  pincel = ctx;
  tempoAtual = tempo;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  desenharFundo(W, H, hora, tempo);

  ctx.setTransform(dpr * camera.zoom, 0, 0, dpr * camera.zoom, dpr * camera.x, dpr * camera.y);
  const raio = raioPreview();
  const noite = luzDoDia(hora) < 0.4;
  // Só desenha o que aparece na tela (o mapa é grande)
  const margemCima = 170 * camera.zoom;
  for (const t of ordem) {
    const p = projetar(t.x + 0.5, t.y + 0.5, t.h);
    const sx = p[0] * camera.zoom + camera.x, sy = p[1] * camera.zoom + camera.y;
    const margemBaixo = (t.h * HZ + 80) * camera.zoom;
    if (sx < -TW * camera.zoom || sx > W + TW * camera.zoom || sy < -margemCima || sy > H + margemBaixo) continue;
    if (t.fundo) { desenharArredor(t, noite); continue; }
    desenharTile(t, raio);
    if (t.tipo === 'mata') desenharMata(t);
    if (t.obra) desenharObra(t, noite);
    if (t.tipo === 'rua') desenharPostesDoTile(t, noite);
  }
  desenharConflitos();
  desenharRotulosZonas();
  desenharAvisos(tempo);
  desenharMarcadores(tempo);
}

// Desenha um mini-ícone de uma construção (para os botões da barra)
function desenharIcone(canvasIcone, tipo) {
  const c = canvasIcone.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvasIcone.width, canvasIcone.height);
  const antigo = pincel;
  pincel = c;
  definirIluminacao(12);
  const escala = 0.62;
  c.setTransform(escala, 0, 0, escala, canvasIcone.width / 2, canvasIcone.height * 0.66);
  const t = { x: 0, y: 0, h: 0, preview: true };
  const [x0, y0] = projetar(0.5, 0.5, 0);
  c.translate(-x0, -y0);
  // um pedacinho de chão
  const p = [projetar(0, 0, 0), projetar(1, 0, 0), projetar(1, 1, 0), projetar(0, 1, 0)];
  poligono([p[3], p[2], projetar(1, 1, -0.6), projetar(0, 1, -0.6)], C('#9a5a34'));
  poligono([p[2], p[1], projetar(1, 0, -0.6), projetar(1, 1, -0.6)], C('#7a4428'));
  poligono(p, C(tipo === 'escadaria' || chaoDeGrama(tipo) ? '#6f9a4a' : '#aba493'));
  const centro = projetar(0.5, 0.5, 0);
  t.obra = { tipo, nivel: 0, moradores: 0, var: 4, nome: 'Bar' };
  desenharObraEm(t, centro[0], centro[1], false);
  pincel = antigo;
}
