// MONUMENTOS (sessão 23): no modo "Testar tudo", abre um quarteirão perto do trem e ergue o Maracanã, põe o Cristo no alto
// do morro, confere as regras do núcleo (único, 3 × 3, só no alto, turismo, demolir um pedaço) e fotografa (3D e clássico).
// Uso (de uma pasta de saída):  node /caminho/jogo-favela/testes/monumentos.js PREFIXO [vistas]
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'monu';
const so = process.argv[3] ? process.argv[3].split(',') : null;
const VISTAS = {
  maraca: [21.5, 29.5, 4, Math.PI / 4 + 0.3, 14, 15.5],
  maracaCima: [21.5, 29.5, 3, Math.PI / 4, 40, 12],
  maracaNoite: [21.5, 29.5, 3.2, Math.PI / 4 + 0.3, 12, 21],
  penha: [17.5, 28.3, 2.8, Math.PI / 4, 6, 15.5],
  penhaNoite: [17.5, 28.3, 3, Math.PI / 4, 6, 20.5],
  mercadao: [25.5, 28.5, 3, Math.PI / 4, 8, 15],
  iraja: [18.5, 24.5, 7, 0.5, 0, 15],
  capela: [2.5, 0.5, 6, 0.7, 4, 15.5],
  parque: [21.5, 33.5, 3.4, Math.PI / 4, 10, 16.3],
  metro: [17.5, 33, 3.6, 0.5, 4, 15],
  metroNoite: [17.5, 33, 3.6, 0.5, 4, 20.5],
  brt: [24.5, 21.5, 8, Math.PI / 4 - 2.2, 8, 15],
  cristo: [2.5, 0.5, 2.6, Math.PI / 4 + 0.2, 2, 15.5],
  cristoLonge: [8, 8, 1.4, Math.PI / 4 + 0.35, -2, 16.5],
  cristoNoite: [2.5, 0.5, 2.6, Math.PI / 4 + 0.2, 2, 21],
};
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); localStorage.setItem('morro-acima-modo', '3d'); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    estado.velocidade = 0;
    for (const id of ['barra-topo', 'jornal', 'coluna-esquerda', 'barra-ferramentas', 'mensagens', 'painel-info']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    const out = {};
    // o quarteirão x 20–22, y 28–30 (entre a Av. Beira-Trem e a rua de baixo, como o Maracanã do lado do trem)
    for (let y = 28; y <= 30; y++) for (let x = 20; x <= 22; x++) tileEm(x, y).obra = null;
    recalcular();
    out.naoCabe = podeConstruir('maracana', tileEm(20, 29)).ok === false;          // pega a rua do lado
    out.maraca = construir('maracana', tileEm(21, 29));
    out.segundo = podeConstruir('maracana', tileEm(25, 9)).motivo;
    out.cristoBaixo = podeConstruir('cristo', tileEm(10, 12)).ok === false;
    out.cristo = construir('cristo', estado.tiles.filter(t => !t.obra && podeConstruir('cristo', t).ok).sort((a, b) => Math.abs(a.x - 5) + a.y - Math.abs(b.x - 5) - b.y)[0]);
    // marcos dos bairros (dez/2026): já vêm no "Testar tudo"; 3 × 3 = 8 partes cada; todos abertos à visitação
    const marcos = ['igrejapenha', 'mercadao', 'igrejairaja', 'capela', 'parquemadureira'].map(k => estado.tiles.find(t => t.obra && t.obra.tipo === k));
    out.marcos = marcos.every(t => t && monumentoAtivo(t));
    out.marcos3d = marcos.every(t => marco3d(t, t.obra).children[0].children.length > 0);
    const res = resumo();
    out.turismo = res.rendaTurismo;
    const casa = estado.tiles.find(t => t.obra && t.obra.tipo === 'casa' && t.monumentos.includes('maracana'));
    out.casaPerto = casa && casa.fatoresValor.filter(f => /Perto do/.test(f.texto)).map(f => f.texto + ' ' + f.valor);
    out.partes = estado.tiles.filter(t => t.obra && t.obra.tipo === 'parte').length;
    demolir(tileEm(16, 28));   // um canto da pedra da Penha: sai a igreja inteira (e as 8 partes)
    out.demoliu = !tileEm(17, 29).obra && !tileEm(18, 30).obra;
    out.refez = construir('igrejapenha', tileEm(17, 29)) && tileEm(18, 30).obra.tipo === 'parte';
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  const ok = r.naoCabe && r.maraca && /Só existe um/.test(r.segundo) && r.cristoBaixo && r.cristo && r.turismo > 0 && r.partes === 40 && r.marcos && r.marcos3d && r.demoliu && r.refez && r.casaPerto && r.casaPerto.length;
  console.log(ok ? 'MONUMENTOS OK' : 'MONUMENTOS ERRO');
  for (const [nome, [x, z, zoom, giro, incl, hora]] of Object.entries(VISTAS)) {
    if (so && !so.includes(nome)) continue;
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}.png` });
  }
  console.log('ultimo quadro:', JSON.stringify(await page.evaluate(() => ({ chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles, cristoLonge: g3.cristo.visible }))));
  // modo clássico (2D)
  if (!so || so.includes('classico')) {
    await page.evaluate(() => { alternarModo3d(); estado.hora = 15; });
    await page.waitForTimeout(800);
    await page.evaluate(() => { const [x, y] = projetar(21.5, 29.5, 0); camera.zoom = 1.4; camera.x = innerWidth / 2 - x * camera.zoom; camera.y = innerHeight / 2 - y * camera.zoom; });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${pre}-classicoMaraca.png` });
    await page.evaluate(() => { const [x, y] = projetar(21, 26.5, 0); camera.zoom = 1.2; camera.x = innerWidth / 2 - x * camera.zoom; camera.y = innerHeight / 2 - y * camera.zoom; });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${pre}-classicoMarcos.png` });
    await page.evaluate(() => { const [x, y] = projetar(2.5, 0.5, tileEm(2, 0).h); camera.zoom = 1.4; camera.x = innerWidth / 2 - x * camera.zoom; camera.y = innerHeight / 2 + 60 - y * camera.zoom; });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${pre}-classicoCristo.png` });
  }
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
