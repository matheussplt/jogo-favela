// =============================================================
// DESENHO-SERVICOS.JS — Desenhos da versão 0.5 (moldes do Cities: Skylines, com cara de Rio):
//   - Largo comercial (barracas com lona e bandeirinhas, como o Largo do Boiadeiro)
//   - Shopping do subúrbio (caixotão com fachada de vidro e estacionamento)
//   - Escola municipal, CIEP (concreto pré-moldado de Niemeyer), Cabine da PM,
//     Delegacia (aço e vidro da "Delegacia Legal"), Quartel de bombeiros (vermelho e branco)
//   - Estação de esgoto (tanques redondos) e elevatória
//   - Galpão de logística (telhado em arco) e Fábrica (telhado dente de serra e chaminé)
//   - Fogo (incêndio) por cima das construções
// Usa as ferramentas de desenho.js (caixaIso, quadFace, pFace, pTopo, C()...).
// =============================================================

// Piso do lote (um pouco para dentro da borda do quadrado)
function pisoDoLote(t, k, cor, contorno) {
  const { x, y, h } = t;
  poligono([projetar(x + k, y + k, h), projetar(x + 1 - k, y + k, h), projetar(x + 1 - k, y + 1 - k, h), projetar(x + k, y + 1 - k, h)],
    C(cor), contorno ? C(contorno) : null, 1);
}

// Fileira de janelas numa parede
function fileiraJanelas(lado, cx, cy, s, v1, v2, n, cor) {
  for (let i = 0; i < n; i++) {
    const u1 = 0.08 + i * (0.84 / n), u2 = u1 + 0.84 / n - 0.06;
    quadFace(lado, cx, cy, s, u1, v1, u2, v2, cor);
  }
}

// Luz da sirene piscando (azul e vermelha)
function giroflex(x, y, tempo) {
  const azul = Math.floor(tempo / 300) % 2 === 0;
  pincel.fillStyle = azul ? '#3d7bff' : '#ff3b3b';
  pincel.beginPath(); pincel.arc(x, y, 1.8, 0, Math.PI * 2); pincel.fill();
}

// ---------- Polos comerciais ----------

// Largo comercial: barracas de lona colorida, bandeirinhas e gente andando
function desenharLargo(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.04, '#cdbfa6', '#a89a82');
  const lonas = ['#1e5bb8', '#f2c94c', '#c62828', '#2e7d32', '#f4a261', '#7b1fa2'];
  const barracas = [[-0.55, -0.55], [0.15, -0.6], [-0.6, 0.15], [0.2, 0.15]];
  barracas.forEach(([fx, fy], i) => {
    const p = pTopo(cx, cy, 1, fx + 0.2, fy + 0.2);
    const cor = lonas[(o.var + i) % lonas.length];
    // bancada com mercadoria
    caixaIso(p[0], p[1], 0.22, 0, 5, C('#8d6e63'), C('#6d4c41'), C(['#e57373', '#ffd54f', '#81c784', '#fff3e0'][(o.var + i) % 4]));
    // estacas e a lona (telhadinho de duas águas)
    linha(p[0] - 6, p[1], p[0] - 6, p[1] - 11, C('#5d5d5d'), 0.8);
    linha(p[0] + 6, p[1], p[0] + 6, p[1] - 11, C('#5d5d5d'), 0.8);
    if (!fechada) {
      poligono([[p[0] - 9, p[1] - 10], [p[0], p[1] - 15], [p[0] + 9, p[1] - 10], [p[0], p[1] - 6]], C(cor), C(escurecer(cor, 0.7)), 0.6);
    } else {
      poligono([[p[0] - 7, p[1] - 4], [p[0] + 7, p[1] - 4], [p[0] + 7, p[1]], [p[0] - 7, p[1]]], C('#8d9196'));
    }
  });
  // bandeirinhas atravessando o largo (festa nordestina)
  const a = pTopo(cx, cy, 1, -0.9, 0.2), b = pTopo(cx, cy, 1, 0.2, -0.9);
  linha(a[0], a[1] - 18, b[0], b[1] - 18, C('#555555'), 0.6);
  for (let i = 1; i < 9; i++) {
    const f = i / 9, x = a[0] + (b[0] - a[0]) * f, y = a[1] - 18 + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * 2;
    pincel.fillStyle = C(lonas[i % lonas.length]);
    pincel.beginPath(); pincel.moveTo(x - 1.5, y); pincel.lineTo(x + 1.5, y); pincel.lineTo(x, y + 3); pincel.fill();
  }
  // gente comprando
  if (!fechada) {
    for (let i = 0; i < 5; i++) {
      const p = pTopo(cx, cy, 1, rnd(o.var, i) * 1.4 - 0.7, rnd(o.var, i + 9) * 1.4 - 0.7);
      pincel.fillStyle = C(['#c62828', '#1e5bb8', '#f2c94c', '#ffffff', '#2e7d32'][i]);
      pincel.fillRect(p[0] - 1, p[1] - 5, 2, 4);
      pincel.fillStyle = C('#6d4c41');
      pincel.beginPath(); pincel.arc(p[0], p[1] - 6, 1.1, 0, Math.PI * 2); pincel.fill();
    }
  }
  if (noite && !fechada) {
    pincel.fillStyle = 'rgba(255,220,140,0.18)';
    pincel.beginPath(); pincel.ellipse(cx, cy, 26, 13, 0, 0, Math.PI * 2); pincel.fill();
  }
  placaLoja(cx, cy - 36, (o.nome || 'Largo').toUpperCase(), '#f2c94c', '#7b1fa2');
}

