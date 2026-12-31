// =============================================================
// DESENHO3D.JS — O motor 3D (sessão 11). A meta gráfica é o print do dono:
// cidade em 3D de verdade, como no Cities: Skylines, com perspectiva, sol com sombras,
// névoa ao longe, o morro com a favela, o subúrbio, o trem e o Cristo no horizonte.
//
// Usa a biblioteca three.js (js/lib/three.min.js, licença MIT), guardada dentro da pasta:
// continua abrindo com duplo clique, sem internet e sem instalar nada.
// As regras do jogo (simulação) não mudam: este arquivo só DESENHA o estado.
// Se o navegador não tiver 3D (WebGL), o jogo volta sozinho para o "modo clássico" (desenho 2D).
//
// Coordenadas: quadrado (x, y) do mapa → mundo 3D (X = x, Z = y); altura Y = h × ALT.
// =============================================================

const ALT = 0.3;          // altura de um "degrau" do terreno, em quadrados
const ANDAR3D = 0.3;      // altura de um andar
const R3 = RAIO_ARREDORES; // os arredores também viram 3D

const g3 = {
  ok: false, renderer: null, cena: null, cam: null, canvas: null,
  sol: null, ceu: null, hemi: null,
  alvo: { x: 9, z: 9 }, giro: Math.PI / 4, giroAlvo: Math.PI / 4,
  ultimoX: null, ultimoY: null,
  terreno: null, terrenoVersao: -1, versaoMapa: 0,
  obras: new Map(),       // quadrado → { assinatura, grupo }
  grupoObras: null, grupoEnfeite: null, grupoSobreposicao: null,
  raycaster: null, tex: {}, mat: {},
};

// O jogador escolheu 3D (padrão) ou o modo clássico? (guardado no navegador)
function modo3dAtivo() {
  return g3.ok && ui.modo3d !== false;
}

// ---------- Texturas geradas (sem baixar nada) ----------

// (dez/2026) fotos CC0 do Poly Haven (ferramentas/texturas/) por cima das texturas desenhadas, só para as que têm foto
const TEXTURAS_CC0_ATIVAS = true; // false = volta as texturas desenhadas

function texturaCanvas(nome, larg, alt, desenhar, repetir) {
  if (g3.tex[nome]) return g3.tex[nome];

  let L = larg, A = alt, escala = 1, usarFoto = false;
  if (TEXTURAS_CC0_ATIVAS && typeof TEXTURAS_CC0 !== 'undefined' && TEXTURAS_CC0[nome]) {
    L = TEXTURAS_CC0[nome].larg;   // usa tamanho da foto (nao mudar depois)
    A = TEXTURAS_CC0[nome].alt;
    escala = TEXTURAS_CC0[nome].escala || 1;
    usarFoto = true;
  }

  const c = document.createElement('canvas');
  c.width = L; c.height = A;
  const g = c.getContext('2d');
  desenhar(g, L, A);                // reserva: desenho antigo no tamanho novo

  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  if (repetir !== false) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;

  if (usarFoto) {
    if (repetir !== false) { t.repeat.set(escala, escala); }
    const img = new Image();
    img.onload = function () {
      g.drawImage(img, 0, 0, L, A);  // sobrescreve com a foto todo o canvas
      t.needsUpdate = true;
    };
    img.src = TEXTURAS_CC0[nome].src;
  }

  g3.tex[nome] = t;
  return t;
}

// número "aleatório" fixo para as texturas
function sorte3(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

// ---------- PEDRA PORTUGUESA (sessão 23, ciclo 22) ----------
// Fotos (catálogo): calçadão de Copacabana visto de cima e de perto, Ipanema, Largo da Carioca, Calçadão de Bangu.
// Mosaico de pedrinhas brancas (calcário) e pretas (basalto) assentadas na areia: cada pedra um pouco torta e de tom
// diferente, junta escura, algumas faltando, mancha de sujeira. O DESENHO é uma função padrao(px, py) → 'b' branco,
// 'p' preto ou 'v' vermelho, em pixels dentro da área. Feito para ser reaproveitado: praça, calçadão do comércio, orla.
function pintarPedraPortuguesa(g, x0, y0, w, h, padrao, r, tam) {
  const s = tam || 4;
  g.save();
  g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  g.fillStyle = '#7d776b'; g.fillRect(x0, y0, w, h);              // areia/argamassa da junta
  for (let j = -1; j * s < h + s; j++) {
    const off = (j & 1) * s * 0.5;
    for (let i = -1; i * s < w + s; i++) {
      const cx = i * s + off + (r() - 0.5) * s * 0.35, cy = j * s + (r() - 0.5) * s * 0.35;
      const c = padrao(Math.min(w - 0.5, Math.max(0, cx)), Math.min(h - 0.5, Math.max(0, cy)));
      if (r() < 0.012) continue;                                     // pedra que soltou (fica a areia)
      if (c === 'p') { const v = 30 + r() * 32; g.fillStyle = `rgb(${v},${v + 1},${v + 5})`; }
      else if (c === 'v') { const v = r() * 30; g.fillStyle = `rgb(${150 + v},${68 + v * 0.6},${58 + v * 0.4})`; }
      else { const v = 206 + r() * 42; g.fillStyle = `rgb(${v},${v - 4 - r() * 6},${v - 14 - r() * 10})`; }
      const m = s * 0.43;
      g.beginPath();
      g.moveTo(x0 + cx - m + (r() - 0.5) * s * 0.25, y0 + cy - m + (r() - 0.5) * s * 0.25);
      g.lineTo(x0 + cx + m + (r() - 0.5) * s * 0.25, y0 + cy - m + (r() - 0.5) * s * 0.25);
      g.lineTo(x0 + cx + m + (r() - 0.5) * s * 0.25, y0 + cy + m + (r() - 0.5) * s * 0.25);
      g.lineTo(x0 + cx - m + (r() - 0.5) * s * 0.25, y0 + cy + m + (r() - 0.5) * s * 0.25);
      g.fill();
    }
  }
  // sujeira: manchas de chuva, chiclete, sombra de árvore velha (fraco, para não virar mancha aleatória)
  for (let i = 0; i < (w * h) / 9000; i++) {
    g.fillStyle = `rgba(${r() < 0.7 ? '60,52,38' : '20,20,20'},${0.04 + r() * 0.06})`;
    g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 6 + r() * 22, 4 + r() * 14, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
// Os desenhos de verdade (Observado nas fotos; ver CATALOGO.md):
// - Copacabana (Burle Marx, 1970): ondas pretas e brancas CORRENDO AO LONGO da orla, faixa de mesma largura, bojo redondo.
// - Ipanema: as ondas atravessadas e mais curtas — de longe parecem "ovos" brancos no fundo preto, desencontrados.
// - Leme: a mesma Av. Atlântica, mesmo desenho de Copacabana.
// - Praça/largo: fundo branco com faixas pretas curvas e anéis em volta do monumento ou da árvore (Largo da Carioca).
// - Calçada do comércio do subúrbio: branca com losangos pretos (e, no calçadão coberto de Bangu, placas vermelhas e cinzas).
const PADROES_PEDRA = {
  // ao longo de x; comp = comprimento de uma onda, faixa = largura de cada faixa (em pixels)
  // a beira de cada faixa é uma fila de meias-luas (bojo redondo, lado em pé), não um zigue-zague: seno "achatado"
  copacabana: (comp, faixa) => (px, py) => {
    const s = Math.sin((px / comp) * Math.PI * 2);
    const f = py / faixa + 0.72 * Math.sign(s) * Math.pow(Math.abs(s), 0.55);
    return Math.floor(f) % 2 === 0 ? 'p' : 'b';
  },
  ipanema: (comp, faixa) => (px, py) => {
    const s = Math.sin((py / comp) * Math.PI * 2);
    const f = px / faixa + 0.72 * Math.sign(s) * Math.pow(Math.abs(s), 0.55);
    return Math.floor(f) % 2 === 0 ? 'p' : 'b';
  },
  praca: (w, h) => (px, py) => {
    const dx = px - w / 2, dy = py - h / 2, d = Math.hypot(dx, dy) / w;
    const borda = Math.min(px, py, w - px, h - py) / w;
    if (borda > 0.035 && borda < 0.075) return 'p';                       // faixa preta em volta
    if ((d > 0.13 && d < 0.17) || (d > 0.22 && d < 0.245)) return 'p';    // anéis em volta da árvore
    const onda = (py / h) * 4 + 0.35 * Math.sin((px / w) * Math.PI * 4) + 0.2;
    if (d > 0.3 && borda > 0.1 && Math.abs(onda - Math.round(onda)) < 0.09) return 'p'; // faixas curvas
    return 'b';
  },
  losango: (lado) => (px, py) => {
    const a = ((px + py) % lado + lado) % lado, b = ((px - py) % lado + lado) % lado;
    return a < lado * 0.12 || b < lado * 0.12 ? 'p' : 'b';
  },
};
// Texturas prontas (feitas só na 1ª vez que alguém usa). A da orla repete a cada quadrado ao longo da avenida.
function texturaPedra3d(nome) {
  if (g3.tex[nome]) return g3.tex[nome];
  const P = PADROES_PEDRA;
  if (nome === 'pedraPraca') return texturaCanvas(nome, 512, 512, (g, w, h) => pintarPedraPortuguesa(g, 0, 0, w, h, P.praca(w, h), sorte3(41), 5));
  if (nome === 'pedraCalcada') return texturaCanvas(nome, 256, 256, (g, w, h) => {
    const r = sorte3(43);
    pintarPedraPortuguesa(g, 0, 0, w, h, P.losango(64), r, 4);
    // remendo de cimento onde a pedra soltou e a prefeitura (ou o dono da loja) tapou
    for (let i = 0; i < 2; i++) { const v = 150 + r() * 25; g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect(r() * w, r() * h, 14 + r() * 26, 10 + r() * 16); }
  });
  // largura da faixa = 1/4 da altura (4 faixas no calçadão), 3 ondas por quadrado — como nas fotos de cima de Copacabana
  if (nome === 'pedraOrla') return texturaCanvas(nome, 512, 256, (g, w, h) => pintarPedraPortuguesa(g, 0, 0, w, h, P.copacabana(w / 3, h / 4), sorte3(47), 4));
  if (nome === 'pedraIpanema') return texturaCanvas(nome, 512, 256, (g, w, h) => pintarPedraPortuguesa(g, 0, 0, w, h, P.ipanema(h / 2, w / 8), sorte3(53), 4));
  return null;
}
// material de piso de pedra: um por textura, um pouco "acima" do chão para não piscar (polygonOffset)
function matPedra3d(nome) {
  return material3d('pedra_' + nome, () => new THREE.MeshStandardMaterial({ map: texturaPedra3d(nome), roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -3 }));
}

function texturasBase() {
  // grão do chão (cinza, multiplica a cor de cada quadrado)
  texturaCanvas('chao', 256, 256, (g, w, h) => {
    const r = sorte3(11);
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const v = Math.floor(170 + r() * 85);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2);
    }
    for (let i = 0; i < 40; i++) { // manchas maiores
      g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.05)`;
      g.beginPath(); g.arc(r() * w, r() * h, 10 + r() * 30, 0, Math.PI * 2); g.fill();
    }
  });
  // asfalto com faixa tracejada no meio e calçadas dos dois lados (rua ao longo de x)
  // (sessão 23, ciclo 14, foto 07: R. Dona Maria Enfermeira) asfalto remendado e gasto, faixa apagada, calçada de cimento
  // irregular (placas de tamanhos e tons diferentes, rachadas, mato na junta) e meio-fio sujo
  texturaCanvas('rua2', 256, 256, (g, w, h) => {
    const r = sorte3(5);
    g.fillStyle = '#4c4b48'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 10000; i++) { const v = 55 + r() * 40; g.fillStyle = `rgb(${v},${v},${v - 2})`; g.fillRect(r() * w, r() * h, 1, 1); }
    // remendos de asfalto (mais escuros e mais novos, retangulares) e a trilha clara dos pneus
    for (let i = 0; i < 5; i++) { g.fillStyle = r() < 0.6 ? 'rgba(25,25,25,0.35)' : 'rgba(120,118,112,0.25)'; g.fillRect(r() * w, 40 + r() * (h - 110), 18 + r() * 40, 10 + r() * 22); }
    for (const yy of [h * 0.3, h * 0.7]) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, yy - 10, w, 20); }
    // óleo pingado no meio de cada faixa
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(15,15,15,0.18)'; g.beginPath(); g.ellipse(r() * w, (r() < 0.5 ? 0.3 : 0.7) * h, 4 + r() * 6, 2 + r() * 3, 0, 0, Math.PI * 2); g.fill(); }
    // calçadas: placas de cimento irregulares
    for (const [y0, y1] of [[0, 30], [h - 30, h]]) {
      let x = 0;
      while (x < w) {
        const lw = 14 + r() * 26, v = 160 + r() * 30;
        g.fillStyle = `rgb(${v},${v - 4},${v - 14})`; g.fillRect(x, y0, lw, y1 - y0);
        g.fillStyle = 'rgba(70,64,52,0.55)'; g.fillRect(x, y0, 1.5, y1 - y0);                    // junta
        if (r() < 0.35) { g.fillStyle = 'rgba(80,110,50,0.6)'; g.fillRect(x - 1, y0 + r() * 20, 3, 4 + r() * 6); }   // mato na junta
        if (r() < 0.3) { g.strokeStyle = 'rgba(60,55,45,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + r() * lw, y0); g.lineTo(x + r() * lw, y1); g.stroke(); }  // rachadura
        x += lw;
      }
    }
    g.fillStyle = '#c9c3b3'; g.fillRect(0, 30, w, 4); g.fillRect(0, h - 34, w, 4);       // meio-fio
    g.fillStyle = 'rgba(40,36,30,0.35)'; g.fillRect(0, 34, w, 3); g.fillRect(0, h - 37, w, 3);  // sujeira na sarjeta
    // faixa tracejada amarela gasta (com falhas)
    for (let x = 8; x < w; x += 64) { g.fillStyle = `rgba(232,214,140,${0.45 + r() * 0.35})`; g.fillRect(x, h / 2 - 3, 32, 6); g.fillStyle = 'rgba(76,75,72,0.6)'; g.fillRect(x + r() * 26, h / 2 - 3, 4 + r() * 6, 6); }
  });
  g3.tex.rua = g3.tex.rua2;
  // cruzamento: asfalto com faixa de pedestre. (revisão) As 4 faixas não se encostam mais nos cantos (antes formavam
  // um "+" branco) e a tinta é gasta, faixa por faixa. 'cruzamento2' = esquina SEM faixa (a maioria das ruas do
  // subúrbio), só com a linha de retenção apagada.
  for (const [nome, comFaixa] of [['cruzamento', true], ['cruzamento2', false]]) texturaCanvas(nome, 128, 128, (g, w, h) => {
    const r = sorte3(comFaixa ? 6 : 7);
    g.fillStyle = '#4c4b48'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { const v = 55 + r() * 40; g.fillStyle = `rgb(${v},${v},${v - 2})`; g.fillRect(r() * w, r() * h, 1, 1); }
    for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(25,25,25,0.3)'; g.fillRect(20 + r() * 70, 20 + r() * 70, 10 + r() * 20, 8 + r() * 14); }  // remendo
    g.fillStyle = '#b9b4a8';
    for (const [x, y] of [[0, 0], [w - 15, 0], [0, h - 15], [w - 15, h - 15]]) g.fillRect(x, y, 15, 15);
    if (comFaixa) {
      for (let i = 36; i < w - 36; i += 9) for (const [x, y, fw, fh] of [[i, 18, 5, 12], [i, h - 30, 5, 12], [18, i, 12, 5], [w - 30, i, 12, 5]]) {
        g.fillStyle = `rgba(235,230,215,${0.45 + r() * 0.4})`; g.fillRect(x, y, fw, fh);
        g.fillStyle = 'rgba(76,75,72,0.55)'; g.fillRect(x + r() * fw * 0.6, y + r() * fh * 0.6, 2 + r() * 2, 2 + r() * 3);   // tinta descascada
      }
    } else {
      g.fillStyle = 'rgba(235,230,215,0.22)';
      g.fillRect(34, 20, w / 2 - 34, 2); g.fillRect(w / 2, h - 22, w / 2 - 34, 2); g.fillRect(20, h / 2, 2, h / 2 - 34); g.fillRect(w - 22, 34, 2, h / 2 - 34);
    }
  });
  // (mapa real, dono: "as ruas estão muito slop") encontro de ruas que NÃO é cruzamento de 4: T, fim de rua e esquina.
  // Antes tudo isso virava o quadrado "cruzamento" (asfalto de ponta a ponta) e a cidade parecia um lago de asfalto.
  // Atlas 4 x 4: a célula m (bits 1 = −x, 2 = +x, 4 = −y, 8 = +y, onde há rua vizinha) tem calçada com meio-fio em
  // cada lado SEM rua e a quina de calçada entre dois lados com rua. Cima do desenho = lado −y, esquerda = −x.
  texturaCanvas('juncao', 512, 512, (g, w, h) => {
    const r = sorte3(23), C = 128, CAL = 30;
    for (let m = 0; m < 16; m++) {
      const ox = (m % 4) * C, oy = Math.floor(m / 4) * C;
      g.save(); g.beginPath(); g.rect(ox, oy, C, C); g.clip();
      g.fillStyle = '#4c4b48'; g.fillRect(ox, oy, C, C);
      for (let i = 0; i < 2200; i++) { const v = 55 + r() * 40; g.fillStyle = `rgb(${v},${v},${v - 2})`; g.fillRect(ox + r() * C, oy + r() * C, 1, 1); }
      for (let i = 0; i < 2; i++) { g.fillStyle = r() < 0.6 ? 'rgba(25,25,25,0.3)' : 'rgba(120,118,112,0.22)'; g.fillRect(ox + 34 + r() * 50, oy + 34 + r() * 50, 10 + r() * 20, 8 + r() * 14); }
      const L = m & 1, R = m & 2, U = m & 4, D = m & 8;
      const calcada = (x, y, cw, ch) => {
        // placas de cimento irregulares (mesmo tom da rua reta), com junta
        g.fillStyle = '#b3ab98'; g.fillRect(x, y, cw, ch);
        const aoLongo = cw >= ch;
        let p = 0, tam = aoLongo ? cw : ch;
        while (p < tam) {
          const lw = 12 + r() * 22, v = 160 + r() * 30;
          g.fillStyle = `rgb(${v},${v - 4},${v - 14})`;
          if (aoLongo) g.fillRect(x + p, y, lw, ch); else g.fillRect(x, y + p, cw, lw);
          g.fillStyle = 'rgba(70,64,52,0.55)';
          if (aoLongo) g.fillRect(x + p, y, 1.5, ch); else g.fillRect(x, y + p, cw, 1.5);
          if (r() < 0.3) { g.fillStyle = 'rgba(80,110,50,0.6)'; if (aoLongo) g.fillRect(x + p - 1, y + r() * (ch - 6), 3, 5); else g.fillRect(x + r() * (cw - 6), y + p - 1, 5, 3); }
          p += lw;
        }
      };
      const meioFio = (x, y, cw, ch) => { g.fillStyle = '#c9c3b3'; g.fillRect(x, y, cw, ch); };
      const sarjeta = (x, y, cw, ch) => { g.fillStyle = 'rgba(40,36,30,0.35)'; g.fillRect(x, y, cw, ch); };
      // lados fechados: calçada inteira
      if (!U) { calcada(ox, oy, C, CAL); meioFio(ox, oy + CAL, C, 4); sarjeta(ox, oy + CAL + 4, C, 3); }
      if (!D) { calcada(ox, oy + C - CAL, C, CAL); meioFio(ox, oy + C - CAL - 4, C, 4); sarjeta(ox, oy + C - CAL - 7, C, 3); }
      if (!L) { calcada(ox, oy, CAL, C); meioFio(ox + CAL, oy + (U ? CAL : 0), 4, C - (U ? CAL : 0) - (D ? CAL : 0)); }
      if (!R) { calcada(ox + C - CAL, oy, CAL, C); meioFio(ox + C - CAL - 4, oy + (U ? CAL : 0), 4, C - (U ? CAL : 0) - (D ? CAL : 0)); }
      // quina de calçada (arredondada) entre dois lados abertos
      for (const [aX, aY, cx, cy] of [[L, U, ox, oy], [R, U, ox + C, oy], [L, D, ox, oy + C], [R, D, ox + C, oy + C]]) {
        if (!aX || !aY) continue;
        g.fillStyle = '#c9c3b3'; g.beginPath(); g.arc(cx, cy, CAL + 4, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#b7af9c'; g.beginPath(); g.arc(cx, cy, CAL, 0, Math.PI * 2); g.fill();
      }
      // linha de retenção bem apagada na boca de cada rua que chega
      g.fillStyle = 'rgba(235,230,215,0.18)';
      if (L && (U || D || R)) g.fillRect(ox + 6, oy + CAL + 8, 2, C - 2 * CAL - 16);
      if (R && (U || D || L)) g.fillRect(ox + C - 8, oy + CAL + 8, 2, C - 2 * CAL - 16);
      if (U && (L || R || D)) g.fillRect(ox + CAL + 8, oy + 6, C - 2 * CAL - 16, 2);
      if (D && (L || R || U)) g.fillRect(ox + CAL + 8, oy + C - 8, C - 2 * CAL - 16, 2);
      g.restore();
    }
  }, false);
  // passagem de nível: placas de concreto/borracha entre e em volta dos trilhos, fundo transparente (a rua aparece)
  texturaCanvas('passagem', 256, 256, (g, w, h) => {
    const r = sorte3(19);
    g.fillStyle = '#8d8a84'; g.fillRect(0, 100, w, 56);
    for (let i = 0; i < 1500; i++) { const v = 110 + r() * 50; g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(r() * w, 100 + r() * 56, 1.5, 1.5); }
    g.fillStyle = 'rgba(40,38,34,0.55)';
    for (let x = 0; x < w; x += 42) g.fillRect(x, 100, 1.5, 56);                          // juntas das placas
    g.fillRect(0, 100, w, 1.5); g.fillRect(0, 155, w, 1.5);
    for (const y of [114, 143]) {
      g.fillStyle = '#2b2724'; g.fillRect(0, y - 3, w, 7);                                // vão do friso
      g.fillStyle = '#b8bcbf'; g.fillRect(0, y - 1, w, 2);                                // trilho
    }
  });
  // trilho: brita, dormentes e os dois trilhos (ao longo de x)
  // (revisão) antes: trilho branco e grosso e dormente marrom de brinquedo. Na SuperVia (fotos do catálogo, ciclo 18):
  // brita cinza, dormente de CONCRETO cinza-claro, trilho de aço fino com o topo brilhante e o lado enferrujado,
  // e a brita mais escura (óleo e ferrugem) no meio da via.
  texturaCanvas('trilho', 256, 256, (g, w, h) => {
    const r = sorte3(9);
    g.fillStyle = '#7a7670'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) { const v = 85 + r() * 80; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2); }
    // bitola do tamanho do trem (o vagão tem 0,2 de largura e passa POR CIMA dos trilhos, mais largo que eles)
    const gr = g.createLinearGradient(0, 96, 0, 160); gr.addColorStop(0, 'rgba(60,45,30,0)'); gr.addColorStop(0.5, 'rgba(60,45,30,0.4)'); gr.addColorStop(1, 'rgba(60,45,30,0)');
    g.fillStyle = gr; g.fillRect(0, 96, w, 64);                                          // óleo/ferrugem no meio
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${70 + r() * 30},${95 + r() * 30},${45 + r() * 20},0.6)`; g.fillRect(r() * w, r() < 0.5 ? r() * 70 : 186 + r() * 70, 2 + r() * 4, 2 + r() * 3); } // mato na brita
    for (let x = 4; x < w; x += 16) {                                                     // dormentes de concreto
      const v = 150 + r() * 25;
      g.fillStyle = `rgb(${v},${v - 2},${v - 8})`; g.fillRect(x, 100, 7, 56);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 7, 100, 1.5, 56);                  // sombrinha do dormente
      for (let k = 0; k < 3; k++) { g.fillStyle = `rgb(${95 + r() * 60},${92 + r() * 55},${86 + r() * 50})`; g.fillRect(x + r() * 7, 100 + r() * 56, 1.5, 1.5); } // brita por cima
      g.fillStyle = '#3b3632'; g.fillRect(x, 112, 7, 3); g.fillRect(x, 141, 7, 3);       // placa de apoio do trilho
    }
    for (const y of [114, 143]) {                                                         // trilhos de aço
      g.fillStyle = '#5a4535'; g.fillRect(0, y - 2, w, 6);                                // alma enferrujada
      g.fillStyle = '#b8bcbf'; g.fillRect(0, y - 1, w, 2);                                // boleto brilhante (topo gasto pelas rodas)
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y + 4, w, 2);
    }
  });
}

// ---------- Início ----------

