// Sanjeev's companion: his own frame animations (running left/right, saying hi, thinking), cut out of his photos
// (see sprites/). He runs along the bottom of the page, stops to say hi or sit and think, waves when you hover
// near him, and when you click him he waves and runs over to the chat, where he sits and thinks while it is open.
// The sheets are 8 frames each, laid out horizontally; sprites/manifest.json records the frame sizes.

const SHEETS = {
  runL: { url: 'sprites/run_left.webp', fw: 261, fh: 343 },
  runR: { url: 'sprites/run_right.webp', fw: 164, fh: 319 },
  hi: { url: 'sprites/hi.webp', fw: 198, fh: 345 },
  think: { url: 'sprites/think.webp', fw: 196, fh: 260 },
  // 20-frame scene (5 x 4 grid): he meets a white wolf, kneels to pet it, the wolf dissolves into snow-mist, he stands again.
  // ax = x of his body inside each frame, so he stays put while the wolf appears to his right.
  wolf: { url: 'sprites/wolf.webp', fw: 373, fh: 332, cols: 5, n: 20, ax: 100, k: 1.28 },
};
const FPS = { runL: 14, runR: 14, hi: 9, think: 4, wolf: 7 };
const HOLD = { wolf: { 0: 0.5, 2: 0.2, 4: 0.3, 7: 0.9, 12: 0.3, 19: 0.4 } }; // extra seconds on a frame (index)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);

