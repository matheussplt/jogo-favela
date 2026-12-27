// =============================================================
// MODELOS3D.JS — As construções em 3D (sessão 11): casas da favela (barraco → puxadinho),
// subúrbio (casa → sobrado → prédio), lojas, serviços, indústria, escadaria, árvores
// e a cidade de enfeite em volta (favela na serra, sobrados, prédios).
// Fachadas: texturas desenhadas pelo próprio jogo (janelas, tijolo, pastilha, porta de loja).
// =============================================================

const JANELA3D = 0.25; // largura de uma "janela" na textura da fachada (2 janelas = 1 repetição)

// ---------- Texturas das fachadas (uma repetição = 2 janelas de largura × 1 andar de altura) ----------

function janelaNaTextura(g, x, y, w, h, comAr) {
  g.fillStyle = '#e9e4d8'; g.fillRect(x - 3, y - 3, w + 6, h + 6);              // moldura
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, '#9fbfd6'); gr.addColorStop(0.45, '#4d6a82'); gr.addColorStop(1, '#2c3e50');
  g.fillStyle = gr; g.fillRect(x, y, w, h);                                       // vidro refletindo o céu
  g.fillStyle = '#d9d4c8'; g.fillRect(x + w / 2 - 1, y, 2, h);                    // divisória
  g.fillStyle = '#f4f0e6'; g.fillRect(x - 5, y + h + 2, w + 10, 4);               // peitoril
  if (comAr) {                                                                     // ar-condicionado
    g.fillStyle = '#efede7'; g.fillRect(x + w + 8, y + h * 0.35, 22, 14);
    g.fillStyle = '#9a978f'; for (let i = 0; i < 4; i++) g.fillRect(x + w + 10, y + h * 0.35 + 3 + i * 3, 18, 1);
  }
}
function grao(g, w, h, n, escuro) {
  const r = sorte3(n);
  for (let i = 0; i < w * h / 6; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${0.03 + r() * (escuro || 0.06)})` : `rgba(255,255,255,${0.03 + r() * 0.06})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
  }
}

function texturasFachada() {
  // reboco claro (pintado com a cor do material) com 2 janelas
  texturaCanvas('reboco', 256, 128, (g, w, h) => {
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, w, h); grao(g, w, h, 31, 0.08);
    g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, h - 10, w, 10);            // viga
    janelaNaTextura(g, 34, 34, 54, 52, true);
    janelaNaTextura(g, 160, 34, 54, 52, false);
    g.fillStyle = 'rgba(60,40,20,0.10)'; g.fillRect(40, 92, 8, 30);            // escorrido da chuva
  });
  // tijolo à vista (o laranja da favela) com janelas
  // (v0.8.1: tijolo de olaria mais "sujo" — massa cinza aparecendo, manchas de chuva escorrendo da laje)
  const tijolos = (g, w, h, r) => {
    g.fillStyle = '#8f7462'; g.fillRect(0, 0, w, h);                         // massa entre os tijolos
    for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? -10 : 0; x < w; x += 20) {
      const v = r();
      g.fillStyle = `rgb(${150 + v * 42},${82 + v * 26},${58 + v * 18})`;
      g.fillRect(x + 1, y + 1, 18, 6);
    }
    for (let i = 0; i < 10; i++) {                                           // manchas de chuva
      const x = r() * w, lw = 6 + r() * 20, lh = 20 + r() * 60;
      const gr = g.createLinearGradient(0, 0, 0, lh); gr.addColorStop(0, 'rgba(40,32,28,0.32)'); gr.addColorStop(1, 'rgba(40,32,28,0)');
      g.fillStyle = gr; g.fillRect(x, 0, lw, lh);
    }
  };
  texturaCanvas('tijolo', 256, 128, (g, w, h) => {
    const r = sorte3(41);
    tijolos(g, w, h, r);
    g.fillStyle = '#a7a39b'; g.fillRect(0, h - 10, w, 10);                    // viga de concreto
    janelaNaTextura(g, 40, 36, 50, 50, false);
    janelaNaTextura(g, 166, 36, 50, 50, true);
  });
  // tijolo sem janela (paredes laterais coladas no vizinho)
  texturaCanvas('tijoloCego', 256, 128, (g, w, h) => {
    const r = sorte3(43);
    tijolos(g, w, h, r);
    g.fillStyle = '#a7a39b'; g.fillRect(0, h - 10, w, 10);
  });
  // prédio do subúrbio: pastilha clara, janelas e varanda com grade
  texturaCanvas('predio', 256, 128, (g, w, h) => {
    g.fillStyle = '#f0ece4'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.06)';
    for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 1);
    janelaNaTextura(g, 26, 30, 60, 58, true);
    // porta-janela da varanda com a grade
    const gr = g.createLinearGradient(150, 20, 230, 110); gr.addColorStop(0, '#9fbfd6'); gr.addColorStop(1, '#2c3e50');
    g.fillStyle = gr; g.fillRect(150, 18, 78, 96);
    g.fillStyle = '#d9d4c8'; g.fillRect(146, 70, 86, 4);
    g.fillStyle = '#3a3a3a'; for (let x = 146; x < 232; x += 7) g.fillRect(x, 74, 2, 34); g.fillRect(146, 106, 86, 3);
    g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, h - 8, w, 8);
    // (sessão 23) escorrido de sujeira embaixo do peitoril e da varanda (é onde a chuva lava a poeira da fachada)
    for (const [x0, x1, y0] of [[26, 86, 90], [146, 232, 109]]) {
      for (let x = x0; x < x1; x += 9) {
        const gr2 = g.createLinearGradient(0, y0, 0, y0 + 18 + (x % 4) * 4); gr2.addColorStop(0, 'rgba(70,62,50,0.20)'); gr2.addColorStop(1, 'rgba(70,62,50,0)');
        g.fillStyle = gr2; g.fillRect(x, y0, 5, 30);
      }
    }
  });
  // (sessão 23) piso da plataforma da estação: placas de concreto rachadas e manchadas (fotos de Penha Circular)
  texturaCanvas('plataforma', 256, 128, (g, w, h) => {
    const r = sorte3(111);
    for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) {
      const v = 178 + r() * 22; g.fillStyle = `rgb(${v},${v},${v - 6})`; g.fillRect(x, y, 32, 32);
      g.fillStyle = 'rgba(60,58,52,0.5)'; g.fillRect(x, y, 32, 1); g.fillRect(x, y, 1, 32);
    }
    g.strokeStyle = 'rgba(70,66,58,0.45)'; g.lineWidth = 1;
    for (let i = 0; i < 14; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 20; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(80,72,60,0.12)'; g.beginPath(); g.ellipse(r() * w, r() * h, 8 + r() * 18, 5 + r() * 10, r() * 3, 0, Math.PI * 2); g.fill(); }
  });
  // muro do subúrbio: reboco claro (a cor vem do material), mofo e barro embaixo, escorrido, pichação preta
  for (let vm = 0; vm < 4; vm++) texturaCanvas('muroSub' + (vm || ''), 256, 64, (g, w, h) => {
    const r = sorte3(121 + vm * 17);
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, w, h); grao(g, w, h, 122, 0.12);
    const gr = g.createLinearGradient(0, h * 0.55, 0, h); gr.addColorStop(0, 'rgba(60,62,50,0)'); gr.addColorStop(1, 'rgba(60,62,50,0.55)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) { const x = r() * w; const g2 = g.createLinearGradient(0, 0, 0, 30); g2.addColorStop(0, 'rgba(50,50,45,0.3)'); g2.addColorStop(1, 'rgba(50,50,45,0)'); g.fillStyle = g2; g.fillRect(x, 0, 3 + r() * 6, 30); }
    // pichação: assinaturas de "crew" (inventadas) e de torcida, na letra de pixo apertada
    const tags = ['ZN', 'CRIA', 'BONDE', 'LKS', 'TDS', 'OS+', 'RJ', 'PAZ', 'MENGÃO', 'FLU', 'VASCO', 'FOGÃO', 'JVR', 'KBÇ'];
    if (vm === 3) return;   // uma versão sem pichação (muro recém-pintado)
    for (let k = 0; k < 1 + vm; k++) pixoNoCanvas(g, tags[Math.floor(r() * tags.length)], 10 + k * (230 / (1 + vm)) + r() * 20, 22 + r() * 18, 18 + r() * 10, r() < 0.75 ? '#1a1a1a' : r() < 0.5 ? '#26408f' : '#9c2a2a', null, (r() - 0.5) * 0.2);
  });
  // zebrado preto e amarelo (ponta da plataforma)
  texturaCanvas('zebrado', 32, 128, (g, w, h) => {
    g.fillStyle = '#e6c22e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d1d1d'; for (let y = -32; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 16); g.lineTo(w, y + 24); g.lineTo(0, y + 8); g.fill(); }
  });
  // (sessão 23, ciclo 11) mais 2 fachadas de prédio do subúrbio, nas MESMAS posições de janela da 'predio' (o mapa da noite
  // serve para as três): reboco pintado com faixa entre os andares e janela de correr com grade; tijolinho aparente
  // (anos 70) com janela de moldura branca. A caixa da escada leva cobogó (ver 'cobogo').
  const escorrido = (g) => {
    for (const [x0, x1, y0] of [[26, 86, 90], [146, 232, 109]]) for (let x = x0; x < x1; x += 9) {
      const gr2 = g.createLinearGradient(0, y0, 0, y0 + 18 + (x % 4) * 4); gr2.addColorStop(0, 'rgba(70,62,50,0.20)'); gr2.addColorStop(1, 'rgba(70,62,50,0)');
      g.fillStyle = gr2; g.fillRect(x, y0, 5, 30);
    }
  };
  const varanda = (g) => {
    const gr = g.createLinearGradient(150, 20, 230, 110); gr.addColorStop(0, '#9fbfd6'); gr.addColorStop(1, '#2c3e50');
    g.fillStyle = gr; g.fillRect(150, 18, 78, 96);
    g.fillStyle = '#d9d4c8'; g.fillRect(146, 70, 86, 4);
    g.fillStyle = '#3a3a3a'; for (let x = 146; x < 232; x += 7) g.fillRect(x, 74, 2, 34); g.fillRect(146, 106, 86, 3);
  };
  texturaCanvas('predioReboco', 256, 128, (g, w, h) => {
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, w, h); grao(g, w, h, 101, 0.08);
    g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, 0, w, 7);                         // faixa da laje entre os andares
    janelaNaTextura(g, 26, 30, 60, 58, false);
    g.fillStyle = '#2a2a2a'; for (let x = 28; x < 86; x += 6) g.fillRect(x, 30, 2, 58);  // grade na janela
    varanda(g);
    g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, h - 8, w, 8);
    escorrido(g);
  });
  texturaCanvas('predioTijolinho', 256, 128, (g, w, h) => {
    g.fillStyle = '#8a5a44'; g.fillRect(0, 0, w, h);
    const r = sorte3(102);
    for (let y = 0; y < h; y += 6) for (let x = (y / 6) % 2 ? -8 : 0; x < w; x += 16) {
      const v = r(); g.fillStyle = `rgb(${158 + v * 30},${88 + v * 22},${62 + v * 14})`; g.fillRect(x + 1, y + 1, 14, 4);
    }
    g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, 8);                                   // viga de concreto pintada de branco
    janelaNaTextura(g, 26, 30, 60, 58, false);
    varanda(g);
    g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, h - 8, w, 8);
    escorrido(g);
  });
  // cobogó (elemento vazado de concreto): a parede da escada dos prédios dos anos 50–70
  texturaCanvas('cobogo', 128, 128, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);   // branco: a cor vem do material (cor do prédio)
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) {
      g.fillStyle = '#4a4741'; g.beginPath(); g.arc(x + 8, y + 8, 4.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, y + 15, 16, 1); g.fillRect(x + 15, y, 1, 16);
    }
  });
  // (sessão 23, casas do subúrbio — fotos de Valqueire, Irajá e Vicente de Carvalho) GRADE de varanda: barras em pé com
  // o corrimão em cima e embaixo, fundo TRANSPARENTE (a cor vem do material: branca no sobrado, preta no prédio)
  texturaCanvas('gradeVaranda', 64, 32, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3);
    for (let x = 1; x < w; x += 6) g.fillRect(x, 0, 2, h);
  });
  // CERÂMICA decorativa no parapeito da varanda (os predinhos de Vicente de Carvalho, foto h9): ladrilho de losango
  // terracota e creme, rejunte claro
  texturaCanvas('ceramicaVaranda', 64, 32, (g, w, h) => {
    g.fillStyle = '#e8dccb'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) {
      g.fillStyle = (x + y) % 32 ? '#b3654a' : '#c98c62';
      g.beginPath(); g.moveTo(x + 8, y + 1); g.lineTo(x + 15, y + 8); g.lineTo(x + 8, y + 15); g.lineTo(x + 1, y + 8); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x, y, 16, 1); g.fillRect(x, y, 1, 16);
    }
  });
  // BOTEQUIM de esquina (fotos: Botequim Gato Preto, bar com mesas na calçada de Copacabana; catálogo): porta de aço enrolada
  // em cima, o salão escuro com a prateleira de garrafas, o balcão de fórmica, e AZULEJO até meia altura nos pilares
  texturaCanvas('botequim', 256, 128, (g, w, h) => {
    g.fillStyle = '#f1ece2'; g.fillRect(0, 0, w, h); grao(g, w, h, 171, 0.06);
    for (const [x0, x1] of [[0, 26], [230, 256]]) for (let y = 64; y < h; y += 8) for (let x = x0; x < x1; x += 8) {
      g.fillStyle = (x / 8 + y / 8) % 2 ? '#e9eef0' : '#cfe0e6'; g.fillRect(x, y, 7, 7);          // azulejo
    }
    g.fillStyle = '#2a211b'; g.fillRect(28, 24, 200, 104);                                        // o salão lá dentro
    g.fillStyle = '#8d9196'; g.fillRect(28, 20, 200, 10);                                         // porta de aço enrolada
    g.fillStyle = '#5b4632'; g.fillRect(40, 40, 176, 3); g.fillRect(40, 58, 176, 3);              // prateleiras
    const r = sorte3(172);
    for (let i = 0; i < 46; i++) { g.fillStyle = ['#2e7d32', '#6d4c41', '#f9a825', '#c62828', '#e0e0e0', '#1565c0'][Math.floor(r() * 6)]; g.fillRect(42 + r() * 170, (r() < 0.5 ? 31 : 49), 3, 9); } // garrafas
    g.fillStyle = '#c9c1b0'; g.fillRect(28, 84, 200, 6);                                          // tampo do balcão
    g.fillStyle = '#b0442f'; g.fillRect(28, 90, 200, 38);                                         // frente do balcão (fórmica)
    g.fillStyle = 'rgba(255,255,255,0.25)'; for (let x = 36; x < 220; x += 24) g.fillRect(x, 94, 12, 30);
  });
  // loja no térreo: porta de aço levantada, vitrine e balcão
  texturaCanvas('loja', 256, 128, (g, w, h) => {
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, w, h); grao(g, w, h, 51);
    g.fillStyle = '#3b2f28'; g.fillRect(20, 30, 216, 98);                       // abertura da loja
    g.fillStyle = '#8d9196'; g.fillRect(20, 30, 216, 12);                       // porta de aço enrolada em cima
    const r = sorte3(52);
    for (let i = 0; i < 40; i++) { g.fillStyle = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#ffffff', '#ff9800'][Math.floor(r() * 6)]; g.fillRect(30 + r() * 196, 50 + r() * 40, 6, 8); }
    g.fillStyle = '#d9d2c3'; g.fillRect(20, 100, 216, 28);                      // balcão
  });
  // vidro (shopping, delegacia): painéis com montantes
  texturaCanvas('vidro', 128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#b8d4e4'); gr.addColorStop(0.5, '#5f7f96'); gr.addColorStop(1, '#3a5266');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5f676e'; g.fillRect(0, 0, w, 5); g.fillRect(0, 0, 5, h); g.fillRect(w / 2 - 2, 0, 4, h);
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.moveTo(10, 10); g.lineTo(50, 10); g.lineTo(10, 70); g.fill();
  });
  // telha de barro (telhado de duas águas)
  texturaCanvas('telha', 128, 128, (g, w, h) => {
    // telha de barro velha: mais escura e encardida (v0.8.1: menos laranja "de brinquedo")
    g.fillStyle = '#8e4a33'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -8 : 0; x < w; x += 16) {
      const gr = g.createLinearGradient(x, y, x + 16, y); gr.addColorStop(0, '#6e3524'); gr.addColorStop(0.5, '#a85c41'); gr.addColorStop(1, '#6e3524');
      g.fillStyle = gr; g.fillRect(x, y, 15, 15);
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,30,25,${0.1 + Math.random() * 0.15})`; g.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 18, 4 + Math.random() * 10); }
  });
  // cerâmica: telha colonial clara (a cor vem do material)
  texturaCanvas('ceramica', 128, 128, (g, w, h) => {
    g.fillStyle = '#f0d2bf'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      const des = (y / 16) % 2 ? 8 : 0;
      for (let x = -16 + des; x < w; x += 16) {
        const gr = g.createLinearGradient(x, y, x + 16, y);
        gr.addColorStop(0, 'rgba(90,50,35,0.35)');
        gr.addColorStop(0.5, 'rgba(255,244,232,0.55)');
        gr.addColorStop(1, 'rgba(90,50,35,0.35)');
        g.fillStyle = gr; g.fillRect(x, y, 16, 16);
      }
      g.fillStyle = 'rgba(55,35,25,0.35)'; g.fillRect(0, y + 14, w, 2);
    }
    const s = sorte3(431);
    for (let i = 0; i < 25; i++) {
      const verde = s() < 0.45;
      g.fillStyle = verde ? `rgba(70,90,50,${0.06 + s() * 0.09})` : `rgba(70,50,40,${0.06 + s() * 0.09})`;
      g.beginPath(); g.arc(s() * w, s() * h, 3 + s() * 10, 0, Math.PI * 2); g.fill();
    }
  });
  // laje de concreto com manchas
  texturaCanvas('laje', 128, 128, (g, w, h) => {
    g.fillStyle = '#a8a39a'; g.fillRect(0, 0, w, h); grao(g, w, h, 61, 0.12);
    const r = sorte3(62);
    // (sessão 23) desgaste de laje de verdade: encardido nas bordas (onde a chuva escorre e junta limo),
    // marca de poça (água parada no meio, borda mais escura) e rachaduras finas — nada de bolinhas soltas
    for (const [x0, y0, x1, y1] of [[0, 0, 0, 14], [0, h, 0, h - 14], [0, 0, 14, 0], [w, 0, w - 14, 0]]) {
      const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(45,48,40,0.32)'); gr.addColorStop(1, 'rgba(45,48,40,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    for (let i = 0; i < 2; i++) {
      const px = 30 + r() * 68, py = 30 + r() * 68, rx = 12 + r() * 16, ry = 8 + r() * 12;
      g.fillStyle = 'rgba(70,66,58,0.10)'; g.beginPath(); g.ellipse(px, py, rx, ry, r() * 3, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(60,56,48,0.18)'; g.lineWidth = 1.5; g.stroke();
    }
    g.strokeStyle = 'rgba(50,46,40,0.35)'; g.lineWidth = 0.8;
    for (let i = 0; i < 3; i++) {
      let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 22; y += (r() - 0.3) * 16; g.lineTo(x, y); }
      g.stroke();
    }
  });
  // madeira do barraco
  texturaCanvas('madeira', 128, 128, (g, w, h) => {
    const r = sorte3(71);
    for (let x = 0; x < w; x += 12) { const v = r(); g.fillStyle = `rgb(${140 + v * 50},${95 + v * 35},${55 + v * 20})`; g.fillRect(x, 0, 11, h); }
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 11; x < w; x += 12) g.fillRect(x, 0, 1, h);
  });
  // chapa de metal (galpão, telha de zinco)
  texturaCanvas('metal', 64, 64, (g, w, h) => {
    for (let x = 0; x < w; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, '#8e9499'); gr.addColorStop(0.5, '#c7ccd0'); gr.addColorStop(1, '#8e9499'); g.fillStyle = gr; g.fillRect(x, 0, 8, h); }
  });
  // janelas acesas de noite (brilho por cima da fachada)
  // (ciclo dos condomínios — fotos dos condomínios novos do Rio: Encantos da Zona Norte, Ritmo de Pilares, Primor Carioca,
  // Bosque das Amendoeiras, Rio Mar) parede lisa clara e janelas PEQUENAS quadradas de alumínio, alinhadas em grade, sem
  // varanda; a mesma posição de janela (centro em 61 e 187) das outras fachadas
  texturaCanvas('condo', 256, 128, (g, w, h) => {
    g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, w, h); grao(g, w, h, 131, 0.05);
    g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, h - 4, w, 4);                       // junta entre os andares
    for (const cx of [61, 187]) {
      g.fillStyle = '#d8d8d6'; g.fillRect(cx - 19, 40, 38, 40);                            // contramarco
      const gr = g.createLinearGradient(cx - 16, 43, cx + 16, 77); gr.addColorStop(0, '#a9c3d4'); gr.addColorStop(1, '#3b4f60');
      g.fillStyle = gr; g.fillRect(cx - 16, 43, 32, 34);
      g.fillStyle = '#cfd2d4'; g.fillRect(cx - 1, 43, 2, 34);                                // folha de correr
      g.fillStyle = '#e9e9e7'; g.fillRect(cx - 21, 80, 42, 3);                               // peitoril
    }
  });
  // piscina: azulejo azul-claro em grade, com o reflexo ondulado da luz na água
  texturaCanvas('piscina', 128, 128, (g, w, h) => {
    g.fillStyle = '#4fb8de'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < w; i += 8) { g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); }
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.5;
    const r = sorte3(141);
    for (let i = 0; i < 18; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 5 + r() * 10, x + 16 + r() * 8, y + r() * 4); g.stroke(); }
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(10,60,110,0.25)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false);
  // (sessão 23, fotos da Av. Atlântica e de Copacabana — catálogo) prédio da ORLA: parede clara, FITA de janelas largas de
  // alumínio (4 folhas por módulo), peitoril e a faixa da laje marcando cada andar; ar-condicionado de caixa embaixo
  texturaCanvas('orla', 256, 128, (g, w, h) => {
    g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); grao(g, w, h, 171, 0.05);
    g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, h - 14, w, 14);                    // faixa da laje (sombra do friso)
    for (const x0 of [10, 138]) {
      g.fillStyle = '#c9cccc'; g.fillRect(x0 - 3, 25, 114, 70);                          // caixilho
      const gr = g.createLinearGradient(x0, 28, x0 + 60, 92); gr.addColorStop(0, '#b6cfdc'); gr.addColorStop(0.5, '#56738a'); gr.addColorStop(1, '#2d3e4e');
      g.fillStyle = gr; g.fillRect(x0, 28, 108, 64);
      g.fillStyle = '#d6d8d8'; for (const k of [1, 2, 3]) g.fillRect(x0 + k * 27 - 1, 28, 2, 64);   // 4 folhas de correr
      g.fillStyle = 'rgba(240,236,226,0.85)'; g.fillRect(x0 + 2, 30, 23, 30);          // uma cortina fechada
      g.fillStyle = '#eceae4'; g.fillRect(x0 - 5, 94, 118, 4);                           // peitoril
    }
    g.fillStyle = '#e8e6e0'; g.fillRect(205, 99, 26, 15); g.fillStyle = '#9a978f'; for (let i = 0; i < 4; i++) g.fillRect(207, 102 + i * 3, 22, 1);
  });
  texturaCanvas('orlaNoite', 256, 128, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd890'; g.fillRect(10, 28, 108, 64);
    g.fillStyle = '#4a3a24'; g.fillRect(138, 28, 108, 64);
  });
  texturaCanvas('condoNoite', 256, 128, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd890'; g.fillRect(45, 43, 32, 34);
    g.fillStyle = '#4a3a24'; g.fillRect(171, 43, 32, 34);
  });
  texturaCanvas('noite', 256, 128, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffcc70'; g.fillRect(34, 34, 54, 52);
    g.fillStyle = '#5a4020'; g.fillRect(160, 34, 54, 52);
  });
  texturasFavela();
}

// ---------- (sessão 21) FAVELA estilo Santa Marta: um "atlas" com 4 variantes de andar, uma embaixo da outra ----------
// linha 0 = janela de alumínio com grade + basculante · 1 = janela com veneziana de madeira ·
// 2 = parede quase cega (fundo da casa, colado no barranco) · 3 = térreo com portão de ferro e janelinha com grade.
// Assim cada casa usa UM material só (por cor): leve no celular. caixaFavela3d escolhe a linha de cada lado da casa.
// As janelas ficam no mesmo lugar no reboco, no tijolo e no mapa da noite (que acende as janelas).
const ATLAS_FAVELA = [
  [{ tipo: 'grade', x: 34, y: 34, w: 62, h: 50 }, { tipo: 'basculante', x: 168, y: 30, w: 46, h: 26 }],
  [{ tipo: 'veneziana', x: 92, y: 28, w: 70, h: 60 }],
  [{ tipo: 'basculante', x: 112, y: 24, w: 30, h: 18 }],
  [{ tipo: 'porta', x: 30, y: 30, w: 54, h: 98 }, { tipo: 'grade', x: 150, y: 40, w: 50, h: 40 }],
];
function janelaFavela(g, j, tijolo) {
  const { x, y, w, h, tipo } = j;
  if (tipo === 'porta') {
    g.fillStyle = tijolo ? '#8f8a82' : '#d8d3c8'; g.fillRect(x - 4, y - 4, w + 8, h + 4);   // batente
    g.fillStyle = '#4b5056'; g.fillRect(x, y, w, h);                                          // portão de ferro
    g.fillStyle = '#383c41'; for (let i = x + 4; i < x + w; i += 7) g.fillRect(i, y, 2, h);
    g.fillStyle = '#23262a'; g.fillRect(x, y, w, 14);                                          // grade em cima
    g.fillStyle = '#596067'; for (let i = x + 2; i < x + w; i += 5) g.fillRect(i, y, 1, 14);
    g.fillStyle = '#c9b48a'; g.fillRect(x + w - 10, y + h * 0.55, 4, 8);                       // trinco
    return;
  }
  // moldura: alumínio na casa rebocada; no tijolo, só a verga de concreto em cima
  if (tijolo) { g.fillStyle = '#9a958c'; g.fillRect(x - 6, y - 8, w + 12, 7); }
  else { g.fillStyle = '#e4e0d6'; g.fillRect(x - 3, y - 3, w + 6, h + 6); }
  if (tipo === 'veneziana') {
    g.fillStyle = '#1c1a19'; g.fillRect(x, y, w, h);                                           // fresta escura no meio
    for (const [lx, lw] of [[x, w / 2 - 4], [x + w / 2 + 4, w / 2 - 4]]) {
      g.fillStyle = '#7a5236'; g.fillRect(lx, y, lw, h);
      g.fillStyle = '#5a3a24'; for (let i = y + 3; i < y + h; i += 5) g.fillRect(lx, i, lw, 2);
    }
  } else {
    const gr = g.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, '#5f7385'); gr.addColorStop(0.5, '#2f3c48'); gr.addColorStop(1, '#1d252d');
    g.fillStyle = gr; g.fillRect(x, y, w, h);                                                  // vidro escuro (casa por dentro)
    if (tipo === 'basculante') { g.fillStyle = '#c9ccce'; for (let i = y + h / 3; i < y + h; i += h / 3) g.fillRect(x, i, w, 2); }
    else {
      g.fillStyle = '#c9ccce'; g.fillRect(x + w / 2 - 1, y, 2, h);                              // divisória do alumínio
      g.fillStyle = '#2a2a2a'; for (let i = x + 3; i < x + w; i += 7) g.fillRect(i, y - 2, 2, h + 4); // grade
      g.fillRect(x - 2, y + h / 2, w + 4, 2);
    }
  }
  g.fillStyle = tijolo ? '#9a958c' : '#ece8de'; g.fillRect(x - 5, y + h + 2, w + 10, 4);       // peitoril
}
function texturasFavela() {
  const L = 128, W = 256, H = L * ATLAS_FAVELA.length;
  const desenharLinhas = (g, tijolo) => ATLAS_FAVELA.forEach((js, k) => {
    g.save(); g.translate(0, k * L);
    g.fillStyle = tijolo ? '#a7a39b' : 'rgba(0,0,0,0.12)'; g.fillRect(0, L - 9, W, 9);       // viga
    for (const j of js) janelaFavela(g, j, tijolo);
    g.restore();
  });
  texturaCanvas('favelaReboco', W, H, (g) => {
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, W, H); grao(g, W, H, 81, 0.1);
    const r = sorte3(82);
    for (let i = 0; i < 26; i++) {                                                             // chuva escorrida e mofo
      const x = r() * W, y = r() * H, lw = 5 + r() * 18, lh = 20 + r() * 70;
      const gr = g.createLinearGradient(0, y, 0, y + lh); gr.addColorStop(0, 'rgba(60,52,40,0.22)'); gr.addColorStop(1, 'rgba(60,52,40,0)');
      g.fillStyle = gr; g.fillRect(x, y, lw, lh);
    }
    g.fillStyle = 'rgba(80,60,40,0.25)'; g.fillRect(0, H - 22, W, 13);                       // barro no pé do térreo
    desenharLinhas(g, false);
  });
  texturaCanvas('favelaTijolo', W, H, (g) => {
    const r = sorte3(83);
    // (ciclo 02) tijolo da favela mais SUJO (marrom-acinzentado) em vez de laranja vivo: de longe e de cima o tijolo
    // à mostra pintava o morro de laranja. Continua lendo-se como tijolo, mas o topo fica cinza-concreto.
    g.fillStyle = '#847a70'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? -10 : 0; x < W; x += 20) {
      const v = r(); g.fillStyle = `rgb(${140 + v * 32},${94 + v * 20},${80 + v * 16})`; g.fillRect(x + 1, y + 1, 18, 6);
    }
    for (let i = 0; i < 30; i++) {
      const x = r() * W, y = r() * H, lw = 6 + r() * 20, lh = 20 + r() * 60;
      const gr = g.createLinearGradient(0, y, 0, y + lh); gr.addColorStop(0, 'rgba(40,32,28,0.3)'); gr.addColorStop(1, 'rgba(40,32,28,0)');
      g.fillStyle = gr; g.fillRect(x, y, lw, lh);
    }
    desenharLinhas(g, true);
  });
  // (sessão 23) 3 versões da noite, sorteadas por casa: na favela de verdade mistura a luz FRIA da lâmpada fluorescente/LED
  // (a mais comum dentro de casa), a luz quente e a azulada da TV, e muita janela fica apagada
  for (let vNoite = 0; vNoite < 3; vNoite++) texturaCanvas('favelaNoite' + (vNoite || ''), W, H, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const r = sorte3(90 + vNoite);
    const halo = (cx, cy, raio, cor, forca) => {
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, raio);
      gr.addColorStop(0, `rgba(${cor},${forca})`); gr.addColorStop(1, `rgba(${cor},0)`);
      g.fillStyle = gr; g.fillRect(cx - raio, cy - raio, raio * 2, raio * 2);
    };
    ATLAS_FAVELA.forEach((js, k) => js.forEach((j) => {
      if (j.tipo === 'porta') {
        // lâmpada pelada em cima da porta (toda casa de favela tem): ilumina a parede em volta
        if (r() < 0.75) {
          const fria = r() < 0.5, bx = j.x + j.w / 2, by = k * L + j.y - 8;
          halo(bx, by + 14, 46, fria ? '220,230,245' : '255,190,110', 0.42);
          g.fillStyle = fria ? '#ffffff' : '#ffe2a8'; g.fillRect(bx - 3, by - 3, 6, 6);
        }
        return;
      }
      const x = r();
      if (x < 0.16) return;                                                                    // apagada
      if (j.tipo !== 'veneziana') halo(j.x + j.w / 2, k * L + j.y + j.h / 2, Math.max(j.w, j.h) * 0.9, x < 0.55 ? '220,230,245' : '255,200,120', 0.22);
      g.fillStyle = j.tipo === 'veneziana' ? '#a8763a' : x < 0.55 ? '#f2f7ff' : x < 0.93 ? '#ffd27e' : '#9db8ff';
      if (j.tipo === 'veneziana') g.fillRect(j.x + j.w / 2 - 4, k * L + j.y, 8, j.h);         // luz pela fresta
      else g.fillRect(j.x, k * L + j.y, j.w, j.h);
    }));
  });
  // telha de fibrocimento (amianto) ondulada, encardida, e telha de zinco enferrujada
  const ondulada = (g, w, h, claro, escuro) => {
    for (let x = 0; x < w; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, escuro); gr.addColorStop(0.5, claro); gr.addColorStop(1, escuro); g.fillStyle = gr; g.fillRect(x, 0, 8, h); }
  };
  texturaCanvas('amianto', 128, 128, (g, w, h) => {
    // (ciclo 06) fibrocimento velho é cinza-médio, não branco: o telhado de amianto claro era o que deixava o topo da favela
    // com cara de neve na vista de cima (refs. 10 e 16)
    ondulada(g, w, h, '#a7a59d', '#75736d');
    const r = sorte3(84);
    // sujeira escorrendo pelas ondas e pontinhos de líquen (sem "bolinhas" grandes)
    for (let i = 0; i < 22; i++) {
      const x = Math.floor(r() * 16) * 8 + 2, y = r() * h, lh = 15 + r() * 50;
      const gr = g.createLinearGradient(0, y, 0, y + lh); gr.addColorStop(0, 'rgba(50,48,40,0.22)'); gr.addColorStop(1, 'rgba(50,48,40,0)');
      g.fillStyle = gr; g.fillRect(x, y, 4, lh);
    }
    for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.6 ? 'rgba(80,90,50,0.3)' : 'rgba(200,190,150,0.3)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 62, w, 3);                                // emenda das placas
  });
  texturaCanvas('zinco', 128, 128, (g, w, h) => {
    // (ciclo 02) antes o zinco era marrom e, de cima, pintava o topo da favela de laranja. Zinco velho é CINZA;
    // o laranja vem só das manchas de ferrugem onde a chapa furou.
    ondulada(g, w, h, '#93948e', '#616360');
    const r = sorte3(85);
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(150,70,30,0.45)'; g.fillRect(r() * w, r() * h, 6 + r() * 22, 5 + r() * 16); }
    for (let i = 0; i < 12; i++) { g.fillStyle = r() < 0.5 ? 'rgba(185,188,180,0.35)' : 'rgba(70,72,68,0.3)'; g.fillRect(r() * w, r() * h, 4 + r() * 18, 4 + r() * 22); }
  });
}
function matFachadaFavela(tijolo, cor) {
  return material3d('ff_' + (tijolo ? 't' : 'r') + cor, () => {
    let h = tijolo ? 7 : 0; for (const ch of cor) h = (h * 31 + ch.charCodeAt(0)) % 997;
    const m = new THREE.MeshStandardMaterial({ map: g3.tex[tijolo ? 'favelaTijolo' : 'favelaReboco'], color: cor, roughness: 0.9,
      emissiveMap: g3.tex['favelaNoite' + (h % 3 || '')], emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 });
    (g3.matNoite = g3.matNoite || []).push(m);
    return m;
  });
}
// Um andar de casa da favela: cada lado escolhe a linha do atlas — linhas = [lado +x, lado -x, lado +z, lado -z]
function caixaFavela3d(w, d, mat, matTopo, linhas) {
  const h = ANDAR3D, n = ATLAS_FAVELA.length;
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const ladoDaFace = [0, 1, -1, -1, 2, 3];   // ordem das faces da BoxGeometry: +x, -x, +y, -y, +z, -z
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i;
    if (ladoDaFace[f] < 0) { uv.setXY(k, uv.getX(k) * w, uv.getY(k) * d); continue; }
    const largura = f < 2 ? d : w, linha = linhas[ladoDaFace[f]];
    uv.setXY(k, uv.getX(k) * largura / (JANELA3D * 2), (n - 1 - linha + uv.getY(k)) / n);
  }
  geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, [mat, mat, matTopo, matTopo, mat, mat]);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// Materiais guardados (um por textura + cor) para o 3D não ficar pesado
function material3d(chave, criar) {
  if (!g3.mat[chave]) g3.mat[chave] = criar();
  return g3.mat[chave];
}
// variante (0–3, só com noite): semente do sorteio de janelas acesas (ver janelasVariadas3d)
function matCondo3d(cor, variante) {
  const v = (variante || 0) % 4;
  return material3d('condo_' + cor + v, () => {
    const m = new THREE.MeshStandardMaterial({ map: g3.tex.condo, color: cor, roughness: 0.8, emissiveMap: g3.tex.condoNoite, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 });
    (g3.matNoite = g3.matNoite || []).push(m); janelasVariadas3d(m, v);
    return m;
  });
}
function matOrla3d(cor, variante) {
  const v = (variante || 0) % 4;
  return material3d('orla_' + cor + v, () => {
    const m = new THREE.MeshStandardMaterial({ map: g3.tex.orla, color: cor, roughness: 0.7, emissiveMap: g3.tex.orlaNoite, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 });
    (g3.matNoite = g3.matNoite || []).push(m); janelasVariadas3d(m, v);
    return m;
  });
}
function matFachada(tex, cor, noite, variante) {
  const v = noite ? (variante || 0) % 4 : 0;
  return material3d('f_' + tex + cor + (noite ? 'n' + v : ''), () => {
    const m = new THREE.MeshStandardMaterial({ map: g3.tex[tex], color: cor || '#ffffff', roughness: 0.85 });
    if (noite) { m.emissiveMap = g3.tex.noite; m.emissive = new THREE.Color('#ffffff'); m.emissiveIntensity = 0; (g3.matNoite = g3.matNoite || []).push(m); janelasVariadas3d(m, v); }
    return m;
  });
}
// (sessão 23) De noite, cada janela do prédio sorteia: apagada (~30%), luz fria de LED/fluorescente ou luz quente.
// O three.js desta versão usa a mesma posição de textura para a cor e para a luz, então o sorteio é feito no shader
// pela célula da janela (floor do UV: 2 janelas por pedaço da textura, 1 andar por linha) + a semente do material.
function janelasVariadas3d(m, semente) {
  m.onBeforeCompile = sh => {
    sh.uniforms.sementeJanela = { value: semente * 17.31 + 3.7 };
    sh.fragmentShader = 'uniform float sementeJanela;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `
      #ifdef USE_EMISSIVEMAP
        vec4 emissiveColor = texture2D( emissiveMap, vUv );
        vec2 celJanela = floor( vUv * vec2( 2.0, 1.0 ) );
        float hJanela = fract( sin( dot( celJanela + sementeJanela, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
        emissiveColor.rgb *= hJanela < 0.3 ? vec3( 0.0 ) : hJanela < 0.62 ? vec3( 0.95, 1.05, 1.35 ) : hJanela < 0.95 ? vec3( 1.0 ) : vec3( 0.6, 0.75, 1.4 );
        totalEmissiveRadiance *= emissiveColor.rgb;
      #endif`);
  };
  m.customProgramCacheKey = () => 'janelasVariadas';
}
function matCor(cor, extra) {
  return material3d('c_' + cor + (extra ? JSON.stringify(extra) : ''), () => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.8 }, extra || {})));
}
function matTex(tex, cor) {
  return material3d('t_' + tex + (cor || ''), () => new THREE.MeshStandardMaterial({ map: g3.tex[tex], color: cor || '#ffffff', roughness: 0.9 }));
}

