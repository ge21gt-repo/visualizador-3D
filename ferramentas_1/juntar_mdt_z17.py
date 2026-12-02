"""Junta a pirâmide do MDT do município (z0-z16) com o z17 de um recorte, numa pasta NOVA.

Por que existe: o mago-3d-terrainer grava 0 m onde não há dado. Num recorte, os tiles da
borda saem inteiros (ou em parte) a 0 m, e o índice (layer.json) declara vários deles: no
modo MDT isso vira um paredão caindo para 0 m (lição 1 do CLAUDE.md). Aqui:
- os níveis do município ficam como o mago declarou (layer.json dele, sem varrer o disco,
  que traria também os tiles de margem fora do índice);
- do recorte entram só os tiles z17 com dado de verdade: altura mínima >= --minimo
  (bytes 24-31 do tile quantized-mesh = altura mínima e máxima em float32, lição 24);
- o z17 do índice passa a ser exatamente o conjunto copiado.

Não apaga nem sobrescreve nada: recusa se a pasta de saída já existir.

Uso: python juntar_mdt_z17.py <municipio> <recorte> <saida> [--minimo 600]
"""
import json
import os
import shutil
import struct
import sys

municipio, recorte, saida = sys.argv[1:4]
minimo = float(sys.argv[sys.argv.index("--minimo") + 1]) if "--minimo" in sys.argv else 600.0
NIVEL = 17

if os.path.exists(saida):
    sys.exit(f"Já existe {saida}; escolha outra pasta.")

shutil.copytree(municipio, saida)
indice = json.load(open(os.path.join(municipio, "layer.json"), encoding="utf-8"))
if len(indice["available"]) > NIVEL:
    sys.exit(f"O município já tem z{NIVEL}; nada a juntar.")

colunas = {}
descartados = 0
origem = os.path.join(recorte, str(NIVEL))
for x in sorted(os.listdir(origem), key=int):
    for arquivo in os.listdir(os.path.join(origem, x)):
        caminho = os.path.join(origem, x, arquivo)
        with open(caminho, "rb") as f:
            altura_min, _ = struct.unpack("<ff", f.read(32)[24:32])
        if altura_min < minimo:
            descartados += 1
            continue
        destino = os.path.join(saida, str(NIVEL), x)
        os.makedirs(destino, exist_ok=True)
        shutil.copy2(caminho, destino)
        colunas.setdefault(int(x), []).append(int(arquivo.split(".")[0]))


def trechos(ys):
    ys = sorted(ys)
    out, ini, ant = [], ys[0], ys[0]
    for y in ys[1:]:
        if y != ant + 1:
            out.append((ini, ant))
            ini = y
        ant = y
    out.append((ini, ant))
    return tuple(out)


# Colunas vizinhas com os mesmos trechos de Y viram um retângulo só.
retangulos, aberto = [], {}
for x in sorted(colunas):
    atuais = set(trechos(colunas[x]))
    for trecho in list(aberto):
        if trecho not in atuais or aberto[trecho]["fim"] != x - 1:
            r = aberto.pop(trecho)
            retangulos.append({"startX": r["ini"], "endX": r["fim"], "startY": trecho[0], "endY": trecho[1]})
    for trecho in atuais:
        if trecho in aberto:
            aberto[trecho]["fim"] = x
        else:
            aberto[trecho] = {"ini": x, "fim": x}
for trecho, r in aberto.items():
    retangulos.append({"startX": r["ini"], "endX": r["fim"], "startY": trecho[0], "endY": trecho[1]})

copiados = sum(len(v) for v in colunas.values())
declarados = sum((r["endX"] - r["startX"] + 1) * (r["endY"] - r["startY"] + 1) for r in retangulos)
indice["available"].append(retangulos)
indice["name"] = "MDT Jundiaí (IGC) — município z0-z16 + recorte da estação z17"
with open(os.path.join(saida, "layer.json"), "w", encoding="utf-8") as f:
    json.dump(indice, f)

print(f"z{NIVEL}: {copiados} tiles copiados, {descartados} descartados (altura mínima < {minimo} m)")
print(f"z{NIVEL} no índice: {len(retangulos)} retângulos, {declarados} tiles declarados")
if declarados != copiados:
    sys.exit("ERRO: índice e disco divergem")
print(f"gravado: {saida}")
