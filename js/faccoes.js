// =============================================================
// FACCOES.JS — As 3 facções FICTÍCIAS e a disputa de território.
// É uma camada POR CIMA do city builder (inspirada no Age of Empires, mas bem simples):
//   - cada zona tem um dono e uma "influência" (0 a 100) que cresce sozinha;
//   - de tempos em tempos uma facção ataca uma zona VIZINHA → tiroteio por 3 dias;
//   - depois do tiroteio pode vir operação policial;
//   - o prefeito pode fazer acordo ("vista grossa") ou pedir operação.
// Nomes, siglas e cores são inventados. Nenhuma facção real é usada.
// =============================================================

const FACCOES = {
  rubra: {
    nome: 'Frente Rubra', sigla: 'FR', cor: '#c62828', tipo: 'trafico',
    estilo: 'A facção mais antiga e maior do Rio. Vermelho em tudo: pixação, bandeira, touca.',
  },
  mar: {
    nome: 'Tropa do Mar', sigla: 'TDM', cor: '#1e5bb8', tipo: 'trafico',
    estilo: 'Rival histórica da Frente Rubra. Quer o morro inteiro com vista para a praia.',
  },
  patrulha: {
    nome: 'Patrulha do Bairro', sigla: 'PDB', cor: '#6b7a3a', tipo: 'milicia',
    estilo: 'Diz que protege. Cobra taxa de segurança, gás, gatonet, van e até para subir laje.',
  },
};

// O que cada tipo de facção faz com a zona (efeitos nos moradores)
const EFEITOS_FACCAO = {
  trafico: {
    nomeNegocio: 'Pontos de venda',
    satisfacao: -8, seguranca: -30, comercio: 0, taxaObra: 0,
    descricao: 'Pontos de venda de droga: movimento a noite toda e risco de tiroteio.',
  },
  milicia: {
    nomeNegocio: 'Cobranças',
    satisfacao: -12, seguranca: -10, comercio: -0.3, taxaObra: 0.25,
    descricao: 'Cobra taxa de segurança, gás caro, gatonet, van, e 25% a mais em qualquer obra. Sobe prédio sem licença.',
  },
};

// As zonas do morro. Cada quadrado pertence à zona com a "semente" mais próxima.
const ZONAS = [
  { id: 'pe',       nome: 'Pé do Morro', semente: [12, 12], feminino: false },
  { id: 'grota',    nome: 'Grota',       semente: [3, 12],  feminino: true },
  { id: 'valao',    nome: 'Valão',       semente: [12, 4],  feminino: false },
  { id: 'vila',     nome: 'Vila Nova',   semente: [8, 8],   feminino: true },
  { id: 'pedreira', nome: 'Pedreira',    semente: [3, 6],   feminino: true },
  { id: 'mirante',  nome: 'Mirante',     semente: [7, 2],   feminino: false },
];
// Para as frases ficarem certas: "na Grota", "no Valão", "da Pedreira", "o Mirante"...
for (const z of ZONAS) {
  z.no = (z.feminino ? 'na ' : 'no ') + z.nome;
  z.do = (z.feminino ? 'da ' : 'do ') + z.nome;
  z.o = (z.feminino ? 'a ' : 'o ') + z.nome;
}

// Quem manda em cada zona no começo: 2 zonas para cada facção, vizinhas entre si
const TERRITORIO_INICIAL = {
  grota: 'rubra', pedreira: 'rubra',
  pe: 'mar', vila: 'mar',
  valao: 'patrulha', mirante: 'patrulha',
};

const FACCAO_CONFIG = {
  influenciaInicial: 60,
  crescimentoDia: 2,        // influência ganha por dia na zona
  crescimentoAcordo: 2,     // bônus por dia quando o prefeito faz vista grossa
  diasMinEntreDisputas: 6,
  chanceDisputaDia: 0.15,
  diasDisputa: 3,
  diasOperacao: 2,
  chanceOperacaoAposTiroteio: 0.5,
  custoPedirOperacao: 400,
  riscoAcordoDia: 0.8,      // cada acordo aumenta o risco de investigação por dia
};

// ---------- Zonas ----------

