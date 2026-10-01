// =============================================================
// SIMULACAO.JS — As regras do jogo: construir, subir andar,
// moradores chegando, dinheiro entrando, passagem do tempo e objetivos.
// =============================================================

let estado = null; // TUDO do jogo atual fica aqui dentro (é isto que é gravado)

function novoEstado() {
  const tiles = criarTerreno();
  atribuirZonas(tiles);
  return {
    versao: 3,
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
    noticias: [],
    preso: false,
    mandato: 1,
    tiles,
  };
}

// ---------- Cálculos que dependem do mapa ----------
// Recalcula acesso, água, birosca perto e satisfação de cada tile.
// Chamado sempre que algo é construído/demolido e a cada novo dia.
function recalcular() {
  const tiles = estado.tiles;
  for (const t of tiles) {
    t.conectado = false; t.acesso = false; t.agua = false;
    t.biroscaPerto = false; t.satisfacao = 0;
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

  // 3. Água e birosca por perto
  const caixas = tiles.filter(t => t.obra && t.obra.tipo === 'caixa');
  const biroscas = tiles.filter(t => t.obra && t.obra.tipo === 'birosca' && t.acesso && !zonaFechada(t.zona));
  for (const t of tiles) {
    if (!t.obra || t.obra.tipo !== 'casa') continue;
    t.agua = caixas.some(c => distancia(c, t) <= OBRAS.caixa.raio);
    t.biroscaPerto = biroscas.some(b => distancia(b, t) <= OBRAS.birosca.raio);
    t.satisfacao = fatoresSatisfacao(t).reduce((soma, f) => soma + f.valor, 0);
    t.satisfacao = Math.max(0, Math.min(100, t.satisfacao));
  }
}

// O que deixa os moradores de uma casa felizes (ou não). Aparece no painel.
function fatoresSatisfacao(t) {
  if (!t.acesso) return [{ texto: 'Sem acesso à rua', valor: 0 }];
  const f = [{ texto: 'Base', valor: 50 }];
  f.push(t.agua ? { texto: "Tem água", valor: 30 } : { texto: "Sem água", valor: 0 });
  if (t.biroscaPerto) f.push({ texto: 'Birosca perto', valor: 15 });
  if (t.obra.nivel >= 1) f.push({ texto: 'Casa de tijolo', valor: 5 });
  if (t.h >= 8) f.push({ texto: 'Vista para o mar', valor: 5 });
  // facções, tiroteios e operações
  const faccao = faccaoDoTile(t);
  if (faccao) {
    const ef = EFEITOS_FACCAO[faccao.tipo];
    f.push({ texto: `${ef.nomeNegocio} da ${faccao.sigla}`, valor: ef.satisfacao });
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
  let renda = 0, despesa = 0, somaSeg = 0;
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
    } else if (o.tipo === 'birosca' && t.acesso) {
      renda += rendaBirosca(t);
    }
  }
  renda += populacao * CONFIG.rendaPorMorador;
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
    despesa,
    saldo: renda - despesa, // (o dinheiro dos acordos entra à parte, em atualizarPrefeitura)
  };
}

function rendaBirosca(t) {
  if (zonaFechada(t.zona)) return 0; // porta de aço baixada
  const ef = efeitosDaZona(t.zona);
  const fator = 1 + (ef ? ef.comercio : 0);
  let clientes = 0;
  for (const c of estado.tiles) {
    if (c.obra && c.obra.tipo === 'casa' && distancia(c, t) <= OBRAS.birosca.raio) clientes += c.obra.moradores;
  }
  return Math.round((OBRAS.birosca.rendaBase + clientes * OBRAS.birosca.rendaPorMorador) * fator);
}

// ---------- Ações do jogador ----------

// Preço de uma obra neste quadrado: encosta íngreme +50%, zona da milícia +25% ("taxa de obra")
function custoNoTile(custoBase, t) {
  let fator = ehIngreme(t) ? 1 + CONFIG.acrescimoEncosta : 1;
  const ef = t.zona ? efeitosDaZona(t.zona) : null;
  if (ef) fator += ef.taxaObra;
  return Math.round(custoBase * fator);
}

