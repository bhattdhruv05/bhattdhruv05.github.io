/* Project simulations: small canvas scenes for the prints and the project sheets, and the 3D CAD part on the bench monitor.
   Each scene is drawn from its own maths, not from a video: springback, rainflow counting and the notch support formula really run.
   V2Sims.mount(box, name, compact) puts one in a box; it draws only while on screen. On a sheet the mouse changes one input. */
(() => {
'use strict';
const C = { deep: '#193c41', teal: '#315d64', sky: '#d3e6e4', steel: '#5f7f80', rust: '#aa4211', orange: '#fa862b', gold: '#d9a441', ink: '#1d2726',
  bg: '#f6f9fa', grid: '#e2e9ec', line: '#c5d1d6', white: '#fff', ok: '#1f8a5b' };
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const span = (t, a, b) => ease((t - a) / (b - a)); // 0 before a, 1 after b, eased between
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// stress colours, low to high, in the site's palette
const RAMP = [[0, '#2b5a62'], [.3, '#5b9a97'], [.55, '#e0b95a'], [.78, '#fa862b'], [1, '#b0350a']].map(([p, c]) => [p, hex(c)]);
const heat = v => {
  v = clamp(v); let i = 1; while (i < RAMP.length - 1 && v > RAMP[i][0]) i++;
  const [p0, a] = RAMP[i - 1], [p1, b] = RAMP[i], t = clamp((v - p0) / (p1 - p0));
  return `rgb(${a.map((x, k) => Math.round(mix(x, b[k], t))).join()})`;
};
/* ---------- drawing helpers ---------- */
const poly = (g, pts, fill, stroke, w = 1, close = true) => {
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); }
};
const line = (g, pts, c, w = 1.5) => poly(g, pts, null, c, w, false);
const circ = (g, x, y, r, fill, stroke, w = 1.5) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } };
const box = (g, x, y, w, h, r, fill, stroke, lw = 1) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
const text = (g, s, x, y, size = 13, c = C.ink, weight = 500, align = 'left') => { g.font = `${weight} ${size}px Inter,system-ui,sans-serif`; g.textAlign = align; g.fillStyle = c; g.fillText(s, x, y); };
const dash = (g, on, fn) => { g.save(); g.setLineDash(on); fn(); g.restore(); };
const back = (g, w, h) => { g.fillStyle = C.bg; g.fillRect(0, 0, w, h); g.beginPath(); for (let x = 20; x < w; x += 20) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = 20; y < h; y += 20) { g.moveTo(0, y); g.lineTo(w, y); } g.strokeStyle = C.grid; g.lineWidth = .6; g.stroke(); };
// numbered steps along the bottom of a sheet scene
function steps(g, names, on, x, y, w) {
  const sw = w / names.length, lit = g.canvas.lit ||= names.map((_, i) => +(i === on)); // the highlight fades from one step to the next
  names.forEach((n, i) => {
    lit[i] += ((i === on) - lit[i]) * .16;
    const act = lit[i] > .5, done = i < on, cx = x + i * sw;
    box(g, cx, y, sw - 8, 30, 15, C.white, C.line); g.globalAlpha = lit[i]; box(g, cx, y, sw - 8, 30, 15, C.deep, C.deep); g.globalAlpha = 1;
    circ(g, cx + 15, y + 15, 9, act ? C.rust : done ? C.teal : '#e6edef');
    text(g, i + 1, cx + 15, y + 19, 11, act || done ? C.white : C.steel, 700, 'center');
    text(g, n, cx + 30, y + 19.5, 12.5, act ? C.white : C.ink, 600);
  });
}

/* ---------- 1. robotic bending: bend, spring back, measure, correct, check ---------- */
const SPRING = .18; // share of the bend that comes back; illustrative
const bending = {
  hint: 'Move across the drawing to change the target angle',
  T: 11.5,
  draw(g, w, h, t, u, compact, s) {
    s.target = mix(s.target ?? 38, u == null ? 38 : Math.round(mix(22, 45, u)), .12);
    const goal = s.target, over = goal / (1 - SPRING), p = t % this.T;
    const release = (a, from, to) => { const q = (p - a) / .8; return q < 0 ? from : to + (from - to) * Math.exp(-q * 4.6) * Math.cos(q * 7); };
    let ang, stage, load; // load: 0 free, 1 roller pushing
    if (p < 2.2) { ang = goal * span(p, .5, 1.9); stage = 0; load = span(p, .5, 1.2); }
    else if (p < 4.6) { ang = release(2.2, goal, goal * (1 - SPRING)); stage = 1; load = 1 - span(p, 2.2, 2.6); }
    else if (p < 7) { ang = mix(goal * (1 - SPRING), over, span(p, 5.4, 6.6)); stage = 2; load = span(p, 5.1, 5.6); }
    else if (p < 10.4) { ang = release(7, over, goal); stage = 3; load = 1 - span(p, 7, 7.4); }
    else { ang = goal * (1 - span(p, 10.4, 11.3)); stage = 3; load = 0; }
    back(g, w, h);
    const k = compact ? .86 : 1.32, ox = compact ? 142 : 335, oy = compact ? 222 : 316;
    const P = (x, y, z) => [ox + (x - z * .5) * k, oy - (y + z * .36) * k]; // seen from the upper left, so the sheet's top face shows at every angle
    const D = 84, R = 24, L = 176, TH = 5;
    const quad = (a, b, c2, d, f, st) => poly(g, [a, b, c2, d], f, st, .8);
    const block = (x, y, z, dx, dy, dz, f) => {
      quad(P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz), f[0], C.deep);
      quad(P(x, y, z), P(x, y + dy, z), P(x, y + dy, z + dz), P(x, y, z + dz), f[2], C.deep);
      quad(P(x, y, z), P(x + dx, y, z), P(x + dx, y + dy, z), P(x, y + dy, z), f[1], C.deep);
    };
    // floor shadow
    poly(g, [P(-110, -52, -16), P(300, -52, -16), P(300, -52, 110), P(-110, -52, 110)], 'rgba(25,60,65,.07)');
    const a = ang * Math.PI / 180, dir = [Math.cos(a), Math.sin(a)], nor = [-Math.sin(a), Math.cos(a)];
    // centre line of the sheet: clamped part, arc over the die edge, straight flange
    const at = d => {
      if (d <= 0) return [d, 0, 0, 1];
      const arc = R * Math.max(a, .001) + 14, q = Math.min(d, arc) / arc, f = q * a;
      const rr = arc / Math.max(a, .001), x = a < .002 ? Math.min(d, arc) : rr * Math.sin(f), y = a < .002 ? 0 : rr * (1 - Math.cos(f));
      const rest = Math.max(0, d - arc);
      return [x + Math.cos(f) * rest, y + Math.sin(f) * rest, -Math.sin(f), Math.cos(f)];
    };
    const tip = at(L), grip = at(L * .82);
    // robot, standing behind the sheet's right end
    const base = [262, -52], sh = [262, 24], away = 1 - load;
    const want = [grip[0] - grip[2] * (-TH - 11) + 34 * away, grip[1] - (TH + 11) * grip[3] - 26 * away];
    const l1 = 98, l2 = 96, dx = want[0] - sh[0], dy = want[1] - sh[1], dd = clamp(Math.hypot(dx, dy), 20, l1 + l2 - 2);
    const m = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), q2 = Math.sqrt(Math.max(0, l1 * l1 - m * m)), ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
    const el = [sh[0] + ux * m + uy * q2, sh[1] + uy * m - ux * q2], wr = [sh[0] + ux * dd, sh[1] + uy * dd], zr = -12; // the arm works in front of the sheet's near edge
    const elUp = el[1] > -30 ? el : [sh[0] + ux * m - uy * q2, sh[1] + uy * m + ux * q2];
    // roller, a cylinder across the sheet
    { const A = P(wr[0], wr[1], zr), B = P(wr[0], wr[1], D + 8); g.lineCap = 'round'; line(g, [A, B], C.deep, 21 * k); line(g, [A, B], C.gold, 16 * k); g.lineCap = 'butt'; }
    // lower die
    block(-104, -52, 0, 100, 47, D, ['#7fa3a5', C.teal, C.deep]);
    // where the sheet should end up
    dash(g, [6, 5], () => { const b = goal * Math.PI / 180, e0 = [Math.cos(b) * (L + 12), Math.sin(b) * (L + 12)]; line(g, [P(6, 2, 0), P(e0[0], e0[1], 0), P(e0[0], e0[1], D)], C.steel, 1.5); });
    // the sheet: strips along its length, cells across, coloured by bending stress
    const N = compact ? 26 : 34, M = compact ? 4 : 6, moment = load * clamp(ang / 30, .2, 1.15), stuck = clamp(ang / 60) * .35, pts = [];
    for (let i = 0; i <= N; i++) pts.push(at(-96 + (L + 96) * i / N));
    for (let i = 0; i < N; i++) {
      const d = -96 + (L + 96) * (i + .5) / N, arc = R * a + 14;
      const lever = d < 0 ? Math.exp(d / 16) : clamp(1 - d / (L * .82)), hot = d > -8 && d < arc + 8 ? 1 : 0;
      const v = .06 + moment * lever * .8 + hot * (stuck + moment * .3);
      const [x0, y0, nx0, ny0] = pts[i], [x1, y1, nx1, ny1] = pts[i + 1], up = TH / 2;
      for (let j = M - 1; j >= 0; j--) {
        const z0 = D * j / M, z1 = D * (j + 1) / M, side = Math.abs((j + .5) / M - .5) * .06;
        quad(P(x0 + nx0 * up, y0 + ny0 * up, z0), P(x1 + nx1 * up, y1 + ny1 * up, z0), P(x1 + nx1 * up, y1 + ny1 * up, z1), P(x0 + nx0 * up, y0 + ny0 * up, z1), heat(v - side), 'rgba(25,60,65,.35)');
      }
      quad(P(x0 + nx0 * up, y0 + ny0 * up, 0), P(x1 + nx1 * up, y1 + ny1 * up, 0), P(x1 - nx1 * up, y1 - ny1 * up, 0), P(x0 - nx0 * up, y0 - ny0 * up, 0), heat(v + .06), C.deep);
    }
    block(base[0] - 30, -52, zr - 14, 60, 12, 44, ['#8fb0b1', C.steel, C.teal]);
    block(base[0] - 17, -40, zr + 2, 34, 52, 24, ['#c9d6d8', '#a3b7ba', C.steel]);
    const limb = (p1, p2, w1, col) => { const A = P(p1[0], p1[1], zr), B = P(p2[0], p2[1], zr); g.lineCap = 'round'; line(g, [A, B], C.deep, (w1 + 3) * k); line(g, [A, B], col, w1 * k); };
    const joint = (p1, r) => { const A = P(p1[0], p1[1], zr); circ(g, ...A, r * k, C.deep); circ(g, ...A, r * .45 * k, C.orange); };
    limb(sh, elUp, 21, '#e8eef0'); limb(elUp, wr, 16, '#c9d6d8'); joint(sh, 14); joint(elUp, 11.5);
    // clamp on top
    block(-104, 4, 0, 96, 30, D, ['#c9d6d8', '#8fa9ac', C.steel]);
    // angle scale in front
    const O = P(4, 0, 0), rad = (L + 26) * k, pt = (deg, r) => [O[0] + Math.cos(deg * Math.PI / 180) * r, O[1] - Math.sin(deg * Math.PI / 180) * r];
    g.beginPath(); g.arc(O[0], O[1], rad, -66 * Math.PI / 180, 0); g.strokeStyle = C.line; g.lineWidth = 1.5; g.stroke();
    for (let d = 0; d <= 65; d += 5) line(g, [pt(d, rad), pt(d, rad + (d % 15 ? 5 : 10))], C.steel, 1.2);
    const tg = pt(goal, rad + 2); circ(g, ...tg, 4.5, C.ok);
    const nd = pt(clamp(ang, 0, 65), rad); circ(g, ...nd, 5.5, C.rust, C.white, 1.5);
    const gap = Math.round(goal) - Math.round(ang), shown = stage === 1 && p > 3;
    if (shown) { g.beginPath(); g.arc(O[0], O[1], rad, -goal * Math.PI / 180, -ang * Math.PI / 180); g.strokeStyle = C.rust; g.lineWidth = 4; g.stroke(); }
    const good = stage === 3 && p > 8.4 && p < 10.4;
    if (compact) {
      text(g, `${Math.round(ang)}°`, 22, 48, 34, good ? C.ok : C.deep, 800);
      text(g, good ? 'on target' : ['bending', 'springback', 'correcting', 'released'][stage], 24, 68, 13, good ? C.ok : C.steel, 600);
      return;
    }
    text(g, `${ang.toFixed(1)}°`, 30, 66, 46, good ? C.ok : C.deep, 800);
    text(g, `Sheet angle, target ${Math.round(goal)}°`, 32, 88, 13, C.steel, 600);
    const note = stage === 0 ? 'The roller bends the sheet to the target angle' : stage === 1 ? (shown ? `Unloaded, the sheet springs back by ${gap}°` : 'The roller lets go')
      : stage === 2 ? `The model adds the missing angle: bend to ${Math.round(over)}°` : good ? 'A second run confirms it: on target' : p < 10.4 ? 'The roller lets go again' : '';
    text(g, note, 32, 112, 15, stage === 1 || stage === 2 ? C.rust : good ? C.ok : C.deep, 700);
    for (let i = 0; i < 60; i++) { g.fillStyle = heat(i / 59); g.fillRect(610 + i * 2.6, 34, 3, 9); }
    text(g, 'Low stress', 610, 60, 11.5, C.steel); text(g, 'High', 766, 60, 11.5, C.steel, 500, 'right');
    steps(g, ['Bend', 'Springback', 'Correction', 'FEM check'], stage, 32, 404, 744);
  },
};

