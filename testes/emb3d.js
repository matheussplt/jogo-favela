const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium, devices } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  for (const [nome, opc] of [['pc', { viewport: { width: 1408, height: 768 } }], ['cel', devices['iPhone 13']]]) {
    const ctx = await browser.newContext(opc);
    const page = await ctx.newPage();
    await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
    const erros = []; page.on('pageerror', e => erros.push(e.message));
    await page.goto(EMBRULHADO);
    await page.waitForTimeout(2500);
    await page.evaluate(() => { document.getElementById('btn-fechar-ajuda').click(); });
    await page.waitForTimeout(1500);
    const m = await page.evaluate(() => modo3dAtivo());
    await page.screenshot({ path: `emb-${nome}.png` });
    console.log(nome, '3D:', m, erros);
    await ctx.close();
  }
  await browser.close();
})();
