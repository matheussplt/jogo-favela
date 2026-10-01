// =============================================================
// PREFEITURA.JS — Você é o prefeito do Rio.
//   - Licitações: o "empréstimo" do SimCity virou esquema de obra superfaturada.
//     Dinheiro rápido no caixa, mas o RISCO de investigação sobe.
//   - Risco da PF: baixa devagar com o tempo. Alto demais → operação → prefeito preso.
//   - Jornal: manchetes satíricas sobre tudo o que acontece.
// =============================================================

const PREFEITURA_CONFIG = {
  ofertasPorVez: 3,
  diasEntreOfertas: 7,
  riscoBaixaPorDia: 0.5,
  custoAdvogado: 800,
  advogadoReduz: 15,
  avisosRisco: [25, 50, 75],
  maxNoticias: 30,
};

// ---------- Jornal ----------

function noticiar(texto, jornal) {
  const n = { dia: estado.dia, jornal: jornal || sortear(JORNAIS), texto };
  estado.noticias.unshift(n);
  estado.noticias.length = Math.min(estado.noticias.length, PREFEITURA_CONFIG.maxNoticias);
  if (typeof mostrarManchete === 'function') mostrarManchete(n);
}

// Troca {no}, {do} e {o} por uma zona sorteada ("no Valão", "da Grota", "o Mirante")
function comZona(texto) {
  const z = sortear(ZONAS);
  return texto.replace('{no}', z.no).replace('{do}', z.do).replace('{o}', z.o);
}

// ---------- Licitações ----------

function gerarLicitacoes() {
  estado.licitacoes = [];
  const obras = [...OBRAS_LICITACAO].sort(() => Math.random() - 0.5);
  for (let i = 0; i < PREFEITURA_CONFIG.ofertasPorVez; i++) {
    const valor = Math.round((1000 + Math.random() * 4000) / 100) * 100;
    const superfaturamento = Math.round(30 + Math.random() * 270); // % acima do preço justo
    const risco = Math.round(valor / 300 + superfaturamento / 20);
    estado.licitacoes.push({ obra: obras[i], empreiteira: sortear(EMPREITEIRAS), valor, superfaturamento, risco });
  }
  estado.diaLicitacoes = estado.dia;
}

function assinarLicitacao(indice) {
  const l = estado.licitacoes[indice];
  if (!l || estado.preso) return;
  estado.dinheiro += l.valor;
  mudarRisco(l.risco);
  estado.licitacoes.splice(indice, 1);
  estado.licitacoesAssinadas++;
  noticiar(`Prefeitura fecha "${l.obra}" com a ${l.empreiteira} por ${formatarDinheiro(l.valor)}; aditivo já vem no mesmo envelope`);
  avisar(`Licitação assinada: +${formatarDinheiro(l.valor)} no caixa. Risco de investigação +${l.risco}%.`, 'dica');
  // A obra nunca fica pronta: daqui a uns dias vira notícia
  estado.obrasFantasma.push({
    dia: estado.dia + 5 + Math.floor(Math.random() * 8),
    texto: sortear([
      `"${l.obra}" da ${l.empreiteira} está parada e já virou campo de pelada`,
      `"${l.obra}": custou ${formatarDinheiro(l.valor)} e até agora só tem a placa`,
      `Moradores fazem festa de "aniversário" da obra parada do "${l.obra}"`,
      `${l.empreiteira} pede mais um aditivo para terminar o "${l.obra}", que nem começou`,
    ]),
  });
  verificarObjetivos();
}

function contratarAdvogado() {
  if (estado.dinheiro < PREFEITURA_CONFIG.custoAdvogado) { avisar(`Falta dinheiro (custa ${formatarDinheiro(PREFEITURA_CONFIG.custoAdvogado)}).`, 'erro'); return; }
  if (estado.risco <= 0) { avisar('Risco já está zerado. O advogado agradece mesmo assim.', 'info'); return; }
  estado.dinheiro -= PREFEITURA_CONFIG.custoAdvogado;
  mudarRisco(-PREFEITURA_CONFIG.advogadoReduz);
  noticiar('Prefeito contrata advogado criminalista do Leblon e diz que "confia na Justiça"');
}

