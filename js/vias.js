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
  // (01/01, como no Cities) mão única mais larga: o número "o" = quantas faixas no mesmo sentido
  via_mao2:    { nome: 'Mão única de 2 faixas', c: 'rua', o: 2, fator: 1.5, largura: 0.72, descricao: 'Duas faixas no mesmo sentido, tracejado branco no meio (como a Rua Uranos).' },
  via_mao3:    { nome: 'Mão única de 3 faixas', c: 'av', o: 3, fator: 2.5, largura: 0.9, descricao: 'Três faixas no mesmo sentido, como uma pista da Av. Brasil. Use duas, uma para cada lado, para fazer uma avenida de pistas separadas.' },
  via_avenida: { nome: 'Avenida', c: 'av', o: 0, fator: 2, largura: 0.9, descricao: 'Quatro faixas, faixa dupla amarela no meio. Leva mais carros e valoriza o comércio.' },
  via_avdupla: { nome: 'Avenida com canteiro', c: 'avdupla', o: 0, fator: 3, largura: 1.5, descricao: 'Pista dupla com canteiro e palmeiras no meio (como a Av. Brás de Pina).' },
  via_brt:     { nome: 'Corredor do BRT', c: 'brt', o: 0, fator: 5, largura: 1.9, descricao: 'Pista exclusiva de concreto do BRT no meio e as pistas dos carros dos lados (como a Transcarioca).' },
  // (ciclo 4, ideia do mod Roundabout Builder) um clique no cruzamento = rotatória pronta, mão única, com a ilha no meio
  // (ciclo 8) viaduto e túnel: só as rampas das pontas viram rua no chão; o meio passa por cima (ou por baixo) do que existir
  via_viaduto: { nome: 'Viaduto', c: 'av', o: 0, fator: 6, largura: 0.9, elevado: 1, descricao: 'Avenida no alto, em pilares: passa por cima de ruas, do trem e do canal sem mexer no que está embaixo (como o Viaduto de Madureira).' },
  via_tunel:   { nome: 'Túnel', c: 'av', o: 0, fator: 8, largura: 0.9, elevado: -1, descricao: 'Avenida por baixo do morro: só as bocas do túnel aparecem (como o Túnel Noel Rosa).' },
  via_rotatoria: { nome: 'Rotatória', c: 'rua', o: 1, fator: 1.5, largura: 0.72, rotatoria: true, raio: 1.05, descricao: 'Um clique no cruzamento: faz a rotatória em volta, com canteiro no meio (como a do Largo do Bicão).' },
};
const LARGURA_DA_CLASSE = { rua: 0.72, av: 0.9, avdupla: 1.5, brt: 1.9 };
const FERRAMENTAS_VIA = ['via_rua', 'via_mao', 'via_mao2', 'via_mao3', 'via_avenida', 'via_avdupla', 'via_brt', 'via_viaduto', 'via_tunel', 'via_rotatoria', 'via_beco', 'via_trocar', 'via_sentido', 'via_setas', 'via_semaforo', 'via_mover', 'via_zonear', 'via_demolir'];
function ehFerramentaDeVia(f) { return MAPA_REAL && FERRAMENTAS_VIA.includes(f); }

