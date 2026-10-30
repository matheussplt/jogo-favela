// BARRA DE CIMA: confere que todos os comandos ficam dentro da janela, sem corte nem sobreposição,
// no início normal, na cidade de teste (R$ 1.000.000) e com valores muito maiores.
// Uso (de dentro de testes/saida/):  node ../barra.js PREFIXO     -> fotos PREFIXO-<janela>-<cenario>.png (só a barra)
// Mede no desenho clássico (leve). Sem argumento extra roda as 4 janelas de computador.
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');

const prefixo = process.argv[2] || 'barra';
const JANELAS = [
  { nome: 'pc1024x600', w: 1024, h: 600 },
  { nome: 'pc1366x555', w: 1366, h: 555 },
  { nome: 'pc1366x768', w: 1366, h: 768 },
  { nome: 'pc1920x1080', w: 1920, h: 1080 },
].filter(j => !process.env.JANELA || j.nome === process.env.JANELA);

async function medir(page) {
  return page.evaluate(() => {
    const barra = document.getElementById('barra-topo');
    const W = innerWidth;
    const itens = [...barra.children].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0);
    const caixas = itens.map(e => ({ id: e.id || e.className.split(' ')[0] || e.tagName, r: e.getBoundingClientRect() }));
    const fora = caixas.filter(c => c.r.right > W + 0.5 || c.r.left < -0.5).map(c => c.id);
    const sobrepostos = [];
    for (let i = 1; i < caixas.length; i++) if (caixas[i].r.left < caixas[i - 1].r.right - 0.5) sobrepostos.push(caixas[i - 1].id + '/' + caixas[i].id);
    const botoes = [...barra.querySelectorAll('button')].filter(b => getComputedStyle(b).display !== 'none');
    const minimo = Math.min(...[...barra.querySelectorAll('.recurso,button')].filter(e => e.offsetWidth).map(e => parseFloat(getComputedStyle(e).fontSize)));
    return {
      larguraTotal: Math.round(Math.max(...caixas.map(c => c.r.right))), larguraJanela: W,
      scrollW: barra.scrollWidth, clientW: barra.clientWidth, cortaScroll: barra.scrollWidth > barra.clientWidth + 1,
      fora, sobrepostos, fonteMinima: minimo, compacta: document.body.className,
      botoes: botoes.map(b => b.id + ':' + (b.querySelector('.so-texto') && getComputedStyle(b.querySelector('.so-texto')).display !== 'none' ? 'texto' : 'icone')).join(' '),
      ultimoBotao: (() => { const b = document.getElementById('btn-novo').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; })(),
    };
  });
}

(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const erros = [], falhas = [], linhas = [];
  for (const j of JANELAS) {
    const page = await (await browser.newContext({ viewport: { width: j.w, height: j.h } })).newPage();
    await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); localStorage.setItem('morro-acima-modo', 'classico'); } catch (e) {} }, QUALIDADE_TESTE);
    page.on('pageerror', e => erros.push(j.nome + ': ' + e.message));
    const cenarios = [
      ['normal', async () => { await page.evaluate(() => { document.getElementById('btn-fechar-ajuda').click(); estado.velocidade = 0; }); }],
      ['teste', async () => { await page.evaluate(() => { document.getElementById('btn-modo-teste').click(); document.getElementById('btn-fechar-ajuda').click(); estado.velocidade = 0; }); }],
      ['grande', async () => { await page.evaluate(() => { estado.dinheiro = 987654321; estado.dia = 1234; }); }],
    ];
    await page.goto(JOGO);
    await page.waitForTimeout(500);
    for (const [nome, preparar] of cenarios) {
      await preparar();
      await page.waitForTimeout(700);
      await page.evaluate(() => { document.getElementById('indicador-salvo').textContent = '💾 salvo'; document.getElementById('indicador-salvo').classList.add('visivel'); });
      await page.waitForTimeout(150);
      const m = await medir(page);
      linhas.push({ janela: j.nome, nome, ...m });
      if (m.cortaScroll || m.fora.length || m.sobrepostos.length) falhas.push(`${j.nome}/${nome}: scroll=${m.cortaScroll} fora=${m.fora} sobrepostos=${m.sobrepostos}`);
      if (m.fonteMinima < 12) falhas.push(`${j.nome}/${nome}: fonte mínima ${m.fonteMinima}px`);
      await page.screenshot({ path: `${prefixo}-${j.nome}-${nome}.png`, clip: { x: 0, y: 0, width: j.w, height: 84 }, timeout: 120000 });
    }
    await page.context().close();
  }
  for (const l of linhas) console.log(`${l.janela.padEnd(12)} ${l.nome.padEnd(7)} largura=${String(l.larguraTotal).padStart(4)}/${l.larguraJanela} Novo=[${l.ultimoBotao}] scrollW=${l.scrollW}/${l.clientW} fora=${JSON.stringify(l.fora)} sobrepostos=${JSON.stringify(l.sobrepostos)} fonteMin=${l.fonteMinima}px classes="${l.compacta}" ${l.botoes}`);
  console.log('FALHAS:', JSON.stringify(falhas, null, 1));
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
