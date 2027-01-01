// =============================================================
// SIMULACAO.JS — As regras do jogo: construir, subir andar,
// moradores chegando, dinheiro entrando, passagem do tempo e objetivos.
// =============================================================

let estado = null; // TUDO do jogo atual fica aqui dentro (é isto que é gravado)

function novoEstado() {
  const tiles = criarTerreno();
  atribuirZonas(tiles);
  return {
    versao: 8,
    areas: { inicial: true }, // áreas do mapa já compradas (como no Cities: Skylines)
    dinheiro: CONFIG.dinheiroInicial,
    dia: 1,
    hora: CONFIG.horaInicial,
    acumulado: 0,     // segundos acumulados até a próxima hora
    velocidade: 1,    // 0 = pausa, 1, 2 ou 3
    objetivo: 0,      // índice do objetivo atual
    ultimoSaldo: 0,
    territorio: { ...TERRITORIO_INICIAL }, // zona → facção que manda (null = neutra)
    influencia: Object.fromEntries(ZONAS.map(z => [z.id, FACCAO_CONFIG.influenciaInicial])),
    acordos: {},        // zonas onde o prefeito faz "vista grossa" (recebe dinheiro)
    disputa: null,      // tiroteio em andamento: { zona, atacante, dias }
    operacoes: {},      // zona → dias de operação policial que faltam
    diasSemDisputa: 0,
    risco: 0,           // risco de investigação da PF (0 a 100)
    licitacoes: [],
    diaLicitacoes: -99,
    obrasFantasma: [],
    licitacoesAssinadas: 0,
    popMaxima: 0,           // maior população já alcançada (libera comércio novo)
    mudancasSuburbio: 0,    // famílias que saíram da favela para o subúrbio
    noticias: [],
    preso: false,
    mandato: 1,
    tiles,
  };
}

// ---------- Cálculos que dependem do mapa ----------
// Recalcula acesso, água, comércio perto, beleza e satisfação de cada tile.
// Chamado sempre que algo é construído/demolido e a cada novo dia.
let versaoCalculo = 0; // sobe a cada recalcular (o resumo só é refeito quando a cidade muda)
function recalcular() {
  versaoCalculo++;
  const tiles = estado.tiles;
  for (const t of tiles) {
    t.conectado = false; t.acesso = false; t.agua = false; t.faltaAgua = false; t.satisfacao = 0;
    t.comercioPerto = {}; // tipo de loja → quantas lojas desse tipo atendem esta casa
    t.beleza = 0; t.iluminado = false;
    t.esgoto = false; t.escola = 0; t.policia = 0; t.cabine = false; t.bombeiro = false; t.poluicao = 0;
    t.polo = false; t.shoppingPerto = false; t.monumentos = [];
  }

  // 1. Quais escadarias chegam até a rua? (busca em largura a partir da rua)
  const fila = tiles.filter(t => t.tipo === 'rua');
  fila.forEach(t => { t.conectado = true; });
  while (fila.length) {
    const atual = fila.shift();
    for (const v of vizinhos4(atual)) {
      if (!v.conectado && v.obra && v.obra.tipo === 'escadaria') {
        v.conectado = true;
        fila.push(v);
      }
    }
  }

  // 2. Uma construção tem acesso se encosta numa escadaria conectada (ou na rua)
  for (const t of tiles) {
    if (t.obra && t.obra.tipo !== 'escadaria') {
      t.acesso = vizinhos4(t).some(v => v.conectado);
    }
  }

  // 2b. Monumento grande: tem acesso se QUALQUER pedaço encosta na rua (o centro do Maracanã fica cercado pelos pedaços)
  for (const t of tiles) {
    if (t.obra && OBRAS[t.obra.tipo] && OBRAS[t.obra.tipo].tamanho) t.acesso = pecasDoMonumento(t, OBRAS[t.obra.tipo].tamanho).some(p => vizinhos4(p).some(v => v.conectado));
  }

  // 3. Serviços públicos: quem está no raio de cada um (escola, polícia, bombeiros, esgoto, poluição)
  calcularServicos();

  // 4. Quem está perto de quê: caixas d'água, lojas abertas, praças e enfeites
  const caixas = tiles.filter(t => t.obra && t.obra.tipo === 'caixa');
  const lojas = tiles.filter(t => t.obra && ehComercio(t.obra.tipo) && lojaAberta(t));
  const enfeites = tiles.filter(t => t.obra && ehDecoracao(t.obra.tipo));
  const monumentos = tiles.filter(t => t.obra && ehMonumento(t.obra.tipo) && monumentoAtivo(t));
  // Polos: o Largo comercial dá clientes às lojas em volta; o shopping tira das lojinhas perto
  for (const l of lojas) {
    const def = OBRAS[l.obra.tipo];
    if (!def.polo && !def.concorrencia) continue;
    for (const v of lojas) {
      if (v === l || OBRAS[v.obra.tipo].polo || OBRAS[v.obra.tipo].concorrencia) continue;
      if (def.polo && distancia(v, l) <= def.raio) v.polo = true;
      if (def.concorrencia && distancia(v, l) <= 4 && v.obra.tipo !== 'supermercado') v.shoppingPerto = true;
    }
  }
  const sobra = aguaComLimite() ? new Map(caixas.map(c => [c, CONFIG.equilibrio.moradoresPorCaixa])) : null;
  for (const t of tiles) {
    if (!t.obra || t.obra.tipo !== 'casa') continue;
    t.agua = noSuburbio(t) || caixas.some(c => distancia(c, t) <= OBRAS.caixa.raio);
    // experimento: a caixa d'água tem limite; casa alta gasta mais água (quem chega primeiro na fila é a mais perto)
    if (sobra && t.agua && !noSuburbio(t)) {
      const gasto = Math.max(1, t.obra.moradores);
      const c = caixas.filter(c => distancia(c, t) <= OBRAS.caixa.raio && sobra.get(c) >= gasto)
        .sort((a, b) => distancia(a, t) - distancia(b, t))[0];
      if (c) sobra.set(c, sobra.get(c) - gasto); else { t.agua = false; t.faltaAgua = true; }
    }
    for (const l of lojas) {
      if (distancia(l, t) <= OBRAS[l.obra.tipo].raio) {
        t.comercioPerto[l.obra.tipo] = (t.comercioPerto[l.obra.tipo] || 0) + 1;
      }
    }
    for (const e of enfeites) {
      const def = OBRAS[e.obra.tipo];
      if (distancia(e, t) <= def.raio) {
        t.beleza += def.beleza;
        if (def.luz) t.iluminado = true;
      }
    }
    t.beleza = Math.min(BELEZA_MAX, t.beleza);
    for (const m of monumentos) if (distancia(m, t) <= OBRAS[m.obra.tipo].raio) t.monumentos.push(m.obra.tipo);
  }

  // 5. Empregos, transporte e renda (o motor — ver economia.js)
  calcularEmpregos();

  // 6. Valor do terreno de cada quadrado (perto da favela barato, longe valorizado — ver economia.js)
  calcularValorDoTerreno();

  // 7. Satisfação de cada casa
  for (const t of tiles) {
    if (!t.obra || t.obra.tipo !== 'casa') continue;
    t.satisfacao = fatoresSatisfacao(t).reduce((soma, f) => soma + f.valor, 0);
    t.satisfacao = Math.max(0, Math.min(100, t.satisfacao));
  }
}

