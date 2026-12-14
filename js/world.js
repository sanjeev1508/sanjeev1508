// The interactive Westeros-inspired world. One persistent Three.js scene;
// scrolling flies the camera between kingdoms. All geometry is procedural.
import * as THREE from '../vendor/three.module.min.js';
import { MAP, LOC, LOCATIONS, heightAt, groundY, smooth, mix, fbm } from './terrain.js';

export const INTRO = { text1: 0.6, text2: 2.7, title: 4.4, swoop: 5.9, end: 8.2 };
const ZONE_IDS = ['wall', 'winterfell', 'kingslanding', 'dragonstone', 'braavos', 'oldtown', 'redkeep', 'ravenry'];

const hex = (h) => new THREE.Color(h);

/* Per-kingdom atmosphere: sky, fog, light, water, and which weather belongs there. */
const ENV = [
  /* 0 Wall */        { top: 0x101c30, hor: 0x7f9bb8, fog: 0x7792ae, fd: 0.0105, sun: 0xcfe3ff, si: 2.0, dir: [-0.6, 0.3, 0.5], hs: 0x8fa9c8, hg: 0x2d3846, hi: 0.5, stars: 0.0, deep: 0x16303f, shal: 0x5d8796, w: { snow: 1.0, ember: 0, dust: 0, mist: 0.35 } },
  /* 1 Winterfell */  { top: 0x141f31, hor: 0x76889f, fog: 0x667990, fd: 0.0125, sun: 0xffc9a0, si: 1.5, dir: [0.7, 0.28, 0.4], hs: 0x8fa2bd, hg: 0x3b4350, hi: 0.85, stars: 0.15, deep: 0x14293a, shal: 0x4d7585, w: { snow: 0.8, ember: 0.05, dust: 0, mist: 0.45 } },
  /* 2 King's Landing */ { top: 0x2b3453, hor: 0xf2a566, fog: 0xc99568, fd: 0.0078, sun: 0xffc07a, si: 3.4, dir: [-0.8, 0.32, -0.5], hs: 0xffd9a8, hg: 0x5a4636, hi: 1.0, stars: 0.0, deep: 0x1c3a46, shal: 0x6e9a97, w: { snow: 0, ember: 0.3, dust: 0.1, mist: 0 } },
  /* 3 Dragonstone */ { top: 0x100d13, hor: 0x8a4430, fog: 0x5a3a36, fd: 0.011, sun: 0xff8a4a, si: 1.5, dir: [-0.6, 0.18, 0.7], hs: 0x80605a, hg: 0x2a1b1b, hi: 0.8, stars: 0.0, deep: 0x2a2428, shal: 0x6a5256, w: { snow: 0, ember: 1.0, dust: 0, mist: 0.4 } },
  /* 4 Braavos */     { top: 0x0b1e27, hor: 0x438f8c, fog: 0x2f6a69, fd: 0.0105, sun: 0xffd18f, si: 1.5, dir: [-0.7, 0.22, 0.5], hs: 0x74b6b2, hg: 0x2f3b33, hi: 0.95, stars: 0.35, deep: 0x0d2f35, shal: 0x3a8f8c, w: { snow: 0, ember: 0.08, dust: 0, mist: 1.0 } },
  /* 5 Oldtown */     { top: 0x070a15, hor: 0x2e2744, fog: 0x1d1a33, fd: 0.0115, sun: 0x93a8ff, si: 0.7, dir: [0.4, 0.6, -0.4], hs: 0x4f5a86, hg: 0x2b2a2c, hi: 0.75, stars: 1.0, deep: 0x0c1a2b, shal: 0x2d4a5e, w: { snow: 0, ember: 0.05, dust: 1.0, mist: 0.1 } },
  /* 6 Red Keep */    { top: 0x120a08, hor: 0x80501f, fog: 0x2f1d12, fd: 0.0135, sun: 0xffb347, si: 2.6, dir: [0.2, 0.5, 0.9], hs: 0xb9854f, hg: 0x2a1812, hi: 0.8, stars: 0.0, deep: 0x1b2d36, shal: 0x5a7f84, w: { snow: 0, ember: 0.85, dust: 0.45, mist: 0 } },
  /* 7 Ravenry */     { top: 0x090a20, hor: 0x32346e, fog: 0x1c1d42, fd: 0.0115, sun: 0x9a98ff, si: 0.8, dir: [0.5, 0.5, 0.3], hs: 0x5a5ca8, hg: 0x1f1f2d, hi: 0.8, stars: 0.9, deep: 0x16264c, shal: 0x4468a0, w: { snow: 0, ember: 0.05, dust: 0.2, mist: 0.5 } },
].map(e => ({ ...e, topC: hex(e.top), horC: hex(e.hor), fogC: hex(e.fog), sunC: hex(e.sun), hsC: hex(e.hs), hgC: hex(e.hg), deepC: hex(e.deep), shalC: hex(e.shal), dirV: new THREE.Vector3(...e.dir).normalize() }));

/* Camera shots. p/t are offsets from each kingdom's ground point; sx/sy shift the subject on screen
   so it sits beside the text panel. */
const SHOTS = [
  { p: [24, 15, 40], t: [-4, 12, -2], sx: 0.0, sy: 0.0 },
  { p: [34, 21, 38], t: [-3, 9, 0], sx: 0.2, sy: 0.0 },
  { p: [-4, 34, 50], t: [-6, 14, -14], sx: 0.2, sy: 0.0 },
  { p: [36, 20, 44], t: [-4, 10, -2], sx: 0.2, sy: 0.0 },
  { p: [16, 15, 44], t: [-2, 13, 0], sx: 0.0, sy: 0.14 },
  { p: [30, 24, 40], t: [0, 20, 0], sx: -0.2, sy: 0.0 },
  { p: [1, 5.2, 21], t: [0, 7.4, 0], sx: 0.0, sy: 0.16 },
  { p: [24, 26, 32], t: [0, 24, 0], sx: 0.2, sy: 0.0 },
];