function iniciar3d() {
  if (typeof THREE === 'undefined') return false;
  THREE.ColorManagement.legacyMode = false; // cores certas (as cores em hex são sRGB, como no desenho 2D)
  const canvas = document.createElement('canvas');
  canvas.id = 'tela3d';
  document.body.insertBefore(canvas, document.body.firstChild);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.remove();
    return false;
  }
  if (!renderer.getContext()) { canvas.remove(); return false; }
  g3.canvas = canvas;
  g3.renderer = renderer;
  // celular: menos pixels e sombra mais leve (para não esquentar nem travar)
  const celular = Math.min(window.innerWidth, window.innerHeight) < 600;
  g3.celular = celular;
  renderer.setPixelRatio(Math.min(celular ? 1.5 : 2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const cena = new THREE.Scene();
  g3.cena = cena;
  cena.fog = new THREE.Fog(0xe9d2b4, 40, 170);
  g3.cam = new THREE.PerspectiveCamera(38, 1, 0.3, 600);

  // luz: sol (com sombras) + céu/chão (luz ambiente que vem de cima azulada e de baixo terrosa)
  g3.hemi = new THREE.HemisphereLight(0xcfe3ff, 0x8a7558, 0.55);
  cena.add(g3.hemi);
  const sol = new THREE.DirectionalLight(0xfff0d8, 2.2);
  sol.castShadow = true;
  sol.shadow.mapSize.set(g3.celular ? 1024 : 2048, g3.celular ? 1024 : 2048);
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  cena.add(sol);
  cena.add(sol.target);
  g3.sol = sol;

  texturasBase();
  criarCeu3d();
  criarMar3d();
  criarPaisagemLonge3d();

  g3.grupoObras = new THREE.Group(); cena.add(g3.grupoObras);
  g3.grupoEnfeite = new THREE.Group(); cena.add(g3.grupoEnfeite);
  g3.grupoSobreposicao = new THREE.Group(); cena.add(g3.grupoSobreposicao);
  g3.raycaster = new THREE.Raycaster();

  ajustarTamanho3d();
  window.addEventListener('resize', ajustarTamanho3d);
  g3.ok = true;

  // zoom com a rodinha: no 3D aproxima do centro da tela (sem empurrar a câmera para o lado)
  const zoomOriginal = mudarZoom;
  window.mudarZoom = function (fator, mx, my) {
    const x = camera.x, y = camera.y;
    zoomOriginal(fator, mx, my);
    if (modo3dAtivo()) { camera.x = x; camera.y = y; }
  };
  // novo jogo / recentralizar: a câmera 3D volta para o morro
  const centralizarOriginal = centralizarCamera;
  window.centralizarCamera = function () {
    centralizarOriginal();
    g3.alvo = { x: 9.5, z: 10.5 };
    g3.ultimoX = null;
  };
  if (typeof iniciarVisual3d === 'function') iniciarVisual3d(); // atmosfera, qualidade, pós (visual3d.js)
  return true;
}

function ajustarTamanho3d() {
  if (!g3.renderer) return;
  const w = window.innerWidth, h = window.innerHeight;
  g3.renderer.setSize(w, h, false);
  g3.canvas.style.width = w + 'px';
  g3.canvas.style.height = h + 'px';
  g3.cam.aspect = w / h;
  g3.cam.updateProjectionMatrix();
  if (typeof redimensionarPos3d === 'function') redimensionarPos3d(w, h);
}

// Céu: uma esfera grande com degradê (azul em cima, claro e quente no horizonte)
function criarCeu3d() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { topo: { value: new THREE.Color('#5d9bd6') }, horizonte: { value: new THREE.Color('#f3d7b0') }, sol: { value: new THREE.Vector3(0, 1, 0) }, corSol: { value: new THREE.Color('#ffd9a0') } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 topo; uniform vec3 horizonte; uniform vec3 sol; uniform vec3 corSol; varying vec3 vDir;
      void main(){ float h = clamp(vDir.y, 0.0, 1.0); vec3 c = mix(horizonte, topo, pow(h, 0.55));
      float s = max(dot(normalize(vDir), normalize(sol)), 0.0); c += corSol * (pow(s, 600.0) * 1.5 + pow(s, 8.0) * 0.25);
      gl_FragColor = vec4(c, 1.0); }`,
  });
  g3.ceu = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), mat);
  g3.cena.add(g3.ceu);
}

// Mar (e a água do canal): um plano grande um pouco abaixo do nível da rua
// ---------- O MAR (sessão 23 — pedido do dono: "o mar não é tão vivo; passam cargueiros no horizonte às vezes; faz o
// movimento das ondas e capricha na cor perto da praia"; fotos de Copacabana e Ipanema, catálogo) ----------
// Observado: perto da areia a água é verde-azulada clara (turquesa) e vai ficando azul-escura mais para fora; as ondas chegam
// em faixas paralelas à praia, quebram e viram espuma branca. Sem lanchas: só um cargueiro passando lá longe de vez em quando.
// Técnica: o mesmo plano de antes, com a cor calculada no shader pela distância até a linha d'água (uCosta) e faixas de onda
// andando para a praia com o tempo (uTempo). Custo: o mesmo desenho de antes (1 chamada).
function criarMar3d() {
  const tex = texturaCanvas('agua', 256, 256, (g, w, h) => {
    const r = sorte3(21);
    g.fillStyle = '#7f8f92'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.12})`; g.fillRect(r() * w, r() * h, 6 + r() * 14, 1); }
  });
  tex.repeat.set(60, 60);
  const mat = new THREE.MeshStandardMaterial({ color: 0x3d6f86, map: tex, roughness: 0.22, metalness: 0.2 });
  // a linha d'água: a areia começa em o0 e a água encosta a 79% da largura dela; na quina a praia faz a curva (raio)
  const o0 = CONFIG.tamanhoMapa + LARGURA_CALCADAO, raio = LARGURA_PRAIA * 0.79;
  const u = {
    uTempo: { value: 0 }, uQuina: { value: o0 }, uRaio: { value: raio },
    uRaso: { value: new THREE.Color('#58c4ae') }, uVerde: { value: new THREE.Color('#239189') },
    uFundo: { value: new THREE.Color('#16607e') }, uLonge: { value: new THREE.Color('#123f5e') },
  };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundo;\nuniform float uTempo;\nuniform float uQuina;\nuniform float uRaio;\nuniform vec3 uRaso;\nuniform vec3 uVerde;\nuniform vec3 uFundo;\nuniform vec3 uLonge;')
      .replace('#include <map_fragment>', `
        // distância até a areia (com a curva da quina, igual à praia)
        vec2 q = vMundo.xz - vec2(uQuina);
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRaio;
        float ao = q.x > q.y ? vMundo.z : vMundo.x;               // posição ao longo da praia
        vec3 c = mix(uRaso, uVerde, smoothstep(0.0, 1.1, d));
        c = mix(c, uFundo, smoothstep(0.9, 4.5, d));
        c = mix(c, uLonge, smoothstep(5.0, 30.0, d));
        vec4 texelColor = texture2D(map, vUv);
        c *= 0.84 + 0.36 * texelColor.r;                          // as marolas da textura
        // ondas: linhas finas paralelas à praia andando para a areia, quebradas em trechos (como a série chegando);
        // só perto da beira; lá fora só um "vale" mais escuro bem de leve
        float perto = 1.0 - smoothstep(0.3, 3.2, d);
        float fase = d * 3.0 + uTempo * 1.2 + sin(ao * 0.35) * 0.8 + sin(ao * 1.3 + uTempo * 0.2) * 0.25;
        float trecho = smoothstep(-0.2, 0.6, sin(ao * 0.55 + floor(fase / 6.2832) * 2.1));
        // a crista: frente nítida (do lado da areia) e a espuma ficando para trás, picada pelas marolas da textura
        float w = fract(fase / 6.2832);
        float crista = smoothstep(0.80, 0.815, w) * (1.0 - smoothstep(0.815, 0.93, w));
        float picado = texture2D(map, vUv * 6.0 + vec2(uTempo * 0.01, 0.0)).r;
        crista *= perto * trecho * step(0.0, d) * (0.45 + 0.9 * picado);
        c = mix(c, vec3(0.9, 0.95, 0.94), clamp(crista, 0.0, 1.0) * 0.8);
        c = mix(c, c * 0.8, smoothstep(0.4, 1.0, -sin(fase)) * (1.0 - smoothstep(0.3, 8.0, d)) * 0.3);
        // a espuma da beira, sempre mexendo (a onda que acabou de quebrar espalhando na areia)
        float beira = (1.0 - smoothstep(0.0, 0.35 + 0.15 * sin(uTempo * 0.9 + ao * 0.4), d)) * step(-0.2, d);
        c = mix(c, vec3(0.88, 0.94, 0.92), beira * 0.6);
        diffuseColor.rgb = c;`);
  };
  mat.customProgramCacheKey = () => 'marDoRio';
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat);
  mar.rotation.x = -Math.PI / 2;
  mar.position.set(N / 2, -0.15, N / 2);
  mar.receiveShadow = true;
  g3.mar = mar;
  g3.marUniforms = u;
  g3.cena.add(mar);
  if (MAPA_REAL) { mar.geometry = new THREE.PlaneGeometry(1600, 1600); return; }   // mapa real: só a baía de verdade, lá longe
  criarCargueiros3d();
}

// CARGUEIRO no horizonte (2 navios, cada um passa de vez em quando, bem devagar): casco escuro com a faixa vermelha embaixo,
// pilhas de contêineres coloridos e a superestrutura branca na popa. Longe, a névoa da tarde apaga os detalhes (como na foto).
// Cada navio = 1 malha só (caixas juntas com cor por vértice) + a luzinha do mastro: 2 chamadas de desenho por navio.
function criarCargueiros3d() {
  const g = new THREE.Group();
  const matCasco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
  const matLuz = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff4d0', emissiveIntensity: 1 });
  const navio = () => {
    const pos = [], nor = [], cor = [], c = new THREE.Color();
    const add = (w, h, d, hex, x, y, z) => {
      const b = new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z).toNonIndexed();
      pos.push(...b.attributes.position.array); nor.push(...b.attributes.normal.array);
      c.set(hex); for (let i = 0; i < b.attributes.position.count; i++) cor.push(c.r, c.g, c.b);
      b.dispose();
    };
    add(4.2, 0.5, 0.62, '#8e2b22', 0, -0.44, 0);          // casco embaixo (vermelho, a parte que entra na água)
    add(4.4, 0.28, 0.66, '#2b3036', 0, 0.06, 0);          // casco
    add(0.45, 0.16, 0.5, '#2b3036', 1.95, 0.18, 0);       // proa (castelo), na frente (+x: o navio anda para +x)
    const cores = ['#a8392b', '#2e6da4', '#2f7f4e', '#c49a1a', '#7f8c8d', '#c96f22', '#7a4e8e', '#b5b5ad'];
    for (let i = 0; i < 9; i++) for (let k = 0; k < 2 + (i % 3 === 0 ? 1 : 0); k++) add(0.34, 0.14, 0.56, cores[(i * 3 + k * 5) % cores.length], -1.4 + i * 0.37, 0.34 + k * 0.14, 0);
    add(0.5, 0.55, 0.58, '#eeeeea', -1.9, 0.34, 0);       // superestrutura (passadiço) na popa (atrás)
    add(0.62, 0.05, 0.7, '#dcdcd6', -1.9, 0.89, 0);        // asa do passadiço
    add(0.12, 0.3, 0.12, '#2b3036', -2.05, 0.94, 0);       // chaminé
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    const n = new THREE.Group();
    n.add(new THREE.Mesh(geo, matCasco));
    const luz = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), matLuz); luz.position.set(-1.95, 1.3, 0); n.add(luz);
    n.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
    n.scale.setScalar(2.4);   // ~10 quadrados de comprimento: um cargueiro de verdade, visto lá longe
    return n;
  };
  const N0 = CONFIG.tamanhoMapa;
  // rotas em linha reta pelo mar aberto, longe da praia e antes da outra margem da baía (OUTRA_MARGEM);
  // período (s) e atraso para não passarem juntos. Nas pontas o navio "sobe do horizonte" (afundado e saindo da água).
  g3.cargueiros = [
    { n: navio(), de: [-6, N0 + 42], ate: [104, N0 + 42], periodo: 700, atraso: 40 },
    { n: navio(), de: [N0 + 44, 104], ate: [N0 + 44, -4], periodo: 760, atraso: 400 },
  ];
  for (const c of g3.cargueiros) { c.n.rotation.y = -Math.atan2(c.ate[1] - c.de[1], c.ate[0] - c.de[0]); c.n.visible = false; g.add(c.n); }
  g3.cena.add(g);
}

// a cada quadro: as ondas andam, a espuma vai e volta e os cargueiros seguem a rota (tempo de verdade: o mar mexe mesmo pausado)
function atualizarMar3d() {
  const t = performance.now() / 1000;
  if (g3.marUniforms) g3.marUniforms.uTempo.value = t;
  if (g3.mar) g3.mar.material.map.offset.set(t * 0.0035, t * 0.0022);
  const esp = g3.mat && g3.mat.espuma;
  if (esp && esp.map) { esp.map.offset.set(t * 0.01, Math.sin(t * 0.9) * 0.18); esp.opacity = 0.7 + 0.3 * Math.sin(t * 0.9 + 1.2); }
  for (const c of g3.cargueiros || []) {
    const f = ((t + c.atraso) % c.periodo) / (c.periodo * 0.6);   // 60% do tempo passando, 40% sem navio nenhum
    c.n.visible = f < 1;
    const borda = Math.min(1, f / 0.06, (1 - f) / 0.06);       // nas pontas da rota, afundado (some atrás do horizonte)
    if (f < 1) c.n.position.set(c.de[0] + (c.ate[0] - c.de[0]) * f, -0.15 - (1 - borda) * 3.5, c.de[1] + (c.ate[1] - c.de[1]) * f);
  }
}

// ---------- A paisagem ao longe: serra da Tijuca, Corcovado com o Cristo, Pão de Açúcar, prédios na baía ----------

// Altura dos morros de fora do mapa (soma de "montanhas"); 0 perto do mapa e no mar da frente
const OUTRA_MARGEM = 112;   // a partir daqui (x ou z), do outro lado da baía, é terra de novo
function alturaLonge(x, z) {
  if (MAPA_REAL) return alturaLongeRio(x, z);
  const picos = [
    [-30, -30, 26, 28], [-10, -45, 22, 30], [10, -40, 20, 24], [-45, 0, 22, 24], [-40, 25, 16, 20],
    [35, -45, 24, 26],   // Corcovado (com o Cristo)
    [60, -35, 14, 16], [-20, 50, 12, 18], [-60, -60, 34, 40], [20, -75, 30, 40], [-75, 20, 26, 34],
    [85, -10, 6, 7],     // Pão de Açúcar (na beira da baía)
    [78, -16, 4, 6],     // Urca
  ];
  let h = 0;
  for (const [px, pz, alt, raio] of picos) {
    const d2 = ((x - px) ** 2 + (z - pz) ** 2) / (raio * raio);
    h = Math.max(h, alt * Math.exp(-d2 * 1.6));
  }
  h += (Math.sin(x * 0.21) + Math.cos(z * 0.17) + Math.sin((x + z) * 0.11)) * 0.8;
  // perto do mapa jogável e dos arredores, o terreno de fora fica baixinho (os arredores cobrem)
  const dentro = Math.max(Math.max(-R3 - 2 - x, x - N - 2, 0), Math.max(-R3 - 2 - z, z - N - 2, 0));
  const borda = Math.min(1, dentro / 10);
  // na frente (x e z grandes) é o mar
  const mar = (x > N + 4 && z > -R3) || (z > N + 4 && x > -R3) ? 1 : 0;
  if (mar) {
    // (sessão 22) lá do outro lado da baía, a outra margem (como Niterói vista do Rio): praia, cidade e morros
    const margem = Math.max(x, z) - OUTRA_MARGEM;
    if (margem > 0) {
      const t = Math.min(1, margem / 8);
      const morros = Math.max(0, Math.sin(x * 0.05 + 1) + Math.cos(z * 0.06) - 0.2) * 9 * Math.min(1, margem / 20);
      return -2 + t * 2.4 + morros;
    }
    return (h > 4.5 ? h * 0.9 : -2); // só os morros altos (Pão de Açúcar) saem da água
  }
  // (sessão 22) do lado de terra, o rebaixo fica logo abaixo dos arredores (−0,08), mas ACIMA do mar (−0,15):
  // antes ia a −0,6 e o mar aparecia como uma "faixa de canal" entre os arredores e a cidade de longe.
  // Do lado do mar (frente e a enseada da costa), continua fundo: ali é água mesmo.
  // Por baixo do mapa e dos arredores continua fundo: senão aparece pelo canal, que é mais baixo que o chão.
  const ladoDoMar = (x > N && z > -R3) || (z > N && x > -R3) ||
    (x < 0 && z >= M - 1 && N - 1 - z < -x - 5) || (z < 0 && x >= M - 1 && N - 1 - x < -z - 5);
  const sobOMapa = x >= -R3 && x <= N && z >= -R3 && z <= N;   // onde existem quadrados (jogável + arredores)
  return h * borda - (1 - borda) * (ladoDoMar || sobOMapa ? 0.6 : 0.08);
}

// Texturas de "cidade vista de longe" (de cima): favela = mosaico apertado de laje, tijolo e caixa d'água;
// subúrbio = telhados de telha e lajes em quarteirões com ruas e árvores
function texturaFavelaLonge() {
  return texturaCanvas('favelaLonge', 256, 256, (g, w, h) => {
    const r = sorte3(301);
    g.fillStyle = '#4a433b'; g.fillRect(0, 0, w, h);                 // becos e sombras entre as casas
    // (sessão 23) mais tijolo e laje cinza, menos bege claro (o tapete rosado da favela de longe)
    // (ciclo 02) e, de longe, o topo da favela é sobretudo CINZA (laje e fibrocimento): antes 4 dos 9 tons eram tijolo
    // laranja e a encosta distante virava um tapete laranja — o tijolo fica só como acento, em alguns quadrantes
    const cores = ['#9b968c', '#a29d93', '#8f8a82', '#a9a397', '#87847c', '#96938b', '#b0ada5', '#8a7f74', '#a35a3a'];
    for (let i = 0; i < 1400; i++) {
      const x = r() * w, y = r() * h, s1 = 4 + r() * 7, s2 = 4 + r() * 7;
      g.fillStyle = cores[Math.floor(r() * cores.length)];
      g.fillRect(x, y, s1, s2);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y + s2 - 1, s1, 1); // sombrinha
      if (r() < 0.22) { g.fillStyle = '#2f6fbf'; g.fillRect(x + 1, y + 1, 2, 2); } // caixa d'água
    }
    for (let i = 0; i < 40; i++) {                                     // árvores no meio
      g.fillStyle = r() < 0.5 ? '#3d5e2e' : '#4b6d36';
      g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 5, 0, Math.PI * 2); g.fill();
    }
  });
}
function texturaSuburbioLonge() {
  return texturaCanvas('suburbioLonge', 256, 256, (g, w, h) => {
    const r = sorte3(303);
    g.fillStyle = '#6f6c66'; g.fillRect(0, 0, w, h);                 // ruas
    const q = 64;
    for (let bx = 0; bx < w; bx += q) for (let by = 0; by < h; by += q) {
      g.fillStyle = '#7d8c5a'; g.fillRect(bx + 6, by + 6, q - 12, q - 12);   // quintal
      for (let i = 0; i < 14; i++) {
        const x = bx + 7 + r() * (q - 22), y = by + 7 + r() * (q - 22), s1 = 7 + r() * 8, s2 = 7 + r() * 8;
        g.fillStyle = ['#b65a35', '#c06a42', '#b8b0a0', '#cfc6b4', '#a9a296', '#e2dccd'][Math.floor(r() * 6)];
        g.fillRect(x, y, s1, s2);
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y + s2 - 1, s1, 1);
      }
      if (r() < 0.6) { g.fillStyle = '#3f6a33'; g.beginPath(); g.arc(bx + 8 + r() * 48, by + 8 + r() * 48, 4 + r() * 4, 0, Math.PI * 2); g.fill(); }
    }
  });
}

// (sessão 23, ciclo 4) MANCHAS DE MATA nas serras: a mata atlântica fecha nas grotas e vales (onde junta água) e o capim
// toma os espigões. > 0 = mancha de mata fechada; < 0 = capim com árvore solta. Usada pela mata de longe, pela serra dos
// arredores e pela cor do chão, para tudo combinar.
const MATA_LIMITE = -0.35;   // acima disso é mancha de mata (~70% da serra: o Rio visto do subúrbio é de morro verde)
function manchaMataLonge(x, z) {
  return Math.sin(x * 0.19 + 1.3) * Math.cos(z * 0.17 - 0.4) + 0.6 * Math.sin((x + z) * 0.11 + 2.1) + 0.35 * Math.cos(x * 0.43 - z * 0.37) + 0.15;
}
function criarPaisagemLonge3d() {
  const tam = MAPA_REAL ? 800 : 300, passo = MAPA_REAL ? 4 : 1.5;   // mapa real: vai até o Maciço da Tijuca e a baía
  const n = tam / passo;
  const geo = new THREE.PlaneGeometry(tam, tam, n, n);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const cores = [], pesoFavela = [], pesoSub = [];
  const cor = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + N / 2, z = pos.getZ(i) + N / 2;
    const h = alturaLonge(x, z);
    pos.setY(i, h);
    // mata atlântica escura nas encostas, granito nos picos altos
    const v = (Math.sin(x * 0.7) + Math.cos(z * 0.9)) * 0.1 + 0.2;
    if (h > 17) cor.set('#7a776d');
    else if (h > 2) {
      // mancha de mata = verde-escuro de floresta; fora dela, capim (colonião) verde-amarelado
      const mm = manchaMataLonge(x, z);
      cor.set('#304d2a').lerp(new THREE.Color('#4a6a3c'), v);
      if (mm < MATA_LIMITE) cor.lerp(new THREE.Color('#687a42'), Math.min(1, (MATA_LIMITE - mm) * 2.5));
    } else cor.set('#62744a');
    cores.push(cor.r, cor.g, cor.b);
    // favela nas encostas de baixo (manchas, como Juramento e Serrinha vistos do subúrbio)
    const mancha = Math.sin(x * 0.13 + 0.7) + Math.cos(z * 0.11 + 1.9) + Math.sin((x - z) * 0.07);
    const wf = MAPA_REAL ? (h > -0.5 ? pesoFavelaLongeRio(x, z) : 0) : h > 0.4 && h < 10 ? Math.max(0, Math.min(1, (mancha - 0.2) * 1.6)) * Math.min(1, (10 - h) / 3) : 0;
    // (sessão 23) a pele de favela só onde as casinhas de longe existem (peso > 0,3, igual a celulasLonge3d);
    // antes ela vazava meio transparente por cima da mata e a serra ficava bege
    pesoFavela.push(Math.max(0, Math.min(1, (wf - 0.3) / 0.15)));
    // subúrbio plano ao longe
    pesoSub.push(h <= 0.6 && h > -1 ? Math.min(1, (0.6 - h) * 2.5) : 0);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: g3.tex.chao });
  g3.tex.chao.repeat.set(1, 1);
  const malha = new THREE.Mesh(geo, mat);
  malha.position.set(N / 2, 0, N / 2);
  malha.receiveShadow = true;
  g3.cena.add(malha);

  // as duas "peles" de cidade por cima do terreno (a mesma forma, com a textura e a transparência por ponto)
  const pele = (pesos, tex, repeticao, chave) => {
    const gg = geo.clone();
    const rgba = [];
    for (const w of pesos) rgba.push(1, 1, 1, w);
    gg.setAttribute('color', new THREE.Float32BufferAttribute(rgba, 4));
    tex.repeat.set(repeticao, repeticao);
    const m = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, transparent: true, roughness: 1,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
    m.position.copy(malha.position);
    m.receiveShadow = true;
    m.renderOrder = 1;
    g3.cena.add(m);
  };
  pele(pesoFavela, texturaFavelaLonge(), MAPA_REAL ? 160 : 60, 'f');
  pele(pesoSub, texturaSuburbioLonge(), MAPA_REAL ? 133 : 50, 's');
  if (MAPA_REAL) { cristoReal3d(); return; }   // sem os prédios inventados da baía; o Cristo no Corcovado de verdade

  const r = sorte3(77);
  const m = new THREE.Matrix4();

  // prédios na beira da baía (à direita, perto do Pão de Açúcar)
  const predios = [];
  for (let i = 0; i < 260; i++) {
    const x = 60 + r() * 50, z = -30 + r() * 40;
    if (alturaLonge(x, z) > 1.5) continue;
    predios.push([x, z, 1.5 + r() * 7]);
  }
  const instP = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 1, 1.4).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.8 }), predios.length);
  predios.forEach(([x, z, h], i) => {
    m.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(1, h, 1));
    instP.setMatrixAt(i, m);
  });
  g3.cena.add(instP);
  g3.prediosBaia = { malha: instP, lista: predios };   // (visual3d.js troca por prédios com janelas)

  // o Cristo Redentor no alto do Corcovado
  const topo = alturaLonge(35, -45);
  const branco = new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: 0.6, emissive: 0x332a18 });
  const cristo = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 3.2, 8), branco); corpo.position.y = 1.6;
  const bracos = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 0.4), branco); bracos.position.y = 2.7;
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), branco); cabeca.position.y = 3.4;
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), branco); pedestal.position.y = -0.2;
  cristo.add(corpo, bracos, cabeca, pedestal);
  cristo.position.set(35, topo - 0.4, -45);
  cristo.rotation.y = Math.PI / 4;
  g3.cristo = cristo;
  g3.cena.add(cristo);
}

// Mapa real: o Cristo no alto do Corcovado, na posição de verdade (lá longe, depois do Maciço da Tijuca)
function cristoReal3d() {
  const [x, z] = rioParaJogo(-43.2105, -22.9519);
  const topo = alturaLonge(x, z);
  const branco = new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: 0.6, emissive: 0x332a18 });
  const cristo = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 6.4, 8), branco); corpo.position.y = 3.2;
  const bracos = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.7, 0.8), branco); bracos.position.y = 5.4;
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.56, 8, 6), branco); cabeca.position.y = 6.8;
  cristo.add(corpo, bracos, cabeca);
  cristo.position.set(x, topo - 0.4, z);
  cristo.rotation.y = Math.PI / 4;
  g3.cristo = cristo;
  g3.cena.add(cristo);
}

// ---------- Terreno do mapa (área jogável + arredores) ----------

const COR3 = (hex) => new THREE.Color(hex);

// No 3D, a favela NÃO aplaina o lote: o chão continua seguindo o morro e a casa se encaixa na encosta,
// com o embasamento descendo pelo barranco (como no Juramento e na Serrinha). Rua, trilho, canal e o
// subúrbio continuam planos.
function achatado3d(t) {
  if (t.tipo === 'rua' || t.tipo === 'trilho' || t.tipo === 'canal') return true;
  if (t.fundo) return t.tipo === 'lote';
  if (t.area === 'favela') return false;
  return achatado(t);
}
// O morro do jogo é uma rampa cortada em quadrado: na beira da avenida (x = 15, y = 15) ficava um paredão.
// No 3D, o morro desce suave nos últimos quadrados antes da avenida (como um morro de verdade, igual ao print).
// Só o desenho muda: a altura do jogo (t.h) continua a mesma.
function descidaDaBorda(cx, cy) {
  if (MAPA_REAL) return 1;   // mapa real: o relevo já é o de verdade
  const d = Math.min(M - 1 - cx, M - 1 - cy);   // distância do canto até a avenida
  if (d >= 4) return 1;
  const f = Math.max(0, d) / 4;
  return 0.12 + 0.88 * f * f * (3 - 2 * f);
}
function ehMorro3d(t) {
  return t.tipo === 'morro' || t.tipo === 'mata' || (t.fundo && (t.tipo === 'serra' || t.tipo === 'pedra'));
}
const cantosSuaves = new Map();
function cantos3d(t) {
  if (achatado3d(t)) return [t.h, t.h, t.h, t.h];
  const chave = t.x + ',' + t.y;
  let c = cantosSuaves.get(chave);
  if (!c) {
    c = (t.obra && !t.fundo) ? [alturaDoCanto(t.x, t.y), alturaDoCanto(t.x + 1, t.y), alturaDoCanto(t.x + 1, t.y + 1), alturaDoCanto(t.x, t.y + 1)] : cantosDe(t).slice();
    if (ehMorro3d(t)) {
      const pts = [[t.x, t.y], [t.x + 1, t.y], [t.x + 1, t.y + 1], [t.x, t.y + 1]];
      c = c.map((h, i) => h * descidaDaBorda(pts[i][0], pts[i][1]));
    }
    cantosSuaves.set(chave, c);
  }
  return c;
}
// altura num ponto dentro do quadrado, pelo chão do 3D
function alturaNoPonto3d(t, fx, fy) {
  const [a, b, c, d] = cantos3d(t);
  return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * fx * fy + d * (1 - fx) * fy;
}

// Lote do morro no meio das casas (2 ou mais vizinhos construídos): na favela de verdade não sobra grama
function favelaEmVolta(t) {
  let n = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const v = tileEm(t.x + dx, t.y + dy);
    if (v && v.obra && !chaoDeGrama(v.obra.tipo)) n++;
  }
  return n >= 2;
}

// Cor do chão de cada quadrado (a textura de grão multiplica por cima)
function corDoChao3d(t) {
  const n = ruido(t.x, t.y);
  // mapa real: o asfalto vem da linha da via (vias-rio3d.js); o quadrado de rua é a calçada de cimento em volta
  // (27/12) o resto do quadrado (fora do asfalto e da calçada desenhados pela linha) é canteiro de grama: acabou a
  // "escadinha" cinza de quadrados em volta de toda rua torta
  // (com casa do lado vira calçada de cimento até a parede, como no subúrbio de verdade)
  if (t.tipo === 'rua' && typeof ruaDesenhadaPeloMapa3d === 'function' && ruaDesenhadaPeloMapa3d(t)) {
    const comCasa = vizinhos4(t).some(v => v.obra && !chaoDeGrama(v.obra.tipo));
    return comCasa ? misturar('#8f897c', '#9d9688', n) : misturar(misturar('#6e8048', '#7f9152', n), '#8f897c', 0.25);
  }
  if (t.tipo === 'rua') return formaDaRua(t).forma === 'diagonal' ? misturar('#6e8048', '#7f9152', n) : '#5a5955'; // esquina diagonal: o canto de fora é grama
  if (t.tipo === 'trilho') return typeof tremDoMapaReal3d === 'function' && tremDoMapaReal3d() ? misturar('#6e7a4c', '#7c7f56', n) : '#857c71'; // mapa real: o leito vem da linha (vias-rio3d.js), em volta é capim
  if (t.tipo === 'canal') return '#3e4a42';
  if (t.tipo === 'mata' || t.tipo === 'serra') {
    if (t.enfeite === 'favela') return '#6f5e44';
    const mata = misturar('#2f4f29', '#3d6232', n);
    // (sessão 23) serra dos arredores: fora da mancha de mata é capim (igual à serra de longe)
    return t.tipo === 'serra' && manchaMataLonge(t.x + 0.5, t.y + 0.5) < MATA_LIMITE ? misturar(mata, '#687a42', 0.6) : mata;
  }
  if (t.tipo === 'pedra') return '#8a857b';
  if (t.fundo) return t.enfeite && t.enfeite !== 'arvore' ? '#b3ada0' : misturar('#6e8048', '#7f9152', n);
  // (sessão 23, foto 11) beco de cimento cinza e encardido; em volta das casas, cimento com terra
  // (ciclo 06) o chão da favela parecia NEVE: os mesmos cinzas claros de antes, vistos de cima com o sol da tarde e a luz do
  // céu, estouravam para o branco. Terra batida avermelhada/castanha, cimento escuro sujo e mato seco, como nas refs. 10 e 16.
  if (t.area === 'favela' && t.obra && t.obra.tipo === 'escadaria') return misturar('#4f4d48', '#5d5b53', n); // beco cimentado
  if (t.area === 'favela' && t.obra && !chaoDeGrama(t.obra.tipo)) return misturar('#5d5142', '#6b6152', n); // cimento e terra em volta das casas
  if (t.area === 'favela' && achatado(t)) return misturar(misturar('#654a37', '#735b45', n), '#5a5c3c', n * 0.45); // patamar: terra batida com mato seco
  if (t.tipo === 'morro' && favelaEmVolta(t)) return misturar('#654a37', '#735b45', n); // lote vazio no meio da favela: terra batida, sem grama
  // (sessão 23, fotos 04–08) no subúrbio quase não tem gramado: o lote com árvore é terreno de capim seco e terra
  if (achatado(t)) return t.area === 'suburbio' && t.obra && chaoDeGrama(t.obra.tipo) ? misturar(misturar('#6e8048', '#7f9152', n), '#8f805c', 0.5 + 0.3 * ruido(t.y, t.x))
    : t.area === 'suburbio' && t.obra && t.obra.tipo === 'casa' ? misturar('#9d968a', '#aaa294', n) : '#b1ab9e'; // quintal cimentado
  // (sessão 23, fotos 04–08) lote vazio ou só com árvore no subúrbio antigo = terreno baldio (capim seco e terra), não gramado;
  // as áreas novas (ainda sem bairro) continuam verdes
  if (t.area === 'suburbio') return ehAreaNova(t.x, t.y) ? misturar('#6e8048', '#7f9152', n) : misturar(misturar('#6e8048', '#7f9152', n), '#8f805c', 0.45 + 0.3 * ruido(t.y, t.x));
  const k = cantos3d(t);
  // (sessão 22) encosta carioca: grama, manchas de capim seco (colonião) e terra/granito onde é íngreme
  const capim = Math.max(0, Math.sin(t.x * 0.31 + t.y * 0.17) * Math.cos(t.y * 0.23 - t.x * 0.13));
  let c = misturar(misturar('#56703a', '#6c8445', n), '#958c55', capim * 0.55);
  if (inclinacao(k) >= 3) c = misturar(c, '#8a8378', 0.6);
  else if (inclinacao(k) >= 2.3) c = misturar(c, '#8c6a48', 0.35);
  return c;
}

