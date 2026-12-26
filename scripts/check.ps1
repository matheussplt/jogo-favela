# Verificação rápida (usada pelo hook Stop do Claude Code). A suite pesada fica no CI.
# Sai com 0 se passar; com 2 e a lista de falhas no stderr se falhar (o Claude continua a trabalhar).
# Ao fim de 3 tentativas falhadas seguidas desiste (sai com 0 e avisa) para não ficar num ciclo infinito.
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false); $OutputEncoding = [Console]::OutputEncoding
$raiz = if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } else { (Resolve-Path "$PSScriptRoot\..").Path }
Set-Location $raiz
$pasta = Join-Path ([IO.Path]::GetTempPath()) 'jogo-favela-check'
New-Item -ItemType Directory -Force $pasta | Out-Null
$sha = [BitConverter]::ToString([Security.Cryptography.SHA1]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($raiz))).Replace('-','').Substring(0,10)
$contador = Join-Path $pasta "$sha.contagem"
$falhas = New-Object System.Collections.Generic.List[string]

function Corre($nome, $exe, $args_) {
  $saida = & $exe @args_ 2>&1 | Out-String
  if ($LASTEXITCODE -ne 0) { $falhas.Add("[$nome] falhou (código $LASTEXITCODE)`n" + ($saida.Trim() -split "`n" | Select-Object -Last 25 | Out-String).TrimEnd()) }
}

Corre 'validar orquestração' 'node' @('ferramentas/orquestracao/validar.cjs')
Corre 'testes de orquestração' 'node' @('--test', 'testes/orquestracao.test.cjs', 'testes/oficina.test.cjs')
$py = "import ast,pathlib,sys`nbad=[]`nfor p in pathlib.Path('.').rglob('*.py'):`n    if 'node_modules' in p.parts: continue`n    try: ast.parse(p.read_text(encoding='utf-8'),filename=str(p))`n    except SyntaxError as e: bad.append(f'{p}: {e}')`nprint('\n'.join(bad)); sys.exit(1 if bad else 0)"
Corre 'sintaxe Python' 'python' @('-c', $py)
foreach ($f in Get-ChildItem js -Filter *.js -File) {
  Corre "sintaxe $($f.Name)" 'node' @('--check', $f.FullName)
}

if ($falhas.Count -eq 0) {
  Remove-Item $contador -ErrorAction SilentlyContinue
  Write-Output 'check.ps1: tudo certo.'
  exit 0
}
$n = 1
if (Test-Path $contador) { $n = [int](Get-Content $contador -ErrorAction SilentlyContinue) + 1 }
if ($n -ge 4) {
  Remove-Item $contador -ErrorAction SilentlyContinue
  Write-Output "check.ps1: continua a falhar ao fim de 3 tentativas; a desistir (exit 0). Falhas por resolver:`n$($falhas -join "`n")"
  exit 0
}
Set-Content $contador $n
[Console]::Error.WriteLine("check.ps1: $($falhas.Count) falha(s) (tentativa $n de 3). Corrige antes de terminar:`n$($falhas -join "`n---`n")")
exit 2