/* ---------- 2. fatigue device: specimen and strain gauge, Arduino Nano, SD card; the rainflow count on its bounded stack really runs ---------- */
const BINS = 8, STACK = 60;
const fatigue = {
  hint: 'Move across the drawing to change the load', note: 'A simplified drawing of the setup. The rainflow count really runs here; loads are illustrative and damage is sped up.',
  init(s) { s.x = 0; s.sig = []; s.tp = []; s.stack = []; s.bins = Array(BINS).fill(0); s.show = Array(BINS).fill(0); s.dmg = 0; s.n = 0; s.fly = []; s.amp = 1; s.dir = 0; s.ext = null; s.flash = 0; s.clock = 0; s.sd = 0; s.card = []; },
  signal: (x, amp) => amp * (.44 * Math.sin(x * 1.7) + .3 * Math.sin(x * 2.9 + 1.1) + .2 * Math.sin(x * .53 + .4) + .12 * Math.sin(x * 6.1)),
  close(s, a, b, weight) { // one counted cycle between two turning points
    const range = Math.abs(a.v - b.v), i = clamp(Math.floor(range / 2.1 * BINS), 0, BINS - 1);
    s.fly.push({ a, b, age: 0 }); s.card.push({ i, weight }); s.n += weight; s.dmg += weight * Math.pow(range / 1.5, 5) * .07; // S-N slope 5, sped up so the loop stays short
  },
  push(s, p) {
    s.tp.push(p); s.stack.push(p); const k = s.stack; // three-point rainflow, leftovers at the start count as halves
    while (k.length > 2) {
      const n = k.length, X = Math.abs(k[n - 1].v - k[n - 2].v), Y = Math.abs(k[n - 2].v - k[n - 3].v);
      if (X < Y) break;
      if (n === 3) { this.close(s, k[0], k[1], .5); k.shift(); } else { this.close(s, k[n - 3], k[n - 2], 1); k.splice(n - 3, 2); }
    }
    if (k.length > STACK) k.shift();
  },
  stage: s => Math.floor(s.clock / 1.8) % 4,
  step(s, dt, u) {
    s.amp = mix(s.amp, u == null ? 1 : mix(.55, 1.3, u), .06);
    const n = Math.max(1, Math.round(dt / .008));
    for (let i = 0; i < n; i++) {
      s.x += dt / n * 1.5; const p = { x: s.x, v: this.signal(s.x, s.amp) }; s.sig.push(p);
      if (!s.ext) s.ext = p;
      // a turning point counts once the signal has moved back by more than the noise gate
      if (s.dir >= 0 && p.v > s.ext.v || s.dir <= 0 && p.v < s.ext.v) { s.ext = p; if (!s.dir) s.dir = 1; }
      else if (Math.abs(p.v - s.ext.v) > .12) { this.push(s, s.ext); s.dir = p.v > s.ext.v ? 1 : -1; s.ext = p; }
    }
    while (s.sig.length && s.sig[0].x < s.x - 14) s.sig.shift();
    while (s.tp.length && s.tp[0].x < s.x - 14) s.tp.shift();
    for (const f of s.fly) f.age += dt;
    s.fly = s.fly.filter(f => f.age < 2.2);
    // the four steps are shown one after the other at a steady pace; the counted cycles wait in the chip until the fourth, then go to the card together
    const was = this.stage(s); s.clock += dt; const stage = this.stage(s);
    if (stage === 3 && was !== 3) s.card.forEach((c, i) => { c.go = -i * .1; });
    for (const c of s.card) if (c.go != null && (c.go += dt / .8) >= 1) { s.bins[c.i] += c.weight; c.out = 1; }
    s.card = s.card.filter(c => !c.out);
    s.sd += ((stage === 3) - s.sd) * Math.min(1, dt * 7);
    s.bins.forEach((b, i) => { s.show[i] += (b - s.show[i]) * .15; });
  },
  draw(g, w, h, t, u, compact, s, dt) {
    if (!s.sig) { this.init(s); for (let i = 0; i < 260; i++) this.step(s, .033, null); }
    if (s.dmg < 1) this.step(s, dt, u);
    else if ((s.flash += dt) > 2) { this.init(s); for (let i = 0; i < 90; i++) this.step(s, .033, u); s.dmg = s.n = 0; s.bins.fill(0); s.show.fill(0); s.fly = []; s.card = []; s.clock = 0; s.sd = 0; }
    back(g, w, h);
    const now = s.sig[s.sig.length - 1], pull = now.v, d = clamp(s.dmg), dc = d > .8 ? C.rust : d > .5 ? C.orange : C.teal, failed = s.dmg >= 1;
    const sd = failed ? 0 : s.sd, writing = sd > .05; // 0..1: how much the card is being written to
    /* the test rig: a specimen in grips, pulled and pushed by the load, with the strain gauge on it */
    const rig = (x, y, W, H) => {
      const m = x + W / 2, mv = pull * H * .022, gy = y + H * .5, tp = y + H * .2, bt = y + H * .74 + mv, sw = W * .1;
      box(g, x, y + H - 16, W, 16, 3, C.deep); box(g, x + W * .1, y + 8, 9, H - 20, 2, C.steel); box(g, x + W * .9 - 9, y + 8, 9, H - 20, 2, C.steel); box(g, x + 2, y, W - 4, 18, 3, C.teal, C.deep);
      box(g, m - 9, y + 18, 18, tp - y - 22, 1, '#b8c6ca', C.steel); box(g, m - 9, bt + 14, 18, y + H - 16 - bt - 14, 1, '#b8c6ca', C.steel);
      poly(g, [[m - sw * 1.7, tp - 6], [m + sw * 1.7, tp - 6], [m + sw * 1.7, tp + 12], [m + sw, gy - H * .13], [m + sw, gy + H * .13], [m + sw * 1.7, bt - 12], [m + sw * 1.7, bt + 6], [m - sw * 1.7, bt + 6], [m - sw * 1.7, bt - 12], [m - sw, gy + H * .13], [m - sw, gy - H * .13], [m - sw * 1.7, tp + 12]], failed ? '#d9b9ab' : heat(.12 + Math.abs(pull) * .55), C.deep, 1.5);
      for (const q of [tp - 10, bt - 8]) { box(g, m - W * .24, q, W * .48, 20, 3, C.deep); line(g, [[m - W * .16, q + 6], [m + W * .16, q + 6]], C.steel, 1.4); line(g, [[m - W * .16, q + 13], [m + W * .16, q + 13]], C.steel, 1.4); }
      if (failed) line(g, [[m - sw - 1, gy + 18], [m - 3, gy + 13], [m + 2, gy + 19], [m + sw + 1, gy + 14]], C.rust, 3);
      const k = compact ? .8 : 1.1; box(g, m - 9 * k, gy - 15 * k, 18 * k, 28 * k, 2, '#f3d9a2', C.gold); // foil gauge
      line(g, [-6, -3, 0, 3, 6].flatMap((q, i) => i % 2 ? [[m + q * k, gy + 7 * k], [m + q * k, gy - 11 * k]] : [[m + q * k, gy - 11 * k], [m + q * k, gy + 7 * k]]), C.rust, 1.2);
      return [m + 9 * k, gy + 9 * k];
    };
    /* the boards: an Arduino Nano and an SD card module on a breadboard. Sizes and pins are simplified. */
    const nano = (x, y, k) => {
      box(g, x, y, 178 * k, 70 * k, 5 * k, '#17646d', C.deep, 1.4);
      for (let i = 0; i < 15; i++) for (const q of [6, 64]) { circ(g, x + (17 + i * 10.3) * k, y + q * k, 3 * k, C.gold); circ(g, x + (17 + i * 10.3) * k, y + q * k, 1.3 * k, C.deep); }
      box(g, x - 9 * k, y + 21 * k, 30 * k, 28 * k, 2, '#c9d3d6', C.steel); // USB
      g.save(); g.translate(x + 88 * k, y + 35 * k); g.rotate(Math.PI / 4); for (let i = -3; i <= 3; i++) for (const q of [0, 1, 2, 3]) { g.save(); g.rotate(q * Math.PI / 2); g.fillStyle = '#cdd6d8'; g.fillRect(i * 4.4 * k - 1.2 * k, -20 * k, 2.4 * k, 6 * k); g.restore(); } box(g, -16 * k, -16 * k, 32 * k, 32 * k, 2, '#152427'); circ(g, -10 * k, -10 * k, 2 * k, '#5b7276'); g.restore();
      box(g, x + 42 * k, y + 28 * k, 15 * k, 14 * k, 2, '#dfe6e8', C.steel); circ(g, x + 49.5 * k, y + 35 * k, 4 * k, C.deep); // reset button
      for (let i = 0; i < 3; i++) for (const q of [28, 42]) circ(g, x + (150 + i * 9) * k, y + q * k, 2.6 * k, C.gold);
      [['#56e39f', 1], [C.orange, .6 + .4 * Math.sin(t * 3)], ['#ffd166', sd]].forEach(([c, on], i) => { const X = x + 122 * k, Y = y + (23 + i * 11) * k; box(g, X - 3.5 * k, Y - 2 * k, 7 * k, 4 * k, 1, '#41848b'); g.globalAlpha = on * .35; circ(g, X, Y, 6 * k, c); g.globalAlpha = on; box(g, X - 3.5 * k, Y - 2 * k, 7 * k, 4 * k, 1, c); g.globalAlpha = 1; });
    };
    const sdmod = (x, y, W, H) => {
      box(g, x, y, W, H, 4, '#2b5fa8', C.deep, 1.4); box(g, x + W * .18, y + H * .22, W * .72, H * .56, 3, '#cfd8db', C.steel);
      box(g, x + W * .42, y + H * .3, W * .72, H * .4, 3, C.deep); text(g, 'SD', x + W * .8, y + H * .5 + 4.5, compact ? 11 : 13, C.white, 700, 'center');
      for (let i = 0; i < 6; i++) circ(g, x + 5, y + H * .14 + i * H * .144, 2.4, C.gold);
      circ(g, x + W * .3, y + 7, 3, '#5d86bd'); g.globalAlpha = sd * .4; circ(g, x + W * .3, y + 7, 7, '#ffd166'); g.globalAlpha = sd; circ(g, x + W * .3, y + 7, 3, '#ffd166'); g.globalAlpha = 1;
    };
    const wire = (pts, c, n, speed, on) => { // a rounded lead with signal pulses running along it
      g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.arcTo(...pts[i], ...pts[i + 1], 9); g.lineTo(...pts[pts.length - 1]); g.strokeStyle = c; g.lineWidth = compact ? 2.4 : 2.8; g.stroke();
      if (!on) return; g.globalAlpha = +on; const len = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), sum = len.reduce((a, q) => a + q, 0);
      for (let i = 0; i < n; i++) { let q = ((t * speed + i / n) % 1) * sum, k = 0; while (k < len.length - 1 && q > len[k]) q -= len[k++]; const f = q / len[k]; circ(g, mix(pts[k][0], pts[k + 1][0], f), mix(pts[k][1], pts[k + 1][1], f), 3.4, C.orange, C.white, 1.2); }
      g.globalAlpha = 1;
    };
    // the strain signal with its turning points and the cycles just counted
    const scope = (L, top, W, H, secs) => {
      const R = L + W, mid = top + H / 2, X = x => R - 12 - (s.x - x) / secs * (W - 12), Y = v => mid - v / 1.35 * H / 2;
      g.save(); g.beginPath(); g.rect(L, top, W, H); g.clip(); line(g, [[L, mid], [R, mid]], C.line, 1);
      for (const f of s.fly) { const a = X(f.a.x), b = X(f.b.x), o = ease(clamp(f.age / .35)) * ease(clamp((2.2 - f.age) / 1)); if (o <= 0) continue; g.globalAlpha = o * .5; g.fillStyle = C.orange; g.fillRect(a, Math.min(Y(f.a.v), Y(f.b.v)), b - a, Math.abs(Y(f.a.v) - Y(f.b.v))); g.globalAlpha = 1; }
      line(g, s.sig.filter(q => X(q.x) > L - 10).map(q => [X(q.x), Y(q.v)]), C.teal, 2.2);
      for (const q of s.tp) { const x = X(q.x); if (x > L) circ(g, x, Y(q.v), 3.8 + (1 - clamp((s.x - q.x) / .5)) * 4, C.rust, C.white, 1.2); }
      g.restore(); circ(g, X(now.x), Y(now.v), 5, C.orange, C.white, 2);
    };
    const status = (x, y, W) => { box(g, x, y, W, 26, 13, failed ? C.rust : C.ok); text(g, failed ? 'FAIL' : 'SAFE', x + W / 2, y + 18, 13.5, C.white, 800, 'center'); };
    if (compact) {
      const [gx, gy] = rig(14, 26, 96, 252);
      box(g, 130, 22, 256, 92, 8, C.white, C.line); scope(134, 26, 248, 84, 6);
      box(g, 130, 140, 256, 90, 6, '#fff', C.line); poly(g, [[226, 160], [206, 114], [246, 114]], 'rgba(49,93,100,.16)');
      wire([[gx, gy], [120, gy], [120, 212], [172, 212], [172, 208]], C.rust, 3, .5, !failed);
      wire([[288, 170], [312, 170]], C.gold, 1, 1.4, writing && sd); wire([[288, 192], [312, 192]], C.teal, 1, 1.4, writing && sd);
      nano(146, 148, .82); sdmod(312, 156, 56, 48);
      box(g, 130, 248, 160, 26, 13, C.white, C.line); box(g, 134, 252, Math.max(18, 152 * d), 18, 9, dc); status(300, 248, 86); return;
    }
    text(g, 'Specimen, strain gauge', 28, 34, 14, C.deep, 700);
    const [gx, gy] = rig(36, 48, 144, 330);
    // inside the chip: what the program holds in memory
    poly(g, [[352, 296], [226, 196], [560, 196]], 'rgba(49,93,100,.13)');
    box(g, 226, 20, 550, 178, 8, C.white, C.line); text(g, 'Inside the chip: filter and turning points', 240, 42, 14, C.deep, 700); scope(236, 54, 296, 134, 7.5);
    text(g, '60-entry stack', 552, 42, 14, C.deep, 700); text(g, `${s.stack.length} in use`, 762, 42, 12.5, C.steel, 600, 'right');
    for (let i = 0; i < STACK; i++) { const c = i % 12, r = Math.floor(i / 12), on = s.stack[i]; box(g, 552 + c * 17.6, 56 + r * 19, 14.5, 15, 3, on ? heat(.15 + Math.abs(on.v) * .75) : '#f1f5f6', on ? null : C.line); }
    text(g, `${Math.floor(s.n)} cycles counted`, 552, 172, 13, C.ink, 600); text(g, 'signal itself is not stored', 552, 188, 11.5, C.steel);
    // breadboard with both boards
    box(g, 226, 238, 338, 142, 8, C.white, C.line); g.fillStyle = '#d5dfe2'; for (let i = 0; i < 27; i++) for (const y of [248, 256, 358, 366]) g.fillRect(238 + i * 12, y, 3, 3);
    wire([[gx, gy], [206, gy], [206, 346], [300, 346], [300, 336]], C.rust, 4, .45, !failed); wire([[gx, gy - 9], [214, gy - 9], [214, 352], [331, 352], [331, 336]], C.deep, 0, 0, false);
    [[C.gold, 0], [C.orange, 1], [C.teal, 2], [C.steel, 3]].forEach(([c, i]) => wire([[430, 284 + i * 11], [474, 284 + i * 11]], c, 1, 1.1 + i * .15, writing && sd));
    nano(254, 270, 1); sdmod(474, 268, 74, 66);
    text(g, 'Arduino Nano, 2 KB RAM', 254, 229, 12.5, C.deep, 700); text(g, 'SD card module', 564, 229, 12.5, C.deep, 700, 'right');
    // what lands on the card
    poly(g, [[552, 301], [588, 238], [588, 380]], 'rgba(43,95,168,.12)');
    box(g, 588, 212, 188, 82, 8, C.white, C.line); text(g, 'RFC.CSV', 600, 231, 12.5, C.deep, 700); text(g, 'cycles by size', 764, 231, 11.5, C.steel, 500, 'right');
    const max = Math.max(6, ...s.show); s.show.forEach((q, i) => { const H = q / max * 46; box(g, 602 + i * 20.4, 286 - H, 16, H, [2, 2, 0, 0], heat(.15 + i / BINS * .85)); });
    for (const c of s.card) if (c.go > 0) { const q = ease(c.go); circ(g, mix(540, 610 + c.i * 20.4, q), mix(300, 280 - s.show[c.i] / max * 46, q), 5, C.orange, C.white, 1.5); }
    box(g, 588, 302, 188, 78, 8, C.white, C.line); text(g, 'REP.TXT', 600, 321, 12.5, C.deep, 700); text(g, `Damage ${Math.min(1, s.dmg).toFixed(2)}`, 600, 346, 14, dc, 800); status(706, 326, 60);
    box(g, 600, 359, 164, 10, 5, '#e3eaec'); box(g, 600, 359, Math.max(10, 164 * d), 10, 5, dc);
    steps(g, ['Strain gauge', 'Filter', 'Rainflow on chip', 'Log to SD card'], this.stage(s), 30, 404, 744);
  },
};

