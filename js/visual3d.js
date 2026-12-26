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

// ambiente = luz do céu (environment map): bonita, mas dobra o custo de cada pixel → desligada na Baixa (celular)
const QUALIDADES = {
  baixa: { nome: 'Baixa', pixel: 1, sombra: 1024, ambiente: false, pos: false, ssao: 0, msaa: 0, cidade: 0.3, floresta: 0.35 },
  media: { nome: 'Média', pixel: 1.25, sombra: 2048, ambiente: true, pos: true, ssao: 0, msaa: 4, cidade: 0.6, floresta: 0.65 },
  alta: { nome: 'Alta', pixel: 1.5, sombra: 2048, ambiente: true, pos: true, ssao: 8, msaa: 4, cidade: 1, floresta: 1 },
  ultra: { nome: 'Ultra', pixel: 2, sombra: 4096, ambiente: true, pos: true, ssao: 16, msaa: 4, cidade: 1.35, floresta: 1.3 },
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
  apagarPos3d();
  if (q.pos) criarPos3d();
  ajustarTamanho3d();
  g3.cidadeLongeChave = null;   // refaz a cidade ao longe e a floresta com a nova densidade
  g3.mataLongeChave = null;
  g3.mataPertoChave = null;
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
const AMBIENTE_FORCA = 0.65;  // força da luz do céu (mais fraca = sombra mais marcada, menos cara de plástico)
const HEMI_COM_AMBIENTE = 0.42; // a luz do hemisfério fica mais fraca quando a luz do céu está ligada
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
  // mais escuro que o céu de verdade (a luz direta do sol continua sendo a principal e a sombra precisa aparecer)
  const f = g3.ambienteForca != null ? g3.ambienteForca : AMBIENTE_FORCA;
  u.topo.value.copy(topo).multiplyScalar(0.55 * f); u.horizonte.value.copy(horizonte).multiplyScalar(0.5 * f);
  u.chao.value.copy(chao).multiplyScalar(0.35 * f); u.corSol.value.copy(corSol).multiplyScalar(0.35 * f); u.sol.value.copy(dirSol);
  const rt = g3.pmrem.fromScene(g3.cenaAmbiente, 0.02);
  if (g3.rtAmbiente) g3.rtAmbiente.dispose();
  g3.rtAmbiente = rt;
  g3.cena.environment = rt.texture;
}

// ---------- Chamado no fim de atualizarLuz3d: névoa, céu, montanhas e luz ambiente da hora ----------
const NEVOA_FRIA = 0.35, COR_NEVOA_FRIA = new THREE.Color('#aebdc6');
function atualizarAtmosfera3d(hora, dirSol, corSol, luz, crep) {
  const nevoa = g3.cena.fog;
  const dist = g3.dist || 30;
  // (ciclo 03) força do fim de tarde (0 = meio-dia/noite): só nessa hora a névoa esquenta e engrossa
  const tarde = typeof forcaTarde3d === 'function' ? forcaTarde3d(hora, luz) : 0;
  // ar de longe azulado (como a serra na foto de referência): de dia a névoa puxa para um cinza-azulado;
  // o dourado fica na luz do sol e no céu perto do horizonte — de tarde o azul cede lugar ao dourado
  const frio = g3.nevoaFria != null ? g3.nevoaFria : NEVOA_FRIA;
  if (frio > 0) nevoa.color.lerp(COR_NEVOA_FRIA, frio * luz * (1 - 0.65 * tarde));
  // a névoa começa perto do que se olha e vai até bem longe (dá para ver a cidade até as montanhas)
  // (ciclo 03) de tarde ela é mais FORTE: o morro de trás fica mais claro e menos saturado que o da frente
  nevoa.near = dist * (0.45 - 0.13 * tarde);
  nevoa.far = dist * (4.2 - 0.9 * tarde) + 120;
  const u = g3.ceu.material.uniforms;
  u.horizonte.value.copy(nevoa.color);             // céu e névoa se encontram sem emenda
  u.tempo.value = (estado.dia * 24 + hora) * 30;
  u.corNuvem.value.set(misturar(misturar('#33405e', '#fff8ee', luz), '#ffd2a6', crep * 0.6));
  u.sombraNuvem.value.set(misturar(misturar('#1b2238', '#b9b6c0', luz), '#c58f82', crep * 0.5));
  for (const m of g3.montanhas || []) m.material.color.copy(m.userData.cor).multiplyScalar(0.35 + 0.65 * luz).lerp(nevoa.color, Math.min(1, m.userData.mistura * (1 + 0.35 * tarde)));
  // cidade até o horizonte e floresta (só refazem quando a qualidade ou as áreas compradas mudam)
  montarCidadeLonge3d();
  montarMataLonge3d();
  montarTorresLonge3d();
  montarMataPerto3d();
  // luz ambiente do céu (Média para cima): refaz a cada hora do jogo (ou quando muda muito a luz)
  if (!qualidade3d().ambiente) {
    if (g3.cena.environment) { g3.cena.environment = null; g3.ambienteChave = null; }
    return;   // na Baixa fica só a luz do hemisfério, como na v0.8.2
  }
  const chave = Math.floor(hora) + '|' + Math.round(luz * 10);
  if (chave !== g3.ambienteChave) {
    g3.ambienteChave = chave;
    atualizarAmbiente3d(u.topo.value, nevoa.color, new THREE.Color(misturar('#3a3428', '#8a7a62', luz)), corSol, dirSol);
  }
  // com a luz do céu, a luz ambiente antiga (hemisfério) precisa ser mais fraca — só de dia:
  // de noite o céu quase não ilumina e é o hemisfério que deixa a cidade visível
  const hemi = g3.hemiForca != null ? g3.hemiForca : HEMI_COM_AMBIENTE;
  g3.hemi.intensity *= 1 - (1 - hemi) * luz;
}

