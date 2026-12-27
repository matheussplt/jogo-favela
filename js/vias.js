// =============================================================
// VIAS.JS — NÚCLEO das vias que o jogador desenha (sem tela: não usa document, three.js nem câmera)
// =============================================================
// (27/12, dono: "descobre o que falta para ter a jogabilidade de Cities: Skylines a nível de vias e de como construir,
// até porque elas têm que ser features do menu de vias") Como no Cities, a via é uma LINHA (reta ou curva) com um TIPO;
// o jogo continua em quadrados: os quadrados que a faixa da via cobre viram rua (acesso, trânsito, valor do terreno:
// nada muda nas regras). Ideias tiradas do Cities: Skylines (modos reta/curva/livre, encaixe, trocar o tipo da via) e
// dos mods Precision Engineering (ângulo e comprimento na tela), Network Anarchy e TM:PE (mão única, inverter o sentido).
// Nenhum código copiado: são só ideias (os mods são C# do Unity).
//
// estado.vias = [{ c, o, p: [x*20, z*20, ...] }]      — as vias que o jogador fez (gravadas no save)
// estado.viasTrocadas = { índice: { c, o } }          — vias reais do mapa (MAPA_RIO.vias) que o jogador trocou de tipo
// estado.becos = [{ e, p }]                           — becos/escadarias desenhados pelo jogador (linha fina)
// Só no mapa real (MAPA_REAL): no mapa inventado a rua continua sendo pintada quadrado a quadrado.

const TIPOS_VIA = {
  via_rua:     { nome: 'Rua de mão dupla', c: 'rua', o: 0, fator: 1, largura: 0.72, descricao: 'Rua de bairro, uma faixa para cada lado.' },
  via_mao:     { nome: 'Rua de mão única', c: 'rua', o: 1, fator: 1, largura: 0.72, descricao: 'Rua estreita de um sentido só (o sentido é o do desenho; a ferramenta Trocar inverte).' },
  via_avenida: { nome: 'Avenida', c: 'av', o: 0, fator: 2, largura: 0.9, descricao: 'Quatro faixas, faixa dupla amarela no meio. Leva mais carros e valoriza o comércio.' },
  via_avdupla: { nome: 'Avenida com canteiro', c: 'avdupla', o: 0, fator: 3, largura: 1.5, descricao: 'Pista dupla com canteiro e palmeiras no meio (como a Av. Brás de Pina).' },
  via_brt:     { nome: 'Corredor do BRT', c: 'brt', o: 0, fator: 5, largura: 1.9, descricao: 'Pista exclusiva de concreto do BRT no meio e as pistas dos carros dos lados (como a Transcarioca).' },
};
const LARGURA_DA_CLASSE = { rua: 0.72, av: 0.9, avdupla: 1.5, brt: 1.9 };
const FERRAMENTAS_VIA = ['via_rua', 'via_mao', 'via_avenida', 'via_avdupla', 'via_brt', 'via_beco', 'via_trocar'];
function ehFerramentaDeVia(f) { return MAPA_REAL && FERRAMENTAS_VIA.includes(f); }

// a linha da via: 2 pontos = reta; 3 pontos (A, controle, B) = curva (Bézier); devolve pontos a cada ~0,25
function linhaDaVia(pontos) {
  if (pontos.length < 2) return pontos.slice();
  if (pontos.length === 2) {
    const [a, b] = pontos, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.25));
    const out = [];
    for (let i = 0; i <= n; i++) out.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
    return out;
  }
  const [a, c, b] = pontos;
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(b[0] - c[0], b[1] - c[1]), n = Math.max(2, Math.ceil(L / 0.25));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
  }
  return out;
}
function comprimentoDaLinha(l) {
  let s = 0;
  for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
  return s;
}

