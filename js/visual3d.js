// =============================================================
// VISUAL3D.JS — A "direção de arte" do 3D (sessão 19). Só desenho: não mexe na simulação nem nos saves.
//
// O que tem aqui:
//   1. QUALIDADE: presets Baixa / Média / Alta / Ultra (celular começa na Baixa).
//   2. ATMOSFERA: névoa exponencial (perto nítido, longe some no ar quente), céu com nuvens,
//      luz ambiente do próprio céu (environment map) e montanhas azuladas no horizonte.
//   3. PÓS-PROCESSAMENTO (Média para cima): o quadro é desenhado numa imagem e passa por um filtro:
//      sombra de contato entre os prédios (SSAO), cor de cinema (ACES + correção de cor) e vinheta.
//   4. CIDADE AO LONGE: milhares de casas, prédios e favelas "instanciados" (uma cópia leve de cada)
//      cobrindo o subúrbio e os morros até o horizonte, com janelas que acendem de noite.
//   5. FLORESTA: mata atlântica de verdade nos morros, na serra e nas áreas que a prefeitura ainda
//      não comprou (como no Cities: Skylines, o terreno à venda é natureza, não um gramado vazio).
//
// O 3D continua só LENDO o estado do jogo (estado.tiles, estado.areas): SIMULAÇÃO → DADOS → DESENHO.
// =============================================================

const QUALIDADES = {
  baixa: { nome: 'Baixa', pixel: 1, sombra: 1024, pos: false, ssao: 0, msaa: 0, cidade: 0.3, floresta: 0.35 },
  media: { nome: 'Média', pixel: 1.25, sombra: 2048, pos: true, ssao: 0, msaa: 4, cidade: 0.6, floresta: 0.65 },
  alta: { nome: 'Alta', pixel: 1.5, sombra: 2048, pos: true, ssao: 8, msaa: 4, cidade: 1, floresta: 1 },
  ultra: { nome: 'Ultra', pixel: 2, sombra: 4096, pos: true, ssao: 16, msaa: 4, cidade: 1.35, floresta: 1.3 },
};
const ORDEM_QUALIDADE = ['baixa', 'media', 'alta', 'ultra'];

function qualidade3d() {
  return QUALIDADES[g3.qualidade] || QUALIDADES.alta;
}

// ---------- Início (chamado no fim de iniciar3d) ----------
function iniciarVisual3d() {
  let q = null;
  try { q = localStorage.getItem('morro-acima-qualidade'); } catch (e) { /* tudo bem */ }
  g3.qualidade = QUALIDADES[q] ? q : (g3.celular ? 'baixa' : 'alta');
  trocarNevoa3d();
  g3.cam.far = 1000;
  g3.cam.updateProjectionMatrix();
  trocarCeu3d();
  criarMontanhasLonge3d();
  aplicarQualidade3d(true);
}

// Troca de qualidade (botão ⚙️ na barra de cima): pixels, sombra, pós e quantidade de cidade/floresta ao longe
function aplicarQualidade3d(primeiraVez) {
  const q = qualidade3d();
  const r = g3.renderer;
  r.setPixelRatio(Math.min(q.pixel, window.devicePixelRatio || 1));
  const s = q.sombra;
  if (g3.sol.shadow.mapSize.x !== s) {
    g3.sol.shadow.mapSize.set(s, s);
    if (g3.sol.shadow.map) { g3.sol.shadow.map.dispose(); g3.sol.shadow.map = null; }
  }
  if (g3.pos) { g3.pos.rt.dispose(); g3.pos = null; }
  if (q.pos) criarPos3d();
  ajustarTamanho3d();
  g3.cidadeLongeChave = null;   // refaz a cidade ao longe e a floresta com a nova densidade
  g3.florestaChave = null;
  if (!primeiraVez) {
    try { localStorage.setItem('morro-acima-qualidade', g3.qualidade); } catch (e) { /* tudo bem */ }
  }
}

function proximaQualidade3d() {
  const i = ORDEM_QUALIDADE.indexOf(g3.qualidade);
  g3.qualidade = ORDEM_QUALIDADE[(i + 1) % ORDEM_QUALIDADE.length];
  aplicarQualidade3d(false);
  return QUALIDADES[g3.qualidade].nome;
}

