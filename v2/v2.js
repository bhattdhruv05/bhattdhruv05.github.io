/* Portfolio v2, draft: cover, opening, cursor, parallax, scroll layer, reveals.
   One rule set for all motion: --ease for arrivals, 45 ms stagger unit, motion stays on for everyone, as on the reference site. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

/* ---------- drawings (original, white or deep silhouettes; viewBox units) ---------- */
const P = (body, vb = '0 0 40 60') => `<svg viewBox="${vb}" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
// people: jointed figures with real proportions (about 7.5 heads tall, 118 units from the ground to the hair).
// Limbs are tapered between two joints, clothes and skin are flat colours, and whatever is further away is a shade darker.
const HAIR = '#1b2224', SHADE = c => `color-mix(in srgb, ${c} 80%, #0c1c1f)`;
const n1 = v => +v.toFixed(1);
const limb = ([x1, y1], [x2, y2], r1, r2, c) => {
  const d = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), k = Math.acos((r1 - r2) / d);
  const p = (x, y, r, t) => `${n1(x + Math.cos(t) * r)} ${n1(y + Math.sin(t) * r)}`;
  return `<path fill="${c}" d="M${p(x1, y1, r1, a + k)}A${r1} ${r1} 0 1 1 ${p(x1, y1, r1, a - k)}L${p(x2, y2, r2, a - k)}A${r2} ${r2} 0 0 1 ${p(x2, y2, r2, a + k)}Z"/>`;
};
const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// arm: sleeve to just past the elbow, bare forearm, hand with a thumb (thumb: which side it sits on)
const arm = (sh, el, ha, top, skin, thumb = 1) => {
  const w = mid(el, ha, .3), t = Math.atan2(ha[1] - el[1], ha[0] - el[0]) * 180 / Math.PI;
  return limb(el, ha, 2.9, 2, skin) + `<g transform="translate(${ha}) rotate(${n1(t)})" fill="${skin}"><path d="M-1.500-2.200Q3-3.200 6.200-1.800 7.600 0 6.200 1.700 3 3-1.500 2.200Z"/><path d="M.500 ${thumb * 1.4}l3.400 ${thumb * 2.700}" fill="none" stroke="${skin}" stroke-width="1.900" stroke-linecap="round"/></g>`
    + limb(el, w, 3.6, 3.3, top) + limb(sh, el, 4.6, 3.6, top);
};
// leg: thigh, calf and shoe; dir turns the shoe (0 = towards the viewer)
const leg = (hip, kn, an, c, shoe, dir) => (dir
  ? `<path fill="${shoe}" transform="translate(${an}) scale(${dir} 1)" d="M-3.600-1.500H3L9 2.300Q11 3.600 10.800 6H-3.800Z"/>`
  : `<path fill="${shoe}" transform="translate(${an})" d="M-3.200-1.500H3.200L4.600 3.600Q4.800 6 2.600 6H-2.600Q-4.800 6-4.600 3.600Z"/>`)
  + limb(kn, an, 4.4, 3, c) + limb(hip, kn, 6.1, 4.4, c);