// ---------- Peças ----------

// Caixa com a textura da fachada na escala certa (janelas do tamanho certo em qualquer prédio)
// faces: [fachada lados, topo] — topo: material da laje/telhado
function caixa3d(w, h, d, matLados, matTopo) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  // ordem das faces na BoxGeometry: +x, -x, +y, -y, +z, -z (4 vértices cada)
  for (let f = 0; f < 6; f++) {
    const largura = f < 2 ? d : f < 4 ? w : w, altura = f < 2 ? h : f < 4 ? d : h;
    const su = f === 2 || f === 3 ? largura / 1 : largura / (JANELA3D * 2);
    const sv = f === 2 || f === 3 ? altura / 1 : altura / ANDAR3D;
    for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * su, uv.getY(k) * sv); }
  }
  geo.translate(0, h / 2, 0);
  const topo = matTopo || matLados;
  const m = new THREE.Mesh(geo, [matLados, matLados, topo, topo, matLados, matLados]);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function bloco(w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function cilindro3d(r, h, mat, lados) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, lados || 12).translate(0, h / 2, 0), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function pos(obj, x, y, z) { obj.position.set(x, y, z); return obj; }

// (ciclo 01) caixa d'água de laje carioca. Na vista alta todas eram o MESMO ponto azul vivo; no Rio a maioria é de fibra
// azul já desbotada pelo sol, algumas de amianto (cinza) e outras de polietileno branco encardido — e o tamanho varia.
const CORES_CAIXA_DAGUA = [
  ['#4e86b6', '#5c95c4'],   // fibra azul desbotada (a mais comum)
  ['#3d76ad', '#4a86bd'],   // fibra azul mais nova
  ['#b0b3ae', '#c0c3bd'],   // amianto cinza
  ['#e2dfd4', '#eeebe0'],   // polietileno branco, encardido
];
function caixaDagua3d(esc, cores) {
  const e = (esc || 1) * 0.7; // caixa de 1.000 litros: pequena perto da casa
  const [corpo, corTampa] = cores || CORES_CAIXA_DAGUA[0];
  const g = new THREE.Group();
  g.add(cilindro3d(0.07 * e, 0.07 * e, matCor(corpo, { roughness: 0.75 }), 10));
  const tampa = new THREE.Mesh(new THREE.ConeGeometry(0.075 * e, 0.03 * e, 10).translate(0, 0.085 * e, 0), matCor(corTampa, { roughness: 0.75 }));
  tampa.castShadow = true;
  g.add(tampa);
  return g;
}
// Caixa d'água sorteada (2 sementes: k = cor, k+1 = tamanho) — sem material novo por casa, só as 4 cores partilhadas acima.
const TAMANHOS_CAIXA_DAGUA = [0.8, 1, 1.3];
function caixaDaguaSorteada(sorte, k, esc) {
  const r = sorte(k), tam = TAMANHOS_CAIXA_DAGUA[Math.min(2, Math.floor(sorte(k + 1) * 3))];
  const cores = r < 0.6 ? CORES_CAIXA_DAGUA[0] : r < 0.78 ? CORES_CAIXA_DAGUA[1] : r < 0.91 ? CORES_CAIXA_DAGUA[2] : CORES_CAIXA_DAGUA[3];
  return caixaDagua3d((esc || 1) * tam, cores);
}

// telhado de duas águas com telha de barro
function telhado3d(w, d, alt, tex) {
  const forma = new THREE.Shape();
  forma.moveTo(-w / 2 - 0.03, 0); forma.lineTo(w / 2 + 0.03, 0); forma.lineTo(0, alt); forma.lineTo(-w / 2 - 0.03, 0);
  const geo = new THREE.ExtrudeGeometry(forma, { depth: d + 0.06, bevelEnabled: false });
  geo.translate(0, 0, -(d + 0.06) / 2);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 2);
  const m = new THREE.Mesh(geo, tex && typeof tex === 'object' ? tex : matTex(tex || 'telha'));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// telhado de 4 águas de telha de barro (os prediozinhos amarelos dos conjuntos do subúrbio)
function telhado4Aguas3d(w, d, alt, mat) {
  const geo = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1, false, Math.PI / 4);
  geo.translate(0, 0.5, 0);
  geo.scale(w + 0.06, alt, d + 0.06);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 1.5);
  const m = new THREE.Mesh(geo, mat || matTex('telha'));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

const TELHA_CERAMICA = true;  // false = telhados do subúrbio voltam à telha escura de antes
const TONS_TELHA = ['#d4552e', '#9c4a30', '#e0a487', '#7d5b4a']; // viva, envelhecida, desbotada, manchada (bem diferentes entre si para ler de longe)
function matTelha3d(sem) { return matTex('ceramica', TONS_TELHA[Math.floor(rnd(sem, 501) * TONS_TELHA.length)]); }

// placa com texto (nome da loja, ESCOLA, BOMBEIROS...)
function placa3d(texto, fundo, letra, largura) {
  const chave = 'placa_' + texto + fundo + letra;
  const tex = texturaCanvas(chave, 256, 64, (g, w, h) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = letra; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const larg = g.measureText(texto).width;
    g.save(); g.translate(w / 2, h / 2 + 2); if (larg > w - 20) g.scale((w - 20) / larg, 1); g.fillText(texto, 0, 0); g.restore();
  }, false);
  const l = largura || 0.55;
  // (revisão) a frente tem o texto; atrás vai a chapa lisa na cor do fundo (antes o texto aparecia espelhado por trás)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l, l / 4), material3d('mp_' + chave, () => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })));
  const costas = new THREE.Mesh(new THREE.PlaneGeometry(l, l / 4), matCor(fundo, { roughness: 0.7 }));
  costas.rotation.y = Math.PI; costas.position.z = -0.002;
  m.add(costas);
  m.castShadow = true;
  return m;
}

// toldo listrado na frente da loja
function toldo3d(largura, cor) {
  const chave = 'toldo_' + cor;
  const tex = texturaCanvas(chave, 64, 16, (g, w, h) => {
    for (let x = 0; x < w; x += 16) { g.fillStyle = cor; g.fillRect(x, 0, 8, h); g.fillStyle = '#f4efe6'; g.fillRect(x + 8, 0, 8, h); }
  });
  const geo = new THREE.PlaneGeometry(largura, 0.16);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * largura * 6);
  const m = new THREE.Mesh(geo, material3d('mt_' + chave, () => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide })));
  m.castShadow = true;
  return m;
}

// (sessão 23, revisão) TOLDO DE LOJA como os do Méier e de Bangu: lona listrada em rampa suave saindo da parede LOGO ABAIXO
// do letreiro (antes ficava por cima do letreiro e quase em pé, como uma cortina), com a sanefa (a barrinha que cai na
// ponta) e dois braços de ferro. yTopo = altura onde encosta na parede; zParede = onde fica a parede.
function toldoLoja3d(largura, cor, yTopo, zParede) {
  const g = new THREE.Group();
  const fundo = 0.15, queda = 0.065, ang = Math.atan2(queda, fundo), L = Math.hypot(fundo, queda);
  const lona = toldo3d(largura, cor);
  lona.scale.y = L / 0.16;
  lona.rotation.x = -(Math.PI / 2 - ang);
  lona.position.set(0, yTopo - queda / 2, zParede + fundo / 2);
  g.add(lona);
  const sanefa = toldo3d(largura, cor);
  sanefa.scale.y = 0.03 / 0.16;
  sanefa.position.set(0, yTopo - queda - 0.015, zParede + fundo);
  g.add(sanefa);
  for (const x of [-largura / 2 + 0.01, largura / 2 - 0.01]) {
    const braco = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, L), matCor('#3a3a3a'));
    braco.position.set(x, yTopo - queda / 2 - 0.004, zParede + fundo / 2); braco.rotation.x = ang;
    g.add(braco);
  }
  return g;
}

// Árvore (amendoeira com copa cheia ou palmeira)
const geoArvore = {};
function arvore3d(sem, esc) {
  const e = esc || 1;
  const g = new THREE.Group();
  if (rnd(sem, 1) < 0.25) {
    // palmeira
    const tronco = cilindro3d(0.025 * e, 0.55 * e, matCor('#8b6b45'), 6);
    tronco.rotation.z = (rnd(sem, 2) - 0.5) * 0.2;
    g.add(tronco);
    // (sessão 23) mesma copa em arco das palmeiras de rua (desenho3d.js), girada para cada palmeira não ficar igual
    const copa = new THREE.Mesh(geoCopaPalmeira3d(), material3d('palmaCopa', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide })));
    copa.position.set(Math.sin(tronco.rotation.z) * -0.55 * e, 0.55 * e, 0);
    copa.rotation.y = rnd(sem, 3) * Math.PI * 2;
    copa.scale.setScalar(e * 1.15);
    copa.castShadow = true;
    g.add(copa);
    return g;
  }
  g.add(cilindro3d(0.035 * e, 0.22 * e, matCor('#5b3b22'), 6));
  if (!geoArvore.copa) geoArvore.copa = new THREE.IcosahedronGeometry(0.16, 1);
  // (sessão 23) metade das árvores de lote é amendoeira: copa em 3 andares achatados (às vezes avermelhada)
  if (rnd(sem, 4) < 0.5) {
    const verm = rnd(sem, 5) < 0.08;
    for (let j = 0; j < 3; j++) {
      const c = new THREE.Mesh(geoArvore.copa, matCor(verm && j < 2 ? ['#8f5634', '#9a6438'][j] : ['#3f7a30', '#4a8535', '#5a8a35'][(j + sem) % 3], { roughness: 0.95, flatShading: true }));
      c.position.set((rnd(sem, 6 + j) - 0.5) * 0.22 * e * (j ? 1 : 0.5), (0.23 + j * 0.095 + rnd(sem, 12 + j) * 0.02) * e, (rnd(sem, 9 + j) - 0.5) * 0.22 * e * (j ? 1 : 0.5));
      const k = e * (1.45 - j * 0.3) * (0.85 + rnd(sem, 15 + j) * 0.3);
      c.scale.set(k * (0.8 + rnd(sem, 18 + j) * 0.35), k * 0.48, k);   // (revisão) mais grosso: não parecer prato
      c.rotation.set((rnd(sem, 24 + j) - 0.5) * 0.35, rnd(sem, 21 + j) * 3, (rnd(sem, 27 + j) - 0.5) * 0.35);
      c.castShadow = true; c.receiveShadow = true;
      g.add(c);
    }
    return g;
  }
  const tons = ['#2f6128', '#3e7a33', '#4b8a3c', '#356c2d'];
  const blobs = [[0, 0.33, 0, 1.15], [0.1, 0.28, 0.05, 0.85], [-0.09, 0.3, -0.04, 0.9], [0.02, 0.43, -0.03, 0.8], [-0.04, 0.27, 0.1, 0.75]];
  blobs.forEach(([x, y, z, s], i) => {
    const c = new THREE.Mesh(geoArvore.copa, matCor(tons[(i + sem) % 4], { roughness: 0.95, flatShading: true }));
    c.position.set(x * e, y * e, z * e);
    c.scale.setScalar(s * e * (0.9 + rnd(sem, i + 9) * 0.25));
    c.castShadow = true; c.receiveShadow = true;
    g.add(c);
  });
  return g;
}

// ---------- Casas ----------

// Puxadinhos colados em volta da casa principal: é isso que deixa a favela "amontoada" como no print
// ---------- Clubes do Rio no 3D (v0.8.2) ----------
// Só cores, listras e nomes/apelidos que a torcida picha (MENGÃO, CRF 1895, VASCÃO...). NUNCA escudo.
// A torcida da casa vem de clubeDaCasa (sorteio pela semente) e não tem nada a ver com a facção da zona.
function idDoClube(clube) { return Object.keys(CLUBES).find(k => CLUBES[k] === clube); }
function clubeAoAcaso(sem) { const ids = Object.keys(CLUBES); return CLUBES[ids[Math.floor(rnd(sem, 501) * ids.length)]]; }

// As listras de cada time: Flamengo rubro-negro em listras deitadas, Fluminense tricolor em pé,
// Vasco preto com a faixa diagonal branca, Botafogo alvinegro em listras em pé
function pintarListrasClube(g, clube, x, y, w, h) {
  const [c1, c2, c3] = clube.cores;
  if (clube.padrao === 'horizontal') {
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect(x, y + i * h / 6, w, h / 6 + 1); }
  } else if (clube.padrao === 'tricolor') {
    for (let i = 0; i < 6; i++) { g.fillStyle = [c1, c2, c3][i % 3]; g.fillRect(x + i * w / 6, y, w / 6 + 1, h); }
  } else if (clube.padrao === 'diagonal') {
    g.fillStyle = c1; g.fillRect(x, y, w, h);
    g.fillStyle = c2; g.beginPath(); g.moveTo(x, y + h * 0.15); g.lineTo(x + w * 0.2, y); g.lineTo(x + w, y + h * 0.85); g.lineTo(x + w * 0.8, y + h); g.closePath(); g.fill();
  } else {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect(x + i * w / 8, y, w / 8 + 1, h); }
  }
}

// Letra de pichação carioca ("pixo reto"): comprida, apertada, com contorno
function pixoNoCanvas(g, texto, x, y, tam, cor, contorno, giro) {
  // (sessão 23, revisão) antes era fonte Impact inteira (de longe parecia letreiro de loja). O pixo carioca é feito à mão
  // com spray: letra FINA, alta e apertada, cada letra um pouco torta e de um tamanho, borrada nas bordas, escorrendo.
  let s = (Math.abs(Math.floor(x * 31 + y * 17 + tam * 7)) + texto.length * 101) % 2147483646 + 1;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  g.save();
  g.translate(x, y); g.rotate(giro || 0);
  g.font = `${tam}px "Arial Narrow", Arial, sans-serif`;
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.shadowColor = cor; g.shadowBlur = Math.max(1, tam * 0.06);       // spray: borda borrada
  let px = 0;
  for (const ch of texto) {
    const sx = 0.48 + r() * 0.1, sy = 1.35 + r() * 0.35, larg = g.measureText(ch).width * sx;
    g.save();
    g.translate(px, (r() - 0.5) * tam * 0.14);
    g.rotate((r() - 0.5) * 0.22);
    g.scale(sx, sy);
    if (contorno) { g.lineWidth = tam * 0.09; g.strokeStyle = contorno; g.strokeText(ch, 0, 0); }
    g.fillStyle = cor; g.fillText(ch, 0, 0);
    g.restore();
    if (ch !== ' ' && r() < 0.28) { g.fillStyle = cor; g.fillRect(px + larg * (0.2 + r() * 0.6), tam * 0.55, Math.max(1, tam * 0.045), tam * (0.15 + r() * 0.55)); } // escorrido
    px += larg + tam * (0.03 + r() * 0.07);
  }
  g.restore();
}

function texturaBandeiraClube(clube) {
  const id = idDoClube(clube);
  return texturaCanvas('bandeira_' + id, 64, 40, (g, w, h) => pintarListrasClube(g, clube, 0, 0, w, h), false);
}
// muro pintado com as listras do time e o apelido em letra grande
function texturaMuroClube(clube) {
  const id = idDoClube(clube);
  return texturaCanvas('muroClube_' + id, 256, 80, (g, w, h) => {
    pintarListrasClube(g, clube, 0, 0, w, h);
    g.fillStyle = 'rgba(40,30,25,0.18)'; g.fillRect(0, h * 0.7, w, h * 0.3);          // encardido de baixo
    const branco = clube.cores.includes('#ffffff') && clube.padrao !== 'tricolor';
    pixoNoCanvas(g, clube.pixos[0], 18, h * 0.5, 46, branco ? '#c8102e' : '#ffffff', '#111111', 0);
  }, false);
}
// pichação solta (fundo transparente): o nome/ano do time + rabiscos, tinta preta ou da cor do clube
function texturaPixoClube(clube, k) {
  const id = idDoClube(clube);
  return texturaCanvas('pixo_' + id + '_' + k, 256, 96, (g, w, h) => {
    const r = sorte3(600 + k * 17 + id.length);
    const cor = k % 2 ? '#141414' : (clube.cores[0] === '#111111' ? '#141414' : clube.cores[0]);
    pixoNoCanvas(g, clube.pixos[k % clube.pixos.length], 10, h * 0.48, 42, cor, k % 3 === 0 ? '#f2f2f2' : null, (r() - 0.5) * 0.12);
    g.strokeStyle = cor; g.lineWidth = 1.8; g.beginPath();                          // rabisco (assinatura do pichador): laço solto
    let x = 20 + r() * 40, y = h * 0.84; g.moveTo(x, y);
    for (let i = 0; i < 4; i++) { const cx = x + 8 + r() * 12, cy = h * (0.62 + r() * 0.35); x += 16 + r() * 16; g.quadraticCurveTo(cx, cy, x, h * (0.76 + r() * 0.14)); }
    g.stroke();
  }, false);
}
function matDecal(tex) {
  return material3d('decal_' + tex.uuid, () => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.35, roughness: 0.9,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
}
// Um "adesivo" (pintura/pichação) colado numa parede: plano de w x h, de baixo para cima, virado para giro (0 = +z)
function decal3d(g, tex, w, h, x, y, z, giro) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), matDecal(tex));
  m.position.set(x, y, z); m.rotation.y = giro || 0;
  g.add(m);
}
// Bandeira do time num mastro (na laje)
function bandeiraClube3d(g, clube, x, y, z, giro) {
  g.add(pos(cilindro3d(0.004, 0.24, matCor('#8a8a86'), 4), x, y, z));
  const b = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.094), material3d('band_' + idDoClube(clube), () =>
    new THREE.MeshStandardMaterial({ map: texturaBandeiraClube(clube), side: THREE.DoubleSide, roughness: 0.8 })));
  b.position.set(x + 0.075 * Math.cos(giro), y + 0.19, z - 0.075 * Math.sin(giro)); b.rotation.y = giro;
  b.castShadow = true;
  g.add(b);
}

// (sessão 23, ciclo 13) Churrasco na laje: churrasqueira de tijolo com a grelha + 2 a 4 pessoas em pé + cadeira de plástico.
// Gente do tamanho da do trânsito (tronco na cor da roupa, pernas escuras, cabeça no tom de pele). Paletas pequenas e
// materiais guardados: no máximo uns 4 desenhos a mais por casa com churrasco.
const ROUPAS_LAJE = ['#c62828', '#1e5bb8', '#f2c94c', '#f1efe9', '#2e7d32'];
const PELES_LAJE = ['#5e3a26', '#8f5f3e', '#c08f6c', '#e0b394'];
function gentNaLaje3d(g, cx, y, cz, sorte) {
  g.add(pos(bloco(0.06, 0.045, 0.035, matCor('#9c5136')), cx + 0.1, y, cz - 0.08));          // churrasqueira de tijolo
  g.add(pos(bloco(0.064, 0.006, 0.038, matCor('#2b2b2b')), cx + 0.1, y + 0.045, cz - 0.08));  // grelha
  const n = 2 + Math.floor(sorte(561) * 3);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + sorte(562), r = 0.07 + sorte(563 + i) * 0.04;
    const px = cx + 0.02 + Math.cos(a) * r, pz = cz + Math.sin(a) * r;
    g.add(pos(bloco(0.018, 0.03, 0.014, matCor('#2b2b33')), px, y, pz));                       // bermuda/calça
    g.add(pos(bloco(0.024, 0.03, 0.016, matCor(ROUPAS_LAJE[Math.floor(sorte(570 + i) * ROUPAS_LAJE.length)])), px, y + 0.03, pz));
    g.add(pos(bloco(0.016, 0.017, 0.016, matCor(PELES_LAJE[Math.floor(sorte(580 + i) * PELES_LAJE.length)])), px, y + 0.06, pz));
  }
  if (sorte(590) < 0.6) g.add(pos(bloco(0.04, 0.025, 0.04, matCor('#f5f5f5')), cx - 0.1, y, cz + 0.08));   // cadeira de plástico branca
}

