// ============================================================================
// js/escenas/esc-konohiki.js  ·  Seccion 6, "Who set the agenda?"
// ----------------------------------------------------------------------------
// QUE DIBUJA
//   Un bipartito actores -> recursos. A la izquierda los diecisiete actores en
//   el orden en que los dejo el redactor (gobierno, federal, capital, trabajo,
//   movimientos, ONG) y abajo, separada por un filo, la casilla que no se
//   llena: World Bank / IMF. A la derecha los cuatro recursos: land, water,
//   zoning, military ground. Entre ellos, una cinta por expediente citado.
//
// LA ANIMACION CORRIGE UN PREJUICIO, y es la unica que hay
//   Estado "supuesto" (t = 0): TODAS las cintas salen del nodo del Estado, en
//   un solo tono y un solo grosor, y los demas actores casi no existen. Es lo
//   que un lector europeo da por hecho.
//   Estado "archivo" (t = 1): cada cinta vuelve a su actor real, engorda o
//   adelgaza segun la codificacion cualitativa del grupo, y las mas gruesas
//   quedan en los grandes propietarios privados y en el gasto federal. El
//   Estado se queda con una sola cinta gruesa, la de la tierra.
//   No hay deriva, ni parpadeo, ni respiracion de fondo: cuando el resorte se
//   asienta, el dibujo se queda quieto.
//
// REGLA QUE ESTA ESCENA TIENE QUE DEFENDER
//   El grosor es codificacion cualitativa del grupo leida de los expedientes,
//   NO una medicion. La leyenda lo dice con palabras y va impresa SIEMPRE,
//   antes del diagrama, nunca detras de un clic.
//
// COLOR
//   Este grafico no desagrega por isla: monocromo de --acento, con
//   --acento-calido para el peso 3 y --isla-kahoolawe para el dato que no
//   aplica. Ni un hex: todo por ctx.token y por mezcla() de color.js.
//
// ARCHIVO EN UTF-8. La ʻokina es U+02BB. No editar con PowerShell.
// ============================================================================

import { prepararCanvas, texto, flecha } from '../lib/dibujo.js';
import { resorte } from '../lib/animacion.js';
import * as Color from '../lib/color.js';

export const meta = { id: 'konohiki', necesita: ['canvas'] };

const ID_ESTILOS = 'esc-konohiki-estilos';

// Semianchos de cinta por peso, en px CSS. Se reescalan a la baja si un
// recurso recibe mas cinta de la que cabe en su puerto (vease factorGrosor).
const SEMIANCHO = { 0: 0.8, 1: 2.0, 2: 3.3, 3: 4.6 };
const SEMIANCHO_SUPUESTO = 2.9;
const HUECO_CINTA = 1.7;

