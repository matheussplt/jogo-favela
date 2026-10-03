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
  return noSuburbio(t) ? NIVEIS_SUBURBIO : NIVEIS_CASA;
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

// O que falta para a casa sustentar um nível (lista de frases; vazia = tem tudo)
function requisitosFaltando(t, nivel) {
  const def = niveisDe(t)[nivel];
  if (!def) return ['Nível máximo'];
  const e = def.exige || {};
  const falta = [];
  if (e.agua && !t.agua) falta.push("água (caixa d'água perto)");
  if (e.emprego && t.empregoPct < e.emprego) {
    falta.push(`emprego: ${Math.round(e.emprego * 100)}% dos trabalhadores (tem ${Math.round(t.empregoPct * 100)}%)`);
  }
  const tipos = Object.keys(t.comercioPerto || {}).length;
  if (e.comercio && tipos < e.comercio) falta.push(`${e.comercio} tipos de comércio perto (tem ${tipos})`);
  if (e.transporte && !t.transporte) falta.push('transporte perto (mototáxi, van ou ônibus)');
  if (e.beleza && (t.beleza || 0) < e.beleza) falta.push(`praças e árvores: +${e.beleza} (tem +${t.beleza || 0})`);
  if (e.esgoto && !t.esgoto) falta.push('esgoto (Estação de esgoto ou elevatória perto)');
  if (e.escola && !t.escola) falta.push('escola perto');
  if (e.policia && !t.policia) falta.push('polícia perto (delegacia)');
  return falta;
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
      const destino = vagas.find(v => v.obra.moradores + 2 <= capacidadeDe(v));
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
    if (a.pop && antes < a.pop && agora >= a.pop && !estado.areas[a.id]) {
      avisar(`🗺️ Área nova à venda: ${a.nome} (R$ ${a.custo.toLocaleString('pt-BR')}). Clique na parte escura do mapa com 👆 Olhar.`, 'bom');
    }
  }
}