// a linha da via: 2 pontos = reta; 3 pontos (A, controle, B) = curva (Bézier); devolve pontos a cada ~0,25
function linhaDaVia(pontos) {
  if (pontos.length < 2) return pontos.slice();
  if (pontos.length > 3) return linhaDensa(pontos);           // linha pronta (modo paralelo): só adensa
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
// (31/12, como o Page Up / Page Down do Cities) altura escolhida ao desenhar: 0 = no chão, 1 a 3 = no alto (viaduto),
// −1 = túnel. Sem escolha (null), o Viaduto vem no alto 1 e o Túnel no −1; as outras vias, no chão.
const ALTURAS_VIA = [-1, 0, 1, 2, 3];
function elevDaVia(T, altura) { return T.rotatoria ? 0 : altura == null ? (T.elevado || 0) : altura; }
function planejarVia(tipo, pontos, altura) {
  const T0 = TIPOS_VIA[tipo];
  if (!T0) return { ok: false, motivo: 'Tipo de via desconhecido.' };
  const E = elevDaVia(T0, altura);
  // no alto/no túnel a via usa as regras da elevada (só as rampas tocam o chão); o nome no aviso continua o do tipo
  const T = { ...T0, elevado: E, fator: E && !T0.elevado ? T0.fator + (E < 0 ? 6 : 3 + E) : T0.fator };
  const linha = T.rotatoria ? circuloDaRotatoria(pontos[0], T.raio) : linhaDaVia(pontos);
  const comp = comprimentoDaLinha(linha);
  const r = { ok: true, motivo: '', elev: E, linha, comprimento: comp, metros: Math.round(comp * (MAPA_RIO.metros || 40)), quadrados: [], novos: [], bloqueados: [], travessias: [], derrubar: [], familias: 0, custo: 0 };
  if (comp < 0.6) return { ...r, ok: false, motivo: 'Arraste mais: a via está curta demais.' };
  if (T.elevado && comp < RAMPA_VIA * 2 + 0.6) return { ...r, ok: false, motivo: `Arraste mais: ${T.nome.toLowerCase()} precisa de pelo menos ${Math.round((RAMPA_VIA * 2 + 0.6) * (MAPA_RIO.metros || 40))} m (as duas rampas).` };
  // elevada: só as pontas (onde a rampa ainda está perto do chão) viram rua; o meio não toca no que está embaixo
  let qs = T.elevado ? quadradosDasPontas(linha, T.largura) : quadradosDaVia(linha, T.largura);
  // a ilha do meio da rotatória não vira rua nova (fica o que era)
  if (T.rotatoria) qs = qs.filter(t => t.tipo === 'rua' || Math.hypot(t.x + 0.5 - pontos[0][0], t.y + 0.5 - pontos[0][1]) > 0.45);
  r.quadrados = qs;
  for (const t of qs) {
    if (t.tipo === 'rua') continue;                                   // cruzamento com rua que já existe: de graça
    let m = null;
    if (!areaLiberada(t)) m = 'Essa área ainda não é da prefeitura.';
    // (ciclo 6) atravessar o trem = passagem de nível com cancela; atravessar o canal = ponte (laje + corrimão azul)
    else if (t.tipo === 'trilho' || t.tipo === 'canal') {
      if (T.rotatoria) m = 'A rotatória não cabe em cima do trem nem do canal.';
      else { r.travessias.push(t); continue; }
    }
    else if (t.tipo !== 'suburbio') m = t.area === 'favela' ? 'No morro o caminho é beco ou escadaria (rua só no plano).' : 'Rua só no terreno plano do subúrbio.';
    else if (t.obra && !chaoDeGrama(t.obra.tipo)) {
      // (27/12) como no Cities: a via derruba o que está no caminho (paga a obra); casa com família só no mapa real
      const d = podeDemolir(t);
      if (t.obra.tipo === 'parte' || (OBRAS[t.obra.tipo] && OBRAS[t.obra.tipo].categoria === 'monumento')) m = 'Monumento no caminho: desvie a via.';
      else if (!d.ok) m = d.motivo;
      else { r.derrubar.push(t); r.familias += d.familias || 0; }
    }
    if (m) { r.bloqueados.push(t); if (!r.motivo) r.motivo = m; } else r.novos.push(t);
  }
  if (r.bloqueados.length) r.ok = false;
  if (r.ok && !qs.some(t => t.tipo === 'rua' || vizinhos4(t).some(v => v.tipo === 'rua'))) { r.ok = false; r.motivo = 'A via nova precisa encostar numa rua que já existe.'; }
  // ponte custa 6 quadrados de rua; passagem de nível, 3 (cancela, sinal, placas de concreto)
  // derrubar um prédio no caminho custa mais 1 quadrado de rua por construção
  // viaduto/túnel: a estrutura custa meio quadrado por quadrado de comprimento (além das rampas)
  r.custo = Math.round((r.novos.length + r.derrubar.length + (T.elevado ? comp * 0.5 : 0) + r.travessias.reduce((n, t) => n + (t.tipo === 'canal' ? 6 : 3), 0)) * OBRAS.rua.custo * T.fator);
  if (r.ok && estado.dinheiro < r.custo) { r.ok = false; r.motivo = `Falta dinheiro (custa R$ ${r.custo}).`; }
  return r;
}

function construirVia(tipo, pontos, altura) {
  const r = planejarVia(tipo, pontos, altura);
  if (!r.ok) return r;
  const T = TIPOS_VIA[tipo];
  estado.dinheiro -= r.custo;
  let saiu = { mudaram: 0, sairam: 0 };
  for (const t of r.derrubar) if (t.obra && t.obra.moradores > 0) { const m = mudarFamilias(t); saiu.mudaram += m.mudaram; saiu.sairam += m.sairam; }
  r.mudaram = saiu.mudaram; r.sairam = saiu.sairam;
  for (const t of r.novos) { t.obra = null; t.tipo = 'rua'; t.area = 'asfalto'; }
  if (!estado.travessias) estado.travessias = [];
  for (const t of r.travessias) { estado.travessias.push([t.x, t.y, t.tipo === 'canal' ? 'ponte' : 'nivel']); fazerTravessia(t, t.tipo === 'canal' ? 'ponte' : 'nivel'); }
  if (!estado.vias) estado.vias = [];
  if (T.rotatoria) {
    if (!estado.rotatorias) estado.rotatorias = [];
    estado.rotatorias.push({ x: Math.round(r.linha.centro[0] * 20), z: Math.round(r.linha.centro[1] * 20), r: Math.round(T.raio * 20) });
  }
  estado.vias.push({ c: T.c, o: T.o, ...(r.elev ? { e: r.elev } : {}), p: r.linha.filter((_, i, l) => i % 2 === 0 || i === l.length - 1).flatMap(([x, z]) => [Math.round(x * 20), Math.round(z * 20)]) });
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
  const altos = trechosAltosDasViasReais();
  const reais = (MAPA_RIO.vias || []).map((v, i) => trocas[i] ? { ...v, c: trocas[i].c, o: trocas[i].o, p: trocas[i].p || v.p, j: trocas[i].p ? [] : v.j, ref: ['r', i] }
    : altos[i] ? { ...v, e: 1, ev: altos[i], ref: ['r', i] } : { ...v, ref: ['r', i] });
  const minhas = (estado.vias || []).map((v, i) => ({ c: v.c, o: v.o, e: v.e || 0, f: 0, p: v.p, j: [], ref: ['j', i] }));
  const lista = reais.concat(minhas);
  // quadrados das vias do jogador (para o desenho saber que aquela rua nova é desenhada pela linha)
  const quadrados = new Set();
  for (const v of minhas) {
    const l = [];
    for (let k = 0; k < v.p.length; k += 2) l.push([v.p[k] / 20, v.p[k + 1] / 20]);
    for (const t of (v.e ? quadradosDasPontas : quadradosDaVia)(linhaDensa(l), LARGURA_DA_CLASSE[v.c] || 0.72)) quadrados.add(t);
  }
  cacheVias = { versao: ver, estado, lista, quadrados };
  return lista;
}
function quadradosDasViasDoJogador() {
  todasAsVias();
  return cacheVias.quadrados || new Set();
}
// a ponte/passagem de nível que o jogador fez (também usada ao carregar o save)
function fazerTravessia(t, como) {
  if (!t) return;
  t.tipo = 'rua'; t.area = 'asfalto'; t.obra = null;
  if (como === 'ponte') { t.ponte = true; t.h = 0; } else t.trilho = true;
}

// o círculo da rotatória (fechado: o último ponto = o primeiro), no sentido anti-horário visto de cima (mão do Brasil)
function circuloDaRotatoria(c, raio) {
  const n = 28, out = [];
  for (let i = 0; i <= n; i++) { const a = -i / n * Math.PI * 2; out.push([c[0] + Math.cos(a) * raio, c[1] + Math.sin(a) * raio]); }
  out.centro = [c[0], c[1]];
  return out;
}

// (ciclo 5, ideia do mod Parallel Road Tool) via paralela: o trecho de uma via que já existe entre os pontos A e B,
// afastado "d" para o lado. Devolve a linha (pontos) ou null.
function linhaDeUmaVia(v) { const l = []; for (let k = 0; k < v.p.length; k += 2) l.push([v.p[k] / 20, v.p[k + 1] / 20]); return l; }
function projetarNaLinha(l, x, z) {
  let melhor = null, s = 0;
  for (let i = 0; i + 1 < l.length; i++) {
    const [x0, z0] = l[i], [x1, z1] = l[i + 1], L = Math.hypot(x1 - x0, z1 - z0) || 1e-9;
    const u = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / (L * L)));
    const px = x0 + u * (x1 - x0), pz = z0 + u * (z1 - z0), d = Math.hypot(x - px, z - pz);
    if (!melhor || d < melhor.d) {
      const lado = Math.sign((x1 - x0) * (z - z0) - (z1 - z0) * (x - x0)) || 1;
      melhor = { s: s + u * L, d, lado };
    }
    s += L;
  }
  return melhor;
}
function linhaParalela(v, xA, zA, xB, zB, encaixe) {
  const l = linhaDensa(linhaDeUmaVia(v));
  const a = projetarNaLinha(l, xA, zA), b = projetarNaLinha(l, xB, zB);
  if (!a || !b) return null;
  // distância: a do ponto B (onde está o mouse), em passos de meio quadrado com encaixe; nunca menos que a via caber ao lado
  let d = b.d;
  if (encaixe) d = Math.max(1, Math.round(d * 2) / 2);
  const lado = b.lado, s0 = Math.min(a.s, b.s), s1 = Math.max(a.s, b.s);
  if (s1 - s0 < 0.6) return null;
  const out = [];
  let s = 0;
  for (let i = 0; i + 1 < l.length; i++) {
    const [x0, z0] = l[i], [x1, z1] = l[i + 1], L = Math.hypot(x1 - x0, z1 - z0) || 1e-9;
    const nx = -(z1 - z0) / L * lado * d, nz = (x1 - x0) / L * lado * d;
    // lado: o mesmo sinal de projetarNaLinha (produto vetorial); a normal (−dz, dx) aponta para o lado positivo
    if (s + L >= s0 && s <= s1) {
      const u0 = Math.max(0, (s0 - s) / L), u1 = Math.min(1, (s1 - s) / L);
      if (!out.length) out.push([x0 + u0 * (x1 - x0) + nx, z0 + u0 * (z1 - z0) + nz]);
      out.push([x0 + u1 * (x1 - x0) + nx, z0 + u1 * (z1 - z0) + nz]);
    }
    s += L;
  }
  // a via afastada pode ficar com bicos nas curvas por dentro: tira pontos que voltam para trás
  const limpa = [out[0]];
  for (let i = 1; i < out.length; i++) { const p = limpa[limpa.length - 1]; if (Math.hypot(out[i][0] - p[0], out[i][1] - p[1]) > 0.05) limpa.push(out[i]); }
  if (limpa.length < 2) return null;
  const r = linhaDensa(limpa);
  r.distancia = d;
  return r;
}

