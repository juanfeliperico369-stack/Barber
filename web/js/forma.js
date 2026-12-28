// De las medidas a la forma del rostro. No hay casillas cerradas: cada rostro es una mezcla con porcentajes.
// NORMA: media y desviación de 687 rostros adultos de frente del conjunto público FairFace (CC BY 4.0),
// repartidos entre siete poblaciones. Solo se guardaron estos promedios. Ver docs/INVESTIGACION.md § 2.
export const NORMA = { largo: [1.1636, .0685], frente: [.8405, .0255], mandibula: [.8081, .0221], menton: [.4568, .0244], angulo: [152.5, 3.76], superior: [.3322, .026] };
export const FORMAS = ['ovalada', 'redonda', 'cuadrada', 'alargada', 'corazon', 'diamante', 'triangular'];

export function desvios(m) {
  const z = {};
  for (const k in NORMA) z[k] = Math.max(-3, Math.min(3, ((m[k] ?? NORMA[k][0]) - NORMA[k][0]) / NORMA[k][1]));
  return z;
}

export function formas(m) {
  const z = desvios(m), r = {
    ovalada: 1.25 - .35 * (Math.abs(z.largo - .3) + Math.abs(z.mandibula) + Math.abs(z.frente)) * .8,
    redonda: -.9 * z.largo + .45 * z.angulo + .1 * z.menton,
    cuadrada: -.35 * z.largo + .75 * z.mandibula - .55 * z.angulo + .25 * z.menton,
    alargada: 1.15 * z.largo + .1 * z.mandibula,
    corazon: .75 * z.frente - .6 * z.mandibula - .5 * z.menton,
    diamante: -.8 * z.frente - .55 * z.mandibula - .3 * z.menton,
    triangular: -.75 * z.frente + .75 * z.mandibula + .3 * z.menton
  };
  const e = FORMAS.map(k => Math.exp(r[k] * 1.3)), t = e.reduce((a, b) => a + b, 0);
  return FORMAS.map((k, i) => ({ k, p: e[i] / t })).sort((a, b) => b.p - a.p);
}

/** Medidas típicas de cada forma, para quien prefiere no usar la cámara. */
const D = { ovalada: { largo: .35 }, redonda: { largo: -1.7, angulo: 1.5 }, cuadrada: { largo: -.5, mandibula: 1.7, angulo: -1.6, menton: .8 },
  alargada: { largo: 1.9 }, corazon: { frente: 1.5, mandibula: -1.4, menton: -1.4 }, diamante: { frente: -1.8, mandibula: -1.4, menton: -.8 },
  triangular: { frente: -1.6, mandibula: 1.7, menton: .9 } };
export function medidasDe(forma) {
  const m = { medio: .3336, inferior: .4977, lado: 0 };
  for (const k in NORMA) m[k] = NORMA[k][0] + (D[forma]?.[k] || 0) * NORMA[k][1];
  return m;
}