// Dá a cada quadrado do morro o id da sua zona (o asfalto e o subúrbio ficam sem zona)
function atribuirZonas(tiles) {
  for (const t of tiles) {
    if (t.area !== 'favela') { t.zona = null; continue; } // rua e subúrbio: sem facção
    let melhor = null, menor = Infinity;
    for (const z of ZONAS) {
      // a ondulação deixa as fronteiras tortas, como nas favelas de verdade
      const d = Math.hypot(t.x - z.semente[0], t.y - z.semente[1]) + Math.sin(t.x * 1.3 + t.y * 0.7) * 0.6;
      if (d < menor) { menor = d; melhor = z.id; }
    }
    t.zona = melhor;
  }
}

function zonaPorId(id) {
  return ZONAS.find(z => z.id === id);
}

// A facção que manda no quadrado (ou null se a zona é neutra)
function faccaoDoTile(t) {
  if (!t || !t.zona) return null;
  const id = estado.territorio[t.zona];
  return id ? FACCOES[id] : null;
}

function efeitosDaZona(zonaId) {
  const id = estado.territorio[zonaId];
  return id ? EFEITOS_FACCAO[FACCOES[id].tipo] : null;
}

// Zonas que fazem fronteira com esta (calculado uma vez só)
let vizinhasCache = null;
function zonasVizinhas(zonaId) {
  if (!vizinhasCache) {
    vizinhasCache = {};
    for (const z of ZONAS) vizinhasCache[z.id] = new Set();
    for (const t of estado.tiles) {
      if (!t.zona) continue;
      for (const v of vizinhos4(t)) {
        if (v.zona && v.zona !== t.zona) vizinhasCache[t.zona].add(v.zona);
      }
    }
  }
  return [...vizinhasCache[zonaId]];
}

function moradoresDaZona(zonaId) {
  let total = 0;
  for (const t of estado.tiles) if (t.zona === zonaId && t.obra && t.obra.tipo === 'casa') total += t.obra.moradores;
  return total;
}

// A zona está em guerra (tiroteio) ou ocupada pela polícia?
function zonaEmTiroteio(zonaId) {
  return !!(estado.disputa && estado.disputa.zona === zonaId);
}
function zonaEmOperacao(zonaId) {
  return (estado.operacoes[zonaId] || 0) > 0;
}
function zonaFechada(zonaId) {
  return zonaEmTiroteio(zonaId) || zonaEmOperacao(zonaId);
}

// Segurança da zona (0 a 100): aparece no painel e faz moradores irem embora quando baixa
function segurancaDaZona(zonaId) {
  let s = 70;
  const ef = efeitosDaZona(zonaId);
  if (ef) s += ef.seguranca;
  if (zonaEmTiroteio(zonaId)) s -= 50;
  if (zonaEmOperacao(zonaId)) s -= 30;
  return Math.max(0, Math.min(100, s));
}

// ---------- Força das facções ----------

// Força = soma das zonas que domina (influência + gente para "trabalhar")
function forcaDaFaccao(id) {
  let forca = 0.5; // até uma facção sem território consegue tentar voltar
  for (const z of ZONAS) {
    if (estado.territorio[z.id] === id) {
      forca += (estado.influencia[z.id] / 100) * (1 + moradoresDaZona(z.id) / 60);
    }
  }
  return forca;
}

// ---------- O dia a dia das facções (chamado em novoDia) ----------

