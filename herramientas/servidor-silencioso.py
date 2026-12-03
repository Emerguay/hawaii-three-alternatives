"""Servidor de desarrollo SIN abrir el navegador: para el panel integrado.

Identico a servidor-local.py (Cache-Control: no-store, imprescindible para que
el panel no se quede con modulos viejos) pero sin webbrowser.open(), porque lo
usa la vista previa integrada y no debe abrir ventanas del sistema.

    python herramientas/servidor-silencioso.py 8124
"""

import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PUERTO = int(sys.argv[1]) if len(sys.argv) > 1 else 8124


class SinCache(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

    def log_message(self, *a):
        pass  # silencio: el panel no necesita el registro de peticiones


def main():
    with ThreadingHTTPServer(("127.0.0.1", PUERTO), partial(SinCache, directory=str(RAIZ))) as httpd:
        print(f"Visor en http://localhost:{PUERTO} (sin cache, sin navegador)")
        httpd.serve_forever()


if __name__ == "__main__":
    main()
