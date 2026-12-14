/* Portfolio v2, draft: cover, opening, cursor, parallax, scroll layer, reveals.
   One rule set for all motion: --ease for arrivals, 45 ms stagger unit, everything off under reduced motion. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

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
  present: P(`<path stroke="none" d="M2 6h22v15H2z" opacity=".95"/><path fill="none" stroke-width="1.4" d="M6 21l-3 21M20 21l3 21M13 21v21"/>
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
  // k, class, x, y, w, h, parallax depth, link, label
  ['A', 'blur', 34, 18, 26, 26, 1.6],
  ['B', 'r', 60, 58, 100, 26, .9],
  ['C', 't go', 60, 84, 26, 26, .7, '#work', 'works'],
  ['D', 'r go', 186, 84, 26, 26, .8, '#about', 'about me'],
  ['E', 'go', 122, 110, 26, 52, .5, '#work', 'projects'],
  ['F', 't go', 60, 136, 26, 26, .6, '#about', 'skills'],
  ['G', 'go', 34, 162, 52, 26, .4, '#contact', 'say hello'],
  ['H', 'blur', 256, 166, 22, 22, 1.4],
  ['I', 'go', 240, 108, 26, 26, .9, '#work', 'simulation'],
];
const FIGS = [
  // block, figure, colour, x, y, w, h (cover units)
  ['B', 'pair', 'var(--cream)', 118, 64, 30, 20],
  ['C', 'robot', 'var(--cream)', 64, 90, 18, 20],
  ['D', 'present', 'var(--deep)', 183, 62, 30, 23],
  ['E', 'caliper', 'var(--cream)', 127, 140, 16, 21],
  ['F', 'laptop', 'var(--deep)', 60, 115, 22, 22],
  ['G', 'hi', 'var(--cream)', 38, 166, 20, 21],
  ['I', 'gear', 'var(--cream)', 245, 113, 16, 16],
];
const U = n => `calc(var(--u) * ${n})`;
function put(el, x, y, w, h) {
  el.style.left = U(x); el.style.top = U(y);
  if (w != null) el.style.width = U(w);
  if (h != null) el.style.height = U(h);
}
function row(text, x, y, w, size, color, d, weight) {
  const e = document.createElement('div');
  e.className = 's-row'; put(e, x, y); e.dataset.w = w; e.dataset.d = d || '.5';
  e.style.fontSize = U(size); e.style.color = color; if (weight) e.style.fontWeight = weight;
  e.innerHTML = text; stage.appendChild(e); return e;
}
function buildCover() {
  const disc = (x, y, s, d, c) => { const e = document.createElement('div'); e.className = 's-disc' + (c ? ' c' : ''); put(e, x, y, s, s); e.dataset.d = d; stage.appendChild(e); };
  disc(84, 8, 34, 1.8); disc(240, 150, 38, 1.4, 1);
  const byK = {};
  for (const [k, cls, x, y, w, h, d, href, lab] of BLOCKS) {
    const e = document.createElement(href ? 'a' : 'div');
    e.className = 's-block ' + cls; put(e, x, y, w, h); e.dataset.d = d;
    if (href) { e.href = href; e.dataset.cursor = lab; e.setAttribute('aria-label', `Go to ${lab}`); e.innerHTML = `<span class="lab" aria-hidden="true">${lab}</span>`; }
    else e.setAttribute('aria-hidden', 'true');
    stage.appendChild(e); byK[k] = { el: e, x, y };
  }
  const yr = document.createElement('div'); yr.className = 's-year'; yr.setAttribute('aria-hidden', 'true');
  yr.innerHTML = '2025–<br>2027'; byK.B.el.appendChild(yr);
  FIGS.forEach(([k, f, c, x, y, w, h], i) => {
    const { el, x: bx, y: by } = byK[k];
    const fig = document.createElement('div'); fig.className = 's-fig' + (reduce ? '' : ' idle'); fig.setAttribute('aria-hidden', 'true');
    put(fig, x - bx, y - by, w, h); fig.style.color = c; fig.style.setProperty('--bd', `${(i * .31).toFixed(2)}s`);
    fig.innerHTML = FIG[f]; el.appendChild(fig);
  });
  row('mechanical engineering', 34, 47.5, 230, 5.2, 'var(--rust)', '.7', 400).setAttribute('aria-hidden', 'true');
  row('design · automation', 90, 101, 90, 4, 'var(--muted)', '.45').setAttribute('aria-hidden', 'true');
  row('simulation · data · manufacturing', 154, 152.5, 112, 4, 'var(--muted)', '.45').setAttribute('aria-hidden', 'true');
  row('M.Sc. Intelligent Manufacturing', 214, 22, 62, 2.6, 'var(--teal)', '.9').setAttribute('aria-hidden', 'true');
  const big = document.createElement('div'); big.className = 's-big'; put(big, 152, 106); big.innerHTML = 'portfo<br>lio'; big.dataset.d = '.25'; big.setAttribute('aria-hidden', 'true'); stage.appendChild(big);
  row('b&nbsp;y', 90, 181, 20, 4.3, 'var(--ink)', '.3').setAttribute('aria-hidden', 'true');
  row('dhruv<b> bhatt</b>', 126, 181, 112, 4.3, 'var(--ink)', '.3').setAttribute('aria-hidden', 'true');
  const logo = document.createElement('span'); logo.className = 's-logo'; logo.innerHTML = '<span class="mono">DB</span>';
  put(logo, 216, 86); logo.dataset.d = '.6'; logo.setAttribute('aria-hidden', 'true'); stage.appendChild(logo);
  [...stage.children].forEach((el, i) => el.style.setProperty('--i', i));
}
buildCover();

// stretch each spaced row to its width by letter spacing, so the text stays one readable string
function fitRows() {
  const u = stage.clientWidth / 297;
  stage.style.setProperty('--u', u + 'px');
  $$('.s-row', stage).forEach(r => {
    r.style.letterSpacing = '0px';
    const n = r.textContent.length, natural = r.scrollWidth, target = +r.dataset.w * u;
    r.style.letterSpacing = Math.max(0, (target - natural) / Math.max(1, n - 1)) + 'px';
  });
}
fitRows();
addEventListener('resize', fitRows);
document.fonts && document.fonts.ready.then(fitRows);

/* ---------- opening: monogram and name, then the monogram flies into the cover ---------- */
const intro = $('#intro'), coverLogo = $('.s-logo', stage);
function endIntro() {
  if (!root.classList.contains('intro-on')) return;
  root.classList.remove('intro-on'); stage.classList.remove('pre'); coverLogo.classList.remove('hold');
  try { sessionStorage.setItem('v2-intro', '1'); } catch (e) {}
}
if (root.classList.contains('intro-on')) {
  stage.classList.add('pre'); coverLogo.classList.add('hold');
  requestAnimationFrame(() => requestAnimationFrame(() => intro.classList.add('show')));
  const t = setTimeout(() => {
    const L = $('.intro-logo', intro), a = L.getBoundingClientRect(), b = coverLogo.getBoundingClientRect();
    const s = b.height / a.height, dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    L.style.transform = `translate(${dx}px,${dy}px) scale(${s})`; intro.classList.add('fly');
    setTimeout(() => stage.classList.remove('pre'), 250);
    setTimeout(() => { coverLogo.classList.remove('hold'); intro.classList.add('gone'); }, 1000);
    setTimeout(endIntro, 1500);
  }, 1500);
  // any input skips the opening
  const skip = () => { if (intro.classList.contains('fly')) return; clearTimeout(t); intro.classList.add('gone'); endIntro(); };
  ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, skip, { once: true, passive: true }));
}

