// =============================================================
// INTERFACE.JS — Botões, mouse, teclado, painéis e mensagens.
// =============================================================

const ui = {
  ferramenta: 'selecionar',
  hover: null,          // quadrado sob o mouse
  selecionado: null,    // quadrado clicado com a ferramenta "Olhar"
  mouse: { x: 0, y: 0 },
  arrastando: null,     // { botao, x, y, camX, camY, moveu }
  pintando: false,      // segurando o botão com escadaria/demolir
  ultimoTileAcao: null,
  mapaTerritorio: false, // modo que pinta as zonas com a cor de cada facção (tecla T)
  mapaCalor: null,       // v0.8: mapa de calor ligado (id do modo: 'valor', 'satisfacao'...) ou null (tecla M)
  abaGrupo: {},          // aba do catálogo lembrada por grupo (ex.: Comércio → 'basico')
};

const $ = id => document.getElementById(id);

// ---------- Mensagens ----------

let ultimaMensagem = { texto: '', quando: 0 };
function avisar(texto, tipo = 'info') {
  const agora = performance.now();
  if (texto === ultimaMensagem.texto && agora - ultimaMensagem.quando < 1500) return; // evita repetir
  ultimaMensagem = { texto, quando: agora };
  const caixa = $('mensagens');
  const div = document.createElement('div');
  div.className = 'mensagem ' + tipo;
  div.textContent = texto;
  caixa.appendChild(div);
  while (caixa.children.length > 4) caixa.removeChild(caixa.firstChild);
  setTimeout(() => div.classList.add('sumindo'), 5500);
  setTimeout(() => div.remove(), 6200);
}

function mostrarSalvo() {
  const el = $('indicador-salvo');
  el.textContent = '💾 Salvo';
  el.classList.add('visivel');
  clearTimeout(mostrarSalvo.timer);
  mostrarSalvo.timer = setTimeout(() => el.classList.remove('visivel'), 1500);
}

// ---------- Barra de ferramentas ----------

// Ícones da barra e do catálogo: SVG traçado (nada de emoji como ícone principal).
// O mesmo desenho serve à barra inferior e ao cabeçalho do catálogo.
const ICONES_SVG = {
  selecionar: '<path d="M2.8 12S6.3 6 12 6s9.2 6 9.2 6-3.5 6-9.2 6S2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  vias: '<path d="M4 20h4v-4h4v-4h4V8h4"/><path d="M3 20h18"/>',
  casa: '<path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5h4v5"/>',
  caixa: '<path d="M12 3.5c3 3.5 6 6.9 6 10a6 6 0 0 1-12 0c0-3.1 3-6.5 6-10Z"/>',
  comercio: '<path d="M4.5 8.5h15l-1 11.5h-13l-1-11.5Z"/><path d="M8.5 8.5V6.8a3.5 3.5 0 0 1 7 0v1.7"/>',
  asfalto: '<path d="M9 4 6 20M15 4l3 16"/><path d="M12 5v3M12 11v3M12 17v3"/>',
  transporte: '<rect x="4" y="4.5" width="16" height="12" rx="2"/><path d="M4 11h16M8 20v-2.5M16 20v-2.5"/><circle cx="7.5" cy="14" r="1"/><circle cx="16.5" cy="14" r="1"/>',
  decoracao: '<path d="M12 20v-5"/><path d="M12 15c-4 0-6.5-2.5-6.5-5.5S8 4 12 4s6.5 2.5 6.5 5.5S16 15 12 15Z"/>',
  servicos: '<path d="M3.5 9.5 12 4l8.5 5.5"/><path d="M5 9.5V19M9 9.5V19M15 9.5V19M19 9.5V19"/><path d="M3 20h18"/>',
  industria: '<path d="M3.5 20V10l5 3V10l5 3V6h3v14"/><path d="M3.5 20h17"/><path d="M16.5 6h3.5v14"/>',
  monumentos: '<path d="M3.5 20V10a8.5 8.5 0 0 1 17 0v10"/><path d="M7.5 20v-9a4.5 4.5 0 0 1 9 0v9"/><path d="M2.5 20h19"/>',
  subir: '<path d="M12 20V5"/><path d="m6.5 10.5 5.5-5.5 5.5 5.5"/><path d="M5 20h14"/>',
  demolir: '<path d="m13.5 4.5 6 6-2.8 2.8-6-6 2.8-2.8Z"/><path d="m10.7 10.7-6.2 6.2 2.6 2.6 6.2-6.2"/>',
  obra: '<path d="M4 20V8l8-4 8 4v12"/><path d="M4 20h16M9 20v-6h6v6"/>',
  chevronBaixo: '<path d="m6 9 6 6 6-6"/>',
  chevronCima: '<path d="m6 15 6-6 6 6"/>',
  cadeado: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/>',
  visto: '<path d="m5 12 4.5 4.5L19 7.5"/>',
};

function iconeSvg(nome, classe) {
  return `<svg class="icone-svg${classe ? ' ' + classe : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONES_SVG[nome] || ICONES_SVG.obra}</svg>`;
}

// Subcategorias são só de apresentação (o jogo não muda): agrupam as opções que já existem.
// Comércio segue o catálogo aprovado (Básico / Alimentação / Varejo / Serviços).
const SUBCATEGORIAS = {
  comercio: [
    { id: 'basico', nome: 'Básico', itens: ['birosca', 'mercadinho', 'hortifruti', 'roupa', 'celular'] },
    { id: 'alimentacao', nome: 'Alimentação', itens: ['pipoca', 'padaria', 'acougue'] },
    { id: 'varejo', nome: 'Varejo', itens: ['gas', 'bebidas', 'oficina'] },
    { id: 'servicos', nome: 'Serviços', itens: ['salao', 'largo'] },
  ],
};

// Devolve as subcategorias do grupo, mas só se TODAS as opções estiverem classificadas uma única vez.
// Se o config ganhar/retirar uma loja, a interface volta sozinha à lista completa (sem inventar aba).
function subcategoriasDe(grupo) {
  const abas = grupo && SUBCATEGORIAS[grupo.id];
  if (!abas) return null;
  const vistas = new Set();
  for (const aba of abas) for (const id of aba.itens) {
    if (!grupo.grupo.includes(id) || vistas.has(id)) return null;
    vistas.add(id);
  }
  return vistas.size === grupo.grupo.length ? abas : null;
}

function textoPreco(id) {
  if (id === 'casa') return `R$ ${OBRAS.casa.custo} / ${OBRAS.casa.custoSuburbio}`;
  return `R$ ${OBRAS[id].custo.toLocaleString('pt-BR')}`;
}

// Cria um botão da barra inferior: ícone traçado + nome. O preço fica no catálogo e no balão do mouse.
function criarBotaoBarra(f) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'ferramenta' + (f.grupo ? ' grupo' : '');
  botao.dataset.id = f.id;
  const obra = OBRAS[f.id];
  botao.title = f.grupo
    ? `${f.nome}: ${f.grupo.length} opções (tecla ${f.tecla})`
    : `${f.nome}${obra ? ' — ' + textoPreco(f.id) : ''} (tecla ${f.tecla})`;
  botao.innerHTML = iconeSvg(f.id) + `<span class="nome">${f.nome}</span>`;
  botao.addEventListener('click', () => {
    // clicar de novo no grupo já aberto recolhe/abre a lista de opções
    const jaAberto = Boolean(f.grupo) && grupoDe(ui.ferramenta) === f && !$('sub-ferramentas').classList.contains('escondido');
    if (jaAberto) alternarSubBarra();
    else escolherFerramenta(f.id);
  });
  return botao;
}

// Separadores discretos entre grupos funcionais (modo / construir / serviços / ações).
const SEPARADOR_DEPOIS = new Set(['caixa', 'asfalto', 'monumentos']);

// O grupo (Comércio ou Praças) a que uma construção pertence
function grupoDe(id) {
  return FERRAMENTAS.find(f => f.grupo && f.grupo.includes(id));
}

function montarFerramentas() {
  ui.escolhaGrupo = ui.escolhaGrupo || {};
  ui.abaGrupo = ui.abaGrupo || {};
  const barra = $('barra-ferramentas');
  barra.innerHTML = '';
  for (const f of FERRAMENTAS) {
    if (f.grupo) ui.escolhaGrupo[f.id] = ui.escolhaGrupo[f.id] || f.grupo[0];
    barra.appendChild(criarBotaoBarra(f));
    if (SEPARADOR_DEPOIS.has(f.id)) {
      const sep = document.createElement('span');
      sep.className = 'separador';
      sep.setAttribute('aria-hidden', 'true');
      barra.appendChild(sep);
    }
  }
  escolherFerramenta(ui.ferramenta);
}

// O catálogo contextual do grupo aberto (Comércio, Praças...).
// Cabeçalho (categoria + abas + recolher) e cartas compactas; a altura máxima e o scroll ficam no CSS.
let subBarraGrupo = null;

function montarSubBarra(grupo) {
  const sub = $('sub-ferramentas');
  if (!grupo) { sub.classList.add('escondido'); subBarraGrupo = null; return; }
  sub.classList.remove('escondido');
  if (subBarraGrupo === grupo.id) { atualizarSubBarraRecolher(grupo); return; }
  subBarraGrupo = grupo.id;
  sub.classList.remove('recolhida'); // trocar de categoria sempre abre o painel
  sub.innerHTML = '';

  const abas = subcategoriasDe(grupo);
  const cab = document.createElement('div');
  cab.className = 'sub-cabecalho';
  const area = document.createElement('div');
  area.className = 'sub-titulo-area';
  cab.appendChild(area);

  if (abas) {
    const nav = document.createElement('div');
    nav.className = 'cat-abas';
    nav.setAttribute('role', 'tablist');
    nav.setAttribute('aria-label', `Categorias de ${grupo.nome}`);
    for (const aba of abas) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat-aba';
      b.dataset.aba = aba.id;
      b.setAttribute('role', 'tab');
      b.innerHTML = `${aba.nome}<small>${aba.itens.length}</small>`;
      b.addEventListener('click', () => mostrarAba(grupo, aba.id, abas));
      nav.appendChild(b);
    }
    cab.appendChild(nav);
  }

  const recolher = document.createElement('button');
  recolher.type = 'button';
  recolher.className = 'sub-recolher';
  recolher.title = 'Recolher o catálogo para ver o mapa inteiro (a ferramenta continua ativa)';
  recolher.addEventListener('click', () => alternarSubBarra());
  cab.appendChild(recolher);
  sub.appendChild(cab);

  const lista = document.createElement('div');
  lista.className = 'sub-lista';
  lista.setAttribute('role', 'listbox');
  lista.setAttribute('aria-label', grupo.nome);
  for (const id of grupo.grupo) lista.appendChild(criarCarta(id, abas));
  lista.addEventListener('scroll', atualizarSubBarraRolagem);
  sub.appendChild(lista);

  // aba inicial: a última usada; senão a da ferramenta ativa; senão a primeira
  let aba = abas ? ui.abaGrupo[grupo.id] : null;
  if (abas && !abas.some(a => a.id === aba)) {
    const daFerramenta = abas.find(a => a.itens.includes(ui.ferramenta));
    aba = daFerramenta ? daFerramenta.id : abas[0].id;
  }
  atualizarSubBarraRecolher(grupo);
  if (abas) mostrarAba(grupo, aba, abas);
  else ajustarColunasSubBarra();
  requestAnimationFrame(atualizarSubBarraRolagem);
}

