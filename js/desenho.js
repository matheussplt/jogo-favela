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
let tempoAtual = 0;
let luzAtual = 1;          // 1 = sol a pino, 0 = noite (para a força das sombras)        // milissegundos desde o início (para as bandeiras balançarem)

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
  // de dia a luz é um pouco quente (o sol do Rio), como no fim de tarde do Cities: Skylines
  const r = (1 - (1 - luz) * 0.72);
  const g = (1 - (1 - luz) * 0.66) * (1 - crep * 0.12) * (1 - luz * 0.03);
  const b = (1 - (1 - luz) * 0.42) * (1 - crep * 0.28) * (1 - luz * 0.1);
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

// ---------- Texturas (geradas no próprio jogo: nada de imagens) ----------
// Desenhadas em cinza transparente, então servem para qualquer cor de parede ou chão.
const texturas = new Map(); // contexto → { grao, tijolo, pastilha }
function criarTextura(larg, alt, desenhar) {
  const c = document.createElement('canvas');
  c.width = larg; c.height = alt;
  desenhar(c.getContext('2d'), larg, alt);
  return c;
}
function textura(nome) {
  let t = texturas.get(pincel);
  if (!t) {
    let semente = 7;
    const sorte = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
    const grao = criarTextura(96, 96, (g, w, h) => {
      for (let i = 0; i < 900; i++) {
        g.fillStyle = sorte() < 0.5 ? `rgba(0,0,0,${0.05 + sorte() * 0.09})` : `rgba(255,255,255,${0.04 + sorte() * 0.08})`;
        g.fillRect(Math.floor(sorte() * w), Math.floor(sorte() * h), 1 + Math.floor(sorte() * 2), 1);
      }
    });
    const tijolo = criarTextura(12, 6, (g) => {
      g.fillStyle = 'rgba(70,25,10,0.32)';
      g.fillRect(0, 2, 12, 0.8); g.fillRect(0, 5, 12, 0.8);       // argamassa deitada
      g.fillRect(3, 0, 0.8, 2); g.fillRect(9, 3, 0.8, 2);         // juntas em pé (desencontradas)
      g.fillStyle = 'rgba(255,200,170,0.10)';
      g.fillRect(0, 0, 6, 2); g.fillRect(6, 3, 6, 2);             // tijolos um pouco diferentes
    });
    const pastilha = criarTextura(4, 4, (g) => {
      g.fillStyle = 'rgba(255,255,255,0.16)';
      g.fillRect(0, 0, 4, 0.6); g.fillRect(0, 0, 0.6, 4);
    });
    t = {};
    for (const [n, cv] of [['grao', grao], ['tijolo', tijolo], ['pastilha', pastilha]]) t[n] = pincel.createPattern(cv, 'repeat');
    texturas.set(pincel, t);
  }
  return t[nome];
}
// Desenhar com detalhe? (longe demais, ou nos arredores com névoa, não precisa: fica mais leve)
let desenhandoArredor = false;
function comDetalhe() {
  return pincel !== ctx || (camera.zoom >= 0.7 && !desenhandoArredor);
}
// Pinta uma textura numa parede isométrica, inclinada junto com a parede
function texturaNaParede(nome, lado, pts) {
  const pad = textura(nome);
  if (!pad) return;
  if (pad.setTransform && nome !== 'grao') pad.setTransform(new DOMMatrix([1, lado === 'esq' ? 0.5 : -0.5, 0, 1, pts[0][0], pts[0][1]]));
  poligono(pts, null);
  pincel.fillStyle = pad;
  pincel.fill();
}

