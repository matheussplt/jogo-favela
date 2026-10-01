// =============================================================
// FACCOES.JS — Facções FICTÍCIAS e o território (zonas) do morro.
// Nomes, siglas e cores são inventados. Nenhuma facção real é usada.
// (Versão 0.2 em preparação: por enquanto só zonas e quem manda em cada uma.
//  Pontos de venda, disputas e operações policiais entram depois de escolhido o papel do jogador.)
// =============================================================

const FACCOES = {
  rubra: {
    nome: 'Frente Rubra', sigla: 'FR', cor: '#c62828',
    estilo: 'A mais antiga do morro. Vermelho em tudo: pixações, bandeiras, toucas.',
  },
  mar: {
    nome: 'Tropa do Mar', sigla: 'TDM', cor: '#1e5bb8',
    estilo: 'Rival histórica da Frente Rubra. Quer a parte que dá para a praia.',
  },
  dourada: {
    nome: 'Conexão Dourada', sigla: 'CXD', cor: '#d4a017',
    estilo: 'Pequena e negociadora: se alia a quem estiver ganhando.',
  },
  patrulha: {
    nome: 'Patrulha do Bairro', sigla: 'PDB', cor: '#6b7a3a',
    estilo: 'Diz que protege. Cobra taxa de tudo: gás, internet, van, "segurança".',
  },
};

// As zonas do morro. Cada quadrado pertence à zona com a "semente" mais próxima.
const ZONAS = [
  { id: 'pe',       nome: 'Pé do Morro', semente: [12, 12] },
  { id: 'grota',    nome: 'Grota',       semente: [3, 12] },
  { id: 'valao',    nome: 'Valão',       semente: [12, 4] },
  { id: 'vila',     nome: 'Vila Nova',   semente: [8, 8] },
  { id: 'pedreira', nome: 'Pedreira',    semente: [3, 6] },
  { id: 'mirante',  nome: 'Mirante',     semente: [7, 2] },
];

// Quem manda em cada zona no começo (null = neutra). PROVISÓRIO até escolher o papel do jogador.
const TERRITORIO_INICIAL = {
  pe: 'rubra', grota: 'rubra', valao: 'patrulha', vila: null, pedreira: 'mar', mirante: null,
};

// Dá a cada quadrado do morro o id da sua zona (a rua do asfalto fica sem zona)
function atribuirZonas(tiles) {
  for (const t of tiles) {
    if (t.tipo === 'rua') { t.zona = null; continue; }
    let melhor = null, menor = Infinity;
    for (const z of ZONAS) {
      // a ondulação deixa as fronteiras tortas, como nas favelas de verdade
      const d = Math.hypot(t.x - z.semente[0], t.y - z.semente[1]) + Math.sin(t.x * 1.3 + t.y * 0.7) * 0.6;
      if (d < menor) { menor = d; melhor = z.id; }
    }
    t.zona = melhor;
  }
}

function zonaPorId(id) {
  return ZONAS.find(z => z.id === id);
}

// A facção que manda no quadrado (ou null se a zona é neutra)
function faccaoDoTile(t) {
  if (!t || !t.zona) return null;
  const id = estado.territorio[t.zona];
  return id ? FACCOES[id] : null;
}

// Cor com transparência, ex.: corAlfa('#c62828', 0.3)
function corAlfa(hex, alfa) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alfa})`;
}
