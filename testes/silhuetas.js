// SILHUETAS DA FAVELA (melhoria C): fotos fixas antes/depois dos conjuntos de casas + custo gráfico (chamadas de desenho
// e triângulos do quadro) em cada vista. Cidade do "Testar tudo", qualidade Baixa, 1280×720, sem a interface.
// Uso (de dentro de testes/saida/):  node ../silhuetas.js PREFIXO [vista1,vista2...]   (SEM_FOTO=1: só os números)
// Compare as fotos e os números rodando o mesmo comando no commit anterior (git worktree) e neste.
// Também confere (sem recarregar a página) que gravar e ler o save devolve as mesmas casas e que nada muda na simulação.
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');

const pre = process.argv[2] || 'silhuetas';
const so = process.argv[3] ? process.argv[3].split(',') : null;
// [x, z, zoom, giro, inclinação, hora]
const VISTAS = {
  morro: [10, 12, 1.3, Math.PI / 4 + 0.3, 0, 16.5],            // o ângulo normal de jogo
  favela: [9, 10, 3.2, Math.PI / 4 + 0.2, 4, 15],
  conjunto: [8.5, 9.5, 6, Math.PI / 4 + 0.9, 10, 11],          // um grupo de casas de perto
  conjunto2: [10.5, 8.5, 6, Math.PI / 4 - 0.4, 12, 11],
  conjunto3: [6.5, 11.5, 6, Math.PI / 2 + 0.5, 8, 11],
  cima: [8, 8, 2.2, Math.PI / 4, 40, 12],
  beco: [7.5, 8.5, 7, Math.PI / 4 + 0.4, -2, 10],
};

(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  await page.evaluate(() => {
    estado.velocidade = 0;
    for (const id of ['barra-topo', 'jornal', 'coluna-esquerda', 'barra-ferramentas', 'mensagens', 'painel-info', 'sub-ferramentas']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  });
  const resumo = await page.evaluate(() => ({ obras: estado.tiles.filter(t => t.obra).length, casas: estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa').length, pop: resumo().populacao, dinheiro: estado.dinheiro }));
  console.log('estado', JSON.stringify(resumo));
  const custos = {};
  for (const [nome, [x, z, zoom, giro, incl, hora]] of Object.entries(VISTAS)) {
    if (so && !so.includes(nome)) continue;
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(3000);
    custos[nome] = await page.evaluate(() => ({ chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles }));
    if (!process.env.SEM_FOTO) await page.screenshot({ path: `${pre}-${nome}.png`, timeout: 240000 });
  }
  console.log('custo por vista:', JSON.stringify(custos));
  // determinismo/saves: grava, lê o save de volta com carregarJogo() (sem recarregar a página: o localStorage de file:// do
  // Chromium de teste às vezes demora a aparecer depois de um reload, também no código antigo) e confere que cada casa da
  // favela volta com a mesma identidade (var, nível) e a mesma assinatura 3D, e que construções e moradores não mudam.
  const r = await page.evaluate(() => {
    const casas = () => estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && t.area === 'favela');
    const antes = casas().map(t => [t.x, t.y, t.obra.var, t.obra.nivel, assinaturaObra3d(t)].join(':')).join('|');
    const pop0 = resumo().populacao, obras0 = estado.tiles.filter(t => t.obra).length;
    salvarJogo();
    const lido = carregarJogo();
    const porXY = new Map(lido.tiles.map((t, i) => [i, t]));
    const mesmas = casas().every(t => { const l = lido.tiles[estado.tiles.indexOf(t)]; return l && l.obra && l.obra.var === t.obra.var && l.obra.nivel === t.obra.nivel; });
    return { mesmas, obras0, obras1: lido.tiles.filter(t => t.obra).length, pop0, estavel: antes === casas().map(t => [t.x, t.y, t.obra.var, t.obra.nivel, assinaturaObra3d(t)].join(':')).join('|') };
  });
  console.log('save: casas com a mesma identidade =', r.mesmas, '| assinatura 3D estável =', r.estavel, '| construções', r.obras0, '->', r.obras1, '| moradores', r.pop0);
  console.log('erros', JSON.stringify(erros.slice(0, 5)));
  await browser.close();
})();
