// ============================================================
// PRÉDIOS DO SUBÚRBIO DA ZONA NORTE (dez/2026): escola municipal, CIEP, quartel de bombeiros e o comércio de rua.
// Só desenho: nada aqui mexe na simulação, na economia ou nos saves. Chamado por servico3d/loja3d (modelos3d.js).
// Rascunho das formas: DeepSeek; revisão e correções: Claude. Referências em referencias/CATALOGO.md.
// ============================================================

function escolaMunicipal3d(g, t, o) {
  // 3 tipos: a escola antiga (1/3), o bloco comprido com cobogó e o bloco com quadra coberta
  const sorteio = rnd(o.var, 601);
  if (sorteio < 0.34 && t.area !== 'favela') return escolaAntiga3d(g, t, o);
  const varianteA = sorteio < 0.62;
  const cAzul = matCor('#2f6db5');
  const cBranco = matCor('#f2f0ea');
  const cPatio = matCor('#b9b4a8');
  const cPoste = matCor('#dcdcdc');
  const cLinha = matCor('#ffffff');

  // Pátio cimentado cobrindo o lote
  g.add(pos(bloco(0.94, 0.008, 0.94, cPatio), 0, 0, -0.01));

  // Muro frontal: metade azul, metade branca, com vão central
  for (const lado of [-1, 1]) {
    const x = lado * 0.295;
    g.add(pos(bloco(0.39, 0.065, 0.02, cAzul), x, 0, 0.46));
    g.add(pos(bloco(0.39, 0.065, 0.02, cBranco), x, 0.065, 0.46));
  }
  // Portão de grade azul no vão de 0.2
  const grade = matGrade3d('#2f6db5');
  g.add(pos(planoRep3d(0.196, 0.126, grade, 0.12), 0, 0.063, 0.46));

  // Letreiro sobre a entrada
  const texto = (o.nome || 'Escola Municipal').toUpperCase();
  g.add(pos(placa3d(texto, '#ffffff', '#1e4f9c', 0.46), 0, 0.2, 0.475));
  for (const lado of [-1, 1]) {
    g.add(pos(bloco(0.014, 0.07, 0.014, cAzul), lado * 0.19, 0.10, 0.462));
  }

  // Mastro e bandeira do Brasil no pátio
  g.add(pos(cilindro3d(0.008, 0.28, cPoste, 8), 0.33, 0.006, 0.32));
  g.add(pos(bloco(0.09, 0.06, 0.008, matCor('#1e8a3c')), 0.375, 0.22, 0.32));
  const losango = bloco(0.038, 0.038, 0.009, matCor('#f5d020'));
  losango.rotation.z = Math.PI / 4;
  g.add(pos(losango, 0.375 + 0.0134, 0.25 - 0.0134, 0.331));
  const disco = cilindro3d(0.011, 0.008, matCor('#1e4f9c'), 12);
  disco.rotation.x = Math.PI / 2;
  g.add(pos(disco, 0.375, 0.25, 0.337));

  // Árvore no canto do pátio
  const arv = arvore3d(Math.floor(rnd(o.var, 602) * 9000) + 100, 0.45 + rnd(o.var, 603) * 0.12);
  g.add(pos(arv, -0.36, 0.006, 0.31));

  // Amarelinha no pátio
  const cxAm = 0.16;
  for (let s = 0; s < 3; s++) {
    const cz = 0.13 + s * 0.07;
    g.add(pos(bloco(0.06, 0.008, 0.008, cLinha), cxAm, 0.004, cz - 0.026));
    g.add(pos(bloco(0.06, 0.008, 0.008, cLinha), cxAm, 0.004, cz + 0.026));
    g.add(pos(bloco(0.008, 0.008, 0.044, cLinha), cxAm - 0.026, 0.004, cz));
    g.add(pos(bloco(0.008, 0.008, 0.044, cLinha), cxAm + 0.026, 0.004, cz));
  }

  if (varianteA) {
    // VARIANTE A: bloco comprido de 2 andares
    const cCon = matCor('#b5b0a4');
    // Andar de baixo azul-claro
    g.add(pos(bloco(0.92, 0.30, 0.46, matCor('#a9c8e0')), 0, 0, -0.24));
    // Janelas em fita
    g.add(pos(bloco(0.80, 0.12, 0.012, matTex('vidro', '#5b86b0')), 0, 0.09, -0.006));
    // Andar de cima recuado (corredor)
    g.add(pos(bloco(0.92, 0.30, 0.40, matCor('#e9e6dd')), 0, 0.30, -0.26));
    // Laje do corredor
    g.add(pos(bloco(0.92, 0.02, 0.06, cCon), 0, 0.295, -0.035));
    // Faixa de cobogó
    g.add(pos(bloco(0.92, 0.18, 0.016, matTex('cobogo', '#d8c9a8')), 0, 0.34, -0.050));
    // Pilares de concreto à vista
    for (let i = 0; i < 6; i++) {
      const x = -0.45 + i * 0.18;
      g.add(pos(bloco(0.03, 0.60, 0.022, cCon), x, 0, 0.002));
    }
    // Vigas em cada piso
    g.add(pos(bloco(0.92, 0.03, 0.03, cCon), 0, 0.285, 0.003));
    g.add(pos(bloco(0.92, 0.03, 0.03, cCon), 0, 0.57, 0.003));
    // Telhado de 2 águas com cumeeira ao longo de x
    const tel = telhado3d(0.50, 0.96, 0.14, matTelha3d(Math.floor(rnd(o.var, 604) * 8000) + 100));
    tel.rotation.y = Math.PI / 2;
    g.add(pos(tel, 0, 0.598, -0.23));
  } else {
    // VARIANTE B: bloco em L com quadra coberta
    // Bloco de 2 andares à esquerda
    g.add(pos(bloco(0.42, 0.60, 0.46, matCor('#f0ede4')), -0.26, 0, -0.24));
    // Faixas azuis nos pisos
    for (const y of [0.0, 0.30, 0.57]) {
      g.add(pos(bloco(0.42, 0.03, 0.012, cAzul), -0.26, y, -0.006));
    }
    // Janelas azuis
    const vidroB = matTex('vidro', '#3f6ea8');
    for (const y0 of [0.09, 0.39]) {
      for (const x of [-0.39, -0.26, -0.13]) {
        g.add(pos(bloco(0.075, 0.13, 0.010, vidroB), x, y0, -0.006));
      }
    }

    // Chão verde da quadra
    g.add(pos(bloco(0.50, 0.008, 0.42, matCor('#3f8a5a')), 0.22, 0.006, -0.19));
    // Linhas brancas
    for (const x of [0.08, 0.36]) {
      g.add(pos(bloco(0.008, 0.008, 0.32, cLinha), x, 0.012, -0.20));
    }
    for (const z of [-0.36, -0.04]) {
      g.add(pos(bloco(0.288, 0.008, 0.008, cLinha), 0.22, 0.013, z));
    }
    g.add(pos(bloco(0.288, 0.008, 0.008, cLinha), 0.22, 0.014, -0.20));

    // 4 pilares azuis altos
    for (const x of [0.02, 0.44]) {
      for (const z of [-0.37, -0.01]) {
        g.add(pos(bloco(0.03, 0.38, 0.03, cAzul), x, 0.01, z));
      }
    }
    // Telhado metálico em 2 águas
    g.add(pos(telhado3d(0.49, 0.44, 0.09, matTex('metal', '#c9cdd1')), 0.235, 0.388, -0.19));

    // Baliza branca
    g.add(pos(cilindro3d(0.009, 0.13, matCor('#ffffff'), 8), 0.22, 0.014, -0.385));
    g.add(pos(bloco(0.07, 0.05, 0.008, matCor('#ffffff')), 0.22, 0.105, -0.373));
    g.add(pos(bloco(0.03, 0.008, 0.02, matCor('#e07a2f')), 0.22, 0.10, -0.358));

    // Mural colorido na empena lateral (virada para a quadra)
    const mural = [
      [0.340, -0.390, 0.100, 0.120, '#e63946'],
      [0.468, -0.390, 0.100, 0.090, '#ffd166'],
      [0.350, -0.270, 0.090, 0.200, '#2a9d8f'],
      [0.500, -0.170, 0.120, 0.080, '#9b5de5'],
      [0.350, -0.150, 0.070, 0.140, '#f4a261'],
      [0.400, -0.080, 0.040, 0.140, '#4d7cfe']
    ];
    for (const m of mural) {
      g.add(pos(bloco(0.008, m[3], m[2], matCor(m[4])), -0.047, m[0], m[1]));
    }
  }
}

// Escola municipal dos anos 1920–30 (fotos reais: E.M. Tiradentes e E.M. Barão de Macaúbas): corpo simétrico creme, cunhais
// de tijolo, janelas altas em arco, platibanda com frontão, muro baixo com gradil de ferro.
function escolaAntiga3d(g, t, o) {
  const creme = matCor('#ecdfbf'), branco = matCor('#f6f1e4'), ocre = matCor('#bf7a45'), pedra = matCor('#a39b8b'), vidro = matCor('#54707f'), ferro = '#24463a';
  const add = (m, x, y, z) => { g.add(pos(m, x, y, z)); return m; };
  const H = 0.66, zF = 0.03;                                        // altura do corpo e parede da frente
  add(bloco(0.94, 0.008, 0.94, matCor('#b9b4a8')), 0, 0, -0.01);    // pátio cimentado
  add(bloco(0.92, H, 0.48, creme), 0, 0, zF - 0.24);
  add(bloco(0.30, H + 0.03, 0.06, creme), 0, 0, zF + 0.026);        // corpo central, um pouco para fora
  add(bloco(0.94, 0.05, 0.50, pedra), 0, 0, zF - 0.24);
  // janela alta com verga em arco (a mesma na frente, nos lados e no fundo)
  const janela = (x, y, z, giro) => {
    const j = new THREE.Group();
    const arco = (r, prof, mat, zz) => { const a = cilindro3d(r, prof, mat, 14); a.rotation.x = Math.PI / 2; j.add(pos(a, 0, 0.13, zz)); };
    j.add(pos(bloco(0.092, 0.13, 0.014, branco), 0, 0, 0)); arco(0.046, 0.014, branco, -0.007);
    j.add(pos(bloco(0.066, 0.12, 0.014, vidro), 0, 0.01, 0.006)); arco(0.033, 0.014, vidro, -0.001);
    j.add(pos(bloco(0.008, 0.15, 0.008, branco), 0, 0.01, 0.013)); j.add(pos(bloco(0.066, 0.008, 0.008, branco), 0, 0.085, 0.013));
    j.add(pos(bloco(0.11, 0.012, 0.028, branco), 0, -0.012, 0.004));   // peitoril
    j.rotation.y = giro || 0;
    add(j, x, y, z);
  };
  for (const y of [0.1, 0.41]) {
    for (const x of [-0.37, -0.235, 0.235, 0.37]) janela(x, y, zF + 0.004);
    for (const z of [-0.36, -0.21, -0.06]) { janela(0.462, y, z, Math.PI / 2); janela(-0.462, y, z, -Math.PI / 2); }
  }
  for (const x of [-0.08, 0.08]) janela(x, 0.41, zF + 0.06);
  // cunhais: tijolos alternados nos cantos e no corpo central
  for (let k = 0; k < 10; k++) {
    const l = k % 2 ? 0.05 : 0.034, y = 0.055 + k * 0.06;
    for (const s of [-1, 1]) {
      add(bloco(l, 0.05, l, ocre), s * (0.466 - l / 2), y, zF + 0.006 - l / 2);
      add(bloco(l * 0.8, 0.05, 0.014, ocre), s * (0.152 - l * 0.4), y, zF + 0.056);
    }
  }
  add(bloco(0.89, 0.006, 0.43, matTex('laje', '#c4bcae')), 0, H + 0.028, zF - 0.24);
  // cornijas, platibanda e frontão com o ano
  add(bloco(0.96, 0.022, 0.52, branco), 0, 0.335, zF - 0.24);
  add(bloco(0.97, 0.03, 0.53, branco), 0, H, zF - 0.24);
  for (const [w, d, x, z] of [[0.95, 0.03, 0, zF], [0.95, 0.03, 0, zF - 0.48], [0.03, 0.46, 0.46, zF - 0.24], [0.03, 0.46, -0.46, zF - 0.24]]) add(bloco(w, 0.06, d, creme), x, H + 0.03, z);
  for (const x of [-0.46, -0.31, -0.16, 0.16, 0.31, 0.46]) add(bloco(0.034, 0.08, 0.036, branco), x, H + 0.03, zF);
  const forma = new THREE.Shape(); forma.moveTo(-0.16, 0); forma.lineTo(-0.16, 0.05); forma.quadraticCurveTo(-0.1, 0.06, -0.08, 0.1); forma.quadraticCurveTo(0, 0.17, 0.08, 0.1); forma.quadraticCurveTo(0.1, 0.06, 0.16, 0.05); forma.lineTo(0.16, 0);
  add(new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.03, bevelEnabled: false, curveSegments: 6 }), creme), 0, H + 0.03, zF + 0.03);
  const ano = placa3d(String(1922 + Math.floor(rnd(o.var, 606) * 16)), '#ecdfbf', '#7a4a2a', 0.16); add(ano, 0, H + 0.095, zF + 0.066);
  // porta em arco, degraus e o nome da escola entre os andares
  add(bloco(0.12, 0.17, 0.014, branco), 0, 0.03, zF + 0.058);
  const arcoP = cilindro3d(0.06, 0.014, branco, 16); arcoP.rotation.x = Math.PI / 2; add(arcoP, 0, 0.2, zF + 0.051);
  add(bloco(0.09, 0.19, 0.014, matCor('#5a3a22')), 0, 0.03, zF + 0.064);
  for (let k = 0; k < 3; k++) add(bloco(0.2 - k * 0.02, 0.012 + k * 0.012, 0.09 - k * 0.025, pedra), 0, 0.004, zF + 0.1 - k * 0.0125);
  const nome = placa3d((o.nome || 'Escola Municipal').toUpperCase(), '#1e4f9c', '#ffffff', 0.4); nome.scale.y = 0.62;
  add(nome, 0, 0.312, zF + 0.075);
  // muro baixo com pilares e gradil de ferro
  for (const s of [-1, 1]) {
    add(bloco(0.38, 0.04, 0.022, creme), s * 0.28, 0, 0.455);
    add(planoRep3d(0.38, 0.09, matGrade3d(ferro), 0.12), s * 0.28, 0.085, 0.455);
    for (const x of [0.09, 0.28, 0.47]) { add(bloco(0.032, 0.14, 0.032, creme), s * x, 0, 0.455); add(bloco(0.042, 0.014, 0.042, ocre), s * x, 0.14, 0.455); }
    add(arvore3d(Math.floor(rnd(o.var, 607 + s) * 9000) + 100, 0.36), s * 0.33, 0.006, 0.28);
  }
  add(cilindro3d(0.007, 0.34, matCor('#dcdcdc'), 6), 0.15, 0.006, 0.36);
  add(bloco(0.08, 0.052, 0.008, matCor('#1e8a3c')), 0.194, 0.285, 0.36);
  const los = bloco(0.032, 0.032, 0.012, matCor('#f5d020')); los.rotation.z = Math.PI / 4; add(los, 0.205, 0.289, 0.36);
}

