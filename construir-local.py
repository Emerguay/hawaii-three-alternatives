"""Construye ABRIR-SIN-SERVIDOR.html: el visor entero en un solo archivo.

POR QUE EXISTE
--------------
Los navegadores bloquean los modulos ES sobre file://, asi que un doble clic en
index.html da pagina en blanco. Para revisar el diseno sin levantar nada, este
script mete el CSS, los modulos y el contenido dentro de un unico HTML.

No transpila: envuelve cada modulo en su propia funcion y le da un `require`
diminuto, de modo que cada archivo conserva su ambito y no hay colisiones de
nombres entre las doce escenas (todas declaran su propio `tk`, `ESTILOS`, etc.).

    python construir-local.py

El resultado es SOLO para revisar en local. Lo que se entrega sigue siendo la
carpeta completa: index.html + css/ + js/ + contenido/.
"""

import io
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
ENTRADA = "js/app.js"
SALIDA = RAIZ / "ABRIR-SIN-SERVIDOR.html"

RE_IMP_DEF = re.compile(r"^import\s+(\w+)\s+from\s+['\"]([^'\"]+)['\"];?\s*$", re.M)
RE_IMP_NOM = re.compile(r"^import\s*\{([^}]*)\}\s*from\s+['\"]([^'\"]+)['\"];?\s*$", re.M)
RE_IMP_TODO = re.compile(r"^import\s+\*\s+as\s+(\w+)\s+from\s+['\"]([^'\"]+)['\"];?\s*$", re.M)
RE_IMP_SOLO = re.compile(r"^import\s+['\"]([^'\"]+)['\"];?\s*$", re.M)
RE_EXP_NOMBRE = re.compile(r"^export\s+(?:async\s+)?(?:const|let|var|function|class)\s+(\w+)", re.M)
RE_EXP_LISTA = re.compile(r"^export\s*\{([^}]*)\};?\s*$", re.M)
RE_IMP_DIN = re.compile(r"import\(\s*(['\"])([^'\"]+)\1\s*\)")

modulos = {}
orden = []


def normaliza(base: str, rel: str) -> str:
    """Resuelve './x.js' o '../lib/y.js' contra la ruta del modulo que importa."""
    p = (Path(base).parent / rel).as_posix()
    partes = []
    for t in p.split("/"):
        if t in ("", "."):
            continue
        if t == "..":
            if partes:
                partes.pop()
            continue
        partes.append(t)
    return "/".join(partes)


def cargar(ruta: str):
    if ruta in modulos:
        return
    f = RAIZ / ruta
    if not f.exists():
        print(f"  !! falta {ruta}")
        return
    modulos[ruta] = None  # marca, evita ciclos
    src = io.open(f, encoding="utf-8").read()

    deps = []
    exportados = []

    for m in RE_EXP_NOMBRE.finditer(src):
        exportados.append(m.group(1))
    for m in RE_EXP_LISTA.finditer(src):
        for t in m.group(1).split(","):
            t = t.strip()
            if not t:
                continue
            exportados.append(t.split(" as ")[-1].strip())

    def dep(rel):
        r = normaliza(ruta, rel)
        deps.append(r)
        return r

    def sub_def(m):
        return f"const {m.group(1)} = __req({dep(m.group(2))!r}).default;"

    def sub_nom(m):
        nombres = ", ".join(t.strip().replace(" as ", ": ") for t in m.group(1).split(",") if t.strip())
        return f"const {{ {nombres} }} = __req({dep(m.group(2))!r});"

    def sub_todo(m):
        return f"const {m.group(1)} = __req({dep(m.group(2))!r});"

    def sub_solo(m):
        return f"__req({dep(m.group(1))!r});"

    src = RE_IMP_DEF.sub(sub_def, src)
    src = RE_IMP_NOM.sub(sub_nom, src)
    src = RE_IMP_TODO.sub(sub_todo, src)
    src = RE_IMP_SOLO.sub(sub_solo, src)

    # import() dinamico -> el registro, ya resuelto y envuelto en promesa
    def sub_din(m):
        return f"Promise.resolve(__req({dep(m.group(2))!r}))"

    src = RE_IMP_DIN.sub(sub_din, src)

    # export default EXPR  ->  __e.default = EXPR
    src = re.sub(r"^export\s+default\s+", "__e.default = ", src, flags=re.M)
    # export const/function/...  ->  quitar la palabra; se asigna al final
    src = re.sub(r"^export\s+(?=(?:async\s+)?(?:const|let|var|function|class)\s)", "", src, flags=re.M)
    src = RE_EXP_LISTA.sub("", src)

    cola = "\n".join(f"try {{ __e.{n} = {n}; }} catch (e) {{}}" for n in dict.fromkeys(exportados))

    for d in dict.fromkeys(deps):
        cargar(d)

    modulos[ruta] = src + "\n" + cola
    orden.append(ruta)


