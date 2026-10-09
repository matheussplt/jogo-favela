const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium, devices } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  for (const [nome, disp] of [['retrato', devices['iPhone 13']], ['deitado', devices['iPhone 13 landscape']]]) {
    const ctx = await browser.newContext({ ...disp });
    const page = await ctx.newPage();
    await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
    const erros = [];
    page.on('pageerror', e => erros.push('PAGEERROR ' + e.message));
    await page.addInitScript(() => localStorage.setItem('morro-acima-modo', 'classico')); await page.goto(JOGO);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `m-${nome}-0.png` });
    await page.tap('#btn-fechar-ajuda');
    await page.waitForTimeout(300);
    // tela do tile em CSS px
    const tela = (x, y) => page.evaluate(([x, y]) => { const t = tileEm(x, y); const p = projetar(x + 0.5, y + 0.5, t.h); return [p[0] * camera.zoom + camera.x, p[1] * camera.zoom + camera.y]; }, [x, y]);
    // 1. tocar: escolhe escadaria pela barra e toca no mapa
    await page.tap('.ferramenta[data-id="vias"]');
    // (a segunda barra de Vias abre embaixo: põe o quadrado no meio da tela)
    await page.evaluate(() => { const p = projetar(7.5, 14.5, tileEm(7, 14).h); camera.x = innerWidth / 2 - p[0] * camera.zoom; camera.y = innerHeight * 0.35 - p[1] * camera.zoom; });
    let [sx, sy] = await tela(7, 14);
    await page.touchscreen.tap(sx, sy);
    const esc = await page.evaluate(() => tileEm(7, 14).obra && tileEm(7, 14).obra.tipo);
    // 2. arrastar com 1 dedo (ferramenta Olhar) move a câmera
    await page.tap('.ferramenta[data-id="selecionar"]');
    const cam0 = await page.evaluate(() => [camera.x, camera.y]);
    await page.evaluate(() => {
      const mk = (x, y) => new Touch({ identifier: 1, target: canvas, clientX: x, clientY: y });
      const ev = (tipo, toques) => canvas.dispatchEvent(new TouchEvent(tipo, { touches: toques, changedTouches: toques, cancelable: true, bubbles: true }));
      ev('touchstart', [mk(200, 300)]); ev('touchmove', [mk(240, 330)]); ev('touchmove', [mk(280, 360)]); ev('touchend', []);
    });
    const cam1 = await page.evaluate(() => [camera.x, camera.y]);
    // 3. pinça com 2 dedos aumenta o zoom
    const z0 = await page.evaluate(() => camera.zoom);
    await page.evaluate(() => {
      const mk = (id, x, y) => new Touch({ identifier: id, target: canvas, clientX: x, clientY: y });
      const ev = (tipo, toques) => canvas.dispatchEvent(new TouchEvent(tipo, { touches: toques, changedTouches: toques, cancelable: true, bubbles: true }));
      ev('touchstart', [mk(1, 180, 300), mk(2, 220, 300)]);
      ev('touchmove', [mk(1, 140, 300), mk(2, 260, 300)]);
      ev('touchend', []);
    });
    const z1 = await page.evaluate(() => camera.zoom);
    // 4. tocar numa casa abre o painel
    await page.evaluate(() => { estado.dinheiro = 5000; construir('casa', tileEm(6, 14)); });
    [sx, sy] = await tela(6, 14);
    await page.touchscreen.tap(sx, sy);
    await page.waitForTimeout(300);
    const painel = await page.evaluate(() => !document.getElementById('painel-info').classList.contains('escondido'));
    await page.screenshot({ path: `m-${nome}-1.png` });
    // 5. segunda barra (comércio)
    await page.tap('.ferramenta[data-id="comercio"]');
    await page.waitForTimeout(200);
    await page.screenshot({ path: `m-${nome}-2.png` });
    console.log(nome, JSON.stringify({ esc, pan: [cam1[0] - cam0[0], cam1[1] - cam0[1]], zoom: [z0.toFixed(2), z1.toFixed(2)], painel, erros }));
    await ctx.close();
  }
  await browser.close();
})();
