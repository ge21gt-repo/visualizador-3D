#!/usr/bin/env python3
"""Confere um COG contra outro raster, pixel a pixel.

SOMENTE LEITURA -- nao escreve nada.

A pergunta que responde: a conversao alterou algum dado? Compara dimensoes,
georreferencia, sistema de coordenadas e NoData, e depois a resolucao cheia
inteira, faixa a faixa (cabe em memoria mesmo com mais de 1 bilhao de pixels).
Com --overviews compara tambem as versoes reduzidas, nivel a nivel -- so faz
sentido quando os dois lados sao COG.

Para compressao sem perda (perfil mds) o esperado e IDENTICO. Para compressao
com perda (JPEG/WEBP), o que interessa e a diferenca media e a maxima.

Imagem com transparencia (ortofoto com buracos): a transparencia pode vir como
canal alfa (4a banda) ou como mascara interna (o JPEG nao tem alfa, entao o GDAL
guarda a transparencia numa mascara). As duas formas sao comparadas entre si, e
as cores so contam onde ha imagem -- o que fica embaixo de um pixel
transparente nao aparece na tela.

Uso: conferir_cog.py <referencia.tif> <cog.tif> [--overviews]
"""
import sys

import numpy as np
from osgeo import gdal

gdal.UseExceptions()

FAIXA = 512  # linhas por leitura: 512 x 34 mil colunas x 4 bytes ~ 70 MB de cada lado


def transparencia(ds):
    """Banda que diz onde ha imagem: o canal alfa, a mascara interna ou nada."""
    ultima = ds.GetRasterBand(ds.RasterCount)
    if ultima.GetColorInterpretation() == gdal.GCI_AlphaBand:
        return "alfa", ultima
    if ds.GetRasterBand(1).GetMaskFlags() == gdal.GMF_PER_DATASET:
        return "mascara", ds.GetRasterBand(1).GetMaskBand()
    return "nenhuma", None


def bandas_de_cor(ds):
    return [ds.GetRasterBand(i) for i in range(1, ds.RasterCount + 1)
            if ds.GetRasterBand(i).GetColorInterpretation() != gdal.GCI_AlphaBand]


def comparar_bandas(b1, b2, nodata, t1=None, t2=None):
    nx, ny = b1.XSize, b1.YSize
    diferentes = mascara_diferente = validos = 0
    maior = soma = 0.0
    for y in range(0, ny, FAIXA):
        h = min(FAIXA, ny - y)
        a = b1.ReadAsArray(0, y, nx, h)
        c = b2.ReadAsArray(0, y, nx, h)
        iguais = a == c
        if a.dtype.kind == "f":
            iguais |= np.isnan(a) & np.isnan(c)

        va = np.isfinite(a) if a.dtype.kind == "f" else np.ones(a.shape, bool)
        vc = np.isfinite(c) if c.dtype.kind == "f" else np.ones(c.shape, bool)
        if nodata is not None:
            va &= a != nodata
            vc &= c != nodata
        if t1 is not None:
            va &= t1.ReadAsArray(0, y, nx, h) > 0
        if t2 is not None:
            vc &= t2.ReadAsArray(0, y, nx, h) > 0
        # pixel transparente dos dois lados nao conta: a cor embaixo dele nao aparece
        diferentes += int(np.count_nonzero(~iguais & (va | vc)))
        mascara_diferente += int(np.count_nonzero(va != vc))
        ambos = va & vc
        if ambos.any():
            d = np.abs(a[ambos].astype(np.float64) - c[ambos].astype(np.float64))
            maior = max(maior, float(d.max()))
            soma += float(d.sum())
            validos += d.size
    return {
        "pixels": nx * ny,
        "diferentes": diferentes,
        "mascara_diferente": mascara_diferente,
        "maior": maior,
        "media": soma / validos if validos else 0.0,
    }


def imprimir(rotulo, r):
    print(f"  {rotulo:<26} {r['diferentes']:>13,} de {r['pixels']:>13,} pixels diferentes"
          f" | dado x vazio trocados: {r['mascara_diferente']:,}"
          f" | diferenca media {r['media']:.4f}, maxima {r['maior']:.4f}")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 2:
        sys.exit(__doc__)
    com_overviews = "--overviews" in sys.argv
    ref, cog = gdal.Open(args[0]), gdal.Open(args[1])

    print(f"referencia : {args[0]}")
    print(f"cog        : {args[1]}")
    print("\n== cabecalho")
    iguais_cabecalho = True

    def checar(nome, x, y, igual):
        nonlocal iguais_cabecalho
        iguais_cabecalho &= igual
        print(f"  {nome:<12} {'igual' if igual else 'DIFERENTE'}   ({x} | {y})")

    checar("dimensoes", (ref.RasterXSize, ref.RasterYSize), (cog.RasterXSize, cog.RasterYSize),
           (ref.RasterXSize, ref.RasterYSize) == (cog.RasterXSize, cog.RasterYSize))
    cores1, cores2 = bandas_de_cor(ref), bandas_de_cor(cog)
    (tipo1, t1), (tipo2, t2) = transparencia(ref), transparencia(cog)
    checar("bandas cor", len(cores1), len(cores2), len(cores1) == len(cores2))
    checar("transparenc.", tipo1, tipo2, (t1 is None) == (t2 is None))
    gt1, gt2 = ref.GetGeoTransform(), cog.GetGeoTransform()
    checar("georref.", gt1[:2], gt2[:2], bool(np.allclose(gt1, gt2, rtol=0, atol=1e-12)))
    s1, s2 = ref.GetSpatialRef(), cog.GetSpatialRef()
    checar("coordenadas", s1.GetName() if s1 else None, s2.GetName() if s2 else None,
           bool(s1 and s2 and s1.IsSame(s2)))
    b1, b2 = ref.GetRasterBand(1), cog.GetRasterBand(1)
    checar("tipo", gdal.GetDataTypeName(b1.DataType), gdal.GetDataTypeName(b2.DataType),
           b1.DataType == b2.DataType)
    checar("NoData", b1.GetNoDataValue(), b2.GetNoDataValue(), b1.GetNoDataValue() == b2.GetNoDataValue())
    if not iguais_cabecalho:
        sys.exit("\nCabecalhos diferentes -- a comparacao pixel a pixel nao faz sentido.")

    print("\n== resolucao cheia")
    total = 0
    for i, (c1, c2) in enumerate(zip(cores1, cores2), start=1):
        r = comparar_bandas(c1, c2, b1.GetNoDataValue(), t1, t2)
        imprimir(f"banda {i}", r)
        total += r["diferentes"]

    if com_overviews:
        n1, n2 = b1.GetOverviewCount(), b2.GetOverviewCount()
        print(f"\n== overviews ({n1} | {n2})")
        for k in range(min(n1, n2)):
            o1, o2 = b1.GetOverview(k), b2.GetOverview(k)
            if (o1.XSize, o1.YSize) != (o2.XSize, o2.YSize):
                print(f"  nivel {k + 1}: tamanhos diferentes ({o1.XSize}x{o1.YSize} | {o2.XSize}x{o2.YSize})")
                continue
            imprimir(f"nivel {k + 1} ({o1.XSize}x{o1.YSize})", comparar_bandas(
                o1, o2, b1.GetNoDataValue(),
                t1.GetOverview(k) if t1 is not None else None,
                t2.GetOverview(k) if t2 is not None else None))

    print("\nRESULTADO: " + ("IDENTICO na resolucao cheia" if total == 0
                             else f"{total:,} pixels diferentes na resolucao cheia"))


if __name__ == "__main__":
    main()
