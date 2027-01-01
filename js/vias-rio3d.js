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

// (01/01, dono: "vias muito slop") largura DESENHADA de cada via, em quadrados de 40 m. Antes a rua tinha 0,72 (29 m
// de asfalto + 13 m de calçada = uma rua de bairro do tamanho da Av. Brasil). Rua de subúrbio do Rio: ~8-10 m de asfalto.
// No jogo fica um pouco mais larga que a real (para os carros e a leitura de longe), mas longe do "avenidão" de antes.
// O núcleo (quais quadrados viram rua) continua com LARGURA_DA_CLASSE (vias.js): isto aqui é só desenho.
const LARGURA_VIA3D = { rua: 0.46, av: 0.72, avdupla: 1.3, brt: 1.9 };
// distância do meio da via até o meio da faixa de cada sentido (carros e setas)
const MAO_VIA3D = { rua: 0.1, av: 0.17, avdupla: 0.36, brt: 0.71 };
// largura da calçada de cada lado
function calcadaDaVia3d(c) { return c === 'rua' ? 0.1 : 0.15; }

// todas as vias desenhadas pela linha: as reais do mapa (com as trocas de tipo do jogador) e as que o jogador fez
// (núcleo: js/vias.js, todasAsVias)
function viasDoMapaReal3d() {
  if (typeof todasAsVias === 'function') return todasAsVias();
  return MAPA_REAL && typeof MAPA_RIO !== 'undefined' && MAPA_RIO.vias && MAPA_RIO.vias.length ? MAPA_RIO.vias : null;
}
// quadrado de rua desenhado pela linha (rua original do mapa real, ou rua de uma via do jogador): o asfalto vem das
// vias (o quadrado só mostra a calçada/canteiro)
function ruaDesenhadaPeloMapa3d(t) {
  if (!viasDoMapaReal3d() || t.tipo !== 'rua' || t.ponte) return false;
  if (!(typeof ehRuaNova === 'function' && ehRuaNova(t))) return true;
  return typeof quadradosDasViasDoJogador === 'function' && quadradosDasViasDoJogador().has(t);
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

// o ponto (x, z) cai num quadrado que é rua? (fora do mapa jogável: sim, é cidade de enfeite)
function quadradoEhRua3d(x, z) {
  const q = quadradoEm(Math.floor(x), Math.floor(z));
  if (!q) return true;
  if (q.fundo) return true;
  return q.tipo === 'rua' || !!q.ponte || q.tipo === 'canal' || q.tipo === 'trilho';
}

// Cruzamentos entre as vias (o "nó" do Cities): devolve, para cada via, as distâncias s (ao longo dela) onde há
// cruzamento, e a lista de nós { x, z, r } para tapar o miolo com asfalto. Conta:
//  - dois trechos que se cruzam (X ou +), mesmo sem ponto em comum no desenho;
//  - a ponta de uma via encostando no meio de outra (T);
// e não conta quando uma das duas está no alto ou no túnel (viaduto passa por cima sem cruzar).
function cruzamentosDasVias3d(vias) {
  const CEL = 1.5, celulas = new Map(), linhas = [];
  vias.forEach((v, iv) => {
    const l = [], s = [0];
    for (let i = 0; i < v.p.length; i += 2) l.push([v.p[i] / 20, v.p[i + 1] / 20]);
    for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
    const L = s[s.length - 1];
    const meia = (LARGURA_VIA3D[v.c] || 0.72) / 2;
    linhas.push({ v, l, s, L, meia });
    for (let i = 0; i + 1 < l.length; i++) {
      const x0 = Math.min(l[i][0], l[i + 1][0]), x1 = Math.max(l[i][0], l[i + 1][0]), z0 = Math.min(l[i][1], l[i + 1][1]), z1 = Math.max(l[i][1], l[i + 1][1]);
      for (let cx = Math.floor((x0 - 1) / CEL); cx <= Math.floor((x1 + 1) / CEL); cx++) for (let cz = Math.floor((z0 - 1) / CEL); cz <= Math.floor((z1 + 1) / CEL); cz++) {
        const k = cx + ',' + cz;
        if (!celulas.has(k)) celulas.set(k, []);
        celulas.get(k).push([iv, i]);
      }
    }
  });
  const altura = (o, s) => o.v.e && typeof elevacaoNaVia === 'function' ? elevacaoNaVia(o.v, s, o.L) : 0;
  const juncoes = new Map(), nos = [];
  const marcar = (o, sv) => { if (!juncoes.has(o.v)) juncoes.set(o.v, []); const l = juncoes.get(o.v); if (l.every(q => Math.abs(q - sv) > 0.15)) l.push(sv); };
  const novoNo = (x, z, r) => {
    for (const n of nos) if (Math.hypot(n.x - x, n.z - z) < Math.max(n.r, r) * 0.9) { n.r = Math.max(n.r, r); return; }
    nos.push({ x, z, r });
  };
  const vistos = new Set(), cands = [], ligadas = new Map();
  for (const lista of celulas.values()) {
    for (let a = 0; a < lista.length; a++) for (let b = a + 1; b < lista.length; b++) {
      const [ia, sa] = lista[a], [ib, sb] = lista[b];
      if (ia === ib) continue;
      const chave = ia < ib ? ia + ':' + sa + ':' + ib + ':' + sb : ib + ':' + sb + ':' + ia + ':' + sa;
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      const A = linhas[ia], B = linhas[ib];
      const [p, q] = [A.l[sa], A.l[sa + 1]], [r, t] = [B.l[sb], B.l[sb + 1]];
      // 1) os dois trechos se cruzam
      const dax = q[0] - p[0], daz = q[1] - p[1], dbx = t[0] - r[0], dbz = t[1] - r[1];
      const den = dax * dbz - daz * dbx;
      let hit = null;
      if (Math.abs(den) > 1e-9) {
        const u = ((r[0] - p[0]) * dbz - (r[1] - p[1]) * dbx) / den, w = ((r[0] - p[0]) * daz - (r[1] - p[1]) * dax) / den;
        if (u >= -0.001 && u <= 1.001 && w >= -0.001 && w <= 1.001) hit = [u, w];
      }
      // 2) a ponta de uma encosta na outra (T): a ponta fica a menos de meia largura + folga da linha da outra
      const pontas = [];
      if (!hit) {
        const perto = (px, pz, a0, a1) => {
          const lx = a1[0] - a0[0], lz = a1[1] - a0[1], L2 = lx * lx + lz * lz || 1e-9;
          const u = Math.max(0, Math.min(1, ((px - a0[0]) * lx + (pz - a0[1]) * lz) / L2));
          return [Math.hypot(px - a0[0] - lx * u, pz - a0[1] - lz * u), u];
        };
        if (sa === 0 || sa + 2 === A.l.length) for (const [ponta, u0] of sa === 0 && sa + 2 === A.l.length ? [[p, 0], [q, 1]] : sa === 0 ? [[p, 0]] : [[q, 1]]) {
          const [d, w] = perto(ponta[0], ponta[1], r, t);
          if (d < B.meia + 0.25) pontas.push([u0, w]);
        }
        if (sb === 0 || sb + 2 === B.l.length) for (const [ponta, w0] of sb === 0 && sb + 2 === B.l.length ? [[r, 0], [t, 1]] : sb === 0 ? [[r, 0]] : [[t, 1]]) {
          const [d, u] = perto(ponta[0], ponta[1], p, q);
          if (d < A.meia + 0.25) pontas.push([u, w0]);
        }
      }
      for (const [u, w] of hit ? [hit] : pontas) {
        const sA = A.s[sa] + u * (A.s[sa + 1] - A.s[sa]), sB = B.s[sb] + w * (B.s[sb + 1] - B.s[sb]);
        if (Math.abs(altura(A, sA) - altura(B, sB)) > 0.2 || Math.abs(altura(A, sA)) > 0.15) continue;
        // ponta com ponta = talvez só a mesma rua continuando (o mapa corta as ruas em pedaços): decide depois
        const pontaA = sA < 0.05 || sA > A.L - 0.05, pontaB = sB < 0.05 || sB > B.L - 0.05;
        cands.push({ A, B, sA, sB, x: p[0] + dax * u, z: p[1] + daz * u, cont: pontaA && pontaB });
        if (pontaA) { if (!ligadas.has(A.v)) ligadas.set(A.v, [false, false]); ligadas.get(A.v)[sA < 0.05 ? 0 : 1] = true; }
        if (pontaB) { if (!ligadas.has(B.v)) ligadas.set(B.v, [false, false]); ligadas.get(B.v)[sB < 0.05 ? 0 : 1] = true; }
      }
    }
  }
  // junta os candidatos do mesmo lugar: é cruzamento se alguém cruza/encosta pelo meio, ou se 3+ vias se encontram ali
  const grupos = [];
  for (const c of cands) {
    let g = grupos.find(g => Math.hypot(g.x - c.x, g.z - c.z) < 0.35);
    if (!g) grupos.push(g = { x: c.x, z: c.z, lista: [] });
    g.lista.push(c);
  }
  for (const g of grupos) {
    const vs = new Set();
    for (const c of g.lista) { vs.add(c.A); vs.add(c.B); }
    if (g.lista.every(c => c.cont) && vs.size < 3) {
      // duas vias que continuam uma na outra: se mudam muito de direção, é esquina (arredonda o miolo); senão nada
      continue;
    }
    let r = 0;
    for (const c of g.lista) { marcar(c.A, c.sA); marcar(c.B, c.sB); r = Math.max(r, c.A.meia, c.B.meia); }
    novoNo(g.x, g.z, r + 0.02);
  }
  return { juncoes, nosJ: nos, ligadas };
}

// normal (para o lado) de cada ponto de uma linha
function nor_(pts) {
  const N = pts.length;
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1];
    const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
    return [-tz, tx];
  });
}
// pilares, laterais do tabuleiro e guarda-corpo do viaduto; a boca de concreto do túnel
function estruturaDaElevada3d(v, pts, nor, y, elev, s, quad) {
  const N = pts.length, W = (LARGURA_VIA3D[v.c] || 0.9) / 2 + 0.05;
  const CONC = new THREE.Color('#9a958a'), CONC2 = new THREE.Color('#7d786e'), BOCA = new THREE.Color('#5d5952');
  const chaoAqui = (x, z) => { const q = quadradoEm(Math.floor(x), Math.floor(z)); return q ? alturaNoPonto3d(q, x - q.x, z - q.y) * ALT : 0; };
  if (v.e > 0) {
    for (let i = 0; i < N - 1; i++) {
      if (elev[i] < 0.08 && elev[i + 1] < 0.08) continue;
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], [a0, b0] = nor[i], [a1, b1] = nor[i + 1];
      for (const l of [-1, 1]) {
        const p0 = [x0 + a0 * W * l, z0 + b0 * W * l], p1 = [x1 + a1 * W * l, z1 + b1 * W * l];
        // lateral do tabuleiro (viga) e o guarda-corpo (mureta New Jersey)
        quad([p0[0], y[i] - 0.09, p0[1]], [p1[0], y[i + 1] - 0.09, p1[1]], [p1[0], y[i + 1] + 0.06, p1[1]], [p0[0], y[i] + 0.06, p0[1]], CONC);
        const q0 = [x0 + a0 * (W - 0.04) * l, z0 + b0 * (W - 0.04) * l], q1 = [x1 + a1 * (W - 0.04) * l, z1 + b1 * (W - 0.04) * l];
        quad([q0[0], y[i] + 0.06, q0[1]], [q1[0], y[i + 1] + 0.06, q1[1]], [p1[0], y[i + 1] + 0.06, p1[1]], [p0[0], y[i] + 0.06, p0[1]], CONC2);
        quad([q0[0], y[i] + 0.014, q0[1]], [q1[0], y[i + 1] + 0.014, q1[1]], [q1[0], y[i + 1] + 0.06, q1[1]], [q0[0], y[i] + 0.06, q0[1]], CONC);
      }
      // a face de baixo do tabuleiro
      const e0 = [x0 + a0 * W, z0 + b0 * W], e1 = [x1 + a1 * W, z1 + b1 * W], d0 = [x0 - a0 * W, z0 - b0 * W], d1 = [x1 - a1 * W, z1 - b1 * W];
      quad([e0[0], y[i] - 0.09, e0[1]], [d0[0], y[i] - 0.09, d0[1]], [d1[0], y[i + 1] - 0.09, d1[1]], [e1[0], y[i + 1] - 0.09, e1[1]], CONC2);
    }
    // pilares no meio, a cada ~1,1 (onde o tabuleiro já está alto)
    let prox = RAMPA_VIA * 0.8;
    for (let i = 0; i < N; i++) {
      if (s[i] < prox || elev[i] < 0.35) continue;
      prox = s[i] + 1.1;
      const [x, z] = pts[i], [a, b] = nor[i], yc = chaoAqui(x, z), yt = y[i] - 0.09, r = 0.07;
      // pilar de seção quadrada (4 faces), mais largo em cima (o "T" que segura a viga)
      const cantos = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, w]) => [x + a * u + b * w, z + b * u - a * w]);
      for (let k = 0; k < 4; k++) {
        const c0 = cantos[k], c1 = cantos[(k + 1) % 4];
        quad([c0[0], yc, c0[1]], [c1[0], yc, c1[1]], [c1[0], yt, c1[1]], [c0[0], yt, c0[1]], k % 2 ? CONC : CONC2);
      }
      const t0 = [x + a * W * 0.8, z + b * W * 0.8], t1 = [x - a * W * 0.8, z - b * W * 0.8];
      quad([t0[0], yt - 0.08, t0[1]], [t1[0], yt - 0.08, t1[1]], [t1[0], yt, t1[1]], [t0[0], yt, t0[1]], CONC2);
    }
  } else if (v.e < 0) {
    // boca do túnel onde a via entra no morro (a rampa chega a −0,3)
    for (let i = 1; i < N; i++) {
      const entra = elev[i - 1] > -0.3 && elev[i] <= -0.3, sai = elev[i - 1] <= -0.3 && elev[i] > -0.3;
      if (!entra && !sai) continue;
      const [x, z] = pts[i], [a, b] = nor[i], yc = y[i], H = 0.42;
      const e = [x + a * W, z + b * W], d = [x - a * W, z - b * W];
      // moldura: dois pilares e a viga em cima, e um "buraco" escuro
      quad([e[0], yc, e[1]], [d[0], yc, d[1]], [d[0], yc + H, d[1]], [e[0], yc + H, e[1]], new THREE.Color('#141312'));
      for (const [p, l] of [[e, 1], [d, -1]]) {
        const p2 = [p[0] + a * 0.12 * l, p[1] + b * 0.12 * l];
        quad([p[0], yc, p[1]], [p2[0], yc, p2[1]], [p2[0], yc + H + 0.1, p2[1]], [p[0], yc + H + 0.1, p[1]], BOCA);
      }
      const e2 = [e[0] + a * 0.12, e[1] + b * 0.12], d2 = [d[0] - a * 0.12, d[1] - b * 0.12];
      quad([e2[0], yc + H, e2[1]], [d2[0], yc + H, d2[1]], [d2[0], yc + H + 0.16, d2[1]], [e2[0], yc + H + 0.16, e2[1]], CONC);
    }
  }
}

