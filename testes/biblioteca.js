// COMPARAÇÃO: CASAS ORIGINAIS × BIBLIOTECA DE CASAS (2026-11-01). Só na página de teste: o jogo NÃO muda.
// 1) Tabela por modelo: as 36 casas originais (ferramentas/glb/favela/, as mesmas do código) × os tipos da biblioteca
//    (ferramentas/glb/biblioteca/ + a casa-modelo): pisos, triângulos, materiais, texturas, peso do ficheiro.
// 2) No jogo (modo "Testar tudo"): fotos e custo com as casas originais e depois com TODAS as casas da favela trocadas pela
//    biblioteca (o tipo é escolhido pelo número de pisos do nível da casa). Mede chamadas de desenho, triângulos,
//    memória (geometrias, texturas, MB de malha e de textura na placa, memória do JavaScript) e FPS (quadros em 8 s).
// Uso (de uma pasta de saída):  node /caminho/jogo-favela/testes/biblioteca.js PREFIXO [vistas|-] [cidade]
//   cidade: misturada (padrão: as casas da favela recebem níveis de 0 a 5, para aparecerem todos os tamanhos; vale para as
//   DUAS rodadas) | teste (a cidade do modo "Testar tudo" como está: quase tudo nível 4–5).
//   vistas: favela,morro,perto,cima (padrão: todas). Na máquina de teste (sem placa de vídeo) o FPS é baixo: vale a
//   COMPARAÇÃO entre as duas colunas, não o número em si. O FPS a sério mede-se no Dell com GPU=1 (placa de vídeo, janela aberta).
const fs = require('fs');
const path = require('path');
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const pre = process.argv[2] || 'bib';
const SO = process.argv[3] && process.argv[3] !== '-' ? process.argv[3].split(',') : null;
const CIDADE = process.argv[4] || 'misturada';
const RAIZ = path.resolve(__dirname, '..');
const LOADER = fs.readFileSync(path.join(RAIZ, 'ferramentas', 'lib', 'GLTFLoader-r149.js'), 'utf8');

// ---------- a biblioteca: tipo → ficheiro e pisos ----------
const BIB = [
  ['barraco_telha', 'biblioteca/barraco_telha.glb', 1],
  ['laje_pronta', 'biblioteca/laje_pronta.glb', 1],
  ['sobrado_estreito', 'biblioteca/sobrado_estreito.glb', 2],
  ['casa_em_L', 'biblioteca/casa_em_L.glb', 2],
  ['balanco', 'biblioteca/balanco.glb', 3],
  ['casa_modelo', 'casa_modelo/casa-modelo-base.glb', 3],
  ['casa_modelo_sem_escada', 'casa_modelo/casa-modelo-sem_escada.glb', 3],
  ['torre_em_obra', 'biblioteca/torre_em_obra.glb', 4],
  ['predio_aluguel', 'biblioteca/predio_aluguel.glb', 4],
  ['puxadinho_beco', 'biblioteca/puxadinho_beco.glb', 4],
  ['escalonada', 'biblioteca/escalonada.glb', 5],
  ['torre_terraco', 'biblioteca/torre_terraco.glb', 5],
  ['duas_casas', 'biblioteca/duas_casas.glb', 5],
];

// ---------- 1) tabela por modelo, lendo o próprio GLB (sem abrir o jogo) ----------
function lerGlb(arq) {
  const b = fs.readFileSync(arq);
  const len = b.readUInt32LE(12);
  const j = JSON.parse(b.slice(20, 20 + len).toString('utf8'));
  let tri = 0;
  for (const m of j.meshes || []) for (const p of m.primitives) {
    const a = j.accessors[p.indices != null ? p.indices : p.attributes.POSITION];
    tri += a.count / 3;
  }
  return { tri: Math.round(tri), materiais: (j.materials || []).length, texturas: (j.images || []).length, kb: Math.round(b.length / 1024) };
}
function tabelaModelos() {
  const linhas = [];
  const orig = fs.readdirSync(path.join(RAIZ, 'ferramentas', 'glb', 'favela')).filter(f => /^favela-n\d-v\d+\.glb$/.test(f));
  const porNivel = {};
  for (const f of orig) {
    const n = +f.match(/-n(\d)-/)[1];
    (porNivel[n] = porNivel[n] || []).push(lerGlb(path.join(RAIZ, 'ferramentas', 'glb', 'favela', f)));
  }
  const media = (l, k) => Math.round(l.reduce((s, x) => s + x[k], 0) / l.length);
  for (const n of Object.keys(porNivel).sort()) {
    const l = porNivel[n];
    linhas.push(`original nível ${n} (média de ${l.length}) | tri ${media(l, 'tri')} | materiais ${media(l, 'materiais')} | texturas ${media(l, 'texturas')} | ${media(l, 'kb')} KB`);
  }
  for (const [nome, arq, pisos] of BIB) {
    const r = lerGlb(path.join(RAIZ, 'ferramentas', 'glb', arq));
    linhas.push(`biblioteca ${nome} (${pisos} piso${pisos > 1 ? 's' : ''}) | tri ${r.tri} | materiais ${r.materiais} | texturas ${r.texturas} | ${r.kb} KB`);
  }
  return linhas;
}

