const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 850 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' ' + e.stack.split('\n')[1]));
  await page.goto(JOGO);
  await page.waitForTimeout(400);
  await page.click('#btn-fechar-ajuda');
  await page.evaluate(() => { estado.hora = 11; camera.zoom = 0.4; centralizarCamera(); camera.zoom = 0.38; const p = projetar(18, 18, 0); camera.x = 700 - p[0] * 0.38; camera.y = 450 - p[1] * 0.38; });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'm1-geral.png' });
  const r = await page.evaluate(() => {
    estado.dinheiro = 99999; estado.popMaxima = 300;
    const out = {};
    out.travado = podeConstruir('casa', tileEm(20, 28)).motivo;
    out.comprou = comprarArea('trem') && comprarArea('canal') && comprarArea('orla');
    // estação na beira do trilho (y = 24, encostada no 25)
    demolir(tileEm(9, 24)); out.estacao = construir('estacao', tileEm(9, 24)) || podeConstruir('estacao', tileEm(9, 24)).motivo;
    // ruas novas: do (16,20) [rua x=15? não] — a partir da rua y=19 descendo em x=17
    const feitas = [];
    for (const [x, y] of [[17, 20], [17, 21], [17, 22]]) { const t = tileEm(x, y); feitas.push(construir('rua', t) || podeConstruir('rua', t).motivo); }
    out.ruas = feitas;
    out.ruaSoltas = podeConstruir('rua', tileEm(21, 21)).motivo;
    out.casaRuaNova = (demolir(tileEm(18, 21)), construir('casa', tileEm(18, 21)), tileEm(18, 21).acesso);
    out.demolirRua = demolir(tileEm(17, 22)) && tileEm(17, 22).tipo;
    salvarJogo();
    return out;
  });
  console.log(JSON.stringify(r));
  await page.reload(); await page.waitForTimeout(400);
  console.log('após recarregar:', await page.evaluate(() => [JSON.stringify(estado.areas), tileEm(17, 21).tipo, tileEm(17, 21).area, tileEm(9, 24).obra && tileEm(9, 24).obra.tipo]));
  await page.evaluate(() => { estado.hora = 11; estado.velocidade = 1; const p = projetar(10, 25, 0); camera.zoom = 1.3; camera.x = 700 - p[0] * 1.3; camera.y = 425 - p[1] * 1.3; });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'm2-trem.png' });
  await page.evaluate(() => { const p = projetar(30, 22, 0); camera.zoom = 1.3; camera.x = 700 - p[0] * 1.3; camera.y = 425 - p[1] * 1.3; });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'm3-canal.png' });
  await page.evaluate(() => { const p = projetar(18, 21, 0); camera.zoom = 1.6; camera.x = 700 - p[0] * 1.6; camera.y = 425 - p[1] * 1.6; });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'm4-rua.png' });
  console.log('erros', erros);
  await browser.close();
})();
