// =============================================================
// MAPA-RIO.JS — o MAPA REAL (dez/2026): um pedaço de verdade da Zona Norte do Rio.
// Liga com ?mapa=rio no endereço (ou MAPA_REAL_FORCADO = true antes do config.js).
// Os dados vêm de js/mapa-rio-dados.js (gerado por ferramentas/mapa-rio/gerar_mapa.py a partir do
// OpenStreetMap, dos limites de favelas e bairros da Prefeitura/IPP e do relevo de satélite).
//
// Como ler os dados: MAPA_RIO.tipo[j][i] é uma letra por quadrado, com j = y + borda e i = x + borda.
//   s = subúrbio · r = rua · f = favela · m = mata · c = canal/rio · p = ponte · t = trilho · T = rua cruzando o trilho
// x cresce para OESTE e y cresce para NORTE: o canto de trás da tela (0, 0) é o sudeste (Tomás Coelho).
// =============================================================

const RIO_LETRAS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

function rioLetra(x, y) {
  const B = MAPA_RIO.borda, i = x + B, j = y + B;
  const linha = MAPA_RIO.tipo[j];
  if (!linha || i < 0 || i >= linha.length) return null;
  return linha[i];
}
function rioAltura(x, y) {
  const B = MAPA_RIO.borda;
  const l = MAPA_RIO.h[y + B];
  return l ? RIO_LETRAS.indexOf(l[x + B]) : 0;
}
// número da favela (1, 2, ...) ou 0; índice em MAPA_RIO.favelas = número − 1
function rioFavela(x, y) {
  const B = MAPA_RIO.borda, l = MAPA_RIO.favela[y + B];
  if (!l) return 0;
  const k = (x + B) * 2;
  return RIO_LETRAS.indexOf(l[k]) * 62 + RIO_LETRAS.indexOf(l[k + 1]);
}
function rioBairro(x, y) {
  const B = MAPA_RIO.borda, l = MAPA_RIO.bairro[y + B];
  return l ? RIO_LETRAS.indexOf(l[x + B]) : 0;
}
// Nome do bairro e da favela de um quadrado (para o painel e para as facções)
function nomeDoBairroRio(x, y) {
  const b = rioBairro(x, y);
  return b ? MAPA_RIO.bairros[b - 1].nome : null;
}
function favelaRio(x, y) {
  const f = rioFavela(x, y);
  return f ? MAPA_RIO.favelas[f - 1] : null;
}

// O que cada letra vira no jogo
function quadradoDoRio(x, y) {
  const L = rioLetra(x, y) || 's';
  let h = rioAltura(x, y);
  const q = { x, y, h, obra: null };
  switch (L) {
    case 'r': q.tipo = 'rua'; q.area = 'asfalto'; break;
    case 'p': q.tipo = 'rua'; q.area = 'asfalto'; q.ponte = true; q.h = 0; break;
    case 'T': q.tipo = 'rua'; q.area = 'asfalto'; q.trilho = true; break;
    case 't': q.tipo = 'trilho'; q.area = 'ferrovia'; q.trilho = true; break;
    case 'c': q.tipo = 'canal'; q.area = 'agua'; q.h = -1; break;
    case 'f': q.tipo = 'morro'; q.area = 'favela'; q.h = Math.max(1, h); break;
    case 'm': q.tipo = 'mata'; q.area = 'favela'; q.h = Math.max(1, h); break;
    default: q.tipo = 'suburbio'; q.area = 'suburbio';
  }
  return q;
}

