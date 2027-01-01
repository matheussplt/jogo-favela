// =============================================================
// VIAS-INTERFACE.JS — o menu de Vias e a ferramenta de desenhar vias (estilo Cities: Skylines), só no mapa real
// =============================================================
// Como se usa (igual ao Cities):
//  - escolher o tipo no menu Vias (rua, mão única, avenida, avenida com canteiro, BRT, beco) ou "Trocar tipo";
//  - modo RETA (tecla 1 no painel): clique no começo e clique no fim;
//    modo CURVA (2): começo, ponto da curva, fim;   modo LIVRE (3): a curva continua a direção do trecho anterior;
//    modo PARALELA (4): clique perto de uma rua e arraste ao longo dela: a via nova sai ao lado, à mesma distância;
//  - ROTATÓRIA: um clique no cruzamento;
//  - o desenho continua da ponta (vários trechos seguidos); botão direito (sem arrastar) ou Esc = parar;
//  - ENCAIXE (S): gruda na ponta/no meio de outra rua e prende o ângulo em passos de 15° e o comprimento em 40 m;
//  - o "fantasma" mostra a via em azul (dá) ou vermelho (não dá), os quadrados que viram rua, metros, ângulo e preço.
// A tela só lê o estado e chama as ações do núcleo (js/vias.js): planejarVia, construirVia, trocarVia, construirBeco.

const ITENS_VIA = {
  via_rua:     { ...TIPOS_VIA.via_rua, custo: OBRAS.rua.custo * TIPOS_VIA.via_rua.fator },
  via_mao:     { ...TIPOS_VIA.via_mao, custo: OBRAS.rua.custo * TIPOS_VIA.via_mao.fator },
  via_mao2:    { ...TIPOS_VIA.via_mao2, custo: OBRAS.rua.custo * TIPOS_VIA.via_mao2.fator },
  via_mao3:    { ...TIPOS_VIA.via_mao3, custo: OBRAS.rua.custo * TIPOS_VIA.via_mao3.fator, desbloqueio: 100 },
  via_avenida: { ...TIPOS_VIA.via_avenida, custo: OBRAS.rua.custo * TIPOS_VIA.via_avenida.fator },
  via_avdupla: { ...TIPOS_VIA.via_avdupla, custo: OBRAS.rua.custo * TIPOS_VIA.via_avdupla.fator, desbloqueio: 100 },
  via_brt:     { ...TIPOS_VIA.via_brt, custo: OBRAS.rua.custo * TIPOS_VIA.via_brt.fator, desbloqueio: 250 },
  via_viaduto: { ...TIPOS_VIA.via_viaduto, custo: OBRAS.rua.custo * TIPOS_VIA.via_viaduto.fator, desbloqueio: 150 },
  via_tunel:   { ...TIPOS_VIA.via_tunel, custo: OBRAS.rua.custo * TIPOS_VIA.via_tunel.fator, desbloqueio: 200 },
  via_rotatoria: { ...TIPOS_VIA.via_rotatoria, custo: OBRAS.rua.custo * TIPOS_VIA.via_rotatoria.fator, desbloqueio: 60 },
  via_beco:    { nome: 'Beco / escadaria', custo: OBRAS.escadaria.custo, descricao: 'Caminho estreito do morro, desenhado em linha (reta ou curva): vira escadaria onde o morro sobe.' },
  via_sentido: { nome: 'Inverter sentido', custo: 0, descricao: 'Clique numa rua de mão única para o sentido dela virar ao contrário (de graça).' },
  via_semaforo: { nome: 'Semáforo', custo: 0, descricao: 'Clique no meio de um cruzamento para pôr ou tirar o semáforo. Com semáforo, os carros param no vermelho; sem, passam direto.' },
  via_setas:   { nome: 'Setas das faixas', custo: 0, descricao: 'Clique na chegada de um cruzamento para trocar a seta pintada no chão (em frente, direita, esquerda...). Clicar várias vezes passa por todas; no fim volta ao normal.' },
  via_mover:   { nome: 'Mover cruzamento', custo: 0, descricao: 'Clique num cruzamento (ou num ponto da rua) e depois onde ele deve ficar: as ruas que passam ali acompanham. Paga só o asfalto novo.' },
  via_zonear:  { nome: 'Zonear trecho', custo: 0, descricao: 'Um clique numa rua marca os lotes vazios dos dois lados como residenciais (verde): as casas nascem sozinhas com o tempo. Clicar de novo tira a zona.' },
  via_demolir: { nome: 'Demolir trecho', custo: 0, descricao: 'Um clique tira a via inteira de um cruzamento ao outro (os cruzamentos, as pontes e as passagens de nível ficam).' },
  via_trocar:  { nome: 'Trocar tipo', custo: 0, descricao: 'Clique numa rua para ela virar o tipo escolhido por último (rua → avenida...). Na mão única do mesmo tipo, inverte o sentido.' },
};

// o grupo Vias do mapa real (no mapa inventado continua Escadaria + Rua)
if (MAPA_REAL) {
  const g = FERRAMENTAS.find(f => f.id === 'vias');
  if (g) g.grupo = ['via_rua', 'via_mao', 'via_mao2', 'via_mao3', 'via_avenida', 'via_avdupla', 'via_brt', 'via_viaduto', 'via_tunel', 'via_rotatoria', 'via_beco', 'escadaria', 'via_trocar', 'via_sentido', 'via_setas', 'via_semaforo', 'via_mover', 'via_zonear', 'via_demolir'];
}

ui.via = { modo: 'reta', encaixe: true, zonear: true, pts: [], tipo: 'via_rua', altura: null };

