"""Servidor local del visor, para revisar el diseno.

Es un http.server normal con una sola diferencia que importa mucho mientras se
trabaja: manda Cache-Control: no-store. Sin eso el navegador se queda con la
copia vieja de los modulos ES y uno acaba mirando una pagina que ya no existe
en disco, sin ninguna senal de que algo va mal.

    python servidor-local.py            -> http://localhost:8123
    python servidor-local.py 8200       -> otro puerto

Esto es SOLO para desarrollo. En GitHub Pages no hace falta nada: el sitio es
estatico y se sirve tal cual.
"""

import sys
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
PUERTO = int(sys.argv[1]) if len(sys.argv) > 1 else 8123


class SinCache(SimpleHTTPRequestHandler):
    """Igual que el de siempre, pero prohibiendo la cache del navegador."""

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, formato, *args):
        # Solo los errores: el log de cada GET no deja ver nada.
        if args and str(args[1]).startswith(("4", "5")):
            super().log_message(formato, *args)


def main():
    handler = partial(SinCache, directory=str(RAIZ))
    with ThreadingHTTPServer(("127.0.0.1", PUERTO), handler) as httpd:
        url = f"http://localhost:{PUERTO}"
        print(f"Visor en {url}   (Ctrl+C para parar)")
        print(f"Sirviendo {RAIZ}")
        try:
            webbrowser.open(url)
        except Exception:
            pass
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nParado.")


if __name__ == "__main__":
    main()