const VISTAS = {
  favela: [9, 10, 3.2, Math.PI / 4 + 0.2, 4, 15],
  morro: [10, 12, 1.3, Math.PI / 4 + 0.3, 0, 16.5],
  cima: [8, 8, 2.2, Math.PI / 4, 40, 12],
  perto: [11.5, 12.5, 5, Math.PI / 4 + 0.25, 14, 15],
};

(async () => {
  console.log('--- POR MODELO (ficheiro GLB) ---');
  for (const l of tabelaModelos()) console.log(l);

  // GPU=1: usa a placa de vídeo de verdade (no Dell), com janela aberta, para o FPS valer; sem isso, modo software (comparação)
  const GPU = process.env.GPU === '1';
  const browser = await chromium.launch(GPU
    ? { headless: false, args: ['--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--enable-precise-memory-info', '--disable-frame-rate-limit'] }
    : { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--enable-precise-memory-info'] });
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

  const memoria = () => page.evaluate(() => {
    if (window.gc) window.gc();
    const geos = new Set(), texs = new Set();
    let bytesGeo = 0, bytesTex = 0;
    g3.cena.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      if (!geos.has(o.geometry)) {
        geos.add(o.geometry);
        for (const a of Object.values(o.geometry.attributes)) bytesGeo += a.array.byteLength;
        if (o.geometry.index) bytesGeo += o.geometry.index.array.byteLength;
      }
      for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'alphaMap']) {
        const t = m && m[k];
        if (t && t.image && !texs.has(t)) { texs.add(t); bytesTex += (t.image.width || 0) * (t.image.height || 0) * 4 * 1.33; }
      }
    });
    // só as casas (grupo das obras)
    let geoCasas = 0;
    g3.grupoObras.traverse(o => { if (o.isMesh) for (const a of Object.values(o.geometry.attributes)) geoCasas += a.array.byteLength; });
    return {
      geometrias: g3.renderer.info.memory.geometries, texturas: g3.renderer.info.memory.textures,
      mbMalha: +(bytesGeo / 1048576).toFixed(1), mbMalhaObras: +(geoCasas / 1048576).toFixed(1), mbTextura: +(bytesTex / 1048576).toFixed(1),
      mbJS: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(0) : null,
    };
  });
  const fps = (seg) => page.evaluate((seg) => new Promise(ok => {
    let n = 0; const t0 = performance.now();
    const f = () => { n++; if (performance.now() - t0 < seg * 1000) requestAnimationFrame(f); else ok(+(n / ((performance.now() - t0) / 1000)).toFixed(2)); };
    requestAnimationFrame(f);
  }), seg);
  const medir = () => page.evaluate(() => {
    g3.renderer.info.autoReset = false;
    g3.renderer.info.reset(); desenharCena3d();
    const r = { chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles };
    g3.renderer.info.autoReset = true;
    return r;
  });
  const rodada = async (fase) => {
    const r = { vistas: {} };
    for (const [nome, v] of Object.entries(VISTAS)) {
      if (SO && !SO.includes(nome)) continue;
      await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, v);
      await page.waitForTimeout(2500);
      r.vistas[nome] = await medir();
      await page.screenshot({ path: `${pre}-${fase}-${nome}.png`, timeout: 180000 });
    }
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, VISTAS.morro);
    await page.waitForTimeout(1500);
    r.fps = await fps(10);
    r.memoria = await memoria();
    return r;
  };

  if (CIDADE === 'misturada') {
    // só nesta página: espalha os níveis das casas da favela (o jogo continua parado, nada é gravado)
    await page.evaluate(() => {
      for (const t of estado.tiles) {
        if (!t.obra || t.obra.tipo !== 'casa' || t.area !== 'favela') continue;
        const r = rnd(t.obra.var, 995);
        t.obra.nivel = r < 0.08 ? 0 : r < 0.2 ? 1 : r < 0.32 ? 2 : r < 0.55 ? 3 : r < 0.78 ? 4 : 5;
      }
      sincronizarObras3d();
    });
    await page.waitForTimeout(1000);
  }
  const antes = await rodada('originais');

  // carrega a biblioteca e troca a casa da favela (SÓ nesta página): o tipo sai do número de pisos do nível
  const GLBS = BIB.map(([nome, arq, pisos]) => [nome, pisos, fs.readFileSync(path.join(RAIZ, 'ferramentas', 'glb', arq)).toString('base64')]);
  const info = await page.evaluate(async (GLBS) => {
    const loader = new GLTFLoader();
    const bin = b64 => { const s = atob(b64); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
    const porPisos = {};
    // as texturas são as MESMAS imagens em todos os GLB (a cor vai no material): cada uma é carregada uma vez só
    const texturas = new Map();
    for (const [nome, pisos, b] of GLBS) {
      const gltf = await new Promise((ok, falha) => loader.parse(bin(b), '', ok, falha));
      const m = gltf.scene; m.scale.setScalar(0.1); m.name = nome;   // GLB em metros → jogo (1 unidade = 10 m)
      m.traverse(o => {
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = true;
        const t = o.material.map;
        if (t && t.name) { if (texturas.has(t.name)) { if (texturas.get(t.name) !== t) { t.dispose(); o.material.map = texturas.get(t.name); } } else texturas.set(t.name, t); }
      });
      (porPisos[pisos] = porPisos[pisos] || []).push(m);
    }
    const original = window.casaFavela3d;
    const usados = {};
    window.casaFavela3d = function (t, o) {
      // pisos do nível (barraco/alvenaria/laje = 1 … puxadinho de 4 = 4); 40% dos de 4 pisos viram a de 5 (escalonada)
      let pisos = NIVEIS_CASA[o.nivel].andares;
      if (pisos === 4 && rnd(o.var, 994) < 0.4) pisos = 5;
      const lista = porPisos[pisos] || porPisos[Math.min(5, Math.max(1, pisos))];
      const m = lista[Math.floor(rnd(o.var, 992) * lista.length)].clone();
      if (rnd(o.var, 993) < 0.5) m.rotation.y = Math.PI / 2;   // a frente passa de +z para +x (continua morro abaixo)
      usados[m.name] = (usados[m.name] || 0) + 1;
      const g = new THREE.Group(); g.add(m); return g;
    };
    for (const [chave, item] of [...g3.obras]) {
      const t = item.grupo.userData.tile;
      if (t && t.obra && t.obra.tipo === 'casa' && t.area === 'favela') { g3.grupoObras.remove(item.grupo); g3.obras.delete(chave); }
    }
    sincronizarObras3d();
    usados.texturasUnicas = texturas.size;
    return usados;
  }, GLBS);

  const depois = await rodada('biblioteca');
  console.log('--- NO JOGO (modo Testar tudo, cidade ' + CIDADE + ', qualidade ' + QUALIDADE_TESTE + (GPU ? ', PLACA DE VÍDEO' : ', modo software') + ') ---');
  console.log('casas da biblioteca usadas:', JSON.stringify(info));
  const pc = (a, d) => (a ? ((d / a - 1) * 100).toFixed(1) + '%' : '-');
  for (const nome of Object.keys(antes.vistas)) {
    const a = antes.vistas[nome], d = depois.vistas[nome];
    console.log(`${nome}: chamadas ${a.chamadas} → ${d.chamadas} (${pc(a.chamadas, d.chamadas)}) | triângulos ${a.triangulos} → ${d.triangulos} (${pc(a.triangulos, d.triangulos)})`);
  }
  console.log(`FPS (vista morro, 10 s): ${antes.fps} → ${depois.fps} (${pc(antes.fps, depois.fps)})`);
  for (const k of Object.keys(antes.memoria)) console.log(`memória ${k}: ${antes.memoria[k]} → ${depois.memoria[k]}`);
  console.log('erros', JSON.stringify(erros.slice(0, 5)));
  await browser.close();
})();
