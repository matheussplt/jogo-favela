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