export function createWorld(canvas, opts = {}) {
  const mobile = !!opts.mobile;
  const reduced = !!opts.reduced;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x9bb2c7, 0.01);
  const camera = new THREE.PerspectiveCamera(mobile ? 62 : 52, 1, 0.5, 2600);

  const hemi = new THREE.HemisphereLight(0xaec4dd, 0x4b5666, 0.95);
  const sun = new THREE.DirectionalLight(0xdbeaff, 2);
  scene.add(hemi, sun, sun.target);

  const WHITE = new THREE.Color(0xffffff);
  const dummy = new THREE.Object3D();
  const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();

  /* ------------------------------------------------------------------ materials & geometry */
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, flatShading: true, ...o });
  const M = {
    stone: std(0x6c7078), stoneDark: std(0x3b3d44), stoneWarm: std(0x8a7a66), redStone: std(0x7c3b32), tealStone: std(0x587270),
    slate: std(0x2c3138), roofRed: std(0x8a2f26), roofSnow: std(0xdfe8f1, { roughness: 1 }), snow: std(0xf2f6fb, { roughness: 1 }),
    ice: std(0x8fc4e8, { roughness: 0.25, metalness: 0.05, emissive: 0x2a78b0, emissiveIntensity: 0.55 }),
    wood: std(0x4b3622), gold: std(0xd9a441, { metalness: 0.85, roughness: 0.35 }), iron: std(0x25272c, { metalness: 0.85, roughness: 0.42 }),
    basalt: std(0x25242a, { roughness: 0.8 }), bronze: std(0x8a6a3a, { metalness: 0.7, roughness: 0.5 }), copper: std(0x4c8a7a, { metalness: 0.5, roughness: 0.55 }),
    window: new THREE.MeshBasicMaterial({ color: 0xffc46b }), windowTeal: new THREE.MeshBasicMaterial({ color: 0x8ff0e0 }),
    lava: new THREE.MeshBasicMaterial({ color: 0xff6a1a }),
    raven: new THREE.MeshBasicMaterial({ color: 0x07070b, side: THREE.DoubleSide }),
    cloth: (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide, flatShading: false }),
  };
  const boxB = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const boxC = new THREE.BoxGeometry(1, 1, 1);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 14).translate(0, 0.5, 0);
  const cyl8 = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0);
  const cone = new THREE.ConeGeometry(1, 1, 12).translate(0, 0.5, 0);
  const cone6 = new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0);
  const cone4 = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0);
  const sphere = new THREE.SphereGeometry(1, 18, 12);
  const dome = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);

  function add(g, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(0, ry, rz);
    g.add(m); return m;
  }

  /* ------------------------------------------------------------------ soft light points (glows, embers, snow, smoke) */
  const uniformsShared = {
    uTime: { value: 0 }, uScale: { value: 300 }, uFogD: { value: 0.01 },
  };
  function pointsMaterial({ additive = true, soft = 1.0, opacity = 1, flicker = 0 }) {
    return new THREE.ShaderMaterial({
      uniforms: { ...uniformsShared, uOpacity: { value: opacity }, uFlicker: { value: flicker }, uSoft: { value: soft } },
      vertexShader: `
        attribute float aSize; attribute float aPhase; attribute vec3 aColor;
        uniform float uScale, uTime, uFlicker; varying float vA; varying float vD; varying vec3 vC;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          float fl = 1.0 - uFlicker * (0.5 + 0.5 * sin(uTime * (2.5 + aPhase * 5.0) + aPhase * 31.0));
          gl_PointSize = min(aSize * uScale / max(-mv.z, 0.1), 120.0);
          vA = fl; vD = -mv.z; vC = aColor;
        }`,
      fragmentShader: `
        uniform float uOpacity, uFogD, uSoft; varying float vA; varying float vD; varying vec3 vC;
        void main(){
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = smoothstep(1.0, 1.0 - uSoft, d); a *= a;
          float fog = exp(-uFogD * uFogD * vD * vD * 0.35);
          gl_FragColor = vec4(vC, a * uOpacity * vA * fog);
          if (gl_FragColor.a < 0.003) discard;
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
  }

  function makeCloud({ count, box, size, color, additive = true, soft = 1, flicker = 0, fall = [0, -1, 0], sway = 0.3, key }) {
    const pos = new Float32Array(count * 3), sz = new Float32Array(count), ph = new Float32Array(count), col = new Float32Array(count * 3);
    const c = hex(color);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * box[0]; pos[i * 3 + 1] = (Math.random() - 0.5) * box[1]; pos[i * 3 + 2] = (Math.random() - 0.5) * box[2];
      sz[i] = size[0] + Math.random() * (size[1] - size[0]); ph[i] = Math.random();
      const v = 0.75 + Math.random() * 0.25; col[i * 3] = c.r * v; col[i * 3 + 1] = c.g * v; col[i * 3 + 2] = c.b * v;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    const mat = pointsMaterial({ additive, soft, opacity: 0, flicker });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5;
    scene.add(pts);
    return {
      key, pts, mat, weight: 0,
      update(dt, T, cam, w) {
        mat.uniforms.uOpacity.value = w; pts.visible = w > 0.01;
        if (!pts.visible) return;
        const a = geo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          const k = i * 3, p = ph[i];
          a[k] += (fall[0] + Math.sin(T * 0.6 + p * 40) * sway) * dt;
          a[k + 1] += (fall[1] * (0.6 + p * 0.8)) * dt;
          a[k + 2] += (fall[2] + Math.cos(T * 0.5 + p * 33) * sway) * dt;
          for (let ax = 0; ax < 3; ax++) {
            const c = cam[ax === 0 ? 'x' : ax === 1 ? 'y' : 'z'], half = box[ax] / 2;
            const rel = a[k + ax] - c;
            a[k + ax] = c + rel - box[ax] * Math.floor((rel + half) / box[ax]);
          }
        }
        geo.attributes.position.needsUpdate = true;
      },
    };
  }
  // seed particles in world space around the origin camera; they wrap around the camera afterwards
  const weather = {
    snow: makeCloud({ key: 'snow', count: mobile ? 450 : 1100, box: [90, 50, 90], size: [0.45, 1.1], color: 0xf4f9ff, additive: false, soft: 0.5, fall: [-1.2, -3.2, 0.6], sway: 0.9 }),
    ember: makeCloud({ key: 'ember', count: mobile ? 110 : 260, box: [90, 50, 90], size: [0.35, 0.9], color: 0xff8a2a, flicker: 0.6, fall: [0.4, 1.7, 0.2], sway: 0.7 }),
    dust: makeCloud({ key: 'dust', count: mobile ? 100 : 240, box: [60, 34, 60], size: [0.3, 0.7], color: 0xffd9a0, flicker: 0.5, fall: [0.05, -0.12, 0.04], sway: 0.25 }),
    mist: makeCloud({ key: 'mist', count: mobile ? 14 : 34, box: [140, 24, 140], size: [26, 46], color: 0x9fb4c4, additive: false, soft: 1, fall: [1.4, 0, 0.5], sway: 0.6 }),
  };

  // static glows (windows, torches, beacons) — one draw call for the whole world
  const glowList = [];
  const glowAt = (g, lx, ly, lz, size, color, flick = 1) => glowList.push([g.position.x + lx, g.position.y + ly, g.position.z + lz, size, color, flick]);
  let glowPts = null, glowMat = null;
  function finalizeGlows() {
    const n = glowList.length;
    const pos = new Float32Array(n * 3), sz = new Float32Array(n), ph = new Float32Array(n), col = new Float32Array(n * 3);
    glowList.forEach((q, i) => { pos.set([q[0], q[1], q[2]], i * 3); sz[i] = q[3]; ph[i] = Math.random(); const c = hex(q[4]); col.set([c.r, c.g, c.b], i * 3); });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    glowMat = pointsMaterial({ additive: true, soft: 1, opacity: 0, flicker: 0.28 });
    glowPts = new THREE.Points(geo, glowMat); glowPts.frustumCulled = false; glowPts.renderOrder = 6;
    scene.add(glowPts);
  }
  const smoke = (() => {
    const n = mobile ? 20 : 44; const pos = new Float32Array(n * 3), sz = new Float32Array(n), ph = new Float32Array(n), col = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry();
    for (let i = 0; i < n; i++) { ph[i] = Math.random(); col[i * 3] = 0.3; col[i * 3 + 1] = 0.26; col[i * 3 + 2] = 0.25; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    const mat = pointsMaterial({ additive: false, soft: 1, opacity: 0.55 });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
    return { pts, mat, n, ph };
  })();

  /* ------------------------------------------------------------------ terrain */
  const terrainGroup = new THREE.Group(); scene.add(terrainGroup);
  const siteGroups = {};
  const mkSite = (id) => {
    const g = new THREE.Group();
    g.position.set(LOC[id].x, groundY(id), LOC[id].z);
    scene.add(g); siteGroups[id] = g; return g;
  };

  (function buildTerrain() {
    const SX = mobile ? 150 : 230, SZ = mobile ? 190 : 290;
    const geo = new THREE.PlaneGeometry(MAP.w, MAP.d, SX, SZ);
    geo.rotateX(-Math.PI / 2);
    geo.translate((MAP.minX + MAP.maxX) / 2, 0, (MAP.minZ + MAP.maxZ) / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
    geo.computeVertexNormals();
    const n = geo.attributes.normal, colors = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = n.getY(i);
      const north = smooth(-48, -98, z), south = smooth(0, 90, z);
      const grain = fbm(x * 0.35, z * 0.35, 2);
      const steep = smooth(0.84, 0.55, ny);
      let r, g, b;
      // lowland: green in the middle, dry gold to the south, pale tundra in the north
      r = mix(mix(0.2, 0.43, south), 0.52, north); g = mix(mix(0.29, 0.37, south), 0.55, north); b = mix(mix(0.15, 0.2, south), 0.57, north);
      r *= 0.78 + grain * 0.45; g *= 0.78 + grain * 0.45; b *= 0.78 + grain * 0.45;
      r = mix(r, 0.3, steep); g = mix(g, 0.285, steep); b = mix(b, 0.28, steep);
      const snowLine = mix(17, 2.5, north) + (grain - 0.5) * 4;
      const snow = smooth(snowLine, snowLine + 3, y) * (1 - steep * 0.55);
      r = mix(r, 0.82, snow); g = mix(g, 0.88, snow); b = mix(b, 0.96, snow);
      if (y < 1.1) { const s = smooth(1.1, -0.6, y); r = mix(r, 0.52, s); g = mix(g, 0.46, s); b = mix(b, 0.34, s); }
      if (y < -0.8) { const d = smooth(-0.8, -9, y); r = mix(r, 0.03, d); g = mix(g, 0.08, d); b = mix(b, 0.12, d); }
      c.setRGB(r, g, b, THREE.SRGBColorSpace);
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 }));
    terrainGroup.add(mesh);
  })();

  // Kingsroad ribbon
  (function buildRoad() {
    const pts = [[0, -100], [-4, -78], [-6, -62], [-6, -48], [-2, -30], [2, -14], [6, -2], [10, 14], [16, 24]].map(a => new THREE.Vector3(a[0], 0, a[1]));
    const curve = new THREE.CatmullRomCurve3(pts);
    const N = 160, pos = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N; const q = curve.getPoint(t); const tg = curve.getTangent(t);
      const nx = -tg.z, nz = tg.x; const l = Math.hypot(nx, nz) || 1;
      for (const s of [-1, 1]) { const x = q.x + (nx / l) * s * 0.8, z = q.z + (nz / l) * s * 0.8; pos.push(x, heightAt(x, z) + 0.14, z); }
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    terrainGroup.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x8b7752, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
  })();

  // Forests
  (function buildForests() {
    const MAXN = mobile ? 900 : 2200;
    const lo = new THREE.InstancedMesh(cone6, std(0xffffff, { roughness: 1 }), MAXN);
    const hi = new THREE.InstancedMesh(cone6, std(0xffffff, { roughness: 1 }), MAXN);
    let n = 0; const col = new THREE.Color();
    for (let tries = 0; tries < MAXN * 14 && n < MAXN; tries++) {
      const x = MAP.minX + Math.random() * MAP.w, z = MAP.minZ + Math.random() * MAP.d;
      const y = heightAt(x, z);
      if (y < 1.3 || y > 12) continue;
      if (fbm(x * 0.045 + 21, z * 0.045 - 5, 3) < 0.5) continue;
      if (Math.abs(heightAt(x + 1.5, z) - y) > 1.1 || Math.abs(heightAt(x, z + 1.5) - y) > 1.1) continue;
      let blocked = false;
      for (const l of LOCATIONS) { const r = l.id === 'wall' ? 12 : l.id === 'kingslanding' ? 26 : 19; if (Math.hypot(x - l.x, z - l.z) < r) { blocked = true; break; } }
      if (blocked || (Math.abs(z + 105) < 14 && Math.abs(x) < 52)) continue;
      const s = 0.75 + Math.random() * 0.8, north = smooth(-50, -100, z);
      dummy.position.set(x, y - 0.1, z); dummy.rotation.set(0, Math.random() * 6, 0); dummy.scale.set(s * 1.15, s * 2.5, s * 1.15); dummy.updateMatrix();
      lo.setMatrixAt(n, dummy.matrix);
      dummy.position.y = y + s * 1.5; dummy.scale.set(s * 0.8, s * 2.1, s * 0.8); dummy.updateMatrix();
      hi.setMatrixAt(n, dummy.matrix);
      const south = smooth(10, 80, z);
      col.setRGB(mix(mix(0.07, 0.2, south), 0.34, north), mix(mix(0.2, 0.22, south), 0.46, north), mix(mix(0.1, 0.1, south), 0.5, north)).multiplyScalar(0.85 + Math.random() * 0.3);
      lo.setColorAt(n, col); col.multiplyScalar(1.12); hi.setColorAt(n, col);
      n++;
    }
    lo.count = hi.count = n; terrainGroup.add(lo, hi);
  })();

  /* ------------------------------------------------------------------ water, sky, clouds */
  const water = (() => {
    const TW = 256, TH = 300; const data = new Uint8Array(TW * TH);
    for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
      const h = heightAt(MAP.minX + ((i + 0.5) / TW) * MAP.w, MAP.minZ + ((j + 0.5) / TH) * MAP.d);
      data[j * TW + i] = Math.max(0, Math.min(255, ((h + 12) / 52) * 255));
    }
    const tex = new THREE.DataTexture(data, TW, TH, THREE.RedFormat, THREE.UnsignedByteType);
    tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...uniformsShared, uH: { value: tex }, uExt: { value: new THREE.Vector4(MAP.minX, MAP.minZ, MAP.w, MAP.d) }, uDeep: { value: hex(0x16303f) }, uShallow: { value: hex(0x5d8796) }, uSky: { value: hex(0x9bb2c7) }, uFogC: { value: hex(0x9bb2c7) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: hex(0xffffff) }, uCam: { value: new THREE.Vector3() } },
      vertexShader: `varying vec2 vXZ; varying vec3 vV; void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vXZ = wp.xz; vec4 mv = viewMatrix*wp; vV = mv.xyz; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `
        uniform sampler2D uH; uniform vec4 uExt; uniform float uTime, uFogD; uniform vec3 uDeep, uShallow, uSky, uFogC, uSunDir, uSunCol, uCam;
        varying vec2 vXZ; varying vec3 vV;
        void main(){
          vec2 uv = (vXZ - uExt.xy) / uExt.zw;
          float h = texture2D(uH, uv).r * 52.0 - 12.0;
          float depth = clamp(-h / 9.0, 0.0, 1.0);
          vec3 col = mix(uShallow, uDeep, pow(depth, 0.55));
          vec2 p = vXZ;
          float a1 = p.x*0.45 + uTime*0.8, a2 = p.y*0.38 - uTime*0.6, a3 = (p.x+p.y)*0.8 + uTime*1.3;
          vec3 n = normalize(vec3(-cos(a1)*0.07 - cos(a3)*0.05, 1.0, -cos(a2)*0.07 - cos(a3)*0.05));
          vec3 vd = normalize(uCam - vec3(vXZ.x, 0.0, vXZ.y));
          float fres = pow(1.0 - max(dot(n, vd), 0.0), 3.0);
          col = mix(col, uSky, fres * 0.7);
          vec3 r = reflect(-vd, n);
          col += uSunCol * pow(max(dot(r, normalize(uSunDir)), 0.0), 70.0) * 1.4;
          float ripple = 0.5 + 0.5 * sin(h*7.0 - uTime*1.4 + a1*0.5);
          float foam = smoothstep(1.7, 0.0, abs(h)) * smoothstep(0.3, 0.95, ripple) * 0.75 + smoothstep(0.3, 0.0, abs(h)) * 0.55;
          col = mix(col, vec3(0.9, 0.95, 1.0), clamp(foam, 0.0, 1.0));
          float alpha = mix(0.5, 0.97, smoothstep(0.0, 2.5, -h));
          float dist = length(vV);
          col = mix(col, uFogC, 1.0 - exp(-uFogD*uFogD*dist*dist));
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2), mat);
    mesh.position.set((MAP.minX + MAP.maxX) / 2, 0, (MAP.minZ + MAP.maxZ) / 2); mesh.renderOrder = 1;
    scene.add(mesh); return { mesh, mat };
  })();

  const sky = (() => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTop: { value: hex(0x20324a) }, uHor: { value: hex(0xa9c1d6) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: hex(0xffffff) }, uStars: { value: 0 }, uTime: uniformsShared.uTime },
      vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uTop, uHor, uSunDir, uSunCol; uniform float uStars, uTime; varying vec3 vDir;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          vec3 d = normalize(vDir); float h = d.y;
          vec3 col = mix(uHor, uTop, smoothstep(0.0, 0.55, h));
          col = mix(col, uHor * 0.55, smoothstep(0.0, -0.25, h));
          float s = max(dot(d, normalize(uSunDir)), 0.0);
          col += uSunCol * (pow(s, 6.0) * 0.28 + pow(s, 80.0) * 0.8);
          vec2 sp = d.xz / (abs(d.y) + 0.25) * 70.0; vec2 g = floor(sp); vec2 f = fract(sp) - 0.5;
          float r = hash(g); vec2 off = (vec2(hash(g + 1.7), hash(g + 5.3)) - 0.5) * 0.6;
          float star = step(0.965, r) * smoothstep(0.1, 0.0, length(f - off)) * smoothstep(0.08, 0.35, h) * (0.6 + 0.4 * sin(uTime * 2.0 + r * 60.0));
          col += vec3(star) * uStars;
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1500, 28, 18), mat);
    mesh.renderOrder = -10; mesh.frustumCulled = false; scene.add(mesh); return { mesh, mat };
  })();

  const clouds = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d');
    const img = cx.createImageData(256, 256);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
      const v = smooth(0.46, 0.82, fbm(i / 38, j / 38, 5)); const k = (j * 256 + i) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = v * 210;
    }
    cx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 3); tex.colorSpace = THREE.SRGBColorSpace;
    const layers = [66, 92].map((y, i) => {
      const mat = new THREE.MeshBasicMaterial({ map: i ? tex.clone() : tex, transparent: true, opacity: 0.4 - i * 0.12, depthWrite: false, fog: false, side: THREE.DoubleSide });
      mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping; mat.map.repeat.set(3 + i, 3 + i); mat.map.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800).rotateX(-Math.PI / 2), mat);
      m.position.set(15, y, -5); m.renderOrder = 3; scene.add(m); return m;
    });
    return layers;
  })();

  /* ------------------------------------------------------------------ banners, windows, merlons, houses */
  const banners = [];
  function banner(g, x, y, z, w, h, color, ry = 0) {
    const pole = add(g, cyl8, M.wood, x, y - 0.2, z, 0.08, h + 0.6, 0.08);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 4), M.cloth(color));
    m.position.set(x + w / 2 + 0.05, y + h / 2 + 0.2, z); m.rotation.y = ry; g.add(m);
    banners.push({ m, base: ry, ph: Math.random() * 6 });
    return pole;
  }
  function windows(g, spots, { mat = M.window, w = 0.5, h = 0.95, color = 0xffc46b, glow = true, every = 2, gs = 3.2 } = {}) {
    const im = new THREE.InstancedMesh(boxC, mat, spots.length);
    spots.forEach((s, i) => {
      dummy.position.set(s[0], s[1], s[2]); dummy.rotation.set(0, s[3] || 0, 0); dummy.scale.set(w, h, 0.3); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      if (glow && i % every === 0) glowAt(g, s[0], s[1], s[2], gs, color);
    });
    g.add(im);
  }
  function merlons(g, pts, y, mat, sx = 0.7, sy = 0.9) {
    const im = new THREE.InstancedMesh(boxB, mat, pts.length);
    pts.forEach((p, i) => { dummy.position.set(p[0], y, p[1]); dummy.rotation.set(0, 0, 0); dummy.scale.set(sx, sy, sx); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    g.add(im);
  }
  function ringPts(w, d, step) {
    const pts = [];
    for (let x = -w / 2; x <= w / 2; x += step) { pts.push([x, -d / 2], [x, d / 2]); }
    for (let z = -d / 2 + step; z < d / 2; z += step) { pts.push([-w / 2, z], [w / 2, z]); }
    return pts;
  }
  function houses(parent, { cx, cz, r0, r1, count, avoid = [], palette, roofs, yMin = 0.9, size = 1, flat = 0 }) {
    const body = new THREE.InstancedMesh(boxB, std(0xffffff, { roughness: 1 }), count);
    const roof = new THREE.InstancedMesh(cone4, std(0xffffff, { roughness: 1 }), count);
    const col = new THREE.Color(); let n = 0;
    for (let t = 0; t < count * 30 && n < count; t++) {
      const a = Math.random() * 6.283, r = r0 + Math.sqrt(Math.random()) * (r1 - r0);
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * 0.85, y = heightAt(x, z);
      if (y < yMin) continue;
      if (Math.abs(heightAt(x + 1.8, z) - y) > 1.6 || Math.abs(heightAt(x, z + 1.8) - y) > 1.6) continue;
      if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
      const w = (2.0 + Math.random() * 2.2) * size, h = (1.6 + Math.random() * 2.8) * size * (1 + (1 - r / r1) * 0.7), dd = (2.0 + Math.random() * 2.2) * size;
      const ry = Math.atan2(cz - z, cx - x) + (Math.random() < 0.5 ? 0 : Math.PI / 2) + (Math.random() - 0.5) * 0.3;
      dummy.position.set(x, y - 0.4, z); dummy.rotation.set(0, ry, 0); dummy.scale.set(w, h + 0.4, dd); dummy.updateMatrix(); body.setMatrixAt(n, dummy.matrix);
      col.setHex(palette[(Math.random() * palette.length) | 0]).multiplyScalar(0.8 + Math.random() * 0.35); body.setColorAt(n, col);
      dummy.position.set(x, y + h, z); dummy.scale.set(w * 0.78, h * 0.55 + 0.6, dd * 0.78); dummy.updateMatrix(); roof.setMatrixAt(n, dummy.matrix);
      col.setHex(roofs[(Math.random() * roofs.length) | 0]).multiplyScalar(0.85 + Math.random() * 0.3); roof.setColorAt(n, col);
      if (n % 9 === 0) glowAt({ position: { x: 0, y: 0, z: 0 } }, x, y + h * 0.45, z, 2.2, 0xffb85c);
      n++;
    }
    body.count = roof.count = n; parent.add(body, roof);
  }

  /* ------------------------------------------------------------------ ravens */
  const ravens = [];
  const wingGeo = (() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.45, 0, 0, -0.35, 1.7, 0.12, 0.05], 3));
    g.setIndex([0, 1, 2]); g.computeVertexNormals(); return g;
  })();
  const bodyGeo = new THREE.ConeGeometry(0.22, 1.25, 6).rotateX(Math.PI / 2);
  function makeRaven(scale = 1.5) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(bodyGeo, M.raven));
    const wr = new THREE.Mesh(wingGeo, M.raven), wl = new THREE.Mesh(wingGeo, M.raven);
    wl.scale.x = -1; g.add(wr, wl); g.scale.setScalar(scale);
    g.userData = { wr, wl }; scene.add(g); return g;
  }
  function circlingRavens(center, count, r0, r1, h0, h1, speed) {
    for (let i = 0; i < count; i++) {
      const g = makeRaven(1.1 + Math.random() * 0.5);
      ravens.push({ g, c: center, r: r0 + Math.random() * (r1 - r0), h: h0 + Math.random() * (h1 - h0), a: Math.random() * 6.28, s: speed * (0.7 + Math.random() * 0.6) * (i % 2 ? 1 : -1), ph: Math.random() * 9 });
    }
  }

  /* ------------------------------------------------------------------ the eight kingdoms */
  const ships = [];
  const lights = {};
  const flares = { dragonstone: 0, redkeep: 0, oldtown: 0, braavos: 0, wall: 0, kingslanding: 0, winterfell: 0, ravenry: 0 };

  function buildWall() {
    const g = mkSite('wall'); const L = 98;
    for (let x = -L / 2; x < L / 2; x += 6.5) {
      const w = 6.7, h = 13 + Math.random() * 4.5, d = 4.2 + Math.random() * 1.2;
      const gy = heightAt(g.position.x + x, g.position.z) - g.position.y;
      add(g, boxB, M.ice, x, gy - 2.5, 0, w, h + 2.5, d, (Math.random() - 0.5) * 0.04);
      add(g, boxB, M.snow, x + (Math.random() - 0.5) * 0.4, gy + h - 0.2, 0, w * 0.96, 0.7 + Math.random() * 0.5, d * 0.92);
      if (Math.abs(x) % 13 < 1) {
        glowAt(g, x, gy + h + 1.2, 0, 7, 0xff8c3a);
        add(g, cyl8, M.iron, x, gy + h, 0, 0.45, 1.1, 0.45);
      }
    }
    // Castle Black, huddled on the south face
    const cb = [[-14, 8, 8, 5, 6], [-3, 10, 11, 7, 7], [9, 8, 7, 4.5, 6], [16, 11, 6, 6, 5]];
    cb.forEach(([x, z, w, h, d]) => { add(g, boxB, M.stoneDark, x, -0.8, z, w, h + 0.8, d); add(g, cone4, M.roofSnow, x, h, z, w * 0.78, 2.6, d * 0.78); });
    [[-6, 14], [13, 15]].forEach(([x, z]) => { add(g, cyl, M.stoneDark, x, -0.8, z, 1.7, 13, 1.7); add(g, cone, M.roofSnow, x, 12, z, 2.2, 3.2, 2.2); glowAt(g, x, 10, z, 3.4, 0xffb85c); });
    windows(g, [[-14, 3.2, 10.6, 0], [-3, 3.4, 13.6, 0], [4, 3.2, 13.6, 0], [9, 2.9, 10.3, 0], [16, 2.8, 14.1, 0], [-6, 8, 15, 0], [13, 8, 16, 0]], { gs: 4 });
    // the lift
    add(g, boxB, M.wood, 24, 0, 5, 2.4, 12, 2.4);
    lights.wall = new THREE.PointLight(0xff9a50, 700, 70, 2); lights.wall.position.set(g.position.x, g.position.y + 14, g.position.z + 10); scene.add(lights.wall);
    circlingRavens(new THREE.Vector3(g.position.x - 14, g.position.y + 20, g.position.z + 6), 3, 14, 24, 0, 6, 0.28);
  }

  function buildWinterfell() {
    const g = mkSite('winterfell'); const W = 34, D = 26, wh = 5.4;
    [[0, -D / 2, W, 1.4], [0, D / 2, W, 1.4], [-W / 2, 0, 1.4, D], [W / 2, 0, 1.4, D]].forEach(([x, z, sx, sz]) => {
      add(g, boxB, M.stone, x, -2, z, sx, wh + 2, sz); add(g, boxB, M.snow, x, wh - 0.1, z, sx * 0.98, 0.45, sz * 0.98);
    });
    merlons(g, ringPts(W, D, 1.9), wh + 0.3, M.stone);
    [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]].forEach(([x, z], i) => {
      const h = 12.5 + (i % 2) * 2.5; add(g, cyl, M.stone, x, -2, z, 2.7, h + 2, 2.7); add(g, cone, M.roofSnow, x, h - 0.2, z, 3.5, 5, 3.5);
      glowAt(g, x, h - 3, z, 3.4, 0xffb85c);
    });
    add(g, boxB, M.stoneDark, 0, -2, D / 2 + 0.2, 7.5, 9.6, 4.6); add(g, cone4, M.roofSnow, 0, 7.6, D / 2 + 0.2, 6.6, 3.8, 4.1);
    add(g, boxB, new THREE.MeshBasicMaterial({ color: 0x07080b }), 0, -0.1, D / 2 + 2.6, 3.2, 4.6, 0.3);
    // inner buildings
    add(g, boxB, M.stoneWarm, -5, -2, 0, 11, 13, 9); add(g, cone4, M.slate, -5, 11, 0, 9.6, 5.5, 8.2); add(g, cone4, M.roofSnow, -5, 15.4, 0, 6, 2.2, 5.2);
    add(g, boxB, M.stone, 6.5, -2, -3.5, 13, 9, 7.5); add(g, cone4, M.slate, 6.5, 6.8, -3.5, 11.5, 4.2, 6.2);
    add(g, boxB, M.stoneWarm, 8, -2, 6.5, 9, 7, 6); add(g, cone4, M.slate, 8, 5, 6.5, 7.6, 3.4, 5);
    add(g, cyl, M.stone, 0, -2, -6, 1.9, 24, 1.9); add(g, cone, M.roofSnow, 0, 21.4, -6, 2.5, 5.2, 2.5); glowAt(g, 0, 19, -6, 4, 0xffc46b);
    add(g, cyl, M.stone, -11.5, -2, 8, 2.3, 17, 2.3); add(g, cone, M.slate, -11.5, 14.2, 8, 3, 4.4, 3);
    // godswood heart tree
    add(g, cyl8, new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 1 }), -30, -1.5, -4, 0.95, 8, 0.95);
    add(g, sphere, std(0x962a2a, { roughness: 1 }), -30, 9, -4, 4.6, 3.8, 4.6); glowAt(g, -30, 8, -4, 9, 0xa02020, 0.4);
    const sp = []; for (let i = 0; i < 18; i++) sp.push([-8 + (i % 6) * 4 - 6 + Math.random(), 3 + Math.floor(i / 6) * 3.4, i % 2 ? 4.6 : -4.6, i % 2 ? 0 : Math.PI]);
    windows(g, [[-5, 4, 4.55, 0], [-5, 8, 4.55, 0], [-9, 5, 4.55, 0], [-1, 5, 4.55, 0], [-5, 4, -4.55, Math.PI], [-5, 8, -4.55, Math.PI], [6.5, 3.4, 0.3, 0], [4, 3.4, 0.3, 0], [9, 3.4, 0.3, 0], [8, 2.5, 9.55, 0], [11, 2.5, 9.55, 0], [-11.5, 10, 9.3, 0], [0, 14, -4.9, 0], [0, 17, -4.9, 0]], { every: 1, gs: 3.6 });
    banner(g, -3, 14.6, 4.7, 1.9, 5.5, 0x8d9aa5, 0); banner(g, 4, 9.2, 5, 1.7, 4.6, 0x7b8691, 0); banner(g, 0, 7.2, D / 2 + 2.6, 1.6, 4.2, 0x8d9aa5, 0);
    lights.winterfell = new THREE.PointLight(0xffb066, 900, 60, 2); lights.winterfell.position.set(g.position.x, g.position.y + 7, g.position.z + 2); scene.add(lights.winterfell);
    circlingRavens(new THREE.Vector3(g.position.x, g.position.y + 26, g.position.z), 4, 14, 26, 0, 8, 0.22);
  }

  function buildKingsLanding() {
    const g = mkSite('kingslanding');
    houses(terrainGroup, { cx: 18, cz: 26, r0: 6, r1: 31, count: mobile ? 220 : 520, avoid: [[4, 6, 21]], palette: [0xb9a283, 0xa38e72, 0xc5b090, 0x9c8668, 0xb4977a], roofs: [0xa4522f, 0x8a3f26, 0x6a3a28, 0xb5683a], yMin: 0.9, size: 1 });
    // great septs and the harbour towers
    add(g, boxB, M.stoneWarm, 3, 0, -4, 8, 6, 12); add(g, cone, M.copper, 3, 6, -4, 3.2, 8, 3.2);
    [[-1, -8], [7, -8], [-1, 0], [7, 0]].forEach(([x, z]) => { add(g, cyl8, M.stoneWarm, x, 0, z, 0.9, 11, 0.9); add(g, cone, M.copper, x, 11, z, 1.2, 3, 1.2); glowAt(g, x, 12, z, 3, 0xffd9a0); });
    // city wall arcs along the land
    const wp = [];
    for (let a = -0.6; a < 2.7; a += 0.045) { const x = 18 + Math.cos(a) * 31, z = 24 + Math.sin(a) * 27; if (heightAt(x, z) > 1.0) wp.push([x - g.position.x, z - g.position.z, heightAt(x, z) - g.position.y]); }
    const wi = new THREE.InstancedMesh(boxB, M.stoneWarm, wp.length);
    wp.forEach((q, i) => { dummy.position.set(q[0], q[2] - 0.5, q[1]); dummy.rotation.set(0, 0, 0); dummy.scale.set(2.5, 3.4, 2.5); dummy.updateMatrix(); wi.setMatrixAt(i, dummy.matrix); });
    g.add(wi);
    flares.kingslanding = 0;
  }

  function buildRedKeep() {
    const g = mkSite('redkeep');
    // the keep: massed red stone and towers behind the court
    add(g, boxB, M.redStone, 0, -3, -13, 34, 16, 14); add(g, boxB, M.redStone, 0, 12, -13, 22, 6, 11);
    [[-17, -13, 3, 24], [17, -13, 3, 22], [-9, -19, 2.4, 29], [9, -19, 2.4, 27], [0, -16, 3.6, 33], [-14, -4, 2.2, 18], [14, -4, 2.2, 18]].forEach(([x, z, r, h]) => {
      add(g, cyl, M.redStone, x, -3, z, r, h + 3, r); add(g, cone, M.roofRed, x, h - 0.4, z, r * 1.35, h * 0.34, r * 1.35); glowAt(g, x, h - 5, z, 3.6, 0xffb36a);
    });
    const sp = []; for (let i = 0; i < 14; i++) sp.push([-13 + i * 2, 6 + (i % 3) * 4, -5.95, 0]);
    windows(g, sp, { every: 2, gs: 3.4 });
    // the throne court: terrace, dais, columns, back-wall arch
    add(g, boxB, M.stoneWarm, 0, -1.2, 5, 30, 1.6, 24);
    add(g, boxB, M.stoneDark, 0, 0.35, -2, 22, 15, 1.6);
    add(g, boxB, new THREE.MeshBasicMaterial({ color: 0x0b0806 }), 0, 0.4, -1.1, 9.5, 11.5, 0.3);
    add(g, cyl, new THREE.MeshBasicMaterial({ color: 0x0b0806 }), 0, 11.8, -1.1, 4.75, 0.3, 4.75).rotation.x = Math.PI / 2;
    [0.5, 1.0, 1.5].forEach((o, i) => add(g, boxB, M.stoneDark, 0, 0.35 + i * 0.55, -0.2 + i * 1.4, 12 - i * 2.8, 0.55, 5.4 - i * 0.9));
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x = sx * 8.4, z = 3 + i * 4.2;
      add(g, cyl, M.stoneWarm, x, 0.4, z, 0.95, 10, 0.95); add(g, boxB, M.gold, x, 10.2, z, 2.2, 0.5, 2.2);
      banner(g, x + sx * 1.0, 8.6, z, 1.5, 5.2, 0x8a1f1f, Math.PI / 2);
      if (i < 3) { add(g, cyl8, M.iron, sx * 5.2, 0.4, 4 + i * 4.4, 0.5, 1.4, 0.5); glowAt(g, sx * 5.2, 2.2, 4 + i * 4.4, 4.2, 0xff9a40); }
    }
    // the Iron Throne: a heap of melted blades
    const thr = new THREE.Group(); thr.position.set(0, 2.1, -0.4); g.add(thr);
    add(thr, boxB, M.iron, 0, 0, 0, 3.4, 1.0, 3.0); add(thr, boxB, M.iron, -1.8, 0, 0, 0.7, 2.6, 2.6); add(thr, boxB, M.iron, 1.8, 0, 0, 0.7, 2.6, 2.6);
    add(thr, boxB, M.iron, 0, 0.8, -1.3, 3.8, 5.6, 0.9);
    for (let i = 0; i < 120; i++) {
      const up = Math.random(); const a = (Math.random() - 0.5) * 2.4;
      const len = 1.4 + Math.random() * 3.6 + up * 3;
      const b = add(thr, boxB, M.iron, a * 1.5, 0.6 + up * 4.8, -1.0 + (Math.random() - 0.5) * 1.5, 0.12, len, 0.07);
      b.rotation.z = (Math.random() - 0.5) * 1.1 + a * 0.18; b.rotation.x = (Math.random() - 0.5) * 0.6;
    }
    glowAt(g, 0, 5, 3, 12, 0xffb347, 0.4);
    // god-rays through the open roof
    for (let i = 0; i < 3; i++) {
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(2.4 + i * 1.2, 24), new THREE.MeshBasicMaterial({ color: 0xffc77a, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      ray.position.set(-4 + i * 4, 10, 4 + i * 1.5); ray.rotation.set(0, 0.2 * i, 0.32 - i * 0.16); ray.userData.ph = i * 2; g.add(ray); rays.push(ray);
    }
    lights.redkeep = new THREE.PointLight(0xffb060, 2600, 48, 2); lights.redkeep.position.set(g.position.x, g.position.y + 9, g.position.z + 8); scene.add(lights.redkeep);
  }
  const rays = [];

  function buildDragonstone() {
    const g = mkSite('dragonstone');
    add(g, boxB, M.basalt, 0, -3, 0, 30, 4.5, 18);
    add(g, boxB, M.basalt, -4, 0, 0, 16, 9, 12);
    [[-2, 6, 2.6, 21, 0], [6, -3, 3.3, 27, 0.08], [-9, -4, 2.4, 17, -0.1], [-12, 5, 2, 14, 0.05], [10, 5, 2.2, 19, 0.06], [2, -8, 2.8, 23, -0.07], [14, -2, 2, 15, 0.1]].forEach(([x, z, r, h, tilt]) => {
      const m = add(g, cone6, M.basalt, x, 0, z, r, h, r); m.rotation.z = tilt; glowAt(g, x, h * 0.55, z, 3.4, 0xff6a1a);
    });
    // two great horns flanking the gate, reading as a dragon's skull from the sea
    for (const s of [-1, 1]) { const h = add(g, cone6, M.basalt, -9, 6, s * 6.5, 1.5, 15, 1.5); h.rotation.x = s * 0.5; h.rotation.z = 0.35; }
    add(g, boxB, new THREE.MeshBasicMaterial({ color: 0x070405 }), -10.1, 0, 0, 0.4, 6, 6.5);
    glowAt(g, -10.3, 3, 0, 9, 0xff5a12, 0.5);
    for (let i = 0; i < 6; i++) add(g, boxB, M.basalt, -13 - i * 1.5, -1.6 + i * 0.1, 0, 2, 0.7, 7 - i * 0.5);
    // lava crater on Dragonmont
    const cx = 59, cz = -3, cy = heightAt(cx, cz) - g.position.y;
    for (let i = 0; i < 6; i++) glowAt(g, cx - g.position.x + (Math.random() - 0.5) * 3, cy + 0.6, cz - g.position.z + (Math.random() - 0.5) * 3, 9, 0xff5a12, 1);
    for (let i = 0; i < 34; i++) {
      const t = Math.random(), a = Math.random() * 6.28, r = 1 + t * 10; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      glowAt(g, x - g.position.x, heightAt(x, z) - g.position.y + 0.4, z - g.position.z, 2.6 + Math.random() * 1.6, 0xff6a1a);
    }
    lights.dragonstone = new THREE.PointLight(0xff6a1a, 2400, 80, 2); lights.dragonstone.position.set(cx, cy + g.position.y + 3, cz); scene.add(lights.dragonstone);
    lights.dragonstone2 = new THREE.PointLight(0xff7a30, 1200, 40, 2); lights.dragonstone2.position.set(g.position.x - 11, g.position.y + 4, g.position.z); scene.add(lights.dragonstone2);
    ships.push(...[[-26, 12], [-31, -9], [-22, -20]].map(([x, z]) => makeShip(g, x, z, 0x2a2224, 0x6a4a3a)));
    smoke.src = [cx, cy + g.position.y + 1, cz];
  }

  function makeShip(parent, x, z, hull, sail) {
    const s = new THREE.Group(); s.position.set(x, 0.1 - parent.position.y, z);
    add(s, boxB, std(hull), 0, 0, 0, 2.2, 1.0, 6.4); add(s, boxB, M.wood, 0, 1, -0.2, 1.9, 0.25, 4.6);
    add(s, cyl8, M.wood, 0, 1, 0.3, 0.1, 7, 0.1); add(s, cyl8, M.wood, 0, 1, -1.8, 0.1, 5.2, 0.1);
    const sailM = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.4), new THREE.MeshStandardMaterial({ color: sail, roughness: 1, side: THREE.DoubleSide })); sailM.position.set(0, 4.2, 0.45); sailM.rotation.y = Math.PI / 2; s.add(sailM);
    parent.add(s); const o = { s, y0: s.position.y, ph: Math.random() * 6 }; return o;
  }

  function buildBraavos() {
    const g = mkSite('braavos');
    // the harbour channel is open sea; the Titan straddles it at the island's western mouth
    const T = new THREE.Group(); T.position.set(-15, 0, 0); g.add(T);
    add(T, boxB, M.copper, 0, -2, -7, 3.6, 17, 3.6); add(T, boxB, M.copper, 0, -2, 7, 3.6, 17, 3.6); add(T, boxB, M.copper, 0, 14.5, 0, 4.4, 3, 19);
    add(T, boxB, M.copper, 0, 17, 0, 5.2, 12, 8); add(T, boxB, M.bronze, 0, 28.8, 0, 6, 0.8, 9); add(T, cyl, M.copper, 0, 29.6, 0, 1.9, 3.8, 1.9); add(T, cone, M.bronze, 0, 33.2, 0, 2.2, 2.6, 2.2);
    add(T, cyl8, M.copper, 0, 24, -6.2, 0.9, 12, 0.9, 0, 0.05); add(T, cyl8, M.copper, 0.6, 22, 6.2, 0.9, 7, 0.9, 0, -0.5);
    glowAt(g, -15, 38, -6.4, 14, 0xff8a2a, 1); lights.braavos = new THREE.PointLight(0xff8a2a, 2200, 70, 2); lights.braavos.position.set(g.position.x - 15, g.position.y + 37, g.position.z - 6.4); scene.add(lights.braavos);
    glowAt(g, -14.6, 32, 0.4, 2, 0xbfffe8, 0.5); glowAt(g, -15.4, 32, 0.4, 2, 0xbfffe8, 0.5);
    // the Iron Bank, columns and gilded pediment
    add(g, boxB, M.tealStone, 8, -1, 0, 17, 9.5, 12); add(g, cone4, M.bronze, 8, 8.5, 0, 14, 3.2, 10);
    for (let i = 0; i < 6; i++) add(g, cyl, M.stoneWarm, 0 + i * 3.1, -1, 7, 0.55, 8.8, 0.55);
    add(g, boxB, M.gold, 7.6, 7.7, 6.9, 16, 0.5, 1.8);
    windows(g, [[3, 4.4, 6.05, 0], [7, 4.4, 6.05, 0], [11, 4.4, 6.05, 0], [15, 4.4, 6.05, 0]], { mat: M.windowTeal, color: 0x8ff0e0, every: 1, gs: 4 });
    houses(terrainGroup, { cx: 98, cz: -34, r0: 3, r1: 17, count: mobile ? 50 : 110, avoid: [[g.position.x + 8, g.position.z, 11], [g.position.x - 15, g.position.z, 8]], palette: [0x8a9a96, 0x7a8f8c, 0xa59a82, 0x6f8584], roofs: [0x3f7a76, 0x8a6a3a, 0x336a68], yMin: 0.6, size: 1 });
    const arcs = new THREE.TorusGeometry(2.6, 0.45, 6, 14, Math.PI);
    [[-2, 12], [2, -12], [14, 12], [18, -11]].forEach(([x, z]) => { const m = new THREE.Mesh(arcs, M.stoneWarm); m.position.set(x, 1.2, z); m.rotation.y = Math.PI / 2; g.add(m); });
    ships.push(...[[-8, 26], [-27, -22], [-22, 18], [10, -26]].map(([x, z], i) => makeShip(g, x, z, 0x2c3a38, i % 2 ? 0xd9cdb0 : 0x6f8f8a)));
  }

  function buildOldtown() {
    const g = mkSite('oldtown');
    // the Hightower
    let y = -2, r = 4.8;
    for (let i = 0; i < 8; i++) {
      const h = i === 0 ? 8.5 : 5.6; add(g, cyl, i % 2 ? M.stoneWarm : M.stone, 0, y, 0, r, h, r); add(g, cyl, M.stoneDark, 0, y + h - 0.4, 0, r + 0.7, 0.55, r + 0.7);
      for (let k = 0; k < 6; k++) { const a = k * 1.047 + i * 0.4; windows(g, [[Math.cos(a) * (r + 0.05), y + h * 0.55, Math.sin(a) * (r + 0.05), -a + Math.PI / 2]], { w: 0.4, h: 0.9, gs: 2.8, every: 1 }); }
      y += h; r *= 0.92;
    }
    add(g, cyl, M.gold, 0, y, 0, 2.4, 3.6, 2.4); add(g, cone, M.copper, 0, y + 3.5, 0, 2.9, 4, 2.9);
    glowAt(g, 0, y + 1.8, 0, 22, 0xffd48a, 0.5); glowAt(g, 0, y + 1.8, 0, 8, 0xfff3d0, 0.2);
    const beamGeo = new THREE.ConeGeometry(7, 70, 20, 1, true).translate(0, -35, 0).rotateZ(Math.PI / 2);
    beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xffd48a, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    beam.position.set(0, y + 1.8, 0); g.add(beam);
    lights.oldtown = new THREE.PointLight(0xffc878, 1500, 70, 2); lights.oldtown.position.set(g.position.x + 12, g.position.y + 14, g.position.z + 8); scene.add(lights.oldtown);
    // the Citadel: rotunda, wings and bell-spires
    const C = new THREE.Group(); C.position.set(19, 0, 5); g.add(C);
    add(C, cyl, M.stoneWarm, 0, -2, 0, 9.5, 14, 9.5); add(C, dome, M.copper, 0, 12, 0, 9.5, 7, 9.5);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; add(C, boxB, M.stone, Math.cos(a) * 14, -2, Math.sin(a) * 14, 15, 9.5, 7, -a); add(C, cone4, M.slate, Math.cos(a) * 14, 7.4, Math.sin(a) * 14, 12, 3.6, 5.6, -a); }
    [[8, 8], [-8, 8], [8, -8], [-8, -8]].forEach(([x, z]) => { add(C, cyl8, M.stone, x, -2, z, 1.2, 17, 1.2); add(C, cone, M.copper, x, 14.6, z, 1.7, 3.6, 1.7); glowAt(g, 19 + x, 14, 5 + z, 3, 0xffd9a0); });
    const ws = []; for (let k = 0; k < 20; k++) { const a = k * 0.314; ws.push([Math.cos(a) * 9.55, 3 + (k % 3) * 3, Math.sin(a) * 9.55, -a + Math.PI / 2]); }
    windows(g, ws.map(w => [w[0] + 19, w[1], w[2] + 5, w[3]]), { every: 1, gs: 3.2 });
    houses(terrainGroup, { cx: g.position.x - 2, cz: g.position.z + 2, r0: 10, r1: 34, count: mobile ? 80 : 200, avoid: [[g.position.x, g.position.z, 7.5], [g.position.x + 19, g.position.z + 5, 24]], palette: [0xb9b2a0, 0xa89f8c, 0xc7bea9, 0x8f8878], roofs: [0x3f7060, 0x4c6f78, 0x8a6a3a], yMin: 1.0, size: 1 });
  }
  let beam = null;

  function buildRavenry() {
    const g = mkSite('ravenry');
    add(g, cyl, M.stoneDark, 0, -6, 0, 3.8, 34, 3.8); add(g, cyl, M.stone, 0, 26, 0, 4.5, 1, 4.5);
    for (let k = 0; k < 8; k++) { const a = k * 0.785; add(g, cyl8, M.stone, Math.cos(a) * 3.6, 27, Math.sin(a) * 3.6, 0.33, 6, 0.33); }
    add(g, cone, M.slate, 0, 32.6, 0, 5.2, 7, 5.2);
    for (let k = 0; k < 5; k++) { const a = k * 1.26; windows(g, [[Math.cos(a) * 3.85, 8 + k * 3.6, Math.sin(a) * 3.85, -a + Math.PI / 2]], { mat: M.window, color: 0xb5b0ff, every: 1, gs: 3.4, w: 0.42, h: 1.1 }); }
    glowAt(g, 0, 29, 0, 11, 0xb5b0ff, 0.6);
    for (const k of [0, 2, 4, 6]) { const a = k * 0.785; add(g, cyl8, M.iron, Math.cos(a) * 4.6, 26.6, Math.sin(a) * 4.6, 0.18, 1.2, 0.18); glowAt(g, Math.cos(a) * 4.6, 28, Math.sin(a) * 4.6, 2.8, 0xff9a40); }
    add(g, boxB, M.stoneDark, 6, -2, 0, 8, 6, 8); add(g, cone4, M.slate, 6, 4, 0, 7, 3, 7);
    lights.ravenry = new THREE.PointLight(0x9a98ff, 1500, 60, 2); lights.ravenry.position.set(g.position.x, g.position.y + 30, g.position.z + 6); scene.add(lights.ravenry);
    circlingRavens(new THREE.Vector3(g.position.x, g.position.y + 29, g.position.z), mobile ? 7 : 12, 6, 15, -3, 7, 0.55);
    // a few perched on the belfry rim
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; const r = makeRaven(0.9); r.position.set(g.position.x + Math.cos(a) * 4.5, g.position.y + 26.9, g.position.z + Math.sin(a) * 4.5); r.rotation.y = -a; r.userData.wr.rotation.z = 0.9; r.userData.wl.rotation.z = -0.9; }
  }

  buildWall(); buildWinterfell(); buildKingsLanding(); buildRedKeep(); buildDragonstone(); buildBraavos(); buildOldtown(); buildRavenry();
  finalizeGlows();

  /* ------------------------------------------------------------------ astrolabe (the title-sequence armillary) */
  const astro = new THREE.Group(); astro.position.set(15, 118, -5); scene.add(astro);
  const astroRings = [];
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xd8b66e });
  [[150, 1.36, 0.1, 0.05], [118, 1.12, -0.5, 0.03], [92, 0.9, 0.9, -0.04], [66, 0.7, -1.2, 0.06]].forEach(([R, rx, ry, spin], i) => {
    const rg = new THREE.Group(); rg.rotation.set(rx, ry, 0);
    rg.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.42, 6, 220), ringMat));
    const ticks = new THREE.InstancedMesh(boxC, ringMat, 72);
    for (let k = 0; k < 72; k++) { const a = (k / 72) * 6.2832; dummy.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); dummy.rotation.set(0, 0, a); dummy.scale.set(k % 6 === 0 ? 3.6 : 1.6, 0.3, 0.5); dummy.updateMatrix(); ticks.setMatrixAt(k, dummy.matrix); }
    rg.add(ticks); const bar = new THREE.Mesh(boxC, ringMat); bar.scale.set(R * 2, 0.22, 0.22); rg.add(bar);
    astro.add(rg); astroRings.push({ rg, spin });
  });
  const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(5, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffd48a, fog: false })); astro.add(sunSphere);

  /* ------------------------------------------------------------------ state, camera path, environment */
  const posCurve = new THREE.CatmullRomCurve3(), tgtCurve = new THREE.CatmullRomCurve3();
  const shotPos = [], shotTgt = [];
  ZONE_IDS.forEach((id, i) => {
    const base = new THREE.Vector3(LOC[id].x, groundY(id), LOC[id].z), s = SHOTS[i];
    const t = base.clone().add(new THREE.Vector3(...s.t));
    let p = base.clone().add(new THREE.Vector3(...s.p));
    if (mobile) p = t.clone().add(p.clone().sub(t).multiplyScalar(1.35)).add(new THREE.Vector3(0, 4, 0));
    shotPos.push(p); shotTgt.push(t);
  });
  posCurve.points = shotPos; tgtCurve.points = shotTgt; posCurve.curveType = tgtCurve.curveType = 'catmullrom'; posCurve.tension = tgtCurve.tension = 0.35;
  const LIFT = shotPos.map((p, i) => i < 7 ? Math.max(6, Math.min(34, p.distanceTo(shotPos[i + 1]) * 0.2)) : 0);

  const st = { u: 0, targetU: 0, dwell: 0.5, px: 0, py: 0, tpx: 0, tpy: 0, introT: 0, speed: 1, mode: 'wait', needs: true, rise: 0, flareT: 0 };
  const env = { top: new THREE.Color(), hor: new THREE.Color(), fog: new THREE.Color(), sun: new THREE.Color(), hs: new THREE.Color(), hg: new THREE.Color(), deep: new THREE.Color(), shal: new THREE.Color(), dir: new THREE.Vector3(), w: {} };
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();

  function journeyPose(u, outPos, outTgt, outShift) {
    const i = Math.min(6, Math.floor(u)), f = smooth(0, 1, u - i);
    posCurve.getPoint(Math.min(1, u / 7), outPos); tgtCurve.getPoint(Math.min(1, u / 7), outTgt);
    outPos.y += Math.sin(Math.PI * f) * LIFT[i];
    const a = SHOTS[i], b = SHOTS[Math.min(7, i + 1)];
    outShift.x = mix(a.sx, b.sx, f); outShift.y = mix(a.sy, b.sy, f);
    if (mobile) { outShift.x = 0; outShift.y = 0; }
  }
  function blendEnv(u) {
    const i = Math.min(6, Math.floor(u)), f = smooth(0, 1, u - i), a = ENV[i], b = ENV[i + 1];
    env.top.lerpColors(a.topC, b.topC, f); env.hor.lerpColors(a.horC, b.horC, f); env.fog.lerpColors(a.fogC, b.fogC, f);
    env.sun.lerpColors(a.sunC, b.sunC, f); env.hs.lerpColors(a.hsC, b.hsC, f); env.hg.lerpColors(a.hgC, b.hgC, f);
    env.deep.lerpColors(a.deepC, b.deepC, f); env.shal.lerpColors(a.shalC, b.shalC, f); env.dir.lerpVectors(a.dirV, b.dirV, f).normalize();
    env.fd = mix(a.fd, b.fd, f) + Math.sin(Math.PI * f) * 0.0035; env.si = mix(a.si, b.si, f); env.hi = mix(a.hi, b.hi, f); env.stars = mix(a.stars, b.stars, f);
    for (const k of ['snow', 'ember', 'dust', 'mist']) env.w[k] = mix(a.w[k], b.w[k], f);
  }

  const shift = new THREE.Vector2(), shiftCur = new THREE.Vector2();
  let vw = 1, vh = 1;
  function applyView() {
    if (Math.abs(shiftCur.x) < 0.001 && Math.abs(shiftCur.y) < 0.001) camera.clearViewOffset();
    else camera.setViewOffset(vw, vh, -shiftCur.x * vw, shiftCur.y * vh, vw, vh);
  }
  function resize() {
    vw = canvas.clientWidth || window.innerWidth; vh = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(pixelRatio); renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh; camera.updateProjectionMatrix();
    uniformsShared.uScale.value = (vh * pixelRatio) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    applyView(); st.needs = true;
  }

  const ease = { io: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out: (t) => 1 - Math.pow(1 - t, 3), back: (t) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const introCenter = new THREE.Vector3(18, 0, -2);

  function introPose(t, outPos, outTgt) {
    const s = clamp01(t / INTRO.swoop);
    const th = 0.75 - 0.95 * s, R = 270 - 70 * s, H = 235 - 70 * ease.io(s);
    outPos.set(introCenter.x + Math.sin(th) * R, H, introCenter.z + Math.cos(th) * R + 10);
    outTgt.set(introCenter.x, 0, introCenter.z - 12);
  }

  function setRise(t) {
    // t: seconds into the intro; Infinity means fully risen
    const terrainR = Number.isFinite(t) ? ease.out(clamp01((t - 0.2) / 1.9)) : 1;
    terrainGroup.scale.y = Math.max(0.001, terrainR);
    ZONE_IDS.forEach((id, i) => {
      const r = Number.isFinite(t) ? ease.back(clamp01((t - 1.9 - i * 0.16) / 1.1)) : 1;
      siteGroups[id].scale.y = Math.max(0.001, r);
    });
    const glowR = Number.isFinite(t) ? clamp01((t - 3.4) / 1.6) : 1;
    glowMat.uniforms.uOpacity.value = glowR;
    const ringR = Number.isFinite(t) ? clamp01((t - 0.1) / 1.4) : 1;
    astro.scale.setScalar(0.4 + 0.6 * ease.out(ringR));
    astro.visible = Number.isFinite(t); // the armillary belongs to the title sequence only
    st.rise = glowR;
  }

  let onIntroDone = null;
  function startIntro(speed = 1) { st.mode = 'intro'; st.introT = 0; st.speed = speed; setRise(0); st.needs = true; }
  function finishIntro(silent) { st.mode = 'journey'; st.introT = INTRO.end; setRise(Infinity); st.needs = true; if (!silent && onIntroDone) onIntroDone(); }
  function jumpToJourney() { st.u = st.targetU; finishIntro(true); }

  const frameCbs = [];
  let raf = 0, lastT = performance.now(), T = 0, fpsAcc = 0, fpsN = 0, qualityStep = 0;
  const camFwd = new THREE.Vector3(), camRight = new THREE.Vector3();

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (document.hidden) { lastT = now; return; }
    const realDt = Math.min(0.3, (now - lastT) / 1000), rawDt = Math.min(0.06, realDt); lastT = now; // camera/intro follow wall-clock time so slow GPUs don't drag
    if (reduced && !st.needs) return;
    const dt = reduced ? 0 : rawDt; T += dt; uniformsShared.uTime.value = T;

    // adaptive quality
    if (!reduced && rawDt > 0) { fpsAcc += rawDt; fpsN++; if (fpsN >= 90) { const fps = fpsN / fpsAcc; fpsAcc = fpsN = 0; if (fps < 27 && qualityStep < 3) { qualityStep++; pixelRatio = Math.max(0.85, pixelRatio - 0.35); if (qualityStep >= 2) { clouds.forEach(c => c.visible = false); weather.mist.pts.visible = false; weather.mist.weight = 0; } resize(); } } }

    // intro / journey
    const k = reduced ? 1 : 1 - Math.exp(-realDt * 3.1);
    st.u += (st.targetU - st.u) * k;
    journeyPose(st.u, camPos, camTgt, shift);
    if (st.mode === 'intro') {
      st.introT += realDt * st.speed; const t = st.introT;
      setRise(t);
      introPose(Math.min(t, INTRO.swoop), tmpV, tmpV2);
      if (t > INTRO.swoop) {
        const e = ease.io(clamp01((t - INTRO.swoop) / (INTRO.end - INTRO.swoop)));
        camPos.set(mix(tmpV.x, camPos.x, e), mix(tmpV.y, camPos.y, e) + Math.sin(Math.PI * e) * 26, mix(tmpV.z, camPos.z, e));
        camTgt.set(mix(tmpV2.x, camTgt.x, e), mix(tmpV2.y, camTgt.y, e), mix(tmpV2.z, camTgt.z, e));
        shift.multiplyScalar(e);
      } else { camPos.copy(tmpV); camTgt.copy(tmpV2); shift.set(0, 0); }
      if (t >= INTRO.end) finishIntro(false);
    }
    // pointer parallax + dwell drift
    st.px += (st.tpx - st.px) * (1 - Math.exp(-rawDt * 3)); st.py += (st.tpy - st.py) * (1 - Math.exp(-rawDt * 3));
    camFwd.subVectors(camTgt, camPos).normalize(); camRight.crossVectors(camFwd, camera.up).normalize();
    if (st.mode === 'journey' && !reduced) { camPos.addScaledVector(camRight, st.px * 1.6 + (st.dwell - 0.5) * 5); camPos.y += -st.py * 0.9; camTgt.addScaledVector(camRight, st.px * 0.5); }
    const gy = Math.max(heightAt(camPos.x, camPos.z), 0) + 3; if (camPos.y < gy) camPos.y = gy;
    camera.position.copy(camPos); camera.lookAt(camTgt);
    shiftCur.lerp(shift, reduced ? 1 : 1 - Math.exp(-rawDt * 4)); applyView();

    // environment
    blendEnv(st.u);
    // the title sequence is shot from ~350 units out: thin the fog so the map reads, then thicken as we descend
    const fogK = st.mode === 'intro' ? 0.26 + 0.74 * ease.io(clamp01((st.introT - INTRO.swoop + 0.6) / (INTRO.end - INTRO.swoop + 0.6))) : 1;
    scene.fog.color.copy(env.fog); scene.fog.density = env.fd * fogK; uniformsShared.uFogD.value = env.fd * fogK;
    scene.background = null;
    hemi.color.copy(env.hs); hemi.groundColor.copy(env.hg); hemi.intensity = env.hi * Math.PI;
    sun.color.copy(env.sun); sun.intensity = env.si * Math.PI; sun.position.copy(env.dir).multiplyScalar(300).add(camPos); sun.target.position.copy(camPos);
    sky.mesh.position.copy(camPos); sky.mat.uniforms.uTop.value.copy(env.top); sky.mat.uniforms.uHor.value.copy(env.hor);
    sky.mat.uniforms.uSunDir.value.copy(env.dir); sky.mat.uniforms.uSunCol.value.copy(env.sun); sky.mat.uniforms.uStars.value = env.stars;
    const wu = water.mat.uniforms; wu.uDeep.value.copy(env.deep); wu.uShallow.value.copy(env.shal); wu.uSky.value.copy(env.hor); wu.uFogC.value.copy(env.fog);
    wu.uSunDir.value.copy(env.dir); wu.uSunCol.value.copy(env.sun); wu.uCam.value.copy(camPos);
    clouds.forEach((c, i) => { c.material.map.offset.x += dt * 0.0011 * (i + 1); c.material.map.offset.y += dt * 0.0004; c.material.color.copy(env.hor).lerp(WHITE, 0.55); c.position.x = camPos.x * 0.9 + 15; c.position.z = camPos.z * 0.9 - 5; });

    // zone lights follow the active kingdom
    const zi = Math.round(st.u);
    for (const [id, l] of Object.entries(lights)) {
      const zoneId = id === 'dragonstone2' ? 'dragonstone' : id; const idx = ZONE_IDS.indexOf(zoneId);
      const d = Math.abs(st.u - idx); const near = 1 - smooth(0.2, 1.4, d);
      const base = l.userData.base || (l.userData.base = l.intensity);
      const flick = id.startsWith('dragon') ? 0.82 + 0.18 * Math.sin(T * 7 + idx) * Math.sin(T * 3.1) : 0.92 + 0.08 * Math.sin(T * 5 + idx * 3);
      l.intensity = base * (0.16 + 0.84 * near) * flick * (1 + (flares[zoneId] || 0) * 1.6);
    }
    for (const id in flares) flares[id] = Math.max(0, flares[id] - rawDt * 1.1);

    // weather
    for (const k2 of ['snow', 'ember', 'dust', 'mist']) weather[k2].update(dt, T, camPos, reduced ? 0 : (env.w[k2] || 0) * (st.mode === 'intro' ? clamp01((st.introT - 5.2) / 1.6) : 1) * (k2 === 'mist' && qualityStep >= 2 ? 0 : 1));
    // smoke over Dragonmont
    if (smoke.src) {
      const a = smoke.pts.geometry.attributes.position.array, s = smoke.pts.geometry.attributes.aSize.array;
      for (let i = 0; i < smoke.n; i++) { const life = ((T * 0.07 + smoke.ph[i]) % 1); a[i * 3] = smoke.src[0] + Math.sin(i * 2.1 + T * 0.3) * (2 + life * 9) + life * 5; a[i * 3 + 1] = smoke.src[1] + life * 36; a[i * 3 + 2] = smoke.src[2] + Math.cos(i * 1.7 + T * 0.25) * (2 + life * 8); s[i] = 5 + life * 18; }
      smoke.pts.geometry.attributes.position.needsUpdate = true; smoke.pts.geometry.attributes.aSize.needsUpdate = true;
      smoke.mat.uniforms.uOpacity.value = 0.32 * clamp01(1 - Math.abs(st.u - 3) / 1.6);
    }

    // living details
    banners.forEach(b => { b.m.rotation.y = b.base + Math.sin(T * 1.5 + b.ph) * 0.16; });
    ships.forEach(s => { s.s.position.y = s.y0 + Math.sin(T * 0.9 + s.ph) * 0.18; s.s.rotation.z = Math.sin(T * 0.7 + s.ph) * 0.04; });
    rays.forEach(r => { r.material.opacity = 0.07 + 0.05 * Math.sin(T * 0.6 + r.userData.ph); });
    if (beam) beam.rotation.y = T * 0.55;
    astroRings.forEach((r, i) => { r.rg.rotation.z += dt * r.spin * (i % 2 ? -1 : 1); });
    ravens.forEach(r => {
      r.a += dt * r.s; const x = r.c.x + Math.cos(r.a) * r.r, z = r.c.z + Math.sin(r.a) * r.r, y = r.c.y + r.h + Math.sin(T * 0.8 + r.ph) * 1.4;
      r.g.position.set(x, y, z);
      const na = r.a + 0.05 * Math.sign(r.s); tmpV.set(r.c.x + Math.cos(na) * r.r, y, r.c.z + Math.sin(na) * r.r); r.g.lookAt(tmpV);
      const f = Math.sin(T * 8 + r.ph * 5) * 0.55; r.g.userData.wr.rotation.z = f; r.g.userData.wl.rotation.z = -f;
    });

    renderer.render(scene, camera);
    st.needs = false;
    if (frameCbs.length) for (const cb of frameCbs) cb();
  }

  /* ------------------------------------------------------------------ public api */
  const labelPos = {};
  const LABEL_H = { wall: 20, winterfell: 28, kingslanding: 26, dragonstone: 38, braavos: 41, oldtown: 62, redkeep: 36, ravenry: 40 };
  function project(id, out = {}) {
    const l = LOC[id]; tmpV.set(l.x, groundY(id) + LABEL_H[id], l.z);
    const d = tmpV.distanceTo(camera.position); tmpV.project(camera);
    out.x = (tmpV.x * 0.5 + 0.5) * vw; out.y = (-tmpV.y * 0.5 + 0.5) * vh; out.dist = d; out.visible = tmpV.z < 1 && Math.abs(tmpV.x) < 1.15 && Math.abs(tmpV.y) < 1.15; return out;
  }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { lastT = performance.now(); st.needs = true; });
  resize(); setRise(0); raf = requestAnimationFrame(frame);

  return {
    INTRO, startIntro, jumpToJourney, resize,
    onIntroDone: (fn) => { onIntroDone = fn; },
    onFrame: (fn) => frameCbs.push(fn),
    setProgress(u, dwell = 0.5) { st.targetU = Math.max(0, Math.min(7, u)); st.dwell = dwell; st.needs = true; },
    setPointer(nx, ny) { st.tpx = nx; st.tpy = ny; },
    flare(id, amt = 1) { if (id in flares) flares[id] = Math.min(1.5, flares[id] + amt); st.needs = true; },
    project: (id) => project(id, labelPos[id] || (labelPos[id] = {})),
    get introTime() { return st.introT; },
    get mode() { return st.mode; },
    get u() { return st.u; },
    render() { st.needs = true; },
  };
}
