// El retrato a tinta. Todo es vectorial y sale de tres cosas: los puntos del rostro, la receta del corte y el tipo de pelo.
// Unidades: el ancho de los pómulos mide 100; el origen es el entrecejo.
import { BASE, BASE_MED } from './base.js';
import { OVALO, OJO_I, OJO_D, CEJA_I, CEJA_D, LABIO_A, LABIO_B, LABIO_M, NARIZ, INDICES } from './puntos.js';

export const PIELES = ['#f6d9c2', '#eabf9b', '#d39d72', '#b27a50', '#885534', '#573422'];
export const PELOS = ['#17130f', '#3a2417', '#6b4324', '#b98a4b', '#a3441f', '#a9a9a6'];
export const VISTA = [-92, -122, 184, 236];
const TINTA = '#0b0b0c', AZUL = '#35c3dc';

const f = n => Math.round(n * 10) / 10;
const mez = (a, b, t) => a + (b - a) * t;
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const tono = (c, k) => '#' + hex(c).map(v => Math.round(lim(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)).toString(16).padStart(2, '0')).join('');

/** Curva suave que pasa por todos los puntos. */
function curva(p, cierra = false, sigue = false) {
  const n = p.length, g = i => cierra ? p[(i + n) % n] : p[lim(i, 0, n - 1)];
  let d = (sigue ? 'L' : 'M') + f(p[0][0]) + ' ' + f(p[0][1]);
  for (let i = 0; i < (cierra ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (cierra ? 'Z' : '');
}
const recta = p => p.map((q, i) => (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1])).join('');

/** Los puntos reales, recortados a los que se dibujan. */
export const rostroDePuntos = pts => Object.fromEntries(INDICES.map(i => [i, [pts[i][0], pts[i][1]]]));

/** Un rostro dibujado solo con proporciones: sirve sin cámara, para el álbum y para la ficha del barbero. No identifica a nadie. */
export function rostroDeMedidas(m) {
  const ky = m.largo / BASE_MED.largo, r = {};
  const cy = [BASE[54][1], -.04, .1, BASE[172][1], BASE[149][1], BASE[152][1]];
  const kx = [m.frente / BASE_MED.frente, 1, 1, m.mandibula / BASE_MED.mandibula, m.menton / BASE_MED.menton, m.menton / BASE_MED.menton];
  const suaviza = lim((m.angulo - BASE_MED.angulo) / 12, -.6, .6);
  for (const i in BASE) {
    const [x, y] = BASE[i];
    let k = kx[5];
    if (y <= cy[0]) k = kx[0]; else for (let j = 0; j < 5; j++) if (y >= cy[j] && y <= cy[j + 1]) { k = mez(kx[j], kx[j + 1], (y - cy[j]) / (cy[j + 1] - cy[j])); break; }
    // el ángulo de la mandíbula solo toca el contorno entre la quijada y el mentón
    const borde = OVALO.includes(+i) && y > .45 && Math.abs(x) > .1 ? 1 - suaviza * .07 : 1;
    r[i] = [x * k * borde, y * ky];
  }
  return r;
}

/** Referencias que usan el pelo, la barba y la ropa. */
function armar(r) {
  const p = i => [r[i][0] * 100, r[i][1] * 100];
  const ov = OVALO.map(p), y10 = p(10)[1], menton = p(152)[1];
  const cx = (p(234)[0] + p(454)[0]) / 2;
  // ancho del contorno a cada altura, por lado (-1 izquierda, 1 derecha)
  const borde = (y, s) => {
    const l = (s > 0 ? OVALO.slice(0, 19) : [10, ...OVALO.slice(18).reverse()]).map(p);
    for (let i = 0; i < l.length - 1; i++) if (y >= l[i][1] && y <= l[i + 1][1]) return mez(l[i][0], l[i + 1][0], (y - l[i][1]) / (l[i + 1][1] - l[i][1] || 1));
    return y < y10 ? cx : l[l.length - 1][0];
  };
  return { p, ov, y10, menton, cx, borde, vertice: y10 - 31, ceja: Math.min(p(105)[1], p(334)[1]) };
}

const FADE_Y = [99, 0, -17, -33];

/** Contorno exterior, línea del pelo y mechones. */
function peinar(F, c, pelo, q) {
  const rnd = azar(c.id.length * 977 + c.cm * 131 + 7);
  const corto = c.tex === 'corto' || c.tex === 'ondas360', rizo = pelo === 'rizado' || pelo === 'afro' || c.tex === 'afro';
  const { cx, y10, vertice } = F, cyC = -8, rx = 54.5, ry = cyC - vertice;
  const yF = c.fade ? FADE_Y[c.fade] : 99;
  const alto = (c.cm ? 3 : 0) + c.vol * (pelo === 'afro' ? 40 : pelo === 'rizado' ? 37 : 35);
  const lado = q.lado || 1; // hacia dónde cae la raya
  const largoY = c.caida ? mez(8, 112, c.caida) : 14;
  const alturaEn = (s, x) => { // s: seno (0 en la oreja, 1 arriba); x: -1..1
    let v = alto * (1 - .25 * x * x);
    if (c.dir === 'lado' || c.dir === 'raya') v *= 1 + .38 * x * -lado;
    if (c.dir === 'arriba' || (c.dir === 'atras' && c.vol > .5)) v *= .74 + .36 * s ** 4;
    if (c.pico) v = 1.5 + alto * Math.exp(-((x / .42) ** 2));
    if (c.dir === 'centro') v *= 1 - .22 * Math.exp(-((x / .09) ** 2));
    return v;
  };
  const N = 44, fuera = [], craneo = [];
  for (let i = 0; i <= N; i++) {
    const a = Math.PI * i / N, co = Math.cos(a), s = Math.sin(a), y0 = cyC - ry * s;
    const g = y0 > yF ? mez(c.gl * .25, c.gl, suave(14, yF, y0)) : c.gl;
    const t = suave(.34, .82, s), e = mez(g, alturaEn(s, co), t);
    craneo.push([cx + rx * Math.sign(co) * Math.abs(co) ** .8 * .985, y0 + .5]);
    let x = cx + (rx * Math.sign(co) * Math.abs(co) ** .8) + co * e, y = y0 - s * e;
    if (c.tex === 'plano') { const tope = vertice - alto; y = Math.max(y, tope); if (y < vertice + 14) { y = mez(y, tope, suave(vertice + 14, vertice - 2, y)); x = cx + (x - cx) * mez(1, 1.05, suave(.5, .9, s)); } }
    fuera.push([x, y]);
  }
  // lados que caen
  const baja = s => { const x0 = cx + s * (rx + c.gl), l = []; const n = c.caida ? 7 : 2;
    for (let i = 1; i <= n; i++) { const t = i / n, y = mez(cyC, largoY, t);
      const ancho = c.caida ? (c.romo ? 5 * Math.sin(t * 2.2) : 6 * Math.sin(t * 3.1) - 4 * t * t) : (c.fade ? -1.5 : 0) * t;
      l.push([x0 + s * ancho, y]); } return l; };
  const der = baja(1), izq = baja(-1);
  const contorno = [...der.slice().reverse(), ...fuera, ...izq];
  // la línea del pelo, de derecha a izquierda del dibujo
  const M = 32, xT = 41.5, linea = [];
  const entradas = q.ent || 0;
  for (let i = 0; i <= M; i++) {
    const u = 1 - 2 * i / M, x = cx + u * xT, a = Math.abs(u);
    let y = y10 + 1 + 9 * a ** 4 - entradas * (17 * Math.exp(-(((a - .62) / .24) ** 2)) + (entradas > 1.4 ? 9 : 0));
    if (c.fl) {
      const topeCeja = F.ceja - 5, base = mez(y10, topeCeja, c.fl);
      let yf = base;
      if (c.ff === 'cortina') yf = mez(y10 - 3, F.ceja + 13, suave(.02, .95, a) * (c.fl + .15));
      if (c.ff === 'lateral') yf = mez(y10 - 1, topeCeja + 3, lim(c.fl * 1.25) * suave(-1, .75, u * lado));
      if (c.ff === 'picado') yf = base + (i % 3 === 1 ? 5 : i % 3 === 2 ? -1 : -3) * (rizo ? .5 : 1) + (rnd() - .5) * 2;
      if (a > .93 && c.ff !== 'cortina') yf = Math.min(yf, base);
      y = Math.max(y, yf);
    }
    linea.push([x, y]);
  }
  const patilla = s => { // del borde de la sien a la patilla, pegado al rostro
    const l = []; const y1 = linea[s > 0 ? 0 : M][1], yF2 = c.caida ? largoY : 15;
    for (const t of [.25, .5, .75, 1]) { const y = mez(y1, yF2, t); const b = F.borde(Math.min(y, F.menton - 8), s);
      const tapa = c.caida ? mez(2, y > 45 ? (c.romo ? 9 : 14) : 6, t) : mez(4, 8, t);
      const xb = c.caida && y > 40 ? cx + s * Math.max(Math.abs(b - cx) - 2, c.caida > .6 ? 34 : 38) : b - s * tapa;
      l.push([xb, y]); } return l; };
  const interior = [...patilla(-1).reverse(), ...linea.slice().reverse(), ...patilla(1)];
  return { contorno, interior, linea, fuera, craneo, yF, corto, rizo, alto, largoY, lado, rnd, rx };
}

/** Borde con ondas o puntas según el tipo de pelo. */
function bordear(pts, H, c, pelo) {
  const amp = H.corto || c.tex === 'trenzas' ? 0 : c.tex === 'afro' || pelo === 'afro' ? 1.6 : pelo === 'rizado' ? 3 : pelo === 'ondulado' ? 1.6 : .55;
  if (!amp) return pts;
  const out = [], cy = -8;
  let ac = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2));
    for (let j = 0; j < n; j++) {
      const t = j / n, x = mez(a[0], b[0], t), y = mez(a[1], b[1], t);
      ac += L / n;
      const paso = pelo === 'rizado' ? 8 : pelo === 'afro' || c.tex === 'afro' ? 4 : 11;
      const o = pelo === 'rizado' || pelo === 'afro' ? Math.abs(Math.sin(ac * Math.PI / paso)) * 2 - 1 : Math.sin(ac * 2 * Math.PI / paso) * (.6 + H.rnd() * .5);
      const k = y > H.yF - 6 || (c.tex === 'plano' && y < -50) ? .15 : 1;
      const d = Math.hypot(x, y - cy) || 1;
      out.push([x + x / d * o * amp * k, y + (y - cy) / d * o * amp * k]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function mechones(F, H, c, pelo, q, claro) {
  const { rnd, linea, fuera, lado } = H, { cx } = F, o = [];
  const en = (l, u) => { const k = lim(u) * (l.length - 1), i = Math.min(l.length - 2, k | 0); return [mez(l[i][0], l[i + 1][0], k - i), mez(l[i][1], l[i + 1][1], k - i)]; };
  const trazo = (d, w, col = claro, ex = '') => o.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${ex}/>`);
  if (H.corto) {
    if (c.tex === 'ondas360') for (let k = 0; k < 7; k++) { const l = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = en(linea, u), b = en(fuera, mez(.17, .83, u)); const t = (k + .5) / 7; l.push([mez(a[0], b[0], t), mez(a[1], b[1], t) + Math.sin(i * 1.5 + k) * 1.3]); } trazo(curva(l), 1); }
    else { let d = ''; for (let i = 0; i < 260; i++) { const u = rnd(), a = en(linea, u), b = en(fuera, mez(.14, .86, u)), t = rnd(); const x = mez(a[0], b[0], t), y = mez(a[1], b[1], t); d += `M${f(x)} ${f(y)}l${f((rnd() - .5) * 1)} 1.6`; } trazo(d, .55); }
    return o.join('');
  }
  if (c.tex === 'trenzas') {
    for (let k = 0; k < 9; k++) { const u = (k + .5) / 9, a = en(linea, u), b = en(fuera, mez(.2, .8, u)); const l = [a, [mez(a[0], b[0], .5) + (u - .5) * -5, mez(a[1], b[1], .5)], b];
      trazo(curva(l), 6.4, TINTA); trazo(curva(l), 4.6, tono(q.pelo, .08)); let d = ''; for (let t = .04; t < .97; t += .075) { const m = [mez(a[0], b[0], t) + (u - .5) * -20 * t * (1 - t), mez(a[1], b[1], t)]; d += `M${f(m[0] - 2)} ${f(m[1] - 1.2)}l2 1.7l2 -1.7`; } trazo(d, .8); }
    return o.join('');
  }
  if (c.tex === 'twists' || c.tex === 'locs') return '';
  if (c.tex === 'afro' || pelo === 'afro') {
    let d = ''; for (let i = 0; i < 420; i++) { const u = rnd(), a = en(linea, u), b = en(fuera, mez(.06, .94, u)), t = rnd() * 1.02; const x = mez(a[0], b[0], t), y = mez(a[1], b[1], t), r = .8 + rnd() * .9; d += `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 ${rnd() > .5 ? 1 : 0} ${f(r)} ${f(r)}`; }
    trazo(d, .6); return o.join('');
  }
  if (pelo === 'rizado') {
    const n = c.caida ? 150 : 78; let d = '', d2 = '';
    for (let i = 0; i < n; i++) { let x, y;
      if (c.caida && i > 80) { const s = rnd() > .5 ? 1 : -1; y = rnd() * H.largoY; x = cx + s * mez(40, 62, rnd()); }
      else { const u = rnd(), a = en(linea, u), b = en(fuera, mez(.08, .92, u)), t = mez(-.02, .95, rnd()); x = mez(a[0], b[0], t); y = mez(a[1], b[1], t); }
      const r = 2 + rnd() * 1.9, g = rnd() * 6.3, X = k => f(x + Math.cos(g + k) * r), Y = k => f(y + Math.sin(g + k) * r);
      const s = `M${X(0)} ${Y(0)}A${f(r)} ${f(r)} 0 1 1 ${X(4.2)} ${Y(4.2)}q${f(r * .5)} ${f(-r * .5)} ${f(r * .2)} ${f(-r)}`; if (i % 3) d += s; else d2 += s; }
    trazo(d2, 1.5, TINTA); trazo(d, .85); return o.join('');
  }
  // liso y ondulado: cada mechón sale de la raíz y sigue la dirección del peinado
  const onda = pelo === 'ondulado' ? 2.6 : .5, n = 30; let d1 = '', d2 = '', d3 = '';
  for (let i = 0; i < n; i++) {
    const u = (i + rnd() * .7) / n, a = en(linea, u); let uB = mez(.14, .86, u);
    if (c.dir === 'lado') uB = lim(uB + .2 * lado, .04, .96);
    if (c.dir === 'raya') { const r = .5 - lado * .27; uB = lim(mez(uB, r, .62), .06, .94); }
    if (c.dir === 'centro') uB = mez(uB, .5, .75);
    if (c.dir === 'atras') uB = mez(uB, .5, .3);
    const b = en(fuera, uB), l = [], t0 = rnd() * .25, t1 = .6 + rnd() * .36;
    for (let k = 0; k <= 5; k++) { const t = mez(t0, t1, k / 5), com = Math.sin(t * Math.PI) * (c.dir === 'centro' || c.dir === 'raya' ? 5 : 2) * (u < .5 ? 1 : -1); l.push([mez(a[0], b[0], t) + com + Math.sin(k * 1.7 + i) * onda, mez(a[1], b[1], t) - (c.dir === 'centro' ? Math.sin(t * Math.PI) * 5 : 0)]); }
    const s = curva(l); if (i % 5 === 0) d2 += s; else if (i % 4 === 1) d3 += s; else d1 += s;
  }
  trazo(d2, 1.3, TINTA); trazo(d1, .7); trazo(d3, 1.5, tono(q.pelo, .34));
  if (c.caida || c.gl > 5) { let e = '', e2 = ''; for (const s of [1, -1]) for (let k = 0; k < 7; k++) { const x = cx + s * mez(44, 57, k / 6), l = []; const y1 = H.largoY - 2 - rnd() * 8; for (let j = 0; j <= 6; j++) l.push([x + s * (Math.sin(j / 6 * 3) * 3) + Math.sin(j * 1.9 + k) * onda * .7, mez(-28, y1, j / 6)]); if (k % 3) e += curva(l); else e2 += curva(l); } trazo(e, .7); trazo(e2, 1.2, TINTA); }
  if (c.dir === 'raya') { const r = en(linea, .5 - lado * .27), b = en(fuera, .5 - lado * .3); trazo(curva([r, [mez(r[0], b[0], .5) + lado * 2, mez(r[1], b[1], .5)], [mez(r[0], b[0], .8), mez(r[1], b[1], .8)]]), c.fade ? 1.9 : 1.1, q.piel); }
  return o.join('');
}

/** Mechas sueltas que se salen de la silueta: puas, twists y locs. */
function sueltos(F, H, c, q, claro) {
  const { rnd, linea, fuera } = H, o = [];
  const en = (l, u) => { const k = lim(u) * (l.length - 1), i = Math.min(l.length - 2, k | 0); return [mez(l[i][0], l[i + 1][0], k - i), mez(l[i][1], l[i + 1][1], k - i)]; };
  if (c.tex === 'puas') for (let i = 0; i < 15; i++) {
    const u = (i + .5) / 15, b = en(fuera, mez(.2, .8, u)), a = [mez(b[0], 0, .16), b[1] + 11], h = 6 + rnd() * 6, dx = (u < .5 ? 1 : -1) * Math.abs(u - .5) * 13 + (rnd() - .5) * 5;
    o.push(`<path d="M${f(a[0] - 5)} ${f(a[1])}Q${f(b[0] - 1)} ${f(b[1])} ${f(b[0] + dx)} ${f(b[1] - h)}Q${f(b[0] + 3)} ${f(b[1])} ${f(a[0] + 5)} ${f(a[1])}" fill="${q.pelo}" stroke="${TINTA}" stroke-width="1.1" stroke-linejoin="round"/>`);
  }
  if (c.tex === 'twists' || c.tex === 'locs') {
    const L = c.tex === 'locs', filas = L ? 4 : 5, w = L ? 5.2 : 4.4;
    for (let r = filas - 1; r >= 0; r--) for (let i = 0; i < 11; i++) {
      const u = (i + (r % 2) * .5 + .3) / 11.5, a = en(linea, u), b = en(fuera, mez(.12, .88, u)), t = (r + .4) / filas, x = mez(a[0], b[0], t), y = mez(a[1], b[1], t) + 2;
      const s = Math.sign(x || 1), kx = Math.abs(x) / 45, l = L
        ? [[x, y - 4], [x + s * (6 + kx * 9), y + 4], [s * (46 + rnd() * 13), mez(y + 14, H.largoY, .6)], [s * (47 + rnd() * 14), H.largoY - rnd() * 9]].map((p, k) => r === 0 && Math.abs(u - .5) < .3 && k ? [x + s * k * 2.5, y - 4 + k * 6.5] : p)
        : [[x, y], [x + s * kx * 4 + (rnd() - .5) * 4, y - 4], [x + s * kx * 7 + (rnd() - .5) * 7, y - 8 + (r ? 0 : 13)]];
      const d = curva(l);
      o.push(`<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${w + 1.7}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${q.pelo}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${claro}" stroke-width="${w * .7}" stroke-dasharray=".7 2.1"/>`);
    }
  }
  return o.join('');
}

