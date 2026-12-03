# Brief · infografías compactas de la diapositiva 2 (dic-2026)

## Qué pidió el usuario (Emerson)

> «los paneles de cada sección de las 3 partes deben sintetizarse más, mostrar lo más importante y resaltante interactivamente; ahí creo que hay datos innecesarios y espacio de sobra. Optimiza cada panel a que sea lo más dinámico, compacto y visualmente hermoso. Mantén los visores complejos (las ruedas 3D), pero cambia o comprime los visores simples innecesarios. Comprime para que cada parte de cada sección sea compacta y dinámica, tipo infografía interactiva. Una versión hermosa y artística para cada parte que entretenga a cada lector.»

Lo que señaló como malo: escenas largas que se desplazan con varios paneles casi vacíos, por ejemplo:
- el capítulo 01 con «Two areas, side by side» (un recuadro enorme casi vacío) y «The chain is a conveyor belt»;
- el capítulo 03 con dos rejillas de cuadritos (waffle) gigantes.

## El visor

- Visor HTML estático, sin dependencias. Raíz: `C:\Users\emers\Desktop\CCD_COURSE\HAWAII\visor-alternativas\`.
- Cada capítulo de contexto (01–09) tiene dos diapositivas verticales:
  1. Portada con la foto.
  2. Diapositiva «clave»:
     - A la izquierda, la figura (`.clave__figura`).
     - A la derecha, el panel lateral (`.clave__lado`). Ya está compactado: kicker, cita recortada, las 2–3 cifras clave del capítulo en un carrusel y el relevo al siguiente capítulo.
- Los capítulos 02, 07 y 09 llevan una rueda 3D de cronología y NO se tocan.
- Los capítulos 01, 03, 04, 05, 06 y 08 tenían escenas largas (`js/escenas/esc-*.js`, 1.000–1.700 líneas cada una), que ahora se sustituyen por una infografía compacta nueva.

## Tus archivos (los únicos que puedes editar)

Para tu capítulo `<id>`:
- `js/escenas/esc-info-<id>.js`. Ahora mismo es un andamio; lo reescribes entero.
- `css/22-info-<id>.css`. Todos tus selectores deben ir bajo `.info--<id>`.
- `contenido/secciones/NN-<id>.js`. SOLO puedes AÑADIR un bloque `info: { ... }` con los textos cortos de tu infografía.
  - No cambies `texto`, `cifras`, `clave`, `destacado`, `escenaDatos`, `fuentes` ni `escena`.
  - El campo `escena` ya vale `'info-<id>'`.

NO toques nada más: `seccion.js`, `app.js`, `index.html`, `registro.js`, `21-compacto.css`, `construir-local.py`, ni los archivos de otros capítulos. Tampoco ejecutes `construir-local.py`; lo ejecuta el integrador.

## Contrato de la escena

```js
export const meta = { id: 'info-<id>' };
export function montar(el, datos, ctx) { ...; return { destruir() { ... } }; }
```

`datos` es el módulo de contenido entero del capítulo. `ctx` trae:

| Campo | Qué es |
|---|---|
| `ctx.reducido` | `true` si el lector pide movimiento reducido. Entonces pinta el estado final, sin animar. |
| `ctx.raf(fn)` | Añade `fn(dtMs)` al bucle compartido y devuelve una función para quitarla. Úsalo en vez de `requestAnimationFrame` propio. |
| `ctx.alProgreso(fn)` | `fn(p)` recibe p de 0 a 1 durante unos 2,2 s cada vez que la diapositiva entra en pantalla. Úsalo para la animación de entrada. Con movimiento reducido llega `p = 1` directamente. |
| `ctx.anuncia(texto)` | Lo lee el lector de pantalla. |
| `ctx.isla` | La isla del capítulo. |

En `destruir()` quita los listeners, los raf y los observers.

Estructura obligatoria:

```html
<div class="info info--<id>">
  <header class="info__cabeza">
    <h2 class="info__titulo">título corto</h2>
    <p class="info__lema">1–2 líneas como mucho</p>
  </header>
  <div class="info__lienzo"><!-- LA infografía: llena todo el alto que queda --></div>
  <p class="info__pie">fuente o aviso, una línea pequeña</p>
