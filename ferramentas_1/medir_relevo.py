#!/usr/bin/env python3
"""Mede a resolucao efetiva de uma piramide quantized-mesh.

Cada tile guarda uma malha com um numero limitado de vertices. A resolucao real
no chao e: (largura do tile em metros) / (raiz do numero de vertices). Isso diz,
em metros, o menor detalhe que aquele nivel consegue representar.

Cabecalho quantized-mesh: 88 bytes (centro, alturas min/max, esfera envolvente,
ponto horizonte) e entao um uint32 com a contagem de vertices.

Uso: medir_relevo.py <pasta_da_piramide> <rotulo>
"""
import gzip
import math
import os
import random
import struct
import sys


def le_vertices(caminho):
    """Le a contagem de vertices, lidando com tile gzipado ou cru.

    ctb-tile grava .terrain gzipado; outras ferramentas gravam cru. Detecta pelo
    numero magico 1f8b em vez de assumir.
    """
    with open(caminho, "rb") as f:
        inicio = f.read(2)
        f.seek(0)
        dados = f.read(4096)
    if inicio == b"\x1f\x8b":
        try:
            dados = gzip.decompress(
                open(caminho, "rb").read()
            )[:4096]
        except OSError:
            return None
    if len(dados) < 92:
        return None
    return struct.unpack("<I", dados[88:92])[0]

raiz = sys.argv[1]
rotulo = sys.argv[2]
LAT = -23.19  # Jundiai, pra converter grau -> metro

niveis = sorted(
    int(n) for n in os.listdir(raiz)
    if n.isdigit() and os.path.isdir(os.path.join(raiz, n))
)

print(f"\n=== {rotulo} ===")
print(f"{'nivel':>6} {'tiles':>8} {'largura':>10} {'vert med/max':>16} {'resolucao':>12}")

random.seed(42)

for z in niveis[-4:]:
    p = os.path.join(raiz, str(z))
    xdirs = [d for d in os.listdir(p) if os.path.isdir(os.path.join(p, d))]
    total = sum(
        len([a for a in os.listdir(os.path.join(p, d)) if a.endswith(".terrain")])
        for d in xdirs
    )
    # amostra aleatoria pra nao pegar so tiles de borda (que sao planos)
    amostras = []
    for xd in random.sample(xdirs, min(30, len(xdirs))):
        xp = os.path.join(p, xd)
        arqs = [a for a in os.listdir(xp) if a.endswith(".terrain")]
        for a in random.sample(arqs, min(4, len(arqs))):
            n = le_vertices(os.path.join(xp, a))
            if n is not None:
                amostras.append(n)

    graus = 360.0 / (2 ** (z + 1))
    metros = graus * 111320 * math.cos(math.radians(LAT))
    if amostras:
        amostras.sort()
        mediana = amostras[len(amostras) // 2]
        pico = amostras[-1]
        res = metros / math.sqrt(mediana) if mediana > 0 else float("nan")
        print(f"{z:>6} {total:>8} {metros:>9.0f}m {mediana:>7} /{pico:>7} {res:>11.1f}m")
    else:
        print(f"{z:>6} {total:>8} {metros:>9.0f}m {'-':>16} {'-':>12}")
