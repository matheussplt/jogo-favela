// EXPORTAR AS CASAS DO JOGO PARA GLB (2026-11-01, pedido do dono: "passar o que já temos em código para GLB, não começar do zero").
// Abre o jogo (modo "Testar tudo", para as texturas existirem), chama as MESMAS funções que o jogo usa para montar cada casa
// (casaFavela3d + mesclarGrupo3d) e grava cada variante num .glb com as texturas dentro. O jogo não muda nada.
// Os GLB ficam em METROS (o jogo usa 1 unidade = 10 m): é a escala que o Blender espera.
//
// Uso (na raiz do repositório):  node ferramentas/exportar-glb.js [pasta-de-saida]
//   padrão: ferramentas/glb/favela/  →  favela-n<nivel>-v<var>.glb  +  favela-todas.glb (todas lado a lado)
const fs = require('fs');
const path = require('path');
const { JOGO } = require('../testes/caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const SAIDA = process.argv[2] || path.join(__dirname, 'glb', 'favela');
const EXPORTADOR = fs.readFileSync(path.join(__dirname, 'lib', 'GLTFExporter-r149.js'), 'utf8');
// 6 níveis (barraco → puxadinho de 4 andares) × 6 sementes = as variantes que o jogo sorteia
const NIVEIS = [0, 1, 2, 3, 4, 5];
const SEMENTES = [3, 17, 42, 77, 101, 256];

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 500 } });
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  await page.addScriptTag({ content: EXPORTADOR });
  const arquivos = await page.evaluate(async ([NIVEIS, SEMENTES]) => {
    estado.velocidade = 0;
    if (!g3.tex.reboco) texturasFachada();
    // um lote de favela de verdade (o modelo só olha os vizinhos para o puxadinho sobre o beco)
    const t = estado.tiles.find(q => q.area === 'favela' && q.obra && q.obra.tipo === 'casa');
    const exportador = new GLTFExporter();
    const paraGlb = obj => new Promise((ok, falha) => exportador.parse(obj, ok, falha, { binary: true }));
    const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
    const montar = (nivel, v) => {
      const g = mesclarGrupo3d(casaFavela3d(t, { tipo: 'casa', nivel, var: v, moradores: 2 }));   // exatamente o que o jogo desenha
      g.name = `favela-n${nivel}-v${v}`;
      g.scale.setScalar(10);   // jogo → metros
      return g;
    };
    const saida = [];
    const todas = new THREE.Group(); todas.name = 'favela-todas';
    for (const [i, nivel] of NIVEIS.entries()) {
      for (const [j, v] of SEMENTES.entries()) {
        const g = montar(nivel, v);
        const tri = (() => { let n = 0; g.traverse(m => { if (m.isMesh) n += m.geometry.attributes.position.count / 3; }); return n; })();
        const mats = new Set(); g.traverse(m => { if (m.isMesh) mats.add(m.material.uuid); });
        saida.push({ nome: g.name + '.glb', dados: b64(await paraGlb(g)), triangulos: tri, materiais: mats.size });
        const c = montar(nivel, v); c.position.set(j * 14, 0, i * 14); todas.add(c);
      }
    }
    saida.push({ nome: 'favela-todas.glb', dados: b64(await paraGlb(todas)) });
    return saida;
  }, [NIVEIS, SEMENTES]);
  for (const a of arquivos) {
    const buf = Buffer.from(a.dados, 'base64');
    fs.writeFileSync(path.join(SAIDA, a.nome), buf);
    console.log(a.nome, (buf.length / 1024).toFixed(0) + ' KB', a.triangulos != null ? `${a.triangulos} triângulos, ${a.materiais} materiais` : '');
  }
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
