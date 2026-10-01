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
    if (!dados.tiles || dados.tiles.length !== N * N) return null;
    const novo = novoEstado();
    novo.dinheiro = dados.dinheiro;
    novo.dia = dados.dia;
    novo.hora = dados.hora;
    novo.velocidade = dados.velocidade ?? 1;
    novo.objetivo = dados.objetivo ?? 0;
    novo.ultimoSaldo = dados.ultimoSaldo ?? 0;
    // saves da v0.1 não têm território: usam o inicial
    novo.territorio = { ...TERRITORIO_INICIAL, ...(dados.territorio || {}) };
    dados.tiles.forEach((d, i) => {
      novo.tiles[i].h = d.h;
      novo.tiles[i].tipo = d.tipo;
      novo.tiles[i].obra = d.obra;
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