export function montar(el, datos, ctx) {
  const d = (datos && datos.escenaDatos) || {};
  const reducido = !!(ctx && ctx.reducido);
  const anuncia = ctx && typeof ctx.anuncia === 'function'
    ? function (t) { try { ctx.anuncia(t); } catch (e) { /* el nucleo manda */ } }
    : function () {};

  // Resolutor de color. Prioridad al del contexto, como pide el contrato;
  // color.js es la red de seguridad si el nucleo no lo pasa.
  const tk = function (nombre) {
    if (ctx && typeof ctx.token === 'function') {
      const v = ctx.token(nombre);
      if (v && v !== 'transparent') return v;
    }
    return Color.token(nombre);
  };

  inyectarEstilos();

  // ------------------------------------------------------------------ modelo
  const recursos = Array.isArray(d.recursos) ? d.recursos : [];
  const actores = Array.isArray(d.actores) ? d.actores : [];
  const rotulos = d.rotulos || {};
  const celdas = Array.isArray(rotulos.celdas) ? rotulos.celdas : [];
  const leyenda = d.leyenda || {};
  const escala = Array.isArray(leyenda.escala) ? leyenda.escala : [];
  const ausente = d.ausente || null;
  const animacion = d.animacion || {};

  const porActor = new Map();
  actores.forEach(function (a, i) { porActor.set(a.id, i); });
  const porRecurso = new Map();
  recursos.forEach(function (r, j) { porRecurso.set(r.id, j); });
  const rotuloPeso = new Map();
  escala.forEach(function (e) { rotuloPeso.set(e.peso, e.rotulo); });

  const cintas = (Array.isArray(d.vinculos) ? d.vinculos : [])
    .filter(function (v) { return porActor.has(v.actor) && porRecurso.has(v.recurso); })
    .map(function (v, k) {
      return {
        k: k,
        v: v,
        ia: porActor.get(v.actor),
        ir: porRecurso.get(v.recurso),
        peso: typeof v.peso === 'number' ? v.peso : 1,
        luz: 0,      // 0..1, resalte interpolado
        y: 0, hw: 0  // puerto de llegada, lo calcula la geometria
      };
    });

  const filaEstado = porActor.has('estado') ? porActor.get('estado') : 0;
  const filasAusente = ausente ? 1 : 0;
  const filas = actores.length + filasAusente;
  const vaciosAusente = ausente && Array.isArray(ausente.recursosVacios)
    ? ausente.recursosVacios.filter(function (id) { return porRecurso.has(id); }).map(function (id) { return porRecurso.get(id); })
    : [];

  // --------------------------------------------------------------------- DOM
  const raiz = document.createElement('div');
  raiz.className = 'k-escena';
  raiz.dataset.estado = reducido ? 'archivo' : 'supuesto';

  // 1. La leyenda. Obligatoria, impresa, delante del diagrama.
  if (leyenda.titulo || leyenda.texto || escala.length) {
    const caja = crear('div', 'k-leyenda');
    if (leyenda.titulo) caja.appendChild(crear('h3', 'k-leyenda-tit', leyenda.titulo));
    if (leyenda.texto) caja.appendChild(crear('p', 'k-leyenda-txt', leyenda.texto));
    if (escala.length) {
      const lista = crear('ul', 'k-escala');
      lista.setAttribute('role', 'list');
      escala.forEach(function (e) {
        const li = document.createElement('li');
        const muestra = crear('span', 'k-muestra');
        muestra.dataset.peso = String(e.peso);
        muestra.setAttribute('aria-hidden', 'true');
        li.appendChild(muestra);
        li.appendChild(crear('span', 'k-muestra-rot', e.rotulo || ''));
        lista.appendChild(li);
      });
      caja.appendChild(lista);
    }
    raiz.appendChild(caja);
  }

  // 2. El control de estado. Los dos rotulos SON las dos frases del dossier.
  const control = crear('div', 'k-control');
  control.setAttribute('role', 'group');
  if (rotulos.control) control.setAttribute('aria-label', rotulos.control);
  const botonSupuesto = botonEstado('supuesto', animacion.estadoInicial);
  const botonArchivo = botonEstado('archivo', animacion.estadoFinal);
  if (botonSupuesto) control.appendChild(botonSupuesto);
  if (botonArchivo) control.appendChild(botonArchivo);
  if (control.childElementCount) raiz.appendChild(control);

  // 3. El diagrama.
  const figura = crear('figure', 'k-figura');
  const lienzo = crear('div', 'k-diagrama');
  if (rotulos.diagrama) lienzo.setAttribute('aria-label', rotulos.diagrama);
  figura.appendChild(lienzo);
  if (d.textoAlternativo) {
    const pie = crear('figcaption', 'solo-lectores', d.textoAlternativo);
    figura.appendChild(pie);
  }
  raiz.appendChild(figura);

  // 4. La pregunta que abre las alternativas.
  if (animacion.rotuloFinal) {
    raiz.appendChild(crear('p', 'k-pregunta', animacion.rotuloFinal));
  }

  // 5. Las fichas, agrupadas por recurso. Tres casillas identicas, mismo
  //    orden y mismo rotulo en todas.
  const fichasPorActor = new Map();
  const cuerpo = crear('div', 'k-grupos');
  recursos.forEach(function (r, j) {
    const lista = cintas
      .filter(function (c) { return c.ir === j; })
      .sort(function (a, b) { return b.peso - a.peso || a.ia - b.ia; });
    if (!lista.length) return;

    const grupo = crear('section', 'k-grupo');
    const cab = crear('div', 'k-grupo-cab');
    cab.appendChild(crear('h3', 'k-grupo-tit', r.rotulo || r.id));
    grupo.appendChild(cab);
    if (r.nota) grupo.appendChild(crear('p', 'k-grupo-nota pie', r.nota));

    const ul = crear('ul', 'k-fichas');
    ul.setAttribute('role', 'list');
    lista.forEach(function (c) { ul.appendChild(ficha(c)); });
    grupo.appendChild(ul);
    cuerpo.appendChild(grupo);
  });
  if (ausente) cuerpo.appendChild(fichaAusente());
  raiz.appendChild(cuerpo);

  el.appendChild(raiz);

  // ---------------------------------------------------------------- resaltes
  let fijo = null;    // {tipo:'actor'|'ausente', id} pegado con un clic
  let sobre = null;   // el mismo objeto, transitorio (raton o foco)

  function activo() { return sobre || fijo; }

  function esResaltada(c) {
    const a = activo();
    return !!(a && a.tipo === 'actor' && a.id === c.v.actor);
  }

  function ausenteResaltada() {
    const a = activo();
    return !!(a && a.tipo === 'ausente');
  }

  function fijarSobre(obj) {
    const antes = clave(sobre);
    sobre = obj;
    if (clave(sobre) !== antes) pedirPintura();
  }

  function alternarFijo(obj, boton) {
    const mismo = clave(fijo) === clave(obj);
    fijo = mismo ? null : obj;
    raiz.querySelectorAll('.k-ficha-cab[aria-pressed="true"]').forEach(function (b) {
      if (b !== boton || mismo) b.setAttribute('aria-pressed', 'false');
    });
    if (boton) boton.setAttribute('aria-pressed', mismo ? 'false' : 'true');
    pedirPintura();
    if (!mismo && obj && obj.rotulo) anuncia(obj.rotulo);
  }

  // ------------------------------------------------------------------ estado
  const muelle = resorte(reducido ? 1 : 0, { rigidez: 120, amortiguacion: 26 });
  muelle.fijar(reducido ? 1 : 0);
  let objetivo = reducido ? 1 : 0;
  let manual = false;   // en cuanto el lector pulsa, el scroll deja de mandar
  let sucio = true;
  let muerto = false;
  let cvListo = false;

  function irAEstado(valor, porMano) {
    const v = valor >= 0.5 ? 1 : 0;
    if (porMano) manual = true;
    if (objetivo === v && porMano) return;
    objetivo = v;
    raiz.dataset.estado = v ? 'archivo' : 'supuesto';
    if (botonSupuesto) botonSupuesto.setAttribute('aria-pressed', v ? 'false' : 'true');
    if (botonArchivo) botonArchivo.setAttribute('aria-pressed', v ? 'true' : 'false');
    if (reducido) { muelle.fijar(v); pedirPintura(); }
    else muelle.ir(v);
    if (porMano) {
      const frase = v ? animacion.estadoFinal : animacion.estadoInicial;
      if (frase) anuncia(frase);
    }
  }
  function pedirPintura() { sucio = true; if (reducido) pintar(); }

  // ------------------------------------------------------------------ canvas
  // El canvas se crea ANTES de la primera llamada a irAEstado: con
  // ctx.reducido esa llamada pinta de inmediato y necesita tener `cv`.
  const cv = prepararCanvas(lienzo, {
    decorativo: true,
    alRedimensionar: function () { sucio = true; if (reducido) pintar(); }
  });
  cvListo = true;
  irAEstado(reducido ? 1 : 0, false);

  function geometria(w, h) {
    const compacto = w < 620;
    const padX = compacto ? 10 : 18;
    const anchoRot = compacto ? 22 : Math.min(250, Math.max(140, w * 0.27));
    const nodoX = padX + anchoRot + (compacto ? 10 : 14);
    const anchoRec = compacto ? 76 : Math.min(160, w * 0.18);
    const recX = Math.max(nodoX + 60, w - padX - anchoRec - 12);
    const arriba = 22;
    const abajo = 18;
    const banda = Math.max(60, h - arriba - abajo);
    const altoFila = banda / Math.max(1, filas);
    const altoPuerto = (banda / Math.max(1, recursos.length)) * 0.74;
    return {
      compacto: compacto, padX: padX, anchoRot: anchoRot, nodoX: nodoX,
      anchoRec: anchoRec, recX: recX, arriba: arriba, banda: banda,
      altoFila: altoFila, altoPuerto: altoPuerto
    };
  }

  function filaY(g, i) { return g.arriba + (i + 0.5) * g.altoFila; }
  function recursoY(g, j) { return g.arriba + (j + 0.5) * (g.banda / Math.max(1, recursos.length)); }

  // El grosor se reescala si el puerto de algun recurso se queda corto. Asi
  // la codificacion sigue siendo comparable entre recursos y no se desborda.
  function factorGrosor(g) {
    let f = 1;
    recursos.forEach(function (r, j) {
      const lista = cintas.filter(function (c) { return c.ir === j; });
      if (!lista.length) return;
      let necesario = 0;
      lista.forEach(function (c) {
        necesario += 2 * (SEMIANCHO[c.peso] || SEMIANCHO[1]) + HUECO_CINTA;
      });
      if (necesario > g.altoPuerto) f = Math.min(f, g.altoPuerto / necesario);
    });
    return f;
  }

  function repartirPuertos(g, f) {
    recursos.forEach(function (r, j) {
      const lista = cintas
        .filter(function (c) { return c.ir === j; })
        .sort(function (a, b) { return a.ia - b.ia; });
      let total = 0;
      lista.forEach(function (c) {
        c.hw = (SEMIANCHO[c.peso] || SEMIANCHO[1]) * f;
        total += 2 * c.hw + HUECO_CINTA * f;
      });
      total -= HUECO_CINTA * f;
      let y = recursoY(g, j) - total / 2;
      lista.forEach(function (c) {
        c.y = y + c.hw;
        y += 2 * c.hw + HUECO_CINTA * f;
      });
    });
  }

  function pintar() {
    if (muerto || !cvListo) return;
    const w = cv.w, h = cv.h;
    if (!(w > 1 && h > 1)) return;
    const c = cv.ctx;
    const t = Math.max(0, Math.min(1, muelle.valor));
    const g = geometria(w, h);
    const f = factorGrosor(g);
    repartirPuertos(g, f);

    const pal = {
      supuesto: tk('--acento'),
      p3: tk('--acento-calido'),
      p2: tk('--acento'),
      p1: Color.mezcla('--acento', '--lava-5', 0.5),
      vacio: tk('--isla-kahoolawe'),
      tinta: tk('--tinta'),
      tintaSuave: tk('--tinta-suave'),
      tintaTenue: tk('--tinta-tenue'),
      borde: tk('--borde'),
      hueco: tk('--lava-3')
    };
    const hayResalte = !!activo();

    cv.limpiar();

    // --- cintas, de la mas apagada a la mas encendida: el resalte va arriba
    const orden = cintas.slice().sort(function (a, b) {
      return (a.luz - b.luz) || (a.peso - b.peso);
    });
    orden.forEach(function (cinta) {
      const colorFin = cinta.peso >= 3 ? pal.p3 : (cinta.peso >= 2 ? pal.p2 : pal.p1);
      const col = t <= 0 ? pal.supuesto : (t >= 1 ? colorFin : Color.mezcla(pal.supuesto, colorFin, t));
      const hw = SEMIANCHO_SUPUESTO * f + (cinta.hw - SEMIANCHO_SUPUESTO * f) * t;
      const ay = filaY(g, filaEstado) + (filaY(g, cinta.ia) - filaY(g, filaEstado)) * t;
      const base = 0.30 + Math.min(3, cinta.peso) * 0.06;
      const apagado = hayResalte ? 0.09 : base;
      const alfa = apagado + (0.92 - apagado) * cinta.luz;
      banda(c, g.nodoX, ay, g.recX, cinta.y, Math.max(0.6, hw), col, alfa,
        cinta.luz > 0.5 ? Color.conAlfa(pal.tinta, 0.55 * cinta.luz) : null);
    });

    // --- hilos de la casilla vacia: discontinuos, grises, sin punta
    if (ausente && vaciosAusente.length) {
      const yA = filaY(g, actores.length);
      const luzA = ausenteResaltada() ? 1 : 0;
      const alfaA = (hayResalte && !luzA ? 0.12 : 0.34 + 0.5 * luzA) * t;
      if (alfaA > 0.02) {
        vaciosAusente.forEach(function (j) {
          flecha(c, { x: g.nodoX, y: yA }, { x: g.recX, y: recursoY(g, j) }, {
            grosor: 1,
            color: Color.conAlfa(pal.vacio, alfaA),
            curva: 0.05,
            cabeza: 0,
            discontinua: [3, 5],
            recorte: 5
          });
        });
      }
    }

    // --- recursos: rectangulo redondeado, forma distinta de los actores
    recursos.forEach(function (r, j) {
      const y = recursoY(g, j);
      const alto = g.altoPuerto;
      const incide = cintas.some(function (cinta) { return cinta.ir === j && cinta.luz > 0.5; });
      c.save();
      c.beginPath();
      redondeado(c, g.recX - 4.5, y - alto / 2, 9, alto, 4.5);
      c.fillStyle = Color.conAlfa(pal.p2, incide ? 0.38 : 0.16);
      c.fill();
      c.strokeStyle = Color.conAlfa(pal.p2, incide ? 0.85 : 0.45);
      c.lineWidth = 1;
      c.stroke();
      c.restore();

      const lineas = envolver(c, r.rotulo || r.id, {
        tam: g.compacto ? 10 : 12, peso: 600, maxAncho: g.anchoRec
      });
      const alto1 = g.compacto ? 12 : 15;
      texto(c, r.rotulo || r.id, g.recX + 12, y - (lineas - 1) * alto1 / 2, {
        tam: g.compacto ? 10 : 12,
        peso: 600,
        color: incide ? pal.tinta : pal.tintaSuave,
        base: 'middle',
        alto: alto1,
        maxAncho: g.anchoRec,
        maxLineas: 3
      });
    });

    // --- actores
    actores.forEach(function (a, i) {
      const y = filaY(g, i);
      const mio = cintas.filter(function (cinta) { return cinta.ia === i; });
      const pesoMax = mio.reduce(function (m, cinta) { return Math.max(m, cinta.peso); }, 0);
      const luz = mio.reduce(function (m, cinta) { return Math.max(m, cinta.luz); }, 0);
      const esEstado = i === filaEstado;
      // Al entrar solo existe el Estado. Los demas aparecen con el trasvase.
      const presencia = esEstado ? 1 : 0.14 + 0.86 * t;
      const col = pesoMax >= 3 ? pal.p3 : (pesoMax >= 2 ? pal.p2 : pal.p1);
      const colEnt = t <= 0 ? pal.supuesto : Color.mezcla(pal.supuesto, col, t);

      const halo = esEstado ? 0.5 * (1 - t) + 0.22 * t : (pesoMax >= 3 ? 0.26 * t : 0);
      const haloLuz = Math.max(halo, 0.5 * luz);
      if (haloLuz > 0.02) {
        c.save();
        c.globalAlpha = Math.min(1, presencia);
        brilloSuave(c, g.nodoX, y, g.compacto ? 13 : 17, colEnt, haloLuz);
        c.restore();
      }

      c.save();
      c.globalAlpha = Math.min(1, presencia);
      const r0 = (pesoMax >= 3 ? 4.1 : 3.3) + 1.1 * luz;
      c.beginPath();
      c.arc(g.nodoX, y, r0, 0, Math.PI * 2);
      c.fillStyle = luz > 0.5 ? colEnt : pal.hueco;
      c.fill();
      c.strokeStyle = colEnt;
      c.lineWidth = 1.3;
      c.stroke();
      c.restore();

      c.save();
      c.globalAlpha = Math.min(1, presencia);
      if (g.compacto) {
        texto(c, String(i + 1), g.nodoX - 11, y, {
          tam: 9, peso: 600, alinear: 'right', base: 'middle',
          color: luz > 0.5 ? pal.tinta : pal.tintaTenue
        });
      } else {
        const rot = a.rotulo || a.id;
        const lineas = envolver(c, rot, { tam: 11, peso: luz > 0.5 ? 600 : 500, maxAncho: g.anchoRot });
        texto(c, rot, g.nodoX - 13, y - (lineas - 1) * 13 / 2, {
          tam: 11,
          peso: luz > 0.5 ? 600 : 500,
          alinear: 'right',
          base: 'middle',
          alto: 13,
          color: luz > 0.5 ? pal.tinta : pal.tintaSuave,
          maxAncho: g.anchoRot,
          maxLineas: 2
        });
      }
      c.restore();
    });

    // --- la fila de la casilla vacia, separada por un filo
    if (ausente) {
      const y = filaY(g, actores.length);
      const luzA = ausenteResaltada() ? 1 : 0;
      c.save();
      c.globalAlpha = t;
      c.strokeStyle = pal.borde;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(g.padX, y - g.altoFila / 2);
      c.lineTo(g.nodoX + 10, y - g.altoFila / 2);
      c.stroke();

      c.beginPath();
      c.setLineDash([2.5, 3]);
      c.arc(g.nodoX, y, 4.2, 0, Math.PI * 2);
      c.strokeStyle = Color.conAlfa(pal.vacio, 0.55 + 0.45 * luzA);
      c.lineWidth = 1.2;
      c.stroke();
      c.setLineDash([]);

      if (g.compacto) {
        texto(c, '0', g.nodoX - 11, y, {
          tam: 9, peso: 600, alinear: 'right', base: 'middle', color: pal.vacio
        });
      } else {
        const rot = ausente.rotulo || '';
        const lineas = envolver(c, rot, { tam: 11, peso: 500, maxAncho: g.anchoRot });
        texto(c, rot, g.nodoX - 13, y - (lineas - 1) * 13 / 2, {
          tam: 11, peso: 500, alinear: 'right', base: 'middle', alto: 13,
          color: Color.conAlfa(pal.vacio, 0.9), maxAncho: g.anchoRot, maxLineas: 2
        });
      }
      c.restore();
    }
  }

  // --------------------------------------------------------- puntero y teclas
  function filaDe(ev) {
    const caja = lienzo.getBoundingClientRect();
    if (!(caja.width > 1 && caja.height > 1)) return null;
    const g = geometria(caja.width, caja.height);
    const y = ev.clientY - caja.top;
    const i = Math.floor((y - g.arriba) / g.altoFila);
    if (i < 0 || i >= filas) return null;
    if (i >= actores.length) {
      return ausente ? { tipo: 'ausente', id: 'ausente', rotulo: ausente.rotulo || '' } : null;
    }
    const a = actores[i];
    return { tipo: 'actor', id: a.id, rotulo: a.rotulo || a.id };
  }

  function alMover(ev) { fijarSobre(filaDe(ev)); }
  function alSalir() { fijarSobre(null); }
  lienzo.addEventListener('pointermove', alMover);
  lienzo.addEventListener('pointerleave', alSalir);

  // ------------------------------------------------------------------- bucle
  let quitarRaf = null;
  if (!reducido) {
    const paso = function (tiempo, delta) {
      if (muerto) return;
      const dt = typeof delta === 'number' && delta > 0 ? Math.min(64, delta) : 16;
      let movio = false;
      if (!muelle.enReposo) { muelle.paso(dt); movio = true; }
      const k = Math.min(1, dt / 110);
      cintas.forEach(function (cinta) {
        const meta2 = esResaltada(cinta) ? 1 : 0;
        if (Math.abs(meta2 - cinta.luz) > 0.002) {
          cinta.luz += (meta2 - cinta.luz) * k;
          movio = true;
        } else if (cinta.luz !== meta2) {
          cinta.luz = meta2;
          movio = true;
        }
      });
      if (movio || sucio) { sucio = false; pintar(); }
    };
    if (ctx && typeof ctx.raf === 'function') {
      const r = ctx.raf(paso);
      if (typeof r === 'function') quitarRaf = r;
    }
  } else {
    cintas.forEach(function (cinta) { cinta.luz = esResaltada(cinta) ? 1 : 0; });
  }

  // El scroll conduce el trasvase SOLO si hay movimiento permitido. Con
  // ctx.reducido no se suscribe: alProgreso llama a su funcion de forma
  // sincrona con el progreso actual (0 si la seccion esta bajo el pliegue) y
  // eso devolveria la escena al estado "supuesto", justo lo contrario de lo
  // que pide el contrato, que es pintar el estado final. Comprobado: pasaba.
  let desobservarProgreso = null;
  if (!reducido && ctx && typeof ctx.alProgreso === 'function') {
    const r = ctx.alProgreso(function (p) {
      if (manual || muerto) return;
      irAEstado(p > 0.4 ? 1 : 0, false);
    });
    if (typeof r === 'function') desobservarProgreso = r;
  }

  // Primera pintura: el canvas avisa de su tamano en un microtask, asi que se
  // pide aqui y el bucle (o pedirPintura en reducido) la resuelve.
  sucio = true;
  queueMicrotask(function () { if (!muerto) pintar(); });

  return {
    destruir: function () {
      muerto = true;
      lienzo.removeEventListener('pointermove', alMover);
      lienzo.removeEventListener('pointerleave', alSalir);
      if (quitarRaf) quitarRaf();
      if (desobservarProgreso) desobservarProgreso();
      cv.destruir();
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
    }
  };

  // ======================================================= ayudas de montaje

  function crear(tag, clase, contenido) {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (contenido !== undefined && contenido !== null && contenido !== '') n.textContent = contenido;
    return n;
  }

  function botonEstado(valor, frase) {
    if (!frase) return null;
    const b = crear('button', 'k-opcion', frase);
    b.type = 'button';
    b.dataset.valor = valor;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { irAEstado(valor === 'archivo' ? 1 : 0, true); });
    return b;
  }

  function ficha(cinta) {
    const v = cinta.v;
    const a = actores[cinta.ia] || {};
    const li = crear('li', 'k-ficha');
    li.dataset.peso = String(cinta.peso);

    const cab = crear('button', 'k-ficha-cab');
    cab.type = 'button';
    cab.setAttribute('aria-pressed', 'false');
    const ind = crear('span', 'k-indice', String(cinta.ia + 1));
    ind.setAttribute('aria-hidden', 'true');
    cab.appendChild(ind);
    cab.appendChild(crear('span', 'k-nombre', a.rotulo || v.actor));
    const rp = rotuloPeso.get(cinta.peso);
    if (rp) cab.appendChild(crear('span', 'k-peso', rp));
    const obj = { tipo: 'actor', id: v.actor, rotulo: a.rotulo || v.actor };
    cab.addEventListener('click', function () { alternarFijo(obj, cab); });
    cab.addEventListener('pointerenter', function () { fijarSobre(obj); });
    cab.addEventListener('pointerleave', function () { fijarSobre(null); });
    cab.addEventListener('focus', function () { fijarSobre(obj); });
    cab.addEventListener('blur', function () { fijarSobre(null); });
    li.appendChild(cab);
    if (!fichasPorActor.has(v.actor)) fichasPorActor.set(v.actor, []);
    fichasPorActor.get(v.actor).push(cab);

    if (a.categoriaExamen && rotulos.categoria) {
      const p = crear('p', 'k-meta');
      p.appendChild(crear('span', 'etiqueta', rotulos.categoria));
      p.appendChild(crear('span', 'k-meta-val', a.categoriaExamen));
      li.appendChild(p);
    }

    // Las tres casillas: mismo orden, mismo rotulo, misma altura.
    if (celdas.length) {
      const dl = crear('dl', 'k-celdas');
      celdas.forEach(function (cel) {
        const caja = crear('div', 'k-celda');
        caja.appendChild(crear('dt', 'etiqueta', cel.rotulo));
        caja.appendChild(crear('dd', null, v[cel.clave] || ''));
        dl.appendChild(caja);
      });
      li.appendChild(dl);
    }

    if (v.expediente && rotulos.expediente) {
      const p = crear('p', 'k-expediente');
      p.appendChild(crear('span', 'etiqueta', rotulos.expediente));
      p.appendChild(crear('span', 'k-expediente-val', v.expediente));
      li.appendChild(p);
    }
    if (v.nota) li.appendChild(crear('p', 'k-nota', v.nota));
    li.appendChild(piePie(v.fuentes, v.confianza));
    return li;
  }

  function fichaAusente() {
    const sec = crear('section', 'k-grupo k-grupo--ausente');
    const li = crear('div', 'k-ficha k-ficha--ausente');
    li.dataset.peso = '0';

    const cab = crear('button', 'k-ficha-cab');
    cab.type = 'button';
    cab.setAttribute('aria-pressed', 'false');
    const ind = crear('span', 'k-indice k-indice--vacio');
    ind.setAttribute('aria-hidden', 'true');
    cab.appendChild(ind);
    cab.appendChild(crear('span', 'k-nombre', ausente.rotulo || ''));
    if (ausente.veredicto) cab.appendChild(crear('span', 'k-peso k-peso--cero', ausente.veredicto));
    const obj = { tipo: 'ausente', id: 'ausente', rotulo: ausente.rotulo || '' };
    cab.addEventListener('click', function () { alternarFijo(obj, cab); });
    cab.addEventListener('pointerenter', function () { fijarSobre(obj); });
    cab.addEventListener('pointerleave', function () { fijarSobre(null); });
    cab.addEventListener('focus', function () { fijarSobre(obj); });
    cab.addEventListener('blur', function () { fijarSobre(null); });
    li.appendChild(cab);

    if (ausente.categoriaExamen && rotulos.categoria) {
      const p = crear('p', 'k-meta');
      p.appendChild(crear('span', 'etiqueta', rotulos.categoria));
      p.appendChild(crear('span', 'k-meta-val', ausente.categoriaExamen));
      li.appendChild(p);
    }

    if (vaciosAusente.length && ausente.veredicto) {
      const dl = crear('dl', 'k-celdas k-celdas--cuatro');
      vaciosAusente.forEach(function (j) {
        const r = recursos[j];
        const caja = crear('div', 'k-celda k-celda--vacia');
        caja.appendChild(crear('dt', 'etiqueta', r.rotulo || r.id));
        caja.appendChild(crear('dd', null, ausente.veredicto));
        dl.appendChild(caja);
      });
      li.appendChild(dl);
    }

    if (ausente.texto) li.appendChild(crear('p', 'k-ausente-txt', ausente.texto));
    if (ausente.nota) li.appendChild(crear('p', 'k-nota', ausente.nota));
    li.appendChild(piePie(ausente.fuentes, null));
    sec.appendChild(li);
    return sec;
  }

  function piePie(fuentes, confianza) {
    const p = crear('p', 'k-fuentes');
    if (Array.isArray(fuentes) && fuentes.length && rotulos.fuentes) {
      p.appendChild(crear('span', 'etiqueta', rotulos.fuentes));
      fuentes.forEach(function (f) { p.appendChild(crear('span', 'k-chip', f)); });
    }
    const rc = rotulos.confianza;
    if (confianza && rc && rc[confianza] && rc.titulo) {
      const caja = crear('span', 'k-conf');
      caja.dataset.nivel = confianza;
      caja.appendChild(crear('span', 'etiqueta', rc.titulo));
      caja.appendChild(crear('span', 'k-conf-val', rc[confianza]));
      p.appendChild(caja);
    }
    return p;
  }
}

