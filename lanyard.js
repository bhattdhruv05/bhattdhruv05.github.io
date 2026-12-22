/* ID card on a lanyard, moving like a real badge: when the profile scrolls into view it drops onto the strap,
   bounces as if cushioned by a spring, swings a little and settles. Grab it to swing it; tap to flip it. */
(() => {
'use strict';
const zone = document.getElementById('lanyard'); if (!zone) return;
const rig = zone.querySelector('.lanyard'), card = zone.querySelector('.idcard');

// th: lanyard angle about the top anchor; ph: card angle about its clip; y: drop offset (px) on a cushioning spring
// ps: the card's twist on its ring (it turns a little edge-on as it swings, like a real badge)
let th = 0, vth = 0, ph = 0, vph = 0, ps = 0, vps = 0, y = -150, vy = 0;
const K = 22, C = 1.6, K2 = 60, C2 = 4.2, K3 = 26, C3 = 2.2, KY = 70, CY = 8.5;
const STILL = document.documentElement.classList.contains('phone'); if (STILL) y = 0; // phones: the card hangs still and only flips
let raf = 0, last = 0, dropped = false, drag = null, visible = false;

function draw() {
  rig.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${th.toFixed(4)}rad)`;
  card.style.transform = `perspective(1100px) rotate(${ph.toFixed(4)}rad) rotateY(${ps.toFixed(4)}rad)`;
  // light slides across the laminate as it tilts
  card.style.setProperty('--sh', `${(50 + (ph + th) * 160 + ps * 120).toFixed(1)}%`);
}
function step(dt) {
  let ath = 0;
  if (!drag) { ath = -K * Math.sin(th) - C * vth; vth += ath * dt; th += vth * dt; }
  // the card hangs on its own hinge: it lags the strap, then catches up
  const aph = -K2 * Math.sin(ph) - C2 * vph - ath * .35;
  vph += aph * dt; ph += vph * dt;
  const aps = -K3 * ps - C3 * vps + (vth + vph) * 2.2;
  vps += aps * dt; ps += vps * dt;
  if (dropped) { const ay = -KY * y - CY * vy; vy += ay * dt; y += vy * dt; vph -= ay * dt * .0008; }
}
function loop(now) {
  let dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  while (dt > 0) { const h = Math.min(dt, 1 / 240); step(h); dt -= h; }
  draw();
  const calm = Math.abs(th) + Math.abs(vth) + Math.abs(ph) + Math.abs(vph) + Math.abs(ps) + Math.abs(vps) < .0008 && Math.abs(y) + Math.abs(vy) < .3;
  if (calm && !drag) { th = vth = ph = vph = ps = vps = y = vy = 0; draw(); raf = 0; return; }
  raf = requestAnimationFrame(loop);
}
const wake = () => { if (!raf && !STILL) { last = performance.now(); raf = requestAnimationFrame(loop); } };
draw();

// first time the profile is on screen: drop, cushion, a small swing, then still
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect(); dropped = true; vy = 0; vth = .34; wake();
}, { threshold: .25 }).observe(zone);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(zone);

// scrolling past sways it, like walking with a badge on
let lastY = scrollY;
addEventListener('scroll', () => {
  const d = scrollY - lastY; lastY = scrollY;
  if (!dropped || !visible || drag) return;
  vph += Math.max(-.45, Math.min(.45, d * .009)); vth += Math.max(-.11, Math.min(.11, d * .0015)); wake();
}, { passive: true });

// brushing past with the mouse nudges it
let mx = null;
zone.addEventListener('pointermove', e => {
  if (drag || e.pointerType !== 'mouse') return;
  if (mx != null) { vth += Math.max(-.2, Math.min(.2, (e.clientX - mx) * .004)); wake(); }
  mx = e.clientX;
});
zone.addEventListener('pointerleave', () => { mx = null; });

// grab and swing: the strap points at the hand; let go and it swings back and settles
const anchor = () => { const r = zone.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + rig.offsetTop }; };
card.addEventListener('pointerdown', e => {
  if (STILL || e.button !== 0 || e.target.closest('a,button')) return;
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
});
const end = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const tap = !drag.moved; drag = null; card.classList.remove('grab');
  vth = Math.max(-2.4, Math.min(2.4, vth));
  if (tap && e.type === 'pointerup') flip();
  wake();
};
card.addEventListener('pointerup', end);
card.addEventListener('pointercancel', end);
const flipBtns = zone.querySelectorAll('.id-flip');
flipBtns.forEach(b => b.addEventListener('click', e => { e.stopPropagation(); flip(); }));

// flip: the card turns over in 3D and the push makes the lanyard swing and bob a little
function flip() {
  const on = !card.classList.contains('flipped');
  card.classList.toggle('flipped', on);
  zone.querySelector('.id-front').inert = on; zone.querySelector('.id-back').inert = !on;
  flipBtns.forEach(b => b.setAttribute('aria-pressed', on));
  vth += on ? .4 : -.4; vph += on ? -1.4 : 1.4; vy += 60; wake();
}
if (STILL) card.addEventListener('click', e => { if (!e.target.closest('a,button')) flip(); });
card.dataset.cursor = 'Drag · flip';
})();