// Shopping do subúrbio: caixotão bege com fachada de vidro, letreiro grande e estacionamento
function desenharShopping(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.02, '#6b6b70');
  // vagas pintadas na frente
  const { x, y, h } = t;
  pincel.beginPath();
  for (let i = 1; i < 7; i++) {
    const a1 = projetar(x + i / 7, y + 0.8, h), b1 = projetar(x + i / 7, y + 0.97, h);
    pincel.moveTo(a1[0], a1[1]); pincel.lineTo(b1[0], b1[1]);
    const a2 = projetar(x + 0.8, y + i / 7, h), b2 = projetar(x + 0.97, y + i / 7, h);
    pincel.moveTo(a2[0], a2[1]); pincel.lineTo(b2[0], b2[1]);
  }
  pincel.strokeStyle = C('#f5f5f5');
  pincel.lineWidth = 0.7;
  pincel.stroke();
  const c = pTopo(cx, cy, 1, -0.2, -0.2);
  const s = 0.72, alt = 32;
  caixaIso(c[0], c[1], s, 0, alt, C('#ece3d0'), C('#d4c9b2'), C('#bdb5a5'));
  // faixa de vidro no térreo e janelões
  quadFace('esq', c[0], c[1], s, 0.05, 2, 0.95, 12, noite && !fechada ? '#ffe9a8' : C('#7fb3c9'));
  quadFace('dir', c[0], c[1], s, 0.05, 2, 0.95, 12, noite && !fechada ? '#ffe2a0' : C('#6a9db3'));
  // entrada de vidro mais alta (o "átrio")
  const e = pFace('esq', c[0], c[1], s, 0.5, 0);
  caixaIso(e[0] - 2, e[1] + 4, 0.26, 0, 26, C(noite ? '#ffe9a8' : '#9fd0e0'), C(noite ? '#ffd98a' : '#86bccd'), C('#d0d8dc'));
  // faixa colorida e o letreiro
  quadFace('esq', c[0], c[1], s, 0, alt - 7, 1, alt - 2, C('#c62828'));
  quadFace('dir', c[0], c[1], s, 0, alt - 7, 1, alt - 2, C('#9e1f1f'));
  // carros no estacionamento
  for (let i = 0; i < 3; i++) {
    const p = projetar(x + 0.2 + i * 0.25, y + 0.88, h);
    desenharCarro(p[0], p[1], true, o.var + i * 7);
  }
  // palmeira na entrada
  const pa = projetar(x + 0.92, y + 0.15, h);
  desenharPalmeira(pa[0], pa[1], o.var);
  placaLoja(c[0], c[1] - alt - 26, (o.nome || 'Shopping').toUpperCase(), '#c62828', '#ffffff');
}

// ---------- Educação ----------

// Escola municipal: dois andares, paredes claras com faixa azul, grade na frente e bandeira
function desenharEscola(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.03, '#c9c3b5');
  const s = 0.72, alt = 26;
  const c = pTopo(cx, cy, 1, -0.12, -0.12);
  caixaIso(c[0], c[1], s, 0, alt, C('#f4f1ea'), C('#dcd7cc'), null);
  quadFace('esq', c[0], c[1], s, 0, 0, 1, 5, C('#2f6db5'));
  quadFace('dir', c[0], c[1], s, 0, 0, 1, 5, C('#24589a'));
  const vidro = noite ? '#3d5266' : C('#5d8fb8');
  fileiraJanelas('esq', c[0], c[1], s, 8, 13, 4, vidro);
  fileiraJanelas('esq', c[0], c[1], s, 17, 22, 4, vidro);
  fileiraJanelas('dir', c[0], c[1], s, 8, 13, 3, vidro);
  fileiraJanelas('dir', c[0], c[1], s, 17, 22, 3, vidro);
  caixaIso(c[0], c[1], s + 0.04, alt, 3, C('#e6dfcf'), C('#c9c2b2'), C('#b54a3a'));
  // portão (fechado no tiroteio: aulas suspensas)
  const g = pFace('esq', c[0], c[1], s, 0.5, 0);
  pincel.fillStyle = fechada ? C('#8d9196') : C('#3b2f28');
  pincel.fillRect(g[0] - 4, g[1] - 7, 8, 7);
  // grade na frente do terreno
  const { x, y, h } = t;
  const a = projetar(x + 0.06, y + 0.94, h), b = projetar(x + 0.94, y + 0.94, h);
  pincel.beginPath();
  for (let i = 0; i <= 14; i++) {
    const px = a[0] + (b[0] - a[0]) * i / 14, py = a[1] + (b[1] - a[1]) * i / 14;
    pincel.moveTo(px, py); pincel.lineTo(px, py - 5);
  }
  pincel.moveTo(a[0], a[1] - 5); pincel.lineTo(b[0], b[1] - 5);
  pincel.strokeStyle = C('#2e7d32');
  pincel.lineWidth = 0.7;
  pincel.stroke();
  // mastro com bandeira verde e amarela
  const m = projetar(x + 0.85, y + 0.3, h);
  linha(m[0], m[1], m[0], m[1] - 34, C('#bdbdbd'), 1);
  const balanco = Math.sin(tempoAtual / 400 + o.var) * 1.2;
  poligono([[m[0], m[1] - 34], [m[0] + 10, m[1] - 33 + balanco], [m[0] + 10, m[1] - 27 + balanco], [m[0], m[1] - 28]], C('#2e9e44'));
  poligono([[m[0] + 5, m[1] - 32.5 + balanco / 2], [m[0] + 8, m[1] - 31 + balanco], [m[0] + 5, m[1] - 29 + balanco / 2], [m[0] + 2, m[1] - 31]], C('#f2d32c'));
  placaLoja(c[0], c[1] - alt - 22, 'ESCOLA', '#2f6db5', '#ffffff');
}