/* ---------- 3. copper notch: the stress at the root, and the support factor from the calibrated FKM formula ---------- */
const AG = .104, BG = 864;
const support = (G, Rm) => 1 + (G <= .1 ? G * 10 ** .5 : G <= 1 ? Math.sqrt(G) : G ** .25) * 10 ** -(AG + Rm / BG);
const TESTS = [[300, 3.13, 1.474], [375, .67, 1.210], [550, 4.28, 1.298], [675, .69, 1.061]]; // Rm, stress gradient, measured support
const copper = {
  hint: 'Move across the drawing to change the notch radius',
  note: 'The chart is the calibrated model with its test points; the stress field is schematic.',
  draw(g, w, h, t, u, compact, s) {
    const auto = .5 + .5 * Math.sin(t * .55), want = Math.exp(mix(Math.log(.55), Math.log(3.6), u == null ? auto : u));
    s.r = mix(s.r ?? want, want, .1);
    const r = s.r, G = 2.3 / r, kt = 1 + 1.55 / Math.sqrt(r), Rm = 300, n = support(G, Rm), load = .5 + .5 * Math.sin(t * 3.2);
    back(g, w, h);
    const cx = compact ? 200 : 222, cy = compact ? 142 : 178, half = compact ? 160 : 162, HB = compact ? 74 : 78, u2 = 11, depth = 32, R = r * u2, stretch = 1 + load * .012;
    const edge = x => { x = Math.abs(x); const wall = Math.max(R, 9); // half height of the bar at x, with a U notch of root radius R, blended into the bar
      if (x < R) return HB - depth + (R - Math.sqrt(Math.max(0, R * R - x * x))) * Math.min(1, depth / R); return x < wall + 14 ? mix(HB - depth + Math.min(R, depth), HB, ease((x - R) / (wall + 14 - R))) : HB; };
    const NX = compact ? 56 : 72, NY = compact ? 16 : 20, fall = 1.15 * kt / (kt - 1);
    const xs = []; for (let i = 0; i <= NX; i++) { const q = i / NX * 2 - 1; xs.push(half * Math.sign(q) * Math.abs(q) ** 1.45); }
    const rootY = HB - depth;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      const c0 = Math.sin((j / NY - .5) * Math.PI), c1 = Math.sin(((j + 1) / NY - .5) * Math.PI), e0 = edge(xs[i]), e1 = edge(xs[i + 1]);
      const mx = (xs[i] + xs[i + 1]) / 2, my = (e0 + e1) / 2 * (c0 + c1) / 2, nom = rootY / edge(mx);
      let v = nom; for (const sg of [-1, 1]) { const dx2 = mx, dy2 = my - sg * rootY, d = Math.hypot(dx2 * 1.25, dy2) / u2; v += (kt - 1) / (1 + fall * d / r) ** 2; const sh2 = Math.hypot((Math.abs(mx) - R - 16) / 15, (my - sg * HB) / 24); v -= .5 * Math.exp(-sh2 * sh2); }
      const X0 = cx + xs[i] * stretch, X1 = cx + xs[i + 1] * stretch;
      poly(g, [[X0, cy + e0 * c0], [X1, cy + e1 * c0], [X1, cy + e1 * c1], [X0, cy + e0 * c1]], heat(clamp((v - .35) / 1.65) * (.6 + .4 * load)), 'rgba(25,60,65,.22)', .6);
    }
    // grips and pull
    for (const sg of [-1, 1]) {
      const gx = cx + sg * (half * stretch), gw = compact ? 14 : 20; box(g, sg > 0 ? gx : gx - gw, cy - HB - 7, gw, HB * 2 + 14, 3, C.deep);
      const a0 = gx + sg * (gw + 2), a1 = a0 + sg * (4 + (compact ? 6 : 9) * load); line(g, [[a0, cy], [a1, cy]], C.rust, 5); poly(g, [[a1 + sg * 9, cy], [a1, cy - 9], [a1, cy + 9]], C.rust);
    }
    if (compact) { text(g, `n = ${n.toFixed(2)}`, 22, 40, 25, C.deep, 800); text(g, `notch radius ${r.toFixed(1)} mm`, 378, 38, 14, C.steel, 600, 'right');
      for (let i = 0; i < 90; i++) { g.fillStyle = heat(i / 89); g.fillRect(22 + i * 4, 262, 4.4, 9); } text(g, 'low stress', 22, 288, 12, C.steel); text(g, 'peak at the notch', 378, 288, 12, C.steel, 500, 'right'); return; }
    text(g, 'Notched copper bar under cyclic pull', 30, 42, 14, C.deep, 700); text(g, 'stress field drawn schematically', 30, 60, 12, C.steel);
    const tipP = [cx, cy - rootY], q0 = [cx + 70, 82]; line(g, [tipP, q0, [q0[0] + 12, q0[1]]], C.rust, 1.3); circ(g, ...tipP, 3, C.rust); text(g, `r = ${r.toFixed(1)} mm`, q0[0] + 17, q0[1] + 4, 13, C.rust, 700);
    // stress falling away from the root
    const px = 58, pb = 382, pw = 330, ph = 82, dy = d => 1 + (kt - 1) / (1 + fall * d / r) ** 2;
    text(g, 'Stress going inwards from the notch', 30, 290, 13, C.deep, 700);
    line(g, [[px, pb - ph], [px, pb], [px + pw, pb]], C.deep, 1.3);
    const cv = []; for (let i = 0; i <= 60; i++) cv.push([px + i / 60 * pw, pb - dy(i / 60 * 3) / 3.2 * ph]);
    for (let i = 0; i < 60; i++) poly(g, [cv[i], cv[i + 1], [cv[i + 1][0], pb], [cv[i][0], pb]], heat((dy(i / 60 * 3) - .35) / 1.9));
    line(g, cv, C.deep, 2); text(g, 'surface', px, pb + 15, 11, C.steel); text(g, '3 mm deep', px + pw, pb + 15, 11, C.steel, 500, 'right');
    // design chart: support factor against stress gradient
    const ax = 474, aw = 270, ab = 352, ah = 250, gxl = v => ax + (Math.log10(v) + .5) / 1.3 * aw, gy = v => ab - (v - 1) / .65 * ah;
    text(g, 'Support factor n', ax - 30, 42, 14, C.deep, 700); text(g, 'FKM form, calibrated: aG 0.104, bG 864 MPa', ax - 30, 60, 12, C.steel);
    for (const v of [1, 1.2, 1.4, 1.6]) { line(g, [[ax, gy(v)], [ax + aw, gy(v)]], v === 1 ? C.deep : C.line, 1); text(g, v.toFixed(1), ax - 8, gy(v) + 4, 11.5, C.steel, 500, 'right'); }
    for (const v of [.5, 1, 2, 4]) { line(g, [[gxl(v), ab], [gxl(v), ab + 5]], C.deep, 1); text(g, v, gxl(v), ab + 18, 11.5, C.steel, 500, 'center'); }
    text(g, 'stress gradient at the notch, 1/mm', ax + aw / 2, ab + 36, 12, C.steel, 500, 'center');
    [[300, C.rust], [375, C.orange], [550, C.gold], [675, C.teal]].forEach(([rm, c], i) => {
      const pts = []; for (let k = 0; k <= 50; k++) { const v = 10 ** (-.5 + k / 50 * 1.3); pts.push([gxl(v), gy(support(v, rm))]); }
      line(g, pts, c, 2.4); circ(g, gxl(TESTS[i][1]), gy(TESTS[i][2]), 5.5, c, C.white, 1.8); text(g, rm, ax + aw + 6, gy(support(10 ** .8, rm)) + 4, 11.5, c, 700);
    });
    text(g, 'Rm', ax + aw + 6, gy(support(10 ** .8, 300)) - 11, 11.5, C.steel, 700);
    const m = [gxl(G), gy(n)]; dash(g, [4, 4], () => line(g, [[m[0], ab], m, [ax, m[1]]], C.deep, 1.2)); circ(g, ...m, 9 + load * 2, 'rgba(170,66,17,.2)'); circ(g, ...m, 6, C.deep, C.white, 2);
    box(g, clamp(m[0] - 92, ax + 2, ax + aw), m[1] - 40, 84, 26, 13, C.deep); text(g, `n = ${n.toFixed(2)}`, clamp(m[0] - 92, ax + 2, ax + aw) + 42, m[1] - 22, 14, C.white, 700, 'center');
    text(g, 'Dots: the four tested alloy groups. A sharper notch has a steeper gradient, so the metal below it helps more.', 30, 432, 12.5, C.steel);
  },
};

