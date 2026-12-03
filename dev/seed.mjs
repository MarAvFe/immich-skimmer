// Seeds the throwaway dev Immich: admin user, sample pictures, one album. Safe to re-run.
// Usage: node seed.mjs [base-url]   (default http://localhost:2283)
import { deflateSync } from 'node:zlib';
import { existsSync, readFileSync } from 'node:fs';

const BASE = process.argv[2] || 'http://localhost:2283';
const VIDEO = process.argv[3] || 'immich/data/sample.mp4';
const DEV_USER = { email: 'dev@skimmer.test', password: 'skimmer-dev', name: 'Dev' }; // dev Immich only; also in test.mjs

async function api(path, { method = 'GET', body, token, form } = {}) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  if (body) headers['content-type'] = 'application/json';
  const r = await fetch(BASE + '/api' + path, { method, headers, body: form ?? (body && JSON.stringify(body)) });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

// A plain-colour PNG with diagonal stripes, so each sample is told apart at a glance.
function png(w, h, [r, g, b], seed) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y * (w * 3 + 1) + 1 + x * 3, shade = ((x + y + seed * 37) >> 5) & 1 ? 1 : 0.75;
    raw[o] = r * shade; raw[o + 1] = g * shade; raw[o + 2] = b * shade;
  }
  const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = ~0; for (const x of buf) c = table[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const chunk = (type, data) => {
    const t = Buffer.from(type), len = Buffer.alloc(4), c = Buffer.alloc(4);
    len.writeUInt32BE(data.length); c.writeUInt32BE(crc(Buffer.concat([t, data])));
    return Buffer.concat([len, t, data, c]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const COLORS = [[255, 107, 107], [255, 210, 63], [112, 214, 255], [122, 229, 130], [167, 139, 250], [255, 143, 199],
  [255, 169, 77], [66, 80, 175], [173, 203, 250], [80, 80, 80], [230, 230, 230], [0, 150, 136]];

await api('/auth/admin-sign-up', { method: 'POST', body: DEV_USER }).catch(e => { if (!/: 400 /.test(e.message)) throw e; }); // 400: admin exists
const { accessToken: token } = await api('/auth/login', { method: 'POST', body: DEV_USER });

const SAMPLE = 'Screenshots (sample)';
if (!(await api('/albums', { token })).some(a => a.albumName === SAMPLE)) {
  const ids = [];
  for (const [n, color] of COLORS.entries()) {
    const when = new Date(Date.UTC(2026, 10, 1 + n, 12)).toISOString(), form = new FormData();
    const [w, h] = n % 3 ? [1080, 2340] : [1920, 1080]; // phone and desktop screenshot shapes
    form.append('assetData', new Blob([png(w, h, color, n)], { type: 'image/png' }), `Screenshot_2026-11-${String(n + 1).padStart(2, '0')}.png`);
    form.append('fileCreatedAt', when); form.append('fileModifiedAt', when);
    form.append('deviceAssetId', `skimmer-seed-${n}`); form.append('deviceId', 'skimmer-seed');
    ids.push((await api('/assets', { method: 'POST', token, form })).id);
  }
  if (existsSync(VIDEO)) { // made by dev.sh with the ffmpeg inside the Immich container
    const when = new Date(Date.UTC(2026, 10, 20, 12)).toISOString(), form = new FormData();
    form.append('assetData', new Blob([readFileSync(VIDEO)], { type: 'video/mp4' }), 'Screen_recording_2026-11-20.mp4');
    form.append('fileCreatedAt', when); form.append('fileModifiedAt', when);
    form.append('deviceAssetId', 'skimmer-seed-video'); form.append('deviceId', 'skimmer-seed');
    ids.push((await api('/assets', { method: 'POST', token, form })).id);
  }
  await api('/albums', { method: 'POST', token, body: { albumName: SAMPLE, assetIds: ids } });
  console.log(`Seeded ${ids.length} photos and videos into "${SAMPLE}".`);
} else console.log(`"${SAMPLE}" already there; nothing to seed.`);
console.log(`Log in at ${BASE} as ${DEV_USER.email} / ${DEV_USER.password}`);
