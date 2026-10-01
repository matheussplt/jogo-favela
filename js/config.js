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
  acrescimoEncosta: 0.5, // construir em encosta íngreme custa +50%

  // O MOTOR: emprego → renda → nível da casa (como no SimCity)
  trabalhadoresPorMorador: 0.6, // 6 em cada 10 moradores trabalham
  salario: 15,          // R$ por dia de quem tem emprego
  salarioBico: 6,       // R$ por dia de quem vive de bico (trabalho informal)
  empregoInformal: 0.2, // mesmo sem vaga, 20% se viram com bico
  impostoPorMorador: 2, // a prefeitura arrecada R$ 2 por morador por dia...
  impostoSobreRenda: 0.2, // ...mais 20% da renda das famílias
  raioAPe: 4,           // sem transporte, o morador só chega a empregos a 4 quadrados
  chanceCrescerDia: 0.08, // casa cheia que pode subir de nível: 8% por dia de subir sozinha
  diasParaDecair: 5,    // casa acima do que a renda aguenta: depois de 5 dias desce um nível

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
    empregos: 3, nome: 'Birosca', categoria: 'comercio', custo: 300, raio: 3, rendaBase: 10, porCliente: 1, bonus: 8,
    descricao: 'O bar da esquina: cerveja gelada, sinuca e fiado.',
    nomes: ['Bar do Zé', 'Birosca da Tia Cida', 'Bar da Laje', 'Bar do Careca', 'Bar Recanto do Morro', 'Birosca da Dona Neide', 'Bar Vista Mar'],
  },
  mercadinho: {
    empregos: 6, nome: 'Mercadinho', categoria: 'comercio', custo: 400, raio: 4, rendaBase: 15, porCliente: 1.2, bonus: 8,
    descricao: 'Arroz, feijão, gás e pão. Atende longe (raio 4).',
    nomes: ['Mercadinho Bom Preço', 'Mini Box do Morro', 'Mercearia Dois Irmãos', 'Mercadinho Guanabaratinho', 'Mini Mercado Fé em Deus'],
  },
  hortifruti: {
    empregos: 3, nome: 'Hortifruti', categoria: 'comercio', custo: 250, raio: 3, rendaBase: 8, porCliente: 0.8, bonus: 5,
    descricao: 'Banca de frutas e verduras: barato e bonito.',
    nomes: ['Hortifruti da Dona Cida', 'Sacolão Tomate Feliz', 'Hortifrúti Pé de Alface', 'Quitanda do Seu Tião'],
  },
  roupa: {
    empregos: 4, nome: 'Loja de roupa', categoria: 'comercio', custo: 350, raio: 3, rendaBase: 10, porCliente: 0.9, bonus: 4,
    descricao: 'Bazar de roupa, chinelo e camisa de time (paralela, claro).',
    nomes: ['Bazar da Tia Neném', 'Moda Laje Fashion', 'Confecções Flor do Morro', 'Boutique da Vila'],
  },
  celular: {
    empregos: 3, nome: 'Loja de celular', categoria: 'comercio', custo: 450, raio: 3, rendaBase: 12, porCliente: 1.1, bonus: 4,
    descricao: 'Capinha, chip, película e conserto na hora.',
    nomes: ['Tio do Chip', 'Capinha Center', 'Celular & Cia — Conserto na Hora', 'Zap Cell'],
  },
  pipoca: {
    empregos: 1, nome: 'Pipoca', categoria: 'comercio', custo: 120, raio: 2, rendaBase: 6, porCliente: 0.6, bonus: 6,
    precisaPraca: true,
    descricao: 'Carrinho de pipoca para as crianças. Precisa ficar do lado de uma praça.',
    nomes: ['Pipoca do Seu Zé', 'Pipoqueiro da Praça', 'Pipoca Doce & Salgada'],
  },

  // ---------- COMÉRCIO POR ESCALA (liberado quando a população cresce, como o estádio do SimCity) ----------
  //   desbloqueio: moradores necessários · onde: 'favela', 'asfalto' (encostado numa rua) ou 'suburbio'
  //   grupo: em que botão da barra aparece
  padaria: {
    empregos: 4, nome: 'Padaria', categoria: 'comercio', grupo: 'comercio', custo: 350, raio: 3, rendaBase: 12, porCliente: 1, bonus: 6,
    onde: 'favela', desbloqueio: 20,
    descricao: 'Pão francês quentinho às 6h da manhã. Só no morro.',
    nomes: ['Padaria Pão de Cada Dia', 'Panificadora Nova Grota', 'Padaria do Português'],
  },
  salao: {
    empregos: 3, nome: 'Salão / barbearia', categoria: 'comercio', grupo: 'comercio', custo: 250, raio: 3, rendaBase: 8, porCliente: 0.7, bonus: 4,
    onde: 'favela', desbloqueio: 30,
    descricao: 'Corte na régua, luzes e unha. Só no morro.',
    nomes: ['Barbearia do Neguinho', 'Salão Beleza Pura', 'Studio Navalhada'],
  },
  acougue: {
    empregos: 3, nome: 'Açougue', categoria: 'comercio', grupo: 'comercio', custo: 350, raio: 3, rendaBase: 10, porCliente: 0.9, bonus: 5,
    onde: 'favela', desbloqueio: 40,
    descricao: 'Carne para o churrasco da laje. Só no morro.',
    nomes: ['Açougue Boi na Brasa', 'Casa de Carnes do Seu Manoel', 'Açougue Picanha Feliz'],
  },
  gas: {
    empregos: 3, nome: 'Depósito de gás', categoria: 'comercio', grupo: 'comercio', custo: 300, raio: 4, rendaBase: 12, porCliente: 0.8, bonus: 5,
    onde: 'favela', desbloqueio: 50, monopolioMilicia: true,
    descricao: 'Botijão entregue na porta. Na zona da Patrulha, o gás é monopólio dela.',
    nomes: ['Gás do Seu Peixoto', 'Disk Gás Morro Alto', 'Depósito Chama Azul'],
  },
  bebidas: {
    empregos: 4, nome: 'Depósito de bebidas', categoria: 'comercio', grupo: 'comercio', custo: 380, raio: 3, rendaBase: 12, porCliente: 0.9, bonus: 4,
    onde: 'favela', desbloqueio: 60,
    descricao: 'Engradado de cerveja e gelo para o baile. Só no morro.',
    nomes: ['Depósito Gelada', 'Disk Bebidas do Morro', 'Adega da Laje'],
  },
  oficina: {
    empregos: 4, nome: 'Oficina de moto', categoria: 'comercio', grupo: 'comercio', custo: 400, raio: 4, rendaBase: 14, porCliente: 0.8, bonus: 3,
    onde: 'favela', desbloqueio: 80, ganhaComMoto: true,
    descricao: 'Conserta as motos dos mototáxis. Rende 50% mais com mototáxi perto.',
    nomes: ['Oficina Duas Rodas', 'Moto Peças do Biel', 'Oficina Ronco Bom'],
  },
  lanchonete: {
    empregos: 5, nome: 'Lanchonete', categoria: 'comercio', grupo: 'asfalto', custo: 400, raio: 3, rendaBase: 14, porCliente: 1, bonus: 5,
    onde: 'asfalto', desbloqueio: 60,
    descricao: 'Pastel, caldo de cana e PF. Precisa ficar encostada numa rua.',
    nomes: ['Lanchonete Pé do Morro', 'Pastelaria Chinês da Esquina', 'Lanches da Avenida'],
  },
  farmacia: {
    empregos: 5, nome: 'Farmácia', categoria: 'comercio', grupo: 'asfalto', custo: 600, raio: 4, rendaBase: 18, porCliente: 1.1, bonus: 7,
    onde: 'asfalto', desbloqueio: 100,
    descricao: 'Remédio, fralda e a balança da porta. Precisa ficar encostada numa rua.',
    nomes: ['Drogaria Pague Pouco', 'Farmácia Rei do Genérico', 'Drogaria Saúde Já'],
  },
  posto: {
    empregos: 8, nome: 'Posto de gasolina', categoria: 'comercio', grupo: 'asfalto', custo: 1200, raio: 5, rendaBase: 30, porCliente: 1, bonus: 4,
    onde: 'asfalto', desbloqueio: 150, ganhaComMoto: true,
    descricao: 'Abastece as motos (rende 50% mais com mototáxi perto) e tem loja de conveniência. Encostado numa rua.',
    nomes: ['Posto Ipirangão', 'Posto Petrobrasa', 'Auto Posto Trevo'],
  },
  supermercado: {
    empregos: 15, nome: 'Supermercado', categoria: 'comercio', grupo: 'asfalto', custo: 2000, raio: 6, rendaBase: 40, porCliente: 1.2, bonus: 8,
    onde: 'suburbio', desbloqueio: 200,
    descricao: 'O grande do bairro: emprega muita gente e atende longe. Só no subúrbio.',
    nomes: ['Supermercado Guanabarato', 'Mundinho Atacarejo', 'Supermercado Precinho'],
  },

  // ---------- TRANSPORTE = ACESSO A EMPREGOS ----------
  // Sem transporte, o morador só alcança empregos a 4 quadrados a pé.
  // Com transporte perto (raio), alcança todos os empregos do mapa.
  // Ônibus e van levam também aos empregos "lá fora" (Zona Sul, Centro): vagasFora.
  mototaxi: {
    empregos: 8, nome: 'Ponto de mototáxi', categoria: 'transporte', grupo: 'transporte', custo: 250, raio: 3,
    onde: 'favela', desbloqueio: 0,
    descricao: 'Sobe e desce o morro. Leva o morador até os empregos do mapa e até o ponto de ônibus/van (se existir).',
    nomes: ['Mototáxi Subida Rápida', 'Ponto Moto Vila', 'Mototáxi Colete Laranja'],
  },
  onibus: {
    empregos: 0, nome: 'Ponto de ônibus', categoria: 'transporte', grupo: 'transporte', custo: 150, raio: 3, vagasFora: 40,
    onde: 'asfalto', desbloqueio: 0,
    descricao: 'Leva aos empregos lá fora (40 vagas na Zona Sul e no Centro). Precisa ficar encostado numa rua.',
  },
  van: {
    empregos: 4, nome: 'Ponto de van', categoria: 'transporte', grupo: 'transporte', custo: 300, raio: 4, vagasFora: 30,
    onde: 'asfalto', desbloqueio: 50,
    descricao: 'Van para a Barra e o Centro (30 vagas lá fora). Encostada numa rua. Na zona da Patrulha, a van é dela.',
    nomes: ['Van Barra-Centro', 'Cooperativa Vai e Vem'],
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
const TIPOS_TRANSPORTE = Object.keys(OBRAS).filter(k => OBRAS[k].categoria === 'transporte');
// Quem dá emprego: comércio e transporte
const TIPOS_EMPREGO = Object.keys(OBRAS).filter(k => OBRAS[k].empregos);
// Grupos da barra: lojinhas + serviços do morro / asfalto
const GRUPO_COMERCIO = TIPOS_COMERCIO.filter(k => !OBRAS[k].grupo || OBRAS[k].grupo === 'comercio');
const GRUPO_ASFALTO = TIPOS_COMERCIO.filter(k => OBRAS[k].grupo === 'asfalto');
const BONUS_COMERCIO_MAX = 20;
const BELEZA_MAX = 10;

// Os níveis de uma casa da FAVELA: ela cresce PARA CIMA.
// "custo" = quanto custa para CHEGAR a este nível (se o prefeito pagar).
// "exige" = o que a família precisa para sustentar este nível (o MOTOR do jogo):
//    emprego: parte dos trabalhadores com emprego · comercio: tipos de loja perto
//    transporte: ponto de mototáxi/ônibus/van perto · agua · beleza: praças e árvores
// Se tem tudo, a casa sobe sozinha com o tempo. Se perde, desce.
const NIVEIS_CASA = [
  { nome: 'Barraco',              andares: 1, capacidade: 3,  exige: {} },
  { nome: 'Casa de alvenaria',    andares: 1, capacidade: 5,  custo: 150, exige: { emprego: 0.2 } },
  { nome: 'Casa com laje',        andares: 1, capacidade: 7,  custo: 300, exige: { agua: true, emprego: 0.35, comercio: 1 } },
  { nome: 'Puxadinho: 2 andares', andares: 2, capacidade: 11, custo: 500, exige: { agua: true, emprego: 0.5, comercio: 2 } },
  { nome: 'Puxadinho: 3 andares', andares: 3, capacidade: 15, custo: 700, exige: { agua: true, emprego: 0.65, comercio: 3, transporte: true } },
  { nome: 'Puxadinho: 4 andares', andares: 4, capacidade: 19, custo: 900, exige: { agua: true, emprego: 0.8, comercio: 4, transporte: true } },
];

// A ESCADA SOCIAL do SUBÚRBIO (referência: Vila Valqueire, Vila da Penha, Tijuca).
// O nível 0 não existe: a casa do subúrbio já nasce no nível 1.
const NIVEIS_SUBURBIO = [
  null,
  { nome: 'Casa simples',               andares: 1, capacidade: 4,  exige: {} },
  { nome: 'Casa com muro e portão',     andares: 1, capacidade: 6,  custo: 300,  exige: { emprego: 0.4, comercio: 1 } },
  { nome: 'Prédio baixo (3 andares)',   andares: 3, capacidade: 14, custo: 900,  exige: { emprego: 0.6, comercio: 2, transporte: true } },
  { nome: 'Prédio com portaria',        andares: 5, capacidade: 24, custo: 1600, exige: { emprego: 0.8, comercio: 3, transporte: true, beleza: 4 } },
];

// Botões da barra de ferramentas (a tecla é o atalho do teclado).
// "grupo" = botão que abre uma segunda barra com várias opções (como no SimCity).
const FERRAMENTAS = [
  { id: 'selecionar', nome: 'Olhar',       tecla: '1', icone: '👆' },
  { id: 'escadaria',  nome: 'Escadaria',   tecla: '2' },
  { id: 'casa',       nome: 'Moradia',     tecla: '3' },
  { id: 'caixa',      nome: "Caixa d'água", tecla: '4' },
  { id: 'comercio',   nome: 'Comércio',    tecla: '5', grupo: GRUPO_COMERCIO, icone: '🛒' },
  { id: 'asfalto',    nome: 'Asfalto',     tecla: '6', grupo: GRUPO_ASFALTO, icone: '🛣️' },
  { id: 'transporte', nome: 'Transporte',  tecla: '7', grupo: TIPOS_TRANSPORTE, icone: '🚌' },
  { id: 'decoracao',  nome: 'Praças',      tecla: '8', grupo: TIPOS_DECORACAO, icone: '🌳' },
  { id: 'subir',      nome: 'Subir nível', tecla: '9', icone: '⬆️' },
  { id: 'demolir',    nome: 'Demolir',     tecla: '0', icone: '🔨' },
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
