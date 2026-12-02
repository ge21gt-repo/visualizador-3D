#!/usr/bin/env python3
"""Converte um raster (MDS ou ortofoto) para COG -- Cloud Optimized GeoTIFF.

COG e um GeoTIFF comum organizado por dentro de um jeito que permite ler so o
pedaco que interessa: a imagem fica guardada em quadrados (blocos de 512 ou
256 px),
leva junto versoes reduzidas de si mesma (overviews) e tem no comeco do arquivo
o indice de onde fica cada quadrado. Qualquer programa que le GeoTIFF le COG;
quem sabe que e COG consegue pedir so os bytes de que precisa.

Perfis -- um por tipo de dado; os parametros e o porque de cada um estao em
PERFIS, logo abaixo:

  mds        elevacao Float32. Compressao SEM PERDA: a altura de cada pixel
             sai identica a da origem (confirmar com conferir_cog.py). Mantem
             o sistema de coordenadas da entrada.

  ortofoto   imagem RGB. Reprojeta para a grade dos mapas web e comprime em
             JPEG (com perda, ~1% de diferenca media). A entrada deve ter
             canal alfa marcando onde ha imagem -- o mosaico VRT montado com
             gdalbuildvrt -addalpha (montar_vrt.ps1) -- para os buracos sairem
             transparentes, e nao pretos.

Uso:  converter_para_cog.py <perfil> <entrada.tif|.vrt> <saida.tif>
      converter_para_cog.py mds MDS_Jundiai_wgs84.tif mds_jundiai_cog.tif
      converter_para_cog.py ortofoto ortofoto_jundiai_tiled.vrt ortofoto_jundiai_cog.tif

Recusa sobrescrever a saida. No fim, roda o validador de COG do GDAL e
devolve erro se o arquivo nao passar.

Rodar com o Python do OSGeo4W (testado com GDAL 3.13), com GDAL_DATA e
PROJ_LIB apontando para o OSGeo4W.
"""
import os
import sys
import time

from osgeo import gdal
from osgeo_utils.samples.validate_cloud_optimized_geotiff import validate

gdal.UseExceptions()

PERFIS = {
    "mds": [
        # Sem perda. DEFLATE e o que qualquer software de SIG le.
        "COMPRESS=DEFLATE",
        # Em Float32 vira o preditor 3 (ponto flutuante): guarda a diferenca
        # entre vizinhos em vez da altura absoluta, o que comprime bem mais.
        "PREDICTOR=YES",
        "BLOCKSIZE=512",
        # Igual ao mds_jundiai_cog.tif entregue pelo Renato (Node_42).
        "OVERVIEW_RESAMPLING=CUBIC",
        # A saida passa de 4 GB facil em area maior que Jundiai.
        "BIGTIFF=IF_SAFER",
        "NUM_THREADS=ALL_CPUS",
    ],
    "ortofoto": [
        # Grade dos mapas web (Web Mercator, tiles de 256 px): o COG fica
        # alinhado com os tiles z/x/y que o Cesium e o Leaflet pedem. O nivel
        # sai da resolucao da entrada: 0,25 m -> z19 (~27 cm em Jundiai).
        "TILING_SCHEME=GoogleMapsCompatible",
        # Mesmo metodo da piramide de PNG publicada hoje (gerar_tiles_zoom_alto.ps1).
        "RESAMPLING=AVERAGE",
        # Testado em 26/10 num recorte de 1 km2 contra uma versao sem perda:
        # diferenca media de 2-3 em 255 por cor, contra 2-3 do WEBP; o arquivo
        # sai 8,5x menor que sem perda. A origem (folhas do IGC) ja e JPEG.
        # JPEG nao tem canal alfa: o GDAL converte o alfa da entrada numa
        # mascara interna (testado: 0 pixel trocado entre imagem e buraco).
        # WEBP sairia 23% menor, mas nao foi confirmado se o GeoServer le.
        "COMPRESS=JPEG",
        "QUALITY=85",
        "BIGTIFF=IF_SAFER",
        "NUM_THREADS=ALL_CPUS",
    ],
}


def progresso(fracao, _mensagem, ultimo):
    # Em Python (e nao o TermProgress do GDAL) para sair na ordem certa quando
    # a saida vai para um arquivo de log.
    dezena = int(fracao * 10)
    if dezena > ultimo[0]:
        ultimo[0] = dezena
        print(f"{dezena * 10}%", end=" " if dezena < 10 else "\n", flush=True)
    return 1


def main():
    if len(sys.argv) != 4 or sys.argv[1] not in PERFIS:
        sys.exit(__doc__)
    perfil, entrada, saida = sys.argv[1:]
    if os.path.exists(saida):
        sys.exit(f"Ja existe {saida}. Escolha outro nome -- este script nao sobrescreve.")
    os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)

    gdal.SetConfigOption("GDAL_CACHEMAX", "2048")
    print(f"perfil  : {perfil}")
    print(f"entrada : {entrada}")
    print(f"saida   : {saida}")
    print(f"opcoes  : {' '.join(PERFIS[perfil])}")

    inicio = time.monotonic()
    gdal.Translate(saida, entrada, format="COG", creationOptions=PERFIS[perfil],
                   callback=progresso, callback_data=[-1])
    minutos = (time.monotonic() - inicio) / 60

    ds = gdal.Open(saida)
    b = ds.GetRasterBand(1)
    estrutura = ds.GetMetadata("IMAGE_STRUCTURE")
    menor = b.GetOverview(b.GetOverviewCount() - 1) if b.GetOverviewCount() else b
    tamanho = os.path.getsize(saida)
    print(f"\ntempo      : {minutos:.1f} min")
    if entrada.lower().endswith(".vrt"):
        print(f"tamanho    : {tamanho / 1e9:.2f} GB")
    else:
        origem = os.path.getsize(entrada)
        print(f"tamanho    : {tamanho / 1e9:.2f} GB (entrada {origem / 1e9:.2f} GB -> {100 * tamanho / origem:.0f}%)")
    print(f"dimensoes  : {ds.RasterXSize} x {ds.RasterYSize}, {ds.RasterCount} banda(s) {gdal.GetDataTypeName(b.DataType)}")
    print(f"bloco      : {b.GetBlockSize()}")
    print(f"compressao : {estrutura.get('COMPRESSION')}  preditor: {estrutura.get('PREDICTOR', '-')}")
    print(f"overviews  : {b.GetOverviewCount()} (a menor com {menor.XSize} x {menor.YSize})")
    print(f"NoData     : {b.GetNoDataValue()}")
    ds = None

    avisos, erros, _ = validate(saida, full_check=True)
    for a in avisos:
        print(f"aviso      : {a}")
    for e in erros:
        print(f"ERRO       : {e}")
    if erros:
        sys.exit("NAO e um COG valido.")
    print("validador  : COG valido")


if __name__ == "__main__":
    main()
