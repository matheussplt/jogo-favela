// =============================================================
// CONFIG.JS — Todos os números do jogo ficam aqui.
// Quer o jogo mais fácil ou mais difícil? Mude os valores deste arquivo.
// =============================================================

const CONFIG = {
  versao: '0.1',
  nomeJogo: 'Morro Acima',

  // Mapa
  tamanhoMapa: 16,      // o morro tem 16 x 16 quadrados
  larguraTile: 64,      // tamanho de cada quadrado na tela (pixels)
  alturaTile: 32,
  alturaDegrau: 10,     // altura de cada "degrau" do terreno (pixels)
  alturaAndar: 17,      // altura de cada andar de uma casa (pixels)

  // Economia
  dinheiroInicial: 1500,
  rendaPorMorador: 3,   // cada morador ajuda o caixa da comunidade com R$ 3 por dia
  acrescimoEncosta: 0.5, // construir em encosta íngreme custa +50%

  // Tempo
  segundosPorHora: 0.5, // na velocidade 1x, um dia dura 12 segundos
  horaInicial: 7,

  // Gravação
  chaveSave: 'morro-acima-save',
};

// As construções que o jogador pode fazer
const OBRAS = {
  escadaria: {
    nome: 'Escadaria',
    custo: 15,
    descricao: 'Liga as casas à rua lá embaixo. Sem acesso, ninguém consegue morar.',
  },
  casa: {
    nome: 'Barraco',
    custo: 80,
    descricao: 'Onde as famílias moram. Depois ela cresce pra cima: alvenaria, laje, puxadinho...',
  },
  caixa: {
    nome: "Caixa d'água",
    custo: 200,
    raio: 3,
    manutencao: 4,
    descricao: "Leva água para as casas num raio de 3 quadrados. Custa R$ 4 por dia.",
  },
  birosca: {
    nome: 'Birosca',
    custo: 300,
    raio: 3,
    rendaBase: 10,
    rendaPorMorador: 1,
    descricao: 'O bar-mercadinho da esquina. Gera renda e deixa a vizinhança mais feliz.',
  },
};

// Os níveis de uma casa: a favela cresce PARA CIMA.
// "custo" = quanto custa para CHEGAR a este nível.
const NIVEIS_CASA = [
  { nome: 'Barraco',              andares: 1, capacidade: 3 },
  { nome: 'Casa de alvenaria',    andares: 1, capacidade: 5,  custo: 150 },
  { nome: 'Casa com laje',        andares: 1, capacidade: 7,  custo: 300, precisaAgua: true },
  { nome: 'Puxadinho: 2 andares', andares: 2, capacidade: 11, custo: 500, precisaAgua: true },
  { nome: 'Puxadinho: 3 andares', andares: 3, capacidade: 15, custo: 700, precisaAgua: true },
  { nome: 'Puxadinho: 4 andares', andares: 4, capacidade: 19, custo: 900, precisaAgua: true },
];

// Botões da barra de ferramentas (a tecla é o atalho do teclado)
const FERRAMENTAS = [
  { id: 'selecionar', nome: 'Olhar',       tecla: '1', icone: '👆' },
  { id: 'escadaria',  nome: 'Escadaria',   tecla: '2' },
  { id: 'casa',       nome: 'Barraco',     tecla: '3' },
  { id: 'caixa',      nome: "Caixa d'água", tecla: '4' },
  { id: 'birosca',    nome: 'Birosca',     tecla: '5' },
  { id: 'subir',      nome: 'Subir andar', tecla: '6', icone: '⬆️' },
  { id: 'demolir',    nome: 'Demolir',     tecla: '7', icone: '🔨' },
];

// Cores das paredes pintadas (rosa, amarelo, azul, verde, lilás, laranja, creme, verde-água)
const CORES_PINTURA = ['#e9a3b5', '#f2c94c', '#7fb3d5', '#94c973', '#c9a0dc', '#f4a261', '#efe6d2', '#5fb7a8'];

// Nomes das biroscas
const NOMES_BIROSCA = [
  'Bar do Zé', 'Birosca da Tia Cida', 'Bar da Laje', 'Mercearia Dois Irmãos',
  'Birosca do Careca', 'Bar Recanto do Morro', 'Birosca da Dona Neide', 'Bar Vista Mar',
];

// Os 4 grandes clubes do Rio: só cores, apelidos e pixações (nada de escudos oficiais).
// Nenhum clube tem ligação com nenhuma facção: a torcida de cada casa é sorteada à parte.
//   padrao: como ficam as listras na bandeira, no muro e na camisa
const CLUBES = {
  flamengo:   { nome: 'Flamengo',   apelido: 'Mengão (rubro-negro)', cores: ['#c8102e', '#111111'],            padrao: 'horizontal',
                pixos: ['MENGÃO', 'CRF 1895', 'URUBU'] },
  fluminense: { nome: 'Fluminense', apelido: 'Flu (tricolor)',       cores: ['#7a1f2b', '#ffffff', '#0b6b3a'], padrao: 'tricolor',
                pixos: ['FLU', 'FFC 1902', 'TRICOLOR'] },
  vasco:      { nome: 'Vasco',      apelido: 'Vascão (cruz-maltino)', cores: ['#111111', '#ffffff'],           padrao: 'diagonal',
                pixos: ['VASCÃO', 'CRVG 1898', 'GIGANTE'] },
  botafogo:   { nome: 'Botafogo',   apelido: 'Fogão (alvinegro)',    cores: ['#111111', '#ffffff'],            padrao: 'vertical',
                pixos: ['FOGÃO', 'BFR 1904', 'GLORIOSO'] },
};
