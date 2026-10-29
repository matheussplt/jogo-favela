const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1408, height: 768 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const v = (x, y) => { const t = tileEm(x, y); return [t.valor, t.fatoresValor.map(f => f.texto + ' ' + f.valor).join(', ')]; };
    const t0 = performance.now(); for (let i = 0; i < 10; i++) recalcular(); const ms = (performance.now() - t0) / 10;
    return { ms, morro: v(6, 10), perto: v(17, 17), meio: v(26, 20), longe: v(50, 10), praia: v(56, 56), resumo: resumo() };
  });
  console.log(JSON.stringify(r, null, 1), erros);
  await browser.close();
})();