// CIEP: o bloco comprido de concreto pré-moldado de Niemeyer, com os arcos na fachada
function desenharCiep(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.02, '#c9c3b5');
  const s = 0.86, alt = 34;
  const c = pTopo(cx, cy, 1, -0.06, -0.06);
  caixaIso(c[0], c[1], s, 0, alt, C('#efece5'), C('#d9d5cb'), C('#cfcabe'));
  // pilotis escuros no térreo
  quadFace('esq', c[0], c[1], s, 0.02, 0, 0.98, 7, fechada ? C('#8d9196') : C('#5a5550'));
  quadFace('dir', c[0], c[1], s, 0.02, 0, 0.98, 7, C('#4a4540'));
  // os "arcos" de concreto: janelas com o topo curvo, repetidas (a marca do CIEP)
  for (const lado of ['esq', 'dir']) {
    const n = lado === 'esq' ? 7 : 5;
    for (let i = 0; i < n; i++) {
      const u = 0.07 + (i + 0.5) * (0.86 / n);
      for (const v of [10, 21]) {
        const p = pFace(lado, c[0], c[1], s, u, v);
        pincel.fillStyle = noite ? (rnd(o.var, i + v) > 0.4 ? '#ffd98a' : '#3d5266') : C('#4f7590');
        pincel.beginPath();
        pincel.moveTo(p[0] - 2.4, p[1]);
        pincel.lineTo(p[0] - 2.4, p[1] - 6);
        pincel.quadraticCurveTo(p[0], p[1] - 9.5, p[0] + 2.4, p[1] - 6);
        pincel.lineTo(p[0] + 2.4, p[1]);
        pincel.fill();
      }
    }
  }
  // as vigas do pré-moldado (frisos horizontais)
  for (const v of [8, 19, 30]) {
    const a = pFace('esq', c[0], c[1], s, 0, v), b = pFace('esq', c[0], c[1], s, 1, v), d = pFace('dir', c[0], c[1], s, 1, v);
    linha(a[0], a[1], b[0], b[1], C('#bdb8ad'), 1);
    linha(b[0], b[1], d[0], d[1], C('#aaa59a'), 1);
  }
  placaLoja(c[0], c[1] - alt - 24, 'CIEP', '#e3e0d8', '#c62828');
}

// ---------- Segurança ----------

// Cabine da PM: guarita pequena, branca e azul, com a luz da viatura piscando
function desenharCabine(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.18, '#b8b2a5');
  caixaIso(cx, cy, 0.36, 0, 15, C('#f4f4f4'), C('#dadada'), null);
  quadFace('esq', cx, cy, 0.36, 0, 0, 1, 3, C('#1e3f8a'));
  quadFace('dir', cx, cy, 0.36, 0, 0, 1, 3, C('#183370'));
  janela('esq', cx, cy, 0.36, 0.2, 7, 0.8, 12, noite ? '#ffe9a8' : C('#6c8fae'));
  janela('dir', cx, cy, 0.36, 0.2, 7, 0.8, 12, noite ? '#ffe2a0' : C('#5a7d9b'));
  caixaIso(cx, cy, 0.42, 15, 2, C('#1e3f8a'), C('#183370'), C('#2a52a8'));
  giroflex(cx, cy - 19, tempoAtual);
  // viatura estacionada
  const { x, y, h } = t;
  const p = projetar(x + 0.75, y + 0.78, h);
  desenharViatura(p[0], p[1], false);
}

// Viatura: carro branco com faixa azul e giroflex
function desenharViatura(cx, cy, aoLongoDeY) {
  const comp = 0.26, larg = 0.13;
  const [dx, dy] = aoLongoDeY ? [larg, comp] : [comp, larg];
  const ponto = (fx, fy, hpx) => { const q = projetar(fx, fy, 0); return [q[0] + cx, q[1] + cy - hpx]; };
  poligono([ponto(-dx, dy, 1.5), ponto(dx, dy, 1.5), ponto(dx, dy, 6), ponto(-dx, dy, 6)], C('#f4f4f4'));
  poligono([ponto(dx, dy, 1.5), ponto(dx, -dy, 1.5), ponto(dx, -dy, 6), ponto(dx, dy, 6)], C('#d8d8d8'));
  poligono([ponto(-dx, -dy, 6), ponto(dx, -dy, 6), ponto(dx, dy, 6), ponto(-dx, dy, 6)], C('#fafafa'));
  poligono([ponto(-dx, dy, 3), ponto(dx, dy, 3), ponto(dx, dy, 4.5), ponto(-dx, dy, 4.5)], C('#1e3f8a'));
  const g = ponto(0, 0, 7.5);
  giroflex(g[0], g[1], tempoAtual);
}

// Delegacia no estilo "Delegacia Legal": estrutura de aço cinza, vidro e letreiro azul
function desenharDelegacia(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.03, '#b9b4a8');
  const s = 0.72, alt = 28;
  const c = pTopo(cx, cy, 1, -0.15, -0.15);
  caixaIso(c[0], c[1], s, 0, alt, C('#9aa3ab'), C('#7f8890'), null);
  // panos de vidro entre as colunas de aço
  const vidro = noite ? '#ffe9a8' : C('#8fb4c9');
  for (const lado of ['esq', 'dir']) {
    for (let i = 0; i < 4; i++) {
      const u1 = 0.06 + i * 0.235;
      quadFace(lado, c[0], c[1], s, u1, 3, u1 + 0.19, 12, lado === 'esq' ? vidro : C('#7aa0b5'));
      quadFace(lado, c[0], c[1], s, u1, 16, u1 + 0.19, 25, lado === 'esq' ? vidro : C('#7aa0b5'));
    }
  }
  caixaIso(c[0], c[1], s + 0.05, alt, 2, C('#5f676e'), C('#4d545a'), C('#6f777e'));
  // faixa azul com o nome
  quadFace('esq', c[0], c[1], s, 0.1, 13, 0.9, 15.5, C('#1e3f8a'));
  const { x, y, h } = t;
  const p = projetar(x + 0.72, y + 0.85, h);
  desenharViatura(p[0], p[1], false);
  placaLoja(c[0], c[1] - alt - 22, (o.nome || 'DP').toUpperCase(), '#1e3f8a', '#ffffff');
}