// ---------- Pós-processamento ----------
// Acerto de "câmera" do filtro de cinema (Média para cima). A foto de referência é bem mais escura e contrastada
// que o 3D antigo (que ficava claro e lavado, cara de protótipo): exposição menor, mais contraste e cor.
// (afinado na sessão 20 comparando fotos com a referência, de dia e de noite)
const POS_EXPOSICAO = 0.8, POS_CONTRASTE = 1.3, POS_SATURACAO = 0.95, POS_CALOR = 0.35;
const NEVOA2D_COM_POS = 0.4;   // força da névoa dourada 2D por cima do 3D (luzDeCinema3d) quando o pós está ligado
const VERTICE_TELA = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
function quadDeTela3d(mat) {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const cena = new THREE.Scene();
  cena.add(quad);
  return cena;
}

function criarPos3d() {
  const q = qualidade3d();
  const r = g3.renderer;
  const w = 4, h = 4;   // o tamanho certo vem em redimensionarPos3d
  const webgl2 = r.capabilities.isWebGL2;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: webgl2 ? q.msaa : 0 });
  rt.texture.encoding = THREE.LinearEncoding;
  rt.depthTexture = new THREE.DepthTexture(w, h);
  rt.depthTexture.type = THREE.UnsignedIntType;
  g3.pos = { rt, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  if (q.ssao > 0) criarSsao3d(q.ssao, rt.depthTexture);
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    defines: { COM_SSAO: q.ssao > 0 ? 1 : 0 },
    uniforms: {
      tCor: { value: rt.texture }, tProf: { value: rt.depthTexture }, tAo: { value: g3.pos.rtAo ? g3.pos.rtAo.texture : null },
      resolucao: { value: new THREE.Vector2(w, h) }, resAo: { value: new THREE.Vector2(w, h) }, perto: { value: 0.3 }, longe: { value: 1000 },
      exposicao: { value: 1 }, forcaSsao: { value: SSAO_FORCA }, tarde: { value: 0 }, noite: { value: 0 },
      contraste: { value: POS_CONTRASTE }, saturacao: { value: POS_SATURACAO }, calor: { value: POS_CALOR },
    },
    vertexShader: VERTICE_TELA,
    fragmentShader: `
      uniform sampler2D tCor; uniform sampler2D tProf; uniform sampler2D tAo; uniform vec2 resolucao; uniform vec2 resAo;
      uniform float perto; uniform float longe;
      uniform float exposicao; uniform float forcaSsao; uniform float tarde; uniform float noite;
      uniform float contraste; uniform float saturacao; uniform float calor;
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
      #if COM_SSAO == 1
        // sombra de contato: a imagem de SSAO (meia resolução, com um "xadrez" de giros 4x4) é alisada aqui
        // com 4x4 vizinhos — só os que estão na mesma distância (não borra a sombra de um prédio no outro)
        float d = texture2D(tProf, vUv).x;
        if (d < 1.0) {
          float z = linear(d);
          float soma = 0.0, peso = 0.0;
          for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) {
            vec2 s = texture2D(tAo, vUv + (vec2(float(i), float(j)) - 1.5) / resAo).xy;
            float w = exp(-abs(s.y * longe - z) / (0.04 * z + 0.05));
            soma += s.x * w; peso += w;
          }
          float oclusao = soma / max(peso, 0.0001);
          cor *= 1.0 - oclusao * forcaSsao * (1.0 - smoothstep(60.0, 160.0, z));
        }
      #endif
        cor = aces(cor);
        // cor de cinema: sombras levemente frias, luz quente (mais quente no fim da tarde), contraste suave
        float lum = dot(cor, vec3(0.2126, 0.7152, 0.0722));
        cor = mix(cor, cor * vec3(0.94, 0.99, 1.06), (1.0 - lum) * 0.5);
        cor = mix(cor, cor * vec3(1.06, 1.0, 0.9), lum * (0.35 + tarde * 0.5) * (1.0 - noite) * calor);
        cor = mix(vec3(lum), cor, saturacao);
        // contraste "proporcional" (potência em volta de 0,5): escurece os tons escuros sem nunca virar preto puro;
        // some de noite (lá quase tudo é escuro e o contraste apagaria a cidade)
        cor = clamp(0.5 * pow(max(cor, 0.0) / 0.5, vec3(mix(contraste, 1.0, noite))), 0.0, 1.0);
        // vinheta (cantos um pouco mais escuros, como lente de câmera)
        vec2 v = vUv - 0.5; v.x *= resolucao.x / resolucao.y;
        cor *= 1.0 - smoothstep(0.45, 1.05, length(v)) * 0.35;
        gl_FragColor = vec4(paraSRGB(cor), 1.0);
      }`,
  });
  g3.pos.mat = mat;
  g3.pos.cena = quadDeTela3d(mat);
}

