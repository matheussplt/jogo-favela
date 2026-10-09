const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'car';
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1408, height: 768 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-fechar-ajuda');
  await page.evaluate(() => {
    estado.velocidade = 1; estado.hora = 16;
    for (const t of estado.tiles) {
      if (t.tipo !== 'suburbio' || t.x > 30 || t.y > 30) continue;
      if ((t.x * 5 + t.y * 3) % 9 === 0) continue;
      t.obra = { tipo: 'casa', nivel: [1, 2, 2, 1, 3, 2, 1][(t.x * 3 + t.y * 5) % 7], moradores: 4, var: t.x * 733 + t.y * 37 };
    }
    tileEm(20, 18).obra = { tipo: 'birosca', nivel: 0, moradores: 0, var: 7, nome: 'Bar do Zé' };
    tileEm(22, 21).obra = { tipo: 'lanchonete', nivel: 0, moradores: 0, var: 3, nome: 'Lanchonete' };
    recalcular(); transito = null;
  });
  const vista = async (nome, x, z, zoom, giro, incl) => {
    await page.evaluate(([x, z, zoom, giro, incl]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; }, [x, z, zoom, giro, incl]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}.png` });
  };
  await vista('perto', 19.5, 19.2, 4, Math.PI / 4 + 0.9, 2);
  await vista('rua', 21, 20, 3, Math.PI / 4 - 0.4, 4);
  await vista('geral', 22, 20, 1.4, Math.PI / 4 + 0.2, 6);
  console.log('erros', erros.slice(0, 5));
  await browser.close();
})();
