const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium, devices } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  for (const [nome, disp] of [['retrato', devices['iPhone 13']], ['deitado', devices['iPhone 13 landscape']]]) {
    const ctx = await browser.newContext({ ...disp });
    const page = await ctx.newPage();
    await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
    const erros = [];
    page.on('pageerror', e => erros.push(e.message));
    await page.addInitScript(() => localStorage.setItem('morro-acima-modo', 'classico')); await page.goto(JOGO);
    await page.tap('#btn-fechar-ajuda');
    await page.evaluate(() => {
      estado.dinheiro = 50000; estado.velocidade = 0; estado.hora = 11;
      for (let y = 14; y >= 8; y--) construir('escadaria', tileEm(7, y));
      for (let y = 13; y >= 8; y--) { construir('casa', tileEm(6, y)); construir('casa', tileEm(8, y)); }
      construir('caixa', tileEm(5, 11)); construir('birosca', tileEm(9, 12));
      for (let d = 0; d < 10; d++) novoDia();
      camera.zoom = 1; const p = projetar(7.5, 11.5, tileEm(7, 11).h); camera.x = innerWidth / 2 - p[0]; camera.y = innerHeight / 2 - p[1];
    });
    const [sx, sy] = await page.evaluate(() => { const t = tileEm(6, 11); const p = projetar(6.5, 11.5, t.h); return [p[0] * camera.zoom + camera.x, p[1] * camera.zoom + camera.y]; });
    await page.touchscreen.tap(sx, sy);
    await page.waitForTimeout(300);
    const painel = await page.evaluate(() => !document.getElementById('painel-info').classList.contains('escondido') && ui.selecionado && ui.selecionado.x + ',' + ui.selecionado.y);
    await page.screenshot({ path: `n-${nome}.png` });
    console.log(nome, 'painel aberto na casa:', painel, 'erros:', erros);
    await ctx.close();
  }
  await browser.close();
})();