// ---------- Névoa (atmosfera) ----------
// Troca a névoa "reta" do three.js por uma exponencial: o perto fica nítido e a distância vai sumindo
// no ar quente aos poucos (como a foto de referência), sem uma linha onde a névoa começa.
function trocarNevoa3d() {
  THREE.ShaderChunk.fog_fragment = `
#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    float fogT = max( vFogDepth - fogNear, 0.0 ) / max( fogFar - fogNear, 1.0 );
    float fogFactor = 1.0 - exp( - pow( fogT * 2.4, 1.3 ) );
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, clamp( fogFactor, 0.0, 1.0 ) );
#endif`;
}

// ---------- Céu com nuvens ----------
// Mesmas "entradas" do céu antigo (topo, horizonte, sol, corSol), para atualizarLuz3d continuar funcionando,
// mais nuvens de algodão (ruído) e um brilho quente em volta do sol.
function trocarCeu3d() {
  const antigo = g3.ceu;
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      topo: { value: new THREE.Color('#5d9bd6') }, horizonte: { value: new THREE.Color('#f3d7b0') },
      sol: { value: new THREE.Vector3(0, 1, 0) }, corSol: { value: new THREE.Color('#ffd9a0') },
      corNuvem: { value: new THREE.Color('#ffffff') }, sombraNuvem: { value: new THREE.Color('#b8b4b8') }, tempo: { value: 0 },
    },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 topo; uniform vec3 horizonte; uniform vec3 sol; uniform vec3 corSol; uniform vec3 corNuvem; uniform vec3 sombraNuvem; uniform float tempo;
      varying vec3 vDir;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * ruido(p); p *= 2.03; a *= 0.5; } return v; }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(horizonte, topo, pow(h, 0.5));
        float s = max(dot(d, normalize(sol)), 0.0);
        c += corSol * (pow(s, 900.0) * 2.0 + pow(s, 12.0) * 0.35 + pow(s, 3.0) * 0.12);
        // nuvens: projeta a direção num "teto" e usa ruído; somem perto do horizonte (lá é só névoa)
        if (d.y > 0.0) {
          vec2 uv = d.xz / (d.y + 0.12) * 1.6 + vec2(tempo * 0.004, tempo * 0.002);
          float n = fbm(uv);
          float cob = smoothstep(0.52, 0.78, n) * smoothstep(0.0, 0.18, d.y);
          vec3 cn = mix(sombraNuvem, corNuvem, smoothstep(0.5, 0.9, fbm(uv + vec2(0.3, 0.2)) + s * 0.4));
          c = mix(c, cn, cob * 0.85);
        }
        // abaixo do horizonte: a mesma cor da névoa (o chão longe se funde no céu, sem linha)
        if (d.y < 0.0) c = horizonte;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  g3.ceu = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), mat);
  g3.ceu.renderOrder = -10;
  g3.cena.add(g3.ceu);
  if (antigo) { g3.cena.remove(antigo); antigo.geometry.dispose(); antigo.material.dispose(); }
}

