# Loop de arte — instruções fixas para o DeepSeek (DeepAI Code)

Quem faz: **DeepSeek** (no PC do dono, pasta `C:\Users\Matheus\ClaudePC\jogo-favela`).
Quem revê: **Claude (Fable)**, sozinho, por comentário no PR desta branch. O dono só decide direção artística.
Branch: `arte/loop-grafico` (PR em rascunho). **Nunca** mexer na `main`, nunca fazer merge.

## Objetivo
Deixar o jogo, **na câmara do próprio jogo (vista alta de city-builder)**, mais perto das referências:
- `referencias/16-META-favela-na-encosta-vista-alta-fim-de-tarde.jpg` — luz e clima (NÃO a paisagem seca: o Rio é verde).
- `referencias/01-META-GRAFICA-...jpg` — cidade densa até o horizonte, Zona Norte.
- `referencias/12-META-FINAL-...jpg` — favela colorida (Santa Marta), materiais variados.
- `referencias/10-favela-vista-de-cima-casas-coladas.jpg` — favela real vista de cima.
Princípio: **não é mais polígono, é ficar reconhecível como o Rio.** Pouco peso: o PC do dono é fraco.

## Pode mexer
Só desenho 3D: `js/modelos3d.js`, `js/desenho3d.js`, `js/visual3d.js` (e texturas geradas nesses ficheiros).
## Proibido
Simulação, economia, saves, `js/config.js` (economia), interface, celular, bibliotecas novas, imagens da internet,
apagar testes, mexer em `.github/`.

## Arranque (uma vez por sessão)
```
cd C:\Users\Matheus\ClaudePC\jogo-favela
git fetch origin
git checkout arte/loop-grafico
git pull
gh auth status          (se falhar: parar e pedir ao dono "gh auth login")
```
Se o Playwright não estiver instalado, usar o mesmo de antes: `set PLAYWRIGHT=...\pwprobe\node_modules\playwright-core`.

## Um ciclo (N = 01, 02, 03...)
1. `git pull`. Ler a última revisão do Claude: `gh pr view arte/loop-grafico --comments`.
   Procurar o último comentário que começa por **`REVISÃO CICLO`** e fazer a **PRÓXIMA TAREFA** que ele pede.
   (Se ainda não houver revisão: fazer primeiro o **ciclo 00** = só fotos, sem mudar nada, e depois a tarefa do ciclo 01 abaixo.)
2. Fazer **UMA** mudança visual pequena (de preferência < 80 linhas). Reaproveitar materiais e geometria; instancing no que repete.
3. Fotos (sempre as mesmas 4 vistas):
   ```
   mkdir docs\arte\ciclos\N
   cd docs\arte\ciclos\N
   set FOTO=jpg
   set QUALIDADE=media
   node ..\..\..\..\testes\ciclo.js c morro,favela,suburbio,horizonte
   cd ..\..\..\..
   ```
   Guardar a linha `por vista:` (chamadas de desenho e triângulos).
4. Teste rápido: `node testes/orquestracao-smoke.cjs` (tem de passar).
5. Escrever `docs/arte/ciclos/N/NOTAS.md`: o que mudou (máx. 3 linhas), ficheiro/função, e a linha `por vista:`.
6. `git add -A && git commit -m "arte ciclo N: <resumo>" && git push`.
7. **Esperar a revisão:** a cada 3 minutos, `gh pr view arte/loop-grafico --comments`, até aparecer `REVISÃO CICLO N`
   (máx. 40 minutos; se não aparecer, PARAR e avisar o dono).
   - `APROVADO` → próximo ciclo com a PRÓXIMA TAREFA.
   - `REPROVADO` → `git revert HEAD`, push, e tentar o que a revisão sugere (conta como novo ciclo).

## Regras de paragem (obrigatórias)
- Máximo **6 ciclos por sessão**.
- Parar se a nota do Claude **não subir em 3 ciclos seguidos**.
- Parar se as chamadas de desenho de qualquer vista subirem **mais de 10%** em relação à base (desde o ciclo 03: a pasta `03/antes`, em qualidade Média).
- Parar e avisar o dono se algum teste falhar duas vezes.
- Nunca fazer merge, nunca mexer na `main`, nunca apagar ciclos antigos.

## Tarefa do ciclo 01
Caixas d'água: na vista alta todas parecem pontos azuis iguais. Variar como no Rio real: maioria azul desbotado
(fibra), algumas cinza/brancas (amianto, polietileno velho), tamanhos 2–3, e **nem toda laje tem** (≈ 55–65%).
Onde: `casaFavela3d` e casas/prédios do subúrbio em `js/modelos3d.js`. Sem material novo por casa (usar poucas cores partilhadas).
