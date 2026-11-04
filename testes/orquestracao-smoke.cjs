// Regressão mínima desktop: falhas produzem exit code != 0.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  try {
    for (const arquivo of ['index.html', 'dist/morro-acima.html']) {
      const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const page = await context.newPage();
      const erros = [];
      page.on('pageerror', e => erros.push(e.message));
      await page.addInitScript(() => {
        localStorage.setItem('morro-acima-modo', 'classico');
        localStorage.setItem('morro-acima-qualidade', 'baixa');
      });
      await page.goto(pathToFileURL(path.resolve(__dirname, '..', arquivo)).href);
      await page.waitForFunction(() => typeof estado !== 'undefined' && estado.tiles?.length > 0);
      await page.locator('#btn-fechar-ajuda').click();
      assert.equal(await page.evaluate(() => !!estado.modoTeste), false);
      await page.evaluate(() => { abrirAjuda(); document.getElementById('btn-modo-teste').click(); });
      await page.waitForFunction(() => estado.modoTeste === true);
      const resultado = await page.evaluate(() => {
        estado.velocidade = 0;
        for (let i = 0; i < 3; i++) novoDia();
        salvarJogo();
        const salvo = carregarJogo();
        return { casas: estado.tiles.filter(t => t.obra?.tipo === 'casa').length, populacao: resumo().populacao,
          dia: estado.dia, salvoDia: salvo.dia, salvoTeste: salvo.modoTeste, finito: Number.isFinite(estado.dinheiro) };
      });
      assert.ok(resultado.casas > 0 && resultado.populacao > 0);
      assert.equal(resultado.dia, resultado.salvoDia);
      assert.equal(resultado.salvoTeste, true);
      assert.equal(resultado.finito, true);
      assert.deepEqual(erros, []);
      console.log(`${arquivo}: início, cidade de teste, 3 dias e save OK`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
