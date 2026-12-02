#!/usr/bin/env python3
"""Descobre onde caem os buracos deixados pelas folhas corrompidas,
e se eles atingem a area coberta pelo MDS (que e o que de fato vira relevo)."""
import json

from osgeo import gdal

gdal.UseExceptions()

with open("/data/jundiai/logs/footprints.json") as f:
    data = json.load(f)
ok = data["ok"]

# tamanho nominal de uma folha
W = round(ok[0]["maxx"] - ok[0]["minx"], 2)
H = round(ok[0]["maxy"] - ok[0]["miny"], 2)
ox = min(o["minx"] for o in ok)
oy = min(o["miny"] for o in ok)

ocupadas = set()
for o in ok:
    col = round((o["minx"] - ox) / W)
    lin = round((o["miny"] - oy) / H)
    ocupadas.add((col, lin))

ncol = max(c for c, _ in ocupadas) + 1
nlin = max(l for _, l in ocupadas) + 1

print(f"folha: {W} x {H} m | grade {ncol} col x {nlin} lin | {len(ocupadas)} preenchidas")
print("\nmapa (X=folha ok, .=vazio) - norte em cima:")
for lin in range(nlin - 1, -1, -1):
    linha = "".join("X" if (c, lin) in ocupadas else "." for c in range(ncol))
    print(f"  lin{lin}: {linha}")

# extensao do MDS
mds = gdal.Open("/data/jundiai/00_entrada/MDS_Jundiai_reprojetado.tif")
g = mds.GetGeoTransform()
mminx = g[0]
mmaxy = g[3]
mmaxx = mminx + mds.RasterXSize * g[1]
mminy = mmaxy + mds.RasterYSize * g[5]
print(f"\nMDS: {mminx:.0f} {mminy:.0f} {mmaxx:.0f} {mmaxy:.0f}")

print("\nvazios que tocam a area do MDS:")
achou = False
for lin in range(nlin):
    for c in range(ncol):
        if (c, lin) in ocupadas:
            continue
        x0, y0 = ox + c * W, oy + lin * H
        x1, y1 = x0 + W, y0 + H
        if x1 > mminx and x0 < mmaxx and y1 > mminy and y0 < mmaxy:
            ix = (min(x1, mmaxx) - max(x0, mminx)) / 1000
            iy = (min(y1, mmaxy) - max(y0, mminy)) / 1000
            print(f"  col{c} lin{lin}: {x0:.0f} {y0:.0f} {x1:.0f} {y1:.0f}"
                  f"  -> {ix:.2f}km x {iy:.2f}km dentro do MDS")
            achou = True
if not achou:
    print("  nenhum")
