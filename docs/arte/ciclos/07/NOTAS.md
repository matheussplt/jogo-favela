# Ciclo 07 — V3 lote 1: altura por bairro (feito pela API do DeepSeek, na nuvem)

**Feito pela API** (`ferramentas/deepseek/deepseek.py`, modelo deepseek-flash): o DeepSeek escreveu o código, o Claude reviu,
testou e tirou as fotos. **O PC não precisa repetir este ciclo.**

- O que mudou: `js/modelos3d.js` — `ALTURA_POR_BAIRRO` (false = volta ao de antes) + `corredor3d(t)` (avenida x/y = 15 ±1,
  trem e Beira-Trem y 24–27, 15% dos quarteirões sorteados). Fora do corredor: nível 4 desenha como 3, metade do nível 3 como 2.
  Condomínio só no corredor. `o.nivel`, simulação, economia e saves intactos.
- Cidade "Testar tudo", lotes do subúrbio (sem orla): nível real 89/4/47/96 (igual) → desenhados 89/18/79/50.
  Prédios de 5+ andares: 41% → 21% dos lotes. Condomínios: 32 → 21 lotes.
- Fotos em qualidade **Baixa** (na nuvem a Média estoura o tempo da foto); antes = `antes-*.jpg`, depois = `*.jpg`, lado a lado = `lado-*.jpg`.
- por vista (antes → depois, chamadas): morro 4314→4292, suburbio 3837→3808, horizonte 6843→6790, rua 2071→2037, predio 3883→3857, favela 2439→2437. Nada subiu.
- Smoke test (`testes/orquestracao-smoke.cjs`): passou.
