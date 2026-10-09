const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 850 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = [];
  page.on('console', m => { if (m.type() === 'error' || m.type()==='warning') erros.push(m.text()); });
  page.on('pageerror', e => erros.push('PAGEERROR ' + e.message));
  await page.goto(JOGO);
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'w0-ajuda.png' });
  await page.click('#btn-fechar-ajuda');
  await page.evaluate(() => {
    estado.dinheiro = 50000; estado.velocidade = 0;
    for (let y = 14; y >= 4; y--) construir('escadaria', tileEm(7, y));
    for (let x = 8; x <= 13; x++) construir('escadaria', tileEm(x, 10));
    for (let x = 6; x >= 2; x--) construir('escadaria', tileEm(x, 8));
    for (let y = 13; y >= 4; y--) { construir('casa', tileEm(6, y)); construir('casa', tileEm(8, y)); }
    for (let x = 9; x <= 13; x++) { construir('casa', tileEm(x, 9)); construir('casa', tileEm(x, 11)); }
    for (let x = 5; x >= 2; x--) { construir('casa', tileEm(x, 7)); construir('casa', tileEm(x, 9)); }
    construir('caixa', tileEm(5, 11)); construir('caixa', tileEm(10, 7)); construir('caixa', tileEm(4, 5)); construir('caixa', tileEm(9,5));
    construir('birosca', tileEm(14, 9)); construir('birosca', tileEm(5, 10));
    estado.risco = 0;
  });
  // simula 40 dias e regista eventos
  const log = await page.evaluate(() => {
    const out = [];
    for (let d = 0; d < 40; d++) {
      novoDia();
      if (estado.preso) { out.push('PRESO'); break; }
      const r = resumo();
      out.push(`d${estado.dia} R$${estado.dinheiro} pop${r.populacao} sat${r.satisfacao} seg${r.seguranca} risco${estado.risco.toFixed(1)} disputa:${estado.disputa ? estado.disputa.zona : '-'} terr:${Object.values(estado.territorio).map(v => v ? FACCOES[v].sigla : '0').join(',')}`);
    }
    return out;
  });
  console.log(log.filter((_, i) => i % 4 === 0).join('\n'));
  console.log('NOTICIAS:\n' + (await page.evaluate(() => estado.noticias.slice(0, 12).map(n => `[${n.jornal} d${n.dia}] ${n.texto}`).join('\n'))));
  // força um tiroteio e uma operação para screenshots
  await page.evaluate(() => {
    estado.disputa = { zona: 'vila', atacante: 'rubra', dias: 3 };
    estado.operacoes = { pe: 2 };
    estado.hora = 11; recalcular();
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'w1-conflitos.png' });
  // licitações
  await page.keyboard.press('l');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'w2-licitacoes.png' });
  await page.click('[data-assinar="0"]');
  await page.waitForTimeout(200);
  console.log('risco após licitação:', await page.evaluate(() => estado.risco), 'assinadas:', await page.evaluate(() => estado.licitacoesAssinadas));
  await page.keyboard.press('Escape');
  // selecionar uma casa na zona Pé do Morro e fazer acordo
  await page.evaluate(() => { estado.operacoes = {}; ui.selecionado = tileEm(12, 11); });
  await page.waitForTimeout(300);
  await page.click('[data-acao="acordo"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'w3-painel-zona.png' });
  console.log('acordos:', await page.evaluate(() => JSON.stringify(estado.acordos)));
  // modo território
  await page.keyboard.press('t');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'w4-territorio.png' });
  // prisão
  await page.evaluate(() => { estado.risco = 100; prenderPrefeito(); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'w5-preso.png' });
  await page.click('#btn-vice');
  console.log('após vice:', await page.evaluate(() => JSON.stringify({ preso: estado.preso, mandato: estado.mandato, risco: estado.risco, vel: estado.velocidade })));
  // save/load
  const ok = await page.evaluate(() => { salvarJogo(); const n = carregarJogo(); return JSON.stringify(n.territorio) === JSON.stringify(estado.territorio) && n.noticias.length === estado.noticias.length && n.mandato === estado.mandato; });
  console.log('save completo ok:', ok);
  console.log('ERROS:', erros);
  await browser.close();
})();