function criarTerrenoRio() {
  const tiles = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const q = quadradoDoRio(x, y);
    q.tipoOriginal = q.tipo;
    q.areaMapa = areaDoMapa(x, y);
    const f = rioFavela(x, y);
    if (f && q.area === 'favela') q.favela = f;
    tiles.push(q);
  }
  // as vias reais já vêm prontas: ruas (acima) e os becos e escadarias de verdade das favelas
  // (só os que ligam a uma rua por outros becos: trilha solta no meio da mata ficava com aviso vermelho)
  const naGrade = new Map(tiles.map(t => [t.x + ',' + t.y, t]));
  const ehBeco = t => t && t.tipo === 'morro' && rioBeco(t.x, t.y);
  const ligado = new Set(), fila = [];
  for (const t of tiles) {
    if (!ehBeco(t)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const v = naGrade.get((t.x + a) + ',' + (t.y + b)); return v && v.tipo === 'rua'; })) { ligado.add(t); fila.push(t); }
  }
  while (fila.length) {
    const t = fila.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = naGrade.get((t.x + a) + ',' + (t.y + b)); if (ehBeco(v) && !ligado.has(v)) { ligado.add(v); fila.push(v); } }
  }
  for (const t of ligado) t.obra = { tipo: 'escadaria', nivel: 0, moradores: 0, var: t.x * 31 + t.y * 7 };
  // árvores soltas no subúrbio (como no mapa de sempre)
  for (const t of tiles) {
    if (t.tipo !== 'suburbio') continue;
    if (Math.abs(Math.sin(t.x * 12.9898 + t.y * 78.233) * 43758.5453) % 1 < 0.1) {
      t.obra = { tipo: 'arvore', nivel: 0, moradores: 0, var: t.x * 31 + t.y * 7 };
    }
  }
  return tiles;
}

// Arredores = a cidade real continua em volta (só desenho): os 4 lados, com os mesmos dados
function criarArredoresRio(lista, porPos, raio) {
  const sorte = (x, y, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  for (let y = -raio; y < N + raio; y++) for (let x = -raio; x < N + raio; x++) {
    if (x >= 0 && y >= 0 && x < N && y < N) continue;
    const d = Math.max(-x, -y, x - N + 1, y - N + 1);
    const q = quadradoDoRio(x, y);
    const t = { x, y, h: q.h, fundo: true, distancia: d };
    if (q.tipo === 'morro' || q.tipo === 'mata') {
      t.tipo = 'serra';
      if (q.tipo === 'morro') { t.enfeite = 'favela'; t.semente = Math.floor(sorte(x, y, 6) * 1e6); }
    } else if (q.tipo === 'suburbio') {
      t.tipo = 'lote';
      const r = sorte(x, y, 1);
      t.enfeite = r < 0.4 ? 'sobrado' : r < 0.6 ? 'casa' : r < 0.78 ? 'predio' : r < 0.93 ? 'arvore' : null;
      t.andares = 2 + Math.floor(sorte(x, y, 2) * 3);
      t.semente = Math.floor(sorte(x, y, 3) * 1e6);
    } else {
      t.tipo = q.tipo;
      t.area = 'asfalto';
      t.trilho = !!q.trilho;
      t.ponte = !!q.ponte;
    }
    lista.push(t);
    porPos.set(x + ',' + y, t);
  }
}

// ÁREAS = os BAIRROS de verdade. Começa em Vicente de Carvalho (onde fica o Morro do Juramento);
// os outros bairros são comprados, mais caros quanto mais longe do começo.
const RIO_BAIRRO_INICIAL = 'Vicente de Carvalho';
function areasDoRio() {
  const n = MAPA_RIO.n;
  const soma = {};   // bairro → [quadrados, soma x, soma y]
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const b = rioBairro(x, y);
    if (!b) continue;
    const s = soma[b] || (soma[b] = [0, 0, 0]);
    s[0]++; s[1] += x; s[2] += y;
  }
  // bairro com só uma pontinha no mapa (< 60 quadrados) junta-se ao vizinho maior
  const grandes = Object.keys(soma).filter(b => soma[b][0] >= 60).map(Number);
  const inicial = MAPA_RIO.bairros.findIndex(b => b.nome === RIO_BAIRRO_INICIAL) + 1;
  const [, ix, iy] = soma[inicial].map(v => v / soma[inicial][0]);
  const centro = b => [soma[b][1] / soma[b][0], soma[b][2] / soma[b][0]];
  const dono = {};
  for (const b of Object.keys(soma).map(Number)) {
    if (grandes.includes(b)) { dono[b] = b; continue; }
    const [cx, cy] = centro(b);
    let melhor = grandes[0], dm = Infinity;
    for (const g of grandes) { const [gx, gy] = centro(g); const d = (gx - cx) ** 2 + (gy - cy) ** 2; if (d < dm) { dm = d; melhor = g; } }
    dono[b] = melhor;
  }
  const areas = grandes.map(b => {
    const nome = MAPA_RIO.bairros[b - 1].nome;
    const [cx, cy] = centro(b);
    const dist = Math.hypot(cx - ix, cy - iy);
    const id = b === inicial ? 'inicial' : 'rio' + b;
    const custo = b === inicial ? 0 : Math.round((2500 + dist * 120) / 500) * 500;
    return { id, nome, custo, pop: b === inicial ? 0 : Math.round(80 + dist * 6), bairro: b, nova: false,
      dentro: (x, y) => dono[rioBairro(x, y)] === b,
      descricao: `Bairro de verdade da Zona Norte (${soma[b][0]} quadrados de 40 m).` };
  });
  areas.sort((a, b) => a.custo - b.custo);
  return areas;
}