// a escolha de setas que o jogador fez perto deste ponto (estado.setas = [{ x, z, m }])
function setaEscolhida3d(x, z) {
  let melhor = null, dm = 0.75;
  for (const e of estado.setas || []) { const d = Math.hypot(e.x / 20 - x, e.z / 20 - z); if (d < dm) { dm = d; melhor = e.m; } }
  return melhor;
}
// seta pintada no chão: d = para onde anda, r = a direita; modo: frente, esquerda, direita, frente-direita, frente-esquerda, todas
function desenharSeta3d(quad, x, y, z, dx, dz, rx, rz, modo, cor) {
  const P = (f, l) => [x + dx * f + rx * l, y, z + dz * f + rz * l];
  const reta = (f0, l0, f1, l1, w) => {
    const ax = f1 - f0, al = l1 - l0, L = Math.hypot(ax, al) || 1, nf = -al / L * w, nl = ax / L * w;
    quad(P(f0 + nf, l0 + nl), P(f1 + nf, l1 + nl), P(f1 - nf, l1 - nl), P(f0 - nf, l0 - nl), cor);
  };
  const ponta = (f, l, df, dl) => quad(P(f + df * 0.05, l + dl * 0.05), P(f - dl * 0.028, l + df * 0.028), P(f, l), P(f + dl * 0.028, l - df * 0.028), cor);
  reta(-0.12, 0, 0, 0, 0.009);
  if (modo === 'frente' || modo === 'frente-direita' || modo === 'frente-esquerda' || modo === 'todas') { reta(0, 0, 0.05, 0, 0.009); ponta(0.05, 0, 1, 0); }
  if (modo === 'direita' || modo === 'frente-direita' || modo === 'todas') { reta(-0.01, 0, -0.01, 0.05, 0.009); ponta(-0.01, 0.05, 0, 1); }
  if (modo === 'esquerda' || modo === 'frente-esquerda' || modo === 'todas') { reta(-0.01, 0, -0.01, -0.05, 0.009); ponta(-0.01, -0.05, 0, -1); }
  if (modo === 'proibido') { reta(-0.04, -0.04, 0.04, 0.04, 0.008); reta(-0.04, 0.04, 0.04, -0.04, 0.008); }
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
  const K = { pos: [], cor: [] };   // calçada (por baixo do asfalto das outras vias)
  const quadK = (a, b, c, d, cc) => {
    for (const p of [a, b, c, a, c, d]) { K.pos.push(p[0], p[1], p[2]); K.cor.push(cc.r, cc.g, cc.b); }
  };
  const quadP = (a, b, c, d, cc) => {
    for (const p of [a, b, c, a, c, d]) { P.pos.push(p[0], p[1], p[2]); P.cor.push(cc.r, cc.g, cc.b); }
  };
  const ASFALTO = new THREE.Color(1, 1, 1), CONCRETO = new THREE.Color('#7f7a70');
  const AMARELO = new THREE.Color('#d8c25a'), BRANCO = new THREE.Color('#e4e0d4'), MEIOFIO = new THREE.Color('#bdb6a6');
  const CANTEIRO = new THREE.Color('#5f7040'), SEPARADOR = new THREE.Color('#a59e8e'), CALCADA = new THREE.Color('#9a9385');

  // (01/01, dono: "as vias ainda estão muito slop") CRUZAMENTOS DE VERDADE, como os "nós" do Cities: antes só contavam
  // os pontos j do mapa e as pontas das vias do jogador, então uma rua nova que CRUZAVA outra pelo meio deixava o meio-fio,
  // a calçada e as faixas pintadas de uma passando por cima da outra. Agora acha todo lugar onde duas vias se cruzam ou
  // onde a ponta de uma encosta na outra (no mesmo nível: viaduto passando por cima não conta).
  const { juncoes, nosJ, ligadas } = cruzamentosDasVias3d(vias);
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
    for (const sj of juncoes.get(v) || []) sJ.push(sj);
    const longeDoCruzamento = (si, d) => sJ.every(q => Math.abs(q - si) > d);
    // normal (para o lado) em cada ponto, com a quina limitada
    const nor = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1];
      const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
      return [-tz, tx];
    });
    // (ciclo 8) viaduto (e > 0) sobe em rampa e anda no alto; túnel (e < 0) desce e some dentro do morro
    const elev = pts.map((_, i) => v.e && typeof elevacaoNaVia === 'function' ? elevacaoNaVia(v, s[i], s[N - 1]) : 0);
    // rua que cruza por baixo do viaduto não é cruzamento (não abre o meio-fio nem põe seta lá em cima)
    if (v.ev) for (let k = sJ.length - 1; k >= 0; k--) if (elevacaoNaVia(v, sJ[k], s[N - 1]) > 0.3) sJ.splice(k, 1);
    const y = pts.map((p, i) => chao(p[0], p[1]) + Math.max(0, elev[i]) + Math.min(0, elev[i]) * 0.25);
    // (27/12, dono: "poder demolir e construir ruas novas") o pedaço da via só aparece onde o quadrado ainda é rua
    // (no viaduto, o meio no alto aparece sempre; no túnel, o meio dentro do morro nunca aparece)
    const aindaRua = pts.slice(0, -1).map((p, i) => {
      const el = (elev[i] + elev[i + 1]) / 2;
      if (el > 0.15) return true;
      if (el < -0.3) return false;
      return quadradoEhRua3d((p[0] + pts[i + 1][0]) / 2, (p[1] + pts[i + 1][1]) / 2);
    });
    if (v.e) estruturaDaElevada3d(v, pts, nor_(pts), y, elev, s, quadP);
    // faixa entre os deslocamentos o0 e o1 (para o lado), da altura dy, só onde mostrar(sMeio) deixa
    const faixa = (o0, o1, dy, cc, ehAsfalto, mostrar) => {
      for (let i = 0; i < N - 1; i++) {
        if (!aindaRua[i]) continue;   // o jogador demoliu esse pedaço da rua
        if (mostrar && !mostrar((s[i] + s[i + 1]) / 2)) continue;
        const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], [nx0, nz0] = nor[i], [nx1, nz1] = nor[i + 1];
        const a = [x0 + nx0 * o0, y[i] + dy, z0 + nz0 * o0], b = [x1 + nx1 * o0, y[i + 1] + dy, z1 + nz1 * o0];
        const c = [x1 + nx1 * o1, y[i + 1] + dy, z1 + nz1 * o1], d = [x0 + nx0 * o1, y[i] + dy, z0 + nz0 * o1];
        (ehAsfalto === 'calcada' ? quadK : ehAsfalto ? quadA : quadP)(a, b, c, d, cc);
      }
    };
    const W = LARGURA_VIA3D[v.c] || 0.72, m = W / 2;
    const tracejado = (comp, vao, folga) => si => longeDoCruzamento(si, folga) && (si % (comp + vao)) < comp;
    const corrido = folga => si => longeDoCruzamento(si, folga);
    // 0) calçada de cimento dos dois lados (larga na avenida), por baixo do asfalto de quem cruza
    const lc = calcadaDaVia3d(v.c);
    faixa(-m - lc, -m, 0.013, CALCADA, 'calcada');
    faixa(m, m + lc, 0.013, CALCADA, 'calcada');
    // 1) asfalto da via inteira
    faixa(-m, m, 0.014, ASFALTO, true);
    // 2) meio-fio dos dois lados (some no cruzamento, onde a outra rua entra)
    faixa(-m - 0.035, -m, 0.02, MEIOFIO, false, corrido(m * 0.6 + 0.25));
    faixa(m, m + 0.035, 0.02, MEIOFIO, false, corrido(m * 0.6 + 0.25));
    const folga = m + 0.15;
    // (01/01) rua sem saída: ponta redonda (meia-lua de asfalto, meio-fio e calçada em volta), como o "cul-de-sac" do
    // Cities, em vez do corte reto no meio da grama
    const lig = ligadas.get(v) || [false, false];
    for (const [fim, i0, i1] of [[0, 0, 1], [1, N - 1, N - 2]]) {
      if (lig[fim] || v.e || !aindaRua[fim ? N - 2 : 0]) continue;
      const [cx, cz] = pts[i0];
      if (cx < 0 || cz < 0 || cx > estado.tiles.length ** 0.5 || cz > estado.tiles.length ** 0.5) continue;   // borda do mapa
      if (sJ.some(q => Math.abs(q - s[i0]) < m + 0.3)) continue;
      let dx = cx - pts[i1][0], dz = cz - pts[i1][1];
      const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
      const ang0 = Math.atan2(dz, dx), k = 10, yc = y[i0];
      const arco = (r0, r1, dy, cc, q) => {
        for (let j = 0; j < k; j++) {
          const a0 = ang0 - Math.PI / 2 + j / k * Math.PI, a1 = ang0 - Math.PI / 2 + (j + 1) / k * Math.PI;
          const P = (a, r) => [cx + Math.cos(a) * r, yc + dy, cz + Math.sin(a) * r];
          q(P(a0, r0), P(a1, r0), P(a1, r1), P(a0, r1), cc);
        }
      };
      arco(m, m + lc, 0.013, CALCADA, quadK);
      arco(0, m, 0.014, ASFALTO, quadA);
      arco(m, m + 0.035, 0.02, MEIOFIO, quadP);
    }
    if (v.c === 'rua') {
      if (!v.o) faixa(-0.012, 0.012, 0.018, AMARELO, false, tracejado(0.22, 0.26, folga));
      else if (v.o >= 2) faixa(-0.01, 0.01, 0.018, BRANCO, false, tracejado(0.2, 0.3, folga));   // mão única de 2 faixas
    } else if (v.c === 'av') {
      if (!v.o) { faixa(-0.03, -0.012, 0.018, AMARELO, false, corrido(folga)); faixa(0.012, 0.03, 0.018, AMARELO, false, corrido(folga)); }
      for (const o of v.o ? [-m / 3, m / 3] : [-m / 2, m / 2]) faixa(o - 0.01, o + 0.01, 0.018, BRANCO, false, tracejado(0.2, 0.3, folga));
    } else if (v.c === 'avdupla') {
      // canteiro central: meio-fio + grama (um pouco mais alto)
      faixa(-0.09, 0.09, 0.03, SEPARADOR, false, corrido(folga));
      faixa(-0.065, 0.065, 0.034, CANTEIRO, false, corrido(folga));
      for (const o of [-(m + 0.09) / 2, (m + 0.09) / 2]) faixa(o - 0.01, o + 0.01, 0.018, BRANCO, false, tracejado(0.2, 0.3, folga));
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
    // 4) (ciclo 11, ideia do mod TM:PE) SETAS no asfalto antes de cada cruzamento, na faixa de quem chega.
    // Avenida: sempre (padrão = todas as direções). Rua: só onde o jogador escolheu com a ferramenta Setas.
    for (const sj of sJ) for (const lado of [-1, 1]) {
      // lado −1: quem chega andando no sentido +s (antes do cruzamento); lado +1: quem chega no sentido −s
      const sa = sj + lado * (folga + 0.3);
      if (sa < 0.2 || sa > s[N - 1] - 0.2 || !longeDoCruzamento(sa, folga + 0.2)) continue;
      let i = 0; while (i < N - 2 && s[i + 1] < sa) i++;
      if (!aindaRua[i]) continue;
      const u = (sa - s[i]) / ((s[i + 1] - s[i]) || 1);
      const px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pz = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, py = y[i] + (y[i + 1] - y[i]) * u;
      const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) || 1;
      const sent = -lado;                               // sentido de quem anda até o cruzamento
      const dx = (pts[i + 1][0] - pts[i][0]) / L * sent, dz = (pts[i + 1][1] - pts[i][1]) / L * sent;
      const rx = nor[i][0] * sent, rz = nor[i][1] * sent;   // a direita de quem anda (mão do Brasil)
      const maoV = MAO_VIA3D[v.c] || 0.1;
      const cx = px + rx * (v.o ? 0 : maoV), cz = pz + rz * (v.o ? 0 : maoV);
      if (v.o && sent < 0) continue;                    // mão única: só quem anda no sentido do desenho
      const escolha = setaEscolhida3d(cx, cz);
      if (!escolha && v.c === 'rua') continue;
      desenharSeta3d(quadP, cx, py + 0.02, cz, dx, dz, rx, rz, escolha || 'todas', BRANCO);
    }
  }

  // (01/01) o miolo de cada cruzamento: asfalto liso cobrindo a emenda das vias (sem pontas de asfalto sobrando)
  for (const n of nosJ) {
    const k = 14, y0 = chao(n.x, n.z) + 0.0145;
    for (let i = 0; i < k; i++) {
      const a0 = i / k * Math.PI * 2, a1 = (i + 1) / k * Math.PI * 2;
      const p0 = [n.x + Math.cos(a0) * n.r, n.z + Math.sin(a0) * n.r], p1 = [n.x + Math.cos(a1) * n.r, n.z + Math.sin(a1) * n.r];
      quadA([n.x, y0, n.z], [n.x, y0, n.z], [p1[0], chao(...p1) + 0.0145, p1[1]], [p0[0], chao(...p0) + 0.0145, p0[1]], ASFALTO);
    }
  }
  // (ciclo 4) a ilha das rotatórias do jogador: canteiro de grama com meio-fio, um pouco mais alto que o asfalto
  const GRAMA_ILHA = new THREE.Color('#6f8a45');
  for (const ro of (typeof estado !== 'undefined' && estado.rotatorias) || []) {
    const cx = ro.x / 20, cz = ro.z / 20, ri = ro.r / 20 - 0.36 - 0.03, n = 28, y0 = chao(cx, cz) + 0.04;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      const p0 = [cx + Math.cos(a0) * ri, cz + Math.sin(a0) * ri], p1 = [cx + Math.cos(a1) * ri, cz + Math.sin(a1) * ri];
      const q0 = [cx + Math.cos(a0) * (ri - 0.05), cz + Math.sin(a0) * (ri - 0.05)], q1 = [cx + Math.cos(a1) * (ri - 0.05), cz + Math.sin(a1) * (ri - 0.05)];
      const y = (x, z) => Math.max(y0, chao(x, z) + 0.04);
      // grama (fatia até o centro), meio-fio em cima e a lateral do meio-fio descendo até o asfalto
      quadP([cx, y0, cz], [cx, y0, cz], [q1[0], y(...q1), q1[1]], [q0[0], y(...q0), q0[1]], GRAMA_ILHA);
      quadP([q0[0], y(...q0), q0[1]], [q1[0], y(...q1), q1[1]], [p1[0], y(...p1), p1[1]], [p0[0], y(...p0), p0[1]], MEIOFIO);
      quadP([p0[0], y(...p0), p0[1]], [p1[0], y(...p1), p1[1]], [p1[0], chao(...p1) + 0.005, p1[1]], [p0[0], chao(...p0) + 0.005, p0[1]], MEIOFIO);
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
  if (K.pos.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(K.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(K.cor, 3));
    g.computeVertexNormals();
    if (!g3.mat.calcadaVia) g3.mat.calcadaVia = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, side: THREE.DoubleSide });
    const malha = new THREE.Mesh(g, g3.mat.calcadaVia);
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