// ---------- Risco de investigação ----------

function mudarRisco(delta) {
  const antes = estado.risco;
  estado.risco = Math.max(0, Math.min(100, estado.risco + delta));
  for (const limite of PREFEITURA_CONFIG.avisosRisco) {
    if (antes < limite && estado.risco >= limite) {
      const textos = {
        25: 'Repórter pergunta de onde veio o dinheiro da laje nova do prefeito',
        50: 'PF abre inquérito sobre obras da prefeitura no morro; prefeito diz que "não sabia de nada"',
        75: `Delator da ${sortear(EMPREITEIRAS)} cita "um tal de prefeito" em planilha de propina`,
      };
      noticiar(textos[limite]);
      avisar(`🚨 Risco de investigação passou de ${limite}%!`, 'erro');
    }
  }
}

// Chance de a PF bater na porta hoje: 0% até 40 de risco, cresce rápido depois
function chancePrisaoHoje() {
  const r = Math.max(0, estado.risco - 40);
  return (r * r) / 6000;
}

// ---------- O dia a dia da prefeitura (chamado em novoDia) ----------

function atualizarPrefeitura() {
  // dinheiro dos acordos com as facções (e o risco que vem junto)
  for (const zonaId of Object.keys(estado.acordos)) {
    estado.dinheiro += rendaDoAcordo(zonaId);
    mudarRisco(FACCAO_CONFIG.riscoAcordoDia);
  }
  // o caso "esfria" com o tempo
  mudarRisco(-PREFEITURA_CONFIG.riscoBaixaPorDia);

  // novas licitações
  if (estado.dia - estado.diaLicitacoes >= PREFEITURA_CONFIG.diasEntreOfertas) gerarLicitacoes();

  // obras fantasmas viram notícia
  estado.obrasFantasma = estado.obrasFantasma.filter(o => {
    if (o.dia <= estado.dia) { noticiar(o.texto); return false; }
    return true;
  });

  // manchete do dia a dia de vez em quando
  if (Math.random() < 0.3) noticiar(comZona(sortear(MANCHETES_DIA_A_DIA)));

  // a PF bate na porta?
  if (Math.random() < chancePrisaoHoje()) prenderPrefeito();
}

function prenderPrefeito() {
  const operacao = sortear(OPERACOES_PF);
  const achado = formatarDinheiro(Math.max(1000, Math.round(estado.dinheiro / 2)));
  estado.preso = { operacao, achado };
  estado.velocidade = 0;
  noticiar(`Operação ${operacao}: PF prende o prefeito às 6h; agentes acham ${achado} em caixas de ${MARCAS.refri}`);
  if (typeof mostrarPrisao === 'function') mostrarPrisao();
}

// Depois da prisão: o vice assume (perde metade do caixa e os acordos)
function assumirVice() {
  estado.dinheiro = Math.floor(estado.dinheiro / 2);
  estado.risco = 10;
  estado.acordos = {};
  estado.mandato++;
  estado.preso = false;
  estado.velocidade = 1;
  noticiar(`Vice toma posse e promete "nova era de transparência"; ninguém acredita`);
  salvarJogo();
}

// ---------- A Patrulha sobe prédio sem licença (referência à Muzema) ----------

function construcaoIrregularDaMilicia() {
  let noticiado = false; // no máximo uma manchete por dia
  for (const t of estado.tiles) {
    const o = t.obra;
    if (!o || o.tipo !== 'casa' || !t.acesso) continue;
    const f = faccaoDoTile(t);
    if (!f || f.tipo !== 'milicia') continue;
    if (o.nivel >= 1 && o.nivel < 4 && Math.random() < 0.03) {
      o.nivel++;
      o.irregular = true;
      if (!noticiado) {
        noticiar(`${f.nome} sobe mais um andar sem licença ${zonaPorId(t.zona).no}; prefeitura "não viu"`);
        noticiado = true;
      }
    }
  }
}
