#!/bin/sh
# Converte o mosaico VRT (33 folhas striped dentro do zip) num COG tiled unico.
#
# Por que esse passo existe: os TIFFs de origem sao "striped" (uma faixa por
# linha, 27303px de largura). Isso e pessimo pra leitura por janela, que e
# exatamente o que o gdal2tiles faz milhares de vezes. Uma passada linear agora
# (leitura sequencial, rapida) troca o layout pra blocos 512x512, e o gdal2tiles
# depois voa. Sem isso, a geracao da piramide levaria muitas horas a mais.
#
# WEBP em vez de JPEG porque precisamos das 4 bandas (RGB + alfa): as 7 folhas
# que faltam viram buraco transparente, nao retangulo preto.
set -e

VRT=/data/jundiai/01_preparado/ortofoto_jundiai.vrt
OUT=/data/jundiai/01_preparado/ortofoto_jundiai_cog.tif

echo "inicio: $(date)"
gdal_translate \
  --config GDAL_CACHEMAX 2048 \
  --config GDAL_NUM_THREADS ALL_CPUS \
  -of COG \
  -co COMPRESS=WEBP \
  -co QUALITY=85 \
  -co BLOCKSIZE=512 \
  -co BIGTIFF=YES \
  -co NUM_THREADS=ALL_CPUS \
  -co OVERVIEW_RESAMPLING=AVERAGE \
  "$VRT" "$OUT"
echo "fim: $(date)"
ls -la "$OUT"
gdalinfo "$OUT" | sed -n '/Size is/p;/Band /p'
