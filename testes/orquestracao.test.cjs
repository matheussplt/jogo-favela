const { test } = require('node:test');
const assert = require('node:assert/strict');
const { REPOSITORIO, validarRemote, elegivel } = require('../ferramentas/orquestracao/politica.cjs');
const { validarTarefa } = require('../ferramentas/orquestracao/executor.cjs');
test('executor rejeita outro projeto, campos/comandos desconhecidos e tempo sem limite', () => {
  const base = { project: 'favela-city', id: 'favela-teste-001', type: 'text_review', objective: 'Rever texto', context: 'Trecho do jogo', max_seconds: 90 };
  validarTarefa(base);
  for (const diff of [{ project: 'outro' }, { type: 'shell' }, { command: 'git push' }, { max_seconds: 9999 }, { context: 'x'.repeat(6001) }]) assert.throws(() => validarTarefa({ ...base, ...diff }));
});
function caso() {
  return { pr: { state: 'open', draft: false, base: { ref: 'main', sha: 'base', repo: { full_name: REPOSITORIO } }, head: { sha: 'head', ref: 'codex/teste', repo: { full_name: REPOSITORIO } }, user: { login: 'matheussplt' }, mergeable_state: 'clean', labels: [{ name: 'favela-automerge' }], body: 'Favela-Review: head' },
    run: { event: 'pull_request', conclusion: 'success', head_sha: 'head', path: '.github/workflows/favela-validate.yml', display_title: 'favela:base' }, mainSha: 'base', files: [{ filename: 'js/interface.js' }] };
}
test('destino exato; rejeita referência, outro host e nomes parecidos', () => {
  validarRemote('https://github.com/matheussplt/jogo-favela.git');
  validarRemote('git@github.com:matheussplt/jogo-favela.git');
  for (const url of ['https://github.com/matheussplt/teste-nuvem.git', 'https://github.com.evil/matheussplt/jogo-favela', 'https://github.com/matheussplt/jogo-favela-extra']) assert.throws(() => validarRemote(url));
});
test('aceita só PR interno revisto e validado na base atual', () => assert.deepEqual(elegivel(caso()), []));
for (const [nome, mudar] of [
  ['HEAD alterado', c => { c.pr.head.sha = 'novo'; }],
  ['main avançou', c => { c.mainSha = 'nova-base'; }],
  ['fork', c => { c.pr.head.repo.full_name = 'outro/jogo-favela'; }],
  ['CI falhou', c => { c.run.conclusion = 'failure'; }],
  ['draft', c => { c.pr.draft = true; }],
  ['conflito', c => { c.pr.mergeable_state = 'dirty'; }],
  ['sem revisão', c => { c.pr.body = ''; }],
  ['workflow alterado', c => { c.files = [{ filename: '.github/workflows/favela-validate.yml' }]; }],
  ['teste removido', c => { c.files = [{ filename: 'testes/orquestracao.test.cjs', status: 'removed' }]; }],
  ['guard renomeado', c => { c.files = [{ filename: 'docs/normal.md', previous_filename: 'ferramentas/orquestracao/politica.cjs' }]; }],
]) test(`bloqueia ${nome}`, () => { const c = caso(); mudar(c); assert.ok(elegivel(c).length); });
test('CLI do OpenCode: variável manda, depois APPDATA, depois instalação em LOCALAPPDATA', () => {
  const { caminhoOpencodeCli } = require('../ferramentas/orquestracao/opencode-cli.cjs');
  const env = { APPDATA: 'C:\\A', LOCALAPPDATA: 'C:\\L' };
  const antigo = 'C:\\A\\ai.opencode.desktop\\cli\\2.2.5-x64\\opencode-cli.exe';
  const novo = 'C:\\L\\Programs\\ai.opencode.desktop\\resources\\opencode-cli.exe';
  assert.equal(caminhoOpencodeCli({ ...env, FAVELA_OPENCODE_CLI: 'C:\\x.exe' }, () => false), 'C:\\x.exe');
  assert.equal(caminhoOpencodeCli(env, () => true), antigo);
  assert.equal(caminhoOpencodeCli(env, c => c === novo), novo);
  assert.equal(caminhoOpencodeCli(env, () => false), antigo);
});
require('./oficina.test.cjs');
