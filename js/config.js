// =============================================================
// CONFIG.JS — Todos os números do jogo ficam aqui.
// Quer o jogo mais fácil ou mais difícil? Mude os valores deste arquivo.
// =============================================================

const CONFIG = {
  versao: '0.1',
  nomeJogo: 'Morro Acima',

  // Mapa
  tamanhoMapa: 60,      // o mapa tem 60 x 60 quadrados (v0.8: era 36): o morro (16 x 16) + o subúrbio em volta
  ladoComRuas: 36,      // até aqui o subúrbio já vem com ruas em grade; depois disso as áreas novas vêm SEM ruas
  linhaTrem: [25, 26],  // as duas linhas do trem do subúrbio (fileiras y), como o ramal Deodoro (Madureira, Méier)
  colunaCanal: 30,      // o canal (como o Rio Acari / Rio Irajá) desce até o mar na coluna x = 30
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

  // EXPERIMENTO (branch claude/experimento-economia-vertical, nov/2026): economia com pressão e
  // crescer para cima com consequências. ativo: false = jogo igual à v0.8.7 (para comparar).
  equilibrio: {
    ativo: false,   // false = Tranquilo (padrão), true = Desafio (botões na janela de início)
    custoPorMorador: 3.3,   // lixo, posto de saúde, iluminação: R$ por morador/dia numa cidade grande...
    custoCheioCom: 500,     // ...que vai subindo até 500 moradores (cidade pequena custa pouco)
    baseSatisfacao: 50,     // 50 = como no jogo atual (com 40 o robô não construía no arranque)
    desempregoForte: -18,   // emprego < 35% (era -10)
    desempregoMedio: -6,    // emprego entre 35% e 55%
    moradoresPorCaixa: 100, // cada caixa d'água abastece até 100 moradores (antes: sem limite)
    fogoPorAndar: 0.6,      // casa alta da favela pega fogo mais (gato, botijão, fiação)
    impostoEmprego: 3.0,     // multiplicador do imposto sobre a renda das famílias (1 = 20%, como hoje)
  },

  // VALOR DO TERRENO (v0.8): perto da favela é barato, longe é valorizado (0 a 100)
  valorTerreno: {
    baseFavela: 8,       // na favela o terreno vale pouco (e nunca passa de maxFavela)
    maxFavela: 35,
    baseSuburbio: 12,    // no subúrbio: 12 + 1,6 por quadrado de distância do morro (até +48)
    porQuadrado: 1.6,
    maxDistancia: 48,
    praia: 14,           // até +14 na beira-mar
    orla: 20,            // (sessão 23, pedido do dono) a quadra de frente para o mar vale SEMPRE mais: +20 fixo
    escola: 6, delegacia: 6, cabine: 2, bombeiro: 3, esgoto: 6,
    estacao: 10, onibus: 4, mototaxi: 2,
    comercioMax: 8, shopping: 8, largo: 4,
    barulhoTrem: 6, tiroteio: 10,
    custoMin: 0.6,       // casa do subúrbio custa (0,6 + valor/100) × o preço: terreno 20 = 80%, terreno 70 = 130%
    aluguelBarato: 25,   // abaixo disso: aluguel barato, chega mais gente por dia
    aluguelCaro: 60,     // acima disso: só se muda quem pode pagar (precisa satisfação alta)
  },
  profundidadeOrla: 3,  // a ORLA = os 3 quadrados de terra antes da Avenida Beira-Mar (a "quadra da praia")
  iptu: 3,              // IPTU do subúrbio: R$ 3 × (valor/100) por morador por dia (a favela não paga IPTU)

  // Tempo
  segundosPorHora: 6,   // na velocidade 1x, um dia dura 144 segundos = 2,4 minutos (pedido do dono, sessão 23; antes 36 s, e antes 12 s)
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
  rua: {
    nome: 'Rua', categoria: 'infra', custo: 40, manutencao: 0.5,
    descricao: 'Rua nova no subúrbio (terreno plano). Precisa encostar numa rua que já existe. Segure e arraste para fazer várias. Manutenção R$ 0,50/dia por quadrado.',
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
  largo: {
    empregos: 10, nome: 'Largo comercial', categoria: 'comercio', grupo: 'comercio', custo: 600, raio: 3, rendaBase: 20, porCliente: 0.5, bonus: 6,
    onde: 'favela', desbloqueio: 60, polo: 0.4,
    descricao: 'Polo de barracas (como o Largo do Boiadeiro, na Rocinha): as lojas a até 3 quadrados rendem 40% a mais. Só no morro.',
    nomes: ['Largo da Feira', 'Largo do Forró', 'Feira Nordestina do Largo', 'Largo das Barracas'],
  },
  supermercado: {
    empregos: 15, nome: 'Supermercado', categoria: 'comercio', grupo: 'asfalto', custo: 2000, raio: 6, rendaBase: 40, porCliente: 1.2, bonus: 8,
    onde: 'suburbio', desbloqueio: 200,
    descricao: 'O grande do bairro: emprega muita gente e atende longe. Só no subúrbio.',
    nomes: ['Supermercado Guanabarato', 'Mundinho Atacarejo', 'Supermercado Precinho'],
  },
  shopping: {
    empregos: 40, nome: 'Shopping', categoria: 'comercio', grupo: 'asfalto', custo: 4000, raio: 8, rendaBase: 80, porCliente: 1.4, bonus: 10,
    onde: 'suburbio', desbloqueio: 250, concorrencia: 0.25,
    descricao: 'O shopping do subúrbio (como o da Vila da Penha, feito onde era uma fábrica): 40 empregos e atende longe. Mas as lojinhas a até 4 quadrados perdem 25%.',
    nomes: ['Cariocão Shopping', 'Nortão Shopping', 'Madureirão Shopping'],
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
    empregos: 0, nome: 'Ponto de ônibus', categoria: 'transporte', grupo: 'transporte', custo: 300, raio: 3, vagasFora: 30, manutencao: 3,
    onde: 'asfalto', desbloqueio: 0,
    descricao: 'Leva aos empregos lá fora (30 vagas na Zona Sul e no Centro). Precisa ficar encostado numa rua. Manutenção R$ 3/dia.',
  },
  van: {
    empregos: 4, nome: 'Ponto de van', categoria: 'transporte', grupo: 'transporte', custo: 450, raio: 4, vagasFora: 25, manutencao: 3,
    onde: 'asfalto', desbloqueio: 50,
    descricao: 'Van para a Barra e o Centro (25 vagas lá fora). Manutenção R$ 3/dia. Encostada numa rua. Na zona da Patrulha, a van é dela.',
    nomes: ['Van Barra-Centro', 'Cooperativa Vai e Vem'],
  },
  estacao: {
    empregos: 10, nome: 'Estação de trem', categoria: 'transporte', grupo: 'transporte', custo: 2500, raio: 6, vagasFora: 80,
    onde: 'trilho', desbloqueio: 100,
    descricao: 'Estação da SuperVaga encostada na linha do trem (como Madureira e Méier): leva 80 trabalhadores para o Centro. Atende 6 quadrados.',
    nomes: ['Estação Madureirinha', 'Estação Méier de Baixo', 'Estação Cascadurinha'],
  },
  // Dez/2026 (pedido do dono: prédios reais dos bairros): modelos em js/marcos3d.js. Mais caros por vaga do que o ônibus e o trem.
  brt: {
    empregos: 6, nome: 'Estação do BRTalvez', categoria: 'transporte', grupo: 'transporte', custo: 1800, raio: 5, vagasFora: 50, manutencao: 8,
    onde: 'asfalto', desbloqueio: 180,
    descricao: 'Ônibus articulado em pista própria, com passarela, como na Av. Vicente de Carvalho (50 vagas lá fora). Passa sempre. Talvez. Encostada numa rua. Manutenção R$ 8/dia.',
    nomes: ['BRTalvez Vicente de Carvalho', 'BRTalvez Mercadão', 'BRTalvez Vila da Penha', 'BRTalvez Vaz Lobo'],
  },
  metro: {
    empregos: 20, nome: 'Estação de metrô', categoria: 'transporte', grupo: 'transporte', custo: 7500, raio: 8, vagasFora: 140, manutencao: 25,
    tamanho: 3, onde: 'suburbio', desbloqueio: 300,
    descricao: 'Estação elevada de concreto, com mosaico na parede e camelô na porta, como a de Irajá (140 vagas lá fora). Ocupa 3 × 3 no plano, encostada na rua. Manutenção R$ 25/dia.',
    nomes: ['Metrô Irajá', 'Metrô Vicente de Carvalho', 'Metrô Colégio'],
  },

  // ---------- SERVIÇOS PÚBLICOS (como no Cities: Skylines) ----------
  //   manutencao: R$/dia · raio: até onde atende · educacao / policia / bombeiro / esgoto: o que oferece
  //   Escola e polícia fecham durante tiroteio e operação (como acontece no Juramento e na Serrinha).
  escola: {
    empregos: 6, nome: 'Escola municipal', categoria: 'servico', grupo: 'servicos', custo: 700, raio: 4, manutencao: 12,
    desbloqueio: 20, educacao: true, bonusSat: 5,
    descricao: 'Escola da prefeitura (raio 4). Puxadinho de 3 andares e prédio do subúrbio precisam de escola perto. Em tiroteio, as aulas são suspensas.',
    nomes: ['E.M. Mestre Darcy do Jongo', 'E.M. Clementina de Jesus', 'E.M. Tia Ciata', 'E.M. Cartola'],
  },
  ciep: {
    empregos: 15, nome: 'CIEP (horário integral)', categoria: 'servico', grupo: 'servicos', custo: 1800, raio: 7, manutencao: 24,
    onde: 'asfalto', desbloqueio: 120, educacao: true, bonusSat: 7,
    descricao: 'Escola de horário integral dos anos 80, de concreto pré-moldado (projeto de Niemeyer). Atende longe (raio 7). Encostado numa rua.',
    nomes: ['CIEP 1º de Maio', 'CIEP Zumbi dos Palmares', 'CIEP Chiquinha Gonzaga'],
  },
  cabine: {
    empregos: 3, nome: 'Cabine da PM', categoria: 'servico', grupo: 'servicos', custo: 400, raio: 3, manutencao: 8,
    onde: 'favela', desbloqueio: 40, policia: 15, enfraquece: 1.5,
    descricao: 'Policiamento no morro: segurança +15 perto e a facção da zona perde força todo dia. Mas tem abordagem toda hora (satisfação −2).',
  },
  delegacia: {
    empregos: 10, nome: 'Delegacia (DP)', categoria: 'servico', grupo: 'servicos', custo: 1400, raio: 6, manutencao: 20,
    onde: 'asfalto', desbloqueio: 60, policia: 20, bonusSat: 3,
    descricao: 'Delegacia de bairro, no estilo "Delegacia Legal" (aço e vidro). Segurança +20 a até 6 quadrados. O prédio com portaria precisa de polícia perto.',
    nomes: ['21ª DP', '27ª DP', '38ª DP', '40ª DP'],
  },
  bombeiros: {
    empregos: 10, nome: 'Quartel de bombeiros', categoria: 'servico', grupo: 'servicos', custo: 1500, raio: 7, manutencao: 20,
    onde: 'asfalto', desbloqueio: 50, bombeiro: true,
    descricao: 'Apaga incêndio rápido a até 7 quadrados. Sem bombeiro perto, o fogo derruba um andar e desaloja famílias. Barraco de madeira e "gato" de luz pegam fogo fácil.',
  },
  ete: {
    empregos: 8, nome: 'Estação de esgoto (ETE)', categoria: 'servico', grupo: 'servicos', custo: 1500, raio: 4, manutencao: 24,
    onde: 'suburbio', desbloqueio: 0, esgoto: true,
    descricao: 'A Companhia Sedenta de Águas trata o esgoto aqui (como a ETE da Penha). Atende 4 quadrados e faz as elevatórias funcionarem. O subúrbio só cresce com esgoto.',
  },
  elevatoria: {
    empregos: 1, nome: 'Elevatória de esgoto', categoria: 'servico', grupo: 'servicos', custo: 300, raio: 4, manutencao: 6,
    desbloqueio: 0, esgoto: true, precisaETE: true,
    descricao: 'Bombeia o esgoto até a ETE (só funciona se houver uma estação no mapa). Atende 4 quadrados. No morro, troca a vala negra por esgoto tratado (+5).',
  },

  // ---------- INDÚSTRIA (a zona industrial do Cities, como os galpões da Avenida Brasil) ----------
  //   Dá muitos empregos e imposto, mas polui (satisfação menor nas casas do raio). Precisa de esgoto.
  galpao: {
    empregos: 20, nome: 'Galpão de logística', categoria: 'industria', grupo: 'industria', custo: 1200, raio: 2, rendaBase: 25,
    poluicao: -4, onde: 'suburbio', naRua: true, desbloqueio: 80, precisaEsgoto: true,
    descricao: 'Galpão na beira da rua, como os da Avenida Brasil: 20 empregos, imposto, caminhão entrando e saindo (barulho −4 a até 2 quadrados). Precisa de esgoto.',
    nomes: ['Galpão Entrega Já', 'Logística Avenida Brasilzinha', 'Depósito Leva e Traz'],
  },
  fabrica: {
    empregos: 35, nome: 'Fábrica', categoria: 'industria', grupo: 'industria', custo: 2500, raio: 3, rendaBase: 50,
    poluicao: -8, onde: 'suburbio', naRua: true, desbloqueio: 150, precisaEsgoto: true,
    descricao: 'Fábrica como as do subúrbio de antigamente (a de tecidos de Bangu, a de biscoitos): 35 empregos, mas fumaça (−8 a até 3 quadrados). Precisa de esgoto.',
    nomes: ['Fábrica de Biscoito Glóbulo', 'Tecelagem Progresso Suburbano', 'Fábrica de Refri Guaravida'],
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

  // ---------- MONUMENTOS (sessão 23, pedido do dono: os "landmarks" do Cities: Skylines) ----------
  // Únicos (só um de cada no mapa), caros, liberados pela população. Dão turismo (dinheiro por dia), empregos e, num raio
  // grande, valor do terreno e satisfação ("orgulho carioca"). Fotos no catálogo (referencias/CATALOGO.md).
  maracana: {
    nome: 'Maracanã', categoria: 'monumento', grupo: 'monumentos', custo: 25000, manutencao: 60, empregos: 60, raio: 10,
    tamanho: 3, onde: 'suburbio', desbloqueio: 500, unico: true, turismo: 220, valor: 12, satisfacao: 6,
    icone: '🏟️', do: 'do', orgulho: 'Orgulho: o Maracanã do bairro',
    descricao: 'O Maior do Mundo. Ocupa um quarteirão inteiro (3 × 3) no plano, encostado na rua. 60 empregos, turistas (R$ 220/dia, o dobro em dia de clássico) e valoriza o bairro em volta.',
  },
  cristo: {
    nome: 'Cristo Redentor', categoria: 'monumento', grupo: 'monumentos', custo: 18000, manutencao: 40, empregos: 20, raio: 14,
    onde: 'alto', desbloqueio: 350, unico: true, turismo: 260, valor: 10, satisfacao: 5, naMata: true,
    icone: '✝️', do: 'do', orgulho: 'O Cristo de braços abertos', semRua: 'sobe-se pelo trem do Corcovado',
    descricao: 'De braços abertos sobre a cidade. Só no alto do morro (pode ser na mata). Turistas do mundo todo (R$ 260/dia); valoriza e alegra tudo num raio enorme. Tiroteio na zona fecha a visitação.',
  },
  // MARCOS DOS BAIRROS (dez/2026): modelos do Blender em js/marcos3d.js, feitos por fotos reais (referencias/bairros)
  igrejapenha: {
    nome: 'Igreja da Penha', categoria: 'monumento', grupo: 'monumentos', custo: 16000, manutencao: 35, empregos: 25, raio: 10,
    tamanho: 3, onde: 'suburbio', desbloqueio: 300, unico: true, turismo: 160, valor: 9, satisfacao: 5,
    icone: '⛪', do: 'da', orgulho: 'A Penha olhando pela gente',
    descricao: 'A igrejinha no alto da pedra, com a escadaria que o povo sobe pagando promessa. Vem com pedra e tudo: ocupa 3 × 3 no plano, encostada na rua. 25 empregos e romeiros o ano inteiro (R$ 160/dia).',
    inauguracao: 'Fiéis sobem a escadaria da Penha de joelhos; prefeito sobe de bondinho e chega suado do mesmo jeito',
  },
  mercadao: {
    nome: 'Mercadão do Madureirão', categoria: 'monumento', grupo: 'monumentos', custo: 13000, manutencao: 45, empregos: 90, raio: 8,
    tamanho: 3, onde: 'suburbio', desbloqueio: 220, unico: true, turismo: 110, valor: 6, satisfacao: 4,
    icone: '🛍️', do: 'do', orgulho: 'Tem de tudo no Mercadão',
    descricao: 'O mercado popular de Madureira: do balão de festa à erva de banho, tem de tudo e mais barato. Quarteirão inteiro (3 × 3) na esquina, encostado na rua. 90 empregos e gente de toda a cidade (R$ 110/dia).',
    inauguracao: 'Mercadão abre as portas: quem entrou para comprar um pregador saiu com fantasia, panela e um bode',
  },
  igrejairaja: {
    nome: 'Igreja antiga de Irajá', categoria: 'monumento', grupo: 'monumentos', custo: 3500, manutencao: 8, empregos: 4, raio: 6,
    onde: 'suburbio', desbloqueio: 120, unico: true, turismo: 25, valor: 4, satisfacao: 3,
    icone: '⛪', do: 'da', orgulho: 'Festa junina na igreja antiga',
    descricao: 'Mais velha que o bairro: branca, de uma torre só, com bandeirinha de festa junina o ano todo. Cabe num lote. 4 empregos e visitas (R$ 25/dia).',
    inauguracao: 'Igreja antiga de Irajá é restaurada; quermesse já tem fila para o caldo verde',
  },
  capela: {
    nome: 'Capela da Pedra', categoria: 'monumento', grupo: 'monumentos', custo: 2500, manutencao: 5, empregos: 2, raio: 6,
    onde: 'alto', desbloqueio: 90, unico: true, turismo: 20, valor: 3, satisfacao: 3, naMata: true,
    icone: '⛪', do: 'da', orgulho: 'O sino da capela no alto da pedra', semRua: 'sobe-se a pé, pela escadinha',
    descricao: 'A capelinha branca no alto do morro, como a de São José, em Madureira. Só no topo (pode ser na mata). 2 empregos e visitas (R$ 20/dia).',
    inauguracao: 'Capela da Pedra ganha pintura nova; padre pede doação de protetor solar',
  },
  parquemadureira: {
    nome: 'Parque Madureira', categoria: 'monumento', grupo: 'monumentos', custo: 9000, manutencao: 30, empregos: 15, raio: 9,
    tamanho: 3, onde: 'suburbio', desbloqueio: 160, unico: true, turismo: 60, valor: 10, satisfacao: 6,
    icone: '🌴', do: 'do', orgulho: 'Domingo no Parque Madureira',
    descricao: 'Lago com chafariz, ciclovia, pista de skate e palmeira imperial debaixo da linha de alta tensão. Quarteirão inteiro (3 × 3), encostado na rua. Valoriza muito o bairro e alegra todo mundo em volta.',
    inauguracao: 'Parque Madureira abre com roda de samba; Portela e Império disputam quem fica com a sombra',
  },
  // pedaço de um monumento grande (os quadrados em volta do centro do Maracanã): não aparece na barra
  parte: { nome: 'Monumento', categoria: 'parte', custo: 0, descricao: '' },
};

// Listas úteis
const TIPOS_COMERCIO = Object.keys(OBRAS).filter(k => OBRAS[k].categoria === 'comercio');
const TIPOS_DECORACAO = Object.keys(OBRAS).filter(k => OBRAS[k].categoria === 'decoracao');
const TIPOS_TRANSPORTE = Object.keys(OBRAS).filter(k => OBRAS[k].categoria === 'transporte');
const TIPOS_SERVICO = Object.keys(OBRAS).filter(k => OBRAS[k].categoria === 'servico');
const TIPOS_INDUSTRIA = Object.keys(OBRAS).filter(k => OBRAS[k].categoria === 'industria');
const TIPOS_MONUMENTO = Object.keys(OBRAS).filter(k => OBRAS[k].categoria === 'monumento');
// Quem dá emprego: comércio, transporte, serviços e indústria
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
  { nome: 'Puxadinho: 3 andares', andares: 3, capacidade: 15, custo: 700, exige: { agua: true, emprego: 0.65, comercio: 3, transporte: true, escola: true } },
  { nome: 'Puxadinho: 4 andares', andares: 4, capacidade: 19, custo: 900, exige: { agua: true, emprego: 0.8, comercio: 4, transporte: true, escola: true } },
];

// A ESCADA SOCIAL do SUBÚRBIO (referência: Vila Valqueire, Vila da Penha, Tijuca).
// O nível 0 não existe: a casa do subúrbio já nasce no nível 1.
// No subúrbio o ESGOTO é obrigatório a partir do nível 2 (na favela, não: lá é vala negra).
const NIVEIS_SUBURBIO = [
  null,
  { nome: 'Casa simples',               andares: 1, capacidade: 4,  exige: {} },
  { nome: 'Casa com muro e portão',     andares: 1, capacidade: 6,  custo: 300,  exige: { emprego: 0.4, comercio: 1, esgoto: true } },
  { nome: 'Prédio baixo (3 andares)',   andares: 3, capacidade: 14, custo: 900,  exige: { emprego: 0.6, comercio: 2, transporte: true, esgoto: true, escola: true, valor: 30 } },
  { nome: 'Prédio com portaria',        andares: 5, capacidade: 24, custo: 1600, exige: { emprego: 0.8, comercio: 3, transporte: true, beleza: 4, esgoto: true, escola: true, policia: true, valor: 50 } },
];

// A ORLA (sessão 23, pedido do dono: "a quadra da orla é sempre mais valorizada… já não é subúrbio, novo nome e requisitos
// melhores"). Referência: a Av. Atlântica de Copacabana e o Leme — casarão antigo, depois prédio art déco de 4 andares com a
// quina arredondada, depois o prédio de 8 e o "paredão" de 12 andares de frente para o mar (fotos no catálogo).
// Cabe muito mais gente (e paga muito IPTU, porque o terreno vale muito), mas exige mais serviço do que o subúrbio.
const NIVEIS_ORLA = [
  null,
  { nome: 'Casarão de frente para o mar',         andares: 2,  capacidade: 5,  exige: {} },
  { nome: 'Prédio art déco (4 andares)',          andares: 4,  capacidade: 16, custo: 1200, exige: { emprego: 0.45, comercio: 1, transporte: true, esgoto: true } },
  { nome: 'Prédio da orla (8 andares)',           andares: 8,  capacidade: 30, custo: 2600, exige: { emprego: 0.65, comercio: 2, transporte: true, esgoto: true, escola: true, beleza: 2, valor: 60 } },
  { nome: 'Edifício de frente para o mar (12 andares)', andares: 12, capacidade: 44, custo: 4500, exige: { emprego: 0.8, comercio: 3, transporte: true, beleza: 4, esgoto: true, escola: true, policia: true, valor: 75 } },
];

// Botões da barra de ferramentas (a tecla é o atalho do teclado).
// "grupo" = botão que abre uma segunda barra com várias opções (como no SimCity).
const FERRAMENTAS = [
  { id: 'selecionar', nome: 'Olhar',       tecla: '1', icone: '👆' },
  { id: 'vias',       nome: 'Vias',        tecla: '2', grupo: ['escadaria', 'rua'], icone: '🪜' },
  { id: 'casa',       nome: 'Moradia',     tecla: '3' },
  { id: 'caixa',      nome: "Caixa d'água", tecla: '4' },
  { id: 'comercio',   nome: 'Comércio',    tecla: '5', grupo: GRUPO_COMERCIO, icone: '🛒' },
  { id: 'asfalto',    nome: 'Asfalto',     tecla: '6', grupo: GRUPO_ASFALTO, icone: '🛣️' },
  { id: 'transporte', nome: 'Transporte',  tecla: '7', grupo: TIPOS_TRANSPORTE, icone: '🚌' },
  { id: 'decoracao',  nome: 'Praças',      tecla: '8', grupo: TIPOS_DECORACAO, icone: '🌳' },
  { id: 'servicos',   nome: 'Serviços',    tecla: 'p', grupo: TIPOS_SERVICO, icone: '🏛️' },
  { id: 'industria',  nome: 'Indústria',   tecla: 'i', grupo: TIPOS_INDUSTRIA, icone: '🏭' },
  { id: 'monumentos', nome: 'Monumentos',  tecla: 'k', grupo: TIPOS_MONUMENTO, icone: '🏟️' },
  { id: 'subir',      nome: 'Subir nível', tecla: '9', icone: '⬆️' },
  { id: 'demolir',    nome: 'Demolir',     tecla: '0', icone: '🔨' },
];

// Cores das paredes pintadas (rosa, amarelo, azul, verde, lilás, laranja, creme, verde-água)
// (sessão 10: tons de verdade do subúrbio e da favela — bege, pêssego, terracota, creme, verde e azul acinzentados, ocre)
const CORES_PINTURA = ['#d9c2a0', '#e2b98f', '#c98f6e', '#e6dccb', '#a9b9a6', '#9fb3c2', '#d8b36a', '#b7b09f'];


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

// Experimento: modo Tranquilo (jogo da v0.8.7) ou Desafio (CONFIG.equilibrio), guardado neste navegador
try { const d = localStorage.getItem('morro-acima-dificuldade'); if (d) CONFIG.equilibrio.ativo = d === 'desafio'; } catch (e) {}

// ---------- MAPA REAL (dez/2026) ----------
// ?mapa=rio no endereço (ou MAPA_REAL_FORCADO = true antes deste arquivo) troca o mapa inventado pelo pedaço
// de verdade da Zona Norte (js/mapa-rio.js + js/mapa-rio-dados.js). Tem save próprio: não mistura com o outro mapa.
const MAPA_REAL = (() => {
  try {
    if (typeof MAPA_REAL_FORCADO !== 'undefined' && MAPA_REAL_FORCADO) return true;
    const q = new URLSearchParams(location.search).get('mapa');
    if (q) return q === 'rio';
    const escolhido = localStorage.getItem('morro-acima-mapa');   // escolhido no menu de início
    if (escolhido) return escolhido === 'rio';
    return typeof MAPA_PADRAO !== 'undefined' && MAPA_PADRAO === 'rio';   // a página pode abrir já no mapa real
  } catch (e) { return false; }
})();
if (MAPA_REAL) {
  CONFIG.tamanhoMapa = 120;      // 120 x 120 quadrados de 40 m = 4,8 km (o máximo que o jogo aguenta bem hoje)
  CONFIG.linhaTrem = [];         // o trem real é torto: vem dos dados, não de fileiras fixas
  CONFIG.colunaCanal = -999;
  CONFIG.ladoComRuas = 0;
  CONFIG.tamanhoMorro = 0;       // não há "morro no canto": as favelas estão onde estão na cidade
  CONFIG.chaveSave += '-rio';
}