function atualizarFaccoes() {
  // 1. Influência cresce nas zonas com dono
  for (const z of ZONAS) {
    if (!estado.territorio[z.id]) continue;
    let ganho = FACCAO_CONFIG.crescimentoDia;
    if (estado.acordos[z.id]) ganho += FACCAO_CONFIG.crescimentoAcordo;
    // Cabine da PM na zona: a facção perde força (até 2 cabines contam)
    const cabines = estado.tiles.filter(t => t.zona === z.id && t.obra && t.obra.tipo === 'cabine' && lojaAberta(t)).length;
    ganho -= OBRAS.cabine.enfraquece * Math.min(2, cabines);
    estado.influencia[z.id] = Math.max(0, Math.min(100, estado.influencia[z.id] + ganho));
    if (estado.influencia[z.id] <= 0) {
      noticiar(`Cabine da PM completa um mês ${z.no}; a facção some do mapa e ninguém sabe para onde foi`);
      estado.territorio[z.id] = null;
      delete estado.acordos[z.id];
    }
  }

  // 2. Operações policiais em andamento
  for (const z of ZONAS) {
    if (zonaEmOperacao(z.id)) {
      estado.operacoes[z.id]--;
      if (estado.operacoes[z.id] === 0) noticiar(`Operação termina ${z.no}; moradores voltam a subir a escadaria e contam os buracos na parede`);
    }
  }

  // 3. Tiroteio em andamento, ou chance de começar um novo
  if (estado.disputa) {
    estado.disputa.dias--;
    if (estado.disputa.dias <= 0) resolverDisputa();
  } else {
    estado.diasSemDisputa++;
    if (estado.diasSemDisputa >= FACCAO_CONFIG.diasMinEntreDisputas && Math.random() < FACCAO_CONFIG.chanceDisputaDia) {
      iniciarDisputa();
    }
  }
}

function iniciarDisputa() {
  // Quem ataca: sorteio com mais chance para a facção mais forte
  const ids = Object.keys(FACCOES);
  const forcas = ids.map(forcaDaFaccao);
  let sorte = Math.random() * forcas.reduce((a, b) => a + b, 0);
  let atacante = ids[0];
  for (let i = 0; i < ids.length; i++) { sorte -= forcas[i]; if (sorte <= 0) { atacante = ids[i]; break; } }

  // Alvo: zona vizinha que não é dela (a mais fraca). Sem território? Ataca qualquer uma.
  const minhas = ZONAS.filter(z => estado.territorio[z.id] === atacante).map(z => z.id);
  let alvos = new Set();
  minhas.forEach(id => zonasVizinhas(id).forEach(v => alvos.add(v)));
  alvos = [...alvos].filter(id => estado.territorio[id] !== atacante && !zonaEmOperacao(id));
  if (!minhas.length) alvos = ZONAS.map(z => z.id).filter(id => !zonaEmOperacao(id));
  if (!alvos.length) return;
  // a zona mais fraca tem mais chance, mas não é sempre a mesma
  const nota = id => defesaDaZona(id) + Math.random() * 0.8;
  alvos.sort((a, b) => nota(a) - nota(b));
  const alvo = alvos[0];

  estado.disputa = { zona: alvo, atacante, dias: FACCAO_CONFIG.diasDisputa };
  estado.diasSemDisputa = 0;
  const f = FACCOES[atacante], dono = FACCOES[estado.territorio[alvo]];
  const z = zonaPorId(alvo);
  noticiar(dono
    ? `Tiroteio ${z.no}: ${f.sigla} tenta tomar a área da ${dono.sigla}; escola e biroscas fecham as portas`
    : `${f.nome} invade ${z.o}; moradores dormem no chão do corredor`);
  avisar(`⚠️ Tiroteio ${z.no}! Biroscas fechadas e moradores com medo.`, 'erro');
  // Como no Juramento: tiroteio suspende as aulas das escolas da área
  const escolas = estado.tiles.filter(t => t.zona === alvo && t.obra && OBRAS[t.obra.tipo].educacao).length;
  if (escolas) noticiar(`Aulas suspensas: ${escolas} escola${escolas > 1 ? 's fecham' : ' fecha'} ${z.no} por causa do tiroteio; secretaria promete "reposição"`);
}

function defesaDaZona(zonaId) {
  if (!estado.territorio[zonaId]) return 0.3; // zona neutra quase não tem defesa
  return estado.influencia[zonaId] / 100 * 1.5;
}