function ehComercio(tipo) { return OBRAS[tipo] && OBRAS[tipo].categoria === 'comercio'; }
function ehDecoracao(tipo) { return OBRAS[tipo] && OBRAS[tipo].categoria === 'decoracao'; }
function ehServico(tipo) { return OBRAS[tipo] && OBRAS[tipo].categoria === 'servico'; }
function ehIndustria(tipo) { return OBRAS[tipo] && OBRAS[tipo].categoria === 'industria'; }
function ehMonumento(tipo) { return OBRAS[tipo] && OBRAS[tipo].categoria === 'monumento'; }

// ---------- MONUMENTOS (sessão 23): Maracanã e Cristo Redentor, como os "landmarks" do Cities: Skylines ----------
// Os quadrados de um monumento grande: o do centro guarda a obra; os outros guardam uma "parte" que aponta para ele.
function pecasDoMonumento(t, tamanho) {
  const r = (tamanho - 1) / 2, pecas = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const q = tileEm(t.x + dx, t.y + dy); if (q) pecas.push(q); }
  return pecas;
}
// o quadrado principal (para quem clica num pedaço do Maracanã)
function principalDe(t) {
  return t && t.obra && t.obra.tipo === 'parte' ? tileEm(t.obra.de[0], t.obra.de[1]) || t : t;
}
// "Só existe um Cristo" / "Só existe uma Igreja da Penha"
function jaExisteUm(tipo) {
  const dela = OBRAS[tipo].do === 'da';
  return `Só existe ${dela ? 'uma' : 'um'} ${OBRAS[tipo].nome} — e ${dela ? 'ela' : 'ele'} já está no mapa.`;
}
// funcionando: o Maracanã precisa de rua; o Cristo tem o trem do Corcovado. Tiroteio/operação fecha os dois.
function monumentoAtivo(t) {
  if (!t.obra || !ehMonumento(t.obra.tipo) || zonaFechada(t.zona) || t.obra.fogo) return false;
  return OBRAS[t.obra.tipo].semRua ? true : t.acesso;
}
// a altura do topo do morro (o terreno não muda: calcula uma vez)
let topoDoMorro = null;
function alturaDoTopo() {
  if (topoDoMorro === null) topoDoMorro = Math.max(...estado.tiles.filter(t => t.area !== 'suburbio' && t.tipo !== 'rua').map(t => t.h));
  return topoDoMorro;
}
// dia de clássico no Maracanã (uma vez por semana): o dobro de turistas e manchete no jornal
function diaDeClassico() { return estado.dia % 7 === 0; }

// Loja (ou serviço) funcionando: tem acesso, não está pegando fogo
// e a zona não está em tiroteio nem em operação
function lojaAberta(t) {
  return t.acesso && !zonaFechada(t.zona) && !(t.obra && t.obra.fogo);
}

// Local de trabalho funcionando: aberto e, se for indústria, com esgoto
function localFuncionando(t) {
  if (ehMonumento(t.obra.tipo)) return monumentoAtivo(t);
  return lojaAberta(t) && !(OBRAS[t.obra.tipo].precisaEsgoto && !t.esgoto);
}

// Calcula, para cada quadrado, os serviços que chegam até ele (chamado em recalcular)
function calcularServicos() {
  const tiles = estado.tiles;
  const servicos = tiles.filter(t => t.obra && (ehServico(t.obra.tipo) || ehIndustria(t.obra.tipo)));
  const temETE = servicos.some(s => s.obra.tipo === 'ete' && lojaAberta(s));
  for (const s of servicos) {
    const def = OBRAS[s.obra.tipo];
    const ativo = ehIndustria(s.obra.tipo) ? s.acesso && !s.obra.fogo : lojaAberta(s) && !(def.precisaETE && !temETE);
    s.servicoAtivo = ativo;
    if (!ativo) continue;
    for (const t of tiles) {
      if (!t.obra || distancia(s, t) > def.raio) continue;
      if (def.esgoto) t.esgoto = true;
      if (def.educacao) t.escola = Math.max(t.escola, def.bonusSat);
      if (def.policia) { t.policia = Math.max(t.policia, def.policia); if (s.obra.tipo === 'cabine') t.cabine = true; }
      if (def.bombeiro) t.bombeiro = true;
    }
  }
  // Poluição só depois (a fábrica precisa saber se tem esgoto para funcionar)
  for (const s of servicos) {
    const def = OBRAS[s.obra.tipo];
    if (!def.poluicao || !localFuncionando(s)) continue;
    for (const t of tiles) {
      if (t.obra && t !== s && distancia(s, t) <= def.raio) t.poluicao = Math.max(-10, t.poluicao + def.poluicao);
    }
  }
}

// Segurança de uma casa: a da zona (facções, tiroteio) + polícia perto
function segurancaDaCasa(t) {
  const base = t.zona ? segurancaDaZona(t.zona) : 70;
  return Math.max(0, Math.min(100, base + (t.policia || 0)));
}

// Bônus de satisfação do comércio: soma os tipos DIFERENTES de loja perto de casa
function bonusComercio(t) {
  let soma = 0;
  for (const tipo of Object.keys(t.comercioPerto)) soma += OBRAS[tipo].bonus;
  return Math.min(BONUS_COMERCIO_MAX, soma);
}

// O que deixa os moradores de uma casa felizes (ou não). Aparece no painel.
function fatoresSatisfacao(t) {
  if (!t.acesso) return [{ texto: 'Sem acesso à rua', valor: 0 }];
  const eq = CONFIG.equilibrio.ativo ? CONFIG.equilibrio : null;
  const f = [{ texto: 'Base', valor: eq ? eq.baseSatisfacao : 50 }];
  if (noSuburbio(t)) f.push({ texto: 'Água da rede', valor: 30 });
  else f.push(t.agua ? { texto: 'Tem água', valor: 30 } : { texto: t.faltaAgua ? "Caixa d'água não dá conta (gente demais)" : 'Sem água', valor: 0 });
  const tiposPerto = Object.keys(t.comercioPerto).length;
  if (tiposPerto) f.push({ texto: `Comércio perto (${tiposPerto} tipo${tiposPerto > 1 ? 's' : ''})`, valor: bonusComercio(t) });
  if (t.beleza) f.push({ texto: 'Praças e árvores', valor: t.beleza });
  if (t.iluminado) f.push({ texto: 'Rua iluminada', valor: 3 });
  if (t.transporte) f.push({ texto: 'Transporte perto', valor: 4 });
  if (t.escola) f.push({ texto: 'Escola perto', valor: t.escola });
  if (noSuburbio(t)) { if (!t.esgoto) f.push({ texto: 'Sem esgoto', valor: -5 }); }
  else if (t.esgoto) f.push({ texto: 'Esgoto tratado (adeus, vala negra)', valor: 5 });
  if (t.policia && !t.cabine) f.push({ texto: 'Policiamento', valor: 3 });
  if (t.cabine) f.push({ texto: 'Abordagem da PM', valor: -2 });
  if (t.poluicao) f.push({ texto: 'Fumaça e barulho da indústria', valor: t.poluicao });
  if (t.obra.fogo) f.push({ texto: 'Incêndio!', valor: -20 });
  if (t.trabalhadores && t.empregoPct < 0.35) f.push({ texto: 'Desemprego', valor: eq ? eq.desempregoForte : -10 });
  else if (eq && t.trabalhadores && t.empregoPct < 0.55) f.push({ texto: 'Pouco emprego', valor: eq.desempregoMedio });
  if (t.transporteMilicia) f.push({ texto: 'Van/mototáxi da Patrulha', valor: -3 });
  if (t.obra.nivel >= 1) f.push({ texto: 'Casa de tijolo', valor: 5 });
  if (t.h >= 8) f.push({ texto: 'Vista para o mar', valor: 5 });
  if (vizinhosTiradosDeCasa(t)) f.push({ texto: 'Vizinhos tirados de casa para obra', valor: -6 });
  for (const m of t.monumentos || []) f.push({ texto: OBRAS[m].orgulho, valor: OBRAS[m].satisfacao });
  // facções, tiroteios e operações
  const faccao = faccaoDoTile(t);
  if (faccao) {
    const ef = EFEITOS_FACCAO[faccao.tipo];
    f.push({ texto: `${ef.nomeNegocio} da ${faccao.sigla}`, valor: ef.satisfacao });
    if (faccao.tipo === 'milicia') f.push({ texto: `Gás da Patrulha (+${precoGasMilicia(t.zona)}%)`, valor: -3 });
  }
  if (zonaEmTiroteio(t.zona)) f.push({ texto: 'Tiroteio!', valor: -25 });
  if (zonaEmOperacao(t.zona)) f.push({ texto: 'Operação policial', valor: -15 });
  return f;
}

