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

// ---------- Comércio por escala: lojas do morro e do asfalto ----------
// Todas usam a mesma "casinha de loja"; muda a cor, a placa e o detalhe da frente.
const ESTILO_LOJA = {
  padaria:    { cor: '#f6e7c8', placa: 'PADARIA',  fundo: '#a0522d', letra: '#ffffff', toldo: ['#f2c94c', '#f4efe6'] },
  salao:      { cor: '#e9d5f0', placa: 'SALÃO',    fundo: '#6a1b9a', letra: '#ffffff' },
  acougue:    { cor: '#f4f1ea', placa: 'AÇOUGUE',  fundo: '#c62828', letra: '#ffffff' },
  gas:        { cor: '#dfe7ef', placa: 'GÁS',      fundo: '#1e5bb8', letra: '#ffffff' },
  bebidas:    { cor: '#f2c94c', placa: 'BEBIDAS',  fundo: '#2e7d32', letra: '#ffffff' },
  oficina:    { cor: '#b9b4aa', placa: 'OFICINA',  fundo: '#333333', letra: '#f2c94c' },
  lanchonete: { cor: '#fbe3c2', placa: 'LANCHES',  fundo: '#d84315', letra: '#ffffff', toldo: ['#d84315', '#f4efe6'] },
  farmacia:   { cor: '#f7f9f7', placa: 'FARMÁCIA', fundo: '#2e7d32', letra: '#ffffff' },
};

function desenharLojaPadrao(cx, cy, o, noite, fechada) {
  const est = ESTILO_LOJA[o.tipo];
  const s = 0.7, alt = 17;
  corpoLoja(cx, cy, s, alt, est.cor, fechada, noite);
  if (o.tipo === 'acougue') {
    // azulejo branco com faixa vermelha
    quadFace('esq', cx, cy, s, 0, alt - 4, 1, alt - 2, C('#c62828'));
    quadFace('dir', cx, cy, s, 0, alt - 4, 1, alt - 2, C('#a32020'));
  }
  if (est.toldo) toldo(cx, cy, s, alt - 2, est.toldo[0], est.toldo[1]);
  lajeLoja(cx, cy, s, alt);
  if (!fechada) DETALHE_LOJA[o.tipo](cx, cy, s, o, noite);
  placaLoja(cx, cy - alt - 21, est.placa, est.fundo, est.letra);
}

// O detalhe que faz cada loja ser reconhecível
const DETALHE_LOJA = {
  padaria(cx, cy, s) {
    // pães na vitrine
    pincel.fillStyle = C('#d9a05b');
    for (let k = 0; k < 6; k++) {
      const p = pFace('esq', cx, cy, s, 0.18 + k * 0.12, 4);
      pincel.beginPath(); pincel.ellipse(p[0], p[1] - 1, 2.2, 1.2, 0.4, 0, Math.PI * 2); pincel.fill();
    }
  },
  salao(cx, cy, s) {
    // poste de barbeiro: listras vermelha, branca e azul
    const p = pFace('esq', cx, cy, s, 0.06, 2);
    pincel.fillStyle = C('#f4efe6');
    pincel.fillRect(p[0] - 1.6, p[1] - 12, 3.2, 12);
    for (let k = 0; k < 4; k++) {
      pincel.fillStyle = C(k % 2 ? '#1e5bb8' : '#d32f2f');
      pincel.fillRect(p[0] - 1.6, p[1] - 11 + k * 3, 3.2, 1.3);
    }
    // cadeira de cabeleireiro
    const c = pFace('esq', cx, cy, s, 0.55, 2);
    pincel.fillStyle = C('#222222');
    pincel.fillRect(c[0] - 2, c[1] - 6, 4, 4);
  },
  acougue(cx, cy, s) {
    // peças de carne penduradas
    for (let k = 0; k < 3; k++) {
      const p = pFace('esq', cx, cy, s, 0.3 + k * 0.2, 10);
      linha(p[0], p[1] - 3, p[0], p[1], C('#777777'), 0.6);
      pincel.fillStyle = C('#b23a3a');
      pincel.beginPath(); pincel.ellipse(p[0], p[1] + 2.5, 1.8, 3, 0, 0, Math.PI * 2); pincel.fill();
    }
  },
  gas(cx, cy, s) {
    // pilha de botijões na calçada + a chama azul na placa
    for (let k = 0; k < 4; k++) cilindro(cx + 18 + (k % 2) * 5, cy + 5 - Math.floor(k / 2) * 3 - (k % 2) * 2, 2.3, 5, '#5b7fa6');
    pincel.fillStyle = '#4aa3ff';
    pincel.beginPath();
    pincel.moveTo(cx - 14, cy - 33); pincel.quadraticCurveTo(cx - 10, cy - 38, cx - 12, cy - 42);
    pincel.quadraticCurveTo(cx - 17, cy - 37, cx - 14, cy - 33);
    pincel.fill();
  },
  bebidas(cx, cy) {
    // engradados empilhados
    for (let k = 0; k < 3; k++) {
      caixaIso(cx + 22, cy + 4, 0.14, k * 4, 4, C(k % 2 ? '#c0392b' : '#d4a017'), C(k % 2 ? '#962d22' : '#a87d0f'), C(k % 2 ? '#d64535' : '#e8b923'));
    }
    caixaIso(cx + 16, cy + 8, 0.14, 0, 4, C('#d4a017'), C('#a87d0f'), C('#e8b923'));
  },
  oficina(cx, cy, s) {
    // moto na calçada e pneus empilhados
    const p = pFace('esq', cx, cy, s, 0.4, 0);
    desenharMoto(p[0] - 6, p[1] + 6, '#c62828');
    for (let k = 0; k < 3; k++) {
      pincel.strokeStyle = C('#1d1d1d');
      pincel.lineWidth = 1.6;
      pincel.beginPath(); pincel.ellipse(cx + 22, cy + 4 - k * 2.2, 3.2, 1.6, 0, 0, Math.PI * 2); pincel.stroke();
    }
  },
  lanchonete(cx, cy, s) {
    // balcão com banquinhos
    quadFace('esq', cx, cy, s, 0.1, 0, 0.9, 5, C('#c9b79c'));
    for (let k = 0; k < 4; k++) {
      const p = pFace('esq', cx, cy, s, 0.2 + k * 0.2, 0);
      const bx = p[0] - 5, by = p[1] + 4;
      linha(bx, by, bx, by - 4, C('#555555'), 0.8);
      pincel.fillStyle = C('#d32f2f');
      pincel.beginPath(); pincel.ellipse(bx, by - 4.5, 2, 1, 0, 0, Math.PI * 2); pincel.fill();
    }
  },
  farmacia(cx, cy) {
    // a cruz verde iluminada
    const x = cx + 16, y = cy - 30;
    pincel.fillStyle = '#3ecf5b';
    pincel.fillRect(x - 1.8, y - 5, 3.6, 10);
    pincel.fillRect(x - 5, y - 1.8, 10, 3.6);
    linha(x, y + 5, x, y + 12, C('#666666'), 1);
  },
};

// Motinha (mototáxi, oficina): duas rodas, corpo colorido e banco
function desenharMoto(x, y, cor) {
  pincel.fillStyle = C('#1d1d1d');
  pincel.beginPath(); pincel.ellipse(x - 4, y, 2.2, 2.6, 0, 0, Math.PI * 2); pincel.fill();
  pincel.beginPath(); pincel.ellipse(x + 4, y - 1, 2.2, 2.6, 0, 0, Math.PI * 2); pincel.fill();
  pincel.fillStyle = C(cor);
  pincel.beginPath();
  pincel.moveTo(x - 4, y - 2); pincel.lineTo(x + 3, y - 4); pincel.lineTo(x + 4, y - 6); pincel.lineTo(x - 2, y - 5);
  pincel.closePath(); pincel.fill();
  pincel.fillStyle = C('#222222');
  pincel.fillRect(x - 3, y - 6, 4, 1.4);
  linha(x + 4, y - 6, x + 5, y - 8, C('#777777'), 0.8);
}

// Posto de gasolina: cobertura com bombas e a loja de conveniência atrás
function desenharPosto(t, cx, cy, o, noite, fechada) {
  const { x, y, h } = t;
  // piso de concreto com faixas
  const k = 0.04;
  poligono([projetar(x + k, y + k, h), projetar(x + 1 - k, y + k, h), projetar(x + 1 - k, y + 1 - k, h), projetar(x + k, y + 1 - k, h)], C('#c9c5bb'));
  // conveniência no fundo
  const c = pTopo(cx, cy, 1, -0.5, -0.5);
  caixaIso(c[0], c[1], 0.4, 0, 12, C('#f1efe9'), C('#d8d4ca'), C('#e2ded4'));
  quadFace('esq', c[0], c[1], 0.4, 0.15, 0, 0.85, 8, fechada ? C('#8d9196') : noite ? '#ffe9a8' : C('#9fc7c9'));
  // bombas
  for (const [fx, fy] of [[0.2, 0.25], [0.45, 0.05]]) {
    const p = pTopo(cx, cy, 1, fx, fy);
    caixaIso(p[0], p[1], 0.08, 0, 9, C('#e53935'), C('#b71c1c'), C('#ef5350'));
    pincel.fillStyle = C('#f5f5f5');
    pincel.fillRect(p[0] - 1.5, p[1] - 7, 3, 2.5);
  }
  // pilares e cobertura
  for (const [fx, fy] of [[-0.1, 0.55], [0.6, -0.15]]) {
    const p = pTopo(cx, cy, 1, fx, fy);
    linha(p[0], p[1], p[0], p[1] - 22, C('#d0d0d0'), 2.2);
  }
  caixaIso(cx + 6, cy - 2, 0.62, 22, 3, C('#ff8f00'), C('#e65100'), noite ? '#fff3c4' : C('#f5f5f5'));
  const nome = (o.nome || 'Posto').replace('Posto ', '').replace('Auto ', '').toUpperCase();
  placaLoja(cx + 6, cy - 38, nome, '#e65100', '#ffffff');
}

