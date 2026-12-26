// Modo "Testar tudo" (sessão 22): o botão da janela de início monta a cidade pronta, com tudo liberado.
// Confere: áreas compradas, dinheiro, desbloqueios, construções nos lugares certos, simulação rodando, save e confirmação.
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO);
  await page.waitForTimeout(800);
  // jogo novo (sem save): a janela de início está aberta → clique em "Testar tudo"
  await page.click('#btn-modo-teste');
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const tipos = {};
    for (const t of estado.tiles) if (t.obra) tipos[t.obra.tipo] = (tipos[t.obra.tipo] || 0) + 1;
    const casas = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa');
    const precisa = ['escadaria', 'casa', 'caixa', 'mototaxi', 'praca', 'escola', 'cabine', 'birosca', 'mercadinho', 'padaria', 'largo',
      'ete', 'ciep', 'delegacia', 'bombeiros', 'estacao', 'onibus', 'van', 'supermercado', 'shopping', 'posto', 'galpao', 'fabrica'];
    return {
      modal: document.getElementById('modal-ajuda').classList.contains('escondido') ? 'fechado' : 'aberto',
      modoTeste: estado.modoTeste, areas: AREAS.every(a => estado.areas[a.id]), dinheiro: estado.dinheiro,
      orlaNobre: Object.entries(estado.tiles.filter(t => t.y === 58 && t.x >= 38 && t.x <= 55 && t.obra && t.obra.tipo === 'casa').reduce((n, t) => { n['nível ' + t.obra.nivel] = (n['nível ' + t.obra.nivel] || 0) + 1; return n; }, {})).map(e => e.join(': ')).join(', '),
      tudoLiberado: Object.keys(OBRAS).every(k => desbloqueado(k)), objetivo: document.getElementById('obj-texto').textContent,
      populacao: resumo().populacao, faltando: precisa.filter(p => !tipos[p]),
      casasComAcesso: Math.round(100 * casas.filter(t => t.acesso).length / casas.length) + '%',
      favelaComAgua: Math.round(100 * casas.filter(t => !noSuburbio(t) && t.agua).length / casas.filter(t => !noSuburbio(t)).length) + '%',
      areasNovasVazias: estado.tiles.filter(t => ehAreaNova(t.x, t.y) && !(t.y >= 54 && t.x >= 38 && t.x <= 55) && t.obra && t.obra.tipo !== 'arvore').length === 0,
    };
  });
  // a simulação roda alguns dias sem erro
  r.depoisDe5Dias = await page.evaluate(() => { for (let i = 0; i < 5; i++) novoDia(); return { dia: estado.dia, populacao: resumo().populacao, satisfacao: resumo().satisfacao, saldo: Math.round(resumo().saldo), dinheiro: Math.round(estado.dinheiro), orla: estado.tiles.filter(t => t.y === 58 && t.obra && t.obra.tipo === 'casa').map(t => t.obra.nivel).join('') }; });
  // o save lembra que é modo teste (lê de volta o que foi gravado; recarregar a página aqui é instável porque,
  // sem placa de vídeo, cada quadro leva ~1 s e o navegador às vezes não termina de gravar antes de recarregar)
  r.depoisDeRecarregar = await page.evaluate(() => { salvarJogo(); const c = carregarJogo(); return { modoTeste: c.modoTeste, dia: c.dia, casas: c.tiles.filter(t => t.obra && t.obra.tipo === 'casa').length }; });
  // com um jogo andando, o botão pede confirmação (o 1º clique não apaga nada)
  await page.evaluate(() => { apagarJogo(); iniciarEstado(novoEstado()); estado.dia = 7; abrirAjuda(); });
  await page.click('#btn-modo-teste');
  r.primeiroClique = await page.evaluate(() => ({ dia: estado.dia, modoTeste: !!estado.modoTeste, botao: document.getElementById('btn-modo-teste').textContent.slice(0, 20) }));
  await page.click('#btn-modo-teste');
  await page.waitForTimeout(800);
  r.segundoClique = await page.evaluate(() => ({ dia: estado.dia, modoTeste: !!estado.modoTeste }));
  console.log(JSON.stringify(r, null, 1));
  console.log('erros', erros.slice(0, 5));
  await browser.close();
})();