// Cria uma carta do catálogo: miniatura gerada pelo próprio jogo, nome, preço e estado.
function criarCarta(id, abas) {
  const o = OBRAS[id] || (typeof ITENS_VIA !== 'undefined' && ITENS_VIA[id]);
  const livre = desbloqueado(id);
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'ferramenta carta';
  botao.dataset.id = id;
  if (abas) {
    const aba = abas.find(a => a.itens.includes(id));
    if (aba) botao.dataset.aba = aba.id;
  }
  const c = document.createElement('canvas');
  c.width = 56; c.height = 46;
  c.className = 'carta-icone';
  desenharIcone(c, id);
  const nome = document.createElement('span');
  nome.className = 'carta-nome';
  nome.textContent = o.nome;
  const preco = document.createElement('span');
  preco.className = 'carta-preco';
  preco.textContent = textoPreco(id);
  botao.append(c, nome, preco);
  if (livre) {
    const marca = document.createElement('span');
    marca.className = 'carta-marca';
    marca.innerHTML = iconeSvg('visto');
    botao.appendChild(marca);
  } else {
    botao.classList.add('bloqueada');
    const req = document.createElement('span');
    req.className = 'carta-requisito';
    req.innerHTML = iconeSvg('cadeado') + `<span>${o.desbloqueio} hab.</span>`;
    botao.appendChild(req);
  }
  botao.title = livre
    ? `${o.descricao} — ${textoPreco(id)}`
    : `Liberado quando a cidade chegar a ${o.desbloqueio} moradores. ${o.descricao}`;
  botao.setAttribute('aria-pressed', id === ui.ferramenta ? 'true' : 'false');
  botao.addEventListener('click', () => {
    if (!desbloqueado(id)) {
      avisar(`${o.nome}: liberado com ${o.desbloqueio} moradores (a cidade já teve ${estado.popMaxima}).`, 'erro');
      return;
    }
    escolherFerramenta(id);
  });
  return botao;
}

// Mostra só as cartas da aba escolhida; a ferramenta ativa continua valendo.
function mostrarAba(grupo, abaId, abas) {
  const sub = $('sub-ferramentas');
  if (!sub || !abas) return;
  if (!abas.some(a => a.id === abaId)) abaId = abas[0].id;
  const abaAnterior = ui.abaGrupo[grupo.id];
  ui.abaGrupo[grupo.id] = abaId;
  for (const b of sub.querySelectorAll('.cat-aba')) {
    const ativa = b.dataset.aba === abaId;
    b.classList.toggle('ativa', ativa);
    b.setAttribute('aria-selected', ativa ? 'true' : 'false');
  }
  for (const b of sub.querySelectorAll('.sub-lista .carta')) b.hidden = b.dataset.aba !== abaId;
  if (abaAnterior !== abaId) {
    const lista = sub.querySelector('.sub-lista');
    if (lista) { lista.scrollTop = 0; lista.scrollLeft = 0; }
  }
  ajustarColunasSubBarra();
  requestAnimationFrame(atualizarSubBarraRolagem);
}

// Largura do painel = número de cartas visíveis (no máximo 7, e só as que cabem na janela).
function ajustarColunasSubBarra() {
  const sub = $('sub-ferramentas');
  if (!sub) return;
  const visiveis = [...sub.querySelectorAll('.sub-lista .carta')].filter(b => !b.hidden).length;
  const cabem = Math.max(1, Math.floor((window.innerWidth - 48) / 110));
  sub.style.setProperty('--colunas', Math.max(1, Math.min(visiveis || 1, 7, cabem)));
}

// Recolhe/abre o painel de opções (a ferramenta escolhida continua valendo)
function alternarSubBarra() {
  const sub = $('sub-ferramentas');
  sub.classList.toggle('recolhida');
  const grupo = FERRAMENTAS.find(f => f.id === subBarraGrupo);
  const abas = grupo && subcategoriasDe(grupo);
  // ao abrir, mostra a aba da ferramenta ativa (pode ter mudado pelo teclado com o painel recolhido)
  if (!sub.classList.contains('recolhida') && abas) mostrarAba(grupo, ui.abaGrupo[grupo.id] || abas[0].id, abas);
  atualizarSubBarraRecolher(grupo);
}

// Cabeçalho: aberto mostra a categoria e o número de opções; recolhido mostra a ferramenta ativa e o caminho de volta.
function atualizarSubBarraRecolher(grupo) {
  const sub = $('sub-ferramentas');
  const b = sub.querySelector('.sub-recolher');
  if (!b) return;
  grupo = grupo || FERRAMENTAS.find(f => f.id === subBarraGrupo);
  const recolhida = sub.classList.contains('recolhida');
  b.setAttribute('aria-expanded', String(!recolhida));
  const area = sub.querySelector('.sub-titulo-area');
  if (recolhida) {
    const o = OBRAS[ui.ferramenta];
    const f = FERRAMENTAS.find(x => x.id === ui.ferramenta);
    const nome = o ? o.nome : (f ? f.nome : 'Ferramenta');
    const detalhe = o ? ` · ${textoPreco(ui.ferramenta)}` : '';
    if (area) area.innerHTML = iconeSvg(o ? ui.ferramenta : (f ? f.id : 'obra'), 'icone-grupo') + `<span class="sub-titulo">${nome}${detalhe}</span>`;
    b.innerHTML = iconeSvg('chevronCima') + '<span>Mostrar</span>';
    b.title = 'Abrir o catálogo e ver todas as opções';
  } else {
    const n = grupo ? grupo.grupo.length : 0;
    const texto = grupo ? `${grupo.nome} · ${n} ${n === 1 ? 'opção' : 'opções'}` : '';
    if (area) area.innerHTML = iconeSvg(grupo ? grupo.id : 'obra', 'icone-grupo') + `<span class="sub-titulo">${texto}</span>`;
    b.innerHTML = iconeSvg('chevronBaixo') + '<span>Recolher</span>';
    b.title = 'Recolher o catálogo para ver o mapa inteiro (a ferramenta continua ativa)';
  }
  requestAnimationFrame(atualizarSubBarraRolagem);
}

// "tem mais embaixo/ao lado": liga a sombra que avisa que a lista rola
function atualizarSubBarraRolagem() {
  const sub = $('sub-ferramentas');
  const l = sub.querySelector('.sub-lista');
  if (!l || sub.classList.contains('recolhida')) return;
  const vertical = l.scrollHeight > l.clientHeight + 2;
  const horizontal = l.scrollWidth > l.clientWidth + 2;
  const fimV = l.scrollTop + l.clientHeight >= l.scrollHeight - 2;
  const fimH = l.scrollLeft + l.clientWidth >= l.scrollWidth - 2;
  sub.classList.toggle('tem-mais', (vertical && !fimV) || (horizontal && !fimH));
}

// A barra de baixo muda de altura (nomes em 2 linhas, celular): o painel de opções fica sempre logo acima dela
function acompanharAlturaDaBarra() {
  const barra = $('barra-ferramentas');
  const medir = () => document.documentElement.style.setProperty('--barra-h', Math.ceil(barra.getBoundingClientRect().height) + 'px');
  medir();
  window.addEventListener('resize', () => { medir(); ajustarColunasSubBarra(); });
  if (window.ResizeObserver) new ResizeObserver(medir).observe(barra);
}

// Nada que acontece em cima dos painéis de baixo (rodinha, clique, toque) chega ao mapa
function isolarPaineisDoMapa() {
  for (const id of ['sub-ferramentas', 'barra-ferramentas']) {
    const el = $(id);
    for (const ev of ['wheel', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend']) {
      el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    }
  }
}

function escolherFerramenta(id) {
  // clicar num grupo escolhe a última opção usada dele (se ainda estiver bloqueada, a primeira livre)
  ui.escolhaGrupo = ui.escolhaGrupo || {};
  ui.abaGrupo = ui.abaGrupo || {};
  const f = FERRAMENTAS.find(x => x.id === id);
  if (f && f.grupo) {
    ui.escolhaGrupo[f.id] = ui.escolhaGrupo[f.id] || f.grupo[0]; // estado limpo (testes/novo jogo)
    id = ui.escolhaGrupo[f.id];
    if (!desbloqueado(id)) id = f.grupo.find(desbloqueado) || f.grupo[0];
  }
  const grupo = grupoDe(id);
  if (grupo) {
    ui.escolhaGrupo[grupo.id] = id;
    const abas = subcategoriasDe(grupo);
    const aba = abas && abas.find(a => a.itens.includes(id));
    if (aba) ui.abaGrupo[grupo.id] = aba.id; // a aba acompanha a ferramenta (teclado/categoria)
  }
  ui.ferramenta = id;
  montarSubBarra(grupo);
  // o grupo já estava aberto: garante que a aba da ferramenta escolhida está à vista
  if (grupo && ui.abaGrupo[grupo.id] && !$('sub-ferramentas').classList.contains('recolhida')) {
    const abas = subcategoriasDe(grupo);
    const atual = $('sub-ferramentas').querySelector('.cat-aba.ativa');
    if (abas && (!atual || atual.dataset.aba !== ui.abaGrupo[grupo.id])) mostrarAba(grupo, ui.abaGrupo[grupo.id], abas);
  }
  document.querySelectorAll('#barra-ferramentas .ferramenta').forEach(b =>
    b.classList.toggle('ativa', b.dataset.id === id || Boolean(grupo && b.dataset.id === grupo.id)));
  document.querySelectorAll('#sub-ferramentas .ferramenta').forEach(b => {
    const ativa = b.dataset.id === id;
    b.classList.toggle('ativa', ativa);
    b.setAttribute('aria-pressed', ativa ? 'true' : 'false');
  });
  canvas.style.cursor = id === 'selecionar' ? 'grab' : 'crosshair';
  if (id !== 'selecionar') ui.selecionado = null;
}

// ---------- Ações no mapa ----------

function aplicarFerramenta(t) {
  if (!t) return;
  const f = ui.ferramenta;
  if (f === 'selecionar') ui.selecionado = t;
  else if (OBRAS[f]) construir(f, t);
  else if (f === 'subir') subirAndar(t);
  else if (f === 'demolir') demolir(t);
}

// Arrastando o mouse: aplica a ferramenta até o quadrado novo. Rua e escadaria preenchem o caminho
// em "escadinha" (quadrados encostados pelo lado), assim arrastar na diagonal faz uma rua diagonal ligada.
function pintarAte(t) {
  const antes = ui.ultimoTileAcao;
  ui.ultimoTileAcao = t;
  if (!t) return;
  if (antes && (ui.ferramenta === 'rua' || ui.ferramenta === 'escadaria') && distancia(antes, t) <= 6) {
    const caminho = quadradosDaLinha([[antes.x, antes.y], [t.x, t.y]]).slice(1).map(([x, y]) => tileEm(x, y));
    // no meio do caminho, quadrado que já é rua (ou não dá) é pulado sem mensagem de erro
    for (const q of caminho) if (q === t || podeConstruir(ui.ferramenta, q).ok) aplicarFerramenta(q);
  } else {
    aplicarFerramenta(t);
  }
}

// Pode fazer a ação no quadrado sob o mouse? (para pintar de branco ou vermelho)
function avaliarHover() {
  const t = ui.hover, f = ui.ferramenta;
  if (!t) return null;
  if (OBRAS[f]) return podeConstruir(f, t);
  if (f === 'subir') return podeSubir(t);
  if (f === 'demolir') return podeDemolir(t);
  return { ok: true };
}
function validadeHover() {
  const r = avaliarHover();
  return !r || r.ok;
}

// ---------- Câmera ----------

// Descobre qual quadrado está sob o mouse.
// Para construir, só conta o chão (assim dá para clicar atrás de uma casa alta).
// Para olhar/subir/demolir, a construção inteira conta.
function tileNaTela(mx, my) {
  if (modo3dAtivo()) return tileNaTela3d(mx, my);
  const wx = (mx - camera.x) / camera.zoom, wy = (my - camera.y) / camera.zoom;
  const contaObras = !OBRAS[ui.ferramenta];
  for (let i = ordem.length - 1; i >= 0; i--) {
    const t = ordem[i];
    if (t.fundo) continue; // arredores: só enfeite, não dá para clicar
    // o terreno é inclinado: cada canto tem a sua altura (+ a altura da construção)
    const k = cantosDe(t), extra = contaObras ? alturaObra(t) / HZ : 0;
    const hex = [
      projetar(t.x, t.y, k[0] + extra), projetar(t.x + 1, t.y, k[1] + extra), projetar(t.x + 1, t.y, FUNDO),
      projetar(t.x + 1, t.y + 1, FUNDO), projetar(t.x, t.y + 1, FUNDO), projetar(t.x, t.y + 1, k[3] + extra),
    ];
    if (dentroDoPoligono(wx, wy, hex)) return t;
  }
  return null;
}

function dentroDoPoligono(px, py, pts) {
  let dentro = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

function ajustarTamanho() {
  // no celular a tela tem muitos pixels: limitamos a 2x para o jogo não ficar pesado
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
}

// Começa olhando para a favela (o centro do jogo), com um pedaço do subúrbio em volta
function centralizarCamera() {
  const W = window.innerWidth, H = window.innerHeight;
  const alturaMax = Math.max(...estado.tiles.map(t => t.h));
  const topo = projetar(0, 0, alturaMax + 3), baixo = projetar(M + 2, M + 2, 0);
  const altura = baixo[1] - topo[1];
  camera.zoom = Math.max(ZOOM_MIN, Math.min(1.3, (H - 190) / altura, (W - 20) / ((M + 2) * TW)));
  const centroY = (topo[1] + baixo[1]) / 2;
  camera.x = W / 2 - projetar(M / 2 + 1, M / 2 + 1, 0)[0] * camera.zoom;
  camera.y = (H - 60) / 2 + 20 - centroY * camera.zoom;
}

const ZOOM_MIN = 0.35, ZOOM_MAX = 2.6;
function mudarZoom(fator, mx, my) {
  const novo = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, camera.zoom * fator));
  // mantém o ponto sob o mouse no mesmo lugar
  camera.x = mx - (mx - camera.x) * novo / camera.zoom;
  camera.y = my - (my - camera.y) * novo / camera.zoom;
  camera.zoom = novo;
}

