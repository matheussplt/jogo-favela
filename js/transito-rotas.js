// TRANSITO-ROTAS.JS — (31/12, dono: "reproduzir fielmente a mecânica de construção de vias do Skylines")
// No mapa real os carros deixam de andar em vaivém numa rua só: as vias viram uma REDE (nós = cruzamentos e pontas,
// arestas = trechos entre eles) e cada carro, ao chegar num cruzamento, escolhe a próxima rua.
// Ele obedece:
//   - à MÃO ÚNICA (só entra numa via de mão única no sentido do desenho);
//   - às SETAS que o jogador pintou (ferramenta Setas): só em frente, só à direita, só à esquerda... "proibido passar"
//     = ele não entra no cruzamento e faz o retorno.
// Ideia (não código) do mod TM:PE (Cities: Skylines, licença MIT): "lane arrows" mudam as escolhas na hora de virar.
// Só desenho: nada aqui mexe na simulação nem no save.

// monta a rede a partir das faixas diagonais do mapa real (as que têm f.via)
function montarRedeDeRotas(faixas) {
  const lista = faixas.filter(f => f.diagonal && f.via && f.pontos.length >= 2);
  if (!lista.length) return null;
  const CEL = 0.5, chave = (x, z) => Math.floor(x / CEL) + ',' + Math.floor(z / CEL);
  // 1) pontos de cada faixa (no chão; no alto do viaduto não há cruzamento) num mapa de células
  const pontosNa = new Map();
  lista.forEach((f, fi) => f.pontos.forEach((p, k) => {
    if (Math.abs(p[2] || 0) > 0.15) return;
    const c = chave(p[0], p[1]);
    if (!pontosNa.has(c)) pontosNa.set(c, []);
    pontosNa.get(c).push([fi, k]);
  }));
  const perto = (x, z, r, cb) => {
    const i0 = Math.floor((x - r) / CEL), i1 = Math.floor((x + r) / CEL), j0 = Math.floor((z - r) / CEL), j1 = Math.floor((z + r) / CEL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = pontosNa.get(i + ',' + j); if (l) for (const e of l) cb(e); }
  };
  // 2) candidatos a nó: as pontas de cada faixa e onde duas faixas se encostam
  const cand = [];
  lista.forEach((f, fi) => {
    const a = f.pontos[0], b = f.pontos[f.pontos.length - 1];
    if (Math.abs(a[2] || 0) <= 0.15) cand.push([a[0], a[1]]);
    if (Math.abs(b[2] || 0) <= 0.15) cand.push([b[0], b[1]]);
    f.pontos.forEach((p, k) => {
      if (Math.abs(p[2] || 0) > 0.15) return;
      perto(p[0], p[1], 0.22, ([fj, kj]) => {
        if (fj <= fi) return;
        const q = lista[fj].pontos[kj];
        if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.22) cand.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
      });
    });
  });
  // 3) junta candidatos próximos num nó só
  const nos = [], nosNa = new Map();
  const noPerto = (x, z, r) => {
    let m = null, dm = r;
    const i0 = Math.floor((x - r) / CEL), i1 = Math.floor((x + r) / CEL), j0 = Math.floor((z - r) / CEL), j1 = Math.floor((z + r) / CEL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const n of nosNa.get(i + ',' + j) || []) {
      const d = Math.hypot(nos[n].x - x, nos[n].z - z); if (d < dm) { dm = d; m = n; }
    }
    return m;
  };
  for (const [x, z] of cand) {
    if (noPerto(x, z, 0.45) !== null) continue;
    const c = chave(x, z);
    if (!nosNa.has(c)) nosNa.set(c, []);
    nosNa.get(c).push(nos.length);
    nos.push({ x, z, sai: [] });
  }
  // 4) corta cada faixa nos nós por onde ela passa
  const arestas = [];
  lista.forEach(f => {
    const cortes = new Map();   // nó → [k, distância]
    f.pontos.forEach((p, k) => {
      if (Math.abs(p[2] || 0) > 0.15) return;
      const n = noPerto(p[0], p[1], 0.45);
      if (n === null) return;
      const d = Math.hypot(nos[n].x - p[0], nos[n].z - p[1]);
      const c = cortes.get(n);
      if (!c || d < c[1]) cortes.set(n, [k, d]);
    });
    const ord = [...cortes.entries()].map(([n, [k]]) => [k, n]).sort((a, b) => a[0] - b[0]);
    for (let i = 0; i + 1 < ord.length; i++) {
      const [k0, n0] = ord[i], [k1, n1] = ord[i + 1];
      if (k1 <= k0) continue;
      const pts = f.pontos.slice(k0, k1 + 1);
      let comp = 0;
      for (let k = 1; k < pts.length; k++) comp += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      if (comp < 0.05 || (n0 === n1 && comp < 1)) continue;
      const ia = arestas.length;
      arestas.push({ pts, comp, n0, n1, maoUnica: f.maoUnica, mao: f.mao, via: f.via, faixa: f });
      nos[n0].sai.push({ a: ia, dir: 1 });
      if (!f.maoUnica) nos[n1].sai.push({ a: ia, dir: -1 });
    }
  });
  return { nos, arestas };
}

