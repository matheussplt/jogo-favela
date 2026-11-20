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

## Segundo ciclo — prédios no jogo

O dono pediu comparação feita pelo Codex e prédios disponíveis já no jogo. O DeepSeek deu três propostas curtas de tipologia; o Codex modelou, reviu as prévias e integrou quatro variantes no desenho 3D, sem alterar simulação, economia ou saves. Não houve loop autónomo de geração de scripts completos.

- `predios_zona_norte.py` produz um prédio comercial de 3 pisos (782 triângulos), um misto de 5 (1316) e um de corredor de 8 (1200). A mercearia anterior tem 840. Os GLB e as prévias estão em `ferramentas/glb/oficina/`.
- O letreiro do prédio de 5 pisos estava tapado pela varanda; foi deslocado para a frente. A primeira prévia do de 8 cortava o topo; a câmara da prévia foi afastada.
- `embutir_no_jogo.py --manter` preserva o modelo já existente e acrescenta os quatro. Corrigida a gravação em UTF-8 para `testes/publicar.py` conseguir gerar o HTML único no Windows.
- `usaCasaGlb3d` põe as variantes nos corredores, de forma determinística. Na cidade “Testar tudo”: 4 mercearias, 7 prédios de 3 pisos, 5 de 5 e 2 de 8 entre 236 casas do subúrbio. O primeiro sorteio punha duas torres iguais lado a lado; a regra final espaça a variante de 8 pisos.
- Comparação do ciclo 09 com o resultado final, qualidade Baixa, Chromium por software: morro 4295 → **4262** chamadas e 1 903 823 → **1 908 821** triângulos; subúrbio 3809 → **3778** chamadas e 1 889 931 → **1 894 997** triângulos. Sem erros JavaScript nas duas vistas. A vista de rua e as outras três também passaram na distribuição intermédia; depois do ajuste final só foram repetidas morro e subúrbio.
- Fotos finais em [`blender/2026-11-20/morro.jpg`](blender/2026-11-20/morro.jpg) e [`suburbio.jpg`](blender/2026-11-20/suburbio.jpg). Comparar com `ciclos/09/c-morro.jpg` e `c-suburbio.jpg`. A diferença lê-se sobretudo nos corredores; na vista do morro há uma nova torre com faixas de cor, sem duplicação lado a lado.
- `node ferramentas/orquestracao/validar.cjs` passou (316 ficheiros); `python testes/publicar.py` passou; `testes/orquestracao-smoke.cjs` passou no jogo normal e no HTML único (início, cidade de teste, 3 dias e save). Os dois scripts Blender passaram no verificador.

Por verificar: FPS em GPU real, qualidade Média/Alta, campanha longa, navegador fora do Chromium. O link jogável publicado não foi actualizado.