function ciepFrameGeo(){
  var W=0.118, H=0.268, hw=0.09, hh=0.185, r=0.034;
  var s = new THREE.Shape();
  s.moveTo(-W/2,-H/2);
  s.lineTo(W/2,-H/2);
  s.lineTo(W/2,H/2);
  s.lineTo(-W/2,H/2);
  s.closePath();

  var hole = new THREE.Path();
  var x0=-hw/2, y0=-hh/2, x1=hw/2, y1=hh/2;
  hole.moveTo(x0+r, y0);
  hole.lineTo(x1-r, y0);
  hole.absarc(x1-r, y0+r, r, -Math.PI/2, 0, false);
  hole.lineTo(x1, y1-r);
  hole.absarc(x1-r, y1-r, r, 0, Math.PI/2, false);
  hole.lineTo(x0+r, y1);
  hole.absarc(x0+r, y1-r, r, Math.PI/2, Math.PI, false);
  hole.lineTo(x0, y0+r);
  hole.absarc(x0+r, y0+r, r, Math.PI, 3*Math.PI/2, false);

  var pts = hole.getPoints(6).reverse();
  var h2 = new THREE.Path(pts);
  s.holes.push(h2);

  return new THREE.ExtrudeGeometry(s, {depth:0.02, bevelEnabled:false, curveSegments:6});
}

function ciep3d(g, t, o){
  var matConc = matCor('#cbc5b6');
  var matConcClaro = matCor('#d6d0c1');
  var matEscuro = matCor('#3a4650');
  var matVidro = matTex('vidro', '#86aec6');

  // Laje do térreo / piso superior
  g.add(pos(bloco(0.97, 0.022, 0.44, matConc), 0, 0.28, -0.20));

  // Núcleo recuado escuro
  g.add(pos(bloco(0.94, 0.60, 0.30, matEscuro), 0, 0.30, -0.20));

  // Paredes laterais cegas em concreto
  g.add(pos(bloco(0.03, 0.60, 0.40, matConc), -0.465, 0.30, -0.20));
  g.add(pos(bloco(0.03, 0.60, 0.40, matConc),  0.465, 0.30, -0.20));

  // Faixa entre os dois andares superiores
  g.add(pos(bloco(0.96, 0.022, 0.44, matConc), 0, 0.59, -0.20));

  // Laje de cobertura saliente
  g.add(pos(bloco(0.98, 0.038, 0.44, matConc), 0, 0.898, -0.20));

  g.add(pos(bloco(0.93, 0.006, 0.39, matTex('laje', '#c4bcae')), 0, 0.934, -0.20));
  // Caixa retangular no topo
  g.add(pos(bloco(0.30, 0.10, 0.16, matConc), 0.10, 0.932, -0.22));

  // Térreo aberto: parede funda escura
  g.add(pos(bloco(0.90, 0.27, 0.04, matEscuro), 0, 0.002, -0.385));

  // Pilares em V (2 blocos inclinados), a cada 0.24
  function pilarV(px, pz){
    var e = bloco(0.036, 0.29, 0.06, matConcClaro);
    e.rotation.z = 0.20;
    pos(e, px - 0.022, 0.005, pz);
    g.add(e);

    var d = bloco(0.036, 0.29, 0.06, matConcClaro);
    d.rotation.z = -0.20;
    pos(d, px + 0.022, 0.005, pz);
    g.add(d);
  }
  var xs = [-0.36, -0.12, 0.12, 0.36];
  for(var i=0; i<4; i++){
    pilarV(xs[i], -0.03); // fileira da frente
    pilarV(xs[i], -0.34); // fileira de trás
  }

  // Faixas de vidro atrás das molduras (frente e fundo)
  var yv = [0.345, 0.655];
  for(var f=0; f<2; f++){
    g.add(pos(bloco(0.93, 0.21, 0.008, matVidro), 0, yv[f], -0.038));
    g.add(pos(bloco(0.93, 0.21, 0.008, matVidro), 0, yv[f], -0.362));
  }

  // Molduras dos 8 vãos por andar, frente e fundo, geometria partilhada
  var geoFrame = ciepFrameGeo();
  var ys = [0.452, 0.76];
  var pitch = 0.118;
  var x0 = -0.413;
  for(var a=0; a<2; a++){
    for(var j=0; j<8; j++){
      var bx = x0 + j*pitch;

      var mf = new THREE.Mesh(geoFrame, matConc);
      pos(mf, bx, ys[a], -0.01);
      g.add(mf);

      var mb = new THREE.Mesh(geoFrame, matConc);
      mb.rotation.y = Math.PI;
      pos(mb, bx, ys[a], -0.39);
      g.add(mb);
    }
  }

  // Letreiro CIEP + nome
  var nome = (o && o.nome) ? String(o.nome) : '';
  var txt = nome || 'CIEP';   // o nome já vem com 'CIEP' na frente
  g.add(pos(placa3d(txt, '#d8d4c8', '#1e4f9c', 0.28), 0, 0.24, 0.035));

  // Caminho/rampa central
  g.add(pos(bloco(0.10, 0.008, 0.43, matCor('#cfc9ba')), 0, 0.002, 0.255));

  // Quadra à esquerda, pintada com linhas
  g.add(pos(bloco(0.26, 0.006, 0.20, matCor('#b5563f')), -0.28, 0.002, 0.30));
  var matLinha = matCor('#f2efe4');
  // linhas horizontais (mais altas)
  g.add(pos(bloco(0.26, 0.008, 0.008, matLinha), -0.28, 0.006, 0.204));
  g.add(pos(bloco(0.26, 0.008, 0.008, matLinha), -0.28, 0.006, 0.396));
  // linhas verticais
  g.add(pos(bloco(0.008, 0.006, 0.20, matLinha), -0.406, 0.006, 0.30));
  g.add(pos(bloco(0.008, 0.006, 0.20, matLinha), -0.154, 0.006, 0.30));
  g.add(pos(bloco(0.008, 0.006, 0.20, matLinha), -0.28, 0.006, 0.30));

  // Biblioteca octogonal à direita
  var bib = cilindro3d(0.15, 0.16, matConc, 8);
  g.add(pos(bib, 0.28, 0.002, 0.27));

  // Telhado cónico octogonal baixo
  var geoCone = new THREE.ConeGeometry(0.18, 0.07, 8);
  var cone = new THREE.Mesh(geoCone, matConc);
  g.add(pos(cone, 0.28, 0.193, 0.27));
}

function caminhaoBombeiro3d(){
  const g = new THREE.Group();
  const verm = matCor('#c21f1f');
  const preto = matCor('#1b1b1b');
  const cinza = matCor('#9aa0a6');
  const vidro = matCor('#2b3138');
  const faixa = matCor('#f0e2b0');
  const giro = matCor('#ff2a2a');

  // carroceria e cabine
  g.add(pos(bloco(0.20, 0.085, 0.11, verm), -0.05, 0.03, 0));
  g.add(pos(bloco(0.10, 0.08, 0.10, verm), 0.10, 0.03, 0));

  // para-brisa e janelas laterais
  g.add(pos(bloco(0.008, 0.038, 0.08, vidro), 0.151, 0.062, 0));
  g.add(pos(bloco(0.045, 0.03, 0.008, vidro), 0.105, 0.065, 0.052));
  g.add(pos(bloco(0.045, 0.03, 0.008, vidro), 0.105, 0.065, -0.052));

  // faixa lateral clara
  g.add(pos(bloco(0.19, 0.02, 0.008, faixa), -0.05, 0.08, 0.057));
  g.add(pos(bloco(0.19, 0.02, 0.008, faixa), -0.05, 0.08, -0.057));

  // giroflex vermelho
  g.add(pos(bloco(0.028, 0.012, 0.045, giro), 0.10, 0.109, 0));

  // escada cinza no teto
  g.add(pos(bloco(0.18, 0.008, 0.008, cinza), -0.06, 0.114, 0.02));
  g.add(pos(bloco(0.18, 0.008, 0.008, cinza), -0.06, 0.114, -0.02));
  for(let i = 0; i < 6; i++){
    g.add(pos(bloco(0.008, 0.008, 0.046, cinza), -0.135 + i * 0.03, 0.114, 0));
  }

  // para-choque
  g.add(pos(bloco(0.008, 0.02, 0.10, cinza), 0.153, 0.03, 0));

  // 6 rodas pretas (3 eixos)
  const roda = (x, zc) => {
    const w = cilindro3d(0.023, 0.02, preto, 12);
    w.rotation.x = Math.PI / 2;
    pos(w, x, 0.023, zc - 0.01);
    g.add(w);
  };
  [0.10, -0.045, -0.105].forEach(x => {
    roda(x, 0.046);
    roda(x, -0.046);
  });

  return g;
}