// Sombra de contato (SSAO), Alta e Ultra. Lê só a profundidade do quadro: refaz a posição de cada ponto,
// acha para onde a superfície aponta (pelos vizinhos) e conta quantos pontos em volta ficam "por cima" dela
// (beco, pé de parede, canto entre casas). Roda em meia resolução; o filtro final alisa o resultado.
const SSAO_FORCA = 1, SSAO_RAIO = 0.7;     // raio em quadrados do mapa (uma casa tem ~1)
function criarSsao3d(amostras, tProf) {
  const rtAo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false,
    minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const matAo = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    defines: { AMOSTRAS: amostras },
    uniforms: { tProf: { value: tProf }, texel: { value: new THREE.Vector2() }, perto: { value: 0.3 }, longe: { value: 1000 },
      tanMeia: { value: new THREE.Vector2(1, 1) }, raio: { value: SSAO_RAIO } },
    vertexShader: VERTICE_TELA,
    fragmentShader: `
      uniform sampler2D tProf; uniform vec2 texel; uniform float perto; uniform float longe; uniform vec2 tanMeia; uniform float raio;
      varying vec2 vUv;
      float linear(float d){ return perto * longe / (longe - d * (longe - perto)); }
      vec3 posVista(vec2 uv){ float z = linear(texture2D(tProf, uv).x); return vec3((uv * 2.0 - 1.0) * tanMeia * z, -z); }
      void main(){
        if (texture2D(tProf, vUv).x >= 1.0) { gl_FragColor = vec4(0.0, 1.0, 0.0, 1.0); return; }   // céu
        vec3 p = posVista(vUv);
        // para onde a superfície aponta: pelos vizinhos (o lado mais parecido, para não errar nas quinas)
        vec3 dx1 = posVista(vUv + vec2(texel.x, 0.0)) - p, dx2 = p - posVista(vUv - vec2(texel.x, 0.0));
        vec3 dy1 = posVista(vUv + vec2(0.0, texel.y)) - p, dy2 = p - posVista(vUv - vec2(0.0, texel.y));
        vec3 n = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2));
        float z = -p.z;
        vec2 raioTela = raio / (2.0 * z * tanMeia);                 // o raio no mundo vira fração da tela
        float giro = (mod(floor(gl_FragCoord.x), 4.0) * 4.0 + mod(floor(gl_FragCoord.y), 4.0)) * 0.3927;
        float oc = 0.0;
        for (int i = 0; i < AMOSTRAS; i++) {
          float t = (float(i) + 0.5) / float(AMOSTRAS);
          float a = giro + t * 6.2832 * 2.618;                      // espiral: perto e longe, em volta toda
          vec3 v = posVista(vUv + vec2(cos(a), sin(a)) * raioTela * t) - p;
          float d2 = dot(v, v);
          float c = max(0.0, dot(n, v) * inversesqrt(d2 + 0.0001) - 0.2);
          oc += c * (1.0 - smoothstep(raio * raio, raio * raio * 4.0, d2));
        }
        gl_FragColor = vec4(min(1.0, 1.25 * oc / float(AMOSTRAS)), z / longe, 0.0, 1.0);
      }`,
  });
  g3.pos.rtAo = rtAo;
  g3.pos.matAo = matAo;
  g3.pos.cenaAo = quadDeTela3d(matAo);
}

function apagarPos3d() {
  if (!g3.pos) return;
  g3.pos.rt.dispose();
  if (g3.pos.rtAo) { g3.pos.rtAo.dispose(); g3.pos.matAo.dispose(); }
  g3.pos.mat.dispose();
  g3.pos = null;
}

function redimensionarPos3d(w, h) {
  if (!g3.pos) return;
  const pr = g3.renderer.getPixelRatio();
  const W = Math.max(1, Math.floor(w * pr)), H = Math.max(1, Math.floor(h * pr));
  g3.pos.rt.setSize(W, H);
  g3.pos.mat.uniforms.resolucao.value.set(W, H);
  if (g3.pos.rtAo) {
    const Wa = Math.max(1, Math.ceil(W / 2)), Ha = Math.max(1, Math.ceil(H / 2));
    g3.pos.rtAo.setSize(Wa, Ha);
    g3.pos.mat.uniforms.resAo.value.set(Wa, Ha);
    g3.pos.matAo.uniforms.texel.value.set(1 / W, 1 / H);
  }
}

// Desenha o quadro: direto na tela (Baixa) ou passando pelo filtro de cinema (Média para cima)
function renderizarCena3d() {
  const r = g3.renderer;
  if (!g3.pos) { r.render(g3.cena, g3.cam); return; }
  const u = g3.pos.mat.uniforms;
  u.perto.value = g3.cam.near; u.longe.value = g3.cam.far;
  u.exposicao.value = r.toneMappingExposure * POS_EXPOSICAO;
  const hora = horaAtual();
  const luz = g3.luz != null ? g3.luz : 1;   // (luz 0 = noite fechada; "g3.luz || 1" confundia com dia)
  u.tarde.value = Math.max(0, Math.min(1, (hora - 14) / 3)) * luz;
  u.noite.value = 1 - luz;
  r.setRenderTarget(g3.pos.rt);
  r.render(g3.cena, g3.cam);
  if (g3.pos.rtAo) {
    const ua = g3.pos.matAo.uniforms;
    ua.perto.value = g3.cam.near; ua.longe.value = g3.cam.far;
    const ty = Math.tan(g3.cam.fov * Math.PI / 360);
    ua.tanMeia.value.set(ty * g3.cam.aspect, ty);
    r.setRenderTarget(g3.pos.rtAo);
    r.render(g3.pos.cenaAo, g3.pos.cam);
  }
  r.setRenderTarget(null);
  r.render(g3.pos.cena, g3.pos.cam);
}

