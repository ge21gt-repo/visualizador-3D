#!/usr/bin/env python3
"""Mede quanto de TERRENO REAL (pixel valido do MDS) fica sem ortofoto.

A caixa do MDS e retangular, mas so 74,5% dela tem dado -- o resto e NoData
(fora do municipio). Um buraco de ortofoto num canto vazio nao custa nada;
um buraco em cima de terreno com dado e perda visivel. Esse script separa os dois.
"""
import json

import numpy as np
from osgeo import gdal

gdal.UseExceptions()

PASSO = 10  # amostragem em metros

mds = gdal.Open("/data/jundiai/00_entrada/MDS_Jundiai_reprojetado.tif")
g = mds.GetGeoTransform()
minx, maxy = g[0], g[3]
maxx = minx + mds.RasterXSize * g[1]
miny = maxy + mds.RasterYSize * g[5]

nx = int((maxx - minx) / PASSO)
ny = int((maxy - miny) / PASSO)
print(f"amostrando MDS a {PASSO}m -> {nx} x {ny} ...")

band = mds.GetRasterBand(1)
nodata = band.GetNoDataValue()
arr = band.ReadAsArray(buf_xsize=nx, buf_ysize=ny)
valido = arr != nodata
total_validos = int(valido.sum())
print(f"pixels validos: {total_validos} ({100*total_validos/valido.size:.1f}% da caixa)")
print(f"area real com terreno: {total_validos * PASSO * PASSO / 1e6:.1f} km2")

with open("/data/jundiai/logs/footprints.json") as f:
    ok = json.load(f)["ok"]

# marca o que a ortofoto cobre
cobre = np.zeros_like(valido, dtype=bool)
for o in ok:
    c0 = int((o["minx"] - minx) / PASSO)
    c1 = int((o["maxx"] - minx) / PASSO)
    l0 = int((maxy - o["maxy"]) / PASSO)
    l1 = int((maxy - o["miny"]) / PASSO)
    c0, c1 = max(0, c0), min(nx, c1)
    l0, l1 = max(0, l0), min(ny, l1)
    if c1 > c0 and l1 > l0:
        cobre[l0:l1, c0:c1] = True

descoberto = valido & ~cobre
n = int(descoberto.sum())
print(f"\nterreno valido SEM ortofoto: {n} px = {n * PASSO * PASSO / 1e6:.2f} km2")
print(f"  -> {100.0 * n / total_validos:.2f}% do terreno real de Jundiai")
print(f"terreno valido COM ortofoto: {100.0 * (total_validos - n) / total_validos:.2f}%")
