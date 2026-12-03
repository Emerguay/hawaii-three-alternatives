/* ===========================================================================
   js/escenas/esc-lahui.js  ·  SECCION 2, lahui  ·  escena 'cronologia'
   ---------------------------------------------------------------------------
   QUE DIBUJA, en orden de lectura:
     1. formato      , los nueve formatos admitidos como columna numerada,
                        con el primero (Story map) encendido.
     2. fichas       , las 21 fichas del profesor en gris; al entrar en vista
                        se encienden las tres que no son estados soberanos.
     3. cronologia   , cinco documentos como tarjetas sobre una espina. Cada
                        tarjeta lleva el literal, el sello (donde esta escrita
                        la frase) y la procedencia.
          · nodo 'anexion'   -> dentro va el grafico de las dos votaciones de
                                1898 y la columna VACIA del voto que no hubo.
          · nodo 'estadidad' -> el hueco explicito de lo no verificado.
          · nodo 'disculpa'  -> la frase de la soberania se desplaza del cuerpo
                                del documento al margen, bajo el rotulo del
                                considerando que no obliga.
     4. tiraMetodo   , el pie de metodo.

   TRES REGLAS QUE ESTE ARCHIVO CUMPLE SIN EXCEPCION
   1. Ni una frase escrita aqui dentro. TODO el texto visible sale de
      `datos.escenaDatos`. Lo unico que este archivo pone en pantalla por su
      cuenta son cifras calculadas a partir de cifras de `datos` (porcentajes)
      y signos de puntuacion.
   2. Ni un color literal. Todo color se lee con ctx.token / token y se deriva
      con mezcla / alfa de js/lib/color.js.
   3. Con ctx.reducido en true se pinta el ESTADO FINAL y no se abre ningun
      bucle de animacion. Ni un movimiento.
   =========================================================================== */

import { token, alfa, mezcla } from '../lib/color.js';
import { prepararCanvas, texto } from '../lib/dibujo.js';
import { interpolar, facil } from '../lib/animacion.js';

export const meta = { id: 'lahui', necesita: ['canvas'] };

/* Cada montaje recibe un id propio para que el <style> que inyecta no pueda
   alcanzar nada fuera de su propio arbol. */
let contadorMontajes = 0;

/* ===========================================================================
   MONTAR
   =========================================================================== */

