// Vista no mesmo enquadramento do print de referência: subúrbio com trem na frente, morro com favela atrás, Cristo ao fundo
const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'pr';
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1408, height: 768 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO);
  await page.waitForTimeout(800);
  await page.click('#btn-fechar-ajuda');
  await page.evaluate(() => {
    estado.velocidade = 0; estado.hora = 16.8; estado.dinheiro = 9e6; estado.popMaxima = 999;
    for (const a of AREAS) estado.areas[a.id] = true;
    // morro inteiro com favela (cidade "pronta" para comparar)
    for (const t of estado.tiles) {
      if (t.tipo !== 'morro') continue;
      const escada = t.x % 3 === 1 || (t.y % 5 === 2 && t.x % 2 === 0);
      t.obra = escada ? { tipo: 'escadaria', nivel: 0, moradores: 0, var: t.x * 31 + t.y } : { tipo: 'casa', nivel: 1 + (t.x * 7 + t.y * 3) % 5, moradores: 5, var: t.x * 977 + t.y * 131 };
    }
    for (const t of estado.tiles) {
      if (t.tipo !== 'suburbio') continue;
      if ((t.x * 5 + t.y * 3) % 11 === 0) { t.obra = { tipo: 'arvore', nivel: 0, moradores: 0, var: t.x + t.y }; continue; }
      t.obra = { tipo: 'casa', nivel: [1, 2, 2, 2, 3, 2, 1, 3, 2, 4][(t.x * 3 + t.y * 5) % 10], moradores: 4, var: t.x * 733 + t.y * 37 };
    }
    tileEm(9, 24).obra = { tipo: 'estacao', nivel: 0, moradores: 0, var: 5, nome: 'Estação Madureirinha' };
    tileEm(16, 13).obra = { tipo: 'birosca', nivel: 0, moradores: 0, var: 3, nome: 'Bar do Zé' };
    tileEm(18, 21).obra = { tipo: 'fabrica', nivel: 0, moradores: 0, var: 9, nome: 'Fábrica de Biscoito Glóbulo' };
    tileEm(17, 22).obra.fogo = 2;
    recalcular();
    if (transito) transito.tempo = 12;
  });
  const vista = async (nome, x, z, zoom, giro, incl, hora) => {
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${pre}-${nome}.png` });
  };
  await page.evaluate(() => { tileEm(20,20).obra = { tipo: 'escola', nivel: 0, moradores: 0, var: 3 }; tileEm(28,10).obra = { tipo: 'delegacia', nivel: 0, moradores: 0, var: 3 }; recalcular(); alternarCalor('valor'); });
  await vista('valor', 18, 18, 0.55, Math.PI / 4, 10, 15);
  await page.evaluate(() => alternarCalor('escola'));
  await vista('escola', 18, 18, 0.55, Math.PI / 4, 10, 15);
  await page.evaluate(() => alternarCalor('satisfacao'));
  await vista('satis', 14, 16, 1.0, Math.PI / 4, 4, 15);
  await page.evaluate(() => { localStorage.setItem('morro-acima-modo', 'classico'); alternarModo3d(); alternarCalor('valor'); camera.zoom = 0.5; });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: pre + '-cl.png' });
  await page.evaluate(() => localStorage.removeItem('morro-acima-modo'));
  console.log('erros', erros.slice(0, 5));
  await browser.close();
})();
