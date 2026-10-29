// Fotos da favela: perto (como o print do dono) e o enquadramento do print de referência
const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'fv';
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1408, height: 768 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  // qualidade dos gráficos: QUALIDADE=baixa|media|alta|ultra (padrão: media; na máquina sem placa de vídeo, alta/ultra são MUITO lentas)
  await page.addInitScript(q => localStorage.setItem('morro-acima-qualidade', q), process.env.QUALIDADE || 'media');
  await page.goto(JOGO);
  await page.waitForTimeout(800);
  await page.click('#btn-fechar-ajuda');
  await page.evaluate(() => {
    estado.velocidade = 0; estado.hora = 16.5;
    for (const a of AREAS) estado.areas[a.id] = true;
    // morro com escadarias que sobem e ramificam (como um jogador faz) e casas coladas
    for (const t of estado.tiles) {
      if (t.tipo !== 'morro') continue;
      const escada = t.x % 4 === 1 || (t.y % 5 === 2 && t.x % 2 === 0 && t.x < 12);
      const vazio = !escada && ((t.x * 7 + t.y * 13) % 11 === 0);
      if (vazio) continue;
      t.obra = escada ? { tipo: 'escadaria', nivel: 0, moradores: 0, var: t.x * 31 + t.y } : { tipo: 'casa', nivel: [0, 1, 2, 2, 3, 3, 4, 5][(t.x * 7 + t.y * 3) % 8], moradores: 5, var: t.x * 977 + t.y * 131 };
    }
    for (const t of estado.tiles) {
      if (t.tipo !== 'suburbio' || t.x > 35 || t.y > 35) continue;
      if ((t.x * 5 + t.y * 3) % 11 === 0) { t.obra = { tipo: 'arvore', nivel: 0, moradores: 0, var: t.x + t.y }; continue; }
      t.obra = { tipo: 'casa', nivel: [1, 2, 2, 2, 3, 2, 1, 3, 2, 4][(t.x * 3 + t.y * 5) % 10], moradores: 4, var: t.x * 733 + t.y * 37 };
    }
    tileEm(9, 24).obra = { tipo: 'estacao', nivel: 0, moradores: 0, var: 5, nome: 'Estação' };
    recalcular();
  });
  const vista = async (nome, x, z, zoom, giro, incl, hora) => {
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}.png`, timeout: 180000 });
  };
  await vista('ref', 24, 22, 0.55, Math.PI / 2 - 0.15, -6, 16.8);
  await vista('ref2', 18, 26, 0.9, Math.PI / 2 + 0.25, -8, 16.8);
  await vista('alto', 24, 20, 0.4, Math.PI / 4 + 0.3, 8, 15);
  await vista('perto', 9, 10, 2.6, Math.PI / 4 + 0.2, 6, 15);
  console.log('erros', erros.slice(0, 5));
  await browser.close();
})();
