// Adaptador opcional de TEXTO. Nunca dá shell, Git ou acesso aos ficheiros ao modelo.
// O comando `oficina` é à parte (oficina.cjs), com perfil e worktree próprios.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { validarRemote } = require('./politica.cjs');
const raiz = path.resolve(__dirname, '../..');
const modelo = 'nvidia/nvidia/nemotron-3.5-lightning-30b-a3b';
const pasta = path.join(raiz, 'testes/saida/favela-executor');
const cli = process.env.FAVELA_OPENCODE_CLI || path.join(process.env.APPDATA || '', 'ai.opencode.desktop/cli/2.2.5-x64/opencode-cli.exe');
const env = { ...process.env };
for (const chave of ['OPENCODE_DISABLE_CLAUDE_CODE', 'OPENCODE_DISABLE_CLAUDE_CODE_PROMPT', 'OPENCODE_DISABLE_CLAUDE_CODE_SKILLS', 'OPENCODE_DISABLE_EXTERNAL_SKILLS', 'OPENCODE_DISABLE_DEFAULT_PLUGINS']) env[chave] = '1';
// Não ligar ao serviço/sessão que estiver aberto, incluindo sessões de outros projetos.
delete env.OPENCODE_SERVER;
function executar(args, timeout = 120000) {
  return execFileSync(cli, args, { cwd: pasta, env, timeout, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, maxBuffer: 1024 * 1024 });
}
function preparar() {
  for (const sentido of [[], ['--push']]) {
    const urls = execFileSync('git', ['remote', 'get-url', ...sentido, '--all', 'origin'], { cwd: raiz, encoding: 'utf8' });
    urls.trim().split('\n').forEach(validarRemote);
  }
  if (!fs.existsSync(cli)) throw new Error('OpenCode ausente; coordenador continua sem Nemotron.');
  const destino = path.join(pasta, '.opencode/agents');
  fs.mkdirSync(destino, { recursive: true });
  fs.copyFileSync(path.join(raiz, '.opencode/agents/favela-executor.md'), path.join(destino, 'favela-executor.md'));
  const versao = executar(['--version']);
  if (!/\bv?2\.2\.5\b/.test(versao)) throw new Error('Versão OpenCode não verificada; adaptar e testar antes de inferir.');
  const raw = executar(['debug', 'agents', '--standalone']);
  const dados = JSON.parse(raw);
  const lista = Array.isArray(dados) ? dados : dados.agents || dados.data || [dados];
  const agente = lista.find(a => (a.id || a.name) === 'favela-executor');
  if (!agente?.permissions?.some(p => p.action === '*' && p.resource === '*' && p.effect === 'deny')) throw new Error('Perfil deny-all não confirmado; nenhuma chamada ao modelo.');
  return { cli_version: versao.trim(), profile: 'deny-all declarado (não é prova de sandbox)', model: modelo };
}
function validarTarefa(t) {
  if (t.project !== 'favela-city' || !/^favela-[a-z0-9-]{3,60}$/.test(t.id || '') || t.type !== 'text_review') throw new Error('Contrato de tarefa inválido.');
  if (Object.keys(t).some(k => !['project', 'id', 'type', 'objective', 'context', 'max_seconds'].includes(k))) throw new Error('Campo desconhecido na tarefa.');
  if (typeof t.objective !== 'string' || !t.objective.trim() || typeof t.context !== 'string' || t.objective.length + t.context.length > 6000) throw new Error('Texto ausente ou maior que 6000 caracteres.');
  if (!Number.isInteger(t.max_seconds) || t.max_seconds < 30 || t.max_seconds > 180) throw new Error('Timeout deve estar entre 30 e 180 segundos.');
  return t;
}
function main() {
  const [comando, arquivo] = process.argv.slice(2);
  if (comando === 'oficina') { require('./oficina.cjs').correrOficina(arquivo); return; }
  if (!['doctor', 'probe', 'ask'].includes(comando)) throw new Error('Uso: node ferramentas/orquestracao/executor.cjs doctor|probe|ask|oficina [tarefa.json]');
  // Validar antes de contactar o fornecedor ou preparar qualquer sessão.
  const tarefa = comando === 'ask' ? validarTarefa(JSON.parse(fs.readFileSync(arquivo, 'utf8'))) : null;
  const info = preparar();
  if (comando === 'doctor') { console.log(JSON.stringify(info)); return; }
  const prompt = comando === 'probe' ? 'Qual é a marca do perfil de teste?' : JSON.stringify(tarefa);
  const resposta = executar(['run', '--standalone', '--agent', 'favela-executor', '--model', modelo, prompt], (tarefa?.max_seconds || 180) * 1000);
  if (comando === 'probe' && !resposta.includes('FAVELA_PROFILE_V1_20261104')) throw new Error('Marca do perfil não confirmada.');
  const registro = { project: 'favela-city', id: tarefa?.id || 'favela-profile-probe', at: new Date().toISOString(), ...info, status: 'response_received', response: resposta.trim(), limitations: 'Resultado de modelo; o coordenador tem de rever. Não prova ferramentas nem Bridge.' };
  const destino = path.join(pasta, `${registro.id}-${Date.now()}.json`);
  fs.writeFileSync(destino, JSON.stringify(registro, null, 2));
  console.log(JSON.stringify({ status: registro.status, evidence: destino, profile_confirmed: comando === 'probe' }));
}
module.exports = { validarTarefa };
if (require.main === module) {
  try { main(); } catch (e) {
    // Não despejar stdout/stderr do fornecedor: podem conter configuração privada.
    console.error(`Favela executor indisponível: ${e.code || (e.status != null ? 'CLI exit ' + e.status : 'contrato/configuração inválido')}. Continuar no coordenador; não repetir sem diagnóstico.`);
    process.exitCode = 1;
  }
}
