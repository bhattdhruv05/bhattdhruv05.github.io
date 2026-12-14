/* ID card on a lanyard: it drops in when the profile comes into view, swings on damped springs,
   can be grabbed and thrown, and flips over on a tap (or Enter / Space). */
(() => {
'use strict';
const zone = document.getElementById('lanyard'); if (!zone) return;
const lan = zone.querySelector('.lanyard'), card = zone.querySelector('.idcard');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// state: th = strap angle, ph = card angle relative to the strap, y = drop offset (px); v* = velocities
let th = 0, vth = 0, ph = 0, vph = 0, y = 0, vy = 0;
const K = 26, C = 1.6, K2 = 60, C2 = 4.2, KY = 70, CY = 11;
let drag = null, raf = 0, last = 0, dropped = false;

function render() {
  lan.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${th.toFixed(4)}rad)`;
  card.style.transform = `rotate(${ph.toFixed(4)}rad)`;
}
function step(dt) {
  if (!drag) {
    const ath = -K * th - C * vth;
    vth += ath * dt; th += vth * dt;
    const ay = -KY * y - CY * vy;
    vy += ay * dt; y += vy * dt;
    // the card lags the strap: it is pushed by the strap's swing and pulled back by its own spring
    const aph = -K2 * ph - C2 * vph - ath * .55;
    vph += aph * dt; ph += vph * dt;
  } else {
    const aph = -K2 * ph - C2 * vph - drag.acc * .55;
    vph += aph * dt; ph += vph * dt;
  }
}
function loop(t) {
  let dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
  // small fixed substeps keep the stiff springs stable on slow frames
  while (dt > 0) { const h = Math.min(dt, 1 / 240); step(h); dt -= h; }
  render();
  const still = Math.abs(th) + Math.abs(vth) + Math.abs(ph) + Math.abs(vph) + Math.abs(y) / 50 + Math.abs(vy) / 50 < .0015;
  if (still && !drag) { th = vth = ph = vph = y = vy = 0; render(); raf = 0; return; }
  raf = requestAnimationFrame(loop);
}
const wake = () => { if (reduce) return; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };

// drop in from above the first time the profile is on screen
if (!reduce) {
  y = -760; render();
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting || dropped) return;
    dropped = true; o.disconnect(); vth = .9; wake();
  }, { threshold: .25 }).observe(zone);
}

// pointer passing over the card gives it a nudge, like brushing past a badge
zone.addEventListener('pointermove', e => {
  if (drag || reduce || e.pointerType !== 'mouse') return;
  vth += Math.max(-.25, Math.min(.25, e.movementX * .004)); wake();
});

const pivot = () => { const r = zone.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };
const flip = () => {
  const on = !card.classList.contains('flipped');
  card.classList.toggle('flipped', on); card.setAttribute('aria-pressed', on);
  if (!reduce) { vph += on ? 2.2 : -2.2; wake(); }
};

card.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  const p = pivot(), a = Math.atan2(e.clientX - p.x, e.clientY - p.y);
  drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, a0: a, th0: th, d0: Math.hypot(e.clientX - p.x, e.clientY - p.y), y0: y, moved: false, acc: 0, lt: performance.now(), lth: th };
  card.setPointerCapture(e.pointerId); card.classList.add('grab'); wake();
});
card.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
  drag.moved = true;
  const p = pivot(), a = Math.atan2(e.clientX - p.x, e.clientY - p.y), d = Math.hypot(e.clientX - p.x, e.clientY - p.y);
  const now = performance.now(), dt = Math.max(.008, (now - drag.lt) / 1000);
  const nth = Math.max(-1.25, Math.min(1.25, drag.th0 - (a - drag.a0)));
  const nv = (nth - drag.lth) / dt;
  drag.acc = (nv - vth) / dt * .02; vth = nv; th = nth; drag.lth = nth; drag.lt = now;
  // the strap stretches a little when pulled, never more than a few centimetres
  y = Math.max(-40, Math.min(70, drag.y0 + (d - drag.d0) * .35)); vy = 0;
  if (reduce) render();
});
const release = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const tapped = !drag.moved;
  vth = Math.max(-6, Math.min(6, vth)); drag = null; card.classList.remove('grab');
  if (tapped && e.type === 'pointerup') flip();
  wake();
};
card.addEventListener('pointerup', release);
card.addEventListener('pointercancel', release);
card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
// links on the back of the card stay clickable
card.querySelectorAll('a').forEach(a => a.addEventListener('pointerdown', e => e.stopPropagation()));
card.dataset.cursor = 'drag · flip';
})();