/* ---------- a terminal link, the part both Elmex projects handle; origin at its bottom centre ---------- */
function link(g, x, y, k, o = {}) {
  const f = (a, b) => [x + a * k, y - b * k];
  poly(g, [[-44, 0], [-36, 0], [-36, 6], [-22, 6], [-22, 0], [24, 0], [30, 10], [44, 14], [44, 30], [36, 44], [14, 44], [14, 34], [-12, 34], [-12, 44], [-38, 44], [-44, 34]].map(p => f(...p)), o.moulding ? '#e9e2dc' : '#eef2f3', C.steel, 1.4);
  for (const c of [-25, 25]) poly(g, [[c - 9, 40], [c + 9, 40], [c + 7, 18], [c - 7, 18]].map(p => f(...p)), '#cfd9dc', C.steel, 1);
  if (o.bar !== 0) line(g, (o.bent ? [[-34, 14], [-12, 14], [-2, 24], [8, 12], [34, 16]] : [[-34, 14], [34, 14]]).map(p => f(...p)), o.bent ? C.rust : '#c8793a', 3.4 * k);
  (o.springs || []).forEach((q, i) => { if (q == null) return; const c = i ? 25 : -25; coil(g, ...f(c, 19 + q), k, 0); });
}
// a small leaf spring, as in a push-in terminal
function coil(g, x, y, k, squeeze = 0) {
  const w = 7 * k, h = (17 - squeeze * 5) * k; g.lineCap = 'round'; g.lineJoin = 'round';
  line(g, [[x - w * .8, y], [x + w * .3, y - h * .12], [x + w * .8, y - h * .5], [x + w * .2, y - h * .95], [x - w * .35, y - h * .7], [x + w * .05, y - h * .35]], C.orange, 3 * k); g.lineCap = 'butt';
}

