// =============================================================
// ECONOMIA.JS — O MOTOR do city builder (como o residencial/comercial/industrial do SimCity):
//
//   EMPREGO  →  RENDA  →  NÍVEL DA CASA
//
//   1. Lojas, postos, supermercado e transporte oferecem VAGAS de emprego.
//   2. Cada casa tem trabalhadores (6 em cada 10 moradores). Eles ocupam vagas:
//        - a pé: só vagas a até 4 quadrados;
//        - com transporte perto (mototáxi, van, ônibus): vagas do mapa inteiro;
//        - com ônibus/van (ou mototáxi + ônibus/van no mapa): vagas "lá fora" (Zona Sul, Centro).
//   3. Emprego vira RENDA da família (e imposto para a prefeitura).
//   4. Emprego + serviços (água, comércio, transporte, praças) dizem até que NÍVEL a casa
//      se sustenta. Abaixo disso ela sobe sozinha; acima disso ela desce.
//   5. Família da favela que prospera pode se mudar para o subúrbio (a escada social).
// =============================================================

// Números gerais da economia (calculados em calcularEmpregos, usados no painel e na procura)
let economia = {
  trabalhadores: 0, empregados: 0, vagas: 0, vagasLivres: 0, vagasFora: 0, livresFora: 0,
  rendaFamilias: 0, capacidade: 0, moradores: 0,
};

// ---------- Níveis ----------

// A escada de níveis certa para esta casa (favela ou subúrbio)
function niveisDe(t) {
  return naOrla(t) ? NIVEIS_ORLA : noSuburbio(t) ? NIVEIS_SUBURBIO : NIVEIS_CASA;
}
function nivelMinimo(t) {
  return noSuburbio(t) ? 1 : 0;
}
function nivelMaximo(t) {
  return niveisDe(t).length - 1;
}
function capacidadeDe(t) {
  return niveisDe(t)[t.obra.nivel].capacidade;
}

// O que falta para a casa sustentar um nível, com a chave de cada requisito (para a interface ligar ao mapa de calor).
// Cada item: { chave, texto (completo), curto (para a síntese do painel) }. Vazia = tem tudo.
function requisitosFaltandoDetalhe(t, nivel) {
  const def = niveisDe(t)[nivel];
  if (!def) return [{ chave: 'maximo', texto: 'Nível máximo', curto: 'nível máximo' }];
  const e = def.exige || {};
  const falta = [];
  if (e.agua && !t.agua) falta.push({ chave: 'agua', texto: "água (caixa d'água perto)", curto: 'água' });
  if (e.emprego && t.empregoPct < e.emprego) {
    falta.push({ chave: 'emprego', texto: `emprego: ${Math.round(e.emprego * 100)}% dos trabalhadores (tem ${Math.round(t.empregoPct * 100)}%)`,
      curto: `emprego (${Math.round(t.empregoPct * 100)}% de ${Math.round(e.emprego * 100)}%)` });
  }
  const tipos = Object.keys(t.comercioPerto || {}).length;
  if (e.comercio && tipos < e.comercio) falta.push({ chave: 'comercio', texto: `${e.comercio} tipos de comércio perto (tem ${tipos})`, curto: `comércio (${tipos} de ${e.comercio} tipos)` });
  if (e.transporte && !t.transporte) falta.push({ chave: 'transporte', texto: 'transporte perto (mototáxi, van ou ônibus)', curto: 'transporte perto' });
  if (e.beleza && (t.beleza || 0) < e.beleza) falta.push({ chave: 'beleza', texto: `praças e árvores: +${e.beleza} (tem +${t.beleza || 0})`, curto: 'praças e árvores' });
  if (e.esgoto && !t.esgoto) falta.push({ chave: 'esgoto', texto: 'esgoto (Estação de esgoto ou elevatória perto)', curto: 'esgoto' });
  if (e.escola && !t.escola) falta.push({ chave: 'escola', texto: 'escola perto', curto: 'escola perto' });
  if (e.policia && !t.policia) falta.push({ chave: 'policia', texto: 'polícia perto (delegacia)', curto: 'polícia perto' });
  if (e.valor && (t.valor || 0) < e.valor) falta.push({ chave: 'valor', texto: `terreno valorizado: ${e.valor} (vale ${t.valor || 0}; longe do morro, praças, escola e transporte valorizam)`, curto: `terreno valorizado (${t.valor || 0} de ${e.valor})` });
  return falta;
}

