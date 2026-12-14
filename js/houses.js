// The four Great Houses: one central config that drives the theme tokens, the particle weather,
// the sigils and the selector. Everything about a House lives in HOUSES.
//
// Sigils are original, stylised heraldic drawings (not the show's artwork).

export const ORDER = ['stark', 'lannister', 'targaryen', 'baratheon'];

export const HOUSES = {
  stark: {
    id: 'stark', name: 'Stark', words: 'Winter is coming.', realm: 'The North', creature: 'Direwolf',
    swatch: ['#e9eef2', '#9cc3dc', '#3b4650', '#aeb7bf'],
    tokens: {
      '--ink': '#05080d', '--stone-1': '#0f151c', '--stone-2': '#17202a',
      '--gold': '#9cc3dc', '--gold-hi': '#dff0fa', '--gold-rgb': '156 195 220',
      '--ember': '#8fb8d8', '--ember-rgb': '143 184 216', '--btn-1': '#cfe6f5', '--btn-2': '#7aa6c4',
      '--wash-rgb': '120 170 215',
      '--surface-inset': 'inset 0 1px 0 rgb(220 240 255 / .14), inset 0 0 44px rgb(140 190 225 / .05)',
      '--chat-fx': 'radial-gradient(circle, rgb(235 245 255 / .9) 0 1px, transparent 1.6px), radial-gradient(circle, rgb(200 225 245 / .7) 0 1.2px, transparent 2px)',
      '--chat-fx-size': '74px 96px, 118px 140px', '--fx-dir': '1',
    },
    fx: 'snow', light: 0xbfd8ee, rim: 0x7fb0d8, themeColor: '#0f151c',
  },
  lannister: {
    id: 'lannister', name: 'Lannister', words: 'Hear me roar!', realm: 'The Westerlands', creature: 'Lion',
    swatch: ['#8c1a22', '#d4a937', '#3a0f14', '#0c0708'],
    tokens: {
      '--ink': '#0a0506', '--stone-1': '#170f10', '--stone-2': '#231416',
      '--gold': '#d1a63f', '--gold-hi': '#f1d98f', '--gold-rgb': '209 166 63',
      '--ember': '#c0393a', '--ember-rgb': '192 57 58', '--btn-1': '#efd184', '--btn-2': '#b88a28',
      '--wash-rgb': '170 40 40',
      '--surface-inset': 'inset 0 1px 0 rgb(241 217 143 / .16), inset 0 -26px 50px -30px rgb(150 30 36 / .22)',
      '--chat-fx': 'radial-gradient(circle, rgb(255 205 110 / .95) 0 1px, transparent 1.7px), radial-gradient(circle, rgb(220 80 70 / .8) 0 1.2px, transparent 2px)',
      '--chat-fx-size': '80px 100px, 120px 150px', '--fx-dir': '-1',
    },
    fx: 'ember', light: 0xffd9a0, rim: 0xc0393a, themeColor: '#170f10',
  },
  targaryen: {
    id: 'targaryen', name: 'Targaryen', words: 'Fire and blood.', realm: 'Dragonstone', creature: 'Dragon',
    swatch: ['#0c0809', '#a31f1c', '#e0662f', '#b99646'],
    tokens: {
      '--ink': '#060304', '--stone-1': '#130c0d', '--stone-2': '#1d1112',
      '--gold': '#d8683a', '--gold-hi': '#f6b07c', '--gold-rgb': '216 104 58',
      '--ember': '#c42a22', '--ember-rgb': '196 42 34', '--btn-1': '#f2a56a', '--btn-2': '#b8381f',
      '--wash-rgb': '200 50 30',
      '--surface-inset': 'inset 0 1px 0 rgb(246 176 124 / .13), inset 0 -34px 56px -30px rgb(200 40 25 / .26)',
      '--chat-fx': 'radial-gradient(circle, rgb(255 140 60 / .95) 0 1px, transparent 1.7px), radial-gradient(circle, rgb(255 70 40 / .8) 0 1.3px, transparent 2.1px)',
      '--chat-fx-size': '70px 92px, 110px 136px', '--fx-dir': '-1',
    },
    fx: 'ash', light: 0xffb27a, rim: 0xe0432a, themeColor: '#130c0d',
  },
  baratheon: {
    id: 'baratheon', name: 'Baratheon', words: 'Ours is the fury.', realm: "Storm's End", creature: 'Stag',
    swatch: ['#d4a52a', '#a8885a', '#2a2f36', '#14110d'],
    tokens: {
      '--ink': '#06080b', '--stone-1': '#12161b', '--stone-2': '#1b2027',
      '--gold': '#c4a04f', '--gold-hi': '#ead594', '--gold-rgb': '196 160 79',
      '--ember': '#a9835a', '--ember-rgb': '169 131 90', '--btn-1': '#e6cd88', '--btn-2': '#9c7a36',
      '--wash-rgb': '150 160 185',
      '--surface-inset': 'inset 0 1px 0 rgb(234 213 148 / .12), inset 0 0 0 1px rgb(150 160 185 / .06)',
      '--chat-fx': 'linear-gradient(104deg, transparent 0 46%, rgb(190 205 230 / .55) 47% 50%, transparent 51%)',
      '--chat-fx-size': '34px 58px', '--fx-dir': '1',
    },
    fx: 'rain', light: 0xdfe6f2, rim: 0xd4a52a, themeColor: '#12161b', lightning: true,
  },
};

