// Medidas del rostro. Geometría pura: recibe los 478 puntos y devuelve proporciones, sin imágenes ni identidad.
// Los puntos se proyectan sobre los ejes de la propia cara, así que una cabeza algo girada mide casi lo mismo.

const P = { frente: 10, menton: 152, pomI: 234, pomD: 454, sienI: 54, sienD: 284, manI: 172, manD: 397,
  barI: 149, barD: 378, orejaI: 132, orejaD: 361, nariz: 1, entrecejo: 168, base: 2,
  ojoI: 33, ojoD: 263, cejaI: 105, cejaD: 334 };

const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const largo = a => Math.hypot(a[0], a[1], a[2]);
const uni = a => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Puntos crudos (0..1) → coordenadas en los ejes de la cara: x a lo ancho, y hacia abajo. Unidad: ancho de pómulos. */
export function enfrentar(crudos, ancho, alto) {
  const v = crudos.map(p => [p.x * ancho, p.y * alto, p.z * ancho]);
  const ex = uni(resta(v[P.pomD], v[P.pomI]));
  let ey = resta(v[P.menton], v[P.frente]);
  const d = punto(ey, ex);
  ey = uni([ey[0] - d * ex[0], ey[1] - d * ex[1], ey[2] - d * ex[2]]);
  const ez = cruz(ex, ey);
  const o = v[P.entrecejo];
  const escala = Math.abs(punto(resta(v[P.pomD], v[P.pomI]), ex)) || 1;
  return { pts: v.map(p => { const r = resta(p, o); return [punto(r, ex) / escala, punto(r, ey) / escala, punto(r, ez) / escala]; }),
    ex, ey, ez, o, escala };
}

const angulo = (a, b, c) => {
  const u = [a[0] - b[0], a[1] - b[1]], w = [c[0] - b[0], c[1] - b[1]];
  return Math.acos((u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w) || 1)) * 180 / Math.PI;
};

/** Proporciones respecto al ancho de los pómulos. */
export function medir(pts) {
  const dx = (a, b) => Math.abs(pts[a][0] - pts[b][0]);
  const dy = (a, b) => Math.abs(pts[a][1] - pts[b][1]);
  const eje = (pts[P.frente][0] + pts[P.menton][0]) / 2;
  const izq = Math.abs(eje - pts[P.manI][0]), der = Math.abs(pts[P.manD][0] - eje);
  return {
    largo: dy(P.frente, P.menton),
    frente: dx(P.sienI, P.sienD),
    mandibula: dx(P.manI, P.manD),
    menton: dx(P.barI, P.barD),
    angulo: (angulo(pts[P.orejaI], pts[P.manI], pts[P.barI]) + angulo(pts[P.orejaD], pts[P.manD], pts[P.barD])) / 2,
    superior: dy(P.frente, P.entrecejo), medio: dy(P.entrecejo, P.base), inferior: dy(P.base, P.menton),
    lado: (der - izq) / ((der + izq) / 2 || 1) // positivo: el lado derecho de la imagen es más ancho
  };
}

/** Giro de la cabeza en grados (0 = de frente). */
export function pose(marco) {
  const { ex, ey } = marco;
  const g = 180 / Math.PI;
  return { giro: Math.asin(ex[2]) * g, cabeceo: Math.asin(ey[2]) * g, ladeo: Math.atan2(ex[1], ex[0]) * g };
}

/** Mediana de varias tomas: una sola foto tiembla; varias seguidas no. */
export function mediana(tomas) {
  const r = {};
  for (const k of Object.keys(tomas[0])) {
    const s = tomas.map(t => t[k]).sort((a, b) => a - b);
    const m = s.length >> 1;
    r[k] = s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  return r;
}
export { P };
