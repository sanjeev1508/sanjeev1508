import { LOCATIONS, drawMap, toMapPct } from './terrain.js';
import { EXPERIENCE, PROJECTS, VAULTS, EDUCATION, ACHIEVEMENTS, STATS, LEDGER } from './data.js';
import { HOUSES, ORDER, applyTheme, savedHouse, saveHouse, createFx, mountSelector } from './houses.js';
import { createCompanion } from './companion.js';
import { initChat } from './chat.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const PURPOSE = ['Introduction', 'About me', 'Experience', 'Projects', 'Skills', 'Education', 'Achievements', 'Contact'];

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = innerWidth < 820 || matchMedia('(pointer: coarse)').matches;
const params = new URLSearchParams(location.search);
const lockU = params.has('u') ? parseFloat(params.get('u')) : null; // dev: pin the camera to a kingdom (?u=3.5&bare)
if (params.has('bare')) document.body.classList.add('bare');
const sections = $$('.scene');
const body = document.body;

let world = null;
let activeZone = -1;

/* ───────────────────────── content rendering ───────────────────────── */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function makeTabs(list, onSelect) {
  const tabs = $$('[role="tab"]', list);
  const select = (i, focus) => {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; t.classList.toggle('active', k === i); });
    onSelect(i, tabs[i]); if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      const n = tabs.length; let to = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (i + 1) % n;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (i - 1 + n) % n;
      else if (e.key === 'Home') to = 0; else if (e.key === 'End') to = n - 1;
      if (to !== null) { e.preventDefault(); select(to, true); }
    });
  });
  return select;
}