// viaduto/túnel: altura da via (acima/abaixo do chão) a "s" do começo, numa via de comprimento L
const RAMPA_VIA = 1.6;
// (31/12, dono: "vias e túneis ... reproduzir fielmente") viadutos reais do Rio: MAPA_RIO.elevados traz a linha de
// cada viaduto do OpenStreetMap (Viaduto de Cascadura, Negrão de Lima, Tio Chiquinho, Transcarioca...). A via real
// que passa por cima de uma dessas linhas ganha "ev" = os trechos no alto [s0, s1, nível], medidos ao longo dela.
let cacheTrechosAltos = null;
function trechosAltosDasViasReais() {
  if (cacheTrechosAltos) return cacheTrechosAltos;
  cacheTrechosAltos = {};
  const elevados = (typeof MAPA_RIO !== 'undefined' && MAPA_RIO.elevados) || [];
  if (!elevados.length) return cacheTrechosAltos;
  const linhas = elevados.map(e => { const l = []; for (let k = 0; k < e.p.length; k += 2) l.push([e.p[k] / 20, e.p[k + 1] / 20]); return { l, nivel: e.l }; });
  const distLinha = (x, z, l) => {
    let m = Infinity;
    for (let i = 0; i + 1 < l.length; i++) m = Math.min(m, distSegmento(x, z, l[i][0], l[i][1], l[i + 1][0], l[i + 1][1]));
    return m;
  };
  (MAPA_RIO.vias || []).forEach((v, iv) => {
    const pts = [];
    for (let k = 0; k < v.p.length; k += 2) pts.push([v.p[k] / 20, v.p[k + 1] / 20]);
    const trechos = [];
    let sAcum = 0, aberto = null;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 0.2));
      for (let k = 0; k <= n; k++) {
        if (k === n && i + 2 < pts.length) break;
        const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n, sx = sAcum + L * k / n;
        let nivel = 0;
        // o viaduto real tem de estar em cima da via E ir na mesma direção (senão é a rua que passa por baixo)
        for (const e of linhas) if (distLinha(x, z, e.l) < 0.3 && distLinha(x0 + (x1 - x0) * Math.min(1, (k + 1) / n), z0 + (z1 - z0) * Math.min(1, (k + 1) / n), e.l) < 0.3 && L > 0.05) nivel = Math.max(nivel, e.nivel);
        if (nivel > 0 && !aberto) aberto = [sx, sx, nivel];
        else if (nivel > 0) { aberto[1] = sx; aberto[2] = Math.max(aberto[2], nivel); }
        else if (aberto) { trechos.push(aberto); aberto = null; }
      }
      sAcum += L;
    }
    if (aberto) trechos.push(aberto);
    // trecho curto demais (só um cruzamento por baixo) não vira viaduto
    const bons = trechos.filter(t => t[1] - t[0] > 0.8);
    if (bons.length) cacheTrechosAltos[iv] = { tr: bons, L: sAcum, a: pts[0], b: pts[pts.length - 1] };
  });
  // no OSM o viaduto vem em vários pedaços de via: onde um pedaço no alto encosta noutro também no alto, a via
  // continua lá em cima (sem descer a rampa no meio do viaduto). -99 / 1e9 = "continua para lá"
  const lista = Object.values(cacheTrechosAltos);
  const altoNaPonta = (o, x, z) => {
    const [px, pz] = Math.hypot(o.a[0] - x, o.a[1] - z) < 0.15 ? [0, 1] : Math.hypot(o.b[0] - x, o.b[1] - z) < 0.15 ? [o.L, 0] : [null];
    if (px === null) return false;
    return o.tr.some(t => pz ? t[0] < 0.4 : t[1] > o.L - 0.4);
  };
  for (const o of lista) {
    const t0 = o.tr[0], t1 = o.tr[o.tr.length - 1];
    if (t0[0] < 0.4 && lista.some(q => q !== o && altoNaPonta(q, o.a[0], o.a[1]))) t0[0] = -99;
    if (t1[1] > o.L - 0.4 && lista.some(q => q !== o && altoNaPonta(q, o.b[0], o.b[1]))) t1[1] = 1e9;
  }
  for (const k in cacheTrechosAltos) cacheTrechosAltos[k] = cacheTrechosAltos[k].tr;
  return cacheTrechosAltos;
}
function distSegmento(x, z, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
  const u = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)) : 0;
  return Math.hypot(x - ax - dx * u, z - az - dz * u);
}
// altura da via no ponto s (de 0 a L): via do jogador (e = ±1, rampa nas pontas) ou via real com trechos no alto (ev)
function elevacaoNaVia(v, s, L) {
  if (v.ev) {
    let h = 0;
    for (const [s0, s1, nivel] of v.ev) {
      // a rampa começa um pouco antes do viaduto do mapa (no OSM o aterro da subida não é "bridge")
      const a = s0 < -50 ? -1e9 : Math.max(0, s0 - RAMPA_VIA * 0.6), b = s1 > 1e8 ? 1e9 : Math.min(L, s1 + RAMPA_VIA * 0.6);
      if (s <= a || s >= b) continue;
      const u = Math.max(0, Math.min(1, (s - a) / RAMPA_VIA, (b - s) / RAMPA_VIA));
      h = Math.max(h, (nivel > 1 ? 1.15 : 0.75) * u * u * (3 - 2 * u));
    }
    return h;
  }
  return v.e ? alturaDaElevada(v.e, s, L) : 0;
}
function alturaDaElevada(e, s, L) {
  const u = Math.max(0, Math.min(1, s / RAMPA_VIA, (L - s) / RAMPA_VIA)), suave = u * u * (3 - 2 * u);
  // alto 1 = 0,75 (passa por cima do trem); cada nível a mais sobe 0,45 (viaduto por cima de viaduto)
  return e > 0 ? (0.3 + 0.45 * e) * suave : e < 0 ? -0.9 * suave : 0;
}
// os pedaços da linha perto do chão (as rampas): os únicos que viram rua no mapa
function pontasDaElevada(linha) {
  const s = [0];
  for (let i = 1; i < linha.length; i++) s.push(s[i - 1] + Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]));
  const L = s[s.length - 1], lim = RAMPA_VIA * 0.45;
  const a = linha.filter((_, i) => s[i] <= lim), b = linha.filter((_, i) => s[i] >= L - lim);
  return [a, b];
}
function quadradosDasPontas(linha, largura) {
  const set = new Set();
  for (const pedaco of pontasDaElevada(linha)) if (pedaco.length) for (const t of quadradosDaVia(pedaco, largura)) set.add(t);
  return [...set];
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

// (01/01, como o "Reverse" do Cities / TM:PE) inverter o sentido da mão única com um clique, de graça
function inverterSentido(perto) {
  if (!perto) return { ok: false, motivo: 'Aponte para uma rua de mão única.' };
  const v = perto.via;
  if (!v.o) return { ok: false, motivo: 'Essa rua é de mão dupla. Para ela ter um sentido só, use Trocar com uma Mão única.' };
  if (v.e) return { ok: false, motivo: 'Viaduto e túnel não invertem (refaça a via no outro sentido).' };
  const p = [];
  for (let k = v.p.length - 2; k >= 0; k -= 2) p.push(v.p[k], v.p[k + 1]);
  if (v.ref[0] === 'r') {
    if (!estado.viasTrocadas) estado.viasTrocadas = {};
    estado.viasTrocadas[v.ref[1]] = { c: v.c, o: v.o, p };
  } else estado.vias[v.ref[1]] = { ...estado.vias[v.ref[1]], p };
  estado.versaoVias = (estado.versaoVias || 0) + 1;
  transito = null;
  recalcular();
  return { ok: true };
}

// ---------- trocar o tipo da via (o "Upgrade" do Cities) e inverter o sentido da mão única ----------
function planejarTroca(perto, tipo) {
  const T = TIPOS_VIA[tipo];
  if (!perto || !T) return { ok: false, motivo: 'Aponte para uma rua.' };
  const v = perto.via, l = [];
  for (let k = 0; k < v.p.length; k += 2) l.push([v.p[k] / 20, v.p[k + 1] / 20]);
  const mesmo = v.c === T.c && v.o === T.o;
  const inverter = mesmo && T.o >= 1;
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
    estado.viasTrocadas[v.ref[1]] = { c: T.c, o: T.o, p: (r.inverter || p !== MAPA_RIO.vias[v.ref[1]].p) ? p : undefined };
  } else {
    estado.vias[v.ref[1]] = { ...estado.vias[v.ref[1]], c: T.c, o: T.o, p };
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

// ---------- (ciclo 7) demolir um TRECHO inteiro (como o bulldozer do Cities: um clique tira a via de cruzamento a cruzamento) ----------
// O trecho = os quadrados da via sob o mouse, andando para os dois lados até encontrar outra via (o cruzamento fica),
// um trilho, uma ponte ou o fim da rua. Os quadrados voltam a ser terreno do subúrbio (o desenho corta a via ali).
function planejarDemolirTrecho(x, z) {
  const perto = viaPerto(x, z, 0.6);
  if (!perto) return { ok: false, motivo: 'Aponte para uma rua.' };
  const v = perto.via, l = linhaDensa(linhaDeUmaVia(v));
  const larg = LARGURA_DA_CLASSE[v.c] || 0.72;
  // quadrados das outras vias por perto (onde elas cruzam esta, o cruzamento fica)
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [a, b] of l) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); z0 = Math.min(z0, b); z1 = Math.max(z1, b); }
  const outros = new Set();
  for (const o of todasAsVias()) {
    if (o === v) continue;
    const lo = linhaDeUmaVia(o);
    if (!lo.some(([a, b]) => a > x0 - 2 && a < x1 + 2 && b > z0 - 2 && b < z1 + 2)) continue;
    for (const t of quadradosDaVia(linhaDensa(lo), LARGURA_DA_CLASSE[o.c] || 0.72)) outros.add(t);
  }
  let i0 = 0, dm = 1e9;
  l.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - z); if (d < dm) { dm = d; i0 = i; } });
  const fica = t => !t || t.tipo !== 'rua' || t.trilho || t.ponte || outros.has(t) || !areaLiberada(t);
  const tiles = new Set();
  let ini = i0, fim = i0;
  const andar = passo => {
    let i = i0, ultimo = i0;
    while (i >= 0 && i < l.length) {
      const qs = quadradosDaVia(i + 1 < l.length ? [l[i], l[i + 1]] : [l[i - 1] || l[i], l[i]], larg);
      if (qs.some(fica)) break;
      for (const t of qs) tiles.add(t);
      ultimo = i; i += passo;
    }
    return ultimo;
  };
  ini = andar(-1); fim = andar(1);
  if (!tiles.size) return { ok: false, motivo: 'Aqui é cruzamento, trilho ou ponte: aponte para o meio de uma rua.', via: v };
  return { ok: true, motivo: '', via: v, quadrados: [...tiles], linha: l.slice(ini, fim + 1), metros: Math.round(comprimentoDaLinha(l.slice(ini, fim + 1)) * (MAPA_RIO.metros || 40)), custo: 0 };
}
function demolirTrecho(x, z) {
  const r = planejarDemolirTrecho(x, z);
  if (!r.ok) return r;
  for (const t of r.quadrados) { t.tipo = 'suburbio'; t.area = 'suburbio'; }
  estado.versaoVias = (estado.versaoVias || 0) + 1;
  transito = null;
  recalcular();
  return r;
}

