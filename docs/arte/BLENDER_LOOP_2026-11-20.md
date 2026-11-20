# Blender e DeepSeek — primeiro protótipo (20/11/2026)

Branch: `codex/deepseek-blender-loop`, baseada em `arte/loop-grafico` @ `708d470`. A ferramenta da API do DeepSeek foi trazida da `main` pelo commit `e22800f` (cherry-pick de `81ff870`).

## Estado

- Ligação real à API: `--teste` devolveu `OK DeepSeek`.
- Três pedidos de script completo (`deepseek-flash` com 2 200 e 6 500 tokens; `deepseek-v4-pro` com 4 500) deram resposta vazia. Não foram executados; não repetir indefinidamente estes pedidos caros.
- O modelo rápido respondeu a uma tarefa menor (toldo). A primeira proposta tinha espessura zero; o feedback produziu caixas válidas, mas empilhadas. O coordenador reteve uma caixa de 5 cm e construiu o resto do protótipo com o kit existente.
- `ferramentas/blender/mercearia_zona_norte.py` gera `ferramentas/glb/oficina/mercearia_zona_norte.glb` e `.png`: mercearia fictícia de bairro com habitação em cima, toldo, letreiro e telha ondulada.
- Blender 4.2.3 concluiu exportação e prévia: **840 triângulos**, 7 primitivas/materiais no GLB; `verificar_blender.py` passou. A primeira prévia escondia o letreiro; deslocá-lo para a frente do toldo resolveu a leitura.
- O modelo **ainda não está ligado ao jogo**. Falta comparar na câmara real do jogo com as referências e medir chamadas de desenho antes de decidir a integração. A imagem do Blender, isolada, não prova a melhoria em jogo.

## Critérios para os próximos ciclos

1. Pedir ao DeepSeek uma alteração pequena e concreta a um script, no máximo uma peça de cada vez.
2. Rever o código recebido antes de o executar; verificar com `verificar_blender.py` e correr o Blender sem a variável da chave da API no processo.
3. Comparar a prévia com a anterior e com as referências; corrigir uma falha visual por ciclo.
4. Só integrar no jogo depois de uma captura na câmara do jogo e da medição de chamadas de desenho/triângulos. Não publicar o link jogável neste fluxo.

Limite: a verificação estática dos scripts Blender é uma barreira adicional, não uma sandbox de Python. O coordenador continua responsável pela revisão do código.
