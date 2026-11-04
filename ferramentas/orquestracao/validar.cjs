// Sem dependências: valida o repositório e a sintaxe antes de qualquer push.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { validarRemote } = require('./politica.cjs');
const raiz = path.resolve(__dirname, '../..');
function git(...args) { return execFileSync('git', args, { cwd: raiz, encoding: 'utf8' }).trim(); }
for (const sentido of [[], ['--push']]) {
  for (const url of git('remote', 'get-url', ...sentido, '--all', 'origin').split('\n')) validarRemote(url);
}
const arquivos = git('ls-files', '--cached', '--others', '--exclude-standard', '-z').split('\0').filter(Boolean);
for (const nome of arquivos) {
  const local = path.join(raiz, nome);
  if (!fs.existsSync(local)) continue;
  if (/(?:^|\/)(?:\.env[^/]*|secrets?|credentials?|node_modules)(?:\/|$)/i.test(nome) || /\.(?:pem|key|pfx|pst|msg|eml|sqlite3?|db)$/i.test(nome)) throw new Error(`Ficheiro não permitido: ${nome}`);
  if (fs.lstatSync(local).isSymbolicLink()) throw new Error(`Link não permitido: ${nome}`);
  if (fs.statSync(local).size > 20_000_000) throw new Error(`Ficheiro demasiado grande: ${nome}`);
  if (/\.(?:js|cjs)$/.test(nome)) execFileSync(process.execPath, ['--check', local], { stdio: 'pipe' });
  if (nome.endsWith('.json')) JSON.parse(fs.readFileSync(local, 'utf8'));
}
console.log(`Favela: remote confirmado; ${arquivos.length} ficheiros verificados.`);