// O que falta para a casa sustentar um nível (lista de frases; vazia = tem tudo)
function requisitosFaltando(t, nivel) {
  return requisitosFaltandoDetalhe(t, nivel).map(r => r.texto);
}

// O nível mais alto que a família consegue sustentar hoje
function nivelSustentavel(t) {
  let n = nivelMinimo(t);
  while (n < nivelMaximo(t) && requisitosFaltando(t, n + 1).length === 0) n++;
  return n;
}

// ---------- Onde cada coisa pode ser construída ----------

function naBeiraDaRua(t) {
  return vizinhos4(t).some(v => v.tipo === 'rua');
}

// Maior população que a cidade já teve (o que já foi liberado não volta a fechar)
function desbloqueado(tipo) {
  return (estado.popMaxima || 0) >= (OBRAS[tipo].desbloqueio || 0);
}

// Regras de lugar: só no morro, só no subúrbio, encostado na rua, monopólio da milícia...
function motivoLugar(tipo, t) {
  const def = OBRAS[tipo];
  if (!desbloqueado(tipo)) return `Liberado com ${def.desbloqueio} moradores (a cidade já teve ${estado.popMaxima || 0}).`;
  if (def.onde === 'favela' && t.area !== 'favela') return 'Isso é coisa do morro: construa na favela.';
  if (def.onde === 'suburbio' && t.area !== 'suburbio') return 'Só cabe no subúrbio (terreno plano).';
  if ((def.onde === 'asfalto' || def.naRua) && !naBeiraDaRua(t)) return 'Precisa ficar encostado numa rua do asfalto.';
  if (def.onde === 'trilho' && !vizinhos4(t).some(v => v.tipo === 'trilho')) return 'A estação precisa ficar encostada na linha do trem.';
  if (def.unico && estado.tiles.some(q => q.obra && q.obra.tipo === tipo)) return `Só existe um ${def.nome} — e ele já está no mapa.`;
  if (def.onde === 'alto') {
    if (noSuburbio(t) || t.tipo === 'rua') return `O ${def.nome} fica no ALTO do morro, de braços abertos sobre a cidade.`;
    if (t.h < alturaDoTopo() - 3) return `Mais para cima! O ${def.nome} só cabe no alto do morro (altura ${alturaDoTopo() - 3} ou mais; aqui é ${t.h}).`;
  }
  if (def.monopolioMilicia) {
    const f = faccaoDoTile(t);
    if (f && f.tipo === 'milicia') return `Aqui quem vende gás é a ${f.nome}. Ninguém abre concorrente.`;
  }
  return '';
}

// Na zona da milícia, o gás é dela: 10% a 18% mais caro (fixo por zona)
function precoGasMilicia(zonaId) {
  const i = ZONAS.findIndex(z => z.id === zonaId);
  return 10 + ((i * 7 + 3) % 9);
}

// ---------- Empregos, transporte e renda ----------

function ehLocalDeTrabalho(t) {
  return t.obra && OBRAS[t.obra.tipo] && OBRAS[t.obra.tipo].empregos > 0;
}
function ehTransporte(t) {
  return t.obra && OBRAS[t.obra.tipo] && OBRAS[t.obra.tipo].categoria === 'transporte';
}