function resolverDisputa() {
  const { zona, atacante } = estado.disputa;
  estado.disputa = null;
  const z = zonaPorId(zona);
  const f = FACCOES[atacante];
  const donoAntigo = estado.territorio[zona];
  const chance = Math.max(0.15, Math.min(0.85, 0.35 + (forcaDaFaccao(atacante) - defesaDaZona(zona)) * 0.25));
  if (Math.random() < chance) {
    estado.territorio[zona] = atacante;
    estado.influencia[zona] = 40;
    if (estado.acordos[zona]) {
      delete estado.acordos[zona];
      avisar(`O acordo ${z.no} acabou: o novo dono não reconhece "combinado" antigo.`, 'erro');
    }
    noticiar(`${f.nome} toma ${z.o}; pixações mudam de cor da noite para o dia`);
  } else if (donoAntigo) {
    estado.influencia[zona] = Math.max(5, estado.influencia[zona] - 15);
    noticiar(`${FACCOES[donoAntigo].sigla} segura ${z.o}; escadaria principal amanhece cheia de buraco de bala`);
  } else {
    noticiar(`Invasão da ${f.sigla} ${z.no} fracassa; moradores pedem "só um pouco de paz"`);
  }
  if (Math.random() < FACCAO_CONFIG.chanceOperacaoAposTiroteio) iniciarOperacao(zona, false);
}

// Operação policial: fecha tudo na zona e enfraquece o dono. Se a influência zerar, a zona fica neutra.
function iniciarOperacao(zonaId, pedidaPeloPrefeito) {
  const z = zonaPorId(zonaId);
  estado.operacoes[zonaId] = FACCAO_CONFIG.diasOperacao;
  if (estado.territorio[zonaId]) {
    estado.influencia[zonaId] -= 35;
    if (estado.influencia[zonaId] <= 0) {
      noticiar(`Depois da operação, ${z.o} fica sem dono; ${POLITICOS.governador} chama de "pacificação"`);
      estado.territorio[zonaId] = null;
      estado.influencia[zonaId] = 0;
    }
  }
  if (estado.acordos[zonaId]) delete estado.acordos[zonaId];
  noticiar(pedidaPeloPrefeito
    ? `Prefeito pede operação ${z.no} e posa para foto no asfalto, bem longe da escadaria`
    : `Caveirão sobe ${z.o}; ${POLITICOS.governador} fala em "operação cirúrgica"`);
  avisar(`🚓 Operação policial ${z.no}: tudo fechado por ${FACCAO_CONFIG.diasOperacao} dias.`, 'erro');
}

// ---------- Ações do prefeito sobre as zonas ----------

function rendaDoAcordo(zonaId) {
  return 20 + moradoresDaZona(zonaId) * 2;
}

function podeFazerAcordo(zonaId) {
  if (!estado.territorio[zonaId]) return { ok: false, motivo: 'Zona sem dono: não há com quem "combinar".' };
  if (zonaFechada(zonaId)) return { ok: false, motivo: 'Agora não: a zona está em guerra ou ocupada.' };
  return { ok: true };
}

function alternarAcordo(zonaId) {
  const z = zonaPorId(zonaId);
  if (estado.acordos[zonaId]) {
    delete estado.acordos[zonaId];
    avisar(`Você cancelou o acordo ${z.no}.`, 'info');
    return;
  }
  const r = podeFazerAcordo(zonaId);
  if (!r.ok) { avisar(r.motivo, 'erro'); return; }
  estado.acordos[zonaId] = true;
  const f = FACCOES[estado.territorio[zonaId]];
  avisar(`Acordo fechado com a ${f.sigla} ${z.no}: dinheiro todo dia, mas a PF pode desconfiar.`, 'dica');
}

function podePedirOperacao(zonaId) {
  if (zonaFechada(zonaId)) return { ok: false, motivo: 'A zona já está em guerra ou ocupada.' };
  if (estado.dinheiro < FACCAO_CONFIG.custoPedirOperacao) return { ok: false, motivo: `Falta dinheiro (custa R$ ${FACCAO_CONFIG.custoPedirOperacao}).` };
  return { ok: true };
}

function pedirOperacao(zonaId) {
  const r = podePedirOperacao(zonaId);
  if (!r.ok) { avisar(r.motivo, 'erro'); return; }
  estado.dinheiro -= FACCAO_CONFIG.custoPedirOperacao;
  iniciarOperacao(zonaId, true);
  recalcular();
}

// Cor com transparência, ex.: corAlfa('#c62828', 0.3)
function corAlfa(hex, alfa) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alfa})`;
}
