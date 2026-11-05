// Onde está a CLI do OpenCode nesta máquina. A versão é confirmada depois, por quem a usa.
const fs = require('node:fs');
const path = require('node:path');

function caminhoOpencodeCli(env = process.env, existe = fs.existsSync) {
  // Escolha explícita manda sempre: se estiver errada, falha em vez de usar outro binário.
  if (env.FAVELA_OPENCODE_CLI) return env.FAVELA_OPENCODE_CLI;
  // path.win32: estes caminhos são do Windows, mesmo com o teste a correr noutro sistema.
  const candidatos = [
    env.APPDATA && path.win32.join(env.APPDATA, 'ai.opencode.desktop/cli/2.2.5-x64/opencode-cli.exe'),
    env.LOCALAPPDATA && path.win32.join(env.LOCALAPPDATA, 'Programs/ai.opencode.desktop/resources/opencode-cli.exe'),
  ].filter(Boolean);
  return candidatos.find(c => existe(c)) || candidatos[0] || 'opencode-cli.exe';
}

module.exports = { caminhoOpencodeCli };