function renderAbout() {
  $('#ledger').textContent = LEDGER;
  $('#stat-grid').innerHTML = STATS.map((s) => `<div class="stat"><i class="${s.icon}" aria-hidden="true"></i><span class="stat-n" data-n="${s.n}" data-suffix="${s.suffix}">0${s.suffix}</span><span class="stat-l">${s.label}</span></div>`).join('');
  let counted = false;
  const panels = $$('.panel', $('.place-panels'));
  makeTabs($('.places'), (i, tab) => {
    panels.forEach((p) => { const on = p.id === 'panel-' + tab.dataset.panel; p.hidden = !on; p.classList.toggle('active', on); });
    world?.flare('winterfell', 0.6);
    if (tab.dataset.panel === 'armory' && !counted) {
      counted = true;
      $$('.stat-n').forEach((el) => {
        const end = +el.dataset.n, suf = el.dataset.suffix; if (reduced) { el.textContent = end + suf; return; }
        const t0 = performance.now(); const tick = (now) => { const p = clamp((now - t0) / 1400, 0, 1); el.textContent = Math.round(end * easeIO(p)) + (p === 1 ? suf : ''); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      });
    }
  });
}

function renderExperience() {
  const wrap = $('#houses'), rec = $('#record');
  wrap.innerHTML = EXPERIENCE.map((e, i) => `<button class="house" role="tab" id="house-${e.id}" aria-selected="${i === 0}" aria-controls="record" style="--house:${e.color}">
      <span class="house-banner" aria-hidden="true"><b>${e.initial}</b></span>
      <span class="house-text"><strong>${esc(e.house)}</strong><small>${esc(e.period)}</small></span></button>`).join('');
  makeTabs(wrap, (i) => {
    const e = EXPERIENCE[i];
    rec.setAttribute('aria-labelledby', 'house-' + e.id);
    rec.style.setProperty('--house', e.color);
    rec.innerHTML = `<p class="rec-kicker">${esc(e.period)}</p>
      <h3>${esc(e.role)}</h3>
      <p class="rec-house">${e.link ? `<a href="${e.link}" target="_blank" rel="noopener">${esc(e.full)}</a>` : esc(e.full || e.house)}</p>
      <ul class="rec-list">${e.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
      <p class="rec-label">Domains explored</p>
      <ul class="rune-row">${e.domains.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`;
    rec.classList.remove('turn'); void rec.offsetWidth; rec.classList.add('turn');
    world?.flare('kingslanding', 0.6);
  })(0);
}

let chamberOrder = [];
let chamberReturn = null;
function renderProjects() {
  const list = $('#chambers');
  list.innerHTML = PROJECTS.map((p, i) => `<li data-cat="${p.cat}"><button class="chamber" data-id="${p.id}" aria-haspopup="dialog">
      <span class="ch-num" aria-hidden="true">${ROMAN[i]}</span>
      <span class="ch-info"><b>${esc(p.short)}</b><em>${esc(p.badge)}</em></span>
      <i class="fa-solid fa-door-open ch-icon" aria-hidden="true"></i></button></li>`).join('');
  $$('.chamber', list).forEach((b) => {
    b.addEventListener('click', () => openChamber(b.dataset.id, b));
    b.addEventListener('pointerenter', () => world?.flare('dragonstone', 0.5));
    b.addEventListener('focus', () => world?.flare('dragonstone', 0.4));
  });
  $$('.filter').forEach((f) => f.addEventListener('click', () => {
    $$('.filter').forEach((x) => { x.classList.toggle('active', x === f); x.setAttribute('aria-pressed', String(x === f)); });
    $$('li', list).forEach((li) => { li.hidden = !(f.dataset.filter === 'all' || li.dataset.cat === f.dataset.filter); });
    world?.flare('dragonstone', 1);
  }));
}
function visibleChambers() { return $$('#chambers li:not([hidden]) .chamber').map((b) => b.dataset.id); }
function openChamber(id, from) {
  const modal = $('#chamber-modal'); chamberOrder = visibleChambers();
  chamberReturn = from || document.activeElement;
  fillChamber(id); modal.hidden = false; body.classList.add('modal-open');
  requestAnimationFrame(() => modal.classList.add('open'));
  $('#chamber-close').focus(); world?.flare('dragonstone', 1.2);
}
function fillChamber(id) {
  const p = PROJECTS.find((x) => x.id === id), idx = PROJECTS.indexOf(p);
  $('#chamber-modal').dataset.current = id;
  $('#chamber-body').innerHTML = `<p class="ch-kicker">Chamber ${ROMAN[idx]} · ${esc(p.badge)}</p>
    <h3 id="ch-title">${esc(p.title)}</h3>
    <p class="ch-problem"><b>The problem</b>${esc(p.problem)}</p>
    <p class="ch-desc">${esc(p.desc)}</p>
    ${p.flow ? `<div class="ch-flow" aria-label="Architecture"><span class="flow-title">Architecture</span><ol>${p.flow.map((n, i) => `<li style="--i:${i}"><button type="button" title="Stage ${i + 1} of ${p.flow.length}">${esc(n)}</button></li>`).join('')}</ol></div>` : ''}
    ${p.metrics ? `<div class="ch-metrics">${p.metrics.map((m) => `<div><b>${m.v}</b><span>${m.l}</span></div>`).join('')}</div>` : ''}
    <ul class="rune-row">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <div class="ch-links">${p.links.map((l) => `<a class="btn btn-gold" href="${l.href}" target="_blank" rel="noopener"><i class="${l.icon}" aria-hidden="true"></i> ${esc(l.label)}</a>`).join('')}</div>`;
  const multi = chamberOrder.length > 1; $('#chamber-prev').hidden = $('#chamber-next').hidden = !multi;
}
function stepChamber(d) {
  const cur = $('#chamber-modal').dataset.current, i = chamberOrder.indexOf(cur);
  fillChamber(chamberOrder[(i + d + chamberOrder.length) % chamberOrder.length]);
  const b = $('#chamber-body'); b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap'); world?.flare('dragonstone', 0.8);
}
function closeChamber() {
  const modal = $('#chamber-modal'); modal.classList.remove('open'); body.classList.remove('modal-open');
  setTimeout(() => { modal.hidden = true; }, reduced ? 0 : 280); chamberReturn?.focus?.();
}

function renderSkills() {
  $('#vaults').innerHTML = VAULTS.map((v) => `<div class="vault" id="vault-${v.id}">
      <button class="vault-head" type="button" aria-expanded="false" aria-controls="hall-${v.id}"><i class="${v.icon}" aria-hidden="true"></i><span>${esc(v.name)}</span><small>${v.skills.length} inscriptions</small><i class="fa-solid fa-chevron-down caret" aria-hidden="true"></i></button>
      <div class="vault-hall" id="hall-${v.id}" role="region" aria-label="${esc(v.name)} inscriptions"><span class="door door-l" aria-hidden="true"></span><span class="door door-r" aria-hidden="true"></span>
        <ul>${v.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div></div>`).join('');
  $$('.vault-head').forEach((h) => h.addEventListener('click', () => {
    const open = h.getAttribute('aria-expanded') !== 'true'; h.setAttribute('aria-expanded', String(open)); h.parentElement.classList.toggle('open', open);
    if (open) world?.flare('braavos', 0.8);
  }));
  $('#vault-ai .vault-head').click();
}

function renderEducation() {
  const shelf = $('#shelf'), page = $('#tome-page');
  const heights = [74, 92, 66, 84, 98, 70, 88, 76, 94, 68];
  const spines = []; let real = 0;
  const layout = ['d', 'd', 'r', 'd', 'd', 'd', 'r', 'd', 'd'];
  layout.forEach((k, i) => {
    if (k === 'd') spines.push(`<span class="spine deco" aria-hidden="true" style="--h:${heights[i % heights.length]}%;--hue:${(i * 37) % 60 + 10}"></span>`);
    else { const e = EDUCATION[real++]; spines.push(`<button class="spine real" role="tab" id="tome-${e.id}" aria-selected="${real === 1}" aria-controls="tome-page" style="--h:100%"><b>${e.id === 'msc' ? 'M.Sc.' : 'HSC'}</b></button>`); }
  });
  shelf.innerHTML = spines.join('');
  makeTabs(shelf, (i) => {
    const e = EDUCATION[i];
    page.setAttribute('aria-labelledby', 'tome-' + e.id);
    page.innerHTML = `<p class="tome-kicker">${e.tome} · ${e.status}</p><h3>${esc(e.degree)}</h3>
      <p class="tome-school"><a href="${e.link}" target="_blank" rel="noopener">${esc(e.school)}</a></p>
      <p class="tome-period">${esc(e.period)}</p>
      <dl class="tome-facts">${e.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    page.classList.remove('turn'); void page.offsetWidth; page.classList.add('turn');
    world?.flare('oldtown', 0.6);
  })(0);
}

function renderAchievements() {
  const rack = $('#blades'), decree = $('#decree');
  rack.innerHTML = ACHIEVEMENTS.map((a, i) => `<button class="blade ${a.medal}" role="tab" id="blade-${a.id}" aria-selected="${i === 0}" aria-controls="decree">
      <svg viewBox="0 0 40 150" aria-hidden="true"><path class="b-edge" d="M20 2 L27 96 L20 104 L13 96 Z"/><path class="b-fuller" d="M20 12 L20 92"/><rect class="b-guard" x="4" y="104" width="32" height="6" rx="2"/><rect class="b-grip" x="17" y="110" width="6" height="24"/><circle class="b-pommel" cx="20" cy="140" r="6"/></svg>
      <span class="blade-year">${esc(a.year)}</span><span class="blade-title">${esc(a.title.split(' — ')[0])}</span></button>`).join('');
  makeTabs(rack, (i) => {
    const a = ACHIEVEMENTS[i];
    decree.setAttribute('aria-labelledby', 'blade-' + a.id);
    decree.className = 'decree ' + a.medal;
    decree.innerHTML = `<p class="decree-year">${esc(a.year)}</p><h3>${esc(a.title)}</h3><p>${esc(a.detail)}</p>${a.link ? `<a class="decree-link" href="${a.link}" target="_blank" rel="noopener">Read the announcement <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>` : ''}`;
    decree.classList.remove('turn'); void decree.offsetWidth; decree.classList.add('turn');
    world?.flare('redkeep', 0.9);
  })(0);
}

function setupContact() {
  // no form: the raven flies off whichever seal (email / LinkedIn / GitHub / resume) is clicked
  const raven = $('#flying-raven');
  document.querySelectorAll('.seals .seal').forEach((a) => a.addEventListener('click', () => {
    if (reduced) return;
    raven.classList.remove('fly'); void raven.getBoundingClientRect(); raven.classList.add('fly');
    world?.flare('ravenry', 1.2);
  }));
}

/* ───────────────────────── maps & navigation ───────────────────────── */
function goTo(id) {
  const el = document.getElementById(id); if (!el) return;
  scrollToY(el.getBoundingClientRect().top + scrollY);
}
let scrollAnim = 0;
function scrollToY(y) {
  cancelAnimationFrame(scrollAnim);
  const start = scrollY, dist = y - start;
  if (reduced || Math.abs(dist) < 4) { scrollTo(0, y); return; }
  const dur = clamp(800 + Math.abs(dist) * 0.2, 900, 2600), t0 = performance.now();
  const step = (now) => { const p = clamp((now - t0) / dur, 0, 1); scrollTo(0, start + dist * easeIO(p)); if (p < 1) scrollAnim = requestAnimationFrame(step); };
  scrollAnim = requestAnimationFrame(step);
}
['wheel', 'touchstart', 'keydown'].forEach((ev) => addEventListener(ev, () => cancelAnimationFrame(scrollAnim), { passive: true }));

function markerButtons(container, cls) {
  container.innerHTML = LOCATIONS.map((l, i) => { const p = toMapPct(l.x, l.z); return `<button type="button" class="${cls}" data-i="${i}" style="left:${p.left}%;top:${p.top}%" aria-label="Travel to ${esc(l.name)} — ${PURPOSE[i]}" title="${esc(l.name)}"><span>${ROMAN[i]}</span></button>`; }).join('');
  $$('button', container).forEach((b) => b.addEventListener('click', () => { closeMap(); goTo(sections[+b.dataset.i].id); }));
}
function setupMaps() {
  drawMap($('#mini-canvas'), { scale: 0.62 });
  markerButtons($('#mini-markers'), 'm-dot');
  drawMap($('#map-canvas'), { scale: 2.6 });
  markerButtons($('#map-markers'), 'm-pin');
  $('#map-list').innerHTML = LOCATIONS.map((l, i) => `<li><button type="button" data-i="${i}"><span class="ml-num">${ROMAN[i]}</span><span class="ml-text"><b>${esc(l.name)}</b><em>${PURPOSE[i]} · ${esc(l.region)}</em></span></button></li>`).join('');
  $$('#map-list button').forEach((b) => b.addEventListener('click', () => { closeMap(); goTo(sections[+b.dataset.i].id); }));
  $('#btn-map').addEventListener('click', openMap);
  $('#map-close').addEventListener('click', closeMap);
  $('#map-overlay').addEventListener('click', (e) => { if (e.target.id === 'map-overlay') closeMap(); });
  // mobile journey bar
  const bar = document.createElement('nav'); bar.className = 'journey-bar'; bar.setAttribute('aria-label', 'Journey');
  bar.innerHTML = `<button type="button" class="jb-step" data-d="-1" aria-label="Previous kingdom"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><span class="jb-name" id="jb-name">The Wall</span><button type="button" class="jb-step" data-d="1" aria-label="Next kingdom"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>`;
  document.body.appendChild(bar);
  $$('.jb-step', bar).forEach((b) => b.addEventListener('click', () => goTo(sections[clamp(activeZone + +b.dataset.d, 0, 7)].id)));
  // in-world labels
  $('#labels').innerHTML = LOCATIONS.map((l, i) => `<button type="button" class="wlabel" data-i="${i}" tabindex="-1"><i></i><span>${esc(l.name)}</span></button>`).join('');
  $$('.wlabel').forEach((b) => b.addEventListener('click', () => goTo(sections[+b.dataset.i].id)));
}
let mapReturn = null;
function openMap() {
  const o = $('#map-overlay'); mapReturn = document.activeElement; o.hidden = false; body.classList.add('modal-open');
  requestAnimationFrame(() => o.classList.add('open')); $('#map-close').focus();
}
function closeMap() {
  const o = $('#map-overlay'); if (o.hidden) return; o.classList.remove('open'); body.classList.remove('modal-open');
  setTimeout(() => { o.hidden = true; }, reduced ? 0 : 260); mapReturn?.focus?.();
}

function trapFocus(container, e) {
  const f = $$('button:not([hidden]):not([disabled]), a[href], input, textarea', container).filter((x) => x.offsetParent !== null);
  if (!f.length) return; const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
document.addEventListener('keydown', (e) => {
  const chamber = $('#chamber-modal'), map = $('#map-overlay');
  if (!chamber.hidden) {
    if (e.key === 'Escape') closeChamber(); else if (e.key === 'Tab') trapFocus(chamber, e);
    else if (e.key === 'ArrowRight') stepChamber(1); else if (e.key === 'ArrowLeft') stepChamber(-1);
  } else if (!map.hidden) { if (e.key === 'Escape') closeMap(); else if (e.key === 'Tab') trapFocus(map, e); }
});

/* ───────────────────────── scroll → camera ───────────────────────── */
let tops = [], bots = [], measureQueued = false;
function measure() {
  tops = sections.map((s) => s.getBoundingClientRect().top + scrollY);
  bots = sections.map((s, i) => tops[i] + s.offsetHeight);
}
function progress() {
  const vh = innerHeight, y = scrollY + vh / 2, N = sections.length;
  const lo = (i) => Math.min(tops[i] + vh / 2, (tops[i] + bots[i]) / 2);
  const hi = (i) => Math.max(bots[i] - vh / 2, (tops[i] + bots[i]) / 2);
  if (y <= lo(0)) return { u: 0, dwell: 0.5 };
  for (let i = 0; i < N; i++) {
    if (y <= hi(i)) return { u: i, dwell: clamp((y - lo(i)) / Math.max(1, hi(i) - lo(i)), 0, 1) };
    if (i < N - 1 && y < lo(i + 1)) return { u: i + (y - hi(i)) / Math.max(1, lo(i + 1) - hi(i)), dwell: 0.5 };
  }
  return { u: N - 1, dwell: 1 };
}

function setActive(i) {
  if (i === activeZone) return;
  const first = activeZone === -1; activeZone = i;
  const loc = LOCATIONS[i];
  body.dataset.zone = i;
  $$('.m-dot').forEach((d, k) => d.classList.toggle('active', k === i));
  $$('.m-pin').forEach((d, k) => d.classList.toggle('active', k === i));
  $$('#map-list li').forEach((li, k) => li.classList.toggle('active', k === i));
  $$('.wlabel').forEach((l, k) => l.classList.toggle('active', k === i));
  $('#mini-label').textContent = loc.name; $('#jb-name').textContent = loc.name;
  if (!first && !body.classList.contains('is-intro')) { arrive(loc, i); const w = $('#fog-wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
}
let arriveTimer = 0;
function arrive(loc, i) {
  const a = $('#arrival'); $('#arr-kicker').textContent = `${ROMAN[i]} · ${loc.region}`; $('#arr-name').textContent = loc.name;
  a.classList.remove('show'); void a.offsetWidth; a.classList.add('show');
  clearTimeout(arriveTimer); arriveTimer = setTimeout(() => a.classList.remove('show'), 2600);
}

let ticking = false;
function onScroll() {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    if (lockU !== null) return;
    const { u, dwell } = progress();
    world?.setProgress(u, dwell);
    setActive(clamp(Math.round(u), 0, 7));
    $('#topbar').classList.toggle('solid', scrollY > 40);
  });
}

/* ───────────────────────── reveal on scroll ───────────────────────── */
function setupReveal() {
  const els = $$('.kingdom-head, .slab, .chronicle, .chambers, .chamber-filters, .vaults, .library, .blades, .decree, .raven-desk, .places, .more-link');
  els.forEach((el) => el.classList.add('reveal'));
  if (reduced || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

/* ───────────────────────── boot ───────────────────────── */
async function boot() {
  window.__portfolioBooted = true;
  renderAbout(); renderExperience(); renderProjects(); renderSkills(); renderEducation(); renderAchievements(); setupContact(); setupMaps(); setupReveal();
  setupHouses();

  $$('a[data-go]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); goTo(a.dataset.go); }));
  $('.brand').addEventListener('click', (e) => { e.preventDefault(); scrollToY(0); });
  if (!reduced) addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { companion?.pointer(e.clientX, e.clientY); world?.setPointer((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2); } }, { passive: true });

  const deepLink = location.hash && location.hash !== '#hero' && $(location.hash);

  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  try {
    const { createWorld } = await import('./world.js');
    world = createWorld($('#world'), { mobile, reduced });
    world.onFrame(updateLabels);
  } catch (err) {
    console.warn('WebGL world unavailable, using the chart fallback.', err);
    document.documentElement.classList.add('no-webgl'); world = null;
    drawMap($('#fallback-map'), { scale: 2 });
  }

  measure();
  new ResizeObserver(() => { if (!measureQueued) { measureQueued = true; requestAnimationFrame(() => { measureQueued = false; measure(); onScroll(); }); } }).observe($('#main'));
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); });
  if (deepLink) { measure(); $(location.hash).scrollIntoView(); }

  // no opening sequence: place the camera for wherever the page is scrolled, then fade the world in
  measure(); const pr = lockU !== null ? { u: lockU, dwell: 0.5 } : progress();
  world?.setProgress(pr.u, pr.dwell); world?.jumpToJourney(); onScroll();
  requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add('world-ready')));
  if (params.has('go')) setTimeout(() => { $('#' + params.get('go'))?.scrollIntoView(); }, 400); // dev: ?go=projects
}

/* ───────────────────────── Great Houses + Sanjeev companion (his own frames) ───────────────────────── */
let companion = null;
function setupHouses() {
  const wanted = params.get('house');
  let houseId = HOUSES[wanted] ? wanted : savedHouse();
  applyTheme(houseId);
  const fx = createFx($('#fx-canvas'), { mobile, reduced });
  fx.setType(HOUSES[houseId].fx, true);
  const btn = $('#xan-companion');

  let chat = null;
  const modalRect = () => (chat ? chat.modal.getBoundingClientRect() : null);
  const isBusy = () => body.classList.contains('modal-open') || !!document.querySelector('.hs.open') || !!(chat && chat.isOpen());
  companion = createCompanion({ host: $('#companion-host'), button: btn, mobile, reduced, houses: HOUSES, isBusy });
  chat = initChat({ onToggle: (open) => companion?.setChatOpen(open, modalRect) });
  if (companion) { companion.setChatOpen(false, modalRect); companion.setHouse(houseId, { instant: true }); }
  else btn.classList.add('fallback'); // no WebGL: his round portrait is the entry point to the assistant

  let busy = false;
  btn.addEventListener('click', async () => {
    if (!chat || busy) return;
    if (chat.isOpen()) { chat.close(); return; }
    busy = true; try { if (companion) await companion.summon(); } finally { busy = false; }
    chat.open();
  });

  const sel = mountSelector($('#house-switch'), {
    current: houseId,
    onPick: (id) => {
      if (id === houseId) return; houseId = id; saveHouse(id);
      applyTheme(id); fx.setType(HOUSES[id].fx); sel.set(id);
      companion?.setHouse(id);
    },
  });
  addEventListener('resize', () => companion?.resize());
  if (params.has('debug')) window.__house = { companion, pick: (id) => sel && document.querySelector(`.hs-opt[data-house="${id}"]`).click(), chat };
}

function updateLabels() {
  if (!world || world.mode !== 'journey') return;
  const labels = $$('.wlabel');
  for (let i = 0; i < labels.length; i++) {
    const p = world.project(LOCATIONS[i].id);
    const clear = innerWidth > 900 && p.x > innerWidth * 0.62 && p.y > 90 && p.y < innerHeight - 70; // keep labels off the text column
    const vis = clear && p.visible && p.dist > 14 && p.dist < 210;
    const el = labels[i];
    el.style.opacity = vis ? String(clamp(1.15 - p.dist / 210, 0.25, 1)) : '0';
    el.style.pointerEvents = vis ? 'auto' : 'none';
    el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
  }
}

boot();
