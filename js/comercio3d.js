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


function ciepVaoGeo3d(w,h,vw,vh,r){
  function arredondado(p,W,H,R){
    var hw=W/2, hh=H/2;
    R=Math.min(R,hw-0.0005,hh-0.0005);
    p.moveTo(-hw+R,-hh);
    p.lineTo(hw-R,-hh);
    p.quadraticCurveTo(hw,-hh,hw,-hh+R);
    p.lineTo(hw,hh-R);
    p.quadraticCurveTo(hw,hh,hw-R,hh);
    p.lineTo(-hw+R,hh);
    p.quadraticCurveTo(-hw,hh,-hw,hh-R);
    p.lineTo(-hw,-hh+R);
    p.quadraticCurveTo(-hw,-hh,-hw+R,-hh);
    p.closePath();
  }
  var sh=new THREE.Shape();
  sh.moveTo(-w/2,-h/2);
  sh.lineTo(w/2,-h/2);
  sh.lineTo(w/2,h/2);
  sh.lineTo(-w/2,h/2);
  sh.lineTo(-w/2,-h/2);
  sh.closePath();
  var hole=new THREE.Path();
  arredondado(hole,vw,vh,r);
  sh.holes.push(hole);
  var geo=new THREE.ExtrudeGeometry(sh,{depth:0.03,bevelEnabled:false,curveSegments:10});
  geo.translate(0,0,-0.015);
  return geo;
}

