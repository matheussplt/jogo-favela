const { JOGO, EMBRULHADO } = require('./caminhos');
const { chromium, devices } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 760 } });
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(JOGO);
  await page.waitForTimeout(300);
  await page.evaluate(() => { estado.versao = 5; estado.objetivo = 12; salvarJogo(); });
  await page.reload();
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => ({ obj: estado.objetivo, texto: OBJETIVOS[estado.objetivo].texto, noticia: estado.noticias[0].texto, versao: estado.versao,
    barra: document.getElementById('barra-ferramentas').getBoundingClientRect().width }));
  console.log(r, erros);
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const m = await ctx.newPage();
  m.on('pageerror', e => erros.push(e.message));
  await m.goto(EMBRULHADO);
  await m.waitForTimeout(400);
  console.log('celular ok', erros);
  await browser.close();
})();