// Quartel de bombeiros: vermelho e branco, portões das garagens, torre de treino e o caminhão
function desenharBombeiros(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.03, '#c2bcb0');
  const s = 0.68, alt = 24;
  const c = pTopo(cx, cy, 1, -0.2, -0.05);
  caixaIso(c[0], c[1], s, 0, alt, C('#f1ede4'), C('#d9d3c6'), null);
  quadFace('esq', c[0], c[1], s, 0, alt - 6, 1, alt, C('#c62828'));
  quadFace('dir', c[0], c[1], s, 0, alt - 6, 1, alt, C('#9e1f1f'));
  // dois portões de garagem vermelhos
  for (const u of [0.1, 0.55]) quadFace('esq', c[0], c[1], s, u, 0, u + 0.35, 13, C('#b71c1c'));
  janela('dir', c[0], c[1], s, 0.2, 8, 0.8, 14, noite ? '#ffd86b' : C('#5d7d96'));
  caixaIso(c[0], c[1], s + 0.04, alt, 2, C('#9c9890'), C('#85817a'), C('#a8a49c'));
  // torre de treino listrada
  const tr = pTopo(cx, cy, 1, 0.55, -0.6);
  caixaIso(tr[0], tr[1], 0.2, 0, 44, C('#f1ede4'), C('#d9d3c6'), C('#c62828'));
  for (const v of [10, 22, 34]) quadFace('esq', tr[0], tr[1], 0.2, 0, v, 1, v + 4, C('#c62828'));
  // caminhão vermelho na frente
  const { x, y, h } = t;
  const p = projetar(x + 0.5, y + 0.86, h);
  desenharCaminhao(p[0], p[1], false, '#c62828', '#e8e8e8');
  placaLoja(c[0], c[1] - alt - 22, 'BOMBEIROS', '#c62828', '#ffffff');
}

// ---------- Esgoto (Companhia Sedenta de Águas) ----------

// Estação de tratamento: dois tanques redondos (decantadores) e a casa de controle
function desenharETE(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.03, '#a7b39a');
  for (const [fx, fy, r] of [[-0.35, 0.25, 12], [0.3, -0.3, 12]]) {
    const p = pTopo(cx, cy, 1, fx, fy);
    // parede do tanque
    pincel.fillStyle = C('#b9b6ae');
    pincel.beginPath(); pincel.ellipse(p[0], p[1], r, r * 0.5, 0, 0, Math.PI); pincel.fill();
    pincel.fillRect(p[0] - r, p[1] - 4, r * 2, 4);
    pincel.beginPath(); pincel.ellipse(p[0], p[1] - 4, r, r * 0.5, 0, 0, Math.PI * 2);
    pincel.fillStyle = C('#d6d3cb'); pincel.fill();
    // água sendo tratada (com o braço giratório)
    pincel.beginPath(); pincel.ellipse(p[0], p[1] - 4, r - 2, (r - 2) * 0.5, 0, 0, Math.PI * 2);
    pincel.fillStyle = C('#5d6e4a'); pincel.fill();
    const ang = tempoAtual / 2500 + fx * 3;
    linha(p[0], p[1] - 4, p[0] + Math.cos(ang) * (r - 2), p[1] - 4 + Math.sin(ang) * (r - 2) * 0.5, C('#e0ddd5'), 1.2);
  }
  const casa = pTopo(cx, cy, 1, 0.45, 0.45);
  caixaIso(casa[0], casa[1], 0.3, 0, 12, C('#f1ede4'), C('#d9d3c6'), C('#1f6fc5'));
  janela('esq', casa[0], casa[1], 0.3, 0.25, 5, 0.75, 9, noite ? '#ffd86b' : C('#5d7d96'));
  placaLoja(cx, cy - 34, 'CIA SEDENTA', '#1f6fc5', '#ffffff');
}

// Elevatória de esgoto: casinha cercada com canos e tampa de bueiro
function desenharElevatoria(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.2, '#b8b2a5');
  caixaIso(cx - 4, cy - 2, 0.3, 0, 11, C('#e8e4da'), C('#cfcabe'), C('#1f6fc5'));
  // canos azuis
  linha(cx + 2, cy + 2, cx + 14, cy - 4, C('#1f6fc5'), 2.4);
  linha(cx + 14, cy - 4, cx + 14, cy - 12, C('#1f6fc5'), 2.4);
  pincel.fillStyle = C('#4a4a4a');
  pincel.beginPath(); pincel.ellipse(cx - 12, cy + 6, 4, 2, 0, 0, Math.PI * 2); pincel.fill();
  // cerquinha
  const { x, y, h } = t;
  const a = projetar(x + 0.2, y + 0.8, h), b = projetar(x + 0.8, y + 0.8, h), d = projetar(x + 0.8, y + 0.2, h);
  linha(a[0], a[1] - 4, b[0], b[1] - 4, C('#9e9e9e'), 0.7);
  linha(b[0], b[1] - 4, d[0], d[1] - 4, C('#9e9e9e'), 0.7);
  if (!t.preview && !t.servicoAtivo) {
    pincel.fillStyle = '#e53935';
    pincel.font = 'bold 6px sans-serif';
    pincel.textAlign = 'center';
    pincel.fillText('SEM ETE', cx, cy - 18);
  }
}

