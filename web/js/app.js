import { CLAVES } from './idiomas/claves.js';
import { CORTES, BARBAS, corteDe, barbaDe, crecer, crecerBarba } from './cortes.js';
import { FORMAS, formas, medidasDe } from './forma.js';
import { POR_DEFECTO, SALUD, aconsejar, aconsejarBarba, puntuar } from './consejo.js';
import { retrato, plano, rostroDePuntos, rostroDeMedidas, PIELES, PELOS } from './dibujo.js';
import { OVALO, OJO_I, OJO_D, CEJA_I, CEJA_D, LABIO_A, LABIO_B } from './puntos.js';
import { BARBERIA } from './barberia.js';
import * as Ficha from './ficha.js';

const IDIOMAS = { es: 'Español', en: 'English', fr: 'Français', pt: 'Português', it: 'Italiano', ru: 'Русский', ja: '日本語', zh: '中文', hi: 'हिन्दी' };
const $ = (s, e = document) => e.querySelector(s), raiz = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

// ---- Lo guardado en el equipo ----
const lee = (k, d) => { try { return JSON.parse(localStorage.getItem('barbersistem.' + k)) ?? d; } catch { return d; } };
const pon = (k, v) => { try { localStorage.setItem('barbersistem.' + k, JSON.stringify(v)); return true; } catch { return false; } };
const aj = { idioma: '', grande: false, contraste: false, voz: false, ...lee('ajustes', {}) };
if (!IDIOMAS[aj.idioma]) aj.idioma = (navigator.languages || [navigator.language]).map(l => l.slice(0, 2)).find(l => IDIOMAS[l]) || 'es';

// ---- Idioma ----
let T = {};
async function hablar(l) {
  const t = (await import(`./idiomas/${l}.js`)).default.split('\n');
  T = Object.fromEntries(CLAVES.map((k, i) => [k, t[i]])); aj.idioma = l;
  document.documentElement.lang = l; document.title = 'BarberSistem · ' + T.lema;
}
const t = (k, v) => (T[k] || '').replace(/\{(\w)\}/g, (_, x) => v?.[x] ?? '');
const nom = c => aj.idioma === 'es' ? c.es : c.en;
const nuevoCaso = () => ({ med: medidasDe('ovalada'), forma: 'ovalada', r: { ...POR_DEFECTO, salud: [] }, piel: PIELES[2], pelo: PELOS[0], corte: null, barba: null, rostro: null, foto: null, tinta: true });
let E = nuevoCaso(), vista = 'inicio', cerrarCamara = null, consejo = null, girando = 0, cliente = null;

function ajustar() {
  document.documentElement.classList.toggle('grande', aj.grande); document.documentElement.classList.toggle('contraste', aj.contraste);
  pon('ajustes', aj);
}
let rAviso; function avisar(txt) { const a = $('#aviso'); a.textContent = txt; a.classList.add('ve'); clearTimeout(rAviso); rAviso = setTimeout(() => a.classList.remove('ve'), 3800); }
function decir(txt) { if (!aj.voz || !globalThis.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = aj.idioma; speechSynthesis.speak(u); }

// ---- Navegación ----
function ir(v, op = {}) {
  cerrarCamara?.(); cerrarCamara = null; clearInterval(girando);
  if (!op.atras && v !== vista) history.pushState({ v }, '');
  vista = v; raiz.className = 'v-' + v; raiz.innerHTML = VISTAS[v](); scrollTo(0, 0);
  DESPUES[v]?.(); if (!op.primera) $('h1', raiz)?.focus({ preventScroll: true });
}
addEventListener('popstate', e => { const d = $('dialog[open]'); if (d) d.close(); ir(VISTAS[e.state?.v] && (e.state.v !== 'lamina' || E.corte) ? e.state.v : 'inicio', { atras: true }); });

// ---- Piezas ----
const bt = (a, txt, c = '', ex = '') => `<button type="button" class="b ${c}" data-a="${a}" ${ex}>${txt}</button>`;
const cabeza = (tit, a = 'atras') => `<header class="cab">${bt(a, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg><span>${t('volver')}</span>`, 'plano')}<h1 tabindex="-1">${tit}</h1></header>`;
const opciones = (k, titulo, ops, val) => `<fieldset class="q"><legend>${titulo}</legend><div class="ops">${ops.map(([v, txt, dib]) => `<label class="op${dib ? ' dib' : ''}"><input type="radio" name="${k}" value="${v}" ${String(v) === String(val) ? 'checked' : ''}><span>${dib || ''}${txt}</span></label>`).join('')}</div></fieldset>`;
const ladoDe = () => (E.med.lado || 0) < 0 ? -1 : 1;
const pintar = (c, o = {}) => retrato({ rostro: E.rostro && (E.tinta || !o.foto) ? E.rostro : rostroDeMedidas(E.med), corte: c, barba: o.sem ? crecerBarba(barbaDe(E.barba), o.sem, E.r.barba) : barbaDe(o.barba ?? E.barba), tipo: E.r.tipo, piel: E.piel, pelo: E.pelo, ent: E.r.cabello, gafas: E.r.gafas && !(E.foto && E.tinta && o.foto), lado: ladoDe(), foto: o.foto && E.tinta ? E.foto : null, fondo: o.fondo, titulo: nom(c) });

// ---- Pantallas ----
const VISTAS = {
  inicio: () => `
