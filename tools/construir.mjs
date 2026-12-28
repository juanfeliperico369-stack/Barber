// web/ → dist/web (para publicar) y dist/BarberSistem.html (todo en un solo archivo, con los modelos adentro).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const R = path.resolve(import.meta.dirname, '..'), W = path.join(R, 'web'), D = path.join(R, 'dist'), S = path.join(D, 'web');
const { version } = JSON.parse(fs.readFileSync(path.join(R, 'package.json')));
fs.rmSync(S, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true }); fs.cpSync(W, S, { recursive: true });
const lista = fs.readdirSync(S, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.relative(S, path.join(e.parentPath, e.name)).replaceAll('\\', '/')).sort();
const casco = lista.filter(f => !f.startsWith('vision/') && f !== 'sw.js');
const huella = l => { const h = crypto.createHash('sha256'); l.forEach(f => h.update(f).update(fs.readFileSync(path.join(S, f)))); return h.digest('hex').slice(0, 10); };
const edita = (f, g) => fs.writeFileSync(path.join(S, f), g(fs.readFileSync(path.join(S, f), 'utf8')));
const marca = `<script>globalThis.BS_VERSION=${JSON.stringify(version)}</script>`, sha = 'sha256-' + crypto.createHash('sha256').update(marca.slice(8, -9)).digest('base64');
edita('index.html', s => s.replace("script-src 'self'", `script-src 'self' '${sha}'`).replace('<script type="module"', marca + '\n<script type="module"'));
edita('sw.js', s => s.replace('__VERSION__', `${version}-${huella(casco)}`).replace('__VISION__', huella(lista.filter(f => f.startsWith('vision/')))).replace('/*LISTA*/[]/*FIN*/', JSON.stringify(['./', ...casco.filter(f => f !== 'index.html')])));

// Para el APK: lo mismo, sin lo que solo usa un navegador
const A = path.join(D, 'android'); fs.rmSync(A, { recursive: true, force: true }); fs.cpSync(S, A, { recursive: true }); for (const f of ['sw.js', 'manifest.webmanifest', 'icono/icono-192.png', 'icono/icono-512.png']) fs.rmSync(path.join(A, f));

// Un solo archivo: cada módulo va como data: en un mapa de importaciones
const lee = f => fs.readFileSync(path.join(W, f)), b64 = f => lee(f).toString('base64'), tipo = { svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2' };
const uri = f => `data:${tipo[f.split('.').pop()]};base64,${b64(f)}`, mapa = {};
for (const f of casco.filter(f => /\.m?js$/.test(f))) {
  const dir = path.posix.dirname(f), s = lee(f).toString().replace(/((?:from|import)\s*\(?\s*)(['"`])(\.{1,2}\/[^'"`]+)\2/g, (_, a, q, r) => `${a}${q}bs/${path.posix.join(dir, r)}${q}`);
  mapa['bs/' + f] = 'data:text/javascript;base64,' + Buffer.from(f === 'js/barberia.js' ? s.replace("'./icono/barberia.png'", JSON.stringify(uri('icono/barberia.png'))) : s).toString('base64');
}
const css = lee('estilo.css').toString().replace(/url\((letras\/[^)]+)\)/g, (_, f) => `url(${uri(f)})`);
const V = { lib: ['vision/vision_bundle.mjs', 'text/javascript'], js: ['vision/vision_wasm_internal.js', 'text/javascript'], wasm: ['vision/vision_wasm_internal.wasm', 'application/wasm'], cara: ['vision/face_landmarker.task', 'application/octet-stream'], pelo: ['vision/hair_segmenter.tflite', 'application/octet-stream'] };
const html = lee('index.html').toString().replace(/<meta http-equiv="Content-Security-Policy".*>\n/, '').replace(/<link rel="(manifest|apple-touch-icon)".*>\n/g, '').replace('icono/icono.svg', uri('icono/icono.svg'))
  .replace('<link rel="stylesheet" href="estilo.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="js/app.js"></script>', () => Object.entries(V).map(([k, [f]]) => `<script type="text/plain" id="v-${k}">${b64(f)}</script>`).join('\n') + `
<script>globalThis.BS_VERSION=${JSON.stringify(version)};{let m;Object.defineProperty(globalThis,'BS_VISION',{get(){return m||=Object.fromEntries(${JSON.stringify(Object.entries(V).map(([k, [, t]]) => [k, t]))}.map(([k,t])=>[k,URL.createObjectURL(new Blob([Uint8Array.from(atob(document.getElementById('v-'+k).textContent),c=>c.charCodeAt(0))],{type:t}))]))}})}</script>
<script type="importmap">${JSON.stringify({ imports: mapa })}</script>\n<script type="module">import 'bs/js/app.js'</script>`);
fs.writeFileSync(path.join(D, 'BarberSistem.html'), html);
console.log(`BarberSistem ${version}: dist/web (${lista.length} archivos) y dist/BarberSistem.html (${(html.length / 1048576).toFixed(1)} MB)`);