function ciep3d(g,t,o){
  var mConc=matCor('#cfcabd');
  var mGlass=vidroAceso3d('#5f7f8c');
  var mPeit=[matCor('#e3b62c'),matCor('#4f8f4a'),matCor('#3f7fc0')];
  var mAzul=matCor('#2f6fb5');
  var mVidroEsc=vidroAceso3d('#1e2a33');
  var mTelha=matCor('#7a4a3a');
  var mPath=matCor('#b8b3a8');
  var mCourt=matCor('#3f7fc0');
  var mLine=matCor('#f4f4f0');
  var mParede=matCor('#8f8a7e');
  var mCaixa=matCor('#9fb0b5');
  var mRed=matCor('#d94f3d');

  // painel meio-arredondado para peitoril/glass
  function painelGeo(vw,vh,r,baixo){
    var hw=vw/2, hh=vh/2;
    var s=new THREE.Shape();
    if(baixo){
      s.moveTo(-hw+r,-hh);
      s.lineTo(hw-r,-hh);
      s.quadraticCurveTo(hw,-hh,hw,-hh+r);
      s.lineTo(hw,0);
      s.lineTo(-hw,0);
      s.lineTo(-hw,-hh+r);
      s.quadraticCurveTo(-hw,-hh,-hw+r,-hh);
    }else{
      s.moveTo(-hw,0);
      s.lineTo(hw,0);
      s.lineTo(hw,hh-r);
      s.quadraticCurveTo(hw,hh,hw-r,hh);
      s.lineTo(-hw+r,hh);
      s.quadraticCurveTo(-hw,hh,-hw,hh-r);
      s.lineTo(-hw,0);
    }
    s.closePath();
    return new THREE.ShapeGeometry(s,10);
  }

  var geoAndar=ciepVaoGeo3d(0.192,0.25,0.15,0.165,0.05);
  var geoTerreo=ciepVaoGeo3d(0.192,0.27,0.152,0.235,0.06);
  var geoBaixo=painelGeo(0.15,0.165,0.05,true);
  var geoCima=painelGeo(0.15,0.165,0.05,false);

  // térreo aberto: frente e fundo
  for(var i=0;i<5;i++){
    var mx=-0.384+0.192*i;
    var mf=new THREE.Mesh(geoTerreo,mConc);
    pos(mf,mx,0.135,-0.025);
    g.add(mf);
    var mb=new THREE.Mesh(geoTerreo,mConc);
    pos(mb,mx,0.135,-0.415);
    g.add(mb);
  }

  // dois andares com vãos, peitoril colorido e vidro
  for(var f=0;f<2;f++){
    var base=0.27+f*0.25;
    var cy=base+0.125;
    for(var i=0;i<5;i++){
      var mx=-0.384+0.192*i;
      var mf=new THREE.Mesh(geoAndar,mConc);
      pos(mf,mx,cy,-0.025);
      g.add(mf);
      var mb=new THREE.Mesh(geoAndar,mConc);
      pos(mb,mx,cy,-0.415);
      g.add(mb);

      var matP=mPeit[(i+f)%3];

      var pBaixoF=new THREE.Mesh(geoBaixo,matP);
      pos(pBaixoF,mx,cy,-0.03);
      g.add(pBaixoF);
      var pCimaF=new THREE.Mesh(geoCima,mGlass);
      pos(pCimaF,mx,cy,-0.03);
      g.add(pCimaF);

      var pBaixoB=new THREE.Mesh(geoBaixo,matP);
      pos(pBaixoB,mx,cy,-0.41);
      pBaixoB.rotation.y=Math.PI;
      g.add(pBaixoB);
      var pCimaB=new THREE.Mesh(geoCima,mGlass);
      pos(pCimaB,mx,cy,-0.41);
      pCimaB.rotation.y=Math.PI;
      g.add(pCimaB);
    }
  }

  // paredes laterais cegas
  var swL=bloco(0.03,0.77,0.36,mConc);
  pos(swL,-0.465,0,-0.22);
  g.add(swL);
  var swR=bloco(0.03,0.77,0.36,mConc);
  pos(swR,0.465,0,-0.22);
  g.add(swR);

  // laje de cima e caixa d'água
  var laje=bloco(0.96,0.03,0.42,mConc);
  pos(laje,0,0.77,-0.22);
  g.add(laje);
  var caixa=cilindro3d(0.08,0.08,mCaixa,16);
  pos(caixa,0.30,0.804,-0.22);
  g.add(caixa);

  // parede recuada do térreo com mural
  var paredeRec=bloco(0.30,0.19,0.02,mParede);
  pos(paredeRec,0,0.004,-0.22);
  g.add(paredeRec);
  var muralMats=[mRed,mPeit[0],mPeit[1],mPeit[2]];
  var muralX=[-0.105,-0.035,0.035,0.105];
  for(var k=0;k<4;k++){
    var mb=bloco(0.05,0.12,0.006,muralMats[k]);
    pos(mb,muralX[k],0.03,-0.203);
    g.add(mb);
  }

  // muro azul da frente com portão aberto
  var muroL=bloco(0.35,0.07,0.03,mAzul);
  pos(muroL,-0.305,0.004,0.46);
  g.add(muroL);
  var muroR=bloco(0.35,0.07,0.03,mAzul);
  pos(muroR,0.305,0.004,0.46);
  g.add(muroR);
  var pl=placa3d((o&&o.nome)||'CIEP','#f4f4f0','#1e4f9c',0.34);
  pos(pl,-0.305,0.045,0.479);
  g.add(pl);

  // caminho central
  var caminho=bloco(0.10,0.006,0.44,mPath);
  pos(caminho,0,0.004,0.22);
  g.add(caminho);

  // quadra à esquerda
  var quadra=bloco(0.28,0.006,0.24,mCourt);
  pos(quadra,-0.30,0.004,0.20);
  g.add(quadra);
  var lx=[-0.436,-0.164];
  for(var j=0;j<2;j++){
    var ln=bloco(0.008,0.004,0.24,mLine);
    pos(ln,lx[j],0.014,0.20);
    g.add(ln);
  }
  var lz=[0.084,0.316];
  for(var j=0;j<2;j++){
    var ln=bloco(0.256,0.004,0.008,mLine);
    pos(ln,-0.30,0.014,lz[j]);
    g.add(ln);
  }
  var lc=bloco(0.008,0.004,0.216,mLine);
  pos(lc,-0.30,0.014,0.20);
  g.add(lc);

  // biblioteca octogonal à direita
  var bib=cilindro3d(0.13,0.13,mConc,8);
  pos(bib,0.30,0.004,0.20);
  bib.rotation.y=-Math.PI/8;
  g.add(bib);
  var cone=new THREE.Mesh(new THREE.ConeGeometry(0.15,0.055,8),mTelha);
  pos(cone,0.30,0.1655,0.20);
  cone.rotation.y=-Math.PI/8;
  g.add(cone);

  // janelas escuras da biblioteca
  var jf=bloco(0.045,0.055,0.006,mVidroEsc);
  pos(jf,0.30,0.04,0.327);
  g.add(jf);
  var jr=bloco(0.045,0.055,0.006,mVidroEsc);
  pos(jr,0.427,0.04,0.20);
  jr.rotation.y=Math.PI/2;
  g.add(jr);
  var jl=bloco(0.045,0.055,0.006,mVidroEsc);
  pos(jl,0.173,0.04,0.20);
  jl.rotation.y=-Math.PI/2;
  g.add(jl);
  var jb=bloco(0.045,0.055,0.006,mVidroEsc);
  pos(jb,0.30,0.04,0.073);
  jb.rotation.y=Math.PI;
  g.add(jb);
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

  // pilastras brancas entre os portões
  [-0.236, -0.044].forEach(xc => add(pos(bloco(0.022, 0.60, 0.02, branco), xc, 0, 0.056)));

  // platibanda branca
  add(pos(bloco(0.65, 0.08, 0.53, branco), -0.14, 0.598, -0.20));

  add(pos(bloco(0.60, 0.006, 0.47, matTex('laje', '#c4bcae')), -0.14, 0.676, -0.205));   // laje de cima
  add(pos(caixaDaguaSorteada(k => rnd(o.var, k), 2100, 1.1), -0.3, 0.682, -0.32));

  // letreiro
  const letreiro = placa3d('CORPO DE BOMBEIROS', '#b3201f', '#ffffff', 0.56);
  letreiro.scale.y = 0.45;
  add(pos(letreiro, -0.14, 0.638, 0.070));

  // frontão triangular vermelho de moldura branca (fotos do 14º GBM e do quartel de Madureira), com o emblema no meio
  const tri = (w, h, d, mat) => { const f = new THREE.Shape(); f.moveTo(-w / 2, 0); f.lineTo(w / 2, 0); f.lineTo(0, h); f.closePath(); return new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: false }), mat); };
  add(pos(tri(0.66, 0.20, 0.05, branco), -0.14, 0.676, 0.010));
  add(pos(tri(0.50, 0.145, 0.012, verm), -0.14, 0.692, 0.060));
  // emblema redondo dourado
  const emb = cilindro3d(0.042, 0.012, ouro, 20);
  emb.rotation.x = Math.PI / 2;
  add(pos(emb, -0.14, 0.742, 0.073));
  const embMiolo = cilindro3d(0.026, 0.008, verm, 16);
  embMiolo.rotation.x = Math.PI / 2;
  add(pos(embMiolo, -0.14, 0.742, 0.082));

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
    add(bloco(0.74,0.19,0.01,matCor('#6d7073')),0,H2+0.005,0.375);   // costas de chapa cinza e escoras (visto da rua de trás)
    for(const l of [-0.26,0.26]){ const e=bloco(0.014,0.2,0.014,matCor('#55585b')); e.rotation.x=0.6; add(e,l,H2,0.26); }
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
  var semente = (o && o.var !== undefined) ? o.var : 0;
  var nome = (o && o.nome) ? o.nome : 'SUPERMERCADO';
  var add = function(m, x, y, z) { g.add(pos(m, x, y, z)); };

  // Cor da chapa metálica sorteada
  var coresChapa = ['#8fc4e6', '#eef0ee', '#2f63b8', '#f07a2a'];
  var corChapa = coresChapa[Math.floor(rnd(semente, 700) * 4) % 4];
  var matChapa = matTex('metal', corChapa);

  // Materiais principais
  var matEstrutura = matCor('#e8e5dc');
  var matFundo = matCor('#d9d6cc');
  var matBranco = matCor('#f4f2ec');
  var matVidro = vidroAceso3d('#a9cbd6');
  var matGrade = matGrade3d('#f5f5f2');
  var matTelhado = matTex('metal', '#8b8f8c');
  var matAmarelo = matCor('#ffd21f');
  var matVermelho = matCor('#d3202a');
  var matLaranja = matCor('#f07a2a');
  var matPreto = matCor('#202020');
  var matCinza = matCor('#9aa0a4');
  var matAzul = matCor('#1b4fa0');
  var matTaxi = matCor('#ffcf2a');
  var matEscuro = matCor('#1f2a2d');
  var matMeta = matCor('#7b8181');

  // Corpo traseiro e térreo recuado
  add(bloco(0.96, 0.22, 0.50, matFundo), 0, 0, -0.22);
  add(bloco(0.96, 0.28, 0.60, matEstrutura), 0, 0.22, -0.17);

  // Tiras horizontais de chapa na fachada superior
  for (var i = 0; i < 5; i++) {
    add(bloco(0.96, 0.06, 0.018, matChapa), 0, 0.22 + i * 0.06, 0.144);
  }

  // Telhado de chapa cinza
  add(bloco(0.94, 0.02, 0.60, matTelhado), 0, 0.50, -0.17);

  // Exaustores do telhado
  for (var e = 0; e < 3; e++) {
    var ex = -0.30 + e * 0.30;
    add(cilindro3d(0.040, 0.045, matMeta, 10), ex, 0.52, -0.28);
    add(cilindro3d(0.055, 0.012, matCor('#6d7373'), 10), ex, 0.565, -0.28);
  }

  // Ar-condicionados no telhado
  for (var a = 0; a < 2; a++) {
    var ax = (a === 0) ? -0.18 : 0.18;
    add(bloco(0.10, 0.045, 0.075, matCor('#d8dbd6')), ax, 0.52, -0.02);
    add(cilindro3d(0.024, 0.008, matCor('#3a3d3d'), 10), ax, 0.565, -0.02);
  }

  // Losango amarelo atrás do letreiro
  var los = bloco(0.24, 0.24, 0.012, matAmarelo);
  los.rotation.z = Math.PI / 4;
  g.add(pos(los, 0.08485, 0.27515, 0.164));

  // Letreiro principal
  var placa = placa3d(nome.toUpperCase(), '#d3202a', '#ffffff', 0.72);
  placa.scale.y = 1.0;
  g.add(pos(placa, 0, 0.36, 0.185));

  // 4 refletores com braços finos acima do letreiro
  var xsRefl = [-0.30, -0.10, 0.10, 0.30];
  for (var r = 0; r < 4; r++) {
    var rx = xsRefl[r];
    add(bloco(0.008, 0.075, 0.008, matPreto), rx, 0.455, 0.162);
    add(bloco(0.040, 0.018, 0.020, matCor('#2b2b2b')), rx, 0.525, 0.180);
    add(bloco(0.030, 0.014, 0.008, matCor('#fff2a8')), rx, 0.529, 0.199);
  }

  // Pilares brancos do térreo recuado
  var xsPilar = [-0.465, -0.09, 0.09, 0.465];
  for (var p = 0; p < 4; p++) {
    add(bloco(0.040, 0.22, 0.080, matBranco), xsPilar[p], 0, 0.11);
  }

  // Vitrine corrida de vidro aceso
  add(bloco(0.88, 0.17, 0.010, matVidro), 0, 0.02, 0.095);

  // Entrada escura no meio, atrás do vidro
  add(bloco(0.14, 0.17, 0.020, matEscuro), 0, 0.015, 0.055);

  // Moldura branca da entrada
  add(bloco(0.012, 0.18, 0.008, matBranco), -0.07, 0.015, 0.108);
  add(bloco(0.012, 0.18, 0.008, matBranco), 0.07, 0.015, 0.108);
  add(bloco(0.14, 0.012, 0.008, matBranco), 0, 0.184, 0.108);

  // Prateleiras coloridas atrás do vidro (6 blocos)
  var coresPrat = ['#e84a3c', '#f2c230', '#3e9b4f', '#2b6cb0', '#f07a2a', '#7b4bb7'];
  var xsPrat = [-0.36, -0.24, -0.12, 0.12, 0.24, 0.36];
  for (var s = 0; s < 6; s++) {
    add(bloco(0.09, 0.12, 0.030, matCor(coresPrat[s])), xsPrat[s], 0.045, 0.060);
  }

  // 2 cartazes amarelos de oferta com risca vermelha
  var xsCartaz = [-0.30, 0.30];
  for (var c = 0; c < 2; c++) {
    var cx = xsCartaz[c];
    add(bloco(0.08, 0.07, 0.008, matCor('#ffe04a')), cx, 0.09, 0.108);
    add(bloco(0.06, 0.014, 0.008, matVermelho), cx, 0.128, 0.120);
  }

  // Grade branca baixa e portão central
  g.add(pos(planoRep3d(0.32, 0.075, matGrade, 0.12), -0.26, 0.055, 0.27));
  g.add(pos(planoRep3d(0.32, 0.075, matGrade, 0.12), 0.26, 0.055, 0.27));

  var xsPoste = [-0.43, -0.10, 0.10, 0.43];
  for (var q = 0; q < 4; q++) {
    add(bloco(0.012, 0.10, 0.012, matBranco), xsPoste[q], 0, 0.27);
  }

  // Portão central com barras
  var xsBarra = [-0.06, -0.03, 0, 0.03, 0.06];
  for (var b = 0; b < 5; b++) {
    add(bloco(0.008, 0.085, 0.008, matBranco), xsBarra[b], 0.012, 0.27);
  }
  add(bloco(0.15, 0.008, 0.008, matBranco), 0, 0.092, 0.27);
  add(bloco(0.15, 0.008, 0.008, matBranco), 0, 0.022, 0.27);

  // 4 cones/frades laranja e brancos
  var xsCone = [-0.12, 0.03, 0.16, 0.29];
  for (var k = 0; k < 4; k++) {
    var kx = xsCone[k];
    add(cilindro3d(0.030, 0.012, matLaranja, 8), kx, 0, 0.32);
    add(cilindro3d(0.022, 0.035, matBranco, 8), kx, 0.012, 0.32);
    add(cilindro3d(0.015, 0.025, matLaranja, 8), kx, 0.047, 0.32);
    add(cilindro3d(0.010, 0.015, matBranco, 8), kx, 0.072, 0.32);
  }

  // Fila de carrinhos cinza de um lado
  var xsCarr = [-0.42, -0.35, -0.28, -0.21];
  for (var car = 0; car < 4; car++) {
    var ccx = xsCarr[car];
    add(bloco(0.055, 0.036, 0.055, matCinza), ccx, 0.028, 0.315);
    add(bloco(0.060, 0.008, 0.008, matCinza), ccx, 0.066, 0.286);
    add(bloco(0.045, 0.008, 0.045, matPreto), ccx, 0.020, 0.315);
  }

  // 1 moto parada
  var mx = 0.41, mz = 0.33;
  add(bloco(0.016, 0.028, 0.016, matPreto), mx, 0, mz - 0.028);
  add(bloco(0.016, 0.028, 0.016, matPreto), mx, 0, mz + 0.028);
  add(bloco(0.028, 0.022, 0.050, matCor('#b5332a')), mx, 0.018, mz);
  add(bloco(0.024, 0.010, 0.032, matPreto), mx, 0.040, mz - 0.005);
  add(bloco(0.040, 0.008, 0.008, matPreto), mx, 0.062, mz + 0.026);
  add(bloco(0.008, 0.030, 0.008, matCor('#777777')), mx, 0.028, mz + 0.024);

  // Construtor local de táxis
  var fazerTaxi = function (tx, tz) {
    // rodas
    add(bloco(0.022, 0.016, 0.014, matPreto), tx - 0.065, 0, tz - 0.041);
    add(bloco(0.022, 0.016, 0.014, matPreto), tx + 0.065, 0, tz - 0.041);
    add(bloco(0.022, 0.016, 0.014, matPreto), tx - 0.065, 0, tz + 0.041);
    add(bloco(0.022, 0.016, 0.014, matPreto), tx + 0.065, 0, tz + 0.041);

    // carroceria amarela
    add(bloco(0.20, 0.030, 0.090, matTaxi), tx, 0.016, tz);

    // cabine escura
    add(bloco(0.09, 0.020, 0.070, matCor('#344b55')), tx, 0.050, tz);

    // faixa azul no teto
    add(bloco(0.12, 0.008, 0.050, matAzul), tx, 0.074, tz);
  };

  // 2 táxis encostados na frente em z 0.42
  fazerTaxi(-0.26, 0.42);
  fazerTaxi(0.21, 0.42);
}

