---
name: verificar-antes-de-entregar
description: Passos para validar uma alteração ao jogo antes de commit ou PR (verificação rápida, teste do assunto, arquivo único, smoke). Usar ao terminar uma alteração.
---

1. Corre `powershell -NoProfile -File scripts/check.ps1` (cerca de 15 s). É a mesma verificação do hook Stop.
2. Corre o teste do assunto alterado. Os testes ficam em `testes/` e cada um está descrito em `testes/LEIA-ME.md`. Corre-os sempre a partir de `testes/saida/`, porque as fotos caem na pasta atual.
3. Se mexeste em carregamento, save ou interface, corre `python testes/publicar.py` e depois `PLAYWRIGHT=<caminho> node testes/orquestracao-smoke.cjs`.
4. Regressão completa (`bash testes/rodar-todos.sh`, cerca de 10 min) só quando a alteração é larga. Passou quando todas as linhas dizem `erros: []`.
5. No fim, diz ao dono o que foi testado e o que ficou por verificar.