const HEAD = {
  front: (skin, long) => `${long ? `<path fill="${HAIR}" d="M-7.600-8Q-8.600 3-6.800 6.500H6.800Q8.600 3 7.600-8Z"/>` : ''}<path fill="${SHADE(skin)}" d="M-2.900 2h5.800v8h-5.800z"/>
    <path fill="${skin}" d="M-6.200-6.500Q-6.400 1-3.600 4 0 7.400 3.600 4 6.400 1 6.200-6.500 5-12 0-12T-6.200-6.500Z"/><circle cx="-6.300" cy="-3" r="1.400" fill="${skin}"/><circle cx="6.300" cy="-3" r="1.400" fill="${skin}"/>
    <path fill="${HAIR}" d="${long ? 'M-7-3Q-8.600-13.800 0-14 8.600-13.800 7-3 6-7.500 1.500-9.500-4-8-7-3Z' : 'M-6.600-5Q-8-13 -1.500-13.800 7.600-14.400 6.700-5L5.700-7.800Q2-8.400-1-10-4-8.200-5.800-7.900Z'}"/>
    <g fill="${HAIR}"><circle cx="-2.500" cy="-3.600" r=".8"/><circle cx="2.500" cy="-3.600" r=".8"/></g><path d="M-2.200 1.200Q0 3 2.200 1.200" fill="none" stroke="#7a3a22" stroke-width=".9" stroke-linecap="round"/>`,
  side: (skin, long) => `<path fill="${SHADE(skin)}" d="M-4 0L2.400 2 2.800 10H-3.400Z"/>
    <path fill="${skin}" d="M-4-10Q1-13.500 5-10 6.600-8 6.300-5.500L8.100-2.600 6.500-1.900 6.700.200 6.200 1.200Q6.400 4.600 3 4.600L-2 3.500-5-1Z"/>
    <path fill="${HAIR}" d="${long ? 'M6-8.600Q4.600-14.600-2-14.200-9.200-13.400-8.800-5.500-8.600-.500-5 1.500L-2.600-.500-1.600-5.500Q2.600-6.500 6-8.600Z' : 'M6.300-8.200Q6-14.400-1.200-14.200-8.600-13.600-8-5.500-7.600-1-4.800 1L-3.200-1.500-2.600-5 -.200-5.400 .800-8Q4-7.600 6.300-8.200Z'}"/>${long ? `<circle cx="-9.500" cy="-9" r="3.700" fill="${HAIR}"/>` : ''}
    <path fill="${skin}" d="M-2.700-4.200q2.200-1.600 2.700.600 0 2-1.800 2.500z"/><circle cx="4" cy="-4.600" r=".75" fill="${HAIR}"/>`,
};
// joints are absolute; "far" limbs are drawn first and darker. turn: 0 faces the viewer, 1 right, -1 left
const human = ({ neck, hip, turn = 0, tilt = 0, skin, long, top, legs: c, shoes = HAIR, far, near, farLeg, nearLeg, extra = '', held = '' }) => {
  const [nx, ny] = neck, [hx, hy] = hip, bend = Math.atan2(nx - hx, hy - ny) * 180 / Math.PI;
  const torso = turn
    ? `<g transform="translate(${hip}) rotate(${n1(bend)}) scale(${turn} 1)"><path fill="${top}" d="M-6.600 3C-8-9-10-22-8-31Q-6-38 0-39 5.500-38 7.600-29C8.600-20 6.600-9 6.600 3Z"/></g>`
    : `<g transform="translate(${hip})"><path fill="${top}" d="M-9.600 3C-8.600-7-9.600-14-12.500-29Q-13.500-34.500-8-36.500L-3.200-39H3.200L8-36.500Q13.500-34.500 12.500-29C9.600-14 8.600-7 9.600 3Z"/><path d="M-3.400-39.200L0-33.500 3.400-39.200Z" fill="${SHADE(skin)}"/><path d="M-3.600-39.300L0-33.500 3.600-39.300M0-33.500V2" fill="none" stroke="#0c1c1f" stroke-opacity=".28" stroke-width="1"/></g>`;
  const [fa, fl, na, nl] = [far, farLeg, near, nearLeg], sd = turn ? SHADE : x => x;
  return `<g stroke="none">${turn && fa ? arm(...fa, SHADE(top), SHADE(skin), -turn) : ''}${leg(...fl, sd(c), sd(shoes), turn)}${leg(...nl, c, shoes, turn)}
    ${turn ? '' : `<path fill="${c}" d="M${hx - 9.6} ${hy + 1}h19.200l.6 8L${hx} ${hy + 13}l-9.800-4z"/>`}${torso}
    <g transform="translate(${nx} ${ny - 6.5}) scale(${turn || 1} 1) rotate(${tilt})">${HEAD[turn ? 'side' : 'front'](skin, long)}</g>${extra}
    ${!turn && fa ? arm(...fa, top, skin, -1) : ''}${held}${na ? arm(...na, top, skin, turn || 1) : ''}</g>`;
};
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
  // showing a drawing on a board
  present: P(`<g stroke="none"><path fill="var(--steel)" d="M8 56L1 118h3.600L12 56zM44 56l7 62h-3.600L40 56zM24.500 56h3v50h-3z"/><rect x="0" y="10" width="52" height="48" rx="2" fill="var(--deep)"/><rect x="3" y="13" width="46" height="42" rx="1" fill="#fbfcfc"/>
      <path fill="var(--teal)" d="${gearPath(20, 32, 12, 10, 2.8)}"/><circle cx="20" cy="32" r="4.200" fill="#fbfcfc"/><path fill="var(--orange)" d="${gearPath(37.5, 40, 7.5, 8, 2.1)}"/><circle cx="37.500" cy="40" r="2.500" fill="#fbfcfc"/></g>
    ${human({ neck: [80, 21], hip: [80, 60], skin: '#c98d63', top: 'var(--teal)', legs: 'var(--deep)', shoes: 'var(--rust)',
      far: [[69.5, 28], [60, 41], [50, 29]], near: [[90.5, 28], [97, 44], [89, 56]], farLeg: [[75.3, 62], [74, 88], [73, 112]], nearLeg: [[84.7, 62], [86.500, 88], [88, 112]],
      held: '<g transform="rotate(-8 88 52)"><rect x="80" y="42" width="15" height="20" rx="1.500" fill="var(--rust)"/><path fill="#fbfcfc" d="M82 45h11v14.500H82z"/><path stroke="var(--steel)" stroke-width="1" d="M84 49h7M84 52h7M84 55h4.500"/></g>' })}`, '0 0 104 118'),
  // two people going through a drawing together
  pair: P(`${human({ neck: [31, 21], hip: [30, 60], turn: 1, tilt: 8, skin: '#c98d63', top: 'var(--cream)', legs: 'var(--deep)',
      far: [[33, 29], [41, 44], [54, 39]], near: [[30, 29], [32, 47], [47, 49]], farLeg: [[31, 62], [37, 87], [38, 112]], nearLeg: [[29, 62], [29, 88], [23, 112]] })}
    <g stroke="none" transform="rotate(-5 66 46)"><rect x="51" y="34" width="30" height="21" rx="1" fill="#dcebea"/><path fill="none" stroke="var(--teal)" stroke-width="1.200" d="M55 38h22v13H55zM55 44.500h9M70 38v13"/><circle cx="64" cy="44.500" r="3.400" fill="none" stroke="var(--rust)" stroke-width="1.200"/></g>
    ${human({ neck: [101, 23], hip: [102, 61], turn: -1, tilt: 8, long: 1, skin: '#e0ac84', top: 'var(--gold)', legs: '#24494e',
      far: [[100, 31], [92, 46], [80, 41]], near: [[102, 31], [99, 49], [84, 52]], farLeg: [[101, 63], [96, 88], [95, 112]], nearLeg: [[103, 63], [103, 88], [109, 112]] })}`, '8 0 114 118'),
  // collaborative robot arm
  robot: P(`<rect x="10" y="53" width="26" height="6" rx="1" stroke="none"/><rect x="15" y="45" width="16" height="9" rx="3" stroke="none"/>
    <g class="arm-a"><path fill="none" stroke-width="5.5" d="M23 47L14 26"/><circle cx="14" cy="26" r="4.4" stroke="none"/>
    <g class="arm-b"><path fill="none" stroke-width="4.5" d="M14 26L33 16"/><circle cx="33" cy="16" r="3.4" stroke="none"/>
    <path fill="none" stroke-width="2.2" d="M33 19v6M30 25h6M30 25v4M36 25v4"/></g></g><circle cx="23" cy="47" r="4.6" stroke="none"/>`, '0 0 46 60'),
  // putting a gearbox together: the gear goes onto the shaft of an open housing
  gearbox: P(`<g stroke="none"><path fill="#7f999c" d="M56 80h5v38h-5zM93 80h5v38h-5z"/><path fill="#7f999c" d="M58 98h38v3.500H58z"/><path fill="#cfdcdd" d="M46 75h56v5.500H46z"/>
      <path fill="#e9eef0" d="M71.500 40h5v20h-5z"/><path fill="#a9bdbf" d="M54 71h44v4H54z"/><path fill="#c3d1d3" d="M57 56h38v15H57z"/><path fill="var(--deep)" d="M60 58.500h32v10H60z"/><path fill="var(--gold)" d="M79 60h11v7H79z"/><path stroke="#8a6416" stroke-width="1.100" d="M81.500 60v7M84.500 60v7M87.500 60v7"/><path fill="#e9eef0" d="M72.500 58.500h3v10h-3z"/>
      <circle cx="59" cy="73" r="1" fill="var(--deep)"/><circle cx="93" cy="73" r="1" fill="var(--deep)"/></g>
    ${human({ neck: [29, 22], hip: [26, 60], turn: 1, tilt: 12, skin: '#8f5b3d', top: 'var(--cream)', legs: '#7fa5a6', shoes: 'var(--orange)',
      far: [[31, 30], [42, 44], [61, 36]], near: [[28, 30], [33, 48], [55, 46]], farLeg: [[27, 62], [34, 87], [35, 112]], nearLeg: [[25, 62], [26, 88], [20, 112]],
      held: `<path fill="var(--orange)" d="${gearPath(74, 40, 14.5, 12, 3.2)}"/><circle cx="74" cy="40" r="7" fill="#c9601a"/><circle cx="74" cy="40" r="3.200" fill="var(--deep)"/>` })}`, '12 4 92 114'),
  // at a desk, working on a laptop
  laptop: P(`<g stroke="none"><path fill="var(--steel)" d="M32 82h5v28h-5z"/><path fill="var(--deep)" d="M22 118q2-8 12.500-8T47 118zM20 78h30q2 0 2 2.500T49 83H21q-3 0-3-2.500T20 78z"/><path fill="var(--steel)" d="M104 64h4v54h-4zM70 64h4v54h-4z"/></g>
    ${human({ neck: [40, 34], hip: [34, 72], turn: 1, tilt: 6, skin: '#c98d63', top: 'var(--rust)', legs: 'var(--deep)', shoes: 'var(--orange)',
      far: [[42, 42], [49, 57], [70, 56]], near: [[39, 42], [45, 59], [66, 57]], farLeg: [[36, 73], [63, 75], [65, 112]], nearLeg: [[34, 73], [60, 75], [56, 112]] })}
    <g stroke="none"><path fill="var(--teal)" d="M52 61.500h62v3.500H52z"/><path fill="#9fb4b6" d="M64 59.300h30v2.200H63z"/><path fill="var(--deep)" d="M85 59.500L93 34h23l-8 25.500z"/><path fill="#dcebea" d="M88.500 57L94.800 36.500h17.600L106 57z"/><path fill="none" stroke="var(--rust)" stroke-width="1.700" d="M92.500 53l4-7 4 3.500 7-9.500"/></g>`, '14 10 104 108'),
  // waving with a speech bubble
  hi: P(`${human({ neck: [34, 21], hip: [34, 60], tilt: 5, skin: '#c98d63', top: 'var(--orange)', legs: '#a9c0c1', shoes: 'var(--cream)',
      far: [[23.500, 28], [13.500, 43], [23, 56]], farLeg: [[29.300, 62], [27.500, 88], [26, 112]], nearLeg: [[38.700, 62], [41, 88], [44, 112]] })}
    <g class="wave" stroke="none">${arm([44.500, 28], [57.500, 38], [61, 20], 'var(--orange)', '#c98d63', -1)}</g>
    <g stroke="none"><path fill="var(--cream)" d="M72-4h30q4 0 4 4v14q0 4-4 4H82l-8 7v-7h-2q-4 0-4-4V0q0-4 4-4z"/><text x="87" y="12" text-anchor="middle" font-size="14" font-weight="800" font-style="italic" fill="var(--deep)" font-family="Inter,sans-serif">hi!</text></g>`, '6 -4 102 122'),
  // a gear that turns slowly
  gear: P(`<g class="spin"><path stroke="none" d="${gearPath(20, 20, 18, 12, 3.4)}"/><circle cx="20" cy="20" r="6" stroke="none" fill="var(--deep)"/></g>`, '0 0 40 40'),
};