function barbear(F, b, q, id, claro) {
  if (!b || !b.d) return '';
  const { p, cx, borde, menton } = F, ci = p(61), cd = p(291), ba = p(17), na = p(2), lab = p(0);
  const jaw = OVALO.slice(9, 28).map(p); // de la oreja derecha a la izquierda pasando por el mentón
  const partes = [];
  const boca = curva([...LABIO_A.map(p), ...LABIO_B.slice(1, -1).map(p)], true);
  const baja = (y, k = 1) => b.l * k * suave(ba[1] - 12, menton, y);
  if (b.z.includes('l')) {
    const ex = jaw.map(([x, y]) => [x + (x - cx) * .012 * b.l * suave(20, 60, y), y + baja(y)]);
    const mej = s => { const c0 = s > 0 ? cd : ci, bx = borde(14, s); return [[bx, 14], [bx - s * 5, 22], [mez(bx, c0[0], .45), c0[1] - 15], [c0[0] + s * 5, c0[1] - 9], [c0[0] + s * 1, lab[1] - 4]]; };
    partes.push(curva([[borde(4, 1), 4], ...ex, [borde(4, -1), 4], ...mej(-1), [cx - 5, na[1] + 4], [cx, na[1] + 5], [cx + 5, na[1] + 4], ...mej(1).reverse()], true) + boca);
  } else {
    if (b.z.includes('m')) { const w = b.z.includes('b') ? Math.abs(cd[0] - cx) + 6 : 13, y0 = b.z.includes('b') ? cd[1] - 2 : ba[1] + 5; partes.push(curva([[cx + w, y0], [cx + w * .96, mez(y0, menton, .6)], [cx + w * .62, menton + b.l * .8], [cx, menton + b.l * 1.6], [cx - w * .62, menton + b.l * .8], [cx - w * .96, mez(y0, menton, .6)], [cx - w, y0], [cx - w * .5, ba[1] + 5], [cx, ba[1] + 3], [cx + w * .5, ba[1] + 5]], true)); }
    if (b.z.includes('b')) { const s = b.id === 'bigote', e = s ? 9 : 6, yb = s ? cd[1] + 1 : cd[1] + 4; partes.push(curva([[cx, na[1] + 5], [cx + 9, na[1] + 4], [cd[0] + 1, cd[1] - 9], [cd[0] + e, yb], [cd[0] - 1, cd[1] - 1], [cx + 9, lab[1]], [cx, lab[1] - 1], [cx - 9, lab[1]], [ci[0] + 1, ci[1] - 1], [ci[0] - e, yb], [ci[0] - 1, ci[1] - 9], [cx - 9, na[1] + 4]], true)); }
  }
  const d = partes.join(''), rnd = azar(33), o = [];
  if (b.d < .5) return `<path d="${d}" fill="url(#pt${id})" fill-rule="evenodd" opacity=".85"/>`;
  o.push(`<path d="${d}" fill="${q.pelo}" fill-rule="evenodd" opacity="${b.id === 'corta' ? .9 : 1}" stroke="${TINTA}" stroke-width="${b.id === 'corta' ? .6 : 1.4}" stroke-linejoin="round"/>`);
  let e = ''; const y0 = b.z.includes('l') ? 10 : na[1] + 4, xm = b.z.includes('l') ? 48 : 24;
  for (let i = 0; i < (b.z.includes('l') ? 190 : 70); i++) { const x = cx + (rnd() * 2 - 1) * xm, y = mez(y0, menton + b.l * 1.2, rnd()), L = b.l > 10 ? 7 : 3.2; e += `M${f(x)} ${f(y)}q${f((x - cx) * .03 + (rnd() - .5) * 2)} ${f(L * .5)} ${f((cx - x) * .05)} ${f(L)}`; }
  o.push(`<clipPath id="cb${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><path clip-path="url(#cb${id})" d="${e}" fill="none" stroke="${claro}" stroke-width=".7" stroke-linecap="round"/>`);
  return o.join('');
}