/* ---------- 4. spring insertion: feed, align, move, seat ---------- */
const spring = {
  draw(g, w, h, t, u, compact) {
    back(g, w, h);
    const T = 3.6, idx = Math.floor(t / T), p = (t % T) / T, move = span(p, .62, 1), k = compact ? 1.12 : 1.72, pitch = compact ? 150 : 230;
    const x0 = compact ? 78 : 176, y = compact ? 226 : 338, roll = x0 + pitch * 1.5; // the roller stands between station 2 and 3
    const drop = span(p, .06, .3), push = span(p, .3, .42) * (1 - span(p, .5, .6));
    // bed and guide rails
    box(g, -10, y + 12, w + 20, 26, 3, C.teal, C.deep); box(g, -10, y + 2, w + 20, 11, 2, '#c9d6d8', C.steel);
    for (let i = -1; i < 40; i++) circ(g, (i * 40 + 20 - (compact ? 20 : 0)) , y + 25, 3, C.deep);
    // roller frame, behind the parts
    const ry = y - 44 * k - 21 * k; box(g, roll - 9, compact ? 22 : 92, 18, ry - (compact ? 22 : 92), 3, '#a3b7ba', C.steel); box(g, roll - 32, compact ? 10 : 76, 64, 22, 4, C.deep);
    for (let i = -1; i <= 3; i++) {
      const x = x0 + (i + move) * pitch, st = i + move; // station 0 feed and align, the roller at 1.5
      const fall = i === 0 ? drop : i < 0 ? 0 : 1, seated = clamp((x - (roll - 26)) / 26), high = i === 0 ? mix(74, 13, ease(fall) ** 1.6) : 13;
      const q = i < 0 ? null : (i === 0 && fall === 0) ? null : high * (1 - seated) + 0;
      link(g, x, y, k, { springs: [q, q] });
      if (st > 1.75) { const o = clamp((st - 1.75) * 4); g.globalAlpha = o; circ(g, x + 36 * k, y - 50 * k, 10, C.ok); line(g, [[x + 36 * k - 4.5, y - 50 * k], [x + 36 * k - 1, y - 50 * k + 4], [x + 36 * k + 5, y - 50 * k - 4]], C.white, 2.2); g.globalAlpha = 1; }
    }
    // roller, turning as the link passes
    const ra = (idx + move) * pitch / (21 * k); circ(g, roll, ry, 21 * k, C.gold, C.deep, 2.5); for (let i = 0; i < 6; i++) { const a = ra + i * TAU / 6; line(g, [[roll + Math.cos(a) * 8 * k, ry + Math.sin(a) * 8 * k], [roll + Math.cos(a) * 17 * k, ry + Math.sin(a) * 17 * k]], C.deep, 2); } circ(g, roll, ry, 6 * k, C.deep);
    // feeder tubes with springs waiting
    for (const c of [-25, 25]) {
      const fx = x0 + c * k, ft = compact ? 14 : 92, fb = y - 74 * k - 14; box(g, fx - 11 * k, ft, 22 * k, fb - ft, 4, 'rgba(211,230,228,.75)', C.teal, 1.5);
      g.save(); g.beginPath(); g.rect(fx - 12 * k, ft, 24 * k, fb - ft); g.clip(); for (let i = 0; i < 6; i++) coil(g, fx, fb - 4 - (i + (p < .3 ? 1 - drop : 0)) * 22 * k, k); g.restore();
    }
    // pneumatic cylinder that squares the link up against the rail
    const cx = x0 - 44 * k - 6 - 34 * (1 - push); line(g, [[cx - 40, y - 16 * k], [cx, y - 16 * k]], C.steel, 7); box(g, cx - 4, y - 24 * k, 8, 16 * k, 2, C.rust); box(g, compact ? -30 : 30, y - 26 * k, compact ? 34 : 62, 20 * k, 4, C.deep);
    if (compact) return;
    const stage = p < .3 ? 0 : p < .6 ? 1 : p < .8 ? 2 : 3;
    text(g, 'Spring insertion with a guided roller press', 30, 42, 15, C.deep, 700);
    text(g, ['Two springs drop from the feeder into the link', 'The cylinder squares the link up on the guide rail', 'The link moves on towards the roller', 'Passing under the roller, the springs are pressed home'][stage], 30, 63, 13.5, C.rust, 600);
    text(g, 'Feeder', x0, 86, 12, C.steel, 600, 'center'); text(g, 'Roller press', roll + 46, 91, 12, C.steel, 600); if (stage < 2) text(g, 'Cylinder', 61, y - 34 * k, 12, C.steel, 600, 'center');
    steps(g, ['Feed', 'Align', 'Move', 'Seat'], stage, 30, 404, 744);
  },
};

