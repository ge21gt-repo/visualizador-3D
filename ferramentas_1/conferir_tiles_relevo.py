#!/usr/bin/env python3
"""Compara o relevo que os TILES carregam com o que o MDS de origem tem, na mesma area.

SOMENTE LEITURA.

O cabecalho quantized-mesh guarda minimumHeight e maximumHeight do tile. Isso da,
de graca, a amplitude de altura que aquele pedaco do relevo representa. Se o MDS
diz que ali ha 30m de desnivel (predio) e o tile diz 3m, o achatamento aconteceu
na geracao da piramide -- nao no dado.

Layout do cabecalho (little endian):
   0..23  centro X,Y,Z          (3x float64)
  24..27  minimumHeight         (float32)
  28..31  maximumHeight         (float32)
  32..55  centro da esfera      (3x float64)
  56..63  raio da esfera        (float64)
  64..87  ponto de oclusao      (3x float64)
  88..91  numero de vertices    (uint32)
"""
import gzip
import math
import os
import struct
import sys

import numpy as np
from osgeo import gdal

gdal.UseExceptions()

RAIZ_TILES = sys.argv[1]
MDS = sys.argv[2]
Z = int(sys.argv[3]) if len(sys.argv) > 3 else 18


def cabecalho(caminho):
    with open(caminho, "rb") as f:
        dados = f.read(4096)
    if dados[:2] == b"\x1f\x8b":
        dados = gzip.decompress(open(caminho, "rb").read())[:4096]
    if len(dados) < 92:
        return None
    hmin, hmax = struct.unpack("<ff", dados[24:32])
    (nvert,) = struct.unpack("<I", dados[88:92])
    return hmin, hmax, nvert


def passo_de(z):
    """Tiles geodeticos sao quadrados em grau: 180/2^z de lado (2^(z+1) em X, 2^z em Y)."""
    return 180.0 / (2 ** z)


def tile_de(lon, lat, z):
    p = passo_de(z)
    return int((lon + 180.0) / p), int((lat + 90.0) / p)


def extensao_do_tile(x, y, z):
    p = passo_de(z)
    oeste = -180.0 + x * p
    sul = -90.0 + y * p
    return oeste, sul, oeste + p, sul + p


ds = gdal.Open(MDS)
b = ds.GetRasterBand(1)
gt = ds.GetGeoTransform()
nodata = b.GetNoDataValue()


def amplitude_no_mds(o, s, l, n):
    x0 = int((o - gt[0]) / gt[1])
    x1 = int((l - gt[0]) / gt[1])
    y0 = int((n - gt[3]) / gt[5])
    y1 = int((s - gt[3]) / gt[5])
    x0, x1 = max(0, min(x0, x1)), min(ds.RasterXSize, max(x0, x1))
    y0, y1 = max(0, min(y0, y1)), min(ds.RasterYSize, max(y0, y1))
    if x1 <= x0 or y1 <= y0:
        return None
    a = b.ReadAsArray(x0, y0, x1 - x0, y1 - y0).astype("float64")
    a = a[(a != nodata) & (a > -1000)]
    if a.size < 10:
        return None
    return float(a.min()), float(a.max())


PONTOS = [
    ("Jundiai Shopping", -46.89038, -23.19920),
    ("Estacao Jundiai", -46.87239, -23.19521),
    ("Centro", -46.88500, -23.18700),
    ("Anhangabau", -46.90700, -23.19760),
]

print(f"tiles: {RAIZ_TILES}")
print(f"mds  : {os.path.basename(MDS)}")
print(f"nivel: z{Z}\n")
print(f"{'local':<20} {'tile':<16} {'tile min/max':>16} {'ampl':>7} "
      f"{'MDS ampl':>9} {'vert':>6}")

for nome, lon, lat in PONTOS:
    x, y = tile_de(lon, lat, Z)
    p = os.path.join(RAIZ_TILES, str(Z), str(x), f"{y}.terrain")
    if not os.path.exists(p):
        print(f"{nome:<20} {x}/{y:<10} AUSENTE")
        continue
    h = cabecalho(p)
    o, s, l, n = extensao_do_tile(x, y, Z)
    m = amplitude_no_mds(o, s, l, n)
    if h is None:
        print(f"{nome:<20} {x}/{y:<10} cabecalho ilegivel")
        continue
    hmin, hmax, nv = h
    ampl_tile = hmax - hmin
    ampl_mds = (m[1] - m[0]) if m else float("nan")
    print(f"{nome:<20} {f'{x}/{y}':<16} {f'{hmin:.0f}/{hmax:.0f}':>16} "
          f"{ampl_tile:>6.1f}m {ampl_mds:>8.1f}m {nv:>6}")

print("\nSe 'ampl' (tile) << 'MDS ampl', o achatamento veio da geracao da piramide.")
print("Se forem parecidos, o relevo dos predios ESTA nos tiles.")