function facciones(F, q) {
  const { p } = F, o = [], oj = (par, s) => {
    const a = par[0].map(p), b = par[1].map(p), l = a[0], r = a[a.length - 1], cx = (l[0] + r[0]) / 2, cy = (l[1] + r[1]) / 2 - .4, R = Math.abs(r[0] - l[0]) * .235;
    const id = `oj${s}${q.id}`;
    return `<clipPath id="${id}"><path d="${curva([...a, ...b.slice(1, -1)], true)}"/></clipPath><g clip-path="url(#${id})"><rect x="${f(l[0] - 2)}" y="${f(cy - 12)}" width="${f(Math.abs(r[0] - l[0]) + 4)}" height="24" fill="#fff"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${TINTA}"/><circle cx="${f(cx + R * .35)}" cy="${f(cy - R * .35)}" r="${f(R * .28)}" fill="#fff"/></g><path d="${curva(a)}" fill="none" stroke="${TINTA}" stroke-width="2" stroke-linecap="round"/><path d="${curva(b)}" fill="none" stroke="${TINTA}" stroke-width=".7"/><path d="${curva(a.map(([x, y]) => [x, y - 3.4]))}" fill="none" stroke="${TINTA}" stroke-width=".7" opacity=".7"/>`;
  };
  o.push(oj(OJO_I, 'i'), oj(OJO_D, 'd'));
  for (const c of [CEJA_I, CEJA_D]) o.push(`<path d="${curva(c.map(p), true)}" fill="${tono(q.pelo, -.2)}"/>`);
  const n = NARIZ.map(p), puente = p(6), punta = p(4);
  o.push(`<path d="${curva([[puente[0] + 5, puente[1] + 4], [punta[0] + 5.5, punta[1] - 12], [n[7][0] - 1, n[7][1] - 3]])}" fill="none" stroke="${TINTA}" stroke-width=".9" opacity=".65"/><path d="${curva(n)}" fill="none" stroke="${TINTA}" stroke-width="1.4" stroke-linecap="round"/>`);
  const la = LABIO_A.map(p), lm = LABIO_M.map(p), lb = LABIO_B.map(p);
  o.push(`<path d="${curva([...la, ...lm.slice().reverse()], true)}" fill="${tono(q.piel, -.42)}"/><path d="${curva([...lm, ...lb.slice(1, -1)], true)}" fill="${tono(q.piel, -.26)}"/><path d="${curva([la[0], ...lm, la[la.length - 1]])}" fill="none" stroke="${TINTA}" stroke-width="1.5" stroke-linecap="round"/>`);
  return o.join('');
}