/* ========================================================================== */
/* Dibujo de bajo nivel. Nada de esto conoce el contenido.                    */
/* ========================================================================== */

// Cinta: dos bezier horizontales cerradas, con un degradado de opacidad que va
// del actor al recurso. Sin punta de flecha: la direccion la da el degradado.
function banda(c, ax, ay, bx, by, hw, color, alfa, filo) {
  const cx1 = ax + (bx - ax) * 0.5;
  const cx2 = bx - (bx - ax) * 0.5;
  c.save();
  c.beginPath();
  c.moveTo(ax, ay - hw);
  c.bezierCurveTo(cx1, ay - hw, cx2, by - hw, bx, by - hw);
  c.lineTo(bx, by + hw);
  c.bezierCurveTo(cx2, by + hw, cx1, ay + hw, ax, ay + hw);
  c.closePath();
  const g = c.createLinearGradient(ax, 0, bx, 0);
  g.addColorStop(0, Color.conAlfa(color, alfa * 0.45));
  g.addColorStop(1, Color.conAlfa(color, alfa));
  c.fillStyle = g;
  c.fill();
  if (filo) {
    c.strokeStyle = filo;
    c.lineWidth = 1;
    c.stroke();
  }
  c.restore();
}

// Halo propio en vez de dibujo.brillo: aqui hace falta controlar la opacidad
// desde fuera (globalAlpha de la presencia del actor) y el radio es pequeno.
function brilloSuave(c, x, y, r, color, intensidad) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, Color.conAlfa(color, intensidad));
  g.addColorStop(0.45, Color.conAlfa(color, intensidad * 0.3));
  g.addColorStop(1, Color.conAlfa(color, 0));
  c.save();
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}