// =============================================================
// BECOS FINOS (27/12, mapa real): os becos e escadarias de verdade das favelas (MAPA_RIO.becos) desenhados pela linha
// real, dentro do quadrado de escadaria (js/modelos3d.js, becoFino3d). Prova primeiro no Juramento
// (BECOS_FINOS_SO = 'Juramento'); null = em todas as favelas.
// =============================================================
const BECOS_FINOS_SO = (typeof location !== 'undefined' && /becos=0/.test(location.search)) ? '#nenhuma' : null;   // prova no Juramento aprovada (27/12): agora em todas as favelas
let becosPorTile3d = null, becosVersao3d = -1, becosEstado3d = null;
function becosFinosPorTile3d() {
  if (becosPorTile3d && becosVersao3d === (estado.versaoVias || 0) && becosEstado3d === estado) return becosPorTile3d;
  becosVersao3d = estado.versaoVias || 0; becosEstado3d = estado;
  becosPorTile3d = new Map();
  if (!MAPA_REAL || typeof MAPA_RIO === 'undefined' || !MAPA_RIO.becos) return becosPorTile3d;
  const vale = (x, y) => {
    if (!BECOS_FINOS_SO) return true;
    const f = typeof favelaRio === 'function' ? favelaRio(x, y) : null;
    return !!f && ((f.complexo || '') + ' ' + (f.nome || '')).indexOf(BECOS_FINOS_SO) >= 0;
  };
  for (const b of MAPA_RIO.becos.concat(estado.becos || [])) {
    for (let k = 2; k < b.p.length; k += 2) {
      const x0 = b.p[k - 2] / 20, z0 = b.p[k - 1] / 20, x1 = b.p[k] / 20, z1 = b.p[k + 1] / 20;
      const comp = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(comp / 0.05));
      const vistos = new Set();
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n;
        const tx = Math.floor(x), tz = Math.floor(z), chave = tx + ',' + tz;
        if (vistos.has(chave) || !vale(tx, tz)) continue;
        vistos.add(chave);
        if (!becosPorTile3d.has(chave)) becosPorTile3d.set(chave, []);
        becosPorTile3d.get(chave).push([x0 - tx, z0 - tz, x1 - tx, z1 - tz]);
      }
    }
  }
  return becosPorTile3d;
}
// os trechos de beco real que passam por este quadrado (coordenadas do quadrado), ou null
function linhaDoBeco3d(t) {
  if (!MAPA_REAL || !t || t.area !== 'favela' || !t.obra || t.obra.tipo !== 'escadaria') return null;
  return becosFinosPorTile3d().get(t.x + ',' + t.y) || null;
}

