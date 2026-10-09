const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 850 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = [];
  page.on('console', m => { if (m.type() === 'error' || m.type()==='warning') erros.push(m.text()); });
  page.on('pageerror', e => erros.push('PAGEERROR ' + e.message));
  await page.goto(JOGO);
  await page.waitForTimeout(500);
  await page.click('#btn-fechar-ajuda');
  console.log('zonas:', await page.evaluate(() => ZONAS.map(z => z.nome + ':' + contar(t => t.zona === z.id)).join(' ')));
  await page.evaluate(() => {
    estado.dinheiro = 50000; estado.velocidade = 0; estado.hora = 11;
    for (let y = 14; y >= 4; y--) construir('escadaria', tileEm(7, y));
    for (let x = 8; x <= 13; x++) construir('escadaria', tileEm(x, 10));
    for (let x = 6; x >= 2; x--) construir('escadaria', tileEm(x, 8));
    for (let y = 13; y >= 4; y--) { construir('casa', tileEm(6, y)); construir('casa', tileEm(8, y)); }
    for (let x = 9; x <= 13; x++) { construir('casa', tileEm(x, 9)); construir('casa', tileEm(x, 11)); }
    for (let x = 5; x >= 2; x--) { construir('casa', tileEm(x, 7)); construir('casa', tileEm(x, 9)); }
    construir('caixa', tileEm(5, 11)); construir('caixa', tileEm(10, 7)); construir('caixa', tileEm(4, 5)); construir('caixa', tileEm(9,5));
    construir('birosca', tileEm(14, 9));
    for (let d = 0; d < 12; d++) novoDia();
    estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa').forEach((t, i) => { for (let k = 0; k < 2 + i % 4; k++) subirAndar(t); });
    for (let d = 0; d < 5; d++) novoDia();
    estado.hora = 11;
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'v2-normal.png' });
  await page.keyboard.press('t');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'v2-territorio.png' });
  await page.keyboard.press('t');
  await page.evaluate(() => { camera.zoom = 2.4; const p = projetar(8.5, 9.5, tileEm(8,9).h); camera.x = 700 - p[0]*2.4; camera.y = 470 - p[1]*2.4; });
  await page.mouse.click(700, 440);
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'v2-zoom.png' });
  // save antigo (sem território)
  const compat = await page.evaluate(() => {
    salvarJogo();
    const d = JSON.parse(localStorage.getItem(CONFIG.chaveSave)); delete d.territorio; d.versao = 1;
    localStorage.setItem(CONFIG.chaveSave, JSON.stringify(d));
    const n = carregarJogo(); return n && JSON.stringify(n.territorio);
  });
  console.log('save v0.1 carrega com território:', compat);
  console.log('ERROS:', erros);
  await browser.close();
})();