// Supermercado: caixotão branco com faixa colorida, carrinhos e vagas pintadas no chão
function desenharSupermercado(t, cx, cy, o, noite, fechada) {
  const { x, y, h } = t;
  // vagas de estacionamento (linhas brancas no chão da frente)
  pincel.beginPath();
  for (let i = 1; i < 6; i++) {
    const a = projetar(x + i / 6, y + 0.82, h), b = projetar(x + i / 6, y + 0.98, h);
    pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
  }
  pincel.strokeStyle = C('#f5f5f5');
  pincel.lineWidth = 0.8;
  pincel.stroke();
  const s = 0.82, alt = 22;
  caixaIso(cx - 4, cy - 2, s, 0, alt, C('#f4f2ec'), C('#dcd8ce'), null);
  quadFace('esq', cx - 4, cy - 2, s, 0, alt - 6, 1, alt - 1, C('#2e7d32'));
  quadFace('dir', cx - 4, cy - 2, s, 0, alt - 6, 1, alt - 1, C('#1b5e20'));
  quadFace('esq', cx - 4, cy - 2, s, 0.2, 0, 0.8, 11, fechada ? C('#8d9196') : noite ? '#ffe9a8' : C('#9fc7c9'));
  caixaIso(cx - 4, cy - 2, s + 0.02, alt, 2, C('#9c9890'), C('#85817a'), C('#b8b4ac'));
  // carrinhos de compras
  pincel.strokeStyle = C('#9e9e9e');
  pincel.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    const bx = cx + 14 + i * 4, by = cy + 10 - i * 2;
    pincel.strokeRect(bx - 2, by - 4, 4, 3);
    linha(bx - 2, by - 1, bx - 1, by + 1, C('#9e9e9e'), 0.6);
  }
  placaLoja(cx - 4, cy - alt - 24, (o.nome || 'Supermercado').toUpperCase(), '#2e7d32', '#ffffff');
}

// ---------- Transporte ----------

// Ponto de mototáxi: cobertura, banco e as motos esperando (mototaxistas de colete laranja)
function desenharMototaxi(cx, cy, o, noite, fechada) {
  // cobertura
  for (const dx of [-12, 10]) linha(cx + dx, cy + 2, cx + dx, cy - 16, C('#777777'), 1.2);
  caixaIso(cx - 1, cy - 2, 0.5, 16, 2, C('#ff8f00'), C('#e65100'), C('#ffa726'));
  if (fechada) return;
  desenharMoto(cx - 8, cy + 8, '#1e5bb8');
  desenharMoto(cx + 2, cy + 12, '#c62828');
  desenharMoto(cx + 12, cy + 6, '#2e7d32');
  // mototaxista de colete laranja
  pincel.fillStyle = C('#ff6d00');
  pincel.fillRect(cx - 2, cy - 4, 4, 6);
  pincel.fillStyle = C('#5d4037');
  pincel.beginPath(); pincel.arc(cx, cy - 6, 1.6, 0, Math.PI * 2); pincel.fill();
  placaLoja(cx, cy - 34, 'MOTOTÁXI', '#e65100', '#ffffff');
}

// Abrigo de ônibus com banco e placa
function desenharPontoOnibus(cx, cy, o, noite) {
  quadFace('dir', cx, cy, 0.5, 0.1, 0, 0.9, 12, 'rgba(160,200,220,0.55)');
  caixaIso(cx, cy, 0.5, 12, 1.5, C('#5d6b6e'), C('#4a5659'), C('#7a888b'));
  desenharBanco(cx - 2, cy + 3, true);
  linha(cx - 18, cy + 4, cx - 18, cy - 20, C('#777777'), 1.2);
  pincel.fillStyle = C('#1e5bb8');
  pincel.fillRect(cx - 23, cy - 26, 10, 7);
  pincel.fillStyle = '#ffffff';
  pincel.font = 'bold 5px sans-serif';
  pincel.textAlign = 'center';
  pincel.fillText('BUS', cx - 18, cy - 21);
  if (noite) {
    pincel.fillStyle = 'rgba(255,240,180,0.35)';
    pincel.fillRect(cx - 14, cy - 14, 28, 12);
  }
}

