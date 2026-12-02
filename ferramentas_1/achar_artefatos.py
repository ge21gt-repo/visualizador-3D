#!/usr/bin/env python3
"""Varre um MDS em resolucao NATIVA procurando pixels extremos e medindo se sao
artefatos isolados (pico/buraco de 1-2px) ou terreno de verdade.

Como distingue: um artefato isolado tem vizinhos MUITO diferentes dele. Terreno
real, mesmo acidentado, varia suavemente entre pixels vizinhos. Entao pra cada
pixel extremo medimos o degrau ate a mediana da vizinhanca 5x5.

Uso: achar_artefatos.py <arquivo.tif> <corte_baixo> <corte_alto>
"""
import sys

import numpy as np
from osgeo import gdal

gdal.UseExceptions()

caminho = sys.argv[1]
corte_baixo = float(sys.argv[2])
corte_alto = float(sys.argv[3])

ds = gdal.Open(caminho)
b = ds.GetRasterBand(1)
nodata = b.GetNoDataValue()
W, H = ds.RasterXSize, ds.RasterYSize

FAIXA = 512  # linhas por leitura
n_baixo = n_alto = n_validos = 0
degraus_baixo = []
degraus_alto = []
locais_baixo = []

print(f"varrendo {W}x{H} em resolucao nativa (NoData={nodata})...")

for y0 in range(0, H, FAIXA):
    alt = min(FAIXA, H - y0)
    a = b.ReadAsArray(0, y0, W, alt).astype("float32")
    val = np.isfinite(a)
    if nodata is not None:
        val &= a != nodata
    val &= a > -1000
    n_validos += int(val.sum())

    for extremo, corte, lista, contador in (
        ("baixo", corte_baixo, degraus_baixo, "b"),
        ("alto", corte_alto, degraus_alto, "a"),
    ):
        alvo = (a < corte) & val if extremo == "baixo" else (a > corte) & val
        n = int(alvo.sum())
        if extremo == "baixo":
            n_baixo += n
        else:
            n_alto += n
        if n == 0 or len(lista) > 4000:
            continue
        ys, xs = np.nonzero(alvo)
        for yy, xx in list(zip(ys, xs))[:400]:
            y1, y2 = max(0, yy - 2), min(alt, yy + 3)
            x1, x2 = max(0, xx - 2), min(W, xx + 3)
            viz = a[y1:y2, x1:x2]
            vv = viz[np.isfinite(viz) & (viz != nodata) & (viz > -1000)]
            if vv.size > 3:
                lista.append(abs(float(a[yy, xx]) - float(np.median(vv))))
                if extremo == "baixo" and len(locais_baixo) < 6:
                    locais_baixo.append((int(xx), int(y0 + yy), float(a[yy, xx]),
                                         float(np.median(vv))))

print(f"\npixels validos            : {n_validos:,}")
print(f"pixels abaixo de {corte_baixo:.0f}m : {n_baixo:,}  "
      f"({100.0*n_baixo/max(n_validos,1):.6f}%)")
print(f"pixels acima de {corte_alto:.0f}m  : {n_alto:,}  "
      f"({100.0*n_alto/max(n_validos,1):.6f}%)")

for nome, lista in (("BAIXOS", degraus_baixo), ("ALTOS", degraus_alto)):
    if lista:
        arr = np.array(lista)
        print(f"\ndegrau ate a mediana da vizinhanca 5x5 -- pixels {nome} "
              f"(amostra de {arr.size}):")
        print(f"  mediana: {np.median(arr):.1f} m   media: {arr.mean():.1f} m   "
              f"max: {arr.max():.1f} m")
        print(f"  quantos destoam mais de 50m da vizinhanca: "
              f"{int((arr > 50).sum())} de {arr.size} "
              f"({100.0*(arr>50).sum()/arr.size:.0f}%)")

if locais_baixo:
    print("\nexemplos de pixels baixos (coluna, linha, valor, mediana da vizinhanca):")
    for x, y, v, m in locais_baixo:
        print(f"  ({x:>6},{y:>6})  valor={v:>8.2f}  vizinhanca={m:>8.2f}  "
              f"degrau={abs(v-m):>7.2f} m")