// Chamado dentro de recalcular(): distribui as vagas pelas casas
function calcularEmpregos() {
  const tiles = estado.tiles;
  const trabalhos = tiles.filter(t => ehLocalDeTrabalho(t) && localFuncionando(t));
  const paradas = tiles.filter(t => ehTransporte(t) && lojaAberta(t));
  const casas = tiles.filter(t => t.obra && t.obra.tipo === 'casa');
  const temSaidaParaFora = paradas.some(p => OBRAS[p.obra.tipo].vagasFora);

  for (const p of tiles) { p.vagas = 0; p.ocupadas = 0; }
  for (const p of trabalhos) p.vagas = OBRAS[p.obra.tipo].empregos;
  let vagasFora = 0;
  for (const p of paradas) vagasFora += OBRAS[p.obra.tipo].vagasFora || 0;
  let livresFora = vagasFora;

  // 1. Que transporte cada casa tem perto
  for (const c of casas) {
    c.transporte = false; c.acessoFora = false; c.transporteMilicia = false;
    for (const p of paradas) {
      const def = OBRAS[p.obra.tipo];
      if (distancia(p, c) > def.raio) continue;
      c.transporte = true;
      if (def.vagasFora || (p.obra.tipo === 'mototaxi' && temSaidaParaFora)) c.acessoFora = true;
      const f = faccaoDoTile(p);
      if (f && f.tipo === 'milicia' && p.obra.tipo !== 'onibus') c.transporteMilicia = true;
    }
    c.trabalhadores = c.acesso ? Math.round(c.obra.moradores * CONFIG.trabalhadoresPorMorador) : 0;
    c.faltaEmprego = c.trabalhadores;
  }

  // 2. Distribui as vagas em 3 rodadas: a pé (perto), de transporte (mapa todo), lá fora
  const ocupar = (c, lista) => {
    lista.sort((a, b) => distancia(a, c) - distancia(b, c));
    for (const p of lista) {
      if (!c.faltaEmprego) break;
      const n = Math.min(c.faltaEmprego, p.vagas - p.ocupadas);
      if (n > 0) { p.ocupadas += n; c.faltaEmprego -= n; }
    }
  };
  for (const c of casas) {
    if (c.faltaEmprego) ocupar(c, trabalhos.filter(p => distancia(p, c) <= CONFIG.raioAPe));
  }
  for (const c of casas) {
    if (c.faltaEmprego && c.transporte) ocupar(c, trabalhos.slice());
  }
  for (const c of casas) {
    if (c.faltaEmprego && c.acessoFora && livresFora > 0) {
      const n = Math.min(c.faltaEmprego, livresFora);
      livresFora -= n; c.faltaEmprego -= n;
    }
  }

  // 3. Renda de cada família
  let totTrab = 0, totEmp = 0, rendaFamilias = 0, capacidade = 0, moradores = 0;
  for (const c of casas) {
    c.empregados = c.trabalhadores - c.faltaEmprego;
    c.empregoPct = c.trabalhadores ? Math.max(CONFIG.empregoInformal, c.empregados / c.trabalhadores) : CONFIG.empregoInformal;
    let renda = c.empregados * CONFIG.salario + c.faltaEmprego * CONFIG.salarioBico * 0.5;
    // custo de vida mais alto na zona da milícia: gás caro e transporte dela
    const f = faccaoDoTile(c);
    if (f && f.tipo === 'milicia') renda *= 1 - precoGasMilicia(c.zona) / 200;
    if (c.transporteMilicia) renda *= 0.88;
    c.rendaFamilia = Math.round(renda);
    totTrab += c.trabalhadores; totEmp += c.empregados; rendaFamilias += c.rendaFamilia;
    if (c.acesso) { capacidade += capacidadeDe(c); moradores += c.obra.moradores; }
  }
  const vagas = trabalhos.reduce((s, p) => s + p.vagas, 0);
  const ocupadas = trabalhos.reduce((s, p) => s + p.ocupadas, 0);
  economia = {
    trabalhadores: totTrab, empregados: totEmp, vagas, vagasLivres: vagas - ocupadas,
    vagasFora, livresFora, rendaFamilias, capacidade, moradores,
  };
}

// ---------- Indicador de PROCURA (como o RCI do SimCity) ----------
// Cada valor vai de 0 a 1. Alto = falta isso na cidade (construa mais).
function calcularProcura() {
  const casas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && t.acesso);
  if (!casas.length) return { moradia: 1, emprego: 0, comercio: 0, transporte: 0, servicos: 0 };
  const e = economia;
  const desemprego = e.trabalhadores ? (e.trabalhadores - e.empregados) / e.trabalhadores : 0;
  const lotacao = e.capacidade ? e.moradores / e.capacidade : 1;
  const vagasSobrando = (e.vagas + e.vagasFora) ? (e.vagasLivres + e.livresFora) / (e.vagas + e.vagasFora) : 0;
  const semComercio = casas.filter(c => Object.keys(c.comercioPerto || {}).length < 2).length / casas.length;
  const semTransporte = casas.filter(c => !c.transporte).length / casas.length;
  // serviços: escola, bombeiros e (no subúrbio) esgoto
  const faltas = casas.reduce((s, c) => s + (c.escola ? 0 : 1) + (c.bombeiro ? 0 : 1) + (noSuburbio(c) && !c.esgoto ? 1 : 0), 0);
  const servicos = Math.min(1, faltas / (casas.length * 2.2));
  return {
    moradia: Math.min(1, lotacao * 0.6 + vagasSobrando * 0.6),
    emprego: Math.min(1, desemprego * 1.2),
    comercio: semComercio,
    transporte: semTransporte,
    servicos,
  };
}

