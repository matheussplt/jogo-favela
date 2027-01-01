// =============================================================
// MAIN.JS — Liga tudo e faz o jogo rodar (o "motor").
// =============================================================

function iniciarEstado(novo) {
  estado = novo;
  ordem = ordemDeDesenho();
  cantosBase.clear(); // alturas dos cantos do terreno (recalculadas na hora de desenhar)
  ui.selecionado = null;
  ui.hover = null;
  if (estado.diaLicitacoes < 0) gerarLicitacoes();
  recalcular();
  estado.popMaxima = Math.max(estado.popMaxima || 0, resumo().populacao);
  if (estado.noticias.length) mostrarManchete(estado.noticias[0]);
  else noticiar(`Novo prefeito toma posse e promete "o morro mais bonito do Rio"; ${POLITICOS.deputado} já pediu uma secretaria`);
  if (estado.preso) mostrarPrisao();
}

function iniciar() {
  ajustarTamanho();
  // o motor 3D (se o navegador tiver WebGL); a escolha 3D/clássico fica guardada no navegador
  try { ui.modo3d = localStorage.getItem('morro-acima-modo') !== 'classico'; } catch (e) { ui.modo3d = true; }
  if (!iniciar3d()) ui.modo3d = false;
  document.body.classList.toggle('modo3d', modo3dAtivo());
  if (g3.ok) document.getElementById('txt-qualidade').textContent = qualidade3d().nome;
  const gravado = carregarJogo();
  iniciarEstado(gravado || novoEstado());
  centralizarCamera();
  montarFerramentas();
  // celular em pé: objetivo e procura começam encolhidos (toque para abrir)
  if (window.innerWidth < 600) document.getElementById('coluna-esquerda').classList.add('recolhida');
  ligarControles();
  // trocou de mapa na janela de início: ela abre de novo para escolher como começar
  let abrirInicio = false;
  try { abrirInicio = sessionStorage.getItem('morro-acima-abrir-inicio') === '1'; sessionStorage.removeItem('morro-acima-abrir-inicio'); } catch (e) {}
  if (gravado && !abrirInicio) {
    avisar(`Bem-vindo de volta! Dia ${estado.dia}.`, 'bom');
  } else {
    abrirAjuda();
  }
  let ultimo = performance.now();
  let custoMedio = 0, contaQuadros = 0;
  function quadro(agora) {
    const dt = Math.min(0.1, (agora - ultimo) / 1000);
    ultimo = agora;
    avancarTempo(dt);
    // aparelho lento (desenho demorando mais de 28 ms)? desenha um quadro sim, um não — o jogo continua igual
    contaQuadros++;
    if (custoMedio < 28 || contaQuadros % 2 === 0) {
      const t0 = performance.now();
      if (modo3dAtivo()) desenharCena3d(agora); else desenharCena(agora);
      custoMedio = custoMedio * 0.9 + (performance.now() - t0) * 0.1;
    }
    atualizarInterface();
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}

iniciar();
