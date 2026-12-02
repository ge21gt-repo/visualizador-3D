# Gera os niveis de zoom altos (z18, z19) da ortofoto de Jundiai.
#
# Uso: .\gerar_tiles_zoom_alto.ps1 -Zoom 18
#
# POR QUE UM SCRIPT SEPARADO DO gerar_tiles.ps1
# ---------------------------------------------
# Este usa `gdal raster tile` DIRETO, em vez do wrapper gdal2tiles.py. Motivos:
#
# 1. `--resume`: os niveis altos sao longos (z18 ~55 mil tiles, z19 ~220 mil).
#    Se a maquina reiniciar ou o processo cair, retomar de onde parou em vez de
#    recomecar do zero deixa de ser conforto e vira necessidade.
# 2. E o caminho nao-depreciado. Nesta versao (GDAL 3.13) o proprio gdal2tiles.py
#    ja delega pra `gdal.alg.raster.tile` e avisa que o modo legado sai no 3.15.
# 3. `--parallel-method spawn` usa processos em vez de threads. Com threads
#    observamos ~45% de CPU (16 nucleos logicos) -- ha espera de I/O que
#    processos separados aproveitam melhor.
#
# CONVENCAO: --convention xyz, o mesmo que --xyz do gdal2tiles. Verificado contra
# a piramide de SBC (ver README.md). TMS deixaria a imagem espelhada na vertical.

param(
    [Parameter(Mandatory = $true)][int]$Zoom,
    [string]$Threads = "ALL_CPUS",
    [string]$Metodo = "spawn"
)

$ErrorActionPreference = "Stop"

$RAIZ = Split-Path -Parent $PSScriptRoot
$VRT = "$RAIZ\01_preparado\ortofoto_jundiai_tiled.vrt"
$SAIDA = Join-Path (Split-Path -Parent $RAIZ) "v11\tiles-data\imagery-jundiai"

$env:GDAL_DATA = "C:\OSGeo4W\apps\gdal\share\gdal"
$env:PROJ_LIB = "C:\OSGeo4W\share\proj"

if (-not (Test-Path $VRT)) { throw "VRT nao encontrado: $VRT" }

$antes = (Get-ChildItem $SAIDA -Filter "*.png" -Recurse -ErrorAction SilentlyContinue).Count
Write-Output "z$Zoom | $Threads threads | metodo $Metodo | inicio: $(Get-Date -Format 'HH:mm:ss')"
Write-Output "tiles ja existentes na piramide: $antes"

& "C:\OSGeo4W\bin\gdal.exe" raster tile `
    --input $VRT `
    --output $SAIDA `
    --output-format PNG `
    --tiling-scheme WebMercatorQuad `
    --convention xyz `
    --min-zoom $Zoom `
    --max-zoom $Zoom `
    --resampling average `
    --skip-blank `
    --resume `
    --num-threads $Threads `
    --parallel-method $Metodo

Write-Output "fim: $(Get-Date -Format 'HH:mm:ss')"

$n = (Get-ChildItem "$SAIDA\$Zoom" -Filter "*.png" -Recurse -ErrorAction SilentlyContinue).Count
Write-Output "z${Zoom}: $n tiles"
$mb = [math]::Round(((Get-ChildItem $SAIDA -Recurse -File | Measure-Object Length -Sum).Sum) / 1MB, 0)
Write-Output "piramide inteira: $mb MB"
