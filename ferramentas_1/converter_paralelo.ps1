# Converte cada folha de ortofoto para GeoTIFF *tiled*, em paralelo.
#
# POR QUE ESSE PASSO EXISTE
# -------------------------
# As folhas originais sao "striped": cada bloco e uma faixa de 1 pixel de altura
# por 27.303 de largura. Ler uma janela quadrada dessas exige milhares de
# leituras minusculas, e medimos o custo disso: 14 MB/s no Docker, 23 MB/s
# nativo. Ler os 53 GB assim leva mais de uma hora POR PASSADA.
#
# Convertendo para blocos de 512x512, a leitura por janela passa a ser direta --
# que e exatamente o padrao de acesso do gdal2tiles, que faz isso milhares de
# vezes ao montar a piramide.
#
# E paralelo porque as 33 folhas sao independentes: nao ha nenhuma dependencia
# entre elas, entao numa maquina de 16 nucleos isso vira trabalho de minutos em
# vez de dezenas deles.
#
# JPEG e nao WEBP: cada folha, sozinha, tem cobertura total -- os buracos das 7
# folhas que faltam ficam ENTRE as folhas, e sao resolvidos pelo canal alfa do
# VRT que junta tudo depois. Sem precisar de alfa aqui, da pra usar 3 bandas com
# JPEG, que codifica bem mais rapido que WEBP. Qualidade 92 + YCBCR e
# visualmente indistinguivel do original em imagem aerea.

$ErrorActionPreference = "Stop"

$RAIZ = Split-Path -Parent $PSScriptRoot
$ENTRADA = "$RAIZ\00_entrada\orto"
$SAIDA = "$RAIZ\01_preparado\folhas_tiled"
$GDAL = "C:\OSGeo4W\bin\gdal_translate.exe"
$PARALELO = 6

# Truncadas na origem (download/empacotamento incompleto): o indice do TIFF fica
# no fim do arquivo, entao elas nem abrem. Ver logs/footprints.json.
$CORROMPIDAS = @("SF-23-Y-C-III-1-NE-E.tif", "SF-23-Y-C-III-3-NE-B.tif")

$env:GDAL_DATA = "C:\OSGeo4W\apps\gdal\share\gdal"
$env:PROJ_LIB = "C:\OSGeo4W\share\proj"

New-Item -ItemType Directory -Force -Path $SAIDA | Out-Null

$folhas = Get-ChildItem $ENTRADA -Filter "*.tif" |
    Where-Object { $CORROMPIDAS -notcontains $_.Name }

Write-Output "$($folhas.Count) folhas a converter, $PARALELO por vez"
Write-Output "inicio: $(Get-Date -Format 'HH:mm:ss')"

$procs = @()
$feitas = 0

foreach ($f in $folhas) {
    $destino = Join-Path $SAIDA $f.Name

    if ((Test-Path $destino) -and (Get-Item $destino).Length -gt 1MB) {
        Write-Output "  [pula] $($f.Name) ja convertida"
        $feitas++
        continue
    }

    # segura enquanto o limite de paralelismo estiver cheio
    while (@($procs | Where-Object { -not $_.HasExited }).Count -ge $PARALELO) {
        Start-Sleep -Milliseconds 400
    }
    $procs = @($procs | Where-Object { -not $_.HasExited })

    $args = @(
        "--config", "GDAL_CACHEMAX", "512",
        "-co", "TILED=YES",
        "-co", "BLOCKXSIZE=512",
        "-co", "BLOCKYSIZE=512",
        "-co", "COMPRESS=JPEG",
        "-co", "JPEG_QUALITY=92",
        "-co", "PHOTOMETRIC=YCBCR",
        "-co", "BIGTIFF=YES",
        "-q",
        $f.FullName, $destino
    )
    $procs += Start-Process -FilePath $GDAL -ArgumentList $args -NoNewWindow -PassThru
    $feitas++
    Write-Output "  [$feitas/$($folhas.Count)] $($f.Name) -> iniciada  $(Get-Date -Format 'HH:mm:ss')"
}

Write-Output "aguardando as ultimas..."
$procs | Where-Object { -not $_.HasExited } | ForEach-Object { $_.WaitForExit() }

Write-Output "fim: $(Get-Date -Format 'HH:mm:ss')"

$geradas = Get-ChildItem $SAIDA -Filter "*.tif" -ErrorAction SilentlyContinue
$mb = [math]::Round((($geradas | Measure-Object Length -Sum).Sum) / 1MB, 0)
Write-Output "$($geradas.Count) arquivos, $mb MB no total"

$faltando = $folhas | Where-Object { $n = $_.Name; -not ($geradas | Where-Object { $_.Name -eq $n }) }
if ($faltando) {
    Write-Output "FALHARAM:"
    $faltando | ForEach-Object { Write-Output "  - $($_.Name)" }
} else {
    Write-Output "todas converteram"
}
