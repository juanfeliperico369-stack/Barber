// Comprobación de un segundo: textos completos, conexiones entre archivos, dibujos sin huecos, ficha de ida y vuelta.
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
import { CLAVES } from '../web/js/idiomas/claves.js'; import { CORTES, BARBAS, crecer, crecerBarba } from '../web/js/cortes.js'; import { BARBERIA } from '../web/js/barberia.js';
import { FORMAS, formas, medidasDe } from '../web/js/forma.js'; import { POR_DEFECTO, SALUD, aconsejar, aconsejarBarba, puntuar } from '../web/js/consejo.js';
import { retrato, plano, rostroDeMedidas, PIELES, PELOS } from '../web/js/dibujo.js'; import * as Ficha from '../web/js/ficha.js';
const W = path.resolve(import.meta.dirname, '../web'), app = fs.readFileSync(W + '/js/app.js', 'utf8');
assert.equal(new Set(CLAVES).size, CLAVES.length, 'clave repetida');
const L = fs.readdirSync(W + '/js/idiomas').filter(f => f !== 'claves.js').map(f => f.slice(0, 2)); let base;
for (const l of ['es', ...L.filter(x => x !== 'es')]) {
  const t = (await import(`../web/js/idiomas/${l}.js`)).default.split('\n'); assert.equal(t.length, CLAVES.length, l); base ||= t;
  t.forEach((s, i) => { assert.ok(s.trim(), `${l}.${CLAVES[i]} vacía`); assert.deepEqual((s.match(/\{\w\}/g) || []).sort(), (base[i].match(/\{\w\}/g) || []).sort(), `${l}.${CLAVES[i]}`); });
}
for (const [, k] of app.matchAll(/\bt\('(\w+)'[,)]/g)) if (!/_$/.test(k)) assert.ok(CLAVES.includes(k) || ['f_', 't_'].includes(k), 'falta el texto ' + k);
for (const [, a] of app.matchAll(/bt\('(\w+)'/g)) assert.ok(new RegExp(`\\b${a}(:|\\(|,|\\s)`).test(app.slice(app.indexOf('const HACE'))) || ['si', 'no', 'x'].includes(a), 'botón sin acción ' + a);
const TIPOS = ['liso', 'ondulado', 'rizado', 'afro']; let dib = 0;
for (const f of FORMAS) { const m = medidasDe(f); assert.equal(formas(m)[0].k, f);
  for (const c of CORTES) for (const tipo of TIPOS) { const s = retrato({ rostro: rostroDeMedidas(m), corte: c, barba: BARBAS[dib++ % BARBAS.length], tipo, piel: PIELES[1], pelo: PELOS[1], ent: dib % 3, gafas: dib % 2 }); assert.ok(!/NaN|undefined|Infinity/.test(s), `${f} ${c.id} ${tipo}`); } }
for (const c of CORTES) { assert.ok(!/NaN|undefined/.test(plano(c, ['a', 'b', 'c'], false))); assert.ok(CLAVES.includes('co_' + c.corona) && CLAVES.includes('di_' + c.dir) && CLAVES.includes('nu_' + c.nuca), c.id); for (const b of BARBAS) assert.ok(BARBERIA.servicios[BARBERIA.servicio(c, b)], c.id); }
for (const k of Object.keys(SALUD)) assert.ok(CLAVES.includes('s_' + k) && CLAVES.includes('u_' + k));
const vistas = new Set(); let n = 0;
for (const f of FORMAS) for (const tipo of TIPOS) for (const cabello of [0, 1, 2]) for (const cat of [0, 1, 2]) for (const aire of [0, 1, 2, 3]) for (const largo of [0, 2, 3]) {
  const r = { ...POR_DEFECTO, tipo, cabello, cat, aire, largo, coronilla: cabello === 2 ? 1 : 0, salud: n++ % 5 ? [] : ['hongo', 'tirones', 'granitos'] }, a = aconsejar(medidasDe(f), r);
  assert.equal(new Set(a.tres.map(x => x[1].corte.id)).size, 3); a.tres.forEach(x => vistas.add(x[1].corte.id)); assert.ok(aconsejarBarba(medidasDe(f), r, a.tres[0][1].corte).length);
  a.lista.forEach(x => x.razones.forEach(z => { if (z.k !== 'catalogo') assert.ok(CLAVES.includes('r_' + z.k), z.k); }));
}
const E = { med: { ...medidasDe('cuadrada'), lado: -.12 }, r: { ...POR_DEFECTO, tipo: 'rizado', gafas: true, salud: ['hongo'] }, corte: 'crop', barba: 'corta', piel: '#aabbcc', pelo: '#112233' };
for (const c of CORTES) { let ant = c; for (let k = 1; k <= 8; k++) { const g = crecer(c, k); assert.ok(g.cm > ant.cm && g.fade <= ant.fade && g.gl >= ant.gl, 'crecer ' + c.id); ant = g; for (const tipo of TIPOS) assert.ok(!/NaN|undefined|Infinity/.test(retrato({ rostro: rostroDeMedidas(medidasDe('redonda')), corte: g, barba: crecerBarba(BARBAS[k % BARBAS.length], k, 3), tipo, piel: PIELES[1], pelo: PELOS[1], ent: k % 3 })), `crecer ${c.id} ${k} ${tipo}`); } }
const v = Ficha.leer(Ficha.escribir(E)); assert.equal(v.corte, 'crop'); assert.equal(v.r.tipo, 'rizado'); assert.ok(Math.abs(v.med.largo - E.med.largo) < .001 && v.med.lado === -.12); assert.deepEqual(v.r.salud, [], 'la salud no viaja');
for (const malo of ['', '1.2.3', '<img>', '1' + '.x'.repeat(21), Ficha.escribir(E).replace('crop', '"><b')]) assert.equal(Ficha.leer(malo), null);
for (const f of fs.readdirSync(W + '/js', { recursive: true }).filter(f => /\.js$/.test(f))) for (const [, r] of fs.readFileSync(path.join(W, 'js', f), 'utf8').matchAll(/(?:from|import\()\s*'(\.[^']+)'/g)) assert.ok(fs.existsSync(path.join(W, 'js', path.dirname(f), r)), `${f} → ${r}`);
console.log(`Bien: ${L.length} idiomas × ${CLAVES.length} textos, ${dib} retratos, ${n} consultas (${vistas.size} de ${CORTES.length} cortes salen recomendados), ficha de ida y vuelta.`);