function gafas(F) {
  const { p } = F, a = p(33), b = p(133), c = p(362), d = p(263), w = Math.abs(b[0] - a[0]) * .82, y = (a[1] + d[1]) / 2 + 2;
  const m1 = (a[0] + b[0]) / 2, m2 = (c[0] + d[0]) / 2, r = x => `<rect x="${f(x - w)}" y="${f(y - w * .72)}" width="${f(w * 2)}" height="${f(w * 1.5)}" rx="${f(w * .55)}"/>`;
  return `<g fill="#fff" fill-opacity=".14" stroke="${TINTA}" stroke-width="2.4">${r(m1)}${r(m2)}<path fill="none" d="M${f(m1 + w)} ${f(y - 2)}q${f((m2 - m1 - 2 * w) / 2)} -4 ${f(m2 - m1 - 2 * w)} 0M${f(m1 - w)} ${f(y - 2)}L${f(F.borde(y, -1))} ${f(y - 4)}M${f(m2 + w)} ${f(y - 2)}L${f(F.borde(y, 1))} ${f(y - 4)}"/></g>`;
}

let serie = 0;
/**
 * q: { rostro, corte, barba, tipo: liso|ondulado|rizado|afro, piel, pelo, ent: 0..2, gafas, lado, foto: {url, x, y, w, h}, fondo, titulo }
 */