// ---------- (ciclo 9) ZONEAMENTO como no Cities: lotes zoneados ao lado da rua ganham casa sozinhos ----------
// estado.zonas = { "x,y": 'r' } — lote do subúrbio marcado como residencial. Todo dia, alguns lotes zoneados vazios,
// com rua do lado e na área da prefeitura, ganham uma casa simples (de graça: quem constrói é o morador).
function loteZoneavel(q) { return q && q.tipo === 'suburbio' && q.area === 'suburbio' && !q.obra && areaLiberada(q); }
function zonearAoLadoDe(ruas) {
  if (!estado.zonas) estado.zonas = {};
  let n = 0;
  for (const t of ruas) for (const q of vizinhos4(t)) {
    if (!loteZoneavel(q)) continue;
    const k = q.x + ',' + q.y;
    if (!estado.zonas[k]) { estado.zonas[k] = 'r'; n++; }
  }
  return n;
}
function planejarZonearTrecho(x, z) {
  const r = planejarDemolirTrecho(x, z);
  if (!r.ok) return r;
  const lotes = new Set();
  for (const t of r.quadrados) for (const q of vizinhos4(t)) if (loteZoneavel(q)) lotes.add(q);
  // tirar a zona: se todos já estão zoneados, o clique desfaz
  const todos = [...lotes];
  const desfazer = todos.length > 0 && todos.every(q => estado.zonas && estado.zonas[q.x + ',' + q.y]);
  return { ...r, lotes: todos, desfazer, ok: todos.length > 0, motivo: todos.length ? '' : 'Não há lote vazio do lado dessa rua.' };
}
function zonearTrecho(x, z) {
  const r = planejarZonearTrecho(x, z);
  if (!r.ok) return r;
  if (!estado.zonas) estado.zonas = {};
  for (const q of r.lotes) { const k = q.x + ',' + q.y; if (r.desfazer) delete estado.zonas[k]; else estado.zonas[k] = 'r'; }
  return r;
}
function crescerZonas() {
  if (!estado.zonas) return 0;
  const vazios = [];
  for (const k in estado.zonas) {
    const [x, y] = k.split(',').map(Number), q = tileEm(x, y);
    if (!q || q.obra || q.tipo !== 'suburbio') { if (q && q.tipo !== 'suburbio') delete estado.zonas[k]; continue; }
    if (areaLiberada(q) && vizinhos4(q).some(v => v.tipo === 'rua')) vazios.push(q);
  }
  // o ritmo acompanha a procura por moradia: quanto mais gente querendo casa, mais obra (no máximo 6 por dia)
  let procura = 0.5;
  try { const p = calcularProcura(); if (p && p.moradia != null) procura = p.moradia > 1 ? p.moradia / 100 : p.moradia; } catch (e) {}
  const chance = 0.08 + 0.3 * Math.max(0, Math.min(1, procura));
  let feitas = 0;
  for (const q of vazios) {
    if (feitas >= 6) break;
    if (Math.random() > chance) continue;
    q.obra = { tipo: 'casa', nivel: 1, moradores: 0, var: Math.floor(Math.random() * 1e6) };
    feitas++;
  }
  if (feitas) recalcular();
  return feitas;
}

