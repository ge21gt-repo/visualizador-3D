# Recorta as edificações da Ana (Edif_Jundiai_Final, EPSG:31983) num raio em volta da
# Estação Jundiaí e grava um GeoJSON em lon/lat (EPSG:4326), pronto para o
# Cesium3DBuildingsLayer, em v11/tiles-data/edificacoes-jundiai/.
#
# O prédio entra se o CENTROIDE dele estiver dentro do raio. Só os atributos úteis para o
# 3D e para os cenários de CA seguem para o arquivo (o original tem 18 colunas e 194 MB).
#
# O backend serve essa pasta com cache de 30 dias, por isso o nome leva versão (_v1, _v2...):
# arquivo regerado com o mesmo nome não chegaria a um navegador que já baixou o anterior.
#
# Uso:  .\recortar_edificacoes.ps1 -Raio 1000 -Versao 1
#       .\recortar_edificacoes.ps1 -Raio 0 -Versao 1      (0 = município inteiro, sem recorte)
param(
    [int]$Raio = 1000,
    [int]$Versao = 1
)

$ErrorActionPreference = "Stop"

$raiz = Resolve-Path "$PSScriptRoot\..\.."
$entrada = "$raiz\jundiai\00_entrada\GeoJSON\Edif_Jundiai_Final.geojson"
$pastaSaida = "$raiz\v11\tiles-data\edificacoes-jundiai"
$nome = if ($Raio -gt 0) { "edificacoes_raio${Raio}m_v$Versao.geojson" } else { "edificacoes_municipio_v$Versao.geojson" }
$saida = "$pastaSaida\$nome"

# Estação Jundiaí em UTM 23S (EPSG:31983) = lon -46,87239 / lat -23,19521.
# Convertido com osr no Python do OSGeo4W (ver lição 27 do CLAUDE.md).
$estacaoX = 308367.97
$estacaoY = 7433636.71

$env:PATH = "C:\OSGeo4W\bin;" + $env:PATH
$env:GDAL_DATA = "C:\OSGeo4W\apps\gdal\share\gdal"
$env:PROJ_LIB = "C:\OSGeo4W\share\proj"

New-Item -ItemType Directory -Force $pastaSaida | Out-Null
if (Test-Path $saida) { throw "Já existe $saida. Use outra -Versao em vez de sobrescrever (cache de 30 dias no navegador)." }

# AreaEdif (área do térreo) entrou na v2: é o que multiplica os pavimentos de
# estoque na ferramenta de seleção (área construtiva adicional).
$colunas = "chave, Alt_Atual, altura, Num_Pav, AreaEdif, sigla_zona, CA_Basico, CA_Maximo, Alt_CA_Bas, Alt_CA_Max, EstoqueAlt"
$filtro = if ($Raio -gt 0) { "WHERE ST_Distance(ST_Centroid(geometry), MakePoint($estacaoX, $estacaoY)) <= $Raio" } else { "" }
$sql = "SELECT geometry, $colunas FROM Edif_Jundiai_Final $filtro"

& "C:\OSGeo4W\bin\ogr2ogr.exe" -f GeoJSON $saida $entrada `
    -dialect SQLite -sql $sql `
    -t_srs EPSG:4326 `
    -nln edificacoes `
    -lco RFC7946=YES -lco COORDINATE_PRECISION=7
if ($LASTEXITCODE -ne 0) { throw "ogr2ogr falhou ($LASTEXITCODE)" }

$info = & "C:\OSGeo4W\bin\ogrinfo.exe" -so -al $saida | Select-String "Feature Count|Extent"
Write-Output "Gerado: $saida"
Write-Output ("Tamanho: {0:N1} MB" -f ((Get-Item $saida).Length / 1MB))
$info | ForEach-Object { Write-Output $_.Line }
