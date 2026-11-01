// EXPORTAR AS TEXTURAS DO JOGO PARA PNG (2026-11-01): as fachadas, a laje, a telha e as pichações/bandeiras são desenhadas
// pelo próprio jogo num <canvas>. Este script abre o jogo e grava essas imagens, para o Blender usar EXATAMENTE as mesmas
// (a casa-modelo em ferramentas/blender/casa_modelo.py). O jogo não muda nada.
// Uso (na raiz do repositório):  node ferramentas/exportar-texturas.js [pasta]   (padrão: ferramentas/blender/texturas/)
const fs = require('fs');
const path = require('path');
const { JOGO } = require('../testes/caminhos');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright');
const SAIDA = process.argv[2] || path.join(__dirname, 'blender', 'texturas');

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 500 } });
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(JOGO); await page.waitForTimeout(800);
  await page.click('#btn-modo-teste'); await page.waitForTimeout(1500);
  const imgs = await page.evaluate(() => {
    if (!g3.tex.reboco) texturasFachada();
    const fl = CLUBES.flamengo, vs = CLUBES.vasco;
    const lista = {
      favelaTijolo: g3.tex.favelaTijolo, favelaReboco: g3.tex.favelaReboco, favelaNoite: g3.tex.favelaNoite,
      laje: g3.tex.laje, amianto: g3.tex.amianto, zinco: g3.tex.zinco,
      bandeira_flamengo: texturaBandeiraClube(fl), bandeira_vasco: texturaBandeiraClube(vs),
      pixo_flamengo_0: texturaPixoClube(fl, 0), pixo_flamengo_1: texturaPixoClube(fl, 1), pixo_vasco_0: texturaPixoClube(vs, 0),
      muro_flamengo: texturaMuroClube(fl),
    };
    const out = {};
    for (const [k, t] of Object.entries(lista)) if (t && t.image && t.image.toDataURL) out[k] = t.image.toDataURL('image/png').split(',')[1];
    return out;
  });
  for (const [k, b64] of Object.entries(imgs)) {
    fs.writeFileSync(path.join(SAIDA, k + '.png'), Buffer.from(b64, 'base64'));
    console.log(k + '.png');
  }
  console.log('erros', JSON.stringify(erros));
  await browser.close();
})();