// experimento (CONFIG.equilibrio): helpers
function aguaComLimite() { return CONFIG.equilibrio.ativo; }
function custoUrbanoDe(populacao) {
  const eq = CONFIG.equilibrio;
  if (!eq.ativo) return 0;
  return Math.round(populacao * eq.custoPorMorador * Math.min(1, populacao / eq.custoCheioCom));
}

function contar(condicao) {
  return estado.tiles.filter(condicao).length;
}

// Números gerais que aparecem na barra de cima (guardados até a cidade mudar: o mapa é grande)
let resumoGuardado = null;
function resumo() {
  const chave = versaoCalculo + '|' + estado.dia + '|' + Object.keys(estado.acordos).join(',') + '|' + JSON.stringify(estado.operacoes) + '|' + (estado.disputa ? estado.disputa.zona : '');
  if (!resumoGuardado || resumoGuardado.chave !== chave) resumoGuardado = { chave, r: calcularResumo() };
  return resumoGuardado.r;
}
function calcularResumo() {
  let populacao = 0, casas = 0, casasComAgua = 0, somaSat = 0, pesoSat = 0;
  let renda = 0, rendaComercio = 0, rendaIndustria = 0, rendaTurismo = 0, despesa = 0, somaSeg = 0, iptu = 0;
  for (const t of estado.tiles) {
    if (!t.obra) continue;
    const o = t.obra;
    if (o.tipo === 'casa') {
      casas++;
      populacao += o.moradores;
      if (t.agua) casasComAgua++;
      if (noSuburbio(t)) iptu += o.moradores * CONFIG.iptu * (t.valor || 0) / 100; // v0.8: IPTU (a favela não paga)
      const peso = Math.max(1, o.moradores);
      somaSat += t.satisfacao * peso;
      somaSeg += segurancaDaCasa(t) * peso;
      pesoSat += peso;
    } else if (ehComercio(o.tipo)) {
      rendaComercio += rendaDaLoja(t);
    } else if (ehIndustria(o.tipo) && localFuncionando(t)) {
      rendaIndustria += OBRAS[o.tipo].rendaBase;
    } else if (ehMonumento(o.tipo) && monumentoAtivo(t)) {
      rendaTurismo += OBRAS[o.tipo].turismo * (o.tipo === 'maracana' && diaDeClassico() ? 2 : 1);   // turistas (e a torcida no clássico)
    }
    if (OBRAS[o.tipo] && OBRAS[o.tipo].manutencao) despesa += OBRAS[o.tipo].manutencao; // caixa d'água, escola, ETE...
  }
  // manutenção das ruas novas feitas pelo prefeito
  despesa += Math.round(contar(ehRuaNova) * OBRAS.rua.manutencao);
  // experimento: a cidade custa por morador (lixo, saúde, luz), mais caro quanto maior ela é
  const custoUrbano = custoUrbanoDe(populacao);
  despesa += custoUrbano;
  // Arrecadação: um pouco por morador + parte da renda das famílias (quem tem emprego paga mais)
  iptu = Math.round(iptu);
  const impostoEmprego = CONFIG.equilibrio.ativo ? CONFIG.equilibrio.impostoEmprego : 1;
  const impostos = Math.round(populacao * CONFIG.impostoPorMorador + economia.rendaFamilias * CONFIG.impostoSobreRenda * impostoEmprego) + iptu;
  renda += impostos + rendaComercio + rendaIndustria + rendaTurismo;
  let acordos = 0;
  for (const zonaId of Object.keys(estado.acordos)) acordos += rendaDoAcordo(zonaId);
  return {
    acordos,
    seguranca: pesoSat ? Math.round(somaSeg / pesoSat) : 70,
    populacao,
    casas,
    aguaPct: casas ? Math.round(casasComAgua / casas * 100) : 0,
    satisfacao: pesoSat ? Math.round(somaSat / pesoSat) : 50,
    renda,
    rendaComercio,
    rendaIndustria,
    rendaTurismo,
    impostos,
    iptu,
    despesa,
    custoUrbano,
    saldo: renda - despesa, // (o dinheiro dos acordos entra à parte, em atualizarPrefeitura)
  };
}

// Clientes de uma loja: moradores no raio. Se outra loja IGUAL também atende a casa, dividem os clientes.
function clientesDaLoja(t) {
  const tipo = t.obra.tipo, raio = OBRAS[tipo].raio;
  let clientes = 0;
  for (const c of estado.tiles) {
    if (!c.obra || c.obra.tipo !== 'casa' || distancia(c, t) > raio) continue;
    const concorrentes = (c.comercioPerto && c.comercioPerto[tipo]) || 1;
    clientes += c.obra.moradores / concorrentes;
  }
  return Math.round(clientes);
}

// Quanto a loja rende por dia para a cidade (o "imposto" do comércio)
function rendaDaLoja(t) {
  if (!lojaAberta(t)) return 0; // sem acesso, ou porta de aço baixada (tiroteio/operação)
  const def = OBRAS[t.obra.tipo];
  const ef = efeitosDaZona(t.zona);
  let fator = 1 + (ef ? ef.comercio : 0); // milícia cobra taxa sobre o comércio
  if (def.ganhaComMoto && estado.tiles.some(m => m.obra && m.obra.tipo === 'mototaxi' && distancia(m, t) <= 5)) fator *= 1.5;
  if (t.polo) fator *= 1 + OBRAS.largo.polo;                 // perto do Largo comercial: mais clientes
  if (t.shoppingPerto) fator *= 1 - OBRAS.shopping.concorrencia; // perto do shopping: perde clientes
  fator *= 0.8 + (t.valor || 0) / 250;                            // v0.8: em bairro valorizado o cliente gasta mais
  return Math.round((def.rendaBase + clientesDaLoja(t) * def.porCliente) * fator);
}

// ---------- Ações do jogador ----------

// Preço de uma obra neste quadrado: encosta íngreme +50%, zona da milícia +25% ("taxa de obra")
function custoNoTile(custoBase, t) {
  let fator = ehIngreme(t) ? 1 + CONFIG.acrescimoEncosta : 1;
  const ef = t.zona ? efeitosDaZona(t.zona) : null;
  if (ef) fator += ef.taxaObra;
  return Math.round(custoBase * fator);
}

// Custo base: a casa do subúrbio é mais cara (já nasce de alvenaria)
function custoBase(tipo, t) {
  if (tipo === 'casa' && noSuburbio(t)) return Math.round(OBRAS.casa.custoSuburbio * fatorDoTerreno(t)); // v0.8: terreno caro, casa cara
  return OBRAS[tipo].custo;
}