/* ---------- cover parallax: every [data-d] drifts with the pointer (or phone tilt); loop stops when settled ---------- */
if (!reduce) {
  const par = $$('[data-d]', stage);
  let tx = 0, ty = 0, cx = 0, cy = 0, running = false;
  const loop = () => {
    cx += (tx - cx) * .07; cy += (ty - cy) * .07;
    const k = Math.min(stage.clientWidth, 1400) / 38;
    par.forEach(el => { const d = +el.dataset.d; el.style.transform = `translate3d(${(cx * d * k).toFixed(2)}px,${(cy * d * k).toFixed(2)}px,0)`; });
    if (Math.abs(tx - cx) > .0005 || Math.abs(ty - cy) > .0005) requestAnimationFrame(loop); else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; kick(); }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; tx = Math.max(-.5, Math.min(.5, e.gamma / 60)); ty = Math.max(-.5, Math.min(.5, (e.beta - 40) / 60)); kick(); });
  // pause the idle loops when the cover is off screen
  new IntersectionObserver(([e]) => stage.classList.toggle('paused', !e.isIntersecting)).observe(stage);
}
// blocks: the figures hop, then the link scrolls on
$$('.s-block.go', stage).forEach(b => b.addEventListener('click', () => {
  $$('.s-fig', b).forEach(f => { f.classList.remove('jump'); void f.offsetWidth; f.classList.add('jump'); });
}));

