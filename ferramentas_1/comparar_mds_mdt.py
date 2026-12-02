"""Compara MDS e MDT numa janela (somente leitura): os dois estão alinhados e no mesmo datum?

Põe os dois rasters na mesma grade (UTM 23S, 1 m), queima os contornos das edificações e mede:
- fora das edificações (ruas, quintais, terreno): MDS - MDT deve ficar perto de 0
  (árvores puxam a cauda para cima, por isso olhar a mediana e os percentis);
- dentro de cada edificação: a mediana de MDS - MDT é a altura medida do prédio, que deve
  ficar perto de Alt_Atual (pavimentos x 3 m, estimativa da Ana).
Também imprime as duas alturas num ponto conhecido (Estação Jundiaí).

Uso (Python do OSGeo4W, com C:\\OSGeo4W\\bin no PATH):
  python comparar_mds_mdt.py <mdt (vrt/tif)> <mds (tif)> <edificacoes.geojson>
"""
import sys

import numpy as np
from osgeo import gdal, ogr, osr

gdal.UseExceptions()
sys.stdout.reconfigure(encoding="utf-8")

mdt_caminho, mds_caminho, edif_caminho = sys.argv[1:4]
ESTACAO = (-46.87239, -23.19521)
MARGEM = 100  # metros em volta da extensão das edificações

# Extensão das edificações, em UTM 23S.
utm = osr.SpatialReference()
utm.ImportFromEPSG(31983)
geo = osr.SpatialReference()
geo.ImportFromEPSG(4326)
for s in (utm, geo):
    s.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
para_utm = osr.CoordinateTransformation(geo, utm)

fonte = ogr.Open(edif_caminho)  # manter a referência, senão a camada morre junto
camada = fonte.GetLayer()
lon0, lon1, lat0, lat1 = camada.GetExtent()
x0, y0, _ = para_utm.TransformPoint(lon0, lat0)
x1, y1, _ = para_utm.TransformPoint(lon1, lat1)
xmin, xmax = min(x0, x1) - MARGEM, max(x0, x1) + MARGEM
ymin, ymax = min(y0, y1) - MARGEM, max(y0, y1) + MARGEM
largura, altura = int(xmax - xmin), int(ymax - ymin)
print(f"Janela UTM: {xmin:.0f}-{xmax:.0f} x {ymin:.0f}-{ymax:.0f} ({largura} x {altura} px de 1 m)")


def na_grade(caminho, metodo):
    ds = gdal.Warp(
        "", caminho, format="MEM", dstSRS="EPSG:31983",
        outputBounds=(xmin, ymin, xmax, ymax), width=largura, height=altura,
        resampleAlg=metodo, dstNodata=-9999,
    )
    a = ds.GetRasterBand(1).ReadAsArray().astype("float64")
    a[a <= -9998] = np.nan
    return a


mdt = na_grade(mdt_caminho, "bilinear")
mds = na_grade(mds_caminho, "bilinear")
dif = mds - mdt

# Contornos queimados com o índice da feição (0 = fora de edificação).
grade = gdal.GetDriverByName("MEM").Create("", largura, altura, 1, gdal.GDT_Int32)
grade.SetGeoTransform((xmin, 1, 0, ymax, 0, -1))
grade.SetProjection(utm.ExportToWkt())
mem = ogr.GetDriverByName("Memory").CreateDataSource("")
copia = mem.CreateLayer("e", utm, ogr.wkbMultiPolygon)
copia.CreateField(ogr.FieldDefn("idx", ogr.OFTInteger))
alturas = []
camada.ResetReading()
for i, f in enumerate(camada, start=1):
    g = f.GetGeometryRef().Clone()
    g.Transform(para_utm)
    nova = ogr.Feature(copia.GetLayerDefn())
    nova.SetField("idx", i)
    nova.SetGeometry(g)
    copia.CreateFeature(nova)
    alturas.append(f.GetField("Alt_Atual"))
gdal.RasterizeLayer(grade, [1], copia, options=["ATTRIBUTE=idx"])
indice = grade.GetRasterBand(1).ReadAsArray()

valido = ~np.isnan(dif)
print(f"Pixels com MDS e MDT: {valido.mean() * 100:.1f}% da janela")

fora = dif[(indice == 0) & valido]
p = np.percentile(fora, [10, 25, 50, 75, 90])
print(f"\nFORA das edificações ({fora.size:,} px): MDS - MDT")
print(f"  p10 {p[0]:+.2f} | p25 {p[1]:+.2f} | mediana {p[2]:+.2f} | p75 {p[3]:+.2f} | p90 {p[4]:+.2f} m")
print(f"  |dif| < 0,5 m: {(np.abs(fora) < 0.5).mean() * 100:.1f}%  |  < 1 m: {(np.abs(fora) < 1).mean() * 100:.1f}%")

# Mediana por edificação (bincount nos índices) contra Alt_Atual.
dentro = (indice > 0) & valido
idx = indice[dentro]
ordem = np.argsort(idx, kind="stable")
idx_ord, val_ord = idx[ordem], dif[dentro][ordem]
cortes = np.flatnonzero(np.diff(idx_ord)) + 1
medidas, esperadas = [], []
for bloco_idx, bloco_val in zip(np.split(idx_ord, cortes), np.split(val_ord, cortes)):
    alt = alturas[bloco_idx[0] - 1]
    if alt and bloco_val.size >= 4:
        medidas.append(float(np.median(bloco_val)))
        esperadas.append(float(alt))
medidas, esperadas = np.array(medidas), np.array(esperadas)
erro = medidas - esperadas
pe = np.percentile(erro, [10, 50, 90])
print(f"\nDENTRO das edificações ({medidas.size:,} prédios com Alt_Atual > 0 e >= 4 px):")
print(f"  altura medida (mediana MDS - MDT): mediana {np.median(medidas):.2f} m")
print(f"  medida - Alt_Atual: p10 {pe[0]:+.2f} | mediana {pe[1]:+.2f} | p90 {pe[2]:+.2f} m")
print(f"  dentro de ±3 m: {(np.abs(erro) <= 3).mean() * 100:.1f}%  |  ±6 m: {(np.abs(erro) <= 6).mean() * 100:.1f}%")
print(f"  correlação: {np.corrcoef(medidas, esperadas)[0, 1]:.2f}")

# Ponto conhecido.
xe, ye, _ = para_utm.TransformPoint(*ESTACAO)
col, lin = int(xe - xmin), int(ymax - ye)
print(f"\nEstação Jundiaí: MDS {mds[lin, col]:.1f} m | MDT {mdt[lin, col]:.1f} m | dif {dif[lin, col]:+.1f} m")