// ---------- Mouse e teclado ----------

function ligarControles() {
  isolarPaineisDoMapa();
  acompanharAlturaDaBarra();
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  canvas.addEventListener('mousedown', e => {
    ui.mouse = { x: e.clientX, y: e.clientY };
    const arrastaMapa = e.button === 1 || e.button === 2 || (e.button === 0 && ui.ferramenta === 'selecionar');
    if (arrastaMapa) {
      ui.arrastando = { botao: e.button, x: e.clientX, y: e.clientY, camX: camera.x, camY: camera.y, moveu: false };
      if (e.button === 0) canvas.style.cursor = 'grabbing';
    } else if (e.button === 0) {
      ui.pintando = true;
      const t = tileNaTela(e.clientX, e.clientY);
      ui.ultimoTileAcao = t;
      aplicarFerramenta(t);
    }
  });

  window.addEventListener('mousemove', e => {
    ui.mouse = { x: e.clientX, y: e.clientY };
    const a = ui.arrastando;
    if (a) {
      const dx = e.clientX - a.x, dy = e.clientY - a.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) a.moveu = true;
      if (a.moveu) { camera.x = a.camX + dx; camera.y = a.camY + dy; }
    }
    if (e.target === canvas) {
      ui.hover = tileNaTela(e.clientX, e.clientY);
      // segurar e arrastar constrói várias escadarias seguidas (ou demole várias coisas)
      if (ui.pintando && ui.hover && ui.hover !== ui.ultimoTileAcao && FERRAMENTAS_DE_PINTAR.includes(ui.ferramenta)) {
        pintarAte(ui.hover);
      }
    } else {
      ui.hover = null;
    }
    atualizarDicaCursor();
  });

  window.addEventListener('mouseup', e => {
    const a = ui.arrastando;
    if (a && a.botao === 0 && !a.moveu && e.target === canvas) {
      aplicarFerramenta(tileNaTela(e.clientX, e.clientY));
    }
    if (a && a.botao === 0 && !a.moveu && e.target === canvas && !tileNaTela(e.clientX, e.clientY)) {
      ui.selecionado = null;
    }
    ui.arrastando = null;
    ui.pintando = false;
    canvas.style.cursor = ui.ferramenta === 'selecionar' ? 'grab' : 'crosshair';
  });

  ligarToque();

  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    mudarZoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX, e.clientY);
  }, { passive: false });

  window.addEventListener('keydown', e => {
    if (!$('modal-ajuda').classList.contains('escondido')) {
      if (e.key === 'Escape' || e.key === 'Enter') fecharAjuda();
      return;
    }
    if (estado.preso) return; // preso não mexe em nada
    const modalAberto = ['modal-licitacoes', 'modal-noticias'].find(id => !$(id).classList.contains('escondido'));
    if (modalAberto) {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'l') fecharModal(modalAberto);
      return;
    }
    const passo = 40;
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') camera.x += passo;
    else if (k === 'arrowright' || k === 'd') camera.x -= passo;
    else if (k === 'arrowup' || k === 'w') camera.y += passo;
    else if (k === 'arrowdown' || k === 's') camera.y -= passo;
    else if (k === '+' || k === '=') mudarZoom(1.15, window.innerWidth / 2, window.innerHeight / 2);
    else if (k === '-') mudarZoom(1 / 1.15, window.innerWidth / 2, window.innerHeight / 2);
    else if (k === ' ') { e.preventDefault(); mudarVelocidade(estado.velocidade === 0 ? 1 : 0); }
    else if (k === 'escape') { escolherFerramenta('selecionar'); ui.selecionado = null; }
    else if (k === 't') alternarTerritorio();
    else if (k === 'm') alternarCalor();
    else if ((k === 'q' || k === 'e') && modo3dAtivo()) g3.giroAlvo += (k === 'q' ? -1 : 1) * Math.PI / 4; // girar a câmera 3D
    else if ((k === 'r' || k === 'f') && modo3dAtivo()) g3.inclinacaoExtra = Math.max(-25, Math.min(25, (g3.inclinacaoExtra || 0) + (k === 'r' ? 5 : -5))); // inclinar (até ver o horizonte)
    else if (k === 'l') abrirLicitacoes();
    else {
      const f = FERRAMENTAS.find(f => f.tecla === k);
      if (f) escolherFerramenta(f.id);
    }
  });

  window.addEventListener('resize', ajustarTamanho);

  document.querySelectorAll('#velocidades button').forEach(b => {
    b.addEventListener('click', () => mudarVelocidade(Number(b.dataset.vel)));
  });
  $('btn-ajuda').addEventListener('click', abrirAjuda);
  $('btn-modo').addEventListener('click', alternarModo3d);
  $('btn-qualidade').addEventListener('click', () => {
    if (!modo3dAtivo()) { avisar('A qualidade dos gráficos vale para o modo 3D.', 'info'); return; }
    const nome = proximaQualidade3d();
    $('txt-qualidade').textContent = nome;
    avisar(`⚙️ Gráficos: ${nome}` + (nome === 'Baixa' ? ' (mais leve, bom para celular).' : nome === 'Ultra' ? ' (para placa de vídeo forte).' : '.'), 'info');
  });
  $('btn-territorio').addEventListener('click', alternarTerritorio);
  $('btn-calor').addEventListener('click', () => alternarCalor());
  $('painel-calor').addEventListener('click', e => {
    const b = e.target.closest('[data-calor]');
    if (b) alternarCalor(b.dataset.calor || ui.mapaCalor);
  });
  // tocar no objetivo/procura encolhe a coluna (útil no celular)
  $('coluna-esquerda').addEventListener('click', () => $('coluna-esquerda').classList.toggle('recolhida'));
  $('btn-licitacoes').addEventListener('click', abrirLicitacoes);
  $('jornal').addEventListener('click', abrirNoticias);
  document.querySelectorAll('[data-fechar]').forEach(b => b.addEventListener('click', () => fecharModal(b.dataset.fechar)));
  $('lista-licitacoes').addEventListener('click', e => {
    const i = e.target.dataset.assinar;
    if (i === undefined) return;
    assinarLicitacao(Number(i));
    montarLicitacoes();
  });
  $('btn-advogado').addEventListener('click', () => { contratarAdvogado(); montarLicitacoes(); });
  $('btn-vice').addEventListener('click', () => { assumirVice(); $('modal-preso').classList.add('escondido'); });
  $('btn-preso-novo').addEventListener('click', () => {
    $('modal-preso').classList.add('escondido');
    apagarJogo();
    iniciarEstado(novoEstado());
    centralizarCamera();
    salvarJogo();
  });
  $('btn-fechar-ajuda').addEventListener('click', fecharAjuda);
  $('btn-comecar').addEventListener('click', fecharAjuda);
  // Experimento: Tranquilo × Desafio (só troca CONFIG.equilibrio.ativo; o save não muda)
  const marcarDificuldade = () => {
    $('btn-dif-tranquilo').style.opacity = CONFIG.equilibrio.ativo ? 0.45 : 1;
    $('btn-dif-desafio').style.opacity = CONFIG.equilibrio.ativo ? 1 : 0.45;
    $('btn-dif-tranquilo').classList.toggle('escolhido', !CONFIG.equilibrio.ativo);
    $('btn-dif-desafio').classList.toggle('escolhido', CONFIG.equilibrio.ativo);
  };
  const escolherDificuldade = d => {
    CONFIG.equilibrio.ativo = d === 'desafio';
    try { localStorage.setItem('morro-acima-dificuldade', d); } catch (e) {}
    marcarDificuldade();
    recalcular();
  };
  $('btn-dif-tranquilo').addEventListener('click', () => escolherDificuldade('tranquilo'));
  $('btn-dif-desafio').addEventListener('click', () => escolherDificuldade('desafio'));
  marcarDificuldade();
  // 🧪 Testar tudo: jogo novo com a cidade pronta (se já tem um jogo andando, confirma no próprio botão)
  $('btn-modo-teste').addEventListener('click', () => {
    const botao = $('btn-modo-teste');
    const temJogo = estado.dia > 1 || estado.objetivo > 0;
    if (temJogo && !botao.dataset.confirmar) {
      botao.dataset.confirmar = '1';
      botao.textContent = '⚠️ Isso apaga o jogo atual. Clique de novo para testar';
      clearTimeout(botao.timerConfirmar);
      botao.timerConfirmar = setTimeout(() => { delete botao.dataset.confirmar; botao.textContent = botao.dataset.texto; }, 3500);
      return;
    }
    clearTimeout(botao.timerConfirmar);
    delete botao.dataset.confirmar;
    botao.textContent = botao.dataset.texto;
    apagarJogo();
    iniciarEstado(novoEstado());
    if (MAPA_REAL) prepararCidadeRio(true); else prepararModoTeste();
    centralizarCamera();
    fecharAjuda();
    avisar('🧪 Modo teste: cidade pronta, todas as áreas compradas, tudo liberado e R$ 1 milhão. Bom teste!', 'bom');
    procuraQuadro = 0; ui.procuraAssinatura = null;   // o painel de procura mostra os números novos na hora
    salvarJogo();
  });
  $('btn-modo-teste').dataset.texto = $('btn-modo-teste').textContent;
  // Mapa (dez/2026): inventado × Zona Norte real. Troca e recarrega (cada mapa tem o seu save)
  const marcarMapa = () => {
    $('btn-mapa-inventado').style.opacity = MAPA_REAL ? 0.45 : 1;
    $('btn-mapa-rio').style.opacity = MAPA_REAL ? 1 : 0.45;
    $('escolha-rio').style.display = MAPA_REAL ? '' : 'none';
    $('btn-mapa-inventado').classList.toggle('escolhido', !MAPA_REAL);
    $('btn-mapa-rio').classList.toggle('escolhido', MAPA_REAL);
  };
  const trocarMapa = rio => {
    if (rio === MAPA_REAL) return;
    salvarJogo();
    try { localStorage.setItem('morro-acima-mapa', rio ? 'rio' : 'inventado'); sessionStorage.setItem('morro-acima-abrir-inicio', '1'); } catch (e) {}
    const u = new URL(location.href);
    if (u.searchParams.has('mapa')) { u.searchParams.delete('mapa'); location.href = u.toString(); }
    else location.reload();
  };
  $('btn-mapa-inventado').addEventListener('click', () => trocarMapa(false));
  $('btn-mapa-rio').addEventListener('click', () => trocarMapa(true));
  marcarMapa();
  // Zona Norte real: começar com a cidade como ela é hoje (confirma se já tem jogo andando)
  $('btn-rio-pronta').addEventListener('click', () => {
    const botao = $('btn-rio-pronta');
    const temJogo = estado.dia > 1 || estado.objetivo > 0;
    if (temJogo && !botao.dataset.confirmar) {
      botao.dataset.confirmar = '1';
      botao.dataset.texto = botao.textContent;
      botao.textContent = '⚠️ Isso apaga o jogo atual. Clique de novo';
      setTimeout(() => { delete botao.dataset.confirmar; botao.textContent = botao.dataset.texto; }, 3500);
      return;
    }
    delete botao.dataset.confirmar;
    apagarJogo();
    iniciarEstado(novoEstado());
    prepararCidadeRio(false);
    centralizarCamera();
    fecharAjuda();
    avisar('🏙️ A Zona Norte como ela é hoje. Tudo é teu: demole, troca e embeleza à vontade.', 'bom');
    procuraQuadro = 0; ui.procuraAssinatura = null;
    salvarJogo();
  });
  // (27/12, dono: "quando começo um novo jogo ele não me deixa escolher o modo") o 🔄 Novo abre a janela de início,
  // onde se escolhe o mapa, a dificuldade e como começar; nada é apagado até clicar num dos botões do passo 3
  $('btn-novo').addEventListener('click', () => { abrirAjuda(); const p = $('escolha-inicio'); if (p && p.scrollIntoView) p.scrollIntoView({ block: 'center' }); });
  // 🆕 Do zero: jogo novo vazio no mapa escolhido (com jogo andando, confirma no próprio botão)
  $('btn-do-zero').addEventListener('click', () => {
    const botao = $('btn-do-zero');
    const temJogo = estado.dia > 1 || estado.objetivo > 0 || estado.modoTeste;
    if (temJogo && !botao.dataset.confirmar) {
      botao.dataset.confirmar = '1';
      botao.textContent = '⚠️ Isso apaga o jogo atual. Clique de novo';
      clearTimeout(botao.timerConfirmar);
      botao.timerConfirmar = setTimeout(() => { delete botao.dataset.confirmar; botao.textContent = botao.dataset.texto; }, 3500);
      return;
    }
    clearTimeout(botao.timerConfirmar);
    delete botao.dataset.confirmar;
    botao.textContent = botao.dataset.texto;
    apagarJogo();
    iniciarEstado(novoEstado());
    centralizarCamera();
    fecharAjuda();
    avisar(MAPA_REAL ? '🆕 Jogo novo: o terreno e as ruas de verdade. A cidade é tua para construir.' : 'Novo jogo começou. Boa sorte!', 'bom');
    procuraQuadro = 0; ui.procuraAssinatura = null;
    salvarJogo();
  });
  $('btn-do-zero').dataset.texto = $('btn-do-zero').textContent;

  // Botões dentro do painel de informações
  $('painel-info').addEventListener('click', e => {
    // a seção "Detalhes" da casa lembra se estava aberta (o painel é redesenhado quando algo muda)
    const resumo = e.target.closest && e.target.closest('.detalhes-casa > summary');
    if (resumo) ui.detalhesCasa = !resumo.parentElement.open;
    const acao = e.target.dataset.acao;
    const t = ui.selecionado;
    if (!acao || !t) return;
    if (acao === 'subir') subirAndar(t);
    if (acao === 'demolir') demolir(t);
    if (acao === 'acordo') alternarAcordo(t.zona);
    if (acao === 'operacao') pedirOperacao(t.zona);
    if (acao === 'fechar') ui.selecionado = null;
    if (acao === 'comprarArea') comprarArea(t.areaMapa);
    if (acao === 'verCalor') alternarCalor(e.target.dataset.calor); // só mostra o mapa de calor; não constrói nada
    painelAssinatura = ''; // força redesenhar o painel
  });

  window.addEventListener('beforeunload', salvarJogo);
  document.addEventListener('visibilitychange', () => { if (document.hidden) salvarJogo(); });
}