// ---------- (ciclo 10) ARRASTAR UM CRUZAMENTO / ponto da via (ideia do mod Move It, só a ideia) ----------
// Pega o ponto da via mais perto (de qualquer via, real ou do jogador); todas as vias que passam nesse ponto mudam juntas.
function noPerto(x, z, raio) {
  let melhor = null;
  for (const v of todasAsVias() || []) for (let k = 0; k < v.p.length; k += 2) {
    const d = Math.hypot(v.p[k] / 20 - x, v.p[k + 1] / 20 - z);
    if (d <= raio && (!melhor || d < melhor.d)) melhor = { d, x: v.p[k] / 20, z: v.p[k + 1] / 20 };
  }
  return melhor;
}
function planejarMoverNo(no, x1, z1) {
  if (!no) return { ok: false, motivo: 'Aponte para um cruzamento ou ponto de uma rua.' };
  const afetadas = [];
  for (const v of todasAsVias()) {
    const ks = [];
    for (let k = 0; k < v.p.length; k += 2) if (Math.hypot(v.p[k] / 20 - no.x, v.p[k + 1] / 20 - no.z) < 0.08) ks.push(k);
    if (ks.length) afetadas.push({ v, ks });
  }
  if (!afetadas.length) return { ok: false, motivo: 'Aponte para um cruzamento ou ponto de uma rua.' };
  const velhos = new Set(), novos = new Set(), linhas = [];
  for (const { v, ks } of afetadas) {
    const larg = LARGURA_DA_CLASSE[v.c] || 0.72;
    for (const t of quadradosDaVia(linhaDensa(linhaDeUmaVia(v)), larg)) velhos.add(t);
    const p = v.p.slice();
    for (const k of ks) { p[k] = Math.round(x1 * 20); p[k + 1] = Math.round(z1 * 20); }
    const l = []; for (let k = 0; k < p.length; k += 2) l.push([p[k] / 20, p[k + 1] / 20]);
    for (const t of quadradosDaVia(linhaDensa(l), larg)) novos.add(t);
    linhas.push({ v, p, l });
  }
  // o que as outras vias usam fica como está
  const outros = new Set();
  const nomes = new Set(afetadas.map(a => a.v));
  for (const o of todasAsVias()) {
    if (nomes.has(o)) continue;
    const lo = linhaDeUmaVia(o);
    if (!lo.some(([a, b]) => Math.abs(a - no.x) < 8 && Math.abs(b - no.z) < 8)) continue;
    for (const t of quadradosDaVia(linhaDensa(lo), LARGURA_DA_CLASSE[o.c] || 0.72)) outros.add(t);
  }
  const r = { ok: true, motivo: '', linhas, novos: [], remover: [], bloqueados: [], derrubar: [], familias: 0, custo: 0 };
  for (const t of novos) {
    if (t.tipo === 'rua') continue;
    let m = null;
    if (!areaLiberada(t)) m = 'Essa área ainda não é da prefeitura.';
    else if (t.tipo !== 'suburbio') m = 'A rua só anda no terreno plano do subúrbio (trilho, canal e morro não).';
    else if (t.obra && !chaoDeGrama(t.obra.tipo)) {
      const d = podeDemolir(t);
      if (!d.ok || OBRAS[t.obra.tipo] && OBRAS[t.obra.tipo].categoria === 'monumento') m = d.motivo || 'Monumento no caminho.';
      else { r.derrubar.push(t); r.familias += d.familias || 0; }
    }
    if (m) { r.bloqueados.push(t); r.motivo = r.motivo || m; } else r.novos.push(t);
  }
  for (const t of velhos) if (!novos.has(t) && !outros.has(t) && t.tipo === 'rua' && !t.trilho && !t.ponte) r.remover.push(t);
  if (r.bloqueados.length) r.ok = false;
  r.custo = Math.round((r.novos.length + r.derrubar.length) * OBRAS.rua.custo);
  if (r.ok && estado.dinheiro < r.custo) { r.ok = false; r.motivo = `Falta dinheiro (custa R$ ${r.custo}).`; }
  return r;
}
function moverNo(no, x1, z1) {
  const r = planejarMoverNo(no, x1, z1);
  if (!r.ok) return r;
  estado.dinheiro -= r.custo;
  for (const t of r.derrubar) if (t.obra && t.obra.moradores > 0) mudarFamilias(t);
  for (const t of r.novos) { t.obra = null; t.tipo = 'rua'; t.area = 'asfalto'; }
  for (const t of r.remover) { t.tipo = 'suburbio'; t.area = 'suburbio'; }
  if (!estado.viasTrocadas) estado.viasTrocadas = {};
  for (const { v, p } of r.linhas) {
    if (v.ref[0] === 'j') estado.vias[v.ref[1]].p = p;
    else estado.viasTrocadas[v.ref[1]] = { c: v.c, o: v.o, p };
  }
  estado.versaoVias = (estado.versaoVias || 0) + 1;
  transito = null;
  recalcular();
  return r;
}