// Ponto de van: a van branca esperando passageiro
function desenharPontoVan(cx, cy, o, noite, fechada) {
  if (!fechada) desenharCarro(cx, cy + 4, false, o.var, true);
  linha(cx + 16, cy + 6, cx + 16, cy - 18, C('#777777'), 1.2);
  placaLoja(cx + 16, cy - 30, 'VAN', '#f2c94c', '#1a1a1a');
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
  if (luzAtual > 0.4) {
    pincel.fillStyle = 'rgba(30,25,20,0.16)';
    pincel.beginPath(); pincel.ellipse(cx + 7 * e, cy + 1, 12 * e, 4.5 * e, 0, 0, Math.PI * 2); pincel.fill();
  }
  linha(cx, cy, cx, cy - 16 * e, C('#5b3b22'), 2.5 * e);
  if (comDetalhe() && camera.zoom >= 0.9) {
    // copa cheia: vários "tufos" de folhas, escuros embaixo e claros do lado do sol
    const tufos = [[-7, -15, 7], [7, -15, 7], [0, -17, 8], [-5, -21, 6.5], [5, -21, 6.5], [0, -25, 5.5], [-9, -19, 5], [9, -19, 5]];
    tufos.forEach(([dx, dy, r], i) => {
      pincel.fillStyle = C(i < 3 ? '#2f6128' : i < 6 ? '#3e7a33' : '#367030');
      pincel.beginPath(); pincel.arc(cx + dx * e, cy + dy * e, r * e, 0, Math.PI * 2); pincel.fill();
    });
    for (const [dx, dy, r] of [[-4, -23, 3.5], [-8, -18, 3], [2, -27, 2.8], [-1, -19, 3.2]]) {
      pincel.fillStyle = C('#5f9a48');
      pincel.beginPath(); pincel.arc(cx + dx * e, cy + dy * e, r * e, 0, Math.PI * 2); pincel.fill();
    }
  } else {
    const camadas = [[0, -14, 13, 4.5], [0, -19, 11, 4], [0, -23.5, 8, 3.2]];
    camadas.forEach(([dx, dy, rx, ry], i) => {
      pincel.fillStyle = C(['#3f7a35', '#4a8a3c', '#57984a'][i]);
      pincel.beginPath(); pincel.ellipse(cx + dx * e, cy + dy * e, rx * e, ry * e, 0, 0, Math.PI * 2); pincel.fill();
    });
  }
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

// ---------- Subúrbio: a escada social ----------
// Nível 1: casa simples com cerquinha · Nível 2: muro alto e portão de garagem
// Nível 3: prédio baixo de 3 andares (Vila Valqueire / Vila da Penha)
// Nível 4: prédio de 5 andares com portaria e varandas de vidro esverdeado (Tijuca)
function desenharCasaSuburbio(t, cx, cy, o, noite) {
  const { x, y, h } = t;
  const e = 0.06;
  const nivel = Math.min(4, Math.max(1, o.nivel));
  const muro = nivel === 4 ? '#cfcac0' : '#e8e1d0';
  const alturaMuro = nivel === 1 ? 0.25 : nivel === 2 ? 0.95 : 0.6;
  // muro/cerca de trás (antes da casa)
  muroIso([x + e, y + e], [x + 1 - e, y + e], h, alturaMuro, muro);
  muroIso([x + e, y + 1 - e], [x + e, y + e], h, alturaMuro, muro);

  // árvore no quintal dos fundos (mangueira/amendoeira, como em todo quintal do subúrbio)
  if (nivel <= 2 && rnd(o.var, 51) < 0.45) {
    const q = projetar(x + 0.82, y + 0.2, h);
    desenharAmendoeira(q[0], q[1], o.var + 5, 0.75);
  }
  if (nivel >= 3) desenharPredio(cx, cy, o, noite, nivel === 4);
  else if (nivel === 2) desenharSobradoDeFundo({ semente: o.var }, cx, cy, noite && o.moradores > 0); // sobrado de laje com caixa d'água
  else desenharCasaTelhado(cx, cy, o, noite, false);

  // muro da frente com portão (nível 2+: portão de garagem de ferro)
  muroIso([x + 1 - e, y + e], [x + 1 - e, y + 1 - e], h, alturaMuro, muro);
  muroIso([x + 1 - e, y + 1 - e], [x + 0.62, y + 1 - e], h, alturaMuro, muro);
  muroIso([x + 0.38, y + 1 - e], [x + e, y + 1 - e], h, alturaMuro, muro);
  const g1 = projetar(x + 0.62, y + 1 - e, h), g2 = projetar(x + 0.38, y + 1 - e, h);
  const alturaPortao = Math.max(5, alturaMuro * HZ);
  if (nivel === 1) {
    // portãozinho verde de grade
    pincel.beginPath();
    for (let i = 0; i <= 5; i++) {
      const px = g1[0] + (g2[0] - g1[0]) * i / 5, py = g1[1] + (g2[1] - g1[1]) * i / 5;
      pincel.moveTo(px, py); pincel.lineTo(px, py - 5);
    }
    pincel.moveTo(g1[0], g1[1] - 5); pincel.lineTo(g2[0], g2[1] - 5);
    pincel.strokeStyle = C('#2e6b3a');
    pincel.lineWidth = 1;
    pincel.stroke();
  } else {
    // portão de garagem de chapa (ou grade com guarita no prédio de luxo)
    poligono([g1, g2, [g2[0], g2[1] - alturaPortao], [g1[0], g1[1] - alturaPortao]], C(nivel === 4 ? '#3b4148' : '#7d838a'));
    pincel.beginPath();
    for (let k = 2; k < alturaPortao; k += 2) { pincel.moveTo(g1[0], g1[1] - k); pincel.lineTo(g2[0], g2[1] - k); }
    pincel.strokeStyle = 'rgba(0,0,0,0.25)';
    pincel.lineWidth = 0.6;
    pincel.stroke();
  }
}

// Casa térrea pintada com telhado de quatro águas de telha de barro
function desenharCasaTelhado(cx, cy, o, noite, comGrade) {
  const s = comGrade ? 0.66 : 0.62, alt = 16;
  const cor = CORES_PINTURA[o.var % CORES_PINTURA.length];
  desenharAndar(cx, cy, s, 0, alt, { cor, tijolo: false }, { porta: true, acesa: noite && o.moradores > 0, semente: o.var });
  if (comGrade) {
    // grade nas janelas (a "casa com muro e portão" do subúrbio)
    pincel.beginPath();
    for (const [lado, u1, u2] of [['esq', 0.55, 0.82], ['dir', 0.2, 0.45]]) {
      for (let u = u1; u <= u2 + 0.001; u += (u2 - u1) / 4) {
        const a = pFace(lado, cx, cy, s, u, alt * 0.35), b = pFace(lado, cx, cy, s, u, alt * 0.75);
        pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
      }
    }
    pincel.strokeStyle = C('#2b2b2b');
    pincel.lineWidth = 0.7;
    pincel.stroke();
  }
  const a = TW / 2 * (s + 0.1), b = TH / 2 * (s + 0.1), yT = cy - alt;
  const topo = [cx, yT - 13];
  poligono([[cx - a, yT], [cx, yT + b], topo], C('#c4613a'));
  poligono([[cx, yT + b], [cx + a, yT], topo], C('#a14b2c'));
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

// Prédio do subúrbio: térreo de garagem (ou portaria), andares com pastilhas e varandas
function desenharPredio(cx, cy, o, noite, luxo) {
  const andares = luxo ? 5 : 3;
  const s = luxo ? 0.84 : 0.76, AA = 14;
  const cor = luxo ? ['#d9e2d6', '#e8dccb', '#cfd8e3'][o.var % 3] : CORES_PINTURA[o.var % CORES_PINTURA.length];
  const acesa = k => noite && o.moradores > 0 && rnd(o.var, k) > 0.35;
  // térreo
  caixaIso(cx, cy, s, 0, AA, C('#bdb7ab'), C('#a39d92'), null);
  if (luxo) {
    // portaria: porta de vidro iluminada e o porteiro na guarita
    quadFace('esq', cx, cy, s, 0.3, 0, 0.7, AA - 3, noite ? '#ffe9a8' : C('#9fc7c9'));
    linha(...pFace('esq', cx, cy, s, 0.5, 0), ...pFace('esq', cx, cy, s, 0.5, AA - 3), C('#5d6b6e'), 1);
    caixaIso(cx - 20, cy + 6, 0.14, 0, 8, C('#e9e4d8'), C('#c9c3b6'), C('#7a7a7a'));
  } else {
    // pilotis com garagem escura
    quadFace('esq', cx, cy, s, 0.1, 0, 0.45, AA - 3, C('#3a3a3a'));
    quadFace('esq', cx, cy, s, 0.55, 0, 0.9, AA - 3, C('#3a3a3a'));
  }
  quadFace('dir', cx, cy, s, 0.15, 0, 0.85, AA - 3, C('#4a4a4a'));
  // andares de cima
  for (let i = 1; i < andares; i++) {
    const base = i * AA;
    caixaIso(cx, cy, s, base, AA, C(cor), C(escurecer(cor, 0.8)), null, 'pastilha');
    if (rnd(o.var, i + 40) < 0.6) arCondicionado('dir', cx, cy, s, 0.44, base + 3.5);
    // pastilhas de longe: uma grade fininha (de perto, a textura 'pastilha' já faz isso)
    if (!comDetalhe()) {
      pincel.beginPath();
      for (const lado of ['esq', 'dir']) {
        for (let v = base + 2.5; v < base + AA; v += 2.5) {
          const a = pFace(lado, cx, cy, s, 0, v), b = pFace(lado, cx, cy, s, 1, v);
          pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
        }
      }
      pincel.strokeStyle = 'rgba(255,255,255,0.18)';
      pincel.lineWidth = 0.5;
      pincel.stroke();
    }
    // janelas na lateral
    janela('dir', cx, cy, s, 0.15, base + 4, 0.4, base + 10, acesa(i * 3) ? '#ffd86b' : C('#3d5266'));
    janela('dir', cx, cy, s, 0.6, base + 4, 0.85, base + 10, acesa(i * 3 + 1) ? '#ffd86b' : C('#3d5266'));
    // porta-janela e varanda na frente
    quadFace('esq', cx, cy, s, 0.15, base + 1, 0.4, base + 10, acesa(i * 3 + 2) ? '#ffd86b' : C('#3d5266'));
    varanda(cx, cy, s, base, luxo);
  }
  // cobertura: laje, caixa d'água e antena
  const topo = andares * AA;
  caixaIso(cx, cy, s + 0.02, topo, 2, C('#9c9890'), C('#85817a'), C('#a8a49c'));
  const p = pTopo(cx, cy - topo - 2, s, -0.4, -0.4);
  if (luxo) {
    caixaIso(p[0], p[1] + 4, 0.25, 0, 8, C('#bdb7ab'), C('#a39d92'), C('#cfc9bd'));
    linha(cx + 10, cy - topo - 2, cx + 10, cy - topo - 14, C('#777777'), 1);
  } else {
    // casa de máquinas com a caixa d'água de concreto em cima (todo prédio do subúrbio tem)
    caixaIso(p[0] + 4, p[1] + 3, 0.3, 0, 9, C('#d3cec3'), C('#b4aea2'), C('#c4bfb4'));
    caixaIso(p[0] + 4, p[1] + 3, 0.34, 9, 6, C('#bdb7ab'), C('#a39d92'), C('#cfc9bd'));
    const q = pTopo(cx, cy - topo - 2, s, 0.45, 0.2);
    cilindro(q[0], q[1], 4.5, 5, '#1f6fc5');
  }
  // antena de TV e para-raios
  linha(cx - 8, cy - topo - 2, cx - 8, cy - topo - 16, C('#8a8a8a'), 0.8);
  linha(cx - 12, cy - topo - 13, cx - 4, cy - topo - 15, C('#8a8a8a'), 0.8);
}

// Varanda saindo da parede da frente: laje fininha + guarda-corpo (vidro verde no prédio de luxo)
function varanda(cx, cy, s, base, luxo) {
  const ox = -TW / 2 * 0.1, oy = TH / 2 * 0.1;
  const a = pFace('esq', cx, cy, s, 0.5, base + 1), b = pFace('esq', cx, cy, s, 0.92, base + 1);
  const a2 = [a[0] + ox, a[1] + oy], b2 = [b[0] + ox, b[1] + oy];
  poligono([a, b, b2, a2], C('#d8d3c8'));
  if (luxo) {
    poligono([a2, b2, [b2[0], b2[1] - 5], [a2[0], a2[1] - 5]], 'rgba(110,180,160,0.55)', C('#e8e8e8'), 0.6);
  } else {
    pincel.beginPath();
    for (let k = 0; k <= 5; k++) {
      const px = a2[0] + (b2[0] - a2[0]) * k / 5, py = a2[1] + (b2[1] - a2[1]) * k / 5;
      pincel.moveTo(px, py); pincel.lineTo(px, py - 5);
    }
    pincel.moveTo(a2[0], a2[1] - 5); pincel.lineTo(b2[0], b2[1] - 5);
    pincel.strokeStyle = C('#3a3a3a');
    pincel.lineWidth = 0.7;
    pincel.stroke();
  }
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
  if (cruzamento || t.area !== 'asfalto' || t.trilho || t.ponte) return;
  const sem = x * 31 + y * 17;
  // carro estacionado
  if (rnd(sem, 1) < 0.3 && !(x === N - 1 || y === N - 1)) {
    const c = p(0.5, 0.75);
    desenharCarro(c[0], c[1], aoLongoDeY, sem);
  }
  // árvore na calçada
  if (rnd(sem, 2) < 0.38 && x >= M - 1 && y >= M - 1) {
    const c = p(0.2, 0.04);
    desenharAmendoeira(c[0], c[1], sem, 0.55);
  }
}

function desenharCarro(cx, cy, aoLongoDeY, semente, forcarKombi) {
  const kombi = forcarKombi || rnd(semente, 3) < 0.35;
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

// =============================================================
// ARREDORES: a serra e o resto da cidade em volta da área jogável (só desenho)
// =============================================================
function desenharArredor(t, noite) {
  const { x, y, h } = t;
  // quanto mais longe, mais névoa (em degraus, para o cache de cores funcionar)
  nevoaAtual = Math.min(0.55, Math.round(t.distancia / RAIO_ARREDORES * 6) / 10);
  // terreno suave, como na área jogável (cantos com alturas próprias)
  const k = cantosDe(t);
  const p1 = projetar(x, y, k[0]), p2 = projetar(x + 1, y, k[1]), p3 = projetar(x + 1, y + 1, k[2]), p4 = projetar(x, y + 1, k[3]);
  const vEsq = quadradoEm(x, y + 1), vDir = quadradoEm(x + 1, y);
  const kEsq = vEsq ? cantosDe(vEsq) : [FUNDO, FUNDO, FUNDO, FUNDO];
  const kDir = vDir ? cantosDe(vDir) : [FUNDO, FUNDO, FUNDO, FUNDO];
  const serra = t.tipo === 'serra' || t.tipo === 'pedra';
  const alto = Math.max(k[3] - kEsq[0], k[2] - kEsq[1], k[2] - kDir[3], k[1] - kDir[0]);
  const corParede = !serra ? ['#8d8a83', '#77746e'] : alto >= 2.5 ? ['#8b7b6b', '#706356'] : ['#7a5a3a', '#634830'];
  paredeDaBorda([x, y + 1], [x + 1, y + 1], k[3], k[2], kEsq[0], kEsq[1], corParede[0]);
  paredeDaBorda([x + 1, y + 1], [x + 1, y], k[2], k[1], kDir[3], kDir[0], corParede[1]);

  let topo;
  if (t.tipo === 'rua') topo = '#57564f';
  else if (t.tipo === 'trilho') topo = '#8a8076';
  else if (t.tipo === 'canal') topo = '#557d70';
  else if (t.tipo === 'pedra') topo = '#827e74'; // granito
  else if (t.tipo === 'serra') {
    topo = t.enfeite === 'favela' ? misturar('#7a6a52', '#8a7860', ruido(x, y)) : misturar('#33592c', '#3f6e35', ruido(x, y));
    if (inclinacao(k) >= 2.6) topo = misturar(topo, '#8a8378', 0.7); // encosta muito em pé: granito à mostra
  }
  else topo = t.enfeite === 'casa' || !t.enfeite || t.enfeite === 'arvore' ? misturar('#768c52', '#879c5e', ruido(x, y)) : '#b3ada0';
  const corTopo = C(sombrear(topo, serra ? luzDaEncosta(k) : 1));
  poligono([p1, p2, p3, p4], corTopo, corTopo, 0.8);

  const c = projetar(x + 0.5, y + 0.5, alturaCentro(t));
  if (t.tipo === 'rua' || t.tipo === 'trilho' || t.tipo === 'canal') {
    if (t.tipo === 'rua') desenharRua(t);
    if (t.tipo === 'canal') desenharCanal(t);
    if (t.trilho) desenharTrilho(t);
    if (t.ponte) desenharMuretaPonte(t);
  } else if (t.enfeite === 'favela') {
    desenharFavelaDeFundo(t, noite);
  } else if (t.tipo === 'serra') {
    if (inclinacao(k) >= 2.6 && rnd(x * 31 + y * 17, 9) < 0.6) {
      // paredão de pedra: só um tufo de mato
      const q = noChao(t, 0.5, 0.5);
      pincel.fillStyle = C('#4a6b38');
      pincel.beginPath(); pincel.ellipse(q[0] + 6, q[1] - 3, 6, 3, 0, 0, Math.PI * 2); pincel.fill();
    } else {
      // copas da mata atlântica: 3 copas com o lado do sol mais claro
      const sem = x * 31 + y * 17;
      for (let i = 0; i < 3; i++) {
        const q = noChao(t, 0.15 + rnd(sem, i) * 0.7, 0.15 + rnd(sem, i + 5) * 0.7);
        const r = 6 + rnd(sem, i + 11) * 4;
        pincel.fillStyle = C(['#2c5427', '#3a6a31', '#2f5a2a'][i]);
        pincel.beginPath(); pincel.arc(q[0], q[1] - r, r, 0, Math.PI * 2); pincel.fill();
        pincel.fillStyle = C('#52863f');
        pincel.beginPath(); pincel.arc(q[0] - r * 0.3, q[1] - r * 1.3, r * 0.5, 0, Math.PI * 2); pincel.fill();
      }
    }
  } else if (t.tipo === 'pedra') {
    // costão de granito com um tufo de mato
    pincel.fillStyle = C('#b3ada3');
    pincel.beginPath(); pincel.ellipse(c[0] - 4, c[1] - 3, 10, 4, 0, 0, Math.PI * 2); pincel.fill();
  } else if (t.enfeite === 'sobrado') {
    detalhesDoLote(t, true);
    desenharSobradoDeFundo(t, c[0], c[1], noite);
  } else if (t.enfeite === 'casa') {
    desenharCasaTelhado(c[0], c[1], { var: t.semente, moradores: 1 }, noite, t.semente % 3 === 0);
  } else if (t.enfeite === 'predio') {
    predioDeFundo(c[0], c[1], t.andares, CORES_PINTURA[t.semente % CORES_PINTURA.length], noite, t.semente);
  } else if (t.enfeite === 'arvore') {
    desenharAmendoeira(c[0] + 4, c[1] - 2, t.semente, 1.05);
    if (rnd(t.semente, 7) < 0.7) desenharAmendoeira(c[0] - 14, c[1] + 6, t.semente + 3, 0.85);
  }
  // árvore ou palmeira na frente de muitos lotes
  if (t.tipo === 'lote' && t.enfeite && t.enfeite !== 'arvore' && rnd(t.semente, 21) < 0.45) {
    const q = projetar(x + 0.86, y + 0.86, 0);
    if (rnd(t.semente, 22) < 0.3) desenharPalmeira(q[0], q[1], t.semente);
    else desenharAmendoeira(q[0], q[1], t.semente + 9, 0.85);
  }
  nevoaAtual = 0;
}

// Prédio simples (versão leve para os arredores): caixas com fileiras de janelas
function predioDeFundo(cx, cy, andares, cor, noite, sem) {
  const s = 0.74, AA = 13;
  caixaIso(cx, cy, s, 0, andares * AA, C(cor), C(escurecer(cor, 0.8)), null);
  for (let i = 0; i < andares; i++) {
    const v1 = i * AA + 4, v2 = i * AA + 9;
    const luz = k => noite && rnd(sem, i * 5 + k) > 0.45 ? '#ffd86b' : C('#3d5266');
    quadFace('esq', cx, cy, s, 0.15, v1, 0.85, v2, luz(1));
    quadFace('dir', cx, cy, s, 0.15, v1, 0.85, v2, luz(2));
  }
  caixaIso(cx, cy, s + 0.02, andares * AA, 2, C('#9c9890'), C('#85817a'), C('#a8a49c'));
}

// =============================================================
// TRÂNSITO — carros, Kombis, ônibus e caminhões andando nas ruas do asfalto
// (só desenho: não muda a simulação). Cada rua reta vira uma "faixa" e os veículos
// andam nela nos dois sentidos, aparecendo e sumindo devagar nas pontas.
// =============================================================
let transito = null;

function montarTransito() {
  const faixas = [];
  const R = RAIO_ARREDORES;
  // (a esquina que vira diagonal não entra nos trechos retos: o carro não passa por cima da calçada)
  // (mapa real, 27/12) as ruas originais têm a linha de verdade (MAPA_RIO.vias): o carro anda por ela, na curva;
  // só a rua nova do jogador continua nos trechos retos de quadrados
  const viasReais = typeof viasDoMapaReal3d === 'function' && typeof g3 !== 'undefined' && g3 && g3.renderer ? viasDoMapaReal3d() : null;
  const daVia = q => viasReais && (!(typeof ehRuaNova === 'function' && ehRuaNova(q)) || (typeof quadradosDasViasDoJogador === 'function' && quadradosDasViasDoJogador().has(q)));
  const ehRua = (a, b) => { const q = quadradoEm(a, b); return q && q.tipo === 'rua' && !daVia(q) && (viasReais || formaDaRua(q).forma !== 'diagonal'); };
  // procura trechos retos de rua (4 quadrados ou mais) em todas as fileiras e colunas:
  // assim as ruas novas do jogador também ganham carros
  for (const eixo of ['x', 'y']) {
    for (let fixo = -R; fixo < N; fixo++) {
      let ini = null;
      for (let p = -R; p <= N; p++) {
        const rua = p < N && (eixo === 'y' ? ehRua(fixo, p) : ehRua(p, fixo));
        if (rua && ini === null) ini = p;
        if (!rua && ini !== null) {
          if (p - ini >= 4) faixas.push({ eixo, fixo, ini, comp: p - ini });
          ini = null;
        }
      }
    }
  }
  // trechos DIAGONAIS (v0.8): esquinas em escadinha viram uma rua diagonal; os carros andam por ela (no 3D)
  if (viasReais) for (const v of viasReais) {
    const pontos = [];
    for (let i = 0; i < v.p.length; i += 2) pontos.push([v.p[i] / 20, v.p[i + 1] / 20]);
    let comp = 0;
    for (let i = 1; i < pontos.length; i++) comp += Math.hypot(pontos[i][0] - pontos[i - 1][0], pontos[i][1] - pontos[i - 1][1]);
    if (comp < 1.5) continue;
    // mão de cada sentido (distância do meio da via), como em vias-rio3d.js
    const mao = v.c === 'brt' ? 0.71 : v.c === 'avdupla' ? 0.4 : v.c === 'av' ? 0.22 : 0.16;
    // a via é cortada onde o jogador demoliu a rua: cada pedaço que sobra vira uma faixa
    const denso = [];
    for (let i = 0; i + 1 < pontos.length; i++) {
      const [x0, z0] = pontos[i], [x1, z1] = pontos[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.3));
      for (let k = 0; k < n; k++) denso.push([x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n]);
    }
    denso.push(pontos[pontos.length - 1]);
    // (ciclo 8) viaduto/túnel: a altura de cada ponto vai junto (3º número); no meio dele a via não é cortada
    if (v.e && typeof elevacaoNaVia === 'function') {
      let sd = 0;
      for (let i = 0; i < denso.length; i++) { if (i) sd += Math.hypot(denso[i][0] - denso[i - 1][0], denso[i][1] - denso[i - 1][1]); denso[i] = [denso[i][0], denso[i][1], sd]; }
      for (const d of denso) d[2] = elevacaoNaVia(v, d[2], sd);
    }
    let pedaco = [];
    const fecha = () => {
      let c = 0;
      for (let i = 1; i < pedaco.length; i++) c += Math.hypot(pedaco[i][0] - pedaco[i - 1][0], pedaco[i][1] - pedaco[i - 1][1]);
      if (c >= 1.5) faixas.push({ diagonal: true, pontos: pedaco, comp: c, ini: 0, mao, maoUnica: !!v.o, pistas: v.o ? Math.max(2, v.o) : 0, meia: (LARGURA_VIA3D[v.c] || 0.72) / 2, brt: v.c === 'brt', via: v.c });
      pedaco = [];
    };
    for (let i = 0; i < denso.length; i++) {
      const ok = typeof quadradoEhRua3d !== 'function' || Math.abs(denso[i][2] || 0) > 0.15 || quadradoEhRua3d(denso[i][0], denso[i][1]);
      if (ok) pedaco.push(denso[i]); else fecha();
    }
    fecha();
  }
  const ehDiag = q => q && q.tipo === 'rua' && !viasReais && formaDaRua(q).forma === 'diagonal';
  const vizDiag = q => { const f = formaDaRua(q); return [quadradoEm(q.x + f.dx, q.y), quadradoEm(q.x, q.y + f.dy)].filter(ehDiag); };
  const visto = new Set();
  for (const t0 of [...estado.tiles, ...arredores]) {
    if (!ehDiag(t0) || visto.has(t0)) continue;
    const grupo = [], pilha = [t0];
    visto.add(t0);
    while (pilha.length) { const q = pilha.pop(); grupo.push(q); for (const v of vizDiag(q)) if (!visto.has(v)) { visto.add(v); pilha.push(v); } }
    if (grupo.length < 4) continue;
    // põe em ordem, a partir de uma ponta
    let atual = grupo.find(q => vizDiag(q).length <= 1) || grupo[0];
    const ordemDiag = [], usados = new Set();
    while (atual && !usados.has(atual)) { ordemDiag.push(atual); usados.add(atual); atual = vizDiag(atual).find(v => !usados.has(v)); }
    // a linha do meio da rua passa pelo meio das bordas ligadas de cada quadrado
    const pontos = [];
    const meioDaBorda = (q, dx, dy) => [q.x + 0.5 + dx * 0.5, q.y + 0.5 + dy * 0.5];
    ordemDiag.forEach((q, i) => {
      const f = formaDaRua(q);
      const lados = [[f.dx, 0], [0, f.dy]];
      const prox = ordemDiag[i + 1], ant = ordemDiag[i - 1];
      const daqui = (l, alvo) => alvo && q.x + l[0] === alvo.x && q.y + l[1] === alvo.y;
      // sai pela borda que encosta no próximo quadrado (no último: pela que NÃO encosta no anterior)
      const saida = (prox ? lados.find(l => daqui(l, prox)) : lados.find(l => !daqui(l, ant))) || lados[1];
      const entrada = lados.find(l => l !== saida);
      for (const b of [meioDaBorda(q, ...entrada), meioDaBorda(q, ...saida)]) {
        const u = pontos[pontos.length - 1];
        if (!u || u[0] !== b[0] || u[1] !== b[1]) pontos.push(b);
      }
    });
    let comp = 0;
    for (let i = 1; i < pontos.length; i++) comp += Math.hypot(pontos[i][0] - pontos[i - 1][0], pontos[i][1] - pontos[i - 1][1]);
    faixas.push({ diagonal: true, pontos, comp, ini: 0 });
  }

  const veiculos = [], pedestres = [];
  faixas.forEach((f, i) => {
    const n = Math.max(1, Math.round(f.comp / 6)); // (v0.8.2: mais trânsito)
    for (let k = 0; k < n; k++) {
      const sem = i * 97 + k * 13 + 5;
      const r = rnd(sem, 1);
      veiculos.push({
        faixa: f, sentido: f.maoUnica ? 1 : k % 2 ? 1 : -1, pos0: rnd(sem, 2) * f.comp,
        vel: 0.35 + rnd(sem, 3) * 0.35, semente: sem,
        tipo: r < 0.1 ? 'onibus' : r < 0.2 ? 'pesado' : r < 0.33 ? 'kombi' : 'carro',
        // mão única: as duas faixas no mesmo sentido, uma de cada lado do meio
        lateral: f.maoUnica ? (k % 2 ? 1 : -1) * Math.min(f.mao, 0.14) : null,
      });
    }
    // corredor do BRT: os ônibus articulados na pista de concreto do meio
    if (f.brt) for (let k = 0; k < Math.max(1, Math.round(f.comp / 8)); k++) {
      const sem = i * 53 + k * 17 + 11;
      veiculos.push({ faixa: f, sentido: k % 2 ? 1 : -1, pos0: rnd(sem, 2) * f.comp, vel: 0.5 + rnd(sem, 3) * 0.2, semente: sem, tipo: 'onibus', lateral: (k % 2 ? 1 : -1) * 0.2 });
    }
    if (f.diagonal && f.via) {
      // mapa real: gente andando na calçada, dos dois lados da via
      const meia = { rua: 0.36, av: 0.45, avdupla: 0.75, brt: 0.95 }[f.via] + 0.13;
      for (let k = 0; k < Math.max(1, Math.round(f.comp / 5)); k++) {
        const sem = i * 71 + k * 29 + 3;
        pedestres.push({ faixa: f, sentido: rnd(sem, 1) < 0.5 ? 1 : -1, pos0: rnd(sem, 2) * f.comp, vel: 0.08 + rnd(sem, 3) * 0.08, lateral: (rnd(sem, 4) < 0.5 ? -1 : 1) * meia, semente: sem });
      }
      return;
    }
    if (f.diagonal) return; // (gente andando só nas calçadas das ruas retas)
    // gente andando na calçada
    const np = Math.max(1, Math.round(f.comp / 5));
    for (let k = 0; k < np; k++) {
      const sem = i * 71 + k * 29 + 3;
      pedestres.push({ faixa: f, sentido: rnd(sem, 1) < 0.5 ? 1 : -1, pos0: rnd(sem, 2) * f.comp,
        vel: 0.08 + rnd(sem, 3) * 0.08, lado: rnd(sem, 4) < 0.5 ? 0.07 : 0.93, semente: sem });
    }
  });
  // (31/12) mapa real: os carros andam numa REDE de vias e escolhem a rua em cada cruzamento (mão única e setas)
  let rede = null;
  if (viasReais && typeof montarRedeDeRotas === 'function') {
    rede = montarRedeDeRotas(faixas);
    if (rede && rede.arestas.length) {
      for (let k = veiculos.length - 1; k >= 0; k--) {
        const f = veiculos[k].faixa;
        // fica só o ônibus do BRT (pista própria, lateral 0,2); os outros carros passam a andar pela rede
        if (f.diagonal && f.via && !(f.brt && Math.abs(veiculos[k].lateral || 0) === 0.2)) veiculos.splice(k, 1);
      }
      for (const c of carrosDaRede(rede)) veiculos.push(c);
    } else rede = null;
  }
  transito = { faixas, veiculos, pedestres, rede, tempo: 0, ultimo: null, porTile: new Map(), tremX: {} };
}

// Pessoa pequenininha (corpo + cabeça), só formas simples
function desenharPessoa(x, y, semente, sentada) {
  const roupa = ['#c62828', '#1e5bb8', '#f2c94c', '#f1efe9', '#2e7d32', '#ff8f00', '#7b1fa2', '#111111'][Math.floor(rnd(semente, 5) * 8)];
  const pele = ['#8d5524', '#c68642', '#e0ac69', '#5c3317'][Math.floor(rnd(semente, 6) * 4)];
  const alt = sentada ? 3 : 5;
  pincel.fillStyle = C(roupa);
  pincel.fillRect(x - 1.1, y - alt, 2.2, alt);
  pincel.fillStyle = C(pele);
  pincel.beginPath(); pincel.arc(x, y - alt - 1.2, 1.2, 0, Math.PI * 2); pincel.fill();
}

// Vagão do trem (comprido ao longo de x): metal claro com a faixa azul da "SuperVaga"
function desenharVagao(cx, cy, primeiro, frenteDireita) {
  const dx = 0.47, dy = 0.2;
  const ponto = (fx, fy, hpx) => { const q = projetar(fx, fy, 0); return [q[0] + cx, q[1] + cy - hpx]; };
  poligono([ponto(-dx, dy, 2), ponto(dx, dy, 2), ponto(dx, dy, 15), ponto(-dx, dy, 15)], C('#eceef0'));
  poligono([ponto(dx, dy, 2), ponto(dx, -dy, 2), ponto(dx, -dy, 15), ponto(dx, dy, 15)], C(primeiro && frenteDireita ? '#c62828' : '#c3c7cb'));
  poligono([ponto(-dx, -dy, 15), ponto(dx, -dy, 15), ponto(dx, dy, 15), ponto(-dx, dy, 15)], C('#9aa1a7'));
  poligono([ponto(-dx, dy, 4), ponto(dx, dy, 4), ponto(dx, dy, 6.5), ponto(-dx, dy, 6.5)], C('#c62828'));
  // janelas
  for (let i = 0; i < 4; i++) {
    const u1 = -dx + 0.08 + i * 0.22;
    poligono([ponto(u1, dy, 8), ponto(u1 + 0.15, dy, 8), ponto(u1 + 0.15, dy, 12.5), ponto(u1, dy, 12.5)], C('#3d5266'));
  }
}

// Calcula onde cada veículo, trem e pedestre está agora e em que quadrado ele deve ser desenhado
function prepararTransito(tempo) {
  if (!transito) montarTransito();
  const dt = transito.ultimo === null ? 0 : Math.min(0.1, (tempo - transito.ultimo) / 1000);
  transito.ultimo = tempo;
  if (!estado.preso) transito.tempo += dt * estado.velocidade; // pausado = tudo parado
  const temIndustria = estado.tiles.some(t => t.obra && ehIndustria(t.obra.tipo));
  const porTile = transito.porTile;
  porTile.clear();
  const guardar = (fx, fy, item) => {
    const chave = fx + ',' + fy;
    if (!porTile.has(chave)) porTile.set(chave, []);
    porTile.get(chave).push(item);
  };
  const dtJogo = estado.preso ? 0 : dt * estado.velocidade;
  if (transito.rede) {
    if (!transito.comRota) transito.comRota = transito.veiculos.filter(v => v.rota);
    moverCarrosDaRede(transito.rede, transito.comRota, dtJogo, transito.tempo);
  }
  for (const v of transito.veiculos) {
    if (v.rota) {
      const r = posicaoDoCarroNaRede(transito.rede, v);
      if (r.elev < -0.3) continue;
      const tipoR = v.tipo === 'pesado' ? (temIndustria ? 'caminhao' : 'carro') : v.tipo;
      guardar(Math.floor(r.x), Math.floor(r.y), { x: r.x, y: r.y, diagonal: true, angulo: r.angulo, sentido: v.dir, alfa: 1, tipo: tipoR, semente: v.semente, elev: r.elev > 0 ? r.elev : r.elev * 0.25 });
      continue;
    }
    const f = v.faixa;
    let p = (v.pos0 + v.sentido * v.vel * transito.tempo) % f.comp;
    if (p < 0) p += f.comp;
    if (f.diagonal) {
      // anda pela linha do meio da rua diagonal, na mão de cada sentido
      let resto = p, i = 1;
      while (i < f.pontos.length - 1 && resto > Math.hypot(f.pontos[i][0] - f.pontos[i - 1][0], f.pontos[i][1] - f.pontos[i - 1][1])) {
        resto -= Math.hypot(f.pontos[i][0] - f.pontos[i - 1][0], f.pontos[i][1] - f.pontos[i - 1][1]); i++;
      }
      const [ax, ay] = f.pontos[i - 1], [bx, by] = f.pontos[i];
      const L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L;
      const mao = v.lateral != null ? v.lateral : (v.sentido > 0 ? 1 : -1) * (f.mao || 0.09);
      const x = ax + ux * resto - uy * mao, y = ay + uy * resto + ux * mao;
      const tipoD = v.tipo === 'pesado' ? (temIndustria ? 'caminhao' : 'carro') : v.tipo;
      const alfa = Math.max(0, Math.min(1, p / 0.8, (f.comp - p) / 0.8));
      const angulo = Math.atan2(-(uy * v.sentido), ux * v.sentido);
      // viaduto: o carro anda no alto; túnel: some dentro do morro
      const el = f.pontos[i - 1][2] !== undefined ? f.pontos[i - 1][2] + ((f.pontos[i][2] || 0) - f.pontos[i - 1][2]) * Math.min(1, resto / L) : 0;
      if (el < -0.3) continue;
      guardar(Math.floor(x), Math.floor(y), { x, y, diagonal: true, angulo, sentido: v.sentido, alfa, tipo: tipoD, semente: v.semente, elev: el > 0 ? el : el * 0.25 });
      continue;
    }
    const ao = f.ini + p;                       // posição ao longo da rua
    const lado = f.fixo + (v.sentido > 0 ? 0.3 : 0.56); // mão de cada sentido
    const x = f.eixo === 'y' ? lado : ao, y = f.eixo === 'y' ? ao : lado;
    const tipo = v.tipo === 'pesado' ? (temIndustria ? 'caminhao' : 'carro') : v.tipo;
    // desenhado junto com o quadrado onde está a ponta da frente (para não ser coberto pelo asfalto seguinte)
    const ponta = tipo === 'onibus' ? 0.43 : tipo === 'caminhao' ? 0.35 : 0.25;
    const fx = Math.floor(f.eixo === 'y' ? x : x + ponta), fy = Math.floor(f.eixo === 'y' ? y + ponta : y);
    const alfa = Math.max(0, Math.min(1, p / 0.8, (f.comp - p) / 0.8));
    guardar(fx, fy, { x, y, aoLongoDeY: f.eixo === 'y', sentido: v.sentido, alfa, tipo, semente: v.semente });
  }
  // gente na calçada (de madrugada, bem menos)
  const madrugada = estado.hora < 5 || estado.hora >= 23;
  for (const g of transito.pedestres) {
    if (madrugada && rnd(g.semente, 9) > 0.2) continue;
    const f = g.faixa;
    let p = (g.pos0 + g.sentido * g.vel * transito.tempo) % f.comp;
    if (p < 0) p += f.comp;
    if (f.diagonal) {
      let resto = p, i = 1;
      const seg = k => Math.hypot(f.pontos[k][0] - f.pontos[k - 1][0], f.pontos[k][1] - f.pontos[k - 1][1]);
      while (i < f.pontos.length - 1 && resto > seg(i)) { resto -= seg(i); i++; }
      const [ax, ay] = f.pontos[i - 1], [bx, by] = f.pontos[i];
      const L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L;
      const x = ax + ux * resto - uy * g.lateral, y = ay + uy * resto + ux * g.lateral;
      guardar(Math.floor(x), Math.floor(y), { x, y, tipo: 'pessoa', alfa: 1, semente: g.semente });
      continue;
    }
    const ao = f.ini + p, lado = f.fixo + g.lado;
    const x = f.eixo === 'y' ? lado : ao, y = f.eixo === 'y' ? ao : lado;
    guardar(Math.floor(x), Math.floor(y), { x, y, tipo: 'pessoa', alfa: 1, semente: g.semente });
  }
  // mapa real: o trem anda pelos corredores de verdade (js/vias-rio3d.js), não nas fileiras do mapa inventado
  transito.tremX = {};
  if (typeof g3 !== 'undefined' && g3.renderer && typeof trensDoMapaReal === 'function' && trensDoMapaReal(transito.tempo, guardar)) return;
  // o trem do subúrbio: um em cada sentido, 6 vagões, passando de tempos em tempos
  const xIni = -RAIO_ARREDORES, xFim = N - 1, rota = xFim - xIni;
  const ciclo = rota + 6 + 24;
  transito.tremX = {};
  LINHA_TREM.forEach((linha, i) => {
    const sentido = i === 0 ? 1 : -1;
    const andou = (transito.tempo * 1.6 + i * ciclo * 0.5) % ciclo;
    const cabeca = sentido > 0 ? xIni + andou : xFim - andou;
    transito.tremX[linha] = [];
    for (let k = 0; k < 6; k++) {
      const cx = cabeca - sentido * (k * 1.0 + 0.5);
      if (cx < xIni - 0.5 || cx > xFim + 0.5) continue;
      transito.tremX[linha].push(cx);
      const alfa = Math.max(0, Math.min(1, (cx - xIni) / 1.5, (xFim + 0.5 - cx) / 1.5));
      guardar(Math.floor(cx + 0.48), linha, { x: cx, y: linha + 0.5, tipo: 'vagao', alfa, primeiro: k === 0, ultimo: k === 5, frenteDireita: sentido > 0, linha: i });
    }
  });
}

// Tem trem chegando perto deste ponto da linha? (para baixar a cancela)
function tremPerto(x, linha) {
  const lista = transito && transito.tremX[linha];
  return !!lista && lista.some(cx => Math.abs(cx - (x + 0.5)) < 2.6);
}

// Desenha os veículos que estão neste quadrado de rua
function desenharTransitoDoTile(t, noite) {
  const lista = transito && transito.porTile.get(t.x + ',' + t.y);
  if (!lista) return;
  if (t.fundo) nevoaAtual = Math.min(0.55, Math.round(t.distancia / RAIO_ARREDORES * 6) / 10);
  for (const v of lista) {
    if (v.diagonal) continue; // (no desenho clássico os carros só andam nas ruas retas)
    const c = projetar(v.x, v.y, 0);
    pincel.globalAlpha = v.alfa;
    if (v.tipo === 'pessoa') { if (camera.zoom >= 0.55) desenharPessoa(c[0], c[1], v.semente); pincel.globalAlpha = 1; continue; }
    if (v.tipo === 'vagao') {
      desenharVagao(c[0], c[1], v.primeiro, v.frenteDireita);
      if (noite) {
        pincel.fillStyle = 'rgba(255,230,150,0.35)';
        pincel.beginPath(); pincel.ellipse(c[0], c[1] - 9, 14, 4, 0.45, 0, Math.PI * 2); pincel.fill();
      }
      pincel.globalAlpha = 1;
      continue;
    }
    if (v.tipo === 'onibus') desenharOnibus(c[0], c[1], v.aoLongoDeY, '#f2c94c');
    else if (v.tipo === 'caminhao') desenharCaminhao(c[0], c[1], v.aoLongoDeY, '#f1efe9', '#c62828');
    else desenharCarro(c[0], c[1], v.aoLongoDeY, v.semente, v.tipo === 'kombi');
    if (noite) {
      // farol na frente
      const frente = v.aoLongoDeY ? projetar(v.x, v.y + 0.3 * v.sentido, 0) : projetar(v.x + 0.3 * v.sentido, v.y, 0);
      pincel.fillStyle = 'rgba(255,240,170,0.55)';
      pincel.beginPath(); pincel.ellipse(frente[0], frente[1] - 3, 4, 2, 0, 0, Math.PI * 2); pincel.fill();
    }
    pincel.globalAlpha = 1;
  }
  nevoaAtual = 0;
}

// =============================================================
// GEOGRAFIA DO SUBÚRBIO (sessão 9): linha do trem, canal, pontes, passagens de nível
// =============================================================

// Trilho: dormentes de madeira e os dois trilhos de aço ao longo de x
function desenharTrilho(t) {
  const { x, y } = t;
  const P = (fx, fy) => projetar(x + fx, y + fy, 0);
  if (t.tipo === 'trilho') {
    pincel.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = P(0.08 + i * 0.17, 0.24), b = P(0.08 + i * 0.17, 0.76);
      pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
    }
    pincel.strokeStyle = C('#5d4632');
    pincel.lineWidth = 2.2;
    pincel.stroke();
  }
  for (const v of [0.36, 0.64]) {
    const a = P(0, v), b = P(1, v);
    linha(a[0], a[1], b[0], b[1], C('#cfd2d4'), 1.3);
  }
  // passagem de nível: cancela listrada (desce quando o trem vem chegando)
  if (t.tipo === 'rua' && y === LINHA_TREM[0]) {
    const baixa = tremPerto(x, LINHA_TREM[0]) || tremPerto(x, LINHA_TREM[1]);
    for (const [fx, fy, dir] of [[0.04, 0.02, 1], [0.96, 0.02, -1]]) {
      const base = P(fx, fy);
      linha(base[0], base[1], base[0], base[1] - 7, C('#333333'), 1.4);
      const fim = baixa ? P(fx + dir * 0.45, fy) : [base[0], base[1] - 22];
      const fimY = baixa ? fim[1] - 6 : fim[1];
      for (let i = 0; i < 4; i++) {
        const a = [base[0] + (fim[0] - base[0]) * i / 4, base[1] - 6 + (fimY - base[1] + 6) * i / 4];
        const b = [base[0] + (fim[0] - base[0]) * (i + 1) / 4, base[1] - 6 + (fimY - base[1] + 6) * (i + 1) / 4];
        linha(a[0], a[1], b[0], b[1], C(i % 2 ? '#ffffff' : '#d32f2f'), 1.6);
      }
    }
    // placa de "pare, olhe, escute"
    const pl = P(0.04, 0.02);
    pincel.fillStyle = C('#f2c94c');
    pincel.save(); pincel.translate(pl[0] - 5, pl[1] - 14); pincel.rotate(Math.PI / 4);
    pincel.fillRect(-3, -0.8, 6, 1.6); pincel.fillRect(-0.8, -3, 1.6, 6); pincel.restore();
  }
}

// Postes e fios da rede aérea do trem elétrico (catenária)
function desenharCatenaria(t) {
  const { x, y } = t;
  const P = (fx, fy, h) => { const q = projetar(x + fx, y + fy, 0); return [q[0], q[1] - h]; };
  const alto = 26;
  if (y === LINHA_TREM[0] && ((x % 3) + 3) % 3 === 0) {
    const base = P(0.5, 0.04, 0), topo = P(0.5, 0.04, alto + 3);
    linha(base[0], base[1], topo[0], topo[1], C('#6d6d6d'), 1.6);
    const braco = P(0.5, LINHA_TREM.length - 0.1, alto + 3);
    linha(topo[0], topo[1], braco[0], braco[1], C('#6d6d6d'), 1.1);
  }
  const a = P(0, 0.5, alto), b = P(1, 0.5, alto);
  linha(a[0], a[1], b[0], b[1], 'rgba(40,40,40,0.55)', 0.7);
  // passarela de pedestres por cima da linha, saindo da estação (como em Madureira)
  const est = (xx, yy) => { const q = tileEm(xx, yy); return q && q.obra && q.obra.tipo === 'estacao'; };
  if (est(x, LINHA_TREM[0] - 1) || est(x, LINHA_TREM[LINHA_TREM.length - 1] + 1)) {
    const hP = 34, l1 = 0.38, l2 = 0.62;
    poligono([P(l1, 0, hP), P(l2, 0, hP), P(l2, 1, hP), P(l1, 1, hP)], C('#c9c4b9'));
    poligono([P(l1, 1, hP), P(l2, 1, hP), P(l2, 1, hP - 3), P(l1, 1, hP - 3)], C('#9d978b'));
    poligono([P(l2, 0, hP), P(l2, 1, hP), P(l2, 1, hP - 3), P(l2, 0, hP - 3)], C('#8a8478'));
    for (const l of [l1, l2]) {
      const c1 = P(l, 0, hP + 6), c2 = P(l, 1, hP + 6);
      linha(c1[0], c1[1], c2[0], c2[1], C('#5f676e'), 1);
    }
    // cobertura curva da passarela
    poligono([P(l1 - 0.03, 0, hP + 10), P(l2 + 0.03, 0, hP + 10), P(l2 + 0.03, 1, hP + 10), P(l1 - 0.03, 1, hP + 10)], C('#7a8a96'));
  }
}

// Água do canal: ondinhas e, de vez em quando, lixo boiando (é um valão de verdade)
function desenharCanal(t) {
  const { x, y, h } = t;
  const P = (fx, fy) => projetar(x + fx, y + fy, h);
  const fase = (tempoAtual / 900 + y * 0.7) % 1;
  pincel.beginPath();
  for (const v of [0.25, 0.6]) {
    const a = P(0.3, (v + fase * 0.3) % 1), b = P(0.62, (v + fase * 0.3) % 1);
    pincel.moveTo(a[0], a[1]); pincel.lineTo(b[0], b[1]);
  }
  pincel.strokeStyle = 'rgba(220,235,220,0.25)';
  pincel.lineWidth = 1;
  pincel.stroke();
  if (rnd(x * 13 + y * 7, 1) < 0.35) {
    const q = P(0.3 + rnd(x, y) * 0.4, (0.2 + rnd(y, x) * 0.6 + fase * 0.4) % 1);
    pincel.fillStyle = C(['#e53935', '#f5f5f5', '#1e88e5', '#fdd835'][Math.floor(rnd(x + y, 3) * 4)]);
    pincel.fillRect(q[0] - 1.5, q[1] - 1, 3, 2);
  }
}

// Mureta de concreto dos dois lados da ponte (a ponte vai ao longo de x)
function desenharMuretaPonte(t) {
  const { x, y } = t;
  for (const v of [0.04, 0.96]) {
    const a = projetar(x, y + v, 0), b = projetar(x + 1, y + v, 0);
    poligono([a, b, [b[0], b[1] - 4], [a[0], a[1] - 4]], C('#c9c4b9'), C('#9f998d'), 0.6);
  }
}

// Área à venda: chão mais escuro e borda tracejada onde encosta numa área já comprada
function desenharAreaFechada(t, cantos) {
  poligono(cantos, 'rgba(20,28,40,0.32)');
  const lados = [[0, -1, [0, 0], [1, 0]], [1, 0, [1, 0], [1, 1]], [0, 1, [1, 1], [0, 1]], [-1, 0, [0, 1], [0, 0]]];
  pincel.setLineDash([5, 4]);
  for (const [dx, dy, a, b] of lados) {
    const v = tileEm(t.x + dx, t.y + dy);
    if (!v || !areaLiberada(v)) continue;
    const pa = noChao(t, a[0], a[1]), pb = noChao(t, b[0], b[1]);
    linha(pa[0], pa[1], pb[0], pb[1], 'rgba(255,255,255,0.8)', 1.6);
  }
  pincel.setLineDash([]);
}

// =============================================================
// VIDA NO MAPA (sessão 9): gente na escadaria, cadeira na calçada, pipas no céu do morro
// =============================================================

// Morador subindo e descendo a escadaria
function desenharGenteNaEscada(t, tempo, noite) {
  const sem = t.x * 7 + t.y * 13;
  if (camera.zoom < 0.55 || rnd(sem, 1) > 0.5 || (noite && rnd(sem, 2) > 0.3)) return;
  const [a, b, c, d] = cantosDe(t);
  const gx = ((b + c) - (a + d)) / 2, gy = ((d + c) - (a + b)) / 2;
  const tt = transito ? transito.tempo : 0;
  const f = 0.5 + 0.33 * Math.sin(tt * (0.25 + rnd(sem, 3) * 0.2) + rnd(sem, 4) * 6);
  const p = Math.abs(gx) >= Math.abs(gy) ? noChao(t, f, 0.42) : noChao(t, 0.42, f);
  desenharPessoa(p[0], p[1], sem);
}

// No subúrbio, morador com a cadeira na calçada, conversando com o vizinho (como em Irajá)
function desenharCadeiraNaCalcada(t, noite) {
  const o = t.obra;
  if (camera.zoom < 0.55 || !o.moradores || rnd(o.var, 31) > 0.35 || estado.hora < 8 || estado.hora >= 22) return;
  const rua = (a, b) => { const q = quadradoEm(a, b); return q && q.tipo === 'rua'; };
  let p;
  if (rua(t.x + 1, t.y)) p = projetar(t.x + 0.93, t.y + 0.3, 0);
  else if (rua(t.x, t.y + 1)) p = projetar(t.x + 0.3, t.y + 0.93, 0);
  else return;
  // cadeira de praia listrada
  const cor = ['#e53935', '#1e88e5', '#fdd835', '#43a047'][o.var % 4];
  poligono([[p[0] - 3, p[1]], [p[0] + 3, p[1]], [p[0] + 4, p[1] - 3], [p[0] - 2, p[1] - 3]], C(cor));
  poligono([[p[0] + 2, p[1] - 3], [p[0] + 4, p[1] - 3], [p[0] + 3, p[1] - 8], [p[0] + 1, p[1] - 8]], C(escurecer(cor, 0.85)));
  desenharPessoa(p[0], p[1] - 2, o.var, true);
}

// Pipas no céu do morro, soltas das lajes (uma das brincadeiras mais antigas da favela)
function desenharPipas(tempo, hora) {
  if (luzDoDia(hora) < 0.45) return;
  const casas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && t.area === 'favela' && t.obra.moradores > 0 && rnd(t.obra.var, 41) < 0.3);
  const cores = [['#e53935', '#fdd835'], ['#1e88e5', '#ffffff'], ['#43a047', '#fdd835'], ['#8e24aa', '#ff9800'], ['#111111', '#e53935']];
  for (const t of casas.slice(0, 9)) {
    const sem = t.obra.var;
    const base = projetar(t.x + 0.5, t.y + 0.5, alturaCentro(t));
    const bx = base[0], by = base[1] - alturaObra(t);
    const kx = bx + (rnd(sem, 42) - 0.5) * 70 + Math.sin(tempo / 1300 + sem) * 6;
    const ky = by - 70 - rnd(sem, 43) * 40 + Math.cos(tempo / 1100 + sem) * 4;
    // linha (bem fininha, sem cerol!)
    pincel.beginPath();
    pincel.moveTo(bx, by);
    pincel.quadraticCurveTo((bx + kx) / 2 + 8, (by + ky) / 2 + 12, kx, ky + 5);
    pincel.strokeStyle = 'rgba(40,40,40,0.35)';
    pincel.lineWidth = 0.6;
    pincel.stroke();
    // pipa (losango de duas cores) e a rabiola
    const [c1, c2] = cores[sem % cores.length];
    const inc = Math.sin(tempo / 700 + sem) * 0.25;
    pincel.save();
    pincel.translate(kx, ky);
    pincel.rotate(inc);
    poligono([[0, -6], [4.5, 0], [0, 6], [-4.5, 0]], c1);
    poligono([[0, -6], [4.5, 0], [0, 0]], c2);
    pincel.beginPath();
    pincel.moveTo(0, 6);
    for (let i = 1; i <= 6; i++) pincel.lineTo(Math.sin(tempo / 250 + i + sem) * 2.5, 6 + i * 3);
    pincel.strokeStyle = c2;
    pincel.lineWidth = 0.9;
    pincel.stroke();
    pincel.restore();
  }
}

