# Destrava o Docker Desktop quando ele abre com o erro "dockerInference" (visto em 11/11, 26/11 e 17/12).
# NÃO usa "Reset to factory defaults" (apagaria o Postgres local).
# 1) fecha o Docker Desktop; 2) renomeia %LOCALAPPDATA%\Docker\run; 3) abre de novo e espera;
# 4) sobe o backend (docker compose up -d).
$ErrorActionPreference = "Continue"
$backend = Join-Path $PSScriptRoot "..\idesp-visualizador-api_fonte_feature-visualizador-3d"

Write-Host "1/4 Fechando o Docker Desktop..."
Get-Process "Docker Desktop", "com.docker.backend", "com.docker.build", "com.docker.dev-envs" -ErrorAction SilentlyContinue |
  Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 8

$run = Join-Path $env:LOCALAPPDATA "Docker\run"
if (Test-Path -LiteralPath $run) {
  $novo = "run_travado_" + (Get-Date -Format "yyyyMMdd_HHmmss")
  Write-Host "2/4 Renomeando $run para $novo"
  Rename-Item -LiteralPath $run -NewName $novo
} else {
  Write-Host "2/4 Pasta run não existe (nada a renomear)"
}

Write-Host "3/4 Abrindo o Docker Desktop e esperando ficar pronto..."
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
$pronto = $false
for ($i = 0; $i -lt 60; $i++) {
  Start-Sleep -Seconds 5
  docker info *> $null
  if ($LASTEXITCODE -eq 0) { $pronto = $true; break }
}
if (-not $pronto) { Write-Host "Docker não ficou pronto em 5 minutos."; exit 1 }
Write-Host "Docker pronto."

Write-Host "4/4 Subindo o backend..."
Set-Location -LiteralPath $backend
docker compose up -d
docker ps --format "{{.Names}}  {{.Status}}"
Write-Host "FIM"
