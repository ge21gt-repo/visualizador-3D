#!/usr/bin/env python3
"""Descobre se um raster de elevacao e MDS (superficie: telhado/copa) ou MDT (so chao).

SOMENTE LEITURA -- nao escreve nada.

Como distinguir, sem precisar de verdade de campo:

  MDS  = a superficie inclui o que esta EM CIMA do chao. Numa quadra urbana isso
         aparece como platos de topo chapado, 8-30m acima da rua, com beirada
         quase vertical. Estatisticamente: alta variacao local E muitos pixels
         formando patamares planos elevados.

  MDT  = so o chao. A superficie passa por baixo dos predios, entao numa quadra
         urbana ela e suave; a variacao local vem so da topografia real, que muda
         devagar.

O teste decisivo aqui e o PERFIL: atravessar um predio grande conhecido e olhar
o formato. Degrau com topo plano = MDS. Rampa suave = MDT.
"""
import math
import sys

import numpy as np
from osgeo import gdal

gdal.UseExceptions()

ARQ = sys.argv[1]

ds = gdal.Open(ARQ)
b = ds.GetRasterBand(1)
gt = ds.GetGeoTransform()
nodata = b.GetNoDataValue()


def px(lon, lat):
    return int((lon - gt[0]) / gt[1]), int((lat - gt[3]) / gt[5])


def perfil(nome, lon, lat, comprimento_m=220):
    """Perfil leste-oeste centrado no ponto."""
    graus_por_m = 1.0 / (111320 * math.cos(math.radians(lat)))
    n = int(comprimento_m * graus_por_m / abs(gt[1]))
    x, y = px(lon, lat)
    x0 = max(0, x - n // 2)
    largura = min(n, ds.RasterXSize - x0)
    a = b.ReadAsArray(x0, y, largura, 1).astype("float64").ravel()
    a = np.where((a == nodata) | (a < -1000), np.nan, a)
    if np.all(np.isnan(a)):
        print(f"\n--- {nome}: sem dado valido ---")
        return

    lo, hi = np.nanmin(a), np.nanmax(a)
    passo_m = abs(gt[1]) / graus_por_m
    print(f"\n--- {nome}  ({lon:.5f}, {lat:.5f}) ---")
    print(f"    perfil de {largura} pixels (~{largura*passo_m:.0f}m), "
          f"1 pixel = {passo_m:.2f}m")
    print(f"    altitude: {lo:.1f}m a {hi:.1f}m   amplitude: {hi-lo:.1f}m")

    # desenho em texto, 14 linhas
    H = 14
    linhas = [[" "] * largura for _ in range(H)]
    for i, v in enumerate(a):
        if np.isnan(v) or hi == lo:
            continue
        nivel = int((v - lo) / (hi - lo) * (H - 1))
        linhas[H - 1 - nivel][i] = "#"
    for j, ln in enumerate(linhas):
        alt = hi - (hi - lo) * j / (H - 1)
        print(f"    {alt:7.1f}m |{''.join(ln)}")

    # quanto do perfil e "patamar plano elevado" -- assinatura de telhado
    d = np.abs(np.diff(a))
    d = d[np.isfinite(d)]
    planos = int((d < 0.3).sum())
    degraus = int((d > 2.0).sum())
    print(f"    trechos planos (degrau <0,3m entre vizinhos): {planos}/{d.size} "
          f"({100*planos/max(d.size,1):.0f}%)")
    print(f"    saltos bruscos (>2m entre vizinhos)         : {degraus} "
          f"-> {'ha bordas verticais (cara de MDS)' if degraus >= 2 else 'nenhuma borda vertical (cara de MDT)'}")


print(f"arquivo: {ARQ}")
print(f"resolucao: {abs(gt[1])*111320*math.cos(math.radians(-23.2)):.2f} m/pixel")

# Pontos com edificacao grande e conhecida em Jundiai
perfil("Jundiai Shopping (telhado grande)", -46.89038, -23.19920)
perfil("Centro / Estacao Jundiai", -46.87239, -23.19521)
perfil("Area rural ao norte (controle)", -46.95000, -23.06000)
