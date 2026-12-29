/* The drawn portrait in the introduction. The head turns and the eyes follow the cursor. */
(function () {
  'use strict';
  var me = document.getElementById('me');
  if (!me) return;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function all(q) { return Array.prototype.slice.call(me.querySelectorAll(q)); }
  var layers = all('[data-move]').map(function (el) { return [el, Number(el.dataset.move)]; });
  var head = all('.me-head')[0], pupils = all('.me-pupil'), eyes = all('.me-eye'), brows = all('.me-brow'), arms = all('.me-arm');
  var lips = all('.me-lips')[0], gap = all('.me-gap')[0], teeth = all('.me-teeth')[0], line = all('.me-line')[0];

  var x = 0, y = 0, smile = 0, lift = 0, tx = 0, ty = 0, close = false, last = 0, frame = 0, seen = false, since = -1e5;
  var blink = 0, next = 1800, wink = 0, grin = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function near(v, to, rate, dt) { return to + (v - to) * Math.exp(-rate * dt); }

  /* The mouth goes from a slight smile at 0 to a grin at 1. */
  function mouth(s) {
    var wide = 80 + 16 * s, up = 568 - 14 * s, mid = 575 + 3 * s, low = mid + 34 * s;
    function p(l, r) { return (500 - l).toFixed(1) + ' ' + r.toFixed(1); }
    function q(l, r) { return (500 + l).toFixed(1) + ' ' + r.toFixed(1); }
    lips.setAttribute('d', 'M' + p(wide - 10, up + 3) + 'C' + p(46, 562 - 2 * s) + ' ' + p(20, 554) + ' 500 560C' + q(20, 554) + ' ' + q(46, 562 - 2 * s) + ' ' + q(wide - 10, up + 3) + 'C' + q(52, 598 + 18 * s) + ' ' + q(26, 608 + 20 * s) + ' 500 ' + (608 + 20 * s) + 'C' + p(26, 608 + 20 * s) + ' ' + p(52, 598 + 18 * s) + ' ' + p(wide - 10, up + 3) + 'Z');
    var top = 'M' + p(wide, up) + 'Q500 ' + (mid * 2 - up).toFixed(1) + ' ' + q(wide, up);
    var hole = top + 'Q500 ' + (low * 2 - up + 8 * s).toFixed(1) + ' ' + p(wide, up) + 'Z';
    gap.setAttribute('d', hole); line.setAttribute('d', s > .08 ? hole : top);
    teeth.setAttribute('d', s > .08 ? 'M' + p(wide * .86, up + 5) + 'Q500 ' + (mid * 2 - up).toFixed(1) + ' ' + q(wide * .86, up + 5) + 'Q500 ' + (mid * 2 - up + 34 * s).toFixed(1) + ' ' + p(wide * .86, up + 5) + 'Z' : '');
  }

  function paint() {
    layers.forEach(function (l) { l[0].setAttribute('transform', 'translate(' + (x * l[1] * 1.7).toFixed(2) + ' ' + (y * l[1] * 1.15).toFixed(2) + ')'); });
    head.setAttribute('transform', 'translate(' + (x * 9).toFixed(2) + ' ' + (y * 5).toFixed(2) + ') rotate(' + (x * 2.6).toFixed(2) + ' 500 720)');
    pupils.forEach(function (p) { p.setAttribute('transform', 'translate(' + (x * 17).toFixed(2) + ' ' + (y * 9).toFixed(2) + ')'); });
    eyes.forEach(function (e, i) {
      var shut = Math.max(blink, i ? 0 : wink), open = (1 + lift * .1) * (1 - .93 * shut) * (1 - .12 * smile);
      e.setAttribute('transform', 'translate(0 ' + (422 * (1 - open)).toFixed(2) + ') scale(1 ' + open.toFixed(3) + ')');
    });
    brows.forEach(function (b, i) { b.setAttribute('transform', 'translate(0 ' + (-13 * lift + (i ? 0 : 9 * wink)).toFixed(2) + ')'); });
    /* The arms of the glasses run from the turning frame back to the ears. */
    arms.forEach(function (a, i) {
      var s = i ? 1 : -1;
      a.setAttribute('d', 'M' + (500 + s * 178 + x * 22).toFixed(1) + ' ' + (402 + y * 15).toFixed(1) + 'L' + (500 + s * 202 - x * 10).toFixed(1) + ' ' + (412 - y * 7).toFixed(1));
    });
    mouth(smile);
  }

  function tick(now) {
    var dt = clamp((now - last) / 1000, 0, .05); last = now;
    /* With no cursor nearby for a while, he looks around on his own. */
    if (now - since > 3500 && !close) { tx = Math.sin(now / 1900) * .45; ty = Math.sin(now / 2700) * .25; }
    x = near(x, tx, 7, dt); y = near(y, ty, 7, dt);
    smile = near(smile, now < grin ? 1 : close ? .45 : 0, 9, dt);
    lift = near(lift, now < grin ? 1 : close ? .6 : 0, 9, dt);
    wink = near(wink, now < grin - 650 ? 1 : 0, 22, dt);
    next -= dt * 1000;
    if (next < 0) { blink = Math.max(0, 1 - Math.abs(next + 90) / 90); if (next < -180) { blink = 0; next = 2200 + Math.random() * 3200; } }
    paint();
    frame = requestAnimationFrame(tick);
  }

  function look(e) {
    if (!seen) return;
    var r = me.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .37;
    if (!r.width) return;
    var dx = (e.clientX - cx) / (r.width * .95), dy = (e.clientY - cy) / (r.height * .7), far = Math.hypot(dx, dy);
    tx = clamp(dx, -1, 1); ty = clamp(dy, -1, 1);
    if (far > 1) { tx = dx / far; ty = dy / far; }
    close = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    since = performance.now();
    /* With reduced motion on, only the pupils move. */
    if (calm) pupils.forEach(function (p) { p.setAttribute('transform', 'translate(' + (tx * 17).toFixed(2) + ' ' + (ty * 9).toFixed(2) + ')'); });
  }

  paint();
  addEventListener('pointermove', look, { passive: true });
  addEventListener('pointerdown', function (e) {
    look(e);
    if (close && !calm) grin = performance.now() + 1500;
    if (e.pointerType !== 'mouse') setTimeout(function () { close = false; }, 1600);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { close = false; });
  if (!('IntersectionObserver' in window)) { seen = true; if (!calm) frame = requestAnimationFrame(tick); return; }
  new IntersectionObserver(function (e) {
    seen = e[e.length - 1].isIntersecting;
    cancelAnimationFrame(frame);
    if (seen && !calm) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }).observe(me);
})();
