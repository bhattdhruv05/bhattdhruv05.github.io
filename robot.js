/* Our own robots.
   On the cover, Roller: an inverted pendulum on one wheel. It leans because it accelerates, the wheel turns exactly as far
   as it rolls, and the letters of the title hop over its head.
   On the bench shelf, Unit: a screen head with two square eyes, two arms, two legs. It walks, waves and pulls faces.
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

// the metal both robots are made of
const paints = id => '<defs>' + [['dk', 'x2=".7" y2="1"', '#5a6d72', '#34474c', '#1b2b2f'], ['dp', 'x2=".7" y2="1"', '#2b3d42', '#101f22'], ['sv', 'x2=".8" y2="1"', '#f2f6f7', '#c3d0d3', '#7f949a'], ['tl', 'x2=".7" y2="1"', '#4f9095', '#1b4a50'], ['or', 'x2=".6" y2="1"', '#ff9a4a', '#ec7420', '#b34d0c']]
  .map(([n, more, ...c]) => `<linearGradient id="${id}-${n}" ${more}>${c.map((v, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${v}"/>`).join('')}</linearGradient>`).join('') + '</defs>';
// one lit eye on a screen: centre, half width, half height, open 0..1, lid slope left and right, glad 0..1 (bends it into a happy arc)
function eyeShape(x, y, w, h, open, l, r, glad) {
  const o = clamp(open, 0, 1.1) * (1 - glad), b = y + h - (1 - clamp(open, 0, 1)) * h * .6, top = 2 * h * o, tl = b - top * (1 - l * .8), tr = b - top * (1 - r * .8), arch = glad * 8;
  return `M${f(x - w)} ${f(tl)}Q${f(x)} ${f((tl + tr) / 2 - arch)} ${f(x + w)} ${f(tr)}L${f(x + w)} ${f(b)}Q${f(x)} ${f(b - arch * .98)} ${f(x - w)} ${f(b)}Z`;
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

/* =====================================================================  ROLLER  */
const stage = $('#stage'), block = stage && $('.s-year', stage)?.parentElement;
if (block) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-50 -104 100 104'); svg.setAttribute('class', 'roller off'); svg.setAttribute('aria-hidden', 'true');
  const R = 17, INK = '#13282c', GLOW = '#7ff6e6', DARK = 'url(#ro-dk)', DEEP = 'url(#ro-dp)', SILVER = 'url(#ro-sv)', TEAL = 'url(#ro-tl)', ORANGE = 'url(#ro-or)', E = `stroke="${INK}" stroke-width=".9" stroke-linejoin="round"`;
  const tube = (d, w, c, shine) => `<path class="bone" d="${d}" stroke="${INK}" stroke-width="${w + 2}"/><path class="bone" d="${d}" stroke="${c}" stroke-width="${w}"/>${shine ? `<path class="bone" d="${d}" stroke="#f2f6f7" stroke-width="1" transform="translate(-1 -.600)"/>` : ''}`;
  const joint = (c, r, far) => `<g class="${c}"><circle r="${r}" fill="${far ? '#1b4a50' : TEAL}" ${E}/><circle r="${r * .35}" fill="${INK}"/></g>`;
  const armG = (c, far) => `<g class="arm ${c}" fill="none" stroke-linecap="round"><g class="limb">${tube('', far ? 4 : 4.6, far ? '#7f949a' : '#c3d0d3', !far)}</g>${far ? '' : joint('sh', 4.2)}${joint('el', far ? 2.8 : 3.1, far)}
    <g class="hand" stroke-linecap="butt"><path d="M-2.600-2.600H1.700V2.600H-2.600Z" fill="${far ? DEEP : DARK}" ${E}/><path class="grip" d="M.900-2.600L5.100-5.500 10.200-3.400 9.400-1.700 5.500-3 3.400 0 5.500 3 9.400 1.700 10.200 3.400 5.100 5.500.900 2.600Z" fill="${far ? DEEP : DARK}" ${E}/></g></g>`;
  svg.innerHTML = `${paints('ro')}<clipPath id="ro-screen"><rect x="-14.500" y="-85.500" width="29" height="11.500" rx="5.700"/></clipPath><ellipse class="shade" rx="15" ry="1.800" fill="#102b2f" opacity=".15"/>
    <g class="all"><g class="lean">${armG('far', 1)}<g fill="none">${tube('M4-17V-41', 4, '#5a6d72')}</g></g>
    <g class="wheel"><circle r="${R}" fill="${DEEP}" ${E}/>${[...Array(18)].map((_, i) => `<path d="M0-${R}v1.700" stroke="#7f949a" stroke-width="1" transform="rotate(${i * 20})"/>`).join('')}<circle r="12.200" fill="${SILVER}" ${E}/><circle r="9.500" fill="#21363b" ${E}/>
      ${[0, 60, 120, 180, 240, 300].map(a => `<path d="M-1.500 0L-1-10.200H1L1.500 0Z" fill="${SILVER}" stroke="${INK}" stroke-width=".5" transform="rotate(${a})"/>`).join('')}</g>
    <g class="lean"><path d="M-17.500-27A20 20 0 0 1 17.500-27L14.800-25.500A17.600 17.600 0 0 0-14.800-25.500Z" fill="${TEAL}" ${E}/><g fill="none" stroke-linecap="round">${tube('M-1-17L-2-40', 4.6, '#c3d0d3', 1)}</g><g transform="translate(-1 -17)">${joint('hub', 4)}</g>
      <path d="M-7-42H7V-37.500H-7Z" fill="${DEEP}" ${E}/><path class="neck" stroke="${INK}" stroke-width="7"/>
      <path d="M-9-65H9Q15-65 15-59L13-47Q12-41 6-41H-6Q-12-41-13-47L-15-59Q-15-65-9-65Z" fill="${SILVER}" ${E}/><path d="M-13.400-49.500L-13-47Q-12-41-6-41H6Q12-41 13-47L13.400-49.500Q0-46-13.400-49.500Z" fill="${TEAL}" ${E}/>
      <g class="dial"><rect x="-6" y="-4" width="12" height="7.500" rx="2" fill="#0c191c" ${E}/><path class="trace" stroke="${GLOW}" stroke-width="1.100" fill="none" stroke-linejoin="round"/></g>
      <g class="head">${['a', 'b'].map(c => `<g class="ear ${c}"><rect x="-3" y="-84.500" width="6" height="11" rx="1.800" fill="${ORANGE}" ${E}/><path d="M.500-82V-76" stroke="#8a330b" stroke-width=".9" stroke-linecap="round"/></g>`).join('')}
        <path class="wire" fill="none" stroke="${INK}" stroke-width="1.700"/><path d="M-3.200-88.500Q-3.200-91.500 0-91.500T3.200-88.500Z" fill="${DARK}" ${E}/><g class="bulb"><circle r="2.500" fill="${ORANGE}" ${E}/><circle cx="-.800" cy="-.800" r=".7" fill="#ffd9b0"/></g>
        <path d="M-9-89H9Q19-89 19-79T9-69H-9Q-19-69-19-79T-9-89Z" fill="${SILVER}" ${E}/><path d="M-18-75.500Q-15.500-69-9-69H9Q15.500-69 18-75.500Q0-71.500-18-75.500Z" fill="${TEAL}" ${E}/>
        <g class="visor"><rect x="-14.500" y="-85.500" width="29" height="11.500" rx="5.700" fill="#0c191c"/><g clip-path="url(#ro-screen)">${[0, 1].map(() => `<g class="eye" fill="${GLOW}" stroke="${GLOW}" stroke-linejoin="round"><path stroke-width="5.800" opacity=".25"/><path stroke-width="3"/></g>`).join('')}</g></g></g>
      ${armG('near')}</g><rect class="touch" x="-26" y="-102" width="52" height="102" fill="transparent"/></g>`;
  block.appendChild(svg);
  const q = s => $(s, svg), all = q('.all'), wheel = q('.wheel'), leans = [...svg.querySelectorAll('.lean')], head = q('.head'), neck = q('.neck'), dial = q('.dial'), trace = q('.trace'), visor = q('.visor'), wire = q('.wire'), bulb = q('.bulb'), shade = q('.shade'), ears = [q('.ear.a'), q('.ear.b')];
  const eyes = [...svg.querySelectorAll('.eye')].map(e => [...e.children]), open = spring(520, 38, 1), size = spring(190, 18, 1), glad = spring(180, 19), gx = spring(150, 21), gy = spring(150, 21);
  // angles are measured from straight down, positive to the right; a = upper arm, b = lower arm
  const arms = [['near', -11, -58, -58, -45], ['far', 9, -58, 56, 125]].map(([c, x, y, a, b]) => { const h = s => q(`.arm.${c} ${s}`); return { near: c === 'near', x, y, a: spring(110, 14, a), b: spring(110, 12, b), bones: svg.querySelectorAll(`.arm.${c} .bone`), sh: h('.sh'), el: h('.el'), hand: h('.hand'), grip: h('.grip') }; });
  let next = 2, shut = 0;

  // the track is measured in cover units: the block is 100 wide
  const LEN = 100, VMAX = 25;
  const S = { x: 22, hips: 0, v: 0, goal: 22, y: -70, vy: 0, air: true, roll: 0, turn: 1, pose: 0, gaze: null, mood: {}, spin: 0, flail: 0, boss: 0 };
  const lean = spring(130, 13), nod = spring(110, 10), squash = spring(420, 17), bob = spring(260, 11), whip = spring(170, 6), turn = spring(60, 14, 1);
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
  let lastW = innerWidth; measure(); addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; requestAnimationFrame(measure); }); document.fonts?.ready.then(measure);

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
    S.mood = { lid: .55 }; S.gaze = { x: side * .95, y: .1 }; S.turn = -side * .3; S.hips = 1; yield 1.5; S.mood = {}; S.hips = 0; // side eye at the edge
  }
  function* greet() {                             // turns to the visitor and waves
    S.turn = 0; S.gaze = { x: 0, y: .1 }; yield .45; S.mood = { glad: 1 };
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
  function* poked() { S.pose = S.flail = S.wave = S.hips = 0; S.goal = clamp(S.x + S.v * .3, 4, LEN - 4); S.mood = { glad: 1 }; S.spin = 1; hop(88); yield .95; S.turn = 0; S.wave = 1; yield 1.3; S.wave = 0; S.mood = {}; yield .3; }
  q('.touch').addEventListener('pointerdown', () => { if (!S.air) mind.swap(poked()); });
  // resting the mouse just above the block calls the robot over
  function* called() { S.pose = S.flail = S.wave = S.hips = 0; S.mood = {}; yield () => !S.boss; S.goal = S.x; S.mood = { glad: 1 }; yield 1; S.mood = {}; }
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
    const tn = turn.to(S.turn, dt), roll = clamp(Math.abs(S.v) / 14, 0, 1);
    if (S.spin > 0) S.spin = Math.max(0, S.spin - dt / .62);
    const p = S.gaze ? null : (paint ? S.seen = Math.abs(S.v) < 12 ? pointerFrom(svg, innerWidth * .3) : null : S.seen);
    const g = S.gaze || p || { x: S.turn * .75, y: .1 };
    gx.to(clamp(g.x, -1, 1), dt); gy.to(clamp(g.y, -1, 1), dt);
    if ((next -= dt) < 0) { shut = .12; next = Math.random() < .2 ? .28 : rnd(1.8, 4.6); } shut -= dt;
    const gd = clamp(glad.to(S.mood.glad || 0, dt), 0, 1), lid = S.mood.lid || 0;
    open.to(shut > 0 && gd < .5 ? 0 : 1 - Math.max(0, lid), dt); size.to(lid < 0 ? 1.22 : 1, dt);
    for (const m of arms) {                        // the arms balance it, wave, or rest on the hips
      const k = m.near ? -1 : 1; let a = m.near ? -58 : 56, b = m.near ? -45 : 125 - roll * 45;
      a += k * roll * 20; b -= m.near ? roll * 15 : 0;
      if (S.hips) { a = k * 52; b = m.near ? 50 : 8; }
      if (S.wave) { a = m.near ? -58 : 95; b = m.near ? 12 : 160 + Math.sin(t * 11) * 22; }
      if (S.air) { a = k * 98; b = k * 140; }
      if (S.flail) { a = k * 88 + Math.sin(t * 24) * 30; b = k * 95 + Math.sin(t * 24 + 1) * 40; }
      m.a.to(a - L * .5, dt); m.b.to(b - L * .5 + Math.sin(t * 2 + k) * 2, dt);
    }
    // letters get out of the way early: clear everything from the wheel to the leaning head, led by the speed
    const reachX = deg => S.x + Math.sin(deg * Math.PI / 180) * 72 * scale, xs = [S.x + S.v * .17, S.x, reachX(L), reachX(S.pose)], lo = Math.min(...xs) - 47 * scale, hi = Math.max(...xs) + 47 * scale;
    if (wall > 0) shove.to(Math.max(0, hi + 1 - dodge[wall].x), dt);
    dodge.forEach((o, i) => { const k = wall > 0 && i >= wall ? 0 : 1 - smooth(Math.max(lo - o.x, o.x - hi) / (17 * scale)); const h = lifts[i], want = k * (92 * scale - 3.2 - S.y * scale * 1.2); h.k = want < h.x - 1 ? 130 : 330; h.to(want, dt); }); // quick up, slower back down
    if (!paint) return;

    svg.style.transform = `translate3d(${f(S.x * unit)}px,${f(S.y * scale * unit)}px,0)`;
    // a full spin is drawn as the front of the robot sliding round its body, not as a flat mirror
    const sp = S.spin > 0 ? smooth(1 - S.spin) * Math.PI * 2 : 0, yaw = tn * .26 + sp, side = Math.sin(yaw), front = Math.cos(yaw), seen = front > .06 ? '' : 'hidden', slim = f(Math.max(.05, front));
    T(shade, `translate(0 ${f(-S.y)}) scale(${f(clamp(1 + S.y / 60, .4, 1))} 1)`);
    T(all, `scale(${f(1 + sq * .55)} ${f(1 - sq)})`);
    T(wheel, `translate(0 ${-R}) rotate(${f(S.roll)})`);
    for (const l of leans) T(l, `rotate(${f(L)} 0 ${-R})`);
    const up = clamp(B, -2.5, 3), tilt = N + gx.x * gy.x * 4;
    T(head, `translate(${f(side * 1.5)} ${f(-up)}) rotate(${f(tilt)} 0 -70)`); neck.setAttribute('d', `M0-62L${f(side * 1.5)} ${f(-72 - up)}`);
    T(visor, `translate(${f(side * 13)} 0) scale(${slim} 1)`); visor.style.visibility = seen;
    ears.forEach((e, i) => T(e, `translate(${f((i ? 1 : -1) * front * 20.5 - side * 1.5)} 0)`));
    const tip = W * .3; wire.setAttribute('d', `M0-90Q0-95 ${f(tip)} ${f(-99.3 + Math.abs(tip) * .1)}`); T(bulb, `translate(${f(tip)} ${f(-99.3 + Math.abs(tip) * .1)})`);
    T(dial, `translate(${f(side * 8)} -56.500) scale(${slim} 1)`); dial.style.visibility = seen;
    const beat = Math.abs(S.v) / VMAX; // its chest screen draws the ride: calm when it stands, busy when it rolls
    trace.setAttribute('d', 'M' + [1.3, -1.5, .3, -2.2].map((v, i) => `${f(-3.6 + i * 2.5)} ${f(v * (1 - beat * .5) + Math.sin(t * 17 + i * 2.1) * beat * 1.6)}`).join('L'));
    eyes.forEach((p, i) => { const d = eyeShape((i ? 6 : -6) + gx.x * 3.4, -79.7 + gy.x * 1.3, (1 + gd * 2) * size.x, 1.5 * size.x + gd * .4, open.x, 0, 0, gd * .62); for (const e of p) e.setAttribute('d', d); });
    for (const m of arms) {
      const A = m.a.x * Math.PI / 180, C = m.b.x * Math.PI / 180, x = m.x * Math.max(.5, Math.abs(front)), ex = x + Math.sin(A) * 14.5, ey = m.y + Math.cos(A) * 14.5, hx = ex + Math.sin(C) * 13.5, hy = ey + Math.cos(C) * 13.5, d = `M${f(x)} ${m.y}L${f(ex)} ${f(ey)} ${f(hx)} ${f(hy)}`;
      for (const n of m.bones) n.setAttribute('d', d);
      if (m.sh) T(m.sh, `translate(${f(x)} ${m.y})`); T(m.el, `translate(${f(ex)} ${f(ey)})`);
      T(m.hand, `translate(${f(hx)} ${f(hy)}) rotate(${f(90 - m.b.x)})`); T(m.grip, `scale(1 ${f(S.wave && !m.near ? .85 + Math.sin(t * 11) * .2 : 1)})`);
    }
    dodge.forEach((o, i) => {
      const h = lifts[i], end = dodge[dodge.length - 1].x, dx = wall > 0 && i >= wall ? Math.max(0, shove.x) * (end - o.x) / (end - dodge[wall].x) : 0;
      o.s.style.transform = Math.abs(h.x) < .02 && Math.abs(h.v) < .05 && dx < .02 ? ''
        : `translate(${f(dx * unit)}px,${f(-h.x * unit)}px) rotate(${f(clamp(h.v * .22, -14, 14) * Math.sign(o.x - S.x || 1) + (dx ? clamp(shove.v * .25, -12, 12) : 0))}deg)`;
    });
  });
}