/* ---------- 5. visual inspection: four views of each link, then OK or NOT OK ---------- */
const PARTS = [{}, { springs: [0, null], bad: 1, why: 'Component missing' }, {}, { bent: 1, bad: 3, why: 'Current bar bent' }, {}, { bad: 2, moulding: 1, why: 'Moulding defect' }];
const VIEWS = ['Top', 'Rear', 'Left', 'Right'];
const inspect = {
  draw(g, w, h, t, u, compact) {
    back(g, w, h);
    const T = 6.4, idx = Math.floor(t / T), p = (t % T) / T, move = span(p, .78, 1), k = compact ? 1.45 : 1.55, pitch = compact ? 250 : 235, sx = compact ? 200 : 262, y = compact ? 222 : 322;
    const part = i => PARTS[((idx - i) % PARTS.length + PARTS.length) % PARTS.length], cur = part(0), view = p < .48 ? Math.floor(p / .12) : 4, done = p >= .62; // four photos, then the comparison, then the result
    box(g, compact ? -10 : 24, y, compact ? w + 20 : 476, 20, 10, C.teal, C.deep);
    for (let i = 0; i < 16; i++) { const x = (i * 34 + move * pitch + idx * pitch) % 544 - 30; if (x > (compact ? -20 : 32) && x < (compact ? w + 10 : 492)) line(g, [[x, y + 4], [x + 8, y + 16]], 'rgba(255,255,255,.35)', 2); }
    g.save(); g.beginPath(); g.rect(compact ? 0 : 24, 0, compact ? w : 476, h); g.clip();
    for (let i = -1; i <= 1; i++) {
      const q = part(i), x = sx + (i + move) * pitch;
      link(g, x, y, k, { springs: q.springs || [0, 0], bent: q.bent, moulding: q.moulding });
      if (q.moulding) line(g, [[x - 6 * k, y - 34 * k], [x - 2 * k, y - 26 * k], [x - 5 * k, y - 21 * k], [x + 1 * k, y - 12 * k]], C.rust, 2);
      if (i === 1 || i === 0 && done) { const bad = q.bad != null, o = i ? 1 : clamp((p - .62) / .05); g.globalAlpha = o; const c = bad ? C.rust : C.ok, lw = bad ? 72 : 42; box(g, x - lw / 2, y - 44 * k - 34, lw, 24, 12, c); text(g, bad ? 'NOT OK' : 'OK', x, y - 44 * k - 17, 13, C.white, 800, 'center'); g.globalAlpha = 1; }
    }
    // cameras: above, behind (drawn smaller), left and right
    const lens = [sx, y - 22 * k], cams = [[sx, compact ? 34 : 124, 1], [sx + 78 * (k / 1.5), compact ? 52 : 142, .72], [sx - (compact ? 150 : 170), compact ? 82 : 178, .9], [sx + (compact ? 150 : 170), compact ? 82 : 178, .9]];
    cams.forEach(([x, cy, z], i) => {
      const on = i === view, a = Math.atan2(lens[1] - cy, lens[0] - x), seen = i < view;
      if (on) { const sweep = (p / .14 % 1), r = Math.hypot(lens[0] - x, lens[1] - cy) + 34; g.save(); g.globalAlpha = .2; g.fillStyle = C.orange; g.beginPath(); g.moveTo(x, cy); g.arc(x, cy, r, a - .27, a + .27); g.fill(); g.globalAlpha = .9; const b = a - .27 + .54 * sweep; line(g, [[x, cy], [x + Math.cos(b) * r, cy + Math.sin(b) * r]], C.orange, 2); g.restore(); }
      g.save(); g.translate(x, cy); g.rotate(a); g.scale(z, z); box(g, -30, -15, 40, 30, 5, C.deep); box(g, 10, -10, 13, 20, 3, '#0f2a2e'); box(g, 21, -8, 4, 16, 2, on ? C.orange : '#8fb0b1'); circ(g, -20, 0, 3.5, on ? C.orange : seen || done ? '#56e39f' : C.steel); g.restore();
    });
    g.restore();
    if (compact) return;
    text(g, 'Four-camera check of terminal links', 30, 42, 15, C.deep, 700);
    text(g, done ? (cur.bad != null ? `${cur.why}: sorted out` : 'Every feature inside its limits: passed on') : view < 4 ? `Taking the ${VIEWS[view].toLowerCase()} view` : 'Comparing all four views with the limits', 30, 63, 13.5, done ? (cur.bad != null ? C.rust : C.ok) : C.rust, 600);
    // what each camera sees
    VIEWS.forEach((v, i) => {
      const x = 526 + i % 2 * 126, y2 = 34 + Math.floor(i / 2) * 142, seen = i < view, on = i === view, judged = p >= .5 + i * .03, bad = judged && cur.bad === i;
      box(g, x, y2, 118, 130, 8, C.white, bad ? C.rust : on ? C.orange : C.line, bad || on ? 2.5 : 1); text(g, v, x + 10, y2 + 19, 12.5, C.deep, 700);
      g.globalAlpha = seen || on ? 1 : .25; g.save(); g.translate(x + 59, y2 + 92); if (i === 1) g.scale(-1, 1);
      if (i > 1) { box(g, -17, -46, 34, 46, 3, '#eef2f3', C.steel, 1.3); box(g, -9, -39, 18, 22, 2, '#cfd9dc', C.steel); line(g, cur.bent && i === 3 ? [[-17, -12], [-4, -4], [17, -14]] : [[-17, -10], [17, -10]], cur.bent && i === 3 ? C.rust : '#c8793a', 3); coil(g, 0, -18, .95); if (cur.moulding && i === 2) line(g, [[4, -46], [-1, -36], [5, -28]], C.rust, 2.2); }
      else link(g, 0, 0, .98, { springs: cur.springs || [0, 0], bent: 0 });
      g.restore(); g.globalAlpha = 1;
      if (on) { const q = p / .12 % 1; line(g, [[x + 6, y2 + 28 + q * 70], [x + 112, y2 + 28 + q * 70]], C.orange, 2); }
      if (judged) { circ(g, x + 101, y2 + 15, 8, bad ? C.rust : C.ok); bad ? (line(g, [[x + 98, y2 + 12], [x + 104, y2 + 18]], C.white, 2), line(g, [[x + 104, y2 + 12], [x + 98, y2 + 18]], C.white, 2)) : line(g, [[x + 97.5, y2 + 15], [x + 100, y2 + 18], [x + 104.5, y2 + 12]], C.white, 2); }
      text(g, bad ? cur.why : judged ? 'in limits' : seen ? 'photo taken' : on ? 'taking photo' : '', x + 59, y2 + 118, 11, bad ? C.rust : C.steel, 600, 'center');
    });
    text(g, 'Feature checks run against reference images', 526, 338, 12, C.steel);
    steps(g, ['Position', 'Capture', 'Compare', 'Sort'], p >= .78 ? 0 : p < .48 ? 1 : done ? 3 : 2, 30, 404, 744);
  },
};

