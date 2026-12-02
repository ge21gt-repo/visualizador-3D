# Converte um shapefile de edificações da Ana (EPSG:31983, SIRGAS 2000 / UTM 23S) para o
# GeoJSON em lon/lat (EPSG:4326) que o visualizador 3D lê, em v11/tiles-data/edificacoes-jundiai/.
#
# Diferente do recortar_edificacoes.ps1 (que recortava um raio em volta da estação a partir do
# município inteiro), aqui o recorte já vem pronto da Ana: o arquivo é só reprojetado e enxugado.
#
# Colunas mantidas, as que a tela e a ferramenta de seleção usam (reunião de 09/11):
#   Alt_Atual  altura praticada (Num_Pav x 3), o prédio "cinza"
#   Alt_CA_Max altura no CA máximo; nulo = "null não mexe" (sem potencial)
#   EstoqueAlt Alt_CA_Max - Alt_Atual, pode ser negativo (prédio já acima do CA máximo)
#   Limite_H   gabarito (altura máxima em metros): o potencial é cortado nele
#   AreaEdif, Num_Pav  m² praticado = AreaEdif x Num_Pav; estoque em m² = AreaEdif x estoque / 3
#
# O backend e o Nginx servem essa pasta com cache de 30 dias, por isso o nome leva versão:
# um arquivo regerado com o mesmo nome não chegaria a quem já baixou o anterior.
#
# Uso:  .\converter_edificacoes_ana.ps1 -Versao 3
#       .\converter_edificacoes_ana.ps1 -Entrada <outro .shp> -Nome edificacoes_municipio_ana -Versao 3
param(
    [string]$Entrada = "",
    [string]$Nome = "edificacoes_recorte_ana",
    [int]$Versao = 3
)

$ErrorActionPreference = "Stop"

$raiz = Resolve-Path "$PSScriptRoot\..\.."
if (-not $Entrada) { $Entrada = "$raiz\jundiai\00_entrada\ana_2026-11-05\Edif_Recorte_1km.shp" }
$pastaSaida = "$raiz\v11\tiles-data\edificacoes-jundiai"
$saida = "$pastaSaida\${Nome}_v$Versao.geojson"

$env:PATH = "C:\OSGeo4W\bin;" + $env:PATH
$env:GDAL_DATA = "C:\OSGeo4W\apps\gdal\share\gdal"
$env:PROJ_LIB = "C:\OSGeo4W\share\proj"

if (-not (Test-Path $Entrada)) { throw "Não achei $Entrada" }
New-Item -ItemType Directory -Force $pastaSaida | Out-Null
if (Test-Path $saida) { throw "Já existe $saida. Use outra -Versao em vez de sobrescrever (cache de 30 dias no navegador)." }

# -select em vez de SQL: "TO" é palavra reservada no SQLite. A codificação dos textos
# (sigla_zona) vem do .cpg da Ana (1252); o GeoJSON sai em UTF-8.
$colunas = "chave,Num_Pav,AreaEdif,Alt_Atual,Alt_CA_Bas,Alt_CA_Max,EstoqueAlt,Limite_H,TO,sigla_zona,CA_Basico,CA_Maximo"

& "C:\OSGeo4W\bin\ogr2ogr.exe" -f GeoJSON $saida $Entrada `
    -select $colunas `
    -t_srs EPSG:4326 `
    -nln edificacoes `
    -lco RFC7946=YES -lco COORDINATE_PRECISION=7
if ($LASTEXITCODE -ne 0) { throw "ogr2ogr falhou ($LASTEXITCODE)" }

$info = & "C:\OSGeo4W\bin\ogrinfo.exe" -so -al $saida | Select-String "Feature Count|Extent"
Write-Output "Gerado: $saida"
Write-Output ("Tamanho: {0:N1} MB" -f ((Get-Item $saida).Length / 1MB))
$info | ForEach-Object { Write-Output $_.Line }
