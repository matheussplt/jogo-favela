// VITRINE DE COMÉRCIO E SERVIÇOS (dez/2026): no modo "Testar tudo", põe lojas, escolas, CIEP e bombeiros lado a lado na área
// nova vazia (y = 30, de frente para a Av. Beira-Trem... ver VISTAS) e fotografa sempre dos mesmos ângulos, para comparar antes/depois.
// Uso (de uma pasta de saída):  node ../comercio.js PREFIXO [vista1,vista2]
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'com', so = process.argv[3] ? process.argv[3].split(',') : null;
const G = Math.PI / 2 + 0.35;
const VISTAS = {
  lojas1: [39.5, 30.6, 6.5, G, 12, 10], lojas2: [44.5, 30.6, 6.5, G, 12, 10], lojas3: [49.5, 30.6, 6.5, G, 12, 10],
  servicos1: [39.5, 33.6, 6, G, 14, 10], servicos2: [44.5, 33.6, 6, G, 14, 10], escola: [37.6, 33.6, 9, G, 14, 10], escola2: [40.5, 33.6, 9, G, 14, 10], posto: [50.5, 33.6, 6.5, G, 16, 10], grandes: [46, 33.6, 6.5, G, 14, 10], dp: [42.5, 33.6, 9, G, 14, 10], mercado: [50.5, 30.6, 9, G, 14, 10], noite: [44.5, 30.6, 5.5, G, 12, 20], geral: [45, 32, 2.6, G, 20, 16],
};
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste', { timeout: 200000 }); await page.waitForTimeout(1000);
  await page.evaluate(() => {
    estado.velocidade = 0;
    for (const id of ['barra-topo', 'jornal', 'coluna-esquerda', 'barra-ferramentas', 'mensagens', 'painel-info']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    const por = (x, y, tipo, v) => { const t = tileEm(x, y); if (!t || t.tipo === 'rua') return; t.obra = { tipo, var: v, nome: (OBRAS[tipo].nomes || [])[v % ((OBRAS[tipo].nomes || [1]).length)] }; };
    for (let x = 36; x <= 53; x++) for (const y of [31, 34]) { const t = tileEm(x, y); if (t && t.tipo !== 'rua') { t.obra = null; t.tipo = 'rua'; t.area = 'asfalto'; } }
    const L = ['padaria', 'farmacia', 'mercadinho', 'acougue', 'roupa', 'celular', 'lanchonete', 'hortifruti', 'salao', 'birosca', 'bebidas', 'padaria', 'farmacia', 'supermercado', 'oficina', 'roupa'];
    L.forEach((tipo, i) => por(37 + i, 30, tipo, 3 + i * 7));
    ['escola', 'bombeiros', 'ciep', 'escola', 'bombeiros', 'delegacia', 'escola', 'ciep', 'shopping'].forEach((tipo, i) => por(37 + i, 33, tipo, 5 + i * 11));
    por(49, 33, 'posto', 60); por(51, 33, 'posto', 77);
    // uma escola de cada tipo (o sorteio é pela semente; ver escolaMunicipal3d)
    const quero = [[37, 0, 0.34], [40, 0.34, 0.62], [43, 0.62, 1]];
    for (const [x, de, ate] of quero) { let v = 1; while (!(rnd(v, 601) >= de && rnd(v, 601) < ate)) v++; tileEm(x, 33).obra.var = v; }
    recalcular();
  });
  for (const [nome, [x, z, zoom, giro, incl, hora]] of Object.entries(VISTAS)) {
    if (so && !so.includes(nome)) continue;
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${pre}-${nome}.jpg`, quality: 80 });
  }
  console.log('ultimo quadro:', JSON.stringify(await page.evaluate(() => ({ chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles }))));
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
