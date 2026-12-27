// =============================================================
// VIAS-RIO3D.JS — as ruas do MAPA REAL desenhadas pela linha de verdade (OpenStreetMap)
// =============================================================
// (27/12, dono: "o maior problema agora é a limitação das ruas. Só temos escadarias ou ruas. O RJ tem avenidas,
// linhas do BRT exclusivas, curvas melhores, becos...") Antes cada quadrado de rua era um pedaço de asfalto do tamanho
// do lote, então a rua torta virava escadinha e toda via tinha a mesma cara. Agora:
//  - o JOGO continua em quadrados (construir, demolir, acesso, trânsito: nada muda no núcleo);
//  - o DESENHO do asfalto segue a linha real (MAPA_RIO.vias, feita por ferramentas/mapa-rio/gerar_mapa.py), com curva
//    suave e a largura do tipo de via; o resto do quadrado de rua vira calçada.
// Tipos (c): 'rua' (mão dupla com faixa amarela tracejada, ou mão única sem faixa), 'av' (avenida: faixa dupla amarela,
// faixas brancas), 'avdupla' (avenida de pista dupla com canteiro no meio), 'brt' (corredor do BRT: pista exclusiva
// de concreto no meio, separadores e as pistas dos carros dos lados — foto vicente-1/vicente-3 em referencias/bairros).
// Cruzamentos: as linhas pintadas e o meio-fio param perto do ponto de cruzamento (j), e nas avenidas há faixa de pedestre.
// Só desenho: tudo num punhado de malhas (2 materiais), montado junto com o terreno.

const LARGURA_VIA3D = { rua: 0.72, av: 0.9, avdupla: 1.5, brt: 1.9 };

function viasDoMapaReal3d() {
  return MAPA_REAL && typeof MAPA_RIO !== 'undefined' && MAPA_RIO.vias && MAPA_RIO.vias.length ? MAPA_RIO.vias : null;
}
// quadrado de rua ORIGINAL do mapa real: o asfalto dele vem das vias (o quadrado só mostra a calçada)
function ruaDesenhadaPeloMapa3d(t) {
  return !!viasDoMapaReal3d() && t.tipo === 'rua' && !t.ponte && !(typeof ehRuaNova === 'function' && ehRuaNova(t));
}

// asfalto liso (sem faixa pintada: a faixa é desenhada por cima, como geometria), repetido pelo mundo
function texturaAsfaltoVia3d() {
  return texturaCanvas('asfaltoVia', 256, 256, (g, w, h) => {
    const r = sorte3(31);
    g.fillStyle = '#4d4c49'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 58 + r() * 38; g.fillStyle = `rgb(${v},${v},${v - 2})`; g.fillRect(r() * w, r() * h, 1, 1); }
    for (let i = 0; i < 7; i++) { g.fillStyle = r() < 0.6 ? 'rgba(25,25,25,0.28)' : 'rgba(125,122,115,0.2)'; g.fillRect(r() * w, r() * h, 16 + r() * 40, 10 + r() * 24); } // remendos
    for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(15,15,15,0.15)'; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 6, 2 + r() * 3, r() * 3, 0, Math.PI * 2); g.fill(); } // óleo
    for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(30,30,28,0.35)'; g.lineWidth = 1; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); } // rachaduras
  });
}

