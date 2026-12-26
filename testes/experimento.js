// Experimento controlado (nov/2026): jogo atual (v0.8.7) × economia com pressão + crescer para cima com consequências.
// Robôs com estratégias diferentes jogam os mesmos dias com a mesma sorte. Se as decisões importam,
// as estratégias devem terminar DIFERENTES (e a boa estratégia continua a crescer).
// Uso: node testes/experimento.js [DIAS] [SEMENTES]   ex.: node testes/experimento.js 120 2
// Também calcula, só como conceito (não mexe no jogo), quanto o prefeito teria de votos a cada "mandato" de 40 dias.
const { JOGO } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const DIAS = Number(process.argv[2] || 120);
const SEMENTES = [12345, 777, 4242].slice(0, Number(process.argv[3] || 2));
const ESTRATEGIAS = ['equilibrada', 'so-casas', 'vertical'];

(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.addInitScript(() => { localStorage.setItem('morro-acima-qualidade', 'baixa'); localStorage.setItem('morro-acima-modo', 'classico'); });
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  const linhas = [];
  for (const modo of ['atual', 'novo']) for (const estrategia of ESTRATEGIAS) for (const semente of SEMENTES) {
    await page.goto(JOGO); await page.waitForTimeout(500);
    const r = await page.evaluate(({ DIAS, modo, estrategia, semente }) => {
      CONFIG.equilibrio.ativo = modo === 'novo';
      apagarJogo(); estado = novoEstado(); recalcular(); estado.velocidade = 0;
      Math.random = (() => { let s = semente; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
      window.avisar = () => {}; window.noticiar = () => {};
      const tenta = (tipo, t) => t && podeConstruir(tipo, t).ok && construir(tipo, t);
      const casas = () => estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa');
      const lojasTipos = ['birosca', 'mercadinho', 'hortifruti', 'roupa', 'celular', 'padaria', 'salao', 'acougue', 'bebidas', 'lanchonete', 'farmacia'];
      const so = estrategia === 'so-casas', vert = estrategia === 'vertical';
      let minDinheiro = estado.dinheiro, diasNegativos = 0, desceram = 0, subidasPagas = 0;
      const mandatos = []; let popInicioMandato = 0;
      const ev = window.evoluirCasas;
      window.evoluirCasas = function () { const antes = casas().reduce((s, t) => s + t.obra.nivel, 0); ev(); const depois = casas().reduce((s, t) => s + t.obra.nivel, 0); if (depois < antes) desceram += antes - depois; };
      for (let dia = 1; dia <= DIAS; dia++) {
        if (!so) for (const a of AREAS) if (!estado.areas[a.id] && podeComprarArea(a.id).ok && estado.dinheiro > a.custo * 1.5) comprarArea(a.id);
        let orcamento = 40;
        while (orcamento-- > 0) {
          if (estado.dinheiro < 150) break;
          const cs = casas(); let fez = false;
          const esc = estado.tiles.find(t => t.tipo === 'morro' && !t.obra && t.x % 3 === 1 && vizinhos4(t).some(v => v.conectado) && podeConstruir('escadaria', t).ok);
          const lote = estado.tiles.find(t => !t.obra && (t.tipo === 'morro' || t.tipo === 'suburbio') && t.x % 3 !== 1 &&
            vizinhos4(t).some(v => v.conectado || v.tipo === 'rua') && podeConstruir('casa', t).ok && (t.area === 'favela' || cs.length > 12));
          const semAgua = cs.find(t => !t.agua && t.acesso);
          const sat = resumo().satisfacao;
          const desemprego = economia.trabalhadores ? 1 - economia.empregados / economia.trabalhadores : 0;
          if (semAgua) {
            const alvo = estado.tiles.filter(t => !t.obra && t.tipo === 'morro' && distancia(t, semAgua) <= 2).find(t => podeConstruir('caixa', t).ok);
            if (alvo) fez = tenta('caixa', alvo);
          }
          // vertical: gasta em "Subir nível" antes de tudo (mais gente no mesmo lote)
          if (!fez && vert) { const c = cs.find(t => podeSubir(t).ok && estado.dinheiro - podeSubir(t).custo > 300); if (c) { fez = subirAndar(c); subidasPagas++; } }
          if (!fez && !so && cs.length > 4 && desemprego > 0.4) {
            const c = cs.find(t => t.acesso && !t.acessoFora && t.trabalhadores);
            if (c) for (const tipo of c.area === 'favela' ? ['mototaxi', 'onibus'] : ['onibus', 'van']) {
              const alvo = estado.tiles.filter(t => !t.obra && distancia(t, c) <= 3).find(t => podeConstruir(tipo, t).ok);
              if (alvo && tenta(tipo, alvo)) { fez = true; break; }
            }
          }
          if (!fez && !so && cs.length && (dia % 2 === 0 || desemprego > 0.5)) {
            const c = cs.find(t => t.acesso && Object.keys(t.comercioPerto).length < 3);
            if (c) {
              const tipo = lojasTipos.find(tp => !c.comercioPerto[tp] && desbloqueado(tp));
              const alvo = estado.tiles.filter(t => !t.obra && distancia(t, c) <= 2 && vizinhos4(t).some(v => v.conectado || v.tipo === 'rua')).find(t => tipo && podeConstruir(tipo, t).ok);
              if (alvo) fez = tenta(tipo, alvo);
            }
          }
          if (!fez && !so && estado.dinheiro > 2500) {
            for (const tipo of ['ete', 'escola', 'bombeiros', 'delegacia', 'elevatoria', 'estacao', 'galpao', 'fabrica', 'praca']) {
              const ja = estado.tiles.filter(t => t.obra && t.obra.tipo === tipo).length;
              if (ja >= 1 + Math.floor(cs.length / 40)) continue;
              const c = cs.find(t => t.acesso && (tipo === 'escola' ? !t.escola : tipo === 'bombeiros' ? !t.bombeiro : tipo === 'delegacia' ? !t.policia : tipo === 'elevatoria' ? !t.esgoto : true)) || cs[0];
              if (!c) break;
              const alvo = estado.tiles.filter(t => !t.obra && distancia(t, c) <= 5).find(t => podeConstruir(tipo, t).ok);
              if (alvo && tenta(tipo, alvo)) { fez = true; break; }
            }
          }
          if (!fez && esc && (cs.length > estado.tiles.filter(t => t.obra && t.obra.tipo === 'escadaria').length * 1.2 || !lote)) fez = tenta('escadaria', esc);
          if (!fez && lote && sat >= 45) fez = tenta('casa', lote);
          if (!fez) break;
        }
        if (dia === 5) estado.licitacoesAssinadas = 1;
        novoDia();
        const r = resumo();
        minDinheiro = Math.min(minDinheiro, estado.dinheiro);
        if (r.saldo < 0) diasNegativos++;
        // CONCEITO de eleição (não mexe no jogo): a cada 40 dias, quantos votos o prefeito teria?
        if (dia % 40 === 0) {
          const emp = economia.trabalhadores ? economia.empregados / economia.trabalhadores : 0;
          const cresc = popInicioMandato ? Math.min(1, (r.populacao / popInicioMandato - 1)) : 1;
          const votos = Math.round(0.45 * r.satisfacao + 25 * emp + 0.15 * r.seguranca + 15 * Math.max(0, cresc) - 0.3 * (estado.risco || 0));
          mandatos.push(votos); popInicioMandato = r.populacao;
        }
      }
      const r = resumo(), cs = casas();
      const fav = cs.filter(t => t.area === 'favela');
      const popFav = fav.reduce((s, t) => s + t.obra.moradores, 0);
      const popAlta = fav.filter(t => t.obra.nivel >= 3).reduce((s, t) => s + t.obra.moradores, 0);
      return {
        dinheiro: Math.round(estado.dinheiro), minDinheiro: Math.round(minDinheiro), saldoDia: r.saldo, custoUrbano: r.custoUrbano || 0,
        casas: cs.length,
        pop: r.populacao, sat: r.satisfacao, emprego: economia.trabalhadores ? Math.round(100 * economia.empregados / economia.trabalhadores) : 0,
        objetivo: estado.objetivo, diasNegativos, desceram, subidasPagas,
        favelaAltaPct: popFav ? Math.round(100 * popAlta / popFav) : 0, semAguaPorLimite: cs.filter(t => t.faltaAgua).length,
        votos: mandatos,
      };
    }, { DIAS, modo, estrategia, semente });
    linhas.push({ modo, estrategia, semente, ...r });
    console.log(JSON.stringify(linhas[linhas.length - 1]));
  }
  // resumo: média por modo × estratégia
  console.log('\nmodo   estrategia   dinheiro  min  saldo/dia  pop  sat  emp%  obj  diasNeg  desceram  favelaAlta%  votos(40/80/120)');
  for (const modo of ['atual', 'novo']) for (const e of ESTRATEGIAS) {
    const g = linhas.filter(l => l.modo === modo && l.estrategia === e);
    const m = k => Math.round(g.reduce((s, l) => s + l[k], 0) / g.length);
    const v = [0, 1, 2].map(i => Math.round(g.reduce((s, l) => s + (l.votos[i] || 0), 0) / g.length)).join('/');
    console.log([modo, e.padEnd(11), m('dinheiro'), m('minDinheiro'), m('saldoDia'), m('pop'), m('sat'), m('emprego'), m('objetivo'), m('diasNegativos'), m('desceram'), m('favelaAltaPct'), v].join('  '));
  }
  console.log('erros', erros.slice(0, 3));
  await browser.close();
})();
