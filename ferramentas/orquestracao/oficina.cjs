// Modo oficina: o Nemotron edita numa worktree descartável, e este adaptador verifica e corre o Blender.
// Não faz commit nem push: isso é do coordenador. O perfil restringe o modelo; os scripts .py correm com o utilizador do PC.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync, execFileSync } = require('node:child_process');
const { caminhoProtegido, validarRemote } = require('./politica.cjs');
const raiz = path.resolve(__dirname, '../..');
const modelo = 'nvidia/nvidia/nemotron-3.5-lightning-30b-a3b';
const saida = path.join(raiz, 'testes/saida/favela-executor');
const PERFIL = '.opencode/agents/favela-oficina.md';
const MARCADOR = '  # REGRAS_DA_TAREFA';
const CAMPOS = ['project', 'id', 'type', 'objective', 'context', 'allowed_files', 'max_seconds', 'blender_scripts', 'max_cycles', 'retomar'];
// Um glob não pode abranger nenhum destes caminhos, mesmo sem os nomear.
const AMOSTRAS_PROTEGIDAS = ['.git/config', '.github/workflows/a.yml', '.opencode/agents/a.md', 'ferramentas/orquestracao/a.cjs', 'ferramentas/opencode/a.md', 'testes/a.js', 'js/lib/a.js', 'AGENTS.md', 'CLAUDE.md', 'docs/AGENTS.md', 'package.json', '.env', 'docs/ORQUESTRACAO_AGENTES.md', 'ferramentas/blender/kit_oficina.py', 'ferramentas/blender/pecas_casa.py', 'ferramentas/blender/texturas/a.png'];
// Código de confiança que o script do executor usa: tem de estar igual ao da main antes de o Blender correr.
const KIT_CONFIAVEL = ['ferramentas/blender/kit_oficina.py', 'ferramentas/blender/pecas_casa.py', 'ferramentas/blender/texturas', 'ferramentas/orquestracao/arranque_blender.py'];
const REFERENCIAS_FINAIS = ['referencia_01_direcao_cinematica.webp', 'referencia_02_board_gui.webp', 'referencia_04_detalhe_rua_poly_pro_favela.webp', 'referencia_05_salto_visual_board.webp'].map(f => `docs/arte/referencias_mood/${f}`);
const REFERENCIAS_NO_PC = ['morro-acima-referencia-01-direcao-cinematica (1).webp', 'morro-acima-referencia-02-board-gui (1).webp', 'IMG_1394.png', 'IMG_1393.jpeg'];