// ---------- O dia a dia da economia (chamado em novoDia) ----------

// Casas sobem e descem de nível sozinhas, conforme emprego e serviços
function evoluirCasas() {
  let subiram = 0, desceram = 0;
  for (const t of estado.tiles) {
    const o = t.obra;
    if (!o || o.tipo !== 'casa' || !t.acesso) continue;
    const sust = nivelSustentavel(t);
    if (o.nivel < sust) {
      o.declinio = 0;
      if (o.moradores >= capacidadeDe(t) * 0.8 && Math.random() < CONFIG.chanceCrescerDia) {
        o.nivel++;
        subiram++;
        if (noSuburbio(t) && o.nivel === 3) noticiar(`Subúrbio ganha prédio novo de 3 andares; vizinho reclama que "acabou a vista"`);
        if (noSuburbio(t) && o.nivel === 4) noticiar('Prédio com portaria e varanda no subúrbio: "é a Tijuca chegando", diz corretor');
      }
    } else if (o.nivel > sust && !o.irregular) {
      o.declinio = (o.declinio || 0) + 1;
      if (o.declinio >= CONFIG.diasParaDecair) {
        o.nivel--;
        o.declinio = 0;
        o.moradores = Math.min(o.moradores, capacidadeDe(t));
        desceram++;
      }
    } else {
      o.declinio = 0;
    }
  }
  if (subiram) avisar(`📈 ${subiram} casa${subiram > 1 ? 's subiram' : ' subiu'} de nível: emprego e serviços fazem a cidade crescer.`, 'bom');
  if (desceram) avisar(`📉 ${desceram} casa${desceram > 1 ? 's desceram' : ' desceu'} de nível: falta emprego ou serviços (clique na casa para ver).`, 'erro');
}

// A escada social: família da favela que prospera se muda para o subúrbio
function migrarParaSuburbio() {
  const vagas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && noSuburbio(t) && t.acesso &&
    t.obra.moradores < capacidadeDe(t));
  if (!vagas.length) return;
  let familias = 0;
  for (const t of estado.tiles) {
    const o = t.obra;
    if (!o || o.tipo !== 'casa' || t.area !== 'favela') continue;
    if (o.nivel >= 3 && t.empregoPct >= 0.7 && o.moradores >= 3 && Math.random() < 0.1) {
      // a família vai primeiro para onde o aluguel é mais barato (perto do morro)
      const destino = vagas.sort((a, b) => (a.valor || 0) - (b.valor || 0)).find(v => v.obra.moradores + 2 <= capacidadeDe(v));
      if (!destino) break;
      o.moradores -= 2;
      destino.obra.moradores += 2;
      familias++;
      estado.mudancasSuburbio = (estado.mudancasSuburbio || 0) + 1;
      if (estado.mudancasSuburbio === 1 || estado.mudancasSuburbio % 10 === 0) {
        noticiar(`Família ${zonaPorId(t.zona).do} junta dinheiro e se muda para o subúrbio: "agora é churrasco no quintal"`);
      }
    }
  }
  if (familias) avisar(`🏡 ${familias} família${familias > 1 ? 's' : ''} da favela se mudou para o subúrbio (subiram na vida!).`, 'bom');
}

// Comércio novo liberado quando a população cresce
function verificarDesbloqueios() {
  const antes = estado.popMaxima || 0;
  const agora = Math.max(antes, resumo().populacao);
  estado.popMaxima = agora;
  for (const tipo of Object.keys(OBRAS)) {
    const d = OBRAS[tipo].desbloqueio;
    if (d && antes < d && agora >= d) {
      avisar(`🔓 Liberado: ${OBRAS[tipo].nome}! (a cidade chegou a ${d} moradores)`, 'bom');
      if (d >= 150) noticiar(`Cidade cresce e ganha ${OBRAS[tipo].nome.toLowerCase()}; prefeito já marcou a inauguração com fita e banda`);
    }
  }
  for (const a of AREAS) {
    if (a.pop && antes < a.pop && agora >= a.pop && !estado.areas[a.id] && areasVizinhas(a.id).some(v => estado.areas[v])) {
      avisar(`🗺️ Área nova à venda: ${a.nome} (R$ ${a.custo.toLocaleString('pt-BR')}). Clique na parte escura do mapa com 👆 Olhar.`, 'bom');
    }
  }
}

