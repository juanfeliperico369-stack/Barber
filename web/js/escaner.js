// La cámara y la visión. Todo corre en el equipo: la imagen nunca se envía ni se guarda.
import { enfrentar, medir, mediana, pose, P } from './medidas.js';
import { VISTA } from './dibujo.js';

const RUTAS = globalThis.BS_VISION || { lib: './vision/vision_bundle.mjs', js: './vision/vision_wasm_internal.js', wasm: './vision/vision_wasm_internal.wasm', cara: './vision/face_landmarker.task', pelo: './vision/hair_segmenter.tflite' };
const entera = r => new URL(r, document.baseURI).href;
let listo = null;

/** Carga los modelos una sola vez. Si el procesador gráfico falla, sigue con el normal. */
export function preparar() {
  return listo ||= (async () => {
    const v = await import(entera(RUTAS.lib));
    const fs = { wasmLoaderPath: entera(RUTAS.js), wasmBinaryPath: entera(RUTAS.wasm) };
    const con = async (C, modelo, extra) => {
      for (const delegate of ['GPU', 'CPU']) try { return await C.createFromOptions(fs, { baseOptions: { modelAssetPath: entera(modelo), delegate }, ...extra }); } catch (e) { if (delegate === 'CPU') throw e; }
    };
    const cara = await con(v.FaceLandmarker, RUTAS.cara, { runningMode: 'VIDEO', numFaces: 2 });
    const pelo = await con(v.ImageSegmenter, RUTAS.pelo, { runningMode: 'IMAGE', outputCategoryMask: true, outputConfidenceMasks: false });
    return { cara, pelo };
  })().catch(e => { listo = null; throw e; });
}

let reloj = 0;
const mirar = (cara, img) => cara.detectForVideo(img, reloj = Math.max(reloj + 1, Math.round(performance.now()))).faceLandmarks;

function brillo(img, w, h) {
  const c = brillo.c ||= new OffscreenCanvas(24, 24), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, w * .25, h * .2, w * .5, h * .6, 0, 0, 24, 24);
  const d = x.getImageData(0, 0, 24, 24).data; let s = 0;
  for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
  return s / 576;
}

/** Abre la cámara y avisa en cada cuadro. Toma la foto sola cuando la cara está de frente y quieta. */
export async function abrir(video, { aviso, malla, toma }) {
  const flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } } });
  let vivo = true;
  const cerrar = () => { vivo = false; flujo.getTracks().forEach(t => t.stop()); video.srcObject = null; };
  try {
    video.srcObject = flujo; await video.play();
    aviso('cargando');
    const { cara, pelo } = await preparar();
    if (!vivo) return cerrar;
    let tomas = [], ultimo = 0, previo = null, forzar = false;
    const paso = async t => {
      if (!vivo) return;
      if (t - ultimo > 60 && video.readyState >= 2) {
        ultimo = t;
        const w = video.videoWidth, h = video.videoHeight, caras = mirar(cara, video), p = caras[0];
        malla(p, w, h);
        let que = 'quieto';
        if (!p) que = 'sincara'; else if (caras.length > 1) que = 'uno';
        else {
          const m = enfrentar(p, w, h), g = pose(m), tam = m.escala / Math.min(w, h), cx = (p[P.pomI].x + p[P.pomD].x) / 2;
          const mov = previo ? Math.hypot((p[1].x - previo.x) * w, (p[1].y - previo.y) * h) / m.escala : 1; previo = p[1];
          const luz = brillo(video, w, h);
          if (luz < 45) que = 'luz'; else if (tam < .3) que = 'cerca'; else if (tam > .72) que = 'lejos';
          else if (Math.abs(cx - .5) > .16) que = 'centro'; else if (Math.abs(g.giro) > 9 || Math.abs(g.ladeo) > 10) que = 'frente';
          else if (g.cabeceo > 15) que = 'baja'; else if (g.cabeceo < -6) que = 'sube'; else if (mov > .035 && !forzar) que = 'quieto'; else que = 'bien';
          if (que === 'bien' || forzar) tomas.push(medir(m.pts)); else if (tomas.length) tomas = tomas.slice(2);
        }
        aviso(que, Math.min(1, tomas.length / 12));
        if (tomas.length >= 12 || (forzar && tomas.length)) {
          const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(video, 0, 0);
          const r = procesar(c, mirar(cara, c)[0] || p, pelo); cerrar();
          return toma({ ...r, medidas: { ...mediana(tomas), lado: r.medidas.lado } });
        }
      }
      requestAnimationFrame(t2 => paso(t2).catch(e => { cerrar(); aviso('error'); console.error(e); }));
    };
    requestAnimationFrame(t => paso(t).catch(e => { cerrar(); aviso('error'); console.error(e); }));
    cerrar.ya = () => { forzar = true; };
    return cerrar;
  } catch (e) { cerrar(); throw e; }
}