/* ---------- 6. gripper data: results of the real models (sampled points from the project's result files) ---------- */
const pairs = s => s.split(',').map(p => p.split(' ').map(Number));
const E_RANDOM = pairs('121 126,126 116,126 128,128 129,128 130,129 128,132 137,134 130,134 134,134 136,135 138,135 141,136 136,137 133,138 134,138 136,138 138,138 149,139 137,140 135,141 138,141 142,142 139,142 144,142 151,143 135,143 137,143 144,143 145,144 141,144 143,145 145,145 146,146 137,146 148,147 142,147 146,147 146,147 147,147 155,148 143,148 147,148 148,148 148,148 148,148 150,148 152,148 153,148 155,149 144,149 147,149 153,149 155,149 156,149 157,150 138,150 150,150 153,150 154,150 154,151 147,151 147,151 148,151 156,152 149,152 150,153 155,153 155,154 152,154 154,155 164,156 149,156 155,156 155,156 160,157 158,158 152,158 158,158 163,158 163,159 153,159 154,159 156,159 156,159 159,159 169,160 152,160 157,160 158,161 157,162 154,162 160,162 161,162 162,162 172,163 161,163 163,164 157,164 160,164 169,165 162,165 168,165 170,166 157,166 158,166 174,167 164,168 170,168 172,169 165,169 172,170 168,170 169,172 166,172 166,172 171,174 164,174 188,175 164,175 168,175 176,176 177,176 183,177 175,177 177,177 180,178 168,178 173,178 185,182 178,182 183,183 188,185 180,186 185,186 186,186 186,186 187,187 190,188 180,188 183,191 184,193 187,194 187,194 189,196 197,200 186,200 187,204 204,221 221,223 234'); // energy in Wh: actual, predicted
const E_LATER = pairs('132 131,133 135,134 141,135 136,140 138,140 141,144 142,144 147,144 148,145 153,147 143,147 143,147 151,148 149,148 154,148 158,150 148,150 152,150 155,151 149,151 150,151 153,151 155,153 155,153 157,153 160,154 148,155 149,155 152,157 158,157 159,158 146,158 148,158 151,159 153,159 157,160 158,160 163,161 158,161 160,162 162,162 164,163 158,163 159,163 159,163 164,164 160,164 163,165 159,165 161,165 172,166 147,166 159,166 163,166 164,166 167,166 168,166 169,166 170,167 162,167 163,167 164,167 173,167 175,168 155,168 169,168 172,168 190,169 160,170 168,170 169,170 170,170 173,171 165,171 169,171 176,172 154,172 170,173 178,174 170,174 171,174 173,174 175,174 180,174 183,175 172,175 173,175 173,175 178,176 164,176 174,177 164,177 170,177 175,178 171,178 174,179 181,180 173,180 174,180 177,181 178,181 179,181 184,182 175,182 176,182 176,182 178,182 179,183 186,184 170,184 176,184 181,184 182,185 175,186 160,186 176,186 187,188 169,188 179,188 180,188 183,188 184,188 192,189 180,189 180,189 184,190 179,190 197,192 184,192 188,193 177,194 177,194 178,194 193,195 172,195 190,197 181,200 180,200 192,200 193,201 177,201 190,205 187,209 149,211 186,212 194,212 195,213 197,237 165,249 168');
const SLOW = pairs('10.13 0,10.53 0,10.65 0,11.63 1,10.72 1,11.03 1,11.19 1,10.92 0,10.92 1,11.46 1,11.46 1,10.64 0,11.26 1,10.44 0,11.85 1,10.8 0,11.06 0,11.79 1,11.26 1,10.84 1,10.71 0,10.82 0,10.88 0,11.94 1,11.16 0,10.89 0,10.48 0,10.75 0,11.29 1,10.96 0,11.29 0,11.51 0,10.86 1,11.23 0,12.09 1,11.37 1'); // 36 cycles of one gripper: seconds, warned in advance
const FAULT = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,18,0,7,0,0,0,0,0,0,0,0,0,0,0,0,4,1,1,0,0,0,0,0,0,0,0,1,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94,94]; // fault probability in percent, highest of every 8 cycles
const analytics = {
  hint: 'Move across the drawing to step through the four results', note: 'Points and lines are samples from the real model results.',
  T: 22,
  draw(g, w, h, t, u, compact, s) {
    const p = t % this.T, st = u == null || compact ? Math.min(3, Math.floor(p / 5.5)) : Math.min(3, Math.floor(u * 4));
    if (s.st !== st) { s.st = st; s.at = t; }
    const q = clamp((t - s.at) / 3.6), cx = compact ? 0 : 132, cy = 176;
    back(g, w, h);
    if (!compact) { // the gripper that makes the data: scroll plate, three jaws, a part
      const grip = .5 + .5 * Math.cos(t * 2.1), a0 = -Math.PI / 2;
      text(g, 'Gripper at work', 30, 38, 14, C.deep, 700);
      circ(g, cx, cy, 98, C.sky, C.deep, 2.5); circ(g, cx, cy, 88, C.white, C.line, 1.2);
      g.beginPath(); for (let i = 0; i <= 260; i++) { const f = i / 260 * TAU * 3.4, r = 30 + i / 260 * 54; g.lineTo(cx + Math.cos(f + grip * 1.4) * r, cy + Math.sin(f + grip * 1.4) * r); } g.strokeStyle = '#9fc1c0'; g.lineWidth = 4; g.stroke();
      circ(g, cx, cy, 27, heat(.35 + (1 - grip) * .3), C.deep, 1.5);
      for (let i = 0; i < 3; i++) { g.save(); g.translate(cx, cy); g.rotate(a0 + i * TAU / 3); const r = 28 + grip * 20; box(g, 26, -7, 68, 14, 2, '#dbe6e8', C.steel); box(g, r + 6, -14, 34, 28, 4, C.teal, C.deep, 1.5); box(g, r, -10, 9, 20, 2, C.orange, C.deep); g.restore(); }
      const n = Math.floor(t * 2.1 / TAU) % SLOW.length, slow = SLOW[n][0] > 11;
      box(g, 26, 292, 212, 88, 8, C.white, C.line); text(g, `Unit GR-05, cycle ${1003 + n}`, 40, 315, 12.5, C.steel, 600);
      text(g, `${SLOW[n][0].toFixed(2)} s`, 40, 347, 26, slow ? C.rust : C.deep, 800); text(g, slow ? 'slower than 11 s' : 'on time', 40, 368, 12.5, slow ? C.rust : C.ok, 600);
      line(g, [[242, 176], [272, 176]], C.steel, 2); circ(g, 242 + (t * 1.2 % 1) * 30, 176, 4, C.orange);
    }
    const L = compact ? 42 : 322, R = compact ? 386 : 762, T = compact ? 62 : 84, B = compact ? 262 : 352, x0 = compact ? 14 : 280;
    if (!compact) box(g, 276, 20, 500, 372, 8, C.white, C.line);
    const head = (a, b) => { text(g, a, x0 + (compact ? 0 : 14), compact ? 24 : 46, compact ? 15 : 15, C.deep, 700); text(g, b, x0 + (compact ? 0 : 14), compact ? 44 : 66, compact ? 13 : 13, C.rust, 600); };
    line(g, [[L, T], [L, B], [R, B]], C.deep, 1.5);
    if (st < 2) {
      head(st ? 'Energy model on later, unseen cycles' : 'Energy model on random cycles', st ? 'R² 0.50: wear and drift make these harder' : 'R² 0.92: predictions sit close to the line');
      const X = v => L + (v - 110) / 145 * (R - L), Y = v => B - (v - 110) / 145 * (B - T);
      dash(g, [5, 5], () => line(g, [[X(112), Y(112)], [X(248), Y(248)]], C.steel, 1.5));
      E_RANDOM.forEach((a, i) => {
        const b = E_LATER[i], m = ease(clamp(q * 2.2 - i / 260)), f = st ? 1 : ease(clamp(q * 2.4 - i / 130));
        if (f <= 0) return; const v = st ? [mix(a[0], b[0], m), mix(a[1], b[1], m)] : a, off = Math.abs(v[0] - v[1]);
        g.globalAlpha = .8 * f; circ(g, X(v[0]), Y(v[1]) - (1 - f) * 24, compact ? 3 : 4, off > 14 ? C.rust : off > 8 ? C.orange : C.teal); g.globalAlpha = 1;
      });
      text(g, 'actual energy per cycle', R, B + (compact ? 20 : 22), 12, C.steel, 500, 'right');
      if (!compact) { text(g, '110 Wh', L, B + 22, 12, C.steel); g.save(); g.translate(L - 12, T); g.rotate(-Math.PI / 2); text(g, 'predicted', 0, 0, 12, C.steel, 500, 'right'); g.restore(); }
    } else if (st === 2) {
      head('Slowdowns, warned before the cycle starts', 'Slow means longer than 11 s');
      const bw = (R - L - 6) / SLOW.length, Y = v => B - (v - 9.4) / 2.9 * (B - T);
      SLOW.forEach(([v, warn], i) => { const f = ease(clamp(q * 3 - i / 18)); if (!f) return; const x = L + 5 + i * bw, top = mix(B, Y(v), f); box(g, x, top, bw - 2.5, B - top, [2, 2, 0, 0], v > 11 ? C.orange : '#a9c8c6'); if (warn && f > .6) poly(g, [[x + bw / 2 - 1, top - 4], [x + bw / 2 - 6, top - 12], [x + bw / 2 + 4, top - 12]], C.rust); });
      dash(g, [6, 4], () => line(g, [[L, Y(11)], [R, Y(11)]], C.deep, 1.5)); 
      const ly = B + (compact ? 20 : 22); box(g, L, ly - 9, 10, 10, 2, C.orange); text(g, 'slow', L + 15, ly, 12, C.ink); poly(g, [[L + 66, ly], [L + 61, ly - 8], [L + 71, ly - 8]], C.rust); text(g, 'model warned', L + 77, ly, 12, C.ink); text(g, '36 cycles', R, ly, 12, C.steel, 500, 'right');
    } else {
      head('Fault detection on a gripper it never saw', 'Fault starts at cycle 709, confirmed at 738');
      const X = c => L + c / 967 * (R - L), Y = v => B - v / 100 * (B - T), n = Math.max(2, Math.round(q * FAULT.length));
      g.fillStyle = 'rgba(250,134,43,.14)'; if (n * 8 > 709) g.fillRect(X(709), T, X(Math.min(967, n * 8)) - X(709), B - T);
      line(g, FAULT.slice(0, n).map((v, i) => [X(i * 8), Y(v)]), C.teal, 2.6); circ(g, X(Math.min(967, (n - 1) * 8)), Y(FAULT[n - 1]), 5, C.orange, C.white, 2);
      if (n * 8 > 709) { dash(g, [5, 4], () => line(g, [[X(709), T], [X(709), B]], C.rust, 1.6)); text(g, 'pad wear begins', X(709) - 8, T + 14, 12, C.rust, 600, 'right'); }
      if (n * 8 > 745) { circ(g, X(738), Y(94), 9, C.ok, C.white, 2); line(g, [[X(738) - 4, Y(94)], [X(738) - 1, Y(94) + 3.5], [X(738) + 4.5, Y(94) - 3.5]], C.white, 2); }
      text(g, 'probability of a fault', L + 8, T + (compact ? 34 : 14), 12, C.steel); text(g, 'cycle 967', R, B + (compact ? 20 : 22), 12, C.steel, 500, 'right'); text(g, 'cycle 1', L, B + (compact ? 20 : 22), 12, C.steel);
    }
    if (!compact) steps(g, ['Energy model', 'Later cycles', 'Slowdowns', 'Faults'], st, 32, 404, 744);
  },
};

const SCENES = { bending, fatigue, copper, spring, inspect, analytics };

/* ---------- the runner: one clock for every scene, only the ones on screen are drawn ---------- */
const live = new Set(); let raf = 0, last = 0;
function frame(now) {
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000 || .016)); last = now; let any = false;
  const covered = document.querySelector('.ov.open');
  for (const m of live) {
    if (!m.cv.isConnected) { m.io.disconnect(); live.delete(m); continue; }
    if (!m.on || (covered && m.compact)) continue;
    any = true; m.skip = !m.skip; m.t += dt; m.owed += dt; if (m.compact && m.skip) continue; // small ones run at half rate
    m.paint(m.owed); m.owed = 0;
  }
  raf = any || covered ? requestAnimationFrame(frame) : 0;
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
function mount(boxEl, name, compact) {
  const sc = SCENES[name]; if (!sc) return;
  const cv = document.createElement('canvas'), W = compact ? 400 : 800, H = compact ? 300 : 450; cv.className = 'sim'; cv.setAttribute('aria-hidden', 'true'); boxEl.replaceChildren(cv);
  const g = cv.getContext('2d'), m = { cv, compact, on: false, t: compact ? 1.4 : 0, owed: 0, skip: false, u: null, state: {} };
  m.paint = dt => {
    const w = cv.clientWidth; if (!w) return; const px = Math.round(w * Math.min(2, devicePixelRatio || 1));
    if (cv.width !== px) { cv.width = px; cv.height = Math.round(px * H / W); }
    g.setTransform(px / W, 0, 0, px / W, 0, 0); g.lineCap = 'butt'; g.lineJoin = 'round'; g.globalAlpha = 1;
    sc.draw(g, W, H, m.t, m.u, compact, m.state, dt);
  };
  if (!compact && sc.hint) {
    let x0 = 0; // a finger scrubs only when it moves sideways, so scrolling past never makes the scene jump
    const move = e => { if (e.pointerType === 'touch') { if (e.type === 'pointerdown') { x0 = e.clientX; return; } if (Math.abs(e.clientX - x0) < 10) return; } const r = cv.getBoundingClientRect(); m.u = clamp((e.clientX - r.left) / r.width); };
    cv.style.touchAction = 'pan-y'; cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move); cv.addEventListener('pointerleave', () => { m.u = null; });
  }
  m.io = new IntersectionObserver(([e]) => { m.on = e.isIntersecting; if (m.on) { m.paint(.016); wake(); } }); m.io.observe(cv);
  live.add(m);
}

