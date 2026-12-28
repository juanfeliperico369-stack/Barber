// Resume las correcciones que comparten los barberos: node tools/oficio.mjs barbersistem-oficio.json [otro.json …]
// No cambia nada solo: dice qué cortes se reemplazan más y por cuáles, para ajustar los pesos de web/js/consejo.js.
import fs from 'node:fs'; import * as Ficha from '../web/js/ficha.js'; import { corteDe } from '../web/js/cortes.js'; import { formas } from '../web/js/forma.js'; import { puntuar } from '../web/js/consejo.js';
const casos = process.argv.slice(2).flatMap(f => { const d = JSON.parse(fs.readFileSync(f, 'utf8')); if (d.app !== 'barbersistem' || d.v !== 1) throw Error('No es un archivo de correcciones: ' + f); return d.casos; }), cuenta = new Map(); let malos = 0;
for (const c of casos) { const f = Ficha.leer(c.f); if (!f || !corteDe(c.pidio?.[0])) { malos++; continue; } const k = c.pidio[0] === f.corte ? `barba: ${c.pidio[1]} → ${f.barba}` : `${c.pidio[0]} → ${f.corte}`, x = cuenta.get(k) || { n: 0, tipos: {}, formas: {}, dif: 0 };
  x.n++; x.tipos[f.r.tipo] = (x.tipos[f.r.tipo] || 0) + 1; const fo = formas(f.med)[0].k; x.formas[fo] = (x.formas[fo] || 0) + 1; x.dif += puntuar(corteDe(f.corte), f.med, f.r).total - puntuar(corteDe(c.pidio[0]), f.med, f.r).total; cuenta.set(k, x); }
console.log(`${casos.length} correcciones (${malos} no se pudieron leer). «dif» negativa: la app puntúa peor lo que el barbero prefirió.`);
for (const [k, x] of [...cuenta].sort((a, b) => b[1].n - a[1].n)) console.log(`${String(x.n).padStart(4)}  ${k}  dif ${(x.dif / x.n).toFixed(1)}  ${JSON.stringify(x.tipos)} ${JSON.stringify(x.formas)}`);