// Casa da favela (v0.8.1): ocupa o lote QUASE INTEIRO, porque na favela as casas são coladas umas nas outras
// (sem quintal nem grama no meio). O lote vira 1, 2 ou 3 "casinhas" de alturas e cores diferentes, como a
// favela vista de cima: um mosaico de lajes, tijolo à mostra e caixas d'água azuis.
const LADO_FAVELA = 0.97;
// lajes de concreto de vários tons (novas, encardidas, com manta) e tijolo de tons diferentes (olaria, queimado, sujo)
// (sessão 23, foto 10) laje de concreto cinza encardida (de cima a favela é cinza), algumas com manta asfáltica escura
const CORES_LAJE = ['#a29f98', '#94918a', '#b1aea6', '#878580', '#9d978c', '#7c7a76', '#6a6966'];
// (ciclo 02) cinza mais escuro de concreto manchado para a FAVELA: de cima, a laje lia-se quase branca e o topo não ficava cinza
const CORES_LAJE_FAVELA = ['#8f8c84', '#7a7871', '#9b988f', '#6f6d68', '#87847b', '#66655f', '#585751'];
const TONS_TIJOLO = ['#e8d6cb', '#d9c0b0', '#cdb4a4', '#f0e2d8'];
// (sessão 21) favela da serra e de longe: reboco sem pintura e as casas pintadas (como no Santa Marta)
const CINZAS_FAVELA = ['#a29d93', '#9b968c', '#b0a898', '#8f8a82', '#b9b3a7'];
// (sessão 23, direção de arte) tinta desbotada de sol e chuva: as cores do Santa Marta continuam, mas sem cara de brinquedo
const PINTADAS_FAVELA = ['#5a82ad', '#d2ad55', '#6a9666', '#c77e5c', '#b96a7e', '#8aaec4', '#d8c779', '#c9a08a'];
function casaFavela3d(t, o) {
  const g = new THREE.Group();
  const L = LADO_FAVELA;
  if (o.nivel === 0) {
    // barraco de madeira com telha de zinco e lona azul (e um puxadinho de madeira colado)
    g.add(pos(caixa3d(0.62, 0.26, L, matTex('madeira'), matTex('metal')), -0.17, 0, 0));
    g.add(pos(caixa3d(0.33, 0.21, L * 0.7, matTex('madeira', '#9c8466'), matTex('metal', '#8f8f8a')), 0.31, 0, -0.14));
    const lona = bloco(0.34, 0.02, 0.34, matCor('#2a5fb0', { roughness: 0.6 }));
    lona.position.set(-0.12, 0.26, 0.05); lona.rotation.z = 0.08;
    g.add(lona);
    return g;
  }
  const def = NIVEIS_CASA[o.nivel];
  // como o lote é dividido: [centro x, centro z, largura, fundo] (em frações do lote)
  const r = rnd(o.var, 400);
  const pecas = r < 0.25 ? [[0, 0, 1, 1]]
    : r < 0.45 ? [[-0.22, 0, 0.56, 1], [0.28, 0, 0.44, 1]]
    : r < 0.65 ? [[0, -0.22, 1, 0.56], [0, 0.28, 1, 0.44]]
    : r < 0.85 ? [[-0.25, -0.2, 0.5, 0.6], [0.25, -0.2, 0.5, 0.6], [0, 0.3, 1, 0.4]]
    : [[-0.2, 0, 0.6, 1], [0.3, -0.25, 0.4, 0.5], [0.3, 0.25, 0.4, 0.5]];
  let topoPrincipal = 0;
  const clube = clubeDaCasa(o);               // a torcida da casa (ou null)
  pecas.forEach(([px, pz, pw, pd], k) => {
    const sorte = j => rnd(o.var + k * 101, j);
    const n0 = g.children.length;   // (sessão 23) tudo desta casinha gira um pouco no fim (quebra a "grade de Lego")
    // a primeira casinha tem a altura do nível; as outras variam um andar para cima ou para baixo
    const andares = k === 0 ? def.andares : Math.max(1, Math.min(5, def.andares + (sorte(410) < 0.45 ? -1 : sorte(411) < 0.8 ? 0 : 1)));
    const w = pw * L - 0.018, d = pd * L - 0.018, cx = px * L, cz = pz * L;
    const oPeca = { var: o.var + k * 101, nivel: o.nivel };
    const corLaje = CORES_LAJE_FAVELA[Math.floor(sorte(462) * CORES_LAJE_FAVELA.length)];
    // (silhueta, melhoria C) em ~1/3 das casinhas altas o último andar RECUA e sobra um terraço na frente (a laje do andar de
    // baixo); a cobertura (telhado/laje/caixas) fica em cima da parte recuada. Determinístico por casa (mesmo `var`), só desenho.
    const recuo = andares >= 2 && w > 0.34 && d > 0.34 && sorte(720) < 0.5;
    const wt = recuo ? w * (0.66 + sorte(721) * 0.14) : w, dt = recuo ? d * (0.68 + sorte(722) * 0.14) : d;
    const cxt = recuo ? cx + (sorte(723) - 0.5) * (w - wt) * 0.6 : cx, czt = recuo ? cz - (d - dt) / 2 * (0.45 + sorte(724) * 0.55) : cz;
    let base = 0;
    // (sessão 21, Santa Marta) a casa inteira tem um acabamento: tijolo à vista, reboco sem pintura ou pintada de cor forte;
    // o último andar às vezes ainda está no tijolo (o puxadinho que não terminou)
    const rA = sorte(480);
    const acab = o.nivel === 1 || rA < 0.4 ? 'tijolo' : rA < 0.6 ? 'cinza' : 'pintada';
    const corCasa = acab === 'tijolo' ? TONS_TIJOLO[Math.floor(sorte(460) * TONS_TIJOLO.length)]
      : acab === 'cinza' ? CINZAS_FAVELA[Math.floor(sorte(481) * CINZAS_FAVELA.length)]
      : PINTADAS_FAVELA[Math.floor(sorte(481) * PINTADAS_FAVELA.length)];
    const topoCru = acab !== 'tijolo' && andares >= 2 && sorte(482) < 0.35;
    // a frente (lados +x e +z, morro abaixo) tem porta e janelas; o fundo (−x, −z, colado no barranco) é quase cego
    const linhaCima = sorte(483) < 0.5 ? 0 : 1, portaEmX = sorte(484) < 0.5;
    for (let i = 0; i < andares; i++) {
      const cru = acab === 'tijolo' || (topoCru && i === andares - 1);
      const fachada = matFachadaFavela(cru, cru ? (acab === 'tijolo' ? corCasa : TONS_TIJOLO[0]) : corCasa);
      const frente = i === 0 ? 3 : sorte(485 + i) < 0.6 ? linhaCima : 1 - linhaCima;
      const outra = i === 0 ? (sorte(492) < 0.5 ? 0 : 2) : sorte(493 + i) < 0.7 ? linhaCima : 2;
      const fundo = sorte(500 + i) < 0.8 ? 2 : 0;
      const linhas = portaEmX ? [frente, fundo, outra, fundo] : [outra, fundo, frente, fundo];
      // os andares de cima às vezes avançam um pouquinho (o puxadinho sobre o beco)
      const avanca = i > 0 && sorte(420 + i) < 0.3 ? 0.03 : 0;
      const ult = recuo && i === andares - 1;   // andar recuado: menor e deslocado para trás
      const aW = ult ? wt : w + avanca, aD = ult ? dt : d + avanca * 0.5;
      const aX = ult ? cxt : cx + (sorte(430 + i) - 0.5) * avanca, aZ = ult ? czt : cz;
      g.add(pos(caixaFavela3d(aW, aD, fachada, matTex('laje', corLaje), linhas), aX, base, aZ));
      // (sessão 23, ciclo 12) estrutura de concreto aparente: pilar cinza nas 4 quinas do andar de tijolo (o tijolo é só o
      // fechamento entre pilares e vigas — a casa autoconstruída carioca). Mesmo material da laje: não pesa.
      if (cru) {
        const pw2 = aW / 2, pd2 = aD / 2, ox = aX;
        for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.add(pos(bloco(0.032, ANDAR3D, 0.032, matTex('laje', corLaje)), ox + sx * (pw2 - 0.012), base, aZ + sz * (pd2 - 0.012)));
      }
      // (sessão 23) borda da laje: a faixa de concreto cinza que passa um pouco da parede em cada andar (vista em toda foto
      // de favela, até nas casas pintadas). Na casa toda de tijolo, metade das lajes fica rente (sem borda)
      if (i > 0 && (acab !== 'tijolo' || sorte(520 + i) < 0.5)) g.add(pos(bloco(w + avanca + 0.026, 0.022, d + avanca * 0.5 + 0.026, matTex('laje', corLaje)), cx + (sorte(430 + i) - 0.5) * avanca, base - 0.011, cz));
      // varanda com grade em alguns andares
      if (i > 0 && sorte(90 + i) < 0.25 && w > 0.4) {
        const v = bloco(w * 0.6, 0.025, 0.08, matTex('laje')); v.position.set(cx, base, cz + d / 2 + 0.04); g.add(v);
        const grade = bloco(w * 0.6, 0.09, 0.008, matCor('#333333', { transparent: true, opacity: 0.85 })); grade.position.set(cx, base + 0.025, cz + d / 2 + 0.08); g.add(grade);
      }
      base += ANDAR3D;
    }
    if (k === 0) topoPrincipal = base;
    // os clubes do Rio: parede pintada com as listras do time e pichação com o nome dele
    if (k === 0 && clube && sorte(470) < 0.4) decal3d(g, texturaMuroClube(clube), w * 0.9, ANDAR3D * 0.72, cx, 0.02, cz + d / 2 + 0.004, 0);
    if (sorte(471) < (clube ? 0.55 : 0.3)) {
      const c = clube || clubeAoAcaso(o.var + k);
      const lado = sorte(472) < 0.5 ? 1 : -1, andar = andares > 1 && sorte(473) < 0.5 ? 1 : 0;
      decal3d(g, texturaPixoClube(c, Math.floor(sorte(474) * 4)), Math.min(0.34, d * 0.9), 0.13, cx + lado * (w / 2 + 0.004), andar * ANDAR3D + 0.07, cz, lado * Math.PI / 2);
    }
    const ehTelha = o.nivel <= 2 ? sorte(440) < 0.45 : sorte(440) < 0.55;   // (sessão 21: mais telha de amianto e de zinco, como no Santa Marta)
    // (silhueta, melhoria C) quartinho na laje: o puxadinho de 1 cômodo que a família levanta em cima da casa (foto 10: blocos
    // menores sobre as lajes). Só em laje (não em telhado) e sem churrasco ao lado; as caixas d'água vão para a frente da laje.
    const quarto = !ehTelha && o.nivel >= 2 && wt > 0.38 && dt > 0.38 && sorte(730) < 0.3;
    // bandeira do time no mastro da laje (tem casa que pendura até em dia de jogo)
    if (k === 0 && clube && !ehTelha && sorte(475) < 0.65) bandeiraClube3d(g, clube, cxt + wt * 0.4, base + 0.035, czt - dt * 0.4, Math.PI / 4 * Math.floor(sorte(476) * 4));
    // em cima: telha de fibrocimento (casa simples) ou laje com mureta, caixa d'água e ferro de espera
    if (ehTelha) {
      // (silhueta, melhoria C) a cobertura varia: 45% duas águas (cumeeira no lado maior ou, em 30%, cruzada), 30% meia-água
      // inclinada com empena atrás, o resto a telha plana levemente inclinada de antes. Telha ondulada de amianto (a mais comum), zinco
      // enferrujado ou, de vez em quando, telha de barro (foto 10: laranja entre o cinza).
      const texT = sorte(441) < 0.3 ? 'zinco' : sorte(726) < 0.06 ? 'telha' : 'amianto';
      const formaT = sorte(725);
      if (formaT < 0.45 && Math.min(wt, dt) > 0.28) {
        const lado = (wt >= dt) !== (sorte(727) < 0.3), vao = lado ? dt : wt;
        const duas = telhado3d(vao, lado ? wt : dt, Math.min(0.16, 0.07 + vao * 0.16), texT);
        if (lado) duas.rotation.y = Math.PI / 2;
        duas.position.set(cxt, base, czt); g.add(duas);
      } else if (formaT < 0.75) {
        const ang = 0.2 + sorte(442) * 0.06, comp = dt + 0.07, alto = Math.sin(ang) * comp;
        const tel = bloco(wt + 0.07, 0.018, comp, matTex(texT));
        tel.position.set(cxt, base + alto / 2 + 0.01, czt); tel.rotation.x = ang; g.add(tel);   // lado alto atrás (−z)
        g.add(pos(bloco(wt, alto, 0.02, matCor(corCasa)), cxt, base, czt - dt / 2 + 0.01));      // empena de trás fecha o vão
      } else {
        const tel = bloco(wt + 0.07, 0.018, dt + 0.07, matTex(texT));
        tel.position.set(cxt, base + 0.02, czt); tel.rotation.x = (sorte(442) < 0.5 ? 1 : -1) * 0.1; g.add(tel);
      }
      // tijolos e pedaços de madeira em cima da telha (para o vento não levar)
      if (sorte(443) < 0.5) for (let j = 0; j < 3; j++) g.add(pos(bloco(0.05, 0.025, 0.025, matCor('#9c5136')), cxt + (sorte(444 + j) - 0.5) * wt * 0.8, base + 0.035, czt + (sorte(447 + j) - 0.5) * dt * 0.7));
    } else {
      g.add(pos(bloco(wt + 0.026, 0.035, dt + 0.026, matTex('laje', corLaje)), cxt, base, czt));   // laje de cima passando da parede
      if (quarto) {
        const wq = wt * (0.42 + sorte(731) * 0.14), dq = dt * (0.36 + sorte(732) * 0.1);
        const qx = cxt + (sorte(733) - 0.5) * (wt - wq) * 0.7, qz = czt - dt * 0.2;
        const cruQ = sorte(734) < 0.55;
        g.add(pos(caixaFavela3d(wq, dq, matFachadaFavela(cruQ, cruQ ? TONS_TIJOLO[Math.floor(sorte(735) * TONS_TIJOLO.length)] : corCasa), matTex('laje', corLaje), [sorte(736) < 0.5 ? 1 : 0, 2, sorte(737) < 0.5 ? 1 : 3, 2]), qx, base + 0.035, qz));
        const tq = bloco(wq + 0.05, 0.014, dq + 0.05, matTex(sorte(738) < 0.3 ? 'zinco' : 'amianto'));
        tq.position.set(qx, base + 0.035 + ANDAR3D + 0.008, qz); tq.rotation.x = (sorte(739) < 0.5 ? 1 : -1) * 0.14; g.add(tq);
      }
      // mureta em volta da laje (terraço) e vasos de planta
      if (sorte(600) < 0.35) {
        const mm = matTex('laje', corLaje);
        for (const [mw, md, mx, mz] of [[wt, 0.018, 0, -dt / 2], [wt, 0.018, 0, dt / 2], [0.018, dt, -wt / 2, 0], [0.018, dt, wt / 2, 0]]) g.add(pos(bloco(mw, 0.06, md, mm), cxt + mx, base + 0.035, czt + mz));
      }
      if (sorte(601) < 0.35) for (let j = 0; j < 1 + Math.floor(sorte(602) * 3); j++) {
        const vx = cxt + (sorte(603 + j) - 0.5) * wt * 0.8, vz = czt + (sorte(607 + j) - 0.5) * dt * 0.8;
        g.add(pos(cilindro3d(0.022, 0.03, matCor('#a5532f'), 6), vx, base + 0.035, vz));
        const folha = new THREE.Mesh(new THREE.IcosahedronGeometry(0.04, 0), matCor(sorte(611 + j) < 0.5 ? '#3f7a33' : '#5a8f3a', { flatShading: true }));
        folha.position.set(vx, base + 0.09, vz); folha.castShadow = true; g.add(folha);
      }
      // (sessão 23, foto 10: de cima, cada laje tem 1 a 4 caixas d'água, uma por família/andar; ciclo 01: ~60% das lajes têm)
      const nCaixas = sorte(450) < 0.42 ? 0 : 1 + Math.floor(sorte(453) * Math.min(4, andares + 1) * (wt * dt > 0.25 ? 1 : 0.5));
      for (let j = 0; j < nCaixas; j++) {
        const ex = j % 2 ? 1 : -1, ez = quarto || j >= 2 ? 1 : -1;
        g.add(pos(caixaDaguaSorteada(sorte, 460 + j * 4, 0.95), cxt + ex * wt * (0.18 + sorte(451 + j) * 0.14), base + 0.035, czt + ez * dt * (0.15 + sorte(455 + j) * 0.15)));
      }
      if (o.nivel < NIVEIS_CASA.length - 1 && sorte(456) < 0.6) {
        for (const [fx, fz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const f = cilindro3d(0.006, 0.1, matCor('#5a4636'), 4); f.position.set(cxt + fx * wt * 0.44, base + 0.035, czt + fz * dt * 0.44); g.add(f);
        }
      }
      // (sessão 23, ciclo 13) a laje é o quintal da favela: churrasco com a família em pé, às vezes uma cadeira de plástico
      if (k === 0 && !quarto && o.nivel >= 2 && wt > 0.35 && dt > 0.35 && sorte(560) < 0.3) gentNaLaje3d(g, cxt, base + 0.035, czt, sorte);
      // (sessão 23) área coberta na laje: telha de amianto em pilaretes cobrindo metade da laje (área de serviço)
      if (wt > 0.3 && dt > 0.3 && sorte(540) < 0.28) {
        const lado = sorte(541) < 0.5 ? -1 : 1, ac = 0.13;
        for (const [fx, fz] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) {
          g.add(pos(bloco(0.014, ac, 0.014, matTex('laje', corLaje)), cxt + fx * (wt / 2 - 0.02), base + 0.035, czt + lado * (fz ? dt / 2 - 0.02 : 0)));
        }
        const tl = bloco(wt + 0.04, 0.012, dt / 2 + 0.05, matTex(sorte(542) < 0.25 ? 'zinco' : 'amianto'));
        tl.position.set(cxt, base + 0.035 + ac, czt + lado * dt / 4); tl.rotation.x = lado * 0.12; g.add(tl);
      }
      // roupa no varal da laje (cor da torcida da casa)
      if (sorte(457) < (clube ? 0.5 : 0.3)) {
        // varal: fio + roupas (com time, as camisas são do time da casa)
        g.add(pos(bloco(wt * 0.75, 0.003, 0.003, matCor('#3a3a3a')), cxt, base + 0.11, czt - dt * 0.2));
        for (let j = 0; j < 4; j++) {
          const corR = clube ? clube.cores[j % clube.cores.length] : ['#c62828', '#f1efe9', '#2e7d32', '#1e5bb8', '#f2c94c'][Math.floor(sorte(458 + j) * 5)];
          g.add(pos(bloco(0.045, 0.05, 0.004, matCor(corR)), cxt - wt * 0.3 + j * wt * 0.2, base + 0.06, czt - dt * 0.2));
        }
      }
    }
    // (sessão 23) escada externa de concreto subindo pela frente até o 1º andar (casa dividida: cada andar uma família)
    if (andares >= 2 && w > 0.34 && sorte(550) < 0.22) {
      const nD = 6, alto = ANDAR3D, pis = Math.min(0.045, (w - 0.08) / nD), mt = matTex('laje', corLaje);   // mesmo material da laje: não pesa
      const zF = cz + d / 2 + 0.035, x0 = cx - w / 2 + 0.03;
      for (let j = 0; j < nD; j++) g.add(pos(bloco(pis, alto * (j + 1) / nD, 0.06, mt), x0 + pis * (j + 0.5), 0, zF));
      g.add(pos(bloco(0.09, 0.02, 0.07, mt), x0 + pis * nD + 0.045, alto - 0.02, zF));                     // patamar na porta de cima
      const cor = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(pis * nD, alto), 0.006, 0.006), matCor('#3a3a3a'));
      cor.position.set(x0 + pis * nD / 2, alto / 2 + 0.07, zF + 0.03); cor.rotation.z = Math.atan2(alto, pis * nD); g.add(cor);
    }
    // (sessão 23, ciclo 16) PUXADINHO EM BALANÇO sobre o beco: do 2º andar para cima, a casa avança por cima da escadaria
    // vizinha (só beco: nunca sobre a rua nem sobre outra casa), apoiada em mãos-francesas de concreto. O beco fica coberto
    // e escuro embaixo, como nas vielas da Rocinha.
    if (k === 0 && andares >= 2 && t) {
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const v = tileEm(t.x + dx, t.y + dz);
        if (!v || !v.obra || v.obra.tipo !== 'escadaria' || sorte(700 + dx * 3 + dz) > 0.35) continue;
        const prof = 0.1 + sorte(705 + dx + dz) * 0.06, larg = (dx ? d : w) * (0.55 + sorte(708) * 0.3);
        const ex = dx ? cx + dx * (w / 2 + prof / 2) : cx + (sorte(709) - 0.5) * (w - larg);
        const ez = dz ? cz + dz * (d / 2 + prof / 2) : cz + (sorte(709) - 0.5) * (d - larg);
        const de = 1 + Math.floor(sorte(710) * Math.min(2, andares - 1));
        const linhaB = sorte(711) < 0.5 ? 0 : 1;
        for (let i = de; i < andares; i++) {
          const pw = dx ? prof : larg, pd = dx ? larg : prof;
          g.add(pos(caixaFavela3d(pw, pd, matFachadaFavela(acab === 'tijolo' || (topoCru && i === andares - 1), acab === 'tijolo' ? corCasa : corCasa), matTex('laje', corLaje), [linhaB, 2, linhaB, 2]), ex, i * ANDAR3D, ez));
        }
        // laje embaixo do balanço + 2 mãos-francesas
        g.add(pos(bloco(dx ? prof : larg, 0.025, dx ? larg : prof, matTex('laje', corLaje)), ex, de * ANDAR3D - 0.025, ez));
        for (const s2 of [-1, 1]) {
          const mf = new THREE.Mesh(new THREE.BoxGeometry(0.018, prof * 1.3, 0.018), matTex('laje', corLaje));
          mf.position.set(dx ? cx + dx * (w / 2 + prof * 0.45) : ex + s2 * larg * 0.4, de * ANDAR3D - 0.07, dz ? cz + dz * (d / 2 + prof * 0.45) : ez + s2 * larg * 0.4);
          if (dx) { mf.position.z = ez + s2 * larg * 0.4; mf.rotation.z = dx * 0.75; } else mf.rotation.x = -dz * 0.75;
          mf.castShadow = true;
          g.add(mf);
        }
        break;   // um balanço por casa basta
      }
    }
    // gira a casinha inteira um pouquinho em volta do centro dela (nenhuma casa da favela é alinhada com a outra)
    const giro = (sorte(530) - 0.5) * 0.08, cg = Math.cos(giro), sg = Math.sin(giro);
    for (let i = n0; i < g.children.length; i++) {
      const c = g.children[i], dx = c.position.x - cx, dz = c.position.z - cz;
      c.position.x = cx + dx * cg + dz * sg; c.position.z = cz - dx * sg + dz * cg;
      c.rotation.y += giro;
    }
  });
  if (rnd(o.var, 70) > 0.6) { // antena parabólica
    const a = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 4, 0, Math.PI * 2, 0, 1.2), matCor('#d4d4d0')); a.position.set(0.25, topoPrincipal + 0.1, -0.2); a.rotation.x = -0.9; g.add(a);
  }
  return g;
}

const CORES_PREDIO = ['#e8e2d6', '#e6cfb0', '#d9b48f', '#cfd8d6', '#e3c9a0', '#c9b8a8', '#d4a98a', '#e6dccb', '#bfc9c4', '#e0b98c',
  // (ciclo 04) tons desbotados do subúrbio gasta do tempo: salmão queimado, verde-água gasto, cinza esverdeado
  '#dcbfae', '#b9cbc4', '#c2c0b4'];
// (ciclo 04) topo do prédio: cada um diferente. Parte das lajes leva manta asfáltica escura, a casa de máquinas muda de
// tamanho e de canto, e alguns têm um telhadinho (fibrocimento ou telha) sobre metade do topo. Só material partilhado.
function topoDePredio3d(sem, w, d) {
  const g = new THREE.Group(), r = k => rnd(sem, k);
  if (r(1) < 0.5) {
    const mw = w * (0.45 + r(2) * 0.5), md = d * (0.45 + r(3) * 0.5);
    g.add(pos(bloco(mw, 0.014, md, matTex('laje', '#3f3d3a')), (r(4) - 0.5) * (w - mw), 0.007, (r(5) - 0.5) * (d - md)));
  }
  const t = r(6);
  if (t < 0.28) {
    const mw = w * 0.62, md2 = d * 0.62, tel = telhado3d(mw, md2, 0.05 + r(12) * 0.04, t < 0.1 ? 'telha' : 'amianto');
    tel.position.set((r(13) - 0.5) * (w - mw), 0.03, (r(14) - 0.5) * (d - md2)); g.add(tel);
  }
  const cw = 0.16 + r(7) * 0.12, cd = 0.14 + r(8) * 0.1, ch = 0.08 + r(9) * 0.12;
  g.add(pos(caixa3d(cw, ch, cd, matFachada('reboco', '#d6d1c6'), matTex('laje')), (r(10) - 0.5) * (w - cw), 0.001, (r(11) - 0.5) * (d - cd)));
  return g;
}
// (sessão 23, fotos de Valqueire, Inhaúma, Irajá e Vicente de Carvalho — catálogo) muro do subúrbio pintado de cor desbotada
// (verde-água, azul, amarelo, rosa, cinza), com mofo e barro embaixo e pichação; o lado da casa que dá para a rua
const CORES_MURO_SUB = ['#8fbcb0', '#7fa7c9', '#d9c27a', '#d7a7a0', '#b9b5aa', '#e3dccb', '#a9c48f', '#c9b9d6'];
// para que lado fica a rua (a casa vira a frente para ela): ângulo para girar o modelo, que olha para +z
function giroParaRua3d(t) {
  for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const v = quadradoEm(t.x + dx, t.y + dy);
    if (v && v.tipo === 'rua') return Math.atan2(dx, dy);
  }
  return 0;
}
// caixa/plano com a textura REPETIDA a cada 'passo' de largura (grade, cerâmica): sem esticar o desenho
function caixaRep3d(w, h, d, mat, passo) {
  const geo = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
  const uv = geo.attributes.uv;
  for (let f = 0; f < 6; f++) { const lu = f < 2 ? d : w; for (let i = 0; i < 4; i++) uv.setX(f * 4 + i, uv.getX(f * 4 + i) * lu / passo); }
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function planoRep3d(w, h, mat, passo) {
  const geo = new THREE.PlaneGeometry(w, h);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / passo);
  return new THREE.Mesh(geo, mat);
}
// grade de varanda (textura de barras com fundo transparente) na cor pedida, vista dos dois lados
function matGrade3d(cor) {
  return material3d('grade_' + cor, () => new THREE.MeshStandardMaterial({ map: g3.tex.gradeVaranda, color: cor, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }));
}
// ---------- CONDOMÍNIO DE BLOCOS (pedido do dono: "o condomínio fechado com mais de um bloco no estilo MRV, típico do subúrbio
// pós-2018") — fotos dos condomínios novos do Rio no site da própria construtora (só para observar; catálogo) ----------
// 1 em cada 4 quarteirões vira condomínio: todas as casas de nível 3 e 4 dele usam este modelo, e o muro só aparece na
// divisa com o que NÃO é condomínio (os lotes de dentro se juntam). Bloco de 5 andares sem elevador; em 40% dos
// condomínios o nível 4 vira torre de 8 andares. No jogo nunca aparece o nome da construtora (regra de sátira).
// ---------- PRÉDIO DA ORLA (sessão 23, pedido do dono: "a quadra da orla é sempre mais valorizada… já não é subúrbio") ----------
// Fotos (catálogo): Av. Atlântica, Copacabana (Edifício Ypiranga, prédios art déco de quina arredondada, hotéis).
// Observado: prédios COLADOS uns nos outros formando um paredão de frente para o mar; fachada clara (branco, creme, bege,
// verde-água e salmão desbotados); fita de janelas largas de alumínio; ar-condicionado de caixa; varandas corridas com
// peitoril de alvenaria ou vidro; art déco com a QUINA ARREDONDADA em varandas curvas empilhadas; térreo mais alto, recuado,
// com pilotis, portaria de vidro e às vezes restaurante de toldo; platibanda e casa de máquinas no telhado.
const CORES_ORLA = ['#f3f0e8', '#ece4d3', '#e9e2d5', '#dde6e3', '#cfe5dc', '#f1e2c9', '#ead8cc', '#d9dfe4', '#f4f4f1'];
function predioDaOrla3d(g, t, o, nivel) {
  const sorte = k => rnd(o.var, k);
  const cor = CORES_ORLA[Math.floor(sorte(120) * CORES_ORLA.length)];
  const and = nivel === 2 ? 4 : nivel === 3 ? 7 + Math.floor(sorte(121) * 3) : 11 + Math.floor(sorte(122) * 4);
  const deco = nivel === 2 || (nivel === 3 && sorte(123) < 0.35);      // art déco: quina arredondada
  const vidro = nivel === 4 && sorte(124) < 0.12;                       // hotel de vidro azulado (foto dos hotéis da Atlântica)
  const W = 0.96, D = 0.84, zc = -0.06, zFrente = zc + D / 2;
  const AT = ANDAR3D * 1.25, H = ANDAR3D * (and - 1), topo = AT + H;
  const laje = matTex('laje'), mCor = matCor(cor);
  const mF = vidro ? matFachada('vidro', '#9db8cc', true, o.var) : matOrla3d(cor, o.var);
  // térreo recuado: portaria/loja de vidro atrás dos pilotis
  g.add(pos(caixa3d(W - 0.08, AT, D - 0.1, matTex('vidro', '#a7bccb'), laje), 0, 0, zc - 0.03));
  for (const x of [-0.44, -0.15, 0.15, 0.44]) g.add(pos(bloco(0.05, AT, 0.05, mCor), x, 0, zFrente - 0.04));
  g.add(pos(caixa3d(W, H, D, mF, laje), 0, AT, zc));
  // marquise sobre o térreo e, em 40%, o toldo do restaurante na calçada
  g.add(pos(bloco(W, 0.02, 0.1, laje), 0, AT - 0.02, zFrente + 0.03));
  if (sorte(125) < 0.4) g.add(toldoLoja3d(W * 0.8, ['#1e5bb8', '#c62828', '#2e7d32', '#e0a020', '#5a3a2a'][Math.floor(sorte(126) * 5)], AT - 0.03, zFrente + 0.06));
  if (deco) {
    // quina arredondada: varandas curvas empilhadas nos dois cantos da frente, com o friso de cada andar
    for (const lx of [-1, 1]) {
      if (!(sorte(127) < 0.5 || lx === 1)) continue;
      const r = 0.17, cx = lx * (W / 2 - r + 0.02), cz = zFrente - r + 0.1;
      const geo = new THREE.CylinderGeometry(r, r, H, 18, 1, true);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.1, uv.getY(i) * (and - 1));
      const cil = new THREE.Mesh(geo.translate(0, H / 2, 0), mF); cil.castShadow = true;
      g.add(pos(cil, cx, AT, cz));
      for (let i = 0; i <= and - 1; i++) g.add(pos(cilindro3d(r + 0.02, 0.015, mCor, 18), cx, AT + i * ANDAR3D - 0.008, cz));
    }
    for (let i = 1; i < and - 1; i++) g.add(pos(bloco(W, 0.014, 0.03, mCor), 0, AT + i * ANDAR3D - 0.007, zFrente + 0.012));
  } else if (sorte(128) < 0.7) {
    // varanda corrida em cada andar: laje em balanço + peitoril de alvenaria (da cor do prédio) ou de vidro
    const pvidro = nivel === 4 && sorte(129) < 0.5;
    const mP = pvidro ? material3d('vidroVarandaOrla', () => new THREE.MeshStandardMaterial({ color: '#8fb5b0', roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.55 })) : mCor;
    for (let i = 0; i < and - 1; i++) {
      const y = AT + i * ANDAR3D;
      g.add(pos(bloco(W - 0.04, 0.018, 0.09, laje), 0, y, zFrente + 0.045));
      g.add(pos(bloco(W - 0.04, 0.075, 0.012, mP), 0, y + 0.018, zFrente + 0.084));
    }
  }
  if (!vidro) arCondicionado3d(g, o.var, W, D, 2, and - 1, zc);
  // telhado: platibanda, casa de máquinas do elevador e a caixa d'água
  g.add(pos(bloco(W, 0.06, D, mCor), 0, topo, zc));
  if (nivel >= 3) g.add(pos(bloco(0.3, 0.17, 0.26, mCor), 0.12, topo, zc - 0.1));
  else g.add(pos(caixaDagua3d(1.3), -0.2, topo + 0.06, zc - 0.15));
  if (sorte(130) < 0.5) g.add(pos(cilindro3d(0.006, 0.3, matCor('#8a8a8a'), 4), -0.3, topo + 0.06, zc - 0.25));
}