// ---------- Montanhas ao longe (anel em volta de tudo, azuladas pela distância) ----------
function criarMontanhasLonge3d() {
  const cx = N / 2, cz = N / 2;
  const camadas = [
    { r: 330, alt: 55, base: 8, cor: '#6f7f86', semente: 3 },   // mais perto: serra do Mendanha, da Tijuca...
    { r: 470, alt: 85, base: 15, cor: '#8696a0', semente: 11 },  // bem longe: Serra dos Órgãos
  ];
  g3.montanhas = [];
  for (const c of camadas) {
    const n = 240, pos = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2;
      // picos e vales (soma de ondas) — mais baixo do lado do mar (leste e sul)
      const lado = 0.55 + 0.45 * Math.max(0, Math.min(1, -Math.sin(a - 0.6) * 1.2 + 0.3));
      const altura = c.base + c.alt * lado * Math.max(0.05,
        0.45 + 0.3 * Math.sin(a * 7 + c.semente) + 0.2 * Math.sin(a * 17 + c.semente * 2) + 0.12 * Math.sin(a * 41 + c.semente));
      const x = cx + Math.cos(a) * c.r, z = cz + Math.sin(a) * c.r;
      pos.push(x, -6, z, x, altura, z);
      if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    const mat = new THREE.MeshBasicMaterial({ color: c.cor, fog: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = -5;
    m.userData.cor = new THREE.Color(c.cor);
    m.userData.mistura = c.r > 400 ? 0.62 : 0.42;
    g3.cena.add(m);
    g3.montanhas.push(m);
  }
}

// ---------- Luz ambiente do céu (environment map) ----------
// Gera, a partir das cores do céu da hora, uma "foto 360°" desfocada que ilumina tudo de leve
// (o lado da sombra fica azulado, o vidro e o mar refletem o céu). É o que tira a cara de plástico.
function atualizarAmbiente3d(topo, horizonte, chao, corSol, dirSol) {
  if (!g3.pmrem) g3.pmrem = new THREE.PMREMGenerator(g3.renderer);
  if (!g3.cenaAmbiente) {
    g3.cenaAmbiente = new THREE.Scene();
    g3.matAmbiente = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { topo: { value: new THREE.Color() }, horizonte: { value: new THREE.Color() }, chao: { value: new THREE.Color() },
        corSol: { value: new THREE.Color() }, sol: { value: new THREE.Vector3() } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 topo; uniform vec3 horizonte; uniform vec3 chao; uniform vec3 corSol; uniform vec3 sol; varying vec3 vDir;
        void main(){ vec3 d = normalize(vDir); vec3 c = d.y > 0.0 ? mix(horizonte, topo, pow(d.y, 0.6)) : mix(horizonte, chao, pow(-d.y, 0.4));
          c += corSol * pow(max(dot(d, normalize(sol)), 0.0), 6.0) * 1.2; gl_FragColor = vec4(c, 1.0); }`,
    });
    g3.cenaAmbiente.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), g3.matAmbiente));
  }
  const u = g3.matAmbiente.uniforms;
  // um pouco mais escuro que o céu de verdade (a luz direta do sol continua sendo a principal)
  u.topo.value.copy(topo).multiplyScalar(0.55); u.horizonte.value.copy(horizonte).multiplyScalar(0.5);
  u.chao.value.copy(chao).multiplyScalar(0.35); u.corSol.value.copy(corSol).multiplyScalar(0.35); u.sol.value.copy(dirSol);
  const rt = g3.pmrem.fromScene(g3.cenaAmbiente, 0.02);
  if (g3.rtAmbiente) g3.rtAmbiente.dispose();
  g3.rtAmbiente = rt;
  g3.cena.environment = rt.texture;
}

// ---------- Chamado no fim de atualizarLuz3d: névoa, céu, montanhas e luz ambiente da hora ----------
function atualizarAtmosfera3d(hora, dirSol, corSol, luz, crep) {
  const nevoa = g3.cena.fog;
  const dist = g3.dist || 30;
  // a névoa começa perto do que se olha e vai até bem longe (dá para ver a cidade até as montanhas)
  nevoa.near = dist * 0.45;
  nevoa.far = dist * 4.2 + 120;
  const u = g3.ceu.material.uniforms;
  u.horizonte.value.copy(nevoa.color);             // céu e névoa se encontram sem emenda
  u.tempo.value = (estado.dia * 24 + hora) * 30;
  u.corNuvem.value.set(misturar(misturar('#33405e', '#fff8ee', luz), '#ffd2a6', crep * 0.6));
  u.sombraNuvem.value.set(misturar(misturar('#1b2238', '#b9b6c0', luz), '#c58f82', crep * 0.5));
  for (const m of g3.montanhas || []) m.material.color.copy(m.userData.cor).multiplyScalar(0.35 + 0.65 * luz).lerp(nevoa.color, m.userData.mistura);
  // luz ambiente: refaz a cada hora do jogo (ou quando muda muito a luz)
  const chave = Math.floor(hora) + '|' + Math.round(luz * 10);
  if (chave !== g3.ambienteChave) {
    g3.ambienteChave = chave;
    atualizarAmbiente3d(u.topo.value, nevoa.color, new THREE.Color(misturar('#3a3428', '#8a7a62', luz)), corSol, dirSol);
  }
  // com a luz do céu, a luz ambiente antiga (hemisfério) precisa ser mais fraca
  g3.hemi.intensity *= 0.55;
}

// ---------- Pós-processamento ----------
function criarPos3d() {
  const q = qualidade3d();
  const r = g3.renderer;
  const w = 4, h = 4;   // o tamanho certo vem em redimensionarPos3d
  const webgl2 = r.capabilities.isWebGL2;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: webgl2 ? q.msaa : 0 });
  rt.texture.encoding = THREE.LinearEncoding;
  rt.depthTexture = new THREE.DepthTexture(w, h);
  rt.depthTexture.type = THREE.UnsignedIntType;
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    defines: { AMOSTRAS_SSAO: q.ssao },
    uniforms: {
      tCor: { value: rt.texture }, tProf: { value: rt.depthTexture },
      resolucao: { value: new THREE.Vector2(w, h) }, perto: { value: 0.3 }, longe: { value: 1000 },
      exposicao: { value: 1 }, forcaSsao: { value: 0.9 }, raioSsao: { value: 0.45 }, tarde: { value: 0 }, noite: { value: 0 },
      projecao: { value: 1 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D tCor; uniform sampler2D tProf; uniform vec2 resolucao; uniform float perto; uniform float longe;
      uniform float exposicao; uniform float forcaSsao; uniform float raioSsao; uniform float tarde; uniform float noite; uniform float projecao;
      varying vec2 vUv;
      float linear(float d){ return perto * longe / (longe - d * (longe - perto)); }
      vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
      vec3 aces(vec3 c){
        const mat3 entra = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
        const mat3 sai = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
        c *= exposicao / 0.6; c = entra * c; c = RRTAndODTFit(c); c = sai * c; return clamp(c, 0.0, 1.0);
      }
      vec3 paraSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
      void main(){
        vec3 cor = texture2D(tCor, vUv).rgb;
        float d = texture2D(tProf, vUv).x;
      #if AMOSTRAS_SSAO > 0
        // sombra de contato (SSAO só com a profundidade): onde o vizinho na tela está mais perto da câmera,
        // é um canto (beco, pé de parede, embaixo do telhado) — escurece um pouco
        if (d < 1.0) {
          float z = linear(d);
          float raio = raioSsao * projecao / z;            // raio em fração da tela (menor de longe)
          float oclusao = 0.0;
          for (int i = 0; i < AMOSTRAS_SSAO; i++) {
            float a = float(i) * 2.39996 + fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
            float rr = raio * (0.3 + 0.7 * fract(float(i) * 0.618034));
            vec2 o = vec2(cos(a), sin(a)) * rr * vec2(resolucao.y / resolucao.x, 1.0);
            float zs = linear(texture2D(tProf, vUv + o).x);
            float dif = z - zs;
            oclusao += smoothstep(0.02, 0.25, dif) * (1.0 - smoothstep(1.2, 3.0, dif));
          }
          oclusao /= float(AMOSTRAS_SSAO);
          cor *= 1.0 - oclusao * forcaSsao * (1.0 - smoothstep(60.0, 160.0, z));
        }
      #endif
        cor = aces(cor);
        // cor de cinema: sombras levemente frias, luz quente (mais quente no fim da tarde), contraste suave
        float lum = dot(cor, vec3(0.2126, 0.7152, 0.0722));
        cor = mix(cor, cor * vec3(0.94, 0.99, 1.06), (1.0 - lum) * 0.5);
        cor = mix(cor, cor * vec3(1.06, 1.0, 0.9), lum * (0.35 + tarde * 0.5) * (1.0 - noite));
        cor = mix(vec3(lum), cor, 1.08);
        cor = clamp((cor - 0.5) * 1.06 + 0.5, 0.0, 1.0);
        // vinheta (cantos um pouco mais escuros, como lente de câmera)
        vec2 v = vUv - 0.5; v.x *= resolucao.x / resolucao.y;
        cor *= 1.0 - smoothstep(0.45, 1.05, length(v)) * 0.35;
        gl_FragColor = vec4(paraSRGB(cor), 1.0);
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const cena = new THREE.Scene();
  cena.add(quad);
  g3.pos = { rt, mat, cena, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
}

function redimensionarPos3d(w, h) {
  if (!g3.pos) return;
  const pr = g3.renderer.getPixelRatio();
  const W = Math.max(1, Math.floor(w * pr)), H = Math.max(1, Math.floor(h * pr));
  g3.pos.rt.setSize(W, H);
  g3.pos.mat.uniforms.resolucao.value.set(W, H);
}

// Desenha o quadro: direto na tela (Baixa) ou passando pelo filtro de cinema (Média para cima)
function renderizarCena3d() {
  const r = g3.renderer;
  if (!g3.pos) { r.render(g3.cena, g3.cam); return; }
  const u = g3.pos.mat.uniforms;
  u.perto.value = g3.cam.near; u.longe.value = g3.cam.far;
  u.projecao.value = g3.cam.projectionMatrix.elements[5] * 0.5;
  u.exposicao.value = r.toneMappingExposure;
  const hora = horaAtual();
  u.tarde.value = Math.max(0, Math.min(1, (hora - 14) / 3)) * (g3.luz || 1);
  u.noite.value = 1 - (g3.luz || 1);
  r.setRenderTarget(g3.pos.rt);
  r.render(g3.cena, g3.cam);
  r.setRenderTarget(null);
  r.render(g3.pos.cena, g3.pos.cam);
}