export function createCompanion({ host, button, mobile, reduced, isBusy }) {
  let canvas, ctx;
  try {
    canvas = document.createElement('canvas'); canvas.className = 'companion-canvas'; canvas.setAttribute('aria-hidden', 'true');
    ctx = canvas.getContext('2d'); host.appendChild(canvas);
  } catch (e) { return null; }

  const K = mobile ? 0.34 : 0.5; // css pixels per sheet pixel (the sheets are drawn at 2x for sharp edges)
  const KS = (sh) => K * (sh.k || 1);
  const imgs = {}; let loaded = 0, failed = false;
  let wolfReady = false;
  { const im = new Image(); im.decoding = 'async'; im.onload = () => { wolfReady = true; }; im.src = SHEETS.wolf.url; imgs.wolf = im; }
  for (const [k, s] of Object.entries(SHEETS)) {
    if (k === 'wolf') continue;
    const im = new Image(); im.decoding = 'async'; im.onload = () => { loaded++; if (loaded === 4) ready(); }; im.onerror = () => { if (!failed) { failed = true; canvas.remove(); button.classList.add('fallback'); } }; im.src = s.url; imgs[k] = im;
  }

  // state
  let arrive = null, firstWolf = true, anim = '', frame = 0, ft = 0, flip = false, x = innerWidth * 0.6, y = 0, ty = 0, hold = true, once = false, pingpong = false, dirP = 1;
  let mode = 'idle', timer = 1.2, target = x, chatOpen = false, summoned = false, summonResolve = null, chatRect = null;
  let lastScroll = 0, lastHover = -99, lastSpecial = -8, time = 0, last = performance.now(), frozen = false, visible = false;
  const ptr = { x: -999, y: -999, t: -99 };
  const lane = () => (mobile ? 62 : 2);
  const yMax = () => Math.max(0, Math.min(innerHeight * (mobile ? 0.3 : 0.3), innerHeight - (mobile ? 62 : 2) - 330 * K - 90)); // how far up the screen he may roam
  const depth = () => 1 - 0.32 * (yMax() ? clamp(y / yMax(), 0, 1) : 0); // smaller further up = further away
  const bounds = () => ({ min: mobile ? 60 : 190, max: innerWidth - (mobile ? 60 : 90) });
  const chatX = () => (mobile ? innerWidth - 70 : clamp((chatRect?.() ? chatRect().left : innerWidth - 420) - 120, bounds().min, bounds().max));
  addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  const blocked = () => chatOpen || summoned || isBusy?.() || performance.now() - lastScroll < 1400;

  function setAnim(name, opts = {}) {
    if (anim !== name) { anim = name; const s = SHEETS[name]; canvas.width = s.fw; canvas.height = s.fh; canvas.style.width = Math.round(s.fw * KS(s)) + 'px'; canvas.style.height = Math.round(s.fh * KS(s)) + 'px'; }
    frame = opts.frame ?? 0; ft = 0; once = !!opts.once; pingpong = !!opts.pingpong; dirP = 1; draw();
  }
  function draw() { const s = SHEETS[anim]; if (!s || !imgs[anim].complete || !imgs[anim].naturalWidth) return; const cols = s.cols || 8; ctx.clearRect(0, 0, s.fw, s.fh); ctx.drawImage(imgs[anim], (frame % cols) * s.fw, Math.floor(frame / cols) * s.fh, s.fw, s.fh, 0, 0, s.fw, s.fh); }
  function stand() { mode = 'idle'; timer = rnd(1.6, 4); setAnim('hi', { frame: 0 }); hold = true; }
  function say(next) { mode = 'hi'; hold = false; setAnim('hi', { once: true }); onDone = next || stand; }
  function sit(sec) { mode = 'think'; timer = sec; hold = false; flip = x < innerWidth / 2; setAnim('think', { pingpong: true }); }
  function runTo(tx, tyy = y, cb = stand) { arrive = cb; target = tx; ty = tyy; mode = 'run'; hold = false; const goRight = tx > x; flip = false; setAnim(goRight ? 'runR' : 'runL'); }
  function playWolf() { mode = 'wolf'; hold = false; flip = false; setAnim('wolf', { once: true }); onDone = stand; }
  function goWolf() {
    const b = bounds(), rightRoom = (SHEETS.wolf.fw - SHEETS.wolf.ax) * KS(SHEETS.wolf) + 30, ym = yMax();
    const hi = Math.max(b.min, Math.min(b.max, innerWidth - rightRoom));
    runTo(rnd(b.min, hi), rnd(0, ym * 0.7), playWolf);
  }
  let onDone = stand;

  function choose() {
    if (reduced) return stand();
    if (chatOpen || summoned) return sit(rnd(6, 10));
    const r = Math.random(), special = time - lastSpecial > 24 && !blocked();
    if (special && wolfReady && (firstWolf || Math.random() < 0.25)) { firstWolf = false; lastSpecial = time; return goWolf(); }
    if (special && r < 0.28) { lastSpecial = time; return say(); }
    if (special && r < 0.5) { lastSpecial = time; return sit(rnd(5, 8)); }
    const b = bounds(), ym = yMax(); let tx, tyy, ok = false;
    for (let i = 0; i < 10 && !ok; i++) { tx = rnd(b.min, b.max); tyy = rnd(0, ym); ok = Math.hypot(tx - x, tyy - y) > 240 && Math.abs(tyy - y) > ym * 0.25; }
    runTo(tx, tyy);
  }

  function tick(dt) {
    time += dt;
    // the page got busy: calm down where he is
    if (blocked() && !summoned && !chatOpen && mode === 'hi') { /* let the wave finish */ }
    if (mode === 'idle') { timer -= dt; if (timer <= 0) choose(); }
    else if (mode === 'think') { timer -= dt; if (timer <= 0 && !(chatOpen || summoned)) stand(); else if (timer <= 0) timer = rnd(6, 10); }
    else if (mode === 'run' || mode === 'chatrun') {
      const tx = mode === 'chatrun' ? chatX() : target, tyy = mode === 'chatrun' ? 0 : ty, dx = tx - x, dy = tyy - y, dist = Math.hypot(dx, dy), sp = (mode === 'chatrun' ? 1.25 : 1) * (mobile ? 150 : 250) * (0.6 + 0.4 * depth());
      if (dist < 6) { if (mode === 'chatrun') { summonResolve?.(); summonResolve = null; sit(rnd(6, 10)); } else { const f = arrive || stand; arrive = null; f(); } }
      else { const st = Math.min(dist, sp * dt); x += dx / dist * st; y += dy / dist * st; const want = dx > 0 ? 'runR' : 'runL'; if (Math.abs(dx) > 3 && anim !== want) setAnim(want); }
    }
    // hover: wave when the pointer comes close and he is free
    if (mode === 'idle' && time - ptr.t < 2 && time - lastHover > 14 && !blocked() && Math.abs(ptr.x - x) < 90 && ptr.y < innerHeight - lane() - y + 20 && ptr.y > innerHeight - lane() - y - SHEETS.hi.fh * K * depth() - 20) { lastHover = time; say(); }
    // frames
    if (!hold) {
      ft += dt; const sheet = SHEETS[anim], nf = sheet.n || 8;
      for (;;) {
        const step = 1 / FPS[anim] + (HOLD[anim]?.[frame] || 0); if (ft < step) break;
        ft -= step;
        if (pingpong) { frame += dirP; if (frame >= 7) { frame = 7; dirP = -1; } else if (frame <= 0) { frame = 0; dirP = 1; } }
        else { frame++; if (frame >= nf) { if (once) { frame = nf - 1; hold = true; const f = onDone; onDone = stand; setTimeout(() => f(), 350); } else frame = 0; } }
      }
      draw();
    }
  }
  function place() {
    if (!visible || !anim) return;
    const s = SHEETS[anim], sc = depth(), w = s.fw * KS(s), h = s.fh * KS(s), ox = (s.ax ?? s.fw / 2) * KS(s), left = x - ox, top = innerHeight - lane() - y - h + 2;
    // scale about the feet-centre so the ground contact stays put
    canvas.style.transformOrigin = `${ox}px 100%`;
    canvas.style.transform = `translate(${Math.round(left)}px, ${Math.round(innerHeight - lane() - y - h + 2)}px) scale(${flip ? -sc : sc}, ${sc})`;
    const bw = (anim === 'wolf' ? 70 : Math.max(70, w * 0.55)) * sc, bh = h * 0.92 * sc, bTop = innerHeight - lane() - y + 2 - bh;
    button.style.transform = `translate(${(x - bw / 2).toFixed(1)}px, ${bTop.toFixed(1)}px)`; button.style.pointerEvents = (mode === 'run' || mode === 'chatrun') && y > 40 ? 'none' : ''; button.style.width = bw + 'px'; button.style.height = bh + 'px';
  }
  function frameLoop(now) {
    requestAnimationFrame(frameLoop);
    if (document.hidden) { last = now; return; }
    const raw = (now - last) / 1000; if (raw < 0.016) return; last = now;
    if (frozen || !visible) return;
    if (!reduced) tick(Math.min(0.1, raw)); place();
  }
  function ready() {
    visible = true; canvas.style.opacity = '1'; setAnim('hi', { frame: 0 });
    if (reduced) { x = innerWidth - (mobile ? 90 : 150); stand(); place(); return; }
    x = rnd(bounds().min, bounds().max); y = 0; place();
  }
  canvas.style.opacity = '0';
  requestAnimationFrame(frameLoop);

  return {
    setHouse() { return Promise.resolve(); },
    summon() {
      if (reduced || !visible) return Promise.resolve();
      summoned = true;
      return new Promise((resolve) => {
        const t = setTimeout(() => { summonResolve = null; resolve(); }, 5000); summonResolve = () => { clearTimeout(t); resolve(); };
        const go = () => { mode = 'chatrun'; hold = false; const goRight = chatX() > x; setAnim(goRight ? 'runR' : 'runL'); };
        if (mode === 'wolf') onDone = () => say(go); else say(go); // let the wolf scene finish first
      });
    },
    setChatOpen(v, rectFn) { chatOpen = v; if (rectFn) chatRect = rectFn; if (!v) { summoned = false; if (mode === 'think' || mode === 'chatrun') stand(); } else if (mode === 'idle') sit(rnd(6, 10)); },
    pointer(px, py) { ptr.x = px; ptr.y = py; ptr.t = time; },
    resize() { const b = bounds(); x = clamp(x, b.min, b.max); y = clamp(y, 0, yMax()); if (reduced) y = 0; if (reduced) x = innerWidth - (mobile ? 90 : 150); place(); },
    _dbg: { freeze: (v = true) => { frozen = v; }, anim: (name, fr = 0, fl = false) => { frozen = true; anim = ''; setAnim(name); frame = fr; flip = fl; draw(); place(); }, sim: (sec) => { for (let t = 0; t < sec; t += 0.04) tick(0.04); place(); }, mode: () => mode, frame: () => frame, time: () => time, x: () => x, wolf: () => { wolfReady = true; playWolf(); }, y: () => y, setY: (v) => { y = v; place(); } },
  };
}
