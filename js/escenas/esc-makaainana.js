/* ===========================================================================
   js/escenas/esc-makaainana.js
   Seccion 3 · makaainana · "The people, the money and the pantry"
   ---------------------------------------------------------------------------
   El modulo de contenido declara escena: 'retrato'. El registro de escenas
   debe mapear 'retrato' -> este archivo (meta lleva las dos claves).

   CINCO PANELES EN UNA PANTALLA, en el orden que manda datos.panelesOrden:
     waffle     100 celdas de composicion, Hawaiʻi contra EE.UU., y el aviso de
                metodo (misma gente, dos numeros) visible SIN un clic.
     migracion  dos flechas opuestas a la vez y un neto que se queda en +13,04.
                Es el unico panel que corrige una intuicion en vez de ilustrar
                una verdad, asi que es el unico que de verdad necesita animarse.
     turismo    barras por condado con la linea discontinua del estado.
     militar    dial de TRES agujas: la cifra depende de quien la calcula.
     puerto     donut con la banda 85-90 como RANGO y la genealogia del dato
                como un hilo que el lector tira hacia atras.

   REGLAS QUE ESTE ARCHIVO CUMPLE AL PIE DE LA LETRA
   1. Ni una frase escrita aqui. TODO el texto visible sale de `datos`.
      Cuando escenaDatos no trae rotulo en ingles para una cifra, esa cifra NO
      se dibuja (ver NOTAS DE OMISION al final). Lo unico que este archivo
      pone de su parte son separadores y signos: ' · ', ', ', '%', '+', '−'.
   2. Ni un color literal. En CSS var(--x); en canvas ctx.token('--x').
   3. Movimiento: solo por ctx.raf (canvas) y por transiciones CSS con
      --dur-* / --curva (DOM). Nunca requestAnimationFrame, nunca setInterval.
      Si ctx.reducido es true, o si el nucleo no da ctx.raf, se pinta el estado
      final y no se mueve nada.
   4. Un unico contenedor propio dentro de `el`. Nada fuera de `el` se toca.
      La navegacion a otro nodo sale como evento que burbujea ('visor:ir') o
      por ctx.irA si el nucleo lo ofrece.
   =========================================================================== */

import { prepararCanvas, texto, flecha, brillo } from '../lib/dibujo.js';
import { facil } from '../lib/animacion.js';
import { token as tokenGlobal, alfa, esIsla } from '../lib/color.js';

export const meta = {
  id: 'makaainana',
  escena: 'retrato',
  necesita: ['canvas'],
};

/* ---------------------------------------------------------------------------
   AYUDAS MENUDAS
   --------------------------------------------------------------------------- */

function crear(etiqueta, clase, contenido) {
  const n = document.createElement(etiqueta);
  if (clase) n.className = clase;
  if (contenido !== undefined && contenido !== null && contenido !== '') {
    n.textContent = String(contenido);
  }
  return n;
}

/** Numero con separadores de millar en ingles y decimales fijos. */
function nf(v, dec) {
  if (typeof v !== 'number' || !isFinite(v)) return '';
  const d = dec === undefined ? 0 : dec;
  return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}

/** Porcentaje. El signo de porcentaje es unidad, no prosa. */
function pc(v, dec) {
  if (typeof v !== 'number' || !isFinite(v)) return '';
  return nf(v, dec === undefined ? 1 : dec) + '%';
}

/** Con signo tipografico: mas, o menos U+2212 (no el guion del teclado). */
function conSigno(v, dec) {
  if (typeof v !== 'number' || !isFinite(v)) return '';
  const s = v > 0 ? '+' : (v < 0 ? '−' : '');
  return s + nf(Math.abs(v), dec === undefined ? 2 : dec);
}

function limitar(x, a, b) { return x < a ? a : (x > b ? b : x); }

/** Variante tenue de un token de isla: '--isla-maui' -> '--isla-maui-d'. */
function tenue(nombreToken) {
  const t = typeof nombreToken === 'string' ? nombreToken : '';
  return /^--isla-[a-z]+$/.test(t) ? t + '-d' : '--lava-5';
}

/** Primera letra en alta. Solo se usa sobre IDS de destino ('wai' -> 'Wai'),
    que son datos y no llevan ʻokina ni kahakō. No se aplica a texto. */
function capital(s) {
  const t = String(s || '');
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}

/* ===========================================================================
   MONTAR
   =========================================================================== */