/** Una foto escogida por la persona. Devuelve null si no hay un rostro claro. */
export async function deArchivo(archivo) {
  const { cara, pelo } = await preparar();
  const b = await createImageBitmap(archivo, { imageOrientation: 'from-image' }), k = Math.min(1, 1280 / Math.max(b.width, b.height));
  const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close();
  mirar(cara, c); const p = mirar(cara, c)[0];
  if (!p) return null;
  const r = procesar(c, p, pelo);
  r.girada = Math.abs(r.pose.giro) > 16 || Math.abs(r.pose.cabeceo - 4) > 20;
  return r;
}

const med = a => { a.sort((x, y) => x - y); return a[a.length >> 1] ?? 0; };
const aHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

function procesar(canvas, puntos, segPelo) {
  const w = canvas.width, h = canvas.height, marco = enfrentar(puntos, w, h), pts = marco.pts, medidas = medir(pts);
  const v = i => [puntos[i].x * w, puntos[i].y * h];
  // afín que lleva la foto a las unidades del dibujo, haciendo coincidir pómulos, frente y mentón
  const [a, b, c, d, o] = [v(P.pomI), v(P.pomD), v(P.frente), v(P.menton), v(P.entrecejo)], q = i => [pts[i][0] * 100, pts[i][1] * 100];
  const u1 = [b[0] - a[0], b[1] - a[1]], u2 = [d[0] - c[0], d[1] - c[1]], [A, B, C, D] = [P.pomI, P.pomD, P.frente, P.menton].map(q);
  const w1 = [B[0] - A[0], B[1] - A[1]], w2 = [D[0] - C[0], D[1] - C[1]], det = u1[0] * u2[1] - u2[0] * u1[1];
  const M = [(w1[0] * u2[1] - w2[0] * u1[1]) / det, (w1[1] * u2[1] - w2[1] * u1[1]) / det, (w2[0] * u1[0] - w1[0] * u2[0]) / det, (w2[1] * u1[0] - w1[1] * u2[0]) / det];
  const K = 4, W = VISTA[2] * K, H = VISTA[3] * K, tx = (A[0] - M[0] * a[0] - M[2] * a[1]), ty = (A[1] - M[1] * a[0] - M[3] * a[1]);
  const lienzo = (src, suave) => { const L = document.createElement('canvas'); L.width = W; L.height = H; const x = L.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = suave; x.setTransform(M[0] * K, M[1] * K, M[2] * K, M[3] * K, (tx - VISTA[0]) * K, (ty - VISTA[1]) * K); x.drawImage(src, 0, 0, w, h); x.setTransform(1, 0, 0, 1, 0, 0); return L; };
  // pelo
  const res = segPelo.segment(canvas), mc = res.categoryMask, md = mc.getAsUint8Array(), mw = mc.width, mh = mc.height;
  const mk = document.createElement('canvas'); mk.width = mw; mk.height = mh; const mx = mk.getContext('2d'), im = mx.createImageData(mw, mh);
  for (let i = 0; i < md.length; i++) { im.data[i * 4 + 3] = md[i] ? 255 : 0; im.data[i * 4] = 255; } mx.putImageData(im, 0, 0); res.close?.();
  const foto = lienzo(canvas, true), pelo = lienzo(mk, true);
  const px = foto.getContext('2d').getImageData(0, 0, W, H), mp = pelo.getContext('2d').getImageData(0, 0, W, H).data;
  const en = (x, y) => (Math.round((y - VISTA[1]) * K) * W + Math.round((x - VISTA[0]) * K)) * 4;
  // color de la piel: mejillas y frente; color del pelo: la mediana de lo que el modelo marcó
  const S = [[], [], []], G = [[], [], []];
  for (const i of [50, 280, 205, 425, 151, 101, 330]) { const [cx, cy] = q(i); for (let y = -4; y <= 4; y += 1) for (let x = -4; x <= 4; x += 1) { const k = en(cx + x, cy + y); if (mp[k + 3] < 90) for (let j = 0; j < 3; j++) S[j].push(px.data[k + j]); } }
  let cuenta = 0;
  for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) { const k = (y * W + x) * 4; if (mp[k + 3] > 200) { cuenta++; for (let j = 0; j < 3; j++) G[j].push(px.data[k + j]); } }
  const piel = S[0].length > 30 ? S.map(med) : [200, 150, 115];
  const tienePelo = cuenta > 160, cp = tienePelo ? G.map(med).map(n => n * .82) : null;
  // ¿el pelo tapa la frente? Entonces el alto del rostro se estima, no se mide
  let tapa = 0; for (let y = 2; y < 26; y += 2) if (mp[en(0, C[1] + y) + 3] > 140) tapa++;
  return { rostro: pts, medidas, pose: pose(marco), piel: aHex(piel), pelo: cp && aHex(cp), frenteTapada: tapa > 5,
    foto: { url: entintar(px, mp, W, H, K, piel, C[1]), x: VISTA[0], y: VISTA[1], w: VISTA[2], h: VISTA[3] } };
}