// Cor da parede entre dois quadrados (muro de arrimo, barranco de terra ou granito)
function corDaParede3d(t, v, altura) {
  if (t.tipo === 'rua' || t.ponte || (v && (v.tipo === 'rua' || v.tipo === 'canal' || v.tipo === 'trilho')) || (achatado(t) && !t.fundo && t.tipo !== 'mata')) return '#a49e92';
  if (altura >= 2.2) return '#857d72';
  return '#8a5a38';
}

// Monta (ou remonta) a malha do terreno inteiro. É rápido: ~2 mil quadrados.
function montarTerreno3d() {
  const pos = [], nor = [], cor = [], uv = [];
  const ruaPos = { reta: [], retaUv: [], cruz: [], cruzUv: [], cruz2: [], cruz2Uv: [], juncao: [], juncaoUv: [], trilho: [], trilhoUv: [], passagem: [], passagemUv: [] };
  const c = new THREE.Color();
  // normal suave de um canto (a partir das alturas dos cantos vizinhos), para o morro não ficar "facetado"
  const hCanto = (cx, cy) => alturaDoCanto(cx, cy) * ALT;
  const normalCanto = (cx, cy) => {
    const nx = -(hCanto(cx + 1, cy) - hCanto(cx - 1, cy)) / 2, nz = -(hCanto(cx, cy + 1) - hCanto(cx, cy - 1)) / 2;
    const l = Math.hypot(nx, 1, nz);
    return [nx / l, 1 / l, nz / l];
  };
  // cor3: uma cor só, ou 4 cores (uma por canto: a, b, cc, d) para a cor do chão se misturar entre os quadrados
  const quad = (a, b, cc, d, cor3, normais, parede) => {
    const cores = Array.isArray(cor3) ? cor3 : [cor3, cor3, cor3, cor3];
    // a, b, cc, d em ordem; dois triângulos (a, d, cc) e (a, cc, b) virados para cima/fora
    if (parede) {
      // confere se o triângulo está virado para fora (senão a luz fica errada): troca a ordem se precisar
      const u = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], w = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]];
      const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      if (cr[0] * normais[0][0] + cr[1] * normais[0][1] + cr[2] * normais[0][2] < 0) { const t1 = b; b = d; d = t1; }
    }
    for (const [p, i] of [[a, 0], [d, 3], [cc, 2], [a, 0], [cc, 2], [b, 1]]) {
      const n = normais[i], k = cores[i];
      pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); cor.push(k.r, k.g, k.b); uv.push(p[0] * 0.25, p[2] * 0.25);
    }
  };
  const todos = [...estado.tiles, ...arredores];
  // (sessão 22) chão de natureza (grama, terra, pedra, mata) mistura a cor nos cantos com os vizinhos de natureza:
  // some o "xadrez" de quadrados de borda dura. Rua, trilho, canal e lote cimentado continuam com a borda nítida.
  const corDe = new Map();
  for (const t of todos) corDe.set(t.x + ',' + t.y, { cor: new THREE.Color(corDoChao3d(t)), natureza: !achatado3d(t) });
  const corCanto = new Map();
  const misturaNoCanto = (cx, cy) => {
    const chave = cx + ',' + cy;
    if (corCanto.has(chave)) return corCanto.get(chave);
    const m = new THREE.Color(0, 0, 0);
    let n = 0;
    for (const [qx, qy] of [[cx - 1, cy - 1], [cx, cy - 1], [cx - 1, cy], [cx, cy]]) {
      const q = corDe.get(qx + ',' + qy);
      if (q && q.natureza) { m.add(q.cor); n++; }
    }
    m.multiplyScalar(1 / Math.max(1, n));
    corCanto.set(chave, m);
    return m;
  };
  // (v0.8.7) rua ou trilho por cima do canal: o chão desce até o fundo do canal (a água passa por baixo)
  // e a rua vai numa laje fina de concreto por cima (ver lajeDaPonte3d). Só o desenho: t.h não muda.
  const chao3d = q => q && q.ponte ? [-ALT, -ALT, -ALT, -ALT] : cantos3d(q).map(h => h * ALT);
  const corPonte = new THREE.Color(corDoChao3d({ tipo: 'canal', x: 0, y: 0 }));
  for (const t of todos) {
    const { x, y } = t;
    const k = chao3d(t);
    const p = [[x, k[0], y], [x + 1, k[1], y], [x + 1, k[2], y + 1], [x, k[3], y + 1]];
    c.set(corDoChao3d(t));
    if (t.ponte) c.copy(corPonte);
    const plano = achatado3d(t);
    const normais = plano ? [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]] : [normalCanto(x, y), normalCanto(x + 1, y), normalCanto(x + 1, y + 1), normalCanto(x, y + 1)];
    if (plano) quad(p[0], p[1], p[2], p[3], c, normais);
    else quad(p[0], p[1], p[2], p[3], [misturaNoCanto(x, y), misturaNoCanto(x + 1, y), misturaNoCanto(x + 1, y + 1), misturaNoCanto(x, y + 1)], normais);
    // paredes nos 4 lados, onde este quadrado é mais alto que o vizinho
    const lados = [
      [0, -1, 0, 1, 2, 3, [0, 0, -1]], // lado de trás (y): cantos topo/direita × vizinho esquerda/baixo
      [1, 0, 1, 2, 3, 0, [1, 0, 0]],
      [0, 1, 2, 3, 0, 1, [0, 0, 1]],
      [-1, 0, 3, 0, 1, 2, [-1, 0, 0]],
    ];
    for (const [dx, dy, i1, i2, j1, j2, n] of lados) {
      const v = quadradoEm(x + dx, y + dy);
      const kv = v ? chao3d(v) : [-0.6, -0.6, -0.6, -0.6];
      // canto i1 deste encosta no canto j2 do vizinho; i2 no j1
      const a1 = k[i1], a2 = k[i2], b1 = kv[j2], b2 = kv[j1];
      if (a1 <= b1 + 0.01 && a2 <= b2 + 0.01) continue;
      const l1 = Math.min(a1, b1), l2 = Math.min(a2, b2);
      c.set(corDaParede3d(t, v, Math.max(a1 - l1, a2 - l2) / ALT));
      const P1 = p[i1], P2 = p[i2];
      quad([P1[0], a1, P1[2]], [P2[0], a2, P2[2]], [P2[0], l2, P2[2]], [P1[0], l1, P1[2]], c, [n, n, n, n], true);
    }
    if (t.ponte) lajeDaPonte3d(t, quad);
    // ruas, trilhos: uma "pele" com textura por cima do chão (na ponte, por cima da laje)
    const trilhoPelaLinha = t.trilho && typeof tremDoMapaReal3d === 'function' && !!tremDoMapaReal3d();
    if (t.tipo === 'rua' || (t.trilho && !trilhoPelaLinha)) {
      const y0 = (t.ponte ? 0 : k[0]) + 0.012;
      const cantos = [[x, y0, y], [x + 1, y0, y], [x + 1, y0, y + 1], [x, y0, y + 1]];
      const pelaVia = typeof ruaDesenhadaPeloMapa3d === 'function' && ruaDesenhadaPeloMapa3d(t);
      const f = t.tipo === 'rua' && !pelaVia ? formaDaRua(t) : null;
      if (f && f.forma === 'diagonal') {
        // esquina vira um pedaço de rua diagonal: triângulo de asfalto (o canto de fora fica de grama)
        const d = pontosDaDiagonal(t, f);
        const P = ([px, pz]) => [px, y0, pz];
        // posição ao longo da diagonal (a textura continua de um quadrado para o outro)
        const ao = ([px, pz]) => (f.dx === f.dy ? px - pz : px + pz) * 0.7071;
        empurrarTri(ruaPos.reta, ruaPos.retaUv, [P(d.a), P(d.c), P(d.b)], [[ao(d.a), 0], [ao(d.c), 1], [ao(d.b), 0]]);
      } else if (f) {
        const cruz = f.forma === 'cruz';
        const rr = (a, b) => { const v = quadradoEm(a, b); return !!(v && v.tipo === 'rua'); };
        const mask = (rr(x - 1, y) ? 1 : 0) | (rr(x + 1, y) ? 2 : 0) | (rr(x, y - 1) ? 4 : 0) | (rr(x, y + 1) ? 8 : 0);
        const nViz = [1, 2, 4, 8].filter(b => mask & b).length;
        // T, fim de rua (e quadrado solto): atlas com a calçada no lado fechado
        if (!t.ponte && !t.trilho && (nViz === 3 || nViz <= 1)) {
          const cu = (mask % 4) / 4, cv = 1 - (Math.floor(mask / 4) + 1) / 4, e = 1.5 / 512, q4 = 0.25;
          empurrarQuad(ruaPos.juncao, ruaPos.juncaoUv, cantos, [[cu + e, cv + q4 - e], [cu + q4 - e, cv + q4 - e], [cu + q4 - e, cv + e], [cu + e, cv + e]]);
          continue;
        }
        // faixa de pedestre só nas avenidas e em ~40% das esquinas (como no subúrbio de verdade); no mapa real só nos
        // cruzamentos de avenida (rioPrincipal)
        const comFaixa = MAPA_REAL ? (typeof rioPrincipal === 'function' && rioPrincipal(x, y))
          : (x === 15 || y === 15 || y === 27 || rnd(Math.abs(x * 7919 + y * 104729) + 3, 1) < 0.4);
        const lista = cruz ? (comFaixa ? 'cruz' : 'cruz2') : 'reta';
        // a textura da rua reta vai ao longo de x; se a rua vai ao longo de y, gira os UVs
        const uvs = cruz || f.eixo === 'x' ? [[0, 1], [1, 1], [1, 0], [0, 0]] : [[0, 0], [0, 1], [1, 1], [1, 0]];
        empurrarQuad(ruaPos[lista], ruaPos[lista + 'Uv'], cantos, uvs);
      }
      if (t.trilho && !trilhoPelaLinha) {
        // passagem de nível (rua cruzando a linha): só a faixa dos trilhos, com placas de concreto entre eles; o asfalto
        // e as calçadas da rua continuam aparecendo por baixo (antes era brita e dormente no meio da rua)
        const lista = t.tipo === 'rua' ? 'passagem' : 'trilho';
        const ct = cantos.map(([a, b, cc]) => [a, b + 0.004, cc]);
        const ft = MAPA_REAL ? formaDoTrilho(t) : null;
        if (ft && ft.forma === 'diagonal' && lista === 'trilho') {
          // mapa real: o trem anda torto (escadinha de quadrados) → pedaço diagonal, como a rua
          const d = pontosDaDiagonal(t, ft);
          const yy = y0 + 0.004, P = ([px, pz]) => [px, yy, pz];
          const ao = ([px, pz]) => (ft.dx === ft.dy ? px - pz : px + pz) * 0.7071;
          empurrarTri(ruaPos.trilho, ruaPos.trilhoUv, [P(d.a), P(d.c), P(d.b)], [[ao(d.a), 0.15], [ao(d.c), 0.85], [ao(d.b), 0.15]]);
        } else {
          const uvs = ft && ft.eixo === 'y' ? [[0, 0], [0, 1], [1, 1], [1, 0]] : [[0, 1], [1, 1], [1, 0], [0, 0]];
          empurrarQuad(ruaPos[lista], ruaPos[lista + 'Uv'], ct, uvs);
        }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (!g3.mat.terreno) g3.mat.terreno = new THREE.MeshStandardMaterial({ vertexColors: true, map: g3.tex.chao, roughness: 0.95 });
  const malha = new THREE.Mesh(geo, g3.mat.terreno);
  malha.receiveShadow = true;
  malha.castShadow = true;
  malha.userData.terreno = true;

  const grupo = new THREE.Group();
  grupo.add(malha);
  for (const [lista, tex] of [['reta', 'rua'], ['cruz', 'cruzamento'], ['cruz2', 'cruzamento2'], ['juncao', 'juncao'], ['trilho', 'trilho'], ['passagem', 'passagem']]) {
    if (!ruaPos[lista].length) continue;
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(ruaPos[lista], 3));
    gg.setAttribute('uv', new THREE.Float32BufferAttribute(ruaPos[lista + 'Uv'], 2));
    gg.computeVertexNormals();
    const chave = 'pele_' + tex;
    if (!g3.mat[chave]) {
      const t = g3.tex[tex];
      g3.mat[chave] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: tex === 'passagem' ? -4 : -2, alphaTest: tex === 'passagem' ? 0.5 : 0 });
    }
    const m = new THREE.Mesh(gg, g3.mat[chave]);
    m.receiveShadow = true;
    grupo.add(m);
  }
  grupo.add(aguaDoCanal3d());
  const mureta = muretaDoCanal3d();
  if (mureta) grupo.add(mureta);
  grupo.add(calcadaoDaOrla3d());
  const corrimao = corrimaoDasPontes3d();
  if (corrimao) grupo.add(corrimao);
  const muro = muroDoTrem3d();
  if (muro) grupo.add(muro);
  const fiacao = postesEFios3d();
  if (fiacao) grupo.add(fiacao);
  const sinais = semaforos3d();
  if (sinais) grupo.add(sinais);
  const viasReais = typeof montarViasReais3d === 'function' ? montarViasReais3d() : null;
  if (viasReais) grupo.add(viasReais);
  const tremReal = typeof montarTremReal3d === 'function' ? montarTremReal3d() : null;
  if (tremReal) grupo.add(tremReal);
  const cancelas = typeof cancelas3d === 'function' ? cancelas3d() : null;
  if (cancelas) grupo.add(cancelas);
  grupo.add(catenaria3d());
  grupo.add(montarVidaDoSuburbio3d());
  if (g3.terreno) { g3.cena.remove(g3.terreno); g3.terreno.traverse(o => o.geometry && o.geometry.dispose()); }
  g3.terreno = grupo;
  g3.malhaTerreno = malha;
  g3.cena.add(grupo);
}

// (v0.8.7) Ponte do subúrbio carioca: só uma laje fina de concreto por cima do canal (nada de ponte elaborada).
// Entra na mesma malha do chão (o clique acha a rua em cima da laje). Topo na altura da rua (0), 0,06 de espessura;
// a face de lado aparece onde o vizinho é o canal (e por baixo, para quem olha de perto e baixo).
const LAJE_PONTE = 0.06;
function canalAoLado3d(t, dx, dy) {
  const v = quadradoEm(t.x + dx, t.y + dy);
  return !!v && v.tipo === 'canal';
}
function lajeDaPonte3d(t, quad) {
  const { x, y } = t, e = LAJE_PONTE;
  const cTopo = new THREE.Color('#a39e94'), cLado = new THREE.Color('#8f8a80'), cBaixo = new THREE.Color('#5d5a54');
  const up = [0, 1, 0], dn = [0, -1, 0];
  quad([x, 0, y], [x + 1, 0, y], [x + 1, 0, y + 1], [x, 0, y + 1], cTopo, [up, up, up, up]);
  quad([x, -e, y], [x, -e, y + 1], [x + 1, -e, y + 1], [x + 1, -e, y], cBaixo, [dn, dn, dn, dn], true);
  // lados: [dx, dy, ponto 1, ponto 2, normal]
  for (const [dx, dy, a, b, n] of [[0, -1, [x, y], [x + 1, y], [0, 0, -1]], [1, 0, [x + 1, y], [x + 1, y + 1], [1, 0, 0]],
    [0, 1, [x + 1, y + 1], [x, y + 1], [0, 0, 1]], [-1, 0, [x, y + 1], [x, y], [-1, 0, 0]]]) {
    if (!canalAoLado3d(t, dx, dy)) continue;
    quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], -e, b[1]], [a[0], -e, a[1]], cLado, [n, n, n, n], true);
  }
}
// (sessão 23, ciclo 5) O canal do subúrbio é VALÃO (Rio Acari, Irajá, Quitungo — ver catálogo): água turva verde-marrom
// por cima do plano azul do mar, bancos de lama com capim (o assoreamento que a prefeitura draga) e lixo boiando.
// CALÇADÃO DA ORLA (sessão 23, ciclo 22 — fotos de Copacabana, Ipanema e Leme, catálogo): faixa de pedra portuguesa
// entre a avenida da beira-mar e a água, com o desenho de ondas de Copacabana correndo ao longo da orla, mureta baixa de
// concreto na beira e o paredão de pedra descendo até o mar. Montada com o terreno. Feita para crescer: quando vier a
// "praia de verdade" (roadmap), a areia entra entre o calçadão e o mar, e outros trechos podem usar 'pedraIpanema'.
const LARGURA_CALCADAO = 0.5;
function calcadaoDaOrla3d() {
  const g = new THREE.Group();
  const N = CONFIG.tamanhoMapa, L = LARGURA_CALCADAO, topo = 0.03, fundo = -0.6;
  // (dez/2026) dois calçadões, como na vida real depois do Arpoador: ondas de Copacabana no lado x e o desenho de Ipanema no lado z
  const pisos = [{ p: [], uv: [], mat: 'pedraOrla' }, { p: [], uv: [], mat: 'pedraIpanema' }], parede = [], mureta = [], lados = [];
  const faixa = (x0, z0, x1, z1, eixoZ) => {
    // piso: u corre ao longo da avenida (repete a cada quadrado), v vai da avenida (0) até o mar (1)
    const P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    const uv = P.map(([px, pz]) => eixoZ ? [pz, (px - N) / L] : [px, (pz - N) / L]);
    const alvo = pisos[eixoZ ? 0 : 1];
    for (const i of [0, 2, 1, 0, 3, 2]) { alvo.p.push(P[i][0], topo, P[i][1]); alvo.uv.push(uv[i][0], uv[i][1]); }
  };
  const orla = t => t && t.tipo === 'rua' && !t.ponte;
  for (let k = 0; k < N; k++) {
    // lado x = N (avenida em x = N − 1, ao longo de z)
    if (orla(tileEm(N - 1, k)) && !quadradoEm(N, k)) {
      faixa(N, k, N + L, k + 1, true); lados.push(['x', k]);
      parede.push([N + L + 0.01, (topo + fundo) / 2, k + 0.5, 0.02, topo - fundo, 1]);
      mureta.push([N + L - 0.02, topo + 0.025, k + 0.5, 0.04, 0.05, 1]);
    }
    // lado z = N (avenida em y = N − 1, ao longo de x)
    if (orla(tileEm(k, N - 1)) && !quadradoEm(k, N)) {
      faixa(k, N, k + 1, N + L, false); lados.push(['z', k]);
      parede.push([k + 0.5, (topo + fundo) / 2, N + L + 0.01, 1, topo - fundo, 0.02]);
      mureta.push([k + 0.5, topo + 0.025, N + L - 0.02, 1, 0.05, 0.04]);
    }
  }
  // a quina onde as duas avenidas se encontram
  if (orla(tileEm(N - 1, N - 1)) && !quadradoEm(N, N)) {
    faixa(N, N, N + L, N + L, true); lados.push(['q', N]);
    parede.push([N + L + 0.01, (topo + fundo) / 2, N + L / 2, 0.02, topo - fundo, L + 0.02], [N + L / 2, (topo + fundo) / 2, N + L + 0.01, L + 0.02, topo - fundo, 0.02]);
    mureta.push([N + L - 0.02, topo + 0.025, N + L / 2, 0.04, 0.05, L], [N + L / 2, topo + 0.025, N + L - 0.02, L, 0.05, 0.04]);
  }
  if (!lados.length) return g;
  for (const { p, uv, mat } of pisos) {
    if (!p.length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, matPedra3d(mat));
    m.receiveShadow = true;
    g.add(m);
  }
  // (praia) o paredão saiu: agora o calçadão desce para a AREIA por um meio-fio baixo de concreto, como em Copacabana
  const meioFio = mureta.map(([x, y, z, sx, sy, sz]) => [new THREE.BoxGeometry(sx, 0.04, sz), x + (sx < 0.1 ? 0.02 : 0), topo - 0.015, z + (sz < 0.1 ? 0.02 : 0), 0, 0, 0]);
  const mf = new THREE.Mesh(juntarGeo3d(meioFio), matCor('#d8d3c6'));
  mf.receiveShadow = true;
  g.add(mf);
  praia3d(g, lados);
  return g;
}

