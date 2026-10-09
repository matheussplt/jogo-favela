const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 's';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 850 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await page.goto(JOGO);
  await page.waitForTimeout(400);
  await page.click('#btn-fechar-ajuda');
  const r = await page.evaluate(() => {
    estado.velocidade = 0; estado.hora = 10; estado.dinheiro = 999999; estado.popMaxima = 999;
    const log = [];
    const tenta = (tipo, x, y) => { const t = tileEm(x, y); if (t.obra) demolir(t); const ok = construir(tipo, t); log.push(tipo + '@' + x + ',' + y + ':' + (ok ? 'ok' : podeConstruir(tipo, t).motivo)); };
    // subúrbio: quarteirão 16-18 x 16-18 (ruas em 15, 19)
    tenta('ete', 16, 16); tenta('escola', 18, 16); tenta('shopping', 16, 18);
    tenta('delegacia', 20, 16); tenta('bombeiros', 22, 16); tenta('ciep', 20, 18);
    tenta('galpao', 16, 20); tenta('fabrica', 18, 20); tenta('elevatoria', 22, 18);
    for (const [x, y] of [[17, 20], [20, 20], [21, 20], [22, 20], [16, 22], [17, 22], [18, 22], [20, 22]]) tenta('casa', x, y);
    // morro
    for (let y = 14; y >= 6; y--) tenta('escadaria', 7, y);
    tenta('largo', 8, 13); tenta('birosca', 6, 13); tenta('mercadinho', 8, 12); tenta('cabine', 6, 11); tenta('escola', 8, 10);
    tenta('elevatoria', 6, 10); tenta('casa', 6, 12); tenta('casa', 8, 11); tenta('casa', 6, 9); tenta('casa', 8, 9);
    for (let i = 0; i < 6; i++) novoDia();
    const casa = tileEm(17, 20);
    return { log, casa: { esgoto: casa.esgoto, escola: casa.escola, policia: casa.policia, bombeiro: casa.bombeiro, poluicao: casa.poluicao, fat: fatoresSatisfacao(casa) },
      largoPolo: tileEm(6, 13).polo, renda: rendaDaLoja(tileEm(6, 13)), fabrica: localFuncionando(tileEm(18, 20)), res: resumo(), procura: calcularProcura() };
  });
  console.log(JSON.stringify(r, null, 1));
  await page.waitForTimeout(300);
  await page.evaluate(() => { const p = projetar(19, 19, 0); camera.zoom = 1.1; camera.x = 700 - p[0] * 1.1; camera.y = 425 - p[1] * 1.1; });
  await page.waitForTimeout(200);
  await page.screenshot({ path: pre + '1-suburbio.png' });
  await page.evaluate(() => { const p = projetar(7.5, 11.5, tileEm(7, 11).h); camera.zoom = 1.6; camera.x = 700 - p[0] * 1.6; camera.y = 425 - p[1] * 1.6; });
  await page.waitForTimeout(200);
  await page.screenshot({ path: pre + '2-morro.png' });
  await page.keyboard.press('p');
  await page.waitForTimeout(200);
  await page.screenshot({ path: pre + '3-barra.png' });
  console.log('erros', erros);
  await browser.close();
})();
