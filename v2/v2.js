/* Portfolio v2, draft: cover, opening, cursor, parallax, scroll layer, reveals.
   One rule set for all motion: --ease for arrivals, 45 ms stagger unit, motion stays on for everyone, as on the reference site. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

/* ---------- drawings (original, white or deep silhouettes; viewBox units) ---------- */
const P = (body, vb = '0 0 40 60') => `<svg viewBox="${vb}" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
// a standing person: head, shirt, legs; arms passed in as stroke paths
const person = (arms, x = 0) => `<g transform="translate(${x} 0)"><circle cx="20" cy="7" r="4.6" stroke="none"/>
  <path stroke="none" d="M14.6 14.2q5.4-2.6 10.8 0l1.9 19.2H12.7z"/>
  <path stroke="none" d="M13.6 33h5.6l-.6 25h-3.5zM20.8 33h5.6l-1.5 25h-3.5z"/>
  <path fill="none" stroke-width="2.8" d="${arms}"/></g>`;
const gearPath = (cx, cy, r, teeth, depth) => {
  let d = '';
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2, a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? r - depth : r;
    const p = (a, rad) => `${(cx + Math.cos(a) * rad).toFixed(2)} ${(cy + Math.sin(a) * rad).toFixed(2)}`;
    d += (i ? 'L' : 'M') + p(a0 + .05, rr) + 'L' + p(a1 - .05, rr);
  }
  return d + 'Z';
};
const FIG = {
  // pointing at a board that shows a gear
  present: P(`<path stroke="none" d="M2 6h22v15H2z" opacity=".95"/><path fill="none" stroke-width="1.4" d="M6 21l-3.6 37M20 21l3.6 37M13 21v30M8 44h10"/>
    <path stroke="none" fill="var(--paper)" d="${gearPath(13, 13.5, 5.2, 8, 1.4)}"/><circle cx="13" cy="13.5" r="1.6" stroke="none"/>
    ${person('M15 18l-6 8M25.4 18l4 13', 14)}`, '0 0 56 60'),
  // two people looking at a drawing together
  pair: P(`${person('M15 18l-3 13M25 18l7 4', 0)}<path stroke="none" d="M31 18h12v9H31z" opacity=".9"/>${person('M15 18l-6 4M25 18l3 13', 26)}`, '0 0 66 60'),
  // collaborative robot arm
  robot: P(`<rect x="10" y="53" width="26" height="6" rx="1" stroke="none"/><rect x="15" y="45" width="16" height="9" rx="3" stroke="none"/>
    <g class="arm-a"><path fill="none" stroke-width="5.5" d="M23 47L14 26"/><circle cx="14" cy="26" r="4.4" stroke="none"/>
    <g class="arm-b"><path fill="none" stroke-width="4.5" d="M14 26L33 16"/><circle cx="33" cy="16" r="3.4" stroke="none"/>
    <path fill="none" stroke-width="2.2" d="M33 19v6M30 25h6M30 25v4M36 25v4"/></g></g><circle cx="23" cy="47" r="4.6" stroke="none"/>`, '0 0 46 60'),
  // holding a big caliper
  caliper: P(`${person('M14.5 18l-4 9 5 3M25.4 18l4 9-5 3', 0)}<g transform="translate(0 -2)"><path stroke="none" d="M4 28h32v3H4z"/><path stroke="none" d="M6 31h3v8l-3-2zM31 31h3v6l-3 2z"/></g>`),
  // at a desk with a laptop showing a chart
  laptop: P(`<path stroke="none" d="M0 36h46v2.4H0z"/><path fill="none" stroke-width="1.6" d="M4 38v20M42 38v20"/>
    <path stroke="none" d="M22 24h18l-2 12H20z"/><path stroke="none" fill="var(--paper)" d="M25 33v-3h2v3zM28.5 33v-6h2v6zM32 33v-4h2v4z"/>
    <circle cx="10" cy="12" r="4.4" stroke="none"/><path stroke="none" d="M5 19q5-3 10 0l2 17H4z"/><path stroke="none" d="M4 36h12l1 6h-6l-.6 16h-3.2z"/>
    <path fill="none" stroke-width="2.6" d="M15 23l7 6"/>`, '0 0 46 60'),
  // waving with a speech bubble
  hi: P(`${person('M14.6 18l-3 13M25.4 18l5-10', 0)}<path stroke="none" d="M28 0h16v10h-9l-4 4v-4h-3z"/>
    <text x="36" y="7.6" text-anchor="middle" font-size="6.4" font-weight="800" font-style="italic" fill="var(--deep)" stroke="none" font-family="Inter,sans-serif">hi!</text>`, '0 0 46 60'),
  // a gear that turns slowly
  gear: P(`<g class="spin"><path stroke="none" d="${gearPath(20, 20, 18, 12, 3.4)}"/><circle cx="20" cy="20" r="6" stroke="none" fill="var(--deep)"/></g>`, '0 0 40 40'),
};

/* ---------- the cover, in A4-landscape units (297 x 210) ---------- */
const stage = $('#stage');
const BLOCKS = [
  // k, class, x, y, w, h, parallax depth, link, cursor label
  ['A', 'blur', 34, 15, 24, 24, 1.3],
  ['B', 'r', 60, 58, 100, 26, .9],
  ['C', 't go', 60, 84, 26, 26, .7, '#work', 'works'],
  ['D', 'r go', 186, 84, 26, 26, .8, '#about', 'about me'],
  ['E', 'go', 122, 110, 26, 52, .5, '#work', 'projects'],
  ['F', 't go', 60, 136, 26, 26, .6, '#about', 'skills'],
  ['G', 'go', 34, 162, 52, 26, .4, '#contact', 'say hello'],
  ['H', 'blur', 258, 168, 20, 20, .9],
  ['I', 'go', 240, 111, 26, 26, .9, '#work', 'simulation'],
];
const FIGS = [
  // block, figure, colour, x, y, w, h (cover units)
  ['B', 'pair', 'var(--cream)', 118, 64, 30, 20],
  ['C', 'robot', 'var(--cream)', 64, 90, 18, 20],
  ['D', 'present', 'var(--deep)', 183, 62, 30, 23],
  ['E', 'caliper', 'var(--cream)', 127, 140, 16, 21],
  ['F', 'laptop', 'var(--deep)', 60, 115, 22, 22],
  ['G', 'hi', 'var(--cream)', 38, 166, 20, 21],
  ['I', 'gear', 'var(--cream)', 245, 116, 16, 16],
];
const U = n => `calc(var(--u) * ${n})`;
const mk = (tag, cls, parent = stage) => { const e = document.createElement(tag); if (cls) e.className = cls; parent.appendChild(e); return e; };
function put(el, x, y, w, h) {
  el.style.left = U(x); el.style.top = U(y);
  if (w != null) el.style.width = U(w);
  if (h != null) el.style.height = U(h);
}
// a spaced row: one span per letter, spread edge to edge by flex, like a set-out title on a drawing
function row(text, x, y, w, size, color, d, boldFrom = 99) {
  const e = mk('div', 's-row'); put(e, x, y, w); e.dataset.d = d; e.setAttribute('aria-hidden', 'true');
  e.style.fontSize = U(size); e.style.color = color;
  e.innerHTML = [...text].map((c, i) => `<span${i >= boldFrom ? ' style="font-weight:700"' : ''}>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  return e;
}
function buildCover() {
  const disc = (x, y, s, d, c) => { const e = mk('div', 's-disc' + (c ? ' c' : '')); put(e, x, y, s, s); e.dataset.d = d; };
  disc(222, 12, 32, 1.5); disc(248, 155, 34, .9, 1);
  const byK = {};
  for (const [k, cls, x, y, w, h, d, href, lab] of BLOCKS) {
    const e = mk(href ? 'a' : 'div', 's-block ' + cls); put(e, x, y, w, h); e.dataset.d = d;
    if (href) { e.href = href; e.dataset.cursor = lab; e.setAttribute('aria-label', `Go to ${lab}`); e.innerHTML = `<span class="lab" aria-hidden="true">${lab}</span>`; }
    else e.setAttribute('aria-hidden', 'true');
    byK[k] = { el: e, x, y };
  }
  const yr = mk('div', 's-year', byK.B.el); yr.setAttribute('aria-hidden', 'true'); yr.innerHTML = '2025–<br>2027';
  FIGS.forEach(([k, f, c, x, y, w, h], i) => {
    const { el, x: bx, y: by } = byK[k];
    const fig = mk('div', 's-fig idle', el); fig.setAttribute('aria-hidden', 'true');
    put(fig, x - bx, y - by, w, h); fig.style.color = c;
    fig.innerHTML = `<i style="animation-delay:${(i * .31).toFixed(2)}s">${FIG[f]}</i>`;
  });
  row('mechanical engineering', 34, 46.5, 230, 6.4, 'var(--rust)', '.7');
  row('design · automation', 91, 100, 88, 5.4, 'var(--ink)', '.45');
  row('simulation · data · manufacturing', 153, 142, 113, 5.4, 'var(--ink)', '.45');
  row('M.Sc. intelligent manufacturing', 126, 183, 112, 4.6, 'var(--rust)', '.3', 0);
  const big = mk('div', 's-big'); put(big, 152, 116); big.innerHTML = 'portfolio'; big.dataset.d = '.25'; big.setAttribute('aria-hidden', 'true');
  row('by', 102.5, 173.5, 7.6, 5.2, 'var(--ink)', '.3');
  const sep = mk('div', 's-sep'); put(sep, 115.4, 174.2, 4.6, 4.6); sep.dataset.d = '.3'; sep.setAttribute('aria-hidden', 'true');
  row('Dhruv Bhatt', 126, 173.5, 112, 5.2, 'var(--ink)', '.3', 6);
  const logo = mk('span', 's-logo'); logo.innerHTML = '<span class="mono">DB</span>';
  put(logo, 216, 86); logo.dataset.d = '.6'; logo.setAttribute('aria-hidden', 'true');
  [...stage.children].forEach((el, i) => el.style.setProperty('--i', i));
}
buildCover();
const setU = () => stage.style.setProperty('--u', stage.clientWidth / 297 + 'px');
setU(); addEventListener('resize', setU);