// ---------- (ciclo 11) SETAS DAS FAIXAS (ideia do mod TM:PE): cada clique na chegada de um cruzamento troca a seta ----------
// (01/01, como no TM:PE: "toggle traffic lights") semáforo por cruzamento. Padrão: cruzamento de avenida tem
// semáforo, rotatória não. estado.semaforos = { "x,y": true | false } guarda o que o jogador ligou ou desligou.
function cruzamentoDoQuadrado(t) {
  if (!t || t.tipo !== 'rua' || t.ponte || t.trilho) return false;
  if ((estado.rotatorias || []).some(r => Math.hypot(t.x + 0.5 - r.x / 20, t.y + 0.5 - r.z / 20) < r.r / 20 + 0.9)) return false;
  const f = formaDaRua(t);
  return !!f && f.forma === 'cruz';
}
function temSemaforoNoQuadrado(tx, ty) {
  if (typeof MAPA_REAL === 'undefined' || !MAPA_REAL) return false;
  const t = tileEm(tx, ty);
  if (!cruzamentoDoQuadrado(t)) return false;
  const escolha = (estado.semaforos || {})[tx + ',' + ty];
  if (escolha !== undefined) return escolha;
  return typeof rioPrincipal === 'function' && !!rioPrincipal(t.x, t.y);
}
function trocarSemaforo(x, z) {
  const t = tileEm(Math.floor(x), Math.floor(z));
  if (!cruzamentoDoQuadrado(t)) return { ok: false, motivo: 'Clique no meio de um cruzamento (rotatória não leva semáforo).' };
  const liga = !temSemaforoNoQuadrado(t.x, t.y);
  if (!estado.semaforos) estado.semaforos = {};
  estado.semaforos[t.x + ',' + t.y] = liga;
  estado.versaoVias = (estado.versaoVias || 0) + 1;
  recalcular();
  return { ok: true, liga };
}

