/* Three small original robots.
   Axel (cover): a small humanoid that jumps from letter to letter along "mechanical" and climbs the tall ones.
   Pivot (cover, kept as the alternative, see HERO): an inverted pendulum on one wheel. It leans because it accelerates,
   the wheel turns exactly as far as it rolls, and the letters of the title hop over its head.
   Bolt (bench shelf): a boxy tin robot that waves when the mouse is over it.
   The cover robots have a "brain": a generator that yields until-conditions, so its routine reads top to bottom. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const smooth = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
// a damped spring: k = stiffness, c = damping
const spring = (k, c, x = 0) => ({ x, v: 0, k, c, to(t, dt) { this.v += ((t - this.x) * this.k - this.v * this.c) * dt; return this.x += this.v * dt; } });
const NS = 'http://www.w3.org/2000/svg';
const T = (el, v) => el.setAttribute('transform', v);
const f = n => n.toFixed(2);

const mouse = { x: 0, y: 0, at: -1e9 };
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = performance.now(); }, { passive: true });

/* ---------- shared: a camera eye with an iris, a glint and two shutters ---------- */
let uid = 0;
const eye = (r, lids, iris) => { const id = 'rb-eye' + uid++; return `<g class="eye" data-r="${r}">
  <circle r="${r + 2.4}" fill="var(--deep)"/><circle r="${r}" fill="#fff"/>
  <clipPath id="${id}"><circle r="${r}"/></clipPath>
  <g clip-path="url(#${id})">
    <g class="pupil"><circle r="${r * .68}" fill="${iris}"/><circle r="${r * .43}" fill="#0d2023"/><circle cx="${-r * .22}" cy="${-r * .26}" r="${r * .17}" fill="#fff"/></g>
    <rect class="lid-t" x="${-r - 1}" y="${-r * 3.1}" width="${r * 2 + 2}" height="${r * 2.1}" fill="${lids}" stroke="var(--deep)" stroke-width="1.4"/>
    <circle class="lid-b" cy="${r * 2.4}" r="${r * 1.2}" fill="${lids}" stroke="var(--deep)" stroke-width="1.4"/>
  </g></g>`; };
function face(root) {
  const eyes = [...root.querySelectorAll('.eye')].map(g => ({ g, r: +g.dataset.r, pupil: $('.pupil', g), top: $('.lid-t', g), bot: $('.lid-b', g) }));
  const gx = spring(150, 21), gy = spring(150, 21), lid = spring(500, 40), glad = spring(220, 24);
  let next = rnd(1, 3), shut = 0;
  return {
    gx, gy, eyes,
    // look = gaze -1..1, mood = { lid: resting shutter 0..1, glad: 0..1 smile }
    step(dt, lx, ly, mood) {
      gx.to(clamp(lx, -1, 1), dt); gy.to(clamp(ly, -1, 1), dt);
      if ((next -= dt) < 0) { shut = .11; next = Math.random() < .2 ? .24 : rnd(1.8, 4.6); }
      shut -= dt;
      const l = lid.to(shut > 0 ? 1 : mood.lid || 0, dt), g = clamp(glad.to(mood.glad || 0, dt), 0, 1);
      for (const e of eyes) {
        T(e.pupil, `translate(${f(gx.x * e.r * .36)} ${f((gy.x * .34 - g * .3) * e.r)})`);
        T(e.top, `translate(0 ${f(clamp(l, 0, 1) * e.r * 2.1)})`);
        T(e.bot, `translate(0 ${f(-g * e.r * 1.1)})`);
      }
    },
  };
}
// where the visitor's pointer is, seen from the robot; null when it has not moved for a while
function pointerFrom(el, span) {
  if (performance.now() - mouse.at > 2600) return null;
  const r = el.getBoundingClientRect();
  return { x: clamp((mouse.x - r.left - r.width / 2) / span, -1, 1), y: clamp((mouse.y - r.top - r.height / 2) / span, -1, 1) };
}
// runs a brain: a generator yields a number (seconds to wait) or a function (wait until it is true)
function runner(make) {
  let it = make(), cur = 0;
  const pull = () => { const n = it.next(); if (n.done) { it = make(); cur = 0; } else cur = n.value; };
  return {
    step(dt) { if (typeof cur === 'number') { if ((cur -= dt) <= 0) pull(); } else if (cur()) pull(); },
    swap(gen) { it = gen; cur = 0; },
  };
}
// steps a robot while `watch` is on screen
function animate(watch, step) {
  let raf = 0, last = 0, on = false;
  const loop = now => {
    let dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    // springs stay stable on slow screens: never step further than 1/120 s
    for (const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; dt > 1e-6; dt -= h) step(h, dt - h <= 1e-6);
    raf = on ? requestAnimationFrame(loop) : 0;
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = 0; raf = requestAnimationFrame(loop); } }).observe(watch);
}

