// =============================================================
// SAVE.JS — Grava e carrega o jogo no navegador (localStorage).
// O jogo grava sozinho a cada dia que passa e quando você fecha a página.
// =============================================================

function salvarJogo() {
  try {
    const dados = {
      versao: estado.versao,
      dinheiro: estado.dinheiro,
      dia: estado.dia,
      hora: estado.hora,
      velocidade: estado.velocidade,
      objetivo: estado.objetivo,
      ultimoSaldo: estado.ultimoSaldo,
      territorio: estado.territorio,
      influencia: estado.influencia,
      acordos: estado.acordos,
      disputa: estado.disputa,
      operacoes: estado.operacoes,
      diasSemDisputa: estado.diasSemDisputa,
      risco: estado.risco,
      licitacoes: estado.licitacoes,
      diaLicitacoes: estado.diaLicitacoes,
      obrasFantasma: estado.obrasFantasma,
      licitacoesAssinadas: estado.licitacoesAssinadas,
      noticias: estado.noticias,
      preso: estado.preso,
      mandato: estado.mandato,
      // Para cada quadrado: altura, tipo e a construção (sem os valores calculados)
      tiles: estado.tiles.map(t => ({ h: t.h, tipo: t.tipo, obra: t.obra })),
    };
    localStorage.setItem(CONFIG.chaveSave, JSON.stringify(dados));
    mostrarSalvo();
  } catch (erro) {
    console.warn('Não foi possível gravar o jogo:', erro);
  }
}

// Devolve o estado gravado, ou null se não houver (ou se estiver estragado)
function carregarJogo() {
  try {
    const texto = localStorage.getItem(CONFIG.chaveSave);
    if (!texto) return null;
    const dados = JSON.parse(texto);
    // O mapa pode ter mudado de tamanho (v0.1/v0.2 tinham 16 x 16): cada quadrado volta para o mesmo x, y
    const ladoAntigo = Math.round(Math.sqrt((dados.tiles || []).length));
    if (!ladoAntigo || ladoAntigo * ladoAntigo !== dados.tiles.length || ladoAntigo > N) return null;
    const novo = novoEstado();
    novo.dinheiro = dados.dinheiro;
    novo.dia = dados.dia;
    novo.hora = dados.hora;
    novo.velocidade = dados.velocidade ?? 1;
    novo.objetivo = dados.objetivo ?? 0;
    novo.ultimoSaldo = dados.ultimoSaldo ?? 0;
    // Saves antigos (v0.1 e v0.2 prévia) começam com o território novo de 3 facções
    if ((dados.versao || 1) >= 3) {
      for (const campo of ['territorio', 'influencia', 'acordos', 'disputa', 'operacoes', 'diasSemDisputa', 'risco',
        'licitacoes', 'diaLicitacoes', 'obrasFantasma', 'licitacoesAssinadas', 'noticias', 'preso', 'mandato']) {
        if (dados[campo] !== undefined) novo[campo] = dados[campo];
      }
    }
    dados.tiles.forEach((d, i) => {
      const t = novo.tiles[Math.floor(i / ladoAntigo) * N + (i % ladoAntigo)];
      t.h = d.h;
      t.tipo = d.tipo;
      t.obra = d.obra;
    });
    return novo;
  } catch (erro) {
    console.warn('Save inválido, começando do zero:', erro);
    return null;
  }
}

function apagarJogo() {
  try { localStorage.removeItem(CONFIG.chaveSave); } catch (erro) { /* sem problema */ }
}