function quartelBombeiros3d(g, t, o){
  const verm = matCor('#a3231d');
  const branco = matCor('#f2efe6');
  const escuro = matCor('#2a2522');
  const aco = matCor('#a11c1c');
  const faixaClara = matCor('#e8e2d0');
  const amarelo = matCor('#e8b520');
  const concreto = matCor('#9a958c');
  const vidro = matCor('#3a4a55');
  const ferro = matCor('#3d3d3d');
  const ouro = matCor('#d4a62a');
  const luz = matCor('#ff2a2a');

  const add = (m) => { g.add(m); };

  // bloco principal vermelho: 0.62 x 0.50, 2 andares
  add(pos(bloco(0.62, 0.60, 0.50, verm), -0.14, 0, -0.20));

  // cantos brancos do bloco
  [[-0.45, 0.05], [0.17, 0.05], [-0.45, -0.45], [0.17, -0.45]].forEach(c => {
    add(pos(bloco(0.03, 0.60, 0.03, branco), c[0], 0, c[1]));
  });

  // friso branco entre andares
  add(pos(bloco(0.64, 0.022, 0.52, branco), -0.14, 0.278, -0.20));

  // vãos do térreo (garagem)
  const vaos = [-0.332, -0.14, 0.052];

  // vão 1 aberto: interior escuro
  add(pos(bloco(0.155, 0.238, 0.012, escuro), vaos[0], 0.012, 0.050));

  // vãos 2 e 3: portas de aço vermelhas com faixas claras
  [vaos[1], vaos[2]].forEach(xc => {
    add(pos(bloco(0.155, 0.238, 0.010, aco), xc, 0.012, 0.052));
    [0.045, 0.105, 0.165, 0.215].forEach(yb => {
      add(pos(bloco(0.145, 0.02, 0.008, faixaClara), xc, yb, 0.062));
    });
  });

  // vergas em arco baixo brancas sobre os vãos
  vaos.forEach(xc => {
    const H = 0.014, D = 0.014, z = 0.055, topo = 0.25;
    const segs = [
      { dx: -0.052, cy: topo + 0.009, th: 0.333, L: 0.056 },
      { dx: 0, cy: topo + 0.018, th: 0, L: 0.054 },
      { dx: 0.052, cy: topo + 0.009, th: -0.333, L: 0.056 }
    ];
    segs.forEach(s => {
      const m = bloco(s.L, H, D, branco);
      m.rotation.z = s.th;
      pos(m, xc + s.dx + Math.sin(s.th) * H / 2, s.cy - Math.cos(s.th) * H / 2, z);
      add(m);
    });
  });

  // janelas brancas de caixilho no andar de cima
  [-0.355, -0.215, -0.075, 0.065].forEach(xc => {
    add(pos(bloco(0.09, 0.13, 0.012, branco), xc, 0.34, 0.055));
    add(pos(bloco(0.066, 0.10, 0.008, vidro), xc, 0.355, 0.062));
    add(pos(bloco(0.012, 0.10, 0.008, branco), xc, 0.355, 0.067));
    add(pos(bloco(0.066, 0.012, 0.008, branco), xc, 0.399, 0.067));
  });

  // platibanda branca
  add(pos(bloco(0.65, 0.08, 0.53, branco), -0.14, 0.598, -0.20));

  add(pos(bloco(0.60, 0.006, 0.47, matTex('laje', '#c4bcae')), -0.14, 0.676, -0.205));   // laje de cima
  add(pos(caixaDaguaSorteada(k => rnd(o.var, k), 2100, 1.1), -0.3, 0.682, -0.32));

  // letreiro
  const letreiro = placa3d('CORPO DE BOMBEIROS', '#b3201f', '#ffffff', 0.56);
  letreiro.scale.y = 0.45;
  add(pos(letreiro, -0.14, 0.638, 0.070));

  // frontão branco que segura o emblema
  add(pos(bloco(0.17, 0.12, 0.03, branco), -0.14, 0.67, 0.045));
  // emblema redondo dourado
  const emb = cilindro3d(0.042, 0.012, ouro, 20);
  emb.rotation.x = Math.PI / 2;
  add(pos(emb, -0.14, 0.735, 0.062));
  const embMiolo = cilindro3d(0.026, 0.008, verm, 16);
  embMiolo.rotation.x = Math.PI / 2;
  add(pos(embMiolo, -0.14, 0.735, 0.070));

  // torre de treinamento 0.17 x 1.05 x 0.17
  add(pos(bloco(0.17, 1.05, 0.17, verm), 0.32, 0, -0.32));

  // cunhais brancos da torre
  [[0.235, -0.405], [0.405, -0.405], [0.235, -0.235], [0.405, -0.235]].forEach(c => {
    add(pos(bloco(0.03, 1.05, 0.03, branco), c[0], 0, c[1]));
  });

  // vãos escuros em cada andar (frente e lado direito)
  [0.08, 0.38, 0.68].forEach(yb => {
    add(pos(bloco(0.07, 0.16, 0.012, escuro), 0.32, yb, -0.232));
    add(pos(bloco(0.012, 0.16, 0.07, escuro), 0.408, yb, -0.32));
  });

  // guarda-corpo no topo
  const yg = 1.05;
  [-0.41, -0.23].forEach(z => {
    add(pos(bloco(0.192, 0.012, 0.012, ferro), 0.32, yg + 0.048, z));
    add(pos(bloco(0.192, 0.008, 0.008, ferro), 0.32, yg + 0.022, z));
  });
  [0.23, 0.41].forEach(x => {
    add(pos(bloco(0.012, 0.010, 0.192, ferro), x, yg + 0.049, -0.32));
    add(pos(bloco(0.008, 0.008, 0.192, ferro), x, yg + 0.021, -0.32));
  });
  [[0.23, -0.41], [0.41, -0.41], [0.23, -0.23], [0.41, -0.23]].forEach(c => {
    add(pos(bloco(0.014, 0.062, 0.014, ferro), c[0], yg, c[1]));
  });

  // mastro com antena e luz vermelha
  add(pos(cilindro3d(0.008, 0.28, ferro, 6), 0.385, 1.05, -0.385));
  add(pos(bloco(0.06, 0.008, 0.008, ferro), 0.385, 1.20, -0.385));
  add(pos(bloco(0.008, 0.008, 0.06, ferro), 0.385, 1.25, -0.385));
  add(pos(bloco(0.014, 0.014, 0.014, luz), 0.385, 1.33, -0.385));

  // pátio de concreto na frente (topo em y 0.006)
  add(pos(bloco(0.92, 0.006, 0.44, concreto), 0, 0, 0.27));

  // faixas amarelas de saída (topo em y 0.012)
  [-0.332, -0.14, 0.052].forEach(xc => {
    [-0.06, 0.06].forEach(dx => {
      add(pos(bloco(0.014, 0.005, 0.26, amarelo), xc + dx, 0.007, 0.21));
    });
  });
  add(pos(bloco(0.80, 0.005, 0.014, amarelo), -0.02, 0.007, 0.36));

  // caminhão saindo do vão aberto
  const tSai = caminhaoBombeiro3d();
  tSai.scale.setScalar(0.85);
  tSai.rotation.y = -Math.PI / 2;
  pos(tSai, vaos[0], 0.006, 0.06);
  g.add(tSai);

  // caminhão autobomba estacionado no pátio
  const tEst = caminhaoBombeiro3d();
  tEst.scale.setScalar(0.9);
  pos(tEst, -0.10, 0.006, 0.30);
  g.add(tEst);
}

function predioComercial3d(g,t,o,cor){
  const W=0.98, P=0.83, zC=-0.055, zF=0.36, H1=ANDAR3D*1.15;
  const add=(m,x,y,z)=>{ pos(m,x,y,z); g.add(m); return m; };

  // térreo: miolo e paredes laterais/fundo
  const reboco=matTex('muroSub',cor||'#d8c8b0');
  const baseMat=matCor('#cfc8ba');
  add(bloco(W-0.08,H1,0.68,baseMat),0,0,-0.115);   // acaba antes do interior da loja (z 0,225)
  add(bloco(0.02,H1,0.80,reboco),-0.48,0,-0.07);
  add(bloco(0.02,H1,0.80,reboco), 0.48,0,-0.07);
  add(bloco(W-0.08,H1,0.02,reboco),0,0,-0.456);

  // laje de cima: cimento encardido com caixa d'água, telhadinho de amianto ou casa de máquinas (como se vê do trem)
  const lajeMat=matTex('laje','#c4bcae');
  const tralha=(y,cheia)=>{
    if(cheia) add(topoDePredio3d(o.var+7,0.8,0.62),0,y,-0.1);
    const n=1+Math.floor(rnd(o.var,671)*2);
    for(let i=0;i<n;i++) add(caixaDaguaSorteada(k=>rnd(o.var+i*3,k),2100+i,1.05),-0.3+i*0.15,y,-0.33+0.1*rnd(o.var,672+i));
    if(!cheia && rnd(o.var,675)<0.55){   // área coberta de amianto nos fundos
      const w=0.34, x=0.24, z=-0.26;
      for(const [a,c] of [[-1,-1],[1,-1],[-1,1],[1,1]]) add(bloco(0.016,0.14+(c<0?0.03:0),0.016,matCor('#8a8378')),x+a*(w/2-0.02),y,z+c*0.13);
      const tel=bloco(w+0.04,0.01,0.34,matTex('amianto')); tel.rotation.x=0.1; add(tel,x,y+0.155,z);
    }
  };

  let forma=Math.floor(rnd(o.var,611)*6);
  if(t && t.area==='favela'){
    forma=(rnd(o.var,612)<0.5)?0:3;
  }

  if(forma===0){
    // loja térrea com platibanda art déco
    const roofY=H1+0.004;
    add(bloco(W-0.02,0.02,0.79,lajeMat),0,roofY,-0.06);

    const pal=['#c84a3a','#2f7f9a','#d18b2c','#7a4f9a'];
    const artMat=matCor(pal[Math.floor(rnd(o.var,613)*pal.length)]);
    const friso=matCor('#f2e6cf');
    const y0=H1+0.004;
    add(bloco(0.86,0.06,0.02,artMat),0,y0,0.33);
    add(bloco(0.60,0.06,0.02,artMat),0,y0+0.06,0.33);
    add(bloco(0.34,0.06,0.02,artMat),0,y0+0.12,0.33);
    add(bloco(0.70,0.014,0.012,friso),0,y0+0.02,0.350);
    add(bloco(0.48,0.014,0.012,friso),0,y0+0.08,0.350);

    tralha(roofY+0.02,false);
    return H1+0.19;
  }

  if(forma===1){
    // sobrado anos 40 com venezianas
    const H2=H1+ANDAR3D;
    const matF=matCor(cor||'#d8b890');
    add(caixa3d(W,ANDAR3D,P,matF,matCor('#d8cfc0')),0,H1,zC);

    const ven=matCor(rnd(o.var,621)<0.5?'#1f5a3a':'#2c4a6e');
    const mol=matCor('#f4f0e6');
    for(let i=0;i<3;i++){
      const x=-0.30+i*0.30;
      add(bloco(0.17,0.19,0.012,mol),x,H1+0.055,0.370);
      if(i===Math.floor(rnd(o.var,622)*3)){   // uma janela aberta: vidro no meio e as folhas para os lados
        add(bloco(0.125,0.15,0.008,matCor('#2b3b48')),x,H1+0.075,0.384);
        for(const l of [-1,1]) add(bloco(0.06,0.15,0.012,ven),x+l*0.115,H1+0.075,0.384);
      } else {
        for(const l of [-1,1]) add(bloco(0.058,0.15,0.008,ven),x+l*0.032,H1+0.075,0.384);
        for(let k=0;k<5;k++) add(bloco(0.118,0.006,0.006,matCor('#12261c')),x,H1+0.09+k*0.027,0.389);   // palhetas
      }
    }

    add(bloco(W,0.03,0.08,matCor('#f2ead8')),0,H2+0.004,0.34);
    add(bloco(W,0.06,0.02,matCor('#d8c8b0')),0,H2+0.034,0.33);
    const telhado=telhado4Aguas3d(W-0.04,P-0.22,0.14,matTelha3d(o.var));
    add(telhado,0,H2+0.004,-0.14);
    return H2+0.15;
  }

  if(forma===2){
    // predinho de 3 andares com marquise
    const matF=matFachada('predioTijolinho',cor||'#b86a4a',true,o.var);
    add(caixa3d(W,0.6,P,matF,lajeMat),0,H1,zC);

    // marquise grossa avançando 0.12
    add(bloco(W-0.04,0.04,0.12,matCor('#9e978a')),0,H1-0.04,0.424);

    const parMat=matCor('#d8d0c0');
    const slabMat=matCor('#c8c0b0');
    for(let f=0;f<2;f++){
      const ySlab=H1+ANDAR3D*f+0.004;
      add(bloco(W-0.06,0.02,0.07,slabMat),0,ySlab,0.40);
      add(bloco(W-0.10,0.07,0.02,parMat),0,ySlab+0.02,0.43);
    }

    const sub=new THREE.Group();
    pos(sub,0,H1,zC);
    arCondicionado3d(sub,Math.floor(rnd(o.var,631)*9999),W,P,0,1);
    g.add(sub);

    add(bloco(W-0.04,0.02,P-0.06,lajeMat),0,H1+0.604,zC);
    tralha(H1+0.624,true);
    return H1+0.63;
  }

  if(forma===3){
    // sobrado de laje com varanda de grade e 3º andar começado
    const H2=H1+ANDAR3D;
    const matF=matFachada('reboco',cor||'#d8b890',true,o.var);
    add(caixa3d(W,ANDAR3D,P,matF,lajeMat),0,H1,zC);

    // varanda corrida
    add(bloco(W-0.06,0.02,0.08,matCor('#c8c0b0')),0,H1+0.004,0.405);
    const grade=planoRep3d(W-0.08,0.14,matGrade3d('#2a2a2a'),0.12);
    add(grade,0,H1+0.094,0.44);

    // varal e roupas
    add(bloco(0.70,0.01,0.01,matCor('#555555')),0,H1+0.24,0.43);
    const roupas=['#d94f3a','#2f7f9a','#e0a42a'];
    for(let i=0;i<3;i++){
      const corR=roupas[Math.floor(rnd(o.var,641+i)*roupas.length)];
      add(bloco(0.05,0.08,0.01,matCor(corR)),-0.22+i*0.20,H1+0.16,0.43);
    }

    // 3º andar em tijolo aparente
    const tij=matTex('tijoloCego');
    const tijolinho=(w,h,d)=>{ const m=bloco(w,h,d,tij), uv=m.geometry.attributes.uv; for(let f=0;f<6;f++) for(let k=0;k<4;k++) uv.setXY(f*4+k,uv.getX(f*4+k)*(f<2?d:w)/0.3,uv.getY(f*4+k)*h/0.3); return m; };
    add(tijolinho(W-0.14,0.16,0.03),0,H2+0.004,-0.455);
    add(tijolinho(0.03,0.16,P-0.14),-0.46,H2+0.004,zC);
    add(tijolinho(0.03,0.16,P-0.14), 0.46,H2+0.004,zC);
    add(tijolinho(W-0.10,0.08,0.03),0,H2+0.004,0.34);

    // ferros de espera
    const ferro=matCor('#555555');
    const xs=[-0.44,0,0.44];
    for(let i=0;i<3;i++){
      add(bloco(0.01,0.10,0.01,ferro),xs[i],H2+0.164,-0.455);
    }
    add(bloco(0.01,0.10,0.01,ferro),-0.44,H2+0.084,0.34);
    add(bloco(0.01,0.10,0.01,ferro), 0.44,H2+0.084,0.34);

    tralha(H2+0.002,false);
    return H2+0.27;
  }

  if(forma===4){
    // prédio de 4 andares em pastilha com cobogó
    const pastel=cor||'#d8c8b0';
    const matF=matFachada('predioReboco',pastel,true,o.var);
    add(caixa3d(W,0.9,P,matF,lajeMat),0,H1,zC);

    const escuro=matCor('#8a6a4a');
    const xs=[-0.36,-0.14,0.08];
    for(let i=0;i<3;i++){
      add(bloco(0.035,0.9,0.012,escuro),xs[i],H1,0.370);
    }
    const cob=caixaRep3d(0.18,0.9,0.012,matTex('cobogo','#c8b8a0'),0.12);
    add(cob,0.32,H1,0.370);

    add(bloco(W-0.04,0.03,P-0.06,lajeMat),0,H1+0.904,zC);
    add(bloco(W,0.06,0.02,matCor('#c8b8a0')),0,H1+0.934,0.33);
    tralha(H1+0.934,true);
    return H1+1.0;
  }

  if(forma===5){
    // galeria comercial com fachada de vidro e brises
    const H2=H1+ANDAR3D;
    const matF=matFachada('predio',cor||'#c8b8a0',true,o.var);
    add(caixa3d(W,ANDAR3D,P,matF,lajeMat),0,H1,zC);

    add(bloco(W-0.08,0.24,0.02,matTex('vidro','#7aa8c0')),0,H1+0.03,0.374);

    const brises=['#d94f3a','#2f7f9a','#e0a42a','#7a4fa0','#3a9a6a'];
    for(let i=0;i<5;i++){
      const x=-0.36+i*0.18;
      const corB=brises[Math.floor(rnd(o.var,651+i)*brises.length)];
      add(bloco(0.025,0.28,0.02,matCor(corB)),x,H1+0.01,0.398);
    }

    const placa=placa3d('GALERIA','#e8b33a','#1a1a1a',0.72);
    add(placa,0,H2+0.10,0.40);
    tralha(H2+0.002,false);
    return H2+0.20;
  }

  return H1;
}