</div>
```

`css/21-compacto.css` ya da la base: `.info` ocupa el 100 % del alto de la figura y no se desplaza nunca.

## Medidas: tiene que caber SIN desplazarse

| Ventana | Hueco aproximado para la figura |
|---|---|
| 1600×900 | unos 1.000 × 740 px |
| 1366×768 | unos 820 × 610 px |
| 1280×720 | unos 760 × 560 px |

- Diseña con tamaños relativos al contenedor: SVG con `viewBox` y `preserveAspectRatio`, o una rejilla CSS con `fr` y `minmax`.
- Nada con alto fijo que se desborde.
- Por debajo de 900 px de ancho se permite apilar.

## Qué debe ser

- **Una idea principal muy visual** (y como mucho una secundaria): lo más sorprendente del capítulo convertido en infografía.
  - Lee la escena vieja (`js/escenas/esc-<vieja>.js`, la del comentario `antes:` en el contenido) y su `escenaDatos` para saber qué contaba.
  - Quédate con lo esencial y descarta los paneles redundantes y las notas de método largas.
- **Interactiva**: 2–4 interacciones con sentido. Por ejemplo:
  - pasar el ratón por partes que revelan un dato;
  - un deslizador o un antes/después;
  - pestañas para alternar dos lecturas;
  - arrastrar.
  
  Que algo se mueva al entrar (con `alProgreso`) y que invite a tocar.
- **Hermosa y artística, pero seria y profesional; rica, no sobria**: «atlas pintado de día», papel e islas. Que entretenga al lector.
- **Que no repita el panel lateral.** Ya muestra la cita y las cifras de `clave`. La infografía puede usar esos números si son su eje visual, pero no como tarjetas de texto repetidas.

## Reglas duras

- **Datos**: SOLO lo que ya está en tu archivo de contenido (`cifras`, `escenaDatos`, `texto`, `destacado`).
  - Ni un número, fecha, nombre ni cita nuevos.
  - Si tu figura necesita una proporción, sale de dos cifras ya publicadas y se rotula como cálculo propio si no lo era.
  - Mantén las advertencias imprescindibles en una línea. Ejemplos: «las dos áreas no se solapan» y «ejes ordinales, sin edades».
- **Texto**:
  - Lo visible va en inglés.
  - Comentarios e identificadores, en español sin tildes.
  - La ʻokina siempre es U+02BB (ʻ) y los kahakō se escriben.
  - **Ningún guion largo «—»**: usa comas.
  - El texto principal va en tinta oscura (`--tinta`), no gris claro.
- **Colores**: solo los tokens de `css/00-tokens.css`. Entre ellos:
  - `--tinta`, `--tinta-suave`, `--tinta-tenue`, `--espuma`, `--acento`, `--acento-calido`, `--alerta`, `--borde`;
  - `--isla-<isla>` y sus variantes `-d` (lavada) y `-t` (tinta);
  - `--acto-color` (el color del acto, ya puesto en la sección);
  - las fuentes `--fuente-titulo`, `--fuente-texto` y `--fuente-dato`.
  
  Sombras con `rgba()` sí.
- **Rendimiento**: sin bucles infinitos si no hacen falta. Si hay animación continua, que sea suave y barata (un raf o CSS).
- **SVG**: nunca animes `transform` en un elemento SVG que ya lleva `transform="translate()"` en su atributo, porque lo pisa. Usa las propiedades sueltas `scale` y `rotate`, o un `<g>` contenedor.
- **Edición**: nunca edites `.js`, `.css` ni `.html` con PowerShell, porque rompe el UTF-8. Usa las herramientas Write y Edit.

## Cómo probar

El servidor de desarrollo ya está en marcha en `http://localhost:8125`. Sirve los módulos sin caché.

1. Captura sin interfaz de la diapositiva 2 de tu capítulo:

   ```
   "C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --hide-scrollbars --window-size=1600,900 --virtual-time-budget=7000 --user-data-dir=<tu carpeta temporal propia> --screenshot=<png> "http://localhost:8125/index.html#/<id>/2"
   ```

   Si no está ahí, prueba la ruta `(x86)`. La ruta `#/<id>/2` abre el capítulo directamente en su diapositiva 2.
2. Repite a 1366×768 y 1280×720.
3. **Mira cada PNG** (Read) y comprueba su fecha de modificación, porque Chrome a veces sale sin escribir.
4. Para ampliar una zona, usa Python con PIL: `C:/Users/emers/anaconda3/envs/geo_env/python.exe -I`.
5. Para ver errores de consola, lanza Chrome sin interfaz con `--enable-logging=stderr --v=0 --dump-dom` y busca `Uncaught` o `[app]` en la salida.

Tu primera respuesta debe incluir la ruta de tus capturas finales.