/* =====================================================================  PIVOT  */
const HERO = 'climber'; // the robot on the cover: 'climber' (Axel, on the letters) or 'pivot' (the first one, on one wheel)
const stage = $('#stage'), block = HERO === 'pivot' && stage && $('.s-year', stage)?.parentElement;
if (block) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-50 -104 100 104'); svg.setAttribute('class', 'pivot off'); svg.setAttribute('aria-hidden', 'true');
  const R = 16, shell = '#3f737a';
  const arm = s => `<g class="arm ${s}"><path d="M0 0v11l4 7" fill="none" stroke="var(--deep)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M1 22a4.4 4.4 0 1 1 7.4-1.6" fill="none" stroke="var(--orange)" stroke-width="2.8" stroke-linecap="round"/><circle r="2.6" fill="var(--orange)"/></g>`;
  svg.innerHTML = `<g class="all">
    <g class="wheel"><circle r="${R - 2.2}" fill="var(--cream)" stroke="var(--deep)" stroke-width="4.4"/>
      ${[0, 72, 144, 216, 288].map(a => `<path d="M0-4V-11.6" transform="rotate(${a})" stroke="var(--teal)" stroke-width="2.4"/>`).join('')}
      <circle cy="-${R - 2.2}" r="1.5" fill="var(--orange)"/><circle r="4.6" fill="var(--deep)"/><circle r="1.8" fill="var(--orange)"/></g>
    <g class="upper">
      <path d="M0 0V-20" stroke="var(--deep)" stroke-width="5" stroke-linecap="round"/><path d="M-3.6-15h7.2" stroke="var(--orange)" stroke-width="2.6" stroke-linecap="round"/>
      ${arm('back')}
      <path class="neck" fill="none" stroke="var(--deep)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M-9.5-20Q-12-20-12.8-23L-16.4-39Q-17-44-12-44H12Q17-44 16.4-39L12.8-23Q12-20 9.5-20Z" fill="var(--teal)"/>
      <path d="M16.4-39L12.8-23Q12-20 9.5-20H1L11-44h1Q17-44 16.4-39Z" fill="#fff" opacity=".1"/>
      <g class="dial" transform="translate(0 -32)"><circle r="7" fill="var(--cream)" stroke="var(--deep)" stroke-width="1.8"/>
        <path d="M-4.4 1.6A4.7 4.7 0 0 1-2.8-3.8M4.4 1.6A4.7 4.7 0 0 0 2.8-3.8" fill="none" stroke="var(--steel)" stroke-width="1.1"/>
        <path class="needle" d="M0 1.4V-4.8" stroke="var(--rust)" stroke-width="1.6" stroke-linecap="round"/><circle r="1.3" fill="var(--deep)"/></g>
      ${arm('front')}
      <g class="head">
        <g class="aerial"><path class="wire" fill="none" stroke="var(--deep)" stroke-width="1.8" stroke-linecap="round"/><circle class="bulb" r="3.1" fill="var(--orange)"/></g>
        <rect class="skull" x="-24" y="-26" width="48" height="26" rx="13" fill="${shell}"/>
        <path d="M-13-23.4H9" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"/>
        <g class="lens l">${eye(9.6, shell, 'var(--orange)')}</g><g class="lens r">${eye(7.4, shell, 'var(--orange)')}</g>
      </g>
    </g>
    <rect class="touch" x="-26" y="-100" width="52" height="100" fill="transparent"/></g>`;
  block.appendChild(svg);
  const q = s => $(s, svg), all = q('.all'), wheel = q('.wheel'), upper = q('.upper'), head = q('.head'), neck = q('.neck'), needle = q('.needle'),
    wire = q('.wire'), bulb = q('.bulb'), armB = q('.arm.back'), armF = q('.arm.front'), lensL = q('.lens.l'), lensR = q('.lens.r');
  const look = face(svg);

  // the track is measured in cover units: the block is 100 wide
  const LEN = 100, VMAX = 25;
  const S = { x: 22, v: 0, goal: 22, y: -70, vy: 0, air: true, roll: 0, turn: 1, pose: 0, gaze: null, mood: {}, spin: 0, flail: 0, boss: 0 };
  const lean = spring(130, 13), nod = spring(110, 10), squash = spring(420, 17), bob = spring(260, 11), whip = spring(170, 6), turn = spring(60, 14, 1), reach = spring(120, 12);
  let t = 0, unit = 1, scale = .18, dodge = [], lifts = [], wall = -1; const shove = spring(260, 20);

  const row = [...stage.querySelectorAll('.s-row')].find(r => /^mechanical/.test(r.textContent));
  function measure() {
    unit = block.clientWidth / LEN; scale = svg.clientWidth / 100 / unit;
    if (!row) return;
    row.classList.add('dodge');
    dodge = [...row.children].map(s => ({ s, x: (row.offsetLeft + s.offsetLeft + s.offsetWidth / 2 - block.offsetLeft) / unit }));
    // letters below the M.Sc. line have no room to jump, so the robot pushes that word aside instead
    const deg = [...stage.querySelectorAll('.s-row')].find(r => /^M\.Sc/.test(r.textContent)), from = deg ? (deg.offsetLeft - block.offsetLeft) / unit - 3 : 1e9;
    wall = dodge.findIndex(o => o.x > from && o.s.textContent.trim());
    lifts = dodge.map((_, i) => lifts[i] || spring(330, 24));
  }
  measure(); addEventListener('resize', () => requestAnimationFrame(measure)); document.fonts?.ready.then(measure);

  const at = () => Math.abs(S.goal - S.x) < .5 && Math.abs(S.v) < 1;
  const go = x => { S.goal = x; S.gaze = null; S.mood = {}; return at; };
  const hop = v => { if (!S.air) { S.vy = -v; S.air = true; } };
  function* peer(side) {                          // rolls to an edge, looks over it, nearly falls, backs off
    yield go(side > 0 ? LEN - 3 : 3);
    S.turn = side; S.gaze = { x: side * .5, y: .2 }; yield .5;
    S.pose = side * 17; S.gaze = { x: side * .7, y: 1 }; yield 1.3;
    S.flail = 1; S.pose = side * 25; S.mood = { lid: -.2 }; yield .55;
    S.pose = -side * 9; S.goal = S.x - side * 13; S.gaze = { x: side, y: .7 }; yield .7;
    S.flail = 0; S.pose = 0; yield at;
    S.mood = { lid: .42 }; S.gaze = { x: 0, y: 0 }; S.turn = side * .2; yield 1.1; S.mood = {};
  }
  function* greet() {                             // turns to the visitor and waves
    S.turn = 0; S.gaze = { x: 0, y: .1 }; yield .45; S.mood = { glad: .6 };
    S.wave = 1; yield 1.5; S.wave = 0; yield .4; S.mood = {};
  }
  function* brain() {
    yield 1.2; yield* greet();
    for (;;) {
      yield* peer(1);
      yield go(rnd(52, 62)); S.turn = -.5; S.gaze = { x: -.5, y: -1 }; yield 1.4;   // watches the letters above it
      hop(62); yield .9; S.gaze = null; yield .5;
      yield* peer(-1);
      yield go(rnd(36, 48)); yield* greet();
    }
  }
  const mind = runner(brain);
  function* poked() { S.pose = S.flail = S.wave = 0; S.goal = clamp(S.x + S.v * .3, 4, LEN - 4); S.mood = { glad: 1 }; S.spin = 1; hop(88); yield .95; S.turn = 0; S.wave = 1; yield 1.3; S.wave = 0; S.mood = {}; yield .3; }
  q('.touch').addEventListener('pointerdown', () => { if (!S.air) mind.swap(poked()); });
  // resting the mouse just above the block calls the robot over
  function* called() { S.pose = S.flail = S.wave = 0; S.mood = {}; yield () => !S.boss; S.goal = S.x; S.mood = { glad: .5 }; yield 1; S.mood = {}; }
  function boss() {
    if (performance.now() - mouse.at > 2600) return 0;
    const r = block.getBoundingClientRect(); if (mouse.x < r.left || mouse.x > r.right || mouse.y > r.top + r.height * .2 || mouse.y < r.top - r.height * .8) return 0;
    S.goal = clamp((mouse.x - r.left) / r.width * LEN, 5, LEN - 5); return 1;
  }

  let ready = 0;
  animate(stage, (dt, paint) => {
    if (stage.classList.contains('pre') || document.documentElement.classList.contains('intro-on')) return;
    if ((ready += dt) < 1.3) return;
    if (svg.classList.contains('off')) { measure(); svg.classList.remove('off'); }
    t += dt;
    if (paint) { const b = boss(); if (b && !S.boss && !S.air) { S.boss = 1; mind.swap(called()); } S.boss = b; }
    mind.step(dt);

    // drive: brake in time for the goal, limited acceleration
    const d = S.goal - S.x, vWant = Math.sign(d) * Math.min(VMAX, Math.sqrt(2 * 26 * Math.abs(d)), Math.abs(d) * 5) * (Math.abs(d) < .25 ? 0 : 1);
    const a = S.air ? 0 : clamp((vWant - S.v) * 9, -48, 48);
    S.v += a * dt; const px = S.x; S.x = clamp(S.x + S.v * dt, 2, LEN - 2);
    S.roll += (S.x - px) / (R * scale) * 180 / Math.PI;
    // hop and landing
    if (S.air) { S.vy += 300 * dt; S.y += S.vy * dt; if (S.y >= 0) { squash.v += Math.min(4.6, S.vy * .035); bob.v += S.vy * 1.1; whip.v -= S.vy * 1.4; S.y = 0; S.vy = 0; S.air = false; } }
    const sq = squash.to(S.air ? -.07 : 0, dt);
    if (Math.abs(S.v) > 2.5 && Math.abs(d) > 2) S.turn = Math.sign(S.v);
    const still = 1 - clamp(Math.abs(S.v) / 8, 0, 1);
    const L = lean.to(a * .34 + S.pose + S.v * .16 + still * (Math.sin(t * 2.1) * 1.3 + Math.sin(t * 3.7) * .7) + S.flail * Math.sin(t * 24) * 3, dt);
    const N = nod.to(-L * .72 + (S.pose ? S.pose * .55 : 0), dt), B = bob.to(Math.sin(t * 2.6) * .5, dt), W = whip.to(-L * .9 - S.v * .55 - bob.v * .05, dt);
    const tn = turn.to(S.turn, dt), rc = reach.to(S.air || S.flail ? 1 : clamp(Math.abs(a) / 60, 0, .6), dt);
    if (S.spin > 0) S.spin = Math.max(0, S.spin - dt / .62);
    const p = S.gaze ? null : (paint ? S.seen = Math.abs(S.v) < 12 ? pointerFrom(svg, innerWidth * .3) : null : S.seen);
    const g = S.gaze || p || { x: S.turn * .75, y: .1 };
    look.step(dt, g.x, g.y, S.mood);
    // letters get out of the way early: clear everything from the wheel to the leaning head, led by the speed
    const reachX = deg => S.x + Math.sin(deg * Math.PI / 180) * 72 * scale, xs = [S.x + S.v * .17, S.x, reachX(L), reachX(S.pose)], lo = Math.min(...xs) - 34 * scale, hi = Math.max(...xs) + 34 * scale;
    if (wall > 0) shove.to(Math.max(0, hi + 1 - dodge[wall].x), dt);
    dodge.forEach((o, i) => { const k = wall > 0 && i >= wall ? 0 : 1 - smooth(Math.max(lo - o.x, o.x - hi) / (17 * scale)); const h = lifts[i], want = k * (92 * scale - 3.2 - S.y * scale * .8); h.k = want < h.x - 1 ? 130 : 330; h.to(want, dt); }); // quick up, slower back down
    if (!paint) return;

    svg.style.transform = `translate3d(${f(S.x * unit)}px,${f(S.y * scale * unit)}px,0)`;
    // a full spin is drawn as the front of the robot sliding round its body, not as a flat mirror
    const sp = S.spin > 0 ? smooth(1 - S.spin) * Math.PI * 2 : 0, yaw = tn * .95 + sp, side = Math.sin(yaw), front = Math.cos(yaw);
    T(all, `scale(${f(1 + sq * .55)} ${f(1 - sq)})`);
    T(wheel, `translate(0 ${-R}) rotate(${f(S.roll)})`);
    T(upper, `translate(0 ${-R}) rotate(${f(L)})`);
    const top = -48 - B; // underside of the head
    T(head, `translate(${f(side * 3)} ${f(top)}) rotate(${f(N + look.gx.x * look.gy.x * 4)})`);
    let z = 'M0-43'; for (let i = 1; i <= 5; i++) z += `L${i === 5 ? f(side * 2) : i % 2 ? 4 : -4} ${f(-43 + (top + 42) * i / 5)}`;
    neck.setAttribute('d', z);
    for (const [el, off, r] of [[lensL, -.52, 1], [lensR, .56, 1]]) {
      const an = yaw + off; T(el, `translate(${f(Math.sin(an) * 20)} ${f(-13 + look.gy.x * 1.6)}) scale(${f(Math.max(.05, Math.min(1, .35 + Math.cos(an) * .8)) * r)} 1)`);
      el.style.visibility = Math.cos(an) > -.1 ? '' : 'hidden';
    }
    T(q('.dial'), `translate(${f(side * 8)} -32) scale(${f(Math.max(.05, front))} 1)`); q('.dial').style.visibility = front > .06 ? '' : 'hidden';
    T(needle, `rotate(${f(-120 + clamp(Math.abs(S.v) / VMAX, 0, 1) * 240 + Math.sin(t * 31) * Math.abs(S.v) * .12)})`);
    const ax = -side * 9, tipX = ax + W * .34, tipY = -39 + Math.abs(W) * .06;
    wire.setAttribute('d', `M${f(ax)}-25Q${f(ax)}-33 ${f(tipX)} ${f(tipY)}`); T(bulb, `translate(${f(tipX)} ${f(tipY)})`);
    const fl = S.flail * Math.sin(t * 24) * 26, wv = S.wave ? 1 : 0; S.wv = (S.wv || 0) + (wv - (S.wv || 0)) * Math.min(1, dt * 60 * .12);
    T(armB, `translate(${f(-15.4 * Math.max(.35, Math.abs(front)))} -38) scale(-1 1) rotate(${f(-16 - rc * 74 + fl + L)})`);
    T(armF, `translate(${f(15.4 * Math.max(.35, Math.abs(front)))} -38) rotate(${f(-16 - rc * 74 - fl - L - S.wv * (100 + Math.sin(t * 13) * 18))})`);
    dodge.forEach((o, i) => {
      const h = lifts[i], end = dodge[dodge.length - 1].x, dx = wall > 0 && i >= wall ? Math.max(0, shove.x) * (end - o.x) / (end - dodge[wall].x) : 0;
      o.s.style.transform = Math.abs(h.x) < .02 && Math.abs(h.v) < .05 && dx < .02 ? ''
        : `translate(${f(dx * unit)}px,${f(-h.x * unit)}px) rotate(${f(clamp(h.v * .22, -14, 14) * Math.sign(o.x - S.x || 1) + (dx ? clamp(shove.v * .25, -12, 12) : 0))}deg)`;
    });
  });
}

