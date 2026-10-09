#!/bin/bash
# Roda todos os testes de regressão do Morro Acima (Playwright + Chromium em modo software).
# Uso:  bash testes/rodar-todos.sh [pasta-de-saida]
# As fotos e saídas vão para a pasta de saída (padrão: testes/saida, que não vai para o git).
# Leva uns 10 minutos. Cada teste imprime um resumo; "erros: []" / "ERROS: []" = passou.
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
SAIDA="${1:-$RAIZ/testes/saida}"
mkdir -p "$SAIDA" && cd "$SAIDA"
python3 "$RAIZ/testes/publicar.py" > /dev/null
for t in c3d cel3d servicos2 mapa6 migra modoteste cl-clique cl-t21 cl-t22 teste teste3 teste4 teste6 teste8 teste10 emb3d; do
  echo "== $t"
  timeout 240 node "$RAIZ/testes/$t.js" 2>&1 | grep -v "GL Driver\|GPU stall\|GroupMarker" | tail -4 | cut -c1-220
done
