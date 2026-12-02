#!/usr/bin/env python3
"""Monta o mosaico virtual (VRT) das ortofotos boas, lendo direto de dentro do zip.

VRT nao copia pixel nenhum -- e so um arquivo XML apontando pras 33 folhas.
Serve de entrada unica pro passo seguinte (converter pra COG tiled).
"""
import json
import subprocess
import sys

FOOT = "/data/jundiai/logs/footprints.json"
LIST = "/data/jundiai/01_preparado/ortofotos_ok.txt"
VRT = "/data/jundiai/01_preparado/ortofoto_jundiai.vrt"
ZIP = "/vsizip//data/Ortofotos_Jundiai.zip"

with open(FOOT) as f:
    data = json.load(f)

ok = data["ok"]
ruins = data["ruins"]

with open(LIST, "w") as f:
    for o in ok:
        f.write(f"{ZIP}/{o['name']}\n")

print(f"{len(ok)} folhas boas, {len(ruins)} descartadas por corrupcao:")
for r in ruins:
    print(f"  - {r['name']}")

# grade: agrupa por coordenada pra enxergar o arranjo e achar buracos
res = {o["res"] for o in ok}
print(f"\nresolucao: {res}")

cmd = [
    "gdalbuildvrt",
    "-input_file_list",
    LIST,
    "-resolution",
    "highest",
    VRT,
]
print("\n$ " + " ".join(cmd))
r = subprocess.run(cmd, capture_output=True, text=True)
print(r.stdout)
if r.returncode != 0:
    print(r.stderr, file=sys.stderr)
    sys.exit(r.returncode)
print(f"VRT gerado: {VRT}")
