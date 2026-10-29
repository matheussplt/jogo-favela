const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(JOGO);
  await page.waitForTimeout(300);
  await page.click('#btn-fechar-ajuda');
  const r = await page.evaluate(() => {
    estado.velocidade = 0; estado.hora = 10; estado.dinheiro = 99999; estado.popMaxima = 999;
    const out = {};
    for (let y = 14; y >= 6; y--) construir('escadaria', tileEm(7, y));
    construir('casa', tileEm(6, 13)); construir('casa', tileEm(8, 13)); construir('casa', tileEm(6, 12));
    // 1. incêndio sem bombeiro
    const casa = tileEm(6, 13); casa.obra.nivel = 2; casa.obra.moradores = 6;
    const rnd0 = Math.random; Math.random = () => 0.001;
    incendios(); Math.random = rnd0; const queimou = estado.tiles.find(t => t.obra && t.obra.fogo); out.queimou = [queimou.x, queimou.y, queimou.obra.nivel, queimou.obra.moradores];
    out.fogoSemBombeiro = { fogo: casa.obra.fogo, nivel: casa.obra.nivel, moradores: casa.obra.moradores };
    // 2. com bombeiro perto (quartel na avenida)
    construir('bombeiros', tileEm(16, 14)); // subúrbio, encostado na avenida
    out.bombeiroOk = !!tileEm(16, 14).obra;
    recalcular();
    const outra = tileEm(8, 13);
    out.coberta = outra.bombeiro;
    // 3. cabine enfraquece a facção
    construir('cabine', tileEm(6, 11)); construir('cabine', tileEm(8, 11));
    const zona = tileEm(6, 11).zona;
    out.zona = zona; out.antes = estado.influencia[zona];
    for (let i = 0; i < 3; i++) atualizarFaccoes();
    out.depois = estado.influencia[zona];
    // 4. escola fecha em tiroteio
    construir('escola', tileEm(8, 12));
    estado.disputa = { zona: tileEm(8, 12).zona, atacante: 'rubra', dias: 3 };
    recalcular();
    out.escolaAtiva = tileEm(8, 12).servicoAtivo;
    estado.disputa = null; recalcular();
    out.escolaDepois = tileEm(8, 12).servicoAtivo;
    // 5. subúrbio sem esgoto não passa do nível 1
    construir('casa', tileEm(17, 16));
    out.reqSub = requisitosFaltando(tileEm(17, 16), 2);
    demolir(tileEm(16, 16)); out.ete = construir('ete', tileEm(16, 16)); recalcular();
    out.reqSubComETE = requisitosFaltando(tileEm(17, 16), 2);
    // 6. elevatória sem ETE (outro lado do mapa) — só funciona com ETE
    construir('elevatoria', tileEm(6, 9)); recalcular();
    out.elevAtiva = tileEm(6, 9).servicoAtivo;
    ui.selecionado = tileEm(6, 13);
    return out;
  });
  console.log(JSON.stringify(r));
  await page.evaluate(() => { const p = projetar(7, 12, 5); camera.zoom = 1.6; camera.x = 500 - p[0] * 1.6; camera.y = 420 - p[1] * 1.6; });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'f1-fogo.png' });
  await page.evaluate(() => { ui.selecionado = tileEm(16, 14); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'f2-painel.png' });
  console.log('erros', erros);
  await browser.close();
})();
