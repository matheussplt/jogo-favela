// A ORLA (sessão 23): no modo "Testar tudo", enche a quadra de frente para o mar (x 56–58) com casas de todos os níveis,
// confere o núcleo (naOrla, níveis da orla, valor do terreno sempre maior que o do subúrbio atrás) e fotografa.
// Uso (de uma pasta de saída):  node /caminho/jogo-favela/testes/orla.js PREFIXO [vistas]
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'orla';
const so = process.argv[3] ? process.argv[3].split(',') : null;
const VISTAS = {
  orlaMar: [60.5, 45, 2.4, -0.35, 6, 16.5],        // do mar olhando para o paredão de prédios
  orlaPerto: [59.5, 43, 6, -0.4, 4, 10],
  orlaCima: [57, 45, 2.2, Math.PI / 4, 24, 11],
  orlaRua: [59.3, 41, 9, -0.9, 0, 10],
  nobreMar: [42, 60.8, 2.4, Math.PI / 2 + 0.35, 6, 10],
  nobrePerto: [42, 59.3, 5, Math.PI / 2 + 0.35, 8, 10],
  nobreCasa: [38, 58.5, 8, Math.PI / 2 + 0.4, 18, 10],
  nobreNoite: [42, 60.8, 2.4, Math.PI / 2 + 0.35, 6, 20.5],
  orlaNoite: [60.5, 45, 2.4, -0.35, 6, 20.5],
};
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste', { timeout: 200000 }); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    estado.velocidade = 0;
    for (const id of ['barra-topo', 'jornal', 'coluna-esquerda', 'barra-ferramentas', 'mensagens', 'painel-info']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    let i = 0;
    for (let y = 36; y <= 54; y++) for (let x = 56; x <= 58; x++) {
      const t = tileEm(x, y);
      if (!t || t.tipo !== 'suburbio' || t.obra) continue;
      t.obra = { tipo: 'casa', nivel: [4, 3, 4, 2, 4, 1, 3, 4, 2][i % 9], var: 300 + i * 37, moradores: 2 };
      i++;
    }
    // a parte nobre (Ipanema/Leblon): a quadra do lado y = 59
    let j = 0;
    for (let x = 30; x <= 52; x++) for (let y = 56; y <= 58; y++) {
      const t = tileEm(x, y);
      if (!t || t.tipo !== 'suburbio' || (t.obra && t.obra.tipo !== 'arvore')) continue;
      t.obra = { tipo: 'casa', nivel: [4, 3, 1, 3, 4, 2, 4, 3, 2, 1][j % 10], var: 410 + j * 29, moradores: 2 };
      j++;
    }
    recalcular();
    const frente = tileEm(58, 45), atras = tileEm(52, 45), longe = tileEm(40, 45);
    return {
      casas: i,
      naOrla: [naOrla(tileEm(58, 45)), naOrla(tileEm(56, 45)), naOrla(tileEm(55, 45)), naOrla(tileEm(59, 45))],
      niveis: niveisDe(frente).map(n => n && n.nome),
      valor: { frente: frente.valor, atras: atras.valor, longe: longe.valor },
      fatores: frente.fatoresValor.map(f => f.texto + ' ' + f.valor),
      falta4: requisitosFaltando(frente, 4),
    };
  });
  console.log(JSON.stringify(r, null, 1));
  const ok = r.naOrla.join() === 'true,true,false,false' && r.niveis[4] && r.valor.frente > r.valor.atras;
  console.log(ok ? 'ORLA OK' : 'ORLA ERRO');
  for (const [nome, [x, z, zoom, giro, incl, hora]] of Object.entries(VISTAS)) {
    if (so && !so.includes(nome)) continue;
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}.jpg`, quality: 80 });
  }
  console.log('ultimo quadro:', JSON.stringify(await page.evaluate(() => ({ chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles }))));
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
