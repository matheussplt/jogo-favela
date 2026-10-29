// teste rápido: abre o jogo, espera, mostra erros e tira uma foto
const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const nome = process.argv[2] || 'rapido';
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erros.push(m.text().slice(0, 300)); });
  await page.goto(JOGO);
  await page.waitForTimeout(3000);
  await page.screenshot({ path: nome + '.png' });
  console.log(erros.filter(e => !e.includes('GL Driver') && !e.includes('GPU stall')).slice(0, 8));
  await browser.close();
})();