// Verifica se dá para construir. Devolve { ok, motivo, custo }
function podeConstruir(tipo, t) {
  if (!t) return { ok: false, motivo: '' };
  if (!areaLiberada(t)) {
    const a = areaPorId(t.areaMapa);
    return { ok: false, motivo: `Área "${a.nome}" ainda não é da prefeitura. Clique nela com 👆 Olhar para comprar.` };
  }
  if (tipo === 'rua') return podeFazerRua(t);
  if (t.tipo === 'rua') return { ok: false, motivo: 'Aqui é a rua do asfalto. Construa num terreno.' };
  if (t.tipo === 'trilho') return { ok: false, motivo: 'Linha do trem: aqui só passa a composição da SuperVaga.' };
  if (t.tipo === 'canal') return { ok: false, motivo: 'É o canal. Nem o prefeito constrói em cima da água (ainda).' };
  if (t.tipo === 'mata' && !OBRAS[tipo].naMata) return { ok: false, motivo: 'Mata atlântica: vamos preservar a floresta.' };
  if (OBRAS[tipo].unico && estado.tiles.some(q => q.obra && q.obra.tipo === tipo)) return { ok: false, motivo: jaExisteUm(tipo) };
  // monumento grande (Maracanã): todos os quadrados livres, planos e com rua do lado
  const tam = OBRAS[tipo].tamanho;
  if (tam) {
    const pecas = pecasDoMonumento(t, tam), nome = OBRAS[tipo].nome;
    if (pecas.length < tam * tam) return { ok: false, motivo: `Não cabe: ${nome} precisa de ${tam} × ${tam} quadrados.` };
    if (pecas.some(p => !areaLiberada(p))) return { ok: false, motivo: `Parte dos ${tam} × ${tam} quadrados é de uma área que a prefeitura ainda não comprou.` };
    if (pecas.some(p => p.tipo !== 'suburbio' || p.area !== 'suburbio')) return { ok: false, motivo: `${nome} precisa de um quarteirão inteiro de terreno plano (${tam} × ${tam}, sem rua, trilho ou canal no meio).` };
    if (pecas.some(p => p.obra && !chaoDeGrama(p.obra.tipo))) return { ok: false, motivo: `Tem construção no caminho: ${nome} precisa de ${tam} × ${tam} quadrados livres.` };
    if (!pecas.some(p => vizinhos4(p).some(v => v.tipo === 'rua'))) return { ok: false, motivo: `${nome} precisa encostar numa rua (é por ela que o povo chega).` };
  }
  // árvore, banco e poste saem do caminho sozinhos (como no Cities: Skylines); o resto precisa demolir antes
  const tiraEnfeite = t.obra && chaoDeGrama(t.obra.tipo) && !chaoDeGrama(tipo);
  if (t.obra && !tiraEnfeite) return { ok: false, motivo: 'Já tem uma construção aqui.' };
  if (tipo === 'caixa' && noSuburbio(t)) return { ok: false, motivo: "O subúrbio já tem água da rede. Caixa d'água é para o morro." };
  const lugar = motivoLugar(tipo, t);
  if (lugar) return { ok: false, motivo: lugar };
  if (OBRAS[tipo].precisaPraca && !vizinhos4(t).some(v => v.obra && v.obra.tipo === 'praca')) {
    return { ok: false, motivo: 'A pipoca precisa ficar do lado de uma praça.' };
  }
  // monumento: preço fixo (sem o acréscimo da encosta), mas a "taxa de obra" da Patrulha vale até para o Cristo
  const efZ = t.zona ? efeitosDaZona(t.zona) : null;
  const custo = ehMonumento(tipo) ? Math.round(custoBase(tipo, t) * (1 + (efZ ? efZ.taxaObra : 0))) : custoNoTile(custoBase(tipo, t), t);
  if (estado.dinheiro < custo) return { ok: false, motivo: `Falta dinheiro (custa R$ ${custo.toLocaleString('pt-BR')}).`, custo };
  const extras = [];
  if (ehIngreme(t) && !ehMonumento(tipo)) extras.push('encosta íngreme');
  const ef = t.zona ? efeitosDaZona(t.zona) : null;
  if (ef && ef.taxaObra) extras.push('taxa de obra da Patrulha');
  let motivo = extras.length ? 'Mais caro: ' + extras.join(' + ') : '';
  if (tiraEnfeite) motivo = (motivo ? motivo + ' · ' : '') + 'a árvore/banco/poste sai do caminho';
  if (tipo === 'casa') motivo = (noSuburbio(t) ? `Casa de subúrbio · terreno ${nomeDoValor(t.valor)} (vale ${t.valor})` : 'Barraco') + (motivo ? ' · ' + motivo : '');
  return { ok: true, custo, motivo };
}

function construir(tipo, t) {
  const r = podeConstruir(tipo, t);
  if (!r.ok) { if (r.motivo) avisar(r.motivo, 'erro'); return false; }
  estado.dinheiro -= r.custo;
  if (tipo === 'rua') { fazerRua(t); return true; }
  t.obra = { tipo, nivel: 0, moradores: 0, var: Math.floor(Math.random() * 1e6) };
  if (tipo === 'casa' && noSuburbio(t)) t.obra.nivel = 1; // casa de subúrbio já é de alvenaria
  if (tipo === 'elevatoria' && !estado.tiles.some(e => e.obra && e.obra.tipo === 'ete')) {
    avisar('A elevatória só funciona quando existir uma Estação de esgoto (ETE) no subúrbio.', 'dica');
  }
  if (OBRAS[tipo].nomes) t.obra.nome = OBRAS[tipo].nomes[t.obra.var % OBRAS[tipo].nomes.length];
  if (OBRAS[tipo].tamanho) {
    for (const p of pecasDoMonumento(t, OBRAS[tipo].tamanho)) if (p !== t) p.obra = { tipo: 'parte', de: [t.x, t.y], nivel: 0, moradores: 0, var: t.obra.var };
  }
  if (tipo === 'maracana') { noticiar('Prefeito inaugura o Maracanã do bairro: "é o maior do mundo", garante a placa'); avisar('🏟️ O Maracanã abriu os portões! Turistas, empregos e o bairro todo valorizado.', 'bom'); }
  if (OBRAS[tipo].inauguracao) { noticiar(OBRAS[tipo].inauguracao); avisar(`${OBRAS[tipo].icone} ${OBRAS[tipo].nome}: inauguração hoje! O bairro em volta valorizou.`); }
  if (tipo === 'cristo') { noticiar('Cristo Redentor chega ao alto do morro: moradores ganham vizinho de braços abertos'); avisar('✝️ O Cristo Redentor está no alto do morro, de braços abertos sobre a cidade!', 'bom'); }
  recalcular();
  if ((tipo === 'casa' || ehComercio(tipo) || ehServico(tipo) || ehIndustria(tipo) || OBRAS[tipo].categoria === 'transporte') && !t.acesso) {
    avisar('Essa construção ainda não tem acesso. Ligue-a a uma escadaria que chegue na rua.', 'dica');
  }
  verificarObjetivos();
  return true;
}

// O prefeito pode pagar para adiantar a obra — mas só até o nível que a família SUSTENTA
// (emprego + serviços). Senão a casa desceria de novo.
function custoDeSubir(t, proximo) {
  return custoNoTile(Math.round(proximo.custo * fatorDoTerreno(t)), t);
}
function podeSubir(t) {
  if (!t || !t.obra || t.obra.tipo !== 'casa') return { ok: false, motivo: 'Só dá para subir o nível de casas.' };
  const proximo = niveisDe(t)[t.obra.nivel + 1];
  if (!proximo) return { ok: false, motivo: 'Essa casa já está no nível máximo.' };
  if (!t.acesso) return { ok: false, motivo: 'Primeiro a casa precisa de acesso (escadaria até a rua).' };
  const falta = requisitosFaltando(t, t.obra.nivel + 1);
  if (falta.length) return { ok: false, motivo: 'A família não sustenta esse nível. Falta: ' + falta.join('; ') + '.' };
  const custo = custoDeSubir(t, proximo);
  if (estado.dinheiro < custo) return { ok: false, motivo: `Falta dinheiro (custa R$ ${custo}).`, custo };
  return { ok: true, custo, proximo };
}