// =============================================================
// VALOR DO TERRENO (v0.8) — como o "land value" do Cities: Skylines, com a regra carioca:
//   PERTO DA FAVELA é barato (aluguel baixo, enche rápido, paga pouco imposto);
//   LONGE DA FAVELA é valorizado (prédio com portaria, IPTU alto, casa mais cara de construir).
// Praças, escola, polícia, esgoto, estação de trem, comércio e praia valorizam.
// Fábrica, barulho do trem e tiroteio perto desvalorizam.
// =============================================================
const VT = CONFIG.valorTerreno;
let distanciaDaFavela = null; // calculado uma vez (o terreno não muda)

function calcularDistanciaDaFavela() {
  // busca em largura a partir de todos os quadrados do morro (vizinhos de lado e de diagonal)
  distanciaDaFavela = new Array(N * N).fill(Infinity);
  const fila = [];
  for (const t of estado.tiles) if (t.area === 'favela') { distanciaDaFavela[t.y * N + t.x] = 0; fila.push(t); }
  for (let i = 0; i < fila.length; i++) {
    const t = fila[i], d = distanciaDaFavela[t.y * N + t.x];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const v = tileEm(t.x + dx, t.y + dy);
      if (v && distanciaDaFavela[v.y * N + v.x] > d + 1) { distanciaDaFavela[v.y * N + v.x] = d + 1; fila.push(v); }
    }
  }
}

// Passa por todos os quadrados no raio de um ponto
function noRaio(c, raio, fn) {
  for (let dy = -raio; dy <= raio; dy++) for (let dx = -raio; dx <= raio; dx++) {
    const q = tileEm(c.x + dx, c.y + dy);
    if (q) fn(q);
  }
}

// Chamado no fim de recalcular(): o valor de TODOS os quadrados (as casas e os terrenos vazios, para o mapa de calor)
function calcularValorDoTerreno() {
  if (!distanciaDaFavela) calcularDistanciaDaFavela();
  const tiles = estado.tiles;
  for (const t of tiles) t.vz = { beleza: 0, escola: 0, policia: 0, bombeiro: false, esgoto: false, transporte: 0, lojas: {}, shopping: false, largo: false, poluicao: 0, tiroteio: false, trem: false, monumentos: {} };
  for (const c of tiles) {
    const o = c.obra;
    if (!o || !OBRAS[o.tipo]) continue;
    const def = OBRAS[o.tipo];
    if (ehDecoracao(o.tipo)) noRaio(c, def.raio, q => { q.vz.beleza += def.beleza; });
    else if (ehMonumento(o.tipo)) { if (monumentoAtivo(c)) noRaio(c, def.raio, q => { q.vz.monumentos[o.tipo] = true; }); }
    else if (ehServico(o.tipo) && c.servicoAtivo) {
      noRaio(c, def.raio, q => {
        if (def.educacao) q.vz.escola = Math.max(q.vz.escola, VT.escola);
        if (def.policia) q.vz.policia = Math.max(q.vz.policia, o.tipo === 'cabine' ? VT.cabine : VT.delegacia);
        if (def.bombeiro) q.vz.bombeiro = true;
        if (def.esgoto) q.vz.esgoto = true;
      });
    } else if (ehTransporte(c) && lojaAberta(c)) {
      const bonus = o.tipo === 'estacao' ? VT.estacao : o.tipo === 'mototaxi' ? VT.mototaxi : VT.onibus;
      noRaio(c, def.raio, q => { q.vz.transporte = Math.max(q.vz.transporte, bonus); });
    } else if (ehComercio(o.tipo) && lojaAberta(c)) {
      noRaio(c, def.raio, q => {
        if (def.concorrencia) q.vz.shopping = true;
        else if (def.polo) q.vz.largo = true;
        else q.vz.lojas[o.tipo] = true;
      });
    }
    if (def.poluicao && localFuncionando(c)) noRaio(c, def.raio, q => { if (q !== c) q.vz.poluicao += def.poluicao; });
  }
  // tiroteio perto (a bala perdida desvaloriza até o asfalto em volta)
  if (estado.disputa) {
    for (const z of tiles) if (z.zona === estado.disputa.zona && z.obra) noRaio(z, 3, q => { q.vz.tiroteio = true; });
  }
  for (const t of tiles) {
    if (t.tipo === 'trilho' || t.tipo === 'canal' || t.tipo === 'mata' || t.tipo === 'rua') { t.valor = null; t.fatoresValor = []; continue; }
    t.vz.trem = vizinhos4(t).some(v => v.tipo === 'trilho') && !vizinhos4(t).some(v => v.obra && v.obra.tipo === 'estacao');
    t.fatoresValor = fatoresValor(t);
    const soma = t.fatoresValor.reduce((s, f) => s + f.valor, 0);
    t.valor = Math.round(Math.max(0, Math.min(t.area === 'favela' ? VT.maxFavela : 100, soma)));
  }
}

