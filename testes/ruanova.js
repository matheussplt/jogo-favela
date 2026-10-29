const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 700 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(JOGO); await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    estado.dinheiro = 50000; estado.popMaxima = 800;
    const semVizinha = podeComprarArea('belavista');            // não encosta em área comprada
    const canal = comprarArea('canal'); const esp = comprarArea('esperanca');
    const bela = podeComprarArea('belavista').ok;
    escolherFerramenta('rua');
    ui.ultimoTileAcao = tileEm(41, 11);                          // estrada antiga
    pintarAte(tileEm(41, 16));                                   // reta para baixo
    pintarAte(tileEm(44, 19));                                   // diagonal
    const novas = contar(t => ehRuaNova(t));
    const formas = [[41,16],[42,16],[42,17],[43,17],[43,18]].map(([x,y]) => formaDaRua(tileEm(x,y)).forma);
    // casa encostada na rua nova, com custo pelo valor do terreno
    const lote = tileEm(40, 14);
    const pc = podeConstruir('casa', lote);
    const casaPerto = custoBase('casa', tileEm(17, 18)), casaLonge = custoBase('casa', lote);
    construir('casa', lote);
    // objetivo da área nova
    const obj = OBJETIVOS.findIndex(o => o.texto.startsWith('Desenhe 10'));
    return { semVizinha: semVizinha.motivo, canal, esp, bela, novas, formas, pc: pc.motivo, casaPerto, casaLonge, valorLote: lote.valor, medida: OBJETIVOS[obj].medir() };
  });
  console.log(JSON.stringify(r, null, 1), erros);
  await browser.close();
})();