function frenteDaLoja3d(g, t, o, fechada) {
  const tipo = (o.tipo || 'padrao').toString().toLowerCase();

  // materiais base variados
  const r1 = rnd(o.var, 1);
  const listaPilar = ['#c9b79c', '#b8a58a', '#d2c2a8', '#9c8f7d'];
  const mPilar = matCor(listaPilar[Math.floor(r1 * listaPilar.length) % listaPilar.length]);

  let mFundo = matCor('#33261c');
  let mPiso = matCor('#4a3b2c');
  if (tipo.indexOf('farmac') >= 0) { mFundo = matCor('#eef2f0'); mPiso = matCor('#e0e4e2'); }
  else if (tipo.indexOf('ougue') >= 0) { mFundo = matCor('#eef3f0'); mPiso = matCor('#d8dedc'); }
  else if (tipo.indexOf('celular') >= 0) { mFundo = matCor('#1d4f9a'); mPiso = matCor('#203040'); }
  else if (tipo.indexOf('roupa') >= 0) { mFundo = matCor('#e6e0d6'); mPiso = matCor('#d8cfc2'); }
  else if (tipo.indexOf('sal') >= 0) { mFundo = matCor('#e8e4dc'); mPiso = matCor('#d8ccc0'); }

  const add = (m, x, y, z) => { pos(m, x, y, z); g.add(m); return m; };
  const cx = (x, y, z, w, h, d, m) => add(bloco(w, h, d, m), x, y, z);
  const cil = (x, y, z, r, h, m, l) => add(cilindro3d(r, h, m, l || 10), x, y, z);

  // interior recuado
  cx(0, 0, 0.30, 0.78, 0.01, 0.12, mPiso);            // piso
  // parede do fundo: de noite fica acesa (loja aberta), na cor do ramo
  const corF = '#' + mFundo.color.getHexString();
  if (!fechada) mFundo = material3d('fundo_loja_' + corF, () => {
    const m = new THREE.MeshStandardMaterial({ color: corF, roughness: 0.9, emissive: new THREE.Color(corF === '#33261c' ? '#7a5426' : corF).multiplyScalar(0.45), emissiveIntensity: 0 });
    (g3.matNoite = g3.matNoite || []).push(m);
    return m;
  });
  cx(0, 0, 0.235, 0.78, 0.225, 0.02, mFundo);
  cx(0, 0.213, 0.296, 0.78, 0.012, 0.112, matCor('#2a2119')); // teto
  cx(-0.396, 0, 0.30, 0.012, 0.225, 0.115, mPilar);
  cx(0.396, 0, 0.30, 0.012, 0.225, 0.115, mPilar);

  // pilares, faixa do letreiro e caixa do rolo
  cx(-0.44, 0, 0.33, 0.10, 0.255, 0.06, mPilar);
  cx(0.44, 0, 0.33, 0.10, 0.255, 0.06, mPilar);
  cx(0, 0.255, 0.33, 0.98, 0.09, 0.06, matCor('#3a3d42')); // reserva y 0.255..0.345
  cx(0, 0.225, 0.345, 0.78, 0.03, 0.04, matCor('#8f9499')); // caixa do portão

  // portão fechado com pichação
  if (fechada) {
    cx(0, 0, 0.33, 0.78, 0.225, 0.02, matTex('metal', '#a0a4a8'));
    const coresPich = ['#e23b4e', '#2f7de1', '#f2c81e'];
    const ys = [0.05, 0.125, 0.075];
    for (let i = 0; i < 3; i++) {
      const gw = 0.13 + rnd(o.var, 30 + i) * 0.13;
      const gh = 0.012 + rnd(o.var, 40 + i) * 0.007;
      const x = -0.22 + i * 0.22 + (rnd(o.var, 60 + i) - 0.5) * 0.08;
      const s = cx(x, ys[i], 0.348, gw, gh, 0.008, matCor(coresPich[i]));
      s.rotation.z = (i % 2 ? -1 : 1) * (0.22 + rnd(o.var, 50 + i) * 0.28);
    }
  }

  if (!fechada) {
    if (tipo.indexOf('padaria') >= 0) {
      // balcão-vitrine com pães e bolos
      cx(-0.06, 0.01, 0.32, 0.50, 0.06, 0.07, matCor('#7a4a24'));
      cx(-0.06, 0.07, 0.32, 0.50, 0.01, 0.07, matCor('#d8c8a8'));
      const mPao = [matCor('#d99a3a'), matCor('#c97f2a'), matCor('#e0aa50')];
      for (let i = 0; i < 5; i++) {
        cx(-0.280 + i * 0.085, 0.08, 0.32, 0.045, 0.03, 0.04, mPao[i % 3]);
      }
      cx(0.12, 0.08, 0.32, 0.06, 0.05, 0.05, matCor('#f0d9a8'));
      cx(0.12, 0.13, 0.32, 0.05, 0.015, 0.045, matCor('#d43a2f'));
      cx(-0.06, 0.075, 0.352, 0.50, 0.055, 0.008, matTex('vidro', '#cfe8f0'));
      cx(-0.06, 0.135, 0.32, 0.50, 0.01, 0.07, matTex('vidro', '#cfe8f0'));
    }
    else if (tipo.indexOf('farmac') >= 0) {
      // prateleiras claras com caixinhas
      for (let r = 0; r < 3; r++) {
        const yy = 0.02 + r * 0.05;
        cx(0, yy, 0.27, 0.68, 0.01, 0.03, matCor('#d8dcd8'));
        const cols = [matCor('#2fa85a'), matCor('#2f6fd0'), matCor('#f2f2f2')];
        for (let i = 0; i < 6; i++) {
          cx(-0.30 + i * 0.12, yy + 0.01, 0.27, 0.055, 0.035, 0.022, cols[(i + r) % 3]);
        }
      }
      cx(0.15, 0.01, 0.32, 0.35, 0.08, 0.06, matCor('#eef2f0'));
      cx(0.15, 0.09, 0.32, 0.35, 0.008, 0.06, matCor('#cfe6ea'));
    }
    else if (tipo.indexOf('merc') >= 0 || tipo.indexOf('super') >= 0) {
      // prateleiras altas cheias
      const cols = [matCor('#e23b2e'), matCor('#f2c81e'), matCor('#2f7de1'), matCor('#2fa85a'), matCor('#f28c1a'), matCor('#ffffff')];
      for (let u = 0; u < 2; u++) {
        const ux = -0.16 + u * 0.32;
        for (let r = 0; r < 4; r++) {
          const yy = 0.02 + r * 0.045;
          cx(ux, yy, 0.27, 0.27, 0.008, 0.03, matCor('#b8b8b8'));
          for (let i = 0; i < 4; i++) {
            cx(ux - 0.09 + i * 0.06, yy + 0.01, 0.27, 0.045, 0.035, 0.022, cols[(i + r + u) % cols.length]);
          }
        }
      }
    }
    else if (tipo.indexOf('ougue') >= 0) {
      // carnes penduradas e balcão refrigerado
      cx(0, 0.19, 0.27, 0.60, 0.012, 0.022, matCor('#8a8f94'));
      const xsCarne = [-0.24, -0.10, 0.06, 0.20];
      for (let i = 0; i < 4; i++) {
        cx(xsCarne[i], 0.11, 0.27, 0.06, 0.075, 0.03, matCor(i % 2 ? '#c2322a' : '#b0201f'));
        cx(xsCarne[i], 0.175, 0.27, 0.05, 0.012, 0.032, matCor('#f0e8dc'));
      }
      cx(-0.02, 0.01, 0.315, 0.55, 0.08, 0.06, matCor('#e8ecec'));
      for (let i = 0; i < 4; i++) {
        cx(-0.20 + i * 0.12, 0.09, 0.315, 0.07, 0.04, 0.04, matCor('#b0201f'));
      }
      cx(-0.02, 0.085, 0.35, 0.55, 0.05, 0.008, matTex('vidro', '#cfe8f0'));
      cx(-0.02, 0.13, 0.315, 0.55, 0.01, 0.06, matTex('vidro', '#cfe8f0'));
    }
    else if (tipo.indexOf('roupa') >= 0) {
      // araras e roupas dobradas no interior
      const cols = [matCor('#e23b2e'), matCor('#f2c81e'), matCor('#2f7de1'), matCor('#2fa85a'), matCor('#d43a9a')];
      for (let s = 0; s < 2; s++) {
        const sx = -0.20 + s * 0.40;
        cx(sx, 0.03, 0.27, 0.28, 0.015, 0.05, matCor('#b8b8b8'));
        for (let i = 0; i < 4; i++) {
          cx(sx - 0.09 + i * 0.06, 0.045, 0.27, 0.045, 0.05, 0.03, cols[(i + s) % cols.length]);
        }
      }
    }
    else if (tipo.indexOf('celular') >= 0) {
      // grade de capinhas coloridas e balcão
      const cols = [matCor('#e23b2e'), matCor('#f2c81e'), matCor('#2fa85a'), matCor('#f28c1a'), matCor('#d43a9a'), matCor('#ffffff'), matCor('#2f7de1')];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          cx(-0.24 + c * 0.12, 0.03 + r * 0.065, 0.255, 0.045, 0.05, 0.012, cols[(c + r * 2) % cols.length]);
        }
      }
      cx(0.02, 0.01, 0.32, 0.50, 0.08, 0.06, matCor('#e8ecec'));
      cx(0.02, 0.09, 0.32, 0.50, 0.008, 0.06, matCor('#2f6fd0'));
      for (let i = 0; i < 4; i++) {
        cx(-0.16 + i * 0.11, 0.098, 0.32, 0.025, 0.008, 0.05, cols[i % cols.length]);
      }
    }
    else if (tipo.indexOf('horti') >= 0 || tipo.indexOf('fruti') >= 0) {
      cx(0, 0.01, 0.31, 0.45, 0.07, 0.06, matCor('#8a6a3a'));
      cx(0, 0.08, 0.31, 0.45, 0.008, 0.06, matCor('#c8a86a'));
    }
    else if (tipo.indexOf('sal') >= 0) {
      // espelhos claros e cadeiras
      cx(-0.16, 0.06, 0.254, 0.14, 0.13, 0.01, matCor('#d8eef8'));
      cx(0.14, 0.06, 0.254, 0.14, 0.13, 0.01, matCor('#d8eef8'));
      const xsC = [-0.16, 0.17];
      for (let i = 0; i < 2; i++) {
        cil(xsC[i], 0.01, 0.32, 0.012, 0.05, matCor('#6a6a6a'), 8);
        cx(xsC[i], 0.06, 0.32, 0.075, 0.025, 0.075, matCor('#b02020'));
        cx(xsC[i], 0.085, 0.295, 0.075, 0.07, 0.02, matCor('#1c1c1c'));
      }
    }
    else if (tipo.indexOf('birosca') >= 0 || tipo.indexOf('lanchonete') >= 0) {
      // balcão azulejado, garrafas e estufa
      cx(-0.10, 0.01, 0.32, 0.50, 0.09, 0.06, matCor('#d8dfe0'));
      cx(-0.10, 0.10, 0.32, 0.50, 0.01, 0.06, matCor('#5a5f62'));
      for (let r = 0; r < 2; r++) {
        const yy = 0.04 + r * 0.07;
        cx(0, yy, 0.27, 0.62, 0.01, 0.03, matCor('#8a6a3a'));
        const mG = [matCor('#2f8a4a'), matCor('#c98a2a'), matCor('#e8e8e8')];
        for (let i = 0; i < 7; i++) {
          cil(-0.27 + i * 0.09, yy + 0.01, 0.27, 0.012, 0.055, mG[(i + r) % 3], 8);
        }
      }
      cx(0.27, 0.01, 0.32, 0.13, 0.07, 0.06, matCor('#b0b4b8'));
      cx(0.27, 0.08, 0.32, 0.13, 0.065, 0.06, matTex('vidro', '#d8e8ea'));
      cx(0.27, 0.145, 0.32, 0.13, 0.01, 0.06, matCor('#b0b4b8'));
      for (let i = 0; i < 3; i++) cx(0.22 + i * 0.05, 0.085, 0.32, 0.035, 0.03, 0.03, matCor('#d99a3a'));
    }
    else if (tipo.indexOf('bebida') >= 0 || tipo.indexOf('gas') >= 0 || tipo.indexOf('gás') >= 0) {
      // prateleira interna de garrafas
      for (let r = 0; r < 2; r++) {
        const yy = 0.04 + r * 0.07;
        cx(0, yy, 0.27, 0.62, 0.01, 0.03, matCor('#8a8f94'));
        const mB = [matCor('#2f8a4a'), matCor('#c98a2a'), matCor('#2f6fd0')];
        for (let i = 0; i < 6; i++) {
          cil(-0.25 + i * 0.10, yy + 0.01, 0.27, 0.013, 0.055, mB[i % 3], 8);
        }
      }
    }
    else if (tipo.indexOf('oficina') >= 0) {
      // painel de ferramentas e bancada
      cx(0, 0.04, 0.254, 0.60, 0.15, 0.01, matCor('#4a4f55'));
      const xf = [-0.20, -0.08, 0.04, 0.16];
      for (let i = 0; i < 4; i++) {
        cx(xf[i], 0.055, 0.267, 0.025, i % 2 ? 0.085 : 0.065, 0.008, matCor(i % 2 ? '#c8ccd0' : '#d8a03a'));
      }
      cx(0.05, 0.01, 0.32, 0.50, 0.07, 0.06, matCor('#3a3d42'));
    }
    else {
      // padrão: caixas
      const mCx1 = matCor('#b58a4a'), mCx2 = matCor('#c99a5a');
      cx(-0.18, 0.01, 0.32, 0.16, 0.12, 0.10, mCx1);
      cx(-0.02, 0.01, 0.32, 0.14, 0.09, 0.09, mCx2);
      cx(-0.12, 0.13, 0.32, 0.12, 0.08, 0.08, mCx2);
    }
  }

  // ---- itens de fachada/calçada (sempre visíveis) ----
  if (tipo.indexOf('padaria') >= 0) {
    // cestos e mesinha alta na calçada
    for (let i = 0; i < 2; i++) {
      const xc = -0.28 + i * 0.16;
      cil(xc, 0, 0.43, 0.035, 0.05, matCor('#b07a3a'), 10);
      cx(xc - 0.02, 0.055, 0.43, 0.035, 0.025, 0.035, matCor('#d99a3a'));
      cx(xc + 0.025, 0.055, 0.43, 0.035, 0.025, 0.035, matCor('#c97f2a'));
    }
    cil(0.30, 0, 0.44, 0.012, 0.09, matCor('#6a6a6a'), 8);
    cil(0.30, 0.09, 0.44, 0.038, 0.012, matCor('#d8c8a8'), 10);
  }
  else if (tipo.indexOf('farmac') >= 0) {
    // cruz verde saliente no pilar
    const mCruz = matCor('#19c25a', { emissive: '#19c25a', emissiveIntensity: 0.6 });
    cx(0.44, 0.055, 0.38, 0.022, 0.08, 0.02, mCruz);
    cx(0.44, 0.084, 0.38, 0.07, 0.022, 0.02, mCruz);
  }
  else if (tipo.indexOf('merc') >= 0 || tipo.indexOf('super') >= 0) {
    // sacos, fardos e carrinho
    cx(-0.32, 0, 0.42, 0.12, 0.045, 0.07, matCor('#e8e2d5'));
    cx(-0.18, 0, 0.42, 0.12, 0.045, 0.07, matCor('#e8e2d5'));
    cx(-0.25, 0.045, 0.42, 0.12, 0.045, 0.07, matCor('#ddd6c8'));
    cx(-0.03, 0, 0.44, 0.10, 0.06, 0.07, matCor('#2f7de1'));
    cx(-0.03, 0.06, 0.44, 0.09, 0.045, 0.06, matCor('#e23b2e'));
    // carrinho
    const mCar = matCor('#b0b4b8');
    cx(0.28, 0.02, 0.44, 0.10, 0.01, 0.055, mCar);
    for (let i = 0; i < 4; i++) {
      const sx = 0.28 + (i % 2 ? 0.045 : -0.045);
      const sz = 0.44 + (i < 2 ? 0.02 : -0.02);
      cx(sx, 0.02, sz, 0.008, 0.07, 0.008, mCar);
    }
    cx(0.28, 0.09, 0.415, 0.11, 0.01, 0.01, mCar);
    cx(0.28, 0.09, 0.465, 0.11, 0.01, 0.01, mCar);
    cx(0.28, 0.10, 0.465, 0.09, 0.012, 0.012, matCor('#e23b2e'));
    cx(0.235, 0.01, 0.42, 0.02, 0.02, 0.012, matCor('#1b1b1b'));
    cx(0.325, 0.01, 0.42, 0.02, 0.02, 0.012, matCor('#1b1b1b'));
  }
  else if (tipo.indexOf('roupa') >= 0) {
    // manequins e 2 araras com roupas coloridas
    const mMan = matCor('#e8dcc8');
    const xsM = [-0.38, 0.04];
    const coresM = [matCor('#d4322a'), matCor('#f2c81e')];
    for (let i = 0; i < 2; i++) {
      cil(xsM[i], 0, 0.43, 0.03, 0.01, matCor('#6a6a6a'), 10);
      cil(xsM[i], 0.01, 0.43, 0.022, 0.10, mMan, 10);
      cil(xsM[i], 0.05, 0.43, 0.024, 0.04, coresM[i], 10);
      cil(xsM[i], 0.11, 0.43, 0.016, 0.03, mMan, 10);
    }
    const cols = [matCor('#e23b2e'), matCor('#f2c81e'), matCor('#2f7de1'), matCor('#2fa85a'), matCor('#d43a9a')];
    const xsA = [-0.18, 0.22];
    for (let a = 0; a < 2; a++) {
      const cxA = xsA[a];
      cx(cxA - 0.09, 0, 0.44, 0.01, 0.14, 0.01, matCor('#b0b4b8'));
      cx(cxA + 0.09, 0, 0.44, 0.01, 0.14, 0.01, matCor('#b0b4b8'));
      cx(cxA, 0.135, 0.44, 0.19, 0.01, 0.01, matCor('#b0b4b8'));
      for (let i = 0; i < 4; i++) {
        cx(cxA - 0.075 + i * 0.05, 0.06, 0.44, 0.04, 0.07, 0.015, cols[(i + a * 2) % cols.length]);
      }
    }
  }
  else if (tipo.indexOf('horti') >= 0 || tipo.indexOf('fruti') >= 0) {
    // duas fileiras de caixotes inclinados com frutas
    const coresF = ['#f28c1a', '#4fa832', '#d43a2f', '#f2cc2a', '#7a3f9a'];
    const zs = [0.385, 0.46];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const xc = -0.33 + col * 0.22;
        const zc = zs[row];
        const c = cx(xc, 0.015, zc, 0.17, 0.045, 0.045, matCor('#b58a4a'));
        c.rotation.x = 0.15;
        const mF = matCor(coresF[(row * 4 + col) % coresF.length]);
        for (let j = 0; j < 3; j++) {
          cx(xc - 0.05 + j * 0.05, 0.055, zc + 0.003, 0.035, 0.032, 0.035, mF);
        }
      }
    }
  }
  else if (tipo.indexOf('sal') >= 0) {
    // poste de barbeiro listrado
    const xsPoste = -0.43;
    cil(xsPoste, 0, 0.42, 0.025, 0.012, matCor('#2a2a2a'), 10);
    const mBranco = matCor('#f2f2f2');
    const mVerm = matCor('#d4322a');
    const mAzul = matCor('#2f6fd0');
    cil(xsPoste, 0.012, 0.42, 0.018, 0.035, mBranco, 10);
    cil(xsPoste, 0.047, 0.42, 0.018, 0.035, mVerm, 10);
    cil(xsPoste, 0.082, 0.42, 0.018, 0.035, mAzul, 10);
    cil(xsPoste, 0.117, 0.42, 0.018, 0.035, mBranco, 10);
    cil(xsPoste, 0.152, 0.42, 0.022, 0.012, matCor('#2a2a2a'), 10);
  }
  else if (tipo.indexOf('birosca') >= 0 || tipo.indexOf('lanchonete') >= 0) {
    // mesas de plástico com cadeiras na calçada
    const mesas = [{ x: -0.26, cor: '#f2c81e' }, { x: 0.20, cor: '#d4322a' }];
    for (let i = 0; i < 2; i++) {
      const mx = mesas[i].x;
      const mCorM = matCor(mesas[i].cor);
      cil(mx, 0.01, 0.43, 0.012, 0.075, matCor('#3a3a3a'), 8);
      cil(mx, 0.085, 0.43, 0.06, 0.012, mCorM, 12);
      for (let c = 0; c < 2; c++) {
        const cxC = mx + (c ? 0.095 : -0.095);
        cx(cxC, 0, 0.43, 0.05, 0.04, 0.05, mCorM);
        cx(cxC, 0.04, 0.458, 0.05, 0.05, 0.012, mCorM);
      }
    }
  }
  else if (tipo.indexOf('bebida') >= 0 || tipo.indexOf('gas') >= 0 || tipo.indexOf('gás') >= 0) {
    // engradados empilhados
    const coresE = ['#d4322a', '#f2c81e', '#2f6fd0', '#2fa85a'];
    const posE = [[-0.30, 0], [-0.13, 0], [-0.30, 0.05], [-0.13, 0.05]];
    for (let i = 0; i < 4; i++) {
      cx(posE[i][0], posE[i][1], 0.42, 0.16, 0.05, 0.10, matCor(coresE[i]));
    }
    // botijões azuis
    for (let i = 0; i < 3; i++) {
      const bx = 0.18 + i * 0.10;
      cil(bx, 0, 0.43, 0.035, 0.10, matCor('#2b6bd6'), 12);
      cil(bx, 0.10, 0.43, 0.015, 0.015, matCor('#1e4fa8'), 8);
    }
  }
  else if (tipo.indexOf('oficina') >= 0) {
    // moto levantada
    cx(-0.20, 0, 0.43, 0.08, 0.02, 0.07, matCor('#555555'));
    cx(-0.20, 0.02, 0.43, 0.045, 0.06, 0.035, matCor('#171717'));
    cx(-0.11, 0.02, 0.43, 0.045, 0.06, 0.035, matCor('#171717'));
    cx(-0.155, 0.055, 0.43, 0.14, 0.045, 0.045, matCor('#c0392b'));
    cx(-0.105, 0.09, 0.43, 0.012, 0.06, 0.06, matCor('#9aa0a6'));
    // pneus empilhados
    const mPneu = matCor('#1b1b1b');
    for (let i = 0; i < 3; i++) cil(0.27, i * 0.025, 0.43, 0.045, 0.025, mPneu, 14);
    for (let i = 0; i < 2; i++) cil(0.38, i * 0.025, 0.43, 0.045, 0.025, mPneu, 14);
  }
  else if (tipo.indexOf('padrao') >= 0) {
    // caixas na calçada
    cx(-0.26, 0, 0.43, 0.14, 0.10, 0.09, matCor('#b58a4a'));
    cx(-0.24, 0.10, 0.43, 0.11, 0.08, 0.08, matCor('#c99a5a'));
    cx(0.18, 0, 0.44, 0.16, 0.09, 0.09, matCor('#c99a5a'));
  }
  else {
    // fallback: caixas na calçada
    cx(-0.24, 0, 0.43, 0.14, 0.10, 0.09, matCor('#b58a4a'));
    cx(0.20, 0, 0.44, 0.14, 0.08, 0.09, matCor('#c99a5a'));
  }
}


