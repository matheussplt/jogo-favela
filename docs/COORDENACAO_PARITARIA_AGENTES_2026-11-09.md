# Coordenação paritária Codex ↔ Claude Opus — Favela City / Morro Acima (09/11/2026)

**Decisão do utilizador:** Codex/ChatGPT e Claude Opus têm igual autonomia para coordenar o `matheussplt/jogo-favela`; nenhum fica subordinado ao outro. O OpenCode/Nemotron é executor opcional de ambos e nunca decide produto, aprova o próprio código ou integra sozinho. Acessos são apenas os que estiverem tecnicamente disponíveis na sessão.

## Continuidade e alternância

1. **Um coordenador por tarefa**, não necessariamente por projeto. Tarefas independentes podem avançar em paralelo; ficheiros de alto conflito têm um único responsável por vez. Ver `AGENTS.md` e `docs/ORQUESTRACAO_AGENTES.md`.
2. Em cada tarefa, registar contexto seguro e objetivo, responsável, estado (`active`, `blocked`, `handoff_requested`, `completed`), branch, SHA base/último SHA, ficheiros permitidos, testes realmente executados, alterações pendentes, limitações e próximo passo. Atualizar `docs/HANDOFF_CODEX.md` e os PRs como fonte versionada. Não pressupor memória partilhada das conversas.
3. Quando um agente atingir limites ou ficar indisponível, deixar checkpoint `handoff_requested` quando possível. O outro relê PRs, commits e estado local remoto efetivamente acessível, verifica se há tarefa/processo ainda ativo e assume **sem executar em duplicado**. Sem checkpoint, reconstruir só a partir de provas e sinalizar incerteza.
4. **Handoff não equivale a failover automático.** Atualmente não há detector partilhado de quota dos fornecedores nem lock atómico que impeça duas sessões de assumir a mesma tarefa. A mudança de coordenador exige uma passagem explícita ou uma verificação de estado; implementar automatização só após testes de concorrência e recuperação.
5. Ambos podem preparar, testar, abrir PRs e integrar alterações de desenvolvimento que passaram nos testes e seguem as aprovações atuais. Decisões de produto, publicação do jogo e mudanças fora do escopo continuam reservadas ao utilizador e às regras próprias.

## Executor e isolamento

- Este repositório tem adaptador próprio `ferramentas/orquestracao/executor.cjs` e oficina Blender. Confirmar `doctor`/`probe` e o estado efetivo **no computador de execução**, não num chat. O Nemotron NVIDIA usa inferência remota, apesar do OpenCode funcionar no Windows.
- Não reutilizar a Bridge DAP, a fila `agent-bridge` do `teste-nuvem`, Outlook, dossiês, acessos, credenciais ou diretórios corporativos. O DAP é apenas referência conceptual em modo leitura.
- O foco permanece desktop/web com Three.js; não retomar desenvolvimento mobile nem alterar economia/saves/simulação sem objetivo autorizado.
- Não existe atualmente worker/Bridge remoto próprio do Favela City comprovado. O adaptador local documentado não garante que uma sessão ChatGPT cloud possa controlar a máquina.