/* =====================================================================  UNIT  */
const desk = $('#desk'), plant = desk && $('.d-plant', desk);
if (plant) {
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'unit');
  const INK = '#13282c', GLOW = '#7ff6e6', AMBER = '#ffb35c', DARK = 'url(#un-dk)', DEEP = 'url(#un-dp)', SILVER = 'url(#un-sv)', TEAL = 'url(#un-tl)', FAR = '#7f949a', E = `stroke="${INK}" stroke-width=".7" stroke-linejoin="round"`;
  const lit = (d, w = 1.3) => `<path d="${d}" stroke="${GLOW}" stroke-width="${w}" stroke-linecap="round"/>`, shine = d => `<path d="${d}" stroke="#fff" stroke-width=".7" stroke-linecap="round"/>`;
  const pelvis = `<path d="M-4.500-46H6V-36H-4.500Z" fill="${INK}"/><path d="M-4.500-42H6M-4.500-39.800H6" stroke="#8ea3a9" stroke-width=".9"/><path d="M-10-37.500H11Q12.500-37.500 12-35.500L9-28.500Q8-26.500 5.500-26.500H-5.500Q-7-26.500-8-28.500L-11-35.500Q-11.500-37.500-10-37.500Z" fill="${SILVER}" ${E}/>`;
  // near/far = shoulders, k = arm length; `hip` stays still while `chest` leans
  const BODY = { near: [-16, -57], far: [18, -57], k: 1.12, hip: pelvis, chest: `<path d="M-7-64-6-65.700H8L9-64Z" fill="${DARK}" ${E}/><path d="M-16-64H18Q22.500-64 22-59.500L15.500-46Q14.500-43.500 12-43.500H-10Q-12.500-43.500-13.500-46L-20-59.500Q-20.500-64-16-64Z" fill="${SILVER}" ${E}/><path d="M-14.700-49L-13.500-46Q-12.500-43.500-10-43.500H12Q14.500-43.500 15.500-46L17-49Q1-46.500-14.700-49Z" fill="${TEAL}" ${E}/><path d="M-6-60H9L7-51H-4Z" fill="#0c191c" ${E}/>${lit('M-2.500-57H5.500M-1.800-54H2')}<circle class="lamp" cx="13" cy="-58.500" r="1.400" fill="${AMBER}"/>${shine('M-13-62.600H15')}` };
  const bone = (w, far) => `<path class="bone" stroke="${INK}" stroke-width="${w + 1.5}"/><path class="bone" stroke="${far ? FAR : '#c3d0d3'}" stroke-width="${w}"/>${far ? '' : '<path class="bone" stroke="#f2f6f7" stroke-width="1.200" transform="translate(-1 -.400)"/>'}`;
  const joint = (c, r, far) => `<g class="${c}"><circle r="${r}" fill="${far ? '#1b4a50' : TEAL}" ${E}/><circle r="${r * .62}" stroke="${far ? '#3b757a' : '#8cc4c5'}" stroke-width=".4"/><circle r="${r * .34}" fill="${INK}"/></g>`;
  const legG = (c, far) => `<g class="leg ${c}"><g class="up">${bone(6, far)}</g><g class="lo">${bone(5, far)}</g><g class="foot"><path d="M-7 6.500V3.500Q-6-1 0-1 8-1 12.500 4V6.500Z" fill="${far ? DEEP : DARK}" ${E}/>${far ? '' : lit('M3 3H9', 1.2)}</g>${joint('knee', 4.2, far)}${joint('heel', 3.1, far)}${far ? '' : joint('hipj', 3.6)}</g>`;
  const armG = (c, far) => `<g class="arm ${c}"><g class="up">${bone(4.4, far)}</g><g class="lo">${bone(3.8, far)}</g><g class="hand"><path d="M-2.200-2.200H1.500V2.200H-2.200Z" fill="${far ? DEEP : DARK}" ${E}/><path class="grip" d="M.700-2.200L4.300-4.700 8.600-2.900 7.900-1.400 4.700-2.500 2.900 0 4.700 2.500 7.900 1.400 8.600 2.900 4.300 4.700.700 2.200Z" fill="${far ? DEEP : DARK}" ${E}/></g>${joint('sh', 3.6, far)}${joint('el', 2.8, far)}</g>`;
  g.innerHTML = `${paints('un')}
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
      const d = eyeShape(e.x + clamp(lx, -1, 1) * (lx > 0 ? 3.4 : 6.5), -65 + ly * 2.2, (3.9 + gd * .7) * e.size.x, 3 * e.size.x, e.open.x, e.l.x, e.r.x, gd);
      e.p.forEach(p => p.setAttribute('d', d));
    }
  });
}
})();
