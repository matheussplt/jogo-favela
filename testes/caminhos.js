// Caminhos usados pelos testes (Playwright). Funciona em qualquer pasta onde o repositório estiver.
const path = require('path');
const raiz = path.resolve(__dirname, '..');
module.exports = {
  JOGO: 'file://' + path.join(raiz, 'index.html'),                 // o jogo normal (vários arquivos)
  EMBRULHADO: 'file://' + path.join(raiz, 'dist', 'morro-acima.html'), // o jogo num arquivo só (gerado por testes/publicar.py)
};