// ---------- Posição real → quadrado do jogo (o mesmo cálculo do gerar_mapa.py) ----------
function rioParaJogo(lon, lat) {
  const d = MAPA_RIO, lat0 = d.centro[1];
  const MX = 111320 * Math.cos(lat0 * Math.PI / 180), MY = 110574;
  const leste = (lon - d.centro[0]) * MX, norte = (lat - lat0) * MY;
  const g = (d.giro || 0) * Math.PI / 180, c = Math.cos(g), s = Math.sin(g);
  const u = leste * c + norte * s, v = -leste * s + norte * c;
  return [(d.n * d.metros / 2 - u) / d.metros, (d.n * d.metros / 2 + v) / d.metros];
}

// ---------- A PAISAGEM DE LONGE de verdade: serras, Maciço da Tijuca, baía e favelas da cidade toda ----------
function rioLongeValor(x, z, campo) {
  const L = MAPA_RIO.longe;
  if (!L) return 0;
  const fx = (x - L.de) / L.passo - 0.5, fz = (z - L.de) / L.passo - 0.5;
  const a = Math.floor(fx), b = Math.floor(fz), tx = fx - a, tz = fz - b;
  const ler = (i, j) => {
    i = Math.max(0, Math.min(L.n - 1, i)); j = Math.max(0, Math.min(L.n - 1, j));
    const c = L[campo][j][i];
    if (campo === 'favela') return c === '1' ? 1 : 0;
    const v = RIO_LETRAS.indexOf(c);
    return v === 0 ? -2.5 : v - 1;          // 0 = mar
  };
  return ler(a, b) * (1 - tx) * (1 - tz) + ler(a + 1, b) * tx * (1 - tz) + ler(a, b + 1) * (1 - tx) * tz + ler(a + 1, b + 1) * tx * tz;
}
function alturaLongeRio(x, z) {
  const h = rioLongeValor(x, z, 'h');
  // perto do mapa e dos arredores, fica baixinho (os arredores já mostram o relevo de perto)
  const R = RAIO_ARREDORES;
  const dentro = Math.max(-R - 2 - x, x - N - R - 2, -R - 2 - z, z - N - R - 2, 0);
  const borda = Math.min(1, dentro / 10);
  return h * borda - (1 - borda) * 0.08;
}
function pesoFavelaLongeRio(x, z) {
  return rioLongeValor(x, z, 'favela');
}

// Forma do trilho (como formaDaRua): reto em x, reto em y ou pedaço diagonal (o trem real anda torto)
function formaDoTrilho(q) {
  const r = (a, b) => { const v = quadradoEm(a, b); return !!(v && v.trilho); };
  const L = r(q.x - 1, q.y), R = r(q.x + 1, q.y), U = r(q.x, q.y - 1), D = r(q.x, q.y + 1);
  if (L + R + U + D === 2 && (L || R) && (U || D)) return { forma: 'diagonal', dx: R ? 1 : -1, dy: D ? 1 : -1 };
  return { forma: 'reta', eixo: (U || D) && !(L || R) ? 'y' : 'x' };
}

// =============================================================
// CIDADE REAL PRONTA (pedido do dono, 26/12): começa com os bairros como são hoje, para mudar à vontade
// (demolir, trocar, embelezar). Também é o "Testar tudo" do mapa real (com R$ 1 milhão).
// O que vai em cada lote vem de MAPA_RIO.ocupacao (prédios, escolas, bombeiros, polícia, praças, galpões
// e mercados do OpenStreetMap) e MAPA_RIO.beco (os becos e escadarias reais das favelas).
// Onde o mapa não diz nada, é casa (a Zona Norte é toda construída).
// =============================================================
function rioCampo(campo, x, y) {
  const B = MAPA_RIO.borda, l = MAPA_RIO[campo] && MAPA_RIO[campo][y + B];
  return l ? l[x + B] : null;
}
function rioPrincipal(x, y) { return rioCampo('principal', x, y) === '1'; }
function rioBeco(x, y) { return rioCampo('beco', x, y) === '1'; }

