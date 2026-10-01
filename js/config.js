// =============================================================
// CONFIG.JS — Todos os números do jogo ficam aqui.
// Quer o jogo mais fácil ou mais difícil? Mude os valores deste arquivo.
// =============================================================

const CONFIG = {
  versao: '0.1',
  nomeJogo: 'Morro Acima',

  // Mapa
  tamanhoMapa: 24,      // o mapa tem 24 x 24 quadrados: o morro (16 x 16) + o subúrbio em volta
  tamanhoMorro: 16,     // o morro fica no canto de trás (quadrados 0 a 15)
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

// As construções que o jogador pode fazer.
// categoria: 'infra' (escadaria, água), 'moradia', 'comercio' ou 'decoracao'
const OBRAS = {
  escadaria: {
    nome: 'Escadaria', categoria: 'infra', custo: 15,
    descricao: 'Liga as casas à rua lá embaixo. No subúrbio vira um beco para o terreno do meio do quarteirão.',
  },
  casa: {
    nome: 'Moradia', categoria: 'moradia', custo: 80, custoSuburbio: 220,
    descricao: 'No morro: barraco que cresce pra cima. No subúrbio: casa de telhado com muro (já nasce de alvenaria).',
  },
  caixa: {
    nome: "Caixa d'água", categoria: 'infra', custo: 200, raio: 3, manutencao: 4,
    descricao: "Leva água para as casas do morro num raio de 3 quadrados. Custa R$ 4 por dia. (O subúrbio já tem rede.)",
  },

  // ---------- COMÉRCIO DOS MORADORES (como as zonas comerciais do SimCity) ----------
  // Cada loja ganha com os clientes que moram no raio dela. Lojas IGUAIS perto umas das outras
  // dividem os clientes (concorrência). Tipos DIFERENTES perto de casa deixam os moradores mais felizes.
  //   rendaBase: R$/dia fixo · porCliente: R$/dia por morador atendido · bonus: satisfação para as casas no raio
  birosca: {
    nome: 'Birosca', categoria: 'comercio', custo: 300, raio: 3, rendaBase: 10, porCliente: 1, bonus: 8,
    descricao: 'O bar da esquina: cerveja gelada, sinuca e fiado.',
    nomes: ['Bar do Zé', 'Birosca da Tia Cida', 'Bar da Laje', 'Bar do Careca', 'Bar Recanto do Morro', 'Birosca da Dona Neide', 'Bar Vista Mar'],
  },
  mercadinho: {
    nome: 'Mercadinho', categoria: 'comercio', custo: 400, raio: 4, rendaBase: 15, porCliente: 1.2, bonus: 8,
    descricao: 'Arroz, feijão, gás e pão. Atende longe (raio 4).',
    nomes: ['Mercadinho Bom Preço', 'Mini Box do Morro', 'Mercearia Dois Irmãos', 'Mercadinho Guanabaratinho', 'Mini Mercado Fé em Deus'],
  },
  hortifruti: {
    nome: 'Hortifruti', categoria: 'comercio', custo: 250, raio: 3, rendaBase: 8, porCliente: 0.8, bonus: 5,
    descricao: 'Banca de frutas e verduras: barato e bonito.',
    nomes: ['Hortifruti da Dona Cida', 'Sacolão Tomate Feliz', 'Hortifrúti Pé de Alface', 'Quitanda do Seu Tião'],
  },
  roupa: {
    nome: 'Loja de roupa', categoria: 'comercio', custo: 350, raio: 3, rendaBase: 10, porCliente: 0.9, bonus: 4,
    descricao: 'Bazar de roupa, chinelo e camisa de time (paralela, claro).',
    nomes: ['Bazar da Tia Neném', 'Moda Laje Fashion', 'Confecções Flor do Morro', 'Boutique da Vila'],
  },
  celular: {
    nome: 'Loja de celular', categoria: 'comercio', custo: 450, raio: 3, rendaBase: 12, porCliente: 1.1, bonus: 4,
    descricao: 'Capinha, chip, película e conserto na hora.',
    nomes: ['Tio do Chip', 'Capinha Center', 'Celular & Cia — Conserto na Hora', 'Zap Cell'],
  },
  pipoca: {
    nome: 'Pipoca', categoria: 'comercio', custo: 120, raio: 2, rendaBase: 6, porCliente: 0.6, bonus: 6,
    precisaPraca: true,
    descricao: 'Carrinho de pipoca para as crianças. Precisa ficar do lado de uma praça.',
    nomes: ['Pipoca do Seu Zé', 'Pipoqueiro da Praça', 'Pipoca Doce & Salgada'],
  },

  // ---------- PRAÇAS E ENFEITES (dão vida ao mapa e deixam os vizinhos mais felizes) ----------
  //   beleza: satisfação para as casas no raio (somado, até +10) · luz: deixa a rua iluminada
  praca: {
    nome: 'Praça', categoria: 'decoracao', custo: 120, raio: 2, beleza: 6,
    descricao: 'Pedra portuguesa, banco e amendoeira. Lugar de criança brincar.',
  },
  arvore: {
    nome: 'Árvore', categoria: 'decoracao', custo: 20, raio: 1, beleza: 2,
    descricao: 'Amendoeira ou palmeira: sombra no calor de 40 graus.',
  },
  banco: {
    nome: 'Banco', categoria: 'decoracao', custo: 15, raio: 1, beleza: 1,
    descricao: 'Banco de praça para os idosos verem o movimento.',
  },
  poste: {
    nome: 'Poste de luz', categoria: 'decoracao', custo: 30, raio: 2, beleza: 1, luz: true,
    descricao: 'Ilumina o beco à noite: +3 de satisfação nas casas perto.',
  },
};

// Listas úteis
const TIPOS_COMERCIO = Object.keys(OBRAS).filter(k => OBRAS[k].categoria === 'comercio');
const TIPOS_DECORACAO = Object.keys(OBRAS).filter(k => OBRAS[k].categoria === 'decoracao');
const BONUS_COMERCIO_MAX = 20;
const BELEZA_MAX = 10;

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

// Botões da barra de ferramentas (a tecla é o atalho do teclado).
// "grupo" = botão que abre uma segunda barra com várias opções (como no SimCity).
const FERRAMENTAS = [
  { id: 'selecionar', nome: 'Olhar',       tecla: '1', icone: '👆' },
  { id: 'escadaria',  nome: 'Escadaria',   tecla: '2' },
  { id: 'casa',       nome: 'Moradia',     tecla: '3' },
  { id: 'caixa',      nome: "Caixa d'água", tecla: '4' },
  { id: 'comercio',   nome: 'Comércio',    tecla: '5', grupo: TIPOS_COMERCIO },
  { id: 'decoracao',  nome: 'Praças',      tecla: '6', grupo: TIPOS_DECORACAO },
  { id: 'subir',      nome: 'Subir andar', tecla: '7', icone: '⬆️' },
  { id: 'demolir',    nome: 'Demolir',     tecla: '8', icone: '🔨' },
];

// Cores das paredes pintadas (rosa, amarelo, azul, verde, lilás, laranja, creme, verde-água)
const CORES_PINTURA = ['#e9a3b5', '#f2c94c', '#7fb3d5', '#94c973', '#c9a0dc', '#f4a261', '#efe6d2', '#5fb7a8'];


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
