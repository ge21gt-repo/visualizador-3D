# Constroi overviews (piramide interna) em cada folha ja convertida para tiled.
#
# POR QUE ISSO IMPORTA MUITO
# --------------------------
# Sem overviews, para montar UM tile do z17 (resolucao ~1,1 m/px) o GDAL precisa
# ler e decodificar a janela correspondente na resolucao NATIVA de 0,25 m -- ou
# seja, ~1126x1126 pixels de origem, 19x mais dados do que os 256x256 que vao
# sair -- e so entao fazer a media. Repetido por dezenas de milhares de tiles,
# isso e o que fazia o gdal2tiles arrastar (medimos ~75 tiles/min, o que daria
# mais de 3 horas so no z17).
#
# Com overviews, o GDAL le direto do nivel ja reduzido mais proximo. O custo de
# construi-las e baixo: cada folha tem 136 MB e ja esta em blocos 512x512, entao
# a leitura e local e rapida. Paga-se uma vez e todos os niveis da piramide se
# beneficiam.
#
# COMPRESS_OVERVIEW/PHOTOMETRIC_OVERVIEW replicam a compressao da imagem base --
# sem isso o GDAL gravaria as overviews sem compressao e os arquivos explodiriam.

$ErrorActionPreference = "Stop"

$RAIZ = Split-Path -Parent $PSScriptRoot
$FOLHAS = "$RAIZ\01_preparado\folhas_tiled"
$GDALADDO = "C:\OSGeo4W\bin\gdaladdo.exe"
$PARALELO = 8

$env:GDAL_DATA = "C:\OSGeo4W\apps\gdal\share\gdal"
$env:PROJ_LIB = "C:\OSGeo4W\share\proj"

$arquivos = Get-ChildItem $FOLHAS -Filter "*.tif" | Where-Object { $_.Length -gt 1MB }
Write-Output "$($arquivos.Count) folhas | $PARALELO por vez | inicio: $(Get-Date -Format 'HH:mm:ss')"

$procs = @()
$n = 0
foreach ($f in $arquivos) {
    while (@($procs | Where-Object { -not $_.HasExited }).Count -ge $PARALELO) {
        Start-Sleep -Milliseconds 300
    }
    $procs = @($procs | Where-Object { -not $_.HasExited })

    $args = @(
        "--config", "COMPRESS_OVERVIEW", "JPEG",
        "--config", "PHOTOMETRIC_OVERVIEW", "YCBCR",
        "--config", "INTERLEAVE_OVERVIEW", "PIXEL",
        "--config", "JPEG_QUALITY_OVERVIEW", "90",
        "--config", "GDAL_CACHEMAX", "512",
        "-r", "average",
        "-q",
        $f.FullName,
        "2", "4", "8", "16", "32", "64"
    )
    $procs += Start-Process -FilePath $GDALADDO -ArgumentList $args -NoNewWindow -PassThru
    $n++
    Write-Output "  [$n/$($arquivos.Count)] $($f.Name)"
}

$procs | Where-Object { -not $_.HasExited } | ForEach-Object { $_.WaitForExit() }
Write-Output "fim: $(Get-Date -Format 'HH:mm:ss')"

$mb = [math]::Round(((Get-ChildItem $FOLHAS -Filter "*.tif" | Measure-Object Length -Sum).Sum) / 1MB, 0)
Write-Output "folhas agora somam $mb MB (antes das overviews: ~4900 MB)"