// direção (normalizada) de quem anda na aresta a, no sentido dir, perto da ponta de saída (fim = true) ou de entrada
function direcaoNaAresta(ar, dir, fim) {
  const P = ar.pts, n = P.length;
  // olha uns 0,6 quadrado para dentro, para a curva de leve na ponta não enganar
  let i0, i1;
  if ((dir > 0) === !!fim) { i1 = n - 1; i0 = i1; let d = 0; while (i0 > 0 && d < 0.6) { d += Math.hypot(P[i0][0] - P[i0 - 1][0], P[i0][1] - P[i0 - 1][1]); i0--; } }
  else { i0 = 0; i1 = 0; let d = 0; while (i1 < n - 1 && d < 0.6) { d += Math.hypot(P[i1 + 1][0] - P[i1][0], P[i1 + 1][1] - P[i1][1]); i1++; } }
  let dx = P[i1][0] - P[i0][0], dz = P[i1][1] - P[i0][1];
  if (dir < 0) { dx = -dx; dz = -dz; }
  const L = Math.hypot(dx, dz) || 1;
  return [dx / L, dz / L];
}

// a seta que vale para quem chega no nó andando na direção (dx, dz): a mais perto, atrás do cruzamento e do lado direito
function setaNaChegada(no, dx, dz) {
  let melhor = null, dm = 1.4;
  for (const e of estado.setas || []) {
    const sx = e.x / 20 - no.x, sz = e.z / 20 - no.z, d = Math.hypot(sx, sz);
    if (d >= dm) continue;
    const atras = -(sx * dx + sz * dz), direita = sx * -dz + sz * dx;   // a direita de quem anda = (−dz, dx)
    if (atras < 0.1 || direita < -0.08) continue;
    dm = d; melhor = e.m;
  }
  return melhor;
}

// que movimentos cada seta deixa (proibido = nenhum: o carro faz o retorno)
const MOVIMENTOS_DA_SETA = {
  frente: ['frente'], direita: ['direita'], esquerda: ['esquerda'], 'frente-direita': ['frente', 'direita'],
  'frente-esquerda': ['frente', 'esquerda'], todas: ['frente', 'direita', 'esquerda'], proibido: [],
};

// o carro chegou ao fim da aresta: escolhe a próxima (devolve [aresta, dir])
function escolherProximaRota(rede, car, sorte) {
  const ar = rede.arestas[car.a], no = rede.nos[car.dir > 0 ? ar.n1 : ar.n0];
  const [dx, dz] = direcaoNaAresta(ar, car.dir, true);
  const modo = setaNaChegada(no, dx, dz);
  const deixa = MOVIMENTOS_DA_SETA[modo || 'todas'];
  const opcoes = [];
  for (const s of no.sai) {
    if (s.a === car.a && s.dir === -car.dir) continue;   // o retorno fica para o fim
    const [ox, oz] = direcaoNaAresta(rede.arestas[s.a], s.dir, false);
    const ang = Math.atan2(dx * oz - dz * ox, dx * ox + dz * oz);   // > 0 = vira à direita (visto de cima)
    const mov = Math.abs(ang) < 0.6 ? 'frente' : ang > 0 ? 'direita' : 'esquerda';
    if (Math.abs(ang) > 2.7) continue;                  // curva fechada demais = quase retorno
    if (!deixa.includes(mov)) continue;
    opcoes.push({ s, peso: mov === 'frente' ? 2 : 1 });
  }
  if (opcoes.length) {
    let total = 0; for (const o of opcoes) total += o.peso;
    let r = sorte * total;
    for (const o of opcoes) { r -= o.peso; if (r <= 0) return [o.s.a, o.s.dir]; }
    return [opcoes[0].s.a, opcoes[0].s.dir];
  }
  // sem saída permitida: retorno (se a via deixa) ou o carro "some" e aparece noutra rua
  if (!ar.maoUnica) return [car.a, -car.dir];
  const ia = Math.floor(sorte * rede.arestas.length);
  return [ia, rede.arestas[ia].maoUnica ? 1 : (sorte * 1000 | 0) % 2 ? 1 : -1];
}