function montarViasReais3d() {
  const vias = viasDoMapaReal3d();
  if (!vias) return null;
  const chao = (x, z) => {
    const q = quadradoEm(Math.floor(x), Math.floor(z));
    if (!q) return 0;
    if (q.ponte) return 0;
    return alturaNoPonto3d(q, x - q.x, z - q.y) * ALT;
  };
  // asfalto (com textura) e pintura/meio-fio/canteiro (cor por vértice)
  const A = { pos: [], uv: [], cor: [] }, P = { pos: [], cor: [] };
  const cor = new THREE.Color();
  const quadA = (a, b, c, d, cc) => {
    for (const p of [a, b, c, a, c, d]) { A.pos.push(p[0], p[1], p[2]); A.uv.push(p[0] * 0.5, p[2] * 0.5); A.cor.push(cc.r, cc.g, cc.b); }
  };
  const quadP = (a, b, c, d, cc) => {
    for (const p of [a, b, c, a, c, d]) { P.pos.push(p[0], p[1], p[2]); P.cor.push(cc.r, cc.g, cc.b); }
  };
  const ASFALTO = new THREE.Color(1, 1, 1), CONCRETO = new THREE.Color('#7f7a70');
  const AMARELO = new THREE.Color('#d8c25a'), BRANCO = new THREE.Color('#e4e0d4'), MEIOFIO = new THREE.Color('#bdb6a6');
  const CANTEIRO = new THREE.Color('#5f7040'), SEPARADOR = new THREE.Color('#a59e8e');

  for (const v of vias) {
    // linha da via, mais densa (para seguir o morro), com a distância ao longo dela (s)
    const bruto = [];
    for (let i = 0; i < v.p.length; i += 2) bruto.push([v.p[i] / 20, v.p[i + 1] / 20]);
    if (bruto.length < 2) continue;
    const pts = [], ehJ = [];
    const jset = new Set(v.j || []);
    for (let i = 0; i < bruto.length - 1; i++) {
      const [x0, z0] = bruto[i], [x1, z1] = bruto[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.35));
      for (let k = 0; k < n; k++) { pts.push([x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n]); ehJ.push(k === 0 && jset.has(i)); }
    }
    pts.push(bruto[bruto.length - 1]); ehJ.push(jset.has(bruto.length - 1));
    const N = pts.length;
    const s = [0];
    for (let i = 1; i < N; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const sJ = s.filter((_, i) => ehJ[i]);
    const longeDoCruzamento = (si, d) => sJ.every(q => Math.abs(q - si) > d);
    // normal (para o lado) em cada ponto, com a quina limitada
    const nor = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1];
      const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
      return [-tz, tx];
    });
    const y = pts.map(p => chao(p[0], p[1]));
    // faixa entre os deslocamentos o0 e o1 (para o lado), da altura dy, só onde mostrar(sMeio) deixa
    const faixa = (o0, o1, dy, cc, ehAsfalto, mostrar) => {
      for (let i = 0; i < N - 1; i++) {
        if (mostrar && !mostrar((s[i] + s[i + 1]) / 2)) continue;
        const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], [nx0, nz0] = nor[i], [nx1, nz1] = nor[i + 1];
        const a = [x0 + nx0 * o0, y[i] + dy, z0 + nz0 * o0], b = [x1 + nx1 * o0, y[i + 1] + dy, z1 + nz1 * o0];
        const c = [x1 + nx1 * o1, y[i + 1] + dy, z1 + nz1 * o1], d = [x0 + nx0 * o1, y[i] + dy, z0 + nz0 * o1];
        (ehAsfalto ? quadA : quadP)(a, b, c, d, cc);
      }
    };
    const W = LARGURA_VIA3D[v.c] || 0.72, m = W / 2;
    const tracejado = (comp, vao, folga) => si => longeDoCruzamento(si, folga) && (si % (comp + vao)) < comp;
    const corrido = folga => si => longeDoCruzamento(si, folga);
    // 1) asfalto da via inteira
    faixa(-m, m, 0.014, ASFALTO, true);
    // 2) meio-fio dos dois lados (some no cruzamento, onde a outra rua entra)
    faixa(-m - 0.035, -m, 0.02, MEIOFIO, false, corrido(m * 0.6 + 0.25));
    faixa(m, m + 0.035, 0.02, MEIOFIO, false, corrido(m * 0.6 + 0.25));
    const folga = m + 0.15;
    if (v.c === 'rua') {
      if (!v.o) faixa(-0.012, 0.012, 0.018, AMARELO, false, tracejado(0.22, 0.26, folga));
    } else if (v.c === 'av') {
      if (!v.o) { faixa(-0.03, -0.012, 0.018, AMARELO, false, corrido(folga)); faixa(0.012, 0.03, 0.018, AMARELO, false, corrido(folga)); }
      for (const o of v.o ? [-m / 3, m / 3] : [-m / 2, m / 2]) faixa(o - 0.01, o + 0.01, 0.018, BRANCO, false, tracejado(0.2, 0.3, folga));
    } else if (v.c === 'avdupla') {
      // canteiro central: meio-fio + grama (um pouco mais alto)
      faixa(-0.09, 0.09, 0.03, SEPARADOR, false, corrido(folga));
      faixa(-0.065, 0.065, 0.034, CANTEIRO, false, corrido(folga));
      for (const o of [-0.45, 0.45]) faixa(o - 0.01, o + 0.01, 0.018, BRANCO, false, tracejado(0.2, 0.3, folga));
    } else if (v.c === 'brt') {
      // corredor: carro | separador | BRT (concreto) | BRT | separador | carro
      faixa(-0.42, 0.42, 0.016, CONCRETO, false);
      for (const o of [-0.46, 0.46]) faixa(o - 0.05, o + 0.05, 0.03, SEPARADOR, false, corrido(folga));
      faixa(-0.01, 0.01, 0.019, BRANCO, false, tracejado(0.25, 0.25, folga));
      for (const o of [-0.71, 0.71]) faixa(o - 0.01, o + 0.01, 0.018, BRANCO, false, tracejado(0.2, 0.3, folga));
    }
    // 3) faixa de pedestre: nas avenidas e no BRT, um pouco antes de cada cruzamento
    if (v.c !== 'rua') {
      for (const sj of sJ) for (const lado of [-1, 1]) {
        const s0 = sj + lado * (folga + 0.05), s1 = s0 + lado * 0.16;
        const lo = Math.min(s0, s1), hi = Math.max(s0, s1);
        if (lo < 0 || hi > s[N - 1]) continue;
        // listras ao longo da via, lado a lado na largura
        for (let o = -m + 0.05; o < m - 0.05; o += 0.1) faixa(o, o + 0.05, 0.019, BRANCO, false, si => si >= lo && si <= hi);
      }
    }
  }

  const grupo = new THREE.Group();
  if (A.pos.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(A.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(A.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(A.cor, 3));
    g.computeVertexNormals();
    if (!g3.mat.asfaltoVia) g3.mat.asfaltoVia = new THREE.MeshStandardMaterial({ map: texturaAsfaltoVia3d(), vertexColors: true, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
    const malha = new THREE.Mesh(g, g3.mat.asfaltoVia);
    malha.receiveShadow = true;
    grupo.add(malha);
  }
  if (P.pos.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(P.cor, 3));
    g.computeVertexNormals();
    if (!g3.mat.pinturaVia) g3.mat.pinturaVia = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide });
    const malha = new THREE.Mesh(g, g3.mat.pinturaVia);
    malha.receiveShadow = true;
    grupo.add(malha);
  }
  return grupo;
}