const CORES_CONDO = [['#ecebe7', '#8e9194'], ['#e3e1dc', '#6f6a66'], ['#ead9d4', '#b58e80'], ['#e6dfd0', '#a08a6e'], ['#dfe3e2', '#7d8a80']];
function quarteiraoCondo3d(x, y) { return Math.abs(Math.floor(x / 4) * 7919 + Math.floor(y / 4) * 104729) + 11; }
// V3 lote 1 — ALTURA POR BAIRRO (Vila da Penha, Vicente de Carvalho): prédio alto só na beira das avenidas e do trem;
// no miolo do bairro a mesma casa é desenhada mais baixa. true = liga; false = volta ao desenho de antes.
const ALTURA_POR_BAIRRO = true;
// corredores onde prédios altos podem aparecer: avenidas, linha do trem e um prédio solto por quarteirão
function corredor3d(t) {
  return Math.abs(t.x - 15) <= 1 || Math.abs(t.y - 15) <= 1 ||
    (t.y >= 24 && t.y <= 27) ||
    rnd(quarteiraoCondo3d(t.x, t.y), 7) < 0.15;
}
function ehCondominio3d(q) {
  return !!(q && q.obra && q.obra.tipo === 'casa' && q.obra.nivel >= 3 && q.area !== 'favela' && noSuburbio(q) && !naOrla(q) && rnd(quarteiraoCondo3d(q.x, q.y), 3) < 0.25 && (!ALTURA_POR_BAIRRO || corredor3d(q)));
}
// a portaria fica no 1º lote do condomínio (menor x, depois menor y) que encosta numa rua
function portariaDoCondo3d(t) {
  const qx = Math.floor(t.x / 4) * 4, qy = Math.floor(t.y / 4) * 4;
  for (let x = qx; x < qx + 4; x++) for (let y = qy; y < qy + 4; y++) {
    const q = tileEm(x, y);
    if (ehCondominio3d(q) && [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([dx, dy]) => { const v = quadradoEm(x + dx, y + dy); return v && v.tipo === 'rua'; })) return q === t;
  }
  return false;
}
function vizinhosCondo3d(t) {
  return [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([dx, dy]) => ehCondominio3d(tileEm(t.x + dx, t.y + dy)) ? 1 : 0).join('') + (portariaDoCondo3d(t) ? 'P' : '') + (lazerDoCondo3d(t) ? 'L' : '');
}
// lote do condomínio que não encosta em rua nenhuma (o meio do quarteirão) = área de lazer, sem prédio (só visual: os
// moradores desse lote continuam contando para o jogo)
function lazerDoCondo3d(t) {
  return ![[0, 1], [1, 0], [0, -1], [-1, 0]].some(([dx, dy]) => { const v = quadradoEm(t.x + dx, t.y + dy); return v && v.tipo === 'rua'; });
}
// ÁREA DE LAZER: piscina de azulejo azul com borda de pedra, deck com espreguiçadeiras e guarda-sol, parquinho, quiosque com
// churrasqueira (telhado de telha), grama e palmeiras. Tudo dentro do lote (x e z de −0,45 a 0,45).
function areaDeLazer3d(g, sem, corM) {
  const r = k => rnd(sem, k);
  g.add(pos(bloco(0.94, 0.006, 0.94, matCor('#7fa65a', { roughness: 1 })), 0, 0, 0));                 // grama
  g.add(pos(bloco(0.56, 0.012, 0.42, matTex('laje', '#d8d2c2')), -0.12, 0, 0.12));                    // deck de pedra
  g.add(pos(bloco(0.4, 0.016, 0.24, matCor('#e9e5da')), -0.12, 0, 0.12));                              // borda da piscina
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.2), material3d('piscina', () => new THREE.MeshStandardMaterial({ map: g3.tex.piscina, roughness: 0.12, metalness: 0.15 })));
  agua.rotation.x = -Math.PI / 2; agua.position.set(-0.12, 0.017, 0.12); agua.receiveShadow = true; g.add(agua);
  // espreguiçadeiras brancas e guarda-sol na beira
  for (let k = 0; k < 4; k++) {
    const x = -0.28 + k * 0.1, ch = bloco(0.035, 0.012, 0.08, matCor('#f4f2ec'));
    ch.position.set(x, 0.02, 0.3); ch.rotation.x = -0.12; g.add(ch);
  }
  for (const x of [-0.33, 0.07]) {
    g.add(pos(cilindro3d(0.004, 0.12, matCor('#8a8a8a'), 4), x, 0.012, 0.36));
    const gs = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.03, 8), matCor(['#f2c94c', '#e53935', '#1e88e5'][(sem + (x > 0 ? 1 : 0)) % 3]));
    gs.position.set(x, 0.145, 0.36); gs.castShadow = true; g.add(gs);
  }
  // parquinho: piso emborrachado, escorrega e balanço coloridos
  g.add(pos(bloco(0.28, 0.008, 0.26, matCor('#c0533a', { roughness: 1 })), 0.27, 0, 0.24));
  g.add(pos(bloco(0.05, 0.1, 0.05, matCor('#1e88e5')), 0.22, 0.008, 0.2));
  const esc = bloco(0.035, 0.008, 0.14, matCor('#f2c94c')); esc.position.set(0.22, 0.04, 0.28); esc.rotation.x = 0.6; g.add(esc);
  for (const x of [0.3, 0.38]) g.add(pos(bloco(0.008, 0.1, 0.008, matCor('#e53935')), x, 0.008, 0.3));
  g.add(pos(bloco(0.09, 0.008, 0.008, matCor('#e53935')), 0.34, 0.105, 0.3));
  // quiosque com churrasqueira: piso, 4 colunas, telhado de telha e a churrasqueira de tijolo
  const xq = 0.24, zq = -0.24;
  g.add(pos(bloco(0.3, 0.015, 0.26, matTex('laje', '#cfc8b8')), xq, 0, zq));
  for (const [dx, dz] of [[-0.13, -0.11], [0.13, -0.11], [-0.13, 0.11], [0.13, 0.11]]) g.add(pos(bloco(0.018, 0.17, 0.018, matCor('#efe9dc')), xq + dx, 0.015, zq + dz));
  g.add(pos(telhado3d(0.3, 0.26, 0.07), xq, 0.185, zq));
  g.add(pos(bloco(0.08, 0.1, 0.05, matTex('tijoloCego')), xq + 0.08, 0.015, zq - 0.08));
  g.add(pos(bloco(0.14, 0.04, 0.08, matCor('#f4f2ec')), xq - 0.04, 0.015, zq + 0.02));               // mesa
  // salão de festas pequeno no fundo, na cor da moldura do condomínio
  g.add(pos(caixa3d(0.3, 0.2, 0.18, matFachada('reboco', corM), matTex('laje')), -0.24, 0, -0.32));
  // palmeiras e árvores em volta
  g.add(pos(arvore3d(sem * 5 + 2, 0.75), -0.4, 0, -0.05));
  if (r(95) < 0.7) g.add(pos(arvore3d(sem * 5 + 7, 0.65), 0.05, 0, -0.38));
}
// ---------- BOTECO DE ESQUINA (pedido do dono) ----------
// Na esquina do subúrbio, metade das casas de nível 1 e 2 vira o boteco: o térreo inteiro aberto para as DUAS ruas, com
// letreiro pintado, toldo, engradados na porta e as mesas de plástico na calçada (montarVidaDoSuburbio3d). Só visual.
const NOMES_BOTECO = ['BAR DO ZÉ', 'BAR E MERCEARIA ESTRELA', 'BAR DO PORTUGA', 'BOTEQUIM SAUDADE', 'BAR DA ESQUINA', 'BAR LUSITANO', 'BAR DO NEGUINHO', 'BAR SÃO JORGE'];
function ruasDoLote3d(t) {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const v = quadradoEm(t.x + dx, t.y + dy); return v && v.tipo === 'rua' && !v.trilho; });
}
function ehBotecoDeEsquina3d(t) {
  const o = t && t.obra;
  if (!o || o.tipo !== 'casa' || o.nivel > 2 || t.area === 'favela' || !noSuburbio(t) || rnd(o.var, 86) >= 0.5) return false;
  if (naOrla(t) && o.nivel >= 2) return false;   // na orla o nível 2 já é prédio
  const r = ruasDoLote3d(t);
  return r.some(([ax, ay]) => r.some(([bx, by]) => ax * bx + ay * by === 0 && (ax !== bx || ay !== by)));   // 2 ruas que se cruzam
}
function botecoDeEsquina3d(ext, t, o, nivel) {
  const cor = CORES_PINTURA[o.var % CORES_PINTURA.length], h1 = ANDAR3D * 1.1, W = 0.96;
  const ruas = ruasDoLote3d(t), daRua = (dx, dy) => ruas.some(([a, b]) => a === dx && b === dy);
  const mBar = matTex('botequim'), mRebo = matFachada('reboco', cor, true, o.var);
  const terreo = caixa3d(W, h1, W, mRebo, matTex('laje'));
  terreo.material = [daRua(1, 0) ? mBar : mRebo, daRua(-1, 0) ? mBar : mRebo, terreo.material[2], terreo.material[3], daRua(0, 1) ? mBar : mRebo, daRua(0, -1) ? mBar : mRebo];
  ext.add(terreo);
  let topo = h1;
  if (nivel === 2) { ext.add(pos(caixa3d(W, ANDAR3D, W, matFachada('reboco', cor, true, o.var + 1), matTex('laje')), 0, h1, 0)); topo += ANDAR3D; }
  ext.add(pos(bloco(W + 0.02, 0.04, W + 0.02, matTex('laje', CORES_LAJE[o.var % CORES_LAJE.length])), 0, topo, 0));
  ext.add(pos(caixaDagua3d(1.2), -0.25, topo + 0.04, -0.25));
  const nome = NOMES_BOTECO[Math.floor(rnd(o.var, 87) * NOMES_BOTECO.length)];
  const [fundo, letra] = [['#f4f1ea', '#b71c1c'], ['#1f6b3a', '#ffffff'], ['#f2c94c', '#1a1a1a'], ['#1e4f9c', '#ffffff']][Math.floor(rnd(o.var, 88) * 4)];
  const corToldo = ['#1e5bb8', '#2e7d32', '#c62828', '#f2a33a'][Math.floor(rnd(o.var, 89) * 4)];
  for (const [dx, dy] of ruas) {
    const f = new THREE.Group();
    f.rotation.y = Math.atan2(dx, dy);
    const pl = placa3d(nome, fundo, letra, 0.82); pl.scale.y = 0.7; pl.position.set(0, h1 - 0.05, W / 2 + 0.006); f.add(pl);
    f.add(toldoLoja3d(0.86, corToldo, h1 - 0.09, W / 2));
    // engradados de cerveja empilhados e o freezer na porta
    for (let k = 0; k < 3; k++) f.add(pos(bloco(0.06, 0.035, 0.045, matCor(k % 2 ? '#f2c94c' : '#c62828')), 0.4, k * 0.036, W / 2 + 0.03));
    f.add(pos(bloco(0.08, 0.1, 0.05, matCor('#e8e8e4')), -0.42, 0, W / 2 + 0.03));
    ext.add(f);
  }
}
function casaSuburbio3d(t, o) {
  const externo = new THREE.Group();
  const g = new THREE.Group();
  externo.add(g);
  g.rotation.y = giroParaRua3d(t);
  let nivel = Math.min(4, Math.max(1, o.nivel));
  // ORLA: do nível 2 para cima é prédio de frente para o mar; o nível 1 (casarão) usa o sobrado do subúrbio
  if (ehOrlaNobre3d(t)) { if (nivel >= 2) predioNobre3d(g, t, o, nivel); else casaraoNobre3d(g, t, o); pintarPorVertice3d(g); return externo; }   // js/comercio3d.js
  if (naOrla(t)) { if (nivel >= 2) { predioDaOrla3d(g, t, o, nivel); return externo; } nivel = 2; }
  const antigo = sobradoAntigo3d(t, o);   // sobrado antigo de Madureira (js/marcos3d.js)
  if (antigo) { desenharSobrado3d(g, antigo, o); return externo; }
  const cor = CORES_PINTURA[o.var % CORES_PINTURA.length];
  const sorte = k => rnd(o.var, k);
  const mTelha = TELHA_CERAMICA ? matTelha3d(o.var) : null;   // lote 2: telha de cerâmica com 4 tons
  // altura por bairro: só no desenho; o.nivel não muda
  if (ALTURA_POR_BAIRRO && !corredor3d(t) && !ehCondominio3d(t)) { if (nivel === 4) nivel = 3; else if (nivel === 3 && sorte(76) < 0.5) nivel = 2; }
  // (sessão 23, ciclo das casas — fotos de Vila da Penha, Irajá, Valqueire e Vicente de Carvalho, catálogo)
  // O que mudou: antes cada casa era uma caixa SOLTA no meio do lote com muro em volta (cara de subúrbio americano).
  // Nas fotos as casas são COLADAS nas divisas, a fachada fica perto da calçada (recuo curto com muro baixo e portão),
  // e a rua vira uma fachada contínua de alturas e cores diferentes.
  const W = 0.96;          // largura da casa: de divisa a divisa
  const zF = 0.3;          // onde fica a frente da casa (o recuo vai até a calçada, em 0,5)
  // metade dos muros recém-pintados (sem pichação): antes quase todo muro tinha os mesmos pixos e repetia demais
  const texMuro = 'muroSub' + (sorte(85) < 0.5 ? 3 : (Math.floor(sorte(84) * 3) || ''));
  const corMuro = matTex(texMuro, CORES_MURO_SUB[Math.floor(sorte(81) * CORES_MURO_SUB.length)]);
  const metal = matTex('metal', '#6d7378');
  // frente do lote: muro baixo pintado e pichado, portão de garagem de ferro e os murinhos laterais do recuo
  const frenteDoLote = alt => {
    g.add(pos(bloco(0.36, alt, 0.03, corMuro), -0.3, 0, 0.475));
    g.add(pos(bloco(0.3, Math.max(alt, 0.13), 0.02, metal), 0.15, 0, 0.475));
    g.add(pos(bloco(0.12, alt, 0.03, corMuro), 0.42, 0, 0.475));
    for (const x of [-0.475, 0.475]) g.add(pos(bloco(0.025, alt, 0.5 - zF, corMuro), x, 0, (zF + 0.49) / 2));
  };
  // um bloco de andar(es) com fachada; x deslocado quando o andar de cima é menor
  const corpo = (w, d, x, y, zc, mat, topo, andares) => g.add(pos(caixa3d(w, ANDAR3D * (andares || 1), d, mat, topo || matTex('laje')), x, y, zc));
  // toldinho de metal sobre parte das janelas da frente (foto i2, Irajá). As janelas da textura ficam nestas posições
  // (2 por repetição de 0,5): as frações abaixo são medidas a partir da quina esquerda da fachada
  const JANELAS = [0.119, 0.365, 0.619, 0.865];
  const matToldinho = matCor('#4f5a5e', { roughness: 0.5 });
  const toldinhos = (w, x0, y, zFace, sem) => {
    for (const p of JANELAS) {
      if (p > w - 0.06 || rnd(sem, 300 + Math.round(p * 100)) > 0.45) continue;
      const td = bloco(0.12, 0.006, 0.05, matToldinho);
      td.position.set(x0 - w / 2 + p, y + 0.225, zFace + 0.02); td.rotation.x = 0.35;
      g.add(td);
    }
  };
  // varanda na frente: laje fina em balanço + parapeito de GRADE (barras, fundo transparente) ou de CERÂMICA
  const varanda = (w, x0, y, zFace, prof, tipo, corGrade) => {
    g.add(pos(bloco(w, 0.025, prof, matTex('laje')), x0, y, zFace + prof / 2));
    const alt = 0.075, y0 = y + 0.025;
    if (tipo === 'ceramica') {
      g.add(pos(caixaRep3d(w, alt, 0.02, matTex('ceramicaVaranda'), 0.12), x0, y0, zFace + prof - 0.01));
      return;
    }
    const m = matGrade3d(corGrade || '#f4f4f0');
    const frente = planoRep3d(w, alt, m, 0.12); frente.position.set(x0, y0 + alt / 2, zFace + prof); g.add(frente);
    for (const lx of [-1, 1]) { const lado = planoRep3d(prof, alt, m, 0.12); lado.rotation.y = Math.PI / 2; lado.position.set(x0 + lx * (w / 2 - 0.004), y0 + alt / 2, zFace + prof / 2); g.add(lado); }
  };
  // muro em volta do lote inteiro com portão (prédio e conjunto: estes têm recuo e garagem)
  const muroEmVolta = alt => {
    for (const [w, d, x, z] of [[0.96, 0.03, 0, -0.47], [0.03, 0.96, -0.47, 0], [0.03, 0.96, 0.47, 0], [0.34, 0.03, -0.31, 0.47], [0.34, 0.03, 0.31, 0.47]]) g.add(pos(bloco(w, alt, d, corMuro), x, 0, z));
    g.add(pos(bloco(0.26, Math.max(alt, 0.12), 0.02, metal), 0.12, 0, 0.47));
  };
  // caixa d'água em cima da laje (a maioria das casas do subúrbio tem; cor e tamanho variam — ciclo 01)
  const laje = (w, d, x, y, zc, semente) => {
    g.add(pos(bloco(w + 0.02, 0.035, d + 0.02, matTex('laje', CORES_LAJE[o.var % CORES_LAJE.length])), x, y, zc));
    if (semente) g.add(pos(caixaDaguaSorteada(sorte, semente, 1.15), x + w * 0.28, y + 0.035, zc - d * 0.28));
  };

  // casa antiga de PLATIBANDA colada na calçada (Inhaúma, Valqueire): só na casa simples
  const platibanda = nivel === 1 && sorte(80) < 0.4;
  const condo = ehCondominio3d(t);
  if (ehBotecoDeEsquina3d(t)) { botecoDeEsquina3d(externo, t, o, nivel); return externo; }
  // Algumas casas e prédios dos corredores usam modelos feitos no Blender (js/modelos-glb.js).
  const glb = !condo && typeof usaCasaGlb3d === 'function' ? usaCasaGlb3d(t, o) : null;
  const casaB = glb && casaGlb3d(glb);
  if (casaB) { g.add(casaB); return externo; }
  if (condo) {
    // ===== CONDOMÍNIO (fotos: Encantos da Zona Norte, Ritmo de Pilares, Primor Carioca, Bosque das Amendoeiras, Rio Mar) =====
    // Observado: blocos de parede lisa clara com FAIXAS VERTICAIS mais escuras emoldurando colunas de janelas, janelas
    // pequenas em grade, sem varanda (nos blocos baixos), platibanda reta escondendo a caixa d'água; estacionamento de piso
    // de concregrama na frente; muro baixo de bloco de concreto com pilares e GRADIL de ferro em cima; portaria com o nome.
    const [corP, corM] = CORES_CONDO[Math.floor(rnd(quarteiraoCondo3d(t.x, t.y), 4) * CORES_CONDO.length)];
    // só alguns condomínios são de TORRES (8 andares, com elevador); a maioria é de blocos de 5 andares sem elevador.
    // (decisão artística: na cidade do teste, torre em todo nível 4 virava uma "floresta de torres" tapando o morro)
    const torre = nivel === 4 && rnd(quarteiraoCondo3d(t.x, t.y), 5) < 0.4, and = torre ? 8 : 5;
    const w = torre ? 0.6 : 0.82, d = torre ? 0.6 : 0.44, zc = torre ? -0.08 : -0.14, h = ANDAR3D * and;
    // (pedido do dono) o lote do MEIO do quarteirão (sem rua do lado) não tem prédio: na vida real ali fica a ÁREA DE LAZER
    // do condomínio — piscina, deck com espreguiçadeiras, parquinho, churrasqueira coberta, grama e palmeiras
    // (fotos de divulgação: piscinas do Encantos da Zona Norte e do Reserva Redentor, catálogo)
    const lazer = lazerDoCondo3d(t);
    if (lazer) {
      areaDeLazer3d(g, o.var, corM);
    } else {
      const mP = matCondo3d(corP, o.var), mM = matCondo3d(corM, o.var + 1);
      g.add(pos(caixa3d(w, h, d, mP, matTex('laje')), 0, 0, zc));
      // faixas verticais (molduras) mais escuras: uma coluna de janelas pintada da cor escura, saindo 1 cm da parede,
      // na frente e atrás; e as quinas do bloco também escuras (como nas fotos)
      for (const zf of [zc + d / 2 + 0.008, zc - d / 2 - 0.008]) {
        for (const cx of torre ? [-0.006] : [-0.256, 0.244]) g.add(pos(caixa3d(0.25, h + 0.03, 0.016, mM, matTex('laje')), cx, 0, zf));
      }
      for (const lx of [-1, 1]) g.add(pos(caixa3d(0.016, h + 0.03, d * 0.5, mM, matTex('laje')), lx * (w / 2 + 0.008), 0, zc));
      // platibanda reta + casa de máquinas / reservatório no meio do telhado
      g.add(pos(bloco(w + 0.02, 0.05, d + 0.02, matCor(corP)), 0, h, zc));
      g.add(pos(bloco(w - 0.04, 0.012, d - 0.04, matTex('laje')), 0, h + 0.03, zc));
      g.add(pos(caixa3d(torre ? 0.26 : 0.2, 0.14, 0.18, matCor(corM), matTex('laje')), 0, h + 0.04, zc));
      // térreo: portinha de vidro do hall de cada bloco e a marquise
      g.add(pos(bloco(0.12, 0.17, 0.012, matTex('vidro')), 0, 0, zc + d / 2 + 0.018));
      g.add(pos(bloco(0.2, 0.012, 0.08, matCor(corM)), 0, 0.2, zc + d / 2 + 0.04));
      // estacionamento na frente: concregrama, vagas e 1–2 carros
      const zE0 = zc + d / 2 + 0.02, zE1 = 0.46, zEc = (zE0 + zE1) / 2;
      g.add(pos(bloco(0.92, 0.008, zE1 - zE0, matTex('laje', '#a7a99a')), 0, 0, zEc));
      for (let k = -2; k <= 2; k++) g.add(pos(bloco(0.008, 0.01, zE1 - zE0 - 0.04, matCor('#f2f2ee')), k * 0.18, 0, zEc));
      const coresC = ['#c62828', '#f1efe9', '#2b2b2b', '#9e9e9e', '#1e5bb8', '#e0e0e0'];
      for (let k = 0; k < 2; k++) if (sorte(90 + k) < 0.7) {
        const c = carro3d(coresC[Math.floor(sorte(92 + k) * coresC.length)]); c.rotation.y = Math.PI / 2;
        c.position.set(-0.27 + k * 0.36, 0.008, zEc); g.add(c);
      }
      // palmeirinha e grama no canto (o paisagismo das fotos)
      if (sorte(94) < 0.5) g.add(pos(arvore3d(o.var * 3 + 1, 0.6), 0.4, 0, zE1 - 0.05));
    }
    // MURO na divisa com o que não é condomínio (em coordenadas do mundo: o grupo externo não gira)
    const mBloco = matTex('laje', '#c9c6bd'), mGr = matGrade3d('#3a3a3a');
    [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([dx, dy]) => {
      if (ehCondominio3d(tileEm(t.x + dx, t.y + dy))) return;
      const ao = dx !== 0, L = 0.98, px = dx * 0.48, pz = dy * 0.48;
      externo.add(pos(bloco(ao ? 0.03 : L, 0.07, ao ? L : 0.03, mBloco), px, 0, pz));
      const grade = planoRep3d(L, 0.09, mGr, 0.12); grade.position.set(px, 0.115, pz); if (ao) grade.rotation.y = Math.PI / 2; externo.add(grade);
      for (let k = 0; k <= 4; k++) { const f = -L / 2 + (k * L) / 4; externo.add(pos(bloco(0.04, 0.17, 0.04, mBloco), ao ? px : f, 0, ao ? f : pz)); }
    });
    // PORTARIA (guarita com o nome do condomínio e o portão de carro) num lote só, de frente para a rua
    if (portariaDoCondo3d(t)) {
      const nomes = ['RESIDENCIAL PARQUE CARIOCA', 'ENCANTOS DO SUBÚRBIO', 'RITMO DA PENHA', 'RESERVA DO IRAJÁ', 'VIVER VALQUEIRE'];
      g.add(pos(caixa3d(0.2, 0.2, 0.14, matTex('vidro'), matCor(corM)), 0.32, 0, 0.4));
      g.add(pos(bloco(0.26, 0.03, 0.2, matCor(corM)), 0.32, 0.2, 0.4));
      const pl = placa3d(nomes[Math.floor(rnd(quarteiraoCondo3d(t.x, t.y), 5) * nomes.length)], corM, '#ffffff', 0.34);
      pl.scale.y = 0.6; pl.position.set(-0.15, 0.16, 0.495); g.add(pl);
    }
  } else if (platibanda) {
    // corpo da casa colado na frente, telhado de telha escondido atrás da platibanda (fachada reta mais alta que o telhado)
    const corP = CORES_MURO_SUB[Math.floor(sorte(82) * CORES_MURO_SUB.length)];
    const hC = ANDAR3D * 1.1;
    g.add(pos(caixa3d(W, hC, 0.6, matFachada('reboco', corP, true, o.var), matTex('laje', '#b7b1a6')), 0, 0, 0.17));
    g.add(pos(telhado3d(0.9, 0.56, 0.12, mTelha), 0, hC, 0.15));
    g.add(pos(bloco(W + 0.01, 0.11, 0.03, matTex(texMuro, corP)), 0, hC, 0.455));                    // a platibanda
    g.add(pos(bloco(W + 0.02, 0.018, 0.045, matCor('#efe9dc')), 0, hC + 0.11, 0.455));                // cimalha (friso de cima)
    if (sorte(83) < 0.5) g.add(pos(bloco(0.3, 0.02, 0.14, matCor('#5b6366', { roughness: 0.6 })), -0.2, ANDAR3D * 0.85, 0.53)); // marquise sobre a porta
    toldinhos(W, 0, 0, 0.47, o.var);
  } else if (nivel === 1) {
    frenteDoLote(0.1);
    const d = 0.62, zc = zF - d / 2, tipo = sorte(52);
    corpo(W, d, 0, 0, zc, matFachada('reboco', cor, true, o.var), matTex('laje', '#b7b1a6'));
    toldinhos(W, 0, 0, zF, o.var);
    if (tipo < 0.35) {
      // CASA DE VILA com ALPENDRE: telhado de 4 águas e a varandinha coberta na frente, em 2 colunas brancas
      g.add(pos(telhado4Aguas3d(W, d, 0.16, mTelha), 0, ANDAR3D, zc));
      const xa = -W * 0.18, la = W * 0.58;
      const alp = bloco(la, 0.02, 0.15, mTelha || matTex('telha')); alp.position.set(xa, ANDAR3D * 0.8, zF + 0.07); alp.rotation.x = 0.28; g.add(alp);
      for (const x of [xa - la / 2 + 0.02, xa + la / 2 - 0.02]) g.add(pos(bloco(0.025, ANDAR3D * 0.78, 0.025, matCor('#efe9dc')), x, 0, zF + 0.13));
      g.add(pos(bloco(la, 0.015, 0.15, matTex('laje', '#b7b1a6')), xa, 0, zF + 0.075));
    } else if (tipo < (TELHA_CERAMICA ? 0.55 : 0.7)) {
      // CASA DE LAJE com o PUXADINHO começando: caixa d'água, meia parede de tijolo e ferro de espera nas quinas
      laje(W, d, 0, ANDAR3D, zc, sorte(90) < 0.6 ? 900 : 0);
      const h2 = 0.07 + sorte(53) * 0.13, y2 = ANDAR3D + 0.035;
      g.add(pos(bloco(W * 0.55, h2, 0.03, matTex('tijoloCego')), -0.2, y2, zc - d / 2 + 0.03));
      g.add(pos(bloco(0.03, h2, d * 0.6, matTex('tijoloCego')), -0.2 - W * 0.26, y2, zc - d * 0.2));
      for (const [x, z] of [[-W / 2 + 0.03, zF - 0.03], [0.05, zF - 0.03], [0.05, zc]]) g.add(pos(bloco(0.008, 0.12, 0.008, matCor('#6b4a32')), x, y2, z));
    } else {
      g.add(pos(telhado3d(W, d, 0.18, mTelha), 0, ANDAR3D, zc));    // telhado de duas águas
    }
    if (sorte(51) < 0.3) g.add(pos(arvore3d(o.var, 0.7), 0.3, 0, 0.4));   // pé de fruta no recuo
  } else if (nivel === 2) {
    const d = 0.62, zc = zF - d / 2, tipo = sorte(60);
    if (!(tipo >= 0.65 && sorte(2) < 0.4)) frenteDoLote(0.14);   // casa com loja embaixo não tem muro na frente
    if (tipo < 0.35) {
      // SOBRADO DE VALQUEIRE (foto h4): garagem embaixo, varanda de GRADE BRANCA em cima, telhado de 4 águas
      const corV = ['#e3b3a8', '#d9b65e', '#9fb3c2', '#e6dccb', '#c98f6e', '#a9b9a6'][o.var % 6];
      corpo(W, d, 0, 0, zc, matFachada('reboco', corV, true, o.var));
      corpo(W, d - 0.12, 0, ANDAR3D, zc - 0.06, matFachada('reboco', corV, true, o.var + 1));
      g.add(pos(bloco(0.4, ANDAR3D * 0.72, 0.012, metal), 0.22, 0, zF + 0.004));                   // portão da garagem
      varanda(W, 0, ANDAR3D, zF - 0.12, 0.14, 'grade', '#f4f4f0');
      g.add(pos(telhado4Aguas3d(W, d, 0.17, mTelha), 0, ANDAR3D * 2, zc));
      toldinhos(W, 0, 0, zF, o.var + 3);
    } else if (tipo < 0.65) {
      // SOBRADO COM O 2º ANDAR AINDA NO TIJOLO (a casa que vai crescendo) e a ESCADA EXTERNA de concreto na frente
      corpo(W, d, 0, 0, zc, matFachada('reboco', cor, true, o.var));
      corpo(W * 0.78, d, -W * 0.11, ANDAR3D, zc, matFachada('tijolo', '#ffffff'));
      laje(W * 0.78, d, -W * 0.11, ANDAR3D * 2, zc, sorte(91) < 0.6 ? 1900 : 0);
      g.add(pos(bloco(W * 0.22, 0.03, d, matTex('laje')), W * 0.39, ANDAR3D, zc));                  // pedaço de laje descoberta
      // escada de alvenaria encostada na fachada: 8 degraus maciços subindo da direita para a esquerda até o
      // pedaço de laje descoberta, com a mureta do lado de fora (antes era uma laje inclinada que parecia tábua caída)
      const nD = 8, pis = 0.045, esp = ANDAR3D / nD, x0 = W / 2 - 0.03, matEsc = matTex('laje', '#9e9a92');
      for (let i = 0; i < nD; i++) g.add(pos(bloco(pis, esp * (i + 1), 0.08, matEsc), x0 - pis * (i + 0.5), 0, zF + 0.045));
      const run = pis * nD, L = Math.hypot(run, ANDAR3D), ang = Math.atan2(ANDAR3D, run);
      const mur = new THREE.Mesh(new THREE.BoxGeometry(L, 0.05, 0.012), matFachada('reboco', cor));
      mur.position.set(x0 - run / 2, ANDAR3D / 2 + 0.035, zF + 0.085); mur.rotation.z = -ang; mur.castShadow = true; g.add(mur);
      g.add(pos(bloco(0.012, 0.05, 0.09, matFachada('reboco', cor)), x0 - run + 0.006, ANDAR3D, zF + 0.045));
      toldinhos(W, 0, 0, zF, o.var + 7);
    } else {
      // SOBRADO DE LAJE (às vezes com LOJA embaixo, a casa-comércio de Irajá) e, em parte, o 3º andar começando
      // a LOJA abre direto na calçada (sem muro na frente): a casa vem até a beira do lote
      const loja = sorte(2) < 0.4;
      const telhaNoSobrado = TELHA_CERAMICA && !loja && sorte(502) < 0.5;
      const zL = loja ? 0.47 : zF, dL = loja ? 0.82 : d, zcL = zL - dL / 2;
      const terreo = caixa3d(W, ANDAR3D, dL, loja ? matFachada('loja', cor) : matFachada('reboco', cor, true, o.var), matTex('laje'));
      if (loja) { const lado = matFachada('reboco', cor, true, o.var); terreo.material = [lado, lado, terreo.material[2], terreo.material[3], terreo.material[4], lado]; }
      g.add(pos(terreo, 0, 0, zcL));
      corpo(W, dL, 0, ANDAR3D, zcL, matFachada('reboco', cor, true, o.var + 1));
      if (telhaNoSobrado) g.add(pos(telhado3d(W, dL, 0.17, mTelha), 0, ANDAR3D * 2, zcL));
      else laje(W, dL, 0, ANDAR3D * 2, zcL, sorte(92) < 0.6 ? 2900 : 0);
      arCondicionado3d(g, o.var, W, dL, 1, 2, zcL);
      if (loja) g.add(toldoLoja3d(0.7, ['#c62828', '#1e5bb8', '#2e7d32', '#f2a33a'][o.var % 4], ANDAR3D * 0.72, zL));
      else toldinhos(W, 0, 0, zL, o.var + 9);
      toldinhos(W, 0, ANDAR3D, zL, o.var + 11);
      if (!telhaNoSobrado && sorte(63) < 0.35) {
        const y2 = ANDAR3D * 2 + 0.035;
        g.add(pos(bloco(W * 0.5, 0.09 + sorte(64) * 0.1, 0.03, matTex('tijoloCego')), -0.2, y2, zc - d / 2 + 0.03));
        for (const x of [-W / 2 + 0.03, 0.05]) g.add(pos(bloco(0.008, 0.12, 0.008, matCor('#6b4a32')), x, y2, zF - 0.03));
      }
    }
  } else if (nivel === 3 && sorte(61) < 0.4) {
    // prédio de conjunto habitacional: 3 andares, ocre/amarelo, telhado de 4 águas (como os de Acari na foto)
    const corC = ['#d9b65e', '#cfa955', '#e0c27a', '#c9a57a', '#d6c08a'][o.var % 5];
    muroEmVolta(0.12);
    g.add(caixa3d(0.82, ANDAR3D * 3, 0.74, matFachada('reboco', corC, true, o.var), matTex('laje')));
    g.add(pos(bloco(0.84, 0.04, 0.76, matCor('#d8d1c2')), 0, ANDAR3D * 3, 0));
    g.add(pos(telhado4Aguas3d(0.82, 0.74, 0.22, mTelha), 0, ANDAR3D * 3 + 0.04, 0));
    // escada coletiva na lateral e varal na janela
    g.add(pos(caixa3d(0.14, ANDAR3D * 3, 0.14, matFachada('reboco', '#e8e2d4')), 0.36, 0, 0.1));
    arCondicionado3d(g, o.var, 0.82, 0.74, 0, 3);
    g.add(pos(arvore3d(o.var + 7, 0.9), -0.36, 0, 0.36));
  } else if (nivel === 3 && sorte(62) < 0.6) {
    // PREDINHO DE VICENTE DE CARVALHO (foto h9): 3 andares colado na calçada, LOJAS com porta de aço no térreo,
    // e nos andares de cima VARANDAS com parapeito de CERÂMICA e pilarzinhos entre elas
    const corP = CORES_PREDIO[o.var % CORES_PREDIO.length], d = 0.86, zc = 0.47 - d / 2;
    const terreo = caixa3d(W, ANDAR3D, d, matFachada('loja', corP), matTex('laje'));
    const lado = matFachada('reboco', corP, true, o.var);
    terreo.material = [lado, lado, terreo.material[2], terreo.material[3], terreo.material[4], lado];
    g.add(pos(terreo, 0, 0, zc));
    corpo(W, d - 0.12, 0, ANDAR3D, zc - 0.06, matFachada('reboco', corP, true, o.var), matTex('laje'), 2);
    for (const k of [1, 2]) {
      varanda(W, 0, ANDAR3D * k, 0.35, 0.12, 'ceramica');
      for (const x of [-W / 2 + 0.02, 0, W / 2 - 0.02]) g.add(pos(bloco(0.03, ANDAR3D - 0.025, 0.03, matCor('#efe9dc')), x, ANDAR3D * k + 0.025, 0.455));
    }
    g.add(pos(bloco(W + 0.02, 0.05, d + 0.02, matTex('laje')), 0, ANDAR3D * 3, zc));                 // laje com platibanda
    // (ciclo 04) metade desses prediozinhos tem manta asfáltica num canto da laje (topo deixa de ser todo liso e claro)
    if (sorte(77) < 0.5) g.add(pos(bloco(W * 0.5, 0.014, d * 0.42, matTex('laje', '#3f3d3a')), W * 0.1, ANDAR3D * 3 + 0.055, zc - d * 0.12));
    g.add(pos(bloco(W + 0.02, 0.06, 0.025, matCor('#efe9dc')), 0, ANDAR3D * 3 + 0.05, 0.47));
    g.add(pos(caixaDaguaSorteada(sorte, 910, 1.2), -0.25, ANDAR3D * 3 + 0.05, -0.2));
    g.add(pos(caixaDaguaSorteada(sorte, 920, 1.1), 0.05, ANDAR3D * 3 + 0.05, -0.25));
    g.add(toldoLoja3d(0.4, ['#c62828', '#1e5bb8', '#2e7d32', '#f2a33a'][o.var % 4], ANDAR3D * 0.72, 0.47));
    arCondicionado3d(g, o.var, W, d - 0.12, 1, 3, zc - 0.06);
  } else if (nivel === 4 && sorte(75) < 0.45) {
    // ===== PRÉDIO DA TIJUCA (fotos: Rua Conde de Bonfim e Praça Afonso Pena, catálogo) =====
    // Observado: 8–12 andares colados na calçada, térreo de lojas/portaria, fachada de reboco bege/cinza/branco com
    // ar-condicionado de janela em quase todo apartamento, e VARANDAS corridas na frente com TOLDOS de lona (verde,
    // listrado) puxados sobre metade delas. Decisão artística: 8 andares (os mais altos do subúrbio do jogo).
    const corT = ['#e2d6bf', '#d9d4c9', '#efe9de', '#cfc6b5', '#e0cdb0', '#c9ccc6'][o.var % 6];
    const and = 8, wT = 0.94, dT = 0.84, zcT = 0.47 - dT / 2;
    const terreo = caixa3d(wT, ANDAR3D, dT, matFachada('loja', corT), matTex('laje'));
    const lado = matFachada('predioReboco', corT, true, o.var);
    terreo.material = [lado, lado, terreo.material[2], terreo.material[3], terreo.material[4], lado];
    g.add(pos(terreo, 0, 0, zcT));
    g.add(pos(caixa3d(wT, ANDAR3D * (and - 1), dT - 0.1, matFachada('predioReboco', corT, true, o.var), matTex('laje')), 0, ANDAR3D, zcT - 0.05));
    const corToldo = ['#2e6b3a', '#c9a227', '#b5452f', '#2f5f8a'][o.var % 4];
    for (let k = 1; k < and; k++) {
      varanda(wT - 0.04, 0, ANDAR3D * k, 0.37, 0.08, 'grade', '#2b2b2b');
      // toldo de lona puxado sobre metade das varandas (cada andar decide: uns abertos, outros recolhidos)
      for (const [cx, sem] of [[-0.235, 1], [0.235, 2]]) if (rnd(o.var + k * 13, 400 + sem) < 0.5) {
        const td = toldo3d(0.42, corToldo); td.scale.y = 0.7; td.rotation.x = -0.55; td.position.set(cx, ANDAR3D * (k + 1) - 0.05, 0.43); g.add(td);
      }
    }
    const topoT = ANDAR3D * and;
    g.add(pos(bloco(wT + 0.02, 0.05, dT + 0.02, matTex('laje')), 0, topoT, zcT));
    // (ciclo 04) topo variado em vez da mesma laje lisa com a mesma casinha de máquinas
    g.add(pos(topoDePredio3d(o.var, wT, dT), 0, topoT + 0.05, zcT));
    g.add(pos(caixaDaguaSorteada(sorte, 930, 1.1), 0.2, topoT + 0.05, -0.1));
    arCondicionado3d(g, o.var + 5, wT, dT - 0.1, 1, and, zcT - 0.05);
    g.add(toldoLoja3d(0.4, ['#c62828', '#1e5bb8', '#2e7d32', '#f2a33a'][o.var % 4], ANDAR3D * 0.72, 0.47));
  } else {
    // prédio: 3 andares (pilotis + 2) ou 5 andares com portaria de vidro
    const andares = nivel === 4 ? 5 : 3;
    const s = nivel === 4 ? 0.88 : 0.82;
    muroEmVolta(0.12);
    g.add(caixa3d(s, ANDAR3D, s, nivel === 4 ? matTex('vidro') : matCor('#4a4a48')));
    // (sessão 22) prédio com portaria: tons reais da Tijuca e da Vila da Penha (bege, salmão, amarelo-claro, cinza-azulado,
    // pastilha terracota) e alguns brancos — antes eram 3 quase-brancos e o subúrbio virava um "mar de caixas brancas"
    const pc = CORES_PREDIO[o.var % CORES_PREDIO.length];
    // (sessão 23) 3 acabamentos: pastilha (a de sempre), reboco pintado e tijolinho aparente (este ignora a cor)
    const acab = Math.floor(rnd(o.var, 71) * 3);
    const texP = ['predio', 'predioReboco', 'predioTijolinho'][acab];
    g.add(pos(caixa3d(s, ANDAR3D * (andares - 1), s, matFachada(texP, acab === 2 ? '#ffffff' : pc, true, o.var), matTex('laje')), 0, ANDAR3D, 0));
    // caixa da escada com cobogó numa das laterais (prédio de 5 andares)
    // (revisão) antes ficava FORA do prédio e mais alta que ele: virava uma "torre branca de bolinhas" solta. Agora
    // embutida na lateral (sai só 2 cm), da altura do prédio e pintada da cor dele, como nas fotos da Tijuca e do Méier
    if (nivel === 4 && rnd(o.var, 72) < 0.6) g.add(pos(caixa3d(0.16, ANDAR3D * (andares - 1), 0.16, matTex('cobogo', acab === 2 ? '#e6e1d6' : pc), matTex('laje')), s / 2 - 0.06, ANDAR3D, -s / 4));
    // (ciclo das casas, foto h2 da Vila da Penha) metade dos prédios de 5 andares tem VARANDAS na frente, uma por andar,
    // laje em balanço com grade preta (ou guarda-corpo de vidro verde, o "da Tijuca")
    if (nivel === 4 && rnd(o.var, 73) < 0.5) {
      const vidro = rnd(o.var, 74) < 0.4;
      for (let k = 1; k < andares; k++) varanda(s * 0.7, -s * 0.12, ANDAR3D * k, s / 2, 0.06, 'grade', vidro ? '#6f9f8f' : '#2b2b2b');
    }
    const topo = ANDAR3D * andares;
    g.add(pos(bloco(s + 0.02, 0.04, s + 0.02, matTex('laje')), 0, topo, 0));
    // (ciclo 04) topo variado (manta asfáltica, casa de máquinas de tamanhos/cantos diferentes, telhadinho em alguns)
    g.add(pos(topoDePredio3d(o.var + 7, s, s), 0, topo + 0.04, 0));
    g.add(pos(caixaDaguaSorteada(sorte, 940, 1.1), 0.18, topo + 0.04, 0.12));
    if (nivel === 4) g.add(pos(bloco(0.12, 0.12, 0.12, matTex('vidro')), -0.38, 0, 0.36)); // guarita
    // (sessão 23, foto 07) grade de ferro em cima do muro do prédio (todo prédio do subúrbio tem)
    const altG = 0.07, mGrade = matCor('#2b2b2b', { transparent: true, opacity: 0.85 });
    for (const [w, d, x, z] of [[0.96, 0.01, 0, -0.47], [0.01, 0.96, -0.47, 0], [0.01, 0.96, 0.47, 0], [0.34, 0.01, -0.31, 0.47], [0.34, 0.01, 0.31, 0.47]]) g.add(pos(bloco(w, altG, d, mGrade), x, 0.12, z));
    arCondicionado3d(g, o.var, s, s, 1, andares);
  }
  return externo;
}