// quadrados que a faixa da via cobre: os que o meio da via atravessa (sempre encostados pelo lado, para a rua
// ficar ligada) e, nas vias largas, os que ficam a menos de meia largura da linha
function quadradosDaVia(linha, largura) {
  const vistos = new Map();
  const por = (x, y) => { const t = tileEm(x, y); if (t) vistos.set(t, true); };
  let ant = null;
  for (const [x, z] of linha) {
    const q = [Math.floor(x), Math.floor(z)];
    if (ant && (ant[0] !== q[0] || ant[1] !== q[1])) for (const [qx, qy] of quadradosDaLinha([ant, q])) por(qx, qy);
    else por(q[0], q[1]);
    ant = q;
  }
  const r = largura / 2 + 0.05;
  if (r > 0.5) {
    for (let i = 0; i + 1 < linha.length; i++) {
      const [x0, z0] = linha[i], [x1, z1] = linha[i + 1], L2 = (x1 - x0) ** 2 + (z1 - z0) ** 2 || 1e-9;
      for (let y = Math.floor(Math.min(z0, z1) - r); y <= Math.floor(Math.max(z0, z1) + r); y++)
        for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.floor(Math.max(x0, x1) + r); x++) {
          const cx = x + 0.5, cz = y + 0.5, u = Math.max(0, Math.min(1, ((cx - x0) * (x1 - x0) + (cz - z0) * (z1 - z0)) / L2));
          if (Math.hypot(cx - (x0 + u * (x1 - x0)), cz - (z0 + u * (z1 - z0))) <= r) por(x, y);
        }
    }
  }
  return [...vistos.keys()];
}

// O que custa e o que impede uma via (sem mudar nada no estado). Igual ao "fantasma" azul/vermelho do Cities.
function planejarVia(tipo, pontos) {
  const T = TIPOS_VIA[tipo];
  if (!T) return { ok: false, motivo: 'Tipo de via desconhecido.' };
  const linha = linhaDaVia(pontos);
  const comp = comprimentoDaLinha(linha);
  const r = { ok: true, motivo: '', linha, comprimento: comp, metros: Math.round(comp * (MAPA_RIO.metros || 40)), quadrados: [], novos: [], bloqueados: [], custo: 0 };
  if (comp < 0.6) return { ...r, ok: false, motivo: 'Arraste mais: a via está curta demais.' };
  const qs = quadradosDaVia(linha, T.largura);
  r.quadrados = qs;
  for (const t of qs) {
    if (t.tipo === 'rua') continue;                                   // cruzamento com rua que já existe: de graça
    let m = null;
    if (!areaLiberada(t)) m = 'Essa área ainda não é da prefeitura.';
    else if (t.tipo === 'trilho') m = 'Não dá para passar por cima da linha do trem (use uma passagem de nível que já existe).';
    else if (t.tipo === 'canal') m = 'Não dá para passar por cima do canal (use uma ponte que já existe).';
    else if (t.tipo !== 'suburbio') m = t.area === 'favela' ? 'No morro o caminho é beco ou escadaria (rua só no plano).' : 'Rua só no terreno plano do subúrbio.';
    else if (t.obra && !chaoDeGrama(t.obra.tipo)) m = 'Tem uma construção no caminho. Demola antes.';
    if (m) { r.bloqueados.push(t); if (!r.motivo) r.motivo = m; } else r.novos.push(t);
  }
  if (r.bloqueados.length) r.ok = false;
  if (r.ok && !qs.some(t => t.tipo === 'rua' || vizinhos4(t).some(v => v.tipo === 'rua'))) { r.ok = false; r.motivo = 'A via nova precisa encostar numa rua que já existe.'; }
  r.custo = Math.round(r.novos.length * OBRAS.rua.custo * T.fator);
  if (r.ok && estado.dinheiro < r.custo) { r.ok = false; r.motivo = `Falta dinheiro (custa R$ ${r.custo}).`; }
  return r;
}

function construirVia(tipo, pontos) {
  const r = planejarVia(tipo, pontos);
  if (!r.ok) return r;
  const T = TIPOS_VIA[tipo];
  estado.dinheiro -= r.custo;
  for (const t of r.novos) { t.obra = null; t.tipo = 'rua'; t.area = 'asfalto'; }
  if (!estado.vias) estado.vias = [];
  estado.vias.push({ c: T.c, o: T.o, p: r.linha.filter((_, i, l) => i % 2 === 0 || i === l.length - 1).flatMap(([x, z]) => [Math.round(x * 20), Math.round(z * 20)]) });
  estado.versaoVias = (estado.versaoVias || 0) + 1;
  transito = null;
  recalcular();
  if (typeof verificarObjetivos === 'function') verificarObjetivos();
  return r;
}

