// =============================================================
// SIMULACAO.JS — As regras do jogo: construir, subir andar,
// moradores chegando, dinheiro entrando, passagem do tempo e objetivos.
// =============================================================

let estado = null; // TUDO do jogo atual fica aqui dentro (é isto que é gravado)

function novoEstado() {
  const tiles = criarTerreno();
  atribuirZonas(tiles);
  return {
    versao: 2,
    dinheiro: CONFIG.dinheiroInicial,
    dia: 1,
    hora: CONFIG.horaInicial,
    acumulado: 0,     // segundos acumulados até a próxima hora
    velocidade: 1,    // 0 = pausa, 1, 2 ou 3
    objetivo: 0,      // índice do objetivo atual
    ultimoSaldo: 0,
    territorio: { ...TERRITORIO_INICIAL }, // zona → facção que manda (null = neutra)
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
  const biroscas = tiles.filter(t => t.obra && t.obra.tipo === 'birosca' && t.acesso);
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
  const f = [{ texto: 'Base', valor: 45 }];
  f.push(t.agua ? { texto: "Tem água", valor: 30 } : { texto: "Sem água", valor: 0 });
  if (t.biroscaPerto) f.push({ texto: 'Birosca perto', valor: 15 });
  if (t.obra.nivel >= 1) f.push({ texto: 'Casa de tijolo', valor: 5 });
  if (t.h >= 8) f.push({ texto: 'Vista para o mar', valor: 5 });
  return f;
}

function contar(condicao) {
  return estado.tiles.filter(condicao).length;
}

// Números gerais que aparecem na barra de cima
function resumo() {
  let populacao = 0, casas = 0, casasComAgua = 0, somaSat = 0, pesoSat = 0;
  let renda = 0, despesa = 0;
  for (const t of estado.tiles) {
    if (!t.obra) continue;
    const o = t.obra;
    if (o.tipo === 'casa') {
      casas++;
      populacao += o.moradores;
      if (t.agua) casasComAgua++;
      const peso = Math.max(1, o.moradores);
      somaSat += t.satisfacao * peso;
      pesoSat += peso;
    } else if (o.tipo === 'caixa') {
      despesa += OBRAS.caixa.manutencao;
    } else if (o.tipo === 'birosca' && t.acesso) {
      renda += rendaBirosca(t);
    }
  }
  renda += populacao * CONFIG.rendaPorMorador;
  return {
    populacao,
    casas,
    aguaPct: casas ? Math.round(casasComAgua / casas * 100) : 0,
    satisfacao: pesoSat ? Math.round(somaSat / pesoSat) : 50,
    renda,
    despesa,
    saldo: renda - despesa,
  };
}

function rendaBirosca(t) {
  let clientes = 0;
  for (const c of estado.tiles) {
    if (c.obra && c.obra.tipo === 'casa' && distancia(c, t) <= OBRAS.birosca.raio) clientes += c.obra.moradores;
  }
  return OBRAS.birosca.rendaBase + clientes * OBRAS.birosca.rendaPorMorador;
}

// ---------- Ações do jogador ----------

function custoNoTile(custoBase, t) {
  return Math.round(custoBase * (ehIngreme(t) ? 1 + CONFIG.acrescimoEncosta : 1));
}

// Verifica se dá para construir. Devolve { ok, motivo, custo }
function podeConstruir(tipo, t) {
  if (!t) return { ok: false, motivo: '' };
  if (t.tipo === 'rua') return { ok: false, motivo: 'Aqui é a rua do asfalto. Construa no morro.' };
  if (t.tipo === 'mata') return { ok: false, motivo: 'Mata atlântica: vamos preservar a floresta.' };
  if (t.obra) return { ok: false, motivo: 'Já tem uma construção aqui.' };
  const custo = custoNoTile(OBRAS[tipo].custo, t);
  if (estado.dinheiro < custo) return { ok: false, motivo: `Falta dinheiro (custa R$ ${custo}).`, custo };
  return { ok: true, custo, motivo: ehIngreme(t) ? 'Encosta íngreme: custa mais caro' : '' };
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
  if (estado.velocidade === 0) return;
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
  recalcular();
  const r = resumo();
  estado.dinheiro += r.saldo;
  estado.ultimoSaldo = r.saldo;
  estado.dia++;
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
    avisar(`🎯 Objetivo cumprido: ${obj.texto}! Prêmio: R$ ${obj.premio}`, 'bom');
    estado.objetivo++;
    if (!OBJETIVOS[estado.objetivo]) {
      avisar('Você completou todos os objetivos da versão 0.1! Continue fazendo o morro crescer.', 'bom');
    }
    verificarObjetivos(); // o próximo pode já estar cumprido
  }
}