// ---------- 4. CIDADE AO LONGE (sessão 20) ----------
// Fora do mapa e dos arredores, o subúrbio e as favelas continuam até as montanhas, como no print de referência.
// É só desenho: uma grade de "células" (1,6 de lado) sobre o terreno de longe (alturaLonge, em desenho3d.js).
//   plano → subúrbio: quarteirões com ruas a cada 5 células, casas de 1-2 andares, alguns prédios e torres;
//   encosta com a mancha de favela (a mesma da "pele" da paisagem) → favela colada, 4 casinhas por célula;
//   resto da encosta → mata (ver FLORESTA).
// Tudo "instanciado": uma forma só, desenhada milhares de vezes de uma vez (leve). O alcance depende da qualidade.
const CELULA_LONGE = 1.6;
const VAZIO_FAVELA_LONGE = 0.12;   // parte das casinhas da favela de longe que fica vazia (com árvore)
// As casinhas de uma célula de favela de longe: 5 a 7, em lugares sorteados (sem grade), um pouco tortas.
// A mata usa a mesma lista para pôr árvore nas que ficam vazias.
const TIJOLO_LONGE = ['#b88a76', '#a87a66', '#c49884', '#9c6f5c'];
function casinhasFavelaLonge(c) {
  const s = (k) => sorteLonge(c.i, c.j, k);
  const n = 5 + Math.floor(s(19) * 3), lista = [];
  for (let k = 0; k < n; k++) {
    lista.push({ k, vazia: s(20 + k) < VAZIO_FAVELA_LONGE,
      x: c.x + (s(110 + k) - 0.5) * CELULA_LONGE * 0.92, z: c.z + (s(120 + k) - 0.5) * CELULA_LONGE * 0.92,
      w: 0.4 + s(30 + k) * 0.26, d: 0.4 + s(40 + k) * 0.26, giro: (s(130 + k) - 0.5) * 0.7 });
  }
  return lista;
}
function manchaFavelaLonge(x, z) {
  return Math.sin(x * 0.13 + 0.7) + Math.cos(z * 0.11 + 1.9) + Math.sin((x - z) * 0.07);
}
function pesoFavelaLonge(x, z, h) {
  if (MAPA_REAL) return pesoFavelaLongeRio(x, z);   // mapa real: as favelas de verdade (IPP)
  if (h <= 0.4 || h >= 10) return 0;
  return Math.max(0, Math.min(1, (manchaFavelaLonge(x, z) - 0.2) * 1.6)) * Math.min(1, (10 - h) / 3);
}
// quanto o ponto está fora do mapa + arredores (0 = dentro; cresce para fora)
function foraDoMapa3d(x, z) {
  if (MAPA_REAL) return Math.max(-R3 - x, x - N - R3, -R3 - z, z - N - R3, 0);   // mapa real: arredores nos 4 lados
  return Math.max(-R3 - x, x - N, -R3 - z, z - N, 0);
}
function alcanceLonge3d() {
  return 30 + 120 * qualidade3d().cidade;
}
// sorteio fixo por célula (a cidade é sempre a mesma)
function sorteLonge(i, j, k) {
  const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return v - Math.floor(v);
}
// O que tem em cada célula da grade de longe. Usado pela cidade e pela floresta (as duas veem a mesma coisa).
function celulasLonge3d(cada) {
  const P = CELULA_LONGE, alcance = alcanceLonge3d();
  // mapa real: a cidade de longe em volta de todo o mapa (não tem mar na frente)
  const ini = MAPA_REAL ? -150 : -118, cont = MAPA_REAL ? 232 : 186;
  for (let i = 0; i < cont; i++) for (let j = 0; j < cont; j++) {
    const x = ini + (i + 0.5) * P, z = ini + (j + 0.5) * P;
    const fora = foraDoMapa3d(x, z);
    if (fora < 2.5 || fora > alcance) continue;
    const h = alturaLonge(x, z);
    if (h < 0.05) continue;                                       // mar (e a beirinha: nada de casa meio afundada)
    let tipo;
    // no Rio não tem subúrbio no morro: subúrbio só no plano de verdade; encosta é favela ou mata
    const inclinado = h > 0.25 && Math.abs(alturaLonge(x + 0.8, z) - alturaLonge(x - 0.8, z)) + Math.abs(alturaLonge(x, z + 0.8) - alturaLonge(x, z - 0.8)) > 0.45;
    if (MAPA_REAL && pesoFavelaLonge(x, z, h) > 0.5) tipo = 'favela';   // favela real, até no plano (como quase todas da Zona Norte)
    else if (h > 0.7 || inclinado) tipo = !MAPA_REAL && pesoFavelaLonge(x, z, Math.max(h, 0.5)) > 0.3 ? 'favela' : h > 17 ? 'pedra' : 'mata';
    else tipo = i % 5 === 0 || j % 5 === 0 ? 'rua' : 'suburbio';
    cada({ i, j, x, z, h, fora, tipo });
  }
}

// Caixa de lado 1 com a base no chão, sem o fundo, em 2 grupos: [0] paredes, [1] teto
function caixaLongeGeo() {
  const g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const idx = g.index.array, lados = [], topo = [];
  for (let f = 0; f < 6; f++) {          // ordem da BoxGeometry: +x, -x, +y (teto), -y (fundo), +z, -z
    const tri = Array.from(idx.slice(f * 6, f * 6 + 6));
    if (f === 2) topo.push(...tri); else if (f !== 3) lados.push(...tri);
  }
  g.setIndex([...lados, ...topo]);
  g.clearGroups();
  g.addGroup(0, lados.length, 0);
  g.addGroup(lados.length, topo.length, 1);
  return g;
}
// Parede com janelas do tamanho certo em qualquer altura: a textura é posta pela posição no mundo
// (cada cópia tem um tamanho, então a textura "esticaria" se usasse a de cada caixa). De noite as janelas acendem.
function matParedeLonge3d(tex) {
  return material3d('longe_' + tex, () => {
    const m = new THREE.MeshStandardMaterial({ map: g3.tex[tex], roughness: 0.9,
      emissiveMap: g3.tex.noite, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `
        #ifdef USE_UV
          vec4 pMundo = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vUv = vec2((pMundo.x + pMundo.z) / ${(JANELA3D * 2).toFixed(3)}, pMundo.y / ${ANDAR3D.toFixed(3)});
        #endif`);
    };
    m.customProgramCacheKey = () => 'paredeLonge';
    (g3.matNoite = g3.matNoite || []).push(m);
    return m;
  });
}
// Teto (laje): quase sem a cor da parede (cada cópia tem a cor da sua parede)
function matTetoLonge3d() {
  return material3d('longe_teto', () => {
    const m = new THREE.MeshStandardMaterial({ map: g3.tex.laje, roughness: 1 });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', `
        #ifdef USE_INSTANCING_COLOR
          vColor = mix(vec3(1.0), instanceColor.xyz, 0.15);
        #endif`);
    };
    m.customProgramCacheKey = () => 'tetoLonge';
    return m;
  });
}

