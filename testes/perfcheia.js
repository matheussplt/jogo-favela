const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  await page.goto(JOGO); await page.waitForTimeout(1200);
  const r = await page.evaluate(async () => {
    for (const t of estado.tiles) { if (t.tipo !== 'morro') continue; const e = t.x % 4 === 1; t.obra = e ? { tipo: 'escadaria', nivel: 0, moradores: 0, var: t.x } : { tipo: 'casa', nivel: (t.x + t.y) % 6, moradores: 3, var: t.x * 97 + t.y }; }
    recalcular();
    const t0 = performance.now(); desenharCena3d(performance.now()); const montar = Math.round(performance.now() - t0);
    camera.zoom = 1; await new Promise(r => setTimeout(r, 300));
    const t1 = performance.now(); for (let i = 0; i < 8; i++) desenharCena3d(performance.now()); const quadro = Math.round((performance.now() - t1) / 8);
    return { montarFavelaInteira: montar, msPorQuadro: quadro, obras: g3.obras.size };
  });
  console.log(JSON.stringify(r)); await browser.close();
})();