// (sessão 23) ar-condicionado de janela/split aparente na fachada: a cara do Rio quente. Usa o MESMO material da laje
// (matTex('laje'), já usado no prédio) para não custar mais nada no desenho. Andares de 'de' até 'ate' − 1.
function arCondicionado3d(g, semente, w, d, de, ate, oz) {
  const m = matTex('laje');
  for (let i = de; i < ate; i++) {
    for (const [lx, lz, giro] of [[0, d / 2, 0], [w / 2, 0, 1], [0, -d / 2, 0], [-w / 2, 0, 1]]) {
      if (rnd(semente + i * 7, 900 + lx * 10 + lz * 20) > 0.38) continue;
      const desl = (rnd(semente + i * 13, 910 + lx * 10 + lz * 20) - 0.5) * (giro ? d : w) * 0.7;
      const ac = bloco(giro ? 0.035 : 0.07, 0.045, giro ? 0.07 : 0.035, m);   // maior que o real (a gente do jogo também é): para ler de longe
      ac.position.set(lx + (giro ? Math.sign(lx) * 0.015 : desl), i * ANDAR3D + 0.03, (oz || 0) + lz + (giro ? desl : Math.sign(lz) * 0.015));
      g.add(ac);
    }
  }
}

// ---------- Comércio, serviços, indústria ----------

const COR_LOJA3D = { birosca: '#f2c94c', mercadinho: '#e8e2d4', hortifruti: '#94c973', roupa: '#e9a3b5', celular: '#7fb3d5', padaria: '#f0d9a8',
  salao: '#c9a0dc', acougue: '#f4f4f4', gas: '#f2a33a', bebidas: '#e0c06a', oficina: '#9aa5ad', lanchonete: '#f4a261', farmacia: '#e8f4ea' };

// (sessão 23, ciclo 21 — fotos do Méier, Calçadão de Bangu, Campo Grande e Madureira, catálogo) LOJA DE RUA DO SUBÚRBIO:
// frente virada para a rua (ou para o beco, no morro), LETREIRO GRANDE de ponta a ponta com letra branca, porta de aço
// enrolada, mercadoria pendurada na frente (roupa, capinha, fruta...), às vezes sobrado de moradia em cima.
const COR_LETREIRO = { birosca: '#c62828', mercadinho: '#1f7a3a', hortifruti: '#2e7d32', roupa: '#c2185b', celular: '#1565c0', padaria: '#b5651d',
  salao: '#6a1b9a', acougue: '#b71c1c', gas: '#e65100', bebidas: '#f9a825', oficina: '#37474f', lanchonete: '#d84315', farmacia: '#00897b', pipoca: '#e53935' };
// para que lado fica o caminho (rua; no morro, escadaria): ângulo para o modelo, que olha para +z
function giroParaAcesso3d(t) {
  for (const tipo of ['rua', 'escadaria']) for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const v = quadradoEm(t.x + dx, t.y + dy);
    if (v && (tipo === 'rua' ? v.tipo === 'rua' : v.obra && v.obra.tipo === 'escadaria')) return Math.atan2(dx, dy);
  }
  return 0;
}
function loja3d(t, o) {
  const externo = new THREE.Group();
  const g = new THREE.Group();
  externo.add(g);
  g.rotation.y = giroParaAcesso3d(t);
  const cor = COR_LOJA3D[o.tipo] || '#e8e2d4';
  const fechada = zonaFechada(t.zona) || o.fogo;
  // (ciclo 22) no asfalto, calçada de pedra portuguesa com losangos na frente e dos lados da loja (Méier, Bangu)
  if (t.area !== 'favela') {
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98), matPedra3d('pedraCalcada'));
    piso.rotation.x = -Math.PI / 2; piso.position.y = 0.006; piso.receiveShadow = true; g.add(piso);
  }
  if (COMERCIO_ZONA_NORTE) { lojaZonaNorte3d(g, t, o, fechada); pintarPorVertice3d(g); return externo; }   // js/comercio3d.js
  // vitrine/porta só na FRENTE (+z, virada para a rua); lados e fundo de reboco (antes a loja tinha vitrine nos 4 lados e no teto)
  const terreo = caixa3d(0.72, ANDAR3D * 1.1, 0.66, fechada ? matTex('metal', '#a0a4a8') : matFachada('loja', cor), matTex('laje'));
  const ladoL = matFachada('reboco', cor, true, o.var);
  terreo.material = [ladoL, ladoL, terreo.material[2], terreo.material[3], terreo.material[4], ladoL];
  g.add(terreo);
  const sobrado = rnd(o.var, 3) < 0.6;   // moradia em cima da loja
  if (sobrado) g.add(pos(caixa3d(0.72, ANDAR3D, 0.66, matFachada('reboco', cor, true, o.var), matTex('laje')), 0, ANDAR3D * 1.1, 0));
  const alto = sobrado ? ANDAR3D * 2.1 : ANDAR3D * 1.1;
  g.add(pos(bloco(0.74, 0.04, 0.68, matTex('laje')), 0, alto, 0));
  g.add(pos(caixaDaguaSorteada(k => rnd(o.var, k), 2100, 1), -0.2, alto + 0.04, -0.18));
  // letreiro grande colado na fachada, de ponta a ponta, logo acima da porta
  const corL = COR_LETREIRO[o.tipo] || ['#c62828', '#1565c0', '#2e7d32', '#f9a825'][o.var % 4];
  const p = placa3d((o.nome || OBRAS[o.tipo].nome).toUpperCase(), corL, corL === '#f9a825' ? '#1a1a1a' : '#ffffff', 0.72);
  p.scale.y = 0.62;
  p.position.set(0, ANDAR3D * 1.1 - 0.055, 0.335);
  g.add(p);
  // toldo (metade das lojas) logo abaixo do letreiro
  if (rnd(o.var, 5) < 0.5) {
    g.add(toldoLoja3d(0.66, ['#c62828', '#1e5bb8', '#2e7d32', '#f2a33a'][o.var % 4], 0.212, 0.333));
  }
  // mercadoria pendurada na porta (roupa, capinha, chinelo, bolsa) ou caixotes no chão (fruta, bebida, gás)
  if (!fechada) {
    const cores = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#f5f5f5', '#8e24aa', '#ff7043'];
    if (['roupa', 'celular', 'salao', 'farmacia', 'pipoca'].includes(o.tipo)) {
      g.add(pos(bloco(0.6, 0.006, 0.006, matCor('#555555')), 0, 0.185, 0.37));   // varão embaixo do toldo
      for (let k = 0; k < 7; k++) g.add(pos(bloco(0.05, 0.07, 0.008, matCor(cores[(o.var + k * 3) % cores.length])), -0.27 + k * 0.09, 0.11, 0.372));
    } else {
      for (let k = 0; k < 4; k++) g.add(pos(bloco(0.08, 0.035, 0.06, matCor(o.tipo === 'gas' ? '#e65100' : o.tipo === 'hortifruti' ? ['#e53935', '#fdd835', '#43a047', '#ff7043'][k] : '#8d6e63')), -0.24 + k * 0.16, 0, 0.38));
    }
  }
  return externo;
}

// (dez/2026) serviços com frente de verdade: viram para a rua como as lojas (a fábrica não, por causa da fumaça da chaminé)
const SERVICOS_COM_FRENTE = ['escola', 'ciep', 'bombeiros', 'delegacia', 'cabine'];
function servico3d(t, o) {
  if (!COMERCIO_ZONA_NORTE || !SERVICOS_COM_FRENTE.includes(o.tipo)) return modeloServico3d(t, o);
  const novo = { escola: escolaMunicipal3d, ciep: ciep3d, bombeiros: quartelBombeiros3d, delegacia: delegacia3d }[o.tipo];
  const externo = new THREE.Group();
  let g = new THREE.Group();
  if (novo) novo(g, t, o); else g = modeloServico3d(t, o);
  g.rotation.y = giroParaAcesso3d(t);
  externo.add(g);
  return pintarPorVertice3d(externo);
}
function modeloServico3d(t, o) {
  const g = new THREE.Group();
  const tipo = o.tipo;
  const comPlaca = (txt, fundo, letra, y, l) => { const p = placa3d(txt, fundo, letra, l || 0.6); p.position.set(0, y, 0.45); g.add(p); };
  if (tipo === 'escola') {
    g.add(caixa3d(0.85, ANDAR3D * 2, 0.6, matFachada('reboco', '#f4f1ea', true), matTex('telha')));
    g.add(pos(bloco(0.86, 0.06, 0.61, matCor('#2f6db5')), 0, 0, 0));
    g.add(pos(telhado3d(0.85, 0.6, 0.15), 0, ANDAR3D * 2, 0));
    const mastro = cilindro3d(0.008, 0.6, matCor('#bdbdbd'), 4); mastro.position.set(0.4, 0, 0.4); g.add(mastro);
    const band = bloco(0.14, 0.09, 0.005, matCor('#2e9e44')); band.position.set(0.47, 0.5, 0.4); g.add(band);
    comPlaca('ESCOLA', '#2f6db5', '#ffffff', ANDAR3D * 2 + 0.05);
  } else if (tipo === 'ciep') {
    g.add(caixa3d(0.95, ANDAR3D * 3, 0.55, matFachada('predio', '#efece5', true), matTex('laje')));
    g.add(pos(bloco(0.96, ANDAR3D * 0.8, 0.56, matCor('#5a5550')), 0, 0, 0));
    comPlaca('CIEP', '#e3e0d8', '#c62828', ANDAR3D * 3 + 0.05);
  } else if (tipo === 'cabine') {
    g.add(caixa3d(0.3, 0.26, 0.3, matTex('vidro'), matCor('#1e3f8a')));
    g.add(pos(bloco(0.32, 0.06, 0.32, matCor('#1e3f8a')), 0, 0, 0));
    g.add(pos(viatura3d(), 0.25, 0, 0.3));
  } else if (tipo === 'delegacia') {
    g.add(caixa3d(0.8, ANDAR3D * 2, 0.7, matTex('vidro'), matCor('#5f676e')));
    g.add(pos(bloco(0.82, 0.06, 0.72, matCor('#5f676e')), 0, ANDAR3D * 2, 0));
    comPlaca((o.nome || 'DP').toUpperCase(), '#1e3f8a', '#ffffff', ANDAR3D * 2 + 0.08);
    g.add(pos(viatura3d(), 0.3, 0, 0.42));
  } else if (tipo === 'bombeiros') {
    g.add(caixa3d(0.75, ANDAR3D * 2, 0.6, matFachada('reboco', '#f1ede4', true), matTex('laje')));
    g.add(pos(bloco(0.76, 0.1, 0.61, matCor('#c62828')), 0, ANDAR3D * 2 - 0.1, 0));
    for (const x of [-0.18, 0.18]) g.add(pos(bloco(0.26, 0.24, 0.02, matCor('#b71c1c')), x, 0, 0.3));
    g.add(pos(caixa3d(0.18, 0.95, 0.18, matFachada('reboco', '#f1ede4'), matCor('#c62828')), 0.4, 0, -0.3));
    comPlaca('BOMBEIROS', '#c62828', '#ffffff', ANDAR3D * 2 + 0.06);
  } else if (tipo === 'ete') {
    for (const [x, z] of [[-0.2, 0.15], [0.2, -0.18]]) {
      g.add(pos(cilindro3d(0.2, 0.1, matCor('#c9c6be'), 20), x, 0, z));
      const agua = new THREE.Mesh(new THREE.CircleGeometry(0.18, 20), matCor('#5d6e4a', { roughness: 0.3 }));
      agua.rotation.x = -Math.PI / 2; agua.position.set(x, 0.101, z); g.add(agua);
    }
    g.add(pos(caixa3d(0.22, 0.2, 0.2, matFachada('reboco', '#f1ede4'), matCor('#1f6fc5')), 0.25, 0, 0.25));
    comPlaca('CIA SEDENTA', '#1f6fc5', '#ffffff', 0.3, 0.5);
  } else if (tipo === 'elevatoria') {
    g.add(caixa3d(0.26, 0.2, 0.22, matFachada('reboco', '#e8e4da'), matCor('#1f6fc5')));
    const cano = cilindro3d(0.025, 0.4, matCor('#1f6fc5'), 8); cano.rotation.z = Math.PI / 2; cano.position.set(0.3, 0.06, 0.1); g.add(cano);
  } else if (tipo === 'galpao') {
    g.add(caixa3d(0.85, 0.32, 0.7, matTex('metal', '#c9cdd1')));
    const arco = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.86, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), matTex('metal', '#aeb5bb'));
    arco.scale.set(1, 0.45, 1); arco.position.y = 0.32; arco.rotation.y = Math.PI / 2; arco.castShadow = true; g.add(arco);
    g.add(pos(caminhao3d('#f1efe9', '#1e5bb8'), 0, 0, 0.45));
  } else if (tipo === 'fabrica') {
    g.add(caixa3d(0.85, 0.38, 0.75, matFachada('tijolo'), matTex('metal')));
    for (let i = 0; i < 3; i++) {
      const dente = telhado3d(0.28, 0.75, 0.14, 'metal'); dente.position.set(-0.28 + i * 0.28, 0.38, 0); g.add(dente);
    }
    g.add(pos(cilindro3d(0.05, 1.2, matTex('tijoloCego'), 10), 0.32, 0, -0.3));
  } else {
    g.add(caixa3d(0.7, ANDAR3D * 1.5, 0.6, matFachada('reboco', '#e8e2d4', true), matTex('laje')));
  }
  return g;
}