function montarCidadeLonge3d() {
  const chave = g3.qualidade;
  if (g3.cidadeLongeChave === chave) return;
  g3.cidadeLongeChave = chave;
  if (!g3.tex.reboco) texturasFachada();   // (as fachadas são criadas na primeira obra; aqui pode ser antes)
  if (g3.cidadeLonge) {
    g3.cena.remove(g3.cidadeLonge);
    g3.cidadeLonge.traverse(o => { if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } });
  }
  const listas = { reboco: [], tijolo: [], predio: [], telhado: [], caixa: [] };
  const alcanceCaixa = qualidade3d().pos ? 70 : 20;   // caixa d'água: detalhe pequeno, só perto na Baixa
  const torreAqui = (x, z) => Math.sin(x * 0.045 + 1.1) + Math.cos(z * 0.05 + 0.3) > 0.9;   // "centros" com prédios
  celulasLonge3d(c => {
    const s = (k) => sorteLonge(c.i, c.j, k);
    if (c.tipo === 'suburbio') {
      if (s(1) > 0.9) return;                                          // terreno vazio / árvore
      const w = 0.95 + s(2) * 0.45, d = 0.95 + s(3) * 0.45;
      const x = c.x + (s(4) - 0.5) * (CELULA_LONGE - w) * 0.7, z = c.z + (s(5) - 0.5) * (CELULA_LONGE - d) * 0.7;
      const r = s(6);
      const torre = torreAqui(c.x, c.z) ? 0.25 : 0.05;
      let andares, lista, cor;
      if (r < torre) { andares = 6 + Math.floor(s(7) * 9); lista = listas.predio; cor = CORES_PINTURA[Math.floor(s(8) * CORES_PINTURA.length)]; }
      else if (r < torre + 0.2) { andares = 3 + Math.floor(s(7) * 3); lista = s(9) < 0.5 ? listas.predio : listas.reboco; cor = CORES_SOBRADO[Math.floor(s(8) * CORES_SOBRADO.length)]; }
      else { andares = 1 + Math.floor(s(7) * 2); lista = listas.reboco; cor = (s(9) < 0.5 ? CORES_SOBRADO : CORES_PINTURA)[Math.floor(s(8) * 8)]; }
      const y = c.h - 0.05, alt = andares * ANDAR3D + 0.05;
      lista.push({ x, y, z, w, h: alt, d, cor });
      if (andares <= 2 && s(10) < 0.35) listas.telhado.push({ x, y: y + alt, z, w: w + 0.06, h: 0.28, d: d + 0.06 });
      else if (c.fora < alcanceCaixa && s(11) < 0.55) listas.caixa.push({ x: x + (s(12) - 0.5) * w * 0.5, y: y + alt, z: z + (s(13) - 0.5) * d * 0.5 });
    } else if (c.tipo === 'favela') {
      // favela de verdade (Juramento, Santa Marta): casinhas BAIXAS, coladas e meio tortas, subindo o morro em degraus.
      // O "embasamento" é curto (as casas de baixo escondem o resto): senão vira torre fina com janela = prédio no morro.
      for (const p of casinhasFavelaLonge(c)) {
        if (p.vazia) continue;
        const k = p.k;
        const h1 = alturaLonge(p.x, p.z);
        const hMin = Math.min(alturaLonge(p.x - p.w / 2, p.z - p.d / 2), alturaLonge(p.x + p.w / 2, p.z + p.d / 2), alturaLonge(p.x - p.w / 2, p.z + p.d / 2), alturaLonge(p.x + p.w / 2, p.z - p.d / 2));
        const base = Math.max(hMin, h1 - 0.22) - 0.08;
        const andares = 1 + Math.floor(Math.pow(s(50 + k), 1.7) * 3);   // quase tudo de 1-2 andares, poucas de 3
        const topo = h1 + andares * ANDAR3D;
        const r = s(70 + k);
        const tijolo = r < 0.55;                                          // tijolo à mostra é o mais comum
        // (sessão 23, ciclo 17) de longe o tijolo fica mais escuro e vermelho (foto 10: a favela vista de longe é marrom-
        // avermelhada e cinza; os tons claros de perto, com a névoa, viravam um tapete rosado)
        const cor = tijolo ? TIJOLO_LONGE[Math.floor(s(80 + k) * TIJOLO_LONGE.length)]
          : r < 0.82 ? CINZAS_FAVELA[Math.floor(s(60 + k) * CINZAS_FAVELA.length)]   // reboco sem pintura
          : PINTADAS_FAVELA[Math.floor(s(60 + k) * PINTADAS_FAVELA.length)];         // casa pintada (Santa Marta)
        (tijolo ? listas.tijolo : listas.reboco).push({ x: p.x, y: base, z: p.z, w: p.w, h: topo - base, d: p.d, cor, giro: p.giro });
        if (c.fora < alcanceCaixa && s(90 + k) < 0.55) listas.caixa.push({ x: p.x + (s(95 + k) - 0.5) * p.w * 0.5, y: topo, z: p.z + (s(99 + k) - 0.5) * p.d * 0.5 });
      }
    }
  });
  // os prédios antigos "da baía" (desenho3d.js) ficavam em pé dentro do mar e na encosta do Pão de Açúcar: saíram.
  // A outra margem da baía (OUTRA_MARGEM, em alturaLonge) é preenchida pela cidade ao longe, como o resto.
  if (g3.prediosBaia) g3.prediosBaia.malha.visible = false;
  const grupo = new THREE.Group();
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(), cor = new THREE.Color();
  const eixoY = new THREE.Vector3(0, 1, 0);
  const instanciar = (lista, geo, mat) => {
    if (!lista.length) return;
    const inst = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach((it, i) => {
      qt.setFromAxisAngle(eixoY, it.giro || 0);
      inst.setMatrixAt(i, m4.compose(v.set(it.x, it.y, it.z), qt, e.set(it.w, it.h, it.d)));
      if (it.cor) inst.setColorAt(i, cor.set(it.cor));
    });
    inst.frustumCulled = false;   // a "bola" que o three usa para saber se está na tela é a de UMA caixa
    grupo.add(inst);
  };
  const geo = caixaLongeGeo();
  instanciar(listas.reboco, geo, [matParedeLonge3d('reboco'), matTetoLonge3d()]);
  instanciar(listas.tijolo, geo, [matParedeLonge3d('tijolo'), matTetoLonge3d()]);
  instanciar(listas.predio, geo, [matParedeLonge3d('predio'), matTetoLonge3d()]);
  const geoTelhado = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1, false, Math.PI / 4).translate(0, 0.5, 0);
  instanciar(listas.telhado, geoTelhado, matTex('telha'));
  instanciar(listas.caixa.map(c => ({ ...c, w: 1, h: 1, d: 1 })), new THREE.CylinderGeometry(0.08, 0.08, 0.1, 6).translate(0, 0.05, 0), matCor('#1f6fc5', { roughness: 0.5 }));
  g3.cidadeLonge = grupo;
  g3.cena.add(grupo);
  g3.infoLonge = { casas: listas.reboco.length + listas.tijolo.length + listas.predio.length, telhados: listas.telhado.length, caixas: listas.caixa.length };
}

