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
      popMaxima: estado.popMaxima,
      mudancasSuburbio: estado.mudancasSuburbio,
      areas: estado.areas,
      viuCalor: estado.viuCalor,
      modoTeste: estado.modoTeste,
      // (27/12) vias desenhadas pelo jogador no mapa real (linha + tipo) e as vias reais trocadas de tipo
      vias: estado.vias, viasTrocadas: estado.viasTrocadas, becos: estado.becos, rotatorias: estado.rotatorias, travessias: estado.travessias, demolicoes: estado.demolicoes, zonas: estado.zonas, setas: estado.setas, semaforos: estado.semaforos,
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
    novo.vias = dados.vias || [];
    novo.viasTrocadas = dados.viasTrocadas || {};
    novo.rotatorias = dados.rotatorias || [];
    novo.becos = dados.becos || [];
    // Saves antigos (v0.1 e v0.2 prévia) começam com o território novo de 3 facções
    if ((dados.versao || 1) >= 3) {
      for (const campo of ['territorio', 'influencia', 'acordos', 'disputa', 'operacoes', 'diasSemDisputa', 'risco',
        'licitacoes', 'diaLicitacoes', 'obrasFantasma', 'licitacoesAssinadas', 'noticias', 'preso', 'mandato',
        'popMaxima', 'mudancasSuburbio', 'areas', 'viuCalor', 'modoTeste']) {
        if (dados[campo] !== undefined) novo[campo] = dados[campo];
      }
    }
    // v0.5: entraram 2 objetivos novos (esgoto e escola) antes de "Bata uma laje"
    if ((dados.versao || 1) < 6 && novo.objetivo >= 11) novo.objetivo += 2;
    if ((dados.versao || 1) < 8) {
      novo.noticias.unshift({ texto: 'Prefeitura cria o "valor do terreno": perto do morro é barato, longe é caro; prédio com portaria só em bairro valorizado', dia: novo.dia, jornal: 'O Extrato' });
    }
    if ((dados.versao || 1) < 6) {
      novo.noticias.unshift({ texto: 'Nova lei: casa do subúrbio só cresce com esgoto; prédio precisa de escola. Prefeito promete "saneamento para ontem"', dia: novo.dia, jornal: 'O Extrato' });
    }
    dados.tiles.forEach((d, i) => {
      const t = novo.tiles[Math.floor(i / ladoAntigo) * N + (i % ladoAntigo)];
      t.h = d.h;
      // v0.6: no mapa 24x24 a borda x = 23 / y = 23 era a orla; agora é uma rua comum (o tipo é o mesmo: 'rua')
      if (!(t.tipo === 'canal' || t.tipo === 'trilho')) t.tipo = d.tipo;
      if (t.tipo === 'rua') t.area = 'asfalto';          // rua nova feita pelo jogador
      else if (t.tipoOriginal === 'rua') t.area = 'suburbio';
      t.obra = d.obra;
      // v0.3: casas do subúrbio usavam a escada da favela (até nível 5); agora o máximo é 4
      if (t.obra && t.obra.tipo === 'casa' && t.area === 'suburbio') t.obra.nivel = Math.min(4, Math.max(1, t.obra.nivel));
    });
    // (27/12) pontes e passagens de nível feitas pelo jogador (canal e trilho não mudam de tipo no laço acima)
    novo.travessias = dados.travessias || [];
    novo.demolicoes = dados.demolicoes || [];
    novo.zonas = dados.zonas || {};
    novo.setas = dados.setas || [];
    novo.semaforos = dados.semaforos || {};
    if (typeof fazerTravessia === 'function') for (const [x, y, como] of novo.travessias) fazerTravessia(novo.tiles[y * N + x], como);
    return novo;
  } catch (erro) {
    console.warn('Save inválido, começando do zero:', erro);
    return null;
  }
}

function apagarJogo() {
  try { localStorage.removeItem(CONFIG.chaveSave); } catch (erro) { /* sem problema */ }
}
