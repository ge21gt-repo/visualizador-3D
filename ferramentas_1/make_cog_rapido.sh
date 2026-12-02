#!/bin/sh
# Versao reduzida (2m/px) do mosaico, so pra destravar os zooms baixos rapido.
#
# Por que existe: o COG em resolucao nativa (0,25m) tem 19,6 bilhoes de pixels e
# demora horas. Mas os niveis z12-z16 da piramide nem usam essa resolucao toda --
# no z16 um pixel de tela vale ~2,2m. Gerar esses niveis a partir de um mosaico
# de 2m da EXATAMENTE o mesmo resultado visual e custa 64x menos.
#
# Os zooms de detalhe (z17-z19) saem depois, do COG em resolucao nativa. Como
# cada nivel da piramide e um conjunto de arquivos separado, os dois convivem
# sem conflito.
set -e

VRT=/data/jundiai/01_preparado/ortofoto_jundiai.vrt
OUT=/data/jundiai/01_preparado/ortofoto_jundiai_2m.tif

echo "inicio: $(date)"
gdal_translate \
  --config GDAL_CACHEMAX 1024 \
  -of COG \
  -tr 2 2 \
  -r average \
  -co COMPRESS=WEBP \
  -co QUALITY=85 \
  -co BLOCKSIZE=512 \
  -co BIGTIFF=YES \
  -co NUM_THREADS=4 \
  -co OVERVIEW_RESAMPLING=AVERAGE \
  "$VRT" "$OUT"
echo "fim: $(date)"
ls -la "$OUT"
gdalinfo "$OUT" | sed -n '/Size is/p;/Pixel Size/p'
