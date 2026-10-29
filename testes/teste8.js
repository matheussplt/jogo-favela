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
  await page.waitForTimeout(500);
  await page.click('#btn-fechar-ajuda');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'x0-inicio.png' });
  // abre o grupo Comércio pela tecla 5
  await page.keyboard.press('5');
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'x1-subbarra.png' });
  console.log('ferramenta após 5:', await page.evaluate(() => ui.ferramenta));
  const r = await page.evaluate(() => {
    estado.dinheiro = 80000; estado.velocidade = 0;
    for (let y = 14; y >= 4; y--) construir('escadaria', tileEm(7, y));
    for (let x = 8; x <= 13; x++) construir('escadaria', tileEm(x, 10));
    for (let x = 6; x >= 2; x--) construir('escadaria', tileEm(x, 8));
    for (let y = 13; y >= 5; y--) { construir('casa', tileEm(6, y)); construir('casa', tileEm(8, y)); }
    for (let x = 9; x <= 12; x++) { construir('casa', tileEm(x, 9)); construir('casa', tileEm(x, 11)); }
    for (let x = 5; x >= 2; x--) { construir('casa', tileEm(x, 7)); construir('casa', tileEm(x, 9)); }
    construir('caixa', tileEm(5, 11)); construir('caixa', tileEm(10, 7)); construir('caixa', tileEm(4, 5));
    const lojas = [['mercadinho', 13, 9], ['hortifruti', 13, 11], ['roupa', 8, 4], ['celular', 6, 4], ['birosca', 14, 10]];
    const res = {};
    for (const [tp, x, y] of lojas) res[tp] = construir(tp, tileEm(x, y));
    res.praca = construir('praca', tileEm(14, 12));
    res.pipocaSemPraca = podeConstruir('pipoca', tileEm(5, 13)).motivo;
    res.pipoca = construir('pipoca', tileEm(14, 13));
    construir('arvore', tileEm(9, 12)); construir('banco', tileEm(10, 12)); construir('poste', tileEm(11, 12));
    // subúrbio
    res.escadaSub = podeConstruir('escadaria', tileEm(17, 5)).motivo;
    for (const [x, y] of [[16, 4], [17, 4], [18, 4], [16, 6], [17, 5], [20, 16], [21, 16], [16, 20], [17, 21]]) construir('casa', tileEm(x, y));
    construir('mercadinho', tileEm(18, 5)); construir('celular', tileEm(16, 5)); construir('pipoca', tileEm(17, 18));
    for (let d = 0; d < 15; d++) novoDia();
    const subCasa = tileEm(16, 4);
    const loja = tileEm(13, 9);
    return { res, pop: resumo().populacao, comercio: resumo().rendaComercio, obj: estado.objetivo,
      subCasa: { nivel: subCasa.obra.nivel, agua: subCasa.agua, sat: subCasa.satisfacao, mor: subCasa.obra.moradores, zona: subCasa.zona },
      loja: { clientes: clientesDaLoja(loja), renda: rendaDaLoja(loja) } };
  });
  console.log(JSON.stringify(r, null, 1));
  await page.keyboard.press('1');
  await page.evaluate(() => { estado.hora = 11; });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'x2-cidade.png' });
  // desempenho: tempo médio de um quadro
  const ms = await page.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 30; i++) desenharCena(performance.now()); return (performance.now() - t0) / 30; });
  console.log('ms por quadro:', ms.toFixed(1));
  // zoom no comércio do morro, painel da loja
  await page.evaluate(() => { camera.zoom = 2.2; const p = projetar(13.5, 10.5, tileEm(13,10).h); camera.x = 700 - p[0]*2.2; camera.y = 470 - p[1]*2.2; ui.selecionado = tileEm(13, 9); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'x3-lojas.png' });
  // subúrbio de perto
  await page.evaluate(() => { ui.selecionado = tileEm(16, 4); camera.zoom = 2; const p = projetar(17.5, 5, 0); camera.x = 650 - p[0]*2; camera.y = 450 - p[1]*2; });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'x4-suburbio.png' });
  // noite
  await page.evaluate(() => { ui.selecionado = null; estado.hora = 21; centralizarCamera(); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'x5-noite.png' });
  // tiroteio fecha lojas
  const fech = await page.evaluate(() => { estado.disputa = { zona: tileEm(13, 9).zona, atacante: 'rubra', dias: 3 }; recalcular(); return rendaDaLoja(tileEm(13, 9)); });
  console.log('renda da loja durante tiroteio:', fech);
  // save novo e save antigo 16x16
  const compat = await page.evaluate(() => {
    salvarJogo(); const n = carregarJogo(); const ok1 = n.tiles.filter(t => t.obra).length === estado.tiles.filter(t => t.obra).length;
    const d = JSON.parse(localStorage.getItem(CONFIG.chaveSave));
    const antigo = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) antigo.push(d.tiles[y * N + x]);
    d.tiles = antigo; d.versao = 3;
    localStorage.setItem(CONFIG.chaveSave, JSON.stringify(d));
    const m = carregarJogo();
    return { ok1, antigoCarrega: !!m, casaMorro: m && m.tiles[13 * N + 6].obra && m.tiles[13 * N + 6].obra.tipo, arvoresSub: m && m.tiles.filter(t => t.obra && t.obra.tipo === 'arvore').length };
  });
  console.log('saves:', JSON.stringify(compat));
  console.log('ERROS:', erros);
  await browser.close();
})();