// Liga/desliga o mapa de território (zonas pintadas com a cor da facção)
function alternarTerritorio() {
  ui.mapaTerritorio = !ui.mapaTerritorio;
  if (ui.mapaTerritorio && ui.mapaCalor) alternarCalor(ui.mapaCalor); // um mapa de cada vez
  $('btn-territorio').classList.toggle('ativo', ui.mapaTerritorio);
  $('legenda-territorio').classList.toggle('escondido', !ui.mapaTerritorio);
  legendaAssinatura = '';
}

let legendaAssinatura = '';
function atualizarLegenda() {
  if (!ui.mapaTerritorio) return;
  const assinatura = JSON.stringify([estado.territorio, estado.influencia, estado.disputa, estado.operacoes, estado.acordos]);
  if (assinatura === legendaAssinatura) return;
  legendaAssinatura = assinatura;
  const linhas = Object.entries(FACCOES).map(([id, f]) => {
    const zonas = ZONAS.filter(z => estado.territorio[z.id] === id);
    const lista = zonas.map(z => `${z.nome} (${Math.round(estado.influencia[z.id])}%)`).join(', ');
    return `<div class="faccao" title="${f.estilo}"><span class="cor" style="background:${f.cor}"></span>
      <b>${f.sigla}</b> ${f.nome}<small>${lista || 'sem território'}</small></div>`;
  });
  const neutras = ZONAS.filter(z => !estado.territorio[z.id]).map(z => z.nome);
  if (neutras.length) linhas.push(`<div class="faccao"><span class="cor neutra"></span><b>—</b> Neutra<small>${neutras.join(', ')}</small></div>`);
  let status = '';
  if (estado.disputa) status += `<div class="alerta">💥 Tiroteio ${zonaPorId(estado.disputa.zona).no}</div>`;
  for (const z of ZONAS) if (zonaEmOperacao(z.id)) status += `<div class="alerta azul">🚓 Operação ${z.no}</div>`;
  $('legenda-territorio').innerHTML = '<h4>🗺️ Território</h4>' + linhas.join('') + status +
    '<div class="nota">(%) = influência da facção na zona. Clique numa zona para agir.</div>';
}

// ---------- Jornal ----------

function mostrarManchete(n) {
  $('jornal-nome').textContent = `📰 ${n.jornal} · dia ${n.dia}:`;
  $('jornal-texto').textContent = n.texto;
  const el = $('jornal');
  el.classList.remove('nova');
  void el.offsetWidth; // reinicia a animação
  el.classList.add('nova');
}

function abrirNoticias() {
  $('lista-noticias').innerHTML = estado.noticias.length
    ? estado.noticias.map(n => `<div class="noticia"><small>${n.jornal} · dia ${n.dia}</small>${n.texto}</div>`).join('')
    : '<p class="sub">Nenhuma notícia ainda.</p>';
  abrirModal('modal-noticias');
}

// ---------- Janelas (modais) ----------

function abrirModal(id) {
  if (!$(id).classList.contains('escondido')) return;
  $(id).classList.remove('escondido');
  ui.velocidadeAntesModal = estado.velocidade;
  estado.velocidade = 0;
}
function fecharModal(id) {
  if ($(id).classList.contains('escondido')) return;
  $(id).classList.add('escondido');
  if (!estado.preso) estado.velocidade = ui.velocidadeAntesModal || 1;
}

// ---------- Licitações ----------

function abrirLicitacoes() {
  if (estado.preso) return;
  montarLicitacoes();
  abrirModal('modal-licitacoes');
}

function montarLicitacoes() {
  const lista = estado.licitacoes;
  const proximas = PREFEITURA_CONFIG.diasEntreOfertas - (estado.dia - estado.diaLicitacoes);
  $('lista-licitacoes').innerHTML = lista.length ? lista.map((l, i) => `
    <div class="licitacao">
      <div class="lic-info">
        <b>${l.obra}</b>
        <small>Empreiteira: ${l.empreiteira} · superfaturamento de ${l.superfaturamento}%</small>
      </div>
      <div class="lic-valores">
        <span class="mais">+${formatarDinheiro(l.valor)}</span>
        <span class="risco">🚨 +${l.risco}%</span>
      </div>
      <button data-assinar="${i}">✍️ Assinar</button>
    </div>`).join('')
    : `<p class="sub">Nenhuma licitação aberta. Novas em ${Math.max(1, proximas)} dia(s).</p>`;
  $('lic-risco').textContent = Math.round(estado.risco) + '%';
  const chance = chancePrisaoHoje() * 100;
  $('lic-chance').textContent = chance > 0 ? `(chance de prisão hoje: ${chance.toFixed(1)}%)` : '(ainda seguro: abaixo de 40%)';
  $('btn-advogado').textContent = `⚖️ Advogado do Leblon: −${PREFEITURA_CONFIG.advogadoReduz}% risco · ${formatarDinheiro(PREFEITURA_CONFIG.custoAdvogado)}`;
  $('btn-advogado').disabled = estado.dinheiro < PREFEITURA_CONFIG.custoAdvogado || estado.risco <= 0;
}

// ---------- Prisão ----------

function mostrarPrisao() {
  const p = estado.preso;
  if (!p) return;
  ['modal-licitacoes', 'modal-noticias'].forEach(id => $(id).classList.add('escondido'));
  $('preso-titulo').textContent = `Operação ${p.operacao}: o prefeito foi preso!`;
  $('preso-texto').textContent = `A Polícia Federal bateu na porta às 6h da manhã e achou ${p.achado} em caixas de ${MARCAS.refri}. ` +
    `Foi o seu mandato nº ${estado.mandato}.`;
  $('modal-preso').classList.remove('escondido');
}

// ---------- Celular: toque ----------
// 1 dedo, toque rápido = construir / selecionar
// 1 dedo, arrastar = mover o mapa (com escadaria, árvore, banco, poste ou demolir: "pinta" vários quadrados)
// 2 dedos = pinça para zoom e mover
const FERRAMENTAS_DE_PINTAR = ['escadaria', 'rua', 'demolir', 'arvore', 'banco', 'poste'];
const toque = { ativo: null, pinca: null };

function ligarToque() {
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    if (e.touches.length >= 2) { iniciarPinca(e.touches[0], e.touches[1]); toque.ativo = null; return; }
    const p = e.touches[0];
    toque.ativo = { x: p.clientX, y: p.clientY, camX: camera.x, camY: camera.y, moveu: false, pintou: false };
    ui.hover = tileNaTela(p.clientX, p.clientY);
  }, { passive: false });

  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (toque.pinca) { if (e.touches.length >= 2) moverPinca(e.touches[0], e.touches[1]); return; }
    const a = toque.ativo;
    if (!a) return;
    const p = e.touches[0];
    const dx = p.clientX - a.x, dy = p.clientY - a.y;
    if (Math.abs(dx) + Math.abs(dy) > 10) a.moveu = true;
    if (!a.moveu) return;
    if (FERRAMENTAS_DE_PINTAR.includes(ui.ferramenta)) {
      if (!a.pintou) { a.pintou = true; ui.ultimoTileAcao = tileNaTela(a.x, a.y); aplicarFerramenta(ui.ultimoTileAcao); }
      const t = tileNaTela(p.clientX, p.clientY);
      ui.hover = t;
      if (t && t !== ui.ultimoTileAcao) pintarAte(t);
    } else {
      camera.x = a.camX + dx;
      camera.y = a.camY + dy;
    }
  }, { passive: false });

  const fim = e => {
    e.preventDefault();
    if (toque.pinca) {
      if (e.touches.length < 2) { toque.pinca = null; toque.ativo = null; }
      return;
    }
    const a = toque.ativo;
    toque.ativo = null;
    ui.ultimoTileAcao = null;
    if (a && !a.moveu) {
      // toque rápido: constrói (ou seleciona, na ferramenta Olhar)
      const t = tileNaTela(a.x, a.y);
      ui.hover = t;
      if (t) aplicarFerramenta(t);
      else if (ui.ferramenta === 'selecionar') ui.selecionado = null;
    }
  };
  canvas.addEventListener('touchend', fim, { passive: false });
  canvas.addEventListener('touchcancel', fim, { passive: false });
}

