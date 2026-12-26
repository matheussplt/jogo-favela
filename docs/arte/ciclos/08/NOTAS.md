# Ciclo 08 — V3 lote 2: telha de cerâmica no subúrbio (feito pela API do DeepSeek, na nuvem)

**Feito pela API** (deepseek-flash): o DeepSeek escreveu o código; o Claude reviu, corrigiu 1 âncora, afinou os 4 tons e testou.
**O PC não precisa repetir este ciclo.**

- O que mudou (`js/modelos3d.js`): textura nova `ceramica` (telha colonial clara, a cor vem do material) + `TONS_TELHA` (4 tons:
  viva, envelhecida, desbotada, manchada) + `matTelha3d(sem)`; `telhado3d`/`telhado4Aguas3d` aceitam material.
  Interruptor `TELHA_CERAMICA` (false = telha escura de antes).
- Distribuição: casas de nível 1 com telhado de duas águas 30% → 45%; metade dos sobrados de laje sem loja ganha telhado;
  alpendre, sobrado de Valqueire, platibanda e conjunto de 3 andares passam à cerâmica. Predinhos de laje (nível 3) e prédios: sem telha.
  Favela não mudou (continua amianto/zinco/laje).
- Cidade "Testar tudo": peças com telha 90 (todas no mesmo tom escuro) → 74 cerâmica em 4 tons + 19 da telha antiga (fora do subúrbio).
- Vista nova `miolo` em `testes/ciclo.js` (miolo do bairro, longe das avenidas) — o enquadramento ainda apanha um CIEP e uma torre; afinar.
- Fotos em qualidade **Baixa**. por vista (antes → depois): rua 2037→2035, suburbio 3808→3808, miolo 2803→2803, horizonte 6790→6784, predio 3857→3857.
- Smoke test: passou.
