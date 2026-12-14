/* ID card on a lanyard, moving like a real badge: when the profile scrolls into view it drops onto the strap,
   bounces as if cushioned by a spring, swings a little and settles. Grab it to swing it; tap to flip it. */
(() => {
'use strict';
const zone = document.getElementById('lanyard'); if (!zone) return;
const rig = zone.querySelector('.lanyard'), card = zone.querySelector('.idcard');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// th: lanyard angle about the top anchor; ph: card angle about its clip; y: drop offset (px) on a cushioning spring
let th = 0, vth = 0, ph = 0, vph = 0, y = reduce ? 0 : -220, vy = 0;
const K = 22, C = 1.2, K2 = 60, C2 = 3.6, KY = 75, CY = 7;
let raf = 0, last = 0, dropped = reduce, drag = null, visible = false;

function draw() {
  rig.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${th.toFixed(4)}rad)`;
  card.style.transform = `rotate(${ph.toFixed(4)}rad)`;
}
function step(dt) {
  let ath = 0;
  if (!drag) { ath = -K * Math.sin(th) - C * vth; vth += ath * dt; th += vth * dt; }
  // the card hangs on its own hinge: it lags the strap, then catches up
  const aph = -K2 * Math.sin(ph) - C2 * vph - ath * .35;
  vph += aph * dt; ph += vph * dt;
  if (dropped) { const ay = -KY * y - CY * vy; vy += ay * dt; y += vy * dt; vph -= ay * dt * .0015; }
}
function loop(now) {
  let dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  while (dt > 0) { const h = Math.min(dt, 1 / 240); step(h); dt -= h; }
  draw();
  const calm = Math.abs(th) + Math.abs(vth) + Math.abs(ph) + Math.abs(vph) < .0008 && Math.abs(y) + Math.abs(vy) < .3;
  if (calm && !drag) { th = vth = ph = vph = y = vy = 0; draw(); raf = 0; return; }
  raf = requestAnimationFrame(loop);
}
const wake = () => { if (reduce) { draw(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
draw();

// first time the profile is on screen: drop, cushion, a small swing, then still
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect(); dropped = true; vy = 0; vth = .7; wake();
}, { threshold: .25 }).observe(zone);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(zone);

// scrolling past sways it, like walking with a badge on
let lastY = scrollY;
addEventListener('scroll', () => {
  const d = scrollY - lastY; lastY = scrollY;
  if (!dropped || reduce || !visible || drag) return;
  vph += Math.max(-.6, Math.min(.6, d * .012)); vth += Math.max(-.15, Math.min(.15, d * .002)); wake();
}, { passive: true });

// brushing past with the mouse nudges it
let mx = null;
zone.addEventListener('pointermove', e => {
  if (drag || reduce || e.pointerType !== 'mouse') return;
  if (mx != null) { vth += Math.max(-.2, Math.min(.2, (e.clientX - mx) * .004)); wake(); }
  mx = e.clientX;
});
zone.addEventListener('pointerleave', () => { mx = null; });

// grab and swing: the strap points at the hand; let go and it swings back and settles
const anchor = () => { const r = zone.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };
card.addEventListener('pointerdown', e => {
  if (e.button !== 0 || e.target.closest('a')) return;
  drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, la: th, lt: performance.now() };
  card.setPointerCapture(e.pointerId); wake();
});
card.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
  drag.moved = true; card.classList.add('grab');
  const A = anchor(), a = Math.max(-1, Math.min(1, -Math.atan2(e.clientX - A.x, Math.max(60, e.clientY - A.y))));
  const now = performance.now();
  vth = (a - drag.la) / Math.max(.008, (now - drag.lt) / 1000); drag.la = a; drag.lt = now; th = a;
  if (reduce) draw();
});
const end = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const tap = !drag.moved; drag = null; card.classList.remove('grab');
  vth = Math.max(-3, Math.min(3, vth));
  if (tap && e.type === 'pointerup') flip();
  wake();
};
card.addEventListener('pointerup', end);
card.addEventListener('pointercancel', end);
card.addEventListener('keydown', e => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(); } });

// flip: the card turns over in 3D and the push makes the lanyard swing and bob a little
function flip() {
  const on = !card.classList.contains('flipped');
  card.classList.toggle('flipped', on); card.setAttribute('aria-pressed', on);
  if (!reduce) { vth += on ? .4 : -.4; vph += on ? -1.4 : 1.4; vy += 60; wake(); }
}
card.dataset.cursor = 'drag · flip';
})();