function viatura3d() {
  const g = new THREE.Group();
  g.add(bloco(0.2, 0.06, 0.1, matCor('#f4f4f4')));
  g.add(pos(bloco(0.12, 0.05, 0.09, matCor('#2b3b4c')), 0, 0.06, 0));
  g.add(pos(bloco(0.04, 0.015, 0.06, matCor('#ff3b3b', { emissive: '#ff2020', emissiveIntensity: 0.6 })), 0, 0.11, 0));
  return g;
}
function caminhao3d(corBau, corCab) {
  const g = new THREE.Group();
  g.add(pos(bloco(0.26, 0.14, 0.11, matCor(corBau)), -0.04, 0.02, 0));
  g.add(pos(bloco(0.09, 0.1, 0.11, matCor(corCab)), 0.15, 0.02, 0));
  return g;
}
function carro3d(cor) {
  const g = new THREE.Group();
  g.add(pos(bloco(0.2, 0.05, 0.1, matCor(cor, { roughness: 0.4, metalness: 0.2 })), 0, 0.015, 0));
  g.add(pos(bloco(0.11, 0.045, 0.09, matCor('#2b3b4c', { roughness: 0.3 })), -0.01, 0.065, 0));
  return g;
}

// Escadaria de concreto subindo o morro (degraus de verdade, seguindo a encosta)
// Para que lados a escadaria continua? (outra escadaria ou a rua: é por onde as pessoas passam)
function ladosDaEscada(t) {
  const lados = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const v = tileEm(t.x + dx, t.y + dy);
    if (v && (v.tipo === 'rua' || (v.obra && v.obra.tipo === 'escadaria'))) lados.push([dx, dy]);
  }
  return lados;
}

// Vizinho construído (casa, loja, serviço...) — serve para a favela ficar colada (sem grama no meio)
function construido3d(q) {
  return !!(q && q.obra && q.obra.tipo !== 'escadaria' && !chaoDeGrama(q.obra.tipo));
}
// Quantos andares tem a construção vizinha (para as casas coladas no beco terem altura parecida)
function andaresDoVizinho3d(q) {
  if (!construido3d(q)) return 0;
  if (q.obra.tipo === 'casa') return q.area === 'favela' ? NIVEIS_CASA[q.obra.nivel].andares : 2;
  return 1;
}
// O que a escadaria precisa saber dos 8 vizinhos (entra na assinatura: muda o vizinho, refaz o beco)
function vizinhosDaEscada3d(t) {
  let s = '';
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) s += andaresDoVizinho3d(tileEm(t.x + dx, t.y + dy));
  return s;
}

// Escadaria (v0.8.1): um BECO estreito de concreto entre as casas, como na favela de verdade.
// Segue o caminho (reta, curva em L, "T" ou cruzamento), com patamar no meio e degraus seguindo a encosta.
// No morro, os cantos do quadrado que encostam em casas viram casas coladas no beco (o beco some no meio delas).
function escadaria3d(t) {
  // (27/12, mapa real) beco/escadaria de verdade: a faixa fina segue a linha do OSM e as casinhas fecham o resto
  const finos = typeof linhaDoBeco3d === 'function' ? linhaDoBeco3d(t) : null;
  if (finos) return becoFino3d(t, finos);
  const g = new THREE.Group();
  // (sessão 23, fotos do Complexo do Alemão e do Juramento) degrau de concreto cinza-médio gasto, mureta mais escura e
  // encardida, CORRIMÃO de cano de ferro num dos lados (com montantes) — em toda escadaria comprida do morro
  const conc = matCor('#86837c', { roughness: 0.95 });
  const mureta = matCor('#76736c', { roughness: 0.95 });
  const ferro = matCor('#4a4c4e', { roughness: 0.5, metalness: 0.4 });
  const larg = 0.24;
  let lados = ladosDaEscada(t);
  if (!lados.length) {
    // sozinha: vai na direção em que o morro cai
    const [a, b, c, d] = cantos3d(t);
    const gx = ((b + c) - (a + d)) / 2, gy = ((d + c) - (a + b)) / 2;
    lados = Math.abs(gx) >= Math.abs(gy) ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]];
  }
  const h = (fx, fy) => alturaNoPonto3d(t, fx, fy) * ALT;
  // patamar no meio
  const hMeio = h(0.5, 0.5);
  g.add(pos(bloco(larg + 0.04, 0.05, larg + 0.04, conc), 0, hMeio - 0.04, 0));
  for (const [dx, dy] of lados) {
    // trecho do meio (0) até a borda (1): a altura vai do patamar até a borda do quadrado
    const hBorda = h(0.5 + dx * 0.5, 0.5 + dy * 0.5);
    const queda = Math.abs(hBorda - hMeio);
    const n = queda < 0.03 ? 1 : Math.max(2, Math.min(9, Math.round(queda / 0.04)));
    const compr = 0.5 - larg / 2; // do lado do patamar até a borda
    const grossura = Math.max(0.05, queda / n + 0.04);
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n;
      const dist = larg / 2 + compr * f;
      const topo = hMeio + (hBorda - hMeio) * f;   // cada degrau um pouco mais alto (ou mais baixo) que o anterior
      const passo = compr / n + 0.004;
      const degrau = bloco(dx ? passo : larg, grossura, dx ? larg : passo, conc);
      degrau.position.set(dx * dist, topo - grossura, dy * dist);
      g.add(degrau);
    }
    // mureta baixa dos dois lados do trecho (acompanha a descida)
    for (const lado of [-1, 1]) {
      const ox = dy ? lado * (larg / 2 + 0.015) : 0, oz = dx ? lado * (larg / 2 + 0.015) : 0;
      const a = new THREE.Vector3(dx * larg / 2 + ox, hMeio + 0.03, dy * larg / 2 + oz);
      const b = new THREE.Vector3(dx * 0.5 + ox, hBorda + 0.03, dy * 0.5 + oz);
      const comp = a.distanceTo(b);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.06, comp), mureta);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.castShadow = true; m.receiveShadow = true;
      const dir = b.clone().sub(a).normalize();
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      g.add(m);
      // corrimão de cano por cima da mureta de um dos lados (o lado é sorteado por escadaria, igual nos trechos)
      if (lado === (((t.x * 7 + t.y * 3) % 2) ? 1 : -1) && queda > 0.03) {
        const up = new THREE.Vector3(0, 0.1, 0);
        const cano = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, comp, 5), ferro);
        cano.position.copy(a).add(b).multiplyScalar(0.5).add(up);
        cano.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        g.add(cano);
        for (const f of [0.1, 0.55, 1]) {
          const pM = a.clone().lerp(b, f);
          g.add(pos(cilindro3d(0.005, 0.08, ferro, 4), pM.x, pM.y + 0.02, pM.z));
        }
      }
    }
  }
  // as casas coladas no beco (só no morro: no subúrbio o beco é entre muros)
  if (t.area !== 'favela') return g;
  const meio = larg / 2 + 0.03, borda = 0.49;
  const ligado = (dx, dy) => lados.some(l => l[0] === dx && l[1] === dy);
  const viz = (dx, dy) => andaresDoVizinho3d(tileEm(t.x + dx, t.y + dy));
  const celulas = [];
  // os 4 cantos
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const andares = Math.max(viz(sx, 0), viz(0, sz), viz(sx, sz));
    if (andares) celulas.push({ x0: sx * meio, x1: sx * borda, z0: sz * meio, z1: sz * borda, andares, k: (sx + 2) * 3 + sz });
  }
  // os lados onde a escadaria NÃO continua
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (ligado(dx, dy)) continue;
    const andares = viz(dx, dy);
    if (!andares) continue;
    if (dx) celulas.push({ x0: dx * meio, x1: dx * borda, z0: -meio, z1: meio, andares, k: 20 + dx });
    else celulas.push({ x0: -meio, x1: meio, z0: dy * meio, z1: dy * borda, andares, k: 30 + dy });
  }
  const sem = t.x * 977 + t.y * 131;
  for (const c of celulas) casinhaDoBeco3d(g, c, sem, h);
  return g;
}

// uma casinha colada no beco (a mesma receita para o beco antigo e para o beco fino do mapa real).
// c = { x0, x1, z0, z1 (no quadrado, −0,5..0,5), andares, k (semente), bx/bz opcionais (para que lado fica o beco) }
function casinhaDoBeco3d(g, c, sem, h) {
  {
    const xa = Math.min(c.x0, c.x1), xb = Math.max(c.x0, c.x1), za = Math.min(c.z0, c.z1), zb = Math.max(c.z0, c.z1);
    const w = xb - xa, d = zb - za;
    if (w < 0.08 || d < 0.08) return;
    const alturas = [[xa, za], [xb, za], [xb, zb], [xa, zb]].map(([x, z]) => h(0.5 + x, 0.5 + z));
    const baixo = Math.min(...alturas), alto = Math.max(...alturas);
    // no máximo 2 andares: o beco continua aparecendo de cima (o jogador precisa ver o caminho)
    const andares = Math.max(1, Math.min(2, c.andares - (rnd(sem, c.k) < 0.5 ? 1 : 0)));
    // (sessão 23) mesma receita das casas da favela: fachada do atlas (porta/janela virada para o beco, fundo cego),
    // embasamento de tijolo descendo o barranco, borda da laje passando da parede e um giro pequeno
    const r = rnd(sem, c.k + 50);
    const tij = r < 0.45;
    const corC = tij ? TONS_TIJOLO[c.k % TONS_TIJOLO.length] : r < 0.7 ? CINZAS_FAVELA[Math.floor(rnd(sem, c.k + 61) * CINZAS_FAVELA.length)] : PINTADAS_FAVELA[Math.floor(rnd(sem, c.k + 60) * PINTADAS_FAVELA.length)];
    const fachada = matFachadaFavela(tij, corC), corLaje = CORES_LAJE_FAVELA[c.k % CORES_LAJE_FAVELA.length];
    const altura = (alto - baixo) + andares * ANDAR3D + 0.02;
    const cx = (xa + xb) / 2, cz = (za + zb) / 2;
    const n0 = g.children.length;
    const emb = alto - baixo + 0.02;
    if (emb > 0.03) g.add(pos(bloco(w, emb, d, tij ? fachada : matFachadaFavela(true, TONS_TIJOLO[0])), cx, baixo - 0.02, cz));
    // de que lado fica o beco: casa do canto olha para os dois lados de dentro; a do lado, para o meio
    const bx = c.bx !== undefined ? c.bx : c.k >= 30 ? 0 : -Math.sign(cx), bz = c.bz !== undefined ? c.bz : c.k >= 20 && c.k < 30 ? 0 : -Math.sign(cz);
    // (silhueta, melhoria C) em 35% das casinhas de 2 andares o de cima recua para o lado de fora (terraço sobre o beco,
    // nunca cobrindo-o: o recuo vai para o lado contrário ao beco) e a cobertura varia: duas águas (cumeeira no lado maior),
    // meia-água caindo para o beco, ou a laje plana com caixas d'água de sempre. Cobertura só dentro do lote da casinha.
    const rec = andares === 2 && w > 0.2 && d > 0.2 && rnd(sem, c.k + 111) < 0.35;
    const wt = rec ? w * 0.78 : w, dt = rec ? d * 0.78 : d;
    const cxt = rec ? cx - bx * (w - wt) / 2 : cx, czt = rec ? cz - bz * (d - dt) / 2 : cz;
    for (let i = 0; i < andares; i++) {
      const frente = i === 0 ? 3 : rnd(sem, c.k + 90 + i) < 0.5 ? 0 : 1;
      const lin = s => (s ? frente : 2);
      const linhas = [lin(bx > 0), lin(bx < 0), lin(bz > 0), lin(bz < 0)];
      const ult = rec && i === andares - 1;
      g.add(pos(caixaFavela3d(ult ? wt : w, ult ? dt : d, fachada, matTex('laje', corLaje), linhas), ult ? cxt : cx, alto + i * ANDAR3D, ult ? czt : cz));
      g.add(pos(bloco((ult ? wt : w) + 0.024, 0.022, (ult ? dt : d) + 0.024, matTex('laje', corLaje)), ult ? cxt : cx, alto + (i + 1) * ANDAR3D - 0.011, ult ? czt : cz));
    }
    const yTopo = alto + andares * ANDAR3D;
    const formaT = rnd(sem, c.k + 110);
    const texT = rnd(sem, c.k + 112) < 0.3 ? 'zinco' : 'amianto';
    let coberta = false;
    if (formaT < 0.28 && wt > 0.2 && dt > 0.2) {
      const lado = wt >= dt, vao = lado ? dt : wt;
      const duas = telhado3d(vao, lado ? wt : dt, Math.min(0.14, 0.06 + vao * 0.16), texT);
      if (lado) duas.rotation.y = Math.PI / 2;
      duas.position.set(cxt, yTopo, czt); g.add(duas); coberta = true;
    } else if (formaT < 0.42 && wt > 0.2 && dt > 0.2) {
      const ang = 0.2, noZ = bz !== 0, comp = (noZ ? dt : wt) + 0.05, alto2 = Math.sin(ang) * comp;
      const tel = bloco(wt + (noZ ? 0.05 : 0), 0.016, noZ ? comp : dt + 0.05, matTex(texT));
      tel.position.set(cxt, yTopo + alto2 / 2 + 0.01, czt);
      if (noZ) tel.rotation.x = ang * Math.sign(bz); else tel.rotation.z = -ang * Math.sign(bx);   // o lado baixo cai para o beco
      g.add(tel);
      // empena do lado alto (contrário ao beco) fecha o vão
      g.add(noZ ? pos(bloco(wt, alto2, 0.02, fachada), cxt, yTopo, czt - bz * (dt / 2 - 0.01)) : pos(bloco(0.02, alto2, dt, fachada), cxt - bx * (wt / 2 - 0.01), yTopo, czt));
      coberta = true;
    }
    // pichação de time na parede virada para o beco    // pichação de time na parede virada para o beco (é onde todo mundo passa)
    if (rnd(sem, c.k + 80) < 0.4) {
      const sx = Math.sign(cx) || 1, sz = Math.sign(cz) || 1;
      const viradoX = c.k >= 30 ? false : c.k >= 20 ? true : rnd(sem, c.k + 81) < 0.5;   // canto: sorteia a parede
      const tex = texturaPixoClube(clubeAoAcaso(sem + c.k), Math.floor(rnd(sem, c.k + 82) * 4));
      if (viradoX) {
        const fx = sx > 0 ? xa : xb, hc = h(0.5 + fx, 0.5 + cz);
        decal3d(g, tex, Math.min(0.3, d * 0.95), 0.12, fx - sx * 0.004, hc + 0.03, cz, -sx * Math.PI / 2);
      } else {
        const fz = sz > 0 ? za : zb, hc = h(0.5 + cx, 0.5 + fz);
        decal3d(g, tex, Math.min(0.3, w * 0.95), 0.12, cx, hc + 0.03, fz - sz * 0.004, sz > 0 ? Math.PI : 0);
      }
    }
    if (!coberta && rnd(sem, c.k + 70) < 0.6 && w > 0.15 && d > 0.15) g.add(pos(caixaDagua3d(0.95), cxt + (rnd(sem, c.k + 71) - 0.5) * wt * 0.4, baixo - 0.02 + altura + 0.011, czt + (rnd(sem, c.k + 72) - 0.5) * dt * 0.4));
    if (!coberta && rnd(sem, c.k + 73) < 0.3 && w > 0.2 && d > 0.2) g.add(pos(caixaDagua3d(0.95), cxt - wt * 0.25, baixo - 0.02 + altura + 0.011, czt + dt * 0.25));
    else if (!coberta && rnd(sem, c.k + 75) < 0.08 && w > 0.25 && d > 0.25) gentNaLaje3d(g, cxt, baixo - 0.02 + altura + 0.011, czt, j => rnd(sem + c.k * 7, j));   // churrasco na laje
    const giro = (rnd(sem, c.k + 74) - 0.5) * 0.07, cg = Math.cos(giro), sg = Math.sin(giro);
    for (let i = n0; i < g.children.length; i++) {
      const o = g.children[i], ddx = o.position.x - cx, ddz = o.position.z - cz;
      o.position.x = cx + ddx * cg + ddz * sg; o.position.z = cz - ddx * sg + ddz * cg;
      o.rotation.y += giro;
    }
  }
}

// (27/12, mapa real — pedido do dono: "becos etc.") Beco fino pela linha real do OSM (MAPA_RIO.becos, js/vias-rio3d.js):
// um caminho de cimento de ~0,22 de largura (≈ 2 m) que acompanha o chão do morro; onde o morro é íngreme, cada passo
// vira degrau com espelho e aparece a mureta. O resto do quadrado (longe da linha) fecha com casinhas coladas viradas
// para o beco, como nas fotos do Juramento e do Alemão. Segs = [[x0, z0, x1, z1], ...] em coordenadas do quadrado (0..1).
function becoFino3d(t, segs) {
  const g = new THREE.Group();
  const conc = matCor('#77746d', { roughness: 0.95 }), espelho = matCor('#5d5a54', { roughness: 0.95 });
  const mureta = matCor('#76736c', { roughness: 0.95 });
  const h = (fx, fy) => alturaNoPonto3d(t, Math.max(0, Math.min(1, fx)), Math.max(0, Math.min(1, fy))) * ALT;
  const LARG = 0.22, PASSO = 0.07;
  const distSeg = (px, pz, [x0, z0, x1, z1]) => {
    const dx = x1 - x0, dz = z1 - z0, L2 = dx * dx + dz * dz || 1e-9;
    const u = Math.max(0, Math.min(1, ((px - x0) * dx + (pz - z0) * dz) / L2));
    const qx = x0 + u * dx, qz = z0 + u * dz;
    return [Math.hypot(px - qx, pz - qz), qx, qz];
  };
  const perto = (px, pz) => {
    let best = [9, 0, 0];
    for (const sg of segs) { const r = distSeg(px, pz, sg); if (r[0] < best[0]) best = r; }
    return best;
  };
  // 1) o caminho: um passo a cada PASSO ao longo de cada trecho (só a parte dentro do quadrado)
  for (const [x0, z0, x1, z1] of segs) {
    const comp = Math.hypot(x1 - x0, z1 - z0);
    if (comp < 0.01) continue;
    const ux = (x1 - x0) / comp, uz = (z1 - z0) / comp, ang = Math.atan2(-uz, ux);
    const n = Math.max(1, Math.ceil(comp / PASSO));
    let antes = null;
    for (let i = 0; i < n; i++) {
      const f0 = i / n, f1 = (i + 1) / n, fm = (f0 + f1) / 2;
      const mx = x0 + (x1 - x0) * fm, mz = z0 + (z1 - z0) * fm;
      if (mx < -0.02 || mx > 1.02 || mz < -0.02 || mz > 1.02) { antes = null; continue; }
      const y = h(mx, mz);
      const queda = Math.abs(h(x0 + (x1 - x0) * f1, z0 + (z1 - z0) * f1) - h(x0 + (x1 - x0) * f0, z0 + (z1 - z0) * f0));
      const grossura = 0.05 + queda;
      const d = bloco(comp / n + 0.006, grossura, LARG, conc);
      d.position.set(mx - 0.5, y - grossura + 0.012, mz - 0.5);
      d.rotation.y = ang;
      g.add(d);
      // espelho do degrau (risco escuro na frente de cada passo) onde o morro cai
      if (queda > 0.012) {
        const e = bloco(0.012, 0.014, LARG * 0.98, espelho);
        e.position.set(mx - 0.5, y + 0.001, mz - 0.5); e.rotation.y = ang; g.add(e);
      }
      // mureta baixa nos dois lados quando é escadaria (ladeira forte)
      if (queda > 0.02) for (const lado of [-1, 1]) {
        const m = bloco(comp / n + 0.006, 0.05, 0.022, mureta);
        m.position.set(mx - 0.5 - uz * lado * (LARG / 2 + 0.011), y + 0.005, mz - 0.5 + ux * lado * (LARG / 2 + 0.011));
        m.rotation.y = ang; g.add(m);
      }
      antes = y;
    }
  }
  // 2) as casinhas: grade 4×4 no quadrado; cada célula longe do caminho vira casa (as vizinhas da mesma fileira juntam)
  const viz = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) viz.push(andaresDoVizinho3d(tileEm(t.x + dx, t.y + dy)));
  const andaresViz = Math.max(...viz);
  if (t.area !== 'favela' || !andaresViz) return g;
  const sem = t.x * 977 + t.y * 131, N = 4, L = 1 / N;
  const livre = (i, j) => {
    const xa = i * L, za = j * L;
    for (const [px, pz] of [[xa, za], [xa + L, za], [xa, za + L], [xa + L, za + L], [xa + L / 2, za + L / 2]])
      if (perto(px, pz)[0] < LARG / 2 + 0.04) return false;
    return true;
  };
  for (let j = 0; j < N; j++) {
    let i = 0;
    while (i < N) {
      if (!livre(i, j)) { i++; continue; }
      let k = i;
      while (k + 1 < N && livre(k + 1, j) && k - i < 1) k++;
      const xa = i * L, xb = (k + 1) * L, za = j * L, zb = (j + 1) * L;
      const [, qx, qz] = perto((xa + xb) / 2, (za + zb) / 2);
      const vx = qx - (xa + xb) / 2, vz = qz - (za + zb) / 2;
      // a frente (porta) olha para o beco
      const bx = Math.abs(vx) >= Math.abs(vz) ? Math.sign(vx) : 0, bz = Math.abs(vx) >= Math.abs(vz) ? 0 : Math.sign(vz);
      casinhaDoBeco3d(g, { x0: xa - 0.5 + 0.005, x1: xb - 0.5 - 0.005, z0: za - 0.5 + 0.005, z1: zb - 0.5 - 0.005,
        andares: andaresViz, k: 40 + j * N + i, bx, bz }, sem, h);
      i = k + 1;
    }
  }
  return g;
}

