// =============================================================
// DESENHO-CIDADE.JS — Desenhos do "city builder" carioca:
//   - comércio dos moradores: mercadinho, hortifruti, loja de roupa, loja de celular, pipoca
//   - praças e enfeites: praça de pedra portuguesa, amendoeira/palmeira, banco, poste
//   - casa de subúrbio (telhado de telha, muro e portão)
//   - detalhes das ruas: calçada, Fusca e Kombi estacionados, árvores na calçada
// Usa as ferramentas de desenho de desenho.js (caixaIso, quadFace, C()...).
// =============================================================

// ---------- Peças reutilizáveis ----------

// Placa plana em cima da loja, com o nome
function placaLoja(cx, y, texto, fundo, letra) {
  pincel.font = 'bold 7px sans-serif';
  const larg = Math.min(44, pincel.measureText(texto).width + 8);
  pincel.fillStyle = C(fundo);
  pincel.fillRect(cx - larg / 2, y, larg, 10);
  pincel.strokeStyle = C(escurecer(fundo, 0.6));
  pincel.lineWidth = 1;
  pincel.strokeRect(cx - larg / 2, y, larg, 10);
  linha(cx - larg / 3, y + 10, cx - larg / 3, y + 15, C('#555555'), 1);
  linha(cx + larg / 3, y + 10, cx + larg / 3, y + 15, C('#555555'), 1);
  pincel.fillStyle = C(letra);
  pincel.textAlign = 'center';
  const largTexto = pincel.measureText(texto).width;
  pincel.save();
  pincel.translate(cx, y + 7.5);
  if (largTexto > larg - 4) pincel.scale((larg - 4) / largTexto, 1);
  pincel.fillText(texto, 0, 0);
  pincel.restore();
}

// Toldo listrado saindo da parede da frente (esquerda)
function toldo(cx, cy, s, v, cor1, cor2) {
  const ox = -TW / 2 * 0.22, oy = TH / 2 * 0.22 + 3;
  for (let i = 0; i < 6; i++) {
    const u1 = 0.05 + i * 0.15, u2 = u1 + 0.15;
    const a = pFace('esq', cx, cy, s, u1, v), b = pFace('esq', cx, cy, s, u2, v);
    poligono([a, b, [b[0] + ox, b[1] + oy], [a[0] + ox, a[1] + oy]], C(i % 2 ? cor2 : cor1));
  }
}

// Porta de aço baixada (loja fechada por tiroteio ou operação)
function portaDeAco(cx, cy, s, altura) {
  quadFace('esq', cx, cy, s, 0.1, 0, 0.9, altura, C('#8d9196'));
  pincel.beginPath();
  for (let v = 1.5; v < altura; v += 1.8) {
    const a = pFace('esq', cx, cy, s, 0.1, v), b = pFace('esq', cx, cy, s, 0.9, v);
    pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
  }
  pincel.strokeStyle = 'rgba(40,40,40,0.45)';
  pincel.lineWidth = 0.7;
  pincel.stroke();
}

// Laje simples em cima das lojas
function lajeLoja(cx, cy, s, alt) {
  caixaIso(cx, cy, s + 0.03, alt, 2, C('#9c9890'), C('#85817a'), C('#a8a49c'));
}

// Casinha básica de loja: paredes, vitrine/balcão aberto na frente
function corpoLoja(cx, cy, s, alt, cor, fechada, noite) {
  caixaIso(cx, cy, s, 0, alt, C(cor), C(escurecer(cor, 0.78)), null);
  if (fechada) {
    portaDeAco(cx, cy, s, alt - 5);
  } else {
    quadFace('esq', cx, cy, s, 0.1, 0, 0.9, alt - 5, noite ? '#ffd98a' : C('#3b2f28'));
  }
  // janela lateral
  janela('dir', cx, cy, s, 0.3, alt * 0.4, 0.7, alt * 0.75, noite && !fechada ? '#ffd86b' : C('#34485c'));
}

// ---------- Comércio ----------