// ---------- 5. FLORESTA (sessão 20) ----------
// Mata atlântica: (a) nos morros de longe; (b) no mapa, onde ainda não tem nada — denso nas áreas que a prefeitura
// ainda não comprou e mais ralo nas áreas novas já compradas mas vazias (como no Cities: Skylines: comprar não derruba
// a mata; ela some só onde o jogador constrói ou abre rua).
// (sessão 23) mais variação de verde (a mata atlântica é um mosaico) — quaresmeira roxa e ipê amarelo aparecem à parte
const TONS_MATA = ['#2b4a24', '#33572a', '#3c6530', '#2f5127', '#466f35', '#28441f', '#4d6b2e', '#38502e', '#56733a'];
// cor da copa: 0,6% quaresmeira (roxa, nativa da mata atlântica do RJ), 0,5% ipê amarelo, o resto verde
function corDaCopa3d(sem, cor) {
  // hash bem misturado (o multiplicativo simples dava roxo demais em sementes vizinhas)
  let h = Math.imul(sem ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  h = (h >>> 0) % 1000;
  if (h < 6) return cor.set(h < 3 ? '#6a4f82' : '#765a8c');     // 0,6% quaresmeira (roxo apagado: com a luz dourada não vira rosa)
  if (h < 11) return cor.set('#c4a03e');                        // 0,5% ipê amarelo
  return cor.set(TONS_MATA[((sem % TONS_MATA.length) + TONS_MATA.length) % TONS_MATA.length]).multiplyScalar(0.9 + ((sem * 13) % 7) * 0.03);
}
function matCopa3d() {
  return material3d('copaMata', () => new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }));
}
function apagarGrupo3d(g) {
  if (!g) return;
  g3.cena.remove(g);
  g.traverse(o => { if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } });
}
// copas instanciadas (cor de cada árvore puxada da lista de tons)
function copasInstanciadas3d(lista, geo, sombra) {
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(), cor = new THREE.Color();
  const eixoY = new THREE.Vector3(0, 1, 0);
  const inst = new THREE.InstancedMesh(geo, matCopa3d(), lista.length);
  const eu = new THREE.Euler();
  lista.forEach((a, i) => {
    // (sessão 23) gira em todos os eixos e estica diferente em x e z: a copa de 20 faces deixa de ter a mesma
    // silhueta sextavada repetida (parecia um campo de pedras de longe)
    const r1 = Math.sin(a.sem * 12.9898) * 43758.5453, r2 = Math.sin(a.sem * 78.233) * 43758.5453;
    const f1 = r1 - Math.floor(r1), f2 = r2 - Math.floor(r2);
    qt.setFromEuler(eu.set((f1 - 0.5) * 0.9, a.sem * 1.7, (f2 - 0.5) * 0.9));
    inst.setMatrixAt(i, m4.compose(v.set(a.x, a.y + 0.3 * a.s, a.z), qt, e.set(a.s * (0.85 + f1 * 0.3), a.s * (a.achatada || 0.8), a.s * (0.85 + f2 * 0.3))));
    inst.setColorAt(i, a.semFlor ? cor.set(TONS_MATA[((a.sem % TONS_MATA.length) + TONS_MATA.length) % TONS_MATA.length]) : corDaCopa3d(a.sem, cor));
  });
  inst.frustumCulled = false;
  inst.castShadow = sombra; inst.receiveShadow = sombra;
  return inst;
}