export function montar(el, datos, ctx) {
  const c = ctx || {};
  const d = (datos && datos.escenaDatos) || {};
  const reducido = !!c.reducido;
  const hayRaf = typeof c.raf === 'function';
  /* Sin ctx.raf no hay forma legitima de animar (requestAnimationFrame directo
     esta prohibido por contrato), asi que se trata como movimiento reducido. */
  const anima = !reducido && hayRaf;

  /* --- color: siempre por token ------------------------------------------- */
  const tk = (nombre) => {
    const n = String(nombre || '');
    if (!n) return 'transparent';
    if (typeof c.token === 'function') return c.token(n);
    return tokenGlobal(n);
  };

  const anuncia = (t) => { if (typeof c.anuncia === 'function' && t) c.anuncia(String(t)); };

  /* --- cifras del modulo de contenido, indexadas por fuente ---------------
     Son la unica forma honesta de rotular en ingles varias series cuyas claves
     en escenaDatos estan en espanol (porDia, caida, mUsd...). Cada cifra trae
     valor + unidad + etiqueta ya redactados y con su fuente. */
  const cifras = (datos && Array.isArray(datos.cifras)) ? datos.cifras : [];
  function cifra(slug, contiene) {
    for (let i = 0; i < cifras.length; i++) {
      const x = cifras[i];
      if (x.fuente !== slug) continue;
      if (contiene && String(x.valor).indexOf(contiene) < 0) continue;
      return x;
    }
    return null;
  }

  /* --- motor de animacion: un solo callback en ctx.raf --------------------- */
  const pistas = [];
  let reloj = 0;
  let ultimoT = null;
  let muerto = false;
  let bucleEnMarcha = false;

  function avance(t, dt) {
    if (typeof dt === 'number' && isFinite(dt) && dt > 0) return Math.min(dt, 64);
    if (typeof t === 'number' && isFinite(t) && ultimoT !== null) {
      return limitar(t - ultimoT, 0, 64);
    }
    return 16.7;
  }

  function paso(t, dt) {
    if (muerto || !pistas.length) return;
    reloj += avance(t, dt);
    ultimoT = typeof t === 'number' ? t : null;
    for (let i = pistas.length - 1; i >= 0; i--) {
      if (pistas[i](reloj) === true) pistas.splice(i, 1);
    }
  }

  /** Registra una pista. `fn(reloj)` devuelve true cuando ha terminado. */
  function registrar(fn) {
    if (!anima) return;
    pistas.push(fn);
    if (!bucleEnMarcha) { bucleEnMarcha = true; c.raf(paso); }
  }

  /** Pista de un solo tramo: llama a alPaso(valor 0..1 ya curvado). */
  function tramo(ms, retardo, curva, alPaso) {
    const t0 = reloj + (retardo || 0);
    const dur = ms > 0 ? ms : 1;
    const f = typeof curva === 'function' ? curva : facil.salida;
    registrar(function (ahora) {
      const p = limitar((ahora - t0) / dur, 0, 1);
      if (ahora < t0) { alPaso(0); return false; }
      alPaso(f(p));
      return p >= 1;
    });
  }

  /* --- raiz propia + hoja de estilo dentro de `el` ------------------------- */
  const raiz = crear('div', 'rt');
  const islaToken = esIsla(c.isla) ? '--isla-' + c.isla : null;
  raiz.style.setProperty('--rt-isla', islaToken ? 'var(' + islaToken + ')' : 'var(--acento)');
  if (reducido || !hayRaf) raiz.classList.add('rt-quieto');
  raiz.appendChild(hojaDeEstilo());

  /* --- limpieza ----------------------------------------------------------- */
  const limpiadores = [];
  const lienzos = [];

  /* =======================================================================
     AVISO DE ENTRADA: este nodo es el retrato, no el dano.
     ======================================================================= */
  if (d.aviso && d.aviso.texto) {
    const caja = crear('div', 'rt-aviso');
    caja.setAttribute('role', 'note');
    caja.appendChild(crear('p', null, d.aviso.texto));
    const destinos = Array.isArray(d.aviso.destinos) ? d.aviso.destinos : [];
    if (destinos.length) {
      const fila = crear('div', 'rt-aviso-btns');
      destinos.forEach(function (destino) {
        const b = crear('button', 'rt-ir', capital(destino));
        b.type = 'button';
        b.dataset.destino = destino;
        const ir = function () {
          if (typeof c.irA === 'function') { c.irA(destino); return; }
          raiz.dispatchEvent(new CustomEvent('visor:ir', {
            detail: { id: destino }, bubbles: true,
          }));
        };
        b.addEventListener('click', ir);
        limpiadores.push(function () { b.removeEventListener('click', ir); });
        fila.appendChild(b);
      });
      caja.appendChild(fila);
    }
    raiz.appendChild(caja);
  }

  /* =======================================================================
     PANELES
     ======================================================================= */
  const zona = crear('div', 'rt-paneles');
  raiz.appendChild(zona);

  const constructores = {
    waffle: panelWaffle,
    migracion: panelMigracion,
    turismo: panelTurismo,
    militar: panelMilitar,
    puerto: panelPuerto,
  };

  const orden = Array.isArray(d.panelesOrden) && d.panelesOrden.length
    ? d.panelesOrden
    : Object.keys(constructores);

  const despertares = [];

  orden.forEach(function (idPanel) {
    const hacer = constructores[idPanel];
    if (!hacer || !d[idPanel]) return;
    const panel = crear('section', 'rt-p');
    panel.dataset.id = idPanel;
    const res = hacer(panel, d[idPanel]) || {};
    zona.appendChild(panel);
    despertares.push({ el: panel, arranca: res.arranca });
  });

  /* --- tira de metodo ----------------------------------------------------- */
  if (d.tiraMetodo && d.tiraMetodo.mostrar !== false) {
    const tira = crear('div', 'rt-tira');
    if (d.tiraMetodo.capturado) {
      tira.appendChild(crear('span', 'rt-tira-fecha dato', d.tiraMetodo.capturado));
    }
    if (d.tiraMetodo.nota) tira.appendChild(crear('span', 'rt-tira-nota', d.tiraMetodo.nota));
    raiz.appendChild(tira);
  }

  el.appendChild(raiz);

  /* --- despertar cada panel al entrar en vista ---------------------------- */
  let observador = null;
  function despertar(panel) {
    if (panel.el.classList.contains('rt-vis')) return;
    panel.el.classList.add('rt-vis');
    if (typeof panel.arranca === 'function') panel.arranca();
  }

  if (anima && 'IntersectionObserver' in window) {
    observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        observador.unobserve(e.target);
        const p = despertares.find(function (x) { return x.el === e.target; });
        if (p) despertar(p);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    despertares.forEach(function (p) { observador.observe(p.el); });
  } else {
    despertares.forEach(despertar);
  }

  /* --- el nucleo puede dar progreso de scroll: solo se usa como red de
         seguridad, para que ningun panel se quede sin despertar. ---------- */
  if (typeof c.alProgreso === 'function') {
    c.alProgreso(function (p) {
      if (p > 0.92) despertares.forEach(despertar);
    });
  }

  return {
    destruir: function () {
      muerto = true;
      pistas.length = 0;
      if (observador) observador.disconnect();
      limpiadores.forEach(function (f) { try { f(); } catch (e) { /* ya suelto */ } });
      limpiadores.length = 0;
      lienzos.forEach(function (cv) { try { cv.destruir(); } catch (e) { /* ya suelto */ } });
      lienzos.length = 0;
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
    },
  };

  /* =======================================================================
     PIEZAS COMUNES
     ======================================================================= */

  function cabecera(panel, titulo, sub) {
    if (titulo) {
      const h = crear('h3', 'rt-tit', titulo);
      panel.appendChild(h);
    }
    if (sub) panel.appendChild(crear('p', 'rt-sub etiqueta', sub));
  }

  /** Chips de procedencia. El slug se imprime tal cual (es una clave de cita);
      la confianza NO se imprime, porque sus valores estan en espanol: se
      codifica como punto, y lo nuestro va punteado. */
  function fuentes(panel, lista) {
    const fila = crear('div', 'rt-fuentes');
    let n = 0;
    lista.forEach(function (par) {
      if (!par || !par.slug) return;
      const chip = crear('span', 'rt-chip-f');
      chip.dataset.conf = par.conf || 'alta';
      chip.appendChild(crear('i', 'rt-punto'));
      chip.appendChild(crear('span', 'dato', par.slug));
      fila.appendChild(chip);
      n++;
    });
    if (n) panel.appendChild(fila);
  }

  /** Alternativa en texto de un canvas: valor + unidad + etiqueta de la cifra. */
  function alternativaTexto(panel, c0) {
    if (!c0) return;
    const p = crear('p', 'solo-lectores',
      [c0.valor, c0.unidad, c0.etiqueta].filter(Boolean).join(' · '));
    panel.appendChild(p);
  }

  /* =======================================================================
     PANEL 1 · WAFFLE
     ======================================================================= */
  function panelWaffle(panel, w) {
    const grupos = Array.isArray(w.hawaii) ? w.hawaii : [];
    const eeuu = w.comparacionEeuu || null;
    /* 'United States' sale de la propia etiqueta de comparacion, cortada por
       la coma. No es texto de esta escena: es el ultimo segmento del rotulo
       que escribieron los redactores. */
    const ETIQ_EEUU = eeuu && eeuu.etiqueta
      ? (eeuu.etiqueta.split(',').pop() || '').trim() || eeuu.etiqueta
      : '';

    cabecera(panel, w.titulo, [w.fecha, w.medida].filter(Boolean).join(' · '));

    /* --- las dos rejillas, siempre lado a lado (la comparacion ES el panel,
           asi que no se apila ni a 375 px) ------------------------------- */
    const rejillas = crear('div', 'rt-rejillas');

    const reparto = repartirCeldas(grupos, w.celdas || 100);
    const total = w.celdas || 100;

    const colIzq = crear('figure', 'rt-rej-caja');
    const rejIzq = crear('div', 'rt-rej');
    rejIzq.setAttribute('aria-hidden', 'true');
    let k = 0;
    reparto.forEach(function (r) {
      for (let i = 0; i < r.celdas; i++) {
        const cel = crear('span', 'rt-celda');
        cel.style.setProperty('--c', 'var(' + r.g.color + ')');
        cel.style.setProperty('--d', (k * 5) + 'ms');
        if (w.resaltar && r.g.id === w.resaltar) cel.dataset.res = '1';
        rejIzq.appendChild(cel);
        k++;
      }
    });
    colIzq.appendChild(rejIzq);
    const grupoRes = grupos.find(function (g) { return g.id === w.resaltar; }) || null;
    if (grupoRes) {
      const cap = crear('figcaption', 'rt-rej-pie');
      const sw = crear('i', 'rt-sw rt-sw-anillo');
      sw.style.setProperty('--c', 'var(' + grupoRes.color + ')');
      cap.appendChild(sw);
      cap.appendChild(crear('span', null, grupoRes.etiqueta + ' · ' + pc(grupoRes.pct)));
      colIzq.appendChild(cap);
    }
    rejillas.appendChild(colIzq);

    if (eeuu) {
      const colDer = crear('figure', 'rt-rej-caja');
      if (ETIQ_EEUU) colDer.appendChild(crear('p', 'rt-rej-rotulo etiqueta', ETIQ_EEUU));
      const rejDer = crear('div', 'rt-rej');
      rejDer.setAttribute('aria-hidden', 'true');
      /* Misma geometria exacta que la rejilla de Hawaiʻi: 100 celdas, y solo
         las del grupo comparado llevan color. Asi 24,6 y 4,9 se leen de un
         golpe de vista sin leer un numero. */
      const llenas = Math.round((eeuu.pct / 100) * total);
      for (let i = 0; i < total; i++) {
        const cel = crear('span', 'rt-celda');
        if (i < llenas) {
          cel.style.setProperty('--c', 'var(' + eeuu.color + ')');
          cel.dataset.res = '1';
        } else {
          cel.dataset.vacia = '1';
        }
        cel.style.setProperty('--d', (i * 5) + 'ms');
        rejDer.appendChild(cel);
      }
      colDer.appendChild(rejDer);
      const cap = crear('figcaption', 'rt-rej-pie');
      const sw = crear('i', 'rt-sw rt-sw-anillo');
      sw.style.setProperty('--c', 'var(' + eeuu.color + ')');
      cap.appendChild(sw);
      cap.appendChild(crear('span', null, eeuu.etiqueta + ' · ' + pc(eeuu.pct)));
      colDer.appendChild(cap);
      rejillas.appendChild(colDer);
    }
    panel.appendChild(rejillas);

    if (eeuu && eeuu.literal) panel.appendChild(crear('p', 'rt-literal', eeuu.literal));

    /* --- leyenda: la composicion exacta. Es tambien la alternativa en texto
           de las rejillas, que van aria-hidden. ------------------------- */
    const ley = crear('ul', 'rt-leyenda');
    grupos.forEach(function (g) {
      const li = crear('li');
      const sw = crear('i', 'rt-sw');
      sw.style.setProperty('--c', 'var(' + g.color + ')');
      li.appendChild(sw);
      li.appendChild(crear('span', 'rt-ley-et', g.etiqueta));
      li.appendChild(crear('span', 'rt-ley-val dato', pc(g.pct)));
      if (w.resaltar && g.id === w.resaltar) li.dataset.res = '1';
      ley.appendChild(li);
    });
    panel.appendChild(ley);

    /* --- por condado -------------------------------------------------------- */
    if (Array.isArray(w.porCondado) && w.porCondado.length) {
      const ul = crear('ul', 'rt-condados');
      w.porCondado.forEach(function (x) {
        const li = crear('li');
        const n = crear('span', 'haw rt-cond-n', x.condado);
        n.setAttribute('lang', 'haw');
        li.appendChild(n);
        li.appendChild(crear('span', 'rt-cond-g', x.grupoMayor));
        li.appendChild(crear('span', 'rt-cond-v dato', pc(x.pct)));
        ul.appendChild(li);
      });
      panel.appendChild(ul);
    }

    /* --- aviso de metodo: misma gente, dos numeros ------------------------ */
    const am = w.avisoMetodo;
    if (am) {
      const caja = crear('div', 'rt-metodo');
      if (am.titulo) caja.appendChild(crear('h4', 'rt-metodo-tit', am.titulo));
      /* El rotulo de los dos tramos de cada barra lo da la cifra del propio
         modulo: "...alone, then alone or in combination. Same people, two
         questions". Ese es el orden en el que se dibujan. */
      const capt = cifra('dbedt-pop-char-2025', '→');
      if (capt && capt.etiqueta) caja.appendChild(crear('p', 'rt-metodo-cap', capt.etiqueta));

      const pares = Array.isArray(am.pares) ? am.pares : [];
      const escala = Math.max(
        60,
        pares.reduce(function (m, p) { return Math.max(m, p.combinacion || 0); }, 0)
      );
      const lista = crear('div', 'rt-pares');
      pares.forEach(function (p, i) {
        const fila = crear('div', 'rt-par');
        if (p.resaltar) fila.dataset.res = '1';
        /* El color del par es el del MISMO grupo en el waffle (su etiqueta es
           prefijo de la del waffle: 'Asian' / 'Asian alone'), y el tramo
           tenue usa su variante -d. Asi el aviso de metodo y la rejilla
           hablan el mismo idioma cromatico. */
        const g = grupos.find(function (x) {
          return typeof x.etiqueta === 'string' && x.etiqueta.indexOf(p.etiqueta) === 0;
        });
        const col = g ? g.color : '--acento';
        fila.style.setProperty('--c', 'var(' + col + ')');
        fila.style.setProperty('--c-d', 'var(' + (g ? tenue(col) : '--lava-5') + ')');

        const et = crear('div', 'rt-par-et', p.etiqueta);
        fila.appendChild(et);

        const pista = crear('div', 'rt-par-pista');
        const comb = crear('i', 'rt-par-comb');
        const sola = crear('i', 'rt-par-sola');
        pista.style.setProperty('--w-comb', pc(((p.combinacion || 0) / escala) * 100, 2));
        pista.style.setProperty('--w-sola', pc(((p.sola || 0) / escala) * 100, 2));
        pista.style.setProperty('--d', (120 + i * 110) + 'ms');
        pista.appendChild(comb);
        pista.appendChild(sola);
        fila.appendChild(pista);

        const vals = crear('div', 'rt-par-vals dato');
        vals.appendChild(crear('span', 'rt-v-sola', pc(p.sola)));
        vals.appendChild(crear('span', 'rt-v-comb', pc(p.combinacion)));
        fila.appendChild(vals);

        lista.appendChild(fila);

        /* Los recuentos de 2020 cuelgan del par resaltado, que es el suyo. */
        if (p.resaltar && am.enHawaii2020) {
          const h = am.enHawaii2020;
          const sub = crear('p', 'rt-metodo-2020 dato');
          sub.appendChild(crear('span', 'rt-v-sola', nf(h.sola) + ' · ' + pc(h.solaPct)));
          sub.appendChild(crear('span', 'rt-v-comb', nf(h.combinacion) + ' · ' + pc(h.combinacionPct)));
          lista.appendChild(sub);
        }
      });
      caja.appendChild(lista);

      /* Hispano: no tiene contraparte "sola" (no es una raza), asi que NO se
         dibuja con la gramatica de dos tramos. Dos valores, y el de EE.UU.
         marcado con el mismo rotulo que la rejilla de comparacion. */
      if (am.hispano) {
        const fila = crear('div', 'rt-hisp');
        fila.appendChild(crear('span', 'rt-hisp-et', am.hispano.etiqueta));
        fila.appendChild(crear('span', 'rt-hisp-v dato', pc(am.hispano.combinacion)));
        if (typeof am.hispano.eeuu === 'number') {
          const chip = crear('span', 'rt-hisp-eeuu dato',
            (ETIQ_EEUU ? ETIQ_EEUU + ' · ' : '') + pc(am.hispano.eeuu));
          fila.appendChild(chip);
        }
        caja.appendChild(fila);
      }

      if (am.literal) {
        const q = crear('p', 'rt-metodo-lit', am.literal);
        caja.appendChild(q);
      }
      panel.appendChild(caja);
    }

    fuentes(panel, [
      { slug: w.fuente, conf: w.confianza },
      { slug: am && am.enHawaii2020 ? am.enHawaii2020.fuente : null, conf: 'alta' },
    ]);

    return {};
  }

  /** Reparto de 100 celdas por restos mayores CON MINIMO UNA CELDA para todo
      grupo con porcentaje mayor que cero: si no, el 0,5 % desaparece de la
      rejilla y un grupo real se vuelve invisible. La leyenda siempre lleva el
      porcentaje exacto, que es el dato. */
  function repartirCeldas(grupos, total) {
    const base = grupos.map(function (g) {
      const exacto = ((g.pct || 0) / 100) * total;
      return {
        g: g,
        celdas: Math.max(g.pct > 0 ? 1 : 0, Math.floor(exacto)),
        resto: exacto - Math.floor(exacto),
      };
    });
    let suma = base.reduce(function (a, b) { return a + b.celdas; }, 0);
    const porResto = base.slice().sort(function (a, b) { return b.resto - a.resto; });
    let i = 0;
    while (suma < total && porResto.length) {
      porResto[i % porResto.length].celdas++; suma++; i++;
      if (i > total * 4) break;
    }
    const porTam = base.slice().sort(function (a, b) { return b.celdas - a.celdas; });
    let j = 0;
    while (suma > total && porTam.length) {
      const x = porTam[j % porTam.length];
      if (x.celdas > 1) { x.celdas--; suma--; }
      j++;
      if (j > total * 4) break;
    }
    return base;
  }

  /* =======================================================================
     PANEL 2 · MIGRACION  (el unico que corrige una intuicion)
     ======================================================================= */
  function panelMigracion(panel, m) {
    cabecera(panel, m.titulo, m.unidad);

    /* --- poblacion: valor y rotulo salen de la cifra del modulo ---------- */
    const cPob = cifra('census-hi-pe-2025');
    if (cPob) {
      const caja = crear('div', 'rt-pob');
      const v = crear('p', 'rt-pob-v');
      v.appendChild(crear('span', 'cifra-grande', cPob.valor));
      if (cPob.unidad) v.appendChild(crear('span', 'unidad', cPob.unidad));
      caja.appendChild(v);
      caja.appendChild(crear('p', 'pie', cPob.etiqueta));
      panel.appendChild(caja);
    }

    /* --- la serie de tres puntos de `poblacion`: su `tipo` esta en ingles,
           asi que se puede rotular. 2023 y 2024 no estan en el array. ---- */
    const serie = Array.isArray(m.poblacion) ? m.poblacion : [];
    if (serie.length > 1) {
      const ul = crear('ul', 'rt-serie-pob');
      const vals = serie.map(function (p) { return p.valor; });
      const mx = Math.max.apply(null, vals);
      const mn = Math.min.apply(null, vals);
      serie.forEach(function (p) {
        const li = crear('li');
        const alto = mx === mn ? 1 : 0.35 + 0.65 * ((p.valor - mn) / (mx - mn));
        const b = crear('i', 'rt-sp-barra');
        b.style.setProperty('--a', pc(alto * 100, 2));
        li.appendChild(b);
        li.appendChild(crear('span', 'rt-sp-v dato', nf(p.valor)));
        li.appendChild(crear('span', 'rt-sp-f', p.fecha));
        if (p.tipo) li.appendChild(crear('span', 'rt-sp-t etiqueta', p.tipo));
        ul.appendChild(li);
      });
      panel.appendChild(ul);
    }

    /* --- las dos flechas, en canvas -------------------------------------- */
    const flechas = Array.isArray(m.flechas) ? m.flechas : [];
    const salida = flechas.find(function (f) { return f.sentido === 'out'; }) || flechas[0];
    const entrada = flechas.find(function (f) { return f.sentido === 'in'; }) || flechas[1];

    const cajaL = crear('div', 'rt-lienzo rt-lienzo-flechas');
    panel.appendChild(cajaL);

    const estado = { f: reducido || !hayRaf ? 1 : 0 };
    const cv = prepararCanvas(cajaL, {
      alRedimensionar: function () { pintarFlechas(); },
    });
    lienzos.push(cv);

    function pintarFlechas() {
      if (muerto || !salida || !entrada) return;
      const g = cv.ctx;
      const w = cv.w, h = cv.h;
      g.clearRect(0, 0, w, h);
      if (w < 40 || h < 40) return;

      const margen = 12;
      const bloqueW = 9;
      const x0 = margen + bloqueW + 12;
      const reserva = 10;
      const maxAbs = Math.max(Math.abs(salida.valor || 0), Math.abs(entrada.valor || 0)) || 1;
      const util = Math.max(20, w - x0 - margen - reserva);
      const k = util / maxAbs;

      /* La isla: forma neutra. Este grafico no desagrega por isla, asi que no
         usa la escala de las ocho; usa superficie y tinta tenue. */
      g.save();
      g.fillStyle = tk('--lava-5');
      g.strokeStyle = alfa(tk('--tinta-tenue'), 0.55);
      g.lineWidth = 1;
      const by = h * 0.12, bh = h * 0.76, r = bloqueW / 2;
      g.beginPath();
      g.moveTo(margen, by + r);
      g.arcTo(margen, by, margen + r, by, r);
      g.arcTo(margen + bloqueW, by, margen + bloqueW, by + r, r);
      g.lineTo(margen + bloqueW, by + bh - r);
      g.arcTo(margen + bloqueW, by + bh, margen + bloqueW - r, by + bh, r);
      g.arcTo(margen, by + bh, margen, by + bh - r, r);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();

      const yA = Math.round(h * 0.36) + 0.5;
      const yB = Math.round(h * 0.74) + 0.5;
      const colA = tk(salida.color || '--isla-kahoolawe');
      const colB = tk(entrada.color || '--isla-molokai');

      /* Carriles: la via completa, en superficie, para que la flecha crezca
         sobre algo y se vea cuanto le falta. */
      g.save();
      g.strokeStyle = tk('--lava-3');
      g.lineWidth = 6;
      g.lineCap = 'round';
      [[yA, Math.abs(salida.valor || 0)], [yB, Math.abs(entrada.valor || 0)]].forEach(function (par) {
        g.beginPath();
        g.moveTo(x0, par[0]);
        g.lineTo(x0 + par[1] * k, par[0]);
        g.stroke();
      });
      g.restore();

      const f = estado.f;

      /* Rotulos fijos: el dato se lee entero desde el primer frame; lo que se
         mueve es el gesto, no la cifra. */
      texto(cv.ctx, salida.etiqueta + ' · ' + conSigno(salida.valor), x0, yA - 14, {
        tam: 12, peso: 600, color: '--tinta-suave',
      });
      texto(cv.ctx, entrada.etiqueta + ' · ' + conSigno(entrada.valor), x0, yB - 14, {
        tam: 12, peso: 600, color: '--tinta-suave',
      });

      /* La que SE VA: nace en la isla y se aleja hacia la derecha. */
      const largoA = Math.abs(salida.valor || 0) * k * f;
      if (largoA > 1) {
        flecha(cv.ctx, { x: x0, y: yA }, { x: x0 + largoA, y: yA }, {
          color: colA, grosor: 3, cabeza: 11,
        });
        brillo(cv.ctx, x0 + largoA, yA, 16, colA, { intensidad: 0.5 });
      }
      /* La que LLEGA: nace fuera, a la derecha, y avanza hacia la isla. */
      const largoBTotal = Math.abs(entrada.valor || 0) * k;
      const puntaB = x0 + largoBTotal - largoBTotal * f;
      if (largoBTotal - puntaB > 1 + x0 - x0) {
        flecha(cv.ctx, { x: x0 + largoBTotal, y: yB }, { x: puntaB, y: yB }, {
          color: colB, grosor: 3, cabeza: 11,
        });
        brillo(cv.ctx, puntaB, yB, 16, colB, { intensidad: 0.5 });
      }
    }

    /* --- el neto: contador que se asienta donde dicen los datos ---------- */
    let netoV = null;
    if (m.neto) {
      const caja = crear('div', 'rt-neto');
      netoV = crear('span', 'cifra-grande rt-neto-v',
        conSigno(reducido || !hayRaf ? m.neto.valor : 0));
      caja.appendChild(netoV);
      const et = crear('span', 'rt-neto-et');
      et.appendChild(crear('span', 'etiqueta', m.neto.etiqueta));
      if (m.unidad) et.appendChild(crear('span', 'unidad', m.unidad));
      caja.appendChild(et);
      panel.appendChild(caja);
    }

    alternativaTexto(panel, cifra('dbedt-daily-est-2025'));
    const cDia = cifra('dbedt-daily-est-2025');
    if (cDia && cDia.etiqueta) panel.appendChild(crear('p', 'pie', cDia.etiqueta));

    /* --- el cruce: dos barras al 100 % y la linea del 50 % --------------- */
    const dia = m.diaspora;
    if (dia && Array.isArray(dia.anios) && Array.isArray(dia.dentroPct)) {
      const caja = crear('div', 'rt-cruce');
      if (dia.titulo) caja.appendChild(crear('h4', 'rt-metodo-tit', dia.titulo));
      const cOha = cifra('oha-censo-2020');
      if (cOha && cOha.etiqueta) caja.appendChild(crear('p', 'rt-metodo-cap', cOha.etiqueta));

      const barras = crear('div', 'rt-cruce-barras');
      dia.anios.forEach(function (anio, i) {
        const fila = crear('div', 'rt-cruce-fila');
        fila.appendChild(crear('span', 'rt-cruce-anio dato', anio));
        const pista = crear('div', 'rt-cruce-pista');
        const dentro = crear('i', 'rt-cruce-dentro');
        dentro.style.setProperty('--w', pc(dia.dentroPct[i], 0));
        const fuera = crear('i', 'rt-cruce-fuera');
        fuera.style.setProperty('--w', pc(dia.fueraPct[i], 0));
        pista.style.setProperty('--d', (i * 140) + 'ms');
        pista.appendChild(dentro);
        pista.appendChild(fuera);
        pista.appendChild(crear('i', 'rt-cruce-mitad'));
        pista.appendChild(crear('span', 'rt-cruce-vd dato', pc(dia.dentroPct[i], 0)));
        pista.appendChild(crear('span', 'rt-cruce-vf dato', pc(dia.fueraPct[i], 0)));
        fila.appendChild(pista);
        barras.appendChild(fila);
      });
      caja.appendChild(barras);
      if (typeof dia.total2020 === 'number') {
        caja.appendChild(crear('p', 'rt-cruce-total dato', nf(dia.total2020)));
      }
      if (dia.crecimiento) caja.appendChild(crear('p', 'pie', dia.crecimiento));
      if (Array.isArray(dia.estados) && dia.estados.length) {
        const chips = crear('ul', 'rt-estados');
        dia.estados.forEach(function (s) { chips.appendChild(crear('li', null, s)); });
        caja.appendChild(chips);
      }
      panel.appendChild(caja);
    }

    fuentes(panel, [
      { slug: m.fuente, conf: m.confianza },
      { slug: dia && dia.fuentes ? dia.fuentes[0] : null, conf: dia ? dia.confianza : 'alta' },
    ]);

    return {
      arranca: function () {
        if (!anima) { estado.f = 1; pintarFlechas(); return; }
        const fin = m.neto ? m.neto.valor : 0;
        tramo(1250, 90, facil.salida, function (v) {
          estado.f = v;
          pintarFlechas();
          if (netoV) netoV.textContent = conSigno(fin * v);
        });
      },
    };
  }

  /* =======================================================================
     PANEL 3 · TURISMO
     ======================================================================= */
  function panelTurismo(panel, t) {
    cabecera(panel, t.titulo, t.medida);

    const cBarras = cifra('dbedt-turismo-2026', '33.3');
    if (cBarras && cBarras.etiqueta) panel.appendChild(crear('p', 'rt-metodo-cap', cBarras.etiqueta));

    const barras = Array.isArray(t.barras) ? t.barras : [];
    const linea = t.lineaEstatal || null;
    const tope = Math.ceil((Math.max(
      barras.reduce(function (m2, b) { return Math.max(m2, b.pct || 0); }, 0),
      linea ? linea.pct : 0
    ) * 1.06) / 5) * 5 || 35;

    const rejilla = crear('div', 'rt-barras');

    /* Fila de cabecera: el rotulo del umbral, sobre su propia posicion. */
    if (linea) {
      rejilla.appendChild(crear('span'));
      const cab = crear('div', 'rt-umbral-cab');
      const et = crear('span', 'rt-umbral-et');
      et.style.setProperty('--u', pc((linea.pct / tope) * 100, 2));
      et.appendChild(crear('span', 'etiqueta', linea.etiqueta));
      et.appendChild(crear('span', 'dato', pc(linea.pct)));
      cab.appendChild(et);
      rejilla.appendChild(cab);
      rejilla.appendChild(crear('span'));
    }

    barras.forEach(function (b, i) {
      const et = crear('span', 'rt-barra-et haw', b.etiqueta);
      et.setAttribute('lang', 'haw');
      rejilla.appendChild(et);

      const pista = crear('div', 'rt-barra-pista');
      const fill = crear('i', 'rt-barra-fill');
      fill.style.setProperty('--c', 'var(' + b.color + ')');
      pista.style.setProperty('--w', pc((b.pct / tope) * 100, 2));
      pista.style.setProperty('--d', (i * 90) + 'ms');
      pista.appendChild(fill);
      if (linea) {
        const u = crear('i', 'rt-umbral');
        u.style.setProperty('--u', pc((linea.pct / tope) * 100, 2));
        pista.appendChild(u);
      }
      rejilla.appendChild(pista);

      rejilla.appendChild(crear('span', 'rt-barra-val dato', pc(b.pct)));
    });
    panel.appendChild(rejilla);

    if (t.pie) panel.appendChild(crear('p', 'rt-pie-fuerte', t.pie));

    /* --- las dos series, con sus extremos rotulados --------------------- */
    const s1 = Array.isArray(t.serieTipo1) ? t.serieTipo1 : [];
    const s2 = Array.isArray(t.serieTipo2) ? t.serieTipo2 : [];
    if (s1.length > 1) {
      const cSerie = cifra('dbedt-turismo-2026', '16.1');
      const fig = crear('figure', 'rt-serie');
      fig.appendChild(miniSerie(s1, s2));
      const pies = crear('figcaption', 'rt-serie-pie');
      const ext = [s1[0], s1[s1.length - 1]];
      pies.appendChild(crear('span', 'dato', ext[0].anio + ' · ' + pc(ext[0].pct)));
      pies.appendChild(crear('span', 'dato', ext[1].anio + ' · ' + pc(ext[1].pct)));
      if (t.conInducidos && typeof t.conInducidos.pct === 'number') {
        pies.appendChild(crear('span', 'dato rt-serie-2', pc(t.conInducidos.pct)));
      }
      fig.appendChild(pies);
      if (cSerie && cSerie.etiqueta) fig.appendChild(crear('figcaption', 'pie', cSerie.etiqueta));
      panel.appendChild(fig);
    }

    /* --- llegadas y la razon propia ------------------------------------- */
    const cLleg = cifra('dbedt-visitor-2024');
    if (cLleg) {
      const caja = crear('div', 'rt-chip');
      const v = crear('p', 'rt-chip-v');
      v.appendChild(crear('span', 'cifra-grande', cLleg.valor));
      if (cLleg.unidad) v.appendChild(crear('span', 'unidad', cLleg.unidad));
      caja.appendChild(v);
      caja.appendChild(crear('p', 'pie', cLleg.etiqueta));
      if (t.llegadas && t.llegadas.nota) caja.appendChild(crear('p', 'pie', t.llegadas.nota));
      panel.appendChild(caja);
    }
    if (t.ratioPropio) {
      /* Lo nuestro va punteado en todo el visor. El dial de al lado es el que
         pone el rotulo en palabras ('Our own calculation'). */
      const caja = crear('div', 'rt-propio');
      if (t.ratioPropio.texto) caja.appendChild(crear('p', 'rt-propio-t', t.ratioPropio.texto));
      if (t.ratioPropio.terminos) caja.appendChild(crear('p', 'pie', t.ratioPropio.terminos));
      panel.appendChild(caja);
    }

    fuentes(panel, [
      { slug: t.fuente, conf: t.confianza },
      { slug: t.llegadas ? t.llegadas.fuente : null, conf: t.llegadas ? t.llegadas.confianza : 'alta' },
      { slug: t.fuenteDenominador, conf: 'media' },
    ]);

    return {};
  }

  /** Dos polilineas en SVG. Sin numeros en el eje: los extremos ya van
      rotulados debajo, y la forma es lo que cuenta (el hundimiento de 2020). */
  function miniSerie(s1, s2) {
    const W = 240, H = 64, pad = 4;
    const todos = s1.concat(s2 || []);
    const mx = todos.reduce(function (m2, p) { return Math.max(m2, p.pct); }, 0) * 1.08;
    const px = function (i, n) { return pad + (i / (n - 1)) * (W - pad * 2); };
    const py = function (v) { return H - pad - (v / mx) * (H - pad * 2); };
    const camino = function (s) {
      return s.map(function (p, i) {
        return (i ? 'L' : 'M') + px(i, s.length).toFixed(1) + ' ' + py(p.pct).toFixed(1);
      }).join(' ');
    };

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('class', 'rt-svg-serie');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('preserveAspectRatio', 'none');

    if (s2 && s2.length > 1) {
      const p2 = document.createElementNS(ns, 'path');
      p2.setAttribute('d', camino(s2));
      p2.setAttribute('class', 'rt-l2');
      svg.appendChild(p2);
    }
    const p1 = document.createElementNS(ns, 'path');
    p1.setAttribute('d', camino(s1));
    p1.setAttribute('class', 'rt-l1');
    svg.appendChild(p1);

    /* El minimo de la serie marcado con un punto: es el ano del hundimiento,
       y el pie de la figura ya lo fecha. */
    let iMin = 0;
    s1.forEach(function (p, i) { if (p.pct < s1[iMin].pct) iMin = i; });
    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('cx', px(iMin, s1.length).toFixed(1));
    dot.setAttribute('cy', py(s1[iMin].pct).toFixed(1));
    dot.setAttribute('r', '2.6');
    dot.setAttribute('class', 'rt-l1-min');
    svg.appendChild(dot);

    return svg;
  }

  /* =======================================================================
     PANEL 4 · MILITAR  ·  el dial de tres agujas
     ======================================================================= */
  function panelMilitar(panel, mi) {
    cabecera(panel, mi.titulo, mi.unidad);

    const cIps = cifra('ips-true-cost-2026');
    if (cIps && cIps.etiqueta) panel.appendChild(crear('p', 'rt-metodo-cap', cIps.etiqueta));

    const agujas = Array.isArray(mi.agujas) ? mi.agujas : [];
    const rango = Array.isArray(mi.rango) && mi.rango.length === 2 ? mi.rango : [0, 20];
    /* Tres colores de interfaz, no de isla: este grafico no desagrega por
       isla. --alerta esta reservado en el sistema para un dato en disputa,
       que es exactamente lo que es la tercera aguja. */
    const colores = ['--acento', '--acento-calido', '--alerta'];

    const cajaL = crear('div', 'rt-lienzo rt-lienzo-dial');
    panel.appendChild(cajaL);

    const estado = { n: reducido || !hayRaf ? agujas.length : 0, parcial: 1 };
    const cv = prepararCanvas(cajaL, { alRedimensionar: function () { pintarDial(); } });
    lienzos.push(cv);

    function pintarDial() {
      if (muerto) return;
      const g = cv.ctx;
      const w = cv.w, h = cv.h;
      g.clearRect(0, 0, w, h);
      if (w < 60 || h < 60) return;

      const cx = w / 2;
      const cy = h * 0.90;
      const r = Math.min(w * 0.44, h * 0.80);
      const grosor = Math.max(7, r * 0.085);
      const ang = function (v) {
        const p = limitar((v - rango[0]) / (rango[1] - rango[0] || 1), 0, 1);
        return Math.PI - p * Math.PI;
      };
      const pt = function (v, rr) {
        const a = ang(v);
        return { x: cx + Math.cos(a) * rr, y: cy - Math.sin(a) * rr };
      };

      /* Arco de fondo. */
      g.save();
      g.strokeStyle = tk('--lava-3');
      g.lineWidth = grosor;
      g.lineCap = 'butt';
      g.beginPath();
      g.arc(cx, cy, r, Math.PI, 0);
      g.stroke();
      g.restore();

      /* La banda del desacuerdo: de la aguja minima a la maxima. La banda ES
         el argumento del panel, asi que se pinta antes que las agujas. */
      if (agujas.length > 1) {
        const vs = agujas.map(function (a) { return a.pct; });
        const a0 = Math.min.apply(null, vs);
        const a1 = Math.max.apply(null, vs);
        g.save();
        g.strokeStyle = alfa(tk('--alerta'), 0.18);
        g.lineWidth = grosor;
        g.beginPath();
        g.arc(cx, cy, r, ang(a0), ang(a1), true);
        g.stroke();
        g.restore();
      }

      /* Marcas cada cuarto del rango: numeros, que no son prosa. */
      const pasos = 4;
      for (let i = 0; i <= pasos; i++) {
        const v = rango[0] + (i / pasos) * (rango[1] - rango[0]);
        const a = pt(v, r - grosor * 0.5 - 4);
        const b = pt(v, r - grosor * 0.5 - 11);
        g.save();
        g.strokeStyle = alfa(tk('--tinta-tenue'), 0.7);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        g.restore();
        const et = pt(v, r - grosor * 0.5 - 24);
        texto(cv.ctx, nf(v, 0), et.x, et.y, {
          tam: 10, peso: 600, color: '--tinta-tenue', alinear: 'center', base: 'middle',
        });
      }

      /* Las agujas, en el orden en que las despliega la animacion. */
      agujas.forEach(function (ag, i) {
        if (i > estado.n) return;
        const fr = i < estado.n ? 1 : estado.parcial;
        if (fr <= 0) return;
        const vAnim = rango[0] + (ag.pct - rango[0]) * fr;
        const col = tk(colores[i % colores.length]);
        const fin = pt(vAnim, r - grosor * 0.5 - 2);
        const ini = pt(vAnim, r * 0.14);

        g.save();
        g.strokeStyle = col;
        g.lineWidth = i === agujas.length - 1 && ag.estilo === 'discontinua' ? 2 : 2.6;
        g.lineCap = 'round';
        if (ag.estilo === 'discontinua') g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(ini.x, ini.y);
        g.lineTo(fin.x, fin.y);
        g.stroke();
        g.setLineDash([]);
        g.restore();

        brillo(cv.ctx, fin.x, fin.y, 15, col, { intensidad: 0.55 });
        g.save();
        g.fillStyle = col;
        g.beginPath();
        g.arc(fin.x, fin.y, 3, 0, Math.PI * 2);
        g.fill();
        g.restore();

        /* La cifra junto a la punta, por fuera del arco. */
        const et = pt(vAnim, r + 13);
        const a = ang(vAnim);
        texto(cv.ctx, pc(ag.pct), et.x, et.y, {
          tam: 12, peso: 700, color: colores[i % colores.length],
          alinear: Math.cos(a) < -0.25 ? 'left' : (Math.cos(a) > 0.25 ? 'right' : 'center'),
          base: 'middle',
        });
      });

      /* Eje de giro. */
      g.save();
      g.fillStyle = tk('--lava-5');
      g.strokeStyle = alfa(tk('--tinta-tenue'), 0.6);
      g.lineWidth = 1;
      g.beginPath();
      g.arc(cx, cy, Math.max(4, r * 0.055), 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
    }

    /* --- la lista de autores: cada aguja con su nombre y su detalle ------ */
    const lista = crear('ol', 'rt-agujas');
    agujas.forEach(function (ag, i) {
      const li = crear('li', 'rt-aguja');
      li.style.setProperty('--c', 'var(' + colores[i % colores.length] + ')');
      li.dataset.estilo = ag.estilo || 'solida';
      li.style.setProperty('--d', (i * 420 + 200) + 'ms');
      const cab = crear('div', 'rt-aguja-cab');
      cab.appendChild(crear('i', 'rt-aguja-marca'));
      cab.appendChild(crear('span', 'rt-aguja-v dato', pc(ag.pct)));
      cab.appendChild(crear('span', 'rt-aguja-et', ag.etiqueta));
      li.appendChild(cab);
      if (ag.detalle) li.appendChild(crear('p', 'pie', ag.detalle));
      lista.appendChild(li);
    });
    panel.appendChild(lista);

    if (mi.pie) {
      const p = crear('p', 'rt-pie-fuerte rt-tardio', mi.pie);
      p.style.setProperty('--d', (agujas.length * 420 + 240) + 'ms');
      panel.appendChild(p);
    }
    if (mi.notaDisputa) panel.appendChild(crear('p', 'pie', mi.notaDisputa));

    const alt = crear('p', 'solo-lectores', agujas.map(function (ag) {
      return pc(ag.pct) + ', ' + ag.etiqueta;
    }).join(' · '));
    panel.appendChild(alt);

    fuentes(panel, agujas.map(function (ag) {
      return { slug: ag.fuente, conf: ag.confianza === 'propia' ? 'propia' : ag.confianza };
    }));

    return {
      arranca: function () {
        if (!anima) { estado.n = agujas.length; estado.parcial = 1; pintarDial(); return; }
        /* Una aguja tras otra: el desacuerdo se construye a la vista. */
        agujas.forEach(function (ag, i) {
          tramo(620, 120 + i * 420, facil.salida, function (v) {
            estado.n = i;
            estado.parcial = v;
            if (v >= 1 && i === agujas.length - 1) { estado.n = agujas.length; }
            pintarDial();
          });
        });
      },
    };
  }

  /* =======================================================================
     PANEL 5 · PUERTO  ·  donut de rango + hilo de genealogia
     ======================================================================= */
  function panelPuerto(panel, pu) {
    const don = pu.donut || {};
    cabecera(panel, pu.titulo, null);

    const cFood = cifra('climate-hawaii-food');

    /* --- el donut: la banda 85-90 es un RANGO, no un valor --------------- */
    const fig = crear('figure', 'rt-donut');
    const ns = 'http://www.w3.org/2000/svg';
    const C = 2 * Math.PI * 54;
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    svg.setAttribute('class', 'rt-svg-donut');
    svg.setAttribute('aria-hidden', 'true');
    const grupo = document.createElementNS(ns, 'g');
    grupo.setAttribute('transform', 'rotate(-90 60 60)');
    svg.appendChild(grupo);

    const minImp = typeof don.importadoMin === 'number' ? don.importadoMin : 0;
    const maxImp = typeof don.importadoMax === 'number' ? don.importadoMax : minImp;

    function arco(desdePct, hastaPct, clase, color, retardo) {
      const largo = ((hastaPct - desdePct) / 100) * C;
      if (largo <= 0) return null;
      const cir = document.createElementNS(ns, 'circle');
      cir.setAttribute('cx', '60');
      cir.setAttribute('cy', '60');
      cir.setAttribute('r', '54');
      cir.setAttribute('class', clase);
      cir.setAttribute('transform', 'rotate(' + ((desdePct / 100) * 360).toFixed(3) + ' 60 60)');
      if (color) cir.style.stroke = 'var(' + color + ')';
      cir.style.setProperty('--len', largo.toFixed(2));
      cir.style.setProperty('--vuelta', C.toFixed(2));
      cir.style.setProperty('--d', retardo + 'ms');
      grupo.appendChild(cir);
      return cir;
    }

    /* Local primero (es el resto), importado seguro, y la banda de
       incertidumbre entre 85 y 90 punteada: ahi la fuente no decide. */
    arco(maxImp, 100, 'rt-arco rt-arco-local', don.colorLocal, 240);
    arco(0, minImp, 'rt-arco rt-arco-imp', don.colorImportado, 0);
    arco(minImp, maxImp, 'rt-arco rt-arco-banda', don.colorImportado, 420);

    const envoltura = crear('div', 'rt-donut-caja');
    envoltura.appendChild(svg);
    const centro = crear('div', 'rt-donut-centro');
    centro.appendChild(crear('span', 'cifra-grande',
      nf(minImp, 0) + '–' + nf(maxImp, 0) + '%'));
    if (don.etiqueta) centro.appendChild(crear('span', 'rt-donut-et', don.etiqueta));
    envoltura.appendChild(centro);
    fig.appendChild(envoltura);

    const pieDon = crear('figcaption', 'rt-donut-pie');
    if (don.literal) pieDon.appendChild(crear('p', 'cita', don.literal));
    if (don.literalLigado) {
      pieDon.appendChild(crear('p', 'rt-ligado', don.literalLigado));
    }
    if (don.notaLigado) pieDon.appendChild(crear('p', 'pie', don.notaLigado));
    fig.appendChild(pieDon);
    panel.appendChild(fig);

    if (cFood) alternativaTexto(panel, cFood);

    /* --- el hilo: se tira hacia atras y cada tiron destapa una estacion -- */
    const estaciones = (Array.isArray(pu.genealogia) ? pu.genealogia.slice() : [])
      .sort(function (a, b) { return (a.paso || 0) - (b.paso || 0); });

    let indice = reducido || !hayRaf ? estaciones.length - 1 : 0;
    let mando = null;
    let conclusion = null;

    if (estaciones.length) {
      const hilo = crear('div', 'rt-hilo');
      const via = crear('div', 'rt-hilo-via');
      const cuerda = crear('i', 'rt-hilo-cuerda');
      via.appendChild(cuerda);
      mando = crear('div', 'rt-hilo-mando');
      mando.setAttribute('role', 'slider');
      mando.setAttribute('tabindex', '0');
      mando.setAttribute('aria-valuemin', '0');
      mando.setAttribute('aria-valuemax', String(estaciones.length - 1));
      if (pu.titulo) mando.setAttribute('aria-label', pu.titulo);
      via.appendChild(mando);
      hilo.appendChild(via);

      const lista = crear('ol', 'rt-estaciones');
      estaciones.forEach(function (est, i) {
        const li = crear('li', 'rt-est');
        li.dataset.i = String(i);
        li.dataset.tipo = est.tipo || 'parafrasis';
        const cab = crear('div', 'rt-est-cab');
        cab.appendChild(crear('span', 'rt-est-anio dato', est.anio));
        cab.appendChild(crear('span', 'rt-est-quien', est.quien));
        li.appendChild(cab);
        if (est.texto) {
          li.appendChild(crear('p', est.tipo === 'literal' ? 'cita rt-est-lit' : 'rt-est-par', est.texto));
        }
        if (est.anexo) li.appendChild(crear('p', 'pie', est.anexo));
        if (est.fuente) {
          const chip = crear('span', 'rt-chip-f');
          chip.dataset.conf = 'alta';
          chip.appendChild(crear('i', 'rt-punto'));
          chip.appendChild(crear('span', 'dato', est.fuente));
          li.appendChild(chip);
        }
        /* Un clic en la estacion tira el hilo hasta ella: el mismo gesto, sin
           arrastrar. */
        const alClic = function () { fijar(i); };
        li.addEventListener('click', alClic);
        limpiadores.push(function () { li.removeEventListener('click', alClic); });
        lista.appendChild(li);
      });
      hilo.appendChild(lista);
      panel.appendChild(hilo);

      if (pu.conclusion) {
        conclusion = crear('p', 'rt-conclusion', pu.conclusion);
        panel.appendChild(conclusion);
      }

      /* --- arrastre y teclado -------------------------------------------- */
      let arrastrando = false;

      function fijar(i, avisar) {
        const n = limitar(Math.round(i), 0, estaciones.length - 1);
        const cambio = n !== indice;
        indice = n;
        aplicar();
        if (cambio && avisar !== false) {
          const est = estaciones[indice];
          anuncia([est.anio, est.quien].filter(Boolean).join(' · '));
        }
      }

      function desdeY(clienteY) {
        const caja = lista.getBoundingClientRect();
        if (!caja.height) return indice;
        const p = limitar((clienteY - caja.top) / caja.height, 0, 1);
        return p * (estaciones.length - 1);
      }

      const alBajar = function (ev) {
        arrastrando = true;
        if (mando.setPointerCapture && ev.pointerId !== undefined) {
          try { mando.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura */ }
        }
        ev.preventDefault();
      };
      const alMover = function (ev) {
        if (!arrastrando) return;
        fijar(desdeY(ev.clientY));
        ev.preventDefault();
      };
      const alSoltar = function () { arrastrando = false; };
      const alTecla = function (ev) {
        const k = ev.key;
        if (k === 'ArrowDown' || k === 'ArrowRight') { fijar(indice + 1); ev.preventDefault(); }
        else if (k === 'ArrowUp' || k === 'ArrowLeft') { fijar(indice - 1); ev.preventDefault(); }
        else if (k === 'Home') { fijar(0); ev.preventDefault(); }
        else if (k === 'End') { fijar(estaciones.length - 1); ev.preventDefault(); }
      };

      mando.addEventListener('pointerdown', alBajar);
      window.addEventListener('pointermove', alMover);
      window.addEventListener('pointerup', alSoltar);
      window.addEventListener('pointercancel', alSoltar);
      mando.addEventListener('keydown', alTecla);
      limpiadores.push(function () {
        mando.removeEventListener('pointerdown', alBajar);
        window.removeEventListener('pointermove', alMover);
        window.removeEventListener('pointerup', alSoltar);
        window.removeEventListener('pointercancel', alSoltar);
        mando.removeEventListener('keydown', alTecla);
      });

      function aplicar() {
        const n = estaciones.length - 1 || 1;
        const p = (indice / n) * 100;
        via.style.setProperty('--p', p.toFixed(2) + '%');
        mando.setAttribute('aria-valuenow', String(indice));
        const est = estaciones[indice];
        if (est) {
          mando.setAttribute('aria-valuetext',
            [est.anio, est.quien].filter(Boolean).join(' · '));
        }
        Array.prototype.forEach.call(lista.children, function (li, i) {
          li.dataset.on = i <= indice ? '1' : '0';
        });
        if (conclusion) conclusion.dataset.on = indice >= estaciones.length - 1 ? '1' : '0';
      }
      aplicar();
    }

    if (pu.correccionInterna) {
      panel.appendChild(crear('p', 'rt-correccion', pu.correccionInterna));
    }

    fuentes(panel, [{ slug: don.fuente, conf: don.confianza || pu.confianza }]);

    return {};
  }

  /* =======================================================================
     HOJA DE ESTILO DE LA ESCENA
     Vive dentro de `el`: se va con la escena al destruirla. Ni un hex.
     ======================================================================= */
  function hojaDeEstilo() {
    const s = document.createElement('style');
    s.textContent = `
.rt { display: grid; gap: var(--e-5); color: var(--tinta); container-type: inline-size; }
.rt *, .rt *::before, .rt *::after { box-sizing: border-box; }
.rt p { margin: 0; max-width: none; }
.rt ul, .rt ol { margin: 0; padding: 0; list-style: none; }
.rt h3, .rt h4 { margin: 0; }

/* --- aviso de entrada --- */
.rt-aviso {
  display: flex; flex-wrap: wrap; gap: var(--e-3); align-items: center;
  justify-content: space-between;
  padding: var(--e-3) var(--e-4);
  background: var(--lava-2);
  border: 1px solid var(--borde);
  border-left: 2px solid var(--acento);
  border-radius: var(--r-s);
}
.rt-aviso p { font-size: var(--t-s); line-height: 1.5; color: var(--tinta-suave); max-width: 64ch; }
.rt-aviso-btns { display: flex; gap: var(--e-2); flex-wrap: wrap; }
.rt-ir {
  display: inline-flex; align-items: center; gap: var(--e-1);
  font-family: var(--fuente-texto); font-size: var(--t-xs); font-weight: 600;
  letter-spacing: 0.04em;
  padding: var(--e-1) var(--e-3);
  color: var(--tinta); background: var(--lava-4);
  border: 1px solid var(--borde); border-radius: 999px; cursor: pointer;
  transition: background var(--dur-rapida) var(--curva),
              border-color var(--dur-rapida) var(--curva),
              transform var(--dur-rapida) var(--curva);
}
.rt-ir::after { content: '\\2192'; opacity: 0.6; }
.rt-ir:hover { background: var(--lava-5); border-color: var(--acento); }
.rt-ir:active { transform: translateY(1px); }

/* --- rejilla de paneles --- */
.rt-paneles { display: grid; gap: var(--e-5); grid-template-columns: minmax(0, 1fr); }
@media (min-width: 62rem) {
  .rt-paneles { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
  .rt-p[data-id="waffle"] { grid-column: 1 / -1; }
}
.rt-p {
  position: relative; min-width: 0;
  display: flex; flex-direction: column; gap: var(--e-4);
  padding: var(--e-5);
  background: var(--lava-1);
  border: 1px solid var(--borde); border-radius: var(--r-m);
  box-shadow: var(--sombra-s);
}
.rt-p::before {
  content: ''; position: absolute; left: var(--e-5); top: 0;
  width: 26px; height: 2px; background: var(--rt-isla); opacity: 0.9;
}
@media (max-width: 30rem) { .rt-p { padding: var(--e-4); } .rt-p::before { left: var(--e-4); } }
.rt-tit {
  font-family: var(--fuente-titulo); font-size: var(--t-l); font-weight: 600;
  line-height: 1.18; text-wrap: balance; hyphens: none;
}
.rt-sub { color: var(--tinta-tenue); }
.rt-metodo-cap { font-size: var(--t-s); line-height: 1.55; color: var(--tinta-suave); max-width: 66ch; }
.rt-pie-fuerte {
  font-family: var(--fuente-titulo); font-size: var(--t-m); line-height: 1.4;
  color: var(--tinta);
}
.rt-literal {
  font-family: var(--fuente-titulo); font-size: var(--t-s); line-height: 1.5;
  color: var(--acento-calido);
}

/* --- chips de procedencia --- */
.rt-fuentes { display: flex; flex-wrap: wrap; gap: var(--e-2); margin-top: auto; }
.rt-chip-f {
  display: inline-flex; align-items: center; gap: var(--e-1);
  font-size: var(--t-xs); color: var(--tinta-tenue);
  padding: 2px var(--e-2);
  background: var(--lava-2); border: 1px solid var(--borde); border-radius: var(--r-s);
}
.rt-punto { width: 6px; height: 6px; border-radius: 999px; background: var(--acento); flex: none; }
.rt-chip-f[data-conf="media"] .rt-punto { background: var(--acento-calido); }
.rt-chip-f[data-conf="propia"] .rt-punto { background: transparent; border: 1px dashed var(--alerta); }

/* --- waffle --- */
.rt-rejillas { display: grid; grid-template-columns: 1fr 1fr; gap: var(--e-4); }
.rt-rej-caja { margin: 0; display: flex; flex-direction: column; gap: var(--e-2); min-width: 0; }
.rt-rej-rotulo { color: var(--tinta-tenue); }
.rt-rej { display: grid; grid-template-columns: repeat(10, 1fr); gap: 2px; }
.rt-celda {
  aspect-ratio: 1; border-radius: 1px; background: var(--c, var(--lava-3));
  opacity: 0; transform: scale(0.5);
  transition: opacity 300ms var(--curva), transform 300ms var(--curva),
              box-shadow var(--dur-media) var(--curva);
  transition-delay: var(--d, 0ms);
}
.rt-celda[data-vacia="1"] { background: var(--lava-3); }
.rt-vis .rt-celda { opacity: 0.92; transform: none; }
.rt-vis .rt-celda[data-vacia="1"] { opacity: 1; }
.rt-vis .rt-celda[data-res="1"] {
  opacity: 1;
  box-shadow: 0 0 0 1px var(--tinta), 0 0 12px -3px var(--c);
  transition-delay: 820ms;
}
.rt-rej-pie { display: flex; align-items: baseline; gap: var(--e-2); font-size: var(--t-xs); color: var(--tinta-suave); line-height: 1.4; }
.rt-sw { width: 10px; height: 10px; border-radius: 2px; background: var(--c); flex: none; transform: translateY(1px); }
.rt-sw-anillo { box-shadow: 0 0 0 1px var(--tinta); }
.rt-leyenda { display: grid; gap: var(--e-1); }
.rt-leyenda li { display: grid; grid-template-columns: 10px 1fr auto; gap: var(--e-2); align-items: baseline; font-size: var(--t-s); color: var(--tinta-suave); }
.rt-leyenda li[data-res="1"] { color: var(--tinta); font-weight: 500; }
.rt-ley-val { color: var(--tinta); }
.rt-condados { display: flex; flex-wrap: wrap; gap: var(--e-2) var(--e-5); }
.rt-condados li { display: flex; gap: var(--e-2); align-items: baseline; font-size: var(--t-s); }
.rt-cond-g { color: var(--tinta-suave); }
.rt-cond-v { color: var(--tinta); font-weight: 600; }

/* --- aviso de metodo --- */
.rt-metodo {
  display: flex; flex-direction: column; gap: var(--e-3);
  padding: var(--e-4);
  background: var(--lava-2); border: 1px solid var(--borde); border-radius: var(--r-s);
}
.rt-metodo-tit { font-family: var(--fuente-titulo); font-size: var(--t-m); font-weight: 600; }
.rt-pares { display: grid; gap: var(--e-3); }
.rt-par { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--e-1); }
.rt-par-et { font-size: var(--t-xs); color: var(--tinta-suave); line-height: 1.35; }
.rt-par[data-res="1"] .rt-par-et { color: var(--tinta); font-weight: 600; }
.rt-par-pista { position: relative; height: 9px; background: var(--lava-3); border-radius: 999px; overflow: hidden; }
.rt-par-comb, .rt-par-sola {
  position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 999px;
  transition: width var(--dur-lenta) var(--curva); transition-delay: var(--d, 0ms);
}
.rt-par-comb { background: var(--c-d); }
.rt-par-sola { background: var(--c); }
.rt-vis .rt-par-comb { width: var(--w-comb); }
.rt-vis .rt-par-sola { width: var(--w-sola); }
.rt-par-vals { display: flex; gap: var(--e-3); font-size: var(--t-xs); }
.rt-v-sola { color: var(--tinta); font-weight: 600; }
.rt-v-comb { color: var(--tinta-tenue); }
.rt-metodo-2020 { display: flex; gap: var(--e-3); font-size: var(--t-xs); margin-top: calc(-1 * var(--e-1)); }
.rt-hisp { display: flex; flex-wrap: wrap; gap: var(--e-2) var(--e-3); align-items: baseline; font-size: var(--t-xs); }
.rt-hisp-et { color: var(--tinta-suave); }
.rt-hisp-v { color: var(--tinta); font-weight: 600; }
.rt-hisp-eeuu { color: var(--tinta-tenue); padding: 1px var(--e-2); border: 1px dashed var(--borde); border-radius: var(--r-s); }
.rt-metodo-lit {
  font-family: var(--fuente-titulo); font-size: var(--t-s); line-height: 1.5;
  color: var(--tinta-suave); padding-left: var(--e-3); border-left: 2px solid var(--borde);
}

/* --- lienzos --- */
.rt-lienzo { position: relative; width: 100%; }
.rt-lienzo-flechas { aspect-ratio: 16 / 7; min-height: 200px; }
.rt-lienzo-dial { aspect-ratio: 2 / 1.08; min-height: 180px; }

/* --- migracion --- */
.rt-pob { display: flex; flex-direction: column; gap: var(--e-1); }
.rt-pob-v { display: flex; align-items: baseline; gap: var(--e-2); }
.rt-serie-pob { display: flex; gap: var(--e-4); align-items: flex-end; }
.rt-serie-pob li { display: grid; gap: 2px; justify-items: start; }
.rt-sp-barra { display: block; width: 100%; min-width: 26px; height: 34px; background: var(--lava-4); border-top: 2px solid var(--rt-isla); }
.rt-sp-v { font-size: var(--t-xs); color: var(--tinta); font-weight: 600; }
.rt-sp-f { font-size: var(--t-xs); color: var(--tinta-suave); }
.rt-sp-t { color: var(--tinta-tenue); }
.rt-neto { display: flex; align-items: baseline; gap: var(--e-3); flex-wrap: wrap; }
.rt-neto-v { color: var(--acento-calido); }
.rt-neto-et { display: flex; flex-direction: column; }
.rt-cruce { display: flex; flex-direction: column; gap: var(--e-3); padding-top: var(--e-2); border-top: 1px solid var(--borde); }
.rt-cruce-barras { display: grid; gap: var(--e-2); }
.rt-cruce-fila { display: grid; grid-template-columns: 3.4em minmax(0, 1fr); gap: var(--e-2); align-items: center; }
.rt-cruce-anio { font-size: var(--t-xs); color: var(--tinta-suave); }
.rt-cruce-pista { position: relative; height: 24px; border-radius: var(--r-s); overflow: hidden; background: var(--lava-3); }
.rt-cruce-dentro, .rt-cruce-fuera {
  position: absolute; top: 0; bottom: 0; width: 0;
  transition: width var(--dur-lenta) var(--curva); transition-delay: var(--d, 0ms);
}
.rt-cruce-dentro { left: 0; background: var(--isla-molokai-d); }
.rt-cruce-fuera { right: 0; background: var(--isla-kahoolawe-d); }
.rt-vis .rt-cruce-dentro { width: var(--w); }
.rt-vis .rt-cruce-fuera { width: var(--w); }
.rt-cruce-mitad { position: absolute; left: 50%; top: -2px; bottom: -2px; width: 0; border-left: 1px dashed var(--tinta); opacity: 0.75; }
.rt-cruce-vd, .rt-cruce-vf { position: absolute; top: 50%; transform: translateY(-50%); font-size: var(--t-xs); color: var(--tinta); font-weight: 600; }
.rt-cruce-vd { left: var(--e-2); }
.rt-cruce-vf { right: var(--e-2); }
.rt-cruce-total { font-size: var(--t-s); color: var(--tinta); font-weight: 600; }
.rt-estados { display: flex; flex-wrap: wrap; gap: var(--e-1) var(--e-2); }
.rt-estados li { font-size: var(--t-xs); color: var(--tinta-suave); padding: 1px var(--e-2); background: var(--lava-2); border: 1px solid var(--borde); border-radius: 999px; }

/* --- turismo --- */
.rt-barras { display: grid; grid-template-columns: minmax(64px, 22%) minmax(0, 1fr) auto; gap: var(--e-2) var(--e-3); align-items: center; }
.rt-barra-et { font-size: var(--t-s); }
.rt-barra-pista { position: relative; height: 18px; background: var(--lava-3); border-radius: var(--r-s); }
.rt-barra-fill {
  position: absolute; left: 0; top: 0; bottom: 0; width: 0;
  background: var(--c); border-radius: var(--r-s);
  transition: width var(--dur-lenta) var(--curva); transition-delay: var(--d, 0ms);
}
.rt-vis .rt-barra-fill { width: var(--w); }
.rt-umbral { position: absolute; left: var(--u); top: -3px; bottom: -3px; width: 0; border-left: 1px dashed var(--tinta-suave); }
.rt-umbral-cab { position: relative; height: 2.4em; }
.rt-umbral-et { position: absolute; left: var(--u); bottom: 0; transform: translateX(-4px); display: flex; flex-direction: column; line-height: 1.25; border-left: 1px dashed var(--tinta-suave); padding-left: var(--e-2); }
.rt-umbral-et .dato { font-size: var(--t-xs); color: var(--tinta); font-weight: 600; }
.rt-barra-val { font-size: var(--t-s); color: var(--tinta); font-weight: 600; text-align: right; }
.rt-serie { margin: 0; display: flex; flex-direction: column; gap: var(--e-2); }
.rt-svg-serie { display: block; width: 100%; height: 64px; }
.rt-l1 { fill: none; stroke: var(--acento); stroke-width: 1.6; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.rt-l2 { fill: none; stroke: var(--tinta-tenue); stroke-width: 1.1; stroke-dasharray: 3 3; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.rt-l1-min { fill: var(--alerta); }
.rt-serie-pie { display: flex; gap: var(--e-3); font-size: var(--t-xs); color: var(--tinta-suave); }
.rt-serie-2 { color: var(--tinta-tenue); }
.rt-chip { display: flex; flex-direction: column; gap: var(--e-1); }
.rt-chip-v { display: flex; align-items: baseline; gap: var(--e-2); }
.rt-propio { display: flex; flex-direction: column; gap: var(--e-1); padding: var(--e-3); border: 1px dashed var(--borde); border-radius: var(--r-s); }
.rt-propio-t { font-size: var(--t-s); color: var(--tinta); }

/* --- militar --- */
.rt-agujas { display: grid; gap: var(--e-3); }
.rt-aguja { display: grid; gap: 2px; opacity: 0; transform: translateY(4px);
  transition: opacity var(--dur-media) var(--curva), transform var(--dur-media) var(--curva);
  transition-delay: var(--d, 0ms); }
.rt-vis .rt-aguja { opacity: 1; transform: none; }
.rt-aguja-cab { display: flex; align-items: baseline; gap: var(--e-2); flex-wrap: wrap; }
.rt-aguja-marca { width: 14px; height: 0; border-top: 2px solid var(--c); flex: none; transform: translateY(-3px); }
.rt-aguja[data-estilo="discontinua"] .rt-aguja-marca { border-top-style: dashed; }
.rt-aguja-v { color: var(--c); font-weight: 700; font-size: var(--t-m); }
.rt-aguja-et { color: var(--tinta); font-size: var(--t-s); font-weight: 600; }
.rt-tardio { opacity: 0; transition: opacity var(--dur-lenta) var(--curva); transition-delay: var(--d, 0ms); }
.rt-vis .rt-tardio { opacity: 1; }

/* --- puerto --- */
.rt-donut { margin: 0; display: grid; gap: var(--e-4); align-items: center; grid-template-columns: minmax(0, 1fr); }
@container (min-width: 30rem) { .rt-donut { grid-template-columns: 150px minmax(0, 1fr); } }
.rt-donut-caja { position: relative; width: 100%; max-width: 150px; margin-inline: auto; }
.rt-svg-donut { display: block; width: 100%; height: auto; }
.rt-arco {
  fill: none; stroke-width: 11; stroke-linecap: butt;
  stroke-dasharray: var(--len) var(--vuelta);
  stroke-dashoffset: var(--len);
  transition: stroke-dashoffset var(--dur-lenta) var(--curva);
  transition-delay: var(--d, 0ms);
}
.rt-vis .rt-arco { stroke-dashoffset: 0; }
.rt-arco-banda { stroke-width: 15; stroke-dasharray: 2 2.6; stroke-dashoffset: 0; opacity: 0;
  transition: opacity var(--dur-lenta) var(--curva); transition-delay: var(--d, 0ms); }
.rt-vis .rt-arco-banda { opacity: 0.85; }
.rt-donut-centro { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 2px; padding: 0 18%; }
.rt-donut-centro .cifra-grande { font-size: var(--t-xl); }
.rt-donut-et { font-size: var(--t-xs); color: var(--tinta-tenue); line-height: 1.25; }
.rt-donut-pie { display: flex; flex-direction: column; gap: var(--e-2); min-width: 0; }
.rt-donut-pie .cita { font-size: var(--t-m); padding-left: var(--e-3); max-width: none; }
.rt-ligado { font-size: var(--t-s); color: var(--acento-calido); }

.rt-hilo { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: var(--e-3); }
.rt-hilo-via { position: relative; }
.rt-hilo-cuerda { position: absolute; left: 50%; top: 6px; bottom: 6px; width: 0; border-left: 1px solid var(--borde); }
.rt-hilo-via::after {
  content: ''; position: absolute; left: 50%; top: 6px; height: var(--p, 0%); width: 0;
  border-left: 2px solid var(--acento);
  transition: height var(--dur-media) var(--curva);
}
.rt-hilo-mando {
  position: absolute; left: 50%; top: calc(6px + var(--p, 0%));
  width: 16px; height: 16px; margin-left: -8px; margin-top: -8px;
  border-radius: 999px; background: var(--lava-4);
  border: 1px solid var(--acento); box-shadow: var(--sombra-s);
  cursor: grab; touch-action: none;
  transition: top var(--dur-media) var(--curva), background var(--dur-rapida) var(--curva);
}
.rt-hilo-mando::before { content: ''; position: absolute; inset: 4px; border-radius: 999px; background: var(--acento); }
.rt-hilo-mando:hover { background: var(--lava-5); }
.rt-hilo-mando:active { cursor: grabbing; }
.rt-estaciones { display: grid; gap: var(--e-4); }
.rt-est {
  display: grid; gap: var(--e-2); cursor: pointer;
  opacity: 0.26; filter: saturate(0.4);
  transition: opacity var(--dur-media) var(--curva), filter var(--dur-media) var(--curva);
}
.rt-est[data-on="1"] { opacity: 1; filter: none; }
.rt-est-cab { display: flex; gap: var(--e-2); align-items: baseline; flex-wrap: wrap; }
.rt-est-anio { font-family: var(--fuente-titulo); font-size: var(--t-l); color: var(--rt-isla); }
.rt-est-quien { font-size: var(--t-xs); color: var(--tinta-suave); line-height: 1.35; }
.rt-est-lit { font-size: var(--t-m); max-width: none; }
.rt-est-par { font-size: var(--t-s); color: var(--tinta-suave); line-height: 1.55; }
.rt-est .rt-chip-f { justify-self: start; }
.rt-conclusion {
  font-family: var(--fuente-titulo); font-size: var(--t-m); line-height: 1.45;
  color: var(--tinta); padding: var(--e-3) var(--e-4);
  background: var(--lava-2); border: 1px solid var(--borde); border-left: 2px solid var(--acento-calido);
  border-radius: var(--r-s);
  opacity: 0; transform: translateY(4px);
  transition: opacity var(--dur-media) var(--curva), transform var(--dur-media) var(--curva);
}
.rt-conclusion[data-on="1"] { opacity: 1; transform: none; }
.rt-correccion { font-size: var(--t-xs); line-height: 1.5; color: var(--tinta-tenue); font-style: italic; }

/* --- tira de metodo --- */
.rt-tira {
  display: flex; flex-wrap: wrap; gap: var(--e-2) var(--e-4); align-items: baseline;
  padding-top: var(--e-3); border-top: 1px solid var(--borde);
}
.rt-tira-fecha { font-size: var(--t-xs); color: var(--tinta); font-weight: 600; letter-spacing: 0.04em; }
.rt-tira-nota { font-size: var(--t-xs); color: var(--tinta-tenue); line-height: 1.5; max-width: 72ch; }

/* --- estado final sin movimiento --- */
.rt-quieto *, .rt-quieto *::before, .rt-quieto *::after { transition: none !important; }

/* --- 375 px --- */
@media (max-width: 30rem) {
  .rt-rejillas { gap: var(--e-2); }
  .rt-rej { gap: 1px; }
  .rt-barras { grid-template-columns: minmax(52px, 28%) minmax(0, 1fr) auto; }
  .rt-serie-pob { gap: var(--e-3); }
  .rt-donut-centro { padding: 0 14%; }
  .rt-hilo { grid-template-columns: 18px minmax(0, 1fr); }
}
`;
    return s;
  }
}

/* ===========================================================================
   NOTAS DE OMISION  ·  datos que NO se dibujan, y por que
   ---------------------------------------------------------------------------
   Regla aplicada: si un numero no tiene rotulo en INGLES dentro de `datos`,
   no se pinta. Inventar el rotulo seria escribir texto en la escena.

   - migracion.porDia: solo `neto.etiqueta` y las dos `flechas[].etiqueta`
     estan en ingles. natural, nacimientos, defunciones y migracionTotal no
     tienen rotulo, asi que no se dibujan. Van en el pie, dentro de la
     etiqueta de la cifra 'dbedt-daily-est-2025', que los nombra todos.
   - migracion.edad (mediana y 65+, estado y EE.UU., cuatro condados):
     ninguna clave trae rotulo en ingles y no hay una cifra equivalente en
     datos.cifras. Queda fuera. Si se quiere, hace falta anadir rotulos al
     modulo de contenido.
   - turismo: mUsd, gastoTotalMUsd, empleos e impuestosMUsd no tienen unidad
     en ingles ('million', '$') en ninguna parte de escenaDatos. Solo se
     dibujan los porcentajes, que es lo que el panel compara.
   - turismo.notaDenominador: es media nota publicable y media instruccion al
     autor ("Print the percentage with its source and never mix the two"), asi
     que no se imprime; si se imprime su fuente como chip.
   - No se imprimen, por ser instrucciones a quien dibuja y no texto de
     pantalla: notaPaneles, migracion.aviso, migracion.notaArchivo,
     diaspora.notaEstados, los bloques `animacion` y `interaccion`.
   =========================================================================== */