/* ───────────────────────── sigils ───────────────────────── */
const SHIELD = 'M5 5H59V40C59 56 47 67 32 73C17 67 5 56 5 40Z';
const mirror = (pts) => pts.map(([x, y]) => [64 - x, y]);
const poly = (pts, fill, extra = '') => `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
const sym = (pts, fill, extra = '') => poly(pts, fill, extra) + poly(mirror(pts), fill, extra);

const SIGIL = {
  stark: () => `<path d="${SHIELD}" fill="#e9eef2"/>` +
    sym([[14, 28], [15, 7], [28, 20]], '#7f8a93') +
    poly([[32, 20], ...[[23, 22], [16, 30], [13, 40], [18, 48], [25, 52], [29, 60]], [32, 63], ...mirror([[29, 60], [25, 52], [18, 48], [13, 40], [16, 30], [23, 22]])], '#97a1a9') +
    sym([[32, 40], [26, 44], [27, 53], [32, 58]], '#d3d9de') +
    sym([[20, 33], [28, 36], [22, 38]], '#2b3238') +
    `<ellipse cx="32" cy="58" rx="3.2" ry="2.2" fill="#22282d"/>` +
    `<path d="${SHIELD}" fill="none" stroke="#56626b" stroke-width="2"/>`,
  lannister: () => `<path d="${SHIELD}" fill="#8c1a22"/>` +
    Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.2832; return `<circle cx="${(32 + Math.cos(a) * 19).toFixed(1)}" cy="${(37 + Math.sin(a) * 20).toFixed(1)}" r="6.2" fill="#c5942c"/>`; }).join('') +
    `<circle cx="32" cy="37" r="18" fill="#d9a93a"/><ellipse cx="32" cy="40" rx="11" ry="14" fill="#efc85f"/>` +
    sym([[22, 30], [30, 33], [24, 35]], '#6d4a10') +
    `<ellipse cx="27.6" cy="35.8" rx="1.6" ry="1.2" fill="#2a1604"/><ellipse cx="36.4" cy="35.8" rx="1.6" ry="1.2" fill="#2a1604"/>` +
    `<path d="M28.5 42h7l-3.5 5z" fill="#2a1604"/><ellipse cx="32" cy="50" rx="6.2" ry="4.2" fill="#f7dc8d"/><path d="M32 47v4M29 52c1.5 1 4.5 1 6 0" stroke="#2a1604" stroke-width="1.1" fill="none" stroke-linecap="round"/>` +
    `<path d="${SHIELD}" fill="none" stroke="#e0b64a" stroke-width="2"/>`,
  targaryen: () => `<path d="${SHIELD}" fill="#0d0a0a"/>` +
    `<path d="M32 47C24 38 14 33 6 24C10 36 9 44 15 52C19 48 23 52 25 56C28 52 30 54 32 54Z" fill="#b8231f"/><path d="${'M32 47C24 38 14 33 6 24C10 36 9 44 15 52C19 48 23 52 25 56C28 52 30 54 32 54Z'}" fill="#b8231f" transform="translate(64 0) scale(-1 1)"/>` +
    `<ellipse cx="32" cy="55" rx="7" ry="10" fill="#8f1a17"/><path d="M32 63C32 70 41 70 43 64" stroke="#b8231f" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<g stroke="#b8231f" stroke-width="4.2" fill="none" stroke-linecap="round"><path d="M32 52V27"/><path d="M30 50C23 44 17 37 17 27"/><path d="M34 50C41 44 47 37 47 27"/></g>` +
    poly([[28, 27], [36, 27], [35, 15], [32, 10], [29, 15]], '#d02a24') + poly([[12, 29], [21, 28], [22, 15], [16, 13]], '#d02a24') + poly([[52, 29], [43, 28], [42, 15], [48, 13]], '#d02a24') +
    `<path d="M29 14L27 8M35 14L37 8M16 14L12 9M48 14L52 9" stroke="#e0b64a" stroke-width="1.4" stroke-linecap="round"/>` +
    `<path d="${SHIELD}" fill="none" stroke="#a31f1c" stroke-width="2"/>`,
  baratheon: () => `<path d="${SHIELD}" fill="#d4a52a"/>` +
    `<g stroke="#14100a" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M27 35C20 29 16 21 14 9"/><path d="M22 27L12 25M19 20L11 15M16 14L19 6M24 31L17 33"/><path d="M37 35C44 29 48 21 50 9"/><path d="M42 27L52 25M45 20L53 15M48 14L45 6M40 31L47 33"/></g>` +
    sym([[23, 40], [12, 37], [22, 46]], '#14100a') +
    poly([[32, 68], [24, 52], [23, 38], [32, 34], [41, 38], [40, 52]], '#14100a') +
    `<ellipse cx="27.6" cy="43" rx="1.3" ry="1" fill="#d4a52a"/><ellipse cx="36.4" cy="43" rx="1.3" ry="1" fill="#d4a52a"/>` +
    `<path d="M21 36L21 27L26.5 31.5L32 25L37.5 31.5L43 27L43 36Z" fill="#f0c94a" stroke="#14100a" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="${SHIELD}" fill="none" stroke="#14100a" stroke-width="2"/>`,
};