/* ---------- opening: monogram and name, then the monogram flies into the cover and the cover builds itself ---------- */
const intro = $('#intro'), coverLogo = $('.s-logo', stage);
const build = () => stage.classList.remove('pre');
stage.classList.add('pre');
function endIntro() {
  root.classList.remove('intro-on'); build(); coverLogo.classList.remove('hold');
}
if (root.classList.contains('intro-on')) {
  coverLogo.classList.add('hold');
  requestAnimationFrame(() => requestAnimationFrame(() => intro.classList.add('show')));
  const timers = [];
  timers.push(setTimeout(() => {
    const L = $('.intro-logo', intro), a = L.getBoundingClientRect(), b = coverLogo.getBoundingClientRect();
    const s = b.height / a.height, dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    intro.classList.add('fly'); L.style.transform = `translate(${dx}px,${dy}px) scale(${s})`;
    timers.push(setTimeout(build, 300));
    timers.push(setTimeout(() => { coverLogo.classList.remove('hold'); intro.classList.add('gone'); }, 1000));
    timers.push(setTimeout(endIntro, 1500));
  }, 1700));
  // any input skips the opening straight to the cover
  const skip = () => {
    if (!root.classList.contains('intro-on')) return;
    timers.forEach(clearTimeout); intro.classList.add('gone'); endIntro();
  };
  ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, skip, { once: true, passive: true }));
} else requestAnimationFrame(() => requestAnimationFrame(build));

