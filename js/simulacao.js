// =============================================================
// SIMULACAO.JS — As regras do jogo: construir, subir andar,
// moradores chegando, dinheiro entrando, passagem do tempo e objetivos.
// =============================================================

let estado = null; // TUDO do jogo atual fica aqui dentro (é isto que é gravado)

function novoEstado() {
  const tiles = criarTerreno();
  atribuirZonas(tiles);
  return {
    versao: 5,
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
function recalcular() {
  const tiles = estado.tiles;
  for (const t of tiles) {
    t.conectado = false; t.acesso = false; t.agua = false; t.satisfacao = 0;
    t.comercioPerto = {}; // tipo de loja → quantas lojas desse tipo atendem esta casa
    t.beleza = 0; t.iluminado = false;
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

  // 3. Quem está perto de quê: caixas d'água, lojas abertas, praças e enfeites
  const caixas = tiles.filter(t => t.obra && t.obra.tipo === 'caixa');
  const lojas = tiles.filter(t => t.obra && ehComercio(t.obra.tipo) && lojaAberta(t));
  const enfeites = tiles.filter(t => t.obra && ehDecoracao(t.obra.tipo));
  for (const t of tiles) {
    if (!t.obra || t.obra.tipo !== 'casa') continue;
    t.agua = noSuburbio(t) || caixas.some(c => distancia(c, t) <= OBRAS.caixa.raio);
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
  }

  // 4. Empregos, transporte e renda (o motor — ver economia.js)
  calcularEmpregos();

  // 5. Satisfação de cada casa
  for (const t of tiles) {
    if (!t.obra || t.obra.tipo !== 'casa') continue;
    t.satisfacao = fatoresSatisfacao(t).reduce((soma, f) => soma + f.valor, 0);
    t.satisfacao = Math.max(0, Math.min(100, t.satisfacao));
  }
}

function ehComercio(tipo) { return OBRAS[tipo] && OBRAS[tipo].categoria === 'comercio'; }
function ehDecoracao(tipo) { return OBRAS[tipo] && OBRAS[tipo].categoria === 'decoracao'; }

// Loja funcionando: tem acesso e a zona não está em tiroteio nem em operação
function lojaAberta(t) {
  return t.acesso && !zonaFechada(t.zona);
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
  const f = [{ texto: 'Base', valor: 50 }];
  if (noSuburbio(t)) f.push({ texto: 'Água da rede', valor: 30 });
  else f.push(t.agua ? { texto: 'Tem água', valor: 30 } : { texto: 'Sem água', valor: 0 });
  const tiposPerto = Object.keys(t.comercioPerto).length;
  if (tiposPerto) f.push({ texto: `Comércio perto (${tiposPerto} tipo${tiposPerto > 1 ? 's' : ''})`, valor: bonusComercio(t) });
  if (t.beleza) f.push({ texto: 'Praças e árvores', valor: t.beleza });
  if (t.iluminado) f.push({ texto: 'Rua iluminada', valor: 3 });
  if (t.transporte) f.push({ texto: 'Transporte perto', valor: 4 });
  if (t.trabalhadores && t.empregoPct < 0.35) f.push({ texto: 'Desemprego', valor: -8 });
  if (t.transporteMilicia) f.push({ texto: 'Van/mototáxi da Patrulha', valor: -3 });
  if (t.obra.nivel >= 1) f.push({ texto: 'Casa de tijolo', valor: 5 });
  if (t.h >= 8) f.push({ texto: 'Vista para o mar', valor: 5 });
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

function contar(condicao) {
  return estado.tiles.filter(condicao).length;
}

// Números gerais que aparecem na barra de cima
function resumo() {
  let populacao = 0, casas = 0, casasComAgua = 0, somaSat = 0, pesoSat = 0;
  let renda = 0, rendaComercio = 0, despesa = 0, somaSeg = 0;
  for (const t of estado.tiles) {
    if (!t.obra) continue;
    const o = t.obra;
    if (o.tipo === 'casa') {
      casas++;
      populacao += o.moradores;
      if (t.agua) casasComAgua++;
      const peso = Math.max(1, o.moradores);
      somaSat += t.satisfacao * peso;
      somaSeg += (t.zona ? segurancaDaZona(t.zona) : 70) * peso;
      pesoSat += peso;
    } else if (o.tipo === 'caixa') {
      despesa += OBRAS.caixa.manutencao;
    } else if (ehComercio(o.tipo)) {
      rendaComercio += rendaDaLoja(t);
    }
  }
  // Arrecadação: um pouco por morador + parte da renda das famílias (quem tem emprego paga mais)
  const impostos = Math.round(populacao * CONFIG.impostoPorMorador + economia.rendaFamilias * CONFIG.impostoSobreRenda);
  renda += impostos + rendaComercio;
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
    impostos,
    despesa,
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
  if (tipo === 'casa' && noSuburbio(t)) return OBRAS.casa.custoSuburbio;
  return OBRAS[tipo].custo;
}

// Verifica se dá para construir. Devolve { ok, motivo, custo }
function podeConstruir(tipo, t) {
  if (!t) return { ok: false, motivo: '' };
  if (t.tipo === 'rua') return { ok: false, motivo: 'Aqui é a rua do asfalto. Construa num terreno.' };
  if (t.tipo === 'mata') return { ok: false, motivo: 'Mata atlântica: vamos preservar a floresta.' };
  if (t.obra) return { ok: false, motivo: 'Já tem uma construção aqui.' };
  if (tipo === 'caixa' && noSuburbio(t)) return { ok: false, motivo: "O subúrbio já tem água da rede. Caixa d'água é para o morro." };
  const lugar = motivoLugar(tipo, t);
  if (lugar) return { ok: false, motivo: lugar };
  if (OBRAS[tipo].precisaPraca && !vizinhos4(t).some(v => v.obra && v.obra.tipo === 'praca')) {
    return { ok: false, motivo: 'A pipoca precisa ficar do lado de uma praça.' };
  }
  const custo = custoNoTile(custoBase(tipo, t), t);
  if (estado.dinheiro < custo) return { ok: false, motivo: `Falta dinheiro (custa R$ ${custo}).`, custo };
  const extras = [];
  if (ehIngreme(t)) extras.push('encosta íngreme');
  const ef = t.zona ? efeitosDaZona(t.zona) : null;
  if (ef && ef.taxaObra) extras.push('taxa de obra da Patrulha');
  let motivo = extras.length ? 'Mais caro: ' + extras.join(' + ') : '';
  if (tipo === 'casa') motivo = (noSuburbio(t) ? 'Casa de subúrbio' : 'Barraco') + (motivo ? ' · ' + motivo : '');
  return { ok: true, custo, motivo };
}

function construir(tipo, t) {
  const r = podeConstruir(tipo, t);
  if (!r.ok) { if (r.motivo) avisar(r.motivo, 'erro'); return false; }
  estado.dinheiro -= r.custo;
  t.obra = { tipo, nivel: 0, moradores: 0, var: Math.floor(Math.random() * 1e6) };
  if (tipo === 'casa' && noSuburbio(t)) t.obra.nivel = 1; // casa de subúrbio já é de alvenaria
  if (OBRAS[tipo].nomes) t.obra.nome = OBRAS[tipo].nomes[t.obra.var % OBRAS[tipo].nomes.length];
  recalcular();
  if ((tipo === 'casa' || ehComercio(tipo) || OBRAS[tipo].categoria === 'transporte') && !t.acesso) {
    avisar('Essa construção ainda não tem acesso. Ligue-a a uma escadaria que chegue na rua.', 'dica');
  }
  verificarObjetivos();
  return true;
}

// O prefeito pode pagar para adiantar a obra — mas só até o nível que a família SUSTENTA
// (emprego + serviços). Senão a casa desceria de novo.
function podeSubir(t) {
  if (!t || !t.obra || t.obra.tipo !== 'casa') return { ok: false, motivo: 'Só dá para subir o nível de casas.' };
  const proximo = niveisDe(t)[t.obra.nivel + 1];
  if (!proximo) return { ok: false, motivo: 'Essa casa já está no nível máximo.' };
  if (!t.acesso) return { ok: false, motivo: 'Primeiro a casa precisa de acesso (escadaria até a rua).' };
  const falta = requisitosFaltando(t, t.obra.nivel + 1);
  if (falta.length) return { ok: false, motivo: 'A família não sustenta esse nível. Falta: ' + falta.join('; ') + '.' };
  const custo = custoNoTile(proximo.custo, t);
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
  if (!t || !t.obra) return { ok: false, motivo: 'Não tem nada para demolir aqui.' };
  if (t.obra.tipo === 'casa' && t.obra.moradores > 0) {
    return { ok: false, motivo: 'Tem família morando aqui. Ninguém vai ser tirado de casa.' };
  }
  return { ok: true };
}

function demolir(t) {
  const r = podeDemolir(t);
  if (!r.ok) { if (t && t.obra) avisar(r.motivo, 'erro'); return false; }
  t.obra = null;
  recalcular();
  return true;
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
    if (t.zona && segurancaDaZona(t.zona) < 25 && o.moradores > 0 && Math.random() < 0.35) {
      o.moradores--;
      continue;
    }

    if (o.moradores > capacidade) {
      o.moradores = Math.max(capacidade, o.moradores - 2); // sem acesso, as famílias vão embora aos poucos
    } else if (o.moradores < capacidade) {
      if (t.satisfacao >= 70) o.moradores = Math.min(capacidade, o.moradores + 2);
      else if (t.satisfacao >= 40) o.moradores += 1;
    }
  }
  // O motor: casas sobem/descem conforme emprego e serviços; famílias prósperas vão para o subúrbio
  evoluirCasas();
  migrarParaSuburbio();
  construcaoIrregularDaMilicia();
  recalcular();
  const r = resumo();
  estado.dinheiro += r.saldo;
  estado.ultimoSaldo = r.saldo;
  estado.dia++;
  atualizarFaccoes();
  atualizarPrefeitura();
  recalcular();
  verificarDesbloqueios();
  verificarObjetivos();
  salvarJogo();
}

// ---------- Objetivos (o "tutorial" que guia o jogador) ----------

const OBJETIVOS = [
  { texto: 'Construa 3 escadarias ligadas à rua', alvo: 3, premio: 100,
    dica: 'A rua é a faixa cinza lá embaixo, na beira do mar. Comece a escadaria encostada nela.',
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
