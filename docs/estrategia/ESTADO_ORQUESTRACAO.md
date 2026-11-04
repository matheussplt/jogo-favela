# Estado operacional — orquestração Favela City

> **Atualização posterior nesta sessão — PR #11:** a preparação operacional está em [`../ORQUESTRACAO_AGENTES.md`](../ORQUESTRACAO_AGENTES.md). Foram criados adaptador de texto isolado e CI/guardas no jogo, sem alterações globais. 13 testes da política e smoke desktop (fonte + arquivo único, simulação curta e save) passaram localmente. OpenCode 2.2.5 existe nesta máquina, mas o perfil não carregou por falha de ativação de plugins; chamada Nemotron aqui não comprovada. As fases e pendências abaixo são o registo anterior. Nenhuma tarefa Blender foi executada.

**Atualizado:** 04/11/2026  
**Missão:** [Objetivo aprovado](OBJETIVO_ORQUESTRACAO_AUTONOMA.md)  
**Fase:** A — reconhecimento/documentação  
**Situação:** objetivo aprovado, **não implementado**; nenhuma nova execução de agentes ou alteração no servidor decorre deste registo.

## Leitura rápida para Opus, Codex ou OpenCode (60 segundos)

1. **Não confundas os projetos.** `matheussplt/teste-nuvem` = referência técnica **só leitura**. `matheussplt/jogo-favela` = único repositório autorizado a alterações desta missão.
2. **Não quebres o que já existe.** Samsung, DAP Bridge e Outlook continuam independentes. Não instalar, alterar, reiniciar nem criar worker global sem autorização e validação específica.
3. **Meta:** Nemotron/OpenCode faz implementação e autocorreções no workspace do jogo; Opus usa poucos tokens para desenhar critérios e auditar provas; Codex pode ajudar a coordenar.
4. **Não confundas plano com capacidade comprovada.** Nemotron NVIDIA documentado usa inferência remota. A bridge DAP funciona para tipos limitados; acesso remoto geral a shell/browser/código do jogo não está confirmado.
5. **Não atropeles a tarefa atual do OpenCode.** Ver `ferramentas/opencode/TAREFA_ATUAL.md`. Este objetivo de infraestrutura é independente de eventuais branches de arte/Blender em andamento.

## Matriz de evidências (04/11/2026)

| Capacidade | Estado | Evidência / limite |
|---|---|---|
| Acesso e leitura da documentação dos dois repositórios | **Verificado nesta sessão** | GitHub; sem modificações em `teste-nuvem` |
| Criação de documentação em branch do jogo | **Verificado nesta sessão** | `docs/orquestracao-autonoma-20261104` |
| Comunicação GitHub → Samsung → GitHub no DAP | **Documentado como comprovado no DAP** | Pedidos tipificados e resposta; não é API geral |
| Teste público de navegador do Samsung na Bridge | **Documentado como comprovado no DAP** | URL pública limitada; não browser livre |
| OpenCode invocar Nemotron de forma isolada | **Documentado como comprovado no DAP** | Não equivale a trabalho delegável no jogo |
| Inferência Nemotron integralmente local no Samsung | **Não comprovado; documentação indica remoto NVIDIA** | Não enviar segredos ou dados DAP |
| Bridge/canal exclusivo para tarefas Favela City | **Não implementado/por verificar** | Definir contrato, segurança e isolamento antes de usar |
| Escrita remota arbitrária, terminal livre ou browser autenticado | **Não autorizado por esta missão** | Exige implementação e autorização separada |
| CI/gates/merge automático de código do jogo | **Não demonstrado** | Plano futuro, não funcionalidade ativa |
| Testes de jogo em GPU real no Samsung e recuperação após reinício | **Não verificado** | Confirmar no piloto; não presumir |

*As linhas referentes ao DAP foram obtidas de `teste-nuvem/AGENTS.md`, `DAP_INFRAESTRUTURA_AGENTES.md` e contratos em `docs/estrategia/`. Tratam-se de provas registadas no repositório, não de inspeção ao estado vivo do Samsung nesta sessão.*

## Plano de execução pendente (ainda não iniciado)

- [x] Dono aprova visão, papéis, regras, separação de projetos e fase documental.
- [x] Consultar documentação central da `teste-nuvem` apenas em leitura.
- [x] Registar objetivo e estado numa branch **do jogo**.
- [x] Criar PR de documentação do jogo (**#10**); verificar no GitHub o estado de integração do PR antes de assumir que está na `main`.
- [ ] Na próxima sessão, inventariar **só leitura** a arquitetura aplicável e comparar com a branch/tarefa ativa do jogo.
- [ ] Apresentar desenho mínimo de canal/worker isolado, mapa de permissões, controlo de concorrência, custos e rollback.
- [ ] Solicitar validação específica **antes** de mexer na infraestrutura global ou instalar serviços.
- [ ] Fazer piloto pequeno e verificável antes de permitir integrações automáticas de código.

## Handoff recomendado

**Quem assumir esta missão deverá:**
- Ler primeiro `AGENTS.md`, este estado e o [objetivo](OBJETIVO_ORQUESTRACAO_AUTONOMA.md); depois consultar apenas secções relevantes dos contratos DAP **em leitura**.
- Consultar `docs/HANDOFF_CODEX.md`, `docs/VISAO_E_ROADMAP.md` e branches/PRs recentes do jogo para perceber o trabalho já em curso.
- Manter uma linha por tarefa com: missão, objetivo, responsável, branch, último SHA, testes, provas, problemas, próximo passo e autorização aplicável.
- Não alterar a missão atual do OpenCode nem retirar prioridade a trabalho de jogo já aprovado pelo dono sem decisão dele.
- Registar sempre **feito / por confirmar / bloqueado**, sem converter intenções em factos.

**Próxima ação segura:** propor o contrato técnico mínimo para tarefas Favela City e os testes de isolamento, **sem implementar ainda**. A `teste-nuvem` permanece intocada.
