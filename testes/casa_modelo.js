// CASA-MODELO NO JOGO (2026-11-01): carrega o GLB da casa-modelo feita no Blender (ferramentas/blender/casa_modelo.py)
// dentro do jogo de verdade e troca por ela algumas casas da favela, só nesta página de teste. O jogo NÃO muda.
// Tira fotos ANTES/DEPOIS nos mesmos ângulos e mede o custo (chamadas de desenho e triângulos).
// Uso (de uma pasta de saída):  node /caminho/jogo-favela/testes/casa_modelo.js PREFIXO [fração] [vistas]
//   [vistas] = perto,favela,morro,noite (padrão: todas)
//   fração = parte das casas de 3+ pisos da favela que viram casa-modelo (padrão 0.35); as 4 variantes são sorteadas.
const fs = require('fs');
const path = require('path');
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'casa';
const FRACAO = parseFloat(process.argv[3] || '0.35');
const RAIZ = path.resolve(__dirname, '..');
const LOADER = fs.readFileSync(path.join(RAIZ, 'ferramentas', 'lib', 'GLTFLoader-r149.js'), 'utf8');
const SO = process.argv[4] ? process.argv[4].split(',') : null;
const VARIANTES = ['base', 'baixa', 'rebocada', 'sem_escada'];
const GLBS = VARIANTES.map(v => fs.readFileSync(path.join(RAIZ, 'ferramentas', 'glb', 'casa_modelo', `casa-modelo-${v}.glb`)).toString('base64'));
const VISTAS = {
  perto: null,                                              // mira numa casa trocada (calculado depois)
  favela: [9, 10, 3.2, Math.PI / 4 + 0.2, 4, 15],
  morro: [10, 12, 1.3, Math.PI / 4 + 0.3, 0, 16.5],
  noite: [9, 10, 3.2, Math.PI / 4 + 0.2, 4, 21.5],
};

(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  await page.addScriptTag({ content: LOADER });
  await page.evaluate(() => {
    estado.velocidade = 0;
    for (const id of ['barra-topo', 'jornal', 'coluna-esquerda', 'barra-ferramentas', 'mensagens', 'painel-info']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  });

  const medir = async () => page.evaluate(() => {
    g3.renderer.info.autoReset = false;
    g3.renderer.info.reset(); desenharCena3d();
    const r = { chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles };
    g3.renderer.info.autoReset = true;
    return r;
  });
  const fotos = async (fase) => {
    const custo = {};
    for (const [nome, v] of Object.entries(VISTAS)) {
      if (SO && !SO.includes(nome)) continue;
      await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, v);
      await page.waitForTimeout(2500);
      custo[nome] = await medir();
      await page.screenshot({ path: `${pre}-${fase}-${nome}.png`, timeout: 180000 });
    }
    return custo;
  };

  // a casa trocada que a vista "perto" mostra: a mais "de baixo do morro" (maior x + y) das que vão ser sorteadas,
  // para não ficar escondida atrás das casas mais altas da encosta
  const alvo = await page.evaluate((FRACAO) => {
    const l = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && t.area === 'favela' && t.obra.nivel >= 3 && rnd(t.obra.var, 991) < FRACAO && t.x < 14 && t.y < 14);
    l.sort((a, b) => (b.x + b.y) - (a.x + a.y));
    return l.length ? [l[0].x, l[0].y] : [8, 8];
  }, FRACAO);
  VISTAS.perto = [alvo[0] + 0.5, alvo[1] + 0.5, 6, Math.PI / 4 + 0.25, 14, 15];

  const antes = await fotos('antes');

  // carrega os 4 GLB e troca a função que monta a casa da favela (SÓ nesta página)
  const info = await page.evaluate(async ([GLBS, FRACAO]) => {
    const loader = new GLTFLoader();
    const bin = b64 => { const s = atob(b64); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
    const modelos = [];
    for (const b of GLBS) {
      const gltf = await new Promise((ok, falha) => loader.parse(bin(b), '', ok, falha));
      const m = gltf.scene;
      m.scale.setScalar(0.1);   // GLB em metros → jogo (1 unidade = 10 m)
      m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 4; } });
      modelos.push(m);
    }
    const original = window.casaFavela3d;
    let trocadas = 0;
    window.casaFavela3d = function (t, o) {
      if (o.nivel >= 3 && rnd(o.var, 991) < FRACAO) {
        trocadas++;
        const g = new THREE.Group();
        const m = modelos[Math.floor(rnd(o.var, 992) * modelos.length)].clone();
        // metade gira 90° (a frente passa de +z para +x: continua virada para baixo do morro), para não parecer carimbo
        if (rnd(o.var, 993) < 0.5) m.rotation.y = Math.PI / 2;
        g.add(m);
        return g;
      }
      return original(t, o);
    };
    // força o jogo a remontar as casas da favela
    for (const [chave, item] of [...g3.obras]) {
      const t = item.grupo.userData.tile;
      if (t && t.obra && t.obra.tipo === 'casa' && t.area === 'favela') { g3.grupoObras.remove(item.grupo); g3.obras.delete(chave); }
    }
    sincronizarObras3d();
    const total = estado.tiles.filter(t => t.obra && t.obra.tipo === 'casa' && t.area === 'favela').length;
    return { trocadas, casasDaFavela: total };
  }, [GLBS, FRACAO]);

  const depois = await fotos('depois');
  console.log('casas trocadas:', JSON.stringify(info));
  for (const nome of Object.keys(antes)) {
    const a = antes[nome], d = depois[nome];
    const pc = (x, y) => ((y / x - 1) * 100).toFixed(1) + '%';
    console.log(`${nome}: chamadas ${a.chamadas} → ${d.chamadas} (${pc(a.chamadas, d.chamadas)}), triângulos ${a.triangulos} → ${d.triangulos} (${pc(a.triangulos, d.triangulos)})`);
  }
  console.log('erros', JSON.stringify(erros.slice(0, 5)));
  await browser.close();
})();