/* ---------- cursor ring with labels; the native cursor stays ---------- */
const cur = $('.cursor'), curText = $('.cursor em');
if (fine && !reduce) {
  let mx = -100, my = -100, rx = mx, ry = my, moving = false;
  const follow = () => {
    rx += (mx - rx) * .2; ry += (my - ry) * .2;
    cur.style.transform = `translate(${rx}px,${ry}px)`;
    if (Math.abs(mx - rx) > .1 || Math.abs(my - ry) > .1) requestAnimationFrame(follow); else moving = false;
  };
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; cur.classList.add('on'); if (!moving) { moving = true; requestAnimationFrame(follow); } }, { passive: true });
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('a,button,[data-cursor]');
    cur.classList.toggle('hover', !!t);
    const lab = t && t.dataset.cursor || '';
    cur.classList.toggle('label', !!lab); curText.textContent = lab;
  });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
}

/* ---------- magnetic buttons ---------- */
if (fine && !reduce) $$('.mag').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
  b.addEventListener('pointerleave', () => { b.style.transform = ''; });
});

/* ---------- section numbers split for a digit-by-digit arrival ---------- */
$$('.secnum').forEach(n => { n.setAttribute('aria-hidden', 'true'); n.innerHTML = [...n.textContent].map((c, i) => `<span style="--k:${i}">${c}</span>`).join(''); });
// spaced titles arrive letter by letter; the heading keeps its plain text for screen readers
$$('[data-spaced]').forEach(h => {
  const t = h.textContent.trim(); let i = 0;
  h.setAttribute('aria-label', t);
  h.innerHTML = t.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span style="transition-delay:${(i++) * 30}ms">${c}</span>`).join('')}</span>`).join(' ');
});

/* ---------- reveals and the active chapter ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
$$('.reveal').forEach(el => {
  // siblings entering together get a short, shrinking stagger
  const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal')), k = sib.indexOf(el);
  el.style.transitionDelay = `${Math.round(60 * Math.sqrt(k))}ms`;
  io.observe(el);
});
const links = $$('.nav a');
const navIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
$$('main > section').forEach(s => navIO.observe(s));

/* ---------- scroll layer: progress line and drifting section numbers; runs only while the page moves ---------- */
const bar = $('.progress'), nums = $$('.secnum');
let ticking = false;
function onScroll() {
  const max = root.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
  bar.style.transform = `scaleX(${p})`;
  if (!reduce) {
    const vh = innerHeight;
    nums.forEach(n => { const r = n.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return; n.style.transform = `translateY(${((r.top - vh / 2) * .1).toFixed(1)}px)`; });
  }
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
})();