// =============================================================
// CIDADE DE ENFEITE MAIS CHEIA (sessão 10) — para o mapa parecer uma cidade de verdade
// =============================================================

// (v0.8.1: menos laranja — tijolo de tons mais sujos e muito reboco cinza sem pintura, como nas fotos aéreas)
const CORES_FAVELA = ['#b4643c', '#a9583a', '#c27a4e', '#d9c7a7', '#c8c0b0', '#b9b3a7', '#c98f6e', '#a7b0a0', '#d8b7a0', '#a29d93'];
const CORES_SOBRADO = ['#e3d5bd', '#d7b994', '#c9c3b5', '#e8e2d4', '#b9a48a', '#d9a37e', '#a9b9a6', '#f0e6cf', '#e6c9a8'];

// Caixa d'água azul em cima da laje (a marca do Rio visto de cima)
function caixaDaguaPequena(x, y, e) {
  caixaIso(x, y, 0.09 * e, 0, 4 * e, C('#1f6fc5'), C('#185aa0'), C('#3b86d6'));
}

// Favela subindo o morro: 2 casinhas de tijolo ou pintadas por quadrado, com laje e caixa d'água
function desenharFavelaDeFundo(t, noite) {
  const sem = t.semente;
  const lugares = [[0.3, 0.32], [0.7, 0.62]];
  lugares.forEach(([fx, fy], i) => {
    if (i === 1 && rnd(sem, 1) < 0.25) return;
    const p = noChao(t, fx + (rnd(sem, i + 2) - 0.5) * 0.12, fy + (rnd(sem, i + 4) - 0.5) * 0.12);
    const andares = 1 + Math.floor(rnd(sem, i + 6) * 3);
    const alt = andares * 10;
    const cor = CORES_FAVELA[Math.floor(rnd(sem, i + 8) * CORES_FAVELA.length)];
    const s = 0.4;
    // embasamento descendo a encosta (a casa não fica "flutuando")
    caixaIso(p[0], p[1], s, -6, alt + 6, C(cor), C(escurecer(cor, 0.78)), null);
    // janelas de cada andar
    for (let a = 0; a < andares; a++) {
      const v = a * 10 + 3;
      const acesa = noite && rnd(sem, i * 7 + a) > 0.4;
      quadFace('esq', p[0], p[1], s, 0.3, v, 0.55, v + 4, acesa ? '#ffd27a' : C('#3a3f45'));
      quadFace('dir', p[0], p[1], s, 0.45, v, 0.7, v + 4, acesa ? '#ffcf6b' : C('#33383d'));
    }
    // laje cinza (ou telha de amianto) e a caixa d'água azul
    if (rnd(sem, i + 10) < 0.8) {
      caixaIso(p[0], p[1], s + 0.02, alt, 1.5, C('#9c9890'), C('#85817a'), C('#a9a49b'));
      const q = pTopo(p[0], p[1] - alt - 1.5, s, 0.4, -0.4);
      caixaDaguaPequena(q[0], q[1], 1);
    } else {
      caixaIso(p[0], p[1], s + 0.03, alt, 1, C('#8f9396'), C('#7a7e81'), C('#a3a7aa'));
    }
  });
}