/* =====================================================================  AXEL  */
const line = HERO === 'climber' && stage && [...stage.querySelectorAll('.s-row')].find(r => /^mechanical/.test(r.textContent));
if (line) {
  const letters = [...line.children].slice(0, 10); // the word "mechanical"
  line.classList.add('dodge');
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-40 -80 80 100'); svg.setAttribute('class', 'axel off'); svg.setAttribute('aria-hidden', 'true');
  const DARK = 'var(--deep)', SHELL = '#f4f8f8', LINE = `stroke="${DARK}" stroke-width="1.300" stroke-linejoin="round"`;
  const armG = s => `<g class="arm ${s}"><path class="lo" fill="${SHELL}" ${LINE}/><path class="up" fill="var(--teal)" ${LINE}/><circle class="el" r="1.700" fill="var(--orange)"/><g class="hand"><path d="M-1.400-2.200H2.600Q5.400-1.800 5.400 0T2.600 2.200H-1.400Z" fill="${DARK}"/><path d="M.600 1.600l2 2.200" stroke="${DARK}" stroke-width="1.700" stroke-linecap="round"/></g></g>`;
  const legG = s => `<g class="leg ${s}"><path class="lo" fill="${SHELL}" ${LINE}/><path class="up" fill="var(--teal)" ${LINE}/><circle class="el" r="1.800" fill="var(--orange)"/><path class="foot" d="M-3.600-3.800H1.800Q6.600-3 7 0H-3.900Z" fill="${DARK}"/></g>`;
  svg.innerHTML = `<g class="body">${legG('l')}${legG('r')}${armG('l')}${armG('r')}
    <g class="trunk"><g class="wide">
      <path d="M-5-31H5L4.200-24.500Q0-22.500-4.200-24.500Z" fill="${DARK}"/><path d="M-4.200-36H4.200L4.800-30H-4.800Z" fill="var(--steel)"/><path d="M-4.300-33.900H4.300M-4.500-31.900H4.500" stroke="${DARK}" stroke-width=".8"/>
      <path d="M-7-51.500H7Q10.200-51 10-47L7.600-37Q7-35 5-35H-5Q-7-35-7.600-37L-10-47Q-10.200-51-7-51.500Z" fill="${SHELL}" ${LINE}/>
      <path d="M7-51Q9.700-50.500 9.400-47L7.100-37.300Q6.500-35.600 5-35.600H1.500Q5-42 4.500-51Z" fill="#c9d8d8"/></g>
      <g class="chest"><circle r="3" fill="${DARK}"/><circle class="core" r="1.700" fill="var(--orange)"/></g>
      <path d="M-5.500-38.500h4" class="tagline" stroke="var(--teal)" stroke-width="1.200" stroke-linecap="round"/></g>
    <g class="head"><path d="M-1.900 0V6.500H1.900V0Z" fill="${DARK}"/>
      <path d="M0-14.500Q8-14.500 8-6.500 7.800 1.500 0 2.300-7.800 1.500-8-6.500-8-14.500 0-14.500Z" fill="${SHELL}" ${LINE}/><path d="M-3.500-13.300Q0-14.800 3.500-13.300" fill="none" stroke="var(--orange)" stroke-width="1.700" stroke-linecap="round"/>
      <g class="ears"><circle class="e1" cy="-6" r="2.100" fill="var(--teal)" ${LINE}/><circle class="e2" cy="-6" r="2.100" fill="var(--teal)" ${LINE}/></g>
      <g class="visor"><rect x="-5.800" y="-10.400" width="11.600" height="7.800" rx="3.800" fill="#12292d"/><g class="eyes"><rect class="e" x="-3.400" y="-8.400" width="1.900" height="3.800" rx=".95"/><rect class="e" x="1.500" y="-8.400" width="1.900" height="3.800" rx=".95"/><path class="smile" d="M-4.100-5.500q1.600-2.600 3.200 0M.9-5.500q1.600-2.600 3.200 0"/></g></g></g>
    </g><rect class="touch" x="-17" y="-72" width="34" height="76" fill="transparent"/>`;
  line.appendChild(svg);
  const q = s => $(s, svg), body = q('.body'), trunk = q('.trunk'), wide = q('.wide'), chest = q('.chest'), head = q('.head'), visor = q('.visor'), eyes = q('.eyes'), e1 = q('.e1'), e2 = q('.e2'), core = q('.core'), tag = q('.tagline');
  const part = s => ({ g: q(s), up: q(`${s} .up`), lo: q(`${s} .lo`), el: q(`${s} .el`), end: q(`${s} .hand`) || q(`${s} .foot`) });
  const arms = [[-1, part('.arm.l')], [1, part('.arm.r')]].map(([s, p]) => ({ s, ...p, x: spring(190, 19), y: spring(190, 19, -28) }));
  const legs = [[-1, part('.leg.l')], [1, part('.leg.r')]].map(([s, p]) => ({ s, ...p, x: spring(260, 24, s * 4.5), y: spring(260, 24) }));
  // a tapered limb between two joints
  const limb = (x1, y1, x2, y2, a, b) => { const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d; return `M${f(x1 - uy * a)} ${f(y1 + ux * a)}A${a} ${a} 0 0 1 ${f(x1 + uy * a)} ${f(y1 - ux * a)}L${f(x2 + uy * b)} ${f(y2 - ux * b)}A${b} ${b} 0 0 1 ${f(x2 - uy * b)} ${f(y2 + ux * b)}Z`; };
  // two bones from joint to target; bend picks the side the elbow or knee goes to
  function reach(p, x1, y1, x2, y2, len, bend, w) {
    let dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1; const m = len * 2 - .05;
    if (d > m) { x2 = x1 + dx * m / d; y2 = y1 + dy * m / d; dx = x2 - x1; dy = y2 - y1; d = m; }
    const h = Math.sqrt(Math.max(0, len * len - d * d / 4)) * bend, ex = x1 + dx / 2 + dy / d * h, ey = y1 + dy / 2 - dx / d * h;
    p.up.setAttribute('d', limb(x1, y1, ex, ey, w[0], w[1])); p.lo.setAttribute('d', limb(ex, ey, x2, y2, w[1], w[2])); T(p.el, `translate(${f(ex)} ${f(ey)})`);
    return [x2, y2, Math.atan2(y2 - ey, x2 - ex) * 180 / Math.PI];
  }
  const HIP = 26, BONE = 11.6, ARM = 9.6, HANG = 60;
  // where each letter is and how high its top sits, in robot units, measured from the real glyphs
  let k = 1, spots = [];
  const pen = document.createElement('canvas').getContext('2d');
  function measure() {
    k = svg.clientWidth / 80 || 1; const cs = getComputedStyle(line); pen.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    spots = letters.map(el => { const m = pen.measureText(el.textContent), h = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; return { x: (el.offsetLeft + el.offsetWidth / 2) / k, y: (el.offsetTop + (el.offsetHeight - h) / 2 + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) / k }; });
  }
  measure(); addEventListener('resize', () => requestAnimationFrame(measure)); document.fonts?.ready.then(measure);

  const press = letters.map(() => spring(240, 13));
  const S = { i: 0, from: 0, u: 1, fall: 1, hang: 0, side: 1, turn: 0, look: null, glad: 0, pose: '', low: 0, sit: 0 };
  const turn = spring(80, 17), gx = spring(120, 19), gy = spring(120, 19), pelvis = spring(260, 22), tip = spring(120, 14);
  let t = 0, next = 2, shut = 0, leap = .5;
  const TALL = [3, 9]; // h and l: too high to jump on, so it climbs them
  function* hop(to) {
    const dir = Math.sign(to - S.i); S.look = null; S.glad = 0; S.pose = ''; S.turn = dir; yield .16;
    S.low = 8; S.pose = 'back'; yield .2;
    S.low = 0; S.pose = 'fly'; S.from = S.i; S.i = to; S.side = -dir; S.u = 0; S.climb = TALL.includes(to); yield () => S.u >= 1;
    if (S.climb) { press[to].v += 60; S.pose = 'hold'; yield .55; S.pull = 1; yield () => S.hang <= 0; S.pull = 0; }
    press[to].v += 95; pelvis.v += 60; S.pose = ''; yield .22;
  }
  function* wave() { S.turn = 0; S.look = null; yield .35; S.glad = 1; S.pose = 'wave'; yield 1.8; S.pose = ''; S.glad = 0; yield .5; }
  function* brain() {
    yield () => S.fall <= 0; yield .5; yield* wave();
    for (;;) {
      while (S.i < 9) {
        yield* hop(S.i + 1);
        if (S.i === 3) { S.turn = .3; S.look = { x: .3, y: -1 }; S.pose = 'shade'; yield 1.5; S.pose = ''; }             // looks out from the h
        else if (S.i === 6) { S.turn = .5; S.look = { x: .4, y: 1 }; yield .8; }
      }
      S.turn = 0; yield .5; S.sit = 1; yield 1.2; S.glad = 1; S.pose = 'wave'; yield 1.8; S.pose = ''; S.glad = 0; yield 3.4; S.sit = 0; yield .7; // rests on the l
      while (S.i > 0) { yield* hop(S.i - 1); if (S.i === 4) { S.turn = 0; yield 1.3; } }
      S.look = { x: -.8, y: .8 }; yield 1.2; yield* wave(); yield 1.5;
    }
  }
  const mind = runner(brain);
  function* poked() { S.sit = 0; S.turn = 0; S.look = { x: 0, y: 0 }; S.glad = 1; S.pose = 'cheer'; for (let n = 0; n < 2; n++) { S.low = 6; yield .14; S.low = -3; S.from = S.i; S.climb = 0; S.u = 0; yield () => S.u >= 1; S.low = 0; press[S.i].v += 90; pelvis.v += 60; yield .12; } yield .7; S.pose = ''; S.glad = 0; }
  q('.touch').addEventListener('pointerdown', () => { if (S.u >= 1 && S.hang <= 0 && S.fall <= 0) mind.swap(poked()); });

  let ready = 0, order = null;
  animate(stage, (dt, paint) => {
    if (stage.classList.contains('pre') || document.documentElement.classList.contains('intro-on')) return;
    if ((ready += dt) < 1.5) return;
    if (svg.classList.contains('off')) { measure(); svg.classList.remove('off'); }
    t += dt; mind.step(dt);
    if (S.fall > 0 && (S.fall -= dt / .55) <= 0) { press[0].v += 150; pelvis.v += 120; }
    const a = spots[S.from], b = spots[S.i], air = S.u < 1 || S.fall > 0;
    if (S.u < 1) { S.u = Math.min(1, S.u + dt / leap); if (S.u >= 1 && S.climb) S.hang = 1; }
    if (S.pull) S.hang = Math.max(0, S.hang - dt / .85);
    const h = S.climb && (S.u < 1 || S.hang > 0) ? (S.u < 1 ? S.u : S.hang < 1 ? smooth(S.hang) : 1) : 0, drop = h * HANG; // how far the feet are below the top of a letter it climbs
    const edge = S.climb ? (S.u < 1 ? S.u : Math.min(1, S.hang * 1.6)) * 9 * S.side : 0;
    const x = a.x + (b.x - a.x) * S.u + edge, y = a.y + (b.y - a.y) * S.u + drop - Math.sin(S.u * Math.PI) * (S.from === S.i ? 20 : S.climb ? 26 : 17) - Math.max(0, S.fall) ** 2 * 75;
    press.forEach((p, i) => p.to(!air && i === S.i ? 2.2 : 0, dt));
    const yaw = turn.to(S.turn, dt) * 1.15, side = Math.sin(yaw), front = Math.cos(yaw), dir = side < 0 ? -1 : 1;
    const P = clamp(pelvis.to(S.sit ? HIP - 3 : S.low, dt), -3, HIP - 3), ln = tip.to(air && S.from !== S.i ? dir * 9 : S.low > 0 ? dir * 8 * Math.abs(side) : 0, dt);
    if (paint) S.seen = pointerFrom(svg, innerWidth * .3);
    const look = S.look || (h ? { x: S.turn * .5, y: -1 } : null) || (!air && S.seen) || { x: S.turn * .7, y: .05 };
    const lx = gx.to(clamp(look.x, -1, 1), dt), ly = gy.to(clamp(look.y, -1, 1), dt);
    if ((next -= dt) < 0) { shut = .12; next = rnd(2, 5); } shut -= dt;
    const py = P + (air || h ? 0 : Math.sin(t * 2.2) * .3), rad = ln * Math.PI / 180, up = (X, Y) => [X - Math.sin(rad) * (Y + HIP), Y + py];
    for (const m of arms) {
      const sx = m.s * 10.4 * (front * .82 + .18); let hx = sx + m.s * 2.4 * front + dir * Math.abs(side) * 1.5, hy = -29.5 + py;
      if (S.sit && S.pose !== 'wave') { hx = m.s * 12; hy = -2; }                                       // hands on the edge
      if (S.pose === 'back') { hx = sx - dir * 10; hy = -31 + py; }
      if (S.pose === 'fly') { hx = sx * .4 + dir * (S.climb ? 14 : 15 * (m.s === dir ? -.9 : 1)); hy = S.climb ? -62 : m.s === dir ? -40 : -47; }
      if (h && (S.pose === 'hold')) { hx = -edge + m.s * 2.6; hy = Math.min(-26, -drop - 1); }          // holds on to the top of the letter
      if (S.pose === 'wave' && m.s > 0) { hx = sx + 9 + Math.sin(t * 11) * 4; hy = -64 + py; }
      if (S.pose === 'cheer') { hx = sx + m.s * 6; hy = -66 + py; }
      if (S.pose === 'shade' && m.s > 0) { hx = 6; hy = -61; }
      m.sx = sx; m.x.to(hx, dt); m.y.to(hy, dt);
    }
    for (const l of legs) {
      let fx = l.s * 4.5 * (front * .7 + .3), fy = 0;
      if (S.sit) { fx = l.s * 4.6; fy = 17 + Math.sin(t * 3.2 + l.s) * 2.4; }
      else if (h) { fx = l.s * 2.5 + dir * 3; fy = (drop > 32 ? -2 : -Math.min(15, drop)) + (l.s > 0 ? -3 : 0) * h + Math.sin(t * 5 + l.s) * 1.5 * h; }
      else if (air) { fx += S.from === S.i ? 0 : l.s * dir * 8 * Math.sin(S.u * Math.PI); fy = -Math.sin(Math.min(1, S.u + .0) * Math.PI) * 7 - (S.fall > 0 ? 5 : 0); }
      l.x.to(fx, dt); l.y.to(fy, dt);
    }
    if (!paint) return;

    const py0 = press[S.i].x;
    svg.style.transform = `translate3d(${f((x - 40) * k)}px,${f((y - 80 + (air ? 0 : py0)) * k)}px,0)`;
    letters.forEach((el, i) => { el.style.transform = Math.abs(press[i].x) < .02 && Math.abs(press[i].v) < .1 ? '' : `translateY(${f(press[i].x * k)}px)`; });
    // the arm and leg on the far side go behind the trunk
    const o = side > .25 ? 1 : side < -.25 ? -1 : 0;
    if (o !== order) { order = o; const far = o > 0 ? 0 : 1, near = 1 - far; body.append(legs[far].g); if (o) body.append(arms[far].g); body.append(legs[near].g, trunk); if (!o) body.append(arms[far].g); body.append(head, arms[near].g); arms[far].g.style.filter = legs[far].g.style.filter = o ? 'brightness(.82)' : ''; arms[near].g.style.filter = legs[near].g.style.filter = ''; }
    T(trunk, `translate(0 ${f(py)}) rotate(${f(ln)} 0 ${-HIP})`); T(wide, `scale(${f(.66 + .34 * front)} 1)`);
    T(chest, `translate(${f(side * 5)} -45) scale(${f(Math.max(.3, front))} 1)`); core.style.opacity = f(.72 + .28 * Math.sin(t * 2.4)); tag.style.opacity = front > .6 ? 1 : 0;
    const [hx, hy] = up(0, -54.5), face = clamp(side * .75 + lx * .45, -1, 1);
    T(head, `translate(${f(hx + side * 1.2)} ${f(hy)}) rotate(${f(ln * .3 + lx * ly * 5)})`);
    T(visor, `translate(${f(face * 3.6)} ${f(ly * 2.3)}) scale(${f(1 - Math.abs(face) * .26)} 1)`); T(eyes, `translate(${f(lx * .9)} ${f(ly * .7)})`);
    // the ear on the near side slides towards the middle of the head, the other one goes out of sight
    e1.setAttribute('cx', f(-7.6 * Math.cos(face) + Math.max(0, face) * 3)); e1.style.opacity = face < -.35 ? 0 : 1;
    e2.setAttribute('cx', f(7.6 * Math.cos(face) + Math.min(0, face) * 3)); e2.style.opacity = face > .35 ? 0 : 1;
    eyes.classList.toggle('glad', S.glad > 0); eyes.classList.toggle('shut', shut > 0);
    for (const m of arms) {
      const [sx, sy] = up(m.sx * .92, -48.5), raised = m.y.x - py < -40, [ex, ey, r] = reach(m, sx, sy, m.x.x, m.y.x, ARM, S.sit && !raised ? -m.s : Math.abs(side) > .4 ? dir : raised ? -m.s : m.s, [3.3, 2.6, 2]);
      T(m.end, `translate(${f(ex)} ${f(ey)}) rotate(${f(r)}) scale(1 ${m.s})`);
    }
    for (const l of legs) {
      const [ax, ay] = reach(l, l.s * 3.7 * (front * .7 + .3), -HIP + py, l.x.x, l.y.x - 3.4, BONE, Math.abs(side) > .3 ? dir : l.s * .55, [3.9, 3, 2.3]);
      T(l.end, `translate(${f(ax)} ${f(ay + 3.4)}) scale(${Math.abs(side) < .3 ? .72 * l.s : dir} 1) rotate(${air || h || S.sit ? 16 : 0})`);
    }
  });
}

