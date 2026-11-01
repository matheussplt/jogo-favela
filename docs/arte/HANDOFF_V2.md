# HANDOFF — Morro Acima, direção artística V2 / Lote A

**Atualizado:** 2026-11-01
**Branch:** `opencode/piloto-arte-favela-v2`
**Fase:** produção experimental de 12 edifícios (Lote A); GLBs ainda por executar e avaliar.
**Main:** não alterada. Sem merge autorizado.

## Situação confirmada

- Casa-piloto V2: `ferramentas/blender/piloto_v2.py` executada **localmente** no Samsung do proprietário com Blender 4.2.23. Exportou `ferramentas/glb/piloto_v2/casa_piloto.glb` (956 triângulos, 10 materiais), render PNG gerado em `C:\testes\saida\casa_piloto_v2.png` por comportamento do caminho relativo do Blender. Render analisado e considerado base suficiente para continuar, mas ainda não padrão artístico definitivo.
- Lote A: `ferramentas/blender/biblioteca_edificios.py` refeito para utilizar o kit funcional `pecas_casa.py`. Contém 12 receitas arquitetónicas, exporta GLBs individuais e conjunto; a execução real **ainda não foi testada**.
- Galeria: `galeria_v2.html` reescrita com Three.js e GLTFLoader locais, seleção individual, arrastar para girar e scroll para zoom; **ainda não testada** no browser após exportação.
- Os primeiros scripts do Nemotron tinham erros reais (mats como função tratada como dicionário, variáveis não definidas, chamada Blender inexistente, galeria incompleta). Foram substituídos na branch experimental por implementações coerentes com as APIs existentes. Nunca declarar produção/validação até executar.

## Arquivos principais

- `docs/arte/DIRECAO_VISUAL_FAVELA_V2.md`: referências Little Favelas + Poly Pro Favela; linguagem original estilizada brasileira.
- `ferramentas/blender/pecas_casa.py`: kit de malha, atlas de fachadas, materiais e exportação.
- `ferramentas/blender/piloto_v2.py`: casa-piloto aprovada apenas como ponto de partida.
- `ferramentas/blender/biblioteca_edificios.py`: **12 modelos V2** em produção.
- `galeria_v2.html`: galeria local de comparação, sem alterar o jogo.
- `ferramentas/glb/loteA_v2/edif_<tipo>.glb`: 12 saídas esperadas.
- `ferramentas/glb/loteA_12ed.glb`: cena com 12 edifícios em grelha (arquivo de referência, não prefab para o jogo).

## Para executar no Samsung (PowerShell)

Diretório local: `C:\Users\Matheus\ClaudePC\jogo-favela`.

1. `git status -sb` — preservar arquivos locais não rastreados, inclusive `preview-biblioteca-favela.html`, `RESUMO_MISSAO_V2.md` e `PUSH_CONFIRMATION.md`.
2. `git pull --ff-only` na branch acima para obter as correções.
3. Executar **sem prévia pesada**:

```powershell
& "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P "ferramentas/blender/biblioteca_edificios.py" -- "ferramentas/glb/loteA_12ed.glb"
```

4. Verificar no terminal a linha `RESULTADO 12 / 12 edifícios`, ausência de traceback e arquivos `ferramentas/glb/loteA_v2/edif_*.glb`.
5. Iniciar servidor local na raiz da pasta: `py -m http.server 8000`. Abrir `http://localhost:8000/galeria_v2.html`. A galeria usa JS local e necessita dos GLBs exportados.
6. Enviar prints e/ou erros ao agente revisor. Não julgar qualidade apenas pelo relatório textual; comparar visuais.

O código da galeria e o script foram **revistos estaticamente**, mas não foi possível executá-los aqui, pois Blender não está presente no ambiente remoto. Capturar screenshots reais após rodar no Samsung.

## Expectativa e critérios

Tipos: A_pequena, B_sobrado, C_puxadinho, D_3andares, E_comercio, F_oficina, G_5andares, H_terrace_house, I_misto, J_galpao, K_torre_mista, L_estilo_favela_grande.

- Os 12 GLBs individuais devem carregar sem 404 e sem erro JavaScript.
- Verificar variedade real, tamanho no lote (medidas em metros → escala 0.1 no jogo), materiais, orientação, estruturas sem teto no chão, nenhum modelo vazio.
- Não integrar definitivamente a biblioteca enquanto não houver avaliação visual e medição de desempenho (triângulos e chamadas).
- Depois do Lote A, começar Lote B (4 veículos), Lote C (4 personagens) em sessões separadas, com checkpoint e handoff após cada lote.
- Não alterar `main`, economia, saves ou simulação. Não publicar site externo ainda; proprietário pediu deixar a distribuição portátil para depois de melhorar o visual.

## Regras de continuidade

Para qualquer novo agente:
1. Ler primeiro este HANDOFF, `DIRECAO_VISUAL_FAVELA_V2.md` e a próxima tarefa objetiva.
2. Verificar branch, último commit e `git status`; não assumir que assets gerados localmente estão no GitHub.
3. Não reler o repositório inteiro nem reproduzir análises anteriores.
4. Validar execução do Blender com erro/linha/arquivo reais; não confundir `ast.parse` com validação de execução.
5. Fazer commit/push na branch V2 apenas após verificação; manter este documento atualizado.
