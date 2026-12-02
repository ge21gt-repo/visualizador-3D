#!/usr/bin/env python3
"""Receptor HTTP minimo para salvar capturas do canvas do Cesium em disco.

POR QUE EXISTE
--------------
O painel de navegador automatizado roda com a aba oculta: screenshot nativo
falha e nao ha como abrir o painel pela ferramenta. Mas o canvas do Cesium
continua renderizando quando chamamos viewer.render(). Entao a pagina converte o
canvas em JPEG e faz POST aqui, e o arquivo vai para disco -- de onde pode ser
aberto e enviado ao usuario.

Uso: receptor_capturas.py <pasta_destino> <porta>
Na pagina:
    fetch("http://127.0.0.1:<porta>/salvar?nome=x.jpg",
          {method: "POST", body: canvas.toDataURL("image/jpeg", 0.9)})

Somente 127.0.0.1. So grava dentro da pasta de destino (nome e sanitizado).
"""
import base64
import http.server
import os
import re
import sys

DESTINO = os.path.abspath(sys.argv[1])
PORTA = int(sys.argv[2])
os.makedirs(DESTINO, exist_ok=True)


class Receptor(http.server.BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Private-Network", "true")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        self.send_response(200)
        self._cors()
        self.end_headers()
        self.wfile.write(f"receptor ok -> {DESTINO}".encode())

    def do_POST(self):
        m = re.search(r"nome=([A-Za-z0-9_.\-]+)", self.path)
        nome = m.group(1) if m else "captura.jpg"
        corpo = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if corpo.startswith(b"data:"):
            corpo = base64.b64decode(corpo.split(b",", 1)[1])
        caminho = os.path.join(DESTINO, os.path.basename(nome))
        with open(caminho, "wb") as f:
            f.write(corpo)
        self.send_response(200)
        self._cors()
        self.end_headers()
        self.wfile.write(f"{len(corpo)} bytes -> {caminho}".encode())

    def log_message(self, format, *args):  # noqa: A002 - assinatura da classe base
        return


http.server.ThreadingHTTPServer(("127.0.0.1", PORTA), Receptor).serve_forever()