function desenharMercadinho(cx, cy, o, noite, fechada) {
  const s = 0.8, alt = 20;
  corpoLoja(cx, cy, s, alt, '#f1efe9', fechada, noite);
  // faixa azul com o nome na parede
  quadFace('esq', cx, cy, s, 0, alt - 5, 1, alt, C('#1f5fae'));
  quadFace('dir', cx, cy, s, 0, alt - 5, 1, alt, C('#174a88'));
  if (!fechada) {
    // prateleiras com produtos coloridos
    const cores = ['#e53935', '#f2c94c', '#43a047', '#1e88e5', '#fb8c00'];
    for (let fila = 0; fila < 3; fila++) {
      for (let k = 0; k < 7; k++) {
        const p = pFace('esq', cx, cy, s, 0.15 + k * 0.1, 3 + fila * 4);
        pincel.fillStyle = C(cores[(k + fila + o.var) % cores.length]);
        pincel.fillRect(p[0] - 1, p[1] - 2.5, 2.2, 2.5);
      }
    }
    // porta de aço meio levantada
    quadFace('esq', cx, cy, s, 0.1, alt - 8, 0.9, alt - 5, C('#8d9196'));
  }
  lajeLoja(cx, cy, s, alt);
  // botijões de gás na calçada
  for (let i = 0; i < 2; i++) cilindro(cx + 22 + i * 5, cy + 6 - i * 2, 2.2, 5, '#5b7fa6');
  placaLoja(cx, cy - alt - 21, 'MERCADINHO', '#1f5fae', '#ffffff');
}

function desenharHortifruti(cx, cy, o, noite, fechada) {
  const s = 0.72, alt = 15;
  corpoLoja(cx, cy, s, alt, '#7cb85a', fechada, noite);
  toldo(cx, cy, s, alt - 2, '#2e7d32', '#f4efe6');
  lajeLoja(cx, cy, s, alt);
  if (!fechada) {
    // caixotes de feira na frente, cheios de fruta e verdura
    const produtos = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#8e24aa', '#7cb342'];
    for (let i = 0; i < 4; i++) {
      const u = 0.15 + i * 0.2;
      const p = pFace('esq', cx, cy, s, u, 0);
      const px = p[0] - 6, py = p[1] + 4;
      caixaIso(px, py, 0.1, 0, 3, C('#a1764a'), C('#7d5a36'), C('#b98a58'));
      pincel.fillStyle = C(produtos[(i + o.var) % produtos.length]);
      for (let k = 0; k < 4; k++) {
        pincel.beginPath();
        pincel.arc(px - 2 + (k % 2) * 3, py - 4 - Math.floor(k / 2) * 1.2, 1.3, 0, Math.PI * 2);
        pincel.fill();
      }
    }
  }
  placaLoja(cx, cy - alt - 21, 'HORTIFRUTI', '#2e7d32', '#ffffff');
}

function desenharLojaRoupa(cx, cy, o, noite, fechada) {
  const s = 0.7, alt = 18;
  const cor = ['#c9a0dc', '#e9a3b5', '#f4a261'][o.var % 3];
  corpoLoja(cx, cy, s, alt, cor, fechada, noite);
  lajeLoja(cx, cy, s, alt);
  if (!fechada) {
    // arara de roupas na calçada
    const a = pFace('esq', cx, cy, s, 0.1, 0), b = pFace('esq', cx, cy, s, 0.9, 0);
    const ox = -7, oy = 5;
    linha(a[0] + ox, a[1] + oy, a[0] + ox, a[1] + oy - 11, C('#666666'), 1);
    linha(b[0] + ox, b[1] + oy, b[0] + ox, b[1] + oy - 11, C('#666666'), 1);
    linha(a[0] + ox, a[1] + oy - 11, b[0] + ox, b[1] + oy - 11, C('#666666'), 1);
    for (let i = 1; i <= 5; i++) {
      const u = i / 6;
      const px = a[0] + ox + (b[0] - a[0]) * u, py = a[1] + oy - 11 + (b[1] - a[1]) * u;
      pincel.fillStyle = C(CORES_PINTURA[(i * 3 + o.var) % CORES_PINTURA.length]);
      pincel.fillRect(px - 1.8, py, 3.6, 6);
    }
    // manequim na vitrine
    const m = pFace('esq', cx, cy, s, 0.5, 4);
    pincel.fillStyle = C('#f1e3d3');
    pincel.fillRect(m[0] - 1.5, m[1] - 7, 3, 7);
    pincel.beginPath(); pincel.arc(m[0], m[1] - 8.5, 1.6, 0, Math.PI * 2); pincel.fill();
  }
  placaLoja(cx, cy - alt - 21, 'MODAS', '#8e44ad', '#ffffff');
}