// as funções do catálogo passam a conhecer os itens de via
const desbloqueadoAntesDaVia = desbloqueado;
desbloqueado = function (tipo) {
  if (ITENS_VIA[tipo]) return (estado.popMaxima || 0) >= (ITENS_VIA[tipo].desbloqueio || 0) || !!estado.modoTeste;
  return desbloqueadoAntesDaVia(tipo);
};
const textoPrecoAntesDaVia = textoPreco;
textoPreco = function (id) {
  if (ITENS_VIA[id]) return id === 'via_demolir' || id === 'via_zonear' ? 'grátis' : id === 'via_mover' ? 'asfalto novo' : id === 'via_setas' || id === 'via_semaforo' || id === 'via_sentido' ? 'grátis' : id === 'via_trocar' ? 'diferença' : id === 'via_beco' ? `R$ ${ITENS_VIA[id].custo}/quadrado` : `R$ ${ITENS_VIA[id].custo}/40 m`;
  return textoPrecoAntesDaVia(id);
};
const desenharIconeAntesDaVia = desenharIcone;
desenharIcone = function (c, id) {
  if (!ITENS_VIA[id]) return desenharIconeAntesDaVia(c, id);
  // ícone simples: o perfil da via (cinza = asfalto, verde = canteiro, concreto = BRT)
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  const W = c.width, H = c.height;
  g.fillStyle = '#6e8048'; g.fillRect(0, H * 0.25, W, H * 0.5);
  const larg = { via_rua: 0.42, via_mao: 0.42, via_avenida: 0.56, via_avdupla: 0.8, via_brt: 0.92, via_beco: 0.16, via_trocar: 0.5, via_rotatoria: 0, via_demolir: 0.42, via_zonear: 0.3, via_mover: 0.3, via_setas: 0.5, via_semaforo: 0.5, via_sentido: 0.5, via_mao2: 0.42, via_mao3: 0.56, via_viaduto: 0, via_tunel: 0 }[id] * H;
  if (id === 'via_viaduto') {
    g.fillStyle = '#8f8a80'; g.fillRect(W * 0.28, H * 0.42, W * 0.08, H * 0.4); g.fillRect(W * 0.64, H * 0.42, W * 0.08, H * 0.4);
    g.fillStyle = '#4d4c49'; g.fillRect(0, H * 0.3, W, H * 0.14); g.fillStyle = '#bdb6a6'; g.fillRect(0, H * 0.27, W, 2);
    return;
  }
  if (id === 'via_tunel') {
    g.fillStyle = '#6e8048'; g.beginPath(); g.arc(W / 2, H, H * 0.8, Math.PI, 0); g.fill();
    g.fillStyle = '#9a958a'; g.beginPath(); g.arc(W / 2, H * 0.92, H * 0.34, Math.PI, 0); g.fill();
    g.fillStyle = '#141312'; g.beginPath(); g.arc(W / 2, H * 0.92, H * 0.26, Math.PI, 0); g.fill();
    return;
  }
  if (id === 'via_rotatoria') {
    g.strokeStyle = '#4d4c49'; g.lineWidth = H * 0.22; g.beginPath(); g.arc(W / 2, H / 2, H * 0.3, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#5f7040'; g.beginPath(); g.arc(W / 2, H / 2, H * 0.18, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4d4c49'; g.fillRect(0, H / 2 - H * 0.1, W * 0.2, H * 0.2); g.fillRect(W * 0.8, H / 2 - H * 0.1, W * 0.2, H * 0.2);
    return;
  }
  const y0 = H / 2 - larg / 2;
  g.fillStyle = id === 'via_beco' ? '#86837c' : '#4d4c49'; g.fillRect(0, y0, W, larg);
  g.fillStyle = '#bdb6a6'; g.fillRect(0, y0 - 2, W, 2); g.fillRect(0, y0 + larg, W, 2);
  if (id === 'via_rua') { g.fillStyle = '#d8c25a'; for (let x = 2; x < W; x += 10) g.fillRect(x, H / 2 - 1, 6, 2); }
  if (id === 'via_mao2' || id === 'via_mao3') { g.fillStyle = '#e4e0d4'; for (const dy of id === 'via_mao2' ? [-5, 5] : [-8, 0, 8]) { g.beginPath(); g.moveTo(W * 0.35, H / 2 + dy - 3); g.lineTo(W * 0.65, H / 2 + dy); g.lineTo(W * 0.35, H / 2 + dy + 3); g.fill(); } }
  if (id === 'via_mao') { g.fillStyle = '#e4e0d4'; g.beginPath(); g.moveTo(W * 0.3, H / 2 - 4); g.lineTo(W * 0.7, H / 2); g.lineTo(W * 0.3, H / 2 + 4); g.fill(); }
  if (id === 'via_avenida') { g.fillStyle = '#d8c25a'; g.fillRect(0, H / 2 - 2, W, 1.5); g.fillRect(0, H / 2 + 0.5, W, 1.5); g.fillStyle = '#e4e0d4'; for (let x = 2; x < W; x += 10) { g.fillRect(x, y0 + larg * 0.25, 6, 1.5); g.fillRect(x, y0 + larg * 0.75, 6, 1.5); } }
  if (id === 'via_avdupla') { g.fillStyle = '#a59e8e'; g.fillRect(0, H / 2 - 3, W, 6); g.fillStyle = '#5f7040'; g.fillRect(0, H / 2 - 2, W, 4); }
  if (id === 'via_brt') { g.fillStyle = '#7f7a70'; g.fillRect(0, H / 2 - larg * 0.22, W, larg * 0.44); g.fillStyle = '#a59e8e'; g.fillRect(0, H / 2 - larg * 0.26, W, 2); g.fillRect(0, H / 2 + larg * 0.24, W, 2); }
  if (id === 'via_beco') { g.fillStyle = '#5d5a54'; for (let x = 3; x < W; x += 5) g.fillRect(x, y0, 1.5, larg); }
  if (id === 'via_sentido') { g.strokeStyle = '#e4e0d4'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(W * 0.25, H * 0.4); g.lineTo(W * 0.72, H * 0.4); g.moveTo(W * 0.62, H * 0.3); g.lineTo(W * 0.72, H * 0.4); g.lineTo(W * 0.62, H * 0.5); g.moveTo(W * 0.75, H * 0.62); g.lineTo(W * 0.28, H * 0.62); g.moveTo(W * 0.38, H * 0.52); g.lineTo(W * 0.28, H * 0.62); g.lineTo(W * 0.38, H * 0.72); g.stroke(); }
  if (id === 'via_semaforo') { g.fillStyle = '#2a2e33'; g.fillRect(W * 0.4, H * 0.2, W * 0.2, H * 0.6); [['#e53935', 0.32], ['#fbc02d', 0.5], ['#43a047', 0.68]].forEach(([c, y]) => { g.fillStyle = c; g.beginPath(); g.arc(W / 2, H * y, W * 0.07, 0, 7); g.fill(); }); }
  if (id === 'via_setas') { g.strokeStyle = '#e4e0d4'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(W / 2, H * 0.72); g.lineTo(W / 2, H * 0.42); g.lineTo(W * 0.68, H * 0.42); g.stroke(); g.beginPath(); g.moveTo(W * 0.62, H * 0.34); g.lineTo(W * 0.7, H * 0.42); g.lineTo(W * 0.62, H * 0.5); g.stroke(); }
  if (id === 'via_mover') { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(W / 2, H / 2, H * 0.16, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 2; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.beginPath(); g.moveTo(W / 2 + a * H * 0.22, H / 2 + b * H * 0.22); g.lineTo(W / 2 + a * H * 0.42, H / 2 + b * H * 0.42); g.stroke(); } }
  if (id === 'via_zonear') { g.fillStyle = 'rgba(120,210,90,0.85)'; g.fillRect(0, 2, W, H * 0.3); g.fillRect(0, H * 0.7 - 2, W, H * 0.3); }
  if (id === 'via_demolir') { g.strokeStyle = '#ff5a4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.3, H * 0.3); g.lineTo(W * 0.7, H * 0.7); g.moveTo(W * 0.7, H * 0.3); g.lineTo(W * 0.3, H * 0.7); g.stroke(); }
  if (id === 'via_trocar') { g.fillStyle = '#ffd23f'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('⇄', W / 2, H / 2 + 7); }
};
// o catálogo pega o nome/descrição em OBRAS: os itens de via respondem por lá sem virar obra de verdade
const obraOuVia = id => OBRAS[id] || ITENS_VIA[id];

// ---------- ponto do mapa sob o mouse (no chão, com fração do quadrado) ----------
function pontoNaTela3d(mx, my) {
  if (!g3.malhaTerreno) return null;
  const v = new THREE.Vector2(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1);
  g3.raycaster.setFromCamera(v, g3.cam);
  const hits = g3.raycaster.intersectObject(g3.malhaTerreno, true);
  return hits.length ? { x: hits[0].point.x, z: hits[0].point.z } : null;
}
function pontoDoMouse() {
  if (!ui.mouse) return null;
  const p = pontoNaTela3d(ui.mouse.x, ui.mouse.y);
  if (!p) return null;
  const de = ui.via.pts.length ? ui.via.pts[ui.via.pts.length - 1] : null;
  if ((ui.via.modo === 'paralela' && ui.ferramenta !== 'via_rotatoria' && ui.ferramenta !== 'via_trocar') || ui.ferramenta === 'via_mover' || ui.ferramenta === 'via_setas' || ui.ferramenta === 'via_semaforo' || ui.ferramenta === 'via_sentido') return { x: p.x, z: p.z, como: '' };
  return encaixarPonto(p.x, p.z, de, ui.via.encaixe);
}

// pontos do trecho que está sendo desenhado (com o mouse como último ponto)
function pontosDoTrecho(fim) {
  const v = ui.via, pts = v.pts.map(p => [p.x, p.z]);
  if (!fim) return pts;
  if (v.modo === 'paralela' && v.pts.length && v.pts[0].viaBase) {
    const a = v.pts[0];
    return linhaParalela(a.viaBase, a.x, a.z, fim.x, fim.z, v.encaixe) || [pts[0]];
  }
  if (v.modo === 'curva') return pts.length === 2 ? [pts[0], pts[1], [fim.x, fim.z]] : [pts[0], [fim.x, fim.z]];
  if (v.modo === 'livre' && pts.length === 1 && v.pts[0].dirLivre !== undefined) {
    const a = v.pts[0], d = Math.hypot(fim.x - a.x, fim.z - a.z) / 2;
    return [pts[0], [a.x + Math.cos(a.dirLivre) * d, a.z + Math.sin(a.dirLivre) * d], [fim.x, fim.z]];
  }
  return [pts[0], [fim.x, fim.z]];
}

function planoAgora() {
  const f = ui.ferramenta, fim = pontoDoMouse();
  if (!fim) return null;
  if (f === 'via_sentido') { const perto = viaPerto(fim.x, fim.z, 0.5); return { troca: true, perto, plano: perto ? (perto.via.o ? { ok: true, inverter: true, custo: 0 } : { ok: false, motivo: 'Essa rua é de mão dupla' }) : null, fim }; }
  if (f === 'via_semaforo') { const t = tileEm(Math.floor(fim.x), Math.floor(fim.z)); return { setas: true, fim, perto: cruzamentoDoQuadrado(t) }; }
  if (f === 'via_setas') return { setas: true, fim, perto: viaPerto(fim.x, fim.z, 0.6) };
  if (f === 'via_mover') {
    if (!ui.via.no) { const no = noPerto(fim.x, fim.z, 0.6); return { mover: true, fim, no }; }
    return { mover: true, fim, no: ui.via.no, plano: planejarMoverNo(ui.via.no, fim.x, fim.z) };
  }
  if (f === 'via_zonear') return { zonear: true, fim, plano: planejarZonearTrecho(fim.x, fim.z) };
  if (f === 'via_demolir') return { demolir: true, fim, plano: planejarDemolirTrecho(fim.x, fim.z) };
  if (f === 'via_trocar') {
    const perto = viaPerto(fim.x, fim.z, 0.5);
    return { troca: true, perto, plano: perto ? planejarTroca(perto, ui.via.tipo) : null, fim };
  }
  if (f === 'via_rotatoria') return { fim, pontos: [[fim.x, fim.z]], plano: planejarVia(f, [[fim.x, fim.z]]) };
  if (ui.via.modo === 'paralela' && !ui.via.pts.length) { const base = viaPerto(fim.x, fim.z, 2); return { fim, inicio: true, base }; }
  if (!ui.via.pts.length) return { fim, inicio: true };
  if (ui.via.modo === 'curva' && ui.via.pts.length === 1 && ui.via.esperandoControle) return { fim, controle: true, pontos: pontosDoTrecho(fim) };
  const pontos = pontosDoTrecho(fim);
  if (pontos.length < 2) return { fim, controle: false, plano: null };
  const plano = f === 'via_beco' ? planejarBeco(pontos) : planejarVia(f, pontos, ui.via.altura);
  return { fim, pontos, plano };
}

function cliqueDeVia() {
  const f = ui.ferramenta, fim = pontoDoMouse();
  if (!fim) return;
  const v = ui.via;
  if (f === 'via_trocar') {
    const perto = viaPerto(fim.x, fim.z, 0.5);
    const r = trocarVia(perto, v.tipo);
    avisar(r.ok ? `Via trocada para ${TIPOS_VIA[v.tipo].nome}${r.inverter ? ' (sentido invertido)' : ''} · R$ ${r.custo}` : r.motivo, r.ok ? 'ok' : 'erro');
    return;
  }
  if (f === 'via_sentido') {
    const r = inverterSentido(viaPerto(fim.x, fim.z, 0.5));
    avisar(r.ok ? 'Sentido invertido' : r.motivo, r.ok ? 'ok' : 'erro');
    return;
  }
  if (f === 'via_semaforo') {
    const r = trocarSemaforo(fim.x, fim.z);
    if (r.ok && transito && transito.rede) for (const n of transito.rede.nos) n.sem = undefined;
    avisar(r.ok ? (r.liga ? 'Semáforo instalado' : 'Semáforo retirado') : r.motivo, r.ok ? 'ok' : 'erro');
    return;
  }
  if (f === 'via_setas') {
    const r = trocarSeta(fim.x, fim.z);
    avisar(r.ok ? `Seta: ${r.nome}` : r.motivo, r.ok ? 'ok' : 'erro');
    return;
  }
  if (f === 'via_mover') {
    if (!v.no) { v.no = noPerto(fim.x, fim.z, 0.6); if (!v.no) avisar('Aponte para um cruzamento ou ponto de uma rua.', 'erro'); return; }
    const r = moverNo(v.no, fim.x, fim.z);
    avisar(r.ok ? `Cruzamento movido · R$ ${r.custo}` + (r.remover.length ? ` · ${r.remover.length} quadrados de rua velha viraram terreno` : '') : r.motivo, r.ok ? 'ok' : 'erro');
    if (r.ok) v.no = null;
    return;
  }
  if (f === 'via_zonear') {
    const r = zonearTrecho(fim.x, fim.z);
    avisar(r.ok ? (r.desfazer ? `Zona tirada de ${r.lotes.length} lotes` : `🏘️ ${r.lotes.length} lotes zoneados: as casas vão nascer sozinhas`) : r.motivo, r.ok ? 'ok' : 'erro');
    return;
  }
  if (f === 'via_demolir') {
    const r = demolirTrecho(fim.x, fim.z);
    avisar(r.ok ? `Trecho demolido: ${r.metros} m (${r.quadrados.length} quadrados viraram terreno)` : r.motivo, r.ok ? 'ok' : 'erro');
    return;
  }
  if (f === 'via_rotatoria') {
    const r = construirVia(f, [[fim.x, fim.z]]);
    avisar(r.ok ? `Rotatória pronta · R$ ${r.custo}` : r.motivo, r.ok ? 'ok' : 'erro');
    return;
  }
  if (v.modo === 'paralela' && !v.pts.length) {
    const base = viaPerto(fim.x, fim.z, 2);
    if (!base) { avisar('No modo paralela, clique perto de uma rua que já existe.', 'erro'); return; }
    v.pts = [{ x: fim.x, z: fim.z, viaBase: base.via }];
    return;
  }
  if (!v.pts.length) {
    // começa: o ângulo de referência do encaixe é o da rua de onde saiu (ou a grade)
    const dir = fim.via ? Math.atan2(fim.via.tz, fim.via.tx) : 0;
    v.pts = [{ x: fim.x, z: fim.z, dir }];
    v.esperandoControle = v.modo === 'curva';
    return;
  }
  if (v.modo === 'curva' && v.esperandoControle) {
    v.pts.push({ x: fim.x, z: fim.z, dir: Math.atan2(fim.z - v.pts[0].z, fim.x - v.pts[0].x) });
    v.esperandoControle = false;
    return;
  }
  const pontos = pontosDoTrecho(fim);
  if (pontos.length < 2) return;
  const r = f === 'via_beco' ? construirBeco(pontos) : construirVia(f, pontos, ui.via.altura);
  if (!r.ok) { avisar(r.motivo, 'erro'); return; }
  // como no Cities: a rua nova já nasce com os lotes dos lados zoneados (botão "Zonear dos lados", tecla Z)
  if (ui.via.zonear && f !== 'via_beco' && !r.elev && r.novos) zonearAoLadoDe(r.novos.filter(t => t.tipo === 'rua'));
  avisar(`${obraOuVia(f).nome}: ${r.metros} m · R$ ${r.custo}` + (r.mudaram || r.sairam ? ` · ${r.mudaram} moradores mudaram de casa, ${r.sairam} deixaram a cidade` : ''), 'ok');
  // continua da ponta, na direção em que o trecho terminou (o modo livre segue essa direção)
  const l = r.linha, a = l[l.length - 2], b = l[l.length - 1];
  const dirFim = Math.atan2(b[1] - a[1], b[0] - a[0]);
  v.pts = [{ x: b[0], z: b[1], dir: dirFim, dirLivre: dirFim }];
  if (v.modo === 'paralela') v.pts = [];                       // a próxima paralela começa noutro clique
  v.esperandoControle = v.modo === 'curva';
}
function cancelarVia() {
  if (ui.via.no) { ui.via.no = null; return true; }
  if (!ui.via.pts.length) return false;
  ui.via.pts = [];
  ui.via.esperandoControle = false;
  return true;
}

// a ferramenta de via responde ao clique (no lugar do construir de quadrado)
const aplicarFerramentaAntesDaVia = aplicarFerramenta;
aplicarFerramenta = function (t) {
  if (ehFerramentaDeVia(ui.ferramenta) && modo3dAtivo()) return cliqueDeVia();
  return aplicarFerramentaAntesDaVia(t);
};
const avaliarHoverAntesDaVia = avaliarHover;
avaliarHover = function () {
  if (ehFerramentaDeVia(ui.ferramenta)) {
    const p = ui.via.ultimoPlano;
    if (!p) return { ok: true };
    if (p.troca) return p.plano || { ok: false, motivo: 'Aponte para uma rua.' };
    return p.plano || { ok: true };
  }
  return avaliarHoverAntesDaVia();
};
const atualizarDicaAntesDaVia = atualizarDicaCursor;
atualizarDicaCursor = function () {
  if (!ehFerramentaDeVia(ui.ferramenta)) return atualizarDicaAntesDaVia();
  const dica = $('dica-cursor');
  const p = ui.via.ultimoPlano;
  if (!p || ui.arrastando || !ui.mouse) { dica.style.display = 'none'; return; }
  let texto = '';
  if (p.setas) texto = p.perto ? 'Clique para trocar a seta (os carros ainda não obedecem: é só pintura)' : 'Aponte para a chegada de um cruzamento';
  else if (p.mover) texto = !p.plano ? (p.no ? 'Clique para pegar este ponto' : 'Aponte para um cruzamento ou ponto de uma rua') : p.plano.ok ? `Soltar aqui · R$ ${p.plano.custo}` + (p.plano.familias ? ` · ${p.plano.familias} moradores se mudam` : '') : p.plano.motivo;
  else if (p.zonear) texto = p.plano.ok ? (p.plano.desfazer ? `Tirar a zona de ${p.plano.lotes.length} lotes` : `Zonear ${p.plano.lotes.length} lotes (casas nascem sozinhas)`) : p.plano.motivo;
  else if (p.demolir) texto = p.plano.ok ? `Demolir ${p.plano.metros} m de rua (${p.plano.quadrados.length} quadrados)` : p.plano.motivo;
  else if (p.troca && ui.ferramenta === 'via_sentido') texto = p.plano ? (p.plano.ok ? 'Inverter o sentido (grátis)' : p.plano.motivo) : 'Aponte para uma rua de mão única';
  else if (p.troca) texto = p.plano ? (p.plano.ok ? `Virar ${TIPOS_VIA[ui.via.tipo].nome}${p.plano.inverter ? ' (inverter sentido)' : ''} · R$ ${p.plano.custo}` : p.plano.motivo) : 'Aponte para uma rua';
  else if (p.inicio && ui.via.modo === 'paralela') texto = p.base ? 'Clique para começar a via ao lado desta rua' : 'Aponte perto de uma rua que já existe';
  else if (p.inicio) texto = 'Clique onde a via começa' + (p.fim.como ? ` (${p.fim.como})` : '');
  else if (ui.ferramenta === 'via_rotatoria' && p.plano) texto = `Rotatória (${Math.round(TIPOS_VIA.via_rotatoria.raio * 2 * (MAPA_RIO.metros || 40))} m) · R$ ${p.plano.custo}` + (p.plano.ok ? '' : ` · ${p.plano.motivo}`);
  else if (ui.via.modo === 'paralela' && p.plano) texto = `${p.plano.metros} m a ${Math.round((p.pontos.distancia || 0) * (MAPA_RIO.metros || 40))} m da rua · R$ ${p.plano.custo}` + (p.plano.ok ? '' : ` · ${p.plano.motivo}`);
  else if (p.controle) texto = 'Clique no ponto da curva';
  else if (p.plano) {
    const [a, b] = [p.pontos[0], p.pontos[p.pontos.length - 1]];
    const ang = Math.round(((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI) + 360) % 180);
    texto = `${p.plano.metros} m · ${ang}° · R$ ${p.plano.custo}` + (p.plano.ok ? '' : ` · ${p.plano.motivo}`) + (p.fim.como ? ` · ${p.fim.como}` : '');
  }
  // quantas construções a via derruba e quantas famílias têm de se mudar (antes de pagar)
  if (p.plano && p.plano.derrubar && p.plano.derrubar.length) {
    texto += ` · derruba ${p.plano.derrubar.length} construç${p.plano.derrubar.length > 1 ? 'ões' : 'ão'}` + (p.plano.familias ? ` · ${p.plano.familias} morador${p.plano.familias > 1 ? 'es' : ''} se mudam` : '');
  }
  dica.textContent = texto;
  dica.style.display = texto ? 'block' : 'none';
  dica.style.left = (ui.mouse.x + 16) + 'px';
  dica.style.top = (ui.mouse.y + 18) + 'px';
};

// ---------- o fantasma da via (desenhado no canvas por cima do 3D) ----------
function desenharFantasmaDaVia3d() {
  if (!ehFerramentaDeVia(ui.ferramenta)) { ui.via.ultimoPlano = null; return; }
  const p = planoAgora();
  ui.via.ultimoPlano = p;
  if (!p) return;
  const h = (x, z) => { const q = quadradoEm(Math.floor(x), Math.floor(z)); return q ? alturaNoPonto3d(q, Math.min(1, Math.max(0, x - q.x)), Math.min(1, Math.max(0, z - q.y))) + 0.05 : 0.05; };
  const tela = (x, z, extra) => paraTela3d(x, z, h(x, z) + (extra || 0));
  // elev = altura da via (viaduto/túnel): o fantasma sobe junto, com as rampas
  const faixa = (linha, larg, cor, borda, elev) => {
    let s0 = 0, L0 = 0;
    for (let i = 0; i + 1 < linha.length; i++) L0 += Math.hypot(linha[i + 1][0] - linha[i][0], linha[i + 1][1] - linha[i][1]);
    const alto = s => elev ? Math.max(0, alturaDaElevada(elev, s, L0)) / ALT : 0;
    for (let i = 0; i + 1 < linha.length; i++) {
      const [x0, z0] = linha[i], [x1, z1] = linha[i + 1], L = Math.hypot(x1 - x0, z1 - z0) || 1;
      const nx = -(z1 - z0) / L * larg / 2, nz = (x1 - x0) / L * larg / 2;
      const e0 = alto(s0), e1 = alto(s0 + L); s0 += L;
      const c = [tela(x0 + nx, z0 + nz, e0), tela(x1 + nx, z1 + nz, e1), tela(x1 - nx, z1 - nz, e1), tela(x0 - nx, z0 - nz, e0)];
      if (c.every(q => q[2])) poligono(c, cor, borda, 1);
    }
  };
  // o ponto de encaixe (círculo amarelo quando grudou numa rua)
  const marca = (x, z, cor) => {
    const c = tela(x, z);
    if (!c[2]) return;
    pincel.beginPath(); pincel.arc(c[0], c[1], 6, 0, Math.PI * 2);
    pincel.fillStyle = cor; pincel.fill(); pincel.strokeStyle = 'rgba(0,0,0,0.6)'; pincel.lineWidth = 1.5; pincel.stroke();
  };
  // lotes já zoneados (verde claro), como a grade de zonas do Cities
  for (const k in estado.zonas || {}) {
    const [x, y] = k.split(',').map(Number), q = tileEm(x, y);
    if (q && !q.obra) poligono(cantosNaTela3d(q, 0.04), 'rgba(110,200,80,0.28)', 'rgba(140,220,100,0.5)', 1);
  }
  if (p.setas) { marca(p.fim.x, p.fim.z, p.perto ? '#ffd23f' : 'rgba(255,255,255,0.8)'); atualizarDicaCursor(); return; }
  if (p.mover) {
    if (p.no) marca(p.no.x, p.no.z, '#ffd23f');
    if (p.plano) {
      for (const t of p.plano.remover || []) poligono(cantosNaTela3d(t, 0.05), 'rgba(255,60,60,0.25)', 'rgba(255,90,90,0.7)', 1);
      for (const t of p.plano.bloqueados || []) poligono(cantosNaTela3d(t, 0.05), 'rgba(255,60,60,0.4)', 'rgba(255,90,90,0.95)', 1.5);
      for (const L of p.plano.linhas || []) faixa(linhaDensa(L.l), LARGURA_DA_CLASSE[L.v.c] || 0.72, p.plano.ok ? 'rgba(80,160,255,0.5)' : 'rgba(255,70,70,0.5)', null);
      marca(p.fim.x, p.fim.z, '#7fc4ff');
    }
    atualizarDicaCursor();
    return;
  }
  if (p.zonear) {
    if (p.plano && p.plano.ok) for (const q of p.plano.lotes) poligono(cantosNaTela3d(q, 0.05), p.plano.desfazer ? 'rgba(255,90,60,0.3)' : 'rgba(110,220,80,0.45)', 'rgba(160,240,120,0.9)', 1.5);
    atualizarDicaCursor();
    return;
  }
  if (p.demolir) {
    if (p.plano && p.plano.ok) {
      for (const t of p.plano.quadrados) poligono(cantosNaTela3d(t, 0.05), 'rgba(255,60,60,0.25)', 'rgba(255,90,90,0.8)', 1);
      faixa(p.plano.linha, 0.6, 'rgba(255,60,60,0.45)', null);
    }
    atualizarDicaCursor();
    return;
  }
  if (p.troca) {
    if (p.perto) {
      const v = p.perto.via, l = [];
      for (let k = 0; k < v.p.length; k += 2) l.push([v.p[k] / 20, v.p[k + 1] / 20]);
      const ok = p.plano && p.plano.ok;
      faixa(l, TIPOS_VIA[ui.via.tipo].largura, ok ? 'rgba(255,210,63,0.45)' : 'rgba(255,70,70,0.45)', null);
      if (p.plano) for (const t of p.plano.bloqueados || []) poligono(cantosNaTela3d(t, 0.05), 'rgba(255,60,60,0.35)', 'rgba(255,90,90,0.9)', 1.5);
    }
    return;
  }
  marca(p.fim.x, p.fim.z, p.fim.como ? '#ffd23f' : 'rgba(255,255,255,0.9)');
  // modo paralela: acende a rua que vai servir de guia
  const guia = p.base ? p.base.via : (ui.via.pts[0] && ui.via.pts[0].viaBase);
  if (guia && ui.via.modo === 'paralela') faixa(linhaDeUmaVia(guia), 0.1, 'rgba(255,210,63,0.55)', null);
  for (const q of ui.via.pts) marca(q.x, q.z, '#7fc4ff');
  if (p.controle) { const l = linhaDaVia(p.pontos); faixa(l, 0.06, 'rgba(255,255,255,0.7)', null); return; }
  if (!p.plano) return;
  const pl = p.plano, ok = pl.ok;
  for (const t of pl.novos || []) poligono(cantosNaTela3d(t, 0.05), ok ? 'rgba(90,170,255,0.18)' : 'rgba(255,200,80,0.15)', ok ? 'rgba(120,190,255,0.7)' : null, 1);
  for (const t of pl.bloqueados || []) poligono(cantosNaTela3d(t, 0.05), 'rgba(255,60,60,0.35)', 'rgba(255,90,90,0.9)', 1.5);
  // o que a via vai derrubar: laranja (com família morando, mais forte)
  for (const t of pl.derrubar || []) poligono(cantosNaTela3d(t, 0.05), t.obra && t.obra.moradores ? 'rgba(255,140,30,0.45)' : 'rgba(255,170,60,0.3)', 'rgba(255,150,40,0.95)', 2);
  const larg = ui.ferramenta === 'via_beco' ? 0.24 : TIPOS_VIA[ui.ferramenta].largura;
  faixa(pl.linha, larg, ok ? 'rgba(80,160,255,0.5)' : 'rgba(255,70,70,0.5)', null, pl.elev);
  faixa(pl.linha, 0.03, 'rgba(255,255,255,0.85)', null, pl.elev);   // eixo da via
  atualizarDicaCursor();
}

// ---------- painel de modos (aparece com uma ferramenta de via) ----------
function montarPainelDeVia() {
  let d = document.getElementById('painel-via');
  if (!d) {
    d = document.createElement('div');
    d.id = 'painel-via';
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:170px;z-index:30;display:none;gap:6px;padding:6px 8px;border-radius:10px;background:rgba(20,24,30,0.86);color:#fff;font:13px system-ui,sans-serif;align-items:center;box-shadow:0 2px 10px rgba(0,0,0,0.4)';
    document.body.appendChild(d);
    d.addEventListener('mousedown', e => e.stopPropagation());
  }
  const botao = (rotulo, ativo, acao, dica) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = rotulo; b.title = dica;
    b.style.cssText = `white-space:nowrap;border:0;border-radius:7px;padding:5px 8px;cursor:pointer;font:inherit;background:${ativo ? '#ffd23f' : '#3a4250'};color:${ativo ? '#111' : '#fff'}`;
    b.addEventListener('click', e => { e.stopPropagation(); acao(); montarPainelDeVia(); });
    return b;
  };
  d.innerHTML = '';
  const f = ui.ferramenta;
  if (!ehFerramentaDeVia(f)) { d.style.display = 'none'; return; }
  d.style.display = 'flex';
  // fica logo acima do catálogo (que muda de altura quando abre/recolhe)
  const sub = document.getElementById('sub-ferramentas'), barra = document.getElementById('barra-ferramentas');
  const topo = [sub, barra].filter(e => e && e.offsetParent !== null && !e.classList.contains('escondido')).map(e => e.getBoundingClientRect().top);
  d.style.bottom = (window.innerHeight - (topo.length ? Math.min(...topo) : window.innerHeight - 120) + 8) + 'px';
  const nome = document.createElement('span');
  nome.style.cssText = 'padding:0 6px;font-weight:600;white-space:nowrap';
  nome.textContent = f === 'via_trocar' ? `Trocar para: ${TIPOS_VIA[ui.via.tipo].nome}` : obraOuVia(f).nome;
  d.appendChild(nome);
  if (f !== 'via_trocar' && f !== 'via_rotatoria' && f !== 'via_demolir' && f !== 'via_zonear' && f !== 'via_mover' && f !== 'via_setas' && f !== 'via_semaforo' && f !== 'via_sentido') {
    for (const [m, r, k] of [['reta', 'Reta', '1'], ['curva', 'Curva', '2'], ['livre', 'Livre', '3'], ['paralela', 'Paralela', '4']])
      d.appendChild(botao(`${k} ${r}`, ui.via.modo === m, () => { ui.via.modo = m; cancelarVia(); }, m === 'livre' ? 'A curva continua a direção do trecho anterior' : m === 'curva' ? 'Começo, ponto da curva e fim' : m === 'paralela' ? 'Clique perto de uma rua e arraste ao longo dela: a via nova sai ao lado' : 'Começo e fim'));
  }
  if (TIPOS_VIA[f] && !elevDaVia(TIPOS_VIA[f], ui.via.altura)) d.appendChild(botao(`Zonear (Z) ${ui.via.zonear ? '✓' : '✗'}`, ui.via.zonear, () => { ui.via.zonear = !ui.via.zonear; }, 'A rua nova já marca os lotes dos lados como residenciais: as casas nascem sozinhas'));
  if (TIPOS_VIA[f] && !TIPOS_VIA[f].rotatoria) {
    const E = elevDaVia(TIPOS_VIA[f], ui.via.altura);
    const nomeAlt = E < 0 ? 'túnel' : E === 0 ? 'no chão' : `no alto ${E}`;
    d.appendChild(botao(`▼`, false, () => mudarAlturaDaVia(-1), 'Desce a via: chão → túnel'));
    const a = document.createElement('span'); a.style.cssText = 'padding:0 2px;white-space:nowrap'; a.textContent = `${nomeAlt} (PgUp/PgDn)`; d.appendChild(a);
    d.appendChild(botao(`▲`, false, () => mudarAlturaDaVia(1), 'Sobe a via: viaduto por cima de ruas, do trem e de outro viaduto'));
  }
  d.appendChild(botao(`Encaixe (S) ${ui.via.encaixe ? '✓' : '✗'}`, ui.via.encaixe, () => { ui.via.encaixe = !ui.via.encaixe; }, 'Gruda nas ruas e prende o ângulo em 15° e o comprimento em 40 m'));
  const ajuda = document.createElement('span');
  ajuda.style.cssText = 'opacity:0.75;padding:0 4px;white-space:nowrap';
  ajuda.textContent = f === 'via_trocar' ? 'clique numa rua' : 'Esc: parar';
  d.appendChild(ajuda);
}

// Page Up / Page Down (ou os botões ▲ ▼): muda a altura da via que está sendo desenhada
function mudarAlturaDaVia(passo) {
  const T = TIPOS_VIA[ui.ferramenta];
  if (!T || T.rotatoria) return;
  const atual = elevDaVia(T, ui.via.altura), i = ALTURAS_VIA.indexOf(atual);
  ui.via.altura = ALTURAS_VIA[Math.max(0, Math.min(ALTURAS_VIA.length - 1, i + passo))];
  const E = ui.via.altura;
  avisar(`Altura da via: ${E < 0 ? 'túnel' : E === 0 ? 'no chão' : 'no alto ' + E}`, 'ok');
  montarPainelDeVia();
}
// troca de ferramenta: lembra o último tipo de via (para o Trocar) e mostra o painel
const escolherFerramentaAntesDaVia = escolherFerramenta;
escolherFerramenta = function (id) {
  escolherFerramentaAntesDaVia(id);
  if (TIPOS_VIA[ui.ferramenta] && !TIPOS_VIA[ui.ferramenta].rotatoria) ui.via.tipo = ui.ferramenta;
  ui.via.altura = null;   // cada ferramenta começa na altura dela (Viaduto no alto, Túnel embaixo, o resto no chão)
  cancelarVia();
  montarPainelDeVia();
};

window.addEventListener('keydown', e => {
  if (!ehFerramentaDeVia(ui.ferramenta) || e.target.tagName === 'INPUT') return;
  if (e.key === 'Escape') { if (cancelarVia()) e.stopImmediatePropagation(); }
  else if (ui.ferramenta !== 'via_trocar' && ui.ferramenta !== 'via_rotatoria' && ui.ferramenta !== 'via_demolir' && ui.ferramenta !== 'via_zonear' && ui.ferramenta !== 'via_mover' && ui.ferramenta !== 'via_setas' && ui.ferramenta !== 'via_semaforo' && ui.ferramenta !== 'via_sentido' && ['1', '2', '3', '4'].includes(e.key) && ui.via.pts.length + 1) {
    // com a ferramenta de via, 1/2/3 escolhem o modo (como no Cities) em vez de trocar de ferramenta
    ui.via.modo = { 1: 'reta', 2: 'curva', 3: 'livre', 4: 'paralela' }[e.key]; cancelarVia(); montarPainelDeVia();
    e.stopImmediatePropagation(); e.preventDefault();
  } else if (e.key === 'z' || e.key === 'Z') { ui.via.zonear = !ui.via.zonear; montarPainelDeVia(); e.stopImmediatePropagation(); }
  else if (e.key === 's' || e.key === 'S') { ui.via.encaixe = !ui.via.encaixe; montarPainelDeVia(); e.stopImmediatePropagation(); }
  else if (e.key === 'PageUp' || e.key === 'PageDown') { mudarAlturaDaVia(e.key === 'PageUp' ? 1 : -1); e.stopImmediatePropagation(); e.preventDefault(); }
}, true);
window.addEventListener('mouseup', e => {
  // botão direito sem arrastar = para de desenhar (o direito arrastando continua movendo o mapa)
  if (e.button === 2 && ehFerramentaDeVia(ui.ferramenta) && ui.mouseDireito && Math.hypot(e.clientX - ui.mouseDireito.x, e.clientY - ui.mouseDireito.y) < 5) cancelarVia();
}, true);
window.addEventListener('mousedown', e => { if (e.button === 2) ui.mouseDireito = { x: e.clientX, y: e.clientY }; }, true);