// Verifica se dá para construir. Devolve { ok, motivo, custo }
function podeConstruir(tipo, t) {
  if (!t) return { ok: false, motivo: '' };
  if (t.tipo === 'rua') return { ok: false, motivo: 'Aqui é a rua do asfalto. Construa no morro.' };
  if (t.tipo === 'mata') return { ok: false, motivo: 'Mata atlântica: vamos preservar a floresta.' };
  if (t.obra) return { ok: false, motivo: 'Já tem uma construção aqui.' };
  const custo = custoNoTile(OBRAS[tipo].custo, t);
  if (estado.dinheiro < custo) return { ok: false, motivo: `Falta dinheiro (custa R$ ${custo}).`, custo };
  const extras = [];
  if (ehIngreme(t)) extras.push('encosta íngreme');
  const ef = t.zona ? efeitosDaZona(t.zona) : null;
  if (ef && ef.taxaObra) extras.push('taxa de obra da Patrulha');
  return { ok: true, custo, motivo: extras.length ? 'Mais caro: ' + extras.join(' + ') : '' };
}

function construir(tipo, t) {
  const r = podeConstruir(tipo, t);
  if (!r.ok) { if (r.motivo) avisar(r.motivo, 'erro'); return false; }
  estado.dinheiro -= r.custo;
  t.obra = { tipo, nivel: 0, moradores: 0, var: Math.floor(Math.random() * 1e6) };
  if (tipo === 'birosca') t.obra.nome = NOMES_BIROSCA[t.obra.var % NOMES_BIROSCA.length];
  recalcular();
  if ((tipo === 'casa' || tipo === 'birosca') && !t.acesso) {
    avisar('Essa construção ainda não tem acesso. Ligue-a a uma escadaria que chegue na rua.', 'dica');
  }
  verificarObjetivos();
  return true;
}

function podeSubir(t) {
  if (!t || !t.obra || t.obra.tipo !== 'casa') return { ok: false, motivo: 'Só dá para subir andar em casas.' };
  const proximo = NIVEIS_CASA[t.obra.nivel + 1];
  if (!proximo) return { ok: false, motivo: 'Essa casa já está no máximo (4 andares).' };
  if (!t.acesso) return { ok: false, motivo: 'Primeiro a casa precisa de acesso (escadaria até a rua).' };
  if (proximo.precisaAgua && !t.agua) return { ok: false, motivo: "Para bater laje, a casa precisa de água (caixa d'água por perto)." };
  const custo = custoNoTile(proximo.custo, t);
  if (estado.dinheiro < custo) return { ok: false, motivo: `Falta dinheiro (custa R$ ${custo}).`, custo };
  return { ok: true, custo, proximo };
}

function subirAndar(t) {
  const r = podeSubir(t);
  if (!r.ok) { avisar(r.motivo, 'erro'); return false; }
  estado.dinheiro -= r.custo;
  t.obra.nivel++;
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
    const capacidade = t.acesso ? NIVEIS_CASA[o.nivel].capacidade : 0;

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

    // Autoconstrução: os próprios moradores melhoram o barraco quando estão bem
    if (o.nivel === 0 && t.acesso && o.moradores >= capacidade && t.satisfacao >= 50 && Math.random() < 0.04) {
      o.nivel = 1;
      avisar('Os moradores juntaram material e trocaram a madeira por tijolo: um barraco virou casa de alvenaria!', 'bom');
    }
  }
  construcaoIrregularDaMilicia();
  recalcular();
  const r = resumo();
  estado.dinheiro += r.saldo;
  estado.ultimoSaldo = r.saldo;
  estado.dia++;
  atualizarFaccoes();
  atualizarPrefeitura();
  recalcular();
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
  { texto: 'Abra uma birosca', alvo: 1, premio: 200,
    dica: 'A birosca precisa de acesso. Ela gera renda com os vizinhos.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'birosca' && t.acesso) },
  { texto: 'Bata uma laje', alvo: 1, premio: 300,
    dica: 'Use "Subir andar" numa casa com água: barraco → alvenaria → laje.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'casa' && t.obra.nivel >= 2) },
  { texto: 'Faça um puxadinho de 3 andares', alvo: 1, premio: 400,
    dica: 'Continue subindo andares numa casa com laje.',
    medir: () => contar(t => t.obra && t.obra.tipo === 'casa' && t.obra.nivel >= 4) },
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