function iniciarPinca(a, b) {
  toque.pinca = {
    d0: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1,
    z0: camera.zoom, camX: camera.x, camY: camera.y,
    mx0: (a.clientX + b.clientX) / 2, my0: (a.clientY + b.clientY) / 2,
  };
}

function moverPinca(a, b) {
  const p = toque.pinca;
  const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  const mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2;
  const z = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, p.z0 * d / p.d0));
  // o ponto do mapa que estava entre os dedos continua entre os dedos
  const wx = (p.mx0 - p.camX) / p.z0, wy = (p.my0 - p.camY) / p.z0;
  camera.zoom = z;
  camera.x = mx - wx * z;
  camera.y = my - wy * z;
}

function mudarVelocidade(v) {
  if (estado.preso) return;
  estado.velocidade = v;
}

// ---------- Ajuda ----------

function abrirAjuda() {
  $('modal-ajuda').classList.remove('escondido');
  // no começo é "Jogar"; aberta no meio do jogo (botão ❓), é só "Continuar"
  const andando = estado.dia > 1 || estado.objetivo > 0 || estado.modoTeste;
  // sem jogo andando, o botão de cima começa do zero (o mesmo que 🆕 Do zero)
  $('btn-comecar').textContent = andando ? `▶️ Continuar o jogo (dia ${estado.dia}${estado.modoTeste ? ', testar tudo' : ''})` : (MAPA_REAL ? '▶️ Jogar do zero (terreno e ruas reais)' : '▶️ Jogar (começa pela favela)');
  $('btn-do-zero').textContent = $('btn-do-zero').dataset.texto = MAPA_REAL ? '🆕 Do zero (só ruas reais)' : '🆕 Do zero (começa pela favela)';
  ui.velocidadeAntesAjuda = estado.velocidade;
  estado.velocidade = 0;
}
function fecharAjuda() {
  $('modal-ajuda').classList.add('escondido');
  estado.velocidade = ui.velocidadeAntesAjuda || 1;
}

// ---------- Dica ao lado do cursor ----------

function atualizarDicaCursor() {
  const dica = $('dica-cursor');
  const f = ui.ferramenta;
  const r = avaliarHover();
  if (!ui.hover || f === 'selecionar' || !r || ui.arrastando) { dica.style.display = 'none'; return; }
  let texto = '';
  if (r.ok) {
    if (OBRAS[f]) texto = `R$ ${r.custo}` + (r.motivo ? ` · ${r.motivo}` : '');
    else if (f === 'subir') texto = `${r.proximo.nome} · R$ ${r.custo}`;
    else if (f === 'demolir') texto = 'Demolir (grátis)';
  } else {
    texto = r.motivo;
  }
  if (!texto) { dica.style.display = 'none'; return; }
  dica.textContent = texto;
  dica.className = r.ok ? 'ok' : 'erro';
  dica.style.display = 'block';
  dica.style.left = (ui.mouse.x + 16) + 'px';
  dica.style.top = (ui.mouse.y + 18) + 'px';
}

// ---------- Atualização dos números na tela ----------

function formatarDinheiro(v) {
  return 'R$ ' + Math.round(v).toLocaleString('pt-BR');
}

const textoAnterior = {};
function escrever(id, texto) {
  if (textoAnterior[id] !== texto) { $(id).textContent = texto; textoAnterior[id] = texto; }
}

// A barra de cima nunca corta comandos: se os textos não cabem, os botões ficam só com o ícone (o nome continua no
// balão do mouse) e, se ainda assim não couber, o saldo por dia some. Reavalia quando o texto da barra ou a janela mudam.
function ajustarBarraTopo() {
  const b = $('barra-topo');
  document.body.classList.remove('barra-compacta', 'barra-minima');
  if (b.scrollWidth <= b.clientWidth) return;
  document.body.classList.add('barra-compacta');
  if (b.scrollWidth <= b.clientWidth) return;
  document.body.classList.add('barra-minima');
}

function atualizarInterface() {
  const r = resumo();
  escrever('r-dinheiro', formatarDinheiro(estado.dinheiro));
  const saldoDia = r.saldo + r.acordos;
  escrever('r-saldo', `(${saldoDia >= 0 ? '+' : '−'}${formatarDinheiro(Math.abs(saldoDia))}/dia)`);
  escrever('r-seguranca', r.casas ? `${r.seguranca}%` : '—');
  escrever('r-risco', `PF ${Math.round(estado.risco)}%`);
  $('caixa-risco').className = 'recurso ' + (estado.risco >= 60 ? 'perigo' : estado.risco >= 40 ? 'atencao' : '');
  escrever('r-populacao', `${r.populacao}`);
  escrever('r-agua', r.casas ? `${r.aguaPct}%` : '—');
  escrever('r-satisfacao', r.casas ? `${r.satisfacao}%` : '—');
  escrever('r-icone-satisfacao', r.satisfacao >= 70 ? '😄' : r.satisfacao >= 40 ? '🙂' : '😟');
  const hora = String(Math.floor(estado.hora)).padStart(2, '0');
  escrever('r-data', `Dia ${estado.dia} · ${hora}:00`);
  document.querySelectorAll('#velocidades button').forEach(b => {
    b.classList.toggle('ativa', Number(b.dataset.vel) === estado.velocidade);
  });
  const sigBarra = $('barra-topo').textContent.length + '|' + window.innerWidth;
  if (sigBarra !== ui.sigBarra) { ui.sigBarra = sigBarra; ajustarBarraTopo(); }

  // Objetivo atual
  const obj = OBJETIVOS[estado.objetivo];
  if (obj) {
    const feito = Math.min(obj.alvo, obj.medir());
    escrever('obj-texto', obj.texto);
    escrever('obj-progresso', `${feito} / ${obj.alvo}`);
    escrever('obj-dica', obj.dica);
    escrever('obj-premio', obj.premio ? `Prêmio: ${formatarDinheiro(obj.premio)}` : '');
    $('obj-barra').style.width = (feito / obj.alvo * 100) + '%';
  } else if (estado.modoTeste) {
    escrever('obj-texto', '🧪 Modo teste: tudo liberado');
    escrever('obj-progresso', '');
    escrever('obj-dica', 'Teste à vontade. Para jogar com a progressão normal (começando pela favela), clique em 🔄 Novo.');
    escrever('obj-premio', '');
    $('obj-barra').style.width = '100%';
  } else {
    escrever('obj-texto', 'Todos os objetivos cumpridos! 🎉');
    escrever('obj-progresso', '');
    escrever('obj-dica', 'Continue fazendo o morro crescer.');
    escrever('obj-premio', '');
    $('obj-barra').style.width = '100%';
  }

  atualizarPainel();
  atualizarLegenda();
  atualizarPainelCalor();
  atualizarProcura();
  // comércio liberado: refaz a segunda barra para tirar o cadeado
  if (ui.popMaximaVista !== estado.popMaxima) {
    ui.popMaximaVista = estado.popMaxima;
    const grupo = grupoDe(ui.ferramenta);
    subBarraGrupo = null;
    if (grupo) montarSubBarra(grupo);
    document.querySelectorAll('#sub-ferramentas .ferramenta').forEach(b => b.classList.toggle('ativa', b.dataset.id === ui.ferramenta));
  }
}

// ---------- Painel de informações do quadrado selecionado ----------

// Diagnóstico curto da casa selecionada: UMA frase principal (o que mais importa agora) + quantos detalhes há.
// Usa as regras do núcleo (requisitosFaltandoDetalhe, nivelSustentavel); não calcula nada novo.
// tipo: 'problema' (algo está errado agora), 'evolucao' (falta algo para subir de nível), 'ok', 'max'.
const CALOR_DO_REQUISITO = { agua: 'agua', emprego: 'emprego', comercio: 'comercio', transporte: 'transporte', esgoto: 'esgoto', escola: 'escola', policia: 'policia', valor: 'valor' };
function diagnosticoDaCasa(t) {
  const o = t.obra, niveis = niveisDe(t);
  const com = (tipo, icone, texto, falta) => ({
    tipo, icone, texto, mais: Math.max(0, (falta || []).length - 1),
    calor: falta && falta.length ? CALOR_DO_REQUISITO[falta[0].chave] || null : null,
  });
  if (!t.acesso) return { tipo: 'problema', icone: '🪜', texto: 'Sem acesso à rua: ninguém mora aqui até ligar uma escadaria à rua.', mais: 0, calor: null };
  if (o.fogo) return { tipo: 'problema', icone: '🔥', texto: 'Pegou fogo: a família está na casa dos vizinhos.', mais: 0, calor: 'bombeiro' };
  const sust = nivelSustentavel(t);
  if (o.nivel > sust && !o.irregular) {
    const falta = requisitosFaltandoDetalhe(t, o.nivel);
    return com('problema', '📉', `Em decadência (${o.declinio || 0}/${CONFIG.diasParaDecair} dias): falta ${falta.length ? falta[0].curto : 'renda'}.`, falta);
  }
  if (!t.agua && !noSuburbio(t)) return { tipo: 'problema', icone: '💧', texto: "Sem água: construa uma caixa d'água a até 3 quadrados.", mais: 0, calor: 'agua' };
  if (niveis[o.nivel + 1]) {
    const falta = requisitosFaltandoDetalhe(t, o.nivel + 1);
    if (!falta.length) return { tipo: 'ok', icone: '✔', texto: `Pode virar ${niveis[o.nivel + 1].nome}: sobe sozinha quando lotar.`, mais: 0, calor: null };
    return com('evolucao', '⬆️', `Para virar ${niveis[o.nivel + 1].nome}: falta ${falta[0].curto}.`, falta);
  }
  return { tipo: 'max', icone: '🏆', texto: 'No tamanho máximo desta versão.', mais: 0, calor: null };
}