/* ---------- the cover, in A4-landscape units (297 x 210) ---------- */
const stage = $('#stage');
const BLOCKS = [
  // k, class, x, y, w, h, parallax depth, link, cursor label
  ['A', 'blur', 34, 15, 24, 24, 1.3],
  ['B', 'r', 60, 58, 100, 26, .9],
  ['C', 't go', 60, 84, 26, 26, .7, '#work', 'Works'],
  ['D', 'r go', 186, 84, 26, 26, .8, '#about', 'About me'],
  ['E', 'go', 122, 110, 26, 52, .5, '#work', 'Projects'],
  ['F', 't go', 60, 136, 26, 26, .6, '#about', 'Skills'],
  ['G', 'go', 34, 162, 52, 26, .4, '#contact', 'Say hello'],
  ['H', 'blur', 258, 168, 20, 20, .9],
  ['I', 'go', 240, 111, 26, 26, .9, '#work', 'Simulation'],
];
const FIGS = [
  // block, figure, colour, x, y, w, h (cover units)
  ['B', 'pair', 'var(--cream)', 126, 59.5, 23.4, 24.2],
  ['C', 'robot', 'var(--cream)', 64, 90, 18, 20],
  ['D', 'present', 'var(--deep)', 185.5, 57.5, 23.4, 26.5],
  ['E', 'gearbox', 'var(--cream)', 123.4, 132.6, 23, 28.5],
  ['F', 'laptop', 'var(--deep)', 61.5, 113.4, 21.8, 22.6],
  ['G', 'hi', 'var(--cream)', 38, 163.3, 20.4, 24.4],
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
  disc(84, 12, 32, 1.5); disc(248, 155, 34, .9, 1);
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
  row('M.Sc. Intelligent Manufacturing', 152, 26, 112, 6.2, 'var(--deep)', '.7', 0);
  const big = mk('div', 's-big'); put(big, 152, 116); big.innerHTML = 'portfolio'; big.dataset.d = '.25'; big.setAttribute('aria-hidden', 'true');
  row('by', 102.5, 178, 7.6, 5.2, 'var(--ink)', '.3');
  const sep = mk('div', 's-sep'); put(sep, 115.4, 178.7, 4.6, 4.6); sep.dataset.d = '.3'; sep.setAttribute('aria-hidden', 'true');
  row('Dhruv Bhatt', 126, 178, 112, 5.2, 'var(--ink)', '.3', 6);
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
