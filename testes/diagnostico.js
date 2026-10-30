// DIAGNÓSTICO DA CASA: seleciona uma casa em 5 situações (saudável, sem acesso, sem água, em decadência, vários requisitos
// em falta) e confere, em 4 janelas de computador: a síntese aparece no topo SEM rolar o painel, os detalhes ficam
// recolhidos, só existe UM diagnóstico na tela (não cresce com o número de casas) e o botão do mapa de calor só mostra
// o mapa (não constrói nada e não abre sozinho). Fotos do painel: PREFIXO-<janela>-<caso>.png.
// Uso (de dentro de testes/saida/):  node ../diagnostico.js PREFIXO      (JANELA=pc1366x555 roda só uma)
// Rodado no código antigo (sem diagnosticoDaCasa) só tira as fotos "antes".
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');

const prefixo = process.argv[2] || 'diag';
const JANELAS = [
  { nome: 'pc1024x600', w: 1024, h: 600 }, { nome: 'pc1366x555', w: 1366, h: 555 },
  { nome: 'pc1366x768', w: 1366, h: 768 }, { nome: 'pc1920x1080', w: 1920, h: 1080 },
].filter(j => !process.env.JANELA || j.nome === process.env.JANELA);

// cada caso muda a casa escolhida (só na memória, sem recalcular) para criar a situação
const CASOS = {
  saudavel: t => { t.acesso = true; t.agua = true; t.obra.fogo = false; },                                   // como está (nível alto, tudo em dia)
  semAcesso: t => { t.acesso = false; },
  semAgua: t => { t.acesso = true; t.agua = false; t.obra.nivel = 1; },                                       // problema atual: sem água (nível baixo)
  decadencia: t => { t.acesso = true; t.agua = true; t.empregoPct = 0; t.comercioPerto = {}; t.transporte = false; },
  evolucao: t => { t.acesso = true; t.agua = true; t.obra.nivel = 1; t.empregoPct = 0.25; t.comercioPerto = {}; },   // aguenta o nível, falta emprego e comércio para subir
};

