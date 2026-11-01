# loop.ps1 — corre os 7 grupos de remodelação com o OpenCode, um de cada vez, sozinho.
# Escrito pelo Claude em 01/11/2026 a pedido do dono. Nunca faz merge nem integra no jogo.
# Registo: ferramentas/opencode/loop.log (e um log por grupo em ferramentas/opencode/logs/).

$ErrorActionPreference = 'Continue'
$repo = 'C:\Users\Matheus\ClaudePC\jogo-favela'
$oc   = 'C:\Users\Matheus\AppData\Local\Programs\ai.opencode.desktop\resources\opencode-cli.exe'
$git  = 'C:\Program Files\Git\cmd\git.exe'
$env:BLENDER    = 'C:\Users\Matheus\ClaudePC\ferramentas-locais\blender-4.2.3-windows-x64\blender.exe'
$env:PLAYWRIGHT = 'playwright'
$env:PATH = "C:\Users\Matheus\ClaudePC\ferramentas-locais\node-v20.18.0-win-x64;C:\Program Files\Git\cmd;$env:PATH"
$modelos = @('opencode/big-pickle', 'opencode/deepseek-v4.1-flash-free')   # grátis; o 2.º só se o 1.º falhar
$limiteHoras = 5                                                            # por grupo

$log  = Join-Path $repo 'ferramentas\opencode\loop.log'
$logs = Join-Path $repo 'ferramentas\opencode\logs'
New-Item -ItemType Directory -Force $logs | Out-Null
function Registar($t) { $l = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  $t"; Add-Content -Path $log -Value $l -Encoding UTF8 }

$grupos = @(
  @{ n = 1; id = 'biblioteca-4-5-pisos'; o = 'casas de 4-5 pisos (secções 2 a 5 da TAREFA_ATUAL.md)' },
  @{ n = 2; id = 'becos-escadaria';      o = 'casas coladas dos becos e a escadaria/beco (escadaria3d)' },
  @{ n = 3; id = 'suburbio-orla';        o = 'casas e prédios do subúrbio e da orla (casaSuburbio3d, predioDaOrla3d, condomínio, boteco)' },
  @{ n = 4; id = 'lojas-comercio';       o = 'lojas e comércio (loja3d, camelôs, toldos)' },
  @{ n = 5; id = 'servicos-industria';   o = 'escola, CIEP, DP, bombeiros, ETE, fábrica, galpão, estação de trem e passarela' },
  @{ n = 6; id = 'monumentos';           o = 'monumentos (maracana3d, cristo3d)' },
  @{ n = 7; id = 'veiculos-gente-rua';   o = 'veículos, gente, árvores, postes e mobiliário de rua' }
)

Set-Location $repo
Registar "=== loop arrancou (OpenCode $(& $oc --version)) ==="

foreach ($g in $grupos) {
  $branch = "opencode/$($g.id)"
  $relat  = "docs/relatorios/2026-11-$($g.id)-opencode.md"
  if ($g.n -eq 1) { $relat = 'docs/relatorios/2026-11-biblioteca-4-5-pisos-opencode.md' }
  Registar "--- grupo $($g.n): $($g.id) — começa"

  # branch do grupo a partir do ponto atual (o grupo anterior), para levar as ferramentas já feitas
  & $git checkout -B $branch 2>&1 | Out-Null
  if (& $git ls-remote --heads origin $branch) { & $git pull --ff-only origin $branch 2>&1 | Out-Null }

  $instr = "Lê o AGENTS.md e ferramentas/opencode/TAREFA_ATUAL.md (sobretudo as secções 6 e 7). " +
    "Faz SÓ o GRUPO $($g.n): $($g.o). Estás na branch $branch (já criada; não mudes de branch). " +
    "Antes de modelar, lê no CLAUDE.md as secções 'Direção de arte' e 'Regras de referência', referencias/CATALOGO.md e as imagens de referencias/ (incluindo referencias/12-...). " +
    "Segue o método e os limites da secção 7; usa o Blender e o Node do §6. Testa contra o original e grava o relatório em $relat. " +
    "No fim: atualiza a tabela 'Estado' da TAREFA_ATUAL.md (grupo $($g.n) feito ou FALHOU; próximo), commit em português e git push -u origin $branch. " +
    "Nunca: merge, push --force, mexer em js/, index.html, css/, simulação, economia, saves, ferramentas/glb/favela/, CLAUDE.md, AGENTS.md; nunca abrir nada chamado Senhas, senha ou metamask. Trabalha sem fazer perguntas."

  $ok = $false
  foreach ($m in $modelos) {
    $saida = Join-Path $logs "grupo$($g.n)-$($g.id)-$($m -replace '[/\\]','_').log"
    Registar "grupo $($g.n): opencode run com $m (log: $saida)"
    $argv = @('run', '--auto', '-m', $m, '--title', "grupo $($g.n) $($g.id)", $instr)
    $p = Start-Process -FilePath $oc -ArgumentList ($argv | ForEach-Object { '"' + ($_ -replace '"', '\"') + '"' }) `
         -WorkingDirectory $repo -NoNewWindow -PassThru -RedirectStandardOutput $saida -RedirectStandardError "$saida.err"
    if (-not $p.WaitForExit($limiteHoras * 3600 * 1000)) { Stop-Process -Id $p.Id -Force; Registar "grupo $($g.n): passou de $limiteHoras h, parado" }
    $codigo = $p.ExitCode
    Registar "grupo $($g.n): opencode acabou (código $codigo)"
    if ((Test-Path (Join-Path $repo $relat)) -or $codigo -eq 0) { $ok = $true; break }
  }

  # rede de segurança: se ficou trabalho sem commit/push, gravar na branch do grupo (nunca na main, nunca force)
  & $git add -A -- ferramentas docs testes 2>&1 | Out-Null
  & $git reset -q -- ferramentas/opencode/loop.log ferramentas/opencode/logs 2>&1 | Out-Null
  & $git -c core.safecrlf=false commit -qm "Grupo $($g.n) ($($g.id)): trabalho do OpenCode (commit do loop)" 2>&1 | Out-Null
  $push = & $git push -u origin $branch 2>&1 | Out-String
  Registar "grupo $($g.n): push -> $($push.Trim() -replace '\s+',' ')"

  if (Test-Path (Join-Path $repo $relat)) {
    $titulo = (Get-Content (Join-Path $repo $relat) -TotalCount 3 -Encoding UTF8) -join ' '
    if ($titulo -match 'FALHOU') { Registar "grupo $($g.n): RELATÓRIO DIZ FALHOU — segue para o próximo (o dono decide)" }
    else { Registar "grupo $($g.n): FEITO, relatório em $relat" }
  } else { Registar "grupo $($g.n): FALHOU — sem relatório; segue para o próximo" }
}
Registar '=== loop acabou: nada foi integrado no jogo nem fundido na main ==='