// =============================================================
// LINHA DO TREM REAL (27/12, dono: "muito slop e non sense, principalmente com a linha de trem ... criar linhas de trem
// mais reais"). Antes, no mapa real, o trilho era a pele de cada quadrado (escadinha), o muro só sabia ficar em x e o
// trem andava nas fileiras y = 25/26 do mapa inventado (passava por cima das casas!). Agora vem tudo de MAPA_RIO.trem
// (corredores do OSM: SuperVia e metrô Linha 2; n = quantas vias passam em cada ponto, 2 a 4) e MAPA_RIO.plataformas:
// leito de brita, dormentes de concreto, 2 trilhos de aço por via, muro de placas dos dois lados (abre nas passagens
// de nível e nas estações), catenária na SuperVia e as plataformas de verdade. O trem anda pelo corredor.
// =============================================================
const ENTRE_VIAS3D = 0.34, BITOLA3D = 0.13;
function tremDoMapaReal3d() {
  return MAPA_REAL && typeof MAPA_RIO !== 'undefined' && MAPA_RIO.trem && MAPA_RIO.trem.length ? MAPA_RIO.trem : null;
}
// pontos do corredor com o deslocamento lateral de cada via: [{x, z, ux, uz, n}] (ux/uz = direção, média nas quinas)
function pontosDoCorredor3d(c) {
  const p = [];
  for (let k = 0; k < c.p.length; k += 2) p.push({ x: c.p[k] / 20, z: c.p[k + 1] / 20, n: c.n ? c.n[k / 2] : 2 });
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
    const L = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    p[i].ux = (b.x - a.x) / L; p[i].uz = (b.z - a.z) / L;
  }
  return p;
}
// a linha de uma via (deslocada "off" para o lado), em pedaços de no máximo "passo"
function viaDoCorredor3d(pts, off, passo) {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    const L = Math.hypot(b.x - a.x, b.z - a.z), k = Math.max(1, Math.ceil(L / passo));
    for (let j = 0; j < k; j++) {
      const f = j / k;
      const ux = a.ux + (b.ux - a.ux) * f, uz = a.uz + (b.uz - a.uz) * f, n = Math.hypot(ux, uz) || 1;
      const o = typeof off === 'function' ? off(a.n + (b.n - a.n) * f) : off;
      out.push({ x: a.x + (b.x - a.x) * f - (uz / n) * o, z: a.z + (b.z - a.z) * f + (ux / n) * o, ux: ux / n, uz: uz / n, nv: a.n + (b.n - a.n) * f });
    }
  }
  const u = pts[pts.length - 1];
  const o = typeof off === 'function' ? off(u.n) : off;
  out.push({ x: u.x - u.uz * o, z: u.z + u.ux * o, ux: u.ux, uz: u.uz, nv: u.n });
  return out;
}
// deslocamento da via i (de n) a partir do eixo do corredor
const offDaVia3d = (i) => (n) => (i - (Math.round(n) - 1) / 2) * ENTRE_VIAS3D;

