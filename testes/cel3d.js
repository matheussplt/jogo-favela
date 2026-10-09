const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium, devices } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  for (const [nome, disp] of [['retrato', devices['iPhone 13']], ['deitado', devices['iPhone 13 landscape']]]) {
    const ctx = await browser.newContext({ ...disp });
    const page = await ctx.newPage();
    await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
    const erros = []; page.on('pageerror', e => erros.push(e.message));
    await page.goto(JOGO);
    await page.waitForTimeout(1000);
    await page.tap('#btn-fechar-ajuda');
    await page.evaluate(() => { estado.velocidade = 0; g3.alvo = { x: 8.5, z: 15.5 }; camera.zoom = 1.2; });
    await page.waitForTimeout(1200);
    await page.tap('.ferramenta[data-id="vias"]');
    await page.waitForTimeout(400);
    const p = await page.evaluate(() => paraTela3d(7.5, 14.5, alturaNoPonto3d(tileEm(7, 14), 0.5, 0.5)));
    await page.touchscreen.tap(p[0], p[1]);
    await page.waitForTimeout(300);
    const esc = await page.evaluate(() => tileEm(7, 14).obra && tileEm(7, 14).obra.tipo);
    // arrastar com 1 dedo (Olhar) move a câmera
    await page.tap('.ferramenta[data-id="selecionar"]');
    const a0 = await page.evaluate(() => [g3.alvo.x, g3.alvo.z]);
    await page.evaluate(() => {
      const mk = (x, y) => new Touch({ identifier: 1, target: canvas, clientX: x, clientY: y });
      const ev = (tipo, t) => canvas.dispatchEvent(new TouchEvent(tipo, { touches: t, changedTouches: t, cancelable: true, bubbles: true }));
      ev('touchstart', [mk(420, 120)]); ev('touchmove', [mk(460, 140)]); ev('touchmove', [mk(500, 160)]); ev('touchend', []);
    });
    await page.waitForTimeout(400);
    const a1 = await page.evaluate(() => [g3.alvo.x, g3.alvo.z]);
    await page.screenshot({ path: `cel3d-${nome}.png` });
    console.log(nome, { p: p.map(v => Math.round(v)), alt: await page.evaluate(() => innerHeight), esc, moveu: Math.hypot(a1[0] - a0[0], a1[1] - a0[1]).toFixed(2), erros });
    await ctx.close();
  }
  await browser.close();
})();
