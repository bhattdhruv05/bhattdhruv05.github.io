/* ID card on an elastic lanyard. When the profile scrolls into view the card drops softly into place, as if
   just hung round the neck, bounces on the strap and settles. Pull it down and let go to make it spring; tap to flip. */
(() => {
'use strict';
const zone = document.getElementById('lanyard'); if (!zone) return;
const strap = zone.querySelector('.strap'), clip = zone.querySelector('.clip'), card = zone.querySelector('.idcard');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// y: how far the strap is stretched (+) or shortened (-) from rest, in px; vy its speed
let y = reduce ? 0 : -120, vy = 0;
const KY = 90, CY = 6.5, REST = 214;
let raf = 0, last = 0, dropped = reduce, drag = null, visible = false;

function draw() {
  // the strap is fixed at the top and stretches; the clip and card ride on its end
  strap.style.transform = `scaleY(${Math.max(.05, (REST + y) / REST).toFixed(4)})`;
  clip.style.transform = card.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
}
function step(dt) {
  // a pure vertical spring: no swing, just stretch and bounce
  if (dropped && !drag) { vy += (-KY * y - CY * vy) * dt; y += vy * dt; }
}
function loop(now) {
  let dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  while (dt > 0) { const h = Math.min(dt, 1 / 240); step(h); dt -= h; }
  draw();
  const calm = Math.abs(y) + Math.abs(vy) < .3;
  if (calm && !drag) { y = vy = 0; draw(); raf = 0; return; }
  raf = requestAnimationFrame(loop);
}
const wake = () => { if (reduce) { draw(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
draw();

// first time the profile comes into view: a soft drop and a gentle drift before it settles
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect(); dropped = true; vy = 0; wake();
}, { threshold: .3 }).observe(zone);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(zone);

// scrolling past makes it bob on the strap
let lastY = scrollY;
addEventListener('scroll', () => {
  const d = scrollY - lastY; lastY = scrollY;
  if (!dropped || reduce || !visible || drag) return;
  vy += Math.max(-90, Math.min(90, d * 1.2)); wake();
}, { passive: true });

// grab and pull: the strap stretches with the hand; let go and it springs back
card.addEventListener('pointerdown', e => {
  if (e.button !== 0 || e.target.closest('a')) return;
  drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, y0: y, ly: y, lt: performance.now() };
  card.setPointerCapture(e.pointerId); wake();
});
card.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
  drag.moved = true; card.classList.add('grab');
  // elastic: it gives easily at first and stiffens as it stretches
  const pull = e.clientY - drag.sy, ny = pull > 0 ? 150 * Math.tanh(pull / 220) : -40 * Math.tanh(-pull / 120);
  const now = performance.now();
  vy = (ny - drag.ly) / Math.max(.008, (now - drag.lt) / 1000); drag.ly = ny; drag.lt = now; y = drag.y0 + ny; draw();
  if (reduce) draw();
});
const end = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const tap = !drag.moved; drag = null; card.classList.remove('grab');
  vy = Math.max(-600, Math.min(600, vy));
  if (tap && e.type === 'pointerup') flip();
  wake();
};
card.addEventListener('pointerup', end);
card.addEventListener('pointercancel', end);
card.addEventListener('keydown', e => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(); } });

// flip: the card turns over in 3D (CSS) and the lanyard swings a little from the push
function flip() {
  const on = !card.classList.contains('flipped');
  card.classList.toggle('flipped', on); card.setAttribute('aria-pressed', on);
  if (!reduce) { vy += 140; wake(); }
}
card.dataset.cursor = 'pull · flip';
})();