function montarTremReal3d() {
  const trens = tremDoMapaReal3d();
  if (!trens) return null;
  const chao = (x, z) => {
    const q = quadradoEm(Math.floor(x), Math.floor(z));
    if (!q || q.ponte) return 0;
    return alturaNoPonto3d(q, x - q.x, z - q.y) * ALT;
  };
  const C = { pos: [], cor: [] }, M = { pos: [], uv: [], nor: [] };
  const cor = new THREE.Color();
  const tri = (A, a, b, c, cc) => { for (const p of [a, b, c]) { A.pos.push(p[0], p[1], p[2]); A.cor.push(cc.r, cc.g, cc.b); } };
  const quad = (a, b, c, d, cc) => { tri(C, a, b, c, cc); tri(C, a, c, d, cc); };
  // caixa orientada: centro (x, z), direção (ux, uz), comprimento, largura, do y0 ao y1 (sem fundo)
  const caixa = (x, z, ux, uz, comp, larg, y0, y1, cc, lados = true) => {
    const ax = ux * comp / 2, az = uz * comp / 2, bx = -uz * larg / 2, bz = ux * larg / 2;
    const P = [[x - ax - bx, z - az - bz], [x + ax - bx, z + az - bz], [x + ax + bx, z + az + bz], [x - ax + bx, z - az + bz]];
    const t = P.map(([px, pz]) => [px, y1, pz]), b = P.map(([px, pz]) => [px, y0, pz]);
    quad(t[0], t[3], t[2], t[1], cc);
    if (!lados) return;
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(b[i], b[j], t[j], t[i], cc); }
  };
  const BRITA = new THREE.Color('#6f6a61'), BRITA2 = new THREE.Color('#7b756a'), DORMENTE = new THREE.Color('#a9a69d');
  const ACO = new THREE.Color('#6c6a68'), POSTE = new THREE.Color('#7d8186'), PLATAF = new THREE.Color('#a8a397');
  const AMARELO = new THREE.Color('#d9b836'), BORDA = new THREE.Color('#8d877a');
  const fios = [];
  const ehRua = (x, z) => { const q = quadradoEm(Math.floor(x), Math.floor(z)); return !!(q && q.tipo === 'rua'); };
  const naEstacao = (x, z) => {
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const q = quadradoEm(Math.floor(x) + dx, Math.floor(z) + dz);
      if (q && q.obra && (q.obra.tipo === 'estacao' || q.obra.tipo === 'metro')) return true;
    }
    return false;
  };
  const perto = (x, z, lista, r) => lista.some(p => Math.abs(p[0] - x) < r && Math.abs(p[1] - z) < r && Math.hypot(p[0] - x, p[1] - z) < r);
  // plataformas de verdade: perto delas o muro abre
  const plats = (MAPA_RIO.plataformas || []).map(pl => { const p = []; for (let k = 0; k < pl.length; k += 2) p.push([pl[k] / 20, pl[k + 1] / 20]); return p; });
  const pontosPlat = [];
  for (const p of plats) for (const q of p) pontosPlat.push(q);
  for (const c of trens) {
    const pts = pontosDoCorredor3d(c);
    if (pts.length < 2) continue;
    // 1) o leito de brita (largura conforme o número de vias)
    const leito = viaDoCorredor3d(pts, 0, 0.25);
    for (let i = 0; i + 1 < leito.length; i++) {
      const a = leito[i], b = leito[i + 1];
      const la = ((Math.round(a.nv) - 1) * ENTRE_VIAS3D + 0.42) / 2, lb = ((Math.round(b.nv) - 1) * ENTRE_VIAS3D + 0.42) / 2;
      const ya = chao(a.x, a.z) + 0.028, yb = chao(b.x, b.z) + 0.028;
      if (ehRua(a.x, a.z) && ehRua(b.x, b.z)) continue;   // na passagem de nível a rua passa por cima da brita
      const cc = (i % 7) < 3 ? BRITA : BRITA2;
      quad([a.x - a.uz * la, ya, a.z + a.ux * la], [a.x + a.uz * la, ya, a.z - a.ux * la], [b.x + b.uz * lb, yb, b.z - b.ux * lb], [b.x - b.uz * lb, yb, b.z + b.ux * lb], cc);
      // talude do leito (some na grama)
      for (const s of [1, -1]) quad([a.x - s * a.uz * la, ya, a.z + s * a.ux * la], [a.x - s * a.uz * (la + 0.06), ya - 0.03, a.z + s * a.ux * (la + 0.06)],
        [b.x - s * b.uz * (lb + 0.06), yb - 0.03, b.z + s * b.ux * (lb + 0.06)], [b.x - s * b.uz * lb, yb, b.z + s * b.ux * lb], BRITA);
    }
    // 2) cada via: dormentes e os 2 trilhos
    const nMax = Math.max(...pts.map(p => Math.round(p.n)));
    for (let v = 0; v < nMax; v++) {
      const linha = viaDoCorredor3d(pts, offDaVia3d(v), 0.11);
      for (let i = 0; i + 1 < linha.length; i++) {
        const a = linha[i], b = linha[i + 1];
        if (v >= Math.round(a.nv) || v >= Math.round(b.nv)) continue;
        const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, y = chao(mx, mz) + 0.028;
        const rua = ehRua(mx, mz);
        if (!rua) caixa(mx, mz, a.uz, -a.ux, 0.24, 0.035, y, y + 0.012, DORMENTE, false);
        const comp = Math.hypot(b.x - a.x, b.z - a.z) + 0.004;
        for (const s of [-1, 1]) {
          const ox = -a.uz * s * BITOLA3D / 2, oz = a.ux * s * BITOLA3D / 2;
          caixa(mx + ox, mz + oz, a.ux, a.uz, comp, 0.012, rua ? y - 0.02 : y + 0.012, y + (rua ? 0.002 : 0.03), ACO);
        }
      }
    }
    // 3) o muro de placas dos dois lados (pichado, igual ao do mapa inventado) e 4) a catenária (só a SuperVia)
    const lado = s => n => s * (((Math.round(n) - 1) * ENTRE_VIAS3D) / 2 + 0.36);
    for (const s of [-1, 1]) {
      const m = viaDoCorredor3d(pts, lado(s), 0.2);
      for (let i = 0; i + 1 < m.length; i++) {
        const a = m[i], b = m[i + 1], mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
        const q = quadradoEm(Math.floor(mx), Math.floor(mz));
        if (!q || q.tipo === 'rua' || q.tipo === 'canal' || q.ponte || (q.obra && q.obra.tipo !== 'arvore') || naEstacao(mx, mz) || perto(mx, mz, pontosPlat, 0.5)) continue;
        const y = chao(mx, mz), comp = Math.hypot(b.x - a.x, b.z - a.z) + 0.01, alt = 0.32;
        // placa de concreto com textura: frente e verso (normal para os dois lados), topo
        const ux = (b.x - a.x) / comp, uz = (b.z - a.z) / comp, bx = -uz * 0.025, bz = ux * 0.025;
        const u0 = (i * 0.2) / 1.2, u1 = u0 + comp / 1.2;
        for (const sg of [1, -1]) {
          const P = [[a.x + sg * bx, y, a.z + sg * bz], [b.x + sg * bx, y, b.z + sg * bz], [b.x + sg * bx, y + alt, b.z + sg * bz], [a.x + sg * bx, y + alt, a.z + sg * bz]];
          const ord = sg > 0 ? [0, 1, 2, 0, 2, 3] : [1, 0, 3, 1, 3, 2];
          const U = [[u0, 0], [u1, 0], [u1, 1], [u0, 1]];
          for (const k of ord) { M.pos.push(...P[k]); M.uv.push(...U[k]); M.nor.push(sg * -uz, 0, sg * ux); }
        }
        caixa(mx, mz, ux, uz, comp, 0.05, y + alt - 0.005, y + alt + 0.005, BORDA, false);
      }
    }
    if (!c.m) {
      const portico = viaDoCorredor3d(pts, 0, 1.3);
      let ant = null;
      for (const p of portico) {
        if (ehRua(p.x, p.z) || naEstacao(p.x, p.z)) { ant = null; continue; }
        const n = Math.round(p.nv), meio = ((n - 1) * ENTRE_VIAS3D) / 2 + 0.24, y = chao(p.x, p.z), hV = 0.55;
        for (const s of [-1, 1]) caixa(p.x - p.uz * s * meio, p.z + p.ux * s * meio, p.ux, p.uz, 0.03, 0.03, y, y + hV, POSTE);
        caixa(p.x, p.z, -p.uz, p.ux, meio * 2 + 0.04, 0.025, y + hV - 0.025, y + hV, POSTE);
        if (ant) for (let v = 0; v < n; v++) {
          const o = (v - (n - 1) / 2) * ENTRE_VIAS3D, ao = (v - (Math.round(ant.nv) - 1) / 2) * ENTRE_VIAS3D;
          if (v >= Math.round(ant.nv)) continue;
          fios.push(ant.x - ant.uz * ao, y + 0.46, ant.z + ant.ux * ao, p.x - p.uz * o, y + 0.46, p.z + p.ux * o);
          fios.push(ant.x - ant.uz * ao, y + hV - 0.04, ant.z + ant.ux * ao, (ant.x + p.x) / 2 - ((ant.uz + p.uz) / 2) * o, y + hV - 0.08, (ant.z + p.z) / 2 + ((ant.ux + p.ux) / 2) * o);
          fios.push((ant.x + p.x) / 2 - ((ant.uz + p.uz) / 2) * o, y + hV - 0.08, (ant.z + p.z) / 2 + ((ant.ux + p.ux) / 2) * o, p.x - p.uz * o, y + hV - 0.04, p.z + p.ux * o);
        }
        ant = p;
      }
    }
  }
  // 5) plataformas (polígono do OSM, levantado 0,1, borda amarela de segurança)
  for (const p of plats) {
    if (p.length < 3) continue;
    let cx = 0, cz = 0;
    for (const q of p) { cx += q[0]; cz += q[1]; }
    cx /= p.length; cz /= p.length;
    const y = chao(cx, cz) + 0.1;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      tri(C, [cx, y, cz], [b[0], y, b[1]], [a[0], y, a[1]], PLATAF);
      quad([a[0], y - 0.1, a[1]], [b[0], y - 0.1, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], BORDA);
      // faixa amarela de segurança na beira
      const ix = (cx - a[0]), iz = (cz - a[1]), L = Math.hypot(ix, iz) || 1, jx = (cx - b[0]), jz = (cz - b[1]), J = Math.hypot(jx, jz) || 1;
      const e = 0.04;
      tri(C, [a[0], y + 0.002, a[1]], [b[0] + jx / J * e, y + 0.002, b[1] + jz / J * e], [b[0], y + 0.002, b[1]], AMARELO);
      tri(C, [a[0], y + 0.002, a[1]], [a[0] + ix / L * e, y + 0.002, a[1] + iz / L * e], [b[0] + jx / J * e, y + 0.002, b[1] + jz / J * e], AMARELO);
    }
  }
  const g = new THREE.Group();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(C.pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(C.cor, 3));
  geo.computeVertexNormals();
  if (!g3.mat.tremReal) g3.mat.tremReal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, g3.mat.tremReal);
  m.receiveShadow = true; m.castShadow = true;
  g.add(m);
  if (M.pos.length) {
    const gm = new THREE.BufferGeometry();
    gm.setAttribute('position', new THREE.Float32BufferAttribute(M.pos, 3));
    gm.setAttribute('normal', new THREE.Float32BufferAttribute(M.nor, 3));
    gm.setAttribute('uv', new THREE.Float32BufferAttribute(M.uv, 2));
    if (!g3.mat.muroTrem) g3.mat.muroTrem = new THREE.MeshStandardMaterial({ map: texturaMuroTrem(), roughness: 0.95 });
    const mm = new THREE.Mesh(gm, g3.mat.muroTrem);
    mm.castShadow = true; mm.receiveShadow = true;
    g.add(mm);
  }
  if (fios.length && g3.mat.fio) {
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(fios, 3));
    g.add(new THREE.LineSegments(lg, g3.mat.fio));
  }
  return g;
}