function shopping3d(g, t, o) {
  const seed = (o && o.var) || 1;
  const nome = ((o && o.nome) || 'SHOPPING').toUpperCase();

  // materiais
  const mCreme  = matCor('#e6dcc4');
  const mJunta  = matCor('#cbbfa4');
  const mBranco = matCor('#f2f1ec');
  const mMetal  = matCor('#e9ece7');
  const mLaje   = matCor('#9b9b97');
  const mAsfalto = matCor('#4a4b4d');
  const mBaseLoja = matCor('#2e4b44');
  const mSinal  = matCor('#212226');

  // bloco principal, quase cego
  g.add(pos(bloco(0.96, 0.62, 0.62, mCreme), 0, 0, -0.16));

  // juntas finas horizontais (frente, fundo e laterais)
  [0.155, 0.31, 0.465].forEach(y => {
    g.add(pos(bloco(0.96, 0.008, 0.008, mJunta), 0, y, 0.154));
    g.add(pos(bloco(0.96, 0.008, 0.008, mJunta), 0, y, -0.474));
    g.add(pos(bloco(0.008, 0.008, 0.62, mJunta), -0.484, y, -0.16));
    g.add(pos(bloco(0.008, 0.008, 0.62, mJunta), 0.484, y, -0.16));
  });
  // juntas verticais
  [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36].forEach(x => {
    g.add(pos(bloco(0.008, 0.62, 0.008, mJunta), x, 0, 0.154));
    g.add(pos(bloco(0.008, 0.62, 0.008, mJunta), x, 0, -0.474));
  });

  // quina frente direita: base de lojinhas + torre curva de vidro verde
  const cx = 0.286, cz = 0.15;
  g.add(pos(cilindro3d(0.20, 0.13, mBaseLoja, 24), cx, 0, cz));
  g.add(pos(cilindro3d(0.20, 0.46, vidroAceso3d('#b6ecd6'), 24), cx, 0.13, cz));
  // 4 aneis brancos
  [0.13, 0.28, 0.43].forEach(y => {
    g.add(pos(cilindro3d(0.204, 0.014, mBranco, 24), cx, y, cz));
  });
  // coroa creme
  g.add(pos(cilindro3d(0.215, 0.08, mCreme, 24), cx, 0.59, cz));

  // toldos coloridos das lojinhas na base curva
  [[-0.62, '#d94f3a'], [0, '#e8b230'], [0.62, '#2f8f5b']].forEach(([ang, cor]) => {
    const aw = bloco(0.11, 0.012, 0.10, matCor(cor));
    aw.rotation.order = 'YXZ';
    aw.rotation.set(0.55, ang, 0);
    const r = 0.222;
    g.add(pos(aw, cx + r * Math.sin(ang), 0.165, cz + r * Math.cos(ang)));
  });

  // entrada: porta larga de vidro escuro
  g.add(pos(bloco(0.40, 0.18, 0.02, matCor('#2b4a43')), -0.22, 0, 0.16));
  g.add(pos(bloco(0.44, 0.02, 0.024, mBranco), -0.22, 0.18, 0.16));
  [-0.36, -0.08].forEach(x => {
    g.add(pos(bloco(0.012, 0.18, 0.012, mBranco), x, 0, 0.176));
  });

  // tenda branca de lona tensionada (2 aguas)
  // dois bicos de lona esticada, como na entrada do shopping de verdade
  [-0.345, -0.095].forEach(x => {
    const bico = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.13, 4, 1, true, Math.PI / 4), mBranco);
    bico.scale.z = 0.72;
    g.add(pos(bico, x, 0.285, 0.245));
  });
  // viga da frente e 2 mastros
  g.add(pos(bloco(0.50, 0.012, 0.012, mBranco), -0.22, 0.212, 0.314));
  [-0.45, 0.01].forEach(x => {
    g.add(pos(cilindro3d(0.012, 0.212, mBranco, 8), x, 0.02, 0.318));
  });

  // 2 paineis de propaganda na fachada
  [[-0.38, '#c94d38'], [-0.22, '#2a6f9b']].forEach(([x, cor], i) => {
    g.add(pos(bloco(0.12, 0.16, 0.016, matCor(cor)), x, 0.34, 0.168));
    g.add(pos(bloco(0.10, 0.02, 0.008, matCor(i ? '#f0cf45' : '#f4e9c8')), x, 0.44, 0.18));
    g.add(pos(bloco(0.08, 0.012, 0.008, matCor('#f4f2ea')), x, 0.39, 0.18));
  });

  // treliça de metal branca passando do teto
  [-0.46, 0.06].forEach(x => {
    g.add(pos(bloco(0.018, 0.20, 0.018, mMetal), x, 0.62, 0.15));
  });
  g.add(pos(bloco(0.54, 0.015, 0.015, mMetal), -0.20, 0.805, 0.15));
  g.add(pos(bloco(0.54, 0.012, 0.012, mMetal), -0.20, 0.762, 0.15));
  [-0.33, -0.07].forEach(x => {
    g.add(pos(bloco(0.012, 0.031, 0.012, mMetal), x, 0.774, 0.15));
  });

  // letreiro grande
  const pl = placa3d(nome, '#f4f4f0', '#1d5f8a', 0.56);
  g.add(pos(pl, -0.20, 0.68, 0.185));

  // laje cinza do topo
  g.add(pos(bloco(0.90, 0.03, 0.56, mLaje), 0, 0.62, -0.16));

  // claraboia comprida de vidro em 2 aguas
  const mClar = vidroAceso3d('#89c3cf');
  const s1 = bloco(0.44, 0.012, 0.13, mClar);
  s1.rotation.x = 0.45;
  g.add(pos(s1, -0.12, 0.678, -0.042));
  const s2 = bloco(0.44, 0.012, 0.13, mClar);
  s2.rotation.x = -0.45;
  g.add(pos(s2, -0.12, 0.678, -0.158));
  g.add(pos(bloco(0.44, 0.012, 0.016, mBranco), -0.12, 0.700, -0.10));

  // 4 caixas de ar-condicionado no topo
  [-0.38, -0.28, -0.18, -0.08].forEach(x => {
    g.add(pos(bloco(0.07, 0.045, 0.06, matCor('#b7bbbd')), x, 0.65, 0.07));
    g.add(pos(cilindro3d(0.022, 0.008, matCor('#6c7173'), 10), x, 0.695, 0.07));
  });

  // estacionamento no fundo da laje: linhas de vaga + 4 carros
  [-0.40, -0.20, 0, 0.20, 0.40].forEach(x => {
    g.add(pos(bloco(0.010, 0.010, 0.20, mBranco), x, 0.65, -0.34));
  });

  // helper local de carro
  function carro(x, z, cor, baseY, ry, taxi) {
    const mCor = matCor(cor);
    const under = bloco(0.18, 0.016, 0.078, mSinal);
    const body  = bloco(0.20, 0.042, 0.088, mCor);
    const cab   = bloco(0.11, 0.032, 0.080, matCor('#2b3a4a'));
    [under, body, cab].forEach(m => { m.rotation.y = ry || 0; });
    g.add(pos(under, x, baseY, z));
    g.add(pos(body, x, baseY + 0.012, z));
    g.add(pos(cab, x, baseY + 0.052, z));
    if (taxi) {
      const faixa = bloco(0.202, 0.012, 0.090, matCor('#1f5fa8'));
      faixa.rotation.y = ry || 0;
      g.add(pos(faixa, x, baseY + 0.030, z));
      const letreiro = bloco(0.03, 0.014, 0.02, mBranco);
      letreiro.rotation.y = ry || 0;
      g.add(pos(letreiro, x, baseY + 0.084, z));
    }
  }

  const coresCarro = ['#c8c8c2', '#36506e', '#a63a30', '#d6cfbf'];
  [-0.30, -0.10, 0.10, 0.30].forEach((x, i) => {
    carro(x, -0.34, coresCarro[i], 0.65, Math.PI / 2, false);
  });

  // calcada clara e rua
  g.add(pos(caixaRep3d(0.98, 0.02, 0.21, matTex('laje', '#dad4c2'), 0.16), 0, 0, 0.255));
  g.add(pos(bloco(0.98, 0.015, 0.12, mAsfalto), 0, 0, 0.42));
  g.add(pos(bloco(0.98, 0.02, 0.008, matCor('#e4e1d6')), 0, 0, 0.364));

  // 2 palmeiras
  g.add(pos(arvore3d(((rnd(seed, 41) * 900) | 0) + 1, 0.42), -0.28, 0.02, 0.34));
  g.add(pos(arvore3d(((rnd(seed, 42) * 900) | 0) + 1, 0.42), 0.13, 0.02, 0.34));

  // frades amarelos (balizadores)
  [-0.44, -0.16, 0.10, 0.42].forEach(x => {
    g.add(pos(cilindro3d(0.016, 0.055, matCor('#e6c21f'), 8), x, 0.02, 0.345));
  });

  // taxi amarelo com faixa azul
  carro(0.30, 0.42, '#f0c419', 0.015, 0, true);
}