export function montar(el, datos, ctx) {
  const d = (datos && datos.escenaDatos) || null;
  const reducido = !!(ctx && ctx.reducido);
  const idRaiz = 'esc-lahui-' + (++contadorMontajes);

  /* --- utilidades locales -------------------------------------------------- */

  const limpiezas = [];
  const temporizadores = [];
  const observadores = [];
  /* Lo que solo se puede medir cuando el arbol ya esta en el documento: se
     encola aqui durante la construccion y se corre al final de montar. */
  const tareasPostMontaje = [];

  const T = (nombre) => {
    if (ctx && typeof ctx.token === 'function') return ctx.token(nombre);
    return token(nombre);
  };

  const anuncia = (t) => {
    if (t && ctx && typeof ctx.anuncia === 'function') ctx.anuncia(t);
  };

  const msToken = (nombre, porDefecto) => {
    const v = parseFloat(String(T(nombre)));
    return Number.isFinite(v) && v > 0 ? v : porDefecto;
  };

  const espera = (fn, ms) => {
    const h = setTimeout(fn, ms);
    temporizadores.push(h);
    return h;
  };

  /* Revelado al entrar en vista. Sin IntersectionObserver (o con reducido)
     se dispara de inmediato: el contenido nunca depende de la animacion. */
  const alEntrar = (nodo, fn, umbral) => {
    if (reducido || typeof IntersectionObserver !== 'function') { fn(); return; }
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) { io.disconnect(); fn(); return; }
      }
    }, { threshold: umbral == null ? 0.3 : umbral });
    io.observe(nodo);
    observadores.push(io);
  };

  /* Bucle de animacion. Siempre a traves de ctx.raf; nunca requestAnimationFrame
     ni setInterval. Devuelve un cancelador idempotente. */
  const ahora = () => (typeof performance !== 'undefined' && performance.now
    ? performance.now() : Date.now());

  const bucle = (fn) => {
    if (reducido) { fn(Infinity); return () => {}; }
    const t0 = ahora();
    let vivo = true;
    let quitar = null;
    const parar = () => {
      if (!vivo) return;
      vivo = false;
      if (typeof quitar === 'function') { try { quitar(); } catch (_) {} }
      const i = limpiezas.indexOf(parar);
      if (i >= 0) limpiezas.splice(i, 1);
    };
    const paso = () => {
      if (!vivo) return;
      if (fn(ahora() - t0) === false) parar();
    };
    if (ctx && typeof ctx.raf === 'function') {
      quitar = ctx.raf(paso);
    } else {
      /* Sin ctx.raf no hay motor: se pinta el estado final y se queda quieto. */
      fn(Infinity);
      return () => {};
    }
    limpiezas.push(parar);
    return parar;
  };

  const crear = (etiqueta, clase, contenido) => {
    const n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (contenido != null && contenido !== '') n.textContent = String(contenido);
    return n;
  };

  const anade = (padre, etiqueta, clase, contenido) => {
    if (contenido === '' || contenido == null) {
      if (contenido == null) return null;
    }
    const n = crear(etiqueta, clase, contenido);
    padre.appendChild(n);
    return n;
  };

  /* Cifras. Son calculo nuestro sobre cifras del dossier, nunca dato nuevo. */
  /* Un porcentaje redondo no lleva decimal: "100%", no "100,0%". */
  const pct = (n) => {
    const v = Math.round(n * 1000) / 10;
    return (Number.isInteger(v) ? String(v) : v.toFixed(1)) + '%';
  };
  const num = (n) => Number(n).toLocaleString('en-US');

  /* --- raiz ---------------------------------------------------------------- */

  el.textContent = '';
  const raiz = crear('div', 'lahui');
  raiz.id = idRaiz;
  raiz.appendChild(hojaDeEstilo(idRaiz));
  el.appendChild(raiz);

  if (!d) {
    /* Sin escenaDatos no hay nada que decir, y esta escena no inventa texto. */
    return { destruir() { el.textContent = ''; } };
  }

  const SELLO = {};
  for (const s of (d.cronologia && d.cronologia.sellos) || []) SELLO[s.id] = s;

  /* Marca de sello: forma distinta por tipo, no solo color (daltonismo). */
  const marcaSello = (selloId) => {
    const n = crear('span', 'sello sello--' + (selloId || 'registro'));
    n.setAttribute('aria-hidden', 'true');
    return n;
  };

  const lineaSello = (selloId, donde, clase) => {
    const p = crear('p', 'donde' + (clase ? ' ' + clase : ''));
    p.appendChild(marcaSello(selloId));
    const s = SELLO[selloId];
    if (s && s.etiqueta) p.appendChild(crear('b', 'donde-sello', s.etiqueta));
    if (donde) p.appendChild(crear('span', 'donde-txt', donde));
    return p;
  };

  /* Procedencia: la clave de la fuente en texto y la confianza como tres
     muescas. La palabra que explica las muescas la da tiraMetodo.nota. */
  const procedencia = (fuente, confianza) => {
    if (!fuente && !confianza) return null;
    const p = crear('p', 'proc');
    if (fuente) p.appendChild(crear('span', 'proc-fuente', fuente));
    if (confianza) {
      const pip = crear('span', 'proc-pip proc-pip--' + confianza);
      pip.setAttribute('role', 'img');
      pip.setAttribute('aria-label', confianza);
      for (let i = 0; i < 3; i++) pip.appendChild(crear('i', null, ''));
      p.appendChild(pip);
    }
    return p;
  };

  /* =========================================================================
     PANEL 1, formato
     ========================================================================= */

  if (d.formato) {
    const f = d.formato;
    const sec = crear('section', 'panel panel--formato');
    if (f.titulo) {
      const h = crear('h3', 'rotulo', f.titulo);
      h.id = idRaiz + '-t-formato';
      sec.appendChild(h);
      sec.setAttribute('aria-labelledby', h.id);
    }

    const cuerpo = crear('div', 'formato-cuerpo');

    const ol = crear('ol', 'formatos');
    (f.formatosAdmitidos || []).forEach((nombre, i) => {
      const li = crear('li', 'fmt' + (nombre === f.primero ? ' es-primero' : ''));
      li.appendChild(crear('span', 'fmt-n', String(i + 1).padStart(2, '0')));
      li.appendChild(crear('span', 'fmt-nombre', nombre));
      ol.appendChild(li);
    });
    cuerpo.appendChild(ol);

    const notas = crear('div', 'formato-notas');
    if (f.ejemploDelProfesor) {
      const bq = crear('p', 'formato-ejemplo', f.ejemploDelProfesor);
      notas.appendChild(bq);
    }
    anade(notas, 'p', 'nota', f.notaEjemplo);
    anade(notas, 'p', 'formato-arg', f.nuestroArgumento);
    const pr = procedencia(f.fuente, f.confianza);
    if (pr) notas.appendChild(pr);
    cuerpo.appendChild(notas);

    sec.appendChild(cuerpo);
    raiz.appendChild(sec);
  }

  /* =========================================================================
     PANEL 2, las 21 fichas
     ========================================================================= */

  if (d.fichas) {
    const fi = d.fichas;
    const sec = crear('section', 'panel panel--fichas');
    if (fi.titulo) {
      const h = crear('h3', 'rotulo', fi.titulo);
      h.id = idRaiz + '-t-fichas';
      sec.appendChild(h);
      sec.setAttribute('aria-labelledby', h.id);
    }

    const encendidas = new Set(fi.encendidas || []);
    const rejilla = crear('ul', 'rejilla');
    const aEncender = [];
    (fi.lista || []).forEach((nombre) => {
      const li = crear('li', 'ficha');
      li.appendChild(crear('span', 'ficha-nombre', nombre));
      if (encendidas.has(nombre)) {
        li.classList.add('es-marcada');
        aEncender.push(li);
      }
      rejilla.appendChild(li);
    });
    sec.appendChild(rejilla);

    const pie = fi.pieEncendidas ? crear('p', 'fichas-pie revelable', fi.pieEncendidas) : null;
    if (pie) sec.appendChild(pie);

    /* La unica animacion del panel: las tres se encienden una tras otra y
       entonces aparece la frase que dice que ninguna es un estado soberano.
       Es el argumento, no un adorno. */
    const paso = Math.round(msToken('--dur-media', 320) * 0.55);
    alEntrar(rejilla, () => {
      aEncender.forEach((li, i) => {
        if (reducido) { li.classList.add('es-on'); return; }
        li.style.transitionDelay = (i * paso) + 'ms';
        espera(() => li.classList.add('es-on'), 40 + i * paso);
      });
      if (pie) {
        if (reducido) pie.classList.add('es-visible');
        else espera(() => pie.classList.add('es-visible'), 120 + aEncender.length * paso);
      }
    }, 0.25);

    anade(sec, 'p', 'nota', fi.notaOrtografia);

    const dl = fi.dobleLectura;
    if (dl) {
      const doble = crear('div', 'doble');
      [dl.aFavor, dl.enContra].forEach((t, i) => {
        if (!t) return;
        const c = crear('div', 'lectura');
        c.appendChild(crear('span', 'lectura-n', String(i + 1).padStart(2, '0')));
        c.appendChild(crear('p', null, t));
        doble.appendChild(c);
      });
      sec.appendChild(doble);

      if (dl.sugerenciaDeLaLamina) {
        const sug = crear('p', 'sugerencia');
        sug.appendChild(crear('b', 'sugerencia-cita', dl.sugerenciaDeLaLamina));
        if (dl.notaSugerencia) sug.appendChild(crear('span', null, dl.notaSugerencia));
        sec.appendChild(sug);
      }
      anade(sec, 'p', 'postura', dl.nuestraPostura);
    }

    const pr = procedencia(fi.fuente, fi.confianza);
    if (pr) sec.appendChild(pr);

    raiz.appendChild(sec);
  }

  /* =========================================================================
     PANEL 3, la cronologia
     ========================================================================= */

  let espinaRelleno = null;

  if (d.cronologia) {
    const cr = d.cronologia;
    const sec = crear('section', 'panel panel--cron');
    if (cr.titulo) {
      const h = crear('h3', 'rotulo rotulo--ancho', cr.titulo);
      h.id = idRaiz + '-t-cron';
      sec.appendChild(h);
      sec.setAttribute('aria-labelledby', h.id);
    }

    /* Leyenda de los cuatro sellos. */
    if ((cr.sellos || []).length) {
      const leyenda = crear('ul', 'leyenda');
      for (const s of cr.sellos) {
        const li = crear('li', 'leyenda-it');
        li.appendChild(marcaSello(s.id));
        const txt = crear('span', 'leyenda-txt');
        if (s.etiqueta) txt.appendChild(crear('b', null, s.etiqueta));
        if (s.nota) txt.appendChild(crear('span', 'leyenda-nota', s.nota));
        li.appendChild(txt);
        leyenda.appendChild(li);
      }
      sec.appendChild(leyenda);
    }

    const pista = crear('div', 'pista');
    const espina = crear('div', 'espina');
    espina.setAttribute('aria-hidden', 'true');
    espinaRelleno = crear('i', 'espina-luz');
    espina.appendChild(espinaRelleno);
    pista.appendChild(espina);

    const ol = crear('ol', 'nodos');

    for (const nodo of cr.nodos || []) {
      ol.appendChild(tarjetaNodo(nodo));
    }

    pista.appendChild(ol);
    sec.appendChild(pista);
    raiz.appendChild(sec);

    /* La espina se llena con el avance de lectura de la seccion: es el mapa de
       cuanto de la cadena documental lleva leido. Con reducido, llena. */
    if (espinaRelleno) {
      if (reducido || !ctx || typeof ctx.alProgreso !== 'function') {
        espinaRelleno.style.transform = 'scaleY(1)';
      } else {
        ctx.alProgreso((p) => {
          // destruir() pone espinaRelleno a null, y el aviso de progreso puede
          // llegar despues de salir de la seccion.
          if (!espinaRelleno) return;
          const q = Math.max(0, Math.min(1, ((Number(p) || 0) - 0.3) / 0.62));
          espinaRelleno.style.transform = 'scaleY(' + q.toFixed(4) + ')';
        });
      }
    }
  }

  /* --- una tarjeta de la cadena -------------------------------------------- */

  function tarjetaNodo(nodo) {
    const li = crear('li', 'nodo nodo--' + (nodo.id || 'x'));

    const cab = crear('div', 'nodo-cab');
    anade(cab, 'span', 'nodo-fecha', nodo.fecha);
    anade(cab, 'h4', 'nodo-tit', nodo.titulo);
    li.appendChild(cab);

    /* El literal, que es el centro de la tarjeta. */
    if (nodo.literal) {
      const bq = crear('blockquote', 'literal' + (nodo.id === 'disculpa' ? ' literal--grande' : ''));
      bq.appendChild(crear('p', null, nodo.literal));
      if (nodo.atribucionLiteral) bq.appendChild(crear('cite', null, nodo.atribucionLiteral));
      li.appendChild(bq);
    }

    if (nodo.donde || nodo.sello) li.appendChild(lineaSello(nodo.sello, nodo.donde));
    anade(li, 'p', 'nota', nodo.notaLiteral);

    /* Segunda cita del mismo documento, con su propio sello. */
    if (nodo.segundaCita) {
      const sc = crear('div', 'segunda');
      sc.appendChild(crear('p', 'segunda-cita', nodo.segundaCita.literal));
      sc.appendChild(lineaSello(nodo.segundaCita.sello, nodo.segundaCita.donde, 'donde--min'));
      li.appendChild(sc);
    }

    anade(li, 'p', 'apoyo', nodo.apoyo);

    /* Hechos: el registro institucional, en letra de acta. */
    if ((nodo.hechos || []).length) {
      const ul = crear('ul', 'hechos');
      for (const h of nodo.hechos) ul.appendChild(crear('li', null, h));
      li.appendChild(ul);
    }
    if (nodo.instrumento) {
      const ins = crear('p', 'instrumento', nodo.instrumento);
      li.appendChild(ins);
    }

    /* El grafico de 1898 vive DENTRO del nodo de la anexion: la animacion es
       el argumento de ese nodo, no un panel aparte. */
    if (nodo.id === 'anexion' && d.votacion1898) {
      li.appendChild(bloqueVotacion(d.votacion1898));
    }

    /* El hueco de 1959, dibujado como hueco. */
    if (nodo.hueco) li.appendChild(bloqueHueco(nodo.hueco));

    /* La frase que se va al margen. */
    if (nodo.citaDesplazada) {
      li.classList.add('nodo--viaje');
      prepararViaje(li, nodo.citaDesplazada);
    }

    if (nodo.descargo) {
      const dv = crear('div', 'descargo');
      dv.appendChild(crear('p', 'descargo-cita', nodo.descargo.literal));
      dv.appendChild(lineaSello(nodo.descargo.sello, nodo.descargo.donde, 'donde--min'));
      li.appendChild(dv);
    }

    if (nodo.sentencia) li.appendChild(bloqueSentencia(nodo.sentencia));

    if (nodo.historiaLegislativa) {
      const hl = crear('div', 'historia');
      hl.appendChild(crear('p', 'historia-txt', nodo.historiaLegislativa));
      anade(hl, 'p', 'nota', nodo.notaHistoria);
      li.appendChild(hl);
    }

    const pr = procedencia(nodo.fuente, nodo.confianza);
    if (pr) li.appendChild(pr);

    return li;
  }

  /* --- el hueco de lo no verificado ---------------------------------------- */

  function bloqueHueco(hueco) {
    const box = crear('div', 'hueco');
    box.appendChild(marcaSello('hueco'));
    anade(box, 'p', 'hueco-tit', hueco.titulo);
    if ((hueco.puntos || []).length) {
      const ul = crear('ul', 'hueco-lista');
      for (const p of hueco.puntos) ul.appendChild(crear('li', null, p));
      box.appendChild(ul);
    }
    anade(box, 'p', 'hueco-regla', hueco.regla);
    return box;
  }

  /* --- la sentencia que vacia el considerando ------------------------------ */

  function bloqueSentencia(s) {
    const box = crear('aside', 'sentencia');
    const cab = crear('p', 'sentencia-cab');
    if (s.caso) cab.appendChild(crear('b', null, s.caso));
    if (s.fecha) cab.appendChild(crear('span', null, s.fecha));
    box.appendChild(cab);

    if (s.literal) {
      const q = crear('p', 'sentencia-cita', s.literal);
      box.appendChild(q);
    }
    if (s.sobre) anade(box, 'p', 'sentencia-sobre', s.sobre);

    const meta2 = crear('p', 'sentencia-meta');
    [s.ponente, s.fallo].forEach((t) => { if (t) meta2.appendChild(crear('span', null, t)); });
    if (meta2.childNodes.length) box.appendChild(meta2);

    anade(box, 'p', 'nota', s.matiz);
    const pr = procedencia(s.fuente, s.confianza);
    if (pr) box.appendChild(pr);
    return box;
  }

  /* =========================================================================
     LA FRASE QUE SE VA AL MARGEN  (nodo 'disculpa')
     -------------------------------------------------------------------------
     Tres piezas con la MISMA anchura y la MISMA altura:
       .viaje-salida  hueco que la frase deja en el cuerpo del documento
       .viaje-dest    casilla de llegada en el margen, bajo el rotulo del sello
       .viaje-cita    la frase, en posicion absoluta, que va de una a otra
     Mas un hilo SVG que queda uniendo el hueco con el margen.
     ========================================================================= */

  function prepararViaje(nodoEl, cd) {
    const zona = crear('div', 'viaje');

    const cuerpo = crear('div', 'viaje-cuerpo');
    const salida = crear('div', 'viaje-salida');
    salida.setAttribute('aria-hidden', 'true');
    cuerpo.appendChild(salida);
    zona.appendChild(cuerpo);

    const margen = crear('div', 'viaje-margen');
    const selloId = cd.sello || 'considerando';
    const s = SELLO[selloId];
    const rot = crear('p', 'viaje-rotulo');
    rot.appendChild(marcaSello(selloId));
    if (s && s.etiqueta) rot.appendChild(crear('b', null, s.etiqueta));
    margen.appendChild(rot);
    const dest = crear('div', 'viaje-dest');
    dest.setAttribute('aria-hidden', 'true');
    margen.appendChild(dest);
    if (cd.donde) margen.appendChild(crear('p', 'viaje-donde', cd.donde));
    zona.appendChild(margen);

    /* La frase. Es el unico texto real de las tres piezas, asi que es la que
       lee el lector de pantalla; las otras dos van aria-hidden. */
    const cita = crear('div', 'viaje-cita');
    cita.appendChild(crear('p', null, cd.literal));
    zona.appendChild(cita);

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'hilo');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const camino = document.createElementNS(svgNS, 'path');
    camino.setAttribute('class', 'hilo-p');
    svg.appendChild(camino);
    zona.appendChild(svg);

    anade(zona, 'p', 'viaje-nota', cd.nota);
    nodoEl.appendChild(zona);

    let llegado = reducido;
    let cancelar = null;

    const rect = (n) => {
      const a = n.getBoundingClientRect();
      const b = zona.getBoundingClientRect();
      return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
    };

    const dibujarHilo = (rs, rd) => {
      const w = Math.max(1, Math.round(zona.getBoundingClientRect().width));
      const h = Math.max(1, Math.round(zona.getBoundingClientRect().height));
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      const haciaLado = rd.x > rs.x + rs.w * 0.5;
      let x1, y1, x2, y2, cx1, cy1, cx2, cy2;
      if (haciaLado) {
        x1 = rs.x + rs.w; y1 = rs.y + rs.h * 0.5;
        x2 = rd.x;        y2 = rd.y + rd.h * 0.5;
        const dx = Math.max(18, (x2 - x1) * 0.55);
        cx1 = x1 + dx; cy1 = y1; cx2 = x2 - dx; cy2 = y2;
      } else {
        x1 = rs.x + rs.w * 0.5; y1 = rs.y + rs.h;
        x2 = rd.x + rd.w * 0.5; y2 = rd.y;
        const dy = Math.max(14, (y2 - y1) * 0.5);
        cx1 = x1; cy1 = y1 + dy; cx2 = x2; cy2 = y2 - dy;
      }
      camino.setAttribute('d',
        'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' C ' + cx1.toFixed(1) + ' ' + cy1.toFixed(1) +
        ' ' + cx2.toFixed(1) + ' ' + cy2.toFixed(1) +
        ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1));
    };

    let rs = null, rd = null;

    const medir = () => {
      /* Se sueltan las alturas ANTES de medir. Si no, la casilla que se fijo
         con la tipografia de reserva deja la zona alta para siempre: el
         ResizeObserver ya no se dispara y el hueco se queda mas grande que la
         frase. Pasa de verdad, se vio en pantalla. */
      salida.style.minHeight = '';
      dest.style.minHeight = '';
      const anchoDest = dest.getBoundingClientRect().width;
      if (!anchoDest) return;
      cita.style.width = anchoDest + 'px';
      const alto = cita.offsetHeight;
      if (!alto) return;
      salida.style.minHeight = alto + 'px';
      dest.style.minHeight = alto + 'px';
      rs = rect(salida);
      rd = rect(dest);
      const r = llegado ? rd : rs;
      cita.style.transform = 'translate3d(' + r.x.toFixed(1) + 'px,' + r.y.toFixed(1) + 'px,0)';
      cita.classList.add('es-situada');
      dibujarHilo(rs, rd);
      if (llegado) zona.classList.add('es-llegada');
    };

    /* Primera medida cuando el arbol ya cuelga del documento: aqui dentro
       todavia esta suelto y getBoundingClientRect devolveria ceros. */
    tareasPostMontaje.push(medir);

    /* Y re-medir con el ancho: la casilla del margen cambia de sitio a 375 px.
       El ResizeObserver es ademas la red de seguridad si el nucleo inserta
       `el` en el documento despues de montar. */
    if (typeof ResizeObserver === 'function') {
      let pedido = false;
      const ro = new ResizeObserver(() => {
        if (pedido) return;
        pedido = true;
        bucle(() => { pedido = false; medir(); return false; });
      });
      ro.observe(zona);
      observadores.push(ro);
    }

    if (!reducido) {
      alEntrar(zona, () => {
        if (!rs || !rd) medir();
        if (!rs || !rd) return;
        cancelar = interpolar(
          { x: rs.x, y: rs.y }, { x: rd.x, y: rd.y },
          Math.round(msToken('--dur-lenta', 720) * 1.6),
          (v) => {
            cita.style.transform = 'translate3d(' + v.x.toFixed(1) + 'px,' + v.y.toFixed(1) + 'px,0)';
          },
          {
            facil: facil.suave,
            retardo: 160,
            alFinal() {
              llegado = true;
              zona.classList.add('es-llegada');
              anuncia(cd.nota || '');
            }
          }
        );
        limpiezas.push(() => { if (cancelar) cancelar(); });
      }, 0.35);
    }
  }

  /* =========================================================================
     LAS DOS VOTACIONES DE 1898, Y LA QUE NO HUBO
     -------------------------------------------------------------------------
     Cada columna es LOS VOTOS EMITIDOS. El tramo macizo son los votos a favor;
     el hueco translucido de arriba son los contrarios. La linea de los dos
     tercios cruza las tres columnas. Las dos reales la alcanzan: el Senado se
     posa exactamente encima (42 de 63 son dos tercios justos). La tercera
     columna esta VACIA, con el trazo discontinuo del dato ausente, a la altura
     que habria tenido que alcanzar. Eso es lo que no paso.
     ========================================================================= */

  function bloqueVotacion(v) {
    const fig = crear('figure', 'voto');
    anade(fig, 'figcaption', 'voto-tit', v.titulo);
    anade(fig, 'p', 'instrumento', v.instrumento);

    const barras = (v.barras || []).filter((b) => b && b.total);
    const frac = (v.umbral && Number(v.umbral.fraccion)) || 0;

    const lienzoEl = crear('div', 'voto-lienzo');
    fig.appendChild(lienzoEl);

    /* Leyenda: ata la linea discontinua y la columna vacia a sus frases. */
    const ley = crear('ul', 'voto-leyenda');
    if (v.umbral && v.umbral.etiqueta) {
      const li = crear('li', null);
      const m = crear('span', 'muestra muestra--linea');
      m.setAttribute('aria-hidden', 'true');
      li.appendChild(m);
      li.appendChild(crear('span', null, v.umbral.etiqueta + (frac ? ' · ' + pct(frac) : '')));
      ley.appendChild(li);
    }
    if (v.pie) {
      const li = crear('li', null);
      const m = crear('span', 'muestra muestra--caja');
      m.setAttribute('aria-hidden', 'true');
      li.appendChild(m);
      li.appendChild(crear('b', null, v.pie));
      ley.appendChild(li);
    }
    if (ley.childNodes.length) fig.appendChild(ley);

    anade(fig, 'p', 'nota', v.umbral && v.umbral.regla);
    const pr = procedencia(v.fuente, v.confianza);
    if (pr) fig.appendChild(pr);

    /* Equivalente en texto del grafico: todo dato que cuenta algo existe
       tambien en palabras. */
    const alt = crear('div', 'solo-lectores');
    if (v.titulo) alt.appendChild(crear('p', null, v.titulo));
    const altUl = crear('ul', null);
    for (const b of barras) {
      const t = [b.camara, b.fecha].filter(Boolean).join(', ') + ': ' +
        num(b.si) + ' / ' + num(b.total) + ', ' + pct(b.si / b.total);
      altUl.appendChild(crear('li', null, t));
    }
    if (altUl.childNodes.length) alt.appendChild(altUl);
    if (v.umbral && v.umbral.etiqueta && frac) {
      alt.appendChild(crear('p', null, v.umbral.etiqueta + ': ' + pct(frac)));
    }
    if (v.pie) alt.appendChild(crear('p', null, v.pie));
    fig.appendChild(alt);

    /* --- el lienzo -------------------------------------------------------- */

    const fase = {
      base: reducido ? 1 : 0,
      umbral: reducido ? 1 : 0,
      fantasma: reducido ? 1 : 0,
      barra: barras.map(() => (reducido ? 1 : 0))
    };

    let lienzo = null;

    const pintar = () => {
      if (!lienzo) return;
      const w = lienzo.w, h = lienzo.h;
      /* Mientras el contenedor esta suelto o plegado, prepararCanvas da 1x1:
         no se pinta un grafico de 1 pixel, se espera al ResizeObserver. */
      if (w < 80 || h < 80) return;
      const c2 = lienzo.ctx;
      lienzo.limpiar();

      const estrecho = w < 520;
      const peq = estrecho ? 9.5 : 11;
      const med = estrecho ? 12 : 14;
      const padIzq = estrecho ? 36 : 46;
      const padDer = 14;
      const padArr = 26;
      const padAba = estrecho ? 52 : 50;

      const plotW = Math.max(40, w - padIzq - padDer);
      const yTop = padArr;
      const yBase = Math.max(yTop + 30, h - padAba);
      const alto = yBase - yTop;
      const ranuras = barras.length + 1;        /* +1: la que no hubo */
      const ranura = plotW / ranuras;
      const anchoCol = Math.min(estrecho ? 54 : 78, ranura * 0.56);
      const yDe = (f) => yBase - Math.max(0, Math.min(1, f)) * alto;
      const cx = (i) => padIzq + ranura * (i + 0.5);

      const tinta = T('--tinta');
      const tintaSuave = T('--tinta-suave');
      const tintaTenue = T('--tinta-tenue');
      const borde = T('--borde');
      const lava = T('--lava-0');
      const gris = T('--isla-kahoolawe');

      /* 1. base y escala vertical */
      c2.save();
      c2.globalAlpha = fase.base;
      c2.strokeStyle = borde;
      c2.lineWidth = 1;
      c2.beginPath();
      c2.moveTo(padIzq - 6, yBase + 0.5);
      c2.lineTo(w - padDer, yBase + 0.5);
      c2.stroke();
      texto(c2, pct(1), padIzq - 10, yDe(1), { tam: peq, color: tintaTenue, alinear: 'right', base: 'middle' });
      texto(c2, '0', padIzq - 10, yBase, { tam: peq, color: tintaTenue, alinear: 'right', base: 'middle' });
      c2.restore();

      /* 2. las columnas: votos emitidos en translucido, votos a favor macizos */
      barras.forEach((b, i) => {
        const col = T(b.color || '--acento');
        const x = cx(i) - anchoCol / 2;
        const p = fase.barra[i] || 0;
        const fSi = b.si / b.total;

        /* votos emitidos */
        c2.save();
        c2.globalAlpha = fase.base;
        c2.fillStyle = alfa(col, 0.14);
        c2.fillRect(x, yDe(1), anchoCol, yBase - yDe(1));
        c2.strokeStyle = alfa(col, 0.4);
        c2.lineWidth = 1;
        c2.strokeRect(x + 0.5, yDe(1) + 0.5, anchoCol - 1, yBase - yDe(1) - 1);
        c2.restore();

        /* votos a favor */
        if (p > 0.001) {
          const yArr = yDe(fSi * p);
          const g = c2.createLinearGradient(0, yArr, 0, yBase);
          g.addColorStop(0, col);
          g.addColorStop(1, mezcla(col, '--lava-0', 0.42));
          c2.save();
          c2.fillStyle = g;
          c2.fillRect(x, yArr, anchoCol, yBase - yArr);
          c2.restore();
        }
      });

      /* 3. la linea de los dos tercios: entra barriendo y se queda */
      if (frac > 0 && fase.umbral > 0.001) {
        const yU = yDe(frac);
        c2.save();
        c2.beginPath();
        c2.rect(padIzq - 8, 0, (plotW + 8) * fase.umbral, h);
        c2.clip();
        c2.strokeStyle = tintaSuave;
        c2.lineWidth = 1.25;
        c2.setLineDash([6, 5]);
        c2.beginPath();
        c2.moveTo(padIzq - 6, yU + 0.5);
        c2.lineTo(w - padDer, yU + 0.5);
        c2.stroke();
        c2.setLineDash([]);
        texto(c2, pct(frac), padIzq - 10, yU, { tam: peq, peso: 600, color: tinta, alinear: 'right', base: 'middle' });
        c2.restore();
      }

      /* 4. la columna que no existio */
      if (frac > 0 && fase.fantasma > 0.001) {
        const x = cx(barras.length) - anchoCol / 2;
        const yU = yDe(frac);
        const yArr = yBase - (yBase - yU) * fase.fantasma;
        c2.save();
        c2.globalAlpha = fase.fantasma;
        c2.strokeStyle = gris;
        c2.lineWidth = 1.25;
        c2.setLineDash([5, 4]);
        c2.strokeRect(x + 0.5, yArr + 0.5, anchoCol - 1, yBase - yArr - 1);
        c2.setLineDash([]);
        c2.restore();
      }

      /* 5. cifras y rotulos */
      barras.forEach((b, i) => {
        const col = T(b.color || '--acento');
        const x = cx(i) - anchoCol / 2;
        const p = fase.barra[i] || 0;
        const fSi = b.si / b.total;
        const yArr = yDe(fSi * p);

        if (p > 0.6) {
          const a = Math.min(1, (p - 0.6) / 0.4);
          c2.save();
          c2.globalAlpha = a;
          /* porcentaje sobre la columna */
          texto(c2, pct(fSi), cx(i), yDe(1) - 8, { tam: med, peso: 700, color: col, alinear: 'center', base: 'alphabetic' });
          /* votos a favor, dentro del tramo macizo */
          if (yBase - yArr > med * 2.1) {
            texto(c2, num(b.si), cx(i), yArr + med + 4, { tam: peq, peso: 700, color: lava, alinear: 'center', base: 'alphabetic' });
          }
          /* votos en contra, en el hueco de arriba */
          if (yArr - yDe(1) > med * 1.6) {
            texto(c2, num(b.no), cx(i), (yArr + yDe(1)) / 2, { tam: peq, color: tintaSuave, alinear: 'center', base: 'middle' });
          }
          c2.restore();
        }

        /* camara y fecha, debajo */
        c2.save();
        c2.globalAlpha = fase.base;
        const r = texto(c2, b.camara || '', cx(i), yBase + 16, {
          tam: peq, peso: 600, color: tintaSuave, alinear: 'center',
          maxAncho: ranura - 8, maxLineas: 2, alto: peq * 1.3
        });
        if (b.fecha) {
          texto(c2, b.fecha, cx(i), yBase + 16 + (r.alto || peq * 1.3) + 2, {
            tam: peq - 0.5, color: tintaTenue, alinear: 'center',
            maxAncho: ranura - 8, maxLineas: 2, alto: peq * 1.25
          });
        }
        c2.restore();
      });
    };

    /* El lienzo se crea cuando el contenedor ya tiene medida. */
    lienzo = prepararCanvas(lienzoEl, {
      decorativo: true,
      alRedimensionar: () => pintar()
    });
    limpiezas.push(() => lienzo && lienzo.destruir());

    if (reducido) {
      /* Estado final, sin bucle. El primer alRedimensionar llega en microtask. */
      pintar();
    } else {
      alEntrar(lienzoEl, () => {
        const D = msToken('--dur-lenta', 720);
        const tBase = [0, D * 0.5];
        const tUmbral = [D * 0.35, D * 1.1];
        const tBarra = barras.map((_, i) => [D * 1.0 + i * D * 0.22, D * 2.1 + i * D * 0.22]);
        const tFant = [D * 2.2, D * 2.95];
        const fin = D * 3.1;
        const tramo = (e, t) => Math.max(0, Math.min(1, (e - t[0]) / Math.max(1, t[1] - t[0])));
        let avisado = false;

        bucle((e) => {
          fase.base = facil.salida(tramo(e, tBase));
          fase.umbral = facil.salida(tramo(e, tUmbral));
          for (let i = 0; i < barras.length; i++) fase.barra[i] = facil.salida(tramo(e, tBarra[i]));
          fase.fantasma = facil.salida(tramo(e, tFant));
          pintar();
          if (e >= fin) {
            if (!avisado) { avisado = true; anuncia(v.pie || ''); }
            return false;
          }
          return true;
        });
      }, 0.3);
    }

    return fig;
  }

  /* =========================================================================
     TIRA DE METODO
     ========================================================================= */

  if (d.tiraMetodo && d.tiraMetodo.mostrar !== false) {
    const tm = d.tiraMetodo;
    const pie = crear('footer', 'tira');
    anade(pie, 'p', 'tira-nota', tm.nota);
    anade(pie, 'p', 'tira-fecha', tm.capturado);
    raiz.appendChild(pie);
  }

  /* =========================================================================
     MEDIDAS QUE EXIGEN ESTAR YA EN EL DOCUMENTO
     ========================================================================= */

  for (const t of tareasPostMontaje) { try { t(); } catch (_) {} }

  /* =========================================================================
     DESTRUIR
     ========================================================================= */

  return {
    destruir() {
      for (const io of observadores) { try { io.disconnect(); } catch (_) {} }
      observadores.length = 0;
      for (const h of temporizadores) clearTimeout(h);
      temporizadores.length = 0;
      for (const f of limpiezas) { try { f(); } catch (_) {} }
      limpiezas.length = 0;
      espinaRelleno = null;
      el.textContent = '';
    }
  };
}