// (a) Mata dos morros de longe: copas grandes que se encostam (de longe a mata é uma "massa", não bolinhas soltas).
// Menos árvores na qualidade baixa, mas maiores, para cobrir o morro do mesmo jeito.
// (sessão 23, fotos do Morro do Juramento e da Penha — catálogo) LINHAS DE ALTA TENSÃO cruzando o alto dos morros: torre
// de treliça de aço a cada ~7 de distância onde o terreno sobe, com 3 cabos com barriga entre as torres. Só fora do mapa e dos
// arredores. Uma malha para as torres (todas juntas) e uma para os cabos: 2 desenhos no total.
const LINHAS_TRANSMISSAO = [[[-90, -18], [80, -26]], [[-24, -90], [-20, 70]], [[-70, 40], [10, -80]]];
function geoTorreTransmissao3d() {
  const H = 3.4, b = 0.45, t = 0.12, partes = [];
  // 4 pernas inclinadas da base larga até o topo estreito
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const ang = Math.atan2(b - t, H);
    partes.push([new THREE.BoxGeometry(0.035, H * 1.01, 0.035), sx * (b + t) / 2, H / 2, sz * (b + t) / 2, -sz * ang, 0, sx * ang]);
  }
  // travessas horizontais e os "braços" que seguram os cabos
  for (const f of [0.3, 0.6]) { const w = b - (b - t) * f; partes.push([new THREE.BoxGeometry(w * 2, 0.025, 0.025), 0, H * f, w], [new THREE.BoxGeometry(w * 2, 0.025, 0.025), 0, H * f, -w]); }
  partes.push([new THREE.BoxGeometry(0.03, 0.03, 1.4), 0, H * 0.82, 0], [new THREE.BoxGeometry(0.03, 0.03, 1.0), 0, H, 0]);
  partes.push([new THREE.BoxGeometry(0.03, 0.4, 0.03), 0, H + 0.2, 0]);   // ponta
  return juntarGeo3d(partes);
}
function montarTorresLonge3d() {
  if (g3.torresMontadas) return;
  g3.torresMontadas = true;
  const torres = [], cabos = [];
  const H = 3.4;
  for (const [[x0, z0], [x1, z1]] of LINHAS_TRANSMISSAO) {
    const comp = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(comp / 7);
    const ang = Math.atan2(z1 - z0, x1 - x0);
    let ant = null;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n;
      const h = alturaLonge(x, z);
      if (h < 1.2 || foraDoMapa3d(x, z) < 3) { ant = null; continue; }
      torres.push({ x, y: h - 0.05, z, ang });
      if (ant) {
        // 3 cabos (2 no braço de baixo, 1 no de cima) com barriga, em 6 pedacinhos
        for (const [oz, oy] of [[-0.68, H * 0.82], [0.68, H * 0.82], [0.48, H]]) {
          const ox = -Math.sin(ang) * oz, ozz = Math.cos(ang) * oz;
          const P = u => [ant.x + (x - ant.x) * u + ox, ant.y + (h - 0.05 - ant.y) * u + oy - 0.5 * 4 * u * (1 - u), ant.z + (z - ant.z) * u + ozz];
          for (let k = 0; k < 6; k++) cabos.push(...P(k / 6), ...P((k + 1) / 6));
        }
      }
      ant = { x, y: h - 0.05, z };
    }
  }
  const g = new THREE.Group();
  if (torres.length) {
    const geo = geoTorreTransmissao3d();
    const inst = new THREE.InstancedMesh(geo, matCor('#8d9296', { roughness: 0.6, metalness: 0.5 }), torres.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(1, 1, 1), eixoY = new THREE.Vector3(0, 1, 0);
    torres.forEach((t, i) => inst.setMatrixAt(i, m4.compose(v.set(t.x, t.y, t.z), q.setFromAxisAngle(eixoY, -t.ang), e)));
    inst.frustumCulled = false;
    g.add(inst);
  }
  if (cabos.length) {
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(cabos, 3));
    g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#5d6266', transparent: true, opacity: 0.55 })));
  }
  g3.cena.add(g);
  g3.infoTorres = torres.length;
}