// carros com rota (um por ~6 quadrados de rua, como antes)
function carrosDaRede(rede) {
  const carros = [];
  rede.arestas.forEach((ar, i) => {
    const sem0 = i * 97 + 5;
    const n = Math.floor(ar.comp / 6 + rnd(sem0, 9));
    for (let k = 0; k < n; k++) {
      const sem = i * 97 + k * 13 + 5, r = rnd(sem, 1);
      const dir = ar.maoUnica ? 1 : k % 2 ? 1 : -1;
      carros.push({
        rota: true, a: i, dir, t: rnd(sem, 2) * ar.comp, vel: 0.35 + rnd(sem, 3) * 0.35, semente: sem, n: 0,
        tipo: r < 0.1 ? 'onibus' : r < 0.2 ? 'pesado' : r < 0.33 ? 'kombi' : 'carro',
        lado: ar.maoUnica ? (k % 2 ? 1 : -1) : 0,
      });
    }
  });
  return carros;
}

// ---------- SEMÁFOROS (31/12) ----------
// Os cruzamentos de avenida que têm semáforo no 3D (semaforos3d, desenho3d.js) agora funcionam: fase A = quem anda
// no eixo z do mapa (as luzes que se veem estão viradas para esse eixo), fase B = quem anda no eixo x.
// Ciclo de 20 s do jogo: A verde 8,5 s, amarelo 1,5 s; depois B. Cada cruzamento começa num ponto diferente do ciclo.
const CICLO_SEMAFORO = 20, VERDE_SEMAFORO = 8.5, AMARELO_SEMAFORO = 1.5;
function temSemaforoNoQuadrado(tx, ty) {
  if (typeof MAPA_REAL === 'undefined' || !MAPA_REAL || typeof rioPrincipal !== 'function') return false;
  const t = typeof tileEm === 'function' ? tileEm(tx, ty) : null;
  if (!t || t.tipo !== 'rua' || t.ponte || t.trilho || !rioPrincipal(t.x, t.y)) return false;
  if ((estado.rotatorias || []).some(r => Math.hypot(t.x + 0.5 - r.x / 20, t.y + 0.5 - r.z / 20) < r.r / 20 + 0.9)) return false;
  const f = formaDaRua(t);
  return !!f && f.forma === 'cruz';
}
// cor da luz para a fase ('A' ou 'B') do semáforo do quadrado (tx, ty) no tempo do trânsito
function corDoSemaforo(tx, ty, fase, tempo) {
  let u = (tempo + rnd(tx * 131 + ty * 7, 3) * CICLO_SEMAFORO) % CICLO_SEMAFORO;
  if (fase === 'B') u = (u + CICLO_SEMAFORO / 2) % CICLO_SEMAFORO;
  return u < VERDE_SEMAFORO ? 'verde' : u < VERDE_SEMAFORO + AMARELO_SEMAFORO ? 'amarelo' : 'vermelho';
}
// o nó da rede tem semáforo? (guarda o quadrado no próprio nó)
function semaforoDoNo(no) {
  if (no.sem === undefined) {
    no.sem = null;
    const tx = Math.floor(no.x), ty = Math.floor(no.z);
    if ((no.sai.length >= 3) && temSemaforoNoQuadrado(tx, ty)) no.sem = [tx, ty];
  }
  return no.sem;
}