let painelAssinatura = '';
function atualizarPainel() {
  const painel = $('painel-info');
  const t = principalDe(ui.selecionado);   // um pedaço do Maracanã mostra o estádio inteiro
  if (!t) {
    if (painelAssinatura !== 'vazio') { painel.classList.add('escondido'); painelAssinatura = 'vazio'; }
    return;
  }
  const o = t.obra;
  // só redesenha quando algo mudou (para não piscar)
  const assinatura = JSON.stringify([t.x, t.y, o, t.tipo, estado.areas, estado.popMaxima, t.acesso, t.agua, t.satisfacao, t.esgoto, t.escola, t.policia, t.bombeiro, t.servicoAtivo, t.polo, t.conectado, Math.floor(estado.dinheiro / 10), estado.territorio[t.zona], t.comercioPerto, t.beleza, t.empregados, t.transporte, t.ocupadas, o && o.declinio, t.valor,
    estado.influencia[t.zona], estado.acordos[t.zona], estado.disputa, estado.operacoes[t.zona], o && o.moradores, ui.mapaCalor]);
  if (assinatura === painelAssinatura) return;
  painelAssinatura = assinatura;
  painel.classList.remove('escondido');

  const sim = v => v ? '<span class="sim">✔ Sim</span>' : '<span class="nao">✘ Não</span>';
  let titulo = '', linhas = [], botoes = '', topo = '', emDetalhes = false;
  // v0.8: valor do terreno (perto da favela barato, longe valorizado), com o "porquê" embaixo
  const linhaValor = () => {
    if (t.valor === null || t.valor === undefined) return;
    linhas.push(`💲 Valor do terreno: <b>${t.valor}</b> <small>(${nomeDoValor(t.valor)})</small>`);
    linhas.push('<div class="fatores">' + (t.fatoresValor || []).map(f => `${f.texto} ${f.valor >= 0 ? '+' : '−'}${Math.abs(f.valor)}`).join(' · ') + '</div>');
  };
  const terreno = t.tipo === 'rua' ? (ehRuaNova(t) ? 'Rua nova' : t.trilho ? 'Passagem de nível' : t.ponte ? 'Ponte sobre o canal' : 'Rua do asfalto') :
    t.tipo === 'trilho' ? 'Linha do trem' : t.tipo === 'canal' ? 'Canal' : t.tipo === 'mata' ? 'Mata atlântica' :
    naOrla(t) ? '🌊 Orla (frente para o mar)' : noSuburbio(t) ? 'Subúrbio' : (ehIngreme(t) ? '⚠️ Encosta íngreme' : 'Terreno do morro');

  if (!areaLiberada(t)) {
    // área à venda (como no Cities: Skylines)
    const a = areaPorId(t.areaMapa);
    const r = podeComprarArea(a.id);
    titulo = `🗺️ ${a.nome}`;
    linhas.push(a.descricao);
    linhas.push(`Preço: <b>${formatarDinheiro(a.custo)}</b> · liberada com <b>${a.pop} moradores</b> (a cidade já teve ${estado.popMaxima || 0})`);
    linhas.push('Depois de comprada, dá para construir casas, lojas, serviços e ruas novas lá.');
    botoes += `<button data-acao="comprarArea" ${r.ok ? '' : 'disabled'} title="${r.ok ? '' : r.motivo}">🗺️ Comprar a área · ${formatarDinheiro(a.custo)}</button>`;
    if (!r.ok) linhas.push(`<div class="falta">${r.motivo}</div>`);
  } else if (!o) {
    titulo = terreno;
    if (t.tipo === 'mata') linhas.push(t.h >= alturaDoTopo() - 3 ? 'Mata atlântica no alto do morro. Só dois monumentos sobem aqui: o ✝️ Cristo Redentor e a ⛪ Capela da Pedra (🏟️ Monumentos, tecla K).' : 'Área de floresta preservada. Aqui não se constrói.');
    else if (t.tipo === 'rua') {
      linhas.push(ehRuaNova(t) ? 'Rua feita pela prefeitura. Dá para desfazer com 🔨 Demolir.' : 'Rua do asfalto. As escadarias do morro começam encostadas nela.');
      if (t.trilho) linhas.push('Passagem de nível: a cancela desce quando o trem vem. Pare, olhe e escute!');
    }
    else if (t.tipo === 'trilho') linhas.push('O trem do subúrbio (SuperVaga), como no ramal de Madureira e do Méier. Construa uma 🚉 Estação de trem encostada nele para levar gente aos empregos do Centro.');
    else if (t.tipo === 'canal') linhas.push('Canal que desce até o mar, como o Rio Acari e o Rio Irajá. Na chuva forte, pode transbordar (em breve).');
    else if (naOrla(t)) {
      linhas.push(naBeiraDaRua(t) ? 'A quadra da praia: o terreno mais valorizado da cidade, como a Avenida Atlântica.' : 'A quadra da praia, ainda sem rua na porta. Faça uma rua (🪜 Vias → Rua) até aqui.');
      linhas.push(`Casa aqui custa <b>${formatarDinheiro(custoBase('casa', t))}</b>. Com emprego e serviços ela vira prédio art déco e depois o "paredão" de 12 andares — muita gente e muito IPTU, mas exige mais que o subúrbio.`);
      linhaValor();
    }
    else if (noSuburbio(t)) {
      linhas.push(naBeiraDaRua(t) ? 'Terreno plano do subúrbio: rua na porta e água da rede.' : 'Terreno plano do subúrbio, ainda sem rua na porta. Faça uma rua (🪜 Vias → Rua) até aqui.');
      linhas.push(`Casa aqui custa <b>${formatarDinheiro(custoBase('casa', t))}</b> e já nasce de alvenaria. Quanto mais longe do morro, mais caro (e mais IPTU).`);
      linhaValor();
    }
    else {
      linhas.push(`Altura: ${t.h} degraus`);
      linhaValor();
      if (ehIngreme(t)) linhas.push('Construir aqui custa 50% a mais. No futuro, a chuva forte vai ser perigosa nas encostas.');
      linhas.push('Escolha uma construção na barra de baixo para construir aqui.');
    }
  } else if (o.tipo === 'casa') {
    const niveis = niveisDe(t);
    const nivel = niveis[o.nivel];
    titulo = nivel.nome;
    emDetalhes = true;
    const dg = diagnosticoDaCasa(t);
    const calorAtivo = dg.calor && ui.mapaCalor === dg.calor;
    topo = `<div class="diag diag-${dg.tipo}"><div class="diag-texto"><span class="diag-icone">${dg.icone}</span> ${dg.texto}</div>` +
      (dg.mais || dg.calor ? `<div class="diag-acoes">${dg.calor ? `<button class="diag-calor" data-acao="verCalor" data-calor="${dg.calor}" title="Mostra no mapa onde isso falta (não constrói nada)">🌡️ ${calorAtivo ? 'Ocultar' : 'Ver'} no mapa</button>` : ''}` +
      (dg.mais ? `<small>+${dg.mais} em detalhes</small>` : '') + '</div>' : '') + '</div>' +
      `<div class="linha resumo-casa">👥 <b>${o.moradores} / ${t.acesso ? nivel.capacidade : 0}</b> moradores · 🙂 <b>${t.satisfacao}%</b></div>`;
    if (t.trabalhadores) {
      linhas.push(`💼 Emprego: <b>${t.empregados} de ${t.trabalhadores}</b> trabalhadores (${Math.round(t.empregoPct * 100)}% contando o bico)`);
    }
    linhas.push(`🚌 Transporte perto: ${sim(t.transporte)}` + (t.acessoFora ? ' <small>(chega aos empregos lá fora)</small>' : ''));
    linhas.push(`💵 Renda da família: <b>${formatarDinheiro(t.rendaFamilia || 0)}/dia</b>`);
    linhas.push(`🪜 Acesso à rua: ${sim(t.acesso)}`);
    linhas.push(`💧 Água: ${sim(t.agua)}` + (noSuburbio(t) ? ` · 🚽 Esgoto: ${sim(t.esgoto)}` : t.esgoto ? ' · 🚽 Esgoto tratado' : ' · <small>vala negra (sem esgoto)</small>'));
    linhas.push(`🏫 Escola: ${sim(t.escola)} · 🚒 Bombeiros: ${sim(t.bombeiro)} · 🛡️ Segurança: <b>${segurancaDaCasa(t)}%</b>`);
    if (o.fogo) linhas.push('<div class="alerta">🔥 Pegou fogo! A família está se virando na casa dos vizinhos.</div>');
    const lojasPerto = Object.keys(t.comercioPerto || {}).map(tp => OBRAS[tp].nome);
    linhas.push(`🛒 Comércio perto: ${lojasPerto.length ? '<b>' + lojasPerto.join(', ') + '</b>' : '<span class="nao">nenhum</span>'}`);
    if (t.beleza || t.iluminado) linhas.push(`🌳 Praças e enfeites: <b>+${t.beleza + (t.iluminado ? 3 : 0)}</b>`);
    linhas.push(`🙂 Satisfação: <b>${t.satisfacao}%</b>`);
    linhaValor();
    const vt = CONFIG.valorTerreno;
    if (noSuburbio(t)) linhas.push(`🧾 IPTU: <b>${formatarDinheiro(Math.round(o.moradores * CONFIG.iptu * (t.valor || 0) / 100))}/dia</b>` + ((t.valor || 0) < vt.aluguelBarato ? ' · <small>aluguel barato: chega mais gente</small>' : (t.valor || 0) >= vt.aluguelCaro ? ' · <small>aluguel caro: só vem quem pode pagar</small>' : ''));
    else linhas.push('<small>Na favela não tem IPTU, e o aluguel barato faz a casa encher rápido.</small>');
    linhas.push('<div class="fatores">' + fatoresSatisfacao(t).map(f => `${f.texto}${f.valor ? (f.valor > 0 ? ' +' : ' −') + Math.abs(f.valor) : ''}`).join(' · ') + '</div>');
    linhas.push(`<div class="andares">${desenhoAndares(t)}</div>`);
    // o motor: até onde a renda e os serviços sustentam a casa
    const sust = nivelSustentavel(t);
    if (o.nivel > sust && !o.irregular) {
      linhas.push(`<div class="alerta">📉 Em decadência (${o.declinio || 0}/${CONFIG.diasParaDecair} dias): falta ${requisitosFaltando(t, o.nivel).join('; ')}.</div>`);
    } else if (niveis[o.nivel + 1]) {
      const falta = requisitosFaltando(t, o.nivel + 1);
      linhas.push(falta.length
        ? `<div class="falta">Para virar <b>${niveis[o.nivel + 1].nome}</b> falta: ${falta.join('; ')}.</div>`
        : `<div class="pronto">✔ Pode virar <b>${niveis[o.nivel + 1].nome}</b>: vai subir sozinha quando lotar (ou pague para adiantar).</div>`);
    }
    const r = podeSubir(t);
    if (niveis[o.nivel + 1]) {
      const prox = niveis[o.nivel + 1];
      botoes += `<button data-acao="subir" ${r.ok ? '' : 'disabled'} title="${r.ok ? '' : r.motivo}">⬆️ Adiantar: ${prox.nome} · ${formatarDinheiro(custoDeSubir(t, prox))}</button>`;
    } else {
      linhas.push('Essa casa já está no tamanho máximo desta versão.');
    }
  } else if (o.tipo === 'escadaria') {
    titulo = 'Escadaria';
    linhas.push(`Ligada à rua: ${sim(t.conectado)}`);
    if (!t.conectado) linhas.push('Continue a escadaria até encostar na rua lá embaixo.');
  } else if (ehComercio(o.tipo)) {
    const def = OBRAS[o.tipo];
    titulo = o.nome || def.nome;
    linhas.push(`<i>${def.nome}</i> — ${def.descricao}`);
    linhas.push(`🪜 Acesso à rua: ${sim(t.acesso)}`);
    if (zonaFechada(t.zona)) linhas.push('<div class="alerta">🚪 Porta de aço baixada: fechada por causa do tiroteio/operação.</div>');
    const iguais = contar(c => c !== t && c.obra && c.obra.tipo === o.tipo && distancia(c, t) <= def.raio * 2);
    linhas.push(`👥 Clientes: <b>${clientesDaLoja(t)}</b>` + (iguais ? ` <small>(dividindo com ${iguais} loja${iguais > 1 ? 's' : ''} igual perto)</small>` : ''));
    linhas.push(`💰 Renda: <b>${formatarDinheiro(rendaDaLoja(t))}/dia</b>`);
    linhas.push(`💼 Empregos: <b>${t.ocupadas || 0} de ${def.empregos}</b> vagas ocupadas`);
    const ef = efeitosDaZona(t.zona);
    if (ef && ef.comercio) linhas.push(`<span class="nao">Taxa da Patrulha: ${Math.round(ef.comercio * 100)}% da renda</span>`);
    if (o.fogo) linhas.push('<div class="alerta">🔥 Pegou fogo: fechada até acabar o rescaldo.</div>');
    if (t.polo) linhas.push(`<span class="sim">🎪 Perto do Largo comercial: +${Math.round(OBRAS.largo.polo * 100)}% de renda</span>`);
    if (t.shoppingPerto) linhas.push(`<span class="nao">🏬 Shopping perto: −${Math.round(OBRAS.shopping.concorrencia * 100)}% de renda</span>`);
    if (def.polo) linhas.push(`🎪 Lojas no polo (até ${def.raio} quadrados): <b>${contar(v => v.polo)}</b> rendendo +${Math.round(def.polo * 100)}%`);
    if (def.concorrencia) linhas.push(`🏬 Lojinhas a até 4 quadrados perdem ${Math.round(def.concorrencia * 100)}% para o shopping: <b>${contar(v => v.shoppingPerto)}</b>`);
    linhas.push(`Casas a até ${def.raio} quadrados ficam mais felizes: <b>+${def.bonus}</b> (área amarela).`);
    linhaValor();
  } else if (ehTransporte(t)) {
    const def = OBRAS[o.tipo];
    titulo = o.nome || def.nome;
    linhas.push(`<i>${def.nome}</i> — ${def.descricao}`);
    linhas.push(`🪜 Acesso à rua: ${sim(t.acesso)}`);
    const atendidas = contar(c => c.obra && c.obra.tipo === 'casa' && distancia(c, t) <= def.raio);
    linhas.push(`🏠 Casas atendidas: <b>${atendidas}</b> (até ${def.raio} quadrados)`);
    if (def.empregos) linhas.push(`💼 Empregos: <b>${t.ocupadas || 0} de ${def.empregos}</b> vagas`);
    if (def.vagasFora) linhas.push(`🏙️ Vagas lá fora (Zona Sul/Centro): ${economia.vagasFora - economia.livresFora} de ${economia.vagasFora} ocupadas na cidade`);
    const f = faccaoDoTile(t);
    if (f && f.tipo === 'milicia' && o.tipo !== 'onibus') linhas.push(`<span class="nao">Na zona da ${f.sigla}: este transporte é da milícia (tarifa mais cara).</span>`);
  } else if (ehServico(o.tipo) || ehIndustria(o.tipo)) {
    const def = OBRAS[o.tipo];
    titulo = o.nome || def.nome;
    linhas.push(`<i>${def.nome}</i> — ${def.descricao}`);
    linhas.push(`🪜 Acesso à rua: ${sim(t.acesso)}`);
    const funcionando = ehIndustria(o.tipo) ? localFuncionando(t) : t.servicoAtivo;
    linhas.push(`⚙️ Funcionando: ${sim(funcionando)}`);
    if (o.fogo) linhas.push('<div class="alerta">🔥 Pegou fogo: parado até acabar o rescaldo.</div>');
    if (zonaFechada(t.zona)) linhas.push(`<div class="alerta">💥 Fechado por causa do tiroteio/operação${def.educacao ? ': aulas suspensas' : ''}.</div>`);
    if (def.precisaETE && !estado.tiles.some(e => e.obra && e.obra.tipo === 'ete' && lojaAberta(e))) {
      linhas.push('<div class="alerta">Sem Estação de esgoto (ETE) no mapa: a elevatória não tem para onde mandar o esgoto.</div>');
    }
    if (def.precisaEsgoto && !t.esgoto) linhas.push('<div class="alerta">🚽 Sem esgoto: a indústria não pode funcionar. Faça uma ETE ou elevatória perto.</div>');
    const casas = contar(c => c.obra && c.obra.tipo === 'casa' && distancia(c, t) <= def.raio);
    if (def.educacao) linhas.push(`🏫 Casas com escola: <b>${casas}</b> (até ${def.raio} quadrados) · satisfação +${def.bonusSat}`);
    if (def.policia) linhas.push(`🛡️ Segurança +${def.policia} em <b>${casas}</b> casas (até ${def.raio} quadrados)`);
    if (def.enfraquece && t.zona) linhas.push(`A facção ${zonaPorId(t.zona).do} perde ${String(def.enfraquece).replace('.', ',')} de influência por dia.`);
    if (def.bombeiro) linhas.push(`🚒 Construções protegidas: <b>${contar(c => c.obra && c !== t && distancia(c, t) <= def.raio)}</b> (até ${def.raio} quadrados)`);
    if (def.esgoto) linhas.push(`🚽 Construções com esgoto: <b>${contar(c => c.obra && distancia(c, t) <= def.raio)}</b> (até ${def.raio} quadrados)`);
    if (def.poluicao) linhas.push(`<span class="nao">🏭 Fumaça/barulho: ${def.poluicao} de satisfação nas casas a até ${def.raio} quadrados (área marrom)</span>`);
    if (def.rendaBase && ehIndustria(o.tipo)) linhas.push(`💰 Imposto: <b>${formatarDinheiro(funcionando ? def.rendaBase : 0)}/dia</b>`);
    if (def.empregos) linhas.push(`💼 Empregos: <b>${t.ocupadas || 0} de ${def.empregos}</b> vagas ocupadas`);
    if (def.manutencao) linhas.push(`Manutenção: ${formatarDinheiro(def.manutencao)}/dia`);
  } else if (ehMonumento(o.tipo)) {
    // MONUMENTO (landmark do Cities: Skylines)
    const def = OBRAS[o.tipo];
    titulo = def.icone + ' ' + def.nome;
    linhas.push(def.descricao);
    const ativo = monumentoAtivo(t);
    linhas.push(`⚙️ Aberto à visitação: ${sim(ativo)}` + (def.semRua ? ` · <small>${def.semRua}</small>` : ` · 🪜 Rua do lado: ${sim(t.acesso)}`));
    if (zonaFechada(t.zona)) linhas.push('<div class="alerta">💥 Tiroteio/operação na zona: visitação suspensa, turista voltou para o hotel.</div>');
    const turismo = ativo ? def.turismo * (o.tipo === 'maracana' && diaDeClassico() ? 2 : 1) : 0;
    linhas.push(`📸 Turismo: <b>${formatarDinheiro(turismo)}/dia</b>` + (o.tipo === 'maracana' ? ' <small>(o dobro em dia de clássico, 1 vez por semana)</small>' : ''));
    linhas.push(`💼 Empregos: <b>${t.ocupadas || 0} de ${def.empregos}</b> vagas ocupadas`);
    const casas = contar(c => c.obra && c.obra.tipo === 'casa' && distancia(c, t) <= def.raio);
    linhas.push(`🌟 Até ${def.raio} quadrados: terreno <b>+${def.valor}</b> e satisfação <b>+${def.satisfacao}</b> em <b>${casas}</b> casas`);
    linhas.push(`Manutenção: ${formatarDinheiro(def.manutencao)}/dia`);
  } else if (ehDecoracao(o.tipo)) {
    const def = OBRAS[o.tipo];
    titulo = def.nome;
    linhas.push(def.descricao);
    linhas.push(`🌳 Beleza: <b>+${def.beleza}</b> para casas a até ${def.raio} quadrado${def.raio > 1 ? 's' : ''} (área verde).`);
    if (def.luz) linhas.push('💡 Rua iluminada: +3 nas casas perto.');
  } else if (o.tipo === 'caixa') {
    titulo = "Caixa d'água comunitária";
    const atendidas = contar(c => c.obra && c.obra.tipo === 'casa' && distancia(c, t) <= OBRAS.caixa.raio);
    linhas.push(`💧 Casas abastecidas: <b>${atendidas}</b>`);
    linhas.push(`Manutenção: ${formatarDinheiro(OBRAS.caixa.manutencao)}/dia`);
    linhas.push('Abastece até 3 quadrados de distância (área azul).');
  }
  // Torcida da casa e zona/facção
  const clube = clubeDaCasa(o);
  if (clube) linhas.push(`⚽ Torcida: <b>${clube.nome}</b> — ${clube.apelido}`);
  if (o || (ehRuaNova(t) && areaLiberada(t))) {
    const d = podeDemolir(t);
    botoes += `<button data-acao="demolir" class="secundario" ${d.ok ? '' : 'disabled'} title="${d.ok ? '' : d.motivo}">🔨 Demolir</button>`;
  }
  const secaoZona = t.zona ? painelDaZona(t.zona) : '';

  painel.innerHTML = `
    <button class="fechar" data-acao="fechar" title="Fechar">✕</button>
    <h3>${titulo}</h3>
    ${o ? `<div class="subtitulo">${terreno}</div>` : ''}
    ${topo}
    ${emDetalhes
      ? `<details class="detalhes-casa" ${ui.detalhesCasa ? 'open' : ''}><summary>Detalhes</summary>${linhas.map(l => `<div class="linha">${l}</div>`).join('')}</details>`
      : linhas.map(l => `<div class="linha">${l}</div>`).join('')}
    <div class="botoes">${botoes}</div>
    ${secaoZona}`;
}