function especial3d(t, o) {
  const g = new THREE.Group();
  const grande = COMERCIO_ZONA_NORTE && { supermercado: supermercado3d, shopping: shopping3d, posto: posto3d }[o.tipo];   // js/comercio3d.js
  if (grande) {
    const dentro = new THREE.Group();
    grande(dentro, t, o);
    dentro.rotation.y = giroParaAcesso3d(t);
    g.add(dentro);
    return pintarPorVertice3d(g);
  }
  switch (o.tipo) {
    case 'caixa': {
      for (const [x, z] of [[-0.15, -0.15], [0.15, -0.15], [0.15, 0.15], [-0.15, 0.15]]) g.add(pos(cilindro3d(0.015, 0.55, matCor('#5f5f5f'), 4), x, 0, z));
      g.add(pos(bloco(0.4, 0.04, 0.4, matCor('#7d7d7d')), 0, 0.55, 0));
      g.add(pos(cilindro3d(0.2, 0.3, matCor('#1f6fc5', { roughness: 0.5 }), 16), 0, 0.59, 0));
      break;
    }
    case 'praca': {
      // (ciclo 22) piso de pedra portuguesa: faixa preta em volta, anéis na árvore, faixas curvas (Largo da Carioca)
      const piso = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), matPedra3d('pedraPraca'));
      piso.rotation.x = -Math.PI / 2; piso.position.y = 0.01; piso.receiveShadow = true; g.add(piso);
      g.add(pos(arvore3d(o.var, 1.2), 0, 0, 0));
      for (const [x, z] of [[-0.3, 0], [0.3, 0]]) g.add(pos(bloco(0.18, 0.04, 0.05, matCor('#8b5a2b')), x, 0.03, z));
      g.add(pos(poste3d(), 0.38, 0, -0.38));
      break;
    }
    case 'arvore': g.add(arvore3d(o.var, 1.1)); break;
    case 'banco': g.add(pos(bloco(0.2, 0.04, 0.06, matCor('#8b5a2b')), 0, 0.04, 0)); break;
    case 'poste': g.add(poste3d()); break;
    case 'posto': {
      g.add(pos(caixa3d(0.32, 0.22, 0.3, matTex('vidro'), matTex('laje')), -0.25, 0, -0.25));
      for (const [x, z] of [[-0.1, 0.25], [0.3, 0.25], [-0.1, -0.05], [0.3, -0.05]]) g.add(pos(cilindro3d(0.02, 0.4, matCor('#e0e0e0'), 6), x, 0, z));
      g.add(pos(bloco(0.6, 0.05, 0.5, matCor('#ff8f00')), 0.1, 0.4, 0.1));
      for (const x of [0, 0.2]) g.add(pos(bloco(0.05, 0.12, 0.04, matCor('#e53935')), x, 0, 0.1));
      break;
    }
    case 'supermercado': {
      g.add(caixa3d(0.85, 0.4, 0.7, matFachada('loja', '#f4f2ec'), matTex('laje')));
      g.add(pos(bloco(0.86, 0.08, 0.71, matCor('#2e7d32')), 0, 0.32, 0));
      const p = placa3d((o.nome || 'SUPERMERCADO').toUpperCase(), '#2e7d32', '#ffffff', 0.7); p.position.set(0, 0.5, 0.36); g.add(p);
      break;
    }
    case 'shopping': {
      g.add(caixa3d(0.92, 0.55, 0.85, matFachada('reboco', '#ece3d0'), matTex('laje')));
      g.add(pos(bloco(0.93, 0.18, 0.86, matTex('vidro')), 0, 0.02, 0));
      g.add(pos(bloco(0.94, 0.07, 0.87, matCor('#c62828')), 0, 0.45, 0));
      const p = placa3d((o.nome || 'SHOPPING').toUpperCase(), '#c62828', '#ffffff', 0.8); p.position.set(0, 0.68, 0.44); g.add(p);
      break;
    }
    case 'largo': {
      const lonas = ['#1e5bb8', '#f2c94c', '#c62828', '#2e7d32'];
      [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].forEach(([x, z], i) => {
        g.add(pos(bloco(0.26, 0.08, 0.2, matCor('#8d6e63')), x, 0, z));
        const lona = telhado3d(0.32, 0.26, 0.1, null); lona.material = matCor(lonas[(i + o.var) % 4]); lona.position.set(x, 0.2, z); g.add(lona);
      });
      break;
    }
    case 'mototaxi': case 'onibus': case 'van': {
      // (sessão 23, revisão) antes: uma laje cinza em 2 postes no MEIO do lote, virada para qualquer lado. Agora o ponto
      // fica na beira do lote, de frente para a rua (no morro, para a escadaria):
      // - ônibus/van: abrigo de metal da prefeitura (teto curvo, painel de vidro atrás, banco), placa de parada no poste;
      // - mototáxi: barraquinha com toldo laranja, banco de madeira, os coletes pendurados e as motos paradas na frente.
      const p = new THREE.Group();
      p.rotation.y = giroParaAcesso3d(t);
      g.add(p);
      const metal = matCor('#5d6b6e'), z0 = 0.3;
      if (o.tipo === 'mototaxi') {
        p.add(pos(bloco(0.36, 0.012, 0.18, matCor('#ff8f00')), 0, 0.24, z0 - 0.02));                       // toldo laranja
        for (const [x, z] of [[-0.16, z0 - 0.09], [0.16, z0 - 0.09], [-0.16, z0 + 0.06], [0.16, z0 + 0.06]]) p.add(pos(cilindro3d(0.006, 0.24, matCor('#777777'), 4), x, 0, z));
        p.add(pos(bloco(0.26, 0.012, 0.05, matCor('#8a6a45')), 0, 0.055, z0 - 0.07));                       // banco de madeira
        for (const x of [-0.11, 0.11]) p.add(pos(bloco(0.01, 0.055, 0.04, matCor('#5b3b22')), x, 0, z0 - 0.07));
        for (let k = 0; k < 4; k++) p.add(pos(bloco(0.03, 0.04, 0.006, matCor('#ff6d00')), -0.1 + k * 0.065, 0.17, z0 - 0.095)); // coletes pendurados
        const pl = placa3d('MOTOTÁXI', '#ff8f00', '#1a1a1a', 0.3); pl.position.set(0, 0.29, z0 + 0.07); p.add(pl);
        for (const [x, cor] of [[-0.14, '#1e5bb8'], [0, '#c62828'], [0.14, '#222222']]) {                 // motos paradas
          p.add(pos(bloco(0.03, 0.035, 0.11, matCor(cor)), x, 0.012, z0 + 0.15));
          p.add(pos(bloco(0.018, 0.025, 0.02, matCor('#2a2a2a')), x, 0.045, z0 + 0.11));
        }
      } else {
        p.add(pos(bloco(0.46, 0.014, 0.16, metal), 0, 0.27, z0));                                           // teto
        p.add(pos(bloco(0.46, 0.012, 0.03, matCor(o.tipo === 'van' ? '#1f7a3a' : '#1f3f99')), 0, 0.258, z0 + 0.075)); // testeira colorida
        for (const x of [-0.21, 0.21]) p.add(pos(bloco(0.012, 0.27, 0.012, metal), x, 0, z0 - 0.06));
        const vidro = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.006).translate(0, 0.08, 0), material3d('vidroAbrigo', () => new THREE.MeshStandardMaterial({ color: '#a9c4cf', roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.45 })));
        vidro.position.set(0, 0.07, z0 - 0.065); p.add(vidro);
        p.add(pos(bloco(0.14, 0.18, 0.012, matCor('#f2c94c')), -0.27, 0.05, z0 - 0.06));                    // painel de propaganda na ponta
        p.add(pos(bloco(0.3, 0.01, 0.045, metal), 0.03, 0.06, z0 - 0.035));                                  // banco
        p.add(pos(cilindro3d(0.005, 0.3, matCor('#777777'), 4), 0.27, 0, z0 + 0.1));                         // poste da placa
        const pl = placa3d(o.tipo === 'van' ? 'VAN' : 'ÔNIBUS', o.tipo === 'van' ? '#1f7a3a' : '#1f3f99', '#ffffff', 0.12);
        pl.position.set(0.27, 0.3, z0 + 0.1); p.add(pl);
        if (o.tipo === 'van') { const c = carro3d('#f1efe9'); c.rotation.y = Math.PI / 2; c.position.set(0, 0, z0 + 0.13); c.scale.setScalar(0.9); p.add(c); }
      }
      break;
    }
    case 'estacao': {
      // plataforma do lado do trilho, cobertura azul e bilheteria
      const ladoMais = quadradoEm(t.x, t.y + 1) && quadradoEm(t.x, t.y + 1).tipo === 'trilho';
      // (sessão 23) pelas fotos de Cascadura, Penha Circular, S. Francisco Xavier e Engenho de Dentro (catálogo):
      // placas de concreto rachadas com LINHA AMARELA na beira e zebrado preto e amarelo nas pontas; cobertura de telha
      // ondulada escura em pilares AZUIS com mão-francesa; placa azul com o nome em branco em 2 postes azuis; banco de
      // ripa com pé azul; lixeira azul.
      const zp = ladoMais ? 0.25 : -0.25, sz = ladoMais ? 1 : -1, azulE = matCor('#2b56a8', { roughness: 0.5 });
      g.add(pos(bloco(0.98, 0.08, 0.44, matTex('plataforma')), 0, 0, zp));
      g.add(pos(bloco(0.98, 0.003, 0.018, matCor('#e6c22e', { roughness: 0.6 })), 0, 0.08, zp + sz * 0.195));   // linha amarela
      for (const ex of [-0.47, 0.47]) g.add(pos(bloco(0.04, 0.004, 0.42, matTex('zebrado')), ex, 0.08, zp));      // zebrado nas pontas
      // cobertura: telha escura levemente inclinada, pilares azuis com mão-francesa
      const tel = bloco(0.86, 0.016, 0.34, matTex('amianto', '#7a7873'));
      tel.position.set(0, 0.47, zp - sz * 0.02); tel.rotation.x = sz * 0.08; g.add(tel);
      for (const x of [-0.33, 0, 0.33]) {
        g.add(pos(bloco(0.022, 0.4, 0.022, azulE), x, 0.08, zp - sz * 0.07));
        const mf = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.16, 0.012), azulE);
        mf.position.set(x, 0.41, zp + sz * 0.0); mf.rotation.x = -sz * 0.9; g.add(mf);
      }
      // placa da estação em 2 postes azuis
      const nomeEst = (o.nome || 'Estação').replace(/^Estação /, '');
      const pl = placa3d(nomeEst, '#1f3f99', '#ffffff', 0.34); pl.position.set(-0.2, 0.27, zp + sz * 0.1); pl.rotation.y = ladoMais ? 0 : Math.PI; g.add(pl);
      for (const x of [-0.36, -0.04]) g.add(pos(bloco(0.01, 0.24, 0.01, azulE), x, 0.08, zp + sz * 0.1));
      // bancos de ripa com pé azul e a lixeira azul
      for (const x of [0.12, 0.3]) {
        g.add(pos(bloco(0.12, 0.008, 0.03, matCor('#8a6a45')), x, 0.115, zp - sz * 0.12));
        for (const lx of [-0.05, 0.05]) g.add(pos(bloco(0.008, 0.035, 0.026, azulE), x + lx, 0.08, zp - sz * 0.12));
      }
      g.add(pos(cilindro3d(0.014, 0.04, azulE, 8), 0.42, 0.08, zp - sz * 0.13));
      g.add(pos(caixa3d(0.32, 0.26, 0.26, matFachada('reboco', '#f1ede4', true), matCor('#1e5bb8')), 0, 0, -zp));
      // passarela por cima das duas linhas do trem, como a de Madureira (foto referencias/15, 1974 e 2019):
      // ABERTA (sem cobertura), laterais de viga de concreto grossa com grade azul de barras em pé por cima,
      // pilares quadrados de concreto, escada em lance reto com paredes laterais de concreto, e sempre lotada.
      // A torre de cá sobe da plataforma; a de lá fica DEPOIS dos dois trilhos, na calçada do outro lado
      // (a 2,5–2,62 do centro), e a escada desce ao longo da calçada, sem fechar a rua.
      const dirZ = ladoMais ? 1 : -1;
      const hP = 0.95, xP = 0.32, zCa = 0.25, zLa = 2.56, wP = 0.24;
      const concreto = matCor('#bdb7ab'), azul = matCor('#2b63b0', { roughness: 0.55 });
      const comp = zLa - zCa, zMeio = dirZ * (zCa + zLa) / 2, topo = hP + 0.05;   // topo = chão da passarela
      g.add(pos(bloco(wP, 0.05, comp + 0.12, concreto), xP, hP, zMeio));
      // grade azul: corrimão de cima + barras em pé (de longe vira uma faixa azul, como na foto)
      const grade = (x0, z0, x1, z1, y0, y1, n) => {
        for (let i = 0; i <= n; i++) {
          const f = i / n, yb = y0 + (y1 - y0) * f;
          g.add(pos(bloco(0.006, 0.04, 0.006, azul), x0 + (x1 - x0) * f, yb, z0 + (z1 - z0) * f));
        }
      };
      for (const lx of [-1, 1]) {
        const xl = xP + lx * (wP / 2 - 0.01);
        // viga lateral: desce abaixo da laje (viga) e sobe acima do piso (mureta), como na foto
        g.add(pos(bloco(0.02, 0.11, comp + 0.12, concreto), xl, hP - 0.04, zMeio));
        g.add(pos(bloco(0.008, 0.008, comp + 0.12, azul), xl, topo + 0.075, zMeio));
        grade(xl, dirZ * (zCa - 0.06), xl, dirZ * (zLa + 0.06), topo + 0.035, topo + 0.035, Math.round(comp / 0.09));
      }
      // pilar quadrado entre as duas linhas (onde não passa trem)
      g.add(pos(bloco(0.07, hP, 0.07, concreto), xP, 0, dirZ * 1.5));
      // ESCADA em lance reto com parede lateral de concreto, corrimão e grade azul, laje inclinada por baixo e pilar no meio.
      // Montada descendo para −x a partir do alto (x = 0); depois é girada e posta em cada ponta da passarela.
      const roupas = ['#c62828', '#1e5bb8', '#f2c94c', '#f1efe9', '#2e7d32', '#222222', '#e57399'];
      const v = o.var || 0;
      // bonequinho: pernas (calça/bermuda), tronco na cor da roupa e cabeça no tom de pele (antes era um bloco colorido inteiro)
      const PELES = ['#8d5524', '#c68642', '#e0ac69', '#5c3a1e', '#f1c27d'];
      const boneco = (cor, k) => {
        const b = new THREE.Group();
        b.add(pos(bloco(0.022, 0.03, 0.016, matCor(k % 3 ? '#2d3a55' : '#3b3b3b')), 0, 0, 0));
        b.add(pos(bloco(0.028, 0.03, 0.018, matCor(cor)), 0, 0.03, 0));
        b.add(pos(bloco(0.016, 0.016, 0.016, matCor(PELES[k % PELES.length])), 0, 0.06, 0));
        return b;
      };
      const escada = (nDeg, pisada, larg, gente) => {
        const e = new THREE.Group();
        for (let i = 0; i < nDeg; i++) {
          const alto = (topo / (nDeg + 1)) * (nDeg - i), esp = topo / (nDeg + 1);
          e.add(pos(bloco(pisada, Math.min(alto, esp + 0.04), larg - 0.02, concreto), -pisada * (i + 0.5), Math.max(0, alto - esp - 0.04), 0));
        }
        const compEsc = pisada * nDeg, xMeio = -compEsc / 2, ang = Math.atan2(topo, compEsc), L = Math.hypot(compEsc, topo);
        const inclinado = (h, w, mat, y, z) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(L, h, w), mat);
          m.position.set(xMeio, y, z); m.rotation.z = ang; m.castShadow = m.receiveShadow = true;
          e.add(m);
        };
        inclinado(0.04, larg, concreto, topo / 2 - 0.06, 0);                       // laje inclinada por baixo dos degraus
        for (const lado of [-1, 1]) {
          const zl = lado * (larg / 2 - 0.005);
          inclinado(0.07, 0.012, concreto, topo / 2 + 0.005, zl);                   // parede lateral de concreto
          inclinado(0.008, 0.008, azul, topo / 2 + 0.075, zl);                      // corrimão azul em cima
          for (let i = 0; i <= 9; i++) { const f = i / 9; e.add(pos(bloco(0.006, 0.04, 0.006, azul), -compEsc * f, topo * (1 - f) + 0.035, zl)); }
        }
        e.add(pos(bloco(0.05, topo / 2 - 0.06, 0.05, concreto), xMeio, 0, 0));    // pilar no meio da escada
        for (let i = 0; i < gente; i++) {                                            // gente subindo e descendo
          const f = 0.15 + i * (0.7 / Math.max(1, gente - 1)), zz = (i % 2 ? 0.025 : -0.025) * larg / 0.12;
          e.add(pos(boneco(roupas[(v + i * 5 + 1) % roupas.length], v + i), -compEsc * f, topo * (1 - f), zz));
        }
        return e;
      };
      // ponta de LÁ: patamar em cima da calçada, em 2 pilares, e a escada descendo ao longo dela (para −x)
      const zEsc = dirZ * zLa;
      for (const px of [xP - 0.09, xP + 0.09]) g.add(pos(bloco(0.05, hP, 0.05, concreto), px, 0, zEsc));
      const escLa = escada(12, 0.07, 0.12, 4);
      escLa.position.set(xP - wP / 2, 0, zEsc); g.add(escLa);
      // ponta de CÁ (sessão 23, revisão): antes era uma torre fechada e parecia que faltava a escada. Agora a passarela
      // termina em 2 pilares e a escada desce do lado da estação, passando por cima da plataforma até a calçada
      // (ao lado da bilheteria, sem bater nela), como as duas escadas da passarela de Madureira.
      const zFim = dirZ * (zCa - 0.06);
      for (const px of [xP - 0.09, xP + 0.09]) g.add(pos(bloco(0.05, hP, 0.05, concreto), px, 0, zFim + dirZ * 0.03));
      const escCa = escada(12, 0.055, 0.16, 3);
      escCa.rotation.y = -dirZ * Math.PI / 2;      // o "−x" da escada vira "longe do trilho"
      escCa.position.set(xP, 0, zFim); g.add(escCa);
      // gente em cima da passarela: a de Madureira está sempre cheia
      for (let i = 0; i < 9; i++) {
        const r1 = ((v * 37 + i * 101) % 97) / 97, r2 = ((v * 53 + i * 59) % 89) / 89;
        g.add(pos(boneco(roupas[(v + i * 3) % roupas.length], v + i * 2), xP + (r1 - 0.5) * (wP - 0.08), topo, dirZ * (zCa + 0.15 + r2 * (comp - 0.25))));
      }
      break;
    }
    default: return null;
  }
  return g;
}

function poste3d() {
  const g = new THREE.Group();
  g.add(cilindro3d(0.01, 0.5, matCor('#5a5a5a'), 5));
  const lamp = bloco(0.06, 0.02, 0.03, matCor('#fff2c0', { emissive: '#ffd27a', emissiveIntensity: 0 }));
  lamp.position.set(0.02, 0.5, 0);
  (g3.lampadas = g3.lampadas || new Set()).add(lamp.material);
  g.add(lamp);
  return g;
}

// Escolhe o modelo certo para a construção
// ---------- MONUMENTOS (sessão 23, landmarks do Cities: Skylines; fotos no catálogo) ----------
// Anel de elipse (semi-eixos a, b) entre as frações r0 e r1, subindo de y0 a y1, numa cor: arquibancada e cobertura.
function anelElipse3d(a, b, r0, r1, y0, y1, seg, cor) {
  const pos = [], cores = [], c = new THREE.Color(cor);
  for (let i = 0; i < seg; i++) {
    const t0 = (i / seg) * Math.PI * 2, t1 = ((i + 1) / seg) * Math.PI * 2;
    const P = (r, y, t) => [a * r * Math.cos(t), y, b * r * Math.sin(t)];
    const ii = P(r0, y0, t0), oi = P(r1, y1, t0), oj = P(r1, y1, t1), ij = P(r0, y0, t1);
    for (const p of [ii, oj, oi, ii, ij, oj]) { pos.push(...p); cores.push(c.r, c.g, c.b); }   // virado para cima/dentro
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  geo.computeVertexNormals();
  return geo;
}
function texturasMonumentos3d() {
  if (g3.tex.maracanaFachada) return;
  // fachada do Maracanã (fotos 2–5): faixas brancas das vigas das arquibancadas e, entre elas, o vão escuro com os pilares
  texturaCanvas('maracanaFachada', 128, 128, (g, w, h) => {
    g.fillStyle = '#3d4247'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#9aa0a4'; for (let x = 0; x < w; x += 16) { g.fillRect(x + 2, 0, 5, h); }   // pilares
    g.fillStyle = '#f1f0ea'; for (const [y, a] of [[0, 18], [52, 14], [94, 10], [118, 10]]) g.fillRect(0, y, w, a);   // faixas brancas
    g.fillStyle = 'rgba(0,0,0,0.18)'; for (const y of [18, 66, 104]) g.fillRect(0, y, w, 3);
  });
  // gramado do estádio: listras de corte, linhas brancas, grande área, círculo central
  texturaCanvas('gramado', 256, 160, (g, w, h) => {
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#3f8f3a' : '#4c9e44'; g.fillRect((i * w) / 12, 0, w / 12 + 1, h); }
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2;
    g.strokeRect(10, 8, w - 20, h - 16); g.beginPath(); g.moveTo(w / 2, 8); g.lineTo(w / 2, h - 8); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, 20, 0, Math.PI * 2); g.stroke();
    for (const x of [10, w - 10 - 36]) g.strokeRect(x, h / 2 - 36, 36, 72);
    for (const x of [10, w - 10 - 14]) g.strokeRect(x, h / 2 - 16, 14, 32);
  }, false);
}
// MARACANÃ (fotos 1–6 do catálogo): elipse com a cobertura de membrana BRANCA em anel caindo para dentro, fachada de faixas
// brancas e pilares, arquibancada azul embaixo e amarela em cima, gramado listrado, rampas compridas e a esplanada de concreto.
// No jogo ocupa 3 × 3 quadrados (o de verdade tem uns 300 m: os landmarks do Cities também são encolhidos).
function maracana3d(t, o) {
  texturasMonumentos3d();
  const g = new THREE.Group();
  const a = 1.3, b = 1.1, H = 0.56;
  const matCores = material3d('monumentoCores', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
  // esplanada de concreto claro
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 2.96), matTex('laje', '#cfcac0'));
  piso.rotation.x = -Math.PI / 2; piso.position.y = 0.012; piso.receiveShadow = true; g.add(piso);
  // fachada: cilindro aberto achatado em elipse, com a textura repetida em volta
  const fach = new THREE.CylinderGeometry(1, 1, H, 64, 1, true);
  const uv = fach.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 30);
  fach.scale(a, 1, b).translate(0, H / 2, 0);
  const fachada = new THREE.Mesh(fach, material3d('maracanaFachada', () => new THREE.MeshStandardMaterial({ map: g3.tex.maracanaFachada, roughness: 0.85, side: THREE.DoubleSide })));
  fachada.castShadow = true; fachada.receiveShadow = true; g.add(fachada);
  // dentro: chão verde, gramado, arquibancada de baixo (azul), faixa branca, arquibancada de cima (amarela)
  const chao = new THREE.Mesh(new THREE.CircleGeometry(1, 48).scale(a * 0.58, b * 0.58, 1), matCor('#3f8a3a'));
  chao.rotation.x = -Math.PI / 2; chao.position.y = 0.03; g.add(chao);
  const campo = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.7), material3d('gramado', () => new THREE.MeshStandardMaterial({ map: g3.tex.gramado, roughness: 0.9 })));
  campo.rotation.x = -Math.PI / 2; campo.position.y = 0.036; campo.receiveShadow = true; g.add(campo);
  for (const [r0, r1, y0, y1, cor] of [[0.57, 0.79, 0.05, 0.24, '#2456b0'], [0.79, 0.81, 0.24, 0.27, '#f4f3ee'], [0.81, 0.99, 0.27, 0.48, '#e9b923'], [0.99, 1.0, 0.48, H, '#f4f3ee']]) {
    const m = new THREE.Mesh(anelElipse3d(a, b, r0, r1, y0, y1, 64, cor), matCores); m.receiveShadow = true; g.add(m);
  }
  // a cobertura de membrana branca: anel largo que cai para dentro, com o anel de tração escuro na beira e os refletores
  const tetoMat = material3d('membrana', () => new THREE.MeshStandardMaterial({ color: '#f7f6f1', roughness: 0.55, side: THREE.DoubleSide }));
  const teto = new THREE.Mesh(anelElipse3d(a, b, 0.7, 1.04, H - 0.04, H + 0.07, 64, '#ffffff'), tetoMat); teto.castShadow = true; g.add(teto);
  g.add(new THREE.Mesh(anelElipse3d(a, b, 0.68, 0.7, H - 0.03, H - 0.04, 64, '#4a4f55'), matCores));
  const luz = matCor('#fff6d8', { emissive: '#ffe9b0', emissiveIntensity: 0 });
  (g3.lampadas = g3.lampadas || new Set()).add(luz);
  for (let i = 0; i < 16; i++) { const th = (i / 16) * Math.PI * 2; g.add(pos(bloco(0.04, 0.02, 0.04, luz), a * 0.69 * Math.cos(th), H - 0.06, b * 0.69 * Math.sin(th))); }
  // rampas compridas (foto 2: a rampa chegando na fachada), uma de cada lado, sobre pilares
  const concreto = matTex('laje', '#d8d4cc');
  for (const [lado, gx] of [[1, 0], [-1, Math.PI / 2]]) {
    const r = new THREE.Group();
    const comp = 0.5, alt = 0.3, ang = Math.atan2(alt, comp);
    const laje = bloco(0.26, 0.03, Math.hypot(comp, alt), concreto);
    laje.rotation.x = ang; laje.position.set(0, alt / 2 - 0.01, 0); r.add(laje);
    for (const x of [-0.13, 0.13]) { const m = bloco(0.014, 0.05, Math.hypot(comp, alt), matCor('#f1f0ea')); m.rotation.x = ang; m.position.set(x, alt / 2 + 0.01, 0); r.add(m); }
    for (const z of [-0.12, 0.08]) r.add(pos(bloco(0.04, alt / 2 + z * 0.6, 0.04, concreto), 0, 0, z));
    r.position.set(0, 0, lado * (b + comp / 2 - 0.02)); if (lado < 0) r.rotation.y = Math.PI;
    const giro = new THREE.Group(); giro.rotation.y = gx; giro.add(r); g.add(giro);
  }
  // placa com o nome na entrada e palmeiras nos cantos da esplanada
  const placa = placa3d('MARACANÃ', '#1f4fa8', '#ffffff', 0.6); placa.position.set(0.55, 0.12, b + 0.32); g.add(placa);
  [[-1.3, 1.3], [1.3, 1.3], [1.3, -1.3], [-1.3, -1.3]].forEach(([x, z], i) => g.add(pos(arvore3d(Math.abs(Math.round(o.var)) + i * 17, 1.2), x, 0, z)));
  return g;
}
// CRISTO REDENTOR (fotos 7–11): estátua cinza-clara de pedra-sabão, túnica com dobras, braços abertos, pedestal escuro e o
// mirante em terraços com grade e turistas, no pico de pedra no meio da mata. Iluminado de noite.
function cristo3d(t, o) {
  const g = new THREE.Group();
  const piso = matTex('laje', '#c9c4ba'), grade = matCor('#f2f1ec');
  g.add(pos(bloco(0.9, 0.05, 0.9, piso), 0, 0, 0));
  g.add(pos(bloco(0.46, 0.08, 0.46, piso), 0, 0.05, 0));
  for (const [w, y, k] of [[0.9, 0.05, 0.445], [0.46, 0.13, 0.225]]) for (const [x, z, rx] of [[0, k, 0], [0, -k, 0], [k, 0, 1], [-k, 0, 1]]) g.add(pos(bloco(rx ? 0.008 : w, 0.035, rx ? w : 0.008, grade), x, y, z));
  for (let i = 0; i < 4; i++) g.add(pos(bloco(0.14, 0.02 * (i + 1), 0.04, piso), 0, 0, 0.25 + i * 0.04 * 0 + (3 - i) * 0.035));   // escadinha
  g.add(pos(bloco(0.26, 0.42, 0.26, matCor('#57534d', { roughness: 0.9 })), 0, 0.13, 0));
  // a estátua (material próprio que acende de noite, como nos holofotes)
  const pedra = material3d('pedraSabao', () => {
    const m = new THREE.MeshStandardMaterial({ color: '#d9d5ca', roughness: 0.85, emissive: new THREE.Color('#6a7090'), emissiveIntensity: 0 });
    (g3.matNoite = g3.matNoite || []).push(m); return m;
  });
  const s = new THREE.Group();
  const perfil = [[0.06, 0], [0.056, 0.2], [0.046, 0.4], [0.05, 0.52], [0.062, 0.6], [0.058, 0.635], [0.03, 0.65], [0, 0.655]].map(([r, y]) => new THREE.Vector2(r, y));
  const corpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 16), pedra); corpo.castShadow = true; s.add(corpo);
  for (let i = 0; i < 6; i++) { const d = bloco(0.008, 0.42, 0.01, pedra); const th = (i / 6) * Math.PI * 2; d.position.set(Math.cos(th) * 0.05, 0.02, Math.sin(th) * 0.05); s.add(d); }   // dobras da túnica
  for (const l of [-1, 1]) {
    const braco = bloco(0.36, 0.04, 0.045, pedra); braco.position.set(l * 0.2, 0.59, 0); braco.rotation.z = -l * 0.04; s.add(braco);
    const manga = bloco(0.14, 0.08, 0.02, pedra); manga.position.set(l * 0.1, 0.52, 0); s.add(manga);
    const mao = bloco(0.03, 0.035, 0.03, pedra); mao.position.set(l * 0.39, 0.565, 0); mao.rotation.z = l * 0.4; s.add(mao);
  }
  s.add(pos(cilindro3d(0.018, 0.03, pedra, 8), 0, 0.65, 0));
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), pedra); cabeca.scale.set(1, 1.2, 1); cabeca.position.y = 0.715; s.add(cabeca);
  s.scale.setScalar(3.4); s.position.y = 0.55; g.add(s);   // grande: um landmark tem que aparecer da cidade toda
  // turistas no mirante (tirando a foto de braços abertos) e os holofotes
  const roupas = ['#c62828', '#1e5bb8', '#f2c94c', '#2e7d32', '#ffffff'].map(c => matCor(c));
  for (let i = 0; i < 18; i++) {
    const th = rnd(o.var, 200 + i) * Math.PI * 2, r = 0.27 + rnd(o.var, 230 + i) * 0.15;
    const p = bloco(0.018, 0.05, 0.014, roupas[i % roupas.length]); p.position.set(Math.cos(th) * r, 0.05, Math.sin(th) * r); g.add(p);
  }
  for (const [x, z] of [[0.2, 0.2], [-0.2, 0.2], [0.2, -0.2], [-0.2, -0.2]]) g.add(pos(bloco(0.03, 0.025, 0.03, matCor('#2b2b2b')), x, 0.13, z));
  // de frente para a cidade e o mar
  g.rotation.y = Math.atan2(N / 2 - t.x, N / 2 - t.y);
  return g;
}

function modelo3d(t) {
  const o = t.obra;
  if (o.tipo === 'parte') return null;               // pedaço do Maracanã: o modelo é do quadrado do centro
  if (o.tipo === 'maracana') return maracana3d(t, o);
  if (o.tipo === 'cristo') return cristo3d(t, o);
  if (MODELO_DO_MARCO[o.tipo]) return marco3d(t, o);   // Igreja da Penha, Mercadão... (js/marcos3d.js)
  if (o.tipo === 'casa') return noSuburbio(t) ? casaSuburbio3d(t, o) : casaFavela3d(t, o);
  if (o.tipo === 'escadaria') return escadaria3d(t);
  const esp = especial3d(t, o);
  if (esp) return esp;
  if (ehServico(o.tipo) || ehIndustria(o.tipo)) return servico3d(t, o);
  if (ehComercio(o.tipo)) return loja3d(t, o);
  return servico3d(t, o);
}

// ---------- Juntar as peças de uma construção (bem mais leve para desenhar) ----------
// Cada material vira uma malha só: uma casa de 12 peças vira 3 ou 4 desenhos.
function mesclarGrupo3d(grupo) {
  grupo.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(grupo.matrixWorld).invert();
  const baldes = new Map();
  grupo.traverse(m => {
    if (!m.isMesh) return;
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const P = geo.attributes.position, Nn = geo.attributes.normal, U = geo.attributes.uv, C = geo.attributes.color;
    const grupos = geo.groups.length ? geo.groups : [{ start: 0, count: P.count, materialIndex: 0 }];
    for (const gr of grupos) {
      const mat = mats[gr.materialIndex] || mats[0];
      let b = baldes.get(mat);
      if (!b) { b = { p: [], n: [], u: [], c: [] }; baldes.set(mat, b); }
      for (let i = gr.start; i < gr.start + gr.count; i++) {
        b.p.push(P.getX(i), P.getY(i), P.getZ(i));
        if (mat.vertexColors) { if (C) b.c.push(C.getX(i), C.getY(i), C.getZ(i)); else b.c.push(1, 1, 1); }   // (sessão 23) guarda a cor por vértice (copa da palmeira)
        if (Nn) b.n.push(Nn.getX(i), Nn.getY(i), Nn.getZ(i)); else b.n.push(0, 1, 0);
        if (U) b.u.push(U.getX(i), U.getY(i)); else b.u.push(0, 0);
      }
    }
    geo.dispose();
  });
  const novo = new THREE.Group();
  for (const [mat, b] of baldes) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
    if (b.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true; m.receiveShadow = true;
    // (ciclo 05, desempenho) peça PEQUENA ou chapa fina (caixa d'água, antena, ar-condicionado, vaso, decalque de picho)
    // não entra no passe de sombra: a esta distância a sombra dela não se vê, e cada peça dessas custa uma chamada por moldura
    g.computeBoundingBox();
    const tam = new THREE.Vector3(); g.boundingBox.getSize(tam);
    if (Math.hypot(tam.x, tam.y, tam.z) <= 0.26 || Math.min(tam.x, tam.y, tam.z) <= 0.05) m.castShadow = false;
    novo.add(m);
  }
  return novo;
}