/* ---------- cover parallax: continuous, eased toward the pointer (or phone tilt); sleeps off screen ---------- */
const par = $$('[data-d]', stage);
let heroOn = true;
{
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const loop = () => {
    cx += (tx - cx) * .07; cy += (ty - cy) * .07;
    const k = Math.min(stage.clientWidth, 1400) / 38;
    for (const el of par) { const d = +el.dataset.d; el.style.transform = `translate3d(${(cx * d * k).toFixed(2)}px,${(cy * d * k).toFixed(2)}px,0)`; }
    raf = heroOn ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => { if (!raf && heroOn) raf = requestAnimationFrame(loop); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; tx = Math.max(-.5, Math.min(.5, e.gamma / 60)); ty = Math.max(-.5, Math.min(.5, (e.beta - 40) / 60)); });
  new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; stage.classList.toggle('paused', !heroOn); wake(); }).observe(stage);
  wake();
}
// a block answers a click: it presses in, its figure hops, then the page glides to the chapter
$$('.s-block.go', stage).forEach(b => b.addEventListener('click', e => {
  const target = $(b.getAttribute('href')); if (!target) return;
  e.preventDefault();
  $$('.s-fig', b).forEach(f => { f.classList.remove('jump'); void f.offsetWidth; f.classList.add('jump'); });
  b.animate([{ scale: 1 }, { scale: .93, offset: .35 }, { scale: 1.03, offset: .7 }, { scale: 1 }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
  setTimeout(() => { target.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', b.getAttribute('href')); }, 380);
}));

/* ---------- cursor: a dot that sits on the pointer and a ring that trails it, growing into labels ---------- */
const cur = $('.cursor'); cur.classList.add('gone');
const dot = $('.cursor-dot'), ring = $('.cursor-ring'), curText = $('.cursor em');
// switched on by the first real mouse move, not by media queries: touch laptops and embedded viewers often report
// "no hover" even with a mouse plugged in, which used to leave the custom cursor off
{
  // the dot sits exactly on the pointer; the ring eases after it, so the dot moves about inside the ring
  // the ring eases after the dot at the same speed on any screen refresh rate, and is held so the dot
  // always stays inside it: moving, the dot drifts toward the rim; stopping, the ring glides back over it
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, raf = 0, lt = 0;
  const follow = now => {
    const dt = Math.min(.05, lt ? (now - lt) / 1000 : .016); lt = now;
    const f = 1 - Math.pow(1 - .12, dt * 60);
    rx += (mx - rx) * f; ry += (my - ry) * f;
    const room = Math.max(4, ring.offsetWidth / 2 - 6), dx = mx - rx, dy = my - ry, d = Math.hypot(dx, dy);
    if (d > room) { rx = mx - dx / d * room; ry = my - dy / d * room; }
    ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
    if (Math.abs(mx - rx) + Math.abs(my - ry) > .1) raf = requestAnimationFrame(follow); else { raf = 0; lt = 0; }
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') { cur.classList.add('gone'); return; }
    if (!document.documentElement.classList.contains('mouse')) document.documentElement.classList.add('mouse');
    mx = e.clientX; my = e.clientY; cur.classList.remove('gone');
    dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    if (!raf) raf = requestAnimationFrame(follow);
  }, { passive: true });
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('a,button,[role=button],[data-cursor],.lg');
    const lab = t && t.dataset.cursor || '';
    cur.classList.toggle('hover', !!t && !lab);
    cur.classList.toggle('label', !!lab);
    if (lab) curText.textContent = lab;
  });
  addEventListener('pointerdown', () => cur.classList.add('down'));
  addEventListener('pointerup', () => cur.classList.remove('down'));
  document.documentElement.addEventListener('pointerleave', () => cur.classList.add('gone'));
  addEventListener('blur', () => cur.classList.add('gone'));
}

/* ---------- edge scroll (mouse only): rest the pointer near the bottom edge and the page glides down on its own,
   near the top edge (just under the header) it glides back up. It starts after a short rest so passing through
   does nothing, eases in and out, and pauses while a button is held, the wheel is used or the pointer leaves. ---------- */
{
  const ZONE = .16, TOP_ZONE = .09, MAX = 650, WAIT = 260; // screen shares; top speed px/s; rest before it starts (ms)
  const bar = $('.bar'), ov = $('#ov');
  let py = -1, mouse = false, held = false, quietUntil = 0, inSince = 0, v = 0, lt = 0, raf = 0;
  const want = now => {
    if (!mouse || py < 0 || held || now < quietUntil || root.classList.contains('intro-on')) return 0;
    const h = innerHeight, top = bar ? bar.offsetHeight : 0, zb = h * ZONE, zt = h * TOP_ZONE;
    let s = 0;
    if (py > h - zb) s = ((py - (h - zb)) / zb) ** 2;
    else if (py > top && py < top + zt) s = -(((top + zt - py) / zt) ** 2) * .8;
    if (!s) { inSince = 0; return 0; }
    if (!inSince) inSince = now;
    return now - inSince < WAIT ? 0 : s * MAX;
  };
  const tick = now => {
    const dt = Math.min(.05, lt ? (now - lt) / 1000 : .016); lt = now;
    const goal = want(now);
    v += (goal - v) * (1 - Math.pow(1 - .1, dt * 60));
    const box = ov && ov.classList.contains('open') ? ov : null;
    if (Math.abs(v) > 2) {
      const dy = v * dt;
      if (box) box.scrollTop += dy; else scrollBy({ top: dy, behavior: 'instant' });
    }
    cur.classList.toggle('edge-down', goal > 0); cur.classList.toggle('edge-up', goal < 0);
    if (goal || inSince || Math.abs(v) > 2) raf = requestAnimationFrame(tick); else { v = 0; lt = 0; raf = 0; }
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('pointermove', e => { mouse = e.pointerType === 'mouse'; py = e.clientY; if (mouse) go(); }, { passive: true });
  addEventListener('pointerdown', () => { held = true; });
  addEventListener('pointerup', () => { held = false; });
  addEventListener('wheel', () => { quietUntil = performance.now() + 700; v = 0; inSince = 0; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { py = -1; });
  addEventListener('blur', () => { py = -1; });
}

/* ---------- magnetic buttons: they lean toward the pointer and spring back ---------- */
$$('.mag').forEach(b => {
  b.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * .25).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * .35).toFixed(1)}px)`; });
  b.addEventListener('pointerleave', () => { b.style.transform = ''; });
});

/* ---------- text splitting: section numbers digit by digit, titles letter by letter ---------- */
$$('.secnum').forEach(n => { n.setAttribute('aria-hidden', 'true'); n.innerHTML = [...n.textContent].map((c, i) => `<span style="--k:${i}">${c}</span>`).join(''); });
$$('[data-letters]').forEach(h => {
  const t = h.textContent.trim(); let i = 0;
  h.setAttribute('aria-label', t);
  h.innerHTML = t.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span style="transition-delay:${(i++) * 28}ms">${c}</span>`).join('')}</span>`).join(' ');
});

/* ---------- tool tiles: a coloured tile per tool, its name on hover ---------- */
const TOOLS = {
  cad: [['NX', '#009999', 'Siemens NX'], ['SE', '#f26b1d', 'Solid Edge'], ['SW', '#c8102e', 'SolidWorks'], ['CA', '#1f4e79', 'CATIA'], ['F360', '#e8862a', 'Fusion 360'], ['AC', '#b3262c', 'AutoCAD']],
  sim: [['MCD', '#00787a', 'NX MCD, virtual commissioning'], ['CAM', '#315d64', 'NX CAM and SolidCAM, 3-axis milling'], ['LS', '#2f6db5', 'LS-DYNA'], ['AN', '#d9a441', 'ANSYS Workbench, Fluent'], ['FEA', '#aa4211', 'Finite-element analysis']],
  code: [['Py', '#3776ab', 'Python'], ['XG', '#189fdd', 'XGBoost'], ['SK', '#e16737', 'scikit-learn'], ['C++', '#00599c', 'Arduino, embedded C++']],
  auto: [['ABB', '#e2001a', 'ABB GoFa robot cell'], ['PN', '#455a64', 'Hydraulics and pneumatics'], ['PLC', '#6d4c9f', 'PLC basics'], ['MV', '#193c41', 'Machine-vision inspection'], ['SN', '#5b8c3a', 'Sensors']],
};
$$('.logos').forEach(box => {
  (TOOLS[box.dataset.g] || []).forEach(([t, c, name]) => {
    const e = mk('span', 'lg', box); e.style.background = c;
    if (t.length > 2) e.style.fontSize = t.length > 3 ? '11px' : '13px';
    e.innerHTML = `${t}<span class="lg-t">${name}</span>`; e.setAttribute('role', 'img'); e.setAttribute('aria-label', name);
  });
});

/* ---------- contact stickers: small engineering doodles that float ---------- */
const DOODLE = {
  gear: `<path fill="var(--rust)" d="${gearPath(20, 20, 17, 10, 3.2)}"/><circle cx="20" cy="20" r="5" fill="#fff"/>`,
  bolt: `<path fill="var(--deep)" d="M12 6h16l4 6-4 6H12l-4-6z"/><rect x="16" y="17" width="8" height="19" rx="1" fill="var(--steel)"/><path stroke="#fff" stroke-width="1.4" d="M16 22l8-2M16 26l8-2M16 30l8-2M16 34l8-2"/>`,
  wrench: `<path fill="var(--teal)" d="M27 4a8 8 0 0 0-7.6 10.4L5 28.8a3 3 0 0 0 4.2 4.2l14.4-14.4A8 8 0 0 0 34 11l-5 3-4-1-1-4 5-3a8 8 0 0 0-2-2z"/>`,
  nut: `<path fill="var(--orange)" d="M20 3l14.7 8.5v17L20 37 5.3 28.5v-17z"/><circle cx="20" cy="20" r="7" fill="#fff"/>`,
  ruler: `<rect x="3" y="14" width="34" height="12" rx="1.5" fill="var(--gold)"/><path stroke="var(--deep)" stroke-width="1.3" d="M8 14v5M13 14v3M18 14v5M23 14v3M28 14v5M33 14v3"/>`,
  spring: `<path fill="none" stroke="var(--deep)" stroke-width="2.6" stroke-linecap="round" d="M12 4h16M12 8l16 4-16 4 16 4-16 4 16 4-16 4M12 36h16"/>`,
  bulb: `<path fill="var(--gold)" d="M20 4a11 11 0 0 0-6 20v5h12v-5a11 11 0 0 0-6-20z"/><rect x="15" y="30" width="10" height="5" rx="1.5" fill="var(--steel)"/>`,
  hi: `<path fill="var(--deep)" d="M4 6h32v20H18l-8 8v-8H4z"/><text x="20" y="20.5" text-anchor="middle" font-size="11" font-weight="800" font-style="italic" fill="#fff" font-family="Inter,sans-serif">hi!</text>`,
};
const STK = [ // doodle, left %, top %, float seconds
  ['gear', 8, 12, 6.4], ['bolt', 20, 64, 7.2], ['wrench', 86, 16, 6.8], ['nut', 78, 70, 5.8],
  ['ruler', 4, 44, 7.6], ['spring', 92, 46, 6.2], ['bulb', 21, 5, 7], ['hi', 76, 2, 6.6],
];
const sb = $('#stickers');
if (sb) STK.forEach(([d, x, y, t], n) => {
  const s = mk('span', 'stk', sb); s.style.cssText = `left:${x}%;top:${y}%;--t:${t}s;--dl:${(-n * .7).toFixed(1)}s;--n:${n}`;
  s.innerHTML = `<svg viewBox="0 0 40 40">${DOODLE[d]}</svg>`;
});

/* ---------- count-up figures; the tool count comes from the tiles above ---------- */
{ const t = $('[data-count-of=tools]'); if (t) t.dataset.count = Object.values(TOOLS).flat().length; }
function countUp(box) {
  $$('[data-count]', box).forEach(b => {
    const to = +b.dataset.count;
    const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ---------- reveals and the active chapter ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
  if (e.target.id === 'stats') countUp(e.target);
}), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
$$('.reveal').forEach(el => {
  const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal')), k = sib.indexOf(el);
  if (k > 0) el.style.transitionDelay = `${Math.round(90 * Math.sqrt(k))}ms`;
  io.observe(el);
});
$$('.sec-head,[data-letters]').forEach(el => io.observe(el));
const links = $$('.nav a');
const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main > section').forEach(s => navIO.observe(s));

/* ---------- scroll layer: progress line, drifting section numbers, and a skew that follows scroll speed ---------- */
const bar = $('.progress i'), nums = $$('.secnum'), skewers = $$('#wall');
let lastY = scrollY, vel = 0, skew = 0, sraf = 0;
function scrollFrame() {
  const max = root.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
  bar.style.transform = `scaleX(${p.toFixed(4)})`;
  const vh = innerHeight;
  for (const n of nums) { const r = n.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) continue; n.style.transform = `translateY(${((r.top - vh / 2) * .04).toFixed(1)}px)`; }
  vel = scrollY - lastY; lastY = scrollY;
  skew += (Math.max(-5, Math.min(5, vel * .12)) - skew) * .14;
  const s = Math.abs(skew) < .02 ? 0 : skew;
  for (const el of skewers) el.style.transform = s ? `skewY(${s.toFixed(2)}deg)` : '';
  if (s) { sraf = requestAnimationFrame(scrollFrame); return; }
  sraf = 0;
}
addEventListener('scroll', () => { if (!sraf) sraf = requestAnimationFrame(scrollFrame); }, { passive: true });
scrollFrame();

window.V2 = { gearPath };
})();
