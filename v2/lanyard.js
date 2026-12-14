/* ID card on a lanyard: it drops in when the profile comes into view, swings on damped springs,
   can be grabbed and thrown, and flips over on a tap (or Enter / Space). */
(() => {
'use strict';
const zone = document.getElementById('lanyard'); if (!zone) return;
const lan = zone.querySelector('.lanyard'), card = zone.querySelector('.idcard');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// state: th = strap angle (rad), ph = card angle relative to the strap, y = drop offset (px); v* = velocities.
// The straps hang from two fixed points at the top and bend toward the clip; the clip and card hang from them.
let th = 0, vth = 0, ph = 0, vph = 0, y = 0, vy = 0;
const K = 22, C = .38, K2 = 85, C2 = 2.2, KY = 140, CY = 3.6, L = 196, PX = 125;
let drag = null, raf = 0, last = 0, dropped = false, visible = false, t0 = performance.now();
const clipEl = zone.querySelector('.clip'), paths = zone.querySelectorAll('.strap path');

function render() {
  const cx = PX - L * Math.sin(th), cy = L * Math.cos(th) + y, dx = cx - PX, dy = cy - L;
  // straps: a slight sag that lags behind the swing, so the fabric looks loose
  const sag = Math.max(-26, Math.min(26, -vth * 14));
  paths[0].setAttribute('d', `M20 0 Q${((20 + cx - 12) / 2 + sag).toFixed(1)} ${(cy / 2).toFixed(1)} ${(cx - 12).toFixed(1)} ${cy.toFixed(1)}`);
  paths[1].setAttribute('d', `M230 0 Q${((230 + cx + 12) / 2 + sag).toFixed(1)} ${(cy / 2).toFixed(1)} ${(cx + 12).toFixed(1)} ${cy.toFixed(1)}`);
  clipEl.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${th.toFixed(4)}rad)`;
  card.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${(th + ph).toFixed(4)}rad)`;
}
function step(dt, t) {
  // a faint draught keeps it from ever hanging dead still
  const breeze = reduce ? 0 : Math.sin(t * .7) * .05 + Math.sin(t * 1.9) * .025;
  let ath = 0;
  if (!drag) {
    ath = -K * Math.sin(th) - C * vth + breeze;
    vth += ath * dt; th += vth * dt;
    vy += (-KY * y - CY * vy) * dt; y += vy * dt;
  } else ath = drag.acc;
  // the card lags the strap: pushed by the strap's swing, pulled back by its own hinge
  const aph = -K2 * Math.sin(ph) - C2 * vph - ath * .14;
  vph += aph * dt; ph = Math.max(-.55, Math.min(.55, ph + vph * dt));
}
function loop(now) {
  let dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  const t = (now - t0) / 1000;
  while (dt > 0) { const h = Math.min(dt, 1 / 240); step(h, t); dt -= h; }
  render();
  raf = (visible || drag) ? requestAnimationFrame(loop) : 0;
}
const wake = () => { if (reduce) { render(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(zone);

// drop in from above the first time the profile is on screen
if (!reduce) {
  y = -760; render();
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting || dropped) return;
    dropped = true; o.disconnect(); vth = 1.15; wake();
  }, { threshold: .25 }).observe(zone);
}

// scrolling the page sways it, the way a badge swings when you walk
let lastY = scrollY;
addEventListener('scroll', () => {
  const d = scrollY - lastY; lastY = scrollY;
  if (!dropped || reduce || !visible) return;
  vth += Math.max(-.5, Math.min(.5, d * .006)); vph += Math.max(-.8, Math.min(.8, d * .014)); vy += Math.max(-160, Math.min(160, d * 2.2)); wake();
}, { passive: true });

// pointer passing over the card gives it a nudge, like brushing past a badge
zone.addEventListener('pointermove', e => {
  if (drag || reduce || e.pointerType !== 'mouse') return;
  vth += Math.max(-.35, Math.min(.35, e.movementX * .006)); wake();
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
  const nth = Math.max(-1.1, Math.min(1.1, -Math.atan2(e.clientX - p.x, Math.max(40, e.clientY - p.y))));
  const nv = (nth - drag.lth) / dt;
  drag.acc = Math.max(-25, Math.min(25, (nv - vth) / dt)); vth = nv; th = nth; drag.lth = nth; drag.lt = now;
  // the strap stretches a little when pulled, never more than a few centimetres
  y = Math.max(-30, Math.min(110, drag.y0 + (d - drag.d0) * .6)); vy = 0;
  if (reduce) render();
});
const release = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const tapped = !drag.moved;
  vth = Math.max(-3.2, Math.min(3.2, vth)); drag = null; card.classList.remove('grab');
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
