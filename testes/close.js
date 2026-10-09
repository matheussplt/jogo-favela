const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'cm';
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1408, height: 768 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-fechar-ajuda');
  await page.evaluate(() => {
    estado.velocidade = 0; estado.hora = 15; estado.dinheiro = 99999;
    // começo de jogo: duas escadarias subindo da avenida, uma ligação, casas dos dois lados
    const esc = [[6, 14], [6, 13], [6, 12], [6, 11], [6, 10], [6, 9], [7, 9], [8, 9], [9, 9], [10, 9], [10, 10], [10, 11], [10, 12], [10, 13], [10, 14], [3, 14], [3, 13], [3, 12], [4, 12], [5, 12]];
    for (const [x, y] of esc) tileEm(x, y).obra = { tipo: 'escadaria', nivel: 0, moradores: 0, var: x * 31 + y };
    const casas = [[5, 13], [7, 13], [7, 12], [5, 11], [7, 11], [5, 10], [7, 10], [8, 10], [9, 10], [9, 11], [11, 11], [11, 12], [9, 13], [11, 13], [7, 8], [8, 8], [9, 8], [4, 13], [2, 13], [4, 11], [2, 12]];
    casas.forEach(([x, y], i) => { tileEm(x, y).obra = { tipo: 'casa', nivel: [0, 1, 2, 3, 2, 4, 1][i % 7], moradores: 3, var: x * 977 + y * 131 }; });
    tileEm(8, 11).obra = { tipo: 'caixa', nivel: 0, moradores: 0, var: 1 };
    tileEm(9, 12).obra = { tipo: 'birosca', nivel: 0, moradores: 0, var: 2, nome: 'Bar do Zé' };
    recalcular();
  });
  const vista = async (nome, x, z, zoom, giro, incl) => {
    await page.evaluate(([x, z, zoom, giro, incl]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; }, [x, z, zoom, giro, incl]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}.png` });
  };
  await vista('c', 7, 12.5, 6, Math.PI / 4 + 0.5, -12); await vista('d', 9, 11, 5, Math.PI / 4 - 0.8, -10); await vista('trem', 12, 24, 4.5, Math.PI / 2 + 0.2, -10);
  
  console.log('erros', erros.slice(0, 5));
  await browser.close();
})();
