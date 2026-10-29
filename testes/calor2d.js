const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1408, height: 768 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  await page.addInitScript(() => localStorage.setItem('morro-acima-modo', 'classico'));
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-fechar-ajuda');
  await page.evaluate(() => {
    estado.velocidade = 0; estado.hora = 14;
    for (const t of estado.tiles) if (t.tipo === 'suburbio' && t.x < 30 && t.y < 24 && (t.x + t.y) % 3) t.obra = { tipo: 'casa', nivel: 2, moradores: 4, var: t.x * 7 + t.y };
    recalcular(); alternarCalor('valor');
    const [px, py] = projetar(20, 18, 0); camera.zoom = 1; camera.x = innerWidth / 2 - px; camera.y = innerHeight / 2 - py;
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'c2d.png' });
  console.log(erros);
  await browser.close();
})();