export function retrato(q0) {
  const id = 'r' + (++serie), q = { piel: PIELES[2], pelo: PELOS[0], tipo: 'liso', ...q0, id };
  const F = armar(q.rostro), c = q.corte, H = peinar(F, c, q.tipo, q), [vx, vy, vw, vh] = VISTA;
  // sobre el negro de la tinta, un pelo muy oscuro necesita brillo propio
  const claro = tono(q.pelo, .3), { cx, menton, borde } = F, som = tono(q.piel, -.24), o = [];
  const cont = bordear(H.contorno, H, c, q.tipo), sil = curva(cont) + curva(H.interior, false, true) + 'Z';
  const largo = c.caida > .2 || c.atrasLargo, yL = c.caida ? H.largoY : c.atrasLargo ? 78 : 0;
  o.push(`<defs>
<pattern id="pt${id}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="1.5" cy="1.5" r=".78" fill="${tono(q.pelo, .02)}"/></pattern>
<pattern id="ps${id}" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.7" cy="1.7" r="1.05" fill="${TINTA}"/></pattern>
<clipPath id="co${id}"><path d="${curva(F.ov, true)}"/></clipPath><clipPath id="cs${id}"><path d="${sil}"/></clipPath>`);
  if (c.fade) {
    let dots = ''; const y1 = 16, paso = 2.5;
    for (let y = H.yF, k = 0; y < y1; y += paso * .8, k++) { const t = (y - H.yF) / (y1 - H.yF), r = paso * .8 * Math.sqrt(mez(.95, c.guia[0] === 0 ? 0 : c.guia[0] < 1 ? .12 : .26, t ** .7)); if (r > .12) for (let x = -66 + (k % 2) * paso / 2; x < 67; x += paso) if (Math.abs(x) > 34) dots += `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`; }
    o.push(`<mask id="mf${id}" maskUnits="userSpaceOnUse" x="${vx}" y="${vy}" width="${vw}" height="${vh}"><rect x="${vx}" y="${vy}" width="${vw}" height="${H.yF - vy}" fill="#fff"/><rect x="${f(cx - 37)}" y="${H.yF - 1}" width="74" height="90" fill="#fff"/><path d="${dots}" fill="#fff"/></mask>`);
  }
  o.push('</defs>');
  if (q.fondo !== false) o.push(`<g fill="${AZUL}">${rayos(cx, -20)}</g>`);
  // pelo que cae detrás del cuello
  if (largo) { const w = c.caida ? 56 : 33, l = [[cx - w, -20], [cx - w - 1, yL * .5], [cx - w + (c.romo ? 2 : 9), yL], [cx, yL + (c.romo ? 1 : 7)], [cx + w - (c.romo ? 2 : 9), yL], [cx + w + 1, yL * .5], [cx + w, -20]]; o.push(`<path d="${curva(bordear(l, { ...H, yF: 999 }, { ...c, tex: '' }, q.tipo))}Z" fill="${tono(q.pelo, -.35)}" stroke="${TINTA}" stroke-width="2"/>`); }
  // cuello y capa del barbero
  const cu = Math.min(31, Math.abs(borde(menton - 14, 1) - cx) + 5);
  o.push(`<path d="M${f(cx - cu)} ${f(menton - 26)}C${f(cx - cu)} ${f(menton + 8)} ${f(cx - cu - 1)} ${f(menton + 10)} ${f(cx - cu - 5)} ${f(menton + 21)}H${f(cx + cu + 5)}C${f(cx + cu + 1)} ${f(menton + 10)} ${f(cx + cu)} ${f(menton + 8)} ${f(cx + cu)} ${f(menton - 26)}Z" fill="${q.piel}" stroke="${TINTA}" stroke-width="2"/>
<path d="M${f(cx - cu)} ${f(menton - 24)}Q${f(cx)} ${f(menton + 27)} ${f(cx + cu)} ${f(menton - 24)}Z" fill="${som}"/><path d="M${f(cx - cu)} ${f(menton - 24)}Q${f(cx)} ${f(menton + 27)} ${f(cx + cu)} ${f(menton - 24)}Z" fill="url(#ps${id})" opacity=".55"/>`);
  const yc = menton + 14, hw = cu + 7;
  o.push(`<path d="M${f(cx - hw)} ${f(yc)}C${f(cx - 58)} ${f(yc + 11)} ${f(cx - 80)} ${f(yc + 16)} ${f(cx - 90)} 140H${f(cx + 90)}C${f(cx + 80)} ${f(yc + 16)} ${f(cx + 58)} ${f(yc + 11)} ${f(cx + hw)} ${f(yc)}Q${f(cx)} ${f(yc + 17)} ${f(cx - hw)} ${f(yc)}Z" fill="${TINTA}" stroke="#fff" stroke-width="1.6"/>
<path d="M${f(cx - hw)} ${f(yc - 3)}Q${f(cx)} ${f(yc + 14)} ${f(cx + hw)} ${f(yc - 3)}L${f(cx + hw + 1)} ${f(yc + 4)}Q${f(cx)} ${f(yc + 21)} ${f(cx - hw - 1)} ${f(yc + 4)}Z" fill="#fff" stroke="${TINTA}" stroke-width="1.4"/>`);
  // orejas
  const oreja = s => { const x = borde(6, s) + s * 1; return `<path d="M${f(x - s * 3)} -6C${f(x + s * 5)} -15 ${f(x + s * 13)} -7 ${f(x + s * 9)} 8C${f(x + s * 8)} 17 ${f(x + s * 5)} 27 ${f(x - s * 2)} 24Z" fill="${q.piel}" stroke="${TINTA}" stroke-width="1.8"/><path d="M${f(x + s * 2)} -4C${f(x + s * 9)} -7 ${f(x + s * 8)} 6 ${f(x + s * 4)} 10M${f(x + s * 3)} 3q${f(s * 3)} 5 0 12" fill="none" stroke="${TINTA}" stroke-width=".9"/>`; };
  if (!(c.caida > .3)) o.push(oreja(-1), oreja(1));
  // cráneo bajo el pelo y rostro
  o.push(`<path d="${curva(H.craneo)}L${f(cx - 50)} 12H${f(cx + 50)}Z" fill="${q.piel}" stroke="${TINTA}" stroke-width="${c.cm ? .8 : 2}"/>`);
  o.push(`<path d="${curva(F.ov, true)}" fill="${q.piel}"/>`);
  if (q.foto) o.push(`<g clip-path="url(#co${id})"><image href="${q.foto.url}" x="${q.foto.x}" y="${q.foto.y}" width="${q.foto.w}" height="${q.foto.h}" preserveAspectRatio="none"/></g>`);
  else {
    // sombra lateral con trama y rasgos
    o.push(`<g clip-path="url(#co${id})"><path d="M${f(cx + 60)} -40C${f(cx + 26)} -10 ${f(cx + 47)} 30 ${f(cx + 16)} ${f(menton + 4)}H${f(cx + 60)}Z" fill="${som}" opacity=".7"/><path d="M${f(cx + 60)} -10C${f(cx + 38)} 10 ${f(cx + 50)} 40 ${f(cx + 24)} ${f(menton + 4)}H${f(cx + 60)}Z" fill="url(#ps${id})" opacity=".4"/></g>`, facciones(F, q));
  }
  // contorno del rostro, de sien a sien por abajo
  o.push(`<path d="${curva(OVALO.slice(7, 30).map(F.p))}" fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linecap="round"/>`);
  o.push(barbear(F, q.barba, q, id, claro));
  if (q.gafas) o.push(gafas(F));
  if (c.tex !== 'cero') {
    if (c.tex === 'puas') o.push(sueltos(F, H, c, q, claro));
    if (c.fl) o.push(`<path d="${curva(H.linea.map(([x, y]) => [x, y + 2.6]))}" fill="none" stroke="${som}" stroke-width="3.4" opacity=".55" clip-path="url(#co${id})"/>`);
    const base = c.tex === 'trenzas' ? tono(q.piel, -.12) : H.corto && c.cm < 1 ? tono(q.pelo, .1) : q.pelo;
    o.push(`<g${c.fade ? ` mask="url(#mf${id})"` : ''}><path d="${sil}" fill="${base}"${H.corto ? ' opacity=".88"' : ''}/><g clip-path="url(#cs${id})">${c.caida || H.corto || c.tex ? '' : `<path d="${curva(H.fuera.slice(6, 39).map(([x, y]) => [cx + (x - cx) * .86, y * .86 - 2]))}" fill="none" stroke="${tono(q.pelo, .16)}" stroke-width="7" opacity=".55" stroke-linecap="round"/>`}${mechones(F, H, c, q.tipo, q, claro)}</g></g>`);
    const arriba = cont.filter(p => p[1] < Math.min(H.yF, 200) + 3);
    o.push(`<path d="${curva(arriba.length > 3 ? arriba : cont)}" fill="none" stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`);
    if (c.fade) o.push(`<path d="${recta(cont)}" fill="none" stroke="${TINTA}" stroke-width="1"/>`);
    o.push(`<path d="${curva(H.linea)}" fill="none" stroke="${TINTA}" stroke-width="${c.fl ? 1.6 : .9}" stroke-linecap="round"/>`);
    if (c.caida) for (const s of [0, 1]) o.push(`<path d="${curva(s ? H.interior.slice(0, 5) : H.interior.slice(-5))}" fill="none" stroke="${TINTA}" stroke-width="1.8"/>`);
    if (c.tex === 'twists' || c.tex === 'locs') o.push(sueltos(F, H, c, q, claro));
  }
  return `<svg class="retrato" viewBox="${VISTA.join(' ')}" role="img" aria-label="${(q.titulo || '').replace(/[<>&"]/g, '')}" xmlns="http://www.w3.org/2000/svg">${o.join('')}</svg>`;
}

