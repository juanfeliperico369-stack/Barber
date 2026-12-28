// El catálogo. Cada corte es una receta: de aquí salen el dibujo, la ficha del barbero y el puntaje.
// cm: largo arriba · vol: altura (0..1) · dir: hacia dónde va · fl: cuánto tapa la frente (0..1) y su forma
// fade: 0 tijera, 1 bajo, 2 medio, 3 alto · guia: [abajo, arriba] en número de guía (0 = piel, .5 = barbera cerrada) · gl: grosor visual del lado
// caida: largo que cae (0..1) · pat: qué tan bien le va a liso, ondulado, rizado, afro · ent/cor: cómo lleva entradas y coronilla
// osado: 1 clásico, 2 actual, 3 atrevido · min: minutos al día · sem: semanas hasta el retoque · srv: servicio de la barbería
const C = (id, es, en, corona, o) => ({ id, es, en, corona, dir: 'adelante', fl: 0, ff: 'recto', fade: 0, guia: [3, 4], gl: 3, vol: .1, cm: 3, caida: 0,
  pat: [1, 1, 1, 1], ent: .5, cor: .5, osado: 1, min: 2, sem: 4, srv: 'Corte Básico', nuca: 'desvanecida', ...o });

export const CORTES = [
  C('rapado', 'Rapado parejo', 'Buzz cut', 'roca', { cm: .6, vol: 0, gl: 1, guia: [2, 2], ent: 1, cor: 1, min: 0, sem: 3, tex: 'corto' }),
  C('rapadofade', 'Rapado con degradado', 'Buzz cut fade', 'roca', { cm: .9, vol: .02, gl: .6, fade: 2, guia: [0, 2], ent: .95, cor: .9, osado: 2, min: 0, sem: 2, tex: 'corto' }),
  C('cero', 'Cabeza rasurada', 'Shaved head', 'roca', { cm: 0, vol: 0, gl: 0, guia: [0, 0], ent: 1, cor: 1, osado: 3, min: 3, sem: 1, tex: 'cero' }),
  C('ondas360', 'Ondas 360', '360 waves', 'marea', { cm: 1, vol: .02, gl: .6, fade: 1, guia: [.5, 1.5], pat: [0, .25, .7, 1], ent: .6, cor: .3, osado: 2, min: 8, sem: 2, tex: 'ondas360' }),
  C('militar', 'Militar', 'Crew cut', 'navaja', { cm: 2, vol: .13, fade: 1, guia: [1, 3], gl: 1.4, dir: 'arriba', ent: .8, cor: .7, min: 1, sem: 3, pat: [1, 1, .75, .6] }),
  C('ivy', 'Ivy League', 'Ivy League', 'navaja', { cm: 4, vol: .2, fade: 1, guia: [2, 4], gl: 2, dir: 'lado', pat: [1, 1, .5, .25], ent: .6, cor: .6, min: 3 }),
  C('cesar', 'César', 'Caesar', 'roca', { cm: 2, vol: .06, fl: .32, guia: [2, 3], gl: 2, ent: .95, cor: .5, min: 1, pat: [1, 1, .7, .6] }),
  C('crop', 'Crop texturizado', 'Textured crop', 'rayo', { cm: 4, vol: .2, fl: .42, ff: 'picado', fade: 2, guia: [0, 2], gl: 1.5, pat: [1, 1, .85, .5], ent: 1, cor: .7, osado: 2, min: 2, sem: 3 }),
  C('croprecto', 'Crop recto, degradado alto', 'Blunt crop high fade', 'rayo', { cm: 3, vol: .13, fl: .42, fade: 3, guia: [0, 1], gl: .8, pat: [1, .9, .6, .5], ent: .9, cor: .6, osado: 3, min: 2, sem: 2 }),
  C('edgar', 'Edgar', 'Edgar cut', 'brasa', { cm: 5, vol: .22, fl: .62, fade: 3, guia: [0, 1], gl: .8, pat: [1, .9, .6, .3], ent: .7, cor: .7, osado: 3, min: 3, sem: 2 }),
  C('medio', 'Degradado medio con textura', 'Mid fade, textured top', 'rayo', { cm: 5, vol: .34, fl: .2, ff: 'picado', dir: 'arriba', fade: 2, guia: [0, 2], gl: 1.5, pat: [1, 1, .8, .5], ent: .5, cor: .6, osado: 2, min: 3, sem: 3 }),
  C('taper', 'Taper natural', 'Low taper', 'viento', { cm: 6, vol: .3, fl: .28, ff: 'lateral', dir: 'lado', fade: 1, guia: [1, 4], gl: 4, pat: [1, 1, .9, .6], ent: .6, cor: .7, min: 2, sem: 4 }),
  C('puntas', 'Puntas texturizadas', 'Textured spikes', 'rayo', { cm: 4.5, vol: .42, dir: 'arriba', fade: 2, guia: [1, 3], gl: 1.8, tex: 'puas', pat: [1, .7, .2, .1], ent: .35, cor: .5, osado: 2, min: 5, sem: 3 }),
  C('raya', 'Raya lateral clásica', 'Classic side part', 'navaja', { cm: 7, vol: .3, dir: 'raya', guia: [3, 5], gl: 3.2, pat: [1, .9, .4, .2], ent: .55, cor: .5, min: 5 }),
  C('rayafade', 'Raya marcada con degradado', 'Hard part fade', 'navaja', { cm: 6, vol: .38, dir: 'raya', fade: 2, guia: [0, 2], gl: 1.4, pat: [1, .9, .5, .3], ent: .45, cor: .5, osado: 2, min: 5, sem: 2 }),
  C('copete', 'Copete texturizado', 'Textured quiff', 'brasa', { cm: 8, vol: .62, dir: 'arriba', fade: 1, guia: [1, 3], gl: 2.2, pat: [1, 1, .6, .2], ent: .25, cor: .5, osado: 2, min: 6, sem: 3, srv: 'Corte Full Básico' }),
  C('pompadour', 'Pompadour', 'Pompadour', 'brasa', { cm: 10, vol: .82, dir: 'atras', fade: 2, guia: [.5, 3], gl: 1.8, pat: [1, .9, .4, .2], ent: .15, cor: .3, osado: 3, min: 9, sem: 3, srv: 'Corte Full Básico' }),
  C('atras', 'Peinado hacia atrás', 'Slick back', 'navaja', { cm: 9, vol: .24, dir: 'atras', fade: 1, guia: [2, 4], gl: 2.2, pat: [1, .9, .3, .1], ent: .3, cor: .4, osado: 2, min: 6, srv: 'Corte Full Básico' }),
  C('undercut', 'Undercut desconectado', 'Disconnected undercut', 'brasa', { cm: 11, vol: .42, dir: 'atras', fade: 3, guia: [1, 1], gl: .8, pat: [1, 1, .6, .2], ent: .3, cor: .4, osado: 3, min: 6, sem: 3, srv: 'Corte Full Básico' }),
  C('cepillo', 'Cepillo', 'Flat top', 'roca', { cm: 4, vol: .4, dir: 'arriba', fade: 3, guia: [0, 2], gl: 1, tex: 'plano', pat: [.8, .5, .7, 1], ent: .3, cor: .2, osado: 3, min: 3, sem: 2 }),
  C('rizosfade', 'Rizos con degradado', 'Curly top fade', 'marea', { cm: 7, vol: .5, fl: .3, ff: 'picado', fade: 2, guia: [0, 2], gl: 1.6, pat: [0, .55, 1, .8], ent: .7, cor: .7, osado: 2, min: 4, sem: 3 }),
  C('rizostaper', 'Rizos sueltos con taper', 'Loose curls, low taper', 'marea', { cm: 10, vol: .55, fl: .4, ff: 'picado', fade: 1, guia: [1, 4], gl: 6, pat: [0, .7, 1, .6], ent: .7, cor: .8, osado: 2, min: 5, sem: 5 }),
  C('afro', 'Afro con taper', 'Tapered afro', 'marea', { cm: 7, vol: .62, dir: 'arriba', fade: 1, guia: [.5, 3], gl: 6, tex: 'afro', pat: [0, 0, .6, 1], ent: .5, cor: .4, osado: 2, min: 6, sem: 3 }),
  C('hightop', 'High top', 'High top fade', 'roca', { cm: 9, vol: .78, dir: 'arriba', fade: 3, guia: [0, 1], gl: .8, tex: 'plano', pat: [0, 0, .55, 1], ent: .3, cor: .2, osado: 3, min: 6, sem: 2, srv: 'Corte Full Básico' }),
  C('twists', 'Twists con degradado', 'Twists fade', 'marea', { cm: 6, vol: .45, fl: .2, fade: 2, guia: [0, 2], gl: 1.4, tex: 'twists', pat: [0, .1, .8, 1], ent: .45, cor: .5, osado: 3, min: 3, sem: 3, srv: 'Diseños' }),
  C('trenzas', 'Trenzas pegadas', 'Cornrows', 'navaja', { cm: 8, vol: .05, dir: 'atras', fade: 1, guia: [1, 2], gl: 1.2, tex: 'trenzas', pat: [.1, .3, .8, 1], ent: .2, cor: .3, osado: 3, min: 1, sem: 4, srv: 'Diseños', tira: 1 }),
  C('locs', 'Locs', 'Locs', 'viento', { cm: 14, vol: .3, fl: .3, caida: .32, gl: 7, tex: 'locs', pat: [0, .1, .6, 1], ent: .3, cor: .4, osado: 3, min: 3, sem: 6, nuca: 'natural', srv: 'Diseños', tira: 1 }),
  C('burst', 'Burst fade con cresta suave', 'Burst fade faux hawk', 'brasa', { cm: 6, vol: .52, dir: 'arriba', pico: 1, fade: 3, guia: [0, 2], gl: 1, pat: [1, 1, .9, .7], ent: .4, cor: .5, osado: 3, min: 4, sem: 2, nuca: 'larga', srv: 'Corte Full Básico' }),
  C('mullet', 'Mullet actual', 'Modern mullet', 'brasa', { cm: 7, vol: .35, fl: .35, ff: 'picado', fade: 2, guia: [.5, 2], gl: 1.8, atrasLargo: .5, pat: [.9, 1, 1, .4], ent: .6, cor: .7, osado: 3, min: 3, sem: 4, nuca: 'larga' }),
  C('cortina', 'Cortina', 'Curtains', 'viento', { cm: 12, vol: .3, fl: .75, ff: 'cortina', dir: 'centro', guia: [4, 8], gl: 6, pat: [1, 1, .5, .1], ent: .6, cor: .5, osado: 2, min: 4, sem: 6, nuca: 'cuadrada' }),
  C('shag', 'Shag en capas', 'Shag', 'viento', { cm: 13, vol: .45, fl: .6, ff: 'picado', caida: .32, gl: 9, pat: [.8, 1, 1, .3], ent: .75, cor: .7, osado: 3, min: 4, sem: 8, nuca: 'larga', srv: 'Corte Full Básico' }),
  C('media', 'Media melena', 'Mid-length flow', 'viento', { cm: 18, vol: .25, dir: 'centro', caida: .5, gl: 8, pat: [1, 1, .8, .3], ent: .35, cor: .4, osado: 2, min: 5, sem: 8, nuca: 'natural', srv: 'Puntas Dama' }),
  C('largo', 'Largo en capas', 'Long layers', 'viento', { salon: 1, cm: 30, vol: .25, dir: 'centro', caida: 1, gl: 9, pat: [1, 1, 1, .5], ent: .3, cor: .4, osado: 1, min: 8, sem: 10, nuca: 'natural', srv: 'Puntas Dama' }),
  C('bob', 'Bob al mentón', 'Chin-length bob', 'navaja', { salon: 1, cm: 20, vol: .2, dir: 'raya', caida: .56, romo: 1, gl: 8, pat: [1, 1, .7, .4], ent: .4, cor: .5, osado: 2, min: 7, sem: 7, nuca: 'cuadrada', srv: 'Puntas Dama' }),
  C('bobflequillo', 'Bob con flequillo', 'Bob with bangs', 'rayo', { salon: 1, cm: 20, vol: .2, fl: .85, caida: .5, romo: 1, gl: 8, pat: [1, .8, .5, .2], ent: .8, cor: .5, osado: 3, min: 8, sem: 5, nuca: 'cuadrada', srv: 'Puntas Dama' }),
  C('pixie', 'Pixie', 'Pixie', 'rayo', { salon: 1, cm: 7, vol: .35, fl: .6, ff: 'lateral', dir: 'lado', guia: [4, 7], gl: 4, pat: [1, 1, .8, .5], ent: .7, cor: .7, osado: 3, min: 5, sem: 5, srv: 'Corte Full Básico' })
];
export const corteDe = id => CORTES.find(c => c.id === id);