/* ---------- the part on the bench monitor: modelled feature by feature in 3D, then turned around ---------- */
const FEATS = ['Sketch', 'Base plate', 'Boss', 'Bore', 'Ribs', 'Bolt holes'];
function cad(node, { x, y, w, h }) {
  const S = h / 158, cx = x + w * .63, cy = y + h * .7, tilt = .56, st = Math.sin(tilt), ct = Math.cos(tilt), LIGHT = [-.55, .72, .35], T = 17;
  const ring = (r, n) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r]);
  const plate = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sz], c) => Array.from({ length: 6 }, (_, i) => { const q = (c + i / 5) * Math.PI / 2; return [sx * 44 + Math.cos(q) * 12, sz * 28 + Math.sin(q) * 12]; }));
  let t = 0;
  const paint = () => {
    const p = t % T, rot = .7 + t * .42, cr = Math.cos(rot), sr = Math.sin(rot), out = [], hue = '#193c41';
    const spin = (X, Z) => [X * cr - Z * sr, X * sr + Z * cr]; // second value: how near it is to the viewer
    const at = (X, Y, Z, k = S, ox = cx, oy = cy) => { const [a, b] = spin(X, Z); return [+(ox + a * k).toFixed(1), +(oy - (Y * ct - b * st) * k).toFixed(1)]; };
    const P = (X, Y, Z) => at(X, Y, Z).join(' ');
    const tone = (nx, ny, nz, hot) => { const [a, b] = spin(nx, nz), l = clamp(.5 + .55 * (a * LIGHT[0] + ny * LIGHT[1] + b * LIGHT[2])), A = hot ? [205, 92, 24] : [58, 106, 113], B = hot ? [255, 205, 150] : [218, 236, 235]; return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], l))).join()})`; };
    const face = (pts, f, s = hue, sw = .8) => out.push(`<path d="M${pts.join('L')}Z" fill="${f}" stroke="${s}" stroke-width="${sw}" stroke-linejoin="round"/>`);
    const near = (nx, nz) => spin(nx, nz)[1] > 0;
    const wall = (o, y0, y1, hot, inner) => o.forEach(([X, Z], i) => {
      const [X2, Z2] = o[(i + 1) % o.length], L = Math.hypot(Z2 - Z, X - X2) || 1, sg = inner ? -1 : 1, nx = (Z2 - Z) / L * sg, nz = (X - X2) / L * sg;
      if (near(nx, nz)) { const c = tone(nx, .1, nz, hot); face([P(X, y0, Z), P(X2, y0, Z2), P(X2, y1, Z2), P(X, y1, Z)], c, c, .5); }
    });
    const step = p < 1.6 ? 0 : p < 3.2 ? 1 : p < 4.9 ? 2 : p < 6.3 ? 3 : p < 7.7 ? 4 : p < 9.2 ? 5 : 6;
    const sk = span(p, .1, 1.5), hp = 14 * span(p, 1.7, 2.7), hb = 44 * span(p, 3.3, 4.4), bore = 15 * span(p, 5, 5.8), rib = span(p, 6.4, 7.2), hole = 5.5 * span(p, 7.8, 8.5), gone = span(p, 16.2, 16.9);
    for (let i = -4; i <= 4; i++) out.push(`<path d="M${P(i * 20, 0, -80)}L${P(i * 20, 0, 80)}M${P(-80, 0, i * 20)}L${P(80, 0, i * 20)}" stroke="#c4dad8" stroke-width=".6" fill="none"/>`);
    out.push(`<g opacity="${(1 - gone).toFixed(2)}">`);
    if (!hp) {
      const done = sk > .98, pts = plate.slice(0, Math.max(2, Math.round(plate.length * sk))).map(([X, Z]) => at(X, 0, Z));
      out.push(`<path d="M${pts.map(q => q.join(' ')).join('L')}${done ? 'Z' : ''}" fill="${done ? 'rgba(250,134,43,.2)' : 'none'}" stroke="#aa4211" stroke-width="1.8"/>`, ...pts.filter((_, i) => i % 6 === 0).map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.4" fill="#aa4211"/>`));
    } else {
      wall(plate, 0, hp, step === 1); face(plate.map(([X, Z]) => P(X, hp, Z)), tone(0, 1, 0, step === 1));
      if (hole) for (const [X, Z] of [[42, 27], [-42, 27], [-42, -27], [42, -27]]) face(ring(hole, 16).map(([a, b]) => P(X + a, hp, Z + b)), step === 5 ? '#aa4211' : '#24494e');
      const ribs = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([X, Z]) => ({ X, Z, d: spin(X, Z)[1] })).sort((a, b) => a.d - b.d);
      const drawRib = ({ X, Z }) => { // a wedge between boss and plate: far side, sloped top, near side
        const reach = X ? 50 : 35, H = hb * .72 * rib, hot = step === 4, on = (q, s, v) => P(X * q + Z * s, hp + v, Z * q + X * s);
        const side = s => [on(22, s, 0), on(reach, s, 0), on(22, s, H)], n = s => [Z * s, X * s], s0 = near(...n(1)) ? -3.4 : 3.4;
        face(side(s0), tone(...[n(Math.sign(s0))[0], .1, n(Math.sign(s0))[1]], hot));
        face([on(reach, -3.4, 0), on(reach, 3.4, 0), on(22, 3.4, H), on(22, -3.4, H)], tone(X * .6, .8, Z * .6, hot));
        face(side(-s0), tone(n(Math.sign(-s0))[0], .1, n(Math.sign(-s0))[1], hot));
      };
      if (rib) ribs.filter(r => r.d < 0).forEach(drawRib);
      if (hb) {
        const o = ring(24, 36), top = hp + hb; wall(o, hp, top, step === 2); face(o.map(([X, Z]) => P(X, top, Z)), tone(0, 1, 0, step === 2));
        if (bore) { const b = ring(bore, 28), pts = b.map(([X, Z]) => P(X, top, Z)); out.push(`<clipPath id="cadBore"><path d="M${pts.join('L')}Z"/></clipPath><g clip-path="url(#cadBore)">`); face(pts, '#1c3f44'); wall(b, top - 24, top, step === 3, true); out.push('</g>'); face(pts, 'none'); }
      }
      if (rib) ribs.filter(r => r.d >= 0).forEach(drawRib);
      if (step === 6) { // overall length, on whichever long edge faces the viewer
        const z = near(0, 1) ? 54 : -54, a = at(-56, 0, z), b = at(56, 0, z), a0 = P(-56, 0, z * .76), b0 = P(56, 0, z * .76), o = span(p, 9.4, 10) * (1 - span(p, 15.4, 16));
        out.push(`<g opacity="${o.toFixed(2)}" stroke="#aa4211" fill="#aa4211"><path d="M${a0}L${a.join(' ')}M${b0}L${b.join(' ')}M${a.join(' ')}L${b.join(' ')}" stroke-width="1"/><circle cx="${a[0]}" cy="${a[1]}" r="1.8"/><circle cx="${b[0]}" cy="${b[1]}" r="1.8"/><rect x="${(a[0] + b[0]) / 2 - 12}" y="${(a[1] + b[1]) / 2 - 6}" width="24" height="12" rx="3" fill="#fff" stroke-width=".8"/><text x="${(a[0] + b[0]) / 2}" y="${(a[1] + b[1]) / 2 + 3.4}" font-size="9" font-weight="700" text-anchor="middle" stroke="none" font-family="Inter,sans-serif">112</text></g>`);
      }
    }
    out.push('</g>');
    // feature tree, growing as the part does
    out.push(FEATS.map((f, i) => { const on = i === step, Y = y + 24 + i * 17.5; return `<g opacity="${i <= step ? (1 - gone * .8).toFixed(2) : .45}"><rect x="${x + 6}" y="${Y}" width="67" height="15" rx="3" fill="${on ? '#fa862b' : '#fff'}"/><rect x="${x + 10}" y="${Y + 4.5}" width="6" height="6" rx="1.2" fill="${i <= step ? '#193c41' : '#9db3b5'}"/><text x="${x + 20}" y="${Y + 10.8}" font-size="9" font-weight="600" fill="#193c41" font-family="Inter,sans-serif">${f}</text></g>`; }).join(''));
    // axes, and a view cube that turns with the part
    const ax = x + 24, ay = y + h - 17; for (const [v, c] of [[[1, 0, 0], '#aa4211'], [[0, 1, 0], '#1f8a5b'], [[0, 0, 1], '#2f6db5']]) out.push(`<path d="M${ax} ${ay}L${at(...v, 14, ax, ay).join(' ')}" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`);
    const q = (X, Y, Z) => at(X, Y, Z, 9.5, x + w - 22, y + 40).join(' ');
    for (const [X, Z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (near(X, Z)) face([q(X - Z, -1, Z + X), q(X + Z, -1, Z - X), q(X + Z, 1, Z - X), q(X - Z, 1, Z + X)], tone(X, .1, Z));
    face([q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1)], '#fff');
    node.innerHTML = out.join('');
  };
  let on = false, id = 0, lt = 0;
  const loop = now => { if (!on) { id = 0; return; } if (now - lt > 32) { t += Math.min(.06, (now - lt) / 1000); lt = now; paint(); } id = requestAnimationFrame(loop); };
  t = 10.5; paint();
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !id) { lt = performance.now(); id = requestAnimationFrame(loop); } }).observe(node.closest('svg'));
}
const hint = name => [SCENES[name].hint, SCENES[name].note || 'Animated drawing with illustrative values.'].filter(Boolean).join('. ');
window.V2Sims = { mount, hint, cad };
})();