function delegacia3d(g, t, o) {
  const v = (o && o.var) || 1;
  const creme = '#efe6cf';
  const amareloOcre = '#d9a62e';

  // Corpo principal: 2 andares (0.60) + laje (0.02)
  const corpo = caixa3d(
    0.92, 0.60, 0.56,
    matFachada('predioReboco', creme, true, v),
    matCor(creme)
  );
  pos(corpo, 0, 0, -0.18);
  g.add(corpo);

  // Barrado de granito
  const base = bloco(0.932, 0.10, 0.572, matCor('#8f8f8a'));
  pos(base, 0, 0, -0.18);
  g.add(base);

  // Laje do telhado
  const matLaje = matTex('laje', '#c4bcae');
  const laje = bloco(0.94, 0.016, 0.58, matLaje);
  pos(laje, 0, 0.604, -0.18);
  g.add(laje);

  // Painel amarelo-ocre revestido como pastilha
  const matPastilha = matCor(amareloOcre);
  const painel = bloco(0.44, 0.70, 0.05, matPastilha);
  pos(painel, 0.21, 0, 0.135);
  g.add(painel);

  // Letreiro DELEGACIA POLICIAL a 60% da altura do painel
  const placaDP = placa3d('DELEGACIA POLICIAL', amareloOcre, '#3c3a36', 0.42);
  pos(placaDP, 0.21, 0.42, 0.164);
  g.add(placaDP);

  // Pórtico amarelo à esquerda do painel
  const matAmarelo = matCor(amareloOcre);
  for (const px of [-0.44, -0.10]) {
    const pilar = bloco(0.05, 0.646, 0.05, matAmarelo);
    pos(pilar, px, 0, 0.135);
    g.add(pilar);
  }
  const viga = bloco(0.39, 0.05, 0.05, matAmarelo);
  pos(viga, -0.27, 0.65, 0.135);
  g.add(viga);

  // Entrada recuada de vidro escuro e janela em fita no 2º andar
  const matVidro = vidroAceso3d('#5b7f90');
  const porta = bloco(0.28, 0.26, 0.008, matVidro);
  pos(porta, -0.27, 0.104, 0.108);
  g.add(porta);

  const janelaFita = bloco(0.28, 0.12, 0.008, matVidro);
  pos(janelaFita, -0.27, 0.40, 0.108);
  g.add(janelaFita);

  // Placa branca com nome da DP e faixa azul por baixo
  const nome = ((o && o.nome) || 'DP').toUpperCase();
  const placaNome = placa3d(nome, '#f7f7f5', '#1c1c1c', 0.30);
  pos(placaNome, -0.27, 0.67, 0.172);
  g.add(placaNome);

  const faixaAzul = bloco(0.30, 0.014, 0.006, matCor('#1f5fa8'));
  pos(faixaAzul, -0.27, 0.614, 0.167);
  g.add(faixaAzul);

  // Pátio de concreto na frente
  const patio = bloco(0.94, 0.012, 0.34, matLaje);
  pos(patio, 0, 0.004, 0.31);
  g.add(patio);

  // Três degraus largos de concreto
  const matDegrau = matCor('#b9b4aa');
  const degrausDep = [0.14, 0.10, 0.06];
  const degrausY = [0.020, 0.050, 0.080];
  for (let i = 0; i < 3; i++) {
    const deg = bloco(0.36, 0.026, degrausDep[i], matDegrau);
    pos(deg, -0.27, degrausY[i], 0.12 + degrausDep[i] / 2);
    g.add(deg);
  }

  // Dois arbustos redondos
  const matArbusto = matCor('#2e6b3a');
  for (const ax of [-0.42, 0.42]) {
    const arb = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 8),
      matArbusto
    );
    pos(arb, ax, 0.016 + 0.05, 0.42);
    g.add(arb);
  }

  // Mastro com bandeira do Brasil
  const matMastro = matCor('#bdbdbd');
  const mastro = cilindro3d(0.005, 0.55, matMastro, 8);
  pos(mastro, 0.44, 0.020, 0.22);
  g.add(mastro);

  const bandeira = bloco(0.16, 0.10, 0.006, matCor('#1c8f3a'));
  pos(bandeira, 0.36, 0.43, 0.22);
  g.add(bandeira);

  const losango = new THREE.Mesh(
    new THREE.PlaneGeometry(0.065, 0.065),
    matCor('#f2d21b')
  );
  losango.rotation.z = Math.PI / 4;
  pos(losango, 0.36, 0.48, 0.227);
  g.add(losango);

  const circulo = new THREE.Mesh(
    new THREE.CircleGeometry(0.015, 12),
    matCor('#1b4fa0')
  );
  pos(circulo, 0.36, 0.48, 0.231);
  g.add(circulo);

  // Viaturas no pátio: duas PC pretas e uma PM azul-clara
  const carrosX = [-0.28, 0, 0.28];
  const carroZ = 0.37;
  const carroY = 0.020;
  const matBranco = matCor('#f2f2f2');

  for (let i = 0; i < 3; i++) {
    const x = carrosX[i];
    const isPM = i === 2;
    const corCarro = isPM ? '#3f9fd8' : '#161616';

    const carro = bloco(0.10, 0.05, 0.20, matCor(corCarro));
    pos(carro, x, carroY, carroZ);
    g.add(carro);

    if (!isPM) {
      // Teto branco
      const teto = bloco(0.08, 0.008, 0.08, matBranco);
      pos(teto, x, carroY + 0.054, carroZ);
      g.add(teto);

      // Portas brancas nas laterais
      for (const sx of [-1, 1]) {
        const portaCarro = bloco(0.004, 0.028, 0.08, matBranco);
        pos(portaCarro, x + sx * 0.056, carroY + 0.006, carroZ);
        g.add(portaCarro);
      }
    } else {
      // Faixa branca lateral da PM
      for (const sx of [-1, 1]) {
        const faixaCarro = bloco(0.004, 0.012, 0.18, matBranco);
        pos(faixaCarro, x + sx * 0.056, carroY + 0.025, carroZ);
        g.add(faixaCarro);
      }
    }

    // Barra de luz vermelha e azul no teto
    const luzVerm = bloco(0.03, 0.012, 0.02, matCor('#d62828'));
    pos(luzVerm, x - 0.017, carroY + 0.066, carroZ);
    g.add(luzVerm);

    const luzAzul = bloco(0.03, 0.012, 0.02, matCor('#1f5fd0'));
    pos(luzAzul, x + 0.017, carroY + 0.066, carroZ);
    g.add(luzAzul);
  }

  // Dois ar-condicionados nas laterais
  const matAC = matCor('#d9d9d9');
  for (const sx of [-1, 1]) {
    const ac = bloco(0.02, 0.04, 0.10, matAC);
    pos(ac, sx * 0.474, 0.36, -0.15);
    g.add(ac);
  }

  // Antena no telhado
  const matAntena = matCor('#888888');
  const haste = cilindro3d(0.005, 0.25, matAntena, 6);
  pos(haste, 0.32, 0.624, -0.35);
  g.add(haste);

  for (const ay of [0.78, 0.84]) {
    const barra = bloco(0.10, 0.008, 0.008, matAntena);
    pos(barra, 0.32, ay, -0.35);
    g.add(barra);
  }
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
const NOMES_NOBRE=['ED. BRISA DO ARPOADOR','ED. DONA MARIETA','ED. IPANEMA SOL','ED. LEBLON MAR','ED. MARIA AUGUSTA','ED. RAINHA DO MAR','ED. JARDIM DE ALÁ','ED. MARÉ MANSINHA',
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
  const and=nivel===2?5:nivel===3?7:11+Math.floor(rnd(o.var,800)*4);
  // Estilos vistos nas fotos da Vieira Souto e da Delfim Moreira (dez/2026): 0 = prédio baixo dos anos 50/60, janela em fita e grelha
  // de concreto, sem varanda; 1 = branco com parapeito maciço em faixas (o mais comum); 2 = granito escuro com quinas redondas e vidro
  // fumê; 3 = novo, com varanda funda de teto de madeira, vidro e plantas. Sorteio pelo lugar, para não juntar iguais.
  const H=ANDAR3D*(and-1),est=(nivel===2?[0,3,0,1]:[1,2,1,3,1,2,3])[(t.x*3+t.y)%(nivel===2?4:7)];
  const cor=[['#f1ece0','#e2c9a4','#dcdcd6'],['#f5f4ef','#ebe6da','#e3e4e2'],['#8d857b','#6f6a66','#a89c8e'],['#d9cfbf','#cfc8bc','#e6dfd2']][est][Math.floor(rnd(o.var,801)*3)];
  const fachada=matOrla3d(cor,est%3),mTopo=matCor(cor);
  const vV=material3d('vidroNobreVerde',()=>new THREE.MeshStandardMaterial({color:'#6fb5a6',roughness:0.1,metalness:0.2,transparent:true,opacity:0.62}));
  const vF=material3d('vidroNobreFume',()=>new THREE.MeshStandardMaterial({color:'#5a4a3c',roughness:0.1,metalness:0.2,transparent:true,opacity:0.6}));
  const vG=est===2?vF:vV;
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
  const pano=matNobreVidro3d(o.var),nA=and-1;
  g.add(caixaNobre3d(0.88,H,0.014,pano).translateY(AT).translateZ(0.154));
  if(est===2)g.add(bloco(0.88,H,0.004,vF).translateY(AT).translateZ(0.166));   // vidro fumê por cima
  const madeira=matCor('#a9713f'),folha=matCor('#3f7a3a'),folha2=matCor('#5c8f45');
  for(let i=0;i<=nA;i++){
    const y=AT+i*ANDAR3D,ultimo=i===nA;
    if(est===0){   // grelha: laje fina, peitoril baixo e montantes
      g.add(bloco(W,ultimo?0.05:0.085,0.05,mTopo).translateY(y-(ultimo?0.05:0.012)).translateZ(0.172));
      continue;
    }
    if(ultimo){g.add(bloco(0.94,0.05,0.10,mTopo).translateY(y-0.05).translateZ(0.19));continue;}
    if(est===1){   // faixa branca maciça de ponta a ponta
      g.add(bloco(0.94,0.022,0.14,mTopo).translateY(y).translateZ(0.215));
      g.add(bloco(0.94,0.082,0.016,mTopo).translateY(y+0.022).translateZ(0.277));
      for(const sx of [-0.462,0.462])g.add(bloco(0.016,0.082,0.12,mTopo).translateX(sx).translateY(y+0.022).translateZ(0.215));
    }else if(est===2){   // faixa de granito que faz a curva na quina
      g.add(bloco(0.70,0.10,0.14,mTopo).translateY(y-0.008).translateZ(0.215));
      for(const sx of [-0.35,0.35]){const c=cilindro3d(0.12,0.10,mTopo,14);c.position.set(sx,y-0.008,0.165);g.add(c);}
      g.add(bloco(0.70,0.03,0.008,vF).translateY(y+0.092).translateZ(0.278));
    }else{   // varanda funda com teto de madeira, vidro e jardineira
      g.add(bloco(0.94,0.03,0.18,mTopo).translateY(y).translateZ(0.235));
      g.add(bloco(0.92,0.008,0.17,madeira).translateY(y-0.012).translateZ(0.235));
      g.add(bloco(0.92,0.07,0.008,vV).translateY(y+0.03).translateZ(0.318));
      for(const sx of [-0.40,0.40])if(rnd(o.var,830+i*2+(sx>0?1:0))<0.7){
        g.add(bloco(0.12,0.03,0.05,mTopo).translateX(sx).translateY(y+0.03).translateZ(0.295));
        const m=new THREE.Mesh(new THREE.IcosahedronGeometry(0.05,0),i%2?folha:folha2);m.scale.set(1.3,0.8,0.8);m.position.set(sx,y+0.085,0.298);g.add(m);}
    }
  }
  if(est===0)for(const sx of [-0.455,-0.152,0.152,0.455])g.add(bloco(0.03,H,0.05,mTopo).translateX(sx).translateY(AT).translateZ(0.176));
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
  g.add(pos(planoRep3d(0.34,0.13,matGrade3d('#1c1c1c'),0.12),-0.30,0.075,0.475));   // grade preta de ferro, como nas fotos
  let sp=t.x*7+3;while(rnd(sp,1)>=0.25)sp++;   // semente que dá palmeira
  g.add(pos(arvore3d(sp,0.62),-0.32,0.012,0.36));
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

// ---------- RUA DE COMÉRCIO DE MADUREIRA E DO MÉIER (dez/2026) ----------
// PAINEL GIGANTE que tapa o 2º andar (fotos da Estrada do Portela): chapa com o nome enorme, o ramo e refletores em braço.
const PAINEL_GIGANTE = true;
function painelFachada3d(g, t, o, forma) {
  const nome = (o.nome || OBRAS[o.tipo].nome).toUpperCase();
  const estilo = [0, 2, 4, 1, 3][(t.x + t.y * 2 + (rnd(o.var, 681) < 0.3 ? 1 : 0)) % 5];   // pela posição: vizinho nunca repete a cor em fila

  const palForte = ['#c62828', '#1565c0', '#2e7d32', '#6a1b9a', '#ef6c00'];
  let corFundo, corLetra, corContorno, corLinha, corDetalhe;

  if (estilo === 0) {
    corFundo = palForte[Math.floor(rnd(o.var, 682) * palForte.length)];
    corLetra = '#f5c542';
    corContorno = '#6b4e10';
    corLinha = '#f5c542';
    corDetalhe = '#f5c542';
  } else if (estilo === 1) {
    corFundo = '#ffffff';
    corLetra = '#d32f2f';
    corContorno = '#7f0000';
    corLinha = '#ffffff';
    corDetalhe = '#d32f2f';
  } else if (estilo === 2) {
    corFundo = '#ffeb3b';
    corLetra = '#111111';
    corContorno = '#d32f2f';
    corLinha = '#111111';
    corDetalhe = '#d32f2f';
  } else if (estilo === 3) {
    corFundo = '#0b2a6b';
    corLetra = '#ffffff';
    corContorno = '#06173d';
    corLinha = '#ffffff';
    corDetalhe = '#8fb8ff';
  } else {
    const iA = Math.floor(rnd(o.var, 682) * palForte.length);
    let iB = Math.floor(rnd(o.var, 683) * palForte.length);
    if (iB === iA) iB = (iB + 1) % palForte.length;
    corFundo = palForte[iA];
    corDetalhe = palForte[iB];
    corLetra = '#ffffff';
    corContorno = '#111111';
    corLinha = '#ffffff';
  }

  const ramoMap = {
    roupa: 'MODA MASCULINA • FEMININA • INFANTIL',
    celular: 'CAPINHAS • PELÍCULAS • CONSERTO',
    farmacia: 'GENÉRICOS • PERFUMARIA • ENTREGA',
    padaria: 'PÃO QUENTINHO TODA HORA',
    mercadinho: 'PREÇO BOM TODO DIA',
    acougue: 'CARNES SELECIONADAS',
    salao: 'CORTE • BARBA • ESCOVA',
    hortifruti: 'FRUTAS E LEGUMES FRESCOS',
    bebidas: 'ATACADO E VAREJO',
    oficina: 'PEÇAS E SERVIÇOS',
    lanchonete: 'SALGADO + REFRESCO',
    outro: 'ENTREGAMOS NA SUA CASA'
  };
  const ramo = ramoMap[o.tipo] || ramoMap.outro;

  const chave = 'pf_' + nome + '_' + (o.tipo || 'x') + '_' + estilo + '_' + corFundo + '_' + corLetra + '_' + corDetalhe;

  const tex = texturaCanvas(chave, 512, 190, (c, w, h) => {
    c.clearRect(0, 0, w, h);

    // fundo por estilo
    if (estilo === 0) {
      c.fillStyle = corFundo;
      c.fillRect(0, 0, w, h);
      const grad = c.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, 'rgba(255,255,255,0.22)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.02)');
      grad.addColorStop(1, 'rgba(0,0,0,0.16)');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
    } else if (estilo === 1) {
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#d32f2f';
      c.fillRect(0, h - 28, w, 28);
    } else if (estilo === 2) {
      c.fillStyle = '#ffeb3b';
      c.fillRect(0, 0, w, h);
      const grad = c.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.5, w * 0.65);
      grad.addColorStop(0, 'rgba(255,255,255,0.35)');
      grad.addColorStop(1, 'rgba(255,160,0,0.15)');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
    } else if (estilo === 3) {
      c.fillStyle = '#0b2a6b';
      c.fillRect(0, 0, w, h);
      c.save();
      c.strokeStyle = 'rgba(255,255,255,0.12)';
      c.lineWidth = 28;
      for (let i = -h; i < w + h; i += 64) {
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + h, h);
        c.stroke();
      }
      c.restore();
    } else {
      c.fillStyle = corFundo;
      c.fillRect(0, 0, w, h);
      c.beginPath();
      c.moveTo(0, h);
      c.lineTo(w, 0);
      c.lineTo(w, h);
      c.closePath();
      c.fillStyle = corDetalhe;
      c.fill();
    }

    // divide o nome em até 2 linhas
    let linhas = [nome];
    if (nome.length > 14) {
      let melhor = -1;
      let melhorDist = 1e9;
      for (let i = 0; i < nome.length; i++) {
        if (nome[i] === ' ') {
          const d = Math.abs(i - nome.length / 2);
          if (d < melhorDist) {
            melhorDist = d;
            melhor = i;
          }
        }
      }
      if (melhor > 0) {
        linhas = [nome.slice(0, melhor).trim(), nome.slice(melhor + 1).trim()];
      } else {
        const meio = Math.floor(nome.length / 2);
        linhas = [nome.slice(0, meio), nome.slice(meio)];
      }
    }

    // tamanho para caber em 90%
    let size = linhas.length > 1 ? 64 : 80;
    const maxW = w * 0.9;
    while (size > 20) {
      c.font = 'bold ' + size + 'px Arial, sans-serif';
      let maior = 0;
      for (let i = 0; i < linhas.length; i++) {
        maior = Math.max(maior, c.measureText(linhas[i]).width);
      }
      if (maior <= maxW) break;
      size -= 2;
    }

    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold ' + size + 'px Arial, sans-serif';
    c.lineJoin = 'round';
    c.shadowColor = 'rgba(0,0,0,0.45)';
    c.shadowBlur = 6;
    c.shadowOffsetY = 3;

    if (estilo === 0) {
      c.fillStyle = corLetra;
      c.strokeStyle = corContorno;
      c.lineWidth = Math.max(4, size * 0.09);
    } else if (estilo === 1) {
      c.fillStyle = corLetra;
      c.strokeStyle = corContorno;
      c.lineWidth = Math.max(2, size * 0.04);
    } else if (estilo === 2) {
      c.fillStyle = corLetra;
      c.strokeStyle = corContorno;
      c.lineWidth = Math.max(3, size * 0.06);
    } else if (estilo === 3) {
      c.fillStyle = corLetra;
      c.strokeStyle = corContorno;
      c.lineWidth = Math.max(4, size * 0.07);
    } else {
      c.fillStyle = corLetra;
      c.strokeStyle = corContorno;
      c.lineWidth = Math.max(5, size * 0.08);
    }

    const mainH = h - 28;
    const cy = mainH / 2;
    if (linhas.length === 1) {
      c.strokeText(linhas[0], w / 2, cy + 2);
      c.fillText(linhas[0], w / 2, cy + 2);
    } else {
      const gap = size * 1.02;
      const y1 = cy - gap / 2;
      const y2 = cy + gap / 2;
      c.strokeText(linhas[0], w / 2, y1);
      c.fillText(linhas[0], w / 2, y1);
      c.strokeText(linhas[1], w / 2, y2);
      c.fillText(linhas[1], w / 2, y2);
    }

    c.shadowColor = 'transparent';
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;

    // estrela OFERTA estilo 2
    if (estilo === 2) {
      const cx = w - 44;
      const cyS = 42;
      const R = 38;
      c.save();
      c.translate(cx, cyS);
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + i * Math.PI / 5;
        const r = (i % 2 === 0) ? R : R * 0.45;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
      c.fillStyle = '#d32f2f';
      c.strokeStyle = '#7f0000';
      c.lineWidth = 2;
      c.fill();
      c.stroke();
      c.font = 'bold 15px Arial, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#000000';
      c.lineWidth = 2;
      c.strokeText('OFERTA', 0, 1);
      c.fillText('OFERTA', 0, 1);
      c.restore();
    }

    // linha pequena embaixo
    let s2 = 24;
    c.font = 'bold ' + s2 + 'px Arial, sans-serif';
    while (s2 > 10 && c.measureText(ramo).width > w * 0.9) {
      s2--;
      c.font = 'bold ' + s2 + 'px Arial, sans-serif';
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = corLinha;
    c.strokeStyle = 'rgba(0,0,0,0.35)';
    c.lineWidth = 2;
    c.strokeText(ramo, w / 2, h - 14);
    c.fillText(ramo, w / 2, h - 14);

    // escorridos de chuva
    c.save();
    c.strokeStyle = 'rgba(70,55,40,0.12)';
    c.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      const x = rnd(o.var, 700 + i * 3) * w;
      const len = 20 + rnd(o.var, 701 + i * 3) * 80;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, len);
      c.stroke();
    }
    c.restore();

    // emendas verticais a cada 128px
    c.save();
    c.strokeStyle = 'rgba(0,0,0,0.10)';
    c.lineWidth = 1;
    for (let x = 128; x < w; x += 128) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    c.restore();
  }, false);

  const mat = material3d('painelFachada_' + chave, () => {
    const m = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.55,
      emissiveMap: tex,
      emissive: new THREE.Color('#8f8a80'),
      emissiveIntensity: 0
    });
    (g3.matNoite = g3.matNoite || []).push(m);
    return m;
  });

  // painel
  const painel = new THREE.Mesh(new THREE.PlaneGeometry(0.97, 0.36), mat);
  pos(painel, 0, 0.44, 0.468);
  g.add(painel);

  // caixa detrás
  const fundo = bloco(0.97, 0.36, 0.02, matCor(corFundo));
  pos(fundo, 0, 0.26, 0.455);
  g.add(fundo);

  // 2 braços laterais
  for (const sx of [-0.44, 0.44]) {
    const braco = bloco(0.025, 0.03, 0.09, matCor('#777777'));
    pos(braco, sx, 0.425, 0.405);
    g.add(braco);
  }

  // 3 refletores em braço
  for (const sx of [-0.30, 0, 0.30]) {
    const haste = cilindro3d(0.005, 0.072, matCor('#888888'), 6);
    pos(haste, sx, 0.62, 0.47);
    haste.rotation.x = Math.atan2(0.06, 0.04);
    g.add(haste);

    const caixinha = bloco(0.05, 0.02, 0.03, matCor('#3a3a3a'));
    pos(caixinha, sx, 0.65, 0.53);
    g.add(caixinha);
  }

  // bandeirola opcional
  if (forma === 4 && rnd(o.var, 684) < 0.6) {
    const band = bloco(0.02, 0.24, 0.10, matCor(corLetra));
    pos(band, 0.47, 0.66, 0.42);
    g.add(band);
  }
}