function rayos(cx, cy) {
  let d = ''; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * Math.PI, w = .05 + (i % 3) * .018; d += `M${f(cx + Math.cos(a - w) * 210)} ${f(cy + Math.sin(a - w) * 210)}L${f(cx + Math.cos(a) * 78)} ${f(cy + Math.sin(a) * 78)}L${f(cx + Math.cos(a + w) * 210)} ${f(cy + Math.sin(a + w) * 210)}Z`; }
  return `<path d="${d}"/>`;
}

/** Plano de perfil para el barbero: zonas, guías y altura del degradado. */
export function plano(c, guiaTxt, nucaPlana) {
  const pelo = '#17130f', cab = 'M44 60C44 30 70 12 104 12C142 12 166 36 167 70C168 96 160 108 156 124L160 168H98L96 148C84 152 66 152 62 144C59 138 62 132 60 128C57 125 56 121 58 118C54 116 53 112 55 109C50 108 42 107 42 102C42 96 50 88 50 80C50 72 44 70 44 60Z';
  const e = Math.min(26, 2 + c.vol * 26), ex = nucaPlana ? 161 : 168, yF = [118, 98, 78, 60][c.fade];
  const top = `M46 48C44 ${f(30 - e * .6)} 70 ${f(12 - e)} 104 ${f(11 - e * .85)}C142 ${f(11 - e * .4)} ${ex} 34 ${ex + 1} 68C${ex + 2} 92 163 106 158 ${c.nuca === 'larga' || c.caida ? 128 : 118}L138 ${c.nuca === 'larga' || c.caida ? 128 : 118}C138 104 134 92 126 88L122 78H112L108 98H100L100 72C86 66 78 56 74 44C64 44 54 46 46 48Z`;
  const larga = c.caida ? `<path d="M126 60C130 90 128 110 122 ${f(120 + c.caida * 46)}H${ex}C172 120 172 90 ${ex} 60Z" fill="${pelo}"/>` : c.nuca === 'larga' ? `<path d="M136 90L134 140C146 148 160 146 168 138L166 90Z" fill="${pelo}"/>` : '';
  let dots = ''; if (c.fade) for (let y = yF - 6, k = 0; y < 122; y += 3, k++) { const t = lim((y - yF + 6) / 42), r = 1.9 * Math.sqrt(mez(1, c.guia[0] === 0 ? 0 : .2, t)); if (r > .15) for (let x = 40 + (k % 2) * 1.8; x < 176; x += 3.6) dots += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`; }
  const et = (x, y, x2, y2, t) => `<path d="M${x} ${y}L${x2} ${y2}" stroke="${AZUL}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2.4" fill="${AZUL}"/><text x="${x2 + (x2 < x ? -3 : 3)}" y="${y2 + 4}" text-anchor="${x2 < x ? 'end' : 'start'}">${t}</text>`;
  return `<svg class="plano" viewBox="-6 -22 262 196" aria-hidden="true"><defs><clipPath id="pl1"><path d="${top}"/></clipPath><mask id="pl2" maskUnits="userSpaceOnUse" x="0" y="-30" width="240" height="220"><rect y="-30" width="240" height="${c.fade ? yF + 24 : 220}" fill="#fff"/><g fill="#fff">${dots}</g></mask></defs>
<path d="${cab}" fill="#fff" stroke="#0b0b0c" stroke-width="2.4"/>${larga}${c.cm ? `<g mask="url(#pl2)"><path d="${top}" fill="${pelo}"/></g><path d="${top}" fill="none" stroke="#0b0b0c" stroke-width="1.6"/>` : ''}
<path d="M112 84C104 78 98 88 104 97C106 102 108 108 113 106C119 102 120 90 112 84Z" fill="#fff" stroke="#0b0b0c" stroke-width="2"/><path d="M53 80h9M55 78l8 -2" stroke="#0b0b0c" stroke-width="2.4"/><path d="M57 118q6 1 9 -1" stroke="#0b0b0c" stroke-width="1.6" fill="none"/>
${c.fade ? `<path d="M74 ${yF}H176" stroke="${AZUL}" stroke-width="2" stroke-dasharray="5 4"/>` : ''}<g font-size="13" font-weight="700" fill="#0b0b0c">${et(104, 8, 188, -6, guiaTxt[0])}${et(150, Math.min(yF - 14, 66), 188, 44, guiaTxt[1])}${et(152, 112, 188, 112, guiaTxt[2])}</g></svg>`;
}