// ---------- Indústria ----------

// Galpão de logística: telhado de metal em arco, docas de carga e caminhão
function desenharGalpao(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.02, '#8f8f94');
  const s = 0.8, alt = 18;
  const c = pTopo(cx, cy, 1, -0.12, -0.12);
  caixaIso(c[0], c[1], s, 0, alt, C('#c9cdd1'), C('#aeb3b8'), null);
  // telhado em arco (a curva vista de lado)
  const a = TW / 2 * s, b = TH / 2 * s, y1 = c[1] - alt;
  pincel.fillStyle = C('#9ea5ac');
  pincel.beginPath();
  pincel.moveTo(c[0] - a, y1);
  pincel.quadraticCurveTo(c[0] - a / 2 + 2, y1 - b - 12, c[0] + 4, y1 - b - 4);
  pincel.lineTo(c[0] + a, y1);
  pincel.lineTo(c[0], y1 + b);
  pincel.closePath();
  pincel.fill();
  pincel.strokeStyle = C('#7f868c'); pincel.lineWidth = 0.6;
  pincel.beginPath();
  for (let i = 1; i < 6; i++) {
    const f = i / 6;
    pincel.moveTo(c[0] - a + f * a, y1 + f * b);
    pincel.lineTo(c[0] - a / 2 + 2 + f * (a / 2 + 2), y1 - b - 8 + f * 4);
  }
  pincel.stroke();
  // docas (portas de enrolar)
  for (const u of [0.08, 0.38, 0.68]) quadFace('esq', c[0], c[1], s, u, 0, u + 0.24, 10, C(fechada ? '#8d9196' : '#5f6b75'));
  quadFace('dir', c[0], c[1], s, 0.1, alt - 6, 0.9, alt - 2, C('#f2c94c'));
  const { x, y, h } = t;
  const p = projetar(x + 0.5, y + 0.88, h);
  desenharCaminhao(p[0], p[1], false, '#f1efe9', '#1e5bb8');
  placaLoja(c[0], c[1] - alt - 26, (o.nome || 'Galpão').split(' ').slice(0, 2).join(' ').toUpperCase(), '#37474f', '#f2c94c');
}

// Fábrica: tijolo, telhado dente de serra e chaminé soltando fumaça
function desenharFabrica(t, cx, cy, o, noite, fechada) {
  pisoDoLote(t, 0.02, '#8f8f94');
  const s = 0.78, alt = 20;
  const c = pTopo(cx, cy, 1, -0.1, -0.1);
  caixaIso(c[0], c[1], s, 0, alt, C('#b5643c'), C('#8f4c2d'), C('#7d7d7d'));
  // janelas de fábrica (muitos quadradinhos)
  fileiraJanelas('esq', c[0], c[1], s, 6, 14, 5, noite && !fechada ? '#ffd98a' : C('#5d7d96'));
  fileiraJanelas('dir', c[0], c[1], s, 6, 14, 4, noite && !fechada ? '#ffd98a' : C('#4f6d84'));
  // telhado dente de serra (3 "dentes")
  const a = TW / 2 * s, b = TH / 2 * s, y1 = c[1] - alt;
  for (let i = 0; i < 3; i++) {
    const f1 = i / 3, f2 = (i + 1) / 3;
    const p1 = [c[0] - a + f1 * a, y1 + f1 * b], p2 = [c[0] - a + f2 * a, y1 + f2 * b];
    const desl = [a, -b];
    poligono([p1, [p1[0] + desl[0], p1[1] + desl[1]], [p1[0] + desl[0], p1[1] + desl[1] - 8], [p1[0], p1[1] - 8]], C('#9fb7c6'));
    poligono([[p1[0], p1[1] - 8], [p1[0] + desl[0], p1[1] + desl[1] - 8], [p2[0] + desl[0], p2[1] + desl[1]], p2], C('#8a8a8a'));
  }
  // chaminé com fumaça
  const ch = pTopo(cx, cy, 1, 0.6, -0.55);
  caixaIso(ch[0], ch[1], 0.1, 0, 58, C('#a0522d'), C('#7f3f22'), C('#3a3a3a'));
  if (!fechada && (t.preview || localFuncionando(t))) {
    for (let i = 0; i < 4; i++) {
      const f = ((tempoAtual / 1800) + i / 4) % 1;
      pincel.fillStyle = `rgba(120,120,120,${0.45 * (1 - f)})`;
      pincel.beginPath(); pincel.arc(ch[0] + f * 16, ch[1] - 60 - f * 26, 3 + f * 7, 0, Math.PI * 2); pincel.fill();
    }
  }
  placaLoja(c[0] - 8, c[1] - alt - 26, (o.nome || 'Fábrica').replace('Fábrica de ', '').toUpperCase(), '#5d4037', '#ffffff');
}

