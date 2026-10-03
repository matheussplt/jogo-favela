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
  const gravado = carregarJogo();
  iniciarEstado(gravado || novoEstado());
  centralizarCamera();
  montarFerramentas();
  // celular em pé: objetivo e procura começam encolhidos (toque para abrir)
  if (window.innerWidth < 600) document.getElementById('coluna-esquerda').classList.add('recolhida');
  ligarControles();
  if (gravado) {
    avisar(`Bem-vindo de volta! Dia ${estado.dia}.`, 'bom');
  } else {
    abrirAjuda();
  }
  let ultimo = performance.now();
  function quadro(agora) {
    const dt = Math.min(0.1, (agora - ultimo) / 1000);
    ultimo = agora;
    avancarTempo(dt);
    desenharCena(agora);
    atualizarInterface();
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}

iniciar();
