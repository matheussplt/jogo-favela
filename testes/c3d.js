const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1408, height: 768 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(JOGO);
  await page.waitForTimeout(800);
  await page.click('#btn-fechar-ajuda');
  await page.evaluate(() => { estado.velocidade = 0; estado.hora = 16.5; g3.alvo = { x: 7, z: 12 }; camera.zoom = 1.3; });
  await page.waitForTimeout(1500);
  // clicar: escolher Vias e clicar no quadrado (7,14) projetado na tela
  await page.keyboard.press('2');
  const r = await page.evaluate(() => {
    const out = {};
    let ok = 0, erro = 0;
    for (const t of estado.tiles) {
      if (t.x < 3 || t.x > 12 || t.y < 8 || t.y > 16) continue;
      const p = paraTela3d(t.x + 0.5, t.y + 0.5, alturaNoPonto3d(t, 0.5, 0.5));
      if (p[0] < 300 || p[0] > 1350 || p[1] < 90 || p[1] > 620) continue;
      if (tileNaTela(p[0], p[1]) === t) ok++; else erro++;
    }
    out.clique = { ok, erro };
    const p = paraTela3d(7.5, 14.5, alturaNoPonto3d(tileEm(7, 14), 0.5, 0.5));
    out.tela = p;
    return out;
  });
  await page.mouse.click(r.tela[0], r.tela[1]);
  await page.waitForTimeout(300);
  r.construiu = await page.evaluate(() => tileEm(7, 14).obra && tileEm(7, 14).obra.tipo);
  await page.mouse.move(r.tela[0] + 40, r.tela[1] - 30);
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'c3d-hover.png' });
  // vista cinema olhando para a serra e o Cristo
  await page.keyboard.press('Escape');
  await page.evaluate(() => { g3.alvo = { x: 22, z: 22 }; camera.zoom = 0.9; g3.inclinacaoExtra = -4; g3.giro = g3.giroAlvo = Math.PI / 4 + 0.25; });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'c3d-cinema.png' });
  // noite
  await page.evaluate(() => { estado.hora = 20.5; });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'c3d-noite.png' });
  // alternar para clássico e voltar
  await page.click('#btn-modo');
  await page.waitForTimeout(500);
  r.classico = await page.evaluate(() => !modo3dAtivo() && getComputedStyle(g3.canvas).display);
  await page.screenshot({ path: 'c3d-classico.png' });
  await page.click('#btn-modo');
  r.voltou = await page.evaluate(() => modo3dAtivo());
  console.log(JSON.stringify(r), erros);
  await browser.close();
})();
