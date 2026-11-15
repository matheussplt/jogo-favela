// Fotos do CICLO DE DIREÇÃO DE ARTE (sessão 23): sempre os mesmos ângulos, na cidade do modo "Testar tudo",
// para comparar ANTES e DEPOIS de cada mudança visual.
// Uso (de uma pasta de saída):  node /caminho/jogo-favela/testes/ciclo.js PREFIXO [vista1,vista2...]
// Vistas: balanco (puxadinho sobre o beco), laje (casa com churrasco), trem (mira num vagão), palmeira (mira numa palmeira de rua), gente (mira numa pessoa), entrada (pé do morro, onde os becos encostam na rua), beco (favela ao nível do beco), favela (de perto, de lado), cima (favela vista de cima, como a foto 10),
//         morro (o morro inteiro, ângulo do jogo), suburbio (rua do subúrbio), miolo (miolo residencial, longe das avenidas), horizonte, estacao, canal, praca, pedraloja, orla, orlaperto, praia, praia2, praiaQuina, mar, marLonge, cargueiro (olhando para o mar, com um cargueiro passando)
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'ciclo';
const so = process.argv[3] ? process.argv[3].split(',') : null;
// FOTO=jpg grava JPEG (leve, para pôr no repositório no loop de arte); padrão PNG
const EXT = process.env.FOTO === 'jpg' ? 'jpg' : 'png';
const QUAL = EXT === 'jpg' ? { quality: 78 } : {};
const chamadasPorVista = {};
const VISTAS = {
  beco: [7.5, 8.5, 7, Math.PI / 4 + 0.4, -2, 10],
  entrada: [7.5, 14.6, 6, Math.PI / 2 + 0.35, 2, 10],
  patamar: [7.5, 12.5, 7, Math.PI / 2 + 0.6, 6, 10],
  pe: [7.4, 14.9, 14, Math.PI / 2 + 0.5, 6, 10],
  calcada: [19.5, 15.2, 14, Math.PI / 2 + 0.3, 2, 10],
  favela: [9, 10, 3.2, Math.PI / 4 + 0.2, 4, 15],
  cima: [8, 8, 2.2, Math.PI / 4, 40, 12],
  morro: [10, 12, 1.3, Math.PI / 4 + 0.3, 0, 16.5],
  noite: [10, 12, 1.3, Math.PI / 4 + 0.3, 0, 21.5],
  noiteperto: [9, 10, 3.2, Math.PI / 4 + 0.2, 4, 21.5],
  escada: [7.5, 11.5, 11, Math.PI / 2 + 0.25, 10, 10],
  degraus: [7.5, 12.5, 20, Math.PI / 2 + 0.15, 2, 10],
  suburbio: [21.5, 19.5, 2.4, Math.PI / 4 + 0.5, 8, 9],
  rua: [18.5, 21, 6, Math.PI / 2 + 0.4, 0, 9],
  miolo: [21, 21, 3.4, Math.PI / 4 + 0.15, 10, 16],   // (V3) miolo residencial do subúrbio, longe das avenidas, vista oblíqua
  predio: [22.5, 18.5, 7, Math.PI / 4 + 0.2, 0, 10],
  horizonte: [14, 20, 0.75, Math.PI / 4 + 0.35, -4, 16.8],
  longe: [2, -2, 1.1, Math.PI / 4 - 0.5, -6, 15],
  estacao: [12.5, 25.8, 3.4, Math.PI - 0.4, 14, 15],
  plataforma: [12.3, 24.6, 9, Math.PI / 2 + 0.35, 4, 11],
  canal: [30.5, 24, 2.6, Math.PI / 4 + 0.3, 22, 15],
  valao: [30.5, 21.5, 7, 0.3, 6, 15],
  praca: [25.5, 17.5, 6, Math.PI / 4 + 0.3, 30, 10],
  pedraloja: [21, 20, 8, Math.PI / 4 + 0.3, 22, 10],
  orlaperto: [59.8, 44, 12, -Math.PI / 4, 16, 10],
  orla: [58.5, 44, 4, -Math.PI / 4, 10, 10],
  praia: [61, 44, 7, -0.3, 16, 11],
  praia2: [61.5, 40, 2.5, -Math.PI / 4 - 0.5, 6, 15],
  praiaQuina: [61, 61, 3, Math.PI / 4, 18, 11],
  praiaGente: [61.2, 45, 16, -0.25, 12, 11],
  mar: [63, 46, 4, -0.15, 22, 11],
  marLonge: [56, 52, 0.9, Math.PI / 4 + 0.2, -2, 16],
  cargueiro: [64, 84, 1.4, -Math.PI / 2 + 0.15, 0, 16],
};
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  page.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 160)); });
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  // esconde a interface para a foto mostrar só o 3D
  await page.evaluate(() => {
    estado.velocidade = 0;
    for (const id of ['barra-topo', 'jornal', 'coluna-esquerda', 'barra-ferramentas', 'mensagens', 'painel-info']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  });
  for (const [nome, [x, z, zoom, giro, incl, hora]] of Object.entries(VISTAS)) {
    if (so && !so.includes(nome)) continue;
    if (nome === 'cargueiro') await page.evaluate(() => { if (g3.cargueiros) g3.cargueiros[0].atraso = 280 - performance.now() / 1000; });
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}.${EXT}`, ...QUAL });
    chamadasPorVista[nome] = await page.evaluate(() => ({ chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles }));
  }
  // vista "gente": a câmera mira numa pessoa de verdade do trânsito (a 1ª na calçada do subúrbio)
  if (!so || so.includes('gente')) {
    await page.evaluate(() => { g3.alvo = { x: 20, z: 20 }; camera.zoom = 4; estado.hora = 10; });
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      const p = g3.frota.pessoa, m = new THREE.Matrix4(), v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { p.getMatrixAt(i, m); v.setFromMatrixPosition(m); if (v.x > 17 && v.z > 17 && v.x < 34 && v.z < 34) break; }
      g3.alvo = { x: v.x, z: v.z }; camera.zoom = 14; g3.giro = g3.giroAlvo = Math.PI / 4 + 0.3; g3.inclinacaoExtra = 30;
      estado.velocidade = 0;
    });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-gente.${EXT}`, ...QUAL });
  }
  // vista "balanco": mira numa casa da favela com puxadinho em balanço sobre o beco, olhando de dentro do beco
  if (!so || so.includes('balanco')) {
    await page.evaluate(() => {
      let alvo = null;
      for (const t of estado.tiles) {
        const o = t.obra;
        if (alvo || !o || o.tipo !== 'casa' || t.area !== 'favela' || o.nivel < 2 || t.x < 4 || t.y < 4 || t.x > 12 || t.y > 12) continue;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const v = tileEm(t.x + dx, t.y + dz);
          if (v && v.obra && v.obra.tipo === 'escadaria' && rnd(o.var, 700 + dx * 3 + dz) <= 0.35) { alvo = [t, dx, dz]; break; }
        }
      }
      const [t, dx, dz] = alvo;
      g3.alvo = { x: t.x + 0.5 + dx * 0.9, z: t.y + 0.5 + dz * 0.9 }; camera.zoom = 5;
      g3.giro = g3.giroAlvo = Math.atan2(dz, dx) + 0.6; g3.inclinacaoExtra = 14; estado.hora = 11;
    });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-balanco.${EXT}`, ...QUAL });
  }
  // vista "loja": loja de rua do subúrbio vista da rua (de frente)
  if (!so || so.includes('loja')) {
    await page.evaluate(() => {
      const t = estado.tiles.find(t => t.obra && ehComercio(t.obra.tipo) && noSuburbio(t) && t.x > 16 && t.y > 16 && t.x < 34 && t.y < 34 && ['mercadinho', 'farmacia', 'lanchonete', 'roupa', 'celular', 'birosca'].includes(t.obra.tipo)) || tileEm(20, 20);
      const giro = giroParaAcesso3d(t);
      g3.alvo = { x: t.x + 0.5 + Math.sin(giro) * 0.5, z: t.y + 0.5 + Math.cos(giro) * 0.5 }; camera.zoom = 9;
      g3.giro = g3.giroAlvo = Math.atan2(Math.cos(giro), Math.sin(giro)) + 0.45; g3.inclinacaoExtra = 2; estado.hora = 10;
    });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-loja.${EXT}`, ...QUAL });
  }
  // vista "poste": mira numa luminária de rua (braço curvo), de lado
  if (!so || so.includes('poste')) {
    await page.evaluate(() => {
      let alvo = null;
      g3.terreno.traverse(o => { if (!alvo && o.isInstancedMesh && o.material === g3.mat.lampadaRua) alvo = o; });
      const m = new THREE.Matrix4(), v = new THREE.Vector3();
      for (let i = 0; i < alvo.count; i++) { alvo.getMatrixAt(i, m); v.setFromMatrixPosition(m); if (v.x > 17 && v.z > 17 && v.x < 34 && v.z < 34) break; }
      g3.alvo = { x: v.x, z: v.z }; camera.zoom = 8; g3.giro = g3.giroAlvo = 0.4; g3.inclinacaoExtra = 4; estado.hora = 11;
    });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-poste.${EXT}`, ...QUAL });
  }
  // vista "platibanda": casa antiga de platibanda do subúrbio (mesmo sorteio de casaSuburbio3d), de frente, da rua
  if (!so || so.includes('platibanda')) {
    await page.evaluate(() => {
      const t = estado.tiles.find(t => t.obra && t.obra.tipo === 'casa' && noSuburbio(t) && t.obra.nivel === 1 && rnd(t.obra.var, 80) < 0.5 && t.x > 16 && t.y > 16) || tileEm(20, 20);
      const giro = giroParaRua3d(t);
      g3.alvo = { x: t.x + 0.5 + Math.sin(giro) * 0.6, z: t.y + 0.5 + Math.cos(giro) * 0.6 }; camera.zoom = 9;
      g3.giro = g3.giroAlvo = Math.atan2(Math.cos(giro), Math.sin(giro)) + 0.5; g3.inclinacaoExtra = 2; estado.hora = 10;
    });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-platibanda.${EXT}`, ...QUAL });
  }
  // vista "laje": mira numa casa da favela que tem churrasco na laje (mesmo sorteio de casaFavela3d)
  if (!so || so.includes('laje')) {
    await page.evaluate(() => {
      const t = estado.tiles.find(t => t.obra && t.obra.tipo === 'casa' && t.area === 'favela' && t.obra.nivel >= 2 && rnd(t.obra.var, 560) < 0.3 && rnd(t.obra.var, 440) >= 0.4 && t.x > 1 && t.y > 1) || tileEm(8, 8);
      g3.alvo = { x: t.x + 0.5, z: t.y + 0.5 }; camera.zoom = 9; g3.giro = g3.giroAlvo = Math.PI / 4 + 0.3; g3.inclinacaoExtra = 30; estado.hora = 16;
    });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-laje.${EXT}`, ...QUAL });
  }
  // vista "trem": mira no 1º vagão que estiver dentro do mapa (deixa o tempo andar até o trem aparecer)
  if (!so || so.includes('trem')) {
    await page.evaluate(() => { estado.velocidade = 1; g3.alvo = { x: 14, z: 25.5 }; camera.zoom = 2; estado.hora = 14; });
    await page.waitForFunction(() => { const v = g3.frota && (g3.frota.cabine && g3.frota.cabine.count ? g3.frota.cabine : g3.frota.vagao); if (!v || !v.count) return false; const m = new THREE.Matrix4(), p = new THREE.Vector3();
      for (let i = 0; i < v.count; i++) { v.getMatrixAt(i, m); p.setFromMatrixPosition(m); if (p.x > 3 && p.x < 33) { window.__trem = { x: p.x, z: p.z }; return true; } } return false; }, null, { timeout: 120000 });
    await page.evaluate(() => { estado.velocidade = 0; g3.alvo = { x: window.__trem.x, z: window.__trem.z }; camera.zoom = 6; g3.giro = g3.giroAlvo = Math.PI / 2 + 0.25; g3.inclinacaoExtra = 34; });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-trem.${EXT}`, ...QUAL });
  }
  // vista "palmeira": mira numa palmeira de rua de verdade (a 1ª instância da copa)
  if (!so || so.includes('palmeira')) {
    await page.evaluate(() => {
      let alvo = null;
      g3.terreno.traverse(o => { if (!alvo && o.isInstancedMesh && o.material === g3.mat.palmaRua) alvo = o; });
      const m = new THREE.Matrix4(), v = new THREE.Vector3();
      for (let i = 0; alvo && i < alvo.count; i++) { alvo.getMatrixAt(i, m); v.setFromMatrixPosition(m); if (v.x > 16 && v.z > 16) break; }
      g3.alvo = { x: v.x, z: v.z }; camera.zoom = 7; g3.giro = g3.giroAlvo = Math.PI / 4 + 0.2; g3.inclinacaoExtra = 8; estado.hora = 10;
    });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-palmeira.${EXT}`, ...QUAL });
  }
  const info = await page.evaluate(() => ({ chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles }));
  console.log('ultimo quadro:', JSON.stringify(info));
  console.log('por vista:', JSON.stringify(chamadasPorVista));
  console.log('erros', erros.slice(0, 5));
  await browser.close();
})();