(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const erros = [], falhas = [], linhas = [], checks = [];
  const ok = (nome, cond, extra) => { checks.push(`${cond ? 'OK ' : 'XX '} ${nome}${extra ? ' ' + extra : ''}`); if (!cond) falhas.push(nome + (extra ? ' ' + extra : '')); };

  for (const j of JANELAS) {
    const page = await (await browser.newContext({ viewport: { width: j.w, height: j.h } })).newPage();
    await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); localStorage.setItem('morro-acima-modo', 'classico'); } catch (e) {} }, QUALIDADE_TESTE);
    page.on('pageerror', e => erros.push(j.nome + ': ' + e.message));
    await page.goto(JOGO);
    await page.waitForTimeout(500);
    await page.evaluate(() => { document.getElementById('btn-modo-teste').click(); document.getElementById('btn-fechar-ajuda').click(); estado.velocidade = 0; });
    await page.waitForTimeout(800);
    const novo = await page.evaluate(() => typeof diagnosticoDaCasa === 'function');
    for (const [caso, mexer] of Object.entries(CASOS)) {
      // uma casa da favela com nível ≥ 2 e outra "reserva" para cada caso (sempre a mesma: determinístico)
      const info = await page.evaluate(([caso, src]) => {
        const casas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && t.area === 'favela' && t.obra.nivel >= 2 && !t.obra.irregular);
        const t = casas[Math.floor(casas.length / 2)];
        (new Function('t', 'return (' + src + ')(t)'))(t);
        ui.selecionado = t; ui.mapaCalor = null; painelAssinatura = '';
        return { x: t.x, y: t.y, n: casas.length, nivel: t.obra.nivel };
      }, [caso, mexer.toString()]);
      await page.waitForTimeout(450);
      const m = await page.evaluate(() => {
        const p = document.getElementById('painel-info');
        const r = p.getBoundingClientRect();
        const dg = p.querySelector('.diag'), det = p.querySelector('.detalhes-casa');
        const bots = [...p.querySelectorAll('.botoes button')].map(b => [b.dataset.acao, Math.round(b.getBoundingClientRect().bottom)]);
        const dr = dg ? dg.getBoundingClientRect() : null;
        return {
          painelTop: Math.round(r.top), painelBottom: Math.round(r.bottom), painelAltura: Math.round(r.height),
          rola: p.scrollHeight > p.clientHeight + 1,
          diag: dg ? dg.textContent.replace(/\s+/g, ' ').trim() : null, diagClasse: dg ? dg.className : null,
          diagVisivel: dr ? dr.top >= r.top - 1 && dr.bottom <= r.bottom + 1 : null,
          detalhesAbertos: det ? det.open : null, nDiag: document.querySelectorAll('.diag').length,
          mapaCalor: ui.mapaCalor, botaoCalor: !!p.querySelector('.diag-calor'), botoes: bots,
        };
      });
      linhas.push({ janela: j.nome, caso, ...m });
      if (novo) {
        ok(`${j.nome}/${caso}: síntese visível sem rolar`, m.diag && m.diagVisivel === true, (m.diag || '').slice(0, 70));
        ok(`${j.nome}/${caso}: detalhes recolhidos e só 1 diagnóstico`, m.detalhesAbertos === false && m.nDiag === 1);
        ok(`${j.nome}/${caso}: abrir a casa não liga o mapa de calor`, m.mapaCalor === null);
      }
      await page.screenshot({ path: `${prefixo}-${j.nome}-${caso}.png`, clip: { x: Math.max(0, j.w - 300), y: 44, width: 300, height: Math.min(j.h - 44, 640) }, timeout: 120000 });
    }

    if (novo && j.nome === 'pc1366x555') {
      // 1) ruído não cresce com o número de casas: tira escola de TODAS as casas e seleciona uma
      const r1 = await page.evaluate(() => {
        let n = 0; for (const t of estado.tiles) if (t.obra && t.obra.tipo === 'casa') { t.escola = false; n++; }
        const t = estado.tiles.find(t => t.obra && t.obra.tipo === 'casa' && t.area === 'favela' && t.obra.nivel >= 2);
        ui.selecionado = t; painelAssinatura = '';
        return n;
      });
      await page.waitForTimeout(450);
      const r2 = await page.evaluate(() => ({ diags: document.querySelectorAll('.diag').length, avisosNoDom: document.querySelectorAll('.mensagem').length, painelFilhos: document.getElementById('painel-info').children.length }));
      ok(`ruído constante com ${r1} casas sem escola`, r2.diags === 1, JSON.stringify(r2));
      // 2) o botão do mapa de calor só liga o mapa certo e desliga no 2º clique; nada é construído
      await page.evaluate(() => { const t = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && t.area === 'favela' && t.obra.nivel >= 2)[3]; t.acesso = true; t.agua = true; t.empregoPct = 0; t.comercioPerto = {}; t.transporte = false; ui.selecionado = t; painelAssinatura = ''; });
      await page.waitForTimeout(450);
      const antes = await page.evaluate(() => ({ obras: estado.tiles.filter(t => t.obra).length, dinheiro: estado.dinheiro, calor: ui.mapaCalor, alvo: (document.querySelector('.diag-calor') || {}).dataset ? document.querySelector('.diag-calor').dataset.calor : null }));
      await page.click('.diag-calor');
      await page.waitForTimeout(300);
      const meio = await page.evaluate(() => ({ obras: estado.tiles.filter(t => t.obra).length, dinheiro: estado.dinheiro, calor: ui.mapaCalor, painelCalor: !document.getElementById('painel-calor').classList.contains('escondido'), texto: (document.querySelector('.diag-calor') || {}).textContent }));
      ok('botão liga o mapa de calor do requisito (' + antes.alvo + ')', antes.alvo && meio.calor === antes.alvo && meio.painelCalor, JSON.stringify(meio));
      ok('botão não constrói nem gasta', meio.obras === antes.obras && Math.abs(meio.dinheiro - antes.dinheiro) < 50, JSON.stringify([antes.obras, meio.obras]));
      ok('texto do botão vira "Ocultar"', /Ocultar/.test(meio.texto || ''));
      await page.click('.diag-calor');
      await page.waitForTimeout(300);
      ok('2º clique desliga o mapa de calor', await page.evaluate(() => ui.mapaCalor === null));
      // 3) "Detalhes" abre e fica aberto quando o painel é redesenhado
      await page.click('.detalhes-casa > summary');
      await page.evaluate(() => { painelAssinatura = ''; });   // força o redesenho logo depois do clique
      await page.waitForTimeout(450);
      ok('Detalhes abre e continua aberto depois de redesenhar', await page.evaluate(() => document.querySelector('.detalhes-casa').open === true && document.querySelectorAll('.detalhes-casa .linha').length > 6));
    }
    await page.context().close();
  }
  for (const l of linhas) console.log(`${l.janela.padEnd(12)} ${l.caso.padEnd(10)} painel=${l.painelTop}-${l.painelBottom} (${l.painelAltura}px) rola=${l.rola} diagVisivel=${l.diagVisivel} detalhes=${l.detalhesAbertos} calor=${l.botaoCalor} | ${(l.diag || '(sem diagnóstico: painel antigo)').slice(0, 110)}`);
  checks.forEach(c => console.log(c));
  console.log('FALHAS:', JSON.stringify(falhas, null, 1));
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