// Parte do painel sobre a zona: dono, influência, segurança e as ações do prefeito
function painelDaZona(zonaId) {
  const z = zonaPorId(zonaId);
  const idDono = estado.territorio[zonaId];
  const f = idDono ? FACCOES[idDono] : null;
  const ef = f ? EFEITOS_FACCAO[f.tipo] : null;
  const seg = segurancaDaZona(zonaId);
  let html = `<div class="zona" style="border-color:${f ? f.cor : '#888'}">
    <div class="zona-titulo">📍 ${z.nome} — ${f ? `<span style="color:${misturar(f.cor, '#ffffff', 0.35)}">${f.nome} (${f.sigla})</span>` : 'neutra'}</div>`;
  if (f) {
    const inf = Math.round(estado.influencia[zonaId]);
    html += `<div class="linha">Influência: <span class="barrinha"><span style="width:${inf}%;background:${f.cor}"></span></span> ${inf}%</div>`;
    html += `<div class="fatores">${ef.descricao}</div>`;
  }
  html += `<div class="linha">🛡️ Segurança: <b>${seg}%</b></div>`;
  if (zonaEmTiroteio(zonaId)) html += `<div class="alerta">💥 TIROTEIO: ${FACCOES[estado.disputa.atacante].sigla} atacando. Biroscas fechadas.</div>`;
  if (zonaEmOperacao(zonaId)) html += `<div class="alerta azul">🚓 OPERAÇÃO POLICIAL: tudo fechado por ${estado.operacoes[zonaId]} dia(s).</div>`;
  if (f) {
    if (estado.acordos[zonaId]) {
      html += `<div class="linha acordo">🤝 Acordo ativo: +${formatarDinheiro(rendaDoAcordo(zonaId))}/dia · risco PF +${FACCAO_CONFIG.riscoAcordoDia}%/dia</div>`;
      html += `<button data-acao="acordo" class="secundario">✋ Cancelar o acordo</button>`;
    } else {
      const a = podeFazerAcordo(zonaId);
      html += `<button data-acao="acordo" class="perigoso" ${a.ok ? '' : 'disabled'} title="${a.ok ? '' : a.motivo}">🤝 Fazer vista grossa: +${formatarDinheiro(rendaDoAcordo(zonaId))}/dia (sobe o risco PF)</button>`;
    }
  }
  const op = podePedirOperacao(zonaId);
  html += `<button data-acao="operacao" class="secundario" ${op.ok ? '' : 'disabled'} title="${op.ok ? 'Enfraquece a facção, mas fecha tudo por 2 dias' : op.motivo}">🚓 Pedir operação ao governador · ${formatarDinheiro(FACCAO_CONFIG.custoPedirOperacao)}</button>`;
  return html + '</div>';
}

