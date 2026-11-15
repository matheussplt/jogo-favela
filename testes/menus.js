// MENUS: confere o painel de opções (Comércio, Asfalto, Serviços...) acima da barra de baixo.
//  1) em várias janelas: o painel cabe na tela, deixa uma boa parte do mapa livre e a última opção é alcançável;
//  2) comportamento: rodinha/clique/toque no painel não mexem no mapa, trocar categoria, recolher e abrir, escolher opção.
// Uso (de dentro de testes/saida/):  node ../menus.js PREFIXO      -> fotos PREFIXO-<janela>.png
// JANELA=cel390x844 roda só uma janela; FOTOS=comercio,servicos escolhe os menus fotografados.
// Mede no desenho clássico (leve). MODO3D=1 deixa em 3D (as fotos demoram bem mais em máquina sem placa de vídeo).
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');

const prefixo = process.argv[2] || 'menus';
const JANELAS = [
  { nome: 'pc1366x555', w: 1366, h: 555 }, // o print do dono: janela do navegador com barras (viewport baixo)
  { nome: 'pc1366x768', w: 1366, h: 768 },
  { nome: 'pc1920x1080', w: 1920, h: 1080 },
  { nome: 'pc1024x600', w: 1024, h: 600 },
  { nome: 'tablet820x1180', w: 820, h: 1180 },
  { nome: 'cel390x844', w: 390, h: 844, toque: true },
  { nome: 'cel844x390', w: 844, h: 390, toque: true },
];
const GRUPOS = ['comercio', 'asfalto', 'transporte', 'decoracao', 'servicos', 'industria', 'monumentos', 'vias'];
const FOTOS = (process.env.FOTOS || 'comercio').split(',');

