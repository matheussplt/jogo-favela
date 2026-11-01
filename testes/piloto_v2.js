// PROTÓTIPO V2 — Visualizador da casa-piloto artística (2026-11-01)
// Carrega o GLB da casa-piloto V2 e mostra capturas em três ângulos.
// Baseado em testes/glb.js mas adaptado para a casa-piloto única.

const fs = require('fs');
const { JOGO, QUALIDADE_TESTE } = require('./caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');

const GLB_V2 = fs.readFileSync('ferramentas/glb/piloto_v2/casa_piloto.glb').toString('base64');
const PRE = 'piloto_v2';

async function fotos(page, sufixo) {
  const custo = {};
  // Vistas: frente, perspectiva, vista elevada
  const VISTAS = {
    frente: [9, 10, 3.2, Math.PI / 4 + 0.2, 4, 15],
    perspectiva: [9, 10, 7, Math.PI / 4 + 0.4, 8, 10],
    elevada: [10, 12, 1.3, Math.PI / 4 + 0.3, 0, 16.5],
  };
  for (const [nome, [x, z, zoom, giro, incl, hora]] of Object.entries(VISTAS)) {
    await page.evaluate(([x, z, zoom, giro, incl, hora]) => {
      g3.alvo = { x, z }; 
      camera.zoom = zoom; 
      g3.giro = g3.giroAlvo = giro; 
      g3.inclinacaoExtra = incl; 
      estado.hora = hora; 
    }, [x, z, zoom, giro, incl, hora]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${pre}-${nome}-${sufixo}.png`, timeout: 180000 });
    custo[nome] = await page.evaluate(() => ({
      chamadas: g3.renderer.info.render.calls,
      triangulos: g3.renderer.info.render.triangles
    }));
  }
  return custo;
}

(async () => {
  const browser = await chromium.launch({ 
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] 
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const erros = []; page.on('pageerror', e => erros.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  
  // Substituir a função de casa pelo nosso GLB V2
  await page.evaluate(async (glbBase64) => {
    // Leitor mínimo de GLB
    const bin = Uint8Array.from(atob(glbBase64), c => c.charCodeAt(0)).buffer;
    const dv = new DataView(bin);
    const lenJ = dv.getUint32(12, true);
    const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 20, lenJ)));
    
    const TIPOS = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array };
    const N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
    const ler = i => {
      const a = gltf.accessors[i], bv = gltf.bufferViews[a.bufferView], T = TIPOS[a.componentType];
      let arr = new T(bin, ini + (bv.byteOffset || 0) + (a.byteOffset || 0), a.count * N[a.type]);
      if (a.normalized) { const max = T === Uint16Array ? 65535 : 255; arr = Float32Array.from(arr, v => v / max); }
      return { arr, n: N[a.type] };
    };
    
    const ini = 20 + lenJ + 8;
    
    // Criar geometrias a partir do GLB
    const geos = gltf.meshes.map(me => {
      const p = me.primitives[0], g = new THREE.BufferGeometry();
      const pos = ler(p.attributes.POSITION), norm = ler(p.attributes.NORMAL), col = ler(p.attributes.COLOR_0);
      g.setAttribute('position', new THREE.BufferAttribute(pos.arr, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(norm.arr, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col.arr, col.n));
      g.setIndex(new THREE.BufferAttribute(ler(p.indices).arr, 1));
      // Escala: Blender metros → jogo (1 unit = 10 m), mas o GLB já pode estar em metros
      // O exportador do Blender já aplica scale, mas vamos manter compatível
      g.scale(0.1, 0.1, 0.1); 
      return g;
    });
    
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    
    // Substituir a função global
    const original = window.casaFavela3d;
    window.casaFavela3d = function (t, o) {
      if (o.nivel === 0) return original(t, o);
      const g = new THREE.Group();
      // Usar geometrias do GLB V2 - variar por var e nível
      const idx = (o.var * 7 + o.nivel) % geos.length;
      const m = new THREE.Mesh(geos[idx], mat);
      // Girar para variar a frente, como faz o original
      m.rotation.y = (o.var % 4) * Math.PI / 2;
      g.add(m);
      return g;
    };
    
    // Carregar e aplicar as geos
    // Note: geos são capturadas no escopo acima
    
    // Apagar casas da favela e substituir
    let trocadas = 0;
    for (const [k, item] of g3.obras) {
      const t = item.grupo.userData.tile;
      if (t && t.obra && t.obra.tipo === 'casa' && !t.noSuburbio) {
        g3.grupoObras.remove(item.grupo); g3.obras.delete(k); trocadas++;
      }
    }
    return { variantes: geos.length, triangulos: geos.map(g => g.index.count / 3), trocadas };
  }, GLB_V2);
  
  console.log('Carregando GLB V2 da casa-piloto...');
  
  // Tirar fotos das vistas
  const custo = await fotos(page, 'v2');
  console.log('Custo visualização V2:', JSON.stringify(custo));
  
  // Também mostrar comparação com o modelo original (casa de nível 3)
  await page.evaluate(() => {
    // Mudar para modo que mostra a casa original do jogo para comparação
    estado.hora = 15;
  });
  
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();