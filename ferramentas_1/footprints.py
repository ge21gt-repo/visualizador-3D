#!/usr/bin/env python3
"""Levanta o footprint (extensao UTM) de cada ortofoto dentro do zip, sem extrair."""
import json
import sys

from osgeo import gdal

gdal.UseExceptions()

ZIP = "/vsizip//data/Ortofotos_Jundiai.zip"

names = [n for n in gdal.ReadDir(ZIP) if n.lower().endswith(".tif")]
out = []
ruins = []
for n in sorted(names):
    path = f"{ZIP}/{n}"
    try:
        ds = gdal.Open(path)
    except RuntimeError as e:
        ruins.append({"name": n, "erro": str(e).split("\n")[0]})
        continue
    gt = ds.GetGeoTransform()
    w, h = ds.RasterXSize, ds.RasterYSize
    minx = gt[0]
    maxy = gt[3]
    maxx = minx + w * gt[1]
    miny = maxy + h * gt[5]
    out.append(
        {
            "name": n,
            "minx": minx,
            "miny": miny,
            "maxx": maxx,
            "maxy": maxy,
            "w": w,
            "h": h,
            "res": gt[1],
            "bands": ds.RasterCount,
        }
    )
    ds = None

print(json.dumps({"ok": out, "ruins": ruins}, indent=1))

for r in ruins:
    print(f"CORROMPIDA: {r['name']} -> {r['erro']}", file=sys.stderr)

xs = [o["minx"] for o in out] + [o["maxx"] for o in out]
ys = [o["miny"] for o in out] + [o["maxy"] for o in out]
print(
    f"\nUNIAO: {min(xs):.1f} {min(ys):.1f} {max(xs):.1f} {max(ys):.1f}",
    file=sys.stderr,
)
print(
    f"       {(max(xs)-min(xs))/1000:.1f}km x {(max(ys)-min(ys))/1000:.1f}km, {len(out)} folhas",
    file=sys.stderr,
)