// ---------- todas as vias (as reais do mapa, com as trocas de tipo, e as do jogador) ----------
let cacheVias = { versao: -1, lista: null, quadrados: null };
function todasAsVias() {
  if (!MAPA_REAL || typeof MAPA_RIO === 'undefined') return null;
  const ver = estado.versaoVias || 0;
  if (cacheVias.versao === ver && cacheVias.estado === estado) return cacheVias.lista;
  const trocas = estado.viasTrocadas || {};
  const reais = (MAPA_RIO.vias || []).map((v, i) => trocas[i] ? { ...v, c: trocas[i].c, o: trocas[i].o, p: trocas[i].p || v.p, j: trocas[i].p ? [] : v.j, ref: ['r', i] } : { ...v, ref: ['r', i] });
  const minhas = (estado.vias || []).map((v, i) => ({ c: v.c, o: v.o, f: 0, p: v.p, j: [], ref: ['j', i] }));
  const lista = reais.concat(minhas);
  // quadrados das vias do jogador (para o desenho saber que aquela rua nova é desenhada pela linha)
  const quadrados = new Set();
  for (const v of minhas) {
    const l = [];
    for (let k = 0; k < v.p.length; k += 2) l.push([v.p[k] / 20, v.p[k + 1] / 20]);
    for (const t of quadradosDaVia(linhaDensa(l), LARGURA_DA_CLASSE[v.c] || 0.72)) quadrados.add(t);
  }
  cacheVias = { versao: ver, estado, lista, quadrados };
  return lista;
}
function quadradosDasViasDoJogador() {
  todasAsVias();
  return cacheVias.quadrados || new Set();
}
function linhaDensa(l) {
  const out = [];
  for (let i = 0; i + 1 < l.length; i++) {
    const [x0, z0] = l[i], [x1, z1] = l[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.25));
    for (let k = 0; k < n; k++) out.push([x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n]);
  }
  if (l.length) out.push(l[l.length - 1]);
  return out;
}

// a via mais perto do ponto (x, z): { via, i (trecho), u, x, z, dist, tx, tz (direção) }
function viaPerto(x, z, raio, exceto) {
  const vias = todasAsVias();
  if (!vias) return null;
  let melhor = null;
  for (const v of vias) {
    if (v === exceto) continue;
    for (let k = 2; k < v.p.length; k += 2) {
      const x0 = v.p[k - 2] / 20, z0 = v.p[k - 1] / 20, x1 = v.p[k] / 20, z1 = v.p[k + 1] / 20;
      if (Math.min(x0, x1) - raio > x || Math.max(x0, x1) + raio < x || Math.min(z0, z1) - raio > z || Math.max(z0, z1) + raio < z) continue;
      const L2 = (x1 - x0) ** 2 + (z1 - z0) ** 2 || 1e-9, u = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / L2));
      const px = x0 + u * (x1 - x0), pz = z0 + u * (z1 - z0), d = Math.hypot(x - px, z - pz);
      if (d <= raio && (!melhor || d < melhor.dist)) {
        const L = Math.sqrt(L2);
        melhor = { via: v, k, u, x: px, z: pz, dist: d, tx: (x1 - x0) / L, tz: (z1 - z0) / L,
          ponta: (k === 2 && u < 0.05) ? [x0, z0] : (k === v.p.length - 2 && u > 0.95) ? [x1, z1] : null };
      }
    }
  }
  return melhor;
}

// encaixe (como o snap do Cities): na ponta de uma via, em cima de uma via, ou o ângulo em passos de 15°
// (relativo à grade, ou à via de onde saiu), com o comprimento em passos de 1 quadrado (40 m)
function encaixarPonto(x, z, de, comEncaixe) {
  if (!comEncaixe) return { x, z, como: '' };
  const perto = viaPerto(x, z, 0.45);
  if (perto && perto.ponta) return { x: perto.ponta[0], z: perto.ponta[1], como: 'ponta da rua', via: perto };
  if (perto) return { x: perto.x, z: perto.z, como: 'em cima da rua', via: perto };
  if (de) {
    const dx = x - de.x, dz = z - de.z, L = Math.hypot(dx, dz);
    if (L > 0.3) {
      const base = de.dir !== undefined ? de.dir : 0;
      let ang = Math.atan2(dz, dx) - base;
      const passo = Math.PI / 12;
      ang = Math.round(ang / passo) * passo + base;
      const Ls = Math.max(1, Math.round(L));
      return { x: de.x + Math.cos(ang) * Ls, z: de.z + Math.sin(ang) * Ls, como: '' };
    }
  }
  return { x, z, como: '' };
}

