"""Gera o GeoJSON da camada "Taxa de Ocupação — Jundiaí" (17/12/2026, pedido do Renato).

Entrada: shapefile de lotes da Ana (Lotes_Parametros_Recorte_1km, EPSG:31983), com
Area_lote, TO e Area_TO. Saída: GeoJSON em EPSG:4326 com duas feições por lote:
  tipo = "lote"      -> o contorno do lote (linha preta fina no mapa)
  tipo = "ocupacao"  -> o lote "encolhido" por buffer negativo, centralizado, com
                        área = Area_TO do próprio arquivo (= Area_lote x TO).
O encolhimento é calculado por bisseção (o campo Buffer do arquivo dá só ~92% da
área pedida e faz 20 lotes sumirem). Cantos em esquadro (JOIN_STYLE=MITRE).

Uso (Python do QGIS):  python-qgis-ltr.bat gerar_taxa_ocupacao.py lotes.shp saida.geojson
"""
import json, os, sys
from osgeo import ogr, osr

ENTRADA, SAIDA = sys.argv[1], sys.argv[2]
if os.path.exists(SAIDA):
    sys.exit(f"Já existe: {SAIDA} (o nome leva versão por causa do cache; use outro)")

def encolher(g, d):
    if d <= 0:
        return g.Clone()
    return g.Buffer(-d, ["JOIN_STYLE=MITRE", "MITRE_LIMIT=5"])

def ocupacao(g, alvo):
    """Buffer negativo cuja área fica igual a `alvo` (tolerância 0,1%)."""
    if alvo <= 0 or alvo >= g.GetArea():
        return g.Clone(), 0.0
    lo, hi = 0.0, 1.0
    while encolher(g, hi).GetArea() > alvo:  # acha um limite que encolhe demais
        hi *= 2
    for _ in range(60):
        meio = (lo + hi) / 2
        a = encolher(g, meio).GetArea()
        if abs(a - alvo) <= alvo * 0.001:
            break
        lo, hi = (meio, hi) if a > alvo else (lo, meio)
    return encolher(g, meio), meio

ds = ogr.Open(ENTRADA)
ly = ds.GetLayer()
wgs = osr.SpatialReference(); wgs.ImportFromEPSG(4326)
wgs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
tr = osr.CoordinateTransformation(ly.GetSpatialRef(), wgs)

feicoes, erros, soma_lote, soma_ocup = [], [], 0.0, 0.0
for f in ly:
    lote = f.GetGeometryRef().Clone()
    to = f.GetField("TO")
    area = lote.GetArea()
    # Area_TO já vem calculado no arquivo da Ana (= Area_lote x TO, conferido em 100%).
    # Em 73 lotes o Area_lote declarado difere do desenho: o alvo nunca passa do desenho.
    alvo = min(f.GetField("Area_TO"), area)
    ocup, dist = ocupacao(lote, alvo)
    a_ocup = ocup.GetArea()
    if abs(a_ocup - alvo) > max(alvo * 0.01, 0.5):
        erros.append((f.GetField("gid"), alvo, a_ocup))
    soma_lote += area; soma_ocup += a_ocup
    props = {
        "gid": f.GetField("gid"),
        "sigla_zona": f.GetField("sigla_zona"),
        "TO": to,
        "Area_lote": f.GetField("Area_lote"),
        "Area_TO": f.GetField("Area_TO"),
        "recuo_m": round(dist, 3),
    }
    for tipo, geom in (("lote", lote), ("ocupacao", ocup)):
        geom.Transform(tr)
        gj = json.loads(geom.ExportToJson(options=["COORDINATE_PRECISION=7"]))
        feicoes.append({"type": "Feature", "properties": {"tipo": tipo, **props}, "geometry": gj})

with open(SAIDA, "w", encoding="utf-8") as s:
    json.dump({"type": "FeatureCollection", "features": feicoes}, s, separators=(",", ":"), ensure_ascii=False)

n = len(feicoes) // 2
print(f"lotes: {n} | área dos lotes {soma_lote/1e6:.3f} km² | ocupação {soma_ocup/1e6:.3f} km² "
      f"({100*soma_ocup/soma_lote:.1f}%) | fora da tolerância: {len(erros)} | {os.path.getsize(SAIDA)/1e6:.1f} MB")
for e in erros[:10]:
    print("  gid %s alvo %.1f obtido %.1f" % e)