// De onde vem o valor do terreno (aparece no painel, como os fatores da satisfação)
function fatoresValor(t) {
  const f = [];
  const v = t.vz;
  if (t.area === 'favela') f.push({ texto: 'Na favela o aluguel é barato', valor: VT.baseFavela });
  else {
    const d = distanciaDaFavela[t.y * N + t.x];
    f.push({ texto: `Longe do morro (${d} quadrado${d > 1 ? 's' : ''})`, valor: Math.round(VT.baseSuburbio + Math.min(VT.maxDistancia, d * VT.porQuadrado)) });
  }
  const dMar = Math.min(N - 1 - t.x, N - 1 - t.y);
  if (dMar < 5) f.push({ texto: 'Perto da praia', valor: Math.round(VT.praia * (1 - dMar / 5)) });
  if (naOrla(t)) f.push({ texto: 'Frente para o mar (orla)', valor: VT.orla });
  if (v.beleza) f.push({ texto: 'Praças e árvores', valor: Math.round(Math.min(BELEZA_MAX, v.beleza) * 1.5) });
  if (v.escola) f.push({ texto: 'Escola perto', valor: v.escola });
  if (v.policia) f.push({ texto: 'Policiamento', valor: v.policia });
  if (v.bombeiro) f.push({ texto: 'Bombeiros perto', valor: VT.bombeiro });
  if (v.esgoto) f.push({ texto: 'Esgoto tratado', valor: t.area === 'favela' ? Math.round(VT.esgoto / 2) : VT.esgoto });
  if (v.transporte) f.push({ texto: v.transporte >= VT.estacao ? 'Estação de trem perto' : 'Transporte perto', valor: v.transporte });
  const tipos = Object.keys(v.lojas).length;
  if (tipos) f.push({ texto: `Comércio perto (${tipos} tipo${tipos > 1 ? 's' : ''})`, valor: Math.min(VT.comercioMax, Math.round(tipos * 1.5)) });
  if (v.shopping) f.push({ texto: 'Shopping perto', valor: VT.shopping });
  for (const m of Object.keys(v.monumentos || {})) f.push({ texto: `Perto do ${OBRAS[m].nome}`, valor: OBRAS[m].valor });
  if (v.largo) f.push({ texto: 'Largo comercial perto', valor: VT.largo });
  if (v.poluicao) f.push({ texto: 'Fumaça da indústria', valor: Math.max(-20, v.poluicao * 2) });
  if (v.trem) f.push({ texto: 'Barulho do trem', valor: -VT.barulhoTrem });
  if (v.tiroteio) f.push({ texto: 'Tiroteio perto', valor: -VT.tiroteio });
  return f;
}

// Faixa do valor, em palavras (para o painel e o mapa de calor)
function nomeDoValor(valor) {
  if (valor === null || valor === undefined) return '—';
  return valor < 20 ? 'muito barato' : valor < 35 ? 'barato' : valor < 50 ? 'médio' : valor < 65 ? 'valorizado' : 'muito valorizado';
}

// Terreno caro deixa a casa (e o "adiantar obra") do subúrbio mais cara; terreno barato, mais barata
function fatorDoTerreno(t) {
  return noSuburbio(t) ? VT.custoMin + (t.valor || 0) / 100 : 1;
}