/** De foto a tinta: luz local, tres tonos planos y trama de puntos en la sombra. */
function entintar(px, mp, W, H, K, piel, yF) {
  const n = W * H, L = new Float32Array(n), d = px.data;
  for (let i = 0; i < n; i++) L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
  const caja = (src, r) => { // desenfoque de caja separable
    const t = new Float32Array(n), o = new Float32Array(n);
    for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x < W; x++) { if (x + r < W) s += src[y * W + x + r]; if (x - r - 1 >= 0) s -= src[y * W + x - r - 1]; if (x >= 0) t[y * W + x] = s / (Math.min(W - 1, x + r) - Math.max(0, x - r) + 1); } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y < H; y++) { if (y + r < H) s += t[(y + r) * W + x]; if (y - r - 1 >= 0) s -= t[(y - r - 1) * W + x]; if (y >= 0) o[y * W + x] = s / (Math.min(H - 1, y + r) - Math.max(0, y - r) + 1); } }
    return o;
  };
  const fino = caja(caja(L, 2), 1), amplio = caja(caja(L, 34), 34), lp = piel[0] * .3 + piel[1] * .59 + piel[2] * .11;
  const out = new ImageData(W, H), o = out.data, claro = piel.map(v => v + (255 - v) * .22), medio = piel.map(v => v * .8);
  const corte = lp < 80 ? .7 : .66;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = i * 4, uy = y / K + VISTA[1];
    let r = fino[i] / (amplio[i] * .55 + lp * .45 + 1);
    // el pelo viejo que cae sobre la frente se cubre con piel: ahí va el corte nuevo
    if (mp[k + 3] > 110 && uy < yF + 34) r = 1;
    let c;
    if (r < corte) c = [11, 11, 12];
    else if (r < .87) { const gx = (x + y) % 11 - 5.5, gy = (x - y + 1100) % 11 - 5.5, R = (.87 - r) / (.87 - corte) * 5.4; c = gx * gx + gy * gy < R * R ? [11, 11, 12] : medio; }
    else c = r > 1.13 ? claro : piel;
    o[k] = c[0]; o[k + 1] = c[1]; o[k + 2] = c[2]; o[k + 3] = 255;
  }
  const L2 = document.createElement('canvas'); L2.width = W; L2.height = H; L2.getContext('2d').putImageData(out, 0, 0);
  return L2.toDataURL('image/jpeg', .86);
}
