const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = [];
  page.on('pageerror', e => erros.push('PAGEERROR ' + e.message));
  page.on('dialog', d => d.accept());
  await page.goto(JOGO);
  await page.click('#btn-fechar-ajuda');
  const tela = (x, y) => page.evaluate(([x, y]) => { const t = tileEm(x,y); const p = projetar(x+0.5, y+0.5, t.h); return [p[0]*camera.zoom+camera.x, p[1]*camera.zoom+camera.y]; }, [x, y]);
  // arrastar escadaria de (3,14) até (3,10)
  await page.keyboard.press('2');
  let [sx, sy] = await tela(3, 14); await page.mouse.move(sx, sy); await page.mouse.down();
  for (const y of [13, 12, 11, 10]) { [sx, sy] = await tela(3, y); await page.mouse.move(sx, sy, { steps: 4 }); }
  await page.mouse.up();
  console.log('escadarias conectadas:', await page.evaluate(() => contar(t => t.obra && t.conectado)));
  // pan com botão direito
  const antes = await page.evaluate(() => camera.x);
  await page.mouse.move(600, 400); await page.mouse.down({ button: 'right' }); await page.mouse.move(700, 420, { steps: 5 }); await page.mouse.up({ button: 'right' });
  console.log('pan dx:', (await page.evaluate(() => camera.x)) - antes);
  // tempo real a 3x
  await page.click('#velocidades button[data-vel="3"]');
  const h0 = await page.evaluate(() => estado.dia * 24 + estado.hora);
  await page.waitForTimeout(3000);
  const h1 = await page.evaluate(() => estado.dia * 24 + estado.hora);
  console.log('horas passadas em 3s a 3x:', h1 - h0);
  // pausa com espaço
  await page.keyboard.press(' ');
  console.log('velocidade após espaço:', await page.evaluate(() => estado.velocidade));
  // novo jogo
  await page.click('#btn-novo');
  console.log('após novo jogo:', await page.evaluate(() => ({ dia: estado.dia, din: estado.dinheiro, obras: contar(t => t.obra) })));
  console.log('ERROS:', erros);
  await browser.close();
})();