// ---------- PRAIA (sessão 23 — fotos de Copacabana e Ipanema, catálogo) ----------
// Observado: faixa larga de areia clara e fina entre o calçadão e o mar; perto da água a areia é mais escura e molhada,
// com a espuma branca das ondas; guarda-sóis coloridos (azul com estrelas, listrado de vermelho e branco, amarelo) em
// grupinhos com cadeiras de praia e cangas, gente deitada; quiosques
// redondos de vidro na beira do calçadão; rede de vôlei; de noite a praia esvazia. O mar em si fica para a próxima etapa.
const LARGURA_PRAIA = 2.4;
function alturaDaAreia3d(f) {           // f = 0 (calçadão) a 1 (dentro d'água)
  if (f < 0.55) return -f * 0.02;
  if (f < 0.75) return -0.011 - (f - 0.55) / 0.2 * 0.109;
  return -0.12 - (f - 0.75) / 0.25 * 0.18;
}
function corDaAreia3d(f) {   // seca e clara perto do calçadão, mais escura e molhada perto da água
  return f < 0.45 ? '#e2cda0' : f < 0.62 ? misturar('#e2cda0', '#cfb88a', (f - 0.45) / 0.17) : f < 0.78 ? misturar('#cfb88a', '#9c8862', (f - 0.62) / 0.16) : '#857453';
}
function praia3d(g, lados) {
  if (!lados.length) return;
  const N = CONFIG.tamanhoMapa, L = LARGURA_CALCADAO, LP = LARGURA_PRAIA, o0 = N + L;
  const PERFIL = [0, 0.25, 0.55, 0.7, 0.75, 0.8, 0.9, 1];
  const pos = [], cor = [], uv = [], c = new THREE.Color();
  // ponto da praia: 'a' ao longo da orla, 'f' de 0 a 1 do calçadão até a água
  const ponto = (lado, a, f) => lado === 'x' ? [o0 + f * LP, alturaDaAreia3d(f), a] : [a, alturaDaAreia3d(f), o0 + f * LP];
  const tri = (P) => { for (const [x, y, z, f] of P) { pos.push(x, y, z); c.set(corDaAreia3d(f)); cor.push(c.r, c.g, c.b); uv.push(x * 0.7, z * 0.7); } };
  for (const [lado, k] of lados) {
    if (lado === 'q') continue;
    for (let i = 0; i < PERFIL.length - 1; i++) {
      const f0 = PERFIL[i], f1 = PERFIL[i + 1];
      const A = [...ponto(lado, k, f0), f0], B = [...ponto(lado, k + 1, f0), f0], C = [...ponto(lado, k + 1, f1), f1], D = [...ponto(lado, k, f1), f1];
      if (lado === 'x') tri([A, B, C, A, C, D]); else tri([A, C, B, A, D, C]);   // (virado para cima nos dois lados)
    }
  }
  // a quina: quadrado de areia, altura pela distância maior das duas beiradas
  if (lados.some(l => l[0] === 'q')) {
    const n = 8, q = (i, j) => { const fx = i / n, fz = j / n, f = Math.max(fx, fz); return [N + L * 0 + (i / n) * (L + LP), 0, N + (j / n) * (L + LP), f]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      // canto arredondado: a distância conta a partir da quina de dentro (a praia faz a curva, como a ponta do Leme)
      const P = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)].map(([x, , z]) => { const f = Math.hypot(Math.max(0, x - o0), Math.max(0, z - o0)) / LP; return [x, Math.max(x, z) < o0 ? 0.03 : alturaDaAreia3d(Math.min(1, f)), z, Math.min(1, f)]; });
      tri([P[0], P[2], P[1], P[0], P[3], P[2]]);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const areia = new THREE.Mesh(geo, material3d('areia', () => new THREE.MeshStandardMaterial({ map: texturaAreia3d(), vertexColors: true, roughness: 1 })));
  areia.receiveShadow = true;
  g.add(areia);
  // espuma das ondas na beira (2 faixas: a da arrebentação e a que lambe a areia)
  const espuma = [], espUv = [];
  const faixaEspuma = (lado, k0, k1, fa, fb) => {
    const y = -0.146, P = (a, f) => lado === 'x' ? [o0 + f * LP, y, a] : [a, y, o0 + f * LP];
    const A = P(k0, fa), B = P(k1, fa), C = P(k1, fb), D = P(k0, fb);
    const ord = lado === 'x' ? [A, B, C, A, C, D] : [A, C, B, A, D, C];
    const U = lado === 'x' ? [[k0 * 0.5, 0], [k1 * 0.5, 0], [k1 * 0.5, 1], [k0 * 0.5, 0], [k1 * 0.5, 1], [k0 * 0.5, 1]] : [[k0 * 0.5, 0], [k1 * 0.5, 1], [k1 * 0.5, 0], [k0 * 0.5, 0], [k0 * 0.5, 1], [k1 * 0.5, 1]];
    ord.forEach((p, i) => { espuma.push(...p); espUv.push(...U[i]); });
  };
  for (const [lado, k] of lados) if (lado !== 'q') { faixaEspuma(lado, k, k + 1, 0.77, 0.86); faixaEspuma(lado, k, k + 1, 0.97, 1.06); }
  // na quina, o pedaço reto entre o fim da avenida (N) e o começo da curva (N + calçadão)
  if (lados.some(l => l[0] === 'q')) for (const lado of ['x', 'z']) { faixaEspuma(lado, N, o0, 0.77, 0.86); faixaEspuma(lado, N, o0, 0.97, 1.06); }
  const ge = new THREE.BufferGeometry();
  ge.setAttribute('position', new THREE.Float32BufferAttribute(espuma, 3));
  ge.setAttribute('uv', new THREE.Float32BufferAttribute(espUv, 2));
  ge.computeVertexNormals();
  const matEsp = material3d('espuma', () => new THREE.MeshStandardMaterial({ map: texturaEspuma3d(), transparent: true, depthWrite: false, roughness: 0.6 }));
  g.add(new THREE.Mesh(ge, matEsp));
  // na quina a espuma faz a curva junto com a areia (um quarto de anel)
  if (lados.some(l => l[0] === 'q')) for (const [fa, fb] of [[0.77, 0.86], [0.97, 1.06]]) {
    const anel = new THREE.Mesh(new THREE.RingGeometry(fa * LP, fb * LP, 16, 1, -Math.PI / 2, Math.PI / 2), matEsp);
    anel.rotation.x = -Math.PI / 2; anel.position.set(o0, -0.146, o0);   // o quarto de anel de y < 0 vira o de z > 0
    g.add(anel);
  }

  // ---- gente e coisas na areia (instanciadas) ----
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), eixoY = new THREE.Vector3(0, 1, 0), cc = new THREE.Color();
  const listas = { haste: [], sol: [], listra: [], cadeira: [], canga: [], quiosque: [], quiosqueFaixa: [], rede: [], gente: [], sentados: [],
    raquete: [], ambulantes: [], isopor: [], galao: [], barraca: [], balcao: [], mastro: [], bandeira: [] };
  const CORES_SOL = ['#1e5bb8', '#e53935', '#f2c94c', '#f4f4f0', '#2e9e5b', '#ff7f2a', '#e57399'];
  const CORES_CANGA = ['#e53935', '#1e88e5', '#fdd835', '#8e24aa', '#43a047', '#ff7043', '#00acc1'];
  const ROUPA = ['#c62828', '#1e5bb8', '#222222', '#f2c94c', '#e57399', '#2e7d32'];
  const PELE = ['#8d5524', '#c68642', '#e0ac69', '#5c3a1e', '#f1c27d', '#a86b3c', '#7a4a25', '#d9a066'];
  // (sessão 23, fotos de frescobol no Leblon, futevôlei no Leme, barraca de Copacabana): sunga e biquíni de cor forte,
  // cabelo escuro na maioria; ambulante de camisa, bermuda e chapéu com o isopor ou os galões de mate
  const BANHO = ['#e53935', '#1e5bb8', '#f2c94c', '#111111', '#e57399', '#2e9e5b', '#ff7f2a', '#f4f4f0', '#7b1fa2', '#00acc1'];
  const CABELO = ['#1b1410', '#2b1d14', '#3d2a1c', '#1b1410', '#5a3b22', '#b08a4e'];
  const sorteia = (lista, x) => lista[Math.floor(x * lista.length) % lista.length];
  // banhista: rx = deitado (−π/2 de barriga para cima, π/2 de bruços), y já no chão
  const banhista = (p, sem, extra) => listas.gente.push({ ...p, pele: sorteia(PELE, rnd(sem, 1)), banho: sorteia(BANHO, rnd(sem, 2)),
    biquini: rnd(sem, 3) < 0.5, cabelo: sorteia(CABELO, rnd(sem, 4)), ...extra });
  const lugar = (lado, a, f, h) => { const [x, y, z] = ponto(lado, a, f); return { x, y: y + (h || 0), z, giro: lado === 'x' ? Math.PI / 2 : 0 }; };   // giro: a frente do modelo (+z) virada para o MAR (correção do dono: estavam de costas)
  for (const [lado, k] of lados) {
    if (lado === 'q') continue;
    const sem = (lado === 'x' ? 7001 : 9001) + k * 131;
    // grupinhos: guarda-sol + 1–3 cadeiras + canga + gente deitada
    const nGrupos = 4 + Math.floor(rnd(sem, 1) * 4);   // Copacabana no fim de semana: cheia
    for (let i = 0; i < nGrupos; i++) {
      const a = k + 0.1 + rnd(sem, 10 + i) * 0.8, f = 0.08 + rnd(sem, 20 + i) * 0.5;
      const base = lugar(lado, a, f);
      listas.haste.push({ ...base });
      listas.sol.push({ ...base, y: base.y + 0.11, cor: CORES_SOL[Math.floor(rnd(sem, 30 + i) * CORES_SOL.length)], giro: rnd(sem, 35 + i) * 3 });
      const nc = 1 + Math.floor(rnd(sem, 40 + i) * 3);
      if (rnd(sem, 36 + i) < 0.5) listas.listra.push(listas.sol[listas.sol.length - 1]);   // metade listrada de branco (foto da multidão em Copacabana)
      for (let j = 0; j < nc; j++) {
        const pc = lugar(lado, a + (j - 1) * 0.06, f + 0.05);
        listas.cadeira.push({ ...pc, cor: CORES_SOL[Math.floor(rnd(sem, 50 + i * 3 + j) * CORES_SOL.length)] });
        if (rnd(sem, 55 + i * 3 + j) < 0.6) listas.sentados.push({ ...pc, pele: sorteia(PELE, rnd(sem, 56 + i * 3 + j)), banho: sorteia(BANHO, rnd(sem, 57 + i * 3 + j)),
          biquini: rnd(sem, 58 + i * 3 + j) < 0.5, cabelo: sorteia(CABELO, rnd(sem, 59 + i * 3 + j)) });
      }
      if (rnd(sem, 60 + i) < 0.85) {
        const p = lugar(lado, a + 0.08, f + 0.1, 0.003);
        listas.canga.push({ ...p, cor: CORES_CANGA[Math.floor(rnd(sem, 61 + i) * CORES_CANGA.length)] });
        banhista({ ...p, y: p.y + 0.008 }, sem * 7 + i, { rx: rnd(sem, 62 + i) < 0.6 ? -Math.PI / 2 : Math.PI / 2 });
      }
      if (rnd(sem, 64 + i) < 0.3) banhista(lugar(lado, a - 0.07, f + 0.02), sem * 11 + i, { giro: base.giro + (rnd(sem, 65 + i) - 0.5) * 2 });   // em pé conversando
    }
    // gente andando na beira d'água (onde a areia é molhada e dura), de lado para o mar (anda ao longo da praia)
    const aoLongo = lado === 'x' ? 0 : Math.PI / 2;
    for (let i = 0; i < 5; i++) if (rnd(sem, 70 + i) < 0.7) banhista(lugar(lado, k + rnd(sem, 71 + i), 0.6 + rnd(sem, 72 + i) * 0.17), sem * 13 + i, { giro: aoLongo + (rnd(sem, 73 + i) < 0.5 ? 0 : Math.PI) });
    // gente DENTRO d'água: só o peito e a cabeça para fora (a água é o plano do mar, a −0,15)
    for (let i = 0; i < 6; i++) if (rnd(sem, 80 + i) < 0.75) {
      const p = lugar(lado, k + rnd(sem, 81 + i), 0.86 + rnd(sem, 82 + i) * 0.4);
      banhista({ ...p, y: -0.19 - rnd(sem, 83 + i) * 0.025, giro: p.giro + Math.PI + (rnd(sem, 84 + i) - 0.5) * 1.2 }, sem * 17 + i);   // olhando para a areia
    }
    // frescobol na areia molhada: dupla de frente uma para a outra, raquete na mão (foto do Leblon)
    if (rnd(sem, 90) < 0.45) {
      const a0 = k + 0.2 + rnd(sem, 91) * 0.5, f0 = 0.58 + rnd(sem, 92) * 0.14;
      for (const [da, gi] of [[0, 0], [0.26, Math.PI]]) {
        const p = lugar(lado, a0 + da, f0), giro = (lado === 'x' ? 0 : Math.PI / 2) + gi;
        banhista({ ...p, giro }, sem * 19 + da * 100, { biquini: false });
        listas.raquete.push({ ...p, giro });
      }
    }
    // ambulante (mate, picolé, biscoito): camisa, bermuda e chapéu, com o isopor ou os galões
    if (rnd(sem, 95) < 0.55) {
      const p = lugar(lado, k + rnd(sem, 96), 0.15 + rnd(sem, 97) * 0.4);
      const amb = { ...p, giro: (lado === 'x' ? 0 : Math.PI / 2) + (rnd(sem, 98) < 0.5 ? 0 : Math.PI), pele: sorteia(PELE, rnd(sem, 99)), roupa: sorteia(['#ff7f2a', '#f4f4f0', '#f2c94c', '#1e5bb8', '#2e9e5b'], rnd(sem, 100)) };
      listas.ambulantes.push(amb);
      (rnd(sem, 101) < 0.5 ? listas.isopor : listas.galao).push(amb);
    }
    // barraca de aluguel (cadeira, guarda-sol, bebida): balcão com faixa colorida e 2 mastros altos com bandeira (a barraca se acha pela bandeira)
    if (k % 4 === 1) {
      const p = lugar(lado, k + 0.5, 0.3 + rnd(sem, 105) * 0.1);
      listas.barraca.push(p);
      listas.balcao.push({ ...p, cor: sorteia(['#e53935', '#1e5bb8', '#f2c94c', '#2e9e5b', '#8e24aa', '#ff7f2a'], rnd(sem, 106)) });
      for (const [dx, cor] of [[-0.11, sorteia(CORES_CANGA, rnd(sem, 107))], [0.12, sorteia(CORES_CANGA, rnd(sem, 108))]]) {
        const pm = lugar(lado, k + 0.5 + dx, 0.33);
        listas.mastro.push(pm);
        listas.bandeira.push({ ...pm, y: pm.y + 0.27, cor, giro: rnd(sem, 109 + dx * 10) * 6 });
      }
    }
    // (o "posto de salva-vidas" no meio da areia saiu: no Rio não existe — correção do dono)
    // quiosque redondo de vidro na beira do calçadão a cada 6 quadrados
    if (k % 6 === 2) { const p = lugar(lado, k + 0.5, 0.06); listas.quiosque.push(p); listas.quiosqueFaixa.push({ ...p, cor: ['#c62828', '#1f7a3a', '#1e5bb8', '#e0a020'][(k / 6 | 0) % 4] }); }
    // rede de vôlei de vez em quando
    if (k % 10 === 7) listas.rede.push(lugar(lado, k + 0.5, 0.4));
  }
  const grupoPraia = [];
  const inst = (geo, mat, lista, comCor, deDia) => {
    if (!lista.length) return;
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((a, i) => { m.setMatrixAt(i, m4.compose(v.set(a.x, a.y, a.z), q.setFromAxisAngle(eixoY, a.giro || 0), s)); if (comCor) m.setColorAt(i, cc.set(a.cor)); });
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    g.add(m);
    if (deDia) grupoPraia.push(m);
  };
  const matInst = new THREE.MeshStandardMaterial({ roughness: 0.8 });
  const branco = matCor('#f4f2ec');
  inst(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 4).translate(0, 0.06, 0), matCor('#d9d9d9'), listas.haste, false, true);
  inst(new THREE.ConeGeometry(0.085, 0.035, 10).translate(0, 0.0175, 0), matInst, listas.sol, true, true);
  // gomos brancos do guarda-sol listrado (4 fatias de cone um pouco por cima do colorido)
  inst(juntarGeo3d([0, 1, 2, 3].map(i => [new THREE.ConeGeometry(0.0865, 0.0356, 10, 1, true, i * Math.PI / 2, Math.PI / 4).translate(0, 0.0178, 0), 0, 0.0004, 0])), matCor('#f7f5ee', { side: THREE.DoubleSide }), listas.listra, false, true);
  inst(juntarGeo3d([[new THREE.BoxGeometry(0.03, 0.004, 0.06), 0, 0.016, 0, 0.15], [new THREE.BoxGeometry(0.03, 0.045, 0.004), 0, 0.035, -0.032, -0.4]]), matInst, listas.cadeira, true, true);
  inst(new THREE.BoxGeometry(0.06, 0.002, 0.1).translate(0, 0.001, 0), matInst, listas.canga, true, true);
  // ---- AS PESSOAS DA PRAIA (corpo de pele + sunga/biquíni + cabelo, cada peça uma malha instanciada) ----
  // O mesmo boneco serve em pé, andando, dentro d'água (só a parte de cima aparece) e deitado na canga (rx).
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const corpo = juntarGeo3d([[B(0.016, 0.017, 0.016), 0, 0.0715, 0], [B(0.007, 0.006, 0.007), 0, 0.061, 0], [B(0.022, 0.029, 0.013), 0, 0.046, 0],
    [B(0.006, 0.028, 0.007), 0.0145, 0.045, 0, 0, 0, 0.1], [B(0.006, 0.028, 0.007), -0.0145, 0.045, 0, 0, 0, -0.1],
    [B(0.009, 0.033, 0.01), 0.0055, 0.0165, 0], [B(0.009, 0.033, 0.01), -0.0055, 0.0165, 0]]);
  const sunga = B(0.0235, 0.008, 0.0145).translate(0, 0.034, 0);
  const sutia = B(0.0232, 0.006, 0.0142).translate(0, 0.053, 0);
  const cabelo = juntarGeo3d([[B(0.0172, 0.006, 0.0172), 0, 0.0815, 0], [B(0.0172, 0.012, 0.004), 0, 0.075, -0.0072]]);
  // sentado na cadeira de praia: costas um pouco para trás, coxas para a frente, canelas para baixo
  const sentadoCorpo = juntarGeo3d([[B(0.016, 0.017, 0.016), 0, 0.063, -0.022], [B(0.022, 0.029, 0.013), 0, 0.04, -0.016, -0.35],
    [B(0.006, 0.026, 0.007), 0.0145, 0.04, -0.012, -0.5], [B(0.006, 0.026, 0.007), -0.0145, 0.04, -0.012, -0.5],
    [B(0.009, 0.009, 0.03), 0.0055, 0.024, 0.008], [B(0.009, 0.009, 0.03), -0.0055, 0.024, 0.008],
    [B(0.008, 0.024, 0.008), 0.0055, 0.012, 0.022], [B(0.008, 0.024, 0.008), -0.0055, 0.012, 0.022]]);
  const sentadoSunga = B(0.0235, 0.009, 0.02).translate(0, 0.025, -0.006);
  const sentadoSutia = B(0.0232, 0.006, 0.0142).rotateX(-0.35).translate(0, 0.047, -0.019);
  const sentadoCabelo = cabelo.clone().translate(0, -0.0085, -0.022);
  const e3 = new THREE.Euler();
  const instP = (geo, mat, lista, cor) => {
    if (!lista.length) return;
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((a, i) => {
      m.setMatrixAt(i, m4.compose(v.set(a.x, a.y, a.z), q.setFromEuler(e3.set(a.rx || 0, a.giro || 0, 0, 'YXZ')), s));
      m.setColorAt(i, cc.set(cor(a)));
    });
    m.castShadow = true; m.frustumCulled = false;
    g.add(m); grupoPraia.push(m);
  };
  const matPele = new THREE.MeshStandardMaterial({ roughness: 0.65 });
  instP(corpo, matPele, listas.gente, a => a.pele);
  instP(sunga, matInst, listas.gente, a => a.banho);
  instP(sutia, matInst, listas.gente.filter(a => a.biquini), a => a.banho);
  instP(cabelo, matInst, listas.gente, a => a.cabelo);
  instP(sentadoCorpo, matPele, listas.sentados, a => a.pele);
  instP(sentadoSunga, matInst, listas.sentados, a => a.banho);
  instP(sentadoSutia, matInst, listas.sentados.filter(a => a.biquini), a => a.banho);
  instP(sentadoCabelo, matInst, listas.sentados, a => a.cabelo);
  // raquete de frescobol (madeira) na mão direita, na frente do corpo
  instP(B(0.013, 0.017, 0.0025).translate(0.02, 0.05, 0.012), matInst, listas.raquete, () => '#8a5a2b');
  // ambulante: o corpo de pele + camisa e bermuda da mesma cor + chapéu de palha + a carga
  instP(corpo, matPele, listas.ambulantes, a => a.pele);
  instP(juntarGeo3d([[B(0.0235, 0.03, 0.0145), 0, 0.0465, 0], [B(0.023, 0.014, 0.0142), 0, 0.028, 0]]), matInst, listas.ambulantes, a => a.roupa);
  instP(juntarGeo3d([[new THREE.CylinderGeometry(0.016, 0.016, 0.002, 10), 0, 0.08, 0], [new THREE.CylinderGeometry(0.009, 0.009, 0.008, 8), 0, 0.084, 0]]), matInst, listas.ambulantes, () => '#d8c38a');
  instP(B(0.02, 0.016, 0.013).translate(0.021, 0.034, 0), matInst, listas.isopor, () => '#f4f4f0');
  instP(juntarGeo3d([[new THREE.CylinderGeometry(0.0065, 0.0065, 0.024, 8), 0.007, 0.05, -0.013], [new THREE.CylinderGeometry(0.0065, 0.0065, 0.024, 8), -0.007, 0.05, -0.013]]), new THREE.MeshStandardMaterial({ color: '#c9ccd0', metalness: 0.6, roughness: 0.35 }), listas.galao, () => '#ffffff');
  // barraca: 4 pés e o toldo de lona clara, o balcão colorido na frente e as bandeiras nos mastros
  inst(juntarGeo3d([[B(0.004, 0.11, 0.004), 0.09, 0.055, 0.045], [B(0.004, 0.11, 0.004), -0.09, 0.055, 0.045], [B(0.004, 0.11, 0.004), 0.09, 0.055, -0.045], [B(0.004, 0.11, 0.004), -0.09, 0.055, -0.045],
    [B(0.2, 0.006, 0.1), 0, 0.112, 0], [B(0.05, 0.05, 0.04), -0.05, 0.025, -0.02], [B(0.04, 0.035, 0.03), 0.06, 0.0175, -0.025]]), matCor('#e9e4d6'), listas.barraca, false, true);
  inst(B(0.18, 0.05, 0.004).translate(0, 0.045, 0.046), matInst, listas.balcao, true, true);
  inst(new THREE.CylinderGeometry(0.0025, 0.0025, 0.3, 4).translate(0, 0.15, 0), matCor('#d9d9d9'), listas.mastro, false, true);
  inst(B(0.002, 0.07, 0.035).translate(0, -0.035, 0.018), new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide }), listas.bandeira, true, true);
  // quiosque: balcão redondo listrado de branco, anel de vidro, teto em disco e a faixa colorida da marca
  inst(juntarGeo3d([[new THREE.CylinderGeometry(0.1, 0.1, 0.07, 14), 0, 0.035, 0], [new THREE.CylinderGeometry(0.13, 0.13, 0.012, 14), 0, 0.165, 0], [new THREE.CylinderGeometry(0.008, 0.008, 0.1, 4), 0, 0.12, 0]]), branco, listas.quiosque, false, false);
  inst(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 14, 1, true).translate(0, 0.1, 0), new THREE.MeshStandardMaterial({ color: '#9fc3d3', roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.55 }), listas.quiosque, false, false);
  inst(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 14, 1, true).translate(0, 0.186, 0), new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), listas.quiosqueFaixa, true, false);
  // rede de vôlei: 2 postes + a rede
  inst(juntarGeo3d([[new THREE.BoxGeometry(0.006, 0.1, 0.006), 0, 0.05, -0.15], [new THREE.BoxGeometry(0.006, 0.1, 0.006), 0, 0.05, 0.15], [new THREE.BoxGeometry(0.002, 0.03, 0.3), 0, 0.085, 0]]), matCor('#f4f4f0'), listas.rede, false, true);
  g3.grupoPraia = grupoPraia;
}
function texturaAreia3d() {
  return texturaCanvas('areia', 256, 256, (g, w, h) => {
    const r = sorte3(151);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) { const v = 200 + r() * 55; g.fillStyle = `rgba(${v - 30},${v - 40},${v - 70},0.35)`; g.fillRect(r() * w, r() * h, 1, 1); }
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(150,130,100,0.12)'; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 2, 4 + r() * 2, r() * 3, 0, Math.PI * 2); g.fill(); }   // pegadas
  });
}
function texturaEspuma3d() {
  return texturaCanvas('espuma', 256, 64, (g, w, h) => {
    const r = sorte3(161);
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const y = r() * h, a = Math.sin((y / h) * Math.PI) * (0.25 + r() * 0.6);
      g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(r() * w, y, 3 + r() * 10, 1 + r() * 2, 0, 0, Math.PI * 2); g.fill();
    }
  });
}

function aguaDoCanal3d() {
  const g = new THREE.Group();
  const pos = [], lama = [], capim = [], lixo = [];
  const y = -0.13;   // um pouco acima do mar (−0,15): o canal tem a água dele
  for (const t of [...estado.tiles, ...arredores]) {
    if (t.tipo !== 'canal' && !t.ponte) continue;
    const { x, y: z } = t;
    for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) pos.push(x + a, y, z + b);
    if (t.ponte) continue;
    const sem = Math.abs(x * 9173 + z * 3121) + 5;
    // banco de lama encostado num dos muros, com touceiras de capim
    if (rnd(sem, 1) < 0.35) {
      const lado = rnd(sem, 2) < 0.5 ? 0.22 : 0.78, comp = 0.35 + rnd(sem, 3) * 0.4, cz = z + 0.2 + rnd(sem, 4) * 0.6;
      lama.push({ x: x + lado, y: y - 0.004, z: cz, sx: 0.32, sz: comp });
      for (let k = 0; k < 3; k++) capim.push({ x: x + lado + (rnd(sem, 10 + k) - 0.5) * 0.18, y: y + 0.004, z: cz + (rnd(sem, 20 + k) - 0.5) * comp * 0.8, s: 0.7 + rnd(sem, 30 + k) * 0.6 });
    }
    // garrafa PET, isopor, saco: o lixo que desce com a chuva
    for (let k = 0; k < 4; k++) if (rnd(sem, 40 + k) < 0.45) lixo.push({ x: x + 0.15 + rnd(sem, 50 + k) * 0.7, y: y + 0.004, z: z + rnd(sem, 60 + k), giro: rnd(sem, 70 + k) * 6,
      cor: ['#e9eef0', '#cfe3d5', '#f4f4f0', '#2b2b2b', '#3f6fb0', '#c8b48a'][Math.floor(rnd(sem, 80 + k) * 6)] });
  }
  if (!pos.length) return g;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(pos.filter((_, i) => i % 3 !== 1).map(v => v / 15), 2));
  geo.computeVertexNormals();
  // água parada e suja: cinza-esverdeada, refletindo um pouco o céu (senão parece gramado)
  if (!g3.mat.valao) g3.mat.valao = new THREE.MeshStandardMaterial({ color: '#5a604c', roughness: 0.22, metalness: 0.35, map: g3.tex.agua || null });
  const agua = new THREE.Mesh(geo, g3.mat.valao);
  agua.receiveShadow = true;
  g.add(agua);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(), eixoY = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const inst = (geoI, mat, lista, f) => {
    if (!lista.length) return;
    const m = new THREE.InstancedMesh(geoI, mat, lista.length);
    lista.forEach((a, i) => { f(a); m.setMatrixAt(i, m4.compose(v, q, e)); if (a.cor) m.setColorAt(i, c.set(a.cor)); });
    m.frustumCulled = false; m.receiveShadow = true;
    g.add(m);
  };
  inst(new THREE.SphereGeometry(0.5, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), matCor('#6b5a43', { roughness: 1 }), lama, a => { v.set(a.x, a.y, a.z); q.identity(); e.set(a.sx, 0.03, a.sz); });
  inst(new THREE.ConeGeometry(0.025, 0.09, 4).translate(0, 0.045, 0), matCor('#6d8a3a', { roughness: 0.9 }), capim, a => { v.set(a.x, a.y, a.z); q.identity(); e.set(a.s, a.s, a.s); });
  inst(new THREE.BoxGeometry(0.035, 0.012, 0.014), new THREE.MeshStandardMaterial({ roughness: 0.5 }), lixo, a => { v.set(a.x, a.y, a.z); q.setFromAxisAngle(eixoY, a.giro); e.set(1, 1, 1); });
  return g;
}

// Corrimão azul de cano dos dois lados da ponte (como o da ponte sobre o Rio Quitungo, na Rua Oliveira Belo,
// Vila da Penha): 2 canos deitados + montantes finos, ~0,12 de altura, na beira da laje que dá para o canal.
function corrimaoDasPontes3d() {
  const geos = [];
  const cano = (x0, z0, x1, z1, yy) => {
    const comp = Math.hypot(x1 - x0, z1 - z0);
    const g = new THREE.CylinderGeometry(0.008, 0.008, comp, 5).rotateZ(Math.PI / 2);
    if (z1 !== z0) g.rotateY(-Math.PI / 2);
    geos.push([g, (x0 + x1) / 2, yy, (z0 + z1) / 2]);
  };
  const montante = (px, pz) => geos.push([new THREE.CylinderGeometry(0.007, 0.007, 0.12, 4), px, 0.06, pz]);
  for (const t of [...estado.tiles, ...arredores]) {
    if (!t.ponte) continue;
    const { x, y } = t, d = 0.035;   // um pouco para dentro da beira da laje
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      if (!canalAoLado3d(t, dx, dy)) continue;
      // o corrimão corre ao longo da beira (perpendicular ao canal)
      let x0, z0, x1, z1;
      if (dy) { const zz = dy < 0 ? y + d : y + 1 - d; x0 = x; x1 = x + 1; z0 = z1 = zz; }
      else { const xx = dx < 0 ? x + d : x + 1 - d; z0 = y; z1 = y + 1; x0 = x1 = xx; }
      cano(x0, z0, x1, z1, 0.12);
      cano(x0, z0, x1, z1, 0.065);
      for (let i = 0; i <= 4; i++) montante(x0 + (x1 - x0) * i / 4, z0 + (z1 - z0) * i / 4);
    }
  }
  if (!geos.length) return null;
  const geo = juntarGeo3d(geos);
  if (!g3.mat.corrimao) g3.mat.corrimao = new THREE.MeshStandardMaterial({ color: '#2b63b0', roughness: 0.55 });
  const m = new THREE.Mesh(geo, g3.mat.corrimao);
  m.castShadow = true;
  return m;
}