export function sigilSVG(id, cls = 'sigil') {
  return `<svg class="${cls}" viewBox="0 0 64 78" aria-hidden="true" focusable="false">${SIGIL[id]()}</svg>`;
}

/* ───────────────────────── theme ───────────────────────── */
export function applyTheme(id) {
  const h = HOUSES[id], root = document.documentElement;
  root.dataset.house = id;
  for (const [k, v] of Object.entries(h.tokens)) root.style.setProperty(k, v);
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = h.themeColor;
}

export function savedHouse() {
  try { const v = localStorage.getItem('house'); if (HOUSES[v]) return v; } catch (e) { /* storage blocked */ }
  return 'stark';
}
export function saveHouse(id) { try { localStorage.setItem('house', id); } catch (e) { /* ignore */ } }

/* ───────────────────────── particle weather ───────────────────────── */
// A single 2D canvas under the page content. When the House changes the old particles fade out
// while the new kind fades in, so the weather transforms instead of cutting.
export function createFx(canvas, { mobile, reduced }) {
  if (reduced) { canvas.style.display = 'none'; return { setType() {}, pause() {} }; }
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, type = 'snow', flash = 0, nextBolt = 6, running = true, last = performance.now();
  const parts = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const target = { snow: 52, ember: 36, ash: 46, rain: 46 };
  const k = mobile ? 0.55 : 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize(); addEventListener('resize', resize);

  function spawn(t, initial) {
    const p = { t, x: rnd(0, W), y: initial ? rnd(0, H) : -10, a: 0, fade: 0, age: 0, kind: 'p', ph: rnd(0, 6.28), r: 1, vx: 0, vy: 0 };
    if (t === 'snow') { p.r = rnd(0.8, 2.6); p.vy = rnd(14, 34) * (0.5 + p.r / 3); p.vx = rnd(-6, 6); p.max = rnd(0.35, 0.8); }
    else if (t === 'ember') { p.y = initial ? rnd(0, H) : H + 10; p.r = rnd(0.8, 2.3); p.vy = -rnd(14, 40); p.vx = rnd(-8, 10); p.max = rnd(0.4, 0.9); p.col = Math.random() < 0.75 ? '255,196,98' : '220,70,60'; }
    else if (t === 'ash') {
      const r = Math.random();
      if (r < 0.55) { p.kind = 'ash'; p.r = rnd(0.9, 2.2); p.vy = rnd(10, 26); p.vx = rnd(-8, 8); p.max = rnd(0.25, 0.55); }
      else { p.kind = 'ember'; p.y = initial ? rnd(0, H) : H + 10; p.r = rnd(0.9, 2.4); p.vy = -rnd(18, 52); p.vx = rnd(-10, 12); p.max = rnd(0.5, 1); p.col = Math.random() < 0.6 ? '255,120,50' : '255,70,40'; }
    }
    else if (t === 'rain') { p.r = rnd(8, 16); p.vy = rnd(520, 760); p.vx = -p.vy * 0.2; p.max = rnd(0.12, 0.3); p.x = rnd(-40, W + 120); }
    return p;
  }
  // slow haze blobs: northern mist, volcanic smoke, storm cloud shadow
  function spawnHaze(t, initial) {
    const col = t === 'snow' ? '200,225,245' : t === 'ash' ? '40,24,24' : '60,70,90';
    return { t, kind: 'haze', x: initial ? rnd(0, W) : -300, y: t === 'ash' ? rnd(H * 0.5, H) : rnd(H * 0.1, H * 0.9), r: rnd(220, 420), vx: rnd(8, 18), vy: t === 'ash' ? -rnd(4, 9) : 0, max: t === 'snow' ? 0.07 : t === 'ash' ? 0.16 : 0.14, col, a: 0, fade: 0, age: 0, ph: 0 };
  }
  const hazeOf = { snow: 3, ash: 3, rain: 3, ember: 0 };

  function setType(t, instant) {
    if (t === type && parts.length) return;
    type = t;
    for (const p of parts) if (p.t !== t) p.fade = -1; // old kind fades out
    if (instant) { parts.length = 0; }
    const n = Math.round(target[t] * k);
    for (let i = 0; i < n; i++) parts.push(spawn(t, true));
    for (let i = 0; i < hazeOf[t]; i++) parts.push(spawnHaze(t, true));
  }

  function step(dt, now) {
    ctx.clearRect(0, 0, W, H);
    // keep populations topped up
    let n = 0, nh = 0; for (const p of parts) if (p.t === type && p.fade >= 0) (p.kind === 'haze' ? nh++ : n++);
    if (n < Math.round(target[type] * k) && Math.random() < 0.6) parts.push(spawn(type, false));
    if (nh < hazeOf[type] && Math.random() < 0.01) parts.push(spawnHaze(type, false));
    ctx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.age += dt;
      const inA = Math.min(1, p.age / 1.8);
      if (p.fade < 0) { p.a = Math.max(0, p.a - dt * 0.7); if (p.a <= 0.01) { parts.splice(i, 1); continue; } }
      else p.a = p.max * inA;
      p.x += (p.vx + (p.kind === 'haze' ? 0 : Math.sin(now / 1100 + p.ph) * 8)) * dt; p.y += p.vy * dt;
      if (p.kind === 'haze') {
        if (p.x - p.r > W) { parts.splice(i, 1); continue; }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(${p.col},${(p.a).toFixed(3)})`); g.addColorStop(1, `rgba(${p.col},0)`);
        ctx.globalCompositeOperation = p.t === 'snow' ? 'lighter' : 'source-over'; ctx.fillStyle = g; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); ctx.globalCompositeOperation = 'lighter';
        continue;
      }
      const off = p.y > H + 20 || p.y < -30 || p.x < -140 || p.x > W + 140; if (off) { if (p.fade < 0) { parts.splice(i, 1); continue; } Object.assign(p, spawn(p.t, false), { age: 99 }); continue; }
      if (p.t === 'rain') { ctx.strokeStyle = `rgba(190,205,230,${p.a})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * 0.022, p.y - p.r * 1.4); ctx.stroke(); continue; }
      const fl = p.kind === 'ember' || p.t === 'ember' ? 0.7 + 0.3 * Math.sin(now / 140 + p.ph * 3) : 1;
      if (p.t === 'snow') ctx.fillStyle = `rgba(225,240,255,${p.a})`;
      else if (p.kind === 'ash') ctx.fillStyle = `rgba(150,140,140,${p.a * 0.8})`;
      else { ctx.fillStyle = `rgba(${p.col},${p.a * fl})`; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      if (p.kind === 'ember' || p.t === 'ember') { ctx.fillStyle = `rgba(${p.col},${p.a * fl * 0.18})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.2832); ctx.fill(); }
    }
    ctx.globalCompositeOperation = 'source-over';
    // storm light: rare, slow swell and fade; never a hard flash
    if (type === 'rain') {
      nextBolt -= dt; if (nextBolt < 0) { flash = 1; nextBolt = rnd(9, 20); }
      if (flash > 0) { const f = Math.sin(Math.min(1, 1 - flash) * Math.PI) ; flash = Math.max(0, flash - dt * 1.6); ctx.fillStyle = `rgba(214,224,245,${(0.075 * (0.4 + Math.abs(Math.sin(flash * 11)) * 0.6) * Math.min(1, flash * 3)).toFixed(3)})`; ctx.fillRect(0, 0, W, H); void f; }
    } else flash = 0;
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden || !running) { last = now; return; }
    const dt = Math.min(0.1, (now - last) / 1000); if (now - last < 30) return; last = now;
    step(dt, now);
  }
  requestAnimationFrame(loop);
  return { setType, pause(v) { running = !v; } };
}

/* ───────────────────────── selector (top bar) ───────────────────────── */
export function mountSelector(host, { current, onPick }) {
  host.classList.add('hs');
  host.innerHTML = `
    <button type="button" class="hs-btn" id="house-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="house-menu" aria-label="Choose your House">
      <span class="hs-sigil"></span><span class="hs-label"><small>House</small><b></b></span>
      <svg class="hs-chev" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
    <div class="hs-menu" id="house-menu" role="listbox" aria-label="Great Houses" tabindex="-1">
      <p class="hs-head">Choose your House</p>
      ${ORDER.map((id) => { const h = HOUSES[id]; return `
      <button type="button" class="hs-opt" role="option" data-house="${id}" aria-selected="false" style="--c:${h.tokens['--gold']};--c2:${h.swatch[1]};--pv:linear-gradient(100deg, transparent 30%, ${h.swatch[0]}33 60%, ${h.swatch[1]}55)">
        ${sigilSVG(id, 'hs-opt-sigil')}
        <span class="hs-opt-text"><b>${h.name}</b><em>${h.words}</em><small>${h.realm}</small>
          <span class="hs-dots">${h.swatch.map((c) => `<i style="background:${c}"></i>`).join('')}</span></span>
      </button>`; }).join('')}
    </div>`;
  const btn = host.querySelector('#house-btn'), menu = host.querySelector('#house-menu');
  const opts = [...host.querySelectorAll('.hs-opt')];
  const set = (id) => {
    host.querySelector('.hs-sigil').innerHTML = sigilSVG(id, 'hs-sigil-svg');
    host.querySelector('.hs-label b').textContent = HOUSES[id].name;
    opts.forEach((o) => o.setAttribute('aria-selected', String(o.dataset.house === id)));
  };
  const open = (focusSel) => { host.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); if (focusSel) (opts.find((o) => o.getAttribute('aria-selected') === 'true') || opts[0]).focus(); };
  const close = (refocus) => { host.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); if (refocus) btn.focus(); };
  btn.addEventListener('click', () => (host.classList.contains('open') ? close() : open(false)));
  btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); } });
  opts.forEach((o, i) => {
    o.addEventListener('click', () => { onPick(o.dataset.house); close(true); });
    o.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); opts[(i + 1) % 4].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); opts[(i + 3) % 4].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') close();
    });
  });
  document.addEventListener('pointerdown', (e) => { if (!host.contains(e.target)) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && host.classList.contains('open')) close(true); });
  set(current);
  return { set };
}
