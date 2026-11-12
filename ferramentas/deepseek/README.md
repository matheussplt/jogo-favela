# DeepSeek pela API (nuvem e Dell)

**Ponto-chave:** trabalho braçal (gerar código repetitivo, modelagem, variações, rascunhos de texto do jogo) vai para o DeepSeek; o Claude revê e decide sempre.

## Como chamar
```bash
python3 ferramentas/deepseek/deepseek.py --teste                    # confirma a ligação ("OK DeepSeek")
python3 ferramentas/deepseek/deepseek.py "pedido curto"
python3 ferramentas/deepseek/deepseek.py -f js/algum.js -p "Revê e sugere melhorias" -o /tmp/resposta.md
python3 ferramentas/deepseek/deepseek.py -m deepseek-v4-pro -f x.js -p "Gera a função ..."   # modelo forte
```
Só biblioteca padrão do Python. A linha `[deepseek] tokens_in/out` vai para o stderr.

## Onde funciona
| Sítio | Como recebe a chave |
|---|---|
| Threads na nuvem | ambiente de nuvem com `api.deepseek.com` permitido + *Network secret* para esse host (o proxy põe a chave; o script nunca a vê). Hoje: ambiente **DAP+DeepSeek** (só tem rede + chave, nenhum dado do DAP). |
| Dell NEXUS | variável de utilizador `DEEPSEEK_API_KEY` (o script também lê o registo do Windows) |

Se aparecer `ERRO de rede ... 403`, esta conversa corre num ambiente sem `api.deepseek.com`: abrir uma conversa nova (as novas usam o ambiente escolhido nas definições do projeto).

## Regras
- A chave nunca vai para o chat, para o repo nem para o OneDrive.
- Só código e textos do jogo. **Nunca dados do DAP.**
- O resultado do DeepSeek é rascunho: o Claude revê antes de entrar no jogo, e os testes em `testes/` continuam obrigatórios.
- A app DeepAI Code no PC continua a servir para o loop de arte que já está em curso; esta ferramenta é para chamadas diretas a partir da nuvem.