// Caminhão (baú) — usado no galpão, nos bombeiros e no trânsito
function desenharCaminhao(cx, cy, aoLongoDeY, corBau, corCabine) {
  const comp = 0.34, larg = 0.13;
  const [dx, dy] = aoLongoDeY ? [larg, comp] : [comp, larg];
  const ponto = (fx, fy, hpx) => { const q = projetar(fx, fy, 0); return [q[0] + cx, q[1] + cy - hpx]; };
  const caixa = (x0, y0, x1, y1, h0, h1, c1, c2, c3) => {
    poligono([ponto(x0, y1, h0), ponto(x1, y1, h0), ponto(x1, y1, h1), ponto(x0, y1, h1)], c1);
    poligono([ponto(x1, y1, h0), ponto(x1, y0, h0), ponto(x1, y0, h1), ponto(x1, y1, h1)], c2);
    poligono([ponto(x0, y0, h1), ponto(x1, y0, h1), ponto(x1, y1, h1), ponto(x0, y1, h1)], c3);
  };
  // baú atrás, cabine na frente
  if (aoLongoDeY) {
    caixa(-dx, -dy, dx, dy * 0.35, 2, 13, C(corBau), C(escurecer(corBau, 0.82)), C(escurecer(corBau, 0.95)));
    caixa(-dx, dy * 0.45, dx, dy, 2, 9, C(corCabine), C(escurecer(corCabine, 0.8)), C(corCabine));
  } else {
    caixa(-dx, -dy, dx * 0.35, dy, 2, 13, C(corBau), C(escurecer(corBau, 0.82)), C(escurecer(corBau, 0.95)));
    caixa(dx * 0.45, -dy, dx, dy, 2, 9, C(corCabine), C(escurecer(corCabine, 0.8)), C(corCabine));
  }
  pincel.fillStyle = C('#111111');
  const rodas = aoLongoDeY ? [ponto(dx, -dy * 0.6, 1.5), ponto(dx, dy * 0.7, 1.5)] : [ponto(-dx * 0.6, dy, 1.5), ponto(dx * 0.7, dy, 1.5)];
  rodas.forEach(([wx, wy]) => { pincel.beginPath(); pincel.ellipse(wx, wy, 2, 1.5, 0, 0, Math.PI * 2); pincel.fill(); });
}

// Ônibus (comprido, com janelas) — usado no trânsito
function desenharOnibus(cx, cy, aoLongoDeY, cor) {
  const comp = 0.42, larg = 0.13;
  const [dx, dy] = aoLongoDeY ? [larg, comp] : [comp, larg];
  const ponto = (fx, fy, hpx) => { const q = projetar(fx, fy, 0); return [q[0] + cx, q[1] + cy - hpx]; };
  poligono([ponto(-dx, dy, 2), ponto(dx, dy, 2), ponto(dx, dy, 13), ponto(-dx, dy, 13)], C(cor));
  poligono([ponto(dx, dy, 2), ponto(dx, -dy, 2), ponto(dx, -dy, 13), ponto(dx, dy, 13)], C(escurecer(cor, 0.8)));
  poligono([ponto(-dx, -dy, 13), ponto(dx, -dy, 13), ponto(dx, dy, 13), ponto(-dx, dy, 13)], C('#e0e0e0'));
  // faixa de janelas
  const fx = aoLongoDeY ? [ponto(dx, dy * 0.9, 7), ponto(dx, -dy * 0.9, 7), ponto(dx, -dy * 0.9, 11), ponto(dx, dy * 0.9, 11)]
    : [ponto(-dx * 0.9, dy, 7), ponto(dx * 0.9, dy, 7), ponto(dx * 0.9, dy, 11), ponto(-dx * 0.9, dy, 11)];
  poligono(fx, C('#3d5266'));
  pincel.fillStyle = C('#111111');
  const rodas = aoLongoDeY ? [ponto(dx, -dy * 0.65, 2), ponto(dx, dy * 0.65, 2)] : [ponto(-dx * 0.65, dy, 2), ponto(dx * 0.65, dy, 2)];
  rodas.forEach(([wx, wy]) => { pincel.beginPath(); pincel.ellipse(wx, wy, 2.2, 1.6, 0, 0, Math.PI * 2); pincel.fill(); });
}

// ---------- Fogo ----------

// Chamas e fumaça por cima das construções que estão pegando fogo (só formas simples)
function desenharIncendios(tempo) {
  for (const t of estado.tiles) {
    if (!t.obra || !t.obra.fogo) continue;
    const c = projetar(t.x + 0.5, t.y + 0.5, alturaCentro(t));
    const topo = c[1] - Math.max(14, alturaObra(t) * 0.8);
    for (let i = 0; i < 4; i++) {
      const fx = c[0] - 12 + i * 8, tremor = Math.sin(tempo / 90 + i * 2) * 2.5;
      const alt = 12 + (i % 2) * 6 + tremor;
      poligono([[fx - 5, topo + 6], [fx + 1, topo - alt], [fx + 6, topo + 6]], '#ff7b1c');
      poligono([[fx - 2.5, topo + 6], [fx + 1, topo - alt * 0.55], [fx + 3.5, topo + 6]], '#ffd23f');
    }
    for (let i = 0; i < 4; i++) {
      const f = ((tempo / 2200) + i / 4) % 1;
      pincel.fillStyle = `rgba(70,70,70,${0.5 * (1 - f)})`;
      pincel.beginPath(); pincel.arc(c[0] + f * 14, topo - 18 - f * 34, 5 + f * 9, 0, Math.PI * 2); pincel.fill();
    }
  }
}

// ---------- Estação de trem (SuperVaga) ----------

