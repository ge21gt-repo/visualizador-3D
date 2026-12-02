# Monta o mosaico virtual sobre as folhas ja convertidas para tiled.
#
# VRT nao copia pixel nenhum -- e um XML que descreve "estas 33 folhas formam uma
# imagem so". O custo e zero e o gdal2tiles enxerga tudo como um raster unico.
#
# -addalpha e o que resolve os buracos: das 40 folhas da grade cartografica que
# cobrem Jundiai, 33 chegaram inteiras, 2 vieram truncadas e 5 nunca vieram. O
# canal alfa marca 0 onde nenhuma folha cobre, e o gdal2tiles transforma isso em
# PNG transparente -- e nao num retangulo preto por cima do relevo.

$ErrorActionPreference = "Stop"

$RAIZ = Split-Path -Parent $PSScriptRoot
$FOLHAS = "$RAIZ\01_preparado\folhas_tiled"
$LISTA = "$RAIZ\01_preparado\folhas_tiled.txt"
$VRT = "$RAIZ\01_preparado\ortofoto_jundiai_tiled.vrt"

$env:GDAL_DATA = "C:\OSGeo4W\apps\gdal\share\gdal"
$env:PROJ_LIB = "C:\OSGeo4W\share\proj"

$arquivos = Get-ChildItem $FOLHAS -Filter "*.tif" | Where-Object { $_.Length -gt 1MB }
if ($arquivos.Count -eq 0) { throw "nenhuma folha convertida em $FOLHAS" }

$arquivos.FullName | Set-Content -Path $LISTA -Encoding ascii
Write-Output "$($arquivos.Count) folhas no mosaico"

& "C:\OSGeo4W\bin\gdalbuildvrt.exe" -input_file_list $LISTA -resolution highest -addalpha $VRT

Write-Output "--- VRT gerado ---"
& "C:\OSGeo4W\bin\gdalinfo.exe" $VRT |
    Select-String -Pattern "Size is|Pixel Size|^Band |Upper Left|Lower Right"
