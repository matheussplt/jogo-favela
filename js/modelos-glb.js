// ============================================================
// Modelos feitos no Blender (kit da oficina) DENTRO do jogo.
// A geometria vem de js/modelos-glb-dados.js (gerado por ferramentas/glb/embutir_no_jogo.py).
// As texturas são as do próprio jogo (o kit usa os mesmos nomes), então: leve, abre com duplo clique,
// nada da internet, e a fachada acende as janelas de noite como as outras casas.
// Só desenho: nada aqui mexe na simulação, na economia ou nos saves.
// ============================================================

// Liga/desliga os modelos Blender (false = desenho original para todas as casas).
const CASAS_GLB_ATIVAS = true;

function base64ParaArray3d(texto, Tipo) {
  const bin = atob(texto), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Tipo(bytes.buffer);
}

// material do jogo para a peça do modelo: fachada de favela (com janelas de noite), textura simples ou só cor
function materialDoGlb3d(m, temCor) {
  const cor = '#' + new THREE.Color().setRGB(m.cor[0], m.cor[1], m.cor[2]).getHexString();
  if (m.tex === 'favelaTijolo' || m.tex === 'favelaReboco') return matFachadaFavela(m.tex === 'favelaTijolo', cor);
  if (m.tex && g3.tex[m.tex]) return matTex(m.tex, cor);
  if (temCor) return material3d('glb_cores', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: m.rug }));
  return matCor(cor);
}

// lê o modelo uma vez só e guarda: devolve as peças [{ geo, mat }] já no tamanho de 1 lote,
// centradas no lote, com o chão em y = 0 e a FRENTE virada para +z (como as outras casas do subúrbio)
function pecasDoGlb3d(nome) {
  g3.glb = g3.glb || {};
  if (g3.glb[nome]) return g3.glb[nome];
  const dados = typeof MODELOS_GLB !== 'undefined' && MODELOS_GLB[nome];
  if (!dados) return null;
  const geos = dados.map(p => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(base64ParaArray3d(p.pos, Float32Array), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(base64ParaArray3d(p.nor, Float32Array), 3));
    if (p.uv) geo.setAttribute('uv', new THREE.BufferAttribute(base64ParaArray3d(p.uv, Float32Array), 2));
    if (p.cor) geo.setAttribute('color', new THREE.BufferAttribute(base64ParaArray3d(p.cor, Float32Array), 3));
    if (p.ind) geo.setIndex(new THREE.BufferAttribute(base64ParaArray3d(p.ind, Uint32Array), 1));
    return { geo, p };
  });
  // caixa de todas as peças → escala para caber no lote (0,96 = de divisa a divisa)
  const caixa = new THREE.Box3();
  for (const { geo } of geos) { geo.computeBoundingBox(); caixa.union(geo.boundingBox); }
  const tam = caixa.getSize(new THREE.Vector3());
  const escala = 0.96 / Math.max(tam.x, tam.z);
  const cx = (caixa.min.x + caixa.max.x) / 2, cz = (caixa.min.z + caixa.max.z) / 2;
  g3.glb[nome] = geos.map(({ geo, p }) => {
    geo.translate(-cx, -caixa.min.y, -cz);
    geo.scale(escala, escala, escala);
    return { geo, mat: materialDoGlb3d(p.mat, !!p.cor) };
  });
  return g3.glb[nome];
}

// a casa do Blender num lote: grupo pronto para entrar no lugar de uma casa do subúrbio (ou null se não houver)
function casaGlb3d(nome) {
  const pecas = pecasDoGlb3d(nome);
  if (!pecas) return null;
  const g = new THREE.Group();
  for (const { geo, mat } of pecas) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

// que casas do subúrbio viram o modelo do Blender: casa simples ou sobrado (nível 1–2), fora da orla,
// de condomínio e de boteco, em ~1 de cada 3 lotes (sorteio fixo pela semente da casa: não muda ao recarregar)
function usaCasaGlb3d(t, o) {
  if (!CASAS_GLB_ATIVAS || typeof MODELOS_GLB === 'undefined') return null;
  if (naOrla(t)) return null;
  // Variantes de autor nos corredores: mantêm o nível, a capacidade e o lote da casa original.
  if (typeof corredor3d === 'function' && corredor3d(t)) {
    if (o.nivel === 2 && rnd(o.var, 1401) < 0.45) return 'mercearia_zona_norte';
    if (o.nivel === 3) {
      const s = rnd(o.var, 1402);
      if (s < 0.12) return 'mercearia_zona_norte';
      if (s < 0.40) return 'predio_comercial_03';
    }
    if (o.nivel === 4) {
      const s = rnd(o.var, 1403);
      if (s < 0.23) return 'predio_misto_05';
      if (s < 0.33 && (t.x + t.y) % 2 === 0) return 'predio_corredor_08';
    }
  }
  if (o.nivel > 2) return null;
  if (rnd(o.var, 97) >= 0.34) return null;
  return 'casa_suburbio_03';
}
