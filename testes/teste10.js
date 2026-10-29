const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 850 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erros.push(m.text()); });
  page.on('pageerror', e => erros.push('PAGEERROR ' + e.message));
  await page.goto(JOGO);
  await page.waitForTimeout(400);
  await page.click('#btn-fechar-ajuda');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'z0-inicio.png' });
  const r = await page.evaluate(() => {
    const out = {};
    estado.dinheiro = 200000; estado.velocidade = 0;
    // limpa o lote (as árvores iniciais do subúrbio) antes de construir
    const _construir = construir;
    construir = (tp, t) => { if (t.obra && ehDecoracao(t.obra.tipo)) t.obra = null; return _construir(tp, t); };
    out.padariaAntes = podeConstruir('padaria', tileEm(9, 12)).motivo;
    // favela: escadarias e casas
    for (let y = 14; y >= 4; y--) construir('escadaria', tileEm(7, y));
    for (let x = 8; x <= 13; x++) construir('escadaria', tileEm(x, 10));
    for (let x = 6; x >= 2; x--) construir('escadaria', tileEm(x, 8));
    for (let y = 13; y >= 5; y--) { construir('casa', tileEm(6, y)); construir('casa', tileEm(8, y)); }
    for (let x = 9; x <= 12; x++) { construir('casa', tileEm(x, 9)); construir('casa', tileEm(x, 11)); }
    for (let x = 5; x >= 2; x--) { construir('casa', tileEm(x, 7)); construir('casa', tileEm(x, 9)); }
    construir('caixa', tileEm(5, 11)); construir('caixa', tileEm(10, 7)); construir('caixa', tileEm(4, 5));
    for (let d = 0; d < 8; d++) novoDia();
    out.semEmprego = JSON.stringify({ ...economia, procura: calcularProcura() });
    // comércio e transporte
    out.lojas = {};
    for (const [tp, x, y] of [['mercadinho', 13, 9], ['hortifruti', 13, 11], ['birosca', 14, 10], ['roupa', 8, 4], ['celular', 6, 4],
      ['mototaxi', 7, 3], ['mototaxi', 1, 8], ['mototaxi', 14, 9], ['onibus', 14, 14], ['padaria', 9, 8], ['salao', 11, 8]]) {
      const ok = construir(tp, tileEm(x, y));
      out.lojas[tp + x] = ok || podeConstruir(tp, tileEm(x, y)).motivo;
    }
    // subúrbio
    for (const [x, y] of [[16, 4], [17, 4], [18, 4], [16, 6], [16, 5], [18, 6], [20, 16], [21, 16], [16, 20], [17, 21]]) construir('casa', tileEm(x, y));
    construir('mercadinho', tileEm(18, 5)); construir('farmacia', tileEm(16, 8)); construir('onibus', tileEm(17, 8));
    construir('lanchonete', tileEm(20, 4)); construir('celular', tileEm(20, 6));
    out.gasMilicia = podeConstruir('gas', tileEm(12, 4)).motivo + ' | zona ' + tileEm(12, 4).zona;
    for (let d = 0; d < 40; d++) novoDia();
    const casas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa');
    out.niveisFavela = casas.filter(t => t.area === 'favela').map(t => t.obra.nivel).join('');
    out.niveisSuburbio = casas.filter(t => noSuburbio(t)).map(t => t.obra.nivel).join('');
    out.economia = JSON.stringify(economia);
    out.procura = JSON.stringify(calcularProcura());
    out.pop = resumo().populacao; out.popMax = estado.popMaxima; out.mudancas = estado.mudancasSuburbio;
    out.resumo = JSON.stringify(resumo());
    out.obj = estado.objetivo;
    // queda: fecha as lojas (demolir) e ver se casas descem
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  const queda = await page.evaluate(() => {
    const antes = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa').reduce((s, t) => s + t.obra.nivel, 0);
    for (const t of estado.tiles) if (t.obra && (ehComercio(t.obra.tipo) || ehTransporte(t))) t.obra = null;
    recalcular();
    for (let d = 0; d < 12; d++) novoDia();
    const depois = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa').reduce((s, t) => s + t.obra.nivel, 0);
    return { antes, depois };
  });
  console.log('soma dos níveis antes/depois de fechar todo o comércio:', JSON.stringify(queda));
  console.log('ERROS:', erros);
  await browser.close();
})();
