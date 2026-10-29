// Robô que joga sozinho (estratégia simples e gananciosa) para afinar a economia
const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const DIAS = Number(process.argv[2] || 150);
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  await page.addInitScript(() => localStorage.setItem('morro-acima-modo', 'classico'));
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(600);
  const log = await page.evaluate((DIAS) => {
    apagarJogo(); estado = novoEstado(); recalcular();
    estado.velocidade = 0;
    Math.random = (() => { let s = 12345; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
    window.avisar = () => {}; window.noticiar = () => {};
    const tenta = (tipo, t) => t && podeConstruir(tipo, t).ok && construir(tipo, t);
    const casas = () => estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa');
    const lojasTipos = ['birosca', 'mercadinho', 'hortifruti', 'roupa', 'celular', 'padaria', 'salao', 'acougue', 'bebidas', 'lanchonete', 'farmacia'];
    const linhas = [];
    for (let dia = 1; dia <= DIAS; dia++) {
      // compra áreas quando dá (deixando dinheiro para obras)
      for (const a of AREAS) if (!estado.areas[a.id] && podeComprarArea(a.id).ok && estado.dinheiro > a.custo * 1.5) comprarArea(a.id);
      let orcamento = 40;
      while (orcamento-- > 0) {
        const reserva = 150;
        if (estado.dinheiro < reserva) break;
        const cs = casas();
        let fez = false;
        // 1. escadarias em colunas no morro (x % 3 === 1), subindo a partir da avenida
        const esc = estado.tiles.find(t => t.tipo === 'morro' && !t.obra && t.x % 3 === 1 && vizinhos4(t).some(v => v.conectado) && podeConstruir('escadaria', t).ok);
        // 2. casas com acesso possível (morro e subúrbio)
        const lote = estado.tiles.find(t => !t.obra && (t.tipo === 'morro' || t.tipo === 'suburbio') && t.x % 3 !== 1 &&
          vizinhos4(t).some(v => v.conectado || v.tipo === 'rua') && podeConstruir('casa', t).ok && (t.area === 'favela' || cs.length > 12));
        const semAgua = cs.find(t => !t.agua && t.acesso);
        const sat = resumo().satisfacao;
        const desemprego = economia.trabalhadores ? 1 - economia.empregados / economia.trabalhadores : 0;
        if (semAgua) {
          const alvo = estado.tiles.filter(t => !t.obra && t.tipo === 'morro' && distancia(t, semAgua) <= 2).find(t => podeConstruir('caixa', t).ok);
          if (alvo) fez = tenta('caixa', alvo);
        }
        // emprego primeiro quando falta (transporte para os empregos lá fora, depois lojas)
        if (!fez && cs.length > 4 && desemprego > 0.4) {
          const c = cs.find(t => t.acesso && !t.acessoFora && t.trabalhadores);
          if (c) {
            for (const tipo of c.area === 'favela' ? ['mototaxi', 'onibus'] : ['onibus', 'van']) {
              const alvo = estado.tiles.filter(t => !t.obra && distancia(t, c) <= 3).find(t => podeConstruir(tipo, t).ok);
              if (alvo && tenta(tipo, alvo)) { fez = true; break; }
            }
          }
        }
        if (!fez && cs.length && (dia % 2 === 0 || desemprego > 0.5)) {
          const c = cs.find(t => t.acesso && Object.keys(t.comercioPerto).length < 3);
          if (c) {
            const tipo = lojasTipos.find(tp => !c.comercioPerto[tp] && desbloqueado(tp));
            const alvo = estado.tiles.filter(t => !t.obra && distancia(t, c) <= 2 && vizinhos4(t).some(v => v.conectado || v.tipo === 'rua')).find(t => tipo && podeConstruir(tipo, t).ok);
            if (alvo) fez = tenta(tipo, alvo);
          }
        }
        if (!fez && estado.dinheiro > 2500) {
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
      if (dia === 5) estado.licitacoesAssinadas = 1; // o jogador assina uma licitação pequena (para os objetivos andarem)
      novoDia();
      if (dia % 10 === 0 || dia === 1) {
        const r = resumo(), cs = casas();
        const niv = {};
        for (const t of cs) { const k = (noSuburbio(t) ? 'S' : 'F') + t.obra.nivel; niv[k] = (niv[k] || 0) + 1; }
        const vm = cs.length ? Math.round(cs.reduce((s, t) => s + (t.valor || 0), 0) / cs.length) : 0;
        linhas.push(`dia ${dia}: R$ ${Math.round(estado.dinheiro)} saldo ${r.saldo} (imp ${r.impostos} iptu ${r.iptu} com ${r.rendaComercio} ind ${r.rendaIndustria} desp ${r.despesa}) pop ${r.populacao} sat ${r.satisfacao} emp ${economia.empregados}/${economia.trabalhadores} valor ${vm} obj ${estado.objetivo} áreas ${Object.keys(estado.areas).length} níveis ${JSON.stringify(niv)}`);
      }
    }
    return linhas;
  }, DIAS);
  console.log(log.join('\n'));
  console.log('erros', erros.slice(0, 3));
  await browser.close();
})();