// Uma "caixa" isométrica: s = tamanho da base (0 a 1), base = altura onde começa, alt = altura da caixa
// Com detalhe: degradê de luz (claro em cima, sombra no pé), textura de reboco e bordas iluminadas.
//   tex: 'tijolo' ou 'pastilha' para trocar o reboco
function caixaIso(cx, cy, s, base, alt, corEsq, corDir, corTopo, tex) {
  const a = TW / 2 * s, b = TH / 2 * s;
  const y0 = cy - base, y1 = cy - base - alt;
  const esq = [[cx - a, y0], [cx, y0 + b], [cx, y1 + b], [cx - a, y1]];
  const dir = [[cx, y0 + b], [cx + a, y0], [cx + a, y1], [cx, y1 + b]];
  poligono(esq, corEsq);
  poligono(dir, corDir);
  if (alt >= 5 && s >= 0.2 && comDetalhe()) {
    if (tex) { texturaNaParede(tex, 'esq', esq); texturaNaParede(tex, 'dir', dir); }
    // luz: um pouco mais claro em cima, sombra de contato no pé da parede
    const g = pincel.createLinearGradient(0, y1, 0, y0 + b);
    g.addColorStop(0, 'rgba(255,244,225,0.13)');
    g.addColorStop(0.75, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(25,15,8,0.22)');
    pincel.beginPath();
    for (const pts of [esq, dir]) { pincel.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < 4; i++) pincel.lineTo(pts[i][0], pts[i][1]); pincel.closePath(); }
    pincel.fillStyle = g;
    pincel.fill();
    // quina da frente e borda de cima pegando luz
    pincel.beginPath();
    pincel.moveTo(cx - a, y1); pincel.lineTo(cx, y1 + b); pincel.lineTo(cx + a, y1);
    pincel.moveTo(cx, y1 + b); pincel.lineTo(cx, y0 + b);
    pincel.strokeStyle = 'rgba(255,250,235,0.32)';
    pincel.lineWidth = 0.7;
    pincel.stroke();
  }
  if (corTopo) {
    poligono([[cx, y1 - b], [cx + a, y1], [cx, y1 + b], [cx - a, y1]], corTopo);
  }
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
// O fundo é PRESO AO MAPA (como no Cities: Skylines): a linha do horizonte, o mar,
// as serras ao longe e os morros da Zona Sul andam e crescem junto com o mapa.
// Só o céu, o sol, a lua e as estrelas ficam parados (estão "no infinito").

const HORIZONTE_MUNDO = -150; // altura do horizonte, em pixels do mundo

// Altura da crista da serra ao longe (s = posição ao longo da borda, camada 0 = perto, 1 = longe)
function alturaCrista(s, camada, fase) {
  const perto = Math.min(1, Math.max(0, (15 - s) / 9));
  const suave = perto * perto * (3 - 2 * perto);
  const base = 22 + camada * 9 + 4 * Math.sin(s * 0.5 + fase + camada) + 3 * Math.cos(s * 0.23 + fase * 2 + camada);
  return -1.5 + base * suave;
}

// Serra ao longe atrás do morro (o maciço da Tijuca), com névoa
function desenharSerraLonge(camada) {
  const borda = -12.6 - camada * 6, fim = 18, passo = 0.5;
  const pts = [];
  // os dois lados começam iguais no canto do fundo (sem "degrau") e vão ficando diferentes
  const fase = (s, f) => f * Math.min(1, (s - borda) / 8);
  for (let s = fim; s >= borda; s -= passo) pts.push(projetar(borda, s, alturaCrista(s, camada, fase(s, 0.3))));
  for (let s = borda; s <= fim; s += passo) pts.push(projetar(s, borda, alturaCrista(s, camada, fase(s, 1.7))));
  pts.push(projetar(fim, -RAIO_ARREDORES, FUNDO), projetar(-RAIO_ARREDORES, -RAIO_ARREDORES, FUNDO), projetar(-RAIO_ARREDORES, fim, FUNDO));
  nevoaAtual = camada ? 0.78 : 0.6;
  poligono(pts, C(camada ? '#5a7a68' : '#3a6432'));
  // na serra mais perto, a favela subindo as encostas de baixo (como a Serrinha vista do subúrbio)
  if (!camada) {
    const R = -RAIO_ARREDORES;
    for (let s = fim - 3; s >= borda + 1; s -= 0.45) {
      for (const lado of [0, 1]) {
        const crista = alturaCrista(s, 0, fase(s, lado ? 1.7 : 0.3));
        if (crista < 3 || Math.sin(s * 0.5 + lado * 2) < -0.3) continue;
        for (let k = 0; k < 3; k++) {
          const sorte = rnd(Math.round(s * 20) + lado * 999, k);
          const f = 0.35 + sorte * 0.55;               // de 0 (crista) a 1 (pé da serra)
          const fora = borda + (R - borda) * f, alt = crista * (1 - f) + FUNDO * f;
          const q = lado ? projetar(s, fora, alt) : projetar(fora, s, alt);
          pincel.fillStyle = C(['#c9a080', '#d8cbb5', '#b07050', '#e0d8c8'][Math.floor(rnd(k, s * 7) * 4)]);
          pincel.fillRect(q[0] - 2, q[1] - 2.5, 4, 2.5);
        }
      }
    }
  }
  nevoaAtual = 0;
}

function desenharFundo(W, H, hora, tempo) {
  const luz = luzDoDia(hora);
  const crep = Math.min(1, crepusculo(hora));
  const z = camera.zoom;
  const horizonte = camera.y + HORIZONTE_MUNDO * z; // na tela

  // Céu (parado)
  let ceuTopo = misturar('#0b1530', '#4f9fe0', luz);
  let ceuBaixo = misturar('#1e2d55', '#cde8f5', luz);
  ceuTopo = misturar(ceuTopo, '#6a6fb5', crep * 0.5);
  ceuBaixo = misturar(ceuBaixo, '#f4a76b', crep * 0.8);
  const fimCeu = Math.max(40, horizonte);
  const gCeu = ctx.createLinearGradient(0, Math.min(0, fimCeu - H), 0, fimCeu);
  gCeu.addColorStop(0, ceuTopo);
  gCeu.addColorStop(1, ceuBaixo);
  ctx.fillStyle = gCeu;
  ctx.fillRect(0, 0, W, Math.min(H, fimCeu + 1));

  // Estrelas
  if (luz < 0.6) {
    ctx.fillStyle = `rgba(255,255,255,${(0.6 - luz) * 1.4})`;
    for (let i = 0; i < 70; i++) {
      const sx = rnd(7, i) * W, sy = rnd(9, i) * H * 0.6;
      if (sy < horizonte - 10) ctx.fillRect(sx, sy, 1.5, 1.5);
    }
  }

  // Sol (6h-18h) e lua (18h-6h): sobem a partir do horizonte
  const arco = Math.min(H * 0.55, 260);
  const hSol = (hora - 6) / 12;
  if (hSol > 0 && hSol < 1) {
    const sx = W * (0.08 + 0.84 * hSol), sy = horizonte - Math.sin(Math.PI * hSol) * arco;
    ctx.fillStyle = misturar('#fff3b0', '#ff9a4d', crep);
    ctx.beginPath(); ctx.arc(sx, sy, 20, 0, Math.PI * 2); ctx.fill();
  } else {
    const hl = ((hora + 6) % 24) / 12;
    const sx = W * (0.08 + 0.84 * hl), sy = horizonte - Math.sin(Math.PI * hl) * arco * 0.9;
    ctx.fillStyle = '#f2f0e6';
    ctx.beginPath(); ctx.arc(sx, sy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ceuTopo;
    ctx.beginPath(); ctx.arc(sx + 5, sy - 3, 11, 0, Math.PI * 2); ctx.fill();
  }

  // Mar (a cor fica mais funda quanto mais perto, medido no mundo)
  if (horizonte < H) {
    const marCima = misturar(misturar('#1a2a4a', '#8cc6df', luz), '#e7a07a', crep * 0.5);
    const marBaixo = misturar('#0a1428', '#1d5f8a', luz);
    const gMar = ctx.createLinearGradient(0, horizonte, 0, horizonte + 1100 * z);
    gMar.addColorStop(0, marCima);
    gMar.addColorStop(1, marBaixo);
    ctx.fillStyle = gMar;
    ctx.fillRect(0, Math.max(0, horizonte), W, H - Math.max(0, horizonte));
  }

  // Daqui para baixo: desenho no MUNDO (anda e dá zoom junto com o mapa)
  ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * camera.x, dpr * camera.y);
  const hz = HORIZONTE_MUNDO;
  const wx0 = -camera.x / z, wx1 = (W - camera.x) / z, wy1 = (H - camera.y) / z;

  // Morros no horizonte, à direita, depois da ponta da serra (o que se vê do subúrbio olhando para o sul):
  // o Corcovado com o Cristo, o Dois Irmãos bem ao longe, o Pão de Açúcar e os prédios na beira da baía
  const corLonge = misturar(misturar('#14203a', '#a3b5b0', luz), '#c58a7a', crep * 0.3);
  const corMeio = misturar(misturar('#121c34', '#7f978a', luz), '#a07a6a', crep * 0.3);
  const corPerto = misturar(misturar('#101a30', '#5e7f69', luz), '#8a6a60', crep * 0.3);
  // prédios da cidade na beira da água (bem baixinhos e com névoa)
  ctx.fillStyle = misturar(corLonge, '#ffffff', 0.12);
  for (let i = 0; i < 70; i++) {
    const bx = 1180 + i * 16 + rnd(31, i) * 8, alt = 8 + rnd(33, i) * 30 * (1 - Math.abs(i - 35) / 50);
    ctx.fillRect(bx, hz - alt, 9 + rnd(35, i) * 8, alt + 2);
  }
  // Dois Irmãos (bem ao longe)
  const dx2 = 1560;
  ctx.fillStyle = corLonge;
  ctx.beginPath();
  ctx.moveTo(dx2 - 150, hz);
  ctx.bezierCurveTo(dx2 - 110, hz - 30, dx2 - 95, hz - 85, dx2 - 70, hz - 85);
  ctx.bezierCurveTo(dx2 - 50, hz - 85, dx2 - 45, hz - 60, dx2 - 30, hz - 58);
  ctx.bezierCurveTo(dx2 - 18, hz - 92, dx2 - 6, hz - 125, dx2 + 16, hz - 125);
  ctx.bezierCurveTo(dx2 + 42, hz - 125, dx2 + 54, hz - 70, dx2 + 120, hz);
  ctx.fill();
  // Pão de Açúcar e o Morro da Urca
  const pa = 1900;
  ctx.fillStyle = corMeio;
  ctx.beginPath();
  ctx.moveTo(pa - 130, hz);
  ctx.quadraticCurveTo(pa - 110, hz - 55, pa - 70, hz - 50);
  ctx.quadraticCurveTo(pa - 50, hz - 48, pa - 40, hz - 30);
  ctx.bezierCurveTo(pa - 30, hz - 120, pa + 10, hz - 140, pa + 25, hz - 138);
  ctx.bezierCurveTo(pa + 45, hz - 135, pa + 55, hz - 90, pa + 70, hz);
  ctx.fill();
  // Corcovado (pico pontudo) com o Cristo Redentor lá em cima
  const mx = 1180;
  ctx.fillStyle = corPerto;
  ctx.beginPath();
  ctx.moveTo(mx - 230, hz);
  ctx.bezierCurveTo(mx - 160, hz - 60, mx - 70, hz - 150, mx - 20, hz - 228);
  ctx.lineTo(mx + 8, hz - 236);
  ctx.bezierCurveTo(mx + 40, hz - 190, mx + 110, hz - 90, mx + 240, hz);
  ctx.fill();
  const cristo = luz > 0.3 ? misturar('#d8d2c4', '#f4efe2', luz) : '#e8d9a8'; // à noite fica iluminado
  ctx.fillStyle = cristo;
  ctx.fillRect(mx - 7, hz - 254, 4, 18);
  ctx.fillRect(mx - 15, hz - 249, 20, 3);
  ctx.beginPath(); ctx.arc(mx - 5, hz - 256, 2.4, 0, Math.PI * 2); ctx.fill();
  // Ilhas Cagarras (pequenas, à esquerda, no mar)
  ctx.fillStyle = corLonge;
  [[0, 34, 14], [48, 20, 8], [80, 14, 6]].forEach(([dx, larg, alt]) => {
    ctx.beginPath();
    ctx.ellipse(-1350 + dx, hz + 30, larg, alt, 0, Math.PI, 0);
    ctx.fill();
  });

  // Serra ao longe atrás do morro (duas camadas com névoa)
  desenharSerraLonge(1);
  desenharSerraLonge(0);

  // Ondinhas (presas ao mar, deslizando devagar)
  ctx.strokeStyle = `rgba(255,255,255,${0.08 + luz * 0.14})`;
  ctx.lineWidth = 1 / Math.max(0.6, z);
  ctx.beginPath();
  for (let i = 1; i < 60; i++) {
    const y = hz + Math.pow(i, 1.6) * 4;
    if (y > wy1) break;
    const passo = 60 + i * 6, tam = 5 + i * 1.3;
    const deslize = ((tempo / 1000) * (4 + i * 0.3)) % passo;
    for (let k = Math.floor(wx0 / passo) - 1; k <= wx1 / passo + 1; k++) {
      const x = k * passo + rnd(i, k) * passo * 0.8 + deslize;
      ctx.moveTo(x, y);
      ctx.lineTo(x + tam, y);
    }
  }
  ctx.stroke();

  // Barquinhos de pesca (no mar, à frente da orla)
  for (let i = 0; i < 3; i++) {
    const by = hz + 60 + i * 150 + (i === 2 ? 500 : 0);
    const bx = -1500 + ((tempo / 1000) * (6 + i * 3) + i * 900) % 3000;
    ctx.fillStyle = misturar('#20242a', '#f5f1e6', luz);
    ctx.beginPath();
    ctx.moveTo(bx - 9, by); ctx.lineTo(bx + 9, by); ctx.lineTo(bx + 6, by + 4); ctx.lineTo(bx - 6, by + 4);
    ctx.fill();
    ctx.fillStyle = misturar('#20242a', '#c0392b', luz);
    ctx.fillRect(bx - 2, by - 6, 6, 6);
  }
}

// ---------- Terreno ----------

// Cor do chão variando devagar pelo mapa (manchas grandes, como no Cities: Skylines, e não "xadrez")
function ruido(x, y) {
  const v = 0.5 + 0.25 * (Math.sin(x * 0.55 + y * 0.21) + Math.cos(y * 0.47 - x * 0.33));
  return Math.round(v * 4) / 4; // em degraus, para o cache de cores funcionar
}

// Cor com luz e sombra da encosta (guardada, para não recalcular a cada quadro)
const cacheSombra = new Map();
function sombrear(hex, fator) {
  const chave = hex + fator;
  let c = cacheSombra.get(chave);
  if (!c) { c = escurecer(hex, fator); cacheSombra.set(chave, c); }
  return c;
}

// Luz da encosta: o sol vem da esquerda. Rampa virada para a esquerda = mais clara.
function luzDaEncosta(cantos) {
  const [a, b, c, d] = cantos;
  const gx = ((b + c) - (a + d)) / 2, gy = ((d + c) - (a + b)) / 2;
  const f = 1 + 0.07 * gx - 0.07 * gy;
  return Math.round(Math.max(0.72, Math.min(1.18, f)) * 20) / 20;
}

// Inclinação (diferença de altura dentro do quadrado)
function inclinacao(cantos) {
  return Math.max(...cantos) - Math.min(...cantos);
}

// Parede na borda da frente: do chão deste quadrado até o chão do vizinho (só onde este é mais alto)
function paredeDaBorda(pa, pb, hA, hB, nA, nB, cor) {
  if (hA <= nA + 0.02 && hB <= nB + 0.02) return null;
  const lA = Math.min(hA, nA), lB = Math.min(hB, nB);
  poligono([projetar(pa[0], pa[1], hA), projetar(pb[0], pb[1], hB), projetar(pb[0], pb[1], lB), projetar(pa[0], pa[1], lA)], C(cor));
  return [lA, lB];
}

function desenharTile(t, raio) {
  const { x, y } = t;
  const k = cantosDe(t);
  const p1 = projetar(x, y, k[0]), p2 = projetar(x + 1, y, k[1]), p3 = projetar(x + 1, y + 1, k[2]), p4 = projetar(x, y + 1, k[3]);
  const vEsq = quadradoEm(x, y + 1), vDir = quadradoEm(x + 1, y);
  const kEsq = vEsq ? cantosDe(vEsq) : [FUNDO, FUNDO, FUNDO, FUNDO];
  const kDir = vDir ? cantosDe(vDir) : [FUNDO, FUNDO, FUNDO, FUNDO];
  const lote = achatado(t) && t.tipo !== 'rua';

  // Paredes: terra/pedra no barranco, muro de arrimo no lote construído, meio-fio na rua
  const altoEsq = Math.max(k[3] - kEsq[0], k[2] - kEsq[1]);
  const altoDir = Math.max(k[2] - kDir[3], k[1] - kDir[0]);
  // na beira da rua, o barranco tem muro de arrimo de concreto
  const concreto = v => v && (v.tipo === 'rua' || v.tipo === 'canal' || v.tipo === 'trilho');
  const arrimoEsq = lote || concreto(vEsq), arrimoDir = lote || concreto(vDir);
  const corEsq = t.tipo === 'rua' || t.ponte ? '#8d8a83' : arrimoEsq ? '#aaa397' : altoEsq >= 2.5 ? '#8b7b6b' : '#9a5a34';
  const corDir = t.tipo === 'rua' || t.ponte ? '#77746e' : arrimoDir ? '#8f897e' : altoDir >= 2.5 ? '#706356' : '#7a4428';
  const baixoEsq = paredeDaBorda([x, y + 1], [x + 1, y + 1], k[3], k[2], kEsq[0], kEsq[1], corEsq);
  const baixoDir = paredeDaBorda([x + 1, y + 1], [x + 1, y], k[2], k[1], kDir[3], kDir[0], corDir);

  // Escadaria que desce para a rua (ou outra escadaria) pelo meio-fio/barranco: degraus na parede
  if (t.obra && t.obra.tipo === 'escadaria') {
    const liga = v => v && (v.tipo === 'rua' || (v.obra && v.obra.tipo === 'escadaria'));
    if (baixoEsq && liga(vEsq)) degrausNaParede(u => [x + u, y + 1], k[3], k[2], baixoEsq[0], baixoEsq[1]);
    if (baixoDir && liga(vDir)) degrausNaParede(u => [x + 1, y + 1 - u], k[2], k[1], baixoDir[0], baixoDir[1]);
  }

  // Topo do quadrado (cor + luz da encosta)
  const n = ruido(x, y);
  let corTopo;
  const diagonal = t.tipo === 'rua' && formaDaRua(t).forma === 'diagonal';
  if (t.tipo === 'rua') corTopo = diagonal ? misturar('#768c52', '#879c5e', n) : '#57564f'; // esquina diagonal: canto de grama
  else if (t.tipo === 'trilho') corTopo = '#8a8076'; // brita
  else if (t.tipo === 'canal') corTopo = '#557d70';  // água do canal (meio verde: é um valão)
  else if (t.tipo === 'mata') corTopo = misturar('#33602d', '#467a3a', n);
  else if (t.tipo === 'suburbio' && (!t.obra || t.obra.tipo === 'casa' || chaoDeGrama(t.obra.tipo))) corTopo = misturar('#768c52', '#879c5e', n);
  else if (lote) corTopo = '#aba493';
  else {
    corTopo = misturar('#687f43', '#7d9152', n);
    if (inclinacao(k) >= 3) corTopo = misturar(corTopo, '#8a8378', 0.6);        // paredão: granito à mostra
    else if (inclinacao(k) >= 2.3) corTopo = misturar(corTopo, '#a5683f', 0.4); // barranco: terra à mostra
    else if (Math.sin(x * 1.7 + y * 2.3) + Math.cos(x * 0.9 - y * 1.4) > 1.25) corTopo = misturar(corTopo, '#9c6a43', 0.3); // terra batida
  }
  const luz = achatado(t) ? 1 : luzDaEncosta(k);
  const grade = ui.ferramenta !== 'selecionar' ? 'rgba(0,0,0,0.13)' : null; // a grade só aparece ao construir
  // (sem grade, o contorno da mesma cor tapa as frestinhas entre os quadrados)
  const corFinal = C(sombrear(corTopo, luz));
  poligono([p1, p2, p3, p4], corFinal, grade || corFinal, grade ? 1 : 0.8);

  // Beirada de grama em cima do barranco
  if (t.tipo === 'morro' && (!t.obra || chaoDeGrama(t.obra.tipo))) {
    if (baixoEsq && altoEsq > 0.3) linha(p4[0], p4[1] + 1, p3[0], p3[1] + 1, C('#4f7a32'), 2);
    if (baixoDir && altoDir > 0.3) linha(p3[0], p3[1] + 1, p2[0], p2[1] + 1, C('#4f7a32'), 2);
  }
  // Lote construído: a borda de concreto do muro de arrimo
  if (lote && t.area === 'favela') {
    if (baixoEsq) linha(p4[0], p4[1], p3[0], p3[1], C('#c9c3b6'), 1.2);
    if (baixoDir) linha(p3[0], p3[1], p2[0], p2[1], C('#b6b0a4'), 1.2);
  }

  if (t.tipo === 'rua') desenharRua(t);
  if (t.tipo === 'suburbio') detalhesDoLote(t);
  if (t.tipo === 'morro' && !t.obra) matoNoMorro(t);
  if (t.tipo === 'canal') desenharCanal(t);
  if (t.trilho) desenharTrilho(t);
  if (t.ponte) desenharMuretaPonte(t);

  // Área que a prefeitura ainda não comprou: mais escura, com a borda tracejada
  if (!areaLiberada(t)) desenharAreaFechada(t, [p1, p2, p3, p4]);

  // Território: cor da facção que manda na zona e a fronteira entre zonas
  if (t.zona && !ui.mapaCalor) desenharTerritorio(t, [p1, p2, p3, p4]);
  // Mapa de calor (v0.8): o chão pintado de vermelho (ruim) a verde (bom)
  if (ui.mapaCalor) { const v = valorDoCalor(t); if (v !== null) poligono([p1, p2, p3, p4], corAlfa(corDoCalor(v), 0.55)); }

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
  const { x, y } = t, e = 0.08;
  const lados = [
    [0, -1, [e, e], [1 - e, e]],
    [1, 0, [1 - e, e], [1 - e, 1 - e]],
    [0, 1, [1 - e, 1 - e], [e, 1 - e]],
    [-1, 0, [e, 1 - e], [e, e]],
  ];
  const cor = f ? f.cor : '#eeeeee';
  pincel.setLineDash(forte ? [] : [4, 3]);
  for (const [dx, dy, a, b] of lados) {
    const v = tileEm(x + dx, y + dy);
    if (!v || v.tipo === 'rua' || v.zona === t.zona) continue;
    const pa = noChao(t, a[0], a[1]), pb = noChao(t, b[0], b[1]);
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

// Faixa de degraus de concreto na parede. ponto(u) devolve a posição na grade.
// cimaA/cimaB e baixoA/baixoB: alturas do alto e do pé da parede nas duas pontas.
function degrausNaParede(ponto, cimaA, cimaB, baixoA, baixoB) {
  const [ax, ay] = ponto(0.3), [bx, by] = ponto(0.7);
  const em = (a, b, u) => a + (b - a) * u;
  const cA = em(cimaA, cimaB, 0.3), cB = em(cimaA, cimaB, 0.7), bA = em(baixoA, baixoB, 0.3), bB = em(baixoA, baixoB, 0.7);
  poligono([projetar(ax, ay, cA), projetar(bx, by, cB), projetar(bx, by, bB), projetar(ax, ay, bA)], C('#c9c4b9'));
  pincel.beginPath();
  const alto = Math.max(cA - bA, cB - bB);
  const passos = Math.max(1, Math.round(alto / 0.35));
  for (let i = 1; i < passos; i++) {
    const f = i / passos;
    const a = projetar(ax, ay, bA + (cA - bA) * f), b = projetar(bx, by, bB + (cB - bB) * f);
    pincel.moveTo(a[0], a[1]);
    pincel.lineTo(b[0], b[1]);
  }
  pincel.strokeStyle = C('#8f8a80');
  pincel.lineWidth = 1;
  pincel.stroke();
}

// Árvore, banco e poste ficam em cima da grama (não cimentam o chão)
function chaoDeGrama(tipo) {
  return tipo === 'arvore' || tipo === 'banco' || tipo === 'poste';
}

// Asfalto, faixa no meio, calçada, carros e o calçadão de ondas da orla (como em Copacabana)
function desenharRua(t) {
  const { x, y } = t;
  // esquina que vira pedaço de rua diagonal (v0.8): triângulo de asfalto, meio-fio e faixa na diagonal
  const forma = formaDaRua(t);
  if (forma.forma === 'diagonal') {
    const d = pontosDaDiagonal(t, forma);
    const P = ([px, py]) => projetar(px, py, 0);
    poligono([P(d.a), P(d.c), P(d.b)], C('#57564f'));
    const meio = (u, v, f) => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f];
    linha(...P(d.a), ...P(d.b), C('#b9b4a8'), 2);                         // meio-fio do lado de fora
    pincel.setLineDash([5, 5]);
    const m1 = meio(d.a, d.c, 0.5), m2 = meio(d.b, d.c, 0.5);              // faixa tracejada no meio
    linha(...P(m1), ...P(m2), C('#e8e8e8'), 1.2);
    pincel.setLineDash([]);
    return;
  }
  // Para que lado a rua vai? Olha as ruas vizinhas (serve para as ruas novas do jogador também)
  const ehRua = (a, b) => { const q = quadradoEm(a, b); return q && q.tipo === 'rua'; };
  const ladoX = ehRua(x - 1, y) || ehRua(x + 1, y), ladoY = ehRua(x, y - 1) || ehRua(x, y + 1);
  const cruzamento = (ladoX && ladoY) || (!ladoX && !ladoY);
  const aoLongoDeY = ladoY && !ladoX;
  // faixa tracejada no meio (amarela na avenida e na orla, branca nas ruas do subúrbio)
  if (!cruzamento && !t.trilho) {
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
  if (!noite && achatado(t)) sombraDaObra(t);
  const c = projetar(t.x + 0.5, t.y + 0.5, alturaCentro(t));
  desenharObraEm(t, c[0], c[1], noite);
}

// Sombra no chão (o sol vem da esquerda): quanto mais alta a construção, mais comprida a sombra
function sombraDaObra(t) {
  const alt = alturaObra(t);
  if (alt < 10) return;
  const { x, y, h } = t;
  const a = 0.2, b = 0.8, len = Math.min(0.5, alt / 110);
  const fim = Math.min(1, b + len);
  const pts = [[x + a, y + a], [x + b, y + a], [x + fim, y + a + len * 0.3], [x + fim, y + b + len * 0.3], [x + b, y + b], [x + a, y + b]]
    .map(([px, py]) => projetar(px, Math.min(y + 1, py), h));
  poligono(pts, 'rgba(30,25,20,' + (0.26 * luzAtual).toFixed(2) + ')');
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
    case 'largo': desenharLargo(t, cx, cy, o, noite, fechada); break;
    case 'shopping': desenharShopping(t, cx, cy, o, noite, fechada); break;
    case 'escola': desenharEscola(t, cx, cy, o, noite, fechada); break;
    case 'ciep': desenharCiep(t, cx, cy, o, noite, fechada); break;
    case 'cabine': desenharCabine(t, cx, cy, o, noite, fechada); break;
    case 'delegacia': desenharDelegacia(t, cx, cy, o, noite, fechada); break;
    case 'bombeiros': desenharBombeiros(t, cx, cy, o, noite, fechada); break;
    case 'ete': desenharETE(t, cx, cy, o, noite, fechada); break;
    case 'elevatoria': desenharElevatoria(t, cx, cy, o, noite, fechada); break;
    case 'galpao': desenharGalpao(t, cx, cy, o, noite, fechada); break;
    case 'fabrica': desenharFabrica(t, cx, cy, o, noite, fechada); break;
    case 'estacao': desenharEstacao(t, cx, cy, o, noite, fechada); break;
    case 'mototaxi': desenharMototaxi(cx, cy, o, noite, fechada); break;
    case 'onibus': desenharPontoOnibus(cx, cy, o, noite); break;
    case 'van': desenharPontoVan(cx, cy, o, noite, fechada); break;
    case 'praca': desenharPraca(t, cx, cy, noite); break;
    case 'arvore': desenharArvore(cx, cy, o); break;
    case 'banco': desenharBanco(cx, cy, false); break;
    case 'poste': desenharPoste(cx, cy, noite); break;
    // o Maracanã é desenhado junto com o pedaço da FRENTE (o último da fila), senão o chão dos pedaços da frente cobria o estádio
    case 'parte': if (o.de[0] === t.x - 1 && o.de[1] === t.y - 1) {
      const dono = tileEm(o.de[0], o.de[1]);
      if (dono.obra && dono.obra.tipo !== 'maracana') desenharMarco(dono.obra.tipo, cx, cy - TH, noite); else desenharMaracana(dono, cx, cy - TH, noite);
      break;
    }
    case 'cristo': desenharCristo(t, cx, cy, noite); break;
    case 'igrejairaja': case 'capela': case 'brt': desenharMarco(o.tipo, cx, cy, noite); break;
  }
}

// Altura de uma construção em pixels (para o mouse e os avisos)
function alturaObra(t) {
  if (t.tipo === 'mata') return 22;
  if (!t.obra) return 0;
  const o = t.obra;
  if (o.tipo === 'maracana') return 40;
  if (o.tipo === 'cristo') return 75;
  if (o.tipo === 'igrejapenha' || o.tipo === 'mercadao') return 90;
  if (o.tipo === 'igrejairaja' || o.tipo === 'capela' || o.tipo === 'brt' || o.tipo === 'parquemadureira') return 45;
  if (o.tipo === 'metro') return 60;
  if (o.tipo === 'parte') return 30;
  if (o.tipo === 'casa') {
    if (noSuburbio(t)) return [30, 30, 30, 58, 90][Math.min(4, o.nivel)];
    if (o.nivel === 0) return 20;
    return NIVEIS_CASA[Math.min(o.nivel, NIVEIS_CASA.length - 1)].andares * CONFIG.alturaAndar + (o.nivel >= 2 ? 14 : 4);
  }
  const alturas = { birosca: 34, mercadinho: 40, hortifruti: 34, roupa: 38, celular: 36, pipoca: 28,
    padaria: 38, salao: 38, acougue: 38, gas: 38, bebidas: 38, oficina: 38, lanchonete: 38, farmacia: 38,
    posto: 42, supermercado: 46, mototaxi: 36, onibus: 28, van: 32,
    caixa: 48, praca: 26, arvore: 26, banco: 8, poste: 30,
    largo: 30, shopping: 52, escola: 40, ciep: 46, cabine: 22, delegacia: 42, bombeiros: 48,
    ete: 26, elevatoria: 18, galpao: 40, fabrica: 62, estacao: 36 };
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
    // varanda com grade em alguns andares de cima (laje avançando, como na Rocinha)
    const comVaranda = i > 0 && rnd(o.var, 90 + i) < 0.35;
    desenharAndar(cx, cy, s, base, AA, mat, {
      porta: terreo, acesa: noite && o.moradores > 0, semente: o.var + i * 31,
      muro: terreo ? muro : null, pixoClube: terreo ? pixoClube : null, pixoFaccao: terreo ? pixoFaccao : null,
      textoPixo: clube ? clube.pixos[Math.floor(rnd(o.var, 84) * clube.pixos.length)] : '',
    });
    if (comVaranda) varanda(cx, cy, s, base, false);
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
  caixaIso(cx, cy, s, base, alt, C(mat.cor), C(escurecer(mat.cor, 0.78)), null, mat.tijolo ? 'tijolo' : null);
  if (mat.tijolo && !comDetalhe()) {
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
  if (rnd(op.semente, 9) < 0.4) arCondicionado('dir', cx, cy, s, 0.26, v1 - 0.5);
  else if (rnd(op.semente, 10) < 0.3) arCondicionado('esq', cx, cy, s, 0.62, v1 - 0.5);
  // pixações no térreo
  if (op.pixoClube) pixar('dir', cx, cy, s, 0.08, base + 1.5, op.textoPixo, C(op.pixoClube.cores[0] === '#ffffff' ? '#111111' : op.pixoClube.cores[0]), 5);
  if (op.pixoFaccao) pixar('esq', cx, cy, s, 0.38, base + 1.5, op.pixoFaccao.sigla, C(escurecer(op.pixoFaccao.cor, 0.85)), 4.5);
}

// Janela com moldura, peitoril, vidro refletindo o céu e a divisória no meio
function janela(lado, cx, cy, s, u1, v1, u2, v2, corVidro) {
  quadFace(lado, cx, cy, s, u1 - 0.03, v1 - 1, u2 + 0.03, v2 + 1, C('#e3dfd5'));
  quadFace(lado, cx, cy, s, u1, v1, u2, v2, corVidro);
  if (!comDetalhe()) return;
  const acesa = corVidro && corVidro[0] === '#';
  if (!acesa) {
    // reflexo do céu: faixa clara inclinada na parte de cima do vidro
    const um = u1 + (u2 - u1) * 0.55;
    poligono([pFace(lado, cx, cy, s, u1, v2), pFace(lado, cx, cy, s, um, v2), pFace(lado, cx, cy, s, u1, v1 + (v2 - v1) * 0.35)],
      'rgba(200,225,240,' + (0.32 * luzAtual).toFixed(2) + ')');
  } else {
    pincel.fillStyle = 'rgba(255,210,120,0.18)';
    const m = pFace(lado, cx, cy, s, (u1 + u2) / 2, (v1 + v2) / 2);
    pincel.beginPath(); pincel.arc(m[0], m[1], 5, 0, Math.PI * 2); pincel.fill();
  }
  // divisória e peitoril
  const meio1 = pFace(lado, cx, cy, s, (u1 + u2) / 2, v1), meio2 = pFace(lado, cx, cy, s, (u1 + u2) / 2, v2);
  linha(meio1[0], meio1[1], meio2[0], meio2[1], C('#d8d3c8'), 0.6);
  const p1 = pFace(lado, cx, cy, s, u1 - 0.04, v1 - 1.2), p2 = pFace(lado, cx, cy, s, u2 + 0.04, v1 - 1.2);
  linha(p1[0], p1[1], p2[0], p2[1], C('#f1ede4'), 1.1);
}

// Ar-condicionado de janela (todo prédio e casa do Rio tem!) com a pinguinha
function arCondicionado(lado, cx, cy, s, u, v) {
  if (!comDetalhe()) return;
  const a = pFace(lado, cx, cy, s, u, v), b = pFace(lado, cx, cy, s, u + 0.13, v);
  const fora = lado === 'esq' ? [-2.2, 1.1] : [2.2, 1.1];
  const caixa = [a, b, [b[0], b[1] - 4], [a[0], a[1] - 4]];
  poligono(caixa.map(([x, y]) => [x + fora[0], y + fora[1]]), C('#e9e7e1'), C('#9e9b94'), 0.5);
  poligono([[a[0] + fora[0], a[1] - 4 + fora[1]], [b[0] + fora[0], b[1] - 4 + fora[1]], [b[0], b[1] - 4], [a[0], a[1] - 4]], C('#f6f4ef'));
  linha((a[0] + b[0]) / 2 + fora[0], (a[1] + b[1]) / 2 + fora[1], (a[0] + b[0]) / 2 + fora[0], (a[1] + b[1]) / 2 + fora[1] + 3, 'rgba(60,90,120,0.35)', 0.5);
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

// Escadaria de concreto que acompanha a encosta (degraus de um lado ao outro da rampa)
function desenharEscadaria(t) {
  const m = 0.14;
  const P = (fx, fy) => noChao(t, fx, fy);
  // laterais de concreto (um pouco mais largas) e o piso
  poligono([P(m - 0.05, m - 0.05), P(1.05 - m, m - 0.05), P(1.05 - m, 1.05 - m), P(m - 0.05, 1.05 - m)], C('#9d978b'));
  poligono([P(m, m), P(1 - m, m), P(1 - m, 1 - m), P(m, 1 - m)], C('#c4bfb3'));
  // Para que lado ela desce? (para onde a rampa cai mais)
  const [a, b, c, d] = cantosDe(t);
  let gx = ((b + c) - (a + d)) / 2, gy = ((d + c) - (a + b)) / 2;
  if (t.preview) { gx = 1; gy = 0; }
  const queda = Math.max(Math.abs(gx), Math.abs(gy));
  if (queda < 0.15) return; // plano: é um beco cimentado
  const aoLongoDeX = Math.abs(gx) >= Math.abs(gy);
  // um degrau a cada ~0,25 de altura (no mínimo 4)
  const passos = Math.max(4, Math.min(12, Math.round(queda / 0.25)));
  pincel.beginPath();
  for (let i = 1; i < passos; i++) {
    const f = m + (1 - 2 * m) * i / passos;
    const pa = aoLongoDeX ? P(f, m) : P(m, f);
    const pb = aoLongoDeX ? P(f, 1 - m) : P(1 - m, f);
    pincel.moveTo(pa[0], pa[1]); pincel.lineTo(pb[0], pb[1]);
  }
  pincel.strokeStyle = C('#8f8a80');
  pincel.lineWidth = 1;
  pincel.stroke();
  // corrimão de ferro de um lado
  const lado = 1 - m + 0.02;
  const ini = aoLongoDeX ? P(m, lado) : P(lado, m), fim = aoLongoDeX ? P(1 - m, lado) : P(lado, 1 - m);
  linha(ini[0], ini[1] - 5, fim[0], fim[1] - 5, C('#4a4a4a'), 1);
  linha(ini[0], ini[1], ini[0], ini[1] - 5, C('#4a4a4a'), 1);
  linha(fim[0], fim[1], fim[0], fim[1] - 5, C('#4a4a4a'), 1);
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
  const sem = t.x * 31 + t.y * 17;
  const arvores = [];
  for (let i = 0; i < 4; i++) arvores.push([rnd(sem, i) * 1.3 - 0.65, rnd(sem, i + 10) * 1.3 - 0.65, i]);
  arvores.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
  for (const [fx, fy, i] of arvores) {
    const p = noChao(t, 0.5 + fx / 2, 0.5 + fy / 2);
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
    // mapa de calor: uma plaquinha com a cor em cima de cada construção (o prédio cobre o chão pintado)
    if (ui.mapaCalor && !t.fundo && !chaoDeGrama(o.tipo) && o.tipo !== 'escadaria') {
      const v = valorDoCalor(t);
      if (v !== null) {
        const c = projetar(t.x + 0.5, t.y + 0.5, alturaCentro(t));
        const x = c[0], y = c[1] - alturaObra(t) - 8;
        poligono([[x, y - 6], [x + 10, y], [x, y + 6], [x - 10, y]], corDoCalor(v), 'rgba(0,0,0,0.5)', 1);
      }
      continue;
    }
    let tipo = null;
    if ((o.tipo === 'casa' || ehComercio(o.tipo) || ehTransporte(t) || ehServico(o.tipo) || ehIndustria(o.tipo)) && !t.acesso) tipo = 'acesso';
    else if (o.tipo === 'escadaria' && !t.conectado) tipo = 'acesso';
    else if (o.tipo === 'casa' && !t.agua) tipo = 'agua';
    if (!tipo) continue;
    const c = projetar(t.x + 0.5, t.y + 0.5, alturaCentro(t));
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
    const c = projetar(t.x + 0.5, t.y + 0.5, alturaCentro(t));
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
  const cor = tipo === 'caixa' || OBRAS[tipo].esgoto ? 'rgba(80,160,255,0.28)' : cat === 'comercio' ? 'rgba(255,200,60,0.28)'
    : cat === 'servico' ? 'rgba(190,130,255,0.28)' : cat === 'industria' ? 'rgba(150,90,50,0.32)' : 'rgba(120,220,90,0.28)';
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
  luzAtual = luzDoDia(hora);
  // Só desenha o que aparece na tela (o mapa é grande)
  const margemCima = 170 * camera.zoom;
  prepararTransito(tempo);
  for (const t of ordem) {
    const p = projetar(t.x + 0.5, t.y + 0.5, t.h);
    const sx = p[0] * camera.zoom + camera.x, sy = p[1] * camera.zoom + camera.y;
    const margemBaixo = (t.h * HZ + 80) * camera.zoom;
    if (sx < -TW * camera.zoom || sx > W + TW * camera.zoom || sy < -margemCima || sy > H + margemBaixo) continue;
    if (t.fundo) {
      desenhandoArredor = true;
      desenharArredor(t, noite);
      desenhandoArredor = false;
      if (t.tipo === 'rua' || t.tipo === 'trilho') desenharTransitoDoTile(t, noite);
      if (t.trilho) { nevoaAtual = 0.3; desenharCatenaria(t); nevoaAtual = 0; }
      continue;
    }
    desenharTile(t, raio);
    if (t.tipo === 'mata') desenharMata(t);
    if (t.obra) desenharObra(t, noite);
    if (t.tipo === 'rua') { desenharTransitoDoTile(t, noite); desenharPostesDoTile(t, noite); }
    if (t.tipo === 'trilho') desenharTransitoDoTile(t, noite);
    if (t.trilho) desenharCatenaria(t);
    if (t.obra && t.obra.tipo === 'escadaria') desenharGenteNaEscada(t, tempo, noite);
    if (t.obra && t.obra.tipo === 'casa' && noSuburbio(t)) desenharCadeiraNaCalcada(t, noite);
  }
  // textura fininha por cima de tudo (reboco, asfalto, grama): uma pintura só, presa ao mapa
  if (camera.zoom >= 0.5) {
    const z = camera.zoom;
    pincel.fillStyle = textura('grao');
    pincel.fillRect(-camera.x / z, -camera.y / z, W / z, H / z);
  }
  desenharConflitos();
  desenharRotulosZonas();
  desenharIncendios(tempo);
  desenharPipas(tempo, hora);
  desenharAvisos(tempo);
  desenharMarcadores(tempo);
  desenharLuzDoFilme(W, H, hora);
}

// "Câmera de cinema" (como o fim de tarde do Cities): névoa quente lá no alto, luz dourada e cantos mais escuros
function desenharLuzDoFilme(W, H, hora) {
  const luz = luzDoDia(hora), crep = Math.min(1, crepusculo(hora));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (luz > 0.05) {
    const nevoa = ctx.createLinearGradient(0, 0, 0, H * 0.55);
    nevoa.addColorStop(0, `rgba(255,226,190,${0.26 * luz})`);
    nevoa.addColorStop(1, 'rgba(255,226,190,0)');
    ctx.fillStyle = nevoa;
    ctx.fillRect(0, 0, W, H);
    const sol = ctx.createRadialGradient(W * 0.88, H * 0.05, 0, W * 0.88, H * 0.05, W * 0.9);
    sol.addColorStop(0, `rgba(255,190,110,${0.16 * luz + 0.12 * crep})`);
    sol.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = sol;
    ctx.fillRect(0, 0, W, H);
  }
  const canto = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.45, W / 2, H * 0.55, Math.max(W, H) * 0.8);
  canto.addColorStop(0, 'rgba(25,18,10,0)');
  canto.addColorStop(1, 'rgba(25,18,10,0.28)');
  ctx.fillStyle = canto;
  ctx.fillRect(0, 0, W, H);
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
  poligono(p, C(tipo === 'rua' ? '#55565c' : tipo === 'escadaria' || chaoDeGrama(tipo) ? '#6f9a4a' : '#aba493'));
  const centro = projetar(0.5, 0.5, 0);
  if (tipo === 'rua') {
    pincel.setLineDash([5, 5]);
    const a = projetar(0, 0.5, 0), b = projetar(1, 0.5, 0);
    linha(a[0], a[1], b[0], b[1], C('#e8e8e8'), 1.6);
    pincel.setLineDash([]);
    desenharCarro(centro[0] + 6, centro[1] + 6, false, 3);
    pincel = antigo;
    return;
  }
  t.obra = { tipo, nivel: 0, moradores: 0, var: 4, nome: 'Bar' };
  desenharObraEm(t, centro[0], centro[1], false);
  pincel = antigo;
}

// Mato, bananeira e arbustos no terreno vazio do morro (o morro do Rio é verde, não um gramado liso)
function matoNoMorro(t) {
  if (camera.zoom < 0.45) return;
  const sem = t.x * 41 + t.y * 23;
  const n = Math.floor(rnd(sem, 1) * 4);
  for (let i = 0; i < n; i++) {
    const q = noChao(t, 0.15 + rnd(sem, i + 2) * 0.7, 0.15 + rnd(sem, i + 6) * 0.7);
    const tipo = rnd(sem, i + 10);
    if (tipo < 0.3) {
      // bananeira: tronquinho e folhas compridas
      linha(q[0], q[1], q[0], q[1] - 8, C('#6b7a3a'), 1.5);
      pincel.strokeStyle = C('#5f8f3a');
      pincel.lineWidth = 2.2;
      pincel.beginPath();
      for (const a of [-2.4, -1.9, -1.2, -0.7]) { pincel.moveTo(q[0], q[1] - 8); pincel.lineTo(q[0] + Math.cos(a) * 7, q[1] - 8 + Math.sin(a) * 5); }
      pincel.stroke();
    } else {
      // arbusto redondo, com o lado do sol mais claro
      const r = 3 + rnd(sem, i + 14) * 3.5;
      pincel.fillStyle = C('#46632f');
      pincel.beginPath(); pincel.arc(q[0], q[1] - r * 0.8, r, 0, Math.PI * 2); pincel.fill();
      pincel.fillStyle = C('#5f7f3c');
      pincel.beginPath(); pincel.arc(q[0] - r * 0.3, q[1] - r * 1.1, r * 0.55, 0, Math.PI * 2); pincel.fill();
    }
  }
}