// becos reais das favelas: entram também no jogo vazio (são vias de verdade, como as ruas)
function becosReaisRio() {
  for (const t of estado.tiles) {
    if (t.tipo === 'morro' && !t.obra && rioBeco(t.x, t.y)) t.obra = { tipo: 'escadaria', nivel: 0, moradores: 0, var: t.x * 31 + t.y * 7 };
  }
}

function prepararCidadeRio(teste) {
  const sorte = (t, k) => { const v = Math.sin(t.x * 12.9898 + t.y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  const por = (t, tipo, nivel) => {
    t.obra = { tipo, nivel: nivel || 0, moradores: 0, var: Math.floor(sorte(t, 9) * 1e6) };
    if (OBRAS[tipo] && OBRAS[tipo].nomes) t.obra.nome = OBRAS[tipo].nomes[t.obra.var % OBRAS[tipo].nomes.length];
  };
  const pode = (tipo, t) => OBRAS[tipo] && !motivoLugar(tipo, t);
  if (teste) {
    estado.modoTeste = true;
    estado.dinheiro = TESTE_DINHEIRO;
  }
  estado.popMaxima = TESTE_POPULACAO;   // a cidade real já tem de tudo: tudo liberado
  for (const a of AREAS) estado.areas[a.id] = true;   // liberdade total: todos os bairros já são da prefeitura
  estado.objetivo = OBJETIVOS.length;
  for (const t of estado.tiles) if (t.obra && t.obra.tipo === 'arvore') t.obra = null;
  const morro = estado.tiles.filter(t => t.tipo === 'morro');
  const sub = estado.tiles.filter(t => t.tipo === 'suburbio');
  const ruaPrincipalAoLado = t => vizinhos4(t).some(v => v.tipo === 'rua' && rioPrincipal(v.x, v.y));

  // 1) FAVELAS: os becos reais; onde a casa ficaria sem acesso, uma escadaria a cada 3 (como o morador abre)
  becosReaisRio();
  const acessoFavela = t => vizinhos4(t).some(v => v.tipo === 'rua' || (v.obra && v.obra.tipo === 'escadaria'));
  for (const t of morro) if (!t.obra && !acessoFavela(t) && (t.x + 2 * t.y) % 3 === 0) por(t, 'escadaria');

  // 1b) MARCOS no lugar de verdade (posição do OpenStreetMap passada para o jogo com rioParaJogo): Mercadão de Madureira,
  //     Parque Madureira, a igreja de N. S. da Apresentação (Irajá), metrô nas estações da Linha 2 e BRT em Vicente de
  //     Carvalho e no Mercadão. Vão ANTES das casas; se o lugar exato não dá, o lote livre mais perto (até 6 quadrados).
  const metroEm = new Set();
  const livre3 = t => {
    const pecas = pecasDoMonumento(t, 3);
    return pecas.length === 9 && pecas.every(p => p.tipo === 'suburbio' && !p.obra) && pecas.some(p => vizinhos4(p).some(v => v.tipo === 'rua'));
  };
  const marcoPerto = (tipo, gx, gy, nome) => {
    const grande = OBRAS[tipo] && OBRAS[tipo].tamanho;
    let melhor = null, dm = 6.5;
    for (const t of sub) {
      const d = Math.hypot(t.x + 0.5 - gx, t.y + 0.5 - gy);
      if (d >= dm || t.obra) continue;
      if (grande ? livre3(t) : pode(tipo, t) && naBeiraDaRua(t)) { dm = d; melhor = t; }
    }
    if (!melhor) return null;
    por(melhor, tipo);
    if (nome) melhor.obra.nome = nome;
    if (grande) for (const q of pecasDoMonumento(melhor, 3)) if (q !== melhor) q.obra = { tipo: 'parte', de: [melhor.x, melhor.y], nivel: 0, moradores: 0, var: melhor.obra.var };
    return melhor;
  };
  if (OBRAS.mercadao) {
    marcoPerto('mercadao', ...rioParaJogo(-43.33669, -22.87091));
    marcoPerto('parquemadureira', ...rioParaJogo(-43.34125, -22.86823));
    marcoPerto('igrejairaja', ...rioParaJogo(-43.32632, -22.83158));
    for (const e of MAPA_RIO.estacoes) {
      if (!e.metro || e.x < 0 || e.y < 0 || e.x >= N || e.y >= N) continue;
      if (marcoPerto('metro', e.x, e.y, 'Metrô ' + e.nome)) metroEm.add(e.nome);
    }
    marcoPerto('brt', ...rioParaJogo(-43.31294, -22.85402), 'BRTalvez Vicente de Carvalho');
    marcoPerto('brt', ...rioParaJogo(-43.33691, -22.87323), 'BRTalvez Mercadão');
  }

  // 2) o que o mapa real diz que existe em cada lote
  const servico = { E: 'escola', B: 'bombeiros', D: 'delegacia', S: 'shopping', M: 'supermercado', P: 'praca' };
  for (const t of sub) {
    if (t.obra) continue;
    const o = rioCampo('ocupacao', t.x, t.y);
    let tipo = servico[o];
    if (o === 'E' && ruaPrincipalAoLado(t) && sorte(t, 3) < 0.35) tipo = 'ciep';   // CIEP fica nas avenidas
    if (o === 'G') tipo = sorte(t, 4) < 0.6 ? 'galpao' : 'fabrica';
    if (tipo && pode(tipo, t)) por(t, tipo);
  }
  for (const t of morro) {
    if (t.obra) continue;
    const o = rioCampo('ocupacao', t.x, t.y);
    if (o === 'E' && pode('escola', t)) por(t, 'escola');
    else if (o === 'D' && pode('cabine', t)) por(t, 'cabine');
  }
  // 3) as ESTAÇÕES de trem e metrô de verdade: no lote livre mais perto, encostado no trilho
  for (const e of MAPA_RIO.estacoes) {
    if (e.x < 0 || e.y < 0 || e.x >= N || e.y >= N || metroEm.has(e.nome)) continue;
    let melhor = null, dm = 9;
    for (const t of sub) {
      if (t.obra) continue;
      const d = Math.hypot(t.x + 0.5 - e.x, t.y + 0.5 - e.y);
      if (d < dm && pode('estacao', t)) { dm = d; melhor = t; }
    }
    if (melhor) { por(melhor, 'estacao'); melhor.obra.nome = 'Estação ' + e.nome; }
  }
  // 4) COMÉRCIO nas avenidas (no subúrbio do Rio, quase toda avenida tem loja embaixo) e ônibus a cada tanto
  const lojas = ['padaria', 'farmacia', 'lanchonete', 'roupa', 'celular', 'mercadinho', 'birosca', 'bebidas', 'salao', 'acougue', 'hortifruti', 'oficina', 'gas'];
  for (const t of sub) {
    if (t.obra || !ruaPrincipalAoLado(t)) continue;
    const r = sorte(t, 5);
    if (r < 0.07 && pode('onibus', t)) por(t, 'onibus');
    else if (r < 0.55) { const tipo = lojas[Math.floor(sorte(t, 6) * lojas.length)]; if (pode(tipo, t)) por(t, tipo); }
  }
  // comércio miúdo nas ruas de dentro e na favela (birosca, salão, mercadinho), mototáxi e caixa d'água no morro
  for (const t of sub) if (!t.obra && naBeiraDaRua(t) && sorte(t, 7) < 0.06) { const tipo = ['birosca', 'mercadinho', 'salao', 'padaria', 'oficina'][Math.floor(sorte(t, 8) * 5)]; if (pode(tipo, t)) por(t, tipo); }
  for (const t of morro) {
    if (t.obra || !acessoFavela(t)) continue;
    const r = sorte(t, 10);
    if (r < 0.04 && pode('mototaxi', t)) por(t, 'mototaxi');
    else if (r < 0.10 && pode('caixa', t)) por(t, 'caixa');
    else if (r < 0.17) { const tipo = ['birosca', 'mercadinho', 'salao', 'padaria', 'bebidas', 'celular'][Math.floor(sorte(t, 11) * 6)]; if (pode(tipo, t)) por(t, tipo); }
  }
  // 5) CASAS em todo o resto: prédio onde o mapa tem prédio de apartamentos; casa e sobrado no resto
  for (const t of sub) {
    if (t.obra) continue;
    if (!naBeiraDaRua(t)) { por(t, sorte(t, 12) < 0.25 ? 'praca' : 'arvore'); continue; }   // miolo de quarteirão: quintal
    const o = rioCampo('ocupacao', t.x, t.y);
    const r = sorte(t, 13);
    const nivel = o === 'A' ? (r < 0.5 ? 4 : 3) : ruaPrincipalAoLado(t) ? (r < 0.3 ? 3 : 2) : (r < 0.15 ? 3 : r < 0.6 ? 2 : 1);
    por(t, 'casa', Math.min(nivel, nivelMaximo(t)));
  }
  for (const t of morro) {
    if (t.obra) continue;
    if (!acessoFavela(t)) continue;
    const r = sorte(t, 14);
    // favela consolidada da Zona Norte: quase tudo de alvenaria, 2–3 andares, alguma de 4
    por(t, 'casa', r < 0.1 ? 1 : r < 0.3 ? 2 : r < 0.6 ? 3 : r < 0.88 ? 4 : 5);
  }
  // 6) a casa do morro que ficou sem caminho até a rua ganha uma escadaria até a escadaria (ou rua) mais perto que
  //    já chega lá, e onde falta água entra uma caixa d'água — senão o morro ficava coberto de avisos vermelhos
  recalcular();
  const chega = v => v && (v.tipo === 'rua' || (v.obra && v.obra.tipo === 'escadaria' && v.acesso));
  for (let volta = 0; volta < 3; volta++) {
    let mexeu = 0;
    for (const t of morro) {
      if (!t.obra || t.obra.tipo !== 'casa' || t.acesso || vizinhos4(t).some(chega)) continue;
      // busca em largura pelo morro até um quadrado encostado em quem chega
      const de = new Map([[t, null]]), fila = [t];
      let fim = null;
      while (fila.length && !fim) {
        const a = fila.shift();
        if (de.size > 400) break;
        for (const v of vizinhos4(a)) {
          if (de.has(v) || v.tipo !== 'morro') continue;
          if (v.obra && !['casa', 'escadaria', 'arvore'].includes(v.obra.tipo)) continue;
          de.set(v, a); fila.push(v);
          if (vizinhos4(v).some(chega)) { fim = v; break; }
        }
      }
      for (let c = fim; c && c !== t; c = de.get(c)) { c.obra = null; por(c, 'escadaria'); mexeu++; }
    }
    if (!mexeu) break;
    recalcular();
  }
  const R = OBRAS.caixa.raio || 3;
  const perto = (o, c) => Math.hypot(o.x - c.x, o.y - c.y) <= R;
  for (let volta = 0; volta < 6; volta++) {
    let secas = morro.filter(t => t.obra && t.obra.tipo === 'casa' && t.acesso && !t.agua);
    if (!secas.length) break;
    // a caixa vai na casa que cobre mais casas secas; várias de uma vez, sem uma cobrir a outra
    while (secas.length) {
      let melhor = null, mv = 0;
      for (const c of secas) { const n = secas.filter(o => perto(o, c)).length; if (n > mv) { mv = n; melhor = c; } }
      melhor.obra = null; por(melhor, 'caixa');
      secas = secas.filter(o => !perto(o, melhor));
    }
    recalcular();
  }
  // beco do OSM que não liga a nada (trilha no meio da mata) sai: era só aviso vermelho no morro
  for (const t of morro) if (t.obra && t.obra.tipo === 'escadaria' && !t.conectado) t.obra = null;
  // o que sobrou sem caminho até a rua (poucos lotes presos atrás de outros) vira lote vazio: sem aviso vermelho
  recalcular();
  for (const t of estado.tiles) {
    const o = t.obra;
    if (o && !t.acesso && (o.tipo === 'casa' || ehComercio(o.tipo) || ehTransporte(t) || ehServico(o.tipo) || ehIndustria(o.tipo))) t.obra = null;
  }
  const casas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa');
  for (const t of casas) t.obra.moradores = Math.round(capacidadeDe(t) * 0.85);
  recalcular();
  estado.popMaxima = Math.max(estado.popMaxima || 0, resumo().populacao);
  noticiar(teste ? 'Prefeitura inaugura a Zona Norte inteira para "teste de qualidade"; oposição pede CPI do canteiro de obras'
    : 'Novo prefeito assume a Zona Norte como ela é: "agora é arregaçar as mangas", diz, de terno, sem arregaçar nada');
}