/* =====================================================================  BOLT  */
const desk = $('#desk'), plant = desk && $('.d-plant', desk);
if (plant) {
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'bolt'); g.setAttribute('transform', 'translate(1036 226) scale(.99)');
  const LINE = 'stroke="var(--deep)" stroke-width="1.500" stroke-linejoin="round"', SIDE = '#234a50', FRONT = '#4a858b';
  const hand = s => `<g class="arm ${s}"><path class="hose" fill="none" stroke="var(--deep)" stroke-width="6.400"/><path class="hose" fill="none" stroke="#b9cccd" stroke-width="4"/><path class="hose" fill="none" stroke="var(--deep)" stroke-width="4.400" stroke-dasharray=".9 2.300"/>
    <g class="claw"><rect x="-3.600" y="-3" width="7.200" height="4.200" rx="1.200" fill="var(--gold)" ${LINE}/><path d="M-2.600-3.400Q-7.200-6.200-4.400-11.400M2.600-3.400Q7.200-6.200 4.400-11.400" fill="none" stroke="var(--deep)" stroke-width="4.600" stroke-linecap="round"/><path d="M-2.600-3.400Q-7.200-6.200-4.400-11.400M2.600-3.400Q7.200-6.200 4.400-11.400" fill="none" stroke="var(--orange)" stroke-width="2.200" stroke-linecap="round"/></g></g>`;
  const box = (x, y, w, h, d) => `<path d="M${x + w} ${y}l${d}-${d * .7}v${h}l-${d} ${d * .7}z" fill="${SIDE}" ${LINE}/><path d="M${x} ${y}l${d}-${d * .7}h${w}l-${d} ${d * .7}z" fill="#86b3b6" ${LINE}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${FRONT}" ${LINE}/>`;
  const lamp = x => `<g transform="translate(${x} -61.500)"><circle r="5.600" fill="var(--deep)"/><circle class="glow" r="4.200" fill="#ffd98a"/><circle class="iris" r="1.900" fill="var(--deep)"/><path class="smile" d="M-3 1.300Q0-3.200 3 1.300" fill="none" stroke="var(--deep)" stroke-width="1.900" stroke-linecap="round"/><path class="lid" d="M-4.600 0a4.600 4.600 0 0 1 9.200 0z" fill="${SIDE}"/></g>`;
  g.innerHTML = `<ellipse cx="2" cy="0" rx="25" ry="2" fill="#102b2f" opacity=".18"/>
    ${[-14, 3].map((x, i) => `<g class="foot f${i}"><rect x="${x + 2}" y="-15" width="8" height="9" fill="#b9cccd" ${LINE}/><path d="M${x + 2}-12h8M${x + 2}-9.400h8" stroke="var(--deep)" stroke-width=".9"/><path d="M${x - 1.500} 0v-5q0-2.500 2.500-2.500h8.500q3.500 0 3.500 3.500v4z" fill="var(--rust)" ${LINE}/></g>`).join('')}
    <g class="body">${hand('l')}
      ${box(-17, -44, 34, 30, 6)}
      <rect x="-13" y="-40.500" width="26" height="17" rx="1.500" fill="#f4f6f3" ${LINE}/>
      <g transform="translate(-5.500 -31)"><path d="M-5.500 3a6 6 0 0 1 11 0" fill="none" stroke="var(--steel)" stroke-width="1.300"/><path d="M3.400-2.300A6 6 0 0 1 5.500 3" fill="none" stroke="var(--rust)" stroke-width="1.900"/><path class="needle" d="M0 3.500V-2.300" stroke="var(--deep)" stroke-width="1.300" stroke-linecap="round"/><circle cy="3.500" r="1.300" fill="var(--deep)"/></g>
      <circle class="b0" cx="5" cy="-36" r="1.900" fill="var(--rust)"/><circle class="b1" cx="10" cy="-36" r="1.900" fill="var(--gold)"/><path d="M3.500-31h8M3.500-28.500h8M3.500-26h8" stroke="var(--deep)" stroke-width="1.200" stroke-linecap="round"/>
      ${[[-14.5, -17.5], [14.5, -17.5], [-9, -17.5], [9, -17.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="var(--deep)"/>`).join('')}
      <g class="head"><rect x="-4" y="-49" width="8" height="5.500" fill="#b9cccd" ${LINE}/>
        <path d="M2-73.500V-76.500" stroke="var(--deep)" stroke-width="1.800"/><circle class="bulb" cx="2" cy="-78.500" r="2.700" fill="var(--orange)" ${LINE}/>
        <path d="M19.500-64h4v7h-4z" fill="var(--gold)" ${LINE}/>${box(-14.5, -70, 29, 21.5, 5)}<path d="M-14.500-64.500h-3.500v7h3.500z" fill="var(--gold)" ${LINE}/>
        ${lamp(-6.500)}${lamp(6.500)}<rect x="-7.500" y="-54.200" width="15" height="3.800" rx="1" fill="#f4f6f3" stroke="var(--deep)" stroke-width="1.100"/><path d="M-4.500-54v3.400M-1.500-54v3.400M1.500-54v3.400M4.500-54v3.400" stroke="var(--deep)" stroke-width="1"/></g>
      ${hand('r')}</g><rect class="touch" x="-32" y="-86" width="66" height="88" fill="transparent"/>`;
  plant.parentNode.after(g);
  const q = s => $(s, g), body = q('.body'), head = q('.head'), needle = q('.needle'), bulb = q('.bulb'), feet = [q('.f0'), q('.f1')], irises = [...g.querySelectorAll('.iris')], hit = q('.touch');
  const arms = [[-1, '.l'], [1, '.r']].map(([s, c]) => ({ s, hose: [...g.querySelectorAll(`.arm${c} .hose`)], claw: q(`.arm${c} .claw`), x: spring(130, 13, s * 25), y: spring(130, 13, -20) }));
  const gx = spring(110, 18), gy = spring(110, 18), nod = spring(120, 9), rock = spring(120, 11), dial = spring(60, 6, -40);
  let S = null, t = 0, hello = 0, next = 3, shut = 0, met = 0;
  const greet = s => { hello = Math.max(hello, s); };
  hit.addEventListener('pointerenter', () => { met = 1; greet(.6); }); hit.addEventListener('pointerleave', () => { met = 0; greet(.6); });
  hit.addEventListener('pointerdown', () => { greet(2.6); nod.v += 160; });
  let first = 1.2;
  animate(desk, (dt, paint) => {
    t += dt; if (first > 0 && (first -= dt) <= 0) greet(2.4); // says hello once when the desk first comes into view
    if (met) hello = Math.max(hello, .3); hello = Math.max(0, hello - dt);
    const on = hello > 0;
    if (paint) S = pointerFrom(g, innerWidth * .3);
    const lx = gx.to(on ? 0 : S ? S.x : Math.sin(t * .6) * .7, dt), ly = gy.to(on ? 0 : S ? S.y : 0, dt);
    const nd = nod.to(on ? Math.sin(t * 6) * 4 : lx * 3, dt), rk = rock.to(on ? Math.sin(t * 6) * 2.600 : 0, dt), dl = dial.to(on ? 48 : -40 + Math.sin(t * 1.300) * 14, dt);
    if ((next -= dt) < 0) { shut = .13; next = rnd(2.2, 5.5); } shut -= dt;
    for (const a of arms) { const w = on && a.s > 0; a.x.to(w ? 34 + Math.sin(t * 11) * 5.500 : a.s * 25 + (a.s > 0 ? 2 : 0), dt); a.y.to(w ? -60 : -20 + Math.sin(t * 1.800 + a.s) * .5, dt); }
    if (!paint) return;
    T(body, `rotate(${f(rk)} 0 0)`); T(head, `translate(${f(lx * 1.200)} 0) rotate(${f(nd)} 0 -46)`); T(needle, `rotate(${f(dl)} 0 3.500)`);
    feet.forEach((e, i) => T(e, `translate(0 ${f(Math.min(0, (i ? -1 : 1) * rk * .7))})`));
    irises.forEach(e => T(e, `translate(${f(lx * 1.900)} ${f(ly * 1.700)})`));
    bulb.style.fill = on ? (Math.sin(t * 14) > 0 ? '#fff0c9' : 'var(--orange)') : Math.sin(t * 2) > .92 ? '#fff0c9' : 'var(--orange)';
    g.classList.toggle('glad', on); g.classList.toggle('shut', shut > 0 && !on);
    for (const a of arms) {
      const sx = a.s > 0 ? 21 : -17, sy = -39, x = a.x.x, y = a.y.x, high = clamp((-y - 20) / 42, 0, 1), cx = sx + a.s * (9 + high * 6), cy = sy + (1 - high) * 1 + high * 7;
      const p = `M${sx} ${sy}Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}`; a.hose.forEach(h => h.setAttribute('d', p));
      T(a.claw, `translate(${f(x)} ${f(y)}) rotate(${f(Math.atan2(y - cy, x - cx) * 180 / Math.PI + 90)})`);
    }
  });
}
})();