<section class="tira">
  <div class="vineta marca"><img src="${BARBERIA.logo}" alt="${esc(BARBERIA.nombre)}" width="420" height="508"></div>
  <div class="vineta papel heroe" id="heroe"></div>
  <div class="vineta tinta dicho"><h1 tabindex="-1">${t('lema')}</h1><p>${t('intro')}</p>
    <div class="pila">${bt('escanear', t('escanear'), 'fuerte')}<label class="b"><input type="file" accept="image/*" id="archivo" class="oculto">${t('usarfoto')}</label>${bt('sincamara', t('sincamara'))}</div>
    <p class="menor">${t('privado')}</p></div>
</section>
<nav class="pie">${bt('album', t('album'), 'plano')}${bt('barbero', t('barbero'), 'plano')}${bt('ajustes', t('ajustes'), 'plano')}</nav>`,

  camara: () => `${cabeza(t('escanear'))}<section class="visor"><video playsinline muted></video><canvas></canvas><div class="barra"><i></i></div><p class="globo" role="status" aria-live="polite">${t('v_cargando')}</p></section>
<div class="fila">${bt('tomar', t('tomar'), 'fuerte')}${bt('sincamara', t('sincamara'))}</div>`,

  preguntas: () => { const r = E.r; return `${cabeza(t('cuentame'))}<form id="pre">
${E.frenteTapada ? `<p class="nota">${t('tapada')}</p>` : ''}
${E.rostro ? '' : opciones('forma', t('q_forma'), FORMAS.map(f => [f, t('f_' + f), siluetaDe(f)]), E.forma)}
${opciones('tipo', t('q_tipo'), ['liso', 'ondulado', 'rizado', 'afro'].map(x => [x, t('t_' + x), HEBRA[x]]), r.tipo)}
${opciones('largo', t('q_largo'), [0, 1, 2, 3].map(x => [x, t('l' + x)]), r.largo)}
${opciones('cat', t('q_cat'), [0, 1, 2].map(x => [x, t('c' + x)]), r.cat)}
${opciones('aire', t('q_aire'), [0, 1, 2, 3].map(x => [x, t('a' + x)]), r.aire)}
${opciones('tiempo', t('q_tiempo'), [0, 1, 2].map(x => [x, t('m' + x)]), r.tiempo)}
${opciones('barba', t('q_barba'), [0, 1, 2, 3].map(x => [x, t('b' + x)]), r.barba)}
${opciones('cabello', t('q_cabello'), [0, 1, 2].map(x => [x, t('h' + x)]), r.cabello)}
${opciones('coronilla', t('q_coronilla'), [0, 1].map(x => [x, t('k' + x)]), r.coronilla)}
${opciones('nuca', t('q_nuca'), ['plana', 'media', 'salida'].map(x => [x, t('n_' + x)]), r.nuca)}
${E.foto ? '' : opciones('piel', t('q_piel'), PIELES.map(c => [c, `<i class="mu" style="background:${c}"></i>`]), E.piel) + opciones('pelo', t('q_pelo'), PELOS.map(c => [c, `<i class="mu" style="background:${c}"></i>`]), E.pelo)}
<fieldset class="q"><legend>${t('q_salud')}</legend><div class="ops">${Object.keys(SALUD).map(k => `<label class="op"><input type="checkbox" name="salud" value="${k}" ${r.salud.includes(k) ? 'checked' : ''}><span>${t('s_' + k)}</span></label>`).join('')}<label class="op"><input type="checkbox" name="gafas" ${r.gafas ? 'checked' : ''}><span>${t('gafas')}</span></label></div></fieldset>
<div class="fijo"><button class="b fuerte">${t('ver')}</button></div></form>`; },

  lamina: () => `${cabeza(cliente ? t('ficha') : t('rostro'), 'atras')}<div class="hoja"><section class="vineta papel lamina"><div id="retrato"></div><label class="crece"><span>${t('crecida')}</span><output id="creceT">${t('hoy')}</output><input type="range" id="crece" min="0" max="8" step="1" value="0" aria-valuetext="${t('hoy')}"></label></section>
