// PROTÓTIPO BLENDER → GLB (2026-10-31): troca, só nesta página de teste, as casas soltas da favela pelas casas feitas no Blender
// (ferramentas/blender/casas_favela.py) e fotografa ANTES e DEPOIS dos mesmos ângulos, com o custo de desenho.
// NÃO muda o jogo: a troca é feita por fora, depois de a página abrir.
// Uso (de uma pasta de saída):  node /caminho/jogo-favela/testes/glb.js casas.glb [PREFIXO]
const fs = require('fs');
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const glb = fs.readFileSync(process.argv[2] || 'casas.glb').toString('base64');
const pre = process.argv[3] || 'glb';
const VISTAS = {
  favela: [9, 10, 3.2, Math.PI / 4 + 0.2, 4, 15],
  perto: [9, 10, 7, Math.PI / 4 + 0.4, 8, 10],
  morro: [10, 12, 1.3, Math.PI / 4 + 0.3, 0, 16.5],
};
async function fotos(page, sufixo) {
  const custo = {};
  for (const [nome, [x, z, zoom, giro, incl, hora]] of Object.entries(VISTAS)) {
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => { g3.alvo = { x, z }; camera.zoom = zoom; g3.giro = g3.giroAlvo = giro; g3.inclinacaoExtra = incl; estado.hora = hora; }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}-${sufixo}.png`, timeout: 180000 });   // sem GPU, uma foto pode passar dos 30 s
    custo[nome] = await page.evaluate(() => ({ chamadas: g3.renderer.info.render.calls, triangulos: g3.renderer.info.render.triangles }));
  }
  return custo;
}
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(q => { try { localStorage.setItem('morro-acima-qualidade', q); } catch (e) {} }, QUALIDADE_TESTE);
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  await page.evaluate(() => {
    estado.velocidade = 0;
    for (const id of ['barra-topo', 'jornal', 'coluna-esquerda', 'barra-ferramentas', 'mensagens', 'painel-info']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  });
  const antes = await fotos(page, 'antes');
  const info = await page.evaluate(b64 => {
    // leitor mínimo de GLB (só o que o exportador do Blender gera aqui: POSITION, NORMAL, COLOR_0, índices)
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
    const dv = new DataView(bin);
    const lenJ = dv.getUint32(12, true);
    const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 20, lenJ)));
    const ini = 20 + lenJ + 8;
    const TIPOS = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array };
    const N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
    const ler = i => {
      const a = gltf.accessors[i], bv = gltf.bufferViews[a.bufferView], T = TIPOS[a.componentType];
      let arr = new T(bin, ini + (bv.byteOffset || 0) + (a.byteOffset || 0), a.count * N[a.type]);
      if (a.normalized) { const max = T === Uint16Array ? 65535 : 255; arr = Float32Array.from(arr, v => v / max); }
      return { arr, n: N[a.type] };
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    const geos = gltf.meshes.map(me => {
      const p = me.primitives[0], g = new THREE.BufferGeometry();
      const P = ler(p.attributes.POSITION), Nn = ler(p.attributes.NORMAL), C = ler(p.attributes.COLOR_0);
      g.setAttribute('position', new THREE.BufferAttribute(P.arr, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(Nn.arr, 3));
      g.setAttribute('color', new THREE.BufferAttribute(C.arr, C.n));
      g.setIndex(new THREE.BufferAttribute(ler(p.indices).arr, 1));
      g.scale(0.1, 0.1, 0.1);   // Blender em metros → jogo (1 unidade = 10 m)
      return g;
    });
    const original = window.casaFavela3d;
    window.casaFavela3d = function (t, o) {
      if (o.nivel === 0) return original(t, o);       // barraco continua o do jogo
      const g = new THREE.Group();
      const m = new THREE.Mesh(geos[(o.var * 7 + o.nivel) % geos.length], mat);
      m.rotation.y = (o.var % 4) * Math.PI / 2;          // gira para variar a frente
      g.add(m);
      return g;
    };
    // apaga as casas da favela já montadas: o jogo remonta no próximo quadro com a função nova
    let trocadas = 0;
    for (const [k, item] of g3.obras) {
      const t = item.grupo.userData.tile;
      if (t && t.obra && t.obra.tipo === 'casa' && !noSuburbio(t)) { g3.grupoObras.remove(item.grupo); g3.obras.delete(k); trocadas++; }
    }
    return { variantes: geos.length, triangulos: geos.map(g => g.index.count / 3), trocadas };
  }, glb);
  console.log('GLB:', JSON.stringify(info));
  const depois = await fotos(page, 'depois');
  console.log('custo antes ', JSON.stringify(antes));
  console.log('custo depois', JSON.stringify(depois));
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
