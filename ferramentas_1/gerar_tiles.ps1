# Gera a piramide XYZ de tiles PNG da ortofoto de Jundiai, com GDAL nativo.
#
# Uso: gerar_tiles.ps1 [faixa_de_zoom] [processos]
#   .\gerar_tiles.ps1 12-17 8
#
# CONVENCAO: --xyz, nao TMS. Verificado contra a piramide de SBC que ja funciona:
# no z19 dela, Y=297499 corresponde a lat -23,58 lido como XYZ, e a +23,58 lido
# como TMS (hemisferio errado -- Jundiai e SBC ficam no sul). O app consome via
# UrlTemplateImageryProvider + WebMercatorTilingScheme, que espera XYZ. Gerar
# como TMS deixaria toda a imagem espelhada na vertical.
#
# -x descarta tiles totalmente transparentes, para nao gravar milhares de PNGs
# vazios nos buracos das 7 folhas que faltam.
#
# NATIVO e nao Docker: medimos 14 MB/s de leitura atraves do bind-mount do
# Docker Desktop contra 23 MB/s nativo -- e, depois de converter as folhas para
# tiled, a diferenca fica ainda maior, porque o custo por operacao de I/O do
# mount domina quando as leituras sao muitas e pequenas.

param(
    [string]$Faixa = "12-17",
    [int]$Processos = 8
)

$ErrorActionPreference = "Stop"

$RAIZ = Split-Path -Parent $PSScriptRoot
$VRT = "$RAIZ\01_preparado\ortofoto_jundiai_tiled.vrt"
$SAIDA = Join-Path (Split-Path -Parent $RAIZ) "v11\tiles-data\imagery-jundiai"
$PY = "C:\OSGeo4W\apps\Python312\python.exe"
$G2T = "C:\OSGeo4W\apps\Python312\Lib\site-packages\osgeo_utils\gdal2tiles.py"

$env:GDAL_DATA = "C:\OSGeo4W\apps\gdal\share\gdal"
$env:PROJ_LIB = "C:\OSGeo4W\share\proj"
$env:PATH = "C:\OSGeo4W\bin;" + $env:PATH
$env:GDAL_CACHEMAX = "512"

if (-not (Test-Path $VRT)) { throw "VRT nao encontrado: $VRT" }
New-Item -ItemType Directory -Force -Path $SAIDA | Out-Null

Write-Output "zoom $Faixa | $Processos processos | inicio: $(Get-Date -Format 'HH:mm:ss')"

& $PY $G2T --xyz -z $Faixa -r average -x -w none --processes=$Processos $VRT $SAIDA

Write-Output "fim: $(Get-Date -Format 'HH:mm:ss')"

Get-ChildItem $SAIDA -Directory |
    Where-Object { $_.Name -match '^\d+$' } |
    Sort-Object { [int]$_.Name } |
    ForEach-Object {
        $n = (Get-ChildItem $_.FullName -Filter "*.png" -Recurse -ErrorAction SilentlyContinue).Count
        Write-Output ("  z{0,-3} {1,8} tiles" -f $_.Name, $n)
    }
$mb = [math]::Round(((Get-ChildItem $SAIDA -Recurse -File | Measure-Object Length -Sum).Sum) / 1MB, 0)
Write-Output "total em disco: $mb MB"
