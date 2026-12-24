// UI V4 — BARRA DE CONSTRUÇÃO E CATÁLOGO CONTEXTUAL
// Confere o que o redesign tem de garantir: barra compacta, catálogo por categoria/abas,
// recolher sem perder a ferramenta, construir com o painel recolhido, bloqueios, dinheiro,
// demolição, Olhar, save e o arquivo único. Testa clique a clique (não só funções internas).
// Uso (de dentro de testes/saida/):  node ../ui-barra.js PREFIXO     -> fotos PREFIXO-*.png
// ALVO=dist testa o arquivo único (dist/morro-acima.html). JANELA=pc1366x555 roda só uma janela.
const { JOGO, EMBRULHADO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');

const ALVO = process.env.ALVO === 'dist' ? EMBRULHADO : JOGO;
const prefixo = process.argv[2] || 'ui-barra';
const JANELAS = [
  { nome: 'pc1366x555', w: 1366, h: 555 },
  { nome: 'pc1366x768', w: 1366, h: 768 },
  { nome: 'pc1920x1080', w: 1920, h: 1080 },
].filter(j => !process.env.JANELA || j.nome === process.env.JANELA);

(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const erros = [], falhas = [], checks = [], linhas = [];
  const ok = (nome, cond, extra) => {
    checks.push(`${cond ? 'OK ' : 'XX '} ${nome}${extra !== undefined ? ' ' + extra : ''}`);
    if (!cond) falhas.push(nome + (extra !== undefined ? ' ' + extra : ''));
  };

  for (const j of JANELAS) {
    const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h } });
    const page = await ctx.newPage();
    await page.addInitScript(q => {
      try {
        localStorage.setItem('morro-acima-qualidade', q);
        localStorage.setItem('morro-acima-modo', 'classico'); // funcional: o 2D é rápido e determinístico
      } catch (e) {}
    }, QUALIDADE_TESTE);
    page.on('pageerror', e => erros.push(j.nome + ': ' + e.message));
    await page.goto(ALVO);
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      const ajuda = document.getElementById('modal-ajuda');
      if (!ajuda.classList.contains('escondido')) document.getElementById('btn-fechar-ajuda').click();
      estado.velocidade = 0;
      estado.popMaxima = 99999; // tudo liberado: o catálogo fica completo
      subBarraGrupo = null;
      ui.escolhaGrupo = {};
      ui.abaGrupo = {};
      escolherFerramenta('selecionar');
    });
    await page.waitForTimeout(250);

    const medir = () => page.evaluate(() => {
      const barra = document.getElementById('barra-ferramentas');
      const sub = document.getElementById('sub-ferramentas');
      const r = sub.getBoundingClientRect();
      const b = barra.getBoundingClientRect();
      const visiveis = [...sub.querySelectorAll('.sub-lista .carta')].filter(x => !x.hidden);
      return {
        f: ui.ferramenta,
        aba: ui.abaGrupo.comercio || null,
        subGrupo: subBarraGrupo,
        escondido: sub.classList.contains('escondido'),
        recolhida: sub.classList.contains('recolhida'),
        titulo: sub.querySelector('.sub-titulo') ? sub.querySelector('.sub-titulo').textContent : '',
        abas: [...sub.querySelectorAll('.cat-aba')].map(x => x.dataset.aba),
        abaAtiva: sub.querySelector('.cat-aba.ativa') ? sub.querySelector('.cat-aba.ativa').dataset.aba : null,
        visiveis: visiveis.map(x => x.dataset.id),
        ativa: sub.querySelector('.carta.ativa') ? sub.querySelector('.carta.ativa').dataset.id : null,
        cartaBloqueada: [...sub.querySelectorAll('.carta.bloqueada')].map(x => x.dataset.id),
        barra: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)],
        sub: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      };
    });

    // ---------- 1. A barra em si ----------
    const barra = await page.evaluate(() => {
      const b = document.getElementById('barra-ferramentas');
      const r = b.getBoundingClientRect();
      const itens = [...b.querySelectorAll('.ferramenta')];
      return {
        n: itens.length,
        svgs: itens.filter(x => x.querySelector('svg.icone-svg')).length,
        separadores: b.querySelectorAll('.separador').length,
        emoji: /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(b.innerText),
        altura: Math.round(r.height), largura: Math.round(r.width),
        scroll: b.scrollWidth, client: b.clientWidth,
        fonte: Math.min(...itens.map(x => parseFloat(getComputedStyle(x.querySelector('.nome')).fontSize))),
        rotulos: itens.map(x => x.querySelector('.nome').textContent),
      };
    });
    ok(`${j.nome}: barra com 13 comandos`, barra.n === 13, JSON.stringify(barra.n));
    ok(`${j.nome}: todos os ícones são SVG (sem emoji)`, barra.svgs === 13 && !barra.emoji, `svg=${barra.svgs} emoji=${barra.emoji}`);
    ok(`${j.nome}: separadores funcionais`, barra.separadores === 3, barra.separadores);
    ok(`${j.nome}: barra compacta e encostada ao fundo`, barra.altura <= 70 && barra.altura >= 54 && barra.largura === j.w, `h=${barra.altura} w=${barra.largura}`);
    ok(`${j.nome}: barra não corta nem rola na horizontal`, barra.scroll <= barra.client + 1, `${barra.scroll}/${barra.client}`);
    ok(`${j.nome}: texto da barra legível`, barra.fonte >= 9.5, barra.fonte + 'px');

    // ---------- 2. Abrir Comércio ----------
    await page.click('#barra-ferramentas .ferramenta[data-id="comercio"]');
    await page.waitForTimeout(250);
    let m = await medir();
    linhas.push({ janela: j.nome, cenario: 'comercio', ...m });
    ok(`${j.nome}: Comércio abre o catálogo`, !m.escondido && !m.recolhida && m.subGrupo === 'comercio');
    ok(`${j.nome}: título mostra a categoria e as 13 opções`, m.titulo === 'Comércio · 13 opções', m.titulo);
    ok(`${j.nome}: quatro subcategorias do catálogo`, JSON.stringify(m.abas) === '["basico","alimentacao","varejo","servicos"]', JSON.stringify(m.abas));
    ok(`${j.nome}: Básico começa ativo e seleciona Birosca`, m.abaAtiva === 'basico' && m.f === 'birosca' && m.ativa === 'birosca', `${m.abaAtiva}/${m.f}/${m.ativa}`);
    ok(`${j.nome}: Básico mostra as 5 lojas básicas`, JSON.stringify(m.visiveis) === '["birosca","mercadinho","hortifruti","roupa","celular"]', JSON.stringify(m.visiveis));
    ok(`${j.nome}: painel fica acima da barra e dentro da janela`, m.sub[3] <= m.barra[1] + 1 && m.sub[0] >= 0 && m.sub[0] + m.sub[2] <= j.w + 1, JSON.stringify([m.sub, m.barra]));
    ok(`${j.nome}: painel compacto (não tapa o mapa)`, m.sub[3] < 220 && m.sub[3] < j.h * 0.45, `altura=${m.sub[3]}`);

    // ---------- 3. Abas e seleção ----------
    await page.click('.cat-aba[data-aba="alimentacao"]');
    await page.waitForTimeout(200);
    m = await medir();
    ok(`${j.nome}: aba Alimentação filtra sem trocar a ferramenta`, m.abaAtiva === 'alimentacao' && m.f === 'birosca' && JSON.stringify(m.visiveis) === '["pipoca","padaria","acougue"]', `${m.f} ${JSON.stringify(m.visiveis)}`);
    await page.click('#sub-ferramentas .carta[data-id="padaria"]');
    await page.waitForTimeout(200);
    m = await medir();
    ok(`${j.nome}: clicar em Padaria ativa a ferramenta`, m.f === 'padaria' && m.ativa === 'padaria', m.f);

    // ---------- 4. Recolher / reabrir sem perder a ferramenta ----------
    await page.click('.sub-recolher');
    await page.waitForTimeout(200);
    m = await medir();
    const listaOculta = await page.evaluate(() => getComputedStyle(document.querySelector('.sub-lista')).display);
    ok(`${j.nome}: Recolher esconde a lista`, m.recolhida && listaOculta === 'none' && m.sub[3] < 60, `h=${m.sub[3]} display=${listaOculta}`);
    ok(`${j.nome}: Recolhido identifica a ferramenta ativa`, /Padaria/.test(m.titulo) && /R\$ 350/.test(m.titulo) && m.f === 'padaria', m.titulo);
    ok(`${j.nome}: barra continua a marcar Comércio`, await page.evaluate(() => document.querySelector('#barra-ferramentas [data-id="comercio"]').classList.contains('ativa')));
    await page.click('.sub-recolher');
    await page.waitForTimeout(200);
    m = await medir();
    ok(`${j.nome}: Mostrar reabre no mesmo estado`, !m.recolhida && m.abaAtiva === 'alimentacao' && m.ativa === 'padaria' && m.f === 'padaria', `${m.abaAtiva}/${m.ativa}`);
    // escolher outra opção pelo teclado/estado com o painel recolhido: ao reabrir, a aba acompanha
    await page.evaluate(() => { alternarSubBarra(); escolherFerramenta('birosca'); });
    await page.waitForTimeout(100);
    await page.click('.sub-recolher');
    await page.waitForTimeout(150);
    m = await medir();
    ok(`${j.nome}: reabrir sincroniza a aba da ferramenta escolhida recolhida`, m.abaAtiva === 'basico' && m.ativa === 'birosca' && m.f === 'birosca', `${m.abaAtiva}/${m.ativa}`);
    await page.evaluate(() => { escolherFerramenta('padaria'); });

    // ---------- 5. Trocar de categoria ----------
    await page.click('#barra-ferramentas .ferramenta[data-id="servicos"]');
    await page.waitForTimeout(250);
    m = await medir();
    linhas.push({ janela: j.nome, cenario: 'servicos', ...m });
    ok(`${j.nome}: trocar de categoria sincroniza catálogo e ferramenta`, m.subGrupo === 'servicos' && m.titulo === 'Serviços · 7 opções' && m.f === 'escola' && m.ativa === 'escola', `${m.titulo}/${m.f}/${m.ativa}`);
    ok(`${j.nome}: grupo sem subcategorias não mostra abas`, m.abas.length === 0 && m.visiveis.length === 7, `${m.abas.length}/${m.visiveis.length}`);
    await page.click('#barra-ferramentas .ferramenta[data-id="comercio"]');
    await page.waitForTimeout(250);
    m = await medir();
    ok(`${j.nome}: Comércio volta na última aba e ferramenta`, m.abaAtiva === 'alimentacao' && m.f === 'padaria' && m.ativa === 'padaria', `${m.abaAtiva}/${m.f}`);

    // ---------- 6. Item bloqueado ----------
    await page.evaluate(() => { estado.popMaxima = 0; subBarraGrupo = null; ui.escolhaGrupo = {}; ui.abaGrupo = {}; escolherFerramenta('comercio'); });
    await page.waitForTimeout(250);
    await page.click('.cat-aba[data-aba="alimentacao"]');
    await page.waitForTimeout(200);
    m = await medir();
    ok(`${j.nome}: item bloqueado mantém o cadeado/requisito`, m.cartaBloqueada.includes('padaria') && m.cartaBloqueada.includes('acougue'), JSON.stringify(m.cartaBloqueada));
    const antesBloqueio = await medir();
    await page.click('#sub-ferramentas .carta[data-id="padaria"]');
    await page.waitForTimeout(250);
    const depoisBloqueio = await medir();
    const textoAviso = await page.evaluate(() => [...document.querySelectorAll('#mensagens .mensagem')].map(x => x.textContent).join(' | '));
    ok(`${j.nome}: clicar em bloqueado não ativa a ferramenta`, depoisBloqueio.f === antesBloqueio.f && /liberado com 20 moradores/.test(textoAviso), `${depoisBloqueio.f} :: ${textoAviso}`);
    await page.evaluate(() => { estado.popMaxima = 99999; ui.popMaximaVista = -1; atualizarInterface(); });

    // ---------- 7. Construir com o painel recolhido (clique real no mapa) ----------
    await page.evaluate(() => { ui.escolhaGrupo = {}; ui.abaGrupo = {}; escolherFerramenta('comercio'); estado.dinheiro = 10000; });
    await page.waitForTimeout(200);
    await page.click('.sub-recolher');
    await page.waitForTimeout(200);
    const alvo = await page.evaluate(() => {
      const f = 'birosca';
      for (const t of estado.tiles) {
        if (!podeConstruir(f, t).ok) continue;
        const p = projetar(t.x + 0.5, t.y + 0.5, t.h * HZ);
        const x = camera.x + p[0] * camera.zoom, y = camera.y + p[1] * camera.zoom;
        if (x < 20 || y < 90 || x > innerWidth - 20 || y > innerHeight - 90) continue;
        if (document.elementFromPoint(x, y) !== document.getElementById('tela')) continue;
        return { x: Math.round(x), y: Math.round(y), tx: t.x, ty: t.y };
      }
      return null;
    });
    ok(`${j.nome}: existe um lote livre visível para o teste`, !!alvo, JSON.stringify(alvo));
    if (alvo) {
      const antes = await page.evaluate(() => estado.tiles.filter(t => t.obra).length);
      await page.mouse.click(alvo.x, alvo.y);
      await page.waitForTimeout(400);
      const depois = await page.evaluate(({ tx, ty }) => ({ n: estado.tiles.filter(t => t.obra).length, tipo: tileEm(tx, ty).obra ? tileEm(tx, ty).obra.tipo : null, dinheiro: estado.dinheiro }), { tx: alvo.tx, ty: alvo.ty });
      ok(`${j.nome}: construir com o painel recolhido funciona`, depois.n === antes + 1 && depois.tipo === 'birosca' && depois.dinheiro < 10000, JSON.stringify(depois));
      // clicar nos controlos da interface não constrói no terreno
      const antesUI = depois.n;
      await page.click('.sub-cabecalho .sub-titulo');
      await page.click('#barra-ferramentas .ferramenta[data-id="comercio"]'); // reabre o painel
      await page.waitForTimeout(200);
      await page.click('#sub-ferramentas .carta[data-id="birosca"]');
      await page.waitForTimeout(150);
      const depoisUI = await page.evaluate(() => estado.tiles.filter(t => t.obra).length);
      ok(`${j.nome}: cliques na interface não constroem no mapa`, depoisUI === antesUI, `${antesUI}->${depoisUI}`);
    }

    // ---------- 8. Demolir ----------
    if (alvo) {
      await page.evaluate(() => { escolherFerramenta('demolir'); });
      await page.waitForTimeout(150);
      await page.mouse.click(alvo.x, alvo.y);
      await page.waitForTimeout(350);
      const ficou = await page.evaluate(({ tx, ty }) => tileEm(tx, ty).obra, { tx: alvo.tx, ty: alvo.ty });
      ok(`${j.nome}: Demolir funciona com a barra nova`, !ficou, JSON.stringify(ficou));
    }

    // ---------- 9. Comprar sem dinheiro ----------
    await page.evaluate(() => { estado.dinheiro = 10000; ui.escolhaGrupo = {}; ui.abaGrupo = {}; subBarraGrupo = null; escolherFerramenta('comercio'); });
    await page.waitForTimeout(200);
    const alvoPobre = await page.evaluate(() => {
      const f = 'birosca';
      for (const t of estado.tiles) {
        if (!podeConstruir(f, t).ok) continue;
        const p = projetar(t.x + 0.5, t.y + 0.5, t.h * HZ);
        const x = camera.x + p[0] * camera.zoom, y = camera.y + p[1] * camera.zoom;
        if (x < 20 || y < 90 || x > innerWidth - 20 || y > innerHeight - 90) continue;
        if (document.elementFromPoint(x, y) !== document.getElementById('tela')) continue;
        return { x: Math.round(x), y: Math.round(y), tx: t.x, ty: t.y };
      }
      return null;
    });
    if (alvoPobre) {
      await page.evaluate(() => { estado.dinheiro = 0; });
      await page.mouse.click(alvoPobre.x, alvoPobre.y);
      await page.waitForTimeout(300);
      const r = await page.evaluate(({ tx, ty }) => ({ obra: !!tileEm(tx, ty).obra, dinheiro: estado.dinheiro, msg: [...document.querySelectorAll('#mensagens .mensagem')].map(x => x.textContent).join(' | ') }), { tx: alvoPobre.tx, ty: alvoPobre.ty });
      ok(`${j.nome}: sem dinheiro a construção é recusada`, !r.obra && r.dinheiro === 0 && /Falta dinheiro/.test(r.msg), JSON.stringify(r));
    }

    // ---------- 10. Voltar a Olhar + atalhos ----------
    await page.click('#barra-ferramentas .ferramenta[data-id="selecionar"]');
    await page.waitForTimeout(200);
    m = await medir();
    ok(`${j.nome}: Olhar termina o modo de construção`, m.f === 'selecionar' && m.escondido, `${m.f}/${m.escondido}`);
    await page.keyboard.press('5'); // atalho do Comércio
    await page.waitForTimeout(250);
    m = await medir();
    ok(`${j.nome}: atalho 5 abre Comércio`, m.subGrupo === 'comercio' && !m.escondido, `${m.subGrupo}/${m.escondido}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    m = await medir();
    ok(`${j.nome}: Escape volta a Olhar e fecha o catálogo`, m.f === 'selecionar' && m.escondido, `${m.f}/${m.escondido}`);

    // ---------- 11. Save/load ----------
    const save = await page.evaluate(() => {
      estado.dinheiro = 777; estado.dia = 9;
      tileEm(1, 1).obra = { tipo: 'birosca', nivel: 0, moradores: 0, var: 1 };
      salvarJogo();
      const s = carregarJogo();
      return { dinheiro: s && s.dinheiro, dia: s && s.dia, obra: s && s.tiles[1 * N + 1].obra && s.tiles[1 * N + 1].obra.tipo };
    });
    ok(`${j.nome}: gravar e carregar mantém o save`, save.dinheiro === 777 && save.dia === 9 && save.obra === 'birosca', JSON.stringify(save));

    if (process.env.FOTOS === '1') {
      await page.evaluate(() => { escolherFerramenta('comercio'); });
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${prefixo}-${j.nome}-comercio.png`, timeout: 180000 });
    }
    await ctx.close();
  }

  linhas.forEach(l => console.log(`${l.janela.padEnd(13)} ${l.cenario.padEnd(9)} f=${l.f.padEnd(10)} sub=${JSON.stringify(l.sub)} visiveis=${l.visiveis.length} ativa=${l.ativa}`));
  checks.forEach(c => console.log(c));
  console.log('FALHAS:', JSON.stringify(falhas, null, 1));
  console.log('erros', JSON.stringify(erros));
  await browser.close();
  if (falhas.length || erros.length) process.exitCode = 1;
})();
