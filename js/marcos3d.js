// ============================================================
// MARCOS DOS BAIRROS da Zona Norte (dez/2026, pedido do dono): Igreja da Penha, Mercadão de Madureira, igreja antiga de
// Irajá e a capela no alto da pedra. Modelados no Blender (ferramentas/blender/marcos/*.py) a partir de fotos reais
// (referencias/bairros). A geometria vem de js/marcos-dados.js (gerado por ferramentas/glb/embutir_marcos.py).
// Só desenho: as regras (preço, turismo, empregos) estão em OBRAS, em js/config.js.
// ============================================================

// obra -> nome do modelo
const MODELO_DO_MARCO = { igrejapenha: 'igreja_penha', mercadao: 'mercadao', igrejairaja: 'igreja_iraja', capela: 'capela_pedra',
  parquemadureira: 'parque_madureira', metro: 'metro_iraja', brt: 'estacao_brt' };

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

// ---------- SOBRADOS ANTIGOS DE MADUREIRA (Rua Carolina Machado, Domingos Lopes, Estrada do Portela) ----------
// Loja embaixo e família em cima: entram no lugar de algumas casas de nível 2 ou mais do subúrbio (só desenho).
const SOBRADOS_ANTIGOS = true;   // false = volta tudo ao desenho de antes
// modelo -> cor da parede como veio do Blender e as cores para que pode mudar (vistas nas fotos de Madureira)
const SOBRADOS_MADUREIRA = {
  sobrado_a: { cor: '#7aa392', tons: [null, '#c9b98f', '#b98a78', '#8b9fb0'], niveis: [3, 4] },
  sobrado_b: { cor: '#dcd2ac', tons: [null, '#c98f72', '#9fb39a', '#d9c0b4'], niveis: [2] },
  sobrado_c: { cor: '#cf9a6c', tons: [null, '#cfc3a0', '#8fa89c', '#c08a86'], niveis: [3, 4] },
  sobrado_d: { cor: '#9ab4bf', tons: [null, '#c7bda4', '#b9a07c', '#a9b08e'], niveis: [2, 3, 4] },
  sobrado_e: { cor: '#7aa392', tons: ['#b98a78', '#c9b98f', '#8b9fb0', null], niveis: [3, 4] },   // = a, com outras lojas
  sobrado_f: { cor: '#9ab4bf', tons: ['#c7bda4', null, '#a9b08e', '#b9a07c'], niveis: [2, 3, 4] },   // = d, com outra loja
};
// devolve o nome do modelo, ou '' (a casa continua como era). Em Madureira e Vaz Lobo do mapa real são muito mais comuns.
function sobradoAntigo3d(t, o) {
  if (!SOBRADOS_ANTIGOS || typeof MARCOS_GLB === 'undefined' || o.nivel < 2 || !naBeiraDaRua(t)) return '';
  if (naOrla(t) || ehCondominio3d(t) || ehBotecoDeEsquina3d(t)) return '';
  const bairro = typeof nomeDoBairroRio === 'function' ? nomeDoBairroRio(t.x, t.y) : null;
  const chance = bairro ? (/Madureira|Vaz Lobo/.test(bairro) ? 0.5 : 0.07) : 0.16;
  if (rnd(o.var, 91) >= chance) return '';
  const deste = Object.keys(SOBRADOS_MADUREIRA).filter(k => MARCOS_GLB[k] && SOBRADOS_MADUREIRA[k].niveis.includes(Math.min(4, o.nivel)));
  if (!deste.length) return '';
  return deste[(t.x * 2 + t.y * 3) % deste.length];   // vizinhos de lado nunca saem iguais
}
// troca a cor da parede, guardando as sombras: só mexe nos pontos que têm o tom da parede original
function pecasPintadas3d(nome, tom) {
  const base = pecasDoMarco3d(nome), { cor, tons } = SOBRADOS_MADUREIRA[nome];
  if (!tons[tom]) return base;
  const chave = nome + tom;
  if (g3.marcos[chave]) return g3.marcos[chave];
  const de = new THREE.Color(cor), para = new THREE.Color(tons[tom]);   // (já em escala linear, como as cores do modelo)
  const md = Math.max(de.r, de.g, de.b);
  return g3.marcos[chave] = base.map(p => {
    if (p.mat !== materialDoMarco3d('solido')) return p;
    const geo = p.geo.clone(), c = geo.attributes.color;
    for (let i = 0; i < c.count; i++) {
      const r = c.getX(i), g = c.getY(i), b = c.getZ(i), k = Math.max(r, g, b) / md;
      if (Math.abs(r - de.r * k) + Math.abs(g - de.g * k) + Math.abs(b - de.b * k) < 0.05 * k) c.setXYZ(i, para.r * k, para.g * k, para.b * k);
    }
    return { geo, mat: p.mat };
  });
}
function desenharSobrado3d(g, nome, o) {
  for (const { geo, mat } of pecasPintadas3d(nome, Math.floor(rnd(o.var, 92) * 4))) g.add(new THREE.Mesh(geo, mat));
}
