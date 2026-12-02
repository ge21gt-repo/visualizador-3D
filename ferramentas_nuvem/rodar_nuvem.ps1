# Gera a nuvem de pontos de Jundiaí (3D Tiles .pnts) a partir dos .laz.
# Uso (de dentro desta pasta):  .\rodar_nuvem.ps1 [-Processos 8]
# Pode ser interrompido e rodado de novo: cada processo pula os .laz já feitos
# (feitos_<k>.txt na pasta de trabalho). Parâmetros em config_nuvem.json.
# -Config escolhe outro arquivo de parâmetros (ex.: config_nuvem_mdt.json, só o recorte do MDT).
param([int]$Processos = 8, [string]$Config = "config_nuvem.json")
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$env:CONFIG_NUVEM = Join-Path $PSScriptRoot $Config
$cfg = Get-Content $env:CONFIG_NUVEM -Raw -Encoding UTF8 | ConvertFrom-Json
New-Item -ItemType Directory -Force $cfg.pastaTrabalho | Out-Null
$inicio = Get-Date
Write-Output "inicio: $($inicio.ToString('HH:mm:ss')) | $Processos processos"
$procs = 0..($Processos - 1) | ForEach-Object {
    Start-Process -FilePath "node" -ArgumentList "construir_nuvem.mjs", "trabalhar", $_, $Processos `
        -NoNewWindow -PassThru -RedirectStandardOutput (Join-Path $cfg.pastaTrabalho "log_$_.txt") `
        -RedirectStandardError (Join-Path $cfg.pastaTrabalho "logerr_$_.txt")
}
$procs | ForEach-Object { $_.WaitForExit() }
Write-Output "distribuicao concluida: $([math]::Round(((Get-Date) - $inicio).TotalMinutes, 1)) min"
node construir_nuvem.mjs finalizar
Write-Output "fim: $((Get-Date).ToString('HH:mm:ss')) | total $([math]::Round(((Get-Date) - $inicio).TotalMinutes, 1)) min"