<section class="lado"><div id="tres" class="tres" role="radiogroup" aria-label="${t('catalogo')}"></div><div id="titulo" aria-live="polite"></div>
<div class="acc">${cliente ? '' : bt('qr', t('mostrar'), 'fuerte') + bt('whatsapp', t('enviar'))}${bt('reservar', t('reservar'))}</div>
<fieldset class="q"><legend>${t('barba')}</legend><div class="ops corr" id="barbas"></div></fieldset></section></div>
<div class="cols"><section class="vineta papel" id="ficha"></section><section class="vineta tinta" id="porque"></section></div>
${cliente ? VISTAS.trabajo() : `<div class="cols"><section class="vineta tinta" id="turostro"></section><section class="vineta azul" id="cuidado"></section></div>
<section class="sabias"><h2 class="oculto">${t('pocos')}</h2>${[1, 2, 3, 4, 5].map(i => `<details class="vineta"><summary><small>${t('todos')}</small>${t('x' + i)}</summary><div><small>${t('pocos')}</small><p>${t('y' + i)}</p></div></details>`).join('')}</section>
<div class="acc fin">${bt('guardar', t('guardar'))}${bt('imagen', t('lamina'))}${bt('recordar', t('recordar'))}${bt('nuevo', t('nuevo'))}</div>`}`,

  trabajo: () => `<section class="vineta azul trabajo">${cliente?.pidio && corteDe(cliente.pidio[0]) ? `<p>${t('pidio')}: <b>${esc(nom(corteDe(cliente.pidio[0])))} · ${t('bb_' + barbaDe(cliente.pidio[1]).id)}</b></p>` : ''}<h2>${t('revisar')}</h2>${[1, 2, 3, 4, 5].map(i => `<label class="chk"><input type="checkbox"><span>${t('w' + i)}</span></label>`).join('')}
<label class="campo">${t('nombre')}<input id="cNombre" maxlength="60" autocomplete="off" value="${esc(cliente?.nombre || '')}"></label><label class="campo">${t('nota')}<textarea id="cNota" rows="3" maxlength="600">${esc(cliente?.nota || '')}</textarea></label>${bt('guardarCliente', t('guardarcli'), 'fuerte')}</section>`,

  album: () => lista('album', t('album')),
  barbero: () => `${cabeza(t('barbero'))}<p class="nota">${t('barberotxt')}</p><form id="pegar" class="pegar"><label class="campo">${t('pegar')}<input id="enlace" inputmode="url" autocomplete="off"></label><button class="b fuerte">${t('abrir')}</button></form>${oficio().length ? `<section class="vineta tinta oficio"><p>${t('oficiotxt')}</p>${bt('oficio', `${t('oficio')} (${oficio().length})`)}</section>` : ''}${tarjetas('clientes')}`,

  ajustes: () => `${cabeza(t('ajustes'))}<form id="aju">${opciones('idioma', t('idioma'), Object.entries(IDIOMAS), aj.idioma)}