function redondeado(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.moveTo(x + rr, y);
  c.lineTo(x + w - rr, y);
  c.quadraticCurveTo(x + w, y, x + w, y + rr);
  c.lineTo(x + w, y + h - rr);
  c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  c.lineTo(x + rr, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - rr);
  c.lineTo(x, y + rr);
  c.quadraticCurveTo(x, y, x + rr, y);
}

// Cuenta las lineas que va a ocupar un rotulo, con el MISMO algoritmo que
// dibujo.texto, para poder centrarlo verticalmente antes de dibujarlo.
function envolver(c, s, op) {
  if (!op.maxAncho) return 1;
  const cadena = s === null || s === undefined ? '' : String(s);
  c.save();
  c.font = (op.peso || 400) + ' ' + op.tam + 'px ' + Color.token(op.fuente || '--fuente-texto');
  const palabras = cadena.split(/\s+/).filter(Boolean);
  let n = 1;
  let actual = '';
  for (let i = 0; i < palabras.length; i++) {
    const prueba = actual ? actual + ' ' + palabras[i] : palabras[i];
    if (c.measureText(prueba).width <= op.maxAncho || !actual) {
      actual = prueba;
    } else {
      n++;
      actual = palabras[i];
    }
  }
  c.restore();
  return Math.min(n, op.maxLineas || 3);
}

