// Saca del modelo canónico de MediaPipe (Apache 2.0) solo los puntos que se dibujan → web/js/base.js
// Uso: node tools/base.mjs canonical_face_model.obj
import fs from 'node:fs';
import { enfrentar, medir } from '../web/js/medidas.js';
const v = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(l => l.startsWith('v ')).map(l => l.split(' ').slice(1).map(Number)).map(([x, y, z]) => ({ x, y: -y, z: -z }));
const { pts } = enfrentar(v, 1, 1);
const { INDICES } = await import('../web/js/puntos.js');
const o = Object.fromEntries(INDICES.map(i => [i, pts[i].slice(0, 2).map(n => +n.toFixed(4))]));
fs.writeFileSync(new URL('../web/js/base.js', import.meta.url), `// Generado por tools/base.mjs. Rostro neutro de partida.\nexport const BASE = ${JSON.stringify(o)};\nexport const BASE_MED = ${JSON.stringify(medir(pts), (k, n) => typeof n === 'number' ? +n.toFixed(4) : n)};\n`);
