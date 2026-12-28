// El consejo. Suma razones visibles: cada punto del puntaje tiene un porqué que se le muestra a la persona y al barbero.
import { CORTES, BARBAS } from './cortes.js';
import { desvios, formas } from './forma.js';

const TIPOS = ['liso', 'ondulado', 'rizado', 'afro'];
const lim = (x, a = -1, b = 1) => Math.max(a, Math.min(b, x));
export const POR_DEFECTO = { tipo: 'liso', cabello: 0, coronilla: 0, largo: 2, tiempo: 1, aire: 0, barba: 2, nuca: 'media', cat: 0, gafas: false, salud: [] };
const TIENE = [1, 4, 10, 60]; // cm que hay hoy: rapado, corto, medio, largo

/** Lo que hace cada corte sobre la silueta. */
const efecto = c => ({
  alto: lim(c.vol * 1.7 + (c.pico ? .25 : 0) - (c.fl > .5 ? .35 : 0), 0, 1.4),
  ancho: c.caida ? (c.caida > .35 && c.caida < .7 ? 1 : .6) : lim((c.gl - 2) / 5, -.35, .9),
  frente: c.fl
});

export function puntuar(c, med, r) {
  const z = desvios(med), e = efecto(c), P = [];
  const mas = (k, v, d) => { if (Math.abs(v) > .01) P.push({ k, v, d }); };
  // 1. Silueta: compensar de forma continua lo que se aleja de la media
  const qAlto = lim(-.55 * z.largo + .18 * z.mandibula), qAncho = lim(.5 * z.largo - .15 * z.angulo - .35 * Math.min(0, z.frente) * .8);
  mas(qAlto > 0 ? 'altura' : 'sinaltura', 19 * qAlto * (e.alto - .55));
  mas(qAncho > 0 ? 'ancho' : 'lados', 16 * qAncho * (e.ancho - .15));
  const qFr = lim(.45 * z.superior + .3 * z.largo);
  mas(qFr > 0 ? 'flequillo' : 'despeja', 15 * qFr * (e.frente - .28));
  if (z.mandibula > .8 && z.angulo < -.4 && !c.romo) mas('mandibula', 3);
  if (z.menton < -.8 && c.caida > .4 && c.caida < .7) mas('menton', 5);
  // 2. El pelo que se tiene manda más que la forma
  mas('textura', 26 * (c.pat[TIPOS.indexOf(r.tipo)] - .8));
  if (r.cabello) mas(c.ent > .6 ? 'entradas' : 'entradasno', (r.cabello === 2 ? 26 : 13) * (c.ent - .6));
  if (r.coronilla) mas(c.cor > .6 ? 'coronilla' : 'coronillano', 14 * (c.cor - .6));
  if (r.cabello === 2 && r.coronilla && c.cm > 3) mas('entradasno', -14);
  if (!c.cm && r.cabello < 2 && !r.coronilla) mas('cambio', -22);
  if (c.salon ? r.cat === 0 : r.cat === 1) P.push({ k: 'catalogo', v: -40 });
  // 3. La vida real
  const falta = c.cm - TIENE[r.largo], meses = falta > 0 ? Math.ceil(falta / 1.25) : 0;
  if (meses) mas('crecer', -Math.min(26, 4 + meses * 3));
  if (r.largo === 3 && c.cm < 8) mas('cambio', -7);
  const tope = [2, 5, 12][r.tiempo];
  mas(c.min <= tope ? 'tiempo' : 'tiempono', c.min <= tope ? 4 : -2.6 * (c.min - tope));
  mas('aire', r.aire ? 9 - 6.5 * Math.abs(c.osado - r.aire) : 0);
  // 4. La cabeza por detrás y el cuidado
  if (r.nuca === 'plana') mas(c.fade === 3 && !c.pico ? 'nucano' : 'nuca', c.fade === 3 ? -5 : c.fade === 1 || c.nuca !== 'desvanecida' ? 4 : 0);
  if (r.salud.includes('tirones') && c.tira) mas('tira', -30);
  if (r.salud.includes('granitos') && c.guia[0] === 0) mas('piel', -8);
  if ((r.salud.includes('hongo') || r.salud.includes('herida')) && c.guia[0] < 1) mas('piel', -14);
  const total = P.reduce((s, x) => s + x.v, 0);
  return { corte: c, total, meses, razones: P.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)) };
}

/** Tres caminos y no treinta: el seguro, el distinto y el atrevido. La lista completa queda disponible. */
export function aconsejar(med, r) {
  const L = CORTES.map(c => puntuar(c, med, r)).sort((a, b) => b.total - a.total);
  const max = L[0].total, min = L[L.length - 1].total;
  L.forEach(x => { x.va = Math.round(45 + 52 * (x.total - min) / (max - min || 1)); });
  const seguro = L.find(x => x.corte.osado < 3) || L[0], distinto = L.find(x => x !== seguro && x.corte.osado < 3 && x.corte.corona !== seguro.corte.corona && !x.meses && Math.abs(x.corte.cm - seguro.corte.cm) > 1) || L.find(x => x !== seguro);
  const atrevido = L.find(x => x !== seguro && x !== distinto && x.corte.osado === 3 && x.corte.corona !== distinto.corte.corona) || L.find(x => x !== seguro && x !== distinto);
  return { lista: L, tres: [['seguro', seguro], ['distinto', distinto], ['atrevido', atrevido]], formas: formas(med) };
}

export function aconsejarBarba(med, r, corte) {
  const z = desvios(med);
  const L = BARBAS.filter(b => b.pide <= r.barba).map(b => {
    let t = b.id === 'nada' ? (r.barba ? 0 : 5) : b.id === 'sombra' ? 4 : b.id === 'corta' ? 4 : b.id === 'completa' ? 2 : b.id === 'larga' ? -2 : b.id === 'bigote' ? -1 : .5;
    const largo = b.l / 6;
    t += -z.largo * (largo - .4) * 2.2;                                   // rostro corto: barba que alarga
    if (b.z.includes('l') && b.d > .5) t += -z.mandibula * 1.2 - z.menton * .8 + z.angulo * .5; // da mandíbula a quien la tiene fina
    if (b.id === 'candado' || b.id === 'perilla') t += -z.menton * 1.1 + (r.barba === 1 ? 2 : 0);
    if (r.salud.includes('granitos')) t += b.id === 'nada' ? -5 : b.id === 'sombra' ? 3 : 0;
    if (corte.osado === 3 && b.d > .5) t += .6;
    return { barba: b, t };
  }).sort((a, b) => b.t - a.t);
  return L.map(x => x.barba);
}

/** Avisos de cuidado. «medico» nunca es un diagnóstico: es una invitación a consultar. */
export const SALUD = { caspa: 0, picazon: 0, granitos: 0, tirones: 0, sol: 0, caida: 1, parches: 2, hongo: 2, lunar: 2, herida: 2 };
