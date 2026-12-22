/* Our own robots. On the cover, one at a time (see HERO):
   Pivot: an inverted pendulum on one wheel. It leans because it accelerates, the wheel turns exactly as far as it rolls,
   and the letters of the title hop over its head.
   Android: silver and teal with a glowing visor. It walks along "mechanical", using the letters as stepping stones, and waves.
   On the bench shelf, Unit: a screen head with two square eyes on a jointed neck, two arms, two legs. It walks, waves and pulls faces.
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
const HERO = 'pivot'; // the robot on the cover: 'android' (walks on the letters) or 'pivot' (the first one, on one wheel)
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

/* =====================================================================  ANDROID  */
const line = HERO === 'android' && stage && [...stage.querySelectorAll('.s-row')].find(r => /^mechanical/.test(r.textContent));
if (line) {
  const letters = [...line.children].slice(0, 9); // m to a: it walks on them like stepping stones
  line.classList.add('dodge');
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-60 -115 120 140'); svg.setAttribute('class', 'android off'); svg.setAttribute('aria-hidden', 'true');
  const INK = '#1d3b41', EDGE = `stroke="${INK}" stroke-width=".9" stroke-linejoin="round"`, GLOW = '#7ff6e6';
  const grad = (id, stops, more = '') => `<linearGradient id="an-${id}" ${more}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const armG = s => `<g class="arm ${s}"><path class="lo" fill="url(#an-silver)" ${EDGE}/><path class="up" fill="url(#an-silver)" ${EDGE}/><circle class="jt" r="1.9" fill="${INK}"/>
    <g class="hand"><path d="M-1.900-.500h3.800l.500 2.200h-4.800z" fill="var(--teal)"/><path class="rest" d="M-2.100 1.700h4.200q.900 2.600.100 5.200-.900 2-2.400 1.700-1.800-.400-2-3.200z" fill="url(#an-silver)" ${EDGE}/>
    <g class="open"><path d="M-2.200 5.200-3 9.400M-.700 5.600-.900 10.600M.900 5.600 1.200 10.400M2.300 5 3.300 8.800M2.200 3.200 5 5.200" stroke="${INK}" stroke-width="2.300" stroke-linecap="round"/><path d="M-2.500 1.700h5l.400 4.500h-5.800z" fill="#e3ecee" ${EDGE}/><path d="M-2.200 5.200-3 9.400M-.700 5.600-.900 10.600M.900 5.600 1.200 10.400M2.300 5 3.300 8.800M2.200 3.200 5 5.200" stroke="#e3ecee" stroke-width="1.100" stroke-linecap="round"/></g></g>
    <circle class="cap" r="4.300" fill="url(#an-teal)" ${EDGE}/></g>`;
  const legG = s => `<g class="leg ${s}"><path class="up" fill="url(#an-silver)" ${EDGE}/><path class="lo" fill="url(#an-silver)" ${EDGE}/><path class="stripe" stroke="var(--teal)" stroke-width="1.500" stroke-linecap="round"/><ellipse class="jt" rx="2.700" ry="3" fill="url(#an-teal)" ${EDGE}/>
    <path class="foot" d="M-3-1.500Q-3.600 2.200-3.300 4H8Q8 1.400 4.600.400 2.400-.300 2-2.500Z" fill="${INK}"/></g>`;
  const HEAD = 'M0-14.600C4.400-14.600 6-11.600 5.900-7.600 5.800-4 4.500-1.300 2.600.200 1.500 1-1.500 1-2.600.200-4.500-1.300-5.800-4-5.900-7.600-6-11.600-4.400-14.600 0-14.600Z';
  svg.innerHTML = `<defs>${grad('silver', [[0, '#fff'], [.42, '#dfe8ea'], [1, '#8fa5ab']])}${grad('chest', [[0, '#f6fafa'], [.5, '#dbe5e7'], [1, '#93a9af']], 'x2="1" y2=".55"')}${grad('teal', [[0, '#5fa3a7'], [1, '#1f5259']], 'x2=".6" y2="1"')}${grad('glass', [[0, '#0c1f24'], [1, '#1f4b52']], 'x2="0" y2="1"')}
      <radialGradient id="an-halo"><stop offset="0" stop-color="${GLOW}" stop-opacity=".75"/><stop offset="1" stop-color="${GLOW}" stop-opacity="0"/></radialGradient><clipPath id="an-skull"><path d="${HEAD}"/></clipPath></defs>
    <g class="body">${legG('l')}${legG('r')}${armG('l')}${armG('r')}
    <g class="trunk"><g class="wide">
      <path d="M-5.300-14H5.300L5.700-6H-5.700Z" fill="${INK}"/><path d="M-4.700-11.400H4.700M-4.900-8.800H4.900" stroke="var(--teal)" stroke-width="1"/>
      <path d="M-6.500-7.400H6.500Q7-3 5 .800 2.600 2.800 0 2.800T-5 .800Q-7-3-6.500-7.400Z" fill="url(#an-silver)" ${EDGE}/><path d="M-3.600-7.200 0-1 3.600-7.200Z" fill="url(#an-teal)"/>
      <path d="M-4.200-37.200Q-10-36.600-10.400-31.500-10.300-22-5.900-13.200H5.900Q10.300-22 10.400-31.500 10-36.600 4.200-37.200Z" fill="url(#an-chest)" ${EDGE}/>
      <path d="M-10.300-29.500Q-9.800-21-5.900-13.200H-3.200Q-6.900-21-7.200-29.500ZM10.300-29.500Q9.800-21 5.900-13.200H3.200Q6.900-21 7.200-29.500Z" fill="url(#an-teal)"/>
      <path d="M-4.200-37.200Q0-33 4.200-37.200" fill="${INK}"/></g>
      <g class="core"><path d="M0-31.500V-19" stroke="${GLOW}" stroke-width="4" stroke-linecap="round" opacity=".3"/><path d="M0-31V-19.500" stroke="#1f5259" stroke-width="2.200" stroke-linecap="round"/><path class="pulse" d="M0-30.700V-19.800" stroke="${GLOW}" stroke-width="1.100" stroke-linecap="round"/></g></g>
    <g class="head"><path d="M-2.100-2V5H2.100V-2Z" fill="${INK}"/><path d="${HEAD}" fill="url(#an-chest)" ${EDGE}/>
      <g clip-path="url(#an-skull)"><path class="crest" d="M0-15V-9.500" stroke="url(#an-teal)" stroke-width="2.600"/><circle class="ear" cy="-6.800" r="2.300" fill="url(#an-teal)" ${EDGE}/>
        <g class="visor"><path d="M-7-10.300Q0-11.700 7-10.300V-6.300Q3.500-5 0-5T-7-6.300Z" fill="url(#an-glass)"/><path class="beam" d="M-3.600-7.900Q0-8.600 3.600-7.900" fill="none" stroke="${GLOW}" stroke-width="1.700" stroke-linecap="round"/></g></g>
      <ellipse class="halo" cy="-8" rx="9" ry="5" fill="url(#an-halo)"/></g>
    </g><rect class="touch" x="-16" y="-104" width="32" height="106" fill="transparent"/>`;
  line.appendChild(svg);
  const q = s => $(s, svg), body = q('.body'), trunk = q('.trunk'), wide = q('.wide'), core = q('.core'), pulse = q('.pulse'), head = q('.head'), visor = q('.visor'), beam = q('.beam'), halo = q('.halo'), ear = q('.ear'), crest = q('.crest');
  const part = s => Object.fromEntries([['g', ''], ['up', ' .up'], ['lo', ' .lo'], ['jt', ' .jt'], ['cap', ' .cap'], ['stripe', ' .stripe'], ['end', ' .hand,' + s + ' .foot']].map(([k, c]) => [k, q(s + c)]));
  const arms = [[-1, '.arm.l'], [1, '.arm.r']].map(([s, c]) => ({ s, ...part(c), a: spring(90, 17, s * 6), b: spring(90, 15, s * 3) }));
  const legs = [[-1, '.leg.l'], [1, '.leg.r']].map(([s, c]) => ({ s, ...part(c), at: 0 }));
  // a tapered limb between two joints
  const limb = (x1, y1, x2, y2, a, b) => { const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d; return `M${f(x1 - uy * a)} ${f(y1 + ux * a)}A${a} ${a} 0 0 1 ${f(x1 + uy * a)} ${f(y1 - ux * a)}L${f(x2 + uy * b)} ${f(y2 - ux * b)}A${b} ${b} 0 0 1 ${f(x2 - uy * b)} ${f(y2 + ux * b)}Z`; };
  const HIP = 49, BONE = 23.2, NECK = 38; // hip height, one leg bone, neck above the hip

  // where each letter is and how high its top sits, in robot units, measured from the real glyphs
  let k = 1, spots = [];
  const pen = document.createElement('canvas').getContext('2d');
  function measure() {
    k = svg.clientWidth / 120 || 1; const cs = getComputedStyle(line); pen.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    spots = letters.map(el => {
      const c = el.textContent, m = pen.measureText(c), top = pen.measureText(c === 'h' ? 'n' : c).actualBoundingBoxAscent, h = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; // on the h it steps on the arch, not on the stem
      return { x: (el.offsetLeft + el.offsetWidth / 2 + (c === 'h' ? m.width * .08 : 0)) / k, y: (el.offsetTop + (el.offsetHeight - h) / 2 + m.fontBoundingBoxAscent - top) / k };
    });
  }
  measure(); addEventListener('resize', () => requestAnimationFrame(measure)); document.fonts?.ready.then(measure);
  const along = z => { const i = clamp(Math.floor(z), 0, letters.length - 2), u = z - i; return spots[i].x + (spots[i + 1].x - spots[i].x) * u; };

  const press = letters.map(() => spring(240, 15));
  const S = { i: 0, z: 0, step: null, fall: 1, turn: 0, look: null, pose: '', bow: 0, crouch: 0 };
  const turn = spring(60, 15), gx = spring(90, 18), gy = spring(90, 18), hip = spring(420, 38, HIP), lean = spring(90, 17), glow = spring(60, 14);
  let t = 0, next = 3, shut = 0, lead = 0;
  // one foot after the other: the first and last step are half steps, so it starts and stops smoothly
  function* walk(to) {
    const from = S.i, n = Math.abs(to - from), d = Math.sign(to - from); S.look = null; S.pose = 'walk'; S.turn = d; yield .45;
    for (let j = 1; j <= n + 1; j++) {
      const l = legs[lead ^= 1], b = from + d * Math.min(j, n);
      S.step = { l, a: l.at, b, z: S.z, d: d * (j === 1 || j > n ? .5 : 1), e: j === 1 ? 1 : j > n ? 2 : 0, u: 0, d0: j === 1 || j > n ? .62 : .56 };
      yield () => S.step.u >= 1;
      l.at = b; S.step = null; press[b].v += 42;
    }
    S.i = to; S.z = to; S.pose = ''; yield .15; S.turn = 0; yield .7;
  }
  function* wave() { S.turn = 0; S.look = { x: .1, y: .1 }; S.pose = 'wave'; yield 2.5; S.pose = ''; S.look = null; yield .6; }
  function* brain() {
    yield () => S.fall <= 0; yield .9; S.crouch = 0; yield .8; yield* wave(); yield .8;
    for (;;) {
      yield* walk(4); S.look = { x: .7, y: -.7 }; yield 1.4; S.look = { x: -.6, y: .8 }; yield 1.3; S.look = null; yield 1.6;
      yield* walk(8); yield .4; yield* wave(); yield 3.5;
      yield* walk(3); S.look = { x: -.2, y: 1 }; yield 1.5; S.look = null; yield 1.6;
      yield* walk(0); yield .4; yield* wave(); yield 3.5;
    }
  }
  const mind = runner(brain);
  function* poked() { S.turn = 0; S.look = { x: 0, y: .6 }; S.bow = 1; yield .7; S.bow = 0; yield .3; yield* wave(); }
  q('.touch').addEventListener('pointerdown', () => { if (!S.step && S.fall <= 0 && !S.crouch) mind.swap(poked()); });

  let ready = 0, order = null;
  animate(stage, (dt, paint) => {
    if (stage.classList.contains('pre') || document.documentElement.classList.contains('intro-on')) return;
    if ((ready += dt) < 1.5) return;
    if (svg.classList.contains('off')) { measure(); svg.classList.remove('off'); }
    t += dt; mind.step(dt);
    if (S.fall > 0 && (S.fall -= dt / .6) <= 0) { S.fall = 0; S.crouch = 1; press[0].v += 130; }
    const st = S.step;
    if (st) { st.u = Math.min(1, st.u + dt / st.d0); const u = st.u; S.z = st.z + st.d * (st.e === 1 ? u * u : st.e === 2 ? 1 - (1 - u) ** 2 : u); }
    press.forEach((p, i) => p.to(legs.some(l => l.at === i && l !== st?.l) && !S.fall ? 1.3 : 0, dt));
    const yaw = turn.to(S.turn, dt) * 1.2, side = Math.sin(yaw), front = Math.cos(yaw), dir = side < 0 ? -1 : 1, as = Math.abs(side);
    const X = along(S.z), Y = spots[S.i].y, drop = S.fall ** 2 * 120;
    // feet: the standing foot stays on its letter, the other one swings over
    let low = S.crouch ? HIP - 13 : S.pose === 'walk' ? HIP - 2 : HIP;
    for (const l of legs) {
      const off = l.s * (4.4 * (front * .85 + .15)); let x = spots[l.at].x, y = spots[l.at].y + press[l.at].x, r = 0;
      if (st?.l === l) {
        const u = st.u, a = spots[st.a], b = spots[st.b], e = smooth(u);
        x = a.x + (b.x - a.x) * e; y = a.y + (b.y - a.y) * e - Math.sin(u * Math.PI) * 6.5; r = u < .5 ? 34 * Math.sin(u * 2 * Math.PI / 2) * (1 - u) : -16 * Math.sin((u - .5) * Math.PI) * (1 - u) * 2;
      } else if (st) { const back = clamp((X - x) * dir / 24, 0, 1); r = 30 * back * back; }                 // the heel comes up as the body moves past it
      const rad = r * Math.PI / 180, tx = 7, ax = tx - (tx * Math.cos(rad) - 4 * Math.sin(rad)) , ay = -(4 * Math.cos(rad) + tx * Math.sin(rad)); // the ankle turns about the toe when the heel lifts
      l.fx = x - X + off + dir * as * (r > 0 ? ax : 0); l.fy = y - Y + (r > 0 ? ay : -4); l.r = r;
      const dx = l.fx - off * .8; low = Math.min(low, -l.fy + Math.sqrt(Math.max(400, (BONE * 2 - .3) ** 2 - dx * dx)));
    }
    if (S.fall) low = HIP;
    const H = hip.to(low + (st ? 0 : Math.sin(t * 1.7) * .25), dt), ln = lean.to(S.bow ? 0 : st ? dir * 4 : S.crouch ? 5 : 0, dt), bow = S.bow;
    if (paint) S.seen = pointerFrom(svg, innerWidth * .3);
    const look = S.look || (!st && S.seen) || { x: 0, y: .05 };
    const lx = gx.to(clamp(look.x, -1, 1), dt), ly = gy.to(clamp(S.crouch ? 1 : look.y, -1, 1), dt), gl = glow.to(S.pose === 'wave' ? 1 : 0, dt);
    if ((next -= dt) < 0) { shut = .14; next = rnd(2.5, 6); } shut -= dt;
    const swing = (legs[0].fx - legs[1].fx) / 42; // the arms swing against the legs
    for (const m of arms) {
      let a = m.s * (7 * front + 1) + as * m.s * swing * 30, b = a - m.s * 5 * front + dir * as * (st ? 24 : 10);
      if (S.fall || S.crouch) { a = m.s * (S.fall ? 48 : 34); b = m.s * (S.fall ? 30 : 12); }
      if (S.pose === 'wave' && m.s > 0) { a = 56; b = 172 + Math.sin(t * 7.5) * 15; }
      if (bow && m.s > 0) { a = 28; b = -62; }
      m.a.to(a, dt); m.b.to(b, dt);
    }
    if (!paint) return;

    svg.style.transform = `translate3d(${f((X - 60) * k)}px,${f((Y - 115 - drop) * k)}px,0)`;
    letters.forEach((el, i) => { el.style.transform = Math.abs(press[i].x) < .02 && Math.abs(press[i].v) < .1 ? '' : `translateY(${f(press[i].x * k)}px)`; });
    // the arm and leg on the far side go behind the trunk
    const o = side > .25 ? 1 : side < -.25 ? -1 : 0;
    if (o !== order) { order = o; const far = o > 0 ? 0 : 1, near = 1 - far; if (o) body.append(arms[far].g); body.append(legs[far].g, legs[near].g, trunk, head); if (!o) body.append(arms[far].g); body.append(arms[near].g); arms[far].g.style.filter = legs[far].g.style.filter = o ? 'brightness(.8)' : ''; arms[near].g.style.filter = legs[near].g.style.filter = ''; }
    const rad = ln * Math.PI / 180, up = (x, y) => [x - Math.sin(rad) * y, -H + y * Math.cos(rad)];
    T(trunk, `translate(0 ${f(-H)}) rotate(${f(ln)})`); T(wide, `scale(${f(.6 + .4 * front)} 1)`);
    T(core, `translate(${f(side * 5.4)} 0) scale(${f(Math.max(.4, front))} 1)`); core.style.opacity = f(1 - as * .35); pulse.style.opacity = f(.75 + .25 * Math.sin(t * 2));
    const [hx, hy] = up(side * 1.3, -NECK - 1), fc = clamp(side * .8 + lx * .4, -1, 1);
    T(head, `translate(${f(hx)} ${f(hy + (bow ? 1 : 0))}) rotate(${f(ln * .3 + lx * ly * 3)})`);
    T(visor, `translate(${f(fc * 3.4)} ${f(ly * 1.3)})`); T(crest, `translate(${f(fc * 2)} 0)`);
    T(beam, `translate(${f(lx * .8 - fc * .4)} 0) scale(${f(1 - Math.abs(fc) * .25)} ${shut > 0 ? .25 : 1})`); beam.style.strokeWidth = f(1.7 + gl * .5);
    T(halo, `translate(${f(fc * 2.6)} ${f(ly * 1.3)})`); halo.style.opacity = f(shut > 0 ? .2 : .55 + gl * .4 + .08 * Math.sin(t * 2));
    ear.setAttribute('cx', f(-side * 2.6 - fc * .6)); ear.style.opacity = as > .55 ? 1 : 0;
    for (const m of arms) {
      const [sx, sy] = up(m.s * 11.2 * (front * .85 + .05), -32.8), a = m.a.x * Math.PI / 180, b = m.b.x * Math.PI / 180, ex = sx + Math.sin(a) * 15.5, ey = sy + Math.cos(a) * 15.5, wx = ex + Math.sin(b) * 13.5, wy = ey + Math.cos(b) * 13.5;
      m.up.setAttribute('d', limb(sx, sy, ex, ey, 3, 2.3)); m.lo.setAttribute('d', limb(ex, ey, wx, wy, 2.4, 1.7)); T(m.jt, `translate(${f(ex)} ${f(ey)})`); T(m.cap, `translate(${f(sx)} ${f(sy)})`);
      T(m.end, `translate(${f(wx)} ${f(wy)}) rotate(${f(-m.b.x)}) scale(${m.s > 0 ? -1 : 1} 1)`);
      m.g.classList.toggle('up', m.b.x * m.s > 120);
    }
    for (const l of legs) {
      const x1 = l.s * 3.7 * (front * .85 + .15), y1 = -H + 1; let x2 = l.fx, y2 = l.fy, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
      const m = BONE * 2 - .05; if (d > m) { x2 = x1 + dx * m / d; y2 = y1 + dy * m / d; dx = x2 - x1; dy = y2 - y1; d = m; }
      const h = Math.sqrt(Math.max(0, BONE * BONE - d * d / 4)) * (as > .3 ? dir : l.s * .6), ex = x1 + dx / 2 + dy / d * h, ey = y1 + dy / 2 - dx / d * h;
      l.up.setAttribute('d', limb(x1, y1, ex, ey, 4.2, 2.9)); l.lo.setAttribute('d', limb(ex, ey, x2, y2, 3, 1.8)); T(l.jt, `translate(${f(ex)} ${f(ey)})`);
      const w = as > .3 ? 0 : l.s * 1.9; l.stripe.setAttribute('d', `M${f(x1 + (ex - x1) * .3 + w)} ${f(y1 + (ey - y1) * .3)}L${f(x1 + (ex - x1) * .72 + w * .8)} ${f(y1 + (ey - y1) * .72)}`);
      T(l.end, `translate(${f(x2)} ${f(y2)}) scale(${as < .3 ? .62 * l.s : dir} 1) rotate(${f(S.fall ? 30 : l.r)})`);
    }
  });
}

/* =====================================================================  UNIT  */
const desk = $('#desk'), plant = desk && $('.d-plant', desk);
if (plant) {
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'unit');
  const INK = '#13282c', GLOW = '#7ff6e6', AMBER = '#ffb35c', DARK = 'url(#un-dk)', DEEP = 'url(#un-dp)', SILVER = 'url(#un-sv)', TEAL = 'url(#un-tl)', FAR = '#7f949a', E = `stroke="${INK}" stroke-width=".7" stroke-linejoin="round"`;
  const grad = (id, stops, more = 'x2=".7" y2="1"') => `<linearGradient id="un-${id}" ${more}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const lit = (d, w = 1.3) => `<path d="${d}" stroke="${GLOW}" stroke-width="${w}" stroke-linecap="round"/>`, shine = d => `<path d="${d}" stroke="#fff" stroke-width=".7" stroke-linecap="round"/>`;
  const pelvis = `<path d="M-4.500-46H6V-36H-4.500Z" fill="${INK}"/><path d="M-4.500-42H6M-4.500-39.800H6" stroke="#8ea3a9" stroke-width=".9"/><path d="M-10-37.500H11Q12.500-37.500 12-35.500L9-28.500Q8-26.500 5.500-26.500H-5.500Q-7-26.500-8-28.500L-11-35.500Q-11.500-37.500-10-37.500Z" fill="${SILVER}" ${E}/>`;
  // near/far = shoulders, k = arm length; `hip` stays still while `chest` leans
  const BODY = { near: [-16, -57], far: [18, -57], k: 1.12, hip: pelvis, chest: `<path d="M-7-64-6-65.700H8L9-64Z" fill="${DARK}" ${E}/><path d="M-16-64H18Q22.500-64 22-59.500L15.500-46Q14.500-43.500 12-43.500H-10Q-12.500-43.500-13.500-46L-20-59.500Q-20.500-64-16-64Z" fill="${SILVER}" ${E}/><path d="M-14.700-49L-13.500-46Q-12.500-43.500-10-43.500H12Q14.500-43.500 15.500-46L17-49Q1-46.500-14.700-49Z" fill="${TEAL}" ${E}/><path d="M-6-60H9L7-51H-4Z" fill="#0c191c" ${E}/>${lit('M-2.500-57H5.500M-1.800-54H2')}<circle class="lamp" cx="13" cy="-58.500" r="1.400" fill="${AMBER}"/>${shine('M-13-62.600H15')}` };
  const bone = (w, far) => `<path class="bone" stroke="${INK}" stroke-width="${w + 1.5}"/><path class="bone" stroke="${far ? FAR : '#c3d0d3'}" stroke-width="${w}"/>${far ? '' : '<path class="bone" stroke="#f2f6f7" stroke-width="1.200" transform="translate(-1 -.400)"/>'}`;
  const joint = (c, r, far) => `<g class="${c}"><circle r="${r}" fill="${far ? '#1b4a50' : TEAL}" ${E}/><circle r="${r * .62}" stroke="${far ? '#3b757a' : '#8cc4c5'}" stroke-width=".4"/><circle r="${r * .34}" fill="${INK}"/></g>`;
  const legG = (c, far) => `<g class="leg ${c}"><g class="up">${bone(6, far)}</g><g class="lo">${bone(5, far)}</g><g class="foot"><path d="M-7 6.500V3.500Q-6-1 0-1 8-1 12.500 4V6.500Z" fill="${far ? DEEP : DARK}" ${E}/>${far ? '' : lit('M3 3H9', 1.2)}</g>${joint('knee', 4.2, far)}${joint('heel', 3.1, far)}${far ? '' : joint('hipj', 3.6)}</g>`;
  const armG = (c, far) => `<g class="arm ${c}"><g class="up">${bone(4.4, far)}</g><g class="lo">${bone(3.8, far)}</g><g class="hand"><path d="M-2.200-2.200H1.500V2.200H-2.200Z" fill="${far ? DEEP : DARK}" ${E}/><path class="grip" d="M.700-2.200L4.300-4.700 8.600-2.900 7.900-1.400 4.700-2.500 2.900 0 4.700 2.500 7.900 1.400 8.600 2.900 4.300 4.700.700 2.200Z" fill="${far ? DEEP : DARK}" ${E}/></g>${joint('sh', 3.6, far)}${joint('el', 2.8, far)}</g>`;
  g.innerHTML = `<defs>${grad('dk', [[0, '#5a6d72'], [.5, '#34474c'], [1, '#1b2b2f']])}${grad('dp', [[0, '#2b3d42'], [1, '#101f22']])}${grad('sv', [[0, '#f2f6f7'], [.5, '#c3d0d3'], [1, '#7f949a']], 'x2=".8" y2="1"')}${grad('tl', [[0, '#4f9095'], [1, '#1b4a50']])}</defs>
    <ellipse class="shade" cx="2" rx="25" ry="1.800" fill="#102b2f" opacity=".2"/>
    <g class="all" fill="none">${legG('far', 1)}<g class="torso">${armG('far', 1)}<g class="neck" stroke-linecap="round">${Array(4).fill(`<g><path stroke="${INK}" stroke-width="3.300"/><path stroke="#51686e" stroke-width="1.900"/></g>`).join('')}</g></g><g class="hip">${BODY.hip}</g><g class="torso">${BODY.chest}
      <g class="head"><path d="M-6-50.500-4.500-47.800H6.500L8-50.500Z" fill="${DARK}" ${E}/><path d="M-21-78H23Q28-78 28-73V-55Q28-50 23-50H-21Q-26-50-26-55V-73Q-26-78-21-78Z" fill="${SILVER}"/><path d="M-26-60V-55Q-26-50-21-50H23Q28-50 28-55V-60Q1-54-26-60Z" fill="${TEAL}" opacity=".9"/><path d="M-21-78H23Q28-78 28-73V-55Q28-50 23-50H-21Q-26-50-26-55V-73Q-26-78-21-78Z" ${E}/>${shine('M-22-76.300H20')}
        <rect x="-21.500" y="-74" width="45" height="18" rx="5" fill="#0c191c"/><path d="M-19.500-66V-69Q-19.500-72.300-16-72.300H-11" stroke="#4d666b" stroke-width=".6" stroke-linecap="round"/>${[0, 1].map(() => `<g class="eye" fill="${GLOW}" stroke="${GLOW}" stroke-linejoin="round"><path stroke-width="6.400" opacity=".25"/><path stroke-width="3.200"/></g>`).join('')}</g></g>
      ${legG('near')}<g class="torso">${armG('near')}</g></g><rect class="touch" x="-30" y="-104" width="60" height="105" fill="transparent"/>`;
  plant.parentNode.after(g);
  const q = s => $(s, g), all = q('.all'), torso = [...g.querySelectorAll('.torso')], head = q('.head'), neck = [...g.querySelectorAll('.neck g')], shade = q('.shade'), lamp = q('.lamp'), hit = q('.touch');
  const FLOOR = 226, Z = 78 / 103, HIP = 31.5, BONE = 16;
  const limb = (el, d) => el.querySelectorAll('.bone').forEach(p => p.setAttribute('d', d));
  // two bones from (x, y) to (tx, ty): returns the joint between them; `s` picks the side it bends to
  const bend = (x, y, tx, ty, a, b, s = 1) => { const dx = tx - x, dy = ty - y, d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + .1, a + b - .01), w = Math.atan2(dy, dx) - s * Math.acos((a * a + d * d - b * b) / (2 * a * d)); return [x + a * Math.cos(w), y + a * Math.sin(w)]; };
  const eyes = [...g.querySelectorAll('.eye')].map((e, i) => ({ x: i ? 13 : -7, p: e.querySelectorAll('path'), open: spring(520, 38, 1), size: spring(190, 18, 1), l: spring(260, 24), r: spring(260, 24) }));
  const legs = [['near', -3, -8], ['far', 4, 10]].map(([c, hx, rest]) => { const l = q('.leg.' + c), h = s => $(s, l); return { hx, rest, p: rest, y: 0, r: 0, up: h('.up'), lo: h('.lo'), foot: h('.foot'), knee: h('.knee'), heel: h('.heel') }; });
  const arms = [['near', -38, 14], ['far', 36, -6]].map(([c, a, b]) => { const m = q('.arm.' + c), h = s => $(s, m); return { near: c === 'near', at: BODY[c], a: spring(110, 15, a), b: spring(110, 13, b), up: h('.up'), lo: h('.lo'), hand: h('.hand'), grip: h('.grip'), sh: h('.sh'), el: h('.el') }; });

  // a mood is how each eye is drawn: open 0..1, size, and how far the lid slopes down at its left and right corner
  const MOODS = {
    calm: [[1, 1, 0, 0], [1, 1, 0, 0]], side: [[.62, 1, .05, .3], [.62, 1, .3, 0]], curious: [[.5, 1, 0, 0], [1, 1.24, 0, 0]], focus: [[.85, 1, 0, .55], [.85, 1, .55, 0]], wow: [[1, 1.16, 0, 0], [1, 1.16, 0, 0]],
  };
  // along the shelf in shelf units; the feet and the body move on one line (p) so a planted foot never slides
  const S = { x: 1052, dir: 1, p: 0, step: null, look: null, mood: 'calm', glad: 0, wave: 0, up: 0, tilt: 0, lift: 0, duck: 0, lean: 0 };
  const turn = spring(120, 19, 1), hipY = spring(420, 38, HIP), lean = spring(110, 15), gx = spring(170, 22), gy = spring(170, 22), tilt = spring(100, 11), rise = spring(130, 12), glad = spring(180, 19), squash = spring(260, 15);
  let t = 0, seen = null, y = 0, vy = 0, next = 2, shut = 0, over = 0, first = 0;

  function* face(d) { if (S.dir === d) return; S.look = null; S.dir = d; yield .42; }
  function* stride(l, land, adv, time) { S.step = { l, a: l.p, b: land, p: S.p, adv, u: 0, time }; yield () => S.step.u >= 1; S.step = null; squash.v += .35; }
  function* stand() { for (const l of legs) if (Math.abs(l.p - S.p - l.rest) > .6) yield* stride(l, S.p + l.rest, 0, .26); }
  function* walk(to) {
    if (Math.abs(to - S.x) < 4) return;
    yield* face(Math.sign(to - S.x)); S.look = S.mood === 'calm' ? { x: S.dir, y: .15 } : S.look;
    const from = S.p, dist = Math.abs(to - S.x) / Z, n = Math.max(2, Math.round(dist / 13)), at = i => from + dist * i / n;
    for (let i = 1; i <= n; i++) {
      const l = legs[first ^= 1], last = i > n - 2;
      yield* stride(l, last ? from + dist + l.rest : at(i) + 9, dist / n, .46);
    }
    yield* stand(); S.look = null; yield .25;
  }
  const calm = () => { S.mood = 'calm'; S.glad = S.wave = S.up = S.tilt = S.lift = S.duck = S.lean = 0; S.look = null; };
  const hop = v => { if (!y) { vy = v; squash.v -= 1; } };
  function* hello() { yield () => !S.step; calm(); yield* stand(); S.look = { x: 0, y: 0 }; S.mood = 'wow'; S.lift = 2; yield .35; S.mood = 'calm'; S.glad = S.wave = 1; S.tilt = -5; yield 1.9; yield () => !over; calm(); yield .8; }
  function* cheer() { yield () => !S.step; calm(); yield* stand(); S.look = { x: 0, y: -.2 }; S.duck = 5; yield .16; S.duck = 0; S.glad = S.up = 1; hop(88); yield .1; yield () => !y; yield .12; hop(70); yield .1; yield () => !y; S.up = 0; yield .5; S.glad = 0; S.mood = 'side'; S.look = { x: .9 * S.dir, y: .2 }; yield 1.2; calm(); yield () => !over; }
  function* brain() {
    for (;;) {
      yield rnd(2.5, 4); S.look = { x: .1, y: -1 }; S.mood = 'curious'; S.lift = 3; S.tilt = -7; yield 1.7; calm(); yield .8;      // checks the time
      yield* walk(1092); S.mood = 'side'; S.look = { x: 1, y: .1 }; yield 1.5; S.mood = 'calm'; S.look = { x: -.7, y: .1 }; yield .6; S.mood = 'side'; yield 1.3; calm(); yield rnd(1.5, 2.5); // side eye at the plant, then at you
      yield* walk(1004); S.mood = 'focus'; S.look = { x: -.8, y: .7 }; S.lean = 7; S.duck = 3; yield 2; S.lean = S.duck = 0; S.mood = 'curious'; S.tilt = 7; yield 1.2; calm(); yield .5; // reads the books
      yield* walk(1052); S.look = { x: 0, y: 0 }; S.glad = S.wave = 1; S.tilt = -4; yield 2; calm(); yield rnd(3, 5);
    }
  }
  const mind = runner(brain); mind.swap((function* () { yield 1.2; yield* hello(); })()); // waves once when the desk first comes into view
  hit.addEventListener('pointerenter', () => { over = 1; mind.swap(hello()); }); hit.addEventListener('pointerleave', () => { over = 0; });
  hit.addEventListener('pointerdown', () => { mind.swap(cheer()); });
  hit.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') over = 0; });

  animate(desk, (dt, paint) => {
    t += dt; mind.step(dt);
    const st = S.step;
    if (st) {
      const was = S.p; st.u = Math.min(1, st.u + dt / st.time); S.p = st.p + st.adv * st.u; S.x += (S.p - was) * Z * S.dir;
      const u = st.u, e = smooth(u); st.l.p = st.a + (st.b - st.a) * e; st.l.y = Math.sin(u * Math.PI) * (st.adv ? 7 : 3.5); st.l.r = (u < .55 ? 30 * Math.sin(u / .55 * Math.PI) : -15 * Math.sin((u - .55) / .45 * Math.PI)) * (st.adv ? 1 : .3); if (u === 1) st.l.y = st.l.r = 0;
    }
    if (vy || y) { vy -= 620 * dt; y += vy * dt; if (y <= 0) { y = 0; squash.v += Math.min(2.4, -vy * .03); vy = 0; } }
    // the hips sink as far as the longer step needs
    let low = HIP - S.duck; const air = y > 0;
    for (const l of legs) {
      const back = !st || st.l === l ? 0 : clamp((S.p - l.p - 5) / 15, 0, 1), r = air ? 20 : l.r + back * back * 26, a = r * Math.PI / 180, o = r > 0 ? 8 : 0;
      l.a = r; l.ax = l.p - S.p + (o - (o * Math.cos(a) - 6.5 * Math.sin(a))) * (r > 0); l.ay = -l.y - (r > 0 ? 6.5 * Math.cos(a) + o * Math.sin(a) : 6.5);
      const dx = l.ax - l.hx; low = Math.min(low, -l.ay + Math.sqrt(Math.max(200, (BONE * 2 - .4) ** 2 - dx * dx)));
    }
    const H = air ? HIP : hipY.to(low, dt), tn = turn.to(S.dir, dt), ln = lean.to(S.lean + (st?.adv ? 3 : 0), dt), sq = squash.to(0, dt), gd = clamp(glad.to(S.glad, dt), 0, 1);
    if (paint) seen = pointerFrom(g, innerWidth * .28);
    const L = S.look || (!st && seen) || { x: Math.sin(t * .5) * .3, y: 0 }, lx = gx.to(L.x * S.dir, dt), ly = gy.to(L.y, dt); // the gaze is on the page, the head is mirrored with the body
    const tl = tilt.to(-4 + S.tilt + lx * 2.5 + (S.wave ? Math.sin(t * 5.5) * 2.5 : 0), dt), rs = rise.to(S.lift - ly * 1.5 + (st ? Math.sin(st.u * Math.PI) * 1.2 : Math.sin(t * 2) * .35), dt);
    if ((next -= dt) < 0) { shut = .12; next = Math.random() < .25 ? .3 : rnd(1.8, 4.5); } shut -= dt;
    const mood = MOODS[S.mood];
    eyes.forEach((e, i) => { const [open, size, l, r] = mood[i]; e.open.to(shut > 0 && gd < .5 ? 0 : open, dt); e.size.to(size, dt); e.l.to(l, dt); e.r.to(r, dt); });
    const swing = clamp((legs[0].p - legs[1].p) / 26, -1, 1); // the arms swing against the legs
    for (const m of arms) {
      let a = m.near ? -38 : 36, b = m.near ? 14 : -6;
      if (st?.adv) { const w = m.near ? -swing : swing; a = w * 46 + (m.near ? -8 : 8); b = a + 22 + Math.max(0, w) * 34; }
      if (S.wave && !m.near) { a = 92; b = 148 + Math.sin(t * 11) * 20; }
      if (S.up || air) { a = m.near ? -96 : 96; b = (m.near ? -146 : 146) + Math.sin(t * 16) * 8; }
      if (S.lean) { a = m.near ? -46 : 52; b = m.near ? -18 : 70; }
      m.a.to(a, dt); m.b.to(b + Math.sin(t * 2 + m.near) * .8, dt);
    }
    if (!paint) return;

    const flip = (tn < 0 ? -1 : 1) * Math.max(.14, Math.min(1, Math.abs(tn)));
    T(g, `translate(${f(S.x)} ${FLOOR}) scale(${f(Z)})`); T(shade, `scale(${f((1 - y / 40) * (st?.adv ? 1.15 : 1))} 1)`);
    T(all, `translate(0 ${f(-y)}) scale(${f(flip * (1 + sq * .4))} ${f(1 - sq * .6)})`);
    for (const l of legs) {
      const [kx, ky] = bend(l.hx, -H, l.ax, l.ay, BONE, BONE);
      limb(l.up, `M${l.hx} ${f(-H)}L${f(kx)} ${f(ky)}`); limb(l.lo, `M${f(kx)} ${f(ky)}L${f(l.ax)} ${f(l.ay)}`);
      T(l.knee, `translate(${f(kx)} ${f(ky)})`); T(l.heel, `translate(${f(l.ax)} ${f(l.ay)})`); T(l.foot, `translate(${f(l.ax)} ${f(l.ay)}) rotate(${f(l.a)})`);
    }
    T(q('.hipj'), `translate(${legs[0].hx} ${f(-H)})`); T(q('.hip'), `translate(0 ${f(HIP - H)})`);
    torso.forEach(o => T(o, `translate(0 ${f(HIP - H)}) rotate(${f(ln)} 1 -34)`));
    for (const m of arms) {
      const [x, y0] = m.at, A = m.a.x * Math.PI / 180, B = m.b.x * Math.PI / 180, ex = x + Math.sin(A) * 12 * BODY.k, ey = y0 + Math.cos(A) * 12 * BODY.k, hx = ex + Math.sin(B) * 11 * BODY.k, hy = ey + Math.cos(B) * 11 * BODY.k;
      limb(m.up, `M${x} ${y0}L${f(ex)} ${f(ey)}`); limb(m.lo, `M${f(ex)} ${f(ey)}L${f(hx)} ${f(hy)}`); T(m.sh, `translate(${x} ${y0})`); T(m.el, `translate(${f(ex)} ${f(ey)})`);
      T(m.hand, `translate(${f(hx)} ${f(hy)}) rotate(${f(90 - m.b.x)})`); T(m.grip, `scale(1 ${f(S.wave && !m.near ? .85 + Math.sin(t * 11) * .2 : 1)})`);
    }
    // the neck is a soft bellows: its rings follow a curve from the chest to the head, however the head leans
    const ang = (tl - ln * .7) * Math.PI / 180, nx = 1 + lx * 2.2, ny = -74.8 - rs, px = nx - Math.sin(ang) * 3.8, py = ny + Math.cos(ang) * 3.8;
    neck.forEach((n, i) => {
      const u = i / 3, v = 1 - u, x = v * v * v + 3 * v * v * u + 3 * v * u * u * px + u ** 3 * px, yy = v * v * v * -66.5 + 3 * v * v * u * -69 + 3 * v * u * u * (py + 1) + u ** 3 * py, w = 5.4 - u * 1.2, a = ang * smooth(u), dx = Math.cos(a) * w, dy = Math.sin(a) * w, d = `M${f(x - dx)} ${f(yy - dy)}L${f(x + dx)} ${f(yy + dy)}`;
      for (const p of n.children) p.setAttribute('d', d);
    });
    T(head, `translate(${f(nx)} ${f(ny)}) rotate(${f(tl - ln * .7)}) translate(-1 51)`); lamp.style.opacity = f(.7 + .3 * Math.sin(t * 3));
    for (const e of eyes) {
      const w = (3.9 + gd * .7) * e.size.x, h = 3 * e.size.x, o = clamp(e.open.x, 0, 1.1) * (1 - gd), cx = e.x + clamp(lx, -1, 1) * (lx > 0 ? 3.4 : 6.5), cy = -65 + ly * 2.2, b = cy + h - (1 - clamp(e.open.x, 0, 1)) * h * .6, top = 2 * h * o;
      const tl = b - top * (1 - e.l.x * .8), tr = b - top * (1 - e.r.x * .8), arch = gd * 8;
      const d = `M${f(cx - w)} ${f(tl)}Q${f(cx)} ${f((tl + tr) / 2 - arch)} ${f(cx + w)} ${f(tr)}L${f(cx + w)} ${f(b)}Q${f(cx)} ${f(b - arch * .98)} ${f(cx - w)} ${f(b)}Z`;
      e.p.forEach(p => p.setAttribute('d', d));
    }
  });
}
})();
