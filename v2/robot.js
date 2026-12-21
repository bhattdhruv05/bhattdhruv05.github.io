/* Two small original robots.
   Pivot (cover): an inverted pendulum on one wheel. It leans because it accelerates, the wheel turns exactly as far
   as it rolls, and the letters of the title hop over its head.
   Tock (bench shelf): walks on two legs with planted feet and checks the clock above it.
   Each has a "brain": a generator that yields until-conditions, so its routine reads top to bottom. */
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
const stage = $('#stage'), block = stage && $('.s-year', stage)?.parentElement;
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

/* =====================================================================  TOCK  */
const desk = $('#desk'), plant = desk && $('.d-plant', desk);
if (plant) {
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'tock');
  const shell = '#fbfcfc';
  const leg = (s, c) => `<g class="leg ${s}"><path class="bone" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path class="foot" d="M-4 0Q-4-3.6 0-3.6Q5.4-3.6 6 0Z" fill="${c === 'var(--deep)' ? 'var(--rust)' : '#7d3513'}"/></g>`;
  g.innerHTML = `${leg('far', 'var(--steel)')}<g class="trunk">
      <g class="key"><path d="M0 0v-4M-3.6-6.4a2 2 0 1 0 3.6 1.4 2 2 0 1 0 3.6-1.4" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round"/></g>
      <rect x="-14" y="-26" width="28" height="25" rx="8" fill="${shell}" stroke="var(--deep)" stroke-width="2"/>
      <path class="belt" d="M-13-6.4H13" stroke="var(--orange)" stroke-width="2.6"/>
      <g class="lens">${eye(6.6, '#c3d3d3', 'var(--teal)')}</g></g>
    ${leg('near', 'var(--deep)')}<rect class="touch" x="-17" y="-44" width="34" height="44" fill="transparent"/>`;
  plant.parentNode.after(g);
  const q = s => $(s, g), trunk = q('.trunk'), lens = q('.lens'), key = q('.key');
  const legs = [['.far', 0], ['.near', .5]].map(([s, off]) => ({ off, hip: s === '.far' ? -4 : 4, bone: q(`${s} .bone`), foot: q(`${s} .foot`) }));
  const look = face(g);
  const FLOOR = 226, A = 964, Z = 1088, HIP = 13, STEP = 13, K = 1.2, CYCLE = K * STEP / .6; // a foot is on the floor for 60% of the cycle
  const S = { x: 1030, v: 0, goal: 1030, y: 0, vy: 0, air: false, turn: 1, ph: 0, wind: 0, gaze: null, mood: {}, tap: 0, tilt: 0 };
  const turn = spring(90, 17, 1), amp = spring(120, 20), tilt = spring(110, 11), squash = spring(420, 18), crouch = spring(160, 16);
  let t = 0;
  const at = () => Math.abs(S.goal - S.x) < .5;
  const go = x => { S.goal = x; S.gaze = null; S.mood = {}; S.tilt = 0; return at; };
  const hop = v => { if (!S.air) { S.vy = -v; S.air = true; } };
  function* brain() {
    for (;;) {
      yield go(Z);                                                      // under the clock: what time is it?
      S.turn = .25; yield .35; S.gaze = { x: 0, y: -1 }; S.tilt = -9; yield 1.5;
      S.tap = 1; yield 1.3; S.tap = 0;                                  // taps a foot, waiting
      S.gaze = { x: 0, y: .1 }; S.tilt = 0; S.mood = { lid: .45 }; yield .9; // gives you a look
      yield go(rnd(1040, 1056)); S.turn = 0; S.gaze = null; yield 1.2;
      yield go(rnd(A, 978)); S.turn = -.7;                              // reads the book spines
      S.gaze = { x: -.6, y: -.6 }; S.tilt = 10; yield 1; S.gaze = { x: .5, y: .3 }; S.tilt = -8; yield 1; S.tilt = 0;
      S.turn = 0; S.mood = { glad: .8 }; S.gaze = { x: 0, y: 0 }; hop(75); yield 1;
    }
  }
  const mind = runner(brain);
  function* poked() { S.goal = S.x; S.tap = S.tilt = 0; S.turn = 0; S.gaze = { x: 0, y: 0 }; S.mood = { glad: 1 }; hop(105); yield () => !S.air; yield .12; hop(70); yield () => !S.air; yield .9; S.mood = {}; }
  q('.touch').addEventListener('pointerdown', () => { if (!S.air) mind.swap(poked()); });

  animate(desk, (dt, paint) => {
    t += dt; mind.step(dt);
    const d = S.goal - S.x, want = S.air ? 0 : Math.sign(d) * Math.min(21, Math.abs(d) * 4 + 3) * (Math.abs(d) < .4 ? 0 : 1);
    S.v += (want - S.v) * Math.min(1, dt * 9);
    S.x += S.v * dt; S.ph = (S.ph + Math.abs(S.v) * dt / CYCLE) % 1; S.wind += (Math.abs(S.v) * 6 + 14) * dt;
    if (S.air) { S.vy += 420 * dt; S.y += S.vy * dt; if (S.y >= 0) { squash.v += S.vy * .03; S.y = 0; S.vy = 0; S.air = false; } }
    if (Math.abs(S.v) > 3) S.turn = Math.sign(S.v);
    const tn = turn.to(S.turn, dt), am = clamp(amp.to(Math.abs(S.v) > 2 ? 1 : 0, dt), 0, 1), tl = tilt.to(S.tilt + S.v * .17, dt), sq = squash.to(0, dt), cr = crouch.to(S.air ? -1.5 : 0, dt);
    if (paint) S.seen = pointerFrom(g, innerWidth * .3);
    const look2 = S.gaze || (am < .5 && S.seen) || { x: S.turn * .7, y: .1 };
    look.step(dt, look2.x, look2.y, S.mood);
    if (!paint) return;

    T(g, `translate(${f(S.x)} ${f(FLOOR + S.y)}) scale(${K})`);
    const dir = tn < 0 ? -1 : 1, bend = Math.max(.15, Math.abs(tn));
    // the body rises over each planted foot and dips as the weight changes legs
    const lift = am * (Math.cos(S.ph * Math.PI * 4) * -1.1 - .3) + Math.sin(t * 2.4) * .3 * (1 - am) + sq * 9 + cr;
    const hy = -HIP - 1 + lift, roll = am * Math.sin(S.ph * Math.PI * 2) * 2.4;
    T(trunk, `translate(0 ${f(hy)}) rotate(${f(tl + roll)}) scale(${f(1 + sq * .7)} ${f(1 - sq)})`);
    T(lens, `translate(${f(Math.sin(tn * .95) * 8.4)} ${f(-15 + look.gy.x * 1.8)}) scale(${f(.55 + .45 * Math.cos(tn * .95))} 1)`);
    T(key, `translate(${f(-tn * 5)} -26) scale(${f(Math.cos(S.wind * .12))} 1)`);
    for (const l of legs) {
      const p = (S.ph + l.off) % 1;
      let fx, fy = 0, toe = 0;
      if (p < .6) fx = STEP / 2 - STEP * p / .6;
      else { const s = (p - .6) / .4; fx = -STEP / 2 + STEP * smooth(s); fy = -Math.sin(s * Math.PI) * 5; toe = Math.sin(s * Math.PI * 2) * 16; }
      const spread = l.hip * Math.max(.35, 1 - Math.abs(tn) * .65, .85 * (1 - am));
      fx = spread + fx * dir * am * bend; fy *= am; toe *= am * dir;
      if (S.air) { fy += 2.5; toe += 18 * dir; }
      if (S.tap && l.off) toe = -Math.max(0, Math.sin(t * 15)) * 20 * dir;
      // two-bone leg: the knee bends the way the robot faces
      const hx = spread * .8, ay = fy - 3, dx = fx - hx, dy = ay - hy, len = 6.5, dist = Math.min(len * 2 - .05, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, len * len - dist * dist / 4)) * dir * bend, n = Math.hypot(dx, dy) || 1;
      l.bone.setAttribute('d', `M${f(hx)} ${f(hy)}L${f(hx + dx / 2 + dy / n * h)} ${f(hy + dy / 2 - dx / n * h)}L${f(fx)} ${f(ay)}`);
      T(l.foot, `translate(${f(fx)} ${f(fy)}) scale(${dir} 1) rotate(${f(toe * dir)} -4 0)`);
    }
  });
}
})();
