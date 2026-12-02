#!/bin/sh
# Gera a piramide XYZ de tiles PNG da ortofoto de Jundiai.
#
# Uso: make_tiles.sh <zoom_min>-<zoom_max> [processos]
#
# CONVENCAO: --xyz, nao TMS. Isso foi verificado contra a piramide de SBC que ja
# funciona: no z19 dela, Y=297499 corresponde a lat -23.58 lendo como XYZ, e a
# +23.58 lendo como TMS (hemisferio errado). O app usa
# UrlTemplateImageryProvider + WebMercatorTilingScheme, que espera XYZ. Gerar
# como TMS deixaria a imagem espelhada na vertical.
#
# -x descarta tiles 100% transparentes: as 7 folhas que faltam (2 corrompidas +
# 5 nunca entregues) viram buraco, e nao adianta gravar milhares de PNGs vazios.
set -e

FAIXA=${1:-12-17}
PROC=${2:-8}
COG=/data/jundiai/01_preparado/ortofoto_jundiai_cog.tif
OUT=/data/v11/tiles-data/imagery-jundiai

if [ ! -f "$COG" ]; then
  echo "ERRO: $COG nao existe ainda (o mosaico COG ainda esta sendo gerado)" >&2
  exit 1
fi

mkdir -p "$OUT"
echo "zoom $FAIXA | $PROC processos | inicio: $(date)"

gdal2tiles.py \
  --xyz \
  -z "$FAIXA" \
  -r average \
  -x \
  -w none \
  --processes="$PROC" \
  "$COG" "$OUT"

echo "fim: $(date)"
echo "--- tiles por nivel ---"
for d in $(ls "$OUT" | grep -E '^[0-9]+$' | sort -n); do
  n=$(find "$OUT/$d" -name '*.png' | wc -l)
  echo "  z$d: $n tiles"
done
du -sh "$OUT"
