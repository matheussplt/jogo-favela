// v0.8.7: fotos de perto da água do canal passando por baixo da rua (laje + corrimão azul)
// e da passarela da estação (atravessa os 2 trilhos e desce de escada na calçada do outro lado).
// Uso (de uma pasta de saída):  node /caminho/jogo-favela/testes/ponte.js [prefixo]
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'ponte';
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  const info = await page.evaluate(() => {
    estado.velocidade = 0; estado.hora = 15;
    const est = estado.tiles.filter(t => t.obra && t.obra.tipo === 'estacao').map(t => [t.x, t.y]);
    const pontes = estado.tiles.filter(t => t.ponte).map(t => [t.x, t.y, t.tipo]);
    return { est, pontes };
  });
  console.log(JSON.stringify(info));
  // o clique em cima da laje acha a rua da ponte
  const clique = await page.evaluate(async () => {
    g3.alvo = { x: 30.5, z: 23.5 }; camera.zoom = 5; g3.giro = g3.giroAlvo = Math.PI / 4; g3.inclinacaoExtra = 0;
    await new Promise(r => setTimeout(r, 2500));
    const v = new THREE.Vector3(30.5, 0.02, 23.5).project(g3.cam);
    const t = tileNaTela3d((v.x + 1) / 2 * window.innerWidth, (1 - v.y) / 2 * window.innerHeight);
    return t ? [t.x, t.y, t.tipo, !!t.ponte] : null;
  });
  console.log('clique na ponte', JSON.stringify(clique));
  const vista = async (nome, x, z, zoom, giro, incl) => {
    await page.evaluate(([x, z, zoom, giro, incl]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; }, [x, z, zoom, giro, incl]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}.png` });
  };
  await vista('canal-a', 30.5, 24, 2.6, Math.PI / 4 + 0.3, 22);
  await vista('canal-b', 30.5, 26, 3.4, -Math.PI / 4, 12);
  await vista('canal-c', 30.5, 23.5, 5, 0.25, 6);
  for (const [i, [x, y]] of info.est.slice(0, 2).entries()) {
    await vista('estacao' + i + 'a', x + 0.5, 25.8, 2.6, 0.35, 20);
    await vista('estacao' + i + 'b', x + 0.5, 25.8, 3.4, Math.PI - 0.4, 14);
    await vista('estacao' + i + 'c', x + 0.4, 26.9, 6, Math.PI / 2 + 0.5, 8);
  }
  console.log('erros', erros.slice(0, 5));
  await browser.close();
})();