// Plataforma com cobertura do lado do trilho, bilheteria e gente esperando o trem
function desenharEstacao(t, cx, cy, o, noite, fechada) {
  const { x, y, h } = t;
  // de que lado está o trilho? (y + 1 ou y − 1; no ícone, y + 1)
  const ladoMais = t.preview || (quadradoEm(x, y + 1) && quadradoEm(x, y + 1).tipo === 'trilho');
  const v0 = ladoMais ? 0.55 : 0.02, v1 = ladoMais ? 0.98 : 0.45;
  pisoDoLote(t, 0.02, '#c2bcb0');
  // plataforma elevada
  const P = (fx, fy, hp) => { const q = projetar(x + fx, y + fy, h); return [q[0], q[1] - (hp || 0)]; };
  poligono([P(0.03, v0, 5), P(0.97, v0, 5), P(0.97, v1, 5), P(0.03, v1, 5)], C('#d9d4c8'), C('#a8a296'), 0.8);
  poligono([P(0.03, v1, 0), P(0.97, v1, 0), P(0.97, v1, 5), P(0.03, v1, 5)], C('#b5afa3'));
  // faixa amarela de segurança na beira
  const borda = ladoMais ? v1 - 0.05 : v0 + 0.05;
  const fa = P(0.05, borda, 5.2), fb = P(0.95, borda, 5.2);
  linha(fa[0], fa[1], fb[0], fb[1], C('#f2c94c'), 1.4);
  // pilares e cobertura
  for (const fx of [0.15, 0.5, 0.85]) {
    const a = P(fx, (v0 + v1) / 2, 5), b = P(fx, (v0 + v1) / 2, 24);
    linha(a[0], a[1], b[0], b[1], C('#7d8287'), 1.4);
  }
  poligono([P(0, v0 - 0.04, 24), P(1, v0 - 0.04, 24), P(1, v1 + 0.04, 24), P(0, v1 + 0.04, 24)], C('#1e5bb8'), C('#163f80'), 0.8);
  // gente esperando
  if (!fechada) for (let i = 0; i < 4; i++) {
    const q = P(0.15 + i * 0.22, (v0 + v1) / 2 + 0.08, 5);
    desenharPessoa(q[0], q[1], o.var + i);
  }
  // bilheteria do outro lado
  const b = projetar(x + 0.5, y + (ladoMais ? 0.25 : 0.75), h);
  caixaIso(b[0], b[1], 0.34, 0, 13, C('#f1ede4'), C('#d9d3c6'), C('#1e5bb8'));
  janela('esq', b[0], b[1], 0.34, 0.2, 5, 0.8, 10, noite ? '#ffe9a8' : C('#6c8fae'));
  placaLoja(cx, cy - 46, 'SUPERVAGA', '#1e5bb8', '#f2c94c');
}

// ---------- MONUMENTOS no desenho clássico (sessão 23) ----------
// Maracanã: elipse de 3 × 3 quadrados — parede de faixas, cobertura branca e, no meio, a arquibancada e o gramado
function desenharMaracana(t, cx, cy, noite) {
  const A = 1.3, B = 1.1, H = 30;
  const ponto = (r, th, h) => { const dx = A * r * Math.cos(th), dy = B * r * Math.sin(th); return [cx + (dx - dy) * TW / 2, cy + (dx + dy) * TH / 2 - h]; };
  const elipse = (r, h, n = 48) => Array.from({ length: n }, (_, i) => ponto(r, (i / n) * Math.PI * 2, h));
  poligono(elipse(1.1, 0), C('#cfcac0'));                                    // esplanada
  // a parede: metade da frente da elipse (a que aparece na tela), de baixo até a cobertura
  const meio = Math.atan2(B, A) - Math.PI / 4, frente = [], fundo = [];
  for (let i = 0; i <= 24; i++) { const th = meio - Math.PI / 2 + (i / 24) * Math.PI; frente.push(ponto(1, th, 0)); fundo.unshift(ponto(1, th, H)); }
  poligono(elipse(1, 0), C('#3d4247'));
  poligono([...frente, ...fundo], C('#5b6166'));
  for (const h of [8, 18, 27]) for (let i = 0; i < 24; i++) {                   // faixas brancas das vigas
    const th0 = meio - Math.PI / 2 + (i / 24) * Math.PI, th1 = th0 + Math.PI / 24;
    const [x0, y0] = ponto(1, th0, h), [x1, y1] = ponto(1, th1, h);
    linha(x0, y0, x1, y1, C('#efeee8'), 2.2);
  }
  poligono(elipse(1.04, H + 4), C('#f7f6f1'), C('#c9c8c2'), 1);              // cobertura de membrana branca
  poligono(elipse(0.64, H - 4), C('#e9b923'));                               // arquibancada amarela
  poligono(elipse(0.5, H - 14), C('#2456b0'));                               // arquibancada azul
  poligono(elipse(0.4, H - 22), C('#4c9e44'));                               // gramado
  if (noite) for (let i = 0; i < 12; i++) { const [x, y] = ponto(0.64, (i / 12) * Math.PI * 2, H - 2); poligono([[x - 2, y - 1], [x + 2, y - 1], [x + 2, y + 1], [x - 2, y + 1]], '#fff2c0'); }
  placaLoja(cx, cy - H - 22, 'MARACANÃ', '#1f4fa8', '#ffffff');
}
// Cristo Redentor: mirante, pedestal escuro e a estátua de braços abertos
function desenharCristo(t, cx, cy, noite) {
  caixaIso(cx, cy, 0.8, 0, 4, C('#b9b3a8'), C('#a39d92'), C('#d1ccc2'));
  caixaIso(cx, cy - 4, 0.2, 0, 14, C('#5d5953'), C('#4b4843'), C('#6a665f'));
  const branco = noite ? '#c9cff0' : C('#e6e2d8'), sombra = noite ? '#9aa2c8' : C('#c9c4b8');
  const base = cy - 18;
  poligono([[cx - 5, base], [cx + 5, base], [cx + 4, base - 34], [cx - 4, base - 34]], branco);   // túnica
  poligono([[cx, base], [cx + 5, base], [cx + 4, base - 34], [cx, base - 34]], sombra);
  linha(cx - 24, base - 33, cx + 24, base - 33, branco, 4);                                       // braços abertos
  poligono([[cx - 12, base - 33], [cx + 12, base - 33], [cx + 5, base - 26], [cx - 5, base - 26]], sombra); // mangas
  pincel.beginPath(); pincel.arc(cx, base - 39, 3.5, 0, Math.PI * 2); pincel.fillStyle = branco; pincel.fill();
  if (noite) {
    const g = pincel.createRadialGradient(cx, base - 20, 0, cx, base - 20, 40);
    g.addColorStop(0, 'rgba(170,180,255,0.35)'); g.addColorStop(1, 'rgba(170,180,255,0)');
    pincel.fillStyle = g; pincel.fillRect(cx - 40, base - 60, 80, 80);
  }
}

