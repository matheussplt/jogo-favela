const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  await page.addInitScript(() => localStorage.setItem('morro-acima-modo', 'classico')); await page.goto(JOGO);
  await page.click('#btn-fechar-ajuda');
  const r = await page.evaluate(() => {
    ui.ferramenta = 'escadaria';
    let ok = 0, erro = 0;
    for (const t of estado.tiles) {
      const p = noChao(t, 0.5, 0.5);
      const sx = p[0] * camera.zoom + camera.x, sy = p[1] * camera.zoom + camera.y;
      if (tileNaTela(sx, sy) === t) ok++; else erro++;
    }
    return { ok, erro };
  });
  console.log(r);
  await browser.close();
})();