// Vidro que acende de noite por igual (vitrine, portaria, loja de conveniência)
function vidroAceso3d(cor) {
  return material3d('vidro_aceso_' + cor, () => {
    const m = new THREE.MeshStandardMaterial({ map: g3.tex.vidro, color: cor, roughness: 0.35, emissive: new THREE.Color('#d9b56a').multiplyScalar(0.4), emissiveIntensity: 0 });
    (g3.matNoite = g3.matNoite || []).push(m);
    return m;
  });
}

function supermercado3d(g, t, o) {
  // cor da marca sorteada
  const cores = ['#1f7a3a', '#c62828', '#e65100', '#1565c0'];
  const corMarca = cores[Math.floor(rnd(o.var, 700) * 4) % 4];
  const creme = matCor('#f0e6d2');
  const barro = matCor('#b7a17e');
  const amarelo = matCor('#ffd600');
  const vermelho = matCor('#d32f2f');
  const cinzaCarrinho = matCor('#9aa5aa');
  const cinzaEscuro = matCor('#6f7a80');

  // paredes e barrado
  g.add(pos(bloco(0.96, 0.40, 0.65, creme), 0, 0, -0.145));
  g.add(pos(bloco(0.97, 0.10, 0.66, barro), 0, 0, -0.145));

  // telhado metálico
  g.add(pos(bloco(0.96, 0.02, 0.59, matTex('metal', '#c9cdd1')), 0, 0.39, -0.17));

  // platibanda e faixa amarela
  g.add(pos(bloco(0.96, 0.20, 0.06, matCor(corMarca)), 0, 0.39, 0.16));
  g.add(pos(bloco(0.968, 0.045, 0.068, amarelo), 0, 0.39, 0.16));

  // letreiro grande
  const placa = placa3d((o.nome || 'SUPERMERCADO').toUpperCase(), corMarca, '#ffffff', 0.8);
  placa.scale.y = 0.72;
  g.add(pos(placa, 0, 0.51, 0.199));

  // entrada de vidro, pilares e marquise
  g.add(pos(bloco(0.40, 0.30, 0.012, vidroAceso3d('#9cc0cc')), 0, 0, 0.19));
  for (let s = -1; s <= 1; s += 2) {
    g.add(pos(bloco(0.04, 0.40, 0.06, matCor('#d8cfb8')), s * 0.23, 0, 0.20));
  }
  g.add(pos(bloco(0.56, 0.025, 0.14, matCor(corMarca)), 0, 0.33, 0.23));

  // cartazes de oferta (3 de cada lado)
  for (let lado = -1; lado <= 1; lado += 2) {
    for (let i = 0; i < 3; i++) {
      const x = lado * (0.29 + i * 0.07);
      g.add(pos(bloco(0.055, 0.09, 0.012, amarelo), x, 0.15, 0.19));
      g.add(pos(bloco(0.047, 0.02, 0.012, vermelho), x, 0.19, 0.194));
    }
  }

  // fila de 5 carrinhos encaixados à direita
  for (let i = 0; i < 5; i++) {
    const z = 0.24 + i * 0.014;
    g.add(pos(bloco(0.07, 0.05, 0.06, cinzaCarrinho), 0.40, 0.012, z));
    g.add(pos(bloco(0.062, 0.012, 0.012, cinzaEscuro), 0.40, 0.073, z - 0.024));
  }

  // estacionamento de asfalto escuro
  g.add(pos(bloco(0.96, 0.010, 0.27, matCor('#34383b')), 0, 0.004, 0.335));

  // 5 riscas brancas
  for (let i = -2; i <= 2; i++) {
    g.add(pos(bloco(0.012, 0.008, 0.15, matCor('#f5f5f5')), i * 0.22, 0.012, 0.335));
  }

  // 2 carros simples parados
  for (let k = 0; k < 2; k++) {
    const cx = k === 0 ? -0.11 : 0.11;
    const corCarro = k === 0 ? '#c62828' : '#1565c0';
    g.add(pos(bloco(0.10, 0.05, 0.20, matCor(corCarro)), cx, 0.012, 0.345));
    g.add(pos(bloco(0.09, 0.045, 0.11, matCor('#2b2f33')), cx, 0.060, 0.335));
  }

  // exaustores e caixas de ar-condicionado no telhado
  const exMat = matCor('#8a9296');
  for (let i = -1.5; i <= 1.5; i += 1) {
    g.add(pos(cilindro3d(0.045, 0.06, exMat, 12), i * 0.18, 0.408, -0.27));
  }
  for (let s = -1; s <= 1; s += 2) {
    g.add(pos(bloco(0.10, 0.06, 0.08, matCor('#b0b6ba')), s * 0.38, 0.408, -0.05));
  }

  // totem alto na esquina da frente esquerda
  g.add(pos(bloco(0.06, 0.75, 0.06, matCor('#d9d9d9')), -0.44, 0.012, 0.445));
  g.add(pos(bloco(0.09, 0.09, 0.008, matCor(corMarca)), -0.44, 0.66, 0.483));
  const circ = cilindro3d(0.035, 0.008, amarelo, 16);
  circ.rotation.x = Math.PI / 2;
  g.add(pos(circ, -0.44, 0.705, 0.491));
}