function subirAndar(t) {
  const r = podeSubir(t);
  if (!r.ok) { avisar(r.motivo, 'erro'); return false; }
  estado.dinheiro -= r.custo;
  t.obra.nivel++;
  t.obra.declinio = 0;
  if (noSuburbio(t)) {
    avisar(`Agora é: ${r.proximo.nome}!`, 'bom');
    recalcular();
    verificarObjetivos();
    return true;
  }
  const textos = {
    1: 'Trocaram a madeira por tijolo: virou casa de alvenaria!',
    2: 'Bateram a laje! Agora dá pra subir mais.',
  };
  avisar(textos[t.obra.nivel] || `Subiu mais um andar: ${r.proximo.nome}!`, 'bom');
  recalcular();
  verificarObjetivos();
  return true;
}

function podeDemolir(t) {
  t = principalDe(t);
  if (t && !areaLiberada(t)) return { ok: false, motivo: 'Essa área ainda não é da prefeitura.' };
  if (t && !t.obra && ehRuaNova(t)) return { ok: true, rua: true };
  // (27/12, dono: "a ideia é que se possa demolir e construir ruas novas") no mapa real as ruas de verdade também
  // podem ser demolidas (viram lote do subúrbio); passagem de nível e ponte ficam
  if (t && !t.obra && MAPA_REAL && t.tipo === 'rua' && !t.trilho && !t.ponte) return { ok: true, rua: true };
  if (!t || !t.obra) return { ok: false, motivo: 'Não tem nada para demolir aqui.' };
  if (t.obra.tipo === 'casa' && t.obra.moradores > 0) {
    // (27/12) no mapa real dá para demolir (como no Cities): as famílias mudam para uma casa vaga ou deixam a cidade
    if (MAPA_REAL) return { ok: true, familias: t.obra.moradores };
    return { ok: false, motivo: 'Tem família morando aqui. Ninguém vai ser tirado de casa.' };
  }
  return { ok: true };
}

function demolir(t) {
  t = principalDe(t);   // clicou num pedaço do Maracanã: derruba o estádio inteiro
  const r = podeDemolir(t);
  if (!r.ok) { if (t && t.obra) avisar(r.motivo, 'erro'); return false; }
  if (r.rua) {
    // desfaz a rua nova: volta a ser terreno do subúrbio
    t.tipo = 'suburbio';
    t.area = 'suburbio';
    transito = null;
    recalcular();
    return true;
  }
  if (OBRAS[t.obra.tipo] && OBRAS[t.obra.tipo].tamanho) {
    for (const p of pecasDoMonumento(t, OBRAS[t.obra.tipo].tamanho)) if (p.obra && p.obra.tipo === 'parte') p.obra = null;
  }
  if (r.familias) mudarFamilias(t);
  t.obra = null;
  recalcular();
  return true;
}

// as famílias da casa demolida vão para a casa com vaga mais perto (o resto deixa a cidade); a vizinhança fica
// chateada por 10 dias ("Vizinhos tirados de casa para obra", −6 na satisfação, raio 4)
function mudarFamilias(t) {
  let resta = t.obra.moradores, mudaram = 0;
  const vagas = estado.tiles.filter(c => c !== t && c.obra && c.obra.tipo === 'casa' && c.acesso && c.obra.moradores < capacidadeDe(c))
    .sort((a, b) => (Math.abs(a.x - t.x) + Math.abs(a.y - t.y)) - (Math.abs(b.x - t.x) + Math.abs(b.y - t.y)));
  for (const c of vagas) {
    if (!resta) break;
    const n = Math.min(resta, capacidadeDe(c) - c.obra.moradores);
    c.obra.moradores += n; resta -= n; mudaram += n;
  }
  t.obra.moradores = 0;
  if (!estado.demolicoes) estado.demolicoes = [];
  estado.demolicoes = estado.demolicoes.filter(d => estado.dia - d.dia < 10);
  estado.demolicoes.push({ x: t.x, y: t.y, dia: estado.dia });
  return { mudaram, sairam: resta };
}
function vizinhosTiradosDeCasa(t) {
  return (estado.demolicoes || []).some(d => estado.dia - d.dia < 10 && Math.abs(d.x - t.x) + Math.abs(d.y - t.y) <= 4);
}

// ---------- Ruas novas (como as estradas do Cities: Skylines, mas só no subúrbio) ----------

// Rua feita pelo jogador (o terreno original era subúrbio)
function ehRuaNova(t) {
  return t.tipo === 'rua' && t.tipoOriginal === 'suburbio';
}

function podeFazerRua(t) {
  if (t.tipo === 'rua') return { ok: false, motivo: 'Já é rua.' };
  if (t.area !== 'suburbio' || t.tipo !== 'suburbio') {
    return { ok: false, motivo: t.area === 'favela' ? 'No morro o caminho é a escadaria (rua só no subúrbio, que é plano).' : 'Rua só no terreno plano do subúrbio.' };
  }
  if (t.obra && !chaoDeGrama(t.obra.tipo)) return { ok: false, motivo: 'Tem uma construção aqui. Demola antes.' };
  if (!vizinhos4(t).some(v => v.tipo === 'rua')) return { ok: false, motivo: 'A rua nova precisa encostar numa rua que já existe.' };
  const custo = OBRAS.rua.custo;
  if (estado.dinheiro < custo) return { ok: false, motivo: `Falta dinheiro (custa R$ ${custo}).`, custo };
  return { ok: true, custo, motivo: t.obra ? 'a árvore/banco/poste sai do caminho' : '' };
}

function fazerRua(t) {
  t.obra = null; // árvore, banco ou poste saem do caminho
  t.tipo = 'rua';
  t.area = 'asfalto';
  transito = null; // o trânsito recalcula as ruas
  recalcular();
  verificarObjetivos();
}

// ---------- Compra de áreas do mapa (como no Cities: Skylines) ----------

function podeComprarArea(id) {
  const a = areaPorId(id);
  if (!a || estado.areas[id]) return { ok: false, motivo: 'Essa área já é da prefeitura.' };
  if (!areasVizinhas(id).some(v => estado.areas[v])) {
    const nomes = areasVizinhas(id).map(v => areaPorId(v).nome).join(' ou ');
    return { ok: false, motivo: `Primeiro compre uma área vizinha (${nomes}).` };
  }
  if ((estado.popMaxima || 0) < a.pop) return { ok: false, motivo: `A cidade precisa chegar a ${a.pop} moradores (já teve ${estado.popMaxima || 0}).` };
  if (estado.dinheiro < a.custo) return { ok: false, motivo: `Falta dinheiro (custa R$ ${a.custo.toLocaleString('pt-BR')}).` };
  return { ok: true };
}

function comprarArea(id) {
  const r = podeComprarArea(id);
  if (!r.ok) { avisar(r.motivo, 'erro'); return false; }
  const a = areaPorId(id);
  estado.dinheiro -= a.custo;
  estado.areas[id] = true;
  avisar(`🗺️ A prefeitura comprou a área "${a.nome}"! Agora dá para construir lá.`, 'bom');
  noticiar(`Prefeitura compra terreno na ${a.nome}; corretor jura que "vai valorizar mais que a Barra"`);
  recalcular();
  verificarObjetivos();
  return true;
}