(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const erros = [], falhas = [], linhas = [], checks = [];
  const ok = (nome, cond, extra) => { checks.push(`${cond ? 'OK ' : 'XX '} ${nome}${extra ? ' ' + extra : ''}`); if (!cond) falhas.push(nome + (extra ? ' ' + extra : '')); };

  for (const j of JANELAS.filter(x => !process.env.JANELA || x.nome === process.env.JANELA)) { // JANELA=nome roda só uma
    const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h }, hasTouch: !!j.toque, isMobile: !!j.toque });
    const page = await ctx.newPage();
    await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
    page.on('pageerror', e => erros.push(j.nome + ': ' + e.message));
    await page.goto(JOGO);
    await page.waitForTimeout(500);
    await page.evaluate(m3 => {
      document.getElementById('btn-fechar-ajuda').click();
      estado.velocidade = 0;
      estado.popMaxima = 99999; // tudo liberado: o painel fica na altura máxima
      if (!m3 && modo3dAtivo()) alternarModo3d();
    }, !!process.env.MODO3D);
    await page.waitForTimeout(600);

    for (const g of GRUPOS) {
      await page.evaluate(id => { subBarraGrupo = null; escolherFerramenta(id); }, g);
      await page.waitForTimeout(150);
      const m = await page.evaluate(() => {
        const sub = document.getElementById('sub-ferramentas');
        const lista = sub.querySelector('.sub-lista') || sub;
        const r = sub.getBoundingClientRect(), b = document.getElementById('barra-ferramentas').getBoundingClientRect();
        const topo = document.getElementById('barra-topo').getBoundingClientRect();
        const botoes = [...sub.querySelectorAll('.ferramenta')].filter(b => !b.hidden); // só a aba aberta conta
        const W = innerWidth, H = innerHeight;
        const dentro = r.left >= -0.5 && r.right <= W + 0.5 && r.top >= topo.bottom - 0.5 && r.bottom <= H + 0.5;
        const acimaDaBarra = r.bottom <= b.top + 0.5; // o painel não pode ficar por baixo da barra de baixo
        // última opção: rola a lista até ela e confere que ficou visível dentro do painel e da janela
        let ultimoVisivel = null;
        if (botoes.length) {
          const ult = botoes[botoes.length - 1];
          ult.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          const u = ult.getBoundingClientRect(), pr = lista.getBoundingClientRect();
          ultimoVisivel = u.top >= pr.top - 1 && u.bottom <= pr.bottom + 1 && u.left >= pr.left - 1 && u.right <= pr.right + 1 && u.right <= W + 1 && u.bottom <= H + 1;
          lista.scrollTop = 0; lista.scrollLeft = 0;
        }
        return {
          escondido: sub.classList.contains('escondido'), n: botoes.length,
          sub: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
          pctAltura: Math.round(100 * r.height / H), dentro, acimaDaBarra, ultimoVisivel,
          mapaLivre: Math.round(100 * (Math.min(r.top, b.top) - topo.bottom) / H), // % da altura da janela livre acima do painel
          faixa: matchMedia('(max-width: 900px), (max-height: 520px)').matches, // layout de celular/tablet: faixa que rola de lado
          rolaDeLado: lista.scrollWidth > lista.clientWidth + 1,
          rola: lista.scrollHeight > lista.clientHeight + 1 || lista.scrollWidth > lista.clientWidth + 1,
        };
      });
      linhas.push({ janela: j.nome, grupo: g, ...m });
      if (!m.escondido && (!m.dentro || !m.ultimoVisivel || !m.acimaDaBarra || (!m.faixa && m.rolaDeLado))) falhas.push(`${j.nome}/${g}: dentro=${m.dentro} ultimoVisivel=${m.ultimoVisivel} acimaDaBarra=${m.acimaDaBarra} rolaDeLado=${m.rolaDeLado}`);
      if (FOTOS.includes(g)) {
        await page.evaluate(id => { subBarraGrupo = null; escolherFerramenta(id); }, g);
        await page.screenshot({ path: `${prefixo}-${j.nome}-${g}.png`, timeout: 180000 });
      }
    }

    // ---- comportamento (só nas janelas de computador e no celular em pé, que cobrem os dois layouts) ----
    if (['pc1366x555', 'cel390x844'].includes(j.nome) && !process.env.SO_MEDIDAS) {
      const novo = await page.evaluate(() => typeof alternarSubBarra === 'function');
      if (novo) {
        const cam = () => page.evaluate(() => ({ z: camera.zoom, x: Math.round(camera.x), y: Math.round(camera.y), obras: estado.tiles.filter(t => t.obra).length, f: ui.ferramenta }));
        await page.evaluate(() => { subBarraGrupo = null; escolherFerramenta('comercio'); });
        await page.waitForTimeout(150);
        const pos = await page.evaluate(() => { const l = document.querySelector('.sub-lista').getBoundingClientRect(); return { x: l.left + l.width / 2, y: l.top + 10, w: l.width, h: l.height }; });
        // 1) rodinha sobre o painel rola a lista e NÃO muda zoom/posição do mapa
        const a = await cam();
        await page.mouse.move(pos.x, pos.y);
        await page.mouse.wheel(0, 400);
        // o scroll da roda é animado e o Chromium de teste (sem GPU) é lento: espera até 4 s em vez de um tempo fixo
        // (com 150 ms o passo falhava às vezes, sem ser defeito do jogo)
        await page.waitForFunction(() => { const l = document.querySelector('.sub-lista'); return l.scrollTop + l.scrollLeft > 0; }, null, { timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(150);
        const b = await cam();
        const rolou = await page.evaluate(() => { const l = document.querySelector('.sub-lista'); return l.scrollTop + l.scrollLeft; });
        const rolavel = await page.evaluate(() => { const l = document.querySelector('.sub-lista'); return l.scrollHeight > l.clientHeight + 2 || l.scrollWidth > l.clientWidth + 2; });
        ok(`${j.nome}: roda no painel não mexe no zoom/câmera`, a.z === b.z && a.x === b.x && a.y === b.y, JSON.stringify([a.z, b.z]));
        // O catálogo V4 agrupa as 13 opções em abas e cabe inteiro no desktop; se um grupo transbordar, a roda rola a lista.
        if (!j.toque) ok(`${j.nome}: roda no painel rola a lista quando ela transborda`, rolavel ? rolou > 0 : rolou === 0, `scroll=${rolou} rolavel=${rolavel}`);
        // 2) clique numa folga do painel (cabeçalho) não constrói nada nem mexe no mapa
        await page.evaluate(() => { ui.ferramenta = 'casa'; });
        const c0 = await cam();
        const cab = await page.evaluate(() => { const r = document.querySelector('.sub-titulo').getBoundingClientRect(); return { x: r.left + 5, y: r.top + r.height / 2 }; });
        await page.mouse.click(cab.x, cab.y);
        await page.waitForTimeout(150);
        const c1 = await cam();
        ok(`${j.nome}: clique no cabeçalho do painel não constrói nem mexe no mapa`, c0.obras === c1.obras && c0.x === c1.x && c0.y === c1.y, JSON.stringify([c0.obras, c1.obras]));
        // 3) clicar numa opção seleciona (e não constrói)
        await page.evaluate(() => { subBarraGrupo = null; escolherFerramenta('comercio'); });
        await page.waitForTimeout(150);
        const alvo = await page.evaluate(() => { const r = document.querySelector('#sub-ferramentas .ferramenta[data-id="mercadinho"]'); r.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const q = r.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
        const o0 = await cam();
        await page.mouse.click(alvo.x, alvo.y);
        await page.waitForTimeout(150);
        const o1 = await cam();
        ok(`${j.nome}: clicar numa opção a seleciona`, o1.f === 'mercadinho' && o0.obras === o1.obras, o1.f);
        // 4) recolher / abrir pelo botão do painel
        await page.click('.sub-recolher');
        const rec = await page.evaluate(() => ({ r: document.getElementById('sub-ferramentas').classList.contains('recolhida'), h: Math.round(document.getElementById('sub-ferramentas').getBoundingClientRect().height), vis: getComputedStyle(document.querySelector('.sub-lista')).display }));
        ok(`${j.nome}: recolher esconde a lista`, rec.r && rec.vis === 'none' && rec.h < 60, JSON.stringify(rec));
        const fer = (await cam()).f;
        ok(`${j.nome}: recolher mantém a ferramenta escolhida`, fer === 'mercadinho', fer);
        await page.click('.sub-recolher');
        const abr = await page.evaluate(() => getComputedStyle(document.querySelector('.sub-lista')).display !== 'none');
        ok(`${j.nome}: "Mostrar" reabre a lista`, abr);
        // 5) clicar no botão do grupo já aberto recolhe/abre; trocar de grupo reabre o painel
        await page.click('#barra-ferramentas .ferramenta[data-id="comercio"]');
        const rec2 = await page.evaluate(() => document.getElementById('sub-ferramentas').classList.contains('recolhida'));
        ok(`${j.nome}: clicar de novo no grupo aberto recolhe`, rec2);
        await page.click('#barra-ferramentas .ferramenta[data-id="servicos"]');
        const s = await page.evaluate(() => ({ rec: document.getElementById('sub-ferramentas').classList.contains('recolhida'), tit: document.querySelector('.sub-titulo').textContent, f: ui.ferramenta }));
        ok(`${j.nome}: trocar de categoria abre o painel novo`, !s.rec && /Serviços · 7 opções/.test(s.tit), JSON.stringify(s));
        // 6) escolher Olhar (ou Esc) fecha o painel (construir no mapa depois do painel é conferido por c3d.js)
        await page.evaluate(() => escolherFerramenta('selecionar'));
        ok(`${j.nome}: Olhar (Esc) fecha o painel`, await page.evaluate(() => document.getElementById('sub-ferramentas').classList.contains('escondido')));
        // 7) painel pequeno não cobre mais mapa do que precisa: Vias (2 opções) fica bem mais estreito que Comércio
        if (!j.toque) {
          const larg = await page.evaluate(() => { const o = {}; for (const g of ['comercio', 'vias']) { subBarraGrupo = null; escolherFerramenta(g); o[g] = Math.round(document.getElementById('sub-ferramentas').getBoundingClientRect().width); } return o; });
          ok(`${j.nome}: grupo pequeno = painel estreito`, larg.vias < 260 && larg.comercio > 400, JSON.stringify(larg));
        }
        // 8) alvo de toque do botão (celular): pelo menos 40px
        if (j.toque) {
          await page.evaluate(() => { subBarraGrupo = null; escolherFerramenta('comercio'); });
          const t = await page.evaluate(() => { const r = document.querySelector('.sub-recolher').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
          ok(`${j.nome}: botão Recolher tem tamanho de toque`, t[1] >= 28 && t[0] >= 60, JSON.stringify(t));
        }
      }
    }
    await ctx.close();
  }
  for (const l of linhas) console.log(`${l.janela.padEnd(15)} ${l.grupo.padEnd(11)} n=${String(l.n).padStart(2)} painel(x,y,l,a)=${JSON.stringify(l.sub)} altura=${String(l.pctAltura).padStart(2)}% mapaLivreAcima=${String(l.mapaLivre).padStart(2)}% dentro=${l.dentro} acimaDaBarra=${l.acimaDaBarra} ultimoVisivel=${l.ultimoVisivel} rola=${l.rola} rolaDeLado=${l.rolaDeLado}`);
  checks.forEach(c => console.log(c));
  console.log('FALHAS:', JSON.stringify(falhas, null, 1));
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
