const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const url = process.argv[2] || JOGO;
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  await page.goto(url); await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const medir = async () => { const t0 = performance.now(); for (let i = 0; i < 8; i++) desenharCena3d(performance.now()); return Math.round((performance.now() - t0) / 8); };
    const inicial = await medir();
    camera.zoom = 0.4; await new Promise(r => setTimeout(r, 300)); const longe = await medir();
    const t0 = performance.now(); recalcular(); const rec = Math.round(performance.now() - t0);
    const t1 = performance.now(); g3.versaoMapa++; desenharCena3d(performance.now()); const terreno = Math.round(performance.now() - t1);
    return { inicial, longe, recalcular: rec, remontarTerreno: terreno };
  });
  console.log(url.includes('velho') ? 'VELHO' : 'NOVO', JSON.stringify(r));
  await browser.close();
})();