function shopping3d(g, t, o) {
  const bege = matCor('#e7dcc6'), areia = matCor('#d8c7a5'), terra = matCor('#b86b4b');
  // volume principal
  g.add(pos(bloco(0.96, 0.62, 0.69, bege), 0, 0, -0.125));
  // painéis verticais salientes (frente e fundo)
  for (let s = -1; s <= 1; s += 2) g.add(pos(bloco(0.04, 0.36, 0.008, s < 0 ? areia : terra), s * 0.46, 0.24, 0.229));
  for (let i = 0; i < 4; i++) g.add(pos(bloco(0.08, 0.50, 0.008, i % 2 ? terra : areia), -0.36 + i * 0.24, 0.06, -0.478));
  // corpo de entrada em vidro
  g.add(pos(bloco(0.34, 0.80, 0.08, vidroAceso3d('#7fb0bd')), 0, 0, 0.264));
  // moldura branca grossa
  const branco = matCor('#ffffff');
  for (let s = -1; s <= 1; s += 2) g.add(pos(bloco(0.04, 0.80, 0.04, branco), s * 0.19, 0, 0.328));
  g.add(pos(bloco(0.42, 0.04, 0.04, branco), 0, 0.804, 0.328));
  // cobertura em arco (meio cilindro deitado)
  const arco = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.12, 16, 1, false, -Math.PI / 2, Math.PI), branco);
  arco.rotation.x = -Math.PI / 2;
  g.add(pos(arco, 0, 0.848, 0.28));
  // letreiro sobre a entrada
  g.add(pos(placa3d((o.nome || 'SHOPPING').toUpperCase(), '#c62828', '#ffffff', 0.62), 0, 0.70, 0.36));
  // vitrines escuras no térreo e marquise
  const vidroEsc = vidroAceso3d('#5b8290'), marq = matCor('#d9d2c5');
  for (let s = -1; s <= 1; s += 2) {
    g.add(pos(bloco(0.25, 0.18, 0.012, vidroEsc), s * 0.345, 0.02, 0.230));
    g.add(pos(bloco(0.26, 0.025, 0.08, marq), s * 0.345, 0.204, 0.264));
  }
  // painéis de propaganda dos dois lados da entrada
  const cores = ['#e53935', '#1e88e5', '#43a047', '#fdd835'];
  for (let s = -1; s <= 1; s += 2) for (let p = 0; p < 2; p++) {
    const x = s * 0.34, y = 0.28 + p * 0.16;
    g.add(pos(bloco(0.20, 0.12, 0.012, matCor('#ffffff')), x, y, 0.230));
    for (let j = 0; j < 2; j++) g.add(pos(bloco(0.07, 0.08, 0.008, matCor(cores[(p * 2 + j + (s > 0 ? 1 : 0)) % 4])), x + (j ? 0.045 : -0.045), y, 0.244));
  }
  // telhado: claraboia de vidro em 2 águas
  g.add(pos(telhado3d(0.30, 0.34, 0.10, matTex('vidro', '#8fc7d4')), 0, 0.624, 0.04));
  // 4 caixas grandes de ar-condicionado
  const ac = matCor('#8f9498'), posAc = [[-0.36, -0.08], [-0.36, 0.10], [0.36, 0.06], [0.36, 0.16]];
  for (const p of posAc) g.add(pos(bloco(0.10, 0.06, 0.08, ac), p[0], 0.624, p[1]));
  // casa de máquinas
  g.add(pos(bloco(0.16, 0.12, 0.10, matCor('#b0a999')), 0.36, 0.624, -0.10));
  // estacionamento no terraço ao fundo
  g.add(pos(bloco(0.92, 0.02, 0.30, matCor('#7a7a7a')), 0, 0.624, -0.32));
  const mg = matGrade3d('#555555');
  g.add(pos(planoRep3d(0.92, 0.08, mg, 0.12), 0, 0.688, -0.466));
  for (let s = -1; s <= 1; s += 2) {
    const m = planoRep3d(0.30, 0.08, mg, 0.12);
    m.rotation.y = Math.PI / 2;
    g.add(pos(m, s * 0.456, 0.688, -0.32));
  }
  // 6 vagas pintadas (7 linhas)
  const linha = matCor('#f2f2f2');
  for (let i = 0; i < 7; i++) g.add(pos(bloco(0.008, 0.008, 0.24, linha), -0.45 + i * 0.15, 0.648, -0.32));
  // 3 carros simples nas vagas
  const vagas = [-0.375, -0.075, 0.225], coresCar = ['#d9d9d9', '#2e6da4', '#8c2f2f'];
  for (let i = 0; i < 3; i++) {
    const x = vagas[i];
    const corpo = bloco(0.2, 0.05, 0.1, matCor(coresCar[i]));
    corpo.rotation.y = Math.PI / 2;
    g.add(pos(corpo, x, 0.648, -0.32));
    const cab = bloco(0.11, 0.045, 0.09, matCor('#2b2b2b'));
    cab.rotation.y = Math.PI / 2;
    g.add(pos(cab, x, 0.702, -0.34));
  }
  // praça de entrada
  g.add(pos(bloco(0.96, 0.008, 0.22, matCor('#d8cfbf')), 0, 0.004, 0.36));
  // 2 palmeiras e 4 frades
  g.add(pos(arvore3d(o.var * 3 + 1, 0.42), -0.38, 0.016, 0.38));
  g.add(pos(arvore3d(o.var * 3 + 2, 0.42), 0.38, 0.016, 0.38));
  for (let i = 0; i < 4; i++) g.add(pos(cilindro3d(0.012, 0.045, matCor('#f2c200'), 8), -0.30 + i * 0.20, 0.016, 0.46));
  // táxi amarelo com faixa azul
  const tx = 0.18, tz = 0.36;
  g.add(pos(bloco(0.2, 0.05, 0.1, matCor('#f2c200')), tx, 0.016, tz));
  g.add(pos(bloco(0.18, 0.012, 0.108, matCor('#1b4fa0')), tx, 0.036, tz));
  g.add(pos(bloco(0.11, 0.045, 0.09, matCor('#2b2b2b')), tx - 0.02, 0.070, tz));
}

function delegacia3d(g,t,o){
  // materiais
  const mPilar=matCor('#b8bec4'), mVidro=vidroAceso3d('#8fb0c0'), mVidroEsc=matTex('vidro','#4f7c90'),
        mCinza=matCor('#cfd4d8'), mAzul=matCor('#1e3f8a'), mAzulEsc=matCor('#14306e'),
        mMetal=matCor('#9aa4ad'), mConcr=matCor('#b8b8b2'), mBranco=matCor('#f2f2f2'),
        mPreto=matCor('#111'), mVerm=matCor('#d11'), mMuro=matCor('#8f9498'),
        mBrasil=matCor('#1e8a3a'), mAmarelo=matCor('#f2c230'), mGrade=matGrade3d('#1e3f8a');
  // volumes principais
  g.add(pos(caixa3d(0.84,0.285,0.48,mVidro,mVidro),0,0.015,-0.20));
  g.add(pos(caixa3d(0.90,0.30,0.52,mCinza,mCinza),0,0.30,-0.20));
  // pilares metálicos do térreo
  for(let i=0;i<6;i++) g.add(pos(bloco(0.036,0.30,0.04,mPilar),-0.45+i*0.18,0,0.08));
  // porta de vidro ao centro
  g.add(pos(bloco(0.16,0.24,0.012,mVidroEsc),0,0.02,0.052));
  // janela em fita e brises azuis
  g.add(pos(bloco(0.82,0.12,0.012,mVidro),0,0.39,0.07));
  for(let i=0;i<3;i++) g.add(pos(bloco(0.84,0.008,0.008,mAzul),0,0.405+i*0.04,0.084));
  // faixa azul-escura do topo
  g.add(pos(bloco(0.92,0.07,0.53,mAzulEsc),0,0.53,-0.195));
  const p1=placa3d('POLÍCIA CIVIL','#14306e','#ffffff',0.5); p1.scale.y=0.45;
  g.add(pos(p1,0,0.565,0.076));
  const p2=placa3d(((o&&o.nome)||'DP').toUpperCase(),'#f2f2f2','#14306e',0.26);
  p2.scale.y=0.8; g.add(pos(p2,0.23,0.20,0.106));
  // marquise metálica inclinada e tubos de apoio
  const marq=bloco(0.44,0.016,0.16,mMetal); marq.rotation.x=0.18;
  g.add(pos(marq,0,0.315,0.16));
  for(const sx of [-0.18,0.18]){
    const tubo=cilindro3d(0.008,0.18,mMetal,6); tubo.rotation.x=0.9;
    g.add(pos(tubo,sx,0.17,0.10));
  }
  // rampa e corrimão
  const ramp=bloco(0.18,0.012,0.12,mConcr); ramp.rotation.x=0.08;
  g.add(pos(ramp,0,0.012,0.105));
  for(const sx of [-0.105,0.105]){
    g.add(pos(bloco(0.008,0.05,0.008,mPreto),sx,0.012,0.055));
    g.add(pos(bloco(0.008,0.05,0.008,mPreto),sx,0.012,0.155));
    g.add(pos(bloco(0.008,0.008,0.12,mPreto),sx,0.062,0.105));
  }
  // dois mastros com bandeiras
  for(let i=0;i<2;i++){
    const sx=i?0.40:-0.40, fx=sx+(i?-0.04:0.04);
    g.add(pos(cilindro3d(0.008,0.30,mPilar,6),sx,0,0.12));
    g.add(pos(bloco(0.08,0.05,0.008,i?mBranco:mBrasil),fx,0.23,0.12));
    if(i===0){
      g.add(pos(bloco(0.035,0.022,0.008,mAmarelo),fx,0.243,0.132));
      g.add(pos(bloco(0.012,0.012,0.008,mAzul),fx,0.248,0.140));
    } else {
      g.add(pos(bloco(0.04,0.02,0.008,mAzul),fx,0.245,0.132));
    }
  }
  // antena de rádio e ar-condicionados no telhado
  g.add(pos(cilindro3d(0.008,0.26,mPilar,6),-0.28,0.60,-0.28));
  g.add(pos(bloco(0.12,0.008,0.008,mPilar),-0.28,0.70,-0.28));
  g.add(pos(bloco(0.12,0.008,0.008,mPilar),-0.28,0.78,-0.28));
  g.add(pos(bloco(0.09,0.05,0.06,mBranco),0.18,0.60,-0.32));
  g.add(pos(bloco(0.09,0.05,0.06,mBranco),0.30,0.60,-0.32));
  // calçada/pátio de concreto e 3 vagas pintadas
  g.add(pos(bloco(0.92,0.008,0.33,mConcr),0,0,0.305));
  for(let i=0;i<4;i++) g.add(pos(bloco(0.008,0.008,0.24,mBranco),-0.45+i*0.30,0.008,0.30));
  // função interna da viatura
  function viatura(x){
    const v=new THREE.Group();
    v.add(pos(bloco(0.2,0.05,0.1,mPreto),0,0.012,0));
    v.add(pos(bloco(0.11,0.045,0.09,mVidroEsc),0,0.062,0));
    v.add(pos(bloco(0.11,0.008,0.09,mBranco),0,0.107,0));
    v.add(pos(bloco(0.16,0.012,0.008,mBranco),0,0.032,0.058));
    v.add(pos(bloco(0.16,0.012,0.008,mBranco),0,0.032,-0.058));
    v.add(pos(bloco(0.03,0.012,0.03,mVerm),-0.03,0.115,0));
    v.add(pos(bloco(0.03,0.012,0.03,mAzul),0.03,0.115,0));
    v.position.set(x,0,0.31); v.rotation.y=-Math.PI/2; g.add(v);
  }
  viatura(-0.30); viatura(0.30);
  // muro baixo e grades azuis
  g.add(pos(bloco(0.03,0.12,0.54,mMuro),0.47,0,-0.19));
  const gb=planoRep3d(0.90,0.16,mGrade,0.12); g.add(pos(gb,0,0.08,-0.47));
  const gl=planoRep3d(0.54,0.16,mGrade,0.12); gl.rotation.y=Math.PI/2;
  g.add(pos(gl,-0.47,0.08,-0.20));
}