// os trens do mapa real: em cada corredor comprido, um trem em cada sentido (na via da ponta), 6 vagões (SuperVia)
// ou 4 (metrô). Devolve os vagões como itens do trânsito (x, y, angulo).
function trensDoMapaReal(tempo, guardar) {
  const trens = tremDoMapaReal3d();
  if (!trens) return false;
  transito.vagoesReais = [];
  if (!transito.corredoresTrem) {
    transito.corredoresTrem = [];
    for (const c of trens) {
      const pts = pontosDoCorredor3d(c);
      let L = 0;
      for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      if (L < 8) continue;
      const vias = [0, Math.max(1, Math.min(...pts.map(p => Math.round(p.n)))) - 1];
      transito.corredoresTrem.push({ L, m: c.m, linhas: vias.map(v => viaDoCorredor3d(pts, offDaVia3d(v), 0.5)) });
    }
  }
  const ponto = (linha, s) => {
    let ac = 0;
    for (let i = 1; i < linha.length; i++) {
      const a = linha[i - 1], b = linha[i], d = Math.hypot(b.x - a.x, b.z - a.z);
      if (ac + d >= s) { const f = (s - ac) / (d || 1); return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, ang: Math.atan2(-(b.z - a.z), b.x - a.x) }; }
      ac += d;
    }
    return null;
  };
  transito.corredoresTrem.forEach((c, ci) => {
    const nVag = c.m ? 4 : 6, ciclo = c.L + nVag + 20;
    c.linhas.forEach((linha, li) => {
      const sentido = li === 0 ? 1 : -1;
      const andou = (tempo * 1.6 + li * ciclo * 0.5 + ci * 7.3) % ciclo;
      const cabeca = sentido > 0 ? andou - 2 : c.L + 2 - andou;
      for (let k = 0; k < nVag; k++) {
        const s = cabeca - sentido * (k * 1.0 + 0.5);
        if (s < 0.5 || s > c.L - 0.5) continue;
        const p = ponto(linha, s);
        if (!p) continue;
        const alfa = Math.max(0, Math.min(1, s / 1.5, (c.L - s) / 1.5));
        transito.vagoesReais.push([p.x, p.z]);
        guardar(Math.floor(p.x), Math.floor(p.z), { x: p.x, y: p.z, tipo: 'vagao', alfa, angulo: p.ang + (sentido < 0 ? Math.PI : 0),
          primeiro: k === 0, ultimo: k === nVag - 1, frenteDireita: true, linha: c.m ? 1 : 0 });
      }
    });
  });
  return true;
}