// junta geometrias com uma cor por peça (cor por vértice): [geometria, x, y, z, '#cor', rx, ry, rz]
function juntarCor3d(partes) {
  const geo = juntarGeo3d(partes.map(([g, x, y, z, , rx, ry, rz]) => [g, x, y, z, rx, ry, rz])), cores = [], c = new THREE.Color();
  for (const [g, , , , cor] of partes) { c.set(cor); const n = g.index ? g.index.count : g.attributes.position.count; for (let i = 0; i < n; i++) cores.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  return geo;
}

// CAMELÔS (fotos do calçadão de Madureira): tenda azul com roupa pendurada, guarda-sol, carrocinha, arara, canga no chão e
// cestos de arame. Só geometrias: quem espalha pela calçada é montarVidaDoSuburbio3d (desenho3d.js), tudo instanciado.
function geosCamelo3d() {
  const P = (arr, geo, x, y, z, col, rx, ry, rz) => {
    if (rx !== undefined) arr.push([geo, x, y, z, col, rx, ry, rz]);
    else arr.push([geo, x, y, z, col]);
  };
  const B = (arr, w, h, d, x, y, z, col, rx, ry, rz) =>
    P(arr, new THREE.BoxGeometry(w, h, d), x, y, z, col, rx, ry, rz);
  const C = (arr, rt, rb, h, seg, x, y, z, col, rx, ry, rz) =>
    P(arr, new THREE.CylinderGeometry(rt, rb, h, seg), x, y, z, col, rx, ry, rz);

  // ---------- TENDA ----------
  const tendaBase = [];
  // 4 pés cinza (altura 0.146 para não coplanar com teto)
  const px = [-0.12, 0.12], pz = [-0.06, 0.06];
  for (const x of px) for (const z of pz)
    B(tendaBase, 0.012, 0.146, 0.012, x, 0.073, z, '#8d9094');
  // Mesa com pano escuro (topo em 0.045)
  B(tendaBase, 0.24, 0.008, 0.11, 0, 0.041, 0, '#3d4047');
  // 10 caixinhas coloridas em 2 filas
  const coresTenda = ['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa',
                      '#fb8c00','#f06292','#00acc1','#ff7043','#7cb342'];
  let idx = 0;
  for (let f = 0; f < 2; f++) {
    for (let i = 0; i < 5; i++) {
      const x = -0.08 + i * 0.04;
      const z = f === 0 ? -0.025 : 0.025;
      B(tendaBase, 0.022, 0.014, 0.022, x, 0.051, z, coresTenda[idx++]);
    }
  }
  // Barras de roupa: fundo e laterais
  B(tendaBase, 0.26, 0.004, 0.004, 0, 0.14, -0.06, '#8d9094');
  B(tendaBase, 0.004, 0.004, 0.14, -0.12, 0.14, 0, '#8d9094');
  B(tendaBase, 0.004, 0.004, 0.14, 0.12, 0.14, 0, '#8d9094');
  // 4 roupas no fundo
  const coresRoupa = ['#ffffff','#212121','#e53935','#fdd835',
                      '#1e88e5','#f06292','#43a047','#fb8c00'];
  const xsFundo = [-0.09, -0.03, 0.03, 0.09];
  for (let i = 0; i < 4; i++)
    B(tendaBase, 0.026, 0.05, 0.006, xsFundo[i], 0.115, -0.06, coresRoupa[i]);
  // 4 roupas laterais (2 de cada lado)
  for (let s = 0; s < 2; s++) {
    const sx = s === 0 ? -0.12 : 0.12;
    for (let j = 0; j < 2; j++) {
      const z = -0.02 + j * 0.04;
      B(tendaBase, 0.026, 0.05, 0.006, sx, 0.115, z, coresRoupa[4 + s * 2 + j], 0, Math.PI / 2);
    }
  }
  // Cartaz amarelo na frente
  B(tendaBase, 0.035, 0.025, 0.004, 0, 0.12, 0.071, '#ffe94a');

  // Lona da tenda: pirâmide 0.30 x 0.18, base y=0.15, topo 0.205
  const tendaLona = [];
  const coneTenda = new THREE.ConeGeometry(1, 1, 4);
  coneTenda.rotateY(Math.PI / 4);
  coneTenda.scale(0.15 * Math.SQRT2, 0.055, 0.09 * Math.SQRT2);
  P(tendaLona, coneTenda, 0, 0.1775, 0, '#ffffff');
  // Saia de 0.022 em volta (topo em 0.146, folga 0.004 do teto)
  B(tendaLona, 0.30, 0.022, 0.006, 0, 0.135, -0.09, '#ffffff');
  B(tendaLona, 0.30, 0.022, 0.006, 0, 0.135, 0.09, '#ffffff');
  B(tendaLona, 0.006, 0.022, 0.18, -0.15, 0.135, 0, '#ffffff');
  B(tendaLona, 0.006, 0.022, 0.18, 0.15, 0.135, 0, '#ffffff');

  // ---------- GUARDA-SOL ----------
  const guardaBase = [];
  // Mesa dobrável 0.15 x 0.09, topo em 0.045
  B(guardaBase, 0.15, 0.008, 0.09, 0, 0.041, 0, '#d7d7d7');
  const gx = [-0.065, 0.065], gz = [-0.035, 0.035];
  for (const x of gx) for (const z of gz)
    B(guardaBase, 0.01, 0.04, 0.01, x, 0.02, z, '#b0b4b8');
  // 9 mercadorias: 6 caixinhas + 3 bolinhas
  const coresGuarda = ['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa',
                       '#fb8c00','#f06292','#00acc1','#ff7043'];
  for (let i = 0; i < 9; i++) {
    const x = (i % 3 - 1) * 0.045;
    const z = (Math.floor(i / 3) - 1) * 0.025;
    if (i < 6) B(guardaBase, 0.022, 0.014, 0.022, x, 0.051, z, coresGuarda[i]);
    else C(guardaBase, 0.012, 0.012, 0.012, 5, x, 0.05, z, coresGuarda[i]);
  }
  // Haste branca até y=0.17
  C(guardaBase, 0.005, 0.005, 0.17, 6, 0, 0.085, 0, '#ffffff');
  // Banquinho branco atrás
  B(guardaBase, 0.05, 0.01, 0.05, 0, 0.03, -0.07, '#ffffff');
  for (const x of [-0.018, 0.018]) for (const z of [-0.088, -0.052])
    B(guardaBase, 0.008, 0.03, 0.008, x, 0.015, z, '#ffffff');

  // Lona guarda-sol redondo: 10 gomos alternados
  const guardaLona = [];
  const gAng = Math.PI * 2 / 10;
  for (let i = 0; i < 10; i++) {
    const ang = i * gAng;
    const col = i % 2 === 0 ? '#ffffff' : '#d8d8d8';
    const geo = new THREE.ConeGeometry(0.12, 0.045, 1, 1, true, ang, gAng);
    P(guardaLona, geo, 0, 0.1725, 0, col);
  }
  // Saia baixa em 10 lados
  for (let i = 0; i < 10; i++) {
    const ang = i * gAng;
    const col = i % 2 === 0 ? '#ffffff' : '#d8d8d8';
    const x = 0.12 * Math.sin(ang);
    const z = 0.12 * Math.cos(ang);
    B(guardaLona, 0.075, 0.022, 0.004, x, 0.135, z, col, 0, ang);
  }

  // ---------- CARROCINHA ----------
  const carrocaBase = [];
  // Caixa inox base y=0.035
  B(carrocaBase, 0.15, 0.05, 0.07, 0, 0.06, 0, '#c9ced2');
  // 2 rodas pretas (eixo x)
  for (const x of [-0.08, 0.08])
    C(carrocaBase, 0.024, 0.024, 0.012, 8, x, 0.024, 0, '#111111', 0, 0, Math.PI / 2);
  // 2 puxadores
  for (const x of [-0.04, 0.04])
    B(carrocaBase, 0.008, 0.008, 0.06, x, 0.07, 0.06, '#b0b4b8');
  // Tampo (embutido 0.001 no corpo)
  B(carrocaBase, 0.16, 0.006, 0.08, 0, 0.087, 0, '#dfe3e6');
  // Panela
  C(carrocaBase, 0.02, 0.02, 0.02, 8, 0, 0.099, 0, '#4a4a4a');
  // Frascos vermelho e amarelo
  C(carrocaBase, 0.008, 0.008, 0.02, 6, 0.05, 0.099, 0.02, '#e53935');
  C(carrocaBase, 0.008, 0.008, 0.02, 6, 0.05, 0.099, -0.02, '#fdd835');
  // Isopor branco ao lado no chão
  B(carrocaBase, 0.04, 0.03, 0.03, 0.11, 0.015, 0.02, '#ffffff');
  // Botijão azul embaixo
  C(carrocaBase, 0.012, 0.012, 0.03, 6, -0.05, 0.015, 0, '#1e88e5');
  // Haste até y=0.17
  C(carrocaBase, 0.005, 0.005, 0.17, 6, -0.03, 0.085, 0, '#b9bdc2');

  // Lona carrocinha: raio 0.11, gomos branco e creme
  const carrocaLona = [];
  const cAng = Math.PI * 2 / 10;
  for (let i = 0; i < 10; i++) {
    const ang = i * cAng;
    const col = i % 2 === 0 ? '#ffffff' : '#fff2c0';
    const geo = new THREE.ConeGeometry(0.11, 0.045, 1, 1, true, ang, cAng);
    P(carrocaLona, geo, 0, 0.1725, 0, col);
  }
  for (let i = 0; i < 10; i++) {
    const ang = i * cAng;
    const col = i % 2 === 0 ? '#ffffff' : '#fff2c0';
    const x = 0.11 * Math.sin(ang);
    const z = 0.11 * Math.cos(ang);
    B(carrocaLona, 0.069, 0.022, 0.004, x, 0.135, z, col, 0, ang);
  }

  // ---------- ARARA ----------
  const arara = [];
  // 2 pés e barra
  B(arara, 0.008, 0.10, 0.008, -0.085, 0.05, 0, '#b9bdc2');
  B(arara, 0.008, 0.10, 0.008, 0.085, 0.05, 0, '#b9bdc2');
  B(arara, 0.17, 0.006, 0.006, 0, 0.10, 0, '#b9bdc2');
  // 9 roupas coloridas
  const coresArara = ['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa',
                      '#fb8c00','#f06292','#00acc1','#ff7043'];
  for (let i = 0; i < 9; i++) {
    const x = -0.08 + i * 0.02;
    B(arara, 0.016, 0.055, 0.03, x, 0.0725, 0, coresArara[i]);
  }

  // ---------- CANGA ----------
  const canga = [];
  // Pano azul-escuro no chão
  B(canga, 0.20, 0.004, 0.12, 0, 0.002, 0, '#1a3a6b');
  // 15 mercadorias 5x3
  const coresCanga = ['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa',
                      '#fb8c00','#f06292','#00acc1','#ff7043','#7cb342',
                      '#ab47bc','#29b6f6','#ffca28','#ef5350','#66bb6a'];
  let ci = 0;
  for (let c = 0; c < 5; c++) {
    for (let r = 0; r < 3; r++) {
      const x = -0.08 + c * 0.04;
      const z = -0.04 + r * 0.04;
      B(canga, 0.022, 0.01, 0.022, x, 0.008, z, coresCanga[ci++]);
    }
  }

  // ---------- CESTOS ----------
  const cestos = [];
  const coresCesto = ['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa',
                      '#fb8c00','#f06292','#00acc1','#ff7043'];
  let ce = 0;
  for (let b = 0; b < 3; b++) {
    const bx = (b - 1) * 0.06;
    // Cesto branco de arame
    B(cestos, 0.05, 0.045, 0.04, bx, 0.0425, 0, '#eceff1');
    // 4 pés (altura 0.022 para embutir no cesto)
    for (const x of [-0.018, 0.018]) for (const z of [-0.015, 0.015])
      B(cestos, 0.006, 0.022, 0.006, bx + x, 0.011, z, '#eceff1');
    // 3 mercadorias até cima
    for (let g = 0; g < 3; g++) {
      const gx2 = bx + (g - 1) * 0.015;
      B(cestos, 0.015, 0.012, 0.015, gx2, 0.07, 0, coresCesto[ce++]);
    }
  }
  // Cartaz amarelo em pé no cesto do meio
  B(cestos, 0.03, 0.04, 0.004, 0, 0.084, 0.022, '#ffe94a');

  return {
    tendaBase: juntarCor3d(tendaBase),
    tendaLona: juntarCor3d(tendaLona),
    guardaBase: juntarCor3d(guardaBase),
    guardaLona: juntarCor3d(guardaLona),
    carrocaBase: juntarCor3d(carrocaBase),
    carrocaLona: juntarCor3d(carrocaLona),
    arara: juntarCor3d(arara),
    canga: juntarCor3d(canga),
    cestos: juntarCor3d(cestos)
  };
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
  const forma = Math.floor(rnd(o.var, 611) * 6);
  if (PAINEL_GIGANTE && t && t.area !== 'favela' && [1, 3, 4].includes(forma) && rnd(o.var, 685) < 0.65) painelFachada3d(g, t, o, forma);
  else g.add(pos(letreiroLoja3d((o.nome || OBRAS[o.tipo].nome).toUpperCase(), corL, letra, 0.97, 0.094, rnd(o.var, 662)), 0, 0.3, 0.366));
  if (rnd(o.var, 5) < 0.45) g.add(toldoLoja3d(0.94, ['#c62828', '#1e5bb8', '#2e7d32', '#f2a33a'][o.var % 4], 0.262, 0.362));
  return topo;
}