function clave(o) { return o ? o.tipo + ':' + o.id : ''; }

/* ========================================================================== */
/* Estilos. Un solo <style> por documento, idempotente. Cero colores          */
/* literales: todo var(--x) de 00-tokens.css.                                 */
/* ========================================================================== */

function inyectarEstilos() {
  if (document.getElementById(ID_ESTILOS)) return;
  const s = document.createElement('style');
  s.id = ID_ESTILOS;
  s.textContent = [
    '.k-escena{display:flex;flex-direction:column;gap:var(--e-5);color:var(--tinta)}',

    /* leyenda */
    '.k-leyenda{background:var(--lava-2);border:1px solid var(--borde);border-left:3px solid var(--acento);border-radius:var(--r-m);padding:var(--e-4)}',
    '.k-leyenda-tit{margin:0 0 var(--e-2);font-family:var(--fuente-titulo);font-size:var(--t-l);font-weight:600;line-height:1.2}',
    '.k-leyenda-txt{margin:0;font-size:var(--t-s);line-height:1.55;max-width:62ch;color:var(--tinta-suave)}',
    '.k-escala{display:flex;flex-wrap:wrap;gap:var(--e-2) var(--e-5);margin:var(--e-4) 0 0;padding:0;list-style:none}',
    '.k-escala li{display:flex;align-items:center;gap:var(--e-2)}',
    '.k-muestra-rot{font-size:var(--t-xs);color:var(--tinta-suave)}',
    '.k-muestra{display:block;width:30px;height:9px;border-radius:999px;background:var(--acento);flex:none}',
    '.k-muestra[data-peso="3"]{height:9px;background:var(--acento-calido)}',
    '.k-muestra[data-peso="2"]{height:6px;background:var(--acento)}',
    '.k-muestra[data-peso="1"]{height:4px;background:var(--acento);opacity:.5}',
    '.k-muestra[data-peso="0"]{height:0;background:none;border-radius:0;border-top:1px dashed var(--isla-kahoolawe)}',

    /* control de estado */
    '.k-control{display:grid;grid-template-columns:1fr 1fr;gap:var(--e-2)}',
    '.k-opcion{display:block;text-align:left;font-family:var(--fuente-texto);font-size:var(--t-s);line-height:1.45;color:var(--tinta-tenue);background:var(--lava-1);border:1px solid var(--borde);border-radius:var(--r-m);padding:var(--e-3) var(--e-4);cursor:pointer;transition:color var(--dur-rapida) var(--curva),background-color var(--dur-rapida) var(--curva),border-color var(--dur-rapida) var(--curva)}',
    '.k-opcion::before{content:"";display:block;width:34px;height:2px;margin-bottom:var(--e-2);border-radius:999px;background:var(--borde);transition:background-color var(--dur-media) var(--curva),width var(--dur-media) var(--curva)}',
    '.k-opcion:hover{color:var(--tinta-suave);border-color:var(--tinta-tenue)}',
    '.k-opcion[aria-pressed="true"]{color:var(--tinta);background:var(--lava-3);border-color:var(--acento)}',
    '.k-opcion[aria-pressed="true"]::before{width:52px;background:var(--acento)}',
    '.k-escena[data-estado="archivo"] .k-opcion[aria-pressed="true"]::before{background:var(--acento-calido)}',

    /* diagrama */
    '.k-figura{margin:0}',
    '.k-diagrama{position:relative;height:clamp(520px,66vh,700px);border:1px solid var(--borde);border-radius:var(--r-m);background:radial-gradient(130% 95% at 16% 50%,var(--lava-2) 0%,var(--lava-0) 72%);overflow:hidden}',

    /* la pregunta */
    '.k-pregunta{margin:0;padding-left:var(--e-4);border-left:2px solid var(--borde);font-family:var(--fuente-titulo);font-size:var(--t-xl);line-height:1.3;max-width:48ch;color:var(--tinta-suave);transition:color var(--dur-lenta) var(--curva),border-color var(--dur-lenta) var(--curva)}',
    '.k-escena[data-estado="archivo"] .k-pregunta{color:var(--tinta);border-left-color:var(--acento-calido)}',

    /* grupos y fichas */
    '.k-grupos{display:flex;flex-direction:column;gap:var(--e-6)}',
    '.k-grupo{display:flex;flex-direction:column;gap:var(--e-2)}',
    '.k-grupo-cab{display:flex;align-items:baseline;gap:var(--e-3);padding-bottom:var(--e-2);border-bottom:1px solid var(--borde)}',
    '.k-grupo-tit{margin:0;font-family:var(--fuente-titulo);font-size:var(--t-l);font-weight:600;letter-spacing:.01em}',
    '.k-grupo-nota{margin:0}',
    '.k-fichas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,23rem),1fr));gap:var(--e-3);margin:var(--e-2) 0 0;padding:0;list-style:none}',
    '.k-ficha{display:flex;flex-direction:column;gap:var(--e-3);background:var(--lava-2);border:1px solid var(--borde);border-left:3px solid var(--tinta-tenue);border-radius:var(--r-m);padding:var(--e-4)}',
    '.k-ficha[data-peso="3"]{border-left-color:var(--acento-calido)}',
    '.k-ficha[data-peso="2"]{border-left-color:var(--acento)}',
    '.k-ficha[data-peso="1"]{border-left-color:var(--tinta-tenue)}',
    '.k-ficha--ausente{border-style:dashed;border-left:3px dashed var(--isla-kahoolawe);background:var(--lava-1)}',

    /* cabecera clicable de la ficha */
    '.k-ficha-cab{display:flex;align-items:center;gap:var(--e-3);width:100%;text-align:left;font:inherit;color:inherit;background:none;border:0;border-radius:var(--r-s);padding:0;cursor:pointer}',
    '.k-indice{flex:none;display:grid;place-items:center;width:1.5rem;height:1.5rem;border-radius:999px;border:1px solid var(--borde);background:var(--lava-4);font-family:var(--fuente-dato);font-size:var(--t-xs);font-variant-numeric:tabular-nums;color:var(--tinta-suave)}',
    '.k-indice--vacio{border-style:dashed;border-color:var(--isla-kahoolawe);background:none;border-radius:var(--r-s)}',
    '.k-nombre{flex:1 1 auto;font-family:var(--fuente-titulo);font-size:var(--t-m);font-weight:600;line-height:1.25}',
    '.k-peso{flex:none;font-size:var(--t-xs);letter-spacing:.04em;color:var(--tinta-tenue);text-align:right}',
    '.k-ficha[data-peso="3"] .k-peso{color:var(--acento-calido)}',
    '.k-peso--cero{color:var(--isla-kahoolawe)}',
    '.k-ficha-cab:hover .k-indice,.k-ficha-cab[aria-pressed="true"] .k-indice{border-color:var(--acento);color:var(--tinta)}',
    '.k-ficha-cab[aria-pressed="true"] .k-indice{background:var(--acento);color:var(--lava-0)}',
    '.k-ficha-cab:focus-visible{outline:2px solid var(--acento);outline-offset:3px}',

    /* las tres casillas identicas */
    '.k-celdas{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--e-2);margin:0}',
    '.k-celdas--cuatro{grid-template-columns:repeat(4,1fr)}',
    '.k-celda{display:flex;flex-direction:column;gap:var(--e-1);background:var(--lava-1);border:1px solid var(--borde);border-radius:var(--r-s);padding:var(--e-3)}',
    '.k-ficha--ausente .k-celda{background:var(--lava-2)}',
    '.k-celda dd{margin:0;font-size:var(--t-s);line-height:1.45;color:var(--tinta)}',
    '.k-celda--vacia dd{color:var(--isla-kahoolawe);font-weight:600}',

    /* metadatos */
    '.k-meta{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--e-2);margin:0}',
    '.k-meta-val{font-size:var(--t-xs);color:var(--tinta-suave)}',
    '.k-expediente{margin:0;font-size:var(--t-xs);line-height:1.55;color:var(--tinta-suave)}',
    '.k-expediente .etiqueta{display:block;margin-bottom:var(--e-1)}',
    '.k-expediente-val{font-family:var(--fuente-dato);font-variant-numeric:tabular-nums slashed-zero}',
    '.k-nota{margin:0;padding-left:var(--e-3);border-left:2px solid var(--acento);font-size:var(--t-s);line-height:1.5;color:var(--tinta)}',
    '.k-ausente-txt{margin:0;font-size:var(--t-s);line-height:1.6;max-width:70ch;color:var(--tinta-suave)}',
    '.k-fuentes{display:flex;flex-wrap:wrap;align-items:center;gap:var(--e-1) var(--e-2);margin:0;font-size:var(--t-xs);color:var(--tinta-tenue)}',
    '.k-chip{padding:1px var(--e-2);border:1px solid var(--borde);border-radius:999px;font-family:var(--fuente-dato);color:var(--tinta-tenue)}',
    '.k-conf{display:inline-flex;align-items:baseline;gap:var(--e-1);margin-left:auto}',
    '.k-conf-val{color:var(--tinta-suave)}',
    '.k-conf[data-nivel="media"] .k-conf-val{color:var(--alerta)}',

    /* 375 px: una columna en todo, y el diagrama pasa a numeros */
    '@media (max-width:52rem){.k-celdas,.k-celdas--cuatro{grid-template-columns:1fr}}',
    '@media (max-width:40rem){.k-control{grid-template-columns:1fr}.k-ficha-cab{flex-wrap:wrap}.k-peso{text-align:left;flex:1 1 100%;padding-left:calc(1.5rem + var(--e-3))}.k-conf{margin-left:0}}'
  ].join('\n');
  document.head.appendChild(s);
}