// Marcos dos bairros no modo clássico (o 3D detalhado está em marcos3d.js): só a silhueta reconhecível
function desenharMarco(tipo, cx, cy, noite) {
  const igreja = (x, y, k, parede, torres) => {
    caixaIso(x, y, 0.5 * k, 0, 20 * k, parede, misturar(parede, '#6b5a3a', 0.25), C('#a5583a'));
    poligono([[x - 15 * k, y - 14 * k], [x + 1 * k, y - 7 * k], [x - 7 * k, y - 34 * k]], parede);
    for (const dx of torres) {
      caixaIso(x + dx * k, y, 0.14 * k, 0, 32 * k, parede, misturar(parede, '#6b5a3a', 0.25), parede);
      poligono([[x + (dx - 4) * k, y - 32 * k], [x + (dx + 4) * k, y - 32 * k], [x + dx * k, y - (torres.length > 1 ? 58 : 42) * k]], C(torres.length > 1 ? '#7d6f6c' : '#e9e6dc'));
    }
  };
  const claro = noite ? '#d8cda0' : C('#ecd896'), branco = noite ? '#cfd0dd' : C('#f4f1e8');
  if (tipo === 'mercadao') {
    caixaIso(cx, cy, 2.7, 0, 12, C('#4a4744'), C('#3f3c3a'), C('#d9d2c2'));
    caixaIso(cx, cy, 2.6, 12, 58, C('#cbc79c'), C('#dcb29a'), C('#a8a399'));
    for (let i = 0; i < 5; i++) for (const l of [-1, 1]) linha(cx, cy + 1.3 * TH - 18 - i * 11, cx + l * 1.25 * TW, cy - 18 - i * 11 + 0.05 * TH, noite ? '#e8d28a' : C('#5b7078'), 4);
    return;
  }
  if (tipo === 'parquemadureira') {
    caixaIso(cx, cy, 2.8, 0, 2, C('#6f8a3c'), C('#6f8a3c'), C('#7f9a45'));
    pincel.fillStyle = C('#cfc4ae'); pincel.beginPath(); pincel.ellipse(cx, cy, TW * 0.95, TH * 0.95, 0, 0, 7); pincel.fill();
    pincel.fillStyle = C('#5f9aa3'); pincel.beginPath(); pincel.ellipse(cx, cy, TW * 0.82, TH * 0.82, 0, 0, 7); pincel.fill();
    linha(cx, cy, cx, cy - 22, C('#eaf6f8'), 3);   // chafariz
    for (const [dx, dy] of [[-1.1, 0], [-0.55, 0.55], [0, 1.1], [0.55, 0.55], [1.1, 0]]) {
      const x = cx + dx * TW, y = cy + dy * TH;
      linha(x, y, x, y - 34, C('#a89a86'), 2.5);
      for (const l of [-11, -6, 6, 11]) linha(x, y - 34, x + l, y - 30 + Math.abs(l) * 0.4, C('#4b7d2f'), 3);
    }
    return;
  }
  if (tipo === 'metro') {
    caixaIso(cx, cy, 2.8, 0, 2, C('#b9b1a3'), C('#b9b1a3'), C('#b9b1a3'));
    caixaIso(cx, cy - 6, 2.0, 2, 32, C('#b4b9be'), C('#9da2a7'), C('#55504a'));
    for (let i = 0; i <= 4; i++) for (const l of [-1, 1]) { const x = cx + l * TW * i * 0.25, y = cy - 8 + TH * (1 - i * 0.25); linha(x, y, x, y - 42, C('#c6c0b3'), 6); }
    caixaIso(cx, cy - 6, 2.3, 42, 8, C('#c3c7c6'), C('#a9adac'), C('#dfe2e1'));
    return;
  }
  if (tipo === 'brt') {
    caixaIso(cx, cy, 0.95, 0, 2, C('#c8c5bd'), C('#c8c5bd'), C('#c8c5bd'));
    caixaIso(cx, cy, 0.6, 2, 13, noite ? '#8fb6c4' : C('#5d7883'), C('#3d4f58'), C('#eceeec'));
    caixaIso(cx, cy, 0.85, 15, 3, C('#eceeec'), C('#cfd3d1'), C('#f6f7f6'));
    return;
  }
  if (tipo === 'igrejapenha') {
    const topo = cy - 44, W = 1.4 * TW;
    poligono([[cx - W, cy], [cx - W * 0.7, cy - 28], [cx - W * 0.35, topo - 4], [cx + W * 0.35, topo - 4], [cx + W * 0.7, cy - 28], [cx + W, cy], [cx, cy + 1.4 * TH]], C('#7d7365'));
    poligono([[cx - W, cy], [cx - W * 0.8, cy - 14], [cx, cy + TH * 0.6], [cx + W * 0.8, cy - 14], [cx + W, cy], [cx, cy + 1.4 * TH]], C('#5a7038'));
    poligono([[cx - 24, topo + 4], [cx - 8, topo + 10], [cx - 30, cy + TH * 0.95], [cx - 52, cy + TH * 0.55]], C('#b9ae9c'));   // escadaria
    igreja(cx, topo, 0.95, claro, [-14, 8]);
    return;
  }
  if (tipo === 'capela') { caixaIso(cx, cy, 0.8, 0, 12, C('#8b8272'), C('#6a6256'), C('#97914f')); igreja(cx, cy - 12, 0.55, branco, []); return; }
  igreja(cx + 4, cy, 0.9, branco, [-16]);
}
