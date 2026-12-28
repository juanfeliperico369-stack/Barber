// El ícono es un retrato de la propia app. Necesita Playwright (solo para volver a generar los PNG).
import fs from 'node:fs'; import { createRequire } from 'node:module';
import { retrato, rostroDeMedidas, PIELES, PELOS } from '../web/js/dibujo.js'; import { corteDe, barbaDe } from '../web/js/cortes.js'; import { medidasDe } from '../web/js/forma.js';
const { chromium } = createRequire(import.meta.url)('playwright');
let s = retrato({ rostro: rostroDeMedidas(medidasDe('ovalada')), corte: corteDe('copete'), barba: barbaDe('corta'), tipo: 'liso', piel: PIELES[2], pelo: PELOS[0], titulo: 'BarberSistem' });
s = s.replace(/viewBox="[^"]+"/, 'viewBox="-104 -108 208 208"').replace(/(<\/defs>)/, '$1<rect x="-110" y="-110" width="220" height="220" fill="#fff"/>');
const d = new URL('../web/icono/', import.meta.url), A = new URL('../android/app/src/main/res/', import.meta.url); fs.writeFileSync(new URL('icono.svg', d), s);
const b = await chromium.launch(), p = await b.newPage();
const saca = async (n, f, forma = '') => { await p.setViewportSize({ width: n, height: n }); await p.setContent(`<body style="margin:0;background:transparent"><div style="width:${n}px;height:${n}px;overflow:hidden;${forma}">${s.replace('<svg ', `<svg width="${n}" height="${n}" `)}</div>`); await p.screenshot({ path: f.pathname, omitBackground: true }); };
await saca(192, new URL('icono-192.png', d)); await saca(512, new URL('icono-512.png', d));
if (fs.existsSync(A)) { for (const x of ['mipmap-xxxhdpi', 'drawable-nodpi']) fs.mkdirSync(new URL(x + '/', A), { recursive: true }); await saca(192, new URL('mipmap-xxxhdpi/icono.png', A), 'border-radius:22%'); await saca(432, new URL('drawable-nodpi/icono_frente.png', A)); }
await b.close();