function desenharLojaCelular(cx, cy, o, noite, fechada) {
  const s = 0.62, alt = 16;
  corpoLoja(cx, cy, s, alt, '#f2c94c', fechada, noite);
  lajeLoja(cx, cy, s, alt);
  if (!fechada) {
    // balcão de vidro com capinhas coloridas
    quadFace('esq', cx, cy, s, 0.12, 0, 0.88, 4, C('#cfe8f5'));
    for (let k = 0; k < 6; k++) {
      const p = pFace('esq', cx, cy, s, 0.18 + k * 0.12, 2.5);
      pincel.fillStyle = C(CORES_PINTURA[(k + o.var) % CORES_PINTURA.length]);
      pincel.fillRect(p[0] - 0.8, p[1] - 1.5, 1.6, 2.5);
    }
  }
  // placa azul com um celular desenhado
  const y = cy - alt - 21;
  placaLoja(cx + 3, y, 'CELULAR', '#1e5bb8', '#ffffff');
  pincel.fillStyle = C('#111111');
  pincel.fillRect(cx - 21, y - 3, 6, 11);
  pincel.fillStyle = noite ? '#7fd3ff' : C('#7fb3d5');
  pincel.fillRect(cx - 20, y - 2, 4, 8);
}

// Carrinho de pipoca: rodas, caixa de vidro com pipoca e cobertura listrada
function desenharPipoca(cx, cy, o, noite, fechada) {
  if (fechada) {
    // o pipoqueiro foi embora: só a lona cobrindo o carrinho
    caixaIso(cx, cy, 0.26, 2, 9, C('#4f6d8a'), C('#3e566e'), C('#5f7f9f'));
    return;
  }
  // rodas
  pincel.fillStyle = C('#222222');
  pincel.beginPath(); pincel.ellipse(cx - 7, cy + 2, 2.5, 3, 0, 0, Math.PI * 2); pincel.fill();
  pincel.beginPath(); pincel.ellipse(cx + 7, cy + 2, 2.5, 3, 0, 0, Math.PI * 2); pincel.fill();
  // corpo vermelho
  caixaIso(cx, cy, 0.26, 2, 6, C('#d32f2f'), C('#a82424'), C('#e04848'));
  // caixa de vidro com pipoca
  caixaIso(cx, cy, 0.2, 8, 6, C('#dff3fb'), C('#c3e3ef'), C('#eefaff'));
  pincel.fillStyle = C('#ffe082');
  for (let k = 0; k < 7; k++) {
    pincel.beginPath();
    pincel.arc(cx - 4 + rnd(o.var, k) * 8, cy - 9 - rnd(o.var, k + 9) * 4, 1.1, 0, Math.PI * 2);
    pincel.fill();
  }
  // cobertura listrada no alto
  linha(cx, cy - 14, cx, cy - 22, C('#777777'), 1);
  const a = TW / 2 * 0.32, b = TH / 2 * 0.32, yT = cy - 24;
  poligono([[cx, yT - b], [cx + a, yT], [cx, yT + b], [cx - a, yT]], C('#f4efe6'));
  poligono([[cx, yT - b], [cx + a * 0.5, yT - b * 0.5], [cx, yT + b], [cx - a * 0.5, yT + b * 0.5]], C('#d32f2f'));
  // balões coloridos amarrados (para as crianças)
  const cores = ['#e53935', '#1e88e5', '#fdd835'];
  cores.forEach((c, i) => {
    const bx = cx + 10 + i * 3, by = cy - 26 - i * 3 + Math.sin(tempoAtual / 400 + i) * 1.5;
    linha(cx + 6, cy - 8, bx, by + 3, 'rgba(80,80,80,0.6)', 0.5);
    pincel.fillStyle = C(c);
    pincel.beginPath(); pincel.ellipse(bx, by, 2.4, 3, 0, 0, Math.PI * 2); pincel.fill();
  });
}

// ---------- Praças e enfeites ----------