print("Empaquetando el visor...")
cargar(ENTRADA)

# Las escenas se piden con un especificador variable (registro.js resuelve por
# el campo `escena` del contenido), asi que no aparecen siguiendo los imports:
# hay que meterlas a mano o el paquete se queda sin una sola figura.
for f in sorted((RAIZ / "js" / "escenas").glob("esc-*.js")):
    cargar(f"js/escenas/{f.name}")
print(f"  escenas incluidas: {sum(1 for r in orden if '/escenas/esc-' in r)}")

html = io.open(RAIZ / "index.html", encoding="utf-8").read()

# --- CSS en linea -----------------------------------------------------------
def meter_css(m):
    ruta = m.group(1)
    f = RAIZ / ruta.lstrip("./")
    if not f.exists():
        return m.group(0)
    medio = ' media="print"' if "impresion" in ruta else ""
    return f"<style{medio}>\n/* === {ruta} === */\n" + io.open(f, encoding="utf-8").read() + "\n</style>"


html = re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>', meter_css, html)

# --- JS en linea ------------------------------------------------------------
partes = ["""
/* Registro de modulos. Cada archivo conserva su propio ambito, que es lo que
   evita que las doce escenas se pisen los nombres entre ellas. */
(function () {
  var __defs = {}, __cache = {};
  function __def(id, fn) { __defs[id] = fn; }
  function __req(id) {
    if (__cache[id]) return __cache[id];
    if (!__defs[id]) { console.error('[bundle] modulo no empaquetado: ' + id); return {}; }
    var e = {};
    __cache[id] = e;
    try { __defs[id](e, __req); } catch (err) { console.error('[bundle] fallo ' + id, err); }
    return e;
  }
  // registro.js lo usa para sacar las escenas de aqui en vez de descargarlas.
  globalThis.__reqPaquete = __req;
"""]

for ruta in orden:
    if ruta == ENTRADA:
        continue
    partes.append(f"__def({ruta!r}, function (__e, __req) {{\n{modulos[ruta]}\n}});\n")

partes.append(f"/* --- entrada --- */\n(function (__e, __req) {{\n{modulos[ENTRADA]}\n}})({{}}, __req);\n}})();")

js = "\n".join(partes)

html = html.replace(
    '<script type="module" src="./js/app.js"></script>',
    "<script>\n" + js + "\n</script>",
)

# --- Imagenes en linea ------------------------------------------------------
# Para que el archivo sea de verdad UNO. Si las fotos se quedan fuera, mover el
# HTML a otra carpeta lo deja con los huecos vacios, y eso rompe la promesa del
# doble clic.
import base64
import mimetypes

def meter_img(m):
    ruta = m.group(1)
    f = RAIZ / ruta.lstrip("./")
    if not f.exists():
        print(f"  !! falta la imagen {ruta}")
        return m.group(0)
    tipo = mimetypes.guess_type(str(f))[0] or "image/jpeg"
    b64 = base64.b64encode(f.read_bytes()).decode("ascii")
    print(f"  imagen: {f.name} ({len(b64) // 1024} KB en base64)")
    return f'src="data:{tipo};base64,{b64}"'


def datos_uri(ruta):
    f = RAIZ / ruta.lstrip("./")
    if not f.exists():
        print(f"  !! falta la imagen {ruta}")
        return None
    tipo = mimetypes.guess_type(str(f))[0] or "image/jpeg"
    b64 = base64.b64encode(f.read_bytes()).decode("ascii")
    print(f"  imagen: {f.name} ({len(b64) // 1024} KB en base64)")
    return f"data:{tipo};base64,{b64}"


html = re.sub(r'src="(\./media/[^"]+)"', meter_img, html)

# La ruta tambien aparece como literal dentro del JavaScript ya empaquetado
# (src: './media/...'), donde el atributo todavia no esta resuelto.
def meter_literal(m):
    uri = datos_uri(m.group(2))
    return m.group(0) if uri is None else f"{m.group(1)}{uri}{m.group(1)}"


html = re.sub(r"(['\"])(\./media/[^'\"]+\.(?:jpg|jpeg|png|webp|svg|gif))\1", meter_literal, html)

html = html.replace(
    "<title>",
    "<!-- GENERADO por construir-local.py. No editar: se regenera.\n"
    "     Para trabajar, usar index.html con servidor-local.bat -->\n  <title>",
    1,
)

io.open(SALIDA, "w", encoding="utf-8").write(html)
print(f"  {len(orden)} modulos, {len(html) // 1024} KB")
print(f"  -> {SALIDA}")
print("\nDoble clic en ese archivo y se abre, sin servidor.")