const MODOS_SETA = ['frente', 'direita', 'esquerda', 'frente-direita', 'frente-esquerda', 'todas', 'proibido'];
const NOMES_SETA = { frente: 'só em frente', direita: 'só à direita', esquerda: 'só à esquerda', 'frente-direita': 'em frente ou à direita', 'frente-esquerda': 'em frente ou à esquerda', todas: 'todas as direções', proibido: 'proibido passar' };
function trocarSeta(x, z) {
  if (!viaPerto(x, z, 0.6)) return { ok: false, motivo: 'Clique numa rua, perto de um cruzamento.' };
  if (!estado.setas) estado.setas = [];
  let e = null, dm = 0.75;
  for (const s of estado.setas) { const d = Math.hypot(s.x / 20 - x, s.z / 20 - z); if (d < dm) { dm = d; e = s; } }
  let modo;
  if (!e) { e = { x: Math.round(x * 20), z: Math.round(z * 20), m: 'frente' }; estado.setas.push(e); modo = e.m; }
  else {
    const i = MODOS_SETA.indexOf(e.m);
    if (i === MODOS_SETA.length - 1) { estado.setas.splice(estado.setas.indexOf(e), 1); modo = null; }
    else { e.m = MODOS_SETA[i + 1]; modo = e.m; }
  }
  estado.versaoVias = (estado.versaoVias || 0) + 1;
  recalcular();
  return { ok: true, modo, nome: modo ? NOMES_SETA[modo] : 'volta ao normal' };
}