function desenharPraca(t, cx, cy, noite) {
  const { x, y, h } = t;
  // piso de pedra portuguesa com ondas pretas
  const k = 0.05;
  poligono([projetar(x + k, y + k, h), projetar(x + 1 - k, y + k, h), projetar(x + 1 - k, y + 1 - k, h), projetar(x + k, y + 1 - k, h)],
    C('#ece6d8'), C('#9f988a'), 1.2);
  pincel.beginPath();
  for (const base of [0.3, 0.55, 0.8]) {
    for (let i = 0; i <= 10; i++) {
      const u = 0.1 + i * 0.08;
      const p = projetar(x + u, y + base + Math.sin(u * Math.PI * 4) * 0.05, h);
      if (i === 0) pincel.moveTo(p[0], p[1]); else pincel.lineTo(p[0], p[1]);
    }
  }
  pincel.strokeStyle = C('#2a2a2a');
  pincel.lineWidth = 1.2;
  pincel.stroke();
  // canteiro redondo com amendoeira no meio
  pincel.fillStyle = C('#6b8f3e');
  pincel.beginPath(); pincel.ellipse(cx, cy, 9, 4.5, 0, 0, Math.PI * 2); pincel.fill();
  desenharBanco(projetar(x + 0.25, y + 0.5, h)[0], projetar(x + 0.25, y + 0.5, h)[1], true);
  desenharAmendoeira(cx, cy, t.obra.var, 0.9);
  desenharBanco(projetar(x + 0.75, y + 0.5, h)[0], projetar(x + 0.75, y + 0.5, h)[1], true);
  const p = projetar(x + 0.85, y + 0.15, h);
  desenharPoste(p[0], p[1], noite);
}

function desenharArvore(cx, cy, o) {
  if (rnd(o.var, 1) < 0.65) desenharAmendoeira(cx, cy, o.var, 1);
  else desenharPalmeira(cx, cy, o.var);
}

// Amendoeira: a árvore das praças e calçadas do Rio (folhas que ficam vermelhas)
function desenharAmendoeira(cx, cy, semente, escala) {
  const e = escala || 1;
  linha(cx, cy, cx, cy - 16 * e, C('#5b3b22'), 2.5 * e);
  const camadas = [[0, -14, 13, 4.5], [0, -19, 11, 4], [0, -23.5, 8, 3.2]];
  camadas.forEach(([dx, dy, rx, ry], i) => {
    pincel.fillStyle = C(['#3f7a35', '#4a8a3c', '#57984a'][i]);
    pincel.beginPath(); pincel.ellipse(cx + dx * e, cy + dy * e, rx * e, ry * e, 0, 0, Math.PI * 2); pincel.fill();
  });
  // folhas vermelhas e laranjas
  for (let k = 0; k < 4; k++) {
    if (rnd(semente, k + 20) < 0.5) continue;
    pincel.fillStyle = C(rnd(semente, k) < 0.5 ? '#c0472b' : '#e07b2e');
    pincel.beginPath();
    pincel.ellipse(cx + (rnd(semente, k + 3) - 0.5) * 18 * e, cy - (14 + rnd(semente, k + 5) * 8) * e, 2.5 * e, 1.3 * e, 0, 0, Math.PI * 2);
    pincel.fill();
  }
}

function desenharPalmeira(cx, cy, semente) {
  // tronco fino e curvo
  pincel.beginPath();
  pincel.moveTo(cx, cy);
  pincel.quadraticCurveTo(cx + 4, cy - 14, cx + 2, cy - 28);
  pincel.strokeStyle = C('#8a7356');
  pincel.lineWidth = 2.2;
  pincel.stroke();
  // folhas
  const tx = cx + 2, ty = cy - 28;
  pincel.strokeStyle = C('#3f8a3a');
  pincel.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI / 2 + (i - 3) * 0.55 + rnd(semente, i) * 0.2;
    pincel.beginPath();
    pincel.moveTo(tx, ty);
    pincel.quadraticCurveTo(tx + Math.cos(ang) * 8, ty + Math.sin(ang) * 6 - 2, tx + Math.cos(ang) * 13, ty + Math.sin(ang) * 6 + 4);
    pincel.stroke();
  }
  pincel.fillStyle = C('#7a5a2a');
  pincel.beginPath(); pincel.arc(tx, ty + 1, 1.8, 0, Math.PI * 2); pincel.fill();
}

// Banco de praça de madeira com pés de ferro
function desenharBanco(cx, cy, pequeno) {
  const s = pequeno ? 0.22 : 0.3;
  linha(cx - 5 * s * 3, cy, cx - 5 * s * 3, cy - 3, C('#333333'), 1);
  linha(cx + 5 * s * 3, cy, cx + 5 * s * 3, cy - 3, C('#333333'), 1);
  caixaIso(cx, cy, s, 3, 1.5, C('#8b5a2b'), C('#6e4621'), C('#a06a35'));
  // encosto
  quadFace('dir', cx, cy - 2, s, 0, 4.5, 1, 7.5, C('#8b5a2b'));
}