<fieldset class="q"><legend class="oculto">${t('ajustes')}</legend>${['grande', 'contraste', 'voz'].map(k => `<label class="chk"><input type="checkbox" name="${k}" ${aj[k] ? 'checked' : ''}><span>${t(k)}</span></label>`).join('')}</fieldset></form>
<p class="nota">BarberSistem ${esc(globalThis.BS_VERSION || '')} · MediaPipe (Apache 2.0) · Patua One, Archivo (OFL 1.1) · qrcode-generator (MIT)</p>`
};

const lista = (k, tit) => `${cabeza(tit)}<p class="nota">${t('vacio')}</p>${tarjetas(k)}`;
function tarjetas(k) {
  return `<div class="tarjetas">${lee(k, []).map((x, i) => { const f = Ficha.leer(x.f); if (!f) return ''; const c = corteDe(f.corte);
    return `<article class="vineta papel"><button type="button" class="abre" data-a="abrirGuardado" data-k="${k}" data-i="${i}">${retrato({ rostro: rostroDeMedidas(f.med), corte: c, barba: barbaDe(f.barba), tipo: f.r.tipo, piel: f.piel, pelo: f.pelo, ent: f.r.cabello, gafas: f.r.gafas, titulo: nom(c) })}<strong>${esc(x.nombre || nom(c))}</strong><small>${x.nombre ? esc(nom(c)) + ' · ' : ''}${new Date(x.d).toLocaleDateString(aj.idioma)}</small></button>${bt('borrar', t('borrar'), 'chico', `data-k="${k}" data-i="${i}"`)}</article>`; }).join('')}</div>`;
}

const siluetaDe = f => { const r = rostroDeMedidas(medidasDe(f)); return `<svg viewBox="-56 -40 112 132" aria-hidden="true"><path d="M${OVALO.map(i => r[i].map(n => Math.round(n * 1000) / 10).join(' ')).join('L')}Z"/></svg>`; };
const HEBRA = Object.fromEntries(Object.entries({ liso: 'M14 6v36M24 6v36M34 6v36', ondulado: 'M14 6q7 6 0 12t0 12 0 12M24 6q7 6 0 12t0 12 0 12M34 6q7 6 0 12t0 12 0 12', rizado: 'M12 8c14-6 14 10 2 8s2 16 4 8-14 4-3 9 10 8 2 8M30 8c14-6 14 10 2 8s2 16 4 8-14 4-3 9 10 8 2 8', afro: 'M12 8l5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3M23 8l5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3M34 8l5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3' }).map(([k, d]) => [k, `<svg viewBox="0 0 52 50" aria-hidden="true"><path d="${d}"/></svg>`]));

const DESPUES = {
  inicio() {
    const base = { rostro: rostroDeMedidas(medidasDe('ovalada')), barba: BARBAS[2], piel: PIELES[2], pelo: PELOS[0], titulo: '' }, pase = [['copete', 'liso'], ['cortina', 'liso'], ['rizosfade', 'rizado'], ['rayafade', 'liso'], ['mullet', 'ondulado'], ['afro', 'afro'], ['pompadour', 'liso'], ['crop', 'liso']];
    let i = 0; const pinta = () => { const h = $('#heroe'); if (h) h.innerHTML = retrato({ ...base, corte: corteDe(pase[i % pase.length][0]), tipo: pase[i % pase.length][1] }); i++; };
    pinta(); if (!quieto.matches) girando = setInterval(() => { if (!document.hidden) pinta(); }, 1700);
    $('#archivo').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) consentir(() => conFoto(f)); };
  },
  async camara() {
    const v = $('video'), c = $('canvas'), g = $('.globo'), b = $('.barra i'); let ult = '', cuando = 0;
    try {
      const { abrir } = await import('./escaner.js'); if (vista !== 'camara') return;
      const cerrar = await abrir(v, {
        aviso(que, p = 0) { b.style.transform = `scaleX(${p})`; const n = performance.now(); if (que !== ult && (n - cuando > 700 || que === 'bien')) { ult = que; cuando = n; g.textContent = t('v_' + que); decir(T['v_' + que]); } },
        malla: (p, w, h) => malla(c, p, w, h),
        toma(r) { navigator.vibrate?.(40); cerrarCamara = null; recibir(r); }
      });
      if (vista !== 'camara') cerrar(); else cerrarCamara = cerrar;
    } catch (e) { console.error(e); if (vista !== 'camara') return; g.textContent = ['NotAllowedError', 'NotFoundError', 'NotReadableError', 'TypeError'].includes(e.name) ? t('camno') : t('v_error'); }
  },
  preguntas() {
    $('#pre').onsubmit = e => { e.preventDefault(); const d = new FormData(e.target), r = E.r;
      for (const k of ['largo', 'cabello', 'coronilla', 'barba', 'tiempo', 'aire', 'cat']) r[k] = +d.get(k);
      r.tipo = d.get('tipo'); r.nuca = d.get('nuca'); r.gafas = d.has('gafas'); r.salud = d.getAll('salud');
      if (!E.rostro) { E.forma = d.get('forma'); E.med = medidasDe(E.forma); }
      if (!E.foto) { E.piel = d.get('piel'); E.pelo = d.get('pelo'); }
      E.corte = E.barba = null; ir('lamina'); };
  },
  lamina() { E.sem = 0; $('#crece').oninput = e => { E.sem = +e.target.value; retratar(); }; consejo = aconsejar(E.med, E.r); E.corte ||= consejo.tres[0][1].corte.id; escogerBarba(); lamina(true); },
  barbero() { $('#pegar').onsubmit = e => { e.preventDefault(); const f = Ficha.leer(($('#enlace').value.split('#f=')[1] || '').trim()); if (f) abrirFicha(f, { pidio: pedido(f) }); else avisar(t('malenlace')); }; },
  ajustes() { $('#aju').onchange = async e => { const x = e.target; if (x.name === 'idioma') await hablar(x.value); else aj[x.name] = x.checked; ajustar(); if (x.name === 'idioma') { ir('ajustes', { atras: true }); $(`[value=${aj.idioma}]`).focus(); } }; }
};

function escogerBarba() { E.barba ||= aconsejarBarba(E.med, E.r, corteDe(E.corte))[0].id; }

/** El retrato grande, hoy o dentro de unas semanas. */
function retratar() {
  const c = corteDe(E.corte), s = E.sem || 0, txt = s ? t('ensem', { n: s }) + (s >= c.sem ? ' · ' + t('yatoca') : '') : t('hoy');
  $('#retrato').innerHTML = pintar(crecer(c, s), { foto: true, sem: s }) + (E.foto ? `<div class="alterna">${bt('tinta', t('tinta'), 'chico', `aria-pressed="${E.tinta}"`)}${bt('dibujo', t('dibujo'), 'chico', `aria-pressed="${!E.tinta}"`)}</div>` : '');
  $('#creceT').textContent = txt; $('#crece').value = s; $('#crece').setAttribute('aria-valuetext', txt);
}

/** Todo lo de la lámina que cambia con el corte o la barba. */
function lamina(primera) {
  const c = corteDe(E.corte), b = barbaDe(E.barba), P = puntuar(c, E.med, E.r), tres = consejo.tres.some(([, x]) => x.corte.id === c.id) ? consejo.tres : [...consejo.tres.slice(0, 2), [null, P]];
  retratar();
  $('#titulo').innerHTML = `<h2>${esc(nom(c))}</h2><p class="corona"><b>${t('co_' + c.corona)}</b> ${t('cl_' + c.corona)}</p>`;
  $('#tres').innerHTML = tres.map(([k, x]) => `<button type="button" role="radio" aria-checked="${x.corte.id === c.id}" data-a="corte" data-id="${x.corte.id}">${pintar(x.corte, { fondo: false, barba: aconsejarBarba(E.med, E.r, x.corte)[0].id })}<span>${k ? t(k) : esc(nom(x.corte))}</span></button>`).join('') + `<button type="button" class="mas" data-a="catalogo"><b>+${CORTES.length - 3}</b><span>${t('catalogo')}</span></button>`;
  if (primera) $('#barbas').innerHTML = aconsejarBarba(E.med, { ...E.r, barba: Math.max(E.r.barba, barbaDe(E.barba).pide) }, c).map(x => `<label class="op"><input type="radio" name="bb" value="${x.id}" ${x.id === E.barba ? 'checked' : ''}><span>${t('bb_' + x.id)}</span></label>`).join('');
  $('#barbas').onchange = e => { E.barba = e.target.value; lamina(); };
  const bien = P.razones.filter(x => x.v > .8).slice(0, 5), mal = P.razones.filter(x => x.v < -1.5 && x.k !== 'catalogo').slice(0, 4), tope = Math.max(...P.razones.map(x => Math.abs(x.v)), 1);
  const rz = (x, m) => { const k = m && T['r_' + x.k + 'no'] ? x.k + 'no' : m && VUELTA[x.k] || x.k; return `<li class="${m ? 'mal' : ''}"><span>${t('r_' + k, { n: P.meses })}</span><i style="--p:${Math.max(.08, Math.abs(x.v) / tope).toFixed(2)}"></i></li>`; };
  $('#porque').innerHTML = `<h2>${t('porque')}</h2><ul class="raz">${bien.map(x => rz(x)).join('')}</ul>${mal.length ? `<h3>${t('ojo')}</h3><ul class="raz">${mal.map(x => rz(x, 1)).join('')}</ul>` : ''}<p class="menor">${t('honesto')}</p>`;
  const F = filas(c, b), g = guias(c);
  $('#ficha').innerHTML = `<h2>${t('ficha')}</h2><div class="fi">${plano(c, [cm(c), c.cm ? g : t('piel'), t('nuca')], E.r.nuca === 'plana')}<dl>${F.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div><p class="menor">${t('referencia')}</p>`;
  if ($('#turostro') && primera) {
    const fs = formas(E.med).slice(0, 3); $('#turostro').innerHTML = `<h2>${t('rostro')}</h2><p>${t('mezcla')}</p><div class="mez"><div>${siluetaDe(fs[0].k).replace(/<path.*\/>/, () => { const r = E.rostro || rostroDeMedidas(E.med); return `<path d="M${OVALO.map(i => r[i].map(n => Math.round(n * 1000) / 10).join(' ')).join('L')}Z"/>`; })}</div><ul class="raz">${fs.map(f => `<li><span>${t('f_' + f.k)} · ${Math.round(f.p * 100)}%</span><i style="--p:${f.p.toFixed(2)}"></i></li>`).join('')}</ul></div>${E.frenteTapada ? `<p class="menor">${t('tapada')}</p>` : ''}`;
    const s = E.r.salud.slice().sort((a, b) => SALUD[b] - SALUD[a]);
    $('#cuidado').innerHTML = `<h2>${t('cuidado')}</h2><ul class="cui">${s.map(k => `<li class="n${SALUD[k]}"><b>${t('s_' + k)}</b> ${t('u_' + k)}</li>`).join('')}<li>${t('u_base')}</li><li>${t('u_base2')}</li></ul><p class="menor">${t('noes')}</p>`;
  }
}
const VUELTA = { altura: 'sinaltura', sinaltura: 'altura', ancho: 'lados', lados: 'ancho', flequillo: 'despeja', despeja: 'flequillo' };
const cm = c => c.cm ? t('cm', { n: c.cm.toLocaleString(aj.idioma) }) : t('piel');
const gu = n => n === 0 ? t('piel') : n === .5 ? '½' : n === 1.5 ? '1½' : n;
const guias = c => c.guia[1] > 4 ? t('tijera') : c.guia[0] === c.guia[1] ? t('guia', { a: gu(c.guia[0]), b: gu(c.guia[1]) }) : t('guia', { a: gu(c.guia[0]), b: gu(c.guia[1]) });
function filas(c, b) {
  const srv = BARBERIA.servicio(c, b), [pr, mi] = BARBERIA.servicios[srv] || [0, 0];
  return [
    [t('arriba'), `${cm(c)}${c.cm > 1 ? '. ' + t('di_' + c.dir) : ''}${c.dir === 'raya' || c.dir === 'lado' ? '. ' + t(ladoDe() > 0 ? 'ladoI' : 'ladoD') : ''}`],
    [t('lados'), c.caida ? t('tijera') : c.cm ? guias(c) : t('piel')],
    c.fade && [t('degradado'), t('d' + c.fade)],
    [t('nuca'), t('nu_' + c.nuca)],
    b.id !== 'nada' && [t('barba'), `${t('bb_' + b.id)} · ${t('mm', { n: b.mm })}`],
    [t('retoque'), t('semanas', { n: c.sem })],
    [t('servicio'), `${esc(srv)} · ${pr ? '$' + pr.toLocaleString('es-CO') : t('sinprecio')} · ${mi} min`]
  ].filter(Boolean);
}

// ---- Cámara, foto y permiso ----
function malla(c, p, w, h) {
  if (c.width !== w) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.clearRect(0, 0, w, h); if (!p) return;
  x.strokeStyle = '#35c3dc'; x.lineWidth = w / 260; x.lineJoin = 'round';
  for (const l of [[...OVALO, OVALO[0]], OJO_I.flat(), OJO_D.flat(), CEJA_I, CEJA_D, [...LABIO_A, ...LABIO_B], [10, 168, 1, 152], [234, 1, 454], [172, 152, 397]]) { x.beginPath(); l.forEach((i, k) => x[k ? 'lineTo' : 'moveTo'](p[i].x * w, p[i].y * h)); x.stroke(); }
}
function consentir(sigue) {
  if (lee('permiso', false)) return sigue();
  dialogo(`<h2>${t('permisoT')}</h2><p>${t('permiso')}</p><p class="menor">${t('privado')}</p><div class="pila">${bt('si', t('aceptar'), 'fuerte')}${bt('no', t('noacepto'))}</div>`, a => { if (a === 'si') { pon('permiso', new Date().toISOString()); sigue(); } if (a === 'no') ir('preguntas'); });
}
function dialogo(html, al) {
  const d = document.createElement('dialog'); d.innerHTML = html; document.body.append(d); d.onclose = () => d.remove();
  d.onclick = e => { const b = e.target.closest('[data-a]'); if (e.target === d || b) { d.close(); if (b) al?.(b.dataset.a, b); } }; d.showModal(); return d;
}
async function conFoto(f) {
  avisar(t('v_cargando'));
  try { const r = await (await import('./escaner.js')).deArchivo(f); if (!r) return avisar(t('fotono')); recibir(r); if (r.girada) avisar(t('fotogirada')); }
  catch (e) { console.error(e); avisar(t('fotono')); }
}
function recibir(r) {
  E = nuevoCaso(); cliente = null;
  Object.assign(E, { med: r.medidas, rostro: rostroDePuntos(r.rostro), foto: r.foto, piel: r.piel, frenteTapada: r.frenteTapada }); if (r.pelo) E.pelo = r.pelo; ir('preguntas');
}

// ---- Compartir ----
const enlace = () => (location.protocol === 'https:' && location.hostname !== 'appassets.androidplatform.net' ? location.origin + location.pathname : BARBERIA.enlace) + '#f=' + Ficha.escribir(E);
const limpio = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
const textoFicha = () => `*BarberSistem* · ${nom(corteDe(E.corte))}\n` + filas(corteDe(E.corte), barbaDe(E.barba)).map(([k, v]) => `${k}: ${limpio(v)}`).join('\n') + `\n${enlace()}`;
const pedido = f => [f.corte, f.barba];
/** Lo que el barbero cambió, sin nombre ni notas: con esto se ajustan los pesos (tools/oficio.mjs). */
const oficio = () => lee('clientes', []).flatMap(x => { const f = Ficha.leer(x.f); return f && x.pidio && (x.pidio[0] !== f.corte || x.pidio[1] !== f.barba) ? [{ pidio: x.pidio, hizo: pedido(f), f: Ficha.escribir(f) }] : []; });
function abrirFicha(f, dato = {}) { cliente = dato; E = { ...nuevoCaso(), ...f }; ir('lamina'); }
function bajar(blob, nombre) {
  if (globalThis.BSNativo) { const l = new FileReader(); l.onload = () => BSNativo.compartir(nombre, blob.type, l.result.split(',')[1]); return l.readAsDataURL(blob); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}
async function imagen() {
  const c = corteDe(E.corte), W = 1080, H = 1500, k = document.createElement('canvas'), x = k.getContext('2d'); k.width = W; k.height = H;
  const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pintar(c, { foto: true }).replace('<svg ', '<svg width="1000" height="1283" ')); await i.decode(); await document.fonts.ready;
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.fillRect(40, 40, W - 80, 1090); x.save(); x.beginPath(); x.rect(40, 40, W - 80, 1090); x.clip(); x.drawImage(i, 40, 20, 1000, 1283); x.restore();
  const fam = getComputedStyle(raiz).getPropertyValue('--titulo'), cu = getComputedStyle(document.body).fontFamily;
  let tam = 82; do x.font = `${tam -= 2}px ${fam}`; while (x.measureText(nom(c)).width > W - 80); x.fillStyle = '#fff'; x.textBaseline = 'top'; x.fillText(nom(c), 40, 1160);
  x.font = `600 31px ${cu}`; x.fillStyle = '#35c3dc'; x.fillText(t('co_' + c.corona), 40, 1262); x.fillStyle = '#fff'; x.font = `28px ${cu}`;
  filas(c, barbaDe(E.barba)).slice(0, 3).forEach(([a, b], n) => { let s = `${a}: ${limpio(b)}`; while (x.measureText(s).width > W - 80) s = s.slice(0, -2); x.fillText(s, 40, 1314 + n * 42); });
  x.textAlign = 'right'; x.fillStyle = '#9a9aa0'; x.font = `24px ${cu}`; x.fillText(`BarberSistem · ${BARBERIA.nombre}`, W - 40, 1452);
  k.toBlob(b => bajar(b, `barbersistem-${c.id}.png`), 'image/png');
}
function recordar() {
  const c = corteDe(E.corte), d = new Date(Date.now() + c.sem * 6048e5), f = q => q.toISOString().slice(0, 10).replaceAll('-', ''), fin = new Date(+d + 864e5);
  bajar(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BarberSistem//ES', 'BEGIN:VEVENT', `UID:${Date.now()}@barbersistem`, `DTSTAMP:${f(new Date())}T000000Z`, `DTSTART;VALUE=DATE:${f(d)}`, `DTEND;VALUE=DATE:${f(fin)}`, `SUMMARY:${BARBERIA.nombre} · ${nom(c).replace(/([,;])/g, '\\$1')}`, `URL:${BARBERIA.reservas}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' }), 'barbersistem.ics');
}

