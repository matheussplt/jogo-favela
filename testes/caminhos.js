// Caminhos usados pelos testes (Playwright). Funciona em qualquer pasta onde o repositório estiver.
const path = require('path');
const raiz = path.resolve(__dirname, '..');
module.exports = {
  // qualidade dos gráficos nos testes (a máquina de teste não tem placa de vídeo: Alta/Ultra são lentas demais)
  QUALIDADE_TESTE: process.env.QUALIDADE || 'baixa',
  JOGO: 'file://' + path.join(raiz, 'index.html'),                 // o jogo normal (vários arquivos)
  EMBRULHADO: 'file://' + path.join(raiz, 'dist', 'morro-acima.html'), // o jogo num arquivo só (gerado por testes/publicar.py)
};
