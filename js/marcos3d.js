// ============================================================
// MARCOS DOS BAIRROS da Zona Norte (dez/2026, pedido do dono): Igreja da Penha, Mercadão de Madureira, igreja antiga de
// Irajá e a capela no alto da pedra. Modelados no Blender (ferramentas/blender/marcos/*.py) a partir de fotos reais
// (referencias/bairros). A geometria vem de js/marcos-dados.js (gerado por ferramentas/glb/embutir_marcos.py).
// Só desenho: as regras (preço, turismo, empregos) estão em OBRAS, em js/config.js.
// ============================================================

// obra -> nome do modelo
const MODELO_DO_MARCO = { igrejapenha: 'igreja_penha', mercadao: 'mercadao', igrejairaja: 'igreja_iraja', capela: 'capela_pedra' };

// materiais: tudo por cor de vértice. 'holofote' = paredes iluminadas à noite (a igreja acesa no alto da pedra);
// 'luz' = globos dos postes e letreiro.
function materialDoMarco3d(peca) {
  if (peca === 'solido') return material3d('monumentoCores', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
  return material3d('marco_' + peca, () => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, emissive: new THREE.Color(peca === 'luz' ? '#fff0c8' : '#6b5a3a'), emissiveIntensity: 0 });
    // a luz tem a cor da própria parede (senão a igreja virava uma mancha branca de noite)
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;'); };
    m.customProgramCacheKey = () => 'marcoAceso';
    (g3.matNoite = g3.matNoite || []).push(m);
    return m;
  });
}

// abre o modelo uma vez só: devolve [{ geo, mat }] em unidades do jogo (1 = um lote), frente para +z
function pecasDoMarco3d(nome) {
  g3.marcos = g3.marcos || {};
  if (g3.marcos[nome]) return g3.marcos[nome];
  const d = typeof MARCOS_GLB !== 'undefined' && MARCOS_GLB[nome];
  if (!d) return null;
  const dividir = (lista, k) => { const f = new Float32Array(lista.length); for (let i = 0; i < f.length; i++) f[i] = lista[i] * k; return f; };
  // as cores foram escolhidas como '#rrggbb' (olho humano); a luz do jogo faz contas em escala linear, como nos outros materiais
  const linear = lista => { const f = new Float32Array(lista.length); for (let i = 0; i < f.length; i++) f[i] = Math.pow(lista[i] / 255, 2.2); return f; };
  return g3.marcos[nome] = d.pecas.map(p => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(dividir(base64ParaArray3d(p.p, Int16Array), d.e), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(dividir(base64ParaArray3d(p.o, Int8Array), 1 / 127), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(linear(base64ParaArray3d(p.c, Uint8Array)), 3));
    geo.setIndex(new THREE.BufferAttribute(base64ParaArray3d(p.i, Uint16Array), 1));
    return { geo, mat: materialDoMarco3d(p.n) };
  });
}

// para que lado fica a rua (o marco de 3 × 3 procura em volta dos nove quadrados)
// O Mercadão tem duas frentes (a esquina): de preferência viradas para a câmera do começo do jogo.
function giroDoMarco3d(t) {
  if (!OBRAS[t.obra.tipo].tamanho) return giroParaAcesso3d(t);
  const lados = t.obra.tipo === 'mercadao' ? [[1, 0], [0, 1], [-1, 0], [0, -1]] : [[0, 1], [1, 0], [0, -1], [-1, 0]];
  for (const [dx, dy] of lados) {
    const v = quadradoEm(t.x + dx * 2, t.y + dy * 2);
    if (v && v.tipo === 'rua') return Math.atan2(dx, dy);
  }
  return 0;
}

function marco3d(t, o) {
  const pecas = pecasDoMarco3d(MODELO_DO_MARCO[o.tipo]);
  if (!pecas) return null;
  const g = new THREE.Group();
  for (const { geo, mat } of pecas) g.add(new THREE.Mesh(geo, mat));
  g.rotation.y = giroDoMarco3d(t);
  const fora = new THREE.Group();   // (o giro fica no grupo de dentro: mesclarGrupo3d apaga o do grupo de fora)
  fora.add(g);
  return fora;
}