// Sobrado de subúrbio (2 ou 3 andares, laje, caixa d'água; às vezes loja embaixo com toldo)
function desenharSobradoDeFundo(t, cx, cy, noite) {
  const sem = t.semente;
  const andares = 2 + (rnd(sem, 1) < 0.3 ? 1 : 0);
  const alt = andares * 12;
  const s = 0.66;
  const cor = CORES_SOBRADO[sem % CORES_SOBRADO.length];
  caixaIso(cx, cy, s, 0, alt, C(cor), C(escurecer(cor, 0.8)), null);
  const loja = rnd(sem, 2) < 0.35;
  // térreo: loja com toldo listrado, ou portão de garagem
  if (loja) {
    quadFace('esq', cx, cy, s, 0.1, 0, 0.9, 8, noite ? '#ffd98a' : C('#4a3f36'));
    const c1 = ['#c62828', '#1e5bb8', '#2e7d32', '#f2a33a'][sem % 4];
    toldo(cx, cy, s, 9, c1, '#f4efe6');
  } else {
    quadFace('esq', cx, cy, s, 0.15, 0, 0.5, 8, C('#6d6a66'));
  }
  // janelas dos andares de cima (com grade, como no subúrbio)
  for (let a = 1; a < andares; a++) {
    const v = a * 12 + 3;
    const acesa = k => noite && rnd(sem, a * 3 + k) > 0.45 ? '#ffd27a' : C('#3d5266');
    janela('esq', cx, cy, s, 0.15, v, 0.4, v + 5, acesa(1));
    janela('esq', cx, cy, s, 0.6, v, 0.85, v + 5, acesa(2));
    janela('dir', cx, cy, s, 0.3, v, 0.7, v + 5, acesa(3));
    if (rnd(sem, a + 20) < 0.5) arCondicionado('dir', cx, cy, s, 0.12, v - 0.5);
  }
  janela('dir', cx, cy, s, 0.3, 3, 0.7, 8, noite ? '#ffd27a' : C('#3d5266'));
  // laje com mureta e a caixa d'água azul
  caixaIso(cx, cy, s + 0.02, alt, 2, C(escurecer(cor, 0.92)), C(escurecer(cor, 0.75)), C('#a8a49c'));
  const q = pTopo(cx, cy - alt - 2, s, 0.45, -0.45);
  caixaDaguaPequena(q[0], q[1], 1.2);
  if (rnd(sem, 3) < 0.15) desenharPalmeira(cx + 22, cy + 6, sem);
}