function montarMataLonge3d() {
  const q = qualidade3d();
  if (g3.mataLongeChave === g3.qualidade) return;
  g3.mataLongeChave = g3.qualidade;
  apagarGrupo3d(g3.mataLonge);
  const porCelula = Math.max(1, Math.round(3 * q.floresta));
  const tamanho = 0.5 * 1.9 / Math.sqrt(porCelula);
  const lista = [];
  celulasLonge3d(c => {
    const s = (k) => sorteLonge(c.i, c.j, k);
    if (c.tipo === 'mata') {
      // (sessão 23) manchas: mata fechada nas grotas (mais copas, maiores, encostadas), capim nos espigões (árvore solta)
      const mm = manchaMataLonge(c.x, c.z);
      const n = mm > MATA_LIMITE ? porCelula + 1 : s(209) < 0.3 ? 1 : 0;
      for (let k = 0; k < n; k++) {
        const x = c.x + (s(210 + k) - 0.5) * CELULA_LONGE, z = c.z + (s(220 + k) - 0.5) * CELULA_LONGE;
        const esc = tamanho * (mm > MATA_LIMITE ? 0.85 + s(230 + k) * 0.7 : 0.55 + s(230 + k) * 0.3) * (1 + c.fora / 150);
        lista.push({ x, y: alturaLonge(x, z) - 0.15 * esc, z, s: esc / 0.42, sem: c.i * 7 + c.j + k, achatada: 0.78 + s(235 + k) * 0.15, fora: c.fora });
      }
    } else if (c.tipo === 'favela') {
      // árvores no meio da favela, nos pedacinhos vazios (mangueira, jaqueira...)
      for (const p of casinhasFavelaLonge(c)) {
        if (!p.vazia) continue;
        lista.push({ x: p.x, y: alturaLonge(p.x, p.z), z: p.z, s: 1.1 + s(240 + p.k) * 0.5, sem: c.i + c.j + p.k, semFlor: true });
      }
    } else if (c.tipo === 'suburbio' && s(1) > 0.9) {
      lista.push({ x: c.x, y: c.h, z: c.z, s: 1.4 + s(241) * 0.6, sem: c.i + c.j, semFlor: true });   // árvore da rua / quintal
    }
  });
  const g = new THREE.Group();
  if (lista.length) {
    // (sessão 22) de longe a copa é "redonda": a luz usa a direção do centro para fora (normal suave), em vez das
    // facetas duras do icosaedro (que pareciam pedras). Mesmo número de triângulos.
    // (sessão 23) nível de detalhe por distância: na Média para cima, as copas até 30 de distância do mapa (as que aparecem
    // grandes na tela) usam o icosaedro subdividido (80 faces, silhueta redonda); as de mais longe e as da Baixa ficam com
    // 20 faces (giradas em todos os eixos). Assim a silhueta sextavada some sem multiplicar os triângulos da mata inteira.
    const redonda = (det) => {
      const geo = new THREE.IcosahedronGeometry(0.42, det);
      const P = geo.attributes.position, nrm = [];
      for (let i = 0; i < P.count; i++) { const l = Math.hypot(P.getX(i), P.getY(i), P.getZ(i)); nrm.push(P.getX(i) / l, P.getY(i) / l, P.getZ(i) / l); }
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
      return geo;
    };
    const comLod = q.floresta >= 0.65;
    const perto = comLod ? lista.filter(a => (a.fora || 0) < 30) : [], longe = comLod ? lista.filter(a => !((a.fora || 0) < 30)) : lista;
    const mat = material3d('copaMataLonge', () => new THREE.MeshStandardMaterial({ roughness: 0.95 }));
    for (const [sub, det] of [[perto, 1], [longe, 0]]) {
      if (!sub.length) continue;
      const copas = copasInstanciadas3d(sub, redonda(det), false);
      copas.material = mat;
      g.add(copas);
    }
    g3.infoFloresta = Object.assign(g3.infoFloresta || {}, { longeRedondas: perto.length });
  }
  g3.mataLonge = g;
  g3.cena.add(g);
  g3.infoFloresta = Object.assign(g3.infoFloresta || {}, { longe: lista.length });
}

// (b) Mata no mapa jogável, onde não tem obra nem rua. Refeita quando muda a qualidade, a área comprada ou o mapa.
function montarMataPerto3d() {
  const q = qualidade3d();
  const chave = g3.qualidade + '|' + JSON.stringify(estado.areas || {}) + '|' + g3.versaoMapa;
  if (g3.mataPertoChave === chave) return;
  g3.mataPertoChave = chave;
  apagarGrupo3d(g3.mataPerto);
  const lista = [];
  for (const t of estado.tiles) {
    if (t.tipo !== 'suburbio' || t.obra) continue;
    const fechada = !areaLiberada(t);
    if (!fechada && !ehAreaNova(t.x, t.y)) continue;      // subúrbio antigo já comprado: gramado com as árvores de sempre
    const sem = t.x * 41 + t.y * 23;
    // manchas de mata e clareiras (comprada = mais rala)
    const mancha = Math.sin(t.x * 0.37 + 0.5) + Math.cos(t.y * 0.31 + 1.2) + Math.sin((t.x + t.y) * 0.21);
    const limite = fechada ? -0.9 : 0.2;
    let n = 0;
    if (mancha > limite) n = 1 + Math.floor(rnd(sem, 2) * (1 + 2 * q.floresta));
    else if (rnd(sem, 1) < 0.15) n = 1;
    for (let k = 0; k < n; k++) {
      const fx = 0.15 + rnd(sem, k + 3) * 0.7, fz = 0.15 + rnd(sem, k + 9) * 0.7;
      lista.push({ x: t.x + fx, y: 0, z: t.y + fz, s: 0.8 + rnd(sem, k + 15) * 0.6, sem: sem + k });
    }
  }
  const g = new THREE.Group();
  const leve = !q.pos;   // Baixa (celular): sem tronco e sem sombra (a copa redondinha fica: é o que mais aparece)
  if (lista.length) {
    g.add(copasInstanciadas3d(lista, new THREE.IcosahedronGeometry(0.26, 1), !leve));
    if (!leve) {
      const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3();
      const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.045, 0.3, 5).translate(0, 0.15, 0), matCor('#5b3b22'), lista.length);
      lista.forEach((a, i) => tronco.setMatrixAt(i, m4.compose(v.set(a.x, a.y, a.z), qt, e.set(a.s, a.s, a.s))));
      tronco.frustumCulled = false;
      tronco.castShadow = true;
      g.add(tronco);
    }
  }
  g3.mataPerto = g;
  g3.cena.add(g);
  g3.infoFloresta = Object.assign(g3.infoFloresta || {}, { perto: lista.length });
}
