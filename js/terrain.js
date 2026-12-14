// Shared geography for the 3D world and the 2D chart map.
// North is -z, east is +x. Everything here is procedural and original.

export const MAP = { minX: -100, maxX: 135, minZ: -150, maxZ: 140 };
MAP.w = MAP.maxX - MAP.minX;
MAP.d = MAP.maxZ - MAP.minZ;

export const LOCATIONS = [
  { id: 'wall',         section: 'hero',         name: 'The Wall',       region: 'The North',     x: 0,   z: -105 },
  { id: 'winterfell',   section: 'about',        name: 'Winterfell',     region: 'The North',     x: -6,  z: -48 },
  { id: 'kingslanding', section: 'experience',   name: "King's Landing", region: 'The Crownlands', x: 18,  z: 28 },
  { id: 'dragonstone',  section: 'projects',     name: 'Dragonstone',    region: 'The Narrow Sea', x: 50,  z: 6 },
  { id: 'braavos',      section: 'skills',       name: 'Braavos',        region: 'Free Cities',   x: 92,  z: -34 },
  { id: 'oldtown',      section: 'education',    name: 'Oldtown',        region: 'The Reach',     x: -28, z: 88 },
  { id: 'redkeep',      section: 'achievements', name: 'The Red Keep',   region: 'The Crownlands', x: 4,   z: 6 },
  { id: 'ravenry',      section: 'contact',      name: 'The Ravenry',    region: 'The Western Coast', x: -54, z: -10 },
];
export const LOC = Object.fromEntries(LOCATIONS.map(l => [l.id, l]));

/* ---------- noise ---------- */
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, oct = 4) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { s += vnoise(x * f, y * f) * a; n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}
function ridged(x, y) {
  let s = 0, a = 0.55, f = 1;
  for (let i = 0; i < 4; i++) { const n = 1 - Math.abs(vnoise(x * f, y * f) * 2 - 1); s += n * n * a; a *= 0.5; f *= 2.1; }
  return s;
}
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;

/* ---------- land shape ---------- */
// [cx, cz, rx, rz]
const BLOBS = [
  [0, -128, 46, 22], [0, -98, 58, 38], [-4, -66, 50, 30], [4, -32, 42, 34],
  [6, 8, 36, 30], [14, 30, 28, 22], [-8, 48, 40, 32], [-18, 84, 40, 30],
  [54, 2, 16, 16], [92, -34, 15, 10], [-58, -12, 11, 9], [-62, -46, 7, 6], [78, 52, 8, 6],
];

// [x, z, targetHeight, innerRadius, outerRadius]
const SITES = [
  [-6, -48, 4.2, 20, 34],
  [4, 6, 17, 17, 31],
  [50, 6, 10, 9, 17],
  [92, -34, 2.6, 12, 19],
  [-28, 88, 5, 14, 24],
  [-54, -10, 19, 5, 11],
  [18, 28, 7, 6, 12],
];

const bump = (x, z, cx, cz, amp, s) => amp * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));

export function landMask(x, z) {
  const wx = x + (fbm(x * 0.025 + 11, z * 0.025, 3) - 0.5) * 30;
  const wz = z + (fbm(x * 0.025, z * 0.025 + 7, 3) - 0.5) * 30;
  let m = 0;
  for (let i = 0; i < BLOBS.length; i++) {
    const b = BLOBS[i];
    const e = Math.exp(-(((wx - b[0]) / b[2]) ** 2 + ((wz - b[1]) / b[3]) ** 2) * 1.5);
    if (e > m) m = e;
  }
  return m;
}

export function heightAt(x, z) {
  const m = landMask(x, z);
  const land = smooth(0.30, 0.6, m);
  const rough = fbm(x * 0.06, z * 0.06, 5);
  const detail = fbm(x * 0.2 + 50, z * 0.2, 3);
  const region = smooth(0.5, 0.75, fbm(x * 0.018 + 4, z * 0.018 + 4, 3));
  const north = smooth(-40, -115, z);
  const rid = ridged(x * 0.03 + 9, z * 0.03 + 2);
  let hl = (1.4 + rough * 5 + detail * 0.9 + (region * 0.8 + north * 0.9) * rid * rid * 20) * smooth(0.3, 0.8, m);
  const seabed = -(1 - smooth(0, 0.35, m)) * 11 - 0.8;
  let h = mix(seabed, hl, land);

  h += bump(x, z, 59, -3, 22, 8) * smooth(0.2, 0.6, m + 0.2);      // Dragonmont
  h += bump(x, z, -54, -10, 10, 6);                                  // Ravenry crag
  h += bump(x, z, 4, 6, 7, 12);                                      // Red Keep hill

  for (let i = 0; i < SITES.length; i++) {
    const s = SITES[i];
    const d = Math.hypot(x - s[0], z - s[1]);
    const w = 1 - smooth(s[3], s[4], d);
    if (w > 0) h = mix(h, s[2], w);
  }
  // The Wall: a flattened east-west strip
  const wallW = (1 - smooth(5, 20, Math.abs(z + 105))) * (1 - smooth(48, 72, Math.abs(x)));
  if (wallW > 0) h = mix(h, 6, wallW);
  return h;
}

export function groundY(id) { const l = LOC[id]; return heightAt(l.x, l.z); }

/* ---------- 2D chart map (same geography as the 3D world) ---------- */
export function drawMap(canvas, { scale = 1.6, tint = 'dark' } = {}) {
  const W = Math.round(MAP.w * scale), H = Math.round(MAP.d * scale);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const g = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    const z = MAP.minZ + (j / (H - 1)) * MAP.d;
    for (let i = 0; i < W; i++) g[j * W + i] = heightAt(MAP.minX + (i / (W - 1)) * MAP.w, z);
  }
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const k = j * W + i, h = g[k];
      const hx = g[j * W + Math.min(W - 1, i + 1)] - g[j * W + Math.max(0, i - 1)];
      const hz = g[Math.min(H - 1, j + 1) * W + i] - g[Math.max(0, j - 1) * W + i];
      const shade = Math.max(-1, Math.min(1, (-hx - hz) * 0.35));
      const z = MAP.minZ + (j / (H - 1)) * MAP.d;
      let r, gg, b;
      if (h < 0.15) {
        const t = Math.min(1, -h / 9);
        r = 36 - 22 * t; gg = 62 - 30 * t; b = 70 - 28 * t;
      } else {
        const north = smooth(-60, -105, z);
        const hi = smooth(5, 20, h);
        r = mix(176, 120, hi); gg = mix(158, 104, hi); b = mix(112, 82, hi);
        r = mix(r, 226, north * (0.5 + hi * 0.5)); gg = mix(gg, 234, north * (0.5 + hi * 0.5)); b = mix(b, 242, north * (0.5 + hi * 0.5));
        const coast = 1 - smooth(0.15, 0.9, h);
        r = mix(r, 70, coast * 0.5); gg = mix(gg, 60, coast * 0.5); b = mix(b, 48, coast * 0.5);
        r += shade * 38; gg += shade * 36; b += shade * 30;
      }
      const o = k * 4;
      d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // faint chart graticule
  ctx.strokeStyle = 'rgba(214,180,106,.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += W / 8) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += H / 10) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  return { W, H };
}

export const toMapPct = (x, z) => ({ left: ((x - MAP.minX) / MAP.w) * 100, top: ((z - MAP.minZ) / MAP.d) * 100 });