function posto3d(g,t,o){
  // cor da marca
  const marca = ['#f9b000','#1f7a3a','#c62828','#1565c0'][Math.floor(rnd(o.var,720)*4)%4];
  const mA=matCor(marca), mBranco=matCor('#f7f5ee'), mConcreto=matCor('#b8b2a6'), mEscuro=matCor('#222222'), mAmarelo=matCor('#f9c800'), mVidro=vidroAceso3d('#9bc4d8');
  // chão de concreto
  g.add(pos(bloco(0.96,0.008,0.96, matTex('laje','#c6c0b4')),0,-0.002,0));
  // manchas de óleo
  for(let i=0;i<3;i++) g.add(pos(cilindro3d(0.035,0.008, matCor('#3a3a3a'),10), -0.22+i*0.18,0.004,0.30-i*0.12));
  // risca amarela
  g.add(pos(bloco(0.018,0.008,0.70, mAmarelo),0.12,0.004,0.08));
  // entrada rebaixada
  g.add(pos(bloco(0.28,0.012,0.06, matCor('#8a8a8a')),0.12,0.004,0.45));
  // cobertura
  g.add(pos(bloco(0.66,0.03,0.46, mBranco),0.12,0.376,0.14));
  // testeira da marca e lista branca
  g.add(pos(bloco(0.68,0.075,0.48, mA),0.12,0.325,0.14));
  g.add(pos(bloco(0.69,0.016,0.49, matCor('#ffffff')),0.12,0.34,0.14));
  // pilares
  for(const px of [-0.18,0.42]) g.add(pos(bloco(0.04,0.36,0.04, matCor('#d8d4c8')),px,0,0.14));
  // luminárias redondas
  for(let ix=0;ix<3;ix++) for(let iz=0;iz<2;iz++) g.add(pos(cilindro3d(0.022,0.008, matCor('#fff6c8'),12), -0.10+ix*0.22,0.314,0.02+iz*0.24));
  // ilhas de concreto com bombas
  for(const ix of [-0.05,0.29]){
    g.add(pos(bloco(0.06,0.018,0.26, mConcreto), ix,0,0.14));
    g.add(pos(bloco(0.05,0.11,0.05, mA), ix,0.018,0.14));
    g.add(pos(bloco(0.03,0.025,0.008, matCor('#e8f4ff')), ix,0.07,0.173));
    g.add(pos(bloco(0.008,0.06,0.008, mEscuro), ix+0.032,0.04,0.14));
    for(const dz of [-0.12,0.12]) g.add(pos(bloco(0.024,0.03,0.024, mAmarelo), ix,0.018,0.14+dz));
  }
  // loja de conveniência
  const lx=-0.17, lz=-0.33;
  g.add(pos(bloco(0.60,0.28,0.26, matCor('#ddd8cc')), lx,0,lz));
  g.add(pos(bloco(0.52,0.16,0.008, mVidro), lx,0.06,-0.192));
  g.add(pos(bloco(0.60,0.06,0.02, mA), lx,0.22,-0.186));
  g.add(pos(placa3d('CONVENIÊNCIA', marca, '#ffffff', 0.36), lx,0.25,-0.170));
  // box de troca de óleo
  const bx=0.34, bz=-0.33;
  g.add(pos(bloco(0.26,0.22,0.22, matCor('#c7c2b8')), bx,0,bz));
  g.add(pos(bloco(0.18,0.14,0.008, mEscuro), bx,0.04,-0.213));
  g.add(pos(placa3d('TROCA DE ÓLEO','#ffffff','#1a1a1a',0.22), bx,0.19,-0.205));
  // totem de preços
  const tx=-0.42, tz=0.40;
  g.add(pos(bloco(0.14,0.62,0.04, matCor('#f0f0f0')), tx,0,tz));
  g.add(pos(bloco(0.14,0.10,0.044, mA), tx,0.52,tz));
  for(let i=0;i<3;i++){
    const yy=0.12+i*0.12;
    g.add(pos(bloco(0.10,0.03,0.008, matCor('#ffffff')), tx,yy,0.428));
    g.add(pos(bloco(0.022,0.03,0.008, matCor(i%2?'#c62828':'#1f7a3a')), tx-0.035,yy,0.440));
  }
  // carro a abastecer
  const cx=-0.17, cz=0.14;
  g.add(pos(bloco(0.20,0.05,0.10, matCor('#1565c0')), cx,0.004,cz));
  g.add(pos(bloco(0.11,0.045,0.09, mEscuro), cx,0.058,cz));
  // moto
  g.add(pos(bloco(0.07,0.025,0.03, matCor('#c62828')),0.08,0.004,0.30));
  g.add(pos(bloco(0.03,0.03,0.02, mEscuro),0.08,0.033,0.30));
  // calibrador vermelho de ar
  g.add(pos(bloco(0.04,0.06,0.03, matCor('#c62828')), -0.12,0.004,0.32));
  g.add(pos(bloco(0.02,0.02,0.008, mEscuro), -0.12,0.04,0.336));
  // pilhas de pneus
  for(let i=0;i<3;i++){
    const px=0.13+i*0.07, pz=-0.12;
    g.add(pos(cilindro3d(0.03,0.018, matCor('#1b1b1b'),10), px,0.004,pz));
    g.add(pos(cilindro3d(0.03,0.018, matCor('#1b1b1b'),10), px,0.026,pz));
  }
}

// PARTE NOBRE (dez/2026): o lado z da orla é a Ipanema/Leblon do jogo; o lado x continua Copacabana. Só desenho.
const ORLA_NOBRE = true;   // false volta a orla inteira ao estilo Copacabana
function ehOrlaNobre3d(t) { return ORLA_NOBRE && naOrla(t) && N - 1 - t.y <= CONFIG.profundidadeOrla; }
const NOMES_NOBRE=['ED. BRISA DO ARPOADOR','ED. DONA MARIETA','ED. IPANEMA SOL','ED. LEBLON MAR','ED. MARIA AUGUSTA','ED. RAINHA DO MAR','ED. JARDIM DE ALÁ','ED. ATLÂNTICO SUL',
  'ED. VENTO LESTE','ED. TATUÍ','ED. DOIS IRMÃOS','ED. BARÃO DO POSTO NOVE','ED. SOLAR DA GAROA','ED. MARESIA','ED. DONA CARLOTA','ED. ILHAS CAGARRAS'];
// Pano de vidro do chão ao teto: 4 folhas por apartamento, metade com cortina; acende de noite, cada andar a seu modo
function matNobreVidro3d(variante) {
  const v = (variante || 0) % 4;
  return material3d('nobre_vidro' + v, () => {
    const desenhar = luz => (g, w, h) => {
      g.fillStyle = luz ? '#000' : '#e9e7e0'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 8; k++) {
        const x = k * 32 + 2, cortina = [1, 6].includes(k);
        if (luz) g.fillStyle = k < 4 ? (cortina ? '#ffe6b8' : '#ffcf86') : '#3a2f22';
        else if (cortina) g.fillStyle = '#d9d3c4';
        else { const d = g.createLinearGradient(x, 0, x + 28, h); d.addColorStop(0, '#9fc3c6'); d.addColorStop(0.55, '#4d7680'); d.addColorStop(1, '#274049'); g.fillStyle = d; }
        g.fillRect(x, 14, 28, h - 18);
      }
    };
    const m = new THREE.MeshStandardMaterial({ map: texturaCanvas('nobreVidro', 256, 128, desenhar(false)), roughness: 0.35, emissiveMap: texturaCanvas('nobreVidroNoite', 256, 128, desenhar(true)), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 });
    (g3.matNoite = g3.matNoite || []).push(m); janelasVariadas3d(m, v);
    return m;
  });
}
function caixaNobre3d(w, h, d, mat) {   // uma repetição da textura por andar e por 0,9 de largura
  const m = bloco(w, h, d, mat), uv = m.geometry.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * w / 0.9, uv.getY(k) * Math.round(h / ANDAR3D));
  return m;
}
function predioNobre3d(g,t,o,nivel){
  const W=0.94,D=0.62,zC=-0.16,AT=0.36;
  const and=nivel===2?4:nivel===3?7:10+Math.floor(rnd(o.var,800)*3);
  const H=ANDAR3D*(and-1),est=Math.floor(rnd(o.var,801)*3);
  const cor=est===0?'#e4d8c0':est===1?'#f5f4ef':'#cdbfb6';
  const fachada=matOrla3d(cor,est),mTopo=matCor(cor);
  const vV=material3d('vidroNobreVerde',()=>new THREE.MeshStandardMaterial({color:'#6fb5a6',roughness:0.1,metalness:0.2,transparent:true,opacity:0.62}));
  const vF=material3d('vidroNobreFume',()=>new THREE.MeshStandardMaterial({color:'#5a4a3c',roughness:0.1,metalness:0.2,transparent:true,opacity:0.6}));
  const vG=est===1?vV:vF;
  // Térreo: pilotis
  const pilM=matCor('#d8d2c4');
  for(let i=0;i<4;i++){const px=i<2?-0.35:0.35,pz=i%2===0?-0.42:-0.10;g.add(cilindro3d(0.035,AT,pilM,8).translateX(px).translateZ(pz));}
  g.add(bloco(W,0.03,D,matCor('#cfc8b8')).translateY(AT-0.035).translateZ(zC));
  g.add(bloco(0.62,0.30,0.30,vidroAceso3d('#a9c4c8')).translateY(0.02).translateZ(-0.25));
  g.add(bloco(0.30,0.02,0.05,matCor('#e0d8c0')).translateY(0.30).translateZ(-0.25));
  g.add(bloco(0.5,0.02,0.28,matCor('#e9e4d8')).translateY(AT-0.01).translateZ(0.28));
  const nome=NOMES_NOBRE[(t.x*5+t.y*3)%NOMES_NOBRE.length];   // pelo lugar: 16 lotes seguidos sem repetir nome
  const placa=placa3d(nome,'#e9e4d8','#3a3a3a',0.30);placa.position.set(0,AT+0.04,0.44);g.add(placa);
  // Corpo
  g.add(caixa3d(W,H,D,fachada,mTopo).translateY(AT).translateZ(zC));
  // atrás das varandas, porta de correr do chão ao teto com caixilho (a marca do prédio de luxo da orla)
  const pano=matNobreVidro3d(o.var);
  if(est>0){
    g.add(caixaNobre3d(est===1?0.86:0.5,H,0.014,pano).translateY(AT).translateZ(0.154));
    for(let i=0;i<=and-1;i++)g.add(bloco(0.9,0.05,0.02,mTopo).translateY(AT+i*ANDAR3D-0.05).translateZ(0.158));
  }
  // Andares: varandas
  const vM=matCor('#a8744a'),nA=and-1;
  for(let i=0;i<nA;i++){
    const y=AT+i*ANDAR3D;
    if(est<2){
      g.add(bloco(0.92,0.022,0.13,mTopo).translateY(y).translateZ(0.215));
      g.add(bloco(0.92,0.07,0.01,vG).translateY(y+0.022).translateZ(0.272));
      if(est===1&&i%2===0)g.add(bloco(0.04,0.10,0.01,vM).translateX(i%4===0?-0.30:0.30).translateY(y+0.022).translateZ(0.14));
      if(est===1&&i%2===1)g.add(bloco(0.04,0.10,0.01,vM).translateY(y+0.022).translateZ(0.14));
    }else{
      for(const sx of [-0.35,0.35]){const c=cilindro3d(0.13,0.022,mTopo,16);c.position.set(sx,y,0.215);c.scale.z=0.55;g.add(c);
        const gc=new THREE.Mesh(new THREE.CylinderGeometry(0.127,0.127,0.07,14,1,true).translate(0,0.035,0),vV);gc.position.set(sx,y+0.022,0.215);gc.scale.z=0.55;g.add(gc);}
      g.add(bloco(0.44,0.022,0.13,mTopo).translateY(y).translateZ(0.215));
      g.add(bloco(0.44,0.07,0.01,vV).translateY(y+0.022).translateZ(0.272));
    }
    if(i%2===0){
      const nv=1+Math.floor(rnd(o.var,810+i)*2);
      for(let v=0;v<nv;v++){const vx=v===0?-0.30:0.30;
        g.add(cilindro3d(0.025,0.03,matCor('#8a6a4a'),8).translateX(vx).translateY(y+0.022).translateZ(0.24));
        g.add(new THREE.Mesh(new THREE.SphereGeometry(0.028,8,6),matCor('#3f7a3a')).translateX(vx).translateY(y+0.075).translateZ(0.24));}
    }
  }
  // Cobertura: penthouse recuada + terraço
  const yC=AT+H;
  const cPH=bloco(0.62,0.24,0.36,vidroAceso3d('#9fc0c6'));cPH.position.set(0,yC+0.005,-0.29);g.add(cPH);
  g.add(bloco(0.72,0.03,0.46,mTopo).translateY(yC+0.249).translateZ(-0.27));   // laje da cobertura avança sobre o terraço
  for(const [w,d,x,z] of [[0.94,0.02,0,0.14],[0.02,0.60,-0.46,zC],[0.02,0.60,0.46,zC]]) g.add(bloco(w,0.05,d,mTopo).translateX(x).translateY(yC).translateZ(z));
  g.add(bloco(0.62,0.005,0.26,matCor('#b08452')).translateY(yC+0.005).translateZ(0.02));
  g.add(bloco(0.36,0.006,0.20,matCor('#ffffff')).translateY(yC+0.011).translateZ(0.05));
  g.add(bloco(0.30,0.008,0.14,matCor('#3fb8c9')).translateY(yC+0.017).translateZ(0.05));
  for(const [vx,vz] of [[-0.26,-0.05],[0.26,-0.05],[-0.26,0.10],[0.26,0.10]]){
    g.add(cilindro3d(0.032,0.04,matCor('#8a6a4a'),8).translateX(vx).translateY(yC+0.011).translateZ(vz));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.038,8,6),matCor('#3f7a3a')).translateX(vx).translateY(yC+0.075).translateZ(vz));
  }
  g.add(cilindro3d(0.008,0.12,matCor('#f0f0f0'),8).translateX(0.22).translateY(yC+0.011).translateZ(0.10));
  g.add(new THREE.Mesh(new THREE.ConeGeometry(0.08,0.05,12),matCor('#ffffff')).translateX(0.22).translateY(yC+0.145).translateZ(0.10));
  g.add(bloco(0.62,0.07,0.01,vG).translateY(yC+0.011).translateZ(0.15));
  g.add(bloco(0.24,0.12,0.14,matCor('#b0a898')).translateY(yC+0.283).translateZ(-0.40));
  // Jardim frente
  g.add(bloco(0.90,0.005,0.28,matCor('#6f9a4e')).translateY(0.005).translateZ(0.32));
  g.add(bloco(0.15,0.02,0.22,matCor('#b8b0a0')).translateX(-0.30).translateY(0.015).translateZ(0.32));
  g.add(bloco(0.20,0.006,0.28,matCor('#d8d0c0')).translateY(0.012).translateZ(0.32));
  g.add(bloco(0.26,0.01,0.28,matCor('#3a3a3a')).translateX(0.30).translateY(0.012).translateZ(0.32));
  g.add(bloco(0.26,0.05,0.01,matCor('#2a2a2a')).translateX(0.30).translateY(0.022).translateZ(0.46));
  for(let p=0;p<3;p++){
    const px=-0.30+rnd(o.var,820+p)*0.08,pz=0.24+p*0.08;
    g.add(cilindro3d(0.012,0.06,matCor('#6a5a3a'),6).translateX(px).translateY(0.02).translateZ(pz));
    g.add(new THREE.Mesh(new THREE.ConeGeometry(0.06,0.09,8),matCor('#3f7a3a')).translateX(px).translateY(0.09).translateZ(pz));
  }
  g.add(bloco(0.94,0.06,0.01,matCor('#f0f0f0')).translateY(0.01).translateZ(0.47));
  g.add(bloco(0.11,0.11,0.11,matCor('#e9e4d8')).translateX(0.42).translateY(0.01).translateZ(0.42));
  g.add(bloco(0.2,0.04,0.1,matCor('#111111')).translateX(0.30).translateY(0.022).translateZ(0.32));
  g.add(bloco(0.12,0.03,0.08,matCor('#1a1a1a')).translateX(0.30).translateY(0.062).translateZ(0.32));
}