/* ===========================================================================
   LA HOJA DE ESTILO DE LA ESCENA
   ---------------------------------------------------------------------------
   Va dentro del propio elemento y TODOS sus selectores cuelgan del id de este
   montaje, de modo que la escena no puede pintar nada fuera de `el`.
   Ni un color literal: solo var(--x) de css/00-tokens.css.
   =========================================================================== */

function hojaDeEstilo(id) {
  const s = document.createElement('style');
  const R = '#' + id;
  s.textContent = `
${R} {
  display: block;
  color: var(--tinta);
  font-family: var(--fuente-texto);
  overflow-x: clip;
}
${R} *, ${R} *::before, ${R} *::after { box-sizing: border-box; }
${R} p { margin: 0; }
${R} ul, ${R} ol { list-style: none; margin: 0; padding: 0; }

/* --- paneles ------------------------------------------------------------- */
${R} .panel {
  max-width: 64rem;
  margin: 0 auto;
  padding: var(--e-8) var(--e-4) var(--e-6);
  border-top: 1px solid var(--borde);
}
${R} .panel:first-of-type { border-top: 0; padding-top: var(--e-6); }
${R} .rotulo {
  font-family: var(--fuente-titulo);
  font-size: var(--t-xl);
  font-weight: 400;
  line-height: 1.16;
  letter-spacing: 0.004em;
  margin: 0 0 var(--e-5);
  max-width: 30ch;
  text-wrap: balance;
}
${R} .rotulo--ancho { max-width: 38ch; }
${R} .nota {
  font-size: var(--t-xs);
  line-height: 1.55;
  color: var(--tinta-tenue);
  max-width: 62ch;
  margin-top: var(--e-3);
}

/* --- procedencia --------------------------------------------------------- */
${R} .proc {
  display: flex;
  align-items: center;
  gap: var(--e-2);
  margin-top: var(--e-4);
  font-size: var(--t-xs);
}
${R} .proc-fuente {
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
}
${R} .proc-pip { display: inline-flex; gap: 2px; }
${R} .proc-pip i {
  width: 10px; height: 2px;
  background: var(--tinta-tenue);
  opacity: 0.35;
}
${R} .proc-pip--alta i { background: var(--acento); opacity: 1; }
${R} .proc-pip--media i:nth-child(-n+2) { background: var(--acento); opacity: 1; }
${R} .proc-pip--baja i:nth-child(1) { background: var(--alerta); opacity: 1; }

/* --- panel 1: los formatos admitidos ------------------------------------- */
${R} .formato-cuerpo {
  display: grid;
  grid-template-columns: minmax(0, 20rem) minmax(0, 1fr);
  gap: var(--e-6) var(--e-8);
  align-items: start;
}
${R} .formatos { border-top: 1px solid var(--borde); }
${R} .fmt {
  display: flex;
  align-items: baseline;
  gap: var(--e-3);
  padding: var(--e-2) 0;
  border-bottom: 1px solid var(--borde);
  font-size: var(--t-s);
  color: var(--tinta-suave);
}
${R} .fmt-n {
  font-variant-numeric: tabular-nums;
  font-size: var(--t-xs);
  color: var(--tinta-tenue);
  letter-spacing: 0.08em;
  min-width: 1.6em;
}
${R} .fmt.es-primero {
  color: var(--tinta);
  font-size: var(--t-m);
  padding: var(--e-3) 0;
  border-bottom-color: var(--acento);
}
${R} .fmt.es-primero .fmt-n { color: var(--acento); }
${R} .fmt.es-primero .fmt-nombre { font-weight: 600; }
${R} .formato-ejemplo {
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.45;
  color: var(--tinta);
  padding-left: var(--e-4);
  border-left: 2px solid var(--isla-oahu);
  max-width: 44ch;
}
${R} .formato-arg {
  margin-top: var(--e-5);
  font-size: var(--t-m);
  line-height: 1.62;
  color: var(--tinta-suave);
  max-width: 52ch;
}

/* --- panel 2: las 21 fichas ---------------------------------------------- */
${R} .rejilla {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8.2rem, 1fr));
  gap: var(--e-2);
}
${R} .ficha {
  padding: var(--e-2) var(--e-3);
  border: 1px solid var(--borde);
  border-radius: var(--r-s);
  background: var(--lava-2);
  color: var(--tinta-tenue);
  font-size: var(--t-s);
  line-height: 1.3;
  transition: color var(--dur-media) var(--curva),
              border-color var(--dur-media) var(--curva),
              background-color var(--dur-media) var(--curva),
              box-shadow var(--dur-media) var(--curva),
              transform var(--dur-media) var(--curva);
}
${R} .ficha.es-marcada { position: relative; }
${R} .ficha.es-on {
  color: var(--tinta);
  background: var(--lava-4);
  border-color: var(--acento);
  box-shadow: var(--sombra-s);
  transform: translateY(-2px);
}
${R} .ficha.es-on .ficha-nombre { font-weight: 600; }
${R} .fichas-pie {
  margin-top: var(--e-4);
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.4;
  color: var(--tinta);
  max-width: 34ch;
}
${R} .revelable { opacity: 0; transform: translateY(6px); transition: opacity var(--dur-lenta) var(--curva), transform var(--dur-lenta) var(--curva); }
${R} .revelable.es-visible { opacity: 1; transform: none; }
${R} .doble {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: var(--e-5);
  margin-top: var(--e-6);
  padding-top: var(--e-5);
  border-top: 1px solid var(--borde);
}
${R} .lectura { display: flex; gap: var(--e-3); align-items: baseline; }
${R} .lectura-n {
  font-variant-numeric: tabular-nums;
  font-size: var(--t-xs);
  letter-spacing: 0.1em;
  color: var(--acento);
}
${R} .lectura p { font-size: var(--t-s); line-height: 1.62; color: var(--tinta-suave); }
${R} .sugerencia {
  margin-top: var(--e-5);
  font-size: var(--t-s);
  line-height: 1.6;
  color: var(--tinta-suave);
  max-width: 62ch;
}
${R} .sugerencia-cita {
  display: block;
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  font-weight: 400;
  color: var(--isla-oahu);
  margin-bottom: var(--e-1);
}
${R} .postura {
  margin-top: var(--e-4);
  font-size: var(--t-m);
  line-height: 1.6;
  color: var(--tinta);
  max-width: 52ch;
  padding-left: var(--e-4);
  border-left: 2px solid var(--acento);
}

/* --- sellos -------------------------------------------------------------- */
${R} .sello {
  display: inline-block;
  width: 9px; height: 9px;
  flex: 0 0 auto;
  transform: translateY(0);
}
${R} .sello--articulado { background: var(--acento); }
${R} .sello--considerando { border: 1px solid var(--tinta-tenue); background: none; }
${R} .sello--registro { height: 3px; width: 12px; background: var(--tinta-suave); }
${R} .sello--hueco { border: 1px dashed var(--isla-kahoolawe); background: none; }

${R} .leyenda {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: var(--e-3) var(--e-5);
  margin-bottom: var(--e-6);
  padding-bottom: var(--e-5);
  border-bottom: 1px solid var(--borde);
}
${R} .leyenda-it { display: flex; gap: var(--e-2); align-items: baseline; }
${R} .leyenda-txt { display: block; font-size: var(--t-xs); line-height: 1.5; }
${R} .leyenda-txt b { display: block; color: var(--tinta); font-weight: 600; }
${R} .leyenda-nota { color: var(--tinta-tenue); }

/* --- panel 3: la espina y los nodos ------------------------------------- */
${R} .pista { position: relative; padding-left: var(--e-6); }
${R} .espina {
  position: absolute;
  left: 3px; top: 0.7em; bottom: var(--e-6);
  width: 1px;
  background: var(--borde);
}
${R} .espina-luz {
  display: block;
  position: absolute;
  inset: 0;
  background: var(--acento);
  opacity: 0.55;
  transform: scaleY(0);
  transform-origin: top center;
}
${R} .nodos { display: grid; gap: var(--e-8); }
${R} .nodo { position: relative; }
${R} .nodo::before {
  content: '';
  position: absolute;
  left: calc(-1 * var(--e-6) + 0px);
  top: 0.62em;
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--lava-0);
  box-shadow: 0 0 0 1.5px var(--acento);
}
${R} .nodo-cab { margin-bottom: var(--e-4); }
${R} .nodo-fecha {
  display: block;
  font-variant-numeric: tabular-nums;
  font-size: var(--t-xs);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--acento);
  margin-bottom: var(--e-1);
}
${R} .nodo-tit {
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  font-weight: 400;
  line-height: 1.22;
  margin: 0;
  color: var(--tinta);
  max-width: 34ch;
}
${R} .literal {
  margin: 0;
  position: relative;
  padding-left: var(--e-4);
  border-left: 1px solid var(--borde);
  max-width: 54ch;
}
${R} .literal p {
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.52;
  color: var(--espuma);
  text-wrap: pretty;
}
${R} .literal--grande p { font-size: var(--t-xl); line-height: 1.38; }
${R} .literal p::before { content: '\\201C'; }
${R} .literal p::after { content: '\\201D'; }
${R} .literal cite {
  display: block;
  margin-top: var(--e-2);
  font-size: var(--t-xs);
  font-style: normal;
  color: var(--tinta-tenue);
}
${R} .donde {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--e-2);
  margin-top: var(--e-3);
  font-size: var(--t-xs);
  line-height: 1.5;
}
${R} .donde-sello { color: var(--tinta); font-weight: 600; letter-spacing: 0.02em; }
${R} .donde-txt { color: var(--tinta-tenue); }
${R} .donde--min { margin-top: var(--e-2); }
${R} .segunda {
  margin-top: var(--e-4);
  padding: var(--e-3) var(--e-4);
  background: var(--lava-2);
  border-radius: var(--r-m);
  max-width: 44ch;
}
${R} .segunda-cita {
  font-family: var(--fuente-titulo);
  font-size: var(--t-m);
  color: var(--tinta);
}
${R} .segunda-cita::before { content: '\\201C'; }
${R} .segunda-cita::after { content: '\\201D'; }
${R} .apoyo {
  margin-top: var(--e-4);
  font-size: var(--t-s);
  line-height: 1.65;
  color: var(--tinta-suave);
  max-width: 62ch;
}
${R} .hechos {
  margin-top: var(--e-4);
  display: grid;
  gap: var(--e-2);
  max-width: 60ch;
  border-top: 1px solid var(--borde);
  padding-top: var(--e-3);
}
${R} .hechos li {
  font-size: var(--t-xs);
  line-height: 1.55;
  color: var(--tinta-suave);
  padding-left: var(--e-4);
  position: relative;
  font-variant-numeric: tabular-nums;
}
${R} .hechos li::before {
  content: '';
  position: absolute;
  left: 0; top: 0.62em;
  width: 7px; height: 1px;
  background: var(--tinta-tenue);
}
${R} .instrumento {
  margin-top: var(--e-4);
  font-size: var(--t-m);
  line-height: 1.5;
  color: var(--isla-oahu);
  max-width: 44ch;
}

/* --- el hueco de lo no verificado --------------------------------------- */
${R} .hueco {
  position: relative;
  margin-top: var(--e-5);
  padding: var(--e-4);
  border: 1px dashed var(--isla-kahoolawe);
  border-radius: var(--r-m);
  max-width: 54ch;
}
/* El rayado del hueco va en una capa propia y con opacidad: asi se lee como
   una superficie vacia y no compite con el texto que tiene encima. */
${R} .hueco::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--r-m);
  opacity: 0.16;
  pointer-events: none;
  background-image: repeating-linear-gradient(135deg,
    var(--isla-kahoolawe) 0 1px, transparent 1px 9px);
}
${R} .hueco > * { position: relative; }
${R} .hueco > .sello { margin-bottom: var(--e-2); }
${R} .hueco-tit {
  font-family: var(--fuente-titulo);
  font-size: var(--t-m);
  color: var(--tinta-suave);
  margin-bottom: var(--e-3);
}
${R} .hueco-lista { display: grid; gap: var(--e-3); }
${R} .hueco-lista li {
  position: relative;
  padding-left: var(--e-5);
  font-size: var(--t-xs);
  line-height: 1.6;
  color: var(--tinta-tenue);
}
${R} .hueco-lista li::before {
  content: '';
  position: absolute;
  left: 0; top: 0.3em;
  width: 10px; height: 10px;
  border: 1px dashed var(--isla-kahoolawe);
}
${R} .hueco-regla {
  margin-top: var(--e-4);
  padding-top: var(--e-3);
  border-top: 1px dashed var(--isla-kahoolawe);
  font-size: var(--t-xs);
  line-height: 1.55;
  color: var(--isla-kahoolawe);
}

/* --- la frase que se va al margen --------------------------------------- */
${R} .viaje {
  position: relative;
  margin-top: var(--e-6);
  padding-top: var(--e-5);
  border-top: 1px solid var(--borde);
  display: grid;
  grid-template-columns: minmax(0, 1fr) 15rem;
  gap: var(--e-5) var(--e-6);
  align-items: start;
}
${R} .viaje-cuerpo { min-width: 0; }
${R} .viaje-salida {
  width: 15rem;
  max-width: 100%;
  border: 1px dashed var(--tinta-tenue);
  border-radius: var(--r-s);
  opacity: 0.5;
}
${R} .viaje-margen { min-width: 0; }
${R} .viaje-rotulo {
  display: flex;
  align-items: baseline;
  gap: var(--e-2);
  margin-bottom: var(--e-2);
  font-size: var(--t-xs);
}
${R} .viaje-rotulo b { color: var(--tinta); font-weight: 600; }
${R} .viaje-dest {
  border: 1px dashed var(--borde);
  border-radius: var(--r-s);
}
${R} .viaje-donde {
  margin-top: var(--e-2);
  font-size: var(--t-xs);
  line-height: 1.5;
  color: var(--tinta-tenue);
}
${R} .viaje-cita {
  position: absolute;
  left: 0; top: 0;
  width: 15rem;
  padding: var(--e-3);
  border-radius: var(--r-s);
  background: var(--lava-3);
  box-shadow: var(--sombra-m);
  opacity: 0;
  will-change: transform;
}
${R} .viaje-cita.es-situada { opacity: 1; }
${R} .viaje-cita p {
  font-family: var(--fuente-titulo);
  font-size: var(--t-s);
  line-height: 1.5;
  color: var(--tinta);
  text-wrap: pretty;
}
${R} .viaje-cita p::before { content: '\\201C'; }
${R} .viaje-cita p::after { content: '\\201D'; }
${R} .hilo {
  position: absolute;
  left: 0; top: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity var(--dur-lenta) var(--curva);
}
${R} .viaje.es-llegada .hilo { opacity: 1; }
${R} .hilo-p {
  fill: none;
  stroke: var(--tinta-tenue);
  stroke-width: 1;
  stroke-dasharray: 3 4;
}
${R} .viaje-nota {
  grid-column: 1 / -1;
  font-size: var(--t-s);
  line-height: 1.6;
  color: var(--tinta-suave);
  max-width: 58ch;
}

/* --- descargo y sentencia ----------------------------------------------- */
${R} .descargo { margin-top: var(--e-6); }
${R} .descargo-cita {
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.45;
  color: var(--espuma);
  padding-left: var(--e-4);
  border-left: 2px solid var(--acento);
  max-width: 50ch;
}
${R} .descargo-cita::before { content: '\\201C'; }
${R} .descargo-cita::after { content: '\\201D'; }
${R} .sentencia {
  margin-top: var(--e-6);
  padding: var(--e-4);
  background: var(--lava-3);
  border-left: 2px solid var(--alerta);
  border-radius: 0 var(--r-m) var(--r-m) 0;
  max-width: 54ch;
}
${R} .sentencia-cab {
  display: flex;
  flex-wrap: wrap;
  gap: var(--e-2) var(--e-3);
  align-items: baseline;
  font-size: var(--t-xs);
  margin-bottom: var(--e-3);
}
${R} .sentencia-cab b { color: var(--tinta); font-weight: 600; font-style: italic; }
${R} .sentencia-cab span { color: var(--tinta-tenue); font-variant-numeric: tabular-nums; }
${R} .sentencia-cita {
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.4;
  color: var(--alerta);
}
${R} .sentencia-cita::before { content: '\\201C'; }
${R} .sentencia-cita::after { content: '\\201D'; }
${R} .sentencia-sobre {
  margin-top: var(--e-2);
  font-size: var(--t-s);
  color: var(--tinta-suave);
}
${R} .sentencia-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--e-3);
  margin-top: var(--e-3);
  font-size: var(--t-xs);
  color: var(--tinta-tenue);
}
${R} .historia { margin-top: var(--e-5); }
${R} .historia-txt {
  font-size: var(--t-xs);
  line-height: 1.6;
  color: var(--tinta-tenue);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.01em;
  max-width: 58ch;
}

/* --- el grafico de 1898 -------------------------------------------------- */
${R} .voto {
  margin: var(--e-6) 0 0;
  padding: var(--e-5) var(--e-4) var(--e-4);
  background: var(--lava-1);
  border: 1px solid var(--borde);
  border-radius: var(--r-m);
}
${R} .voto-tit {
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.25;
  color: var(--tinta);
  max-width: 32ch;
  margin-bottom: var(--e-2);
}
${R} .voto .instrumento { margin-top: 0; font-size: var(--t-s); }
${R} .voto-lienzo {
  position: relative;
  margin-top: var(--e-4);
  height: clamp(250px, 34vw, 340px);
}
${R} .voto-leyenda {
  display: grid;
  gap: var(--e-3);
  margin-top: var(--e-4);
  padding-top: var(--e-4);
  border-top: 1px solid var(--borde);
}
${R} .voto-leyenda li {
  display: flex;
  gap: var(--e-3);
  align-items: baseline;
  font-size: var(--t-s);
  line-height: 1.55;
  color: var(--tinta-suave);
}
${R} .voto-leyenda b { color: var(--tinta); font-weight: 600; }
${R} .muestra { flex: 0 0 auto; width: 26px; margin-top: 0.42em; }
${R} .muestra--linea { height: 0; border-top: 1px dashed var(--tinta-suave); }
${R} .muestra--caja { height: 14px; border: 1px dashed var(--isla-kahoolawe); }

/* --- tira de metodo ------------------------------------------------------ */
${R} .tira {
  max-width: 64rem;
  margin: 0 auto;
  padding: var(--e-5) var(--e-4) var(--e-8);
  border-top: 1px solid var(--borde);
  display: flex;
  flex-wrap: wrap;
  gap: var(--e-2) var(--e-5);
  align-items: baseline;
  justify-content: space-between;
}
${R} .tira-nota {
  font-size: var(--t-xs);
  line-height: 1.55;
  color: var(--tinta-tenue);
  max-width: 58ch;
}
${R} .tira-fecha {
  font-size: var(--t-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
  font-variant-numeric: tabular-nums;
}

/* --- 375 px -------------------------------------------------------------- */
@media (max-width: 48rem) {
  ${R} .formato-cuerpo { grid-template-columns: minmax(0, 1fr); gap: var(--e-5); }
  ${R} .viaje { grid-template-columns: minmax(0, 1fr); }
  ${R} .viaje-salida, ${R} .viaje-cita { width: 100%; }
}
@media (max-width: 30rem) {
  ${R} .panel { padding: var(--e-6) var(--e-4) var(--e-5); }
  ${R} .pista { padding-left: var(--e-5); }
  ${R} .nodo::before { left: calc(-1 * var(--e-5)); }
  ${R} .nodos { gap: var(--e-6); }
  ${R} .rejilla { grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr)); }
  ${R} .literal, ${R} .hueco, ${R} .sentencia, ${R} .segunda { max-width: none; }
  ${R} .voto { padding: var(--e-4) var(--e-3) var(--e-3); }
  ${R} .voto-lienzo { height: 260px; }
  ${R} .formato-ejemplo { font-size: var(--t-m); }
}

/* Sin movimiento cuando el sistema lo pide: 01-base.css ya corta las
   transiciones, aqui se asegura el estado final de lo que depende de JS. */
@media (prefers-reduced-motion: reduce) {
  ${R} .revelable { opacity: 1; transform: none; }
  ${R} .espina-luz { transform: scaleY(1); }
  ${R} .hilo { opacity: 1; }
}
`;
  return s;
}