// Poste de luz (acende à noite)
function desenharPoste(cx, cy, noite) {
  linha(cx, cy, cx, cy - 26, C('#4a4a4a'), 1.8);
  pincel.beginPath();
  pincel.moveTo(cx, cy - 26);
  pincel.quadraticCurveTo(cx + 1, cy - 30, cx + 6, cy - 29);
  pincel.strokeStyle = C('#4a4a4a');
  pincel.lineWidth = 1.5;
  pincel.stroke();
  if (noite) {
    const g = pincel.createRadialGradient(cx + 6, cy - 27, 0, cx + 6, cy - 27, 20);
    g.addColorStop(0, 'rgba(255,225,150,0.6)');
    g.addColorStop(1, 'rgba(255,225,150,0)');
    pincel.fillStyle = g;
    pincel.fillRect(cx - 14, cy - 47, 40, 40);
  }
  pincel.fillStyle = noite ? '#fff1b8' : C('#d8d8d8');
  pincel.beginPath(); pincel.ellipse(cx + 6, cy - 27.5, 2.6, 1.4, 0, 0, Math.PI * 2); pincel.fill();
}

// ---------- Casa de subúrbio ----------

// Casa térrea pintada, telhado de telha de barro, muro baixo com portão.
// Se subir andar (laje, sobrado...) usa o desenho das casas do morro.
function desenharCasaSuburbio(t, cx, cy, o, noite) {
  const { x, y, h } = t;
  const muro = '#e8e1d0';
  const e = 0.06, alturaMuro = 0.5;
  // muro de trás (antes da casa)
  muroIso([x + e, y + e], [x + 1 - e, y + e], h, alturaMuro, muro);
  muroIso([x + e, y + 1 - e], [x + e, y + e], h, alturaMuro, muro);
  if (o.nivel >= 2) {
    desenharCasa(cx, cy, o, noite, null);
  } else {
    const s = 0.62, alt = 16;
    const cor = CORES_PINTURA[o.var % CORES_PINTURA.length];
    desenharAndar(cx, cy, s, 0, alt, { cor, tijolo: false }, { porta: true, acesa: noite && o.moradores > 0, semente: o.var });
    // telhado de quatro águas com telha de barro
    const a = TW / 2 * (s + 0.1), b = TH / 2 * (s + 0.1), yT = cy - alt;
    const topo = [cx, yT - 13];
    poligono([[cx - a, yT], [cx, yT + b], topo], C('#c4613a'));
    poligono([[cx, yT + b], [cx + a, yT], topo], C('#a14b2c'));
    // linhas das telhas (paralelas à base)
    pincel.beginPath();
    for (let i = 1; i < 4; i++) {
      const f = i / 4;
      const p1 = [cx - a + (topo[0] - (cx - a)) * f, yT + (topo[1] - yT) * f];
      const p2 = [cx + (topo[0] - cx) * f, yT + b + (topo[1] - (yT + b)) * f];
      const p3 = [cx + a + (topo[0] - (cx + a)) * f, yT + (topo[1] - yT) * f];
      pincel.moveTo(p1[0], p1[1]); pincel.lineTo(p2[0], p2[1]); pincel.lineTo(p3[0], p3[1]);
    }
    pincel.strokeStyle = 'rgba(90,30,10,0.35)';
    pincel.lineWidth = 0.8;
    pincel.stroke();
  }
  // muro da frente, com portão verde
  muroIso([x + 1 - e, y + e], [x + 1 - e, y + 1 - e], h, alturaMuro, muro);
  muroIso([x + 1 - e, y + 1 - e], [x + 0.62, y + 1 - e], h, alturaMuro, muro);
  muroIso([x + 0.38, y + 1 - e], [x + e, y + 1 - e], h, alturaMuro, muro);
  const g1 = projetar(x + 0.62, y + 1 - e, h), g2 = projetar(x + 0.38, y + 1 - e, h);
  pincel.beginPath();
  for (let i = 0; i <= 5; i++) {
    const px = g1[0] + (g2[0] - g1[0]) * i / 5, py = g1[1] + (g2[1] - g1[1]) * i / 5;
    pincel.moveTo(px, py); pincel.lineTo(px, py - 5);
  }
  pincel.moveTo(g1[0], g1[1] - 5); pincel.lineTo(g2[0], g2[1] - 5);
  pincel.strokeStyle = C('#2e6b3a');
  pincel.lineWidth = 1;
  pincel.stroke();
}