// Calçada cinza na beira da rua, mato e tufos no terreno vazio (como o chão do Cities: Skylines)
function detalhesDoLote(t, deEnfeite) {
  const { x, y } = t;
  const h = t.h || 0;
  // (do lado de uma esquina diagonal não tem calçada: lá o canto é de grama)
  const rua = (a, b) => { const q = quadradoEm(a, b); return q && q.tipo === 'rua' && formaDaRua(q).forma !== 'diagonal'; };
  const L = 0.12;
  const faixa = (pts) => poligono(pts.map(([fx, fy]) => projetar(x + fx, y + fy, h)), C('#c2bdb1'));
  if (rua(x, y - 1)) faixa([[0, 0], [1, 0], [1, L], [0, L]]);
  if (rua(x + 1, y)) faixa([[1 - L, 0], [1, 0], [1, 1], [1 - L, 1]]);
  if (rua(x, y + 1)) faixa([[0, 1 - L], [1, 1 - L], [1, 1], [0, 1]]);
  if (rua(x - 1, y)) faixa([[0, 0], [L, 0], [L, 1], [0, 1]]);
  if (deEnfeite || t.obra || camera.zoom < 0.6) return;
  const sem = x * 53 + y * 29;
  // terra batida e moitas no terreno baldio
  if (rnd(sem, 1) < 0.45) {
    const q = projetar(x + 0.3 + rnd(sem, 2) * 0.4, y + 0.3 + rnd(sem, 3) * 0.4, h);
    pincel.fillStyle = C('#9a8566');
    pincel.beginPath(); pincel.ellipse(q[0], q[1], 9, 4, 0, 0, Math.PI * 2); pincel.fill();
  }
  pincel.strokeStyle = C('#5e7339');
  pincel.lineWidth = 1;
  pincel.beginPath();
  for (let i = 0; i < 4; i++) {
    const q = projetar(x + 0.15 + rnd(sem, i + 4) * 0.7, y + 0.15 + rnd(sem, i + 8) * 0.7, h);
    pincel.moveTo(q[0] - 2, q[1]); pincel.lineTo(q[0], q[1] - 3); pincel.lineTo(q[0] + 2, q[1]);
  }
  pincel.stroke();
  if (rnd(sem, 12) < 0.35) {
    const q = projetar(x + 0.25 + rnd(sem, 13) * 0.5, y + 0.25 + rnd(sem, 14) * 0.5, h);
    pincel.fillStyle = C('#4f6b34');
    pincel.beginPath(); pincel.arc(q[0], q[1] - 3, 4, 0, Math.PI * 2); pincel.fill();
    pincel.fillStyle = C('#62803f');
    pincel.beginPath(); pincel.arc(q[0] - 1.5, q[1] - 4.5, 2.2, 0, Math.PI * 2); pincel.fill();
  }
}
