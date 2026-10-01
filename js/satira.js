// =============================================================
// SATIRA.JS — Nomes de paródia e manchetes no estilo GTA / jornal popular.
// REGRA: nada de nomes reais. Tudo é trocadilho que um carioca reconhece.
// Para mudar o humor do jogo, é só mexer nas listas abaixo.
// =============================================================

// Jornais e TVs (paródia)
const JORNAIS = ['O Extrato', 'O Dilema', 'G-Zero Rio', 'Recorde Rio'];

// Empreiteiras das licitações (paródia das grandes construtoras dos escândalos)
const EMPREITEIRAS = [
  'Odebrecha Engenharia',      // "brecha" na lei
  'Andaime Gutierrez',
  'OAZ Obras Aditivas',        // o famoso aditivo de contrato
  'Queijo Galvão Construções',
  'Carioca Engenhosa',
  'Delta Contrações',
];

// Obras que a prefeitura pode licitar
const OBRAS_LICITACAO = [
  'Teleférico do Morro', 'Plano Inclinado do Mirante', 'Piscinão do Valão', 'Escada Rolante da Grota',
  'Muro de Contenção Definitivo', 'Recapeamento da Rua de Baixo', 'Praça Olímpica do Pé do Morro',
  'Reforma do Calçadão (de novo)', 'Centro Esportivo Comunitário', 'Mirante Turístico com Wi-Fi',
];

// Nomes de operações da Polícia Federal (paródia)
const OPERACOES_PF = [
  'Lava-Laje', 'Puxadinho', 'Ferro de Espera', "Caixa d'Água", 'Boca de Bueiro',
  'Telha de Amianto', 'Andaime Fantasma', 'Concreto Armado', 'Tijolo Baiano',
];

// Marcas e empresas clássicas do Rio (paródia)
const MARCAS = {
  refri: 'Guaravida',                         // o refresco de copinho
  biscoito: 'Biscoito Glóbulo',               // o biscoito de polvilho da praia
  mate: 'Mate Leitão',                        // o mate de galão da praia
  mercado: 'Supermercado Guanabarato',
  agua: 'Companhia Sedenta de Águas',         // a da água com gosto de terra
  luz: 'Laite Energia',                       // a da luz que vai e volta
  trem: 'SuperVaga',
  onibus: 'BRTalvez',
  tv: 'Rede Glóbulo',
};

// Políticos de paródia (só figuras com escândalos públicos conhecidos)
const POLITICOS = {
  governador: 'Governador Pezudo',
  exGovernador: 'o ex-governador Sérgio Cabrão',
  deputado: 'o deputado Picciotto',
};

// Manchetes "do dia a dia" que aparecem de vez em quando.
// {no}, {do} e {o} viram uma zona: "no Valão", "da Grota", "o Mirante".
const MANCHETES_DIA_A_DIA = [
  'Calor de 45°C: morador {do} frita ovo na laje e viraliza',
  `${MARCAS.luz} promete que a luz volta "rapidinho"; morro acende vela pela 3ª vez na semana`,
  `Água da ${MARCAS.agua} sai com gosto de terra; empresa diz que é "sabor natural"`,
  `${MARCAS.onibus} quebra de novo e passageiros empurram o articulado na subida`,
  `${MARCAS.trem} atrasa 40 minutos; passageiro diz que "já tá no lucro"`,
  'Vizinhos {do} fazem vaquinha para consertar escadaria que a prefeitura esqueceu',
  `Saudade de Paris: ${POLITICOS.exGovernador} posa de novo com guardanapo na cabeça`,
  'Pagode na laje vai até as 6h; vizinho do lado pede "a última"',
  'Churrasco na laje: secretário de Obras aparece sem convite e come a picanha toda',
  'Flamengo perde e o silêncio toma conta do morro; vascaínos soltam fogos',
  'Botafoguense {do} ainda comemora a Libertadores e já mandou fazer outra bandeira',
  'Tricolor {do} pendura bandeira nova; vizinho rubro-negro reclama "do vento"',
  `${MARCAS.mercado} anuncia promoção de picanha e a fila dobra a esquina`,
  `Vendedor de ${MARCAS.mate} e ${MARCAS.biscoito} sobe o morro e esgota em 10 minutos`,
  `${MARCAS.tv} faz reportagem {no} e morador aparece dando tchau atrás do repórter`,
  'Mototáxi {do} sobe a escadaria de ré; especialistas não sabem explicar',
  'Gatonet cai na final do Carioca e {o} inteiro vai pro bar ver o jogo',
  `${MARCAS.refri} de copinho volta a custar R$ 1 só na birosca da Tia Cida`,
  `Em ano de eleição, ${POLITICOS.deputado} sobe o morro e promete "teleférico pra todo mundo"`,
];

// Escolhe um item ao acaso de uma lista
function sortear(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}
