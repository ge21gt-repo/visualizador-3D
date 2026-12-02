#!/usr/bin/env python3
"""Compara dois MDS de Jundiai: o antigo (UTM, NoData=0) e o novo (WGS84, NoData=-9999).

A pergunta que interessa: o dado do terreno mudou, ou so a "embalagem"? E, se o
novo tem minimo mais alto, os pixels que sumiram eram terreno de verdade ou
artefato (buraco/pico espurio, que é o que aparece como bug visual)?

Uso: comparar_mds.py <arquivo.tif> <rotulo>
"""
import sys

import numpy as np
from osgeo import gdal

gdal.UseExceptions()

PASSO_ALVO = 3000  # lado da amostragem; ~10m/px nos dois, suficiente pra estatistica


def analisa(caminho, rotulo):
    ds = gdal.Open(caminho)
    b = ds.GetRasterBand(1)
    nodata = b.GetNoDataValue()
    gt = ds.GetGeoTransform()
    srs = ds.GetSpatialRef()
    epsg = srs.GetAuthorityCode(None) if srs else "?"

    nx = min(PASSO_ALVO, ds.RasterXSize)
    ny = min(PASSO_ALVO, ds.RasterYSize)
    a = b.ReadAsArray(buf_xsize=nx, buf_ysize=ny).astype("float64")

    valido = np.isfinite(a)
    if nodata is not None:
        valido &= a != nodata
    # NoData=0 nao protege contra "0 real": trata ambos como invalido pra comparar
    valido &= a > -1000

    v = a[valido]
    print(f"\n=== {rotulo} ===")
    print(f"  arquivo   : {caminho.split('/')[-1]}")
    print(f"  EPSG      : {epsg}")
    print(f"  dimensoes : {ds.RasterXSize} x {ds.RasterYSize}")
    print(f"  bloco     : {b.GetBlockSize()}  (largura x altura)")
    print(f"  overviews : {b.GetOverviewCount()}")
    print(f"  NoData    : {nodata}")
    print(f"  validos   : {100.0 * valido.sum() / valido.size:.2f}%")
    print(f"  min/max   : {v.min():.2f} / {v.max():.2f}")
    print(f"  media     : {v.mean():.2f}   desvio: {v.std():.2f}")

    # distribuicao da cauda baixa -- e onde moram os artefatos
    print("  cauda baixa (quantos pixels validos abaixo de cada corte):")
    for corte in (0, 100, 300, 500, 550, 589, 600):
        n = int((v < corte).sum())
        print(f"      < {corte:>4}m : {n:>8}  ({100.0*n/v.size:.4f}%)")

    # rugosidade local: diferenca media entre vizinhos horizontais.
    # Artefato pontual (pico/buraco de 1px) infla muito esse numero.
    m = np.where(valido, a, np.nan)
    d = np.abs(np.diff(m, axis=1))
    d = d[np.isfinite(d)]
    print(f"  variacao media entre pixels vizinhos: {d.mean():.3f} m")
    print(f"  variacao no percentil 99.9          : {np.percentile(d, 99.9):.2f} m")
    print(f"  maior salto entre vizinhos          : {d.max():.2f} m")
    return {"min": float(v.min()), "max": float(v.max()), "media": float(v.mean())}


if __name__ == "__main__":
    analisa(sys.argv[1], sys.argv[2])