// ---------- Modo "Testar tudo" (sessão 22, pedido do dono) ----------
// Um jogo novo com a cidade já pronta, para testar todas as construções sem passar pela progressão
// (que continua sendo o jogo normal): todas as áreas compradas, tudo liberado, R$ 1 milhão, sem tutorial,
// favela e subúrbio antigo já construídos com serviços. As áreas novas (x ou y >= 36) ficam vazias para testar ruas.
// Usa as mesmas regras de lugar do jogo (motivoLugar), então cada coisa fica num lugar válido.
const TESTE_DINHEIRO = 1000000, TESTE_POPULACAO = 1000;
function prepararModoTeste() {
  estado.modoTeste = true;
  estado.dinheiro = TESTE_DINHEIRO;
  estado.popMaxima = TESTE_POPULACAO;          // libera todo o comércio, serviço, transporte e indústria
  for (const a of AREAS) estado.areas[a.id] = true;
  estado.objetivo = OBJETIVOS.length;          // sem tutorial
  const sorte = (t, k) => { const v = Math.sin(t.x * 12.9898 + t.y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  const por = (t, tipo, nivel) => {
    t.obra = { tipo, nivel: nivel || 0, moradores: 0, var: Math.floor(sorte(t, 9) * 1e6) };
    if (OBRAS[tipo].nomes) t.obra.nome = OBRAS[tipo].nomes[t.obra.var % OBRAS[tipo].nomes.length];
  };
  const morro = estado.tiles.filter(t => t.tipo === 'morro');
  const sub = estado.tiles.filter(t => t.tipo === 'suburbio' && !ehAreaNova(t.x, t.y));
  // 1) FAVELA: escadarias subindo o morro desde a avenida (a cada 3 colunas) e travessas; caixas d'água espalhadas
  for (const t of morro) if (t.x % 3 === 1 || (t.y % 4 === 1 && t.x < 14)) por(t, 'escadaria');
  for (const t of morro) if (!t.obra && t.x % 4 === 2 && t.y % 4 === 2) por(t, 'caixa');
  // onde dá para ter acesso: no morro, encostado numa escadaria; no subúrbio, encostado numa rua
  const temAcesso = t => t.tipo === 'morro' ? vizinhos4(t).some(v => v.obra && v.obra.tipo === 'escadaria') : naBeiraDaRua(t);
  // miolo do quarteirão (sem rua do lado): praça ou árvore (no jogo normal ali precisa de um beco)
  for (const t of sub) if (!temAcesso(t)) por(t, sorte(t, 4) < 0.3 ? 'praca' : 'arvore');
  // MARCOS dos bairros (dez/2026): a Igreja da Penha e o Mercadão num quarteirão inteiro perto do trem, a igreja antiga de Irajá
  // num lote de esquina e a capela no alto do morro (o Maracanã e o Cristo ficam para o jogador erguer)
  for (const [tipo, x, y] of [['igrejapenha', 17, 29], ['mercadao', 25, 29], ['igrejairaja', 18, 24], ['capela', 2, 0],
    ['parquemadureira', 21, 33], ['metro', 17, 33], ['brt', 24, 21]]) {
    const t = tileEm(x, y);
    if (!t || (OBRAS[tipo].tamanho && pecasDoMonumento(t, 3).some(p => p.tipo !== 'suburbio'))) continue;
    por(t, tipo);
    if (OBRAS[tipo].tamanho) for (const p of pecasDoMonumento(t, 3)) if (p !== t) p.obra = { tipo: 'parte', de: [x, y], nivel: 0, moradores: 0, var: t.obra.var };
  }
  // põe um de cada tipo da lista onde a regra do jogo deixar (lugar sorteado, sempre com acesso)
  const colocar = (lotes, tipos, k) => {
    const ordem = lotes.slice().sort((a, b) => sorte(a, k) - sorte(b, k));
    for (const tipo of tipos) {
      const t = ordem.find(t => !t.obra && temAcesso(t) && !motivoLugar(tipo, t));
      if (t) por(t, tipo);
    }
  };
  // 2) COBRIR: põe um tipo até que toda casa (lote livre) fique no raio de um — escolhendo o lugar que cobre mais
  const cobrir = (lotes, tipo, maximo, onde) => {   // onde = lugares permitidos para a obra (padrão: os próprios lotes)
    const raio = OBRAS[tipo].raio;
    const coberto = new Set(), noGrupo = new Set(onde || lotes);
    let feitos = 0;
    for (const a of lotes) {
      if (a.obra || coberto.has(a) || feitos >= (maximo || Infinity)) continue;
      let melhor = null, mais = 0;
      for (let dy = -raio; dy <= raio; dy++) for (let dx = -raio; dx <= raio; dx++) {
        const t = tileEm(a.x + dx, a.y + dy);
        if (!t || t.obra || !noGrupo.has(t) || !temAcesso(t) || motivoLugar(tipo, t)) continue;
        let n = 0;
        for (const b of lotes) if (!b.obra && !coberto.has(b) && distancia(b, t) <= raio) n++;
        if (n > mais) { mais = n; melhor = t; }
      }
      if (!melhor) { coberto.add(a); continue; }
      por(melhor, tipo);
      feitos++;
      for (const b of lotes) if (distancia(b, melhor) <= raio) coberto.add(b);
    }
  };
  // favela: transporte, escola, polícia e 2 tipos de comércio perto de todo mundo
  for (const tipo of ['mototaxi', 'escola', 'cabine', 'mercadinho', 'birosca', 'padaria']) cobrir(morro, tipo);
  // subúrbio: uma estação de esgoto e elevatórias; as versões de raio maior de cada serviço (CIEP, van, shopping,
  // supermercado), para sobrar lote para casa: prédio com portaria pede 3 tipos de comércio, transporte, escola e polícia
  colocar(sub, ['ete'], 5);
  for (const tipo of ['elevatoria', 'ciep', 'bombeiros', 'delegacia', 'van']) cobrir(sub, tipo);
  cobrir(sub, 'shopping', 3);                  // (shopping demais fica esquisito: no máximo 3)
  for (const tipo of ['supermercado', 'mercadinho', 'farmacia']) cobrir(sub, tipo);
  // 3) EMPREGOS e variedade: um de cada tipo que ainda não apareceu, estações na linha do trem e indústria
  colocar(morro, ['praca', 'hortifruti', 'roupa', 'celular', 'salao', 'acougue', 'gas', 'bebidas', 'oficina', 'largo', 'mototaxi'], 1);
  colocar(sub, ['estacao', 'estacao', 'estacao', 'posto', 'posto', 'onibus', 'onibus', 'escola', 'birosca', 'lanchonete', 'farmacia',
    'hortifruti', 'roupa', 'celular', 'praca', 'praca', 'galpao', 'galpao', 'galpao', 'fabrica', 'fabrica', 'fabrica'], 3);
  // 3b) PARTE NOBRE (dez/2026): só no modo de teste, uma amostra já pronta da orla estilo Ipanema/Leblon. Uma rua de trás com o
  // comércio e os serviços, uma faixa de praças e árvores, e os prédios de frente para o mar. O resto das áreas novas segue vazio.
  const faixa = y => estado.tiles.filter(t => t.y === y && t.x >= 38 && t.x <= 55 && t.tipo === 'suburbio');
  for (let x = 38; x <= 58; x++) { const t = tileEm(x, 55); if (t && t.tipo === 'suburbio') { t.obra = null; t.tipo = 'rua'; t.area = 'asfalto'; } }
  for (const t of faixa(57)) por(t, t.x % 3 === 0 ? 'praca' : 'arvore');
  const fundos = [...faixa(54), ...faixa(56)], frente = faixa(58);
  for (const t of [...fundos, ...frente]) if (t.obra && t.obra.tipo === 'arvore') t.obra = null;
  for (const tipo of ['elevatoria', 'ciep', 'delegacia', 'bombeiros', 'van', 'padaria', 'farmacia', 'mercadinho', 'lanchonete']) {
    if (!OBRAS[tipo]) continue;
    cobrir(frente, tipo, 0, fundos);
  }
  // o resto da rua de trás dá os empregos que as torres pedem (ônibus e van levam para o Centro)
  colocar(fundos, ['supermercado', 'supermercado', 'van', 'onibus', 'onibus', 'onibus', 'onibus', 'onibus', 'van', 'van', 'roupa', 'celular',
    'hortifruti', 'padaria', 'onibus', 'onibus', 'roupa', 'lanchonete', 'onibus', 'onibus'], 7);
  // 4) CASAS em todo lote que sobrou: começam no nível mais alto e descem até o que a família sustenta
  for (const t of [...morro, ...sub, ...fundos, ...frente]) if (!t.obra) por(t, 'casa', nivelMaximo(t));
  const casas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa');
  const encher = () => { for (const t of casas) t.obra.moradores = Math.round(capacidadeDe(t) * 0.85); };
  for (let i = 0; i < 4; i++) {
    encher();
    recalcular();
    for (const t of casas) t.obra.nivel = Math.max(nivelMinimo(t), Math.min(t.obra.nivel, nivelSustentavel(t)));
  }
  // a orla nobre desceu demais nas contas de cima (faltava emprego antes de as torres esvaziarem): sobe até o que aguenta agora,
  // com alturas variadas (mansão, prédio de 4, 8 ou 12 andares)
  for (let i = 0; i < 2; i++) {
    for (const t of [...frente, ...fundos]) if (t.obra.tipo === 'casa') t.obra.nivel = Math.min(naOrla(t) ? [4, 3, 1, 4, 3, 2, 4][Math.floor(sorte(t, 12) * 7)] : 3, nivelSustentavel(t));
    encher();
    recalcular();
  }
  encher();
  recalcular();
  estado.popMaxima = Math.max(estado.popMaxima, resumo().populacao);
  noticiar('Prefeitura inaugura cidade inteira de uma vez para "teste de qualidade"; oposição pede CPI do canteiro de obras');
}

// ---------- Passagem do tempo ----------

function horaAtual() {
  return estado.hora + estado.acumulado / CONFIG.segundosPorHora;
}

function avancarTempo(dt) {
  if (estado.velocidade === 0 || estado.preso) return;
  estado.acumulado += dt * estado.velocidade;
  while (estado.acumulado >= CONFIG.segundosPorHora) {
    estado.acumulado -= CONFIG.segundosPorHora;
    estado.hora++;
    if (estado.hora >= 24) {
      estado.hora = 0;
      novoDia();
    }
  }
}

// Acontece uma vez por dia (à meia-noite)
function novoDia() {
  recalcular();
  for (const t of estado.tiles) {
    const o = t.obra;
    if (!o || o.tipo !== 'casa') continue;
    const capacidade = t.acesso ? capacidadeDe(t) : 0;

    // Segurança muito baixa (tiroteio, operação): algumas famílias vão embora
    if (segurancaDaCasa(t) < 25 && o.moradores > 0 && Math.random() < 0.35) {
      o.moradores--;
      continue;
    }

    if (o.moradores > capacidade) {
      o.moradores = Math.max(capacidade, o.moradores - 2); // sem acesso, as famílias vão embora aos poucos
    } else if (o.moradores < capacidade) {
      // v0.8: aluguel barato (perto da favela) atrai mais gente; aluguel caro só atrai quem pode pagar
      const vt = CONFIG.valorTerreno;
      let chegam = t.satisfacao >= 70 ? 2 : t.satisfacao >= 40 ? 1 : 0;
      if (chegam && (t.valor || 0) < vt.aluguelBarato) chegam++;
      if ((t.valor || 0) >= vt.aluguelCaro && t.satisfacao < 60) chegam = 0;
      // no subúrbio, sem emprego perto ninguém aluga a casa (a favela enche mesmo assim: o aluguel é barato)
      if (noSuburbio(t) && t.empregoPct < 0.35 && o.moradores >= capacidade / 2) chegam = 0;
      o.moradores = Math.min(capacidade, o.moradores + chegam);
    }
  }
  // O motor: casas sobem/descem conforme emprego e serviços; famílias prósperas vão para o subúrbio
  evoluirCasas();
  if (typeof crescerZonas === 'function') crescerZonas();   // (27/12) lotes zoneados ganham casa sozinhos
  migrarParaSuburbio();
  incendios();
  construcaoIrregularDaMilicia();
  recalcular();
  const r = resumo();
  estado.dinheiro += r.saldo;
  estado.ultimoSaldo = r.saldo;
  estado.dia++;
  atualizarFaccoes();
  atualizarPrefeitura();
  const maraca = estado.tiles.find(t => t.obra && t.obra.tipo === 'maracana');
  if (maraca && diaDeClassico() && monumentoAtivo(maraca)) {
    const [a, b] = [['Flamengo', 'Fluminense'], ['Vasco', 'Botafogo'], ['Flamengo', 'Vasco'], ['Fluminense', 'Botafogo']][(estado.dia / 7) % 4];
    noticiar(`Clássico no Maracanã: ${a} x ${b} lota o estádio e o ambulante de mate fatura o mês inteiro`);
  }
  recalcular();
  verificarDesbloqueios();
  verificarObjetivos();
  salvarJogo();
}

// ---------- Objetivos (o "tutorial" que guia o jogador) ----------

const OBJETIVOS = [
  { texto: 'Construa 3 escadarias ligadas à rua', alvo: 3, premio: 100,
    dica: 'Botão 🪜 Vias → Escadaria. A rua é a faixa cinza lá embaixo, no pé do morro: comece a escadaria encostada nela.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'escadaria' && t.conectado) },
  { texto: 'Construa 4 barracos com acesso', alvo: 4, premio: 150,
    dica: 'Coloque os barracos do lado de uma escadaria conectada.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'casa' && t.acesso) },
  { texto: "Leve água para 3 casas", alvo: 3, premio: 150,
    dica: "Construa uma caixa d'água. Ela abastece as casas num raio de 3 quadrados.",
    medir: () => contar(t => t.obra && t.obra.tipo === 'casa' && t.agua) },
  { texto: 'Chegue a 30 moradores', alvo: 30, premio: 200,
    dica: 'Casas com água e acesso enchem mais rápido. Deixe o tempo correr.',
    medir: () => resumo().populacao },
  { texto: 'Assine uma licitação', alvo: 1, premio: 0,
    dica: 'Abra "🏗️ Licitações" lá em cima. Dinheiro rápido... mas a PF anda de olho.',
    medir: () => estado.licitacoesAssinadas },
  { texto: 'Abra um comércio', alvo: 1, premio: 200,
    dica: 'Botão 🛒 Comércio lá embaixo: birosca, mercadinho, hortifruti... Precisa de acesso e de vizinhos.',
    medir: () => contar(t => t.obra && ehComercio(t.obra.tipo) && t.acesso) },
  { texto: 'Construa uma praça no morro', alvo: 1, premio: 150,
    dica: 'Botão 🌳 Praças: faça uma praça no MORRO. Praça, árvore e banco deixam os vizinhos mais felizes.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'praca' && t.area === 'favela') },
  { texto: 'Tenha 3 tipos de comércio diferentes', alvo: 3, premio: 300,
    dica: 'Lojas diferentes perto de casa somam satisfação. Lojas iguais coladas dividem os clientes.',
    medir: () => new Set(estado.tiles.filter(t => t.obra && ehComercio(t.obra.tipo) && t.acesso).map(t => t.obra.tipo)).size },
  { texto: 'Construa um ponto de transporte', alvo: 1, premio: 150,
    dica: 'Botão 🚌 Transporte: mototáxi no morro, ônibus ou van na rua. Sem transporte, o morador não chega ao emprego.',
    medir: () => contar(t => ehTransporte(t) && t.acesso) },
  { texto: 'Dê emprego a 40 moradores', alvo: 40, premio: 250,
    dica: 'Lojas e transporte dão empregos. Veja no indicador de Procura se falta emprego.',
    medir: () => economia.empregados },
  { texto: 'Construa uma casa no subúrbio', alvo: 1, premio: 150,
    dica: 'O subúrbio é a parte plana em volta do morro: já tem rua e água da rede.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'casa' && noSuburbio(t)) },
  { texto: 'Construa uma estação de esgoto', alvo: 1, premio: 500,
    dica: 'Botão 🏛️ Serviços → Estação de esgoto (ETE), no subúrbio. Sem esgoto, a casa do subúrbio não passa de casa simples.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'ete' && t.acesso) },
  { texto: 'Construa uma escola', alvo: 1, premio: 300,
    dica: 'Botão 🏛️ Serviços → Escola municipal. Puxadinho de 3 andares e prédio do subúrbio precisam de escola perto.',
    medir: () => contar(t => t.obra && OBRAS[t.obra.tipo].educacao && t.acesso) },
  { texto: 'Bata uma laje', alvo: 1, premio: 300,
    dica: 'Use "Subir andar" numa casa com água: barraco → alvenaria → laje.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'casa' && t.obra.nivel >= 2) },
  { texto: 'Faça um puxadinho de 3 andares', alvo: 1, premio: 400,
    dica: 'Continue subindo andares numa casa com laje.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'casa' && t.obra.nivel >= 4) },
  { texto: 'Uma casa do subúrbio vira prédio', alvo: 1, premio: 500,
    dica: 'No subúrbio, com emprego (60%), 2 tipos de comércio e transporte perto, a casa vira prédio de 3 andares.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'casa' && noSuburbio(t) && t.obra.nivel >= 3) },
  { texto: 'Chegue a 150 moradores', alvo: 150, premio: 600,
    dica: 'Mais casas, mais andares, mais água.',
    medir: () => resumo().populacao },
  { texto: 'Compre uma área nova do mapa', alvo: 1, premio: 800,
    dica: 'As partes escuras do mapa estão à venda. Clique nelas com 👆 Olhar para ver o preço (como no Cities: Skylines).',
    medir: () => Object.keys(estado.areas).length - 1 },
  { texto: 'Faça 5 quadrados de rua nova', alvo: 5, premio: 300,
    dica: 'Botão 🪜 Vias → Rua. Segure e arraste no subúrbio, começando encostado numa rua.',
    medir: () => contar(ehRuaNova) },
  // v0.8
  { texto: 'Abra o mapa de calor do valor do terreno', alvo: 1, premio: 200,
    dica: 'Botão 🌡️ Calor lá em cima (ou tecla M). Perto da favela o terreno é barato; longe, valorizado.',
    medir: () => estado.viuCalor ? 1 : 0 },
  { texto: 'Desenhe 10 quadrados de rua numa área nova', alvo: 10, premio: 1000,
    dica: 'As áreas novas (Vila Esperança, Vila Operária...) vêm sem ruas. Compre uma e desenhe o bairro com 🪜 Vias → Rua (arraste na diagonal para rua torta).',
    medir: () => contar(t => ehRuaNova(t) && ehAreaNova(t.x, t.y)) },
  { texto: 'Tenha um prédio com portaria', alvo: 1, premio: 1500,
    dica: 'Só em terreno valorizado (50+): longe do morro, com praça, escola, polícia, esgoto, transporte e 3 tipos de comércio.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'casa' && noSuburbio(t) && t.obra.nivel >= 4) },
];

function verificarObjetivos() {
  const obj = OBJETIVOS[estado.objetivo];
  if (!obj) return;
  if (obj.medir() >= obj.alvo) {
    estado.dinheiro += obj.premio;
    avisar(`🎯 Objetivo cumprido: ${obj.texto}!` + (obj.premio ? ` Prêmio: R$ ${obj.premio}` : ''), 'bom');
    estado.objetivo++;
    if (!OBJETIVOS[estado.objetivo]) {
      avisar('Você completou todos os objetivos! Continue fazendo o morro crescer (e fique longe da PF).', 'bom');
    }
    verificarObjetivos(); // o próximo pode já estar cumprido
  }
}

// ---------- Incêndios (os bombeiros apagam rápido; sem eles, o fogo derruba um andar) ----------
// No máximo um incêndio por dia na cidade. Barraco de madeira e casas do morro pegam fogo mais fácil.
function incendios() {
  for (const t of estado.tiles) if (t.obra && t.obra.fogo) t.obra.fogo--;
  const alvos = estado.tiles.filter(t => t.obra && t.acesso && !t.obra.fogo &&
    (t.obra.tipo === 'casa' || ehComercio(t.obra.tipo) || ehIndustria(t.obra.tipo)));
  if (!alvos.length || Math.random() >= Math.min(0.2, alvos.length * 0.003)) return;
  const alta = t => CONFIG.equilibrio.ativo && t.area === 'favela' ? Math.max(0, t.obra.nivel - 2) * CONFIG.equilibrio.fogoPorAndar * 2 : 0;
  const peso = t => t.obra.tipo === 'casa' ? (t.area === 'favela' ? (t.obra.nivel === 0 ? 3 : 2) + alta(t) : 1) : t.obra.tipo === 'fabrica' ? 2 : 1;
  let sorte = Math.random() * alvos.reduce((s, t) => s + peso(t), 0);
  let t = alvos[0];
  for (const a of alvos) { sorte -= peso(a); if (sorte <= 0) { t = a; break; } }
  const o = t.obra;
  const lugar = t.zona ? zonaPorId(t.zona).no : 'no subúrbio';
  if (t.bombeiro) {
    o.fogo = 1;
    avisar('🔥 Princípio de incêndio, mas os bombeiros chegaram rápido. Ninguém se feriu.', 'info');
    if (Math.random() < 0.5) noticiar(`Fogo ${lugar}: bombeiros chegam em 8 minutos e salvam até o papagaio da família`);
    return;
  }
  o.fogo = 2;
  if (o.tipo === 'casa') {
    if (o.nivel > nivelMinimo(t)) o.nivel--;
    o.moradores = Math.max(0, Math.min(o.moradores - 2, capacidadeDe(t)));
    // experimento: casa alta e colada na favela passa o fogo para a vizinha (sem bombeiro)
    if (CONFIG.equilibrio.ativo && t.area === 'favela' && o.nivel >= 2) {
      const viz = vizinhos4(t).find(v => v.obra && v.obra.tipo === 'casa' && !v.obra.fogo && !v.bombeiro);
      if (viz) {
        viz.obra.fogo = 2;
        if (viz.obra.nivel > nivelMinimo(viz)) viz.obra.nivel--;
        viz.obra.moradores = Math.max(0, Math.min(viz.obra.moradores - 2, capacidadeDe(viz)));
      }
    }
  }
  avisar(`🔥 Incêndio ${lugar}! Sem bombeiro perto, o fogo destruiu parte da construção. Construa um quartel de bombeiros.`, 'erro');
  noticiar(t.area === 'favela'
    ? `Fogo ${lugar}: vizinhos fazem corrente de balde enquanto o caminhão dos bombeiros não consegue subir`
    : `Incêndio ${lugar}: quartel mais perto fica tão longe que o bombeiro chegou de Uber`);
}