// Mureta de cobogó de concreto na beira do canal, como a do Rio Quitungo na Av. Oliveira Belo, Vila da Penha
// (referencias/bairros/vilapenha-1.jpg): base cheia, painéis vazados entre pilaretes e um peitoril por cima.
function muretaDoCanal3d() {
  if (!g3.mat.muretaCobogo) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#b9a184'; g.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) {   // furos em fileiras, com a borda de baixo mais escura
      const x = i * 16 + 3, y = j * 16 + 3;
      g.fillStyle = '#8c765c'; g.fillRect(x - 1, y + 9, 12, 2);
      g.clearRect(x, y, 10, 9);
    }
    for (let i = 0; i < 26; i++) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(70,58,44,${0.05 + rnd(i, 5) * 0.12})`; g.fillRect(rnd(i, 1) * 256, 0, 2 + rnd(i, 2) * 7, 64); }
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4; tex.wrapS = THREE.RepeatWrapping;
    g3.mat.muretaCobogo = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, alphaTest: 0.5, side: THREE.DoubleSide });
    g3.mat.muretaConcreto = new THREE.MeshStandardMaterial({ color: '#b09a7e', roughness: 0.95 });
  }
  const cheios = [], pos = [], uv = [];
  const caixa = (x, y, z, lx, ly, lz) => cheios.push([new THREE.BoxGeometry(lx, ly, lz), x, y + ly / 2, z]);
  for (const t of estado.tiles) {
    if (t.tipo !== 'canal') continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const v = quadradoEm(t.x + dx, t.y + dy);
      if (!v || v.tipo === 'canal' || v.ponte || v.trilho || v.tipo === 'trilho') continue;
      const cx = t.x + 0.5 + dx * 0.478, cz = t.y + 0.5 + dy * 0.478, aoLongoZ = dx !== 0;
      const L = (c, a) => aoLongoZ ? [a, c] : [c, a];
      const barra = (y, alto, esp) => { const [lx, lz] = L(1, esp); caixa(cx, y, cz, lx, alto, lz); };
      barra(-0.01, 0.028, 0.03); barra(0.082, 0.012, 0.032);
      for (let i = 0; i < 3; i++) { const p = -0.5 + (i + 0.5) / 3; caixa(cx + (aoLongoZ ? 0 : p), 0, cz + (aoLongoZ ? p : 0), 0.03, 0.09, 0.03); }
      const A = aoLongoZ ? [cx, cz - 0.5] : [cx - 0.5, cz], B = aoLongoZ ? [cx, cz + 0.5] : [cx + 0.5, cz];
      for (const [P, y, u, w] of [[A, 0.018, 0, 0], [B, 0.018, 3, 0], [B, 0.082, 3, 1], [A, 0.018, 0, 0], [B, 0.082, 3, 1], [A, 0.082, 0, 1]]) { pos.push(P[0], y, P[1]); uv.push(u, w); }
    }
  }
  if (!cheios.length) return null;
  const g = new THREE.Group(), vazado = new THREE.BufferGeometry();
  vazado.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  vazado.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  vazado.computeVertexNormals();
  for (const m of [new THREE.Mesh(juntarGeo3d(cheios), g3.mat.muretaConcreto), new THREE.Mesh(vazado, g3.mat.muretaCobogo)]) { m.receiveShadow = true; g.add(m); }
  return g;
}

function empurrarTri(lista, listaUv, c, uvs) {
  for (let i = 0; i < 3; i++) { lista.push(c[i][0], c[i][1], c[i][2]); listaUv.push(uvs[i][0], uvs[i][1]); }
}
function empurrarQuad(lista, listaUv, c, uvs) {
  for (const i of [0, 3, 2, 0, 2, 1]) { lista.push(c[i][0], c[i][1], c[i][2]); listaUv.push(uvs[i][0], uvs[i][1]); }
}

// ---------- Câmera (como no Cities: arrastar, rodinha, Q/E para girar) ----------

function atualizarCamera3d() {
  const W = window.innerWidth, H = window.innerHeight;
  const dist = 22 / camera.zoom;
  // mais perto = câmera mais baixa (cinematográfico, como o print); mais longe = vista de cima
  const f = Math.max(0, Math.min(1, (dist - 8) / 55));
  // R e F inclinam a câmera (como no Cities)
  // (sessão 20: de longe a câmera deita um pouco mais — 10 + f × 34 — para ver a cidade continuando até as montanhas)
  const incl = Math.max(6, Math.min(75, 10 + f * 34 + (g3.inclinacaoExtra || 0))) * Math.PI / 180;
  // arrastar: a diferença de camera.x/y (que os controles antigos já mexem) vira movimento no chão
  if (g3.ultimoX !== null) {
    const dx = camera.x - g3.ultimoX, dy = camera.y - g3.ultimoY;
    if (dx || dy) {
      const upp = 2 * dist * Math.tan(g3.cam.fov * Math.PI / 360) / H;
      const fx = -Math.cos(g3.giro), fz = -Math.sin(g3.giro);   // frente (no chão)
      const rx = -fz, rz = fx;                                     // direita
      g3.alvo.x += -rx * dx * upp + fx * dy * upp / Math.sin(incl);
      g3.alvo.z += -rz * dx * upp + fz * dy * upp / Math.sin(incl);
      g3.alvo.x = Math.max(-R3, Math.min(N + 4, g3.alvo.x));
      g3.alvo.z = Math.max(-R3, Math.min(N + 4, g3.alvo.z));
    }
  }
  g3.ultimoX = camera.x; g3.ultimoY = camera.y;
  g3.giro += (g3.giroAlvo - g3.giro) * 0.15;
  const hAlvo = Math.max(0, (alturaEm(Math.floor(g3.alvo.x), Math.floor(g3.alvo.z)) || 0) * ALT);
  const alvo = new THREE.Vector3(g3.alvo.x, hAlvo, g3.alvo.z);
  const off = new THREE.Vector3(Math.cos(incl) * Math.cos(g3.giro), Math.sin(incl), Math.cos(incl) * Math.sin(g3.giro)).multiplyScalar(dist);
  g3.cam.position.copy(alvo).add(off);
  g3.cam.lookAt(alvo);
  g3.alvo3 = alvo;
  g3.dist = dist;
  // os fios dos postes somem devagar quando a câmera se afasta (de longe viravam uma grade preta)
  if (g3.mat.fio) {
    const o = Math.max(0, Math.min(1, (32 - dist) / 14));
    g3.mat.fio.opacity = o * 0.9;
    g3.mat.fio.visible = o > 0.02;
    if (g3.fioUniforms) g3.fioUniforms.uFioLonge.value = Math.max(8, dist * 1.25 + 4);
  }
  // névoa: começa depois do que a câmera está olhando (perto fica nítido, longe fica azulado/quente)
  g3.cena.fog.near = dist * 0.9;
  g3.cena.fog.far = dist * 3.0 + 40;
  // a sombra do sol cobre a área que a câmera vê
  const sc = g3.sol.shadow.camera;
  const lado = Math.min(70, dist * 1.25);
  sc.left = -lado; sc.right = lado; sc.top = lado; sc.bottom = -lado; sc.near = 1; sc.far = 260;
  sc.updateProjectionMatrix();
}

// Luz da hora do dia: sol nasce, fica dourado à tarde, noite azulada
// (ciclo 03) quanto o sol já está "de tarde": 0 no meio-dia e de noite, 1 por volta das 17h30.
// Serve para a luz de fim de tarde mexer só nessa hora (as outras horas ficam como estavam).
function forcaTarde3d(hora, luz) {
  const t = Math.max(0, Math.min(1, (hora - 14) / 3.5));
  return luz == null ? t : t * Math.max(0, Math.min(1, luz * 3));
}
function atualizarLuz3d(hora) {
  const luz = luzDoDia(hora), crep = Math.min(1, crepusculo(hora));
  const ang = ((hora - 6) / 12) * Math.PI; // 6h nasce, 18h se põe
  const alt = Math.max(0.12, Math.sin(ang)) * 0.9;
  const tarde = forcaTarde3d(hora, luz);
  // o sol vem do lado esquerdo da tela (como no desenho clássico) e um pouco de frente
  // (ciclo 03) de tarde o sol DESCE: fica mais de lado e as sombras compridas atravessam as ruas e os becos
  const dir = new THREE.Vector3(-0.75 * Math.cos(ang) - 0.35, Math.max(0.12, alt * 1.4 + 0.25 - 0.68 * tarde), 0.55 + 0.3 * Math.cos(ang)).normalize();
  const a = g3.alvo3 || new THREE.Vector3(10, 0, 10);
  g3.sol.position.copy(a).addScaledVector(dir, 120);
  g3.sol.target.position.copy(a);
  // quanto mais baixo o sol, mais dourado (como no fim de tarde do print); e de tarde o dourado é explícito
  const corSol = new THREE.Color('#fff1dc').lerp(new THREE.Color('#ffb065'), Math.max(crep, 1 - Math.min(1, Math.sin(Math.max(0.01, ang)) * 1.6), tarde * 0.72));
  g3.sol.color.copy(corSol);
  g3.sol.intensity = 0.12 + 2.5 * luz;
  g3.hemi.intensity = 0.3 + 0.45 * luz;   // luz do céu: deixa a sombra azulada, não preta
  // (ciclo 03) a sombra fica mais AZUL justamente quando o sol está dourado: contraste quente/frio
  g3.hemi.color.set(luz > 0.3 ? misturar('#cfe3ff', '#a6c4ff', tarde) : '#6f84c8');
  if (luz < 0.35) {
    // de noite, a lua: luz azulada vinda do alto (para a cidade não sumir no escuro)
    const lua = 1 - luz / 0.35;
    g3.sol.position.copy(a).add(new THREE.Vector3(-50, 110, 40));
    g3.sol.color.set('#9fb4ff');
    g3.sol.intensity = 0.15 + 0.55 * lua;
    g3.hemi.intensity = 0.35 + 0.25 * lua;
  }
  // céu e névoa
  const u = g3.ceu.material.uniforms;
  u.topo.value.set(luz > 0.05 ? misturar(misturar('#0b1530', '#4f8fd0', luz), '#6a6fb5', crep * 0.4) : '#0b1530');
  u.horizonte.value.set(misturar(misturar('#1e2d55', '#f0dcc0', luz), '#f4a76b', crep * 0.7));
  u.sol.value.copy(dir);
  u.corSol.value.copy(corSol).multiplyScalar(luz);
  const tardeNevoa = Math.max(0, Math.min(1, (hora - 14) / 3));
  g3.cena.fog.color.set(misturar(misturar(misturar('#1a2440', '#e6d4bc', luz), '#e9b88a', Math.min(1, tardeNevoa * (0.5 + 0.2 * tarde))), '#e9a878', crep * 0.5));
  g3.renderer.toneMappingExposure = 0.85 + 0.05 * luz;
  g3.luz = luz;
  if (typeof atualizarAtmosfera3d === 'function') atualizarAtmosfera3d(hora, dir, corSol, luz, crep);
}

// ---------- O quadro de cada frame ----------

function desenharCena3d(tempo) {
  tempoAtual = tempo;
  const hora = horaAtual();
  if (g3.terrenoVersao !== g3.versaoMapa || !g3.terreno) {
    cantosSuaves.clear();
    montarTerreno3d();
    if (typeof montarMato3d === 'function') montarMato3d();
    g3.terrenoVersao = g3.versaoMapa;
  }
  atualizarCamera3d();
  atualizarLuz3d(hora);
  if (typeof sincronizarObras3d === 'function') sincronizarObras3d();
  atualizarCalor3d();
  if (typeof atualizarTransito3d === 'function') atualizarTransito3d(tempo);
  if (typeof atualizarSobreposicao3d === 'function') atualizarSobreposicao3d();
  if (typeof renderizarCena3d === 'function') renderizarCena3d(); else g3.renderer.render(g3.cena, g3.cam);
  if (typeof desenharSobreposicao2d === 'function') desenharSobreposicao2d(tempo, hora);
}

// Ponto do mundo (quadrado x, y e altura h em degraus) → ponto na tela (pixels CSS)
function paraTela3d(x, y, h) {
  const v = new THREE.Vector3(x, h * ALT, y).project(g3.cam);
  return [(v.x + 1) / 2 * window.innerWidth, (1 - v.y) / 2 * window.innerHeight, v.z < 1];
}

// O mapa mudou (construiu, demoliu, rua nova...): o terreno precisa ser remontado
const recalcularOriginal3d = recalcular;
window.recalcular = function () {
  recalcularOriginal3d();
  g3.versaoMapa++;
};

// ---------- Clicar no mapa (o raio sai da câmera e acha o chão ou a construção) ----------

function tileNaTela3d(mx, my) {
  if (!g3.malhaTerreno) return null;
  const v = new THREE.Vector2(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1);
  g3.raycaster.setFromCamera(v, g3.cam);
  // para construir, só o chão conta (dá para clicar atrás de um prédio); para olhar, a construção também
  const alvos = OBRAS[ui.ferramenta] ? [g3.malhaTerreno] : [g3.malhaTerreno, g3.grupoObras];
  const hits = g3.raycaster.intersectObjects(alvos, true);
  for (const h of hits) {
    let o = h.object;
    while (o && !o.userData.tile && o.parent) o = o.parent;
    if (o && o.userData.tile) return o.userData.tile;
    if (h.object.userData.terreno) {
      // um pouquinho para dentro do quadrado (para não pegar o vizinho na parede)
      const p = h.point.clone().addScaledVector(h.face ? h.face.normal : new THREE.Vector3(), -0.02);
      return tileEm(Math.floor(p.x), Math.floor(p.z));
    }
  }
  return null;
}

// ---------- Por cima do 3D: destaques e avisos desenhados no canvas 2D (que fica transparente por cima) ----------
function desenharSobreposicao2d(tempo, hora) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  pincel = ctx;
  luzDeCinema3d(hora);
  if (typeof desenharDestaques3d === 'function') desenharDestaques3d(tempo, hora);
}

// Luz de cinema por cima do 3D (como o fim de tarde do print): névoa dourada lá no alto e cantos mais escuros
function luzDeCinema3d(hora) {
  const W = canvas.clientWidth, H = canvas.clientHeight;
  const luz = luzDoDia(hora), crep = Math.min(1, crepusculo(hora));
  const tarde = Math.max(crep, Math.max(0, Math.min(1, (hora - 14) / 3)) * luz);
  // com o pós-processamento a névoa de verdade (visual3d.js) já faz o ar dourado: esta camada fica fraquinha
  const forca = g3.pos ? (g3.nevoa2d != null ? g3.nevoa2d : NEVOA2D_COM_POS) : 1;
  if (luz > 0.05 && forca > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.5);
    g.addColorStop(0, `rgba(255,214,160,${(0.18 + 0.14 * tarde) * forca})`);
    g.addColorStop(1, 'rgba(255,214,160,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (g3.pos) return; // com o pós-processamento, a vinheta já vem no filtro de cinema
  const v = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.42, W / 2, H * 0.55, Math.max(W, H) * 0.78);
  v.addColorStop(0, 'rgba(20,14,8,0)');
  v.addColorStop(1, 'rgba(20,14,8,0.32)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// ---------- Destaques por cima do 3D (quadrado sob o mouse, alcance, território, avisos, fogo, pipas) ----------

// Borda tracejada entre a cidade (áreas compradas) e o terreno à venda, como no Cities: Skylines
function bordaDasAreas3d(naTela) {
  pincel.save();
  pincel.setLineDash([7, 5]);
  pincel.strokeStyle = 'rgba(255,255,255,0.75)';
  pincel.lineWidth = 1.6;
  pincel.beginPath();
  for (const t of estado.tiles) {
    if (areaLiberada(t)) continue;
    // lados do quadrado: [vizinho, canto a, canto b] (cantos: 0 = x,y  1 = x+1,y  2 = x+1,y+1  3 = x,y+1)
    let c = null;
    for (const [dx, dy, a, b] of [[0, -1, 0, 1], [1, 0, 1, 2], [0, 1, 2, 3], [-1, 0, 3, 0]]) {
      const v = tileEm(t.x + dx, t.y + dy);
      if (!v || !areaLiberada(v)) continue;
      c = c || cantosNaTela3d(t, 0.05);
      if (!naTela(c[a]) && !naTela(c[b])) continue;
      pincel.moveTo(c[a][0], c[a][1]);
      pincel.lineTo(c[b][0], c[b][1]);
    }
  }
  pincel.stroke();
  pincel.restore();
}

// os 4 cantos do quadrado na tela
function cantosNaTela3d(t, extra) {
  const k = cantos3d(t);
  const e = extra || 0.02;
  return [paraTela3d(t.x, t.y, k[0] + e), paraTela3d(t.x + 1, t.y, k[1] + e), paraTela3d(t.x + 1, t.y + 1, k[2] + e), paraTela3d(t.x, t.y + 1, k[3] + e)];
}
function topoDaObra3d(t) {
  const item = g3.obras.get(t.x + ',' + t.y);
  return item ? item.grupo.userData.topo / ALT : alturaNoPonto3d(t, 0.5, 0.5) + 0.3;
}

function desenharDestaques3d(tempo, hora) {
  const W = window.innerWidth, H = window.innerHeight;
  const naTela = p => p[2] && p[0] > -80 && p[0] < W + 80 && p[1] > -80 && p[1] < H + 80;
  const raio = raioPreview();
  const territorio = ui.mapaTerritorio;
  const grade = ui.ferramenta !== 'selecionar' && ui.hover;
  for (const t of estado.tiles) {
    const centro = paraTela3d(t.x + 0.5, t.y + 0.5, alturaNoPonto3d(t, 0.5, 0.5));
    if (!naTela(centro)) continue;
    let cor = null;
    if (raio && distancia(t, raio.centro) <= raio.raio && t.tipo !== 'rua') cor = raio.cor;
    if (t.zona) {
      const f = faccaoDoTile(t);
      if (territorio) cor = f ? corAlfa(f.cor, 0.38) : 'rgba(255,255,255,0.14)';
      if (zonaEmTiroteio(t.zona)) cor = `rgba(255,40,20,${0.14 + 0.12 * Math.sin(tempo / 140)})`;
      else if (zonaEmOperacao(t.zona)) cor = Math.floor(tempo / 350) % 2 ? 'rgba(40,90,255,0.2)' : 'rgba(255,40,40,0.16)';
    }
    // área ainda não comprada: só um véu leve (a mata já mostra que ali ainda é natureza) e a borda tracejada abaixo
    if (!areaLiberada(t)) cor = 'rgba(15,20,30,0.14)';
    const perto = grade && Math.max(Math.abs(t.x - ui.hover.x), Math.abs(t.y - ui.hover.y)) <= 5;
    if (!cor && !perto) continue;
    const c = cantosNaTela3d(t);
    poligono(c, cor, perto ? 'rgba(255,255,255,0.18)' : null, 1);
  }
  bordaDasAreas3d(naTela);
  // quadrado sob o mouse e o selecionado
  if (ui.hover) {
    const valido = validadeHover();
    poligono(cantosNaTela3d(ui.hover, 0.04), valido ? 'rgba(255,255,255,0.25)' : 'rgba(255,70,70,0.35)', valido ? 'rgba(255,255,255,0.95)' : 'rgba(255,90,90,0.95)', 2);
  }
  if (ui.selecionado) poligono(cantosNaTela3d(ui.selecionado, 0.04), null, '#ffd23f', 2.5);
  if (typeof desenharFantasmaDaVia3d === 'function') desenharFantasmaDaVia3d();   // a via sendo desenhada (vias-interface.js)

  // avisos (sem acesso / sem água) e setinha em cima da construção sob o mouse
  const pulo = Math.sin(tempo / 300) * 2;
  for (const t of estado.tiles) {
    const o = t.obra;
    if (!o) continue;
    let tipo = null;
    if ((o.tipo === 'casa' || ehComercio(o.tipo) || ehTransporte(t) || ehServico(o.tipo) || ehIndustria(o.tipo)) && !t.acesso) tipo = 'acesso';
    else if (o.tipo === 'escadaria' && !t.conectado) tipo = 'acesso';
    else if (o.tipo === 'casa' && !t.agua) tipo = 'agua';
    if (!tipo && !o.fogo) continue;
    const p = paraTela3d(t.x + 0.5, t.y + 0.5, topoDaObra3d(t) + 0.6);
    if (!naTela(p)) continue;
    // (o fogo agora é 3D: chamas e fumaça em atualizarFumaca3d)
    if (!tipo) continue;
    // de longe, o aviso de água fica escondido (como no Cities, os ícones só aparecem de perto); o de acesso sempre aparece
    if (tipo === 'agua' && g3.dist > 26) continue;
    const raioIcone = g3.dist > 26 ? 5 : 7;
    const x = p[0], y = p[1] + pulo;
    pincel.beginPath(); pincel.arc(x, y, raioIcone, 0, Math.PI * 2);
    pincel.fillStyle = tipo === 'acesso' ? '#e53935' : '#ffffff'; pincel.fill();
    pincel.strokeStyle = 'rgba(0,0,0,0.4)'; pincel.lineWidth = 1; pincel.stroke();
    if (tipo === 'acesso') { pincel.fillStyle = '#fff'; pincel.font = 'bold 11px sans-serif'; pincel.textAlign = 'center'; pincel.fillText('!', x, y + 4); }
    else { pincel.fillStyle = '#1f6fc5'; pincel.beginPath(); pincel.moveTo(x, y - 5); pincel.quadraticCurveTo(x + 4, y, x, y + 4); pincel.quadraticCurveTo(x - 4, y, x, y - 5); pincel.fill(); }
  }
  const alvoSeta = ui.hover && ui.hover.obra && ui.hover !== ui.selecionado ? ui.hover : (ui.selecionado && ui.selecionado.obra ? ui.selecionado : null);
  if (alvoSeta) {
    const p = paraTela3d(alvoSeta.x + 0.5, alvoSeta.y + 0.5, topoDaObra3d(alvoSeta) + 1.2);
    const y = p[1] + pulo;
    poligono([[p[0] - 7, y - 10], [p[0] + 7, y - 10], [p[0], y]], alvoSeta === ui.selecionado ? '#ffd23f' : '#ffffff', 'rgba(0,0,0,0.5)', 1);
  }
  // tiroteio: clarões nas casas da zona (só sinais, nada gráfico)
  if (estado.disputa) {
    const casas = estado.tiles.filter(t => t.zona === estado.disputa.zona && t.obra);
    const quadro = Math.floor(tempo / 120);
    for (let i = 0; i < 3 && casas.length; i++) {
      if (rnd(quadro, i) > 0.5) continue;
      const t = casas[Math.floor(rnd(quadro, i + 7) * casas.length)];
      const p = paraTela3d(t.x + 0.5, t.y + 0.5, topoDaObra3d(t) * 0.6);
      pincel.fillStyle = 'rgba(255,230,120,0.9)';
      pincel.beginPath(); pincel.arc(p[0], p[1], 4 + rnd(quadro, i + 3) * 4, 0, Math.PI * 2); pincel.fill();
    }
  }
  // pipas no céu do morro (de dia)
  if (luzDoDia(hora) > 0.45) {
    const casas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && t.area === 'favela' && t.obra.moradores > 0 && rnd(t.obra.var, 41) < 0.3).slice(0, 9);
    const cores = [['#e53935', '#fdd835'], ['#1e88e5', '#ffffff'], ['#43a047', '#fdd835'], ['#8e24aa', '#ff9800'], ['#111111', '#e53935']];
    for (const t of casas) {
      const sem = t.obra.var;
      const b = paraTela3d(t.x + 0.5, t.y + 0.5, topoDaObra3d(t));
      const pk = paraTela3d(t.x + 0.5 + (rnd(sem, 42) - 0.5) * 2, t.y + 0.5 + (rnd(sem, 44) - 0.5) * 2, topoDaObra3d(t) + 12 + rnd(sem, 43) * 6);
      if (!naTela(b)) continue;
      const kx = pk[0] + Math.sin(tempo / 1300 + sem) * 6, ky = pk[1] + Math.cos(tempo / 1100 + sem) * 4;
      pincel.beginPath(); pincel.moveTo(b[0], b[1]); pincel.quadraticCurveTo((b[0] + kx) / 2 + 8, (b[1] + ky) / 2 + 12, kx, ky + 5);
      pincel.strokeStyle = 'rgba(40,40,40,0.35)'; pincel.lineWidth = 0.6; pincel.stroke();
      const [c1, c2] = cores[sem % cores.length];
      pincel.save(); pincel.translate(kx, ky); pincel.rotate(Math.sin(tempo / 700 + sem) * 0.25);
      poligono([[0, -6], [4.5, 0], [0, 6], [-4.5, 0]], c1); poligono([[0, -6], [4.5, 0], [0, 0]], c2);
      pincel.restore();
    }
  }
  // nomes das zonas no mapa de território
  if (territorio) {
    for (const z of ZONAS) {
      const tiles = estado.tiles.filter(t => t.zona === z.id);
      if (!tiles.length) continue;
      let sx = 0, sy = 0, sh = 0;
      for (const t of tiles) { sx += t.x + 0.5; sy += t.y + 0.5; sh += t.h; }
      const p = paraTela3d(sx / tiles.length, sy / tiles.length, sh / tiles.length + 2);
      const f = estado.territorio[z.id] ? FACCOES[estado.territorio[z.id]] : null;
      pincel.font = 'bold 12px sans-serif'; pincel.textAlign = 'center';
      const txt = z.nome + (f ? ' · ' + f.sigla : ' · neutra');
      const w = pincel.measureText(txt).width + 12;
      pincel.fillStyle = 'rgba(20,20,30,0.75)'; pincel.fillRect(p[0] - w / 2, p[1] - 10, w, 18);
      pincel.fillStyle = f ? misturar(f.cor, '#ffffff', 0.45) : '#eeeeee'; pincel.fillText(txt, p[0], p[1] + 3);
    }
  }
}

// chamas por cima da construção que pega fogo (formas simples)
function fogoNaTela3d(x, y, tempo) {
  for (let i = 0; i < 4; i++) {
    const fx = x - 12 + i * 8, alt = 12 + (i % 2) * 6 + Math.sin(tempo / 90 + i * 2) * 2.5;
    poligono([[fx - 5, y + 6], [fx + 1, y - alt], [fx + 6, y + 6]], '#ff7b1c');
    poligono([[fx - 2.5, y + 6], [fx + 1, y - alt * 0.55], [fx + 3.5, y + 6]], '#ffd23f');
  }
  for (let i = 0; i < 4; i++) {
    const f = ((tempo / 2200) + i / 4) % 1;
    pincel.fillStyle = `rgba(70,70,70,${0.5 * (1 - f)})`;
    pincel.beginPath(); pincel.arc(x + f * 14, y - 18 - f * 34, 5 + f * 9, 0, Math.PI * 2); pincel.fill();
  }
}

// (sessão 23, ciclo 7) Copa de PALMEIRA de verdade: folhas compridas em ARCO (sobem e caem com o peso), com a nervura no
// meio e os dois lados dobrados em "V" e recortados (folíolos), 2 folhas secas marrons penduradas e cachos de coco.
// Antes eram 7 tábuas retas (de perto pareciam uma estrela). Uma geometria só, com cor por vértice (instanciável).
function geoCopaPalmeira3d() {
  if (g3.geoPalmeira) return g3.geoPalmeira;
  const pos = [], cor = [];
  const verde = [0.26, 0.42, 0.16], verdeEsc = [0.19, 0.33, 0.12], seca = [0.48, 0.36, 0.2];
  const tri = (a, b, c, k) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) cor.push(...k); };
  const folha = (giro, sobe, cai, comp, k) => {
    const N = 7, ca = Math.cos(giro), sa = Math.sin(giro);
    const P = (t, lado, w) => {
      // ao longo da folha: x anda para fora, y sobe e cai (parábola); lado: −1/0/+1 (borda esquerda, nervura, borda direita)
      const x = comp * t, y = comp * (sobe * t - cai * t * t) + Math.abs(lado) * w * 0.45, z = lado * w;
      return [x * ca - z * sa, y, x * sa + z * ca];
    };
    for (let i = 0; i < N; i++) {
      const t0 = i / N, t1 = (i + 1) / N;
      // largura cresce e afina na ponta; um segmento sim, um não, mais estreito (recorte dos folíolos)
      const w0 = 0.05 * Math.sin(Math.PI * Math.min(1, t0 * 1.1 + 0.05)) * (i % 2 ? 0.7 : 1), w1 = 0.05 * Math.sin(Math.PI * Math.min(0.98, t1 * 1.1 + 0.05)) * (i % 2 ? 1 : 0.7);
      for (const lado of [-1, 1]) {
        const kk = lado < 0 ? k : k.map(c => c * 0.85);
        tri(P(t0, 0, 0), P(t1, 0, 0), P(t1, lado, w1), kk);
        tri(P(t0, 0, 0), P(t1, lado, w1), P(t0, lado, w0), kk);
      }
    }
  };
  for (let i = 0; i < 9; i++) folha(i / 9 * Math.PI * 2 + (i % 2) * 0.2, 0.55 + (i % 3) * 0.18, 1.25 + (i % 2) * 0.35, 0.26 + (i % 3) * 0.03, i % 2 ? verde : verdeEsc);
  for (let i = 0; i < 2; i++) folha(i * 2.6 + 0.9, -0.6, 1.4, 0.2, seca);    // folha seca pendurada (toda palmeira de rua tem)
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.computeVertexNormals();
  // cachos de coco embaixo das folhas
  const cocos = juntarGeo3d([0, 1, 2].map(i => [new THREE.IcosahedronGeometry(0.016, 0), Math.cos(i * 2.1) * 0.018, -0.02, Math.sin(i * 2.1) * 0.018]));
  const nc = cocos.attributes.position.count, cc = [];
  for (let i = 0; i < nc; i++) cc.push(0.42, 0.3, 0.14);
  cocos.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
  const g = new THREE.BufferGeometry();
  for (const nome of ['position', 'normal', 'color']) {
    const a = geo.attributes[nome].array, b = cocos.attributes[nome].array, j = new Float32Array(a.length + b.length);
    j.set(a); j.set(b, a.length);
    g.setAttribute(nome, new THREE.BufferAttribute(j, 3));
  }
  g3.geoPalmeira = g;
  return g;
}

// Teto do vagão (cinza, com 2 aparelhos de ar), truques escuros embaixo e o pantógrafo subindo até o fio da catenária
function geoTetoDoVagao3d() {
  const partes = [
    [new THREE.BoxGeometry(0.93, 0.02, 0.18), 0, 0.19, 0, [0.62, 0.64, 0.66]],
    [new THREE.BoxGeometry(0.16, 0.025, 0.12), -0.25, 0.21, 0, [0.5, 0.52, 0.54]],
    [new THREE.BoxGeometry(0.16, 0.025, 0.12), 0.25, 0.21, 0, [0.5, 0.52, 0.54]],
    [new THREE.BoxGeometry(0.2, 0.035, 0.16), -0.3, 0.015, 0, [0.12, 0.12, 0.12]],
    [new THREE.BoxGeometry(0.2, 0.035, 0.16), 0.3, 0.015, 0, [0.12, 0.12, 0.12]],
    [new THREE.BoxGeometry(0.008, 0.21, 0.008), 0.02, 0.305, 0, [0.2, 0.2, 0.2], 0, 0, 0.45],     // braço do pantógrafo
    [new THREE.BoxGeometry(0.008, 0.012, 0.12), 0.06, 0.41, 0, [0.2, 0.2, 0.2]],                   // sapata no fio
  ];
  const geo = juntarGeo3d(partes.map(([g, x, y, z, , rx, ry, rz]) => [g, x, y, z, rx || 0, ry || 0, rz || 0]));
  const cores = [];
  for (const [g, , , , k] of partes) { const n = g.index ? g.index.count : g.attributes.position.count; for (let i = 0; i < n; i++) cores.push(...k); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  return geo;
}

// (sessão 23, ciclo 10) CATENÁRIA: a linha do trem do subúrbio é elétrica. Pórtico de aço (2 postes + viga) a cada 3
// quadrados atravessando as duas linhas, fio de contato em cima de cada linha (a 0,42) e o cabo mensageiro com barriga.
// Postes fora da passagem de nível e da ponte. Os fios usam o material dos fios dos postes (somem de longe).
function catenaria3d() {
  if (typeof tremDoMapaReal3d === 'function' && tremDoMapaReal3d()) return new THREE.Group();   // mapa real: vias-rio3d.js
  const geos = [], fios = [];
  const [l1, l2] = LINHA_TREM;
  const z1 = l1 + 0.12, z2 = l2 + 1 - 0.12, hV = 0.5;
  const xs = [];
  for (const t of [...estado.tiles, ...arredores]) if (t.y === l1 && (t.tipo === 'trilho' || t.trilho)) xs.push(t.x);
  xs.sort((a, b) => a - b);
  const temX = new Set(xs);
  for (const x of xs) {
    const q = quadradoEm(x, l1);
    if (((x % 3) + 3) % 3 !== 0 || q.tipo === 'rua' || q.ponte) continue;
    for (const z of [z1, z2]) geos.push([new THREE.BoxGeometry(0.025, hV, 0.025), x + 0.5, hV / 2, z]);
    geos.push([new THREE.BoxGeometry(0.02, 0.025, z2 - z1 + 0.06), x + 0.5, hV, (z1 + z2) / 2]);
    for (const zc of [l1 + 0.5, l2 + 0.5]) geos.push([new THREE.BoxGeometry(0.006, 0.08, 0.006), x + 0.5, hV - 0.05, zc]);   // pêndulo até o fio
  }
  // fios: de ponta a ponta da linha, um trecho por quadrado (barriga leve no mensageiro)
  for (const x of xs) {
    if (!temX.has(x + 1)) continue;
    for (const zc of [l1 + 0.5, l2 + 0.5]) {
      fios.push(x, 0.42, zc, x + 1, 0.42, zc);
      const ph = xx => hV - 0.06 - 0.04 * Math.sin(Math.PI * (((xx % 3) + 3) % 3) / 3);
      fios.push(x, ph(x), zc, x + 1, ph(x + 1), zc);
    }
  }
  const g = new THREE.Group();
  if (geos.length) {
    if (!g3.mat.catenaria) g3.mat.catenaria = new THREE.MeshStandardMaterial({ color: '#7d8186', roughness: 0.6, metalness: 0.4 });
    const m = new THREE.Mesh(juntarGeo3d(geos), g3.mat.catenaria);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
  }
  if (fios.length && g3.mat.fio) {
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(fios, 3));
    g.add(new THREE.LineSegments(lg, g3.mat.fio));
  }
  return g;
}

// Cabeça (cor de pele cheia) e pernas (pele escurecida = bermuda/calça escura) da gente do trânsito
function geoPeleDaGente3d() {
  const partes = [[new THREE.BoxGeometry(0.016, 0.017, 0.016), 0, 0.071, 0, 1], [new THREE.BoxGeometry(0.009, 0.032, 0.01), 0.006, 0.016, 0, 0.45], [new THREE.BoxGeometry(0.009, 0.032, 0.01), -0.006, 0.016, 0, 0.45]];
  const geo = juntarGeo3d(partes.map(([g, x, y, z]) => [g, x, y, z]));
  const cores = [];
  for (const [g, , , , k] of partes) { const n = (g.index ? g.index.count : g.attributes.position.count); for (let i = 0; i < n; i++) cores.push(k, k, k); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  return geo;
}

// ---------- CAMISAS (sessão 23, revisão — pedido do dono: "as pessoas podem usar camisas de time") ----------
// No Rio todo mundo anda de camisa de time na rua, no bar e na pelada. Só as cores e as listras (nunca escudo nem marca):
// atlas de 8 camisas lado a lado; a casa 0 é branca e pega a cor da cópia (roupa comum). Cada pessoa escolhe a casa
// pelo atributo aCamisa (o shader desloca o u da textura).
const CAMISAS = ['comum', 'flamengo', 'fluminense', 'vasco', 'botafogo', 'flamengo2', 'vasco2', 'amarelinha'];
function texturaCamisas3d() {
  return texturaCanvas('camisas', 256, 32, (g, w, h) => {
    const c = 32;
    const listraH = (x0, cores, n) => { for (let i = 0; i < n; i++) { g.fillStyle = cores[i % cores.length]; g.fillRect(x0, (i * h) / n, c, h / n + 1); } };
    const listraV = (x0, cores, n) => { for (let i = 0; i < n; i++) { g.fillStyle = cores[i % cores.length]; g.fillRect(x0 + (i * c) / n, 0, c / n + 1, h); } };
    const faixa = (x0, fundo, cor) => {
      g.fillStyle = fundo; g.fillRect(x0, 0, c, h);
      g.save(); g.beginPath(); g.rect(x0, 0, c, h); g.clip();
      g.strokeStyle = cor; g.lineWidth = 7; g.beginPath(); g.moveTo(x0 - 2, -2); g.lineTo(x0 + c + 2, h + 2); g.stroke();
      g.restore();
    };
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, c, h);                                       // 0 roupa comum (cor da cópia)
    listraH(c * 1, ['#c8102e', '#111111'], 8);                                             // 1 Flamengo: rubro-negra listrada
    listraV(c * 2, ['#7b1e3a', '#ffffff', '#00613c', '#ffffff'], 8);                       // 2 Fluminense: tricolor
    faixa(c * 3, '#f4f4f2', '#111111');                                                    // 3 Vasco: branca com a faixa preta
    listraV(c * 4, ['#111111', '#f4f4f2'], 8);                                             // 4 Botafogo: alvinegra
    g.fillStyle = '#f4f4f2'; g.fillRect(c * 5, 0, c, h); g.fillStyle = '#c8102e'; g.fillRect(c * 5, 12, c, 4); g.fillStyle = '#111111'; g.fillRect(c * 5, 16, c, 4); // 5 Flamengo branca
    faixa(c * 6, '#151515', '#f4f4f2');                                                    // 6 Vasco preta
    g.fillStyle = '#f5d000'; g.fillRect(c * 7, 0, c, h); g.fillStyle = '#0a8f3a'; g.fillRect(c * 7, 0, c, 3); g.fillRect(c * 7, h - 3, c, 3); // 7 amarelinha
  }, false);
}
function matCamisas3d() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, map: texturaCamisas3d() });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aCamisa;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n  vUv.x = ( clamp( vUv.x, 0.04, 0.96 ) + aCamisa ) / 8.0;');
  };
  m.customProgramCacheKey = () => 'camisas';
  return m;
}
// veste a pessoa i: ~35% com camisa de time (cor da cópia branca), o resto roupa comum da lista de cores
function vestir3d(malha, i, sem, cores, cor) {
  const r = rnd(sem, 31);
  let k = 0;
  if (r < 0.35) k = 1 + Math.floor(rnd(sem, 32) * 7);
  malha.geometry.attributes.aCamisa.setX(i, k);
  malha.setColorAt(i, cor.set(k ? '#ffffff' : cores[Math.floor(rnd(sem, 5) * cores.length)]));
}

// ---------- Trânsito em 3D: usa as mesmas posições do trânsito clássico ----------
function atualizarTransito3d(tempo) {
  prepararTransito(tempo);
  if (!g3.frota) {
    const novo = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = true; m.receiveShadow = true; m.count = 0; m.frustumCulled = false; g3.cena.add(m); return m; };
    // (sessão 23, ciclo 10) vagão de AÇO INOX (trens da SuperVia: catálogo), com caneluras, faixa de janelas escura,
    // 3 portas de correr por lado e sujeira escorrida embaixo
    const texVagao = texturaCanvas('vagao2', 256, 64, (g, w, h) => {
      g.fillStyle = '#c3c7cb'; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 4) { g.fillStyle = x % 8 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.10)'; g.fillRect(x, 0, 2, h); }   // caneluras do inox
      g.fillStyle = '#1f2930'; g.fillRect(0, 12, w, 22);                                  // faixa das janelas
      g.fillStyle = 'rgba(160,190,210,0.25)'; for (let x = 0; x < w; x += 18) g.fillRect(x + 2, 13, 13, 8);   // reflexo no vidro
      for (const px of [28, 120, 212]) {                                                   // portas de correr
        g.fillStyle = '#9aa0a6'; g.fillRect(px, 8, 22, 54);
        g.fillStyle = '#26313a'; g.fillRect(px + 3, 14, 7, 18); g.fillRect(px + 12, 14, 7, 18);
        g.fillStyle = '#5f666c'; g.fillRect(px + 10, 8, 2, 54);
      }
      g.fillStyle = '#2f3a8a'; g.fillRect(0, 38, w, 3);                                    // filete azul
      const gr = g.createLinearGradient(0, 44, 0, h); gr.addColorStop(0, 'rgba(70,60,50,0)'); gr.addColorStop(1, 'rgba(70,60,50,0.45)');
      g.fillStyle = gr; g.fillRect(0, 44, w, 20);
    });
    const mv = modelosVeiculos3d();
    g3.frota = {
      carro: instanciasDoVeiculo3d(mv.carro, 500, g3.cena, true),
      kombi: instanciasDoVeiculo3d(mv.kombi, 200, g3.cena, true),
      onibus: instanciasDoVeiculo3d(mv.onibus, 80, g3.cena, true),
      caminhao: instanciasDoVeiculo3d(mv.caminhao, 80, g3.cena, true),
      vagao: novo(new THREE.BoxGeometry(0.94, 0.15, 0.2).translate(0, 0.105, 0), new THREE.MeshStandardMaterial({ map: texVagao, roughness: 0.35, metalness: 0.45 }), 24),
      vagaoTeto: novo(geoTetoDoVagao3d(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 }), 24),
      // frente da cabine (olha para +x): bico colorido arredondado com o para-brisa escuro e o farol
      cabine: novo(juntarGeo3d([[new THREE.BoxGeometry(0.05, 0.15, 0.2), 0, 0.105, 0], [new THREE.BoxGeometry(0.03, 0.11, 0.18), 0.03, 0.095, 0], [new THREE.BoxGeometry(0.02, 0.03, 0.2), 0.035, 0.03, 0]]), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.2 }), 8),
      parabrisa: novo(new THREE.BoxGeometry(0.012, 0.05, 0.16).translate(0.047, 0.15, 0), new THREE.MeshStandardMaterial({ color: '#1b2630', roughness: 0.15, metalness: 0.5 }), 8),
      // (sessão 23, ciclo 6) gente com corpo: tronco e braços na cor da roupa (esta malha) + cabeça e pernas em
      // tons de pele variados (pessoaPele, mesma posição) — antes era uma caixinha de uma cor só
      pessoa: novo(juntarGeo3d([[new THREE.BoxGeometry(0.024, 0.03, 0.015), 0, 0.047, 0], [new THREE.BoxGeometry(0.006, 0.027, 0.008), 0.016, 0.046, 0, 0, 0, 0.12], [new THREE.BoxGeometry(0.006, 0.027, 0.008), -0.016, 0.046, 0, 0, 0, -0.12]]), matCamisas3d(), 800),
      pessoaPele: novo(geoPeleDaGente3d(), new THREE.MeshStandardMaterial({ roughness: 0.8, vertexColors: true }), 800),
      moto: novo(new THREE.BoxGeometry(0.11, 0.035, 0.03).translate(0, 0.03, 0), new THREE.MeshStandardMaterial({ color: '#1d1d1d', roughness: 0.5 }), 200),
      piloto: novo(new THREE.BoxGeometry(0.03, 0.06, 0.035).translate(-0.01, 0.075, 0), new THREE.MeshStandardMaterial({ roughness: 0.8 }), 200),
      bola: novo(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshStandardMaterial({ color: '#f5f5f5', roughness: 0.6 }), 60),
    };
    g3.frota.pessoa.geometry.setAttribute('aCamisa', new THREE.InstancedBufferAttribute(new Float32Array(800), 1));
  }
  const f = g3.frota;
  const n = { carro: 0, kombi: 0, onibus: 0, caminhao: 0, vagao: 0, pessoa: 0, moto: 0, bola: 0, cabine: 0 };
  const VEICULOS = { carro: 500, kombi: 200, onibus: 80, caminhao: 80 };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  const eixoY = new THREE.Vector3(0, 1, 0), cor = new THREE.Color();
  const cores = ['#c62828', '#f2c94c', '#1e5bb8', '#f1efe9', '#2e7d32', '#6d4c41', '#9e9e9e', '#222222'];
  const mostrarGente = g3.dist < 30;
  for (const lista of transito.porTile.values()) {
    for (const it of lista) {
      if (it.alfa < 0.3) continue;
      let tipo = it.tipo;
      if (tipo === 'carro' && rnd(it.semente, 8) < 0.3) tipo = 'moto'; // moto (mototaxista de colete laranja, entregador)
      if (tipo === 'pessoa' && !mostrarGente) continue;
      if (n[tipo] === undefined) continue;
      if (VEICULOS[tipo] ? n[tipo] >= VEICULOS[tipo] : n[tipo] >= f[tipo].instanceMatrix.count) continue;
      // o modelo olha para +x: no sentido negativo da rua, vira de frente para o outro lado
      const virar = it.angulo === undefined && it.sentido < 0 ? Math.PI : 0;
      q.setFromAxisAngle(eixoY, (it.angulo !== undefined ? it.angulo : it.aoLongoDeY ? -Math.PI / 2 : 0) + virar);
      // (mapa real) a rua de verdade sobe o morro: o veículo/pessoa acompanha o chão
      let yChao = 0.012;
      if (MAPA_REAL) { const qc = quadradoEm(Math.floor(it.x), Math.floor(it.y)); if (qc && !qc.ponte) yChao = alturaNoPonto3d(qc, it.x - qc.x, it.y - qc.y) * ALT + (tipo === 'vagao' ? 0.03 : 0.016); if (it.elev) yChao += it.elev; }
      v.set(it.x, yChao, it.y);
      s.set(1, 1, 1);
      m4.compose(v, q, s);
      if (VEICULOS[tipo]) {
        const corV = tipo === 'kombi' ? CORES_KOMBI[Math.floor(rnd(it.semente, 4) * CORES_KOMBI.length)] : tipo === 'caminhao' ? '#2a5ea8' : cores[Math.floor(rnd(it.semente, 4) * cores.length)];
        colocarVeiculo3d(f[tipo], n[tipo], m4, cor.set(corV));
        n[tipo]++;
        continue;
      }
      f[tipo].setMatrixAt(n[tipo], m4);
      // (sessão 23, fotos da SuperVia) cabine nas duas pontas do trem: série 4000 verde-água, série 5000 azul
      if (tipo === 'vagao' && (it.primeiro || it.ultimo) && f.cabine && n.cabine < f.cabine.instanceMatrix.count) {
        const lado = (it.primeiro ? 1 : -1) * (it.frenteDireita ? 1 : -1);
        const ang = it.angulo !== undefined ? it.angulo : 0;
        m4.compose(v.set(it.x + lado * 0.455 * Math.cos(ang), yChao, it.y - lado * 0.455 * Math.sin(ang)), q.setFromAxisAngle(eixoY, ang + (lado > 0 ? 0 : Math.PI)), s);
        f.cabine.setMatrixAt(n.cabine, m4);
        f.cabine.setColorAt(n.cabine, cor.set(it.linha ? '#2f5fc4' : '#2fb3c4'));
        n.cabine++;
      }
      if (tipo === 'pessoa') vestir3d(f.pessoa, n[tipo], it.semente, cores, cor);
      if (tipo === 'moto') {
        f.piloto.setMatrixAt(n[tipo], m4);
        f.piloto.setColorAt(n[tipo], cor.set(rnd(it.semente, 9) < 0.5 ? '#ff6d00' : cores[Math.floor(rnd(it.semente, 6) * cores.length)]));
      }
      n[tipo]++;
    }
  }
  // de noite (e de madrugada) o pessoal da calçada e do bar recolhe as cadeiras
  const horaAgora = estado.hora;
  for (const m of g3.grupoGente || []) m.visible = mostrarGente && horaAgora >= 8 && horaAgora < 23;
  for (const m of g3.grupoPraia || []) m.visible = horaAgora >= 7 && horaAgora < 19;   // a praia esvazia de noite
  // pelada na rua: 4 crianças correndo atrás da bola (de dia)
  if (mostrarGente && g3.peladas && horaAgora >= 8 && horaAgora < 18) {
    const tt = transito.tempo;
    for (const p of g3.peladas) {
      // a bola vai e vem ao longo da rua, quicando
      const fase = tt * 0.9 + rnd(p.sem, 1) * 6;
      const ao = Math.sin(fase) * 0.32, lado = Math.sin(fase * 1.7) * 0.12;
      const bx = p.x + (p.eixo === 'x' ? ao : lado), bz = p.z + (p.eixo === 'x' ? lado : ao);
      if (n.bola < f.bola.instanceMatrix.count) {
        q.identity(); v.set(bx, p.y + 0.012 + Math.abs(Math.sin(fase * 3)) * 0.04, bz); s.set(1, 1, 1);
        m4.compose(v, q, s); f.bola.setMatrixAt(n.bola++, m4);
      }
      for (let k = 0; k < 4; k++) {
        if (n.pessoa >= f.pessoa.instanceMatrix.count) break;
        // cada criança corre perto da bola, de um lado (dois times)
        const time = k < 2 ? -1 : 1, perto = 0.08 + rnd(p.sem, 10 + k) * 0.18;
        const ox = Math.sin(fase * (0.8 + k * 0.15) + k) * perto + time * 0.1, oz = Math.cos(fase * (0.7 + k * 0.2) + k * 2) * perto * 0.6;
        q.identity(); v.set(bx + (p.eixo === 'x' ? ox : oz), p.y + 0.012, bz + (p.eixo === 'x' ? oz : ox)); s.set(0.8, 0.8, 0.8);
        m4.compose(v, q, s);
        f.pessoa.setMatrixAt(n.pessoa, m4);
        // pelada de rua: cada time com a camisa de um clube (sorteados por pelada, nunca o mesmo dos dois lados)
        const ka = 1 + Math.floor(rnd(p.sem, 40) * 4), kb = 1 + ((ka + Math.floor(rnd(p.sem, 41) * 3)) % 4);
        f.pessoa.geometry.attributes.aCamisa.setX(n.pessoa, time < 0 ? ka : kb);
        f.pessoa.setColorAt(n.pessoa, cor.set('#ffffff'));
        n.pessoa++;
      }
    }
  }
  // gente subindo e descendo as escadarias do morro (vai de um lado ao outro, passando pelo patamar)
  if (mostrarGente) {
    const quantos = (g3.luz != null ? g3.luz : 1) < 0.4 ? 0.2 : 0.55;  // de noite, pouca gente
    for (const t of estado.tiles) {
      if (!t.obra || t.obra.tipo !== 'escadaria') continue;
      const lados = ladosDaEscada(t);
      if (!lados.length) continue;
      const sem = Math.abs(t.x * 131 + t.y * 977) + 5;
      for (let k = 0; k < 2; k++) {
        if (rnd(sem, 20 + k) > quantos || n.pessoa >= f.pessoa.instanceMatrix.count) continue;
        const ia = Math.floor(rnd(sem, 30 + k) * lados.length);
        const a = lados[ia];
        const b = lados.length > 1 ? lados[(ia + 1 + Math.floor(rnd(sem, 40 + k) * (lados.length - 1))) % lados.length] : null;
        const fase = (transito.tempo * (0.12 + rnd(sem, 50 + k) * 0.1) + rnd(sem, 60 + k) * 2) % 2;
        const u = fase < 1 ? fase : 2 - fase;      // vai e volta
        let lado = a, w = u;                      // w: 0 = patamar do meio, 1 = borda do quadrado
        if (b) { if (u < 0.5) w = 1 - u * 2; else { lado = b; w = u * 2 - 1; } }
        const [dx, dy] = lado;
        const desvio = k ? 0.08 : -0.08;          // cada um anda de um lado da escada
        const fx = 0.5 + dx * w * 0.5 + (dy ? desvio : 0), fy = 0.5 + dy * w * 0.5 + (dx ? desvio : 0);
        const hMeio = alturaNoPonto3d(t, 0.5, 0.5), hBorda = alturaNoPonto3d(t, 0.5 + dx * 0.5, 0.5 + dy * 0.5);
        q.setFromAxisAngle(eixoY, 0);
        v.set(t.x + fx, (hMeio + (hBorda - hMeio) * w) * ALT + 0.004, t.y + fy);
        s.set(1, 1, 1);
        m4.compose(v, q, s);
        f.pessoa.setMatrixAt(n.pessoa, m4);
        vestir3d(f.pessoa, n.pessoa, sem * 7 + k, cores, cor);
        n.pessoa++;
      }
    }
  }
  for (const k of Object.keys(n)) {
    if (VEICULOS[k]) { fecharVeiculos3d(f[k], n[k]); continue; }
    if (!f[k]) continue;
    f[k].count = n[k];
    f[k].instanceMatrix.needsUpdate = true;
    if (f[k].instanceColor) f[k].instanceColor.needsUpdate = true;
  }
  f.pessoa.geometry.attributes.aCamisa.needsUpdate = true;
  f.piloto.count = n.moto; f.piloto.instanceMatrix.needsUpdate = true; if (f.piloto.instanceColor) f.piloto.instanceColor.needsUpdate = true;
  f.parabrisa.instanceMatrix.array.set(f.cabine.instanceMatrix.array.subarray(0, n.cabine * 16));
  f.parabrisa.count = n.cabine; f.parabrisa.instanceMatrix.needsUpdate = true;
  // teto, truques e pantógrafo acompanham a caixa do vagão
  f.vagaoTeto.instanceMatrix.array.set(f.vagao.instanceMatrix.array.subarray(0, n.vagao * 16));
  f.vagaoTeto.count = n.vagao; f.vagaoTeto.instanceMatrix.needsUpdate = true;
  // cabeça e pernas acompanham o corpo (mesmas matrizes); o tom de pele de cada vaga é sorteado uma vez
  const pele = f.pessoaPele;
  if (!pele.userData.cores) {
    const tons = ['#4a2e1f', '#5e3a26', '#7a4e32', '#8f5f3e', '#a8754f', '#c08f6c', '#d9a98a', '#e8c2a4'];
    for (let i = 0; i < pele.instanceMatrix.count; i++) pele.setColorAt(i, cor.set(tons[Math.floor(rnd(i, 77) * tons.length)]));
    pele.instanceColor.needsUpdate = true;
    pele.userData.cores = true;
  }
  pele.instanceMatrix.array.set(f.pessoa.instanceMatrix.array.subarray(0, n.pessoa * 16));
  pele.count = n.pessoa; pele.instanceMatrix.needsUpdate = true;
  atualizarFumaca3d(tempo);
  atualizarMar3d();
  if (typeof atualizarCancelas3d === 'function') atualizarCancelas3d();
  atualizarSemaforos3d();
}

// ---------- Fumaça em 3D (chaminé da fábrica e construção pegando fogo) ----------
function atualizarFumaca3d(tempo) {
  if (!g3.fumaca) {
    const geo = new THREE.IcosahedronGeometry(0.08, 1);
    const mat = new THREE.MeshStandardMaterial({ color: '#8a8a88', roughness: 1, transparent: true, opacity: 0.55, depthWrite: false });
    g3.fumaca = new THREE.InstancedMesh(geo, mat, 240);
    g3.fumaca.frustumCulled = false;
    g3.fumaca.count = 0;
    g3.cena.add(g3.fumaca);
    g3.chamas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.2, 6).translate(0, 0.1, 0),
      new THREE.MeshBasicMaterial({ color: '#ff8a20', transparent: true, opacity: 0.9 }), 120);
    g3.chamas.frustumCulled = false;
    g3.chamas.count = 0;
    g3.cena.add(g3.chamas);
  }
  const fontes = [];
  for (const t of estado.tiles) {
    if (!t.obra) continue;
    const item = g3.obras.get(t.x + ',' + t.y);
    if (!item) continue;
    if (t.obra.tipo === 'fabrica' && localFuncionando(t)) fontes.push({ x: t.x + 0.82, y: item.grupo.position.y + 1.22, z: t.y + 0.2, escuro: false, fogo: false });
    if (t.obra.fogo) fontes.push({ x: t.x + 0.5, y: item.grupo.userData.topo, z: t.y + 0.5, escuro: true, fogo: true });
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let k = 0, c = 0;
  const seg = tempo / 1000;
  for (const [i, f] of fontes.entries()) {
    for (let j = 0; j < 8 && k < 240; j++) {
      const vida = ((seg * 0.35 + j / 8 + i * 0.13) % 1);
      v.set(f.x + vida * 0.5 + Math.sin(j * 2.1 + seg) * 0.05, f.y + vida * 1.1, f.z - vida * 0.25);
      const e = 0.5 + vida * 2.2;
      m4.compose(v, q, sc.set(e, e, e));
      g3.fumaca.setMatrixAt(k++, m4);
    }
    if (f.fogo) for (let j = 0; j < 5 && c < 120; j++) {
      const tremor = 0.7 + Math.abs(Math.sin(seg * 9 + j * 1.7)) * 0.6;
      v.set(f.x + (j - 2) * 0.12, f.y - 0.05, f.z + Math.sin(j * 1.3) * 0.12);
      m4.compose(v, q, sc.set(1, tremor * 1.4, 1));
      g3.chamas.setMatrixAt(c++, m4);
    }
  }
  g3.fumaca.count = k; g3.fumaca.instanceMatrix.needsUpdate = true;
  g3.chamas.count = c; g3.chamas.instanceMatrix.needsUpdate = true;
}

// ---------- Muro da linha do trem ----------
// No Rio, a linha do trem é sempre separada da rua por um muro de placas de concreto (como em Acari e Irajá),
// encardido embaixo e com pichação. Só abre nas passagens de nível e onde fica a plataforma da estação.
function texturaMuroTrem() {
  // (v0.8.2: a textura cobre 4 placas seguidas, para a pichação não se repetir em toda placa)
  return texturaCanvas('muroTrem', 1024, 64, (g, w, h) => {
    const r = sorte3(411);
    g.fillStyle = '#c9c6bd'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.03 + r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 1); }
    const sujo = g.createLinearGradient(0, h * 0.45, 0, h);           // encardido de baixo (chuva e lama)
    sujo.addColorStop(0, 'rgba(70,80,60,0)'); sujo.addColorStop(1, 'rgba(70,80,60,0.55)');
    g.fillStyle = sujo; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(60,60,55,0.45)';
    for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 2, h);           // juntas entre as placas
    g.fillRect(0, 2, w, 2);                                            // a viga de cima
    // pichação das torcidas (só nomes e anos, nunca escudo) + rabiscos
    const pixos = [['MENGÃO', '#c8102e', '#111111'], ['CRVG 1898', '#111111', null], ['FOGÃO', '#1a1a1a', '#e8e8e8'], ['FFC 1902', '#7a1f2b', null],
      ['URUBU', '#111111', null], ['VASCÃO', '#111111', '#f2f2f2'], ['FLU', '#0b6b3a', null], ['CRF 1895', '#c8102e', null], ['GLORIOSO', '#111111', null]];
    let px = 6;
    while (px < w - 40) {
      if (r() < 0.25) { px += 40 + r() * 60; continue; }              // pedaço de muro limpo
      const [texto, cor, contorno] = pixos[Math.floor(r() * pixos.length)];
      pixoNoCanvas(g, texto, px, 24 + r() * 18, 16 + r() * 7, cor, contorno, (r() - 0.5) * 0.12);
      px += texto.length * 9 + 20 + r() * 40;
    }
    const cores = ['#1e5bb8', '#c62828', '#111111', '#2e7d32', '#7b1fa2'];
    // (revisão) os "rabiscos" eram zigue-zagues coloridos (pareciam gráfico de bolsa). Agora: assinaturas pequenas de
    // pichador (tags de "crew" inventadas, finas) e um ou outro laço de spray
    const tags = ['ZN', 'CRIA', 'BONDE', 'LKS', 'OS+', 'JVR', 'KBÇ', 'TDS', 'RJ'];
    for (let i = 0; i < 7; i++) pixoNoCanvas(g, tags[Math.floor(r() * tags.length)], r() * (w - 30), 14 + r() * 36, 9 + r() * 5, cores[Math.floor(r() * cores.length)], null, (r() - 0.5) * 0.3);
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = cores[Math.floor(r() * cores.length)]; g.lineWidth = 1.5;
      g.beginPath();
      let x = r() * w, y = 30 + r() * 20;
      g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { const cx = x + 4 + r() * 8, cy = 14 + r() * 40; x += 8 + r() * 10; g.quadraticCurveTo(cx, cy, x, 26 + r() * 22); }
      g.stroke();
    }
  });
}

function muroDoTrem3d() {
  if (typeof tremDoMapaReal3d === 'function' && tremDoMapaReal3d()) return null;   // mapa real: o muro segue a linha (vias-rio3d.js)
  const pos = [], uv = [], nor = [];
  const alt = 0.36, gross = 0.05;
  const ehTrilho = q => q && q.trilho;
  const temEstacao = q => q && q.obra && q.obra.tipo === 'estacao';
  const caixa = (x0, z0, x1, z1) => {
    // caixa fininha de (x0,z0) a (x1,z1), do chão até alt
    const P = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [x0, alt, z0], [x1, alt, z0], [x1, alt, z1], [x0, alt, z1]];
    const faces = [[0, 1, 5, 4, [0, 0, -1]], [2, 3, 7, 6, [0, 0, 1]], [1, 2, 6, 5, [1, 0, 0]], [3, 0, 4, 7, [-1, 0, 0]], [4, 5, 6, 7, [0, 1, 0]]];
    const largura = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
    for (const [a, b, c, d, n] of faces) {
      const u0 = Math.min(x0, x1) / 4, u1 = u0 + largura / 4;   // a textura cobre 4 placas: cada placa mostra um pedaço diferente
      const us = [[u0, 0], [u1, 0], [u1, 1], [u0, 1]];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const v = [a, b, c, d][i];
        pos.push(...P[v]); nor.push(...n); uv.push(us[i][0], us[i][1]);
      }
    }
  };
  for (const t of [...estado.tiles, ...arredores]) {
    if (t.tipo !== 'trilho') continue;           // nas passagens de nível (rua) não tem muro
    for (const dy of [-1, 1]) {
      const v = quadradoEm(t.x, t.y + dy);
      if (!v || ehTrilho(v) || temEstacao(v) || v.tipo === 'canal') continue;
      const z = dy < 0 ? t.y + 0.02 : t.y + 1 - 0.02 - gross;
      caixa(t.x, z, t.x + 1, z + gross);
    }
  }
  if (!pos.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (!g3.mat.muroTrem) g3.mat.muroTrem = new THREE.MeshStandardMaterial({ map: texturaMuroTrem(), roughness: 0.95 });
  const m = new THREE.Mesh(geo, g3.mat.muroTrem);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ---------- Postes com fiação emaranhada e o "gato" (como na foto de Acari) ----------
// Na rua: um poste de concreto a cada 2 quadrados na calçada, 4 fios caídos até o próximo poste,
// fios descendo para as casas dos dois lados da rua e, em vários postes, o bolo de fios do "gato".
// No morro: postes ao lado das escadarias, ligados uns aos outros e às casas em volta (bem mais bagunçado).
const SEM_FIO = new Set(['escadaria', 'arvore', 'banco', 'poste', 'praca', 'rua', 'caixa', 'parte', 'maracana', 'cristo', 'igrejapenha', 'mercadao', 'igrejairaja', 'capela', 'parquemadureira', 'metro', 'brt']);
const CASA_DE_ENFEITE = new Set(['sobrado', 'casa', 'predio', 'favela']);

// (mapa real, foto iraja-3 da pasta referencias/bairros) semáforo de braço por cima da avenida nos cruzamentos de avenida.
// A peça (marcos3d.js, 'semaforo') tem o poste na origem, o braço para +x e as luzes viradas para +z; 1 = um lote.
// Dois por cruzamento, em quinas opostas, cada um com o braço por cima de uma das ruas.
function semaforos3d() {
  if (!MAPA_REAL || typeof pecasDoMarco3d !== 'function' || typeof rioPrincipal !== 'function') return null;
  const pecas = pecasDoMarco3d('semaforo');
  if (!pecas) return null;
  const lugares = [];
  for (const t of estado.tiles) {
    if (t.tipo !== 'rua' || t.ponte || t.trilho || !rioPrincipal(t.x, t.y)) continue;
    // (27/12) rotatória do jogador: não tem semáforo (quem manda é a preferência de quem já está girando)
    if ((estado.rotatorias || []).some(r => Math.hypot(t.x + 0.5 - r.x / 20, t.y + 0.5 - r.z / 20) < r.r / 20 + 0.9)) continue;
    const f = formaDaRua(t);
    if (!f || f.forma !== 'cruz') continue;
    const y = alturaNoPonto3d(t, 0.5, 0.5) * ALT + 0.012;
    lugares.push([t.x + 0.1, y, t.y + 0.1, 0, t.x, t.y], [t.x + 0.9, y, t.y + 0.9, Math.PI, t.x, t.y]);
  }
  if (!lugares.length) return null;
  const grupo = new THREE.Group();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1);
  for (const p of pecas) {
    const m = new THREE.InstancedMesh(p.geo, p.mat, lugares.length);
    lugares.forEach(([x, y, z, giro], i) => { q.setFromEuler(e.set(0, giro, 0)); m4.compose(v.set(x, y, z), q, um); m.setMatrixAt(i, m4); });
    m.frustumCulled = false;
    m.castShadow = true;
    grupo.add(m);
  }
  // (31/12) a luz ACESA de cada cabeça (2 por semáforo: no braço e no poste), trocada pelo ciclo em atualizarSemaforos3d
  const acesas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false }), lugares.length * 2);
  acesas.frustumCulled = false;
  acesas.setColorAt(0, new THREE.Color(1, 1, 1));
  grupo.add(acesas);
  g3.semaforosAcesos = { malha: acesas, lugares, ultimo: '' };
  atualizarSemaforos3d(true);
  return grupo;
}
// acende verde, amarelo ou vermelho conforme corDoSemaforo (transito-rotas.js); as luzes olham para +z = fase A
const COR_ACESA = { verde: [0.25, 1, 0.45], amarelo: [1, 0.75, 0.1], vermelho: [1, 0.12, 0.08] };
const ALTURA_ACESA = { verde: 0, amarelo: 0.028, vermelho: 0.056 };
function atualizarSemaforos3d(forcar) {
  const sa = g3.semaforosAcesos;
  if (!sa || typeof corDoSemaforo !== 'function') return;
  const tempo = transito ? transito.tempo : 0;
  const chave = Math.floor(tempo * 4);
  if (!forcar && chave === sa.ultimo) return;
  sa.ultimo = chave;
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), c = new THREE.Color();
  sa.lugares.forEach(([x, y, z, giro, tx, ty], i) => {
    const cor = corDoSemaforo(tx, ty, 'A', tempo), h = ALTURA_ACESA[cor], cs = Math.cos(giro), sn = Math.sin(giro);
    [[0.33, 0.331], [0, 0.216]].forEach(([lx, ly], k) => {
      const lz = 0.036;
      m4.makeTranslation(x + lx * cs + lz * sn, y + ly + h, z - lx * sn + lz * cs);
      sa.malha.setMatrixAt(i * 2 + k, m4);
      sa.malha.setColorAt(i * 2 + k, c.setRGB(...COR_ACESA[cor]));
    });
  });
  sa.malha.instanceMatrix.needsUpdate = true;
  if (sa.malha.instanceColor) sa.malha.instanceColor.needsUpdate = true;
}

function postesEFios3d() {
  const grupo = new THREE.Group();
  const fios = [];                                   // pares de pontos (cada par = um pedacinho de fio)
  const postes = [], travessas = [], ninhos = [], trafos = [], lampadas = [], arvoresRua = [], rolos = [];
  const H = 0.78;                                    // altura do poste (um pouco mais que 2 andares)
  const chao = (q, fx, fy) => alturaNoPonto3d(q, fx, fy) * ALT;
  const ehRua = (a, b) => { const q = quadradoEm(a, b); return q && q.tipo === 'rua'; };
  const ehCasa = q => q && ((q.obra && !SEM_FIO.has(q.obra.tipo)) || CASA_DE_ENFEITE.has(q.enfeite));
  const semente = (x, y) => Math.abs(x * 7919 + y * 104729) + 17;
  // fio entre dois pontos, com "barriga" no meio (o peso do fio), em pedacinhos
  const fio = (a, b, barriga) => {
    const N = 6;
    const pt = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - barriga * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
    for (let i = 0; i < N; i++) fios.push(...pt(i / N), ...pt((i + 1) / N));
  };
  // rua reta (não cruzamento): direção 'x' ou 'y'
  const direcao = q => {
    if (!q || q.tipo !== 'rua' || q.ponte || q.trilho) return null;
    const lx = ehRua(q.x - 1, q.y) || ehRua(q.x + 1, q.y), ly = ehRua(q.x, q.y - 1) || ehRua(q.x, q.y + 1);
    return lx && !ly ? 'x' : ly && !lx ? 'y' : null;
  };
  let temPoste = q => { const d = direcao(q); return d && (d === 'x' ? q.x : q.y) % 2 === 0 ? d : null; };
  // (mapa real, dono: "muitas ruas sem fio") as ruas de verdade são curtas e tortas: a regra "x par numa reta" deixava
  // quarteirões inteiros sem poste. Aqui a direção também vale no T (a rua que passa reto) e no fim de rua, e os postes
  // são espalhados a pelo menos 2 quadrados uns dos outros em TODA rua; o fio vai até o poste mais perto à frente.
  let proximoPoste = (t, d, dx, dy) => { const p = quadradoEm(t.x + dx * 2, t.y + dy * 2); return temPoste(p) === d ? p : null; };
  if (MAPA_REAL) {
    const direcaoReal = q => {
      if (!q || q.tipo !== 'rua' || q.ponte || q.trilho) return null;
      const L = ehRua(q.x - 1, q.y), R = ehRua(q.x + 1, q.y), U = ehRua(q.x, q.y - 1), D = ehRua(q.x, q.y + 1);
      const n = L + R + U + D;
      if (n === 2 && L && R) return 'x';
      if (n === 2 && U && D) return 'y';
      if (n === 3) return L && R ? 'x' : 'y';
      if (n === 1) return L || R ? 'x' : 'y';
      return null;
    };
    const comPoste = new Map();
    for (const q of [...estado.tiles, ...arredores]) {
      const d = direcaoReal(q);
      if (!d) continue;
      let livre = true;
      for (let a = -1; a <= 1 && livre; a++) for (let b = -1; b <= 1; b++) if (comPoste.has((q.x + a) + ',' + (q.y + b))) { livre = false; break; }
      if (livre) comPoste.set(q.x + ',' + q.y, d);
    }
    temPoste = q => (q && comPoste.get(q.x + ',' + q.y)) || null;
    proximoPoste = (t, d, dx, dy) => {
      // à frente (2 ou 3 quadrados), também 1 para o lado (a rua real anda torta em escadinha)
      for (const [k, l] of [[2, 0], [3, 0], [2, 1], [2, -1], [3, 1], [3, -1], [1, 1], [1, -1]]) {
        const p = quadradoEm(t.x + dx * k + dy * l, t.y + dy * k + dx * l);
        if (temPoste(p)) return p;
      }
      return null;
    };
  }

  // ---- mapa real: postes na calçada de cada via (vias-rio3d.js), a cada ~2 quadrados ao longo da linha real ----
  const viasReais = typeof viasDoMapaReal3d === 'function' ? viasDoMapaReal3d() : null;
  if (viasReais) {
    const ruaNaVia = q => q && q.tipo === 'rua' && typeof ruaDesenhadaPeloMapa3d === 'function' && ruaDesenhadaPeloMapa3d(q);
    const ch = (x, z) => { const q = quadradoEm(Math.floor(x), Math.floor(z)); return q ? chao(q, x - q.x, z - q.y) : 0; };
    viasReais.forEach((via, iv) => {
      const linha = [];
      for (let i = 0; i < via.p.length; i += 2) linha.push([via.p[i] / 20, via.p[i + 1] / 20]);
      if (linha.length < 2) return;
      const W = (LARGURA_VIA3D[via.c] || 0.72) / 2;
      const sAc = [0];
      for (let i = 1; i < linha.length; i++) sAc.push(sAc[i - 1] + Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]));
      const total = sAc[sAc.length - 1];
      const sJ = (via.j || []).map(k => sAc[k]);
      const naLinha = si => {
        let i = 1; while (i < linha.length - 1 && sAc[i] < si) i++;
        const [ax, az] = linha[i - 1], [bx, bz] = linha[i], L = (sAc[i] - sAc[i - 1]) || 1, u = (si - sAc[i - 1]) / L;
        return [ax + (bx - ax) * u, az + (bz - az) * u, (bx - ax) / L, (bz - az) / L];
      };
      const lado = iv % 2 ? 1 : -1;                    // de que lado da rua ficam os postes desta via
      const semFio = via.c === 'brt';
      let ultimo = null;
      for (let si = 0.6 + rnd(iv + 7, 1) * 0.8; si < total - 0.3; si += 2) {
        if (sJ.some(q => Math.abs(q - si) < W + 0.35)) { ultimo = null; continue; }   // não no meio do cruzamento
        const [cx, cz, tx, tz] = naLinha(si);
        if (!quadradoEhRua3d(cx, cz)) { ultimo = null; continue; }   // pedaço de rua demolido pelo jogador
        const nx = -tz * lado, nz = tx * lado;          // para a calçada do poste
        const px = cx + nx * (W + 0.1), pz = cz + nz * (W + 0.1);
        const q = quadradoEm(Math.floor(px), Math.floor(pz));
        if (!q || (q.obra && !ruaNaVia(q) && q.tipo !== 'rua')) { ultimo = null; continue; }   // cairia dentro de uma casa
        const b = ch(px, pz), sem = semente(Math.floor(px * 10), Math.floor(pz * 10));
        postes.push([px, b, pz, 0]);
        travessas.push([px, b + H - 0.03, pz, -Math.atan2(tz, tx) + Math.PI / 2]);
        lampadas.push([px, b + H - 0.26, pz, Math.atan2(nz, -nx)]);
        if (!semFio) {
          if (rnd(sem, 3) < 0.2) trafos.push([px + nx * 0.05, b + H - 0.3, pz + nz * 0.05, 0]);
          if (ultimo) {
            const [qx, bq, qz] = ultimo;
            const telecom = [[0.02, H - 0.16]];
            for (let k = 1; k < 2 + Math.floor(rnd(sem, 8) * 4); k++) telecom.push([(rnd(sem, 80 + k) - 0.5) * 0.06, H - 0.16 - k * 0.022]);
            for (const [off, alt] of [[-0.07, H - 0.02], [0, H - 0.02], [0.07, H - 0.02], ...telecom]) {
              const ox = nx * off, oz = nz * off;
              fio([px + ox, b + alt, pz + oz], [qx + ox, bq + alt, qz + oz], 0.05 + rnd(sem, 4) * 0.04);
            }
          }
          // fio para a casa de trás da calçada
          const casa = quadradoEm(Math.floor(px + nx * 0.6), Math.floor(pz + nz * 0.6));
          if (ehCasa(casa) && rnd(sem, 10) < 0.8) {
            const ax = casa.x + 0.5 - nx * 0.38, az = casa.y + 0.5 - nz * 0.38;
            fio([px, b + H - 0.12, pz], [ax, chao(casa, ax - casa.x, az - casa.y) + 0.42, az], 0.03);
          }
          if (rnd(sem, 9) < 0.45) rolos.push([px + nx * 0.02, b + H - 0.27 - rnd(sem, 7) * 0.08, pz + nz * 0.02, -Math.atan2(tz, tx)]);
          if (rnd(sem, 5) < 0.35) {
            const yn = b + H - 0.1;
            ninhos.push([px, yn, pz, rnd(sem, 6) * 3]);
            for (let i = 0; i < 3; i++) {
              const ang = rnd(sem, 20 + i) * Math.PI * 2, r = 0.08 + rnd(sem, 30 + i) * 0.1;
              fio([px, yn, pz], [px + Math.cos(ang) * r, yn - 0.02, pz + Math.sin(ang) * r], 0.08 + rnd(sem, 40 + i) * 0.08);
            }
          }
        }
        ultimo = [px, b, pz];
        // árvore na calçada do outro lado (amendoeira/palmeira), fora da favela e sem cair em casa
        const ax = cx - nx * (W + 0.12) + tx * 0.9, az = cz - nz * (W + 0.12) + tz * 0.9;
        const qa = quadradoEm(Math.floor(ax), Math.floor(az));
        if (qa && qa.area !== 'favela' && (!qa.obra || qa.tipo === 'rua') && rnd(sem, 15) < (via.c === 'avdupla' || via.c === 'brt' ? 0.75 : 0.5))
          arvoresRua.push({ x: ax, y: ch(ax, az), z: az, s: 1 + rnd(sem, 16) * 0.6, palmeira: rnd(sem, 17) < 0.3, sem });
        // no canteiro da avenida de pista dupla, palmeiras (Av. Brás de Pina, Av. Meriti)
        if (via.c === 'avdupla' && rnd(sem, 18) < 0.7) arvoresRua.push({ x: cx + tx * 1.0, y: ch(cx, cz) + 0.034, z: cz + tz * 1.0, s: 1.1, palmeira: true, sem: sem + 1 });
      }
    });
  }

  // ---- postes das ruas ----
  for (const t of [...estado.tiles, ...arredores]) {
    if (viasReais && !(typeof ehRuaNova === 'function' && ehRuaNova(t))) continue;   // (mapa real: feitos acima)
    const d = temPoste(t);
    if (!d) continue;
    const [dx, dy] = d === 'x' ? [1, 0] : [0, 1];   // ao longo da rua
    const [nx, ny] = d === 'x' ? [0, -1] : [-1, 0]; // para o lado da calçada do poste
    const px = t.x + 0.5 + nx * 0.43, pz = t.y + 0.5 + ny * 0.43;
    const b = chao(t, px - t.x, pz - t.y);
    const sem = semente(t.x, t.y);
    postes.push([px, b, pz, 0]);
    if (t.x !== N - 1 && t.y !== N - 1) travessas.push([px, b + H - 0.03, pz, d === 'x' ? 0 : Math.PI / 2]);
    // (sessão 23, fotos de Inhaúma e Valqueire) luminária de braço curvo saindo do poste para o meio da rua
    lampadas.push([px, b + H - 0.26, pz, Math.atan2(ny, -nx)]);
    // (sessão 23, orla) na Avenida Beira-Mar, como na Atlântica: fiação enterrada — só o poste de luz, sem fio nem "gato",
    // e palmeira ou amendoeira no canteiro do outro lado
    if (t.x === N - 1 || t.y === N - 1) {
      if (rnd(sem, 15) < 0.7) { const ax = t.x + 0.5 - nx * 0.42 + dx * 0.25, az = t.y + 0.5 - ny * 0.42 + dy * 0.25; arvoresRua.push({ x: ax, y: chao(t, ax - t.x, az - t.y), z: az, s: 1.1 + rnd(sem, 16) * 0.5, palmeira: rnd(sem, 17) < 0.6, sem }); }
      continue;
    }
    if (rnd(sem, 3) < 0.2) trafos.push([px + nx * 0.05, b + H - 0.3, pz + ny * 0.05, 0]);
    // 4 fios até o próximo poste (3 na travessa + o da TV/internet mais baixo)
    const prox = proximoPoste(t, d, dx, dy);
    if (prox) {
      // ponto do poste de lá (no mapa inventado é sempre 2 à frente no mesmo lado da rua)
      const dp = temPoste(prox), [mx, my] = dp === 'x' ? [0, -1] : [-1, 0];
      const qx = prox.x + 0.5 + mx * 0.43, qz = prox.y + 0.5 + my * 0.43, bq = chao(prox, qx - prox.x, qz - prox.y);
      // (sessão 23, ciclo 15) embaixo dos 3 fios da Light, o feixe de cabos de TV/internet de várias empresas (2 a 5,
      // cada um numa altura, com barrigas diferentes) — é ele que vira o "emaranhado" das fotos
      const telecom = [[0.02, H - 0.16]];
      for (let k = 1; k < 2 + Math.floor(rnd(sem, 8) * 4); k++) telecom.push([(rnd(sem, 80 + k) - 0.5) * 0.06, H - 0.16 - k * 0.022]);
      for (const [off, alt] of [[-0.07, H - 0.02], [0, H - 0.02], [0.07, H - 0.02], ...telecom]) {
        const ox = dy * off, oz = dx * off;      // espalha na travessa (perpendicular à rua)
        fio([px + ox, b + alt, pz + oz], [qx + ox, bq + alt, qz + oz], 0.05 + rnd(sem, 4) * 0.04);
      }
    }
    // árvore na calçada do outro lado da rua (amendoeira ou palmeira, como no subúrbio carioca)
    if (rnd(sem, 15) < 0.55 && t.area !== 'favela') {
      const ax = t.x + 0.5 - nx * 0.42 + dx * 0.25, az = t.y + 0.5 - ny * 0.42 + dy * 0.25;
      arvoresRua.push({ x: ax, y: chao(t, ax - t.x, az - t.y), z: az, s: 1 + rnd(sem, 16) * 0.6, palmeira: rnd(sem, 17) < 0.3, sem });
    }
    // fios para as casas: as de trás da calçada e, às vezes, as do outro lado da rua
    const topo = [px, b + H - 0.12, pz];
    for (const k of [0, 1]) {
      const v = quadradoEm(t.x + nx + dx * k, t.y + ny + dy * k);
      if (ehCasa(v) && rnd(sem, 10 + k) < 0.8) {
        const ax = v.x + 0.5 - nx * 0.38, az = v.y + 0.5 - ny * 0.38;
        fio(topo, [ax, chao(v, ax - v.x, az - v.y) + 0.42, az], 0.03);
      }
      const w = quadradoEm(t.x - nx + dx * k, t.y - ny + dy * k);
      if (ehCasa(w) && rnd(sem, 12 + k) < 0.45) {
        const ax = w.x + 0.5 + nx * 0.38, az = w.y + 0.5 + ny * 0.38;
        fio(topo, [ax, chao(w, ax - w.x, az - w.y) + 0.42, az], 0.08);
      }
    }
    // rolo de "reserva técnica": a sobra de cabo de internet enrolada e amarrada no poste (catálogo: O Globo, out/2025)
    if (rnd(sem, 9) < 0.45) rolos.push([px + nx * 0.02, b + H - 0.27 - rnd(sem, 7) * 0.08, pz + ny * 0.02, d === 'x' ? 0 : Math.PI / 2]);
    // o "gato": bolo de fios enrolados no poste + fios soltos pendurados
    if (rnd(sem, 5) < 0.35) {
      const yn = b + H - 0.1;
      ninhos.push([px, yn, pz, rnd(sem, 6) * 3]);
      for (let i = 0; i < 3; i++) {
        const ang = rnd(sem, 20 + i) * Math.PI * 2, r = 0.08 + rnd(sem, 30 + i) * 0.1;
        fio([px, yn, pz], [px + Math.cos(ang) * r, yn - 0.02, pz + Math.sin(ang) * r], 0.08 + rnd(sem, 40 + i) * 0.08);
      }
    }
  }

  // ---- postes do morro (ao lado das escadarias) ----
  const morro = [];
  for (const t of estado.tiles) {
    if (!t.obra || t.obra.tipo !== 'escadaria' || t.area !== 'favela' || (t.x + t.y) % 3 !== 0) continue;
    const px = t.x + 0.13, pz = t.y + 0.13, b = chao(t, 0.13, 0.13);
    morro.push({ t, px, pz, b, sem: semente(t.x, t.y) });
  }
  const Hm = H * 0.85;
  for (let i = 0; i < morro.length; i++) {
    const p = morro[i];
    postes.push([p.px, p.b, p.pz, 0, 1, 0.85, 1]);
    travessas.push([p.px, p.b + Hm - 0.03, p.pz, rnd(p.sem, 2) * Math.PI]);
    const topo = [p.px, p.b + Hm - 0.06, p.pz];
    // ligado aos 2 postes mais perto (até 3,5 quadrados), com 2 ou 3 fios cada
    const perto = morro.map((o, j) => [j, Math.hypot(o.px - p.px, o.pz - p.pz)])
      .filter(([j, dist]) => j !== i && dist <= 3.5).sort((a, b) => a[1] - b[1]).slice(0, 2);
    for (const [j] of perto) {
      if (j < i && perto.length > 1) continue;     // evita fio dobrado (o outro poste já ligou)
      const o = morro[j];
      const nf = 2 + Math.floor(rnd(p.sem, 50 + j) * 2);
      for (let k = 0; k < nf; k++) fio([p.px, topo[1] - k * 0.04, p.pz], [o.px, o.b + Hm - 0.06 - k * 0.04, o.pz], 0.05 + k * 0.03);
    }
    // fios para as casas em volta (8 vizinhos)
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const v = tileEm(p.t.x + dx, p.t.y + dy);
      if (!ehCasa(v) || rnd(p.sem, 60 + dx * 3 + dy) > 0.75) continue;
      fio(topo, [v.x + 0.5 - dx * 0.3, chao(v, 0.5, 0.5) + 0.35, v.y + 0.5 - dy * 0.3], 0.04);
    }
    if (rnd(p.sem, 9) < 0.5) rolos.push([p.px + 0.02, p.b + Hm - 0.25, p.pz, rnd(p.sem, 7) * 3]);
    // fios atravessando o beco por cima, de laje a laje (no morro o fio vai de casa em casa, não só de poste)
    for (let k = 0; k < 2; k++) {
      const a = tileEm(p.t.x - 1, p.t.y + k), c = tileEm(p.t.x + 1, p.t.y + k);
      if (ehCasa(a) && ehCasa(c) && rnd(p.sem, 70 + k) < 0.6) fio([a.x + 0.85, chao(a, 0.85, 0.5) + 0.38 + k * 0.05, a.y + 0.5], [c.x + 0.15, chao(c, 0.15, 0.5) + 0.36 + k * 0.05, c.y + 0.5], 0.05);
    }
    if (rnd(p.sem, 5) < 0.7) {
      ninhos.push([p.px, p.b + Hm - 0.1, p.pz, rnd(p.sem, 6) * 3]);
      for (let k = 0; k < 4; k++) {
        const ang = rnd(p.sem, 20 + k) * Math.PI * 2, r = 0.1 + rnd(p.sem, 30 + k) * 0.15;
        fio(topo, [p.px + Math.cos(ang) * r, topo[1] - 0.05, p.pz + Math.sin(ang) * r], 0.1 + rnd(p.sem, 40 + k) * 0.1);
      }
    }
  }
  if (!postes.length) return null;

  // ---- monta tudo (instanciado, para ficar leve) ----
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const inst = (geo, mat, lista, sombra) => {
    if (!lista.length) return;
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((p, i) => {
      q.setFromEuler(e.set(0, p[3] || 0, 0));
      m4.compose(v.set(p[0], p[1], p[2]), q, s.set(p[4] || 1, p[5] || 1, p[6] || 1));
      m.setMatrixAt(i, m4);
    });
    m.castShadow = sombra; m.receiveShadow = true;
    m.frustumCulled = false;   // (instanciado: senão some quando o canto 0,0 do mapa sai da tela)
    grupo.add(m);
  };
  if (!g3.mat.poste) {
    g3.mat.poste = new THREE.MeshStandardMaterial({ color: '#8e8a82', roughness: 0.9 });
    g3.mat.ninho = new THREE.MeshStandardMaterial({ color: '#1b1b1b', roughness: 0.7 });
    g3.mat.trafo = new THREE.MeshStandardMaterial({ color: '#6f7a80', roughness: 0.5, metalness: 0.4 });
    g3.mat.lampadaRua = new THREE.MeshStandardMaterial({ color: '#fff2c0', emissive: '#ffc970', emissiveIntensity: 0 });
    g3.mat.fio = new THREE.LineBasicMaterial({ color: '#1a1a1a', transparent: true, opacity: 0.9 });
    // (27/12, mapa real) de longe os fios da cidade inteira viravam faixas pretas no horizonte: cada fio some devagar
    // com a distância até a câmera (uFioLonge = onde já sumiu, em unidades do mundo)
    g3.fioUniforms = { uFioLonge: { value: 14 } };
    g3.mat.fio.onBeforeCompile = sh => {
      sh.uniforms.uFioLonge = g3.fioUniforms.uFioLonge;
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying float vDistFio;\nvoid main() {')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vDistFio = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vDistFio;\nuniform float uFioLonge;\nvoid main() {')
        .replace('#include <output_fragment>', '#include <output_fragment>\n  gl_FragColor.a *= 1.0 - smoothstep(uFioLonge * 0.45, uFioLonge, vDistFio);')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.a *= 1.0 - smoothstep(uFioLonge * 0.45, uFioLonge, vDistFio);');
    };
    (g3.lampadas = g3.lampadas || new Set()).add(g3.mat.lampadaRua);
  }
  inst(new THREE.CylinderGeometry(0.011, 0.017, H, 5).translate(0, H / 2, 0), g3.mat.poste, postes, true);
  inst(new THREE.BoxGeometry(0.018, 0.018, 0.2), g3.mat.poste, travessas, true);
  inst(new THREE.SphereGeometry(0.045, 6, 4).scale(1, 0.7, 1), g3.mat.ninho, ninhos, true);
  inst(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 8), g3.mat.trafo, trafos, true);
  inst(new THREE.TorusGeometry(0.04, 0.008, 4, 10), g3.mat.ninho, rolos, false);   // rolo de cabo (em pé, encostado no poste)
  // braço: sobe inclinado e depois sai quase reto (olha para +x); na ponta, a cúpula com a lâmpada
  const braco = juntarGeo3d([[new THREE.CylinderGeometry(0.005, 0.005, 0.1, 4), 0.03, 0.04, 0, 0, 0, -0.85], [new THREE.CylinderGeometry(0.005, 0.005, 0.14, 4), 0.13, 0.085, 0, 0, 0, Math.PI / 2 - 0.12]]);
  inst(braco, g3.mat.poste, lampadas, true);
  inst(new THREE.BoxGeometry(0.06, 0.016, 0.03).translate(0.21, 0.085, 0), g3.mat.lampadaRua, lampadas, false);
  if (fios.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(fios, 3));
    grupo.add(new THREE.LineSegments(geo, g3.mat.fio));
  }
  // árvores das calçadas: copa redonda (amendoeira, mangueira) ou palmeira
  g3.obstaculosCalcada = [...postes.map(p => [p[0], p[2]]), ...arvoresRua.map(a => [a.x, a.z])];   // os camelôs não ficam em cima
  const comuns = arvoresRua.filter(a => !a.palmeira), palmeiras = arvoresRua.filter(a => a.palmeira);
  if (!g3.mat.copaRua) {
    g3.mat.troncoRua = new THREE.MeshStandardMaterial({ color: '#5b3b22', roughness: 0.9 });
    g3.mat.copaRua = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true });
    g3.mat.palmaRua = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  }
  inst(new THREE.CylinderGeometry(0.022, 0.032, 0.26, 5).translate(0, 0.13, 0), g3.mat.troncoRua, comuns.map(a => [a.x, a.y, a.z, 0, a.s, a.s, a.s]), true);
  if (comuns.length) {
    // (sessão 23, ciclo 7) AMENDOEIRA ("sete-copas", a árvore de calçada mais carioca): copa em andares achatados que se
    // sobrepõem, folhas que amarelam e ficam vermelhas antes de cair (catálogo: CEFET-RJ, Bahiana). 65% amendoeira, o resto
    // copa redonda (mangueira, figueira). 3 peças por árvore, instanciadas.
    const copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.17, 1), g3.mat.copaRua, comuns.length * 3);
    const e3 = new THREE.Euler();
    const tons = ['#2f6128', '#3e7a33', '#4b8a3c', '#356c2d', '#2c5427'], cor = new THREE.Color();
    const tonsAmendoeira = ['#3f7a30', '#4a8535', '#5a8a35', '#3a6e2c'], outono = ['#8f5634', '#9a6438', '#83492e'];   // folha velha avermelhada, apagada (não laranja de brinquedo)
    comuns.forEach((a, i) => {
      const amendoeira = rnd(a.sem, 61) < 0.65;
      const vermelha = amendoeira && rnd(a.sem, 62) < 0.08;
      for (let j = 0; j < 3; j++) {
        if (amendoeira) {
          // andares: largo e achatado embaixo, menor em cima, cada um um pouco deslocado
          // (revisão) andares mais grossos, desencontrados e um pouco inclinados: antes eram discos finos centrados
          // (pareciam pilha de pratos / hambúrguer)
          const esc = a.s * (1.3 - j * 0.28) * (0.85 + rnd(a.sem, 69 + j) * 0.3), sj = j ? 1 : 0.5;
          e3.set((rnd(a.sem, 74 + j) - 0.5) * 0.35, rnd(a.sem, 75 + j) * 3, (rnd(a.sem, 76 + j) - 0.5) * 0.35);
          m4.compose(v.set(a.x + (rnd(a.sem, 63 + j) - 0.5) * 0.22 * a.s * sj, a.y + (0.25 + j * 0.095) * a.s, a.z + (rnd(a.sem, 66 + j) - 0.5) * 0.22 * a.s * sj), q.setFromEuler(e3), s.set(esc * (0.8 + rnd(a.sem, 72 + j) * 0.35), esc * 0.48, esc));
          copa.setColorAt(i * 3 + j, cor.set(vermelha && j < 2 ? outono[(a.sem + j) % outono.length] : tonsAmendoeira[(a.sem + j) % tonsAmendoeira.length]));
        } else {
          const esc = a.s * [1, 0.75, 0.6][j];
          m4.compose(v.set(a.x + [-0.03, 0.06, -0.05][j] * a.s, a.y + [0.3, 0.38, 0.36][j] * a.s, a.z + [0.03, -0.05, -0.06][j] * a.s), q.setFromEuler(e3.set(0, rnd(a.sem, 77 + j) * 3, 0)), s.set(esc, esc * 0.8, esc));
          copa.setColorAt(i * 3 + j, cor.set(tons[(a.sem + j) % tons.length]));
        }
        copa.setMatrixAt(i * 3 + j, m4);
      }
    });
    copa.castShadow = true; copa.receiveShadow = true; copa.frustumCulled = false;
    grupo.add(copa);
  }
  inst(new THREE.CylinderGeometry(0.012, 0.02, 0.5, 5).translate(0, 0.25, 0), g3.mat.troncoRua, palmeiras.map(a => [a.x, a.y, a.z, 0, a.s, a.s, a.s]), true);
  // copa da palmeira em arco (geoCopaPalmeira3d), no topo do tronco
  inst(geoCopaPalmeira3d().clone().translate(0, 0.5, 0), g3.mat.palmaRua, palmeiras.map(a => [a.x, a.y, a.z, a.sem, a.s, a.s, a.s]), true);
  return grupo;
}

// ---------- Mapa de calor em 3D (v0.8): chão pintado + prédios coloridos, como as "info views" do Cities ----------
function atualizarCalor3d() {
  const chave = ui.mapaCalor ? ui.mapaCalor + '|' + versaoCalculo : '';
  if (chave !== g3.calorChave) {
    g3.calorChave = chave;
    if (g3.calorChao) { g3.cena.remove(g3.calorChao); g3.calorChao.geometry.dispose(); g3.calorChao = null; }
    if (chave) g3.calorChao = montarChaoDoCalor3d();
  }
  // prédios: troca o material pelo da cor (e devolve o original quando desliga)
  for (const [k, item] of g3.obras) {
    if (item.grupo.userData.calor === chave) continue;
    item.grupo.userData.calor = chave;
    const [x, y] = k.split(',').map(Number);
    const t = tileEm(x, y);
    const v = chave && t ? valorDoCalor(t) : null;
    const mat = v === null ? (chave ? materialDoCalor3d(null) : null) : materialDoCalor3d(v);
    item.grupo.traverse(m => {
      if (!m.isMesh) return;
      if (!m.userData.matOriginal) m.userData.matOriginal = m.material;
      m.material = mat || m.userData.matOriginal;
    });
  }
}

// Material de uma cor do calor (null = cinza claro: construção que não entra neste mapa)
function materialDoCalor3d(v) {
  const cor = v === null ? '#cfcac0' : corDoCalor(v);
  g3.matCalor = g3.matCalor || {};
  return g3.matCalor[cor] || (g3.matCalor[cor] = new THREE.MeshLambertMaterial({ color: cor }));
}

function montarChaoDoCalor3d() {
  const pos = [], cor = [];
  const c = new THREE.Color();
  for (const t of estado.tiles) {
    const v = valorDoCalor(t);
    if (v === null) continue;
    c.set(corDoCalor(v));
    const k = cantos3d(t), e = 0.035;
    const P = [[t.x, k[0], t.y], [t.x + 1, k[1], t.y], [t.x + 1, k[2], t.y + 1], [t.x, k[3], t.y + 1]];
    for (const i of [0, 3, 2, 0, 2, 1]) { pos.push(P[i][0], P[i][1] * ALT + e, P[i][2]); cor.push(c.r, c.g, c.b); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  if (!g3.mat.calorChao) g3.mat.calorChao = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const m = new THREE.Mesh(geo, g3.mat.calorChao);
  m.renderOrder = 2;
  g3.cena.add(m);
  return m;
}

// o verde repetido = as Kombis "cabritinho" do Complexo da Penha, brancas e verdes (referencias/bairros/complexo-penha-1.jpg)
const CORES_KOMBI = ['#2f7fb8', '#c62828', '#e0a83a', '#4fae50', '#8fb7c9', '#efece4', '#4fae50', '#4fae50'];
// ---------- Veículos 3D (v0.8.2): carro, Kombi, ônibus e caminhão com rodas, vidros e faróis ----------
// Cada veículo é uma lista de peças (corpo, vidro, pneus, faróis...). Cada peça vira uma malha instanciada,
// e todas as peças de um veículo recebem a mesma posição. "cor: true" = a peça pega a cor do veículo.
function juntarGeo3d(partes) {
  const pos = [], nor = [], uv = [];
  let comUv = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  for (const [geo, x, y, z, rx = 0, ry = 0, rz = 0] of partes) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(m.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s));
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    if (g.attributes.uv) uv.push(...g.attributes.uv.array); else comUv = false;
    g.dispose();
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (comUv) r.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));   // (revisão) para textura nas peças juntas
  return r;
}

function modelosVeiculos3d() {
  if (g3.veiculos) return g3.veiculos;
  // ônibus amarelo com faixa de janelas (as linhas municipais do subúrbio)
  texturaCanvas('onibus', 64, 32, (g, w, h) => { g.fillStyle = '#f2c94c'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c3e50'; g.fillRect(2, 6, w - 4, 10); g.fillStyle = '#c0392b'; g.fillRect(0, 22, w, 3); });
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const pneu = new THREE.CylinderGeometry(0.02, 0.02, 0.016, 10), pneuG = new THREE.CylinderGeometry(0.028, 0.028, 0.02, 10);
  const rodas = (xs, z, p, r) => xs.flatMap(x => [[p, x, r, z, Math.PI / 2], [p, x, r, -z, Math.PI / 2]]);
  // a "estufa" do carro (vidros inclinados na frente e atrás), vista de lado é um trapézio
  const forma = new THREE.Shape();
  forma.moveTo(-0.055, 0); forma.lineTo(0.05, 0); forma.lineTo(0.026, 0.038); forma.lineTo(-0.044, 0.038); forma.closePath();
  const estufa = new THREE.ExtrudeGeometry(forma, { depth: 0.084, bevelEnabled: false }).translate(0, 0, -0.042);
  const M = {
    corpo: new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.25 }),
    vidro: new THREE.MeshStandardMaterial({ color: '#1b2833', roughness: 0.12, metalness: 0.6 }),
    pneu: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.9 }),
    farol: new THREE.MeshBasicMaterial({ color: '#fff3c4' }),
    lanterna: new THREE.MeshBasicMaterial({ color: '#b5161c' }),
    branco: new THREE.MeshStandardMaterial({ color: '#efece4', roughness: 0.45 }),
    onibus: new THREE.MeshStandardMaterial({ map: g3.tex.onibus, roughness: 0.5 }),
    bau: new THREE.MeshStandardMaterial({ color: '#f1efe9', roughness: 0.6 }),
  };
  const farois = (x, y, z, w) => juntarGeo3d([[B(0.006, 0.012, w), x, y, z], [B(0.006, 0.012, w), x, y, -z]]);
  g3.veiculos = {
    carro: [
      { geo: juntarGeo3d([[B(0.21, 0.042, 0.096), 0, 0.042, 0], [B(0.078, 0.008, 0.082), -0.012, 0.104, 0]]), mat: M.corpo, cor: true },
      { geo: juntarGeo3d([[estufa, -0.012, 0.063, 0]]), mat: M.vidro },
      { geo: juntarGeo3d(rodas([-0.064, 0.064], 0.046, pneu, 0.02)), mat: M.pneu },
      { geo: farois(0.105, 0.048, 0.03, 0.022), mat: M.farol },
      { geo: farois(-0.105, 0.05, 0.032, 0.02), mat: M.lanterna },
    ],
    // a Kombi: saia colorida embaixo, branca em cima, faixa de janelas e a frente reta
    kombi: [
      { geo: juntarGeo3d([[B(0.2, 0.05, 0.098), 0, 0.046, 0], [B(0.05, 0.022, 0.099), 0.0765, 0.082, 0], [B(0.05, 0.01, 0.0985), 0.0765, 0.1125, 0]]), mat: M.corpo, cor: true },   // (a cara da Kombi também é pintada)
      { geo: juntarGeo3d([[B(0.2, 0.046, 0.098), 0, 0.094, 0], [B(0.188, 0.012, 0.09), 0, 0.123, 0]]), mat: M.branco },
      { geo: juntarGeo3d([[B(0.204, 0.024, 0.1), -0.004, 0.097, 0]]), mat: M.vidro },
      { geo: juntarGeo3d(rodas([-0.062, 0.062], 0.046, pneu, 0.02)), mat: M.pneu },
      { geo: farois(0.101, 0.052, 0.034, 0.018), mat: M.farol },
    ],
    onibus: [
      { geo: juntarGeo3d([[B(0.42, 0.12, 0.12), 0, 0.09, 0]]), mat: M.onibus },
      { geo: juntarGeo3d([[B(0.006, 0.05, 0.106), 0.211, 0.11, 0]]), mat: M.vidro },
      { geo: juntarGeo3d(rodas([-0.14, 0.14], 0.058, pneuG, 0.028)), mat: M.pneu },
      { geo: farois(0.212, 0.05, 0.042, 0.02), mat: M.farol },
    ],
    caminhao: [
      { geo: juntarGeo3d([[B(0.09, 0.1, 0.112), 0.125, 0.075, 0]]), mat: M.corpo, cor: true },
      { geo: juntarGeo3d([[B(0.006, 0.04, 0.1), 0.171, 0.1, 0]]), mat: M.vidro },
      { geo: juntarGeo3d([[B(0.25, 0.13, 0.12), -0.048, 0.095, 0]]), mat: M.bau },
      { geo: juntarGeo3d(rodas([-0.13, -0.03, 0.12], 0.058, pneuG, 0.028)), mat: M.pneu },
      { geo: farois(0.171, 0.05, 0.04, 0.018), mat: M.farol },
    ],
  };
  return g3.veiculos;
}

// Malhas instanciadas de um modelo (uma por peça). n = quantos veículos cabem.
function instanciasDoVeiculo3d(modelo, n, grupo, dinamico) {
  return modelo.map(p => {
    const m = new THREE.InstancedMesh(p.geo, p.mat, n);
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; // (instanciado: o three.js não sabe onde estão as cópias)
    if (dinamico) m.count = 0;
    m.userData.cor = !!p.cor;
    grupo.add(m);
    return m;
  });
}
function colocarVeiculo3d(partes, i, m4, cor) {
  for (const m of partes) {
    m.setMatrixAt(i, m4);
    if (m.userData.cor && cor) m.setColorAt(i, cor);
  }
}
function fecharVeiculos3d(partes, n) {
  for (const m of partes) {
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

// ---------- Vida no subúrbio (v0.8.2) ----------
// Montado junto com o terreno: carros e Kombis estacionados no meio-fio, vizinho na cadeira de praia na calçada
// (como em Irajá no fim de tarde), mesa de plástico com gente na porta do bar e lugares de pelada na rua
// (as crianças e a bola andam em atualizarTransito3d).
function montarVidaDoSuburbio3d() {
  const grupo = new THREE.Group();
  const estacionados = { carro: [], kombi: [] };
  const cadeiras = [], sentados = [], mesas = [];
  g3.peladas = [];
  const chao = (q, fx, fy) => alturaNoPonto3d(q, fx, fy) * ALT;
  const ehRua = q => q && q.tipo === 'rua' && !q.trilho && !q.ponte;
  const cores = ['#c62828', '#f2c94c', '#1e5bb8', '#f1efe9', '#2e7d32', '#6d4c41', '#9e9e9e', '#222222'];
  for (const t of [...estado.tiles, ...arredores]) {
    if (!ehRua(t) || t.area === 'favela') continue;
    const f = formaDaRua(t);
    if (f.forma !== 'reta') continue;
    const sem = Math.abs(t.x * 7331 + t.y * 1777) + 3;
    const [dx, dy] = f.eixo === 'x' ? [1, 0] : [0, 1];
    const [nx, ny] = f.eixo === 'x' ? [0, 1] : [1, 0];   // o lado da rua sem poste (o poste fica do outro lado)
    // carro ou Kombi estacionado colado no meio-fio
    if (rnd(sem, 1) < (t.fundo ? 0.25 : 0.42)) {
      const x = t.x + 0.5 + nx * 0.33 - dx * 0.12, z = t.y + 0.5 + ny * 0.33 - dy * 0.12;
      const kombi = rnd(sem, 2) < 0.25;
      (kombi ? estacionados.kombi : estacionados.carro).push({ x, y: chao(t, x - t.x, z - t.y) + 0.012, z, giro: (f.eixo === 'x' ? 0 : -Math.PI / 2) + (rnd(sem, 3) < 0.5 ? Math.PI : 0),
        cor: kombi ? CORES_KOMBI[Math.floor(rnd(sem, 4) * CORES_KOMBI.length)] : cores[Math.floor(rnd(sem, 4) * cores.length)] });
    }
    if (t.fundo) continue;
    // pelada no meio da rua (as ruas do bairro, longe da avenida)
    if (rnd(sem, 5) < 0.05 && t.x !== M - 1 && t.y !== M - 1) g3.peladas.push({ x: t.x + 0.5, y: chao(t, 0.5, 0.5), z: t.y + 0.5, eixo: f.eixo, sem });
  }
  for (const t of estado.tiles) {
    const o = t.obra;
    if (!o || !areaLiberada(t)) continue;
    // vizinho na cadeira de praia, na calçada em frente de casa
    if (o.tipo === 'casa' && noSuburbio(t) && o.moradores && rnd(o.var, 31) < 0.3) {
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const v = tileEm(t.x + dx, t.y + dy);
        if (!ehRua(v)) continue;
        const x = t.x + 0.5 + dx * 0.58 + (dy ? (rnd(o.var, 32) - 0.5) * 0.4 : 0), z = t.y + 0.5 + dy * 0.58 + (dx ? (rnd(o.var, 32) - 0.5) * 0.4 : 0);
        const giro = Math.atan2(dx, dy) + Math.PI;           // de costas para a casa, olhando a rua
        const y = chao(v, x - v.x, z - v.y);
        cadeiras.push({ x, y, z, giro, cor: ['#e53935', '#1e88e5', '#fdd835', '#43a047'][o.var % 4] });
        sentados.push({ x: x - Math.sin(giro) * 0.008, y, z: z - Math.cos(giro) * 0.008, giro, cor: cores[Math.floor(rnd(o.var, 33) * cores.length)] });
        break;
      }
    }
    // mesa de plástico com freguês na porta do bar, da lanchonete e da birosca
    const boteco = ehBotecoDeEsquina3d(t);   // (boteco de esquina: mesas nas DUAS calçadas, 3 de cada lado)
    if ((['birosca', 'lanchonete', 'bebidas', 'padaria'].includes(o.tipo) && t.acesso) || boteco) {
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const v = tileEm(t.x + dx, t.y + dy);
        if (!ehRua(v)) continue;
        for (let k = 0; k < (boteco ? 3 : 2); k++) {
          const lado = boteco ? (k - 1) * 0.3 : (k - 0.5) * 0.36;
          const x = t.x + 0.5 + dx * 0.6 + (dy ? lado : 0), z = t.y + 0.5 + dy * 0.6 + (dx ? lado : 0);
          const y = chao(v, x - v.x, z - v.y);
          mesas.push({ x, y, z, cor: k ? '#f2c94c' : '#d32f2f' });
          for (const s of [-1, 1]) {
            const giro = Math.atan2(dy, dx) + (s > 0 ? 0 : Math.PI);
            sentados.push({ x: x + (dy ? 0 : s * 0.05) * (dx || 1), y, z: z + (dx ? 0 : s * 0.05) * (dy || 1), giro, cor: cores[Math.floor(rnd(o.var + k, 34 + s) * cores.length)] });
          }
        }
        if (!boteco) break;   // o boteco põe mesa nas duas ruas da esquina
      }
    }
  }
  // (dez/2026, fotos do calçadão de Madureira e da Rua Dias da Cruz) RUA DE COMÉRCIO: quanto mais lojas juntas, mais camelô e
  // mais gente comprando. Cada loja tem 3 vagas na beira da calçada; poste e árvore de rua ficam livres.
  const camelos = { tenda: [], guarda: [], carroca: [], arara: [], canga: [], cestos: [] }, fregueses = [];
  const CORES_LONA = { tenda: ['#1f4fa3', '#1f4fa3', '#2b7bd6', '#17387a', '#c62828', '#1f8a70'], guarda: ['#2b7bd6', '#f2c417', '#d8332a', '#1f8a70', '#e86aa6'], carroca: ['#f2c417', '#f2c417', '#d8332a'] };
  const temLoja = q => q && q.obra && (ehComercio(q.obra.tipo) || ['supermercado', 'shopping', 'estacao', 'largo'].includes(q.obra.tipo));
  const vagasTomadas = new Set();
  for (const t of estado.tiles) {
    const o = t.obra;
    if (!noSuburbio(t) || !temLoja(t)) continue;
    let juntas = 0;
    for (let a = -2; a <= 2; a++) { if (a && temLoja(tileEm(t.x + a, t.y))) juntas++; if (a && temLoja(tileEm(t.x, t.y + a))) juntas++; }
    const chance = Math.min(0.85, 0.3 + juntas * 0.15);
    for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const v = tileEm(t.x + dx, t.y + dy);
      if (!ehRua(v)) continue;
      const naCalcada = (lado, fora) => { const x = t.x + 0.5 + dx * fora + (dy ? lado : 0), z = t.y + 0.5 + dy * fora + (dx ? lado : 0), q = fora > 0.5 ? v : t; return { x, y: chao(q, x - q.x, z - q.y), z }; };
      for (let k = 0; k < 3; k++) {
        if (rnd(o.var, 90 + k) > chance) continue;
        const p = naCalcada((k - 1) * 0.31, 0.575);
        if ((g3.obstaculosCalcada || []).some(([ox, oz]) => Math.hypot(ox - p.x, oz - p.z) < 0.17)) continue;
        const r = rnd(o.var, 94 + k), tipo = r < 0.5 ? 'tenda' : r < 0.66 ? 'guarda' : r < 0.74 ? 'carroca' : r < 0.84 ? 'arara' : r < 0.92 ? 'canga' : 'cestos';
        const lonas = CORES_LONA[tipo];
        camelos[tipo].push({ ...p, giro: Math.atan2(dx, dy) + (rnd(o.var, 98 + k) < 0.6 ? Math.PI : 0), cor: lonas ? lonas[Math.floor(rnd(o.var, 102 + k) * lonas.length)] : '#ffffff' });
        vagasTomadas.add(`${t.x},${t.y},${k}`);
      }
      const n = Math.round(chance * 7 * (0.5 + rnd(o.var, 106)));
      for (let k = 0; k < n; k++) fregueses.push({ ...naCalcada((rnd(o.var, 110 + k) - 0.5) * 0.9, 0.44 + rnd(o.var, 120 + k) * 0.05 + (rnd(o.var, 125 + k) < 0.3 ? 0.22 : 0)), giro: rnd(o.var, 130 + k) * 6.28, sem: o.var * 13 + k });
      break;
    }
  }
  // (sessão 23, fotos de Inhaúma e Valqueire) FRADES na calçada: balizadores de concreto pintados de amarelo e preto (ou
  // cinza) que impedem carro de subir na calçada — nas esquinas e na frente de comércio, posto e galpão
  const frades = [];
  for (const t of estado.tiles) {
    if (!ehRua(t) || t.area === 'favela') continue;
    const f = formaDaRua(t);
    const sem = Math.abs(t.x * 4513 + t.y * 2203) + 9;
    if (f.forma === 'cruz' && rnd(sem, 1) < 0.35) {
      // fileira curta num dos cantos do cruzamento
      const cx = rnd(sem, 2) < 0.5 ? 0.1 : 0.9, cz = rnd(sem, 3) < 0.5 ? 0.1 : 0.9, porX = rnd(sem, 4) < 0.5;
      for (let k = 0; k < 4; k++) {
        const x = t.x + (porX ? 0.25 + k * 0.17 : cx), z = t.y + (porX ? cz : 0.25 + k * 0.17);
        frades.push({ x, y: chao(t, x - t.x, z - t.y), z, cor: rnd(sem, 5) < 0.7 ? (k % 2 ? '#1d1d1d' : '#e3bf2c') : '#a9a59c' });
      }
    }
  }
  for (const t of estado.tiles) {
    const o = t.obra;
    if (!o || !noSuburbio(t) || !(['posto', 'galpao', 'fabrica', 'supermercado', 'farmacia', 'lanchonete'].includes(o.tipo) || ehComercio(o.tipo))) continue;
    for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const v = tileEm(t.x + dx, t.y + dy);
      if (!ehRua(v)) continue;
      for (let k = 0; k < 5; k++) {
        const lado = (k - 2) * 0.18;
        if (vagasTomadas.has(`${t.x},${t.y},${Math.round(lado / 0.31) + 1}`)) continue;
        const x = t.x + 0.5 + dx * 0.62 + (dy ? lado : 0), z = t.y + 0.5 + dy * 0.62 + (dx ? lado : 0);
        frades.push({ x, y: chao(v, x - v.x, z - v.y), z, cor: k % 2 ? '#1d1d1d' : '#e3bf2c' });
      }
      break;
    }
  }
  // (sessão 23, ciclo 2) VIDA NOS BECOS DA FAVELA — referências no catálogo (foto 11, Favelagrafia, Censo 2022 do IBGE):
  // morador na cadeira de plástico na porta, vira-lata caramelo deitado no patamar, moto parada (no beco só passa moto e
  // gente a pé) e saco de lixo na entrada do beco (a coleta não sobe: o lixo desce até a rua)
  const caes = [], motos = [], lixo = [];
  for (const t of estado.tiles) {
    const o = t.obra;
    if (!o || o.tipo !== 'escadaria' || t.area !== 'favela' || !areaLiberada(t)) continue;
    const sem = t.x * 977 + t.y * 131 + 17;
    const hM = chao(t, 0.5, 0.5) + 0.01;                       // em cima do patamar do meio
    const lados = ladosDaEscada(t);
    // um canto do patamar onde não passa o caminho (para ninguém ficar no meio da escada)
    const livre = [[1, 1], [1, -1], [-1, 1], [-1, -1]].sort((a, b) => rnd(sem, a[0] * 3 + b[1]) - 0.5)[0];
    const [cx, cz] = [t.x + 0.5 + livre[0] * 0.1, t.y + 0.5 + livre[1] * 0.1];
    const r = rnd(sem, 1);
    if (r < 0.3) {
      const giro = Math.atan2(-livre[0], -livre[1]);           // olhando o movimento do beco
      cadeiras.push({ x: cx, y: hM, z: cz, giro, cor: ['#e53935', '#f5f5f5', '#1e88e5', '#fdd835'][Math.floor(rnd(sem, 2) * 4)] });
      sentados.push({ x: cx - Math.sin(giro) * 0.008, y: hM, z: cz - Math.cos(giro) * 0.008, giro, cor: cores[Math.floor(rnd(sem, 3) * cores.length)] });
    } else if (r < 0.42) caes.push({ x: cx, y: hM, z: cz, giro: rnd(sem, 4) * 6.28, cor: rnd(sem, 5) < 0.7 ? '#c08a4a' : rnd(sem, 6) < 0.5 ? '#3b3330' : '#e8dcc8' });
    // na entrada do beco (escadaria encostada na rua): moto parada e o monte de saco de lixo na calçada
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const v = tileEm(t.x + dx, t.y + dy);
      if (!ehRua(v)) continue;
      if (rnd(sem, 7) < 0.45) {
        const mx = v.x + 0.5 - dx * 0.39 + (dy ? 0.28 : 0), mz = v.y + 0.5 - dy * 0.39 + (dx ? 0.28 : 0);
        motos.push({ x: mx, y: chao(v, mx - v.x, mz - v.y), z: mz, giro: dx ? Math.PI / 2 : 0,
          cor: ['#c62828', '#1d1d1d', '#1e5bb8', '#e0e0e0', '#2e7d32'][Math.floor(rnd(sem, 8) * 5)] });
      }
      if (rnd(sem, 9) < 0.55) {
        const bx = v.x + 0.5 - dx * 0.4 + (dy ? -0.3 : 0), bz = v.y + 0.5 - dy * 0.4 + (dx ? -0.3 : 0), by = chao(v, bx - v.x, bz - v.y);
        for (let k = 0; k < 3 + Math.floor(rnd(sem, 10) * 4); k++) lixo.push({ x: bx + (rnd(sem, 11 + k) - 0.5) * 0.12, y: by, z: bz + (rnd(sem, 21 + k) - 0.5) * 0.12, giro: rnd(sem, 31 + k) * 6,
          cor: rnd(sem, 41 + k) < 0.65 ? '#1f1f1f' : rnd(sem, 51 + k) < 0.5 ? '#2b4a7a' : '#d9d4c8' });
      }
      break;
    }
  }

  // monta tudo instanciado (leve)
  const mv = modelosVeiculos3d();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), eixoY = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  for (const tipo of ['carro', 'kombi']) {
    const lista = estacionados[tipo];
    if (!lista.length) continue;
    const partes = instanciasDoVeiculo3d(mv[tipo], lista.length, grupo, false);
    lista.forEach((a, i) => colocarVeiculo3d(partes, i, m4.compose(v.set(a.x, a.y, a.z), q.setFromAxisAngle(eixoY, a.giro), s), c.set(a.cor)));
    fecharVeiculos3d(partes, lista.length);
  }
  const inst = (geo, mat, lista, cor) => {
    if (!lista.length) return null;
    const m = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((a, i) => {
      m.setMatrixAt(i, m4.compose(v.set(a.x, a.y, a.z), q.setFromAxisAngle(eixoY, a.giro || 0), s));
      if (cor) m.setColorAt(i, c.set(a.cor));
    });
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    grupo.add(m);
    return m;
  };
  const matCorInst = new THREE.MeshStandardMaterial({ roughness: 0.8 });
  // cadeira de praia: assento inclinado + encosto
  const cadeira = juntarGeo3d([[new THREE.BoxGeometry(0.05, 0.006, 0.045), 0, 0.022, 0, 0.25], [new THREE.BoxGeometry(0.05, 0.05, 0.006), 0, 0.045, -0.026, -0.35]]);
  inst(cadeira, matCorInst, cadeiras, true);
  // gente sentada: tronco + pernas para a frente + cabeça
  const sentado = juntarGeo3d([[new THREE.BoxGeometry(0.028, 0.04, 0.022), 0, 0.05, -0.008], [new THREE.BoxGeometry(0.026, 0.012, 0.04), 0, 0.03, 0.012], [new THREE.BoxGeometry(0.02, 0.02, 0.02), 0, 0.08, -0.008]]);
  inst(sentado, new THREE.MeshStandardMaterial({ roughness: 0.85 }), sentados, true);
  // mesa de bar de plástico (vermelha ou amarela)
  const mesa = juntarGeo3d([[new THREE.BoxGeometry(0.07, 0.006, 0.07), 0, 0.045, 0], [new THREE.BoxGeometry(0.008, 0.045, 0.008), 0, 0.022, 0]]);
  inst(mesa, matCorInst, mesas, true);
  inst(new THREE.CylinderGeometry(0.009, 0.011, 0.05, 6).translate(0, 0.025, 0), matCorInst, frades, true);
  // camelôs, araras, cangas e cestos (geometrias em comercio3d.js): uma cópia por vaga; a lona leva a cor da cópia
  const rua = [];
  const soDeDia = m => { if (m) rua.push(m); return m; };
  const gc = g3.geosCamelo || (g3.geosCamelo = geosCamelo3d());
  const matCamelo = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
  const matCamelo2 = matCamelo.clone();   // separado: no three r149 o mesmo material não serve para cópias com e sem cor
  for (const tipo of ['tenda', 'guarda', 'carroca']) { soDeDia(inst(gc[tipo + 'Base'], matCamelo, camelos[tipo], false)); soDeDia(inst(gc[tipo + 'Lona'], matCamelo2, camelos[tipo], true)); }
  for (const tipo of ['arara', 'canga', 'cestos']) soDeDia(inst(gc[tipo], matCamelo, camelos[tipo], false));
  // fregueses parados olhando a mercadoria (roupa comum ou camisa de time, como a gente que anda)
  if (fregueses.length) {
    const tronco = juntarGeo3d([[new THREE.BoxGeometry(0.024, 0.03, 0.015), 0, 0.047, 0], [new THREE.BoxGeometry(0.006, 0.027, 0.008), 0.016, 0.046, 0, 0, 0, 0.12], [new THREE.BoxGeometry(0.006, 0.027, 0.008), -0.016, 0.046, 0, 0, 0, -0.12]]);
    tronco.setAttribute('aCamisa', new THREE.InstancedBufferAttribute(new Float32Array(fregueses.length), 1));
    const corpos = soDeDia(inst(tronco, matCamisas3d(), fregueses, false)), cor = new THREE.Color();
    fregueses.forEach((a, i) => { vestir3d(corpos, i, a.sem, cores, cor); a.cor = ['#f0c9a4', '#c68a5c', '#8d5a3a', '#5f3c28'][Math.floor(rnd(a.sem, 7) * 4)]; });
    soDeDia(inst(geoPeleDaGente3d(), matCamelo2, fregueses, true));
  }
  // vira-lata caramelo deitado: corpo, cabeça, rabo
  const cao = juntarGeo3d([[new THREE.BoxGeometry(0.06, 0.022, 0.026), 0, 0.011, 0], [new THREE.BoxGeometry(0.024, 0.022, 0.022), 0.038, 0.02, 0.004], [new THREE.BoxGeometry(0.03, 0.006, 0.006), -0.044, 0.008, 0.01, 0, 0.5]]);
  inst(cao, matCorInst, caes, true);
  // moto parada: tanque/banco colorido + 2 rodas + guidão
  const motoP = juntarGeo3d([[new THREE.BoxGeometry(0.08, 0.025, 0.022), 0, 0.04, 0], [new THREE.CylinderGeometry(0.02, 0.02, 0.008, 8), 0.04, 0.02, 0, Math.PI / 2], [new THREE.CylinderGeometry(0.02, 0.02, 0.008, 8), -0.04, 0.02, 0, Math.PI / 2], [new THREE.BoxGeometry(0.006, 0.006, 0.05), 0.035, 0.065, 0]]);
  inst(motoP, matCorInst, motos, true);
  // saco de lixo amarrado (preto, azul ou de ráfia)
  const saco = juntarGeo3d([[new THREE.IcosahedronGeometry(0.022, 0), 0, 0.02, 0], [new THREE.BoxGeometry(0.008, 0.012, 0.008), 0, 0.044, 0]]);
  inst(saco, new THREE.MeshStandardMaterial({ roughness: 0.45 }), lixo, true);
  g3.grupoGente = grupo.children.filter(m => m.geometry === cadeira || m.geometry === sentado || m.geometry === mesa).concat(rua);
  return grupo;
}