// Mostra a "escadinha" de evolução da casa: ● nível atual, ○ próximos
function desenhoAndares(t) {
  const niveis = niveisDe(t);
  const nivelAtual = t.obra.nivel;
  return niveis.map((n, i) => n === null ? '' :
    `<span class="${i <= nivelAtual ? 'feito' : ''}" title="${n.nome}">${i <= nivelAtual ? '●' : '○'}</span>`
  ).join('') + `<small> ${naOrla(t) ? 'da orla: de casarão a prédio de frente para o mar' : noSuburbio(t) ? 'escada social do subúrbio' : 'evolução da casa'}</small>`;
}

// ---------- Indicador de PROCURA (como o RCI do SimCity) ----------

let procuraQuadro = 0;
function atualizarProcura() {
  if (procuraQuadro++ % 20) return; // não precisa recalcular a cada quadro
  const p = calcularProcura();
  const itens = [
    ['moradia', '🏠', 'Moradia', 'Faltam casas: há vagas de emprego sobrando ou as casas estão lotadas.'],
    ['emprego', '💼', 'Emprego', 'Falta emprego: construa lojas, posto, supermercado ou transporte para os empregos lá fora.'],
    ['comercio', '🛒', 'Comércio', 'Falta comércio perto das casas (2 tipos ou mais).'],
    ['transporte', '🚌', 'Transp.', 'Faltam pontos de mototáxi, van ou ônibus perto das casas.'],
    ['servicos', '🏛️', 'Serviços', 'Faltam escola e bombeiros perto das casas (e esgoto no subúrbio).'],
  ];
  let maior = itens[0];
  for (const it of itens) if (p[it[0]] > p[maior[0]]) maior = it;
  const e = economia;
  const empPct = e.trabalhadores ? Math.round(e.empregados / e.trabalhadores * 100) : 0;
  const html = itens.map(([chave, icone, nome, dica]) => {
    const v = Math.round(p[chave] * 100);
    const cor = v >= 60 ? '#e57373' : v >= 30 ? '#f2c94c' : '#94c973';
    return `<div class="barra-procura" title="${dica}"><div class="trilho"><div style="height:${v}%;background:${cor}"></div></div><span>${icone}</span><small>${nome}</small></div>`;
  }).join('');
  const texto = p[maior[0]] >= 0.3 ? `Falta mais: <b>${maior[1]} ${maior[2]}</b>` : 'A cidade está equilibrada 👍';
  const assinatura = html + texto + empPct;
  if (assinatura === ui.procuraAssinatura) return;
  ui.procuraAssinatura = assinatura;
  $('procura').innerHTML = `<div class="obj-cabecalho">📊 Procura</div><div class="barras">${html}</div>
    <div class="procura-texto">${texto}</div>
    <div class="procura-info">💼 ${e.empregados}/${e.trabalhadores} com emprego (${empPct}%) · vagas livres: ${e.vagasLivres + e.livresFora}</div>`;
}

// Trocar entre o 3D e o desenho clássico (2D)
function alternarModo3d() {
  if (!g3.ok) { avisar('Este navegador não tem 3D (WebGL): ficamos no desenho clássico.', 'erro'); return; }
  ui.modo3d = !modo3dAtivo();
  try { localStorage.setItem('morro-acima-modo', ui.modo3d ? '3d' : 'classico'); } catch (e) { /* tudo bem */ }
  document.body.classList.toggle('modo3d', ui.modo3d);
  g3.canvas.style.display = ui.modo3d ? 'block' : 'none';
  $('btn-modo').innerHTML = (ui.modo3d ? '🧊' : '🗺️') + ' <span class="so-texto">' + (ui.modo3d ? '3D' : 'Clássico') + '</span>';
  avisar(ui.modo3d ? 'Modo 3D (Q e E giram a câmera).' : 'Modo clássico (desenho 2D).', 'info');
}

// =============================================================
// MAPA DE CALOR (v0.8) — como as "info views" do Cities: Skylines.
// Pinta o chão e os prédios: vermelho = ruim/baixo, amarelo = médio, verde = bom/alto.
// Nos serviços (escola, polícia...): verde = chega aqui; vermelho = construção que está sem o serviço.
// =============================================================
const MODOS_CALOR = [
  { id: 'valor', icone: '💲', nome: 'Valor do terreno', baixo: 'barato', alto: 'valorizado',
    texto: 'Perto da favela o terreno é barato; longe dela, valorizado. Praças, escola, polícia, esgoto, trem e praia valorizam; fábrica, barulho do trem e tiroteio desvalorizam. Prédio de 3 andares precisa de terreno 30; prédio com portaria, 50.',
    valor: t => t.valor === null || t.valor === undefined ? null : Math.min(1, t.valor / 80) },
  { id: 'satisfacao', icone: '🙂', nome: 'Satisfação', baixo: 'infeliz', alto: 'feliz', soCasas: true,
    texto: 'Satisfação dos moradores de cada casa. Clique numa casa para ver o que falta.',
    valor: t => t.obra && t.obra.tipo === 'casa' && t.acesso ? t.satisfacao / 100 : null },
  { id: 'seguranca', icone: '🛡️', nome: 'Segurança', baixo: 'perigoso', alto: 'seguro',
    texto: 'Facções e tiroteios baixam a segurança; cabine da PM e delegacia sobem.',
    valor: t => (t.tipo === 'suburbio' || t.tipo === 'morro') ? segurancaDoQuadrado(t) / 100 : null },
  { id: 'emprego', icone: '💼', nome: 'Emprego', baixo: 'desemprego', alto: 'emprego', soCasas: true,
    texto: 'Quantos trabalhadores de cada casa têm emprego. Lojas, transporte e indústria dão vagas.',
    valor: t => t.obra && t.obra.tipo === 'casa' && t.trabalhadores ? Math.min(1, t.empregoPct / 0.8) : null },
  { id: 'agua', icone: '💧', nome: 'Água', baixo: 'sem água', alto: 'com água', soCasas: true,
    texto: "No morro a água vem da caixa d'água (raio 3). O subúrbio tem rede.",
    valor: t => t.obra && t.obra.tipo === 'casa' ? (t.agua ? 1 : 0) : null },
  { id: 'esgoto', icone: '🚽', nome: 'Esgoto', cobertura: v => v.esgoto,
    texto: 'Onde chega o esgoto da ETE e das elevatórias. No subúrbio é obrigatório para a casa crescer.' },
  { id: 'escola', icone: '🏫', nome: 'Escola', cobertura: v => v.escola > 0,
    texto: 'Alcance das escolas e CIEPs. Puxadinho de 3 andares e prédio do subúrbio precisam de escola.' },
  { id: 'policia', icone: '🚓', nome: 'Polícia', cobertura: v => v.policia > 0,
    texto: 'Alcance da cabine da PM e da delegacia. Prédio com portaria precisa de polícia perto.' },
  { id: 'bombeiro', icone: '🚒', nome: 'Bombeiros', cobertura: v => v.bombeiro,
    texto: 'Alcance do quartel. Sem bombeiro perto, o incêndio derruba um andar.' },
  { id: 'transporte', icone: '🚌', nome: 'Transporte', cobertura: v => v.transporte > 0,
    texto: 'Alcance de mototáxi, ônibus, van e estação de trem. Sem transporte, o morador só chega a empregos a pé (4 quadrados).' },
  { id: 'comercio', icone: '🛒', nome: 'Comércio', baixo: 'nenhum', alto: '4+ tipos',
    texto: 'Quantos tipos diferentes de loja atendem cada lugar. A casa cresce com variedade de comércio.',
    valor: t => (t.tipo === 'suburbio' || t.tipo === 'morro') && t.vz ? Math.min(1, Object.keys(t.vz.lojas).length / 4) : null },
  { id: 'poluicao', icone: '🏭', nome: 'Poluição', baixo: 'muita fumaça', alto: 'limpo',
    texto: 'Fumaça e barulho do galpão e da fábrica. Só aparecem os lugares atingidos.',
    valor: t => t.vz && t.vz.poluicao ? Math.max(0, 1 + t.vz.poluicao / 10) * 0.5 : null },
];
// coberturas: verde onde o serviço chega; vermelho nas construções sem ele (como no Cities)
for (const m of MODOS_CALOR) {
  if (!m.cobertura) continue;
  m.baixo = 'sem'; m.alto = 'chega';
  m.valor = t => {
    if (!t.vz || t.tipo === 'rua' || t.tipo === 'trilho' || t.tipo === 'canal' || t.tipo === 'mata') return null;
    if (m.cobertura(t.vz)) return 1;
    return t.obra && !chaoDeGrama(t.obra.tipo) && t.obra.tipo !== 'escadaria' ? 0 : null;
  };
}

function segurancaDoQuadrado(t) {
  if (t.obra && t.obra.tipo === 'casa') return segurancaDaCasa(t);
  const base = t.zona ? segurancaDaZona(t.zona) : 70;
  return Math.max(0, Math.min(100, base + (t.vz && t.vz.policia ? (t.vz.policia >= CONFIG.valorTerreno.delegacia ? 20 : 15) : 0)));
}

// Valor de 0 a 1 do modo atual neste quadrado (null = não pinta)
function valorDoCalor(t) {
  const m = MODOS_CALOR.find(m => m.id === ui.mapaCalor);
  if (!m || !areaLiberada(t)) return null;
  return m.valor(t);
}
// 0 → vermelho, 0,5 → amarelo, 1 → verde (em 10 degraus, para o 3D reaproveitar as cores)
function corDoCalor(v) {
  const q = Math.round(Math.max(0, Math.min(1, v)) * 10) / 10;
  return q < 0.5 ? misturar('#d6442e', '#f2c94c', q * 2) : misturar('#f2c94c', '#2f9e4f', (q - 0.5) * 2);
}

function alternarCalor(id) {
  ui.mapaCalor = id === undefined ? (ui.mapaCalor ? null : 'valor') : (ui.mapaCalor === id ? null : id);
  if (ui.mapaCalor && ui.mapaTerritorio) alternarTerritorio(); // um mapa de cada vez
  if (ui.mapaCalor === 'valor' && !estado.viuCalor) { estado.viuCalor = true; verificarObjetivos(); }
  $('btn-calor').classList.toggle('ativo', !!ui.mapaCalor);
  calorAssinatura = '';
  atualizarPainelCalor();
}

let calorAssinatura = '';
function atualizarPainelCalor() {
  const p = $('painel-calor');
  if (!ui.mapaCalor) { p.classList.add('escondido'); return; }
  const m = MODOS_CALOR.find(m => m.id === ui.mapaCalor);
  const assinatura = ui.mapaCalor + '|' + versaoCalculo;
  if (assinatura === calorAssinatura) return;
  calorAssinatura = assinatura;
  p.classList.remove('escondido');
  // um número para resumir: a média nas casas (ou a % de casas cobertas)
  const casas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && t.acesso);
  let resumoTxt = '';
  if (casas.length) {
    const vals = casas.map(t => m.valor(t)).filter(v => v !== null);
    if (m.cobertura) resumoTxt = `${Math.round(vals.filter(v => v >= 1).length / casas.length * 100)}% das casas atendidas`;
    else if (m.id === 'valor') resumoTxt = `Terreno médio das casas: ${Math.round(casas.reduce((s, t) => s + (t.valor || 0), 0) / casas.length)}`;
    else if (vals.length) resumoTxt = `Média nas casas: ${Math.round(vals.reduce((s, v) => s + v, 0) / vals.length * 100)}%`;
  }
  p.innerHTML = `<h4>🌡️ Mapa de calor <button class="fechar" data-calor="">✕</button></h4>
    <div class="modos">${MODOS_CALOR.map(x => `<button data-calor="${x.id}" class="${x.id === m.id ? 'ativo' : ''}" title="${x.nome}">${x.icone}<small>${x.nome}</small></button>`).join('')}</div>
    <div class="escala"><span>${m.baixo}</span><div class="degrade"></div><span>${m.alto}</span></div>
    <p>${m.texto}</p>${resumoTxt ? `<div class="resumo-calor">${resumoTxt}</div>` : ''}`;
}