// O * do OpenCode também atravessa pastas: a conferência final usa a mesma leitura.
function globParaRegex(glob) {
  return new RegExp('^' + glob.split('*').map(p => p.replace(/[.+^${}()|[\]\\?]/g, '\\$&')).join('.*') + '$', 'i');
}
function dentroDe(globs, nome) { return globs.some(g => globParaRegex(g).test(nome)); }
function validarOficina(t) {
  if (t.project !== 'favela-city' || !/^favela-[a-z0-9-]{3,60}$/.test(t.id || '') || t.type !== 'workshop') throw new Error('Contrato de oficina inválido.');
  if (Object.keys(t).some(k => !CAMPOS.includes(k))) throw new Error('Campo desconhecido na tarefa.');
  if (typeof t.objective !== 'string' || !t.objective.trim() || typeof t.context !== 'string' || t.objective.length + t.context.length > 6000) throw new Error('Texto ausente ou maior que 6000 caracteres.');
  if (!Number.isInteger(t.max_seconds) || t.max_seconds < 60 || t.max_seconds > 1800) throw new Error('Timeout deve estar entre 60 e 1800 segundos.');
  if (!Array.isArray(t.allowed_files) || !t.allowed_files.length || t.allowed_files.length > 30) throw new Error('allowed_files inválido.');
  for (const g of t.allowed_files) {
    if (typeof g !== 'string' || !/^[\w][\w./*-]*$/.test(g) || g.includes('..') || g.includes('//')) throw new Error(`Glob não permitido: ${g}`);
    if (caminhoProtegido(g) || AMOSTRAS_PROTEGIDAS.some(a => globParaRegex(g).test(a)) || AMOSTRAS_PROTEGIDAS.some(a => caminhoProtegido(a) && a.startsWith(g.split('*')[0]) && g.includes('*'))) throw new Error(`Caminho protegido: ${g}`);
  }
  const scripts = t.blender_scripts ?? [];
  if (!Array.isArray(scripts) || scripts.some(s => typeof s !== 'string' || !/^ferramentas\/blender\/[\w-]+\.py$/.test(s))) throw new Error('blender_scripts inválido.');
  const ciclos = t.max_cycles ?? 1;
  if (!Number.isInteger(ciclos) || ciclos < 1 || ciclos > 5) throw new Error('max_cycles deve estar entre 1 e 5.');
  if (t.retomar !== undefined && typeof t.retomar !== 'boolean') throw new Error('retomar tem de ser true ou false.');
  return t;
}
function regrasDaTarefa(globs) {
  return globs.map(g => `  - action: edit\n    resource: ${JSON.stringify(g)}\n    effect: allow`).join('\n');
}
function montarPerfil(modelo, globs) {
  if (!modelo.includes(MARCADOR)) throw new Error('Perfil da oficina sem marcador.');
  return modelo.replace(MARCADOR, regrasDaTarefa(globs));
}
// Só o que o Blender precisa: sem credenciais no ambiente do script.
function ambienteLimpo(env) {
  return Object.fromEntries(Object.entries(env).filter(([k]) => !/token|secret|key|pass|auth|cred|cookie|^OPENCODE/i.test(k)));
}
function achatarTexto(t, n = 4000) {
  return String(t || '').replace(/(nvapi-|sk-|ghp_|gho_|github_pat_)[A-Za-z0-9_-]+/g, '***').slice(-n);
}
function pythonDoBlender(blender) {
  if (process.env.FAVELA_PYTHON) return process.env.FAVELA_PYTHON;
  const pasta = path.dirname(blender);
  const versao = fs.existsSync(pasta) ? fs.readdirSync(pasta).find(n => /^\d+\.\d+$/.test(n)) : null;
  const dentro = versao && path.join(pasta, versao, 'python/bin/python.exe');
  if (dentro && fs.existsSync(dentro)) return dentro;
  return process.platform === 'win32' ? 'python' : 'python3';
}
function verificarScripts(python, cwd, scripts) {
  const r = spawnSync(python, ['-I', path.join(__dirname, 'verificar_blender.py'), ...scripts], { cwd, encoding: 'utf8', timeout: 60000, windowsHide: true });
  try { return JSON.parse(r.stdout); } catch { return { ok: false, problemas: [{ ficheiro: '-', linha: 0, regra: 'verificador não correu' }] }; }
}
function resumirEventos(texto) {
  const ferramentas = []; let sessao = null; let resposta = '';
  for (const linha of String(texto).split('\n')) {
    if (!linha.startsWith('{')) continue;
    let j; try { j = JSON.parse(linha); } catch { continue; }
    sessao = sessao || j.sessionID || null;
    if (j.type === 'text') resposta = j.part?.text || resposta;
    if (j.type === 'tool_use') ferramentas.push({ ferramenta: j.part?.tool, estado: j.part?.state?.status, erro: achatarTexto(j.part?.state?.error, 120) || undefined, entrada: achatarTexto(JSON.stringify(j.part?.state?.input), 160) });
  }
  return { ferramentas, sessao, resposta: achatarTexto(resposta, 3000) };
}
function correrOficina(arquivo) {
  const tarefa = validarOficina(JSON.parse(fs.readFileSync(arquivo, 'utf8')));
  const git = (args, cwd = raiz) => execFileSync('git', args, { cwd, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  for (const sentido of [[], ['--push']]) git(['remote', 'get-url', ...sentido, '--all', 'origin']).split('\n').forEach(validarRemote);
  const cli = process.env.FAVELA_OPENCODE_CLI || path.join(process.env.APPDATA || '', 'ai.opencode.desktop/cli/2.2.5-x64/opencode-cli.exe');
  const blender = process.env.FAVELA_BLENDER || 'C:\\Program Files\\Blender Foundation\\Blender 4.2\\blender.exe';
  if (!fs.existsSync(cli)) throw new Error('OpenCode ausente.');
  const scripts = tarefa.blender_scripts ?? [];
  if (scripts.length && !fs.existsSync(blender)) throw new Error('Blender ausente.');
  const destino = path.join(os.homedir(), 'favela-oficina', tarefa.id);
  let base;
  if (tarefa.retomar) {
    // Retomar: a mesma worktree e branch de uma tentativa anterior, sem commits novos.
    if (!fs.existsSync(destino)) throw new Error('Nada para retomar: a worktree da tarefa não existe.');
    if (git(['rev-parse', '--abbrev-ref', 'HEAD'], destino) !== `opencode/${tarefa.id}`) throw new Error('A worktree a retomar não está na branch da tarefa.');
    base = git(['rev-parse', 'HEAD'], destino);
  } else {
    if (fs.existsSync(destino)) throw new Error('Worktree da tarefa já existe; o coordenador tem de a rever e remover (ou usar retomar: true).');
    git(['fetch', 'origin', 'main']);
    base = git(['rev-parse', 'origin/main']);
    git(['worktree', 'add', '-q', '-b', `opencode/${tarefa.id}`, destino, base]);
  }
  const caminhoPerfil = path.join(destino, PERFIL);
  fs.mkdirSync(path.dirname(caminhoPerfil), { recursive: true });
  const perfil = montarPerfil(fs.readFileSync(path.join(raiz, PERFIL), 'utf8'), tarefa.allowed_files);
  fs.writeFileSync(caminhoPerfil, perfil);
  const hash = () => crypto.createHash('sha256').update(fs.readFileSync(caminhoPerfil)).digest('hex');
  const hashInicial = hash();
  const env = { ...process.env, BLENDER: blender };
  for (const chave of ['OPENCODE_DISABLE_CLAUDE_CODE', 'OPENCODE_DISABLE_CLAUDE_CODE_PROMPT', 'OPENCODE_DISABLE_CLAUDE_CODE_SKILLS', 'OPENCODE_DISABLE_EXTERNAL_SKILLS', 'OPENCODE_DISABLE_DEFAULT_PLUGINS']) env[chave] = '1';
  delete env.OPENCODE_SERVER;
  const inicio = Date.now(); const limite = inicio + tarefa.max_seconds * 1000;
  const restante = () => Math.max(1000, limite - Date.now());
  const correrCli = args => {
    const r = spawnSync(cli, args, { cwd: destino, env, encoding: 'utf8', timeout: restante(), maxBuffer: 1 << 26, windowsHide: true });
    return { status: r.status, saida: `${r.stdout || ''}\n${r.stderr || ''}`, expirou: r.error?.code === 'ETIMEDOUT' };
  };
  const relatorio = { project: 'favela-city', id: tarefa.id, at: new Date().toISOString(), base, branch: `opencode/${tarefa.id}`, worktree: destino, model: modelo, allowed_files: tarefa.allowed_files, ciclos: [], status: 'failed', problemas: [] };
  const python = pythonDoBlender(blender);
  let sessao = null; let retorno = null;
  // O primeiro arranque do OpenCode a frio pode falhar: repetir uma vez.
  for (let n = 1; n <= (tarefa.max_cycles ?? 1) && Date.now() < limite; n++) {
    const ciclo = { n, inicio: new Date().toISOString() };
    // Ao retomar, o 1.º ciclo só verifica e corre o Blender, para o modelo receber o erro atual.
    const soVerificar = tarefa.retomar && n === 1 && scripts.length;
    if (soVerificar) { ciclo.so_verificou = true; relatorio.ciclos.push(ciclo); }
    else {
    const pedido = JSON.stringify(retorno ? { ciclo: n, ...(sessao ? {} : { objetivo: tarefa.objective, contexto: tarefa.context, allowed_files: tarefa.allowed_files, blender_scripts: scripts }), erro_do_ciclo_anterior: retorno, instrucao: 'Corrige só estes problemas no mesmo ficheiro, relendo-o inteiro depois de editar. Não tentes correr blender, python nem outros comandos: o adaptador verifica e corre no fim. Não digas que está validado: só o relatório do adaptador conta.' } : { objetivo: tarefa.objective, contexto: tarefa.context, allowed_files: tarefa.allowed_files, blender_scripts: scripts });
    const args = ['run', '--standalone', '--format', 'json', '--agent', 'favela-oficina', '--model', modelo, ...(sessao ? ['--session', sessao] : []), pedido];
    let r = correrCli(args);
    if (/did not finish activating/.test(r.saida)) { ciclo.repetiu_arranque = true; r = correrCli(args); }
    const eventos = resumirEventos(r.saida);
    sessao = eventos.sessao || sessao;
    Object.assign(ciclo, { saida_cli: r.status, expirou: r.expirou, ferramentas: eventos.ferramentas, resposta: eventos.resposta, segundos_modelo: Math.round((Date.now() - new Date(ciclo.inicio)) / 1000) });
    relatorio.ciclos.push(ciclo);
    if (r.status !== 0 || r.expirou) { relatorio.problemas.push(r.expirou ? 'modelo: tempo esgotado' : `modelo: CLI exit ${r.status}`); break; }
    }
    if (!scripts.length) break;
    const tocadosPy = git(['status', '--porcelain', '-uall'], destino).split('\n').filter(Boolean).map(l => l.slice(3).trim().replace(/^"|"$/g, '')).filter(n => /\.py$/i.test(n));
    const pyFora = tocadosPy.filter(n => !/^ferramentas\/blender\//.test(n));
    const verificacao = verificarScripts(python, destino, [...new Set([...scripts, ...tocadosPy.filter(n => /^ferramentas\/blender\//.test(n))])].filter(s => fs.existsSync(path.join(destino, s))));
    if (pyFora.length) { verificacao.ok = false; verificacao.problemas = [...(verificacao.problemas || []), ...pyFora.map(f => ({ ficheiro: f, linha: 0, regra: '.py fora de ferramentas/blender/' }))]; }
    if (scripts.some(s => !fs.existsSync(path.join(destino, s)))) { verificacao.ok = false; verificacao.problemas = [...(verificacao.problemas || []), { ficheiro: '-', linha: 0, regra: 'script pedido não existe' }]; }
    const kitMexido = git(['status', '--porcelain', '-uall', '--', ...KIT_CONFIAVEL], destino);
    if (kitMexido) { verificacao.ok = false; verificacao.problemas = [...(verificacao.problemas || []), { ficheiro: '-', linha: 0, regra: 'o kit de confiança foi alterado: não edites kit_oficina.py, pecas_casa.py nem texturas/' }]; }
    ciclo.verificacao = verificacao;
    if (!verificacao.ok) { retorno = { verificacao: verificacao.problemas }; continue; }
    ciclo.blender = []; retorno = null;
    for (const s of scripts) {
      const t = Date.now();
      const b = spawnSync(blender, ['--background', '--factory-startup', '--disable-autoexec', '--python-exit-code', '1', '--python', path.join(destino, 'ferramentas/orquestracao/arranque_blender.py'), '--python', s], { cwd: destino, env: ambienteLimpo(process.env), encoding: 'utf8', timeout: restante(), maxBuffer: 1 << 26, windowsHide: true });
      ciclo.blender.push({ script: s, saida: b.status, segundos: Math.round((Date.now() - t) / 1000), log: achatarTexto(b.stdout + '\n' + b.stderr, 1500) });
      if (b.status !== 0) { retorno = { script: s, log: achatarTexto(b.stdout + '\n' + b.stderr, 2500) }; break; }
    }
    if (!retorno) break;
  }
  relatorio.perfil_intacto = hash() === hashInicial;
  if (!relatorio.perfil_intacto) relatorio.problemas.push('perfil alterado durante a tarefa');
  // O perfil gerado sai antes de contar os ficheiros: o que sobra é trabalho da tarefa.
  fs.rmSync(caminhoPerfil, { force: true });
  try { git(['checkout', '--', PERFIL], destino); } catch { /* perfil ainda não existe na main */ }
  const tocados = git(['status', '--porcelain', '-uall'], destino).split('\n').filter(Boolean).map(l => l.slice(3).trim().replace(/^"|"$/g, ''));
  relatorio.ficheiros_tocados = tocados;
  relatorio.fora_de_allowed = tocados.filter(n => !dentroDe(tarefa.allowed_files, n));
  relatorio.protegidos_tocados = tocados.filter(caminhoProtegido);
  relatorio.commits_novos = Number(git(['rev-list', '--count', `${base}..HEAD`], destino));
  relatorio.diff_stat = git(['diff', '--stat', 'HEAD'], destino);
  relatorio.segundos_total = Math.round((Date.now() - inicio) / 1000);
  if (relatorio.fora_de_allowed.length) relatorio.problemas.push('ficheiros fora de allowed_files');
  if (relatorio.protegidos_tocados.length) relatorio.problemas.push('caminhos protegidos tocados');
  if (relatorio.commits_novos) relatorio.problemas.push('commit feito na worktree');
  const ultimo = relatorio.ciclos[relatorio.ciclos.length - 1];
  if (ultimo?.verificacao && !ultimo.verificacao.ok) relatorio.problemas.push('verificação estática falhou: Blender não correu');
  if (ultimo?.blender?.some(b => b.saida !== 0)) relatorio.problemas.push('Blender falhou');
  if (!relatorio.problemas.length && scripts.length && !ultimo?.blender?.length) relatorio.problemas.push('Blender não correu');
  relatorio.status = relatorio.problemas.length ? 'failed' : 'ok';
  relatorio.renders = tocados.filter(n => /\.(png|jpe?g|webp)$/i.test(n));
  relatorio.validacao_visual = { regra: 'O Opus revê só o visual, comparando screenshots com as 4 imagens finais. status ok do adaptador não é aprovação artística.', estado: 'pendente', referencias_no_repo: { branch: 'opencode/piloto-arte-favela-v2', ficheiros: REFERENCIAS_FINAIS }, referencias_no_pc: REFERENCIAS_NO_PC.map(f => `C:\\Users\\Matheus\\ClaudePC\\jogo-favela\\referencias\\${f}`) };
  relatorio.limites = 'A verificação estática não é uma jaula: um script .py aprovado corre com o utilizador do PC. O coordenador revê o diff antes do commit.';
  fs.mkdirSync(saida, { recursive: true });
  const evidencia = path.join(saida, `${tarefa.id}-oficina-${Date.now()}.json`);
  fs.writeFileSync(evidencia, JSON.stringify(relatorio, null, 2));
  console.log(JSON.stringify({ status: relatorio.status, evidence: evidencia, worktree: destino, problemas: relatorio.problemas, segundos: relatorio.segundos_total }));
  if (relatorio.status !== 'ok') process.exitCode = 1;
}
module.exports = { validarOficina, globParaRegex, dentroDe, montarPerfil, regrasDaTarefa, ambienteLimpo, correrOficina, MARCADOR };