// =============================================================
// (27/12) CANCELAS nas passagens de nível do mapa real (as que já existiam e as que o jogador faz ao cruzar o trem):
// poste branco com a cruz de Santo André ("PARE"), a cancela listrada vermelho e branco e o pisca vermelho.
// A cancela desce quando um trem está perto (g3.cancelas, atualizada em atualizarCancelas3d).
// =============================================================
function cancelas3d() {
  if (!MAPA_REAL) return null;
  const lugares = [];
  for (const t of estado.tiles) {
    if (t.tipo !== 'rua' || !t.trilho) continue;
    // a direção da rua: os vizinhos que são rua sem trilho (senão, os vizinhos que não são trilho)
    const ruaX = [[1, 0], [-1, 0]].some(([dx, dy]) => { const q = tileEm(t.x + dx, t.y + dy); return q && q.tipo === 'rua' && !q.trilho; });
    const ruaY = [[0, 1], [0, -1]].some(([dx, dy]) => { const q = tileEm(t.x + dx, t.y + dy); return q && q.tipo === 'rua' && !q.trilho; });
    if (ruaX === ruaY) continue;               // no meio de vários trilhos: a cancela fica só na beira
    const y = alturaNoPonto3d(t, 0.5, 0.5) * ALT;
    // uma cancela de cada lado da linha, na mão de quem chega (lado direito)
    for (const s of [1, -1]) {
      const q = ruaX ? tileEm(t.x + s, t.y) : tileEm(t.x, t.y + s);
      if (!q || q.tipo !== 'rua' || q.trilho) continue;
      if (ruaX) lugares.push({ x: t.x + 0.5 + s * 0.48, z: t.y + 0.5 + s * 0.4, y, giro: s > 0 ? Math.PI / 2 : -Math.PI / 2 });
      else lugares.push({ x: t.x + 0.5 - s * 0.4, z: t.y + 0.5 + s * 0.48, y, giro: s > 0 ? 0 : Math.PI });
    }
  }
  if (!lugares.length) return null;
  const grupo = new THREE.Group();
  const branco = new THREE.MeshLambertMaterial({ color: 0xe8e4da }), vermelho = new THREE.MeshLambertMaterial({ color: 0xc62828 });
  const pisca = new THREE.MeshBasicMaterial({ color: 0x551010 });
  const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  g3.cancelas = [];
  for (const L of lugares) {
    const g = new THREE.Group();
    g.position.set(L.x, L.y, L.z); g.rotation.y = L.giro;
    const poste = new THREE.Mesh(caixa(0.025, 0.3, 0.025), branco); poste.position.y = 0.15; g.add(poste);
    // cruz de Santo André
    for (const a of [0.6, -0.6]) { const c = new THREE.Mesh(caixa(0.13, 0.022, 0.006), vermelho); c.position.set(0, 0.27, 0.016); c.rotation.z = a; g.add(c); }
    const luz = new THREE.Mesh(caixa(0.035, 0.035, 0.02), pisca); luz.position.set(0, 0.21, 0.02); g.add(luz);
    // braço da cancela: gira em volta do pé (desce para cima da rua, que fica em −x do poste neste giro)
    const braco = new THREE.Group(); braco.position.set(0, 0.08, 0);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(caixa(0.06, 0.018, 0.018), i % 2 ? branco : vermelho); b.position.x = -0.03 - i * 0.06; braco.add(b); }
    braco.rotation.z = -1.35;                    // levantada
    g.add(braco);
    const base = new THREE.Mesh(caixa(0.06, 0.06, 0.06), branco); base.position.y = 0.03; g.add(base);
    grupo.add(g);
    g3.cancelas.push({ x: L.x, z: L.z, braco, luz, abertura: 1 });
  }
  return grupo;
}

// desce a cancela quando um trem do mapa real passa perto (a partir dos vagões guardados em transito)
function atualizarCancelas3d() {
  if (!g3.cancelas || !g3.cancelas.length) return;
  const agora = performance.now(), dt = Math.min(0.2, (agora - (g3.cancelasAntes || agora)) / 1000);
  g3.cancelasAntes = agora;
  const vagoes = (transito && transito.vagoesReais) || [];
  const t = performance.now() / 1000;
  for (const c of g3.cancelas) {
    let perto = false;
    for (const v of vagoes) if (Math.abs(v[0] - c.x) < 3 && Math.abs(v[1] - c.z) < 3) { perto = true; break; }
    const alvo = perto ? 0 : 1;
    c.abertura += (alvo - c.abertura) * Math.min(1, dt * 2.5);
    c.braco.rotation.z = c.abertura * -1.35;
    if (!g3.matPiscaAceso) g3.matPiscaAceso = new THREE.MeshBasicMaterial({ color: 0xff3030 });
    if (!c.apagado) c.apagado = c.luz.material;
    c.luz.material = perto && Math.floor(t * 2) % 2 ? g3.matPiscaAceso : c.apagado;
  }
}