// ---------- Sincronizar: cria/atualiza só as construções que mudaram ----------

function assinaturaObra3d(t) {
  const o = t.obra;
  // a escadaria muda de forma quando um vizinho vira escadaria ou rua (curvas)
  // (sessão 23) a casa da favela muda quando um vizinho vira (ou deixa de ser) beco: o puxadinho em balanço depende disso
  const becos = o.tipo === 'casa' && t.area === 'favela' ? [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => { const v = tileEm(t.x + dx, t.y + dy); return v && v.obra && v.obra.tipo === 'escadaria' ? 1 : 0; }).join('') : '';
  const rua = o.tipo === 'casa' && noSuburbio(t) ? giroParaRua3d(t).toFixed(2) + (o.nivel >= 3 ? vizinhosCondo3d(t) : '') + (ehBotecoDeEsquina3d(t) ? 'B' + ruasDoLote3d(t).join(';') : '') : ehComercio(o.tipo) || ['onibus', 'van', 'mototaxi'].includes(o.tipo) || SERVICOS_COM_FRENTE.includes(o.tipo) ? giroParaAcesso3d(t).toFixed(2) : MODELO_DO_MARCO[o.tipo] ? giroDoMarco3d(t).toFixed(2) : '';
  const extra = o.tipo === 'escadaria' ? ladosDaEscada(t).map(l => l.join(',')).join(';') + '|' + vizinhosDaEscada3d(t) + '|' + ((typeof linhaDoBeco3d === 'function' && (linhaDoBeco3d(t) || []).length) || 0) : becos + rua;
  return [o.tipo, o.nivel, o.var, o.fogo ? 1 : 0, zonaFechada(t.zona) ? 1 : 0, t.h, extra].join('|');
}

function sincronizarObras3d() {
  if (!g3.tex.reboco) texturasFachada();
  const vistos = new Set();
  let temCristo = false, temCapela = false;
  for (const t of estado.tiles) {
    if (!t.obra) continue;
    if (t.obra.tipo === 'cristo') temCristo = t;
    if (t.obra.tipo === 'capela') temCapela = t;
    const chave = t.x + ',' + t.y;
    vistos.add(chave);
    const ass = assinaturaObra3d(t);
    const atual = g3.obras.get(chave);
    if (atual && atual.assinatura === ass) continue;
    if (atual) g3.grupoObras.remove(atual.grupo);
    const bruto = modelo3d(t);
    if (!bruto) continue;
    let base = t.obra.tipo === 'escadaria' || chaoDeGrama(t.obra.tipo) ? (t.obra.tipo === 'escadaria' ? 0 : alturaNoPonto3d(t, 0.5, 0.5) * ALT) : t.h * ALT;
    if (t.area === 'favela' && t.obra.tipo !== 'escadaria' && !chaoDeGrama(t.obra.tipo)) {
      // encaixada na encosta: o chão da casa fica entre o ponto alto e o baixo; embaixo, o embasamento de tijolo/concreto
      const k = cantos3d(t).map(h => h * ALT);
      const alto = Math.max(...k), baixo = Math.min(...k);
      base = baixo + (alto - baixo) * (t.obra.tipo === 'capela' ? 0.25 : 0.6);   // (a pedra da capela sai de dentro do morro)
      const emb = base - baixo + 0.05;
      if (emb > 0.06) {
        const pe = caixa3d(LADO_FAVELA, emb, LADO_FAVELA, t.obra.tipo === 'cristo' || t.obra.tipo === 'capela' ? matCor('#6e6962', { roughness: 1 }) : rnd(t.obra.var, 77) < 0.5 ? matTex('tijoloCego') : matFachada('reboco', '#bdb6a8'), matTex('laje'));
        pe.position.y = -emb;
        bruto.add(pe);
      }
    }
    if (t.obra.tipo === 'escadaria') base = 0;
    const grupo = mesclarGrupo3d(bruto);
    // (ciclo 05, desempenho) a escadaria do beco fica espremida entre as casas: a sombra dela não se vê a esta distância
    if (t.obra.tipo === 'escadaria') grupo.traverse(o => { if (o.isMesh) o.castShadow = false; });
    grupo.position.set(t.x + 0.5, base, t.y + 0.5);
    grupo.userData.tile = t;
    // altura do topo (para os avisos ficarem em cima)
    const caixaLimite = new THREE.Box3().setFromObject(grupo);
    grupo.userData.topo = caixaLimite.max.y;
    g3.grupoObras.add(grupo);
    g3.obras.set(chave, { assinatura: ass, grupo });
  }
  for (const [chave, item] of g3.obras) {
    if (!vistos.has(chave)) { g3.grupoObras.remove(item.grupo); g3.obras.delete(chave); }
  }
  // só existe um Cristo: quando o jogador ergue o dele no morro, o do Corcovado ao longe some
  if (g3.cristo) g3.cristo.visible = !temCristo;
  // janelas acesas e postes de noite
  const noite = 1 - (g3.luz != null ? g3.luz : 1);   // (luz 0 = noite fechada: "g3.luz || 1" apagava as janelas)
  for (const m of g3.matNoite || []) m.emissiveIntensity = noite * 1.6;
  if (g3.lampadas) for (const m of g3.lampadas) m.emissiveIntensity = noite * 2;
  // a clareira do Cristo: a mata do topo é montada uma vez; quando o Cristo aparece/some, remonta sem as árvores em volta dele
  const chaveCristo = [temCristo, temCapela].map(q => q ? q.x + ',' + q.y : '').join('|');
  if (g3.enfeiteMontado && g3.cristoDoEnfeite !== chaveCristo) { g3.grupoEnfeite.clear(); g3.enfeiteMontado = false; }
  if (!g3.enfeiteMontado) { g3.cristoDoEnfeite = chaveCristo; montarEnfeite3d(); g3.enfeiteMontado = true; }
}

// ---------- A cidade de enfeite em volta (arredores): muitas casas, por isso "instanciadas" (leve) ----------

function montarEnfeite3d() {
  const listas = { favela: [], tijolo: [], sobrado: [], telhado: [], predio: [], laje: [], caixa: [], arvore: [], pedra: [] };
  const r = sorte3(123);
  for (const t of arredores) {
    if (!t.enfeite) continue;
    const cx = t.x + 0.5, cz = t.y + 0.5;
    if (t.enfeite === 'favela') {
      // (sessão 21) no Rio não tem subúrbio no morro: a favela da serra é igual à favela de longe — casinhas BAIXAS,
      // pequenas, coladas e meio tortas, com embasamento curto (embasamento alto com janela vira "prédio na encosta")
      const n = 3 + Math.floor(rnd(t.semente, 1) * 3);
      for (let i = 0; i < n; i++) {
        const fx = 0.18 + rnd(t.semente, i + 40) * 0.64, fy = 0.18 + rnd(t.semente, i + 50) * 0.64;
        const pw = 0.34 + rnd(t.semente, i + 60) * 0.22, pd = 0.34 + rnd(t.semente, i + 70) * 0.22;
        const lim = v => Math.max(0, Math.min(1, v));
        const hc = alturaNoPonto3d(t, fx, fy) * ALT;
        const hMin = Math.min(...[[fx - pw / 2, fy - pd / 2], [fx + pw / 2, fy - pd / 2], [fx + pw / 2, fy + pd / 2], [fx - pw / 2, fy + pd / 2]]
          .map(([a, b]) => alturaNoPonto3d(t, lim(a), lim(b)) * ALT));
        const base = Math.max(hMin, hc - 0.15) - 0.05;
        const andares = 1 + Math.floor(Math.pow(rnd(t.semente, i + 6), 1.7) * 3);
        const topo = hc + andares * ANDAR3D;
        const r = rnd(t.semente, i + 80), giro = (rnd(t.semente, i + 90) - 0.5) * 0.7;
        const cor = r < 0.82 ? CINZAS_FAVELA[Math.floor(rnd(t.semente, i + 8) * CINZAS_FAVELA.length)]
          : PINTADAS_FAVELA[Math.floor(rnd(t.semente, i + 8) * PINTADAS_FAVELA.length)];
        (r < 0.55 ? listas.tijolo : listas.favela).push({ x: t.x + fx, y: base, z: t.y + fy, w: pw, h: topo - base, d: pd, cor, giro });
        listas.laje.push({ x: t.x + fx, y: topo, z: t.y + fy, w: pw + 0.01, h: 0.03, d: pd + 0.01, giro, cor: CORES_LAJE[Math.floor(rnd(t.semente, i + 20) * CORES_LAJE.length)] });
        if (rnd(t.semente, i + 12) < 0.55) listas.caixa.push({ x: t.x + fx + (rnd(t.semente, i + 30) - 0.5) * pw * 0.4, y: topo + 0.03, z: t.y + fy + (rnd(t.semente, i + 31) - 0.5) * pd * 0.4 });
      }
    } else if (t.enfeite === 'sobrado') {
      const andares = 2 + (rnd(t.semente, 1) < 0.3 ? 1 : 0);
      listas.sobrado.push({ x: cx, y: 0, z: cz, w: 0.64, h: andares * ANDAR3D, d: 0.6, cor: CORES_SOBRADO[t.semente % CORES_SOBRADO.length] });
      listas.laje.push({ x: cx, y: andares * ANDAR3D, z: cz, w: 0.66, h: 0.04, d: 0.62, cor: '#a8a39a' });
      listas.caixa.push({ x: cx - 0.18, y: andares * ANDAR3D + 0.04, z: cz - 0.16 });
      if (rnd(t.semente, 21) < 0.45) listas.arvore.push({ x: t.x + 0.86, z: t.y + 0.86, s: 0.85, sem: t.semente });
    } else if (t.enfeite === 'casa') {
      listas.sobrado.push({ x: cx, y: 0, z: cz, w: 0.56, h: ANDAR3D, d: 0.5, cor: CORES_PINTURA[t.semente % CORES_PINTURA.length] });
      listas.telhado.push({ x: cx, y: ANDAR3D, z: cz, w: 0.6, h: 0.18, d: 0.56 });
      if (rnd(t.semente, 21) < 0.5) listas.arvore.push({ x: t.x + 0.82, z: t.y + 0.2, s: 0.8, sem: t.semente });
    } else if (t.enfeite === 'predio') {
      const andares = t.andares + 1;
      listas.predio.push({ x: cx, y: 0, z: cz, w: 0.74, h: andares * ANDAR3D, d: 0.74, cor: CORES_PINTURA[t.semente % CORES_PINTURA.length] });
      listas.laje.push({ x: cx, y: andares * ANDAR3D, z: cz, w: 0.76, h: 0.04, d: 0.76, cor: '#a8a39a' });
      listas.caixa.push({ x: cx + 0.15, y: andares * ANDAR3D + 0.04, z: cz + 0.12 });
    } else if (t.enfeite === 'arvore') {
      listas.arvore.push({ x: cx + 0.1, z: cz - 0.05, s: 1.1, sem: t.semente });
      if (rnd(t.semente, 7) < 0.7) listas.arvore.push({ x: cx - 0.25, z: cz + 0.2, s: 0.9, sem: t.semente + 3 });
    }
  }
  // árvores da mata da serra (muitas, baratinhas) e mato no morro jogável
  for (const t of arredores) {
    if (t.tipo !== 'serra' || t.enfeite) continue;
    const k = cantos3d(t);
    if (inclinacao(k) >= 2.6 && rnd(t.x * 31 + t.y * 17, 9) < 0.6) continue; // paredão de pedra
    // (sessão 23) mancha de mata fechada (3 copas grandes encostadas) ou capim com árvore solta
    const mm = manchaMataLonge(t.x + 0.5, t.y + 0.5);
    const nArv = mm > MATA_LIMITE ? 3 : r() < 0.3 ? 1 : 0;
    for (let i = 0; i < nArv; i++) {
      const fx = 0.15 + r() * 0.7, fy = 0.15 + r() * 0.7;
      listas.arvore.push({ x: t.x + fx, z: t.y + fy, s: (mm > MATA_LIMITE ? 1.3 : 0.9) + r() * 0.7, sem: t.x * 7 + t.y + i, h: alturaNoPonto3d(t, fx, fy) * ALT, mata: true });
    }
  }
  const cristo = estado.tiles.find(q => q.obra && q.obra.tipo === 'cristo'), capela = estado.tiles.find(q => q.obra && q.obra.tipo === 'capela');
  // (V3 lote 3) granito à mostra no alto do morro (como no Juramento): numa mancha do topo a mata abre e ficam lajes de
  // pedra cinzenta, sem árvores por cima — é o que se vê nas fotos do alto (v3-04/v3-05).
  const GRANITO_NO_TOPO = true;
  for (const t of estado.tiles) {
    if (t.tipo !== 'mata' || (cristo && distancia(t, cristo) <= 1) || (capela && distancia(t, capela) <= 1)) continue;   // clareira do mirante do Cristo e da capela
    const sem = t.x * 31 + t.y * 17;
    if (GRANITO_NO_TOPO && rnd(sem, 12) < 0.45) {
      for (let i = 0; i < 3; i++) {
        const fx = 0.2 + rnd(sem, i + 14) * 0.6, fy = 0.2 + rnd(sem, i + 20) * 0.6;
        listas.pedra.push({ x: t.x + fx, z: t.y + fy, y: alturaNoPonto3d(t, fx, fy) * ALT - 0.02, s: 0.8 + rnd(sem, i + 26) * 0.8, sem: sem + i });
      }
      continue;
    }
    for (let i = 0; i < 3; i++) {
      const fx = 0.15 + r() * 0.7, fy = 0.15 + r() * 0.7;
      listas.arvore.push({ x: t.x + fx, z: t.y + fy, s: 1.2 + r() * 0.5, sem: t.x * 7 + t.y + i, h: alturaNoPonto3d(t, fx, fy) * ALT, mata: true });
    }
  }
  // árvores na calçada do subúrbio (as amendoeiras)
  for (const t of [...estado.tiles, ...arredores]) {
    if (t.tipo !== 'rua' || t.trilho || t.ponte) continue;
    const sem = t.x * 31 + t.y * 17;
    if (rnd(sem, 2) < 0.3 && (t.x >= M - 1 || t.y >= M - 1)) listas.arvore.push({ x: t.x + 0.2, z: t.y + 0.08, s: 0.75, sem });
  }

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const qGiro = new THREE.Quaternion(), eixoY = new THREE.Vector3(0, 1, 0);
  const instanciar = (lista, geo, mat, comCor) => {
    if (!lista.length) return;
    const inst = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((it, i) => {
      v.set(it.x, it.y, it.z); s.set(it.w, it.h, it.d);
      m4.compose(v, it.giro ? qGiro.setFromAxisAngle(eixoY, it.giro) : q, s);
      inst.setMatrixAt(i, m4);
      if (comCor) inst.setColorAt(i, new THREE.Color(it.cor));
    });
    inst.castShadow = true; inst.receiveShadow = true;
    inst.frustumCulled = false;   // (sessão 21) senão o three só olha a "bola" de UMA caixa no canto 0,0 e some tudo
    g3.grupoEnfeite.add(inst);
  };
  // caixa unitária com UV para ~2 andares × 2 janelas (fica bom de longe)
  const caixaUnit = (repU, repV) => {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * repU, uv.getY(i) * repV);
    return geo.translate(0, 0.5, 0);
  };
  instanciar(listas.favela, caixaUnit(1, 2), matFachada('reboco', '#ffffff', true), true);
  instanciar(listas.tijolo, caixaUnit(1, 2), matFachada('tijolo', null, true), false);
  instanciar(listas.sobrado, caixaUnit(1.3, 2), matFachada('reboco', '#ffffff', true), true);
  instanciar(listas.predio, caixaUnit(1.5, 4), matFachada('predio', '#ffffff', true), true);
  instanciar(listas.laje, caixaUnit(1, 1), matTex('laje'), false);
  // telhados de duas águas (prisma)
  if (listas.telhado.length) {
    const forma = new THREE.Shape(); forma.moveTo(-0.5, 0); forma.lineTo(0.5, 0); forma.lineTo(0, 1); forma.lineTo(-0.5, 0);
    const geo = new THREE.ExtrudeGeometry(forma, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
    instanciar(listas.telhado, geo, matTex('telha'), false);
  }
  // caixas d'água
  instanciar(listas.caixa.map(c => ({ ...c, w: 1, h: 1, d: 1 })), new THREE.CylinderGeometry(0.07, 0.07, 0.08, 8).translate(0, 0.04, 0), matCor('#1f6fc5', { roughness: 0.5 }), false);
  // árvores: tronco + copa (duas malhas instanciadas)
  if (listas.arvore.length) {
    const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.04, 0.24, 5).translate(0, 0.12, 0), matCor('#5b3b22'), listas.arvore.length);
    const geoCopa = new THREE.IcosahedronGeometry(0.2, 1);
    const copa = new THREE.InstancedMesh(geoCopa, new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), listas.arvore.length * 2);
    const tons = ['#2f6128', '#3e7a33', '#4b8a3c', '#356c2d', '#2c5427'];
    let k = 0;
    listas.arvore.forEach((a, i) => {
      const h = a.h !== undefined ? a.h : 0;
      m4.compose(v.set(a.x, h, a.z), q, s.set(a.s, a.s, a.s)); tronco.setMatrixAt(i, m4);
      for (let j = 0; j < 2; j++) {
        const dx = j ? 0.07 : -0.03, dz = j ? -0.05 : 0.04, esc = a.s * (j ? 0.8 : 1.05);
        m4.compose(v.set(a.x + dx * a.s, h + (0.3 + j * 0.08) * a.s, a.z + dz * a.s), q, s.set(esc, esc * 0.85, esc));
        copa.setMatrixAt(k, m4);
        // (sessão 23) na mata da serra, a mesma cor das copas de longe (com quaresmeira e ipê de vez em quando)
        copa.setColorAt(k, a.mata && typeof corDaCopa3d === 'function' ? corDaCopa3d(a.sem * 3 + j, new THREE.Color()) : new THREE.Color(tons[(((a.sem + j) % tons.length) + tons.length) % tons.length]));
        k++;
      }
    });
    for (const im of [tronco, copa]) { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; g3.grupoEnfeite.add(im); }
  }
  // (V3 lote 3) lajes de granito do alto do morro (instanciadas: uma chamada de desenho)
  if (listas.pedra.length) {
    const inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), listas.pedra.length);
    const tons = ['#8d877c', '#7d776d', '#9a948a', '#837c6c'];
    listas.pedra.forEach((a, i) => {
      m4.compose(v.set(a.x, a.y, a.z), q.identity(), s.set(a.s * 1.25, a.s * 0.55, a.s));
      inst.setMatrixAt(i, m4);
      inst.setColorAt(i, new THREE.Color(tons[a.sem % tons.length]));
    });
    inst.castShadow = true; inst.receiveShadow = true; inst.frustumCulled = false; g3.grupoEnfeite.add(inst);
  }
}

// ---------- Mato, arbustos e bananeiras no terreno vazio do morro (refeito quando o mapa muda) ----------
function montarMato3d() {
  if (g3.mato) { g3.cena.remove(g3.mato); g3.mato.traverse(o => o.geometry && o.geometry.dispose()); }
  const g = new THREE.Group();
  const arbustos = [], bananeiras = [], arvores = [], capins = [], pedras = [], quintais = [];
  // (V3 lote 3) árvores entre as casas da favela. Na cidade cheia não há lote vazio (medido: 0 de 215), por isso a árvore
  // nasce na fresta entre dois lotes — como nas fotos (v3-05), onde as árvores passam por cima dos telhados.
  const VEGETACAO_NA_FAVELA = true;
  // (sessão 22) granito à mostra (como no Juramento): pedras nas encostas íngremes vazias e nas pedras da serra
  const pedrasNo = (t, sem, quantas) => {
    for (let i = 0; i < quantas; i++) {
      const fx = 0.15 + rnd(sem, i + 40) * 0.7, fy = 0.15 + rnd(sem, i + 44) * 0.7;
      pedras.push({ x: t.x + fx, y: alturaNoPonto3d(t, fx, fy) * ALT - 0.05, z: t.y + fy, s: 0.7 + rnd(sem, i + 48) * 0.9, sem: sem + i });
    }
  };
  for (const t of arredores) if (t.tipo === 'pedra') pedrasNo(t, t.x * 41 + t.y * 23, 2);
  for (const t of estado.tiles) {
    const sem = t.x * 41 + t.y * 23;
    if (VEGETACAO_NA_FAVELA && t.tipo === 'morro' && t.obra && t.obra.tipo !== 'escadaria' && !chaoDeGrama(t.obra.tipo) && rnd(sem, 27) < 0.34) {
      const lado = Math.floor(rnd(sem, 28) * 4);
      const dx = lado === 0 ? 1 : lado === 1 ? -1 : 0, dy = lado === 2 ? 1 : lado === 3 ? -1 : 0;
      const fx = 0.5 + dx * 0.485, fy = 0.5 + dy * 0.485;
      quintais.push({ x: t.x + fx, y: alturaNoPonto3d(t, fx, fy) * ALT, z: t.y + fy, s: 0.9 + rnd(sem, 29) * 0.5, sem });
    }
    if (t.obra || (t.tipo !== 'morro' && t.tipo !== 'suburbio')) continue;
    if (t.tipo === 'morro' && !favelaEmVolta(t)) {
      const ing = inclinacao(cantos3d(t));
      if (ing >= 2.6) pedrasNo(t, sem, 1 + Math.floor(rnd(sem, 39) * 3));
      else if (ing >= 1.8 && rnd(sem, 38) < 0.3) pedrasNo(t, sem, 1);
    }
    if (t.tipo === 'morro' && favelaEmVolta(t)) {
      // no meio da favela não tem mato, mas tem árvore grande (mangueira, jaqueira) ou bananeira no quintal (sessão 21)
      const fx = 0.35 + rnd(sem, 20) * 0.3, fy = 0.35 + rnd(sem, 21) * 0.3;
      if (rnd(sem, 22) < 0.55) arvores.push({ x: t.x + fx, y: alturaNoPonto3d(t, fx, fy) * ALT, z: t.y + fy, s: 1 + rnd(sem, 23) * 0.5, sem });
      else if (rnd(sem, 24) < 0.6) for (let i = 0; i < 2; i++) bananeiras.push({ x: t.x + fx + i * 0.2 - 0.1, y: alturaNoPonto3d(t, fx, fy) * ALT, z: t.y + fy + i * 0.15 - 0.07, s: 0.9 + rnd(sem, 25 + i) * 0.4, sem: sem + i });
      continue;
    }
    const n = t.tipo === 'morro' ? 2 + Math.floor(rnd(sem, 1) * 4) : (rnd(sem, 1) < 0.5 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const fx = 0.12 + rnd(sem, i + 2) * 0.76, fy = 0.12 + rnd(sem, i + 6) * 0.76;
      const it = { x: t.x + fx, y: alturaNoPonto3d(t, fx, fy) * ALT, z: t.y + fy, s: 0.5 + rnd(sem, i + 14) * 0.7, sem: sem + i };
      const r = rnd(sem, i + 10);
      (t.tipo === 'morro' && r < 0.2 ? bananeiras : r < 0.6 ? capins : arbustos).push(it);   // capim colonião, arbusto ou bananeira
    }
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  if (arbustos.length) {
    const inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.1, 0).translate(0, 0.06, 0), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), arbustos.length);
    const tons = ['#3f5f2c', '#4f6f35', '#5b7a3a', '#46682f'];
    arbustos.forEach((a, i) => {
      m4.compose(v.set(a.x, a.y, a.z), q, sc.set(a.s, a.s * 0.75, a.s)); inst.setMatrixAt(i, m4);
      inst.setColorAt(i, new THREE.Color(tons[((a.sem % 4) + 4) % 4]));
    });
    inst.castShadow = true; inst.receiveShadow = true; inst.frustumCulled = false; g.add(inst);
  }
  if (capins.length) {
    // touceira de capim: 3 folhas finas e compridas, abertas para os lados (amarelado de seca ou verde)
    const inst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.03, 0.2, 4).translate(0, 0.1, 0), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), capins.length * 3);
    const tons = ['#8f8a4f', '#7d8a45', '#a39a5a', '#6f7f3d'], eixo = new THREE.Euler();
    capins.forEach((a, i) => {
      for (let j = 0; j < 3; j++) {
        const ang = a.sem * 2.1 + j * 2.1;
        q.setFromEuler(eixo.set(Math.cos(ang) * 0.45, 0, Math.sin(ang) * 0.45));
        m4.compose(v.set(a.x + Math.cos(ang) * 0.025, a.y, a.z + Math.sin(ang) * 0.025), q, sc.set(a.s, a.s * (0.8 + j * 0.15), a.s));
        inst.setMatrixAt(i * 3 + j, m4);
        inst.setColorAt(i * 3 + j, new THREE.Color(tons[(((a.sem + j) % 4) + 4) % 4]));
      }
    });
    q.identity();
    inst.castShadow = true; inst.receiveShadow = true; inst.frustumCulled = false; g.add(inst);
  }
  if (pedras.length) {
    // pedra de granito meio enterrada: achatada, girada, tons de cinza com um pouco de musgo
    const inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), pedras.length);
    const tons = ['#8d877c', '#7d776d', '#9a948a', '#837c6c', '#6f7466'], eixo = new THREE.Euler();
    pedras.forEach((a, i) => {
      q.setFromEuler(eixo.set(rnd(a.sem, 1) * 0.6, rnd(a.sem, 2) * 6.28, rnd(a.sem, 3) * 0.6));
      m4.compose(v.set(a.x, a.y, a.z), q, sc.set(a.s * (1 + rnd(a.sem, 4) * 0.5), a.s * (0.45 + rnd(a.sem, 5) * 0.35), a.s));
      inst.setMatrixAt(i, m4);
      inst.setColorAt(i, new THREE.Color(tons[a.sem % tons.length]));
    });
    q.identity();
    inst.castShadow = true; inst.receiveShadow = true; inst.frustumCulled = false; g.add(inst);
  }
  if (arvores.length) {
    const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.045, 0.34, 5).translate(0, 0.17, 0), matCor('#5b3b22'), arvores.length);
    const copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.24, 1), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), arvores.length * 2);
    const tons = ['#2f6128', '#3e7a33', '#356c2d', '#2c5427'];
    arvores.forEach((a, i) => {
      m4.compose(v.set(a.x, a.y, a.z), q.identity(), sc.set(a.s, a.s, a.s)); tronco.setMatrixAt(i, m4);
      for (let j = 0; j < 2; j++) {
        const e = a.s * (j ? 0.8 : 1.1);
        m4.compose(v.set(a.x + (j ? 0.09 : -0.04) * a.s, a.y + (0.38 + j * 0.1) * a.s, a.z + (j ? -0.06 : 0.05) * a.s), q, sc.set(e, e * 0.8, e));
        copa.setMatrixAt(i * 2 + j, m4);
        copa.setColorAt(i * 2 + j, new THREE.Color(tons[(a.sem + j) % tons.length]));
      }
    });
    for (const im of [tronco, copa]) { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; g.add(im); }
  }
  if (quintais.length) {
    // (V3 lote 3) árvore de quintal (mangueira/jaqueira): tronco alto e copa grande, acima dos telhados de 1–3 andares
    const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.028, 0.55, 5).translate(0, 0.275, 0), matCor('#5b3b22'), quintais.length);
    const copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), quintais.length * 2);
    const tons = ['#2f6128', '#3e7a33', '#356c2d', '#2c5427'];
    quintais.forEach((a, i) => {
      m4.compose(v.set(a.x, a.y, a.z), q.identity(), sc.set(a.s, a.s, a.s)); tronco.setMatrixAt(i, m4);
      for (let j = 0; j < 2; j++) {
        const e = a.s * (j ? 0.85 : 1.05);
        m4.compose(v.set(a.x + (j ? 0.09 : -0.04) * a.s, a.y + (0.56 + j * 0.1) * a.s, a.z + (j ? -0.06 : 0.05) * a.s), q, sc.set(e, e * 0.85, e));
        copa.setMatrixAt(i * 2 + j, m4);
        copa.setColorAt(i * 2 + j, new THREE.Color(tons[(a.sem + j) % tons.length]));
      }
    });
    for (const im of [tronco, copa]) { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; g.add(im); }
  }
  if (bananeiras.length) {
    const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.018, 0.2, 5).translate(0, 0.1, 0), matCor('#6b7a3a'), bananeiras.length);
    // (sessão 22) folhas de bananeira de verdade: 6 folhas largas e compridas, as novas mais em pé e as velhas caídas
    // (antes era um cone em cima do palito e parecia um guarda-chuva)
    const partes = [];
    for (let i = 0; i < 6; i++) {
      const inclina = i % 3 === 0 ? 0.75 : i % 3 === 1 ? 0.25 : -0.3;
      partes.push([new THREE.BoxGeometry(0.17, 0.004, 0.055).translate(0.085, 0, 0), 0, 0.2, 0, 0, i / 6 * Math.PI * 2 + (i % 2) * 0.3, inclina]);
    }
    const folhas = new THREE.InstancedMesh(juntarGeo3d(partes), new THREE.MeshStandardMaterial({ color: '#5f8f3a', roughness: 0.85, side: THREE.DoubleSide }), bananeiras.length);
    bananeiras.forEach((a, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a.sem);
      m4.compose(v.set(a.x, a.y, a.z), q, sc.set(a.s, a.s, a.s)); tronco.setMatrixAt(i, m4); folhas.setMatrixAt(i, m4);
    });
    for (const im of [tronco, folhas]) { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; g.add(im); }
  }
  g3.mato = g;
  g3.cena.add(g);
}