// Barbas. d: densidad del dibujo · l: largo bajo el mentón · z: zonas (l lados, m mentón, b bigote)
export const BARBAS = [
  { id: 'nada', d: 0, l: 0, z: '', pide: 0 },
  { id: 'sombra', d: .35, l: 0, z: 'lmb', pide: 1, mm: 2 },
  { id: 'corta', d: .8, l: 1, z: 'lmb', pide: 2, mm: 6 },
  { id: 'completa', d: 1, l: 6, z: 'lmb', pide: 3, mm: 15 },
  { id: 'larga', d: 1, l: 17, z: 'lmb', pide: 3, mm: 40 },
  { id: 'candado', d: .9, l: 2, z: 'mb', pide: 1, mm: 8 },
  { id: 'perilla', d: .95, l: 5, z: 'm', pide: 1, mm: 12 },
  { id: 'bigote', d: 1, l: 0, z: 'b', pide: 1, mm: 8 }
];
export const barbaDe = id => BARBAS.find(b => b.id === id) || BARBAS[0];

/** El mismo corte unas semanas después: el pelo crece unos 2,8 mm por semana, los lados se llenan y el degradado se borra. */
export function crecer(c, sem) {
  if (!sem) return c;
  const mm = sem * 2.8, baja = c.guia[0] + mm / 3, corto = c.cm + mm / 10 < 1.5;
  return { ...c, cm: c.cm + mm / 10, vol: Math.min(.95, c.vol + sem * .014), fl: c.fl ? Math.min(.95, c.fl + sem * .03) : 0, gl: c.gl > 5 ? c.gl : Math.min(4.8, c.gl + sem * .5),
    guia: [baja, c.guia[1] + mm / 3], fade: baja > 4 ? 0 : Math.min(c.fade, baja > 2 ? 1 : 3), tex: c.tex === 'cero' ? 'corto' : c.tex === 'corto' && !corto ? '' : c.tex };
}
/** La barba también: solo avanza en quien le crece pareja. */
export function crecerBarba(b, sem, sale) {
  const orden = ['nada', 'sombra', 'corta', 'completa'], i = orden.indexOf(b.id); if (!sem || i < 0 || i === 3 || sale < 2) return b;
  const mm = b.mm + sem * 2.6; return barbaDe(orden[Math.max(i, mm >= 16 ? 3 : mm >= 5 ? 2 : 1)]);
}