// ---------- trocar o tipo da via (o "Upgrade" do Cities) e inverter o sentido da mão única ----------
function planejarTroca(perto, tipo) {
  const T = TIPOS_VIA[tipo];
  if (!perto || !T) return { ok: false, motivo: 'Aponte para uma rua.' };
  const v = perto.via, l = [];
  for (let k = 0; k < v.p.length; k += 2) l.push([v.p[k] / 20, v.p[k + 1] / 20]);
  const mesmo = v.c === T.c && v.o === T.o;
  const inverter = mesmo && T.o === 1;
  const linha = linhaDensa(l);
  const qs = quadradosDaVia(linha, T.largura);
  const novos = [], bloqueados = [];
  let motivo = '';
  for (const t of qs) {
    if (t.tipo === 'rua') continue;
    if (t.tipo === 'suburbio' && areaLiberada(t) && (!t.obra || chaoDeGrama(t.obra.tipo))) novos.push(t);
    else { bloqueados.push(t); motivo = motivo || (t.obra ? 'A via mais larga passa por cima de construções. Demola antes.' : 'A via mais larga não cabe aqui.'); }
  }
  const fatorAntes = Object.values(TIPOS_VIA).find(x => x.c === v.c && x.o === v.o);
  const custo = inverter ? 0 : Math.round(linha.length * 0.25 * OBRAS.rua.custo * Math.max(0.5, T.fator - (fatorAntes ? fatorAntes.fator : 1) * 0.5)) + novos.length * OBRAS.rua.custo * T.fator;
  const r = { ok: !bloqueados.length && (!mesmo || inverter), motivo, novos, bloqueados, custo, inverter, linha, quadrados: qs };
  if (mesmo && !inverter) { r.ok = false; r.motivo = 'Essa rua já é desse tipo.'; }
  if (r.ok && estado.dinheiro < custo) { r.ok = false; r.motivo = `Falta dinheiro (custa R$ ${custo}).`; }
  return r;
}
function trocarVia(perto, tipo) {
  const r = planejarTroca(perto, tipo);
  if (!r.ok) return r;
  const T = TIPOS_VIA[tipo], v = perto.via;
  estado.dinheiro -= r.custo;
  for (const t of r.novos) { t.obra = null; t.tipo = 'rua'; t.area = 'asfalto'; }
  let p = v.p;
  if (r.inverter) { p = []; for (let k = v.p.length - 2; k >= 0; k -= 2) p.push(v.p[k], v.p[k + 1]); }
  if (v.ref[0] === 'r') {
    if (!estado.viasTrocadas) estado.viasTrocadas = {};
    estado.viasTrocadas[v.ref[1]] = { c: T.c, o: T.o, p: r.inverter ? p : undefined };
  } else {
    estado.vias[v.ref[1]] = { c: T.c, o: T.o, p };
  }
  estado.versaoVias = (estado.versaoVias || 0) + 1;
  transito = null;
  recalcular();
  return r;
}

// ---------- beco/escadaria desenhado pelo jogador (no morro): vira escadaria nos quadrados e linha fina no desenho ----------
function planejarBeco(pontos) {
  const linha = linhaDaVia(pontos);
  const comp = comprimentoDaLinha(linha);
  const qs = quadradosDaVia(linha, 0.24);
  const r = { ok: true, motivo: '', linha, comprimento: comp, metros: Math.round(comp * (MAPA_RIO.metros || 40)), quadrados: qs, novos: [], bloqueados: [], custo: 0 };
  if (comp < 0.5) return { ...r, ok: false, motivo: 'Arraste mais: o beco está curto demais.' };
  for (const t of qs) {
    if (t.tipo === 'rua' || (t.obra && t.obra.tipo === 'escadaria')) continue;
    const p = podeConstruir('escadaria', t);
    if (p.ok) r.novos.push(t); else { r.bloqueados.push(t); r.motivo = r.motivo || p.motivo; }
  }
  if (r.bloqueados.length) r.ok = false;
  r.custo = r.novos.length * OBRAS.escadaria.custo;
  if (r.ok && estado.dinheiro < r.custo) { r.ok = false; r.motivo = `Falta dinheiro (custa R$ ${r.custo}).`; }
  return r;
}
function construirBeco(pontos) {
  const r = planejarBeco(pontos);
  if (!r.ok) return r;
  estado.dinheiro -= r.custo;
  for (const t of r.novos) t.obra = { tipo: 'escadaria', nivel: 0, moradores: 0, var: t.x * 31 + t.y * 7 };
  if (!estado.becos) estado.becos = [];
  estado.becos.push({ e: 0, p: r.linha.filter((_, i, l) => i % 2 === 0 || i === l.length - 1).flatMap(([x, z]) => [Math.round(x * 20), Math.round(z * 20)]) });
  estado.versaoVias = (estado.versaoVias || 0) + 1;
  recalcular();
  if (typeof verificarObjetivos === 'function') verificarObjetivos();
  return r;
}
