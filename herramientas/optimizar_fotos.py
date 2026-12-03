"""Reduce las fotos a lo que el visor necesita de verdad.

Las imagenes de Commons vienen a 2000-3000 px y 1-3 MB. En pantalla ninguna se
ve a mas de 1600 px, y ademas van incrustadas en base64 dentro de
ABRIR-SIN-SERVIDOR.html, donde cada byte se convierte en 1,37 de texto. Sin
este paso el archivo unico pasa de 16 MB.

    python herramientas\\optimizar_fotos.py          -> reduce las que hagan falta
    python herramientas\\optimizar_fotos.py --ver    -> solo informa, no toca nada

Guarda los originales en media/fotos/originales/ la primera vez, por si hay que
rehacer un recorte.
"""

import shutil
import sys
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
FOTOS = RAIZ / "media" / "fotos"
COPIA = FOTOS / "originales"

ANCHO_MAX = 1600
CALIDAD = 82
SOLO_VER = "--ver" in sys.argv


def kb(p):
    return p.stat().st_size / 1024


def main():
    if not FOTOS.is_dir():
        print(f"No existe {FOTOS}")
        return
    if not SOLO_VER:
        COPIA.mkdir(exist_ok=True)

    antes = total = 0
    for f in sorted(FOTOS.glob("*.jpg")):
        if f.parent.name == "originales":
            continue
        with Image.open(f) as im:
            w, h = im.size
            peso = kb(f)
            antes += peso
            if w <= ANCHO_MAX and peso < 420:
                print(f"  {f.name:<22} {w}x{h} {peso:7.0f} KB  ya esta bien")
                total += peso
                continue
            if SOLO_VER:
                print(f"  {f.name:<22} {w}x{h} {peso:7.0f} KB  -> se reduciria")
                total += peso
                continue

            guardado = COPIA / f.name
            if not guardado.exists():
                shutil.copy2(f, guardado)

            im = im.convert("RGB")
            if w > ANCHO_MAX:
                im = im.resize((ANCHO_MAX, round(h * ANCHO_MAX / w)), Image.LANCZOS)
            im.save(f, "JPEG", quality=CALIDAD, optimize=True, progressive=True)

        nuevo = kb(f)
        total += nuevo
        print(f"  {f.name:<22} {w}x{h} {peso:7.0f} KB  ->  {im.size[0]}x{im.size[1]} {nuevo:7.0f} KB")

    print(f"\n  total: {antes/1024:.1f} MB  ->  {total/1024:.1f} MB")
    if not SOLO_VER:
        print(f"  originales guardados en {COPIA}")
        print("  ahora: python construir-local.py")


if __name__ == "__main__":
    main()