// Murinho de a até b (pontos da grade), com altura em degraus
function muroIso(a, b, h, altura, cor) {
  const p1 = projetar(a[0], a[1], h), p2 = projetar(b[0], b[1], h);
  const dy = altura * HZ;
  poligono([p1, p2, [p2[0], p2[1] - dy], [p1[0], p1[1] - dy]], C(cor), C(escurecer(cor, 0.8)), 0.6);
}

// ---------- Detalhes das ruas ----------

// Calçada, árvores na calçada e carros estacionados (Fusca e Kombi)
function detalhesDaRua(t, aoLongoDeY, cruzamento) {
  const { x, y } = t;
  const p = (u, v) => aoLongoDeY ? projetar(x + v, y + u, 0) : projetar(x + u, y + v, 0);
  if (!cruzamento) {
    // meio-fio claro dos dois lados
    linha(...p(0, 0.08), ...p(1, 0.08), C('#b9b4a8'), 2);
    if (!(x === N - 1 || y === N - 1)) linha(...p(0, 0.92), ...p(1, 0.92), C('#b9b4a8'), 2);
  }
  if (cruzamento || t.area !== 'asfalto') return;
  const sem = x * 31 + y * 17;
  // carro estacionado
  if (rnd(sem, 1) < 0.3 && !(x === N - 1 || y === N - 1)) {
    const c = p(0.5, 0.75);
    desenharCarro(c[0], c[1], aoLongoDeY, sem);
  }
  // árvore na calçada
  if (rnd(sem, 2) < 0.22 && x >= M - 1 && y >= M - 1) {
    const c = p(0.2, 0.04);
    desenharAmendoeira(c[0], c[1], sem, 0.55);
  }
}

function desenharCarro(cx, cy, aoLongoDeY, semente) {
  const kombi = rnd(semente, 3) < 0.35;
  const cores = ['#c62828', '#f2c94c', '#1e5bb8', '#f1efe9', '#2e7d32', '#6d4c41'];
  const cor = cores[Math.floor(rnd(semente, 4) * cores.length)];
  const comp = 0.24, larg = 0.12;
  const [dx, dy] = aoLongoDeY ? [larg, comp] : [comp, larg];
  const ponto = (fx, fy, hpx) => { const q = projetar(fx, fy, 0); return [q[0] + cx, q[1] + cy - hpx]; };
  const caixa = (x0, y0, x1, y1, h0, h1, c1, c2, c3) => {
    poligono([ponto(x0, y1, h0), ponto(x1, y1, h0), ponto(x1, y1, h1), ponto(x0, y1, h1)], c1);
    poligono([ponto(x1, y1, h0), ponto(x1, y0, h0), ponto(x1, y0, h1), ponto(x1, y1, h1)], c2);
    poligono([ponto(x0, y0, h1), ponto(x1, y0, h1), ponto(x1, y1, h1), ponto(x0, y1, h1)], c3);
  };
  if (kombi) {
    // Kombi: alta, metade de baixo colorida e de cima branca
    caixa(-dx, -dy, dx, dy, 1.5, 6, C(cor), C(escurecer(cor, 0.8)), C(cor));
    caixa(-dx, -dy, dx, dy, 6, 11, C('#f1efe9'), C('#d8d4ca'), C('#f6f4ee'));
    const j = ponto(0, dy, 8.5);
    pincel.fillStyle = C('#5b7184');
    pincel.fillRect(j[0] - 5, j[1] - 1.5, 10, 3);
  } else {
    // Fusca: baixinho, com a cabine menor em cima
    caixa(-dx, -dy, dx, dy, 1.5, 5, C(cor), C(escurecer(cor, 0.8)), C(cor));
    caixa(-dx * 0.6, -dy * 0.6, dx * 0.6, dy * 0.6, 5, 8.5, C('#5b7184'), C('#4a5e70'), C(escurecer(cor, 0.9)));
  }
  pincel.fillStyle = C('#111111');
  [ponto(-dx * 0.6, dy, 1.5), ponto(dx * 0.6, dy, 1.5)].forEach(([wx, wy]) => {
    pincel.beginPath(); pincel.ellipse(wx, wy, 1.8, 1.4, 0, 0, Math.PI * 2); pincel.fill();
  });
}
