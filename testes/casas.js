// VITRINE DAS CASAS DO SUBÚRBIO (sessão 23): no modo "Testar tudo", troca as casas de duas ruas por casas de TODOS os níveis
// e variantes, lado a lado, e fotografa sempre dos mesmos ângulos (antes/depois de mexer nos modelos).
// Uso (de uma pasta de saída):  node /caminho/jogo-favela/testes/casas.js PREFIXO
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'casas';
const so = process.argv[3] ? process.argv[3].split(',') : null;   // só estas vistas (opcional)
const VISTAS = {
  // (a câmera fica em alvo + (cos giro, sin giro): giro +π/2 = câmera do lado +z olhando para −z)
  perto1: [38, 30.4, 10, Math.PI / 2 + 0.35, 8, 10],
  perto2: [40, 30.4, 10, Math.PI / 2 + 0.35, 8, 10],
  perto3: [42, 30.4, 10, Math.PI / 2 + 0.35, 8, 10],
  perto4: [44, 30.4, 10, Math.PI / 2 + 0.35, 8, 10],
  perto5: [46, 30.4, 10, Math.PI / 2 + 0.35, 8, 10],
  perto6: [48.5, 30.4, 8, Math.PI / 2 + 0.35, 12, 10],
  maqTodas: [43.5, 30.5, 2.6, Math.PI / 2 + 0.35, 16, 10],
  condo1: [25.5, 9.5, 3, Math.PI / 2 + 0.6, 16, 10],
  condo2: [25.5, 9.5, 1.8, -Math.PI / 4, 26, 10],
  condo3: [25.5, 9.6, 7, Math.PI / 2 + 0.5, 20, 10],
  condo4: [26.2, 9.4, 7, 0.4, 20, 10],
  lazer: [25.5, 9.5, 10, Math.PI / 4, 52, 10],
  lazer2: [25.5, 9.5, 4, Math.PI / 4, 60, 10],
  condoNoite: [25.5, 9.6, 4, Math.PI / 2 + 0.5, 18, 21],
  tijuca: [48.5, 30.2, 5, Math.PI / 2 + 0.35, 14, 10],
  boteco: [24.4, 20.4, 9, -3 * Math.PI / 4, 12, 17],
  boteco2: [28.4, 20.4, 9, -3 * Math.PI / 4 + 0.3, 14, 11],
  botecoNoite: [24.4, 20.4, 8, -3 * Math.PI / 4, 14, 20.5],
  rua1: [18.5, 20.3, 11, -Math.PI / 2 + 0.7, 8, 10],
  rua2: [25.5, 20.3, 11, -Math.PI / 2 + 0.7, 8, 10],
  rua3: [32, 20.3, 11, -Math.PI / 2 + 0.7, 8, 10],
  outro: [25.5, 17.7, 11, Math.PI / 2 + 0.7, 8, 10],
  tarde: [43.5, 30.5, 4, Math.PI / 2 + 0.5, 12, 16.8],
  noite: [43.5, 30.5, 4, Math.PI / 2 + 0.5, 12, 21],
};
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  const lista = await page.evaluate(() => {
    estado.velocidade = 0;
    for (const id of ['barra-topo', 'jornal', 'coluna-esquerda', 'barra-ferramentas', 'mensagens', 'painel-info']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    // MAQUETE: uma casa de cada variante, lado a lado, na área nova vazia (Beira da Linha, y = 30), todas de frente para +z.
    // A variante sai do sorteio rnd(var, k) dentro de casaSuburbio3d: aqui procura um 'var' que caia em cada caso.
    const r = (v, k) => rnd(v, k);
    const casos = [
      ['1 platibanda', 1, v => r(v, 80) < 0.4],
      ['1 alpendre', 1, v => r(v, 80) >= 0.4 && r(v, 52) < 0.35],
      ['1 laje+puxadinho', 1, v => r(v, 80) >= 0.4 && r(v, 52) >= 0.35 && r(v, 52) < 0.7],
      ['1 telhado', 1, v => r(v, 80) >= 0.4 && r(v, 52) >= 0.7],
      ['2 Valqueire', 2, v => r(v, 60) < 0.35],
      ['2 tijolo+escada', 2, v => r(v, 60) >= 0.35 && r(v, 60) < 0.65],
      ['2 laje+loja', 2, v => r(v, 60) >= 0.65 && r(v, 2) < 0.4],
      ['2 laje', 2, v => r(v, 60) >= 0.65 && r(v, 2) >= 0.4],
      ['3 conjunto', 3, v => r(v, 61) < 0.4],
      ['3 Vicente de Carvalho', 3, v => r(v, 61) >= 0.4 && r(v, 62) < 0.6],
      ['3 pilotis', 3, v => r(v, 61) >= 0.4 && r(v, 62) >= 0.6],
      ['4 Tijuca', 4, v => r(v, 75) < 0.45],
      ['4 prédio', 4, v => r(v, 75) >= 0.45],
    ];
    const feitos = [];
    casos.forEach(([nome, nivel, ok], i) => {
      const t = tileEm(37 + i, 30);
      let v = 5 + i * 31; while (!ok(v)) v++;
      t.obra = { tipo: 'casa', nivel, var: v, moradores: 2 };
      feitos.push([nome, 37 + i, v]);
    });
    // e a rua de verdade (y = 19) com casas de todos os níveis nas duas calçadas
    let i = 0;
    for (const y of [20, 18]) for (let x = 16; x <= 34; x++) {
      const t = tileEm(x, y);
      if (!t || t.tipo === 'rua' || t.trilho || t.ponte || t.tipo === 'canal') continue;
      t.obra = { tipo: 'casa', nivel: [1, 2, 1, 3, 2, 1, 4, 2][i % 8], var: 11 + i * 17, moradores: 2 };
      i++;
    }
    // BOTECO DE ESQUINA: as esquinas (24, 20) e (28, 20) viram boteco (procura um 'var' sorteado como boteco)
    for (const [x, y, nivel] of [[24, 20, 2], [28, 20, 1]]) { let v = 900; while (rnd(v, 86) >= 0.5) v++; tileEm(x, y).obra = { tipo: 'casa', nivel, var: v, moradores: 2 }; }
    // CONDOMÍNIO: o quarteirão x 24–26, y 8–10 é sorteado como condomínio (ehCondominio3d), de blocos
    const niv = [3, 3, 4, 3, 3, 3, 4, 3, 3];
    let k = 0;
    for (let y = 8; y <= 10; y++) for (let x = 24; x <= 26; x++) { tileEm(x, y).obra = { tipo: 'casa', nivel: niv[k], var: 700 + k * 13, moradores: 2 }; k++; }
    recalcular();
    return feitos;
  });
  console.log('casas da vitrine:', JSON.stringify(lista));
  for (const [nome, [x, z, zoom, giro, incl, hora]] of Object.entries(VISTAS)) {
    if (so && !so.includes(nome)) continue;
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}.png` });
  }
  console.log('ultimo quadro:', JSON.stringify(await page.evaluate(() => ({ chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles }))));
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