// ---- Acciones ----
const HACE = {
  atras: () => history.state?.v ? history.back() : ir('inicio', { atras: true }),
  escanear: () => { cliente = null; consentir(() => ir('camara')); }, sincamara: () => { E = nuevoCaso(); cliente = null; ir('preguntas'); }, tomar: () => cerrarCamara?.ya?.(),
  album: () => ir('album'), barbero: () => ir('barbero'), ajustes: () => ir('ajustes'), nuevo: () => { E = nuevoCaso(); cliente = null; ir('inicio'); },
  corte: b => { E.corte = b.dataset.id; E.sem = 0; if (!cliente) { E.barba = null; escogerBarba(); } const f = document.activeElement?.dataset?.id; lamina(); const s = $(`#barbas [value=${E.barba}]`); if (s) s.checked = true; if (f) $(`#tres [data-id=${f}]`)?.focus(); },
  tinta: () => { E.tinta = true; lamina(); }, dibujo: () => { E.tinta = false; lamina(); },
  catalogo: () => dialogo(`<div class="cab"><h2>${t('catalogo')}</h2>${bt('x', t('cerrar'), 'plano')}</div><div class="cat">${consejo.lista.map(x => `<button type="button" data-a="corte" data-id="${x.corte.id}">${pintar(x.corte, { fondo: false })}<span>${esc(nom(x.corte))}</span><i style="--p:${x.va / 100}"></i></button>`).join('')}</div>`, (a, b) => { if (a === 'corte') { HACE.corte(b); scrollTo({ top: 0, behavior: quieto.matches ? 'auto' : 'smooth' }); } }).classList.add('ancho'),
  async qr() { const q = (await import('./qr.mjs')).default(0, 'M'); q.addData(enlace()); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    dialogo(`<h2>${t('mostrar')}</h2><svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR"><path fill="#fff" d="M-3-3h${n + 6}v${n + 6}h-${n + 6}z"/><path d="${d}"/></svg><p>${t('qrtexto')}</p>${bt('x', t('cerrar'))}`); },
  whatsapp: () => open(`https://wa.me/${BARBERIA.whatsapp}?text=${encodeURIComponent(textoFicha())}`, '_blank', 'noopener'),
  reservar: () => open(BARBERIA.reservas, '_blank', 'noopener'),
  guardar: () => { const l = lee('album', []); l.unshift({ d: Date.now(), f: Ficha.escribir(E) }); if (pon('album', l.slice(0, 60))) avisar(t('guardado')); },
  guardarCliente: () => { const l = lee('clientes', []), x = { d: Date.now(), f: Ficha.escribir(E), nombre: $('#cNombre').value.trim(), nota: $('#cNota').value.trim(), pidio: cliente.pidio }; if (cliente.i != null && l[cliente.i]) l.splice(cliente.i, 1); l.unshift(x); cliente = { ...x, i: 0 }; if (pon('clientes', l.slice(0, 500))) avisar(t('guardado')); },
  abrirGuardado: b => { const x = lee(b.dataset.k, [])[b.dataset.i], f = Ficha.leer(x?.f); if (!f) return; if (b.dataset.k === 'clientes') abrirFicha(f, { ...x, i: +b.dataset.i }); else { cliente = null; E = { ...nuevoCaso(), ...f }; ir('lamina'); } },
  borrar: b => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = t('borrarok'); return; } const l = lee(b.dataset.k, []); l.splice(+b.dataset.i, 1); pon(b.dataset.k, l); ir(vista, { atras: true }); },
  oficio: () => bajar(new Blob([JSON.stringify({ app: 'barbersistem', v: 1, casos: oficio() })], { type: 'application/json' }), 'barbersistem-oficio.json'),
  imagen: () => imagen().catch(console.error), recordar
};
raiz.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) HACE[b.dataset.a]?.(b); });

function deEnlace() { const f = Ficha.leer(location.hash.split('#f=')[1]); if (!f) return false; history.replaceState(null, '', location.pathname + location.search); abrirFicha(f, { pidio: pedido(f) }); return true; }
addEventListener('hashchange', deEnlace);

await hablar(aj.idioma); ajustar();
if (!deEnlace()) ir('inicio', { atras: true, primera: true });
if ('serviceWorker' in navigator && isSecureContext && location.protocol !== 'file:' && !globalThis.BSNativo) navigator.serviceWorker.register('./sw.js').catch(() => {});
