const REPOSITORIO = 'matheussplt/jogo-favela';

function validarRemote(url) {
  if (!/^(?:https:\/\/github\.com\/|git@github\.com:)matheussplt\/jogo-favela(?:\.git)?\/?$/.test(url.trim())) {
    throw new Error('Operação permitida apenas em matheussplt/jogo-favela.');
  }
}

function caminhoProtegido(nome) {
  return /^(?:\.github\/|\.opencode\/|ferramentas\/orquestracao\/|ferramentas\/opencode\/|testes\/|js\/lib\/)/i.test(nome) ||
    /(?:^|\/)(?:AGENTS(?:\.override)?\.md|CLAUDE\.md|orquestracao[^/]*|package[^/]*\.json|[^/]*lock[^/]*|\.env[^/]*|secrets?|credentials?)(?:\/|$)/i.test(nome);
}

function elegivel({ pr, run, mainSha, files }) {
  const motivos = [];
  if (pr.state !== 'open' || pr.draft || pr.base.ref !== 'main') motivos.push('PR fechado, draft ou base diferente');
  if (pr.base.repo.full_name !== REPOSITORIO || pr.head.repo?.full_name !== REPOSITORIO) motivos.push('repositório diferente');
  if (pr.user.login !== 'matheussplt' || !/^(codex|claude|opencode|agents)\//.test(pr.head.ref)) motivos.push('origem não elegível');
  if (run.event !== 'pull_request' || run.conclusion !== 'success' || run.head_sha !== pr.head.sha ||
      run.path !== '.github/workflows/favela-validate.yml' || run.display_title !== `favela:${mainSha}`) motivos.push('HEAD/base sem validação atual');
  if (pr.base.sha !== mainSha || pr.mergeable_state !== 'clean') motivos.push('base desatualizada ou merge bloqueado');
  if (!(pr.labels || []).some(l => l.name === 'favela-automerge') || !(pr.body || '').includes(`Favela-Review: ${pr.head.sha}`)) motivos.push('revisão do coordenador ausente');
  if (!files.length || files.some(f => [f.filename, f.previous_filename].filter(Boolean).some(caminhoProtegido))) motivos.push('governação, testes ou automação exigem revisão específica');
  return motivos;
}

module.exports = { REPOSITORIO, validarRemote, caminhoProtegido, elegivel };