// ---------- ANDAR (com fila e semáforo) ----------
const PARADA_SEMAFORO = 0.6;   // o carro para a esta distância do meio do cruzamento (antes da faixa de pedestre)
function folgaDoCarro(car) { return car.tipo === 'onibus' ? 0.62 : car.tipo === 'pesado' ? 0.5 : 0.36; }
// anda todos os carros da rede dt (segundos do jogo): ninguém passa por dentro do carro da frente nem no vermelho
function moverCarrosDaRede(rede, carros, dt, tempo) {
  // 1) cada carro quer andar; o semáforo vermelho/amarelo segura quem ainda não passou da linha
  for (const car of carros) {
    const ar = rede.arestas[car.a];
    let alvo = car.t + car.vel * dt;
    const no = rede.nos[car.dir > 0 ? ar.n1 : ar.n0], sem = semaforoDoNo(no);
    car.parado = false;
    if (sem) {
      const linha = ar.comp - PARADA_SEMAFORO;
      if (car.t <= linha + 0.02 && alvo > linha) {
        const [dx, dz] = direcaoNaAresta(ar, car.dir, true);
        const cor = corDoSemaforo(sem[0], sem[1], Math.abs(dz) >= Math.abs(dx) ? 'A' : 'B', tempo);
        if (cor !== 'verde') { alvo = Math.max(car.t, linha); car.parado = true; }
      }
    }
    car.alvo = alvo;
  }
  // 2) fila: na mesma aresta, sentido e faixa, cada carro fica atrás do da frente
  const filas = new Map();
  for (const car of carros) {
    const k = car.a * 4 + (car.dir > 0 ? 0 : 2) + (car.lado > 0 ? 1 : 0);
    if (!filas.has(k)) filas.set(k, []);
    filas.get(k).push(car);
  }
  for (const fila of filas.values()) {
    if (fila.length < 2) continue;
    fila.sort((p, q) => q.t - p.t);
    for (let i = 1; i < fila.length; i++) {
      const frente = fila[i - 1], lim = frente.alvo - folgaDoCarro(frente) * 0.5 - folgaDoCarro(fila[i]) * 0.5;
      if (fila[i].alvo > lim) { fila[i].alvo = Math.max(fila[i].t, lim); fila[i].parado = true; }
    }
  }
  // 3) anda e, no fim da aresta, escolhe a próxima rua (mão única + setas)
  for (const car of carros) {
    car.t = car.alvo;
    let voltas = 0;
    while (car.t >= rede.arestas[car.a].comp && voltas++ < 8) {
      car.t -= rede.arestas[car.a].comp;
      car.n++;
      const [a, dir] = escolherProximaRota(rede, car, rnd(car.semente, 20 + (car.n % 997)));
      car.a = a; car.dir = dir;
      if (rede.arestas[a].maoUnica && !car.lado) car.lado = car.semente % 2 ? 1 : -1;
      if (!rede.arestas[a].maoUnica) car.lado = 0;
    }
  }
}
// onde o carro está agora: { x, y, angulo, elev }
function posicaoDoCarroNaRede(rede, car) {
  const ar = rede.arestas[car.a], P = ar.pts;
  let p = car.dir > 0 ? car.t : ar.comp - car.t;
  p = Math.max(0, Math.min(ar.comp, p));
  let i = 1, resto = p;
  while (i < P.length - 1) {
    const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (resto <= L) break;
    resto -= L; i++;
  }
  const [ax, ay] = P[i - 1], [bx, by] = P[i];
  const L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L;
  const mao = car.lado ? car.lado * Math.min(ar.mao, 0.14) : (car.dir > 0 ? 1 : -1) * (ar.mao || 0.09);
  const f = Math.min(1, resto / L);
  const x = ax + ux * resto - uy * mao, y = ay + uy * resto + ux * mao;
  const el = (P[i - 1][2] || 0) + ((P[i][2] || 0) - (P[i - 1][2] || 0)) * f;
  return { x, y, angulo: Math.atan2(-(uy * car.dir), ux * car.dir), elev: el };
}
// compatível com o teste antigo: anda um carro só (sem fila)
function andarCarroNaRede(rede, car, dt) {
  moverCarrosDaRede(rede, [car], dt, transito ? transito.tempo : 0);
  return posicaoDoCarroNaRede(rede, car);
}
