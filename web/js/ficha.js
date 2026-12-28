// La ficha viaja dentro del enlace (después del #, que los navegadores no envían al servidor).
// Lleva proporciones y gustos; nunca la foto ni lo que la persona marcó sobre su salud.
import { corteDe, barbaDe, BARBAS, CORTES } from './cortes.js';
import { NORMA } from './forma.js';
const TIPOS = ['liso', 'ondulado', 'rizado', 'afro'], NUCAS = ['plana', 'media', 'salida'], K = Object.keys(NORMA);
const entero = (v, a, b, d) => Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v))) : d;
const color = (v, d) => /^[0-9a-f]{6}$/i.test(v) ? '#' + v : d;

export function escribir({ med, r, corte, barba, piel, pelo }) {
  return [1, ...K.map(k => Math.round(med[k] * (k === 'angulo' ? 10 : 1000))), Math.round((med.lado || 0) * 100), TIPOS.indexOf(r.tipo), r.cabello, r.coronilla, r.largo, r.barba, r.tiempo, r.aire, r.cat,
    NUCAS.indexOf(r.nuca), r.gafas ? 1 : 0, piel.slice(1), pelo.slice(1), corte, barba].join('.');
}

export function leer(t) {
  const p = String(t || '').slice(0, 300).split('.');
  if (p.length !== K.length + 16 || p[0] !== '1') return null;
  const med = { medio: .3336, inferior: .4977 };
  K.forEach((k, i) => { const e = k === 'angulo' ? 10 : 1000, [m, d] = NORMA[k]; med[k] = entero(p[i + 1], (m - 4 * d) * e, (m + 4 * d) * e, m * e) / e; });
  const q = p.slice(K.length + 1); med.lado = entero(q[0], -60, 60, 0) / 100;
  if (!CORTES.some(c => c.id === q[13]) || !BARBAS.some(b => b.id === q[14])) return null;
  return { med, r: { tipo: TIPOS[entero(q[1], 0, 3, 0)], cabello: entero(q[2], 0, 2, 0), coronilla: entero(q[3], 0, 1, 0), largo: entero(q[4], 0, 3, 2), barba: entero(q[5], 0, 3, 2), tiempo: entero(q[6], 0, 2, 1),
    aire: entero(q[7], 0, 3, 0), cat: entero(q[8], 0, 2, 0), nuca: NUCAS[entero(q[9], 0, 2, 1)], gafas: q[10] === '1', salud: [] }, piel: color(q[11], '#d39d72'), pelo: color(q[12], '#17130f'), corte: corteDe(q[13]).id, barba: barbaDe(q[14]).id };
}
