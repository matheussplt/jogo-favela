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
  await page.waitForTimeout(800);
  await page.screenshot({ path: 's1-ajuda.png' });
  await page.click('#btn-fechar-ajuda');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 's2-inicio.png' });
  // info sobre terreno
  const info = await page.evaluate(() => {
    const mata = estado.tiles.filter(t=>t.tipo==='mata').length;
    const ing = estado.tiles.filter(t=>ehIngreme(t)).length;
    return { mata, ing, maxH: Math.max(...estado.tiles.map(t=>t.h)) };
  });
  console.log('terreno', info);
  // construir via simulação: escadaria subindo de (7,15) até (7,8), casas dos lados
  const r = await page.evaluate(() => {
    estado.dinheiro = 20000;
    for (let y = 14; y >= 6; y--) construir('escadaria', tileEm(7, y));
    for (let x = 8; x <= 12; x++) construir('escadaria', tileEm(x, 10));
    for (let y = 13; y >= 6; y--) { construir('casa', tileEm(6, y)); construir('casa', tileEm(8, y)); }
    for (let x = 9; x <= 12; x++) { construir('casa', tileEm(x, 9)); construir('casa', tileEm(x, 11)); }
    construir('caixa', tileEm(5, 10));
    construir('caixa', tileEm(10, 8));
    construir('birosca', tileEm(13, 10));
    // simular dias
    for (let d = 0; d < 15; d++) novoDia();
    // subir andares
    const casas = estado.tiles.filter(t=>t.obra && t.obra.tipo==='casa');
    casas.forEach((t,i) => { const alvo = i % 6; for (let k=0;k<alvo;k++) subirAndar(t); });
    for (let d = 0; d < 10; d++) novoDia();
    return { res: resumo(), obj: estado.objetivo, dinheiro: estado.dinheiro };
  });
  console.log(JSON.stringify(r));
  await page.waitForTimeout(500);
  await page.screenshot({ path: 's3-construido.png' });
  // noite
  await page.evaluate(() => { estado.hora = 21; estado.velocidade = 0; });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 's4-noite.png' });
  await page.evaluate(() => { estado.hora = 18; });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 's5-tarde.png' });
  // zoom e selecionar uma casa clicando
  await page.evaluate(() => { estado.hora = 11; camera.zoom = 2; const p = projetar(8.5, 9.5, tileEm(8,9).h); camera.x = 700 - p[0]*2; camera.y = 450 - p[1]*2; });
  await page.mouse.click(700, 430);
  await page.waitForTimeout(400);
  await page.screenshot({ path: 's6-zoom.png' });
  // salvar e recarregar
  await page.evaluate(() => salvarJogo());
  await page.waitForTimeout(6000);   // o navegador demora a gravar o save no disco: recarregar logo dava "false" às vezes
  const antes = await page.evaluate(() => JSON.stringify(resumo()));
  await page.reload();
  await page.waitForTimeout(600);
  const depois = await page.evaluate(() => JSON.stringify(resumo()));
  console.log('save ok?', antes === depois, antes, depois);
  console.log('ERROS:', erros);
  await browser.close();
})();