function casaraoNobre3d(g,t,o){
  const add=(m,x,y,z)=>g.add(pos(m,x,y,z));
  const branco=matCor('#f4f2ec'), pedra=matCor('#a59a88'), madeira=matCor('#8a5a34'), relva=matCor('#6f9a4e');
  const turq=matCor('#3fb8c9'), borda=matCor('#e6e1d4'), deck=matCor('#b07a4a'), preto=matCor('#111111'), arb=matCor('#4c7d3a'), concreto=matCor('#9a9a94');
  const vg=material3d('vidroNobreVerde',()=>new THREE.MeshStandardMaterial({color:'#8fc4b8',roughness:0.1,metalness:0.2,transparent:true,opacity:0.5}));
  // muros laterais, fundos e frente de pedra
  add(bloco(0.02,0.12,0.92,branco),-0.47,0,-0.01);
  add(bloco(0.02,0.12,0.92,branco),0.47,0,-0.01);
  add(bloco(0.96,0.12,0.02,branco),0,0,-0.46);
  add(bloco(0.14,0.12,0.02,pedra),-0.40,0,0.45);
  add(bloco(0.16,0.12,0.02,pedra),-0.02,0,0.45);
  add(bloco(0.32,0.12,0.02,pedra),0.32,0,0.45);
  // portões
  add(bloco(0.22,0.10,0.02,madeira),-0.22,0.01,0.45);
  add(bloco(0.10,0.10,0.02,madeira),0.11,0.01,0.45);
  // relva
  add(bloco(0.90,0.008,0.84,relva),0,0,-0.01);
  // casa: térreo branco com pano de vidro
  add(bloco(0.70,0.28,0.42,branco),0,0.012,-0.23);
  add(bloco(0.50,0.20,0.012,vidroAceso3d('#9fc0c6')),-0.03,0.05,-0.010);
  const mx=[-0.20,-0.07,0.06,0.19];
  for(let i=0;i<4;i++) add(bloco(0.012,0.20,0.012,madeira),mx[i],0.05,0.006);
  // piso superior em balanço, caixilhos e brise
  add(bloco(0.56,0.26,0.40,branco),0.06,0.312,-0.12);
  add(bloco(0.38,0.18,0.012,vidroAceso3d('#9fc0c6')),0.06,0.355,0.090);
  const bx=[-0.12,-0.06,0,0.06,0.12,0.18];
  for(let i=0;i<6;i++) add(bloco(0.012,0.18,0.018,madeira),bx[i],0.355,0.110);
  add(bloco(0.64,0.02,0.46,branco),0.02,0.292,-0.17);
  // laje plana e terraço com guarda-corpo de vidro
  add(bloco(0.64,0.02,0.46,branco),0.06,0.572,-0.10);
  add(bloco(0.36,0.06,0.012,vg),-0.02,0.596,0.140);
  // pérgula de madeira
  add(bloco(0.015,0.10,0.015,madeira),-0.20,0.596,-0.20);
  add(bloco(0.015,0.10,0.015,madeira),-0.20,0.596,0.05);
  add(bloco(0.02,0.012,0.30,madeira),-0.20,0.700,-0.075);
  const pz=[-0.20,-0.14,-0.08,-0.02,0.04];
  for(let i=0;i<5;i++) add(bloco(0.18,0.012,0.012,madeira),-0.20,0.716,pz[i]);
  // deck, piscina e borda clara
  add(bloco(0.44,0.012,0.26,deck),0.12,0.012,0.25);
  add(bloco(0.22,0.008,0.14,borda),0.16,0.028,0.25);
  add(bloco(0.16,0.008,0.08,turq),0.16,0.040,0.25);
  // espreguiçadeiras e guarda-sol branco
  add(bloco(0.03,0.012,0.10,branco),-0.06,0.028,0.25);
  add(bloco(0.03,0.012,0.10,branco),-0.01,0.028,0.25);
  add(cilindro3d(0.008,0.11,madeira,6),0.32,0.028,0.18);
  add(cilindro3d(0.055,0.015,branco,8),0.32,0.142,0.18);
  // garagem e carro preto
  add(bloco(0.24,0.012,0.42,concreto),-0.22,0.012,0.23);
  add(bloco(0.10,0.03,0.20,preto),-0.22,0.028,0.30);
  add(bloco(0.09,0.025,0.10,preto),-0.22,0.062,0.32);
  // palmeiras e arbustos
  add(arvore3d(o.var*3+1,0.45),-0.42,0.012,0.38);
  add(arvore3d(o.var*3+2,0.45),0.42,0.012,0.38);
  add(arvore3d(o.var*3+3,0.45),-0.42,0.012,-0.35);
  add(cilindro3d(0.025,0.03,arb,6),-0.40,0.012,0.15);
  add(cilindro3d(0.025,0.03,arb,6),0.40,0.012,0.15);
  add(cilindro3d(0.025,0.03,arb,6),-0.40,0.012,-0.10);
}

// Letreiro de ponta a ponta (Méier, Bangu, Madureira): chapa comprida com o nome e, nas pontas, um quadro de outra cor.
function letreiroLoja3d(texto, fundo, letra, largura, altura, sorte) {
  const estilo = Math.floor((sorte || 0) * 3), chave = 'letreiro_' + texto + fundo + letra + estilo;
  const tex = texturaCanvas(chave, 512, 52, (g, w, h) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h);
    if (estilo === 0) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5); }
    if (estilo === 1) { g.fillStyle = letra; g.fillRect(0, 0, 46, h); g.fillRect(w - 46, 0, 46, h); g.fillStyle = fundo; for (const x of [23, w - 23]) { g.beginPath(); g.arc(x, h / 2, 14, 0, 7); g.fill(); } }
    if (estilo === 2) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 0); g.lineTo(90, h); g.lineTo(0, h); g.fill(); }
    g.fillStyle = letra; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const util = w - (estilo === 1 ? 108 : 24), larg = g.measureText(texto).width;
    g.save(); g.translate(w / 2, h / 2 + 2); g.scale(Math.min(util / larg, 1.25), 1); g.fillText(texto, 0, 0); g.restore();
    g.fillStyle = 'rgba(70,55,40,0.13)'; for (let x = 7; x < w; x += 37) g.fillRect(x, 0, 3 + x % 5, h * (0.3 + (x % 7) / 12));   // escorrido de chuva
  }, false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), material3d('ml_' + chave, () => {
    const luz = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissiveMap: tex, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 });
    (g3.matNoite = g3.matNoite || []).push(luz);   // de noite o letreiro acende
    return luz;
  }));
  m.receiveShadow = true;
  return m;
}

// Desempenho: tudo o que é cor lisa (sem textura, sem luz própria) passa a usar UM material só, com a cor guardada em
// cada vértice. Assim a loja pode ter pão, fruta e cadeira de várias cores e custa uma chamada de desenho em vez de vinte.
function pintarPorVertice3d(grupo) {
  const unico = material3d('cor_por_vertice', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
  grupo.traverse(m => {
    const mat = m.material;
    if (!m.isMesh || m.isInstancedMesh || Array.isArray(mat) || !mat.isMeshStandardMaterial || mat.map || mat.vertexColors || mat.transparent
      || mat.metalness > 0.05 || mat.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || mat.emissive.getHex() !== 0) return;
    const geo = m.geometry.clone(), n = geo.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = mat.color.r; c[i * 3 + 1] = mat.color.g; c[i * 3 + 2] = mat.color.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    m.geometry = geo; m.material = unico;
  });
  return grupo;
}

// Interruptor: false volta às lojas, escolas, CIEPs e quartéis de antes
const COMERCIO_ZONA_NORTE = true;
const CORES_PREDIO_RUA = ['#e9d3a0', '#d9a066', '#c9d3b0', '#e6c4b2', '#b9cdd6', '#efe6d2', '#d8b45a', '#c98f7a', '#cfc6b4', '#a9bfa8'];

// Loja de rua completa: prédio (6 formas) + frente aberta do ramo + letreiro + toldo. O grupo já vem virado para a rua (loja3d).
function lojaZonaNorte3d(g, t, o, fechada) {
  const cor = CORES_PREDIO_RUA[Math.floor(rnd(o.var, 660) * CORES_PREDIO_RUA.length)];
  const topo = predioComercial3d(g, t, o, cor);
  frenteDaLoja3d(g, t, o, fechada);
  const corL = COR_LETREIRO[o.tipo] || ['#c62828', '#1565c0', '#2e7d32', '#f9a825'][o.var % 4];
  const letra = corL === '#f9a825' ? '#1a1a1a' : rnd(o.var, 661) < 0.35 ? '#ffe14d' : '#ffffff';
  g.add(pos(letreiroLoja3d((o.nome || OBRAS[o.tipo].nome).toUpperCase(), corL, letra, 0.97, 0.094, rnd(o.var, 662)), 0, 0.3, 0.366));
  if (rnd(o.var, 5) < 0.45) g.add(toldoLoja3d(0.94, ['#c62828', '#1e5bb8', '#2e7d32', '#f2a33a'][o.var % 4], 0.262, 0.362));
  return topo;
}
