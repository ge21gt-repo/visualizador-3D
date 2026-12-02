#!/usr/bin/env python3
"""Regera o layer.json do terreno quantized-mesh varrendo os tiles reais em disco.

CONTEXTO DO BUG QUE ISSO CONSERTA
---------------------------------
O layer.json e o indice que o Cesium le ANTES de pedir qualquer tile: ele diz
"nesse nivel de zoom, existem tiles do X ao Y". Se uma area nao esta declarada
ali, o Cesium simplesmente nunca pede o arquivo -- mesmo que ele exista em
disco e responda 200 via curl.

Foi exatamente o que aconteceu: o terreno de Jundiai foi adicionado a piramide
em 19/08, mas o layer.json continuou o de 05/08, gerado so com o MDS de SBC.
No nivel 15 ele declarava X 24269-24326 (SBC); Jundiai cai em X 24199-24258.
Faixas que nao se tocam -> Jundiai invisivel.

POR QUE VARRER O DISCO EM VEZ DE RODAR `ctb-tile -l`
----------------------------------------------------
`ctb-tile -l` regrava o layer.json a partir de UM raster de entrada. Rodar com
Jundiai apagaria as faixas de SBC; rodar com SBC apagaria as de Jundiai. Nao ha
como pedir "os dois" numa chamada so. Varrer o disco descreve o que realmente
esta la, seja qual for o numero de cidades -- e continua correto quando a
terceira cidade entrar.

O formato `available` aceita VARIOS retangulos por nivel, que e precisamente
para este caso (areas separadas, com vao entre elas).
"""
import json
import os
import sys

RAIZ = sys.argv[1] if len(sys.argv) > 1 else "/data/v11/tiles-data/terrain"
SAIDA = os.path.join(RAIZ, "layer.json")


def faixas(ys):
    """Quebra uma lista de Y em trechos contiguos: [1,2,3,7,8] -> ((1,3),(7,8))."""
    ys = sorted(ys)
    out = []
    ini = ant = ys[0]
    for y in ys[1:]:
        if y == ant + 1:
            ant = y
            continue
        out.append((ini, ant))
        ini = ant = y
    out.append((ini, ant))
    return tuple(out)


def varre_nivel(caminho):
    """Devolve {x: ((y0,y1), (y2,y3), ...)} -- os trechos contiguos de cada coluna."""
    cols = {}
    with os.scandir(caminho) as it:
        for e in it:
            if not e.is_dir() or not e.name.isdigit():
                continue
            ys = []
            with os.scandir(e.path) as it2:
                for f in it2:
                    nome = f.name
                    if nome.endswith(".terrain"):
                        base = nome[: -len(".terrain")]
                        if base.isdigit():
                            ys.append(int(base))
            if ys:
                cols[int(e.name)] = faixas(ys)
    return cols


def em_retangulos(cols):
    """Junta colunas vizinhas que tenham EXATAMENTE os mesmos trechos de Y.

    Trabalhar com trechos (e nao com min/max) importa: uma coluna com buraco no
    meio viraria, no min/max, uma declaracao de tiles que nao existem -- e todo
    tile declarado e um GET que o Cesium faz e leva 404. Assim o indice fica
    exato, e ainda gera poucos retangulos (2 por nivel nos zooms altos).
    """
    if not cols:
        return []
    rects = []
    xs = sorted(cols)
    ini = ant = xs[0]
    atual = cols[ini]
    for x in xs[1:]:
        if x == ant + 1 and cols[x] == atual:
            ant = x
            continue
        for y0, y1 in atual:
            rects.append({"startX": ini, "startY": y0, "endX": ant, "endY": y1})
        ini = ant = x
        atual = cols[x]
    for y0, y1 in atual:
        rects.append({"startX": ini, "startY": y0, "endX": ant, "endY": y1})
    return rects


niveis = sorted(
    (int(n) for n in os.listdir(RAIZ)
     if n.isdigit() and os.path.isdir(os.path.join(RAIZ, n)))
)
if not niveis:
    sys.exit(f"nenhum nivel de zoom encontrado em {RAIZ}")

print(f"niveis em disco: {niveis[0]}..{niveis[-1]}")

available = []
total = 0
for z in range(niveis[-1] + 1):
    p = os.path.join(RAIZ, str(z))
    cols = varre_nivel(p) if os.path.isdir(p) else {}
    rects = em_retangulos(cols)
    n = sum(y1 - y0 + 1 for c in cols.values() for y0, y1 in c)
    declarados = sum((r["endX"] - r["startX"] + 1) * (r["endY"] - r["startY"] + 1)
                     for r in rects)
    total += n
    alerta = "" if declarados == n else f"  <<< DIVERGE: declara {declarados}"
    print(f"  z{z:<3} {len(cols):>4} colunas  {n:>7} tiles  {len(rects)} retangulo(s){alerta}")
    for r in rects:
        print(f"        X {r['startX']}-{r['endX']}  Y {r['startY']}-{r['endY']}")
    available.append(rects)

layer = {
    "tilejson": "2.1.0",
    "name": "MDS IGC-SP (SBC + Jundiai)",
    "description": "Relevo quantized-mesh self-hosted, sem Cesium ion",
    "version": "1.2.0",
    "format": "quantized-mesh-1.0",
    "attribution": "IGC-SP",
    "schema": "tms",
    "extensions": ["octvertexnormals"],
    "tiles": ["{z}/{x}/{y}.terrain?v={version}"],
    "projection": "EPSG:4326",
    "bounds": [-180.00, -90.00, 0.00, 90.00],
    "available": available,
}

with open(SAIDA, "w") as f:
    json.dump(layer, f, indent=1)

print(f"\n{total} tiles no total")
print(f"gravado: {SAIDA}")
