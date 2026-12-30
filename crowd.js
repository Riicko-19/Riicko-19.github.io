/* The footer crowd: people walk past while a detector tracks them, until it finds Abijith.
   Everything is drawn on one canvas. Heads and some upper bodies come from crowd-art.js;
   legs, swinging arms and plain clothes are drawn here so they can move. */
(function () {
  'use strict';

  var scene = document.getElementById('crowd');
  if (!scene) return;
  var canvas = scene.querySelector('canvas'), ctx = canvas.getContext('2d');
  var status = document.getElementById('hunt'), toggle = document.getElementById('crowd-pause');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var INK = '#141414', PAPER = '#fff', FAR = '#a9a9a5', SHIRT = '#a9c4f8', LOCK = '#1f4fe0';
  var TAU = Math.PI * 2, MID = 460, GROUND = 2800, HIP = 1440, LINE = 17;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t * t * (3 - 2 * t); }
  /* Moves a value towards its target at the same pace on every screen refresh rate. */
  function near(v, to, rate, dt) { return to + (v - to) * Math.exp(-rate * dt); }

  /* ---------- Who is walking ---------- */

  var middle = [
    { top: 'tee', fill: INK, legs: PAPER, hair: 'ShortCurly', beard: 'Full', face: 'Smile', note: 'out for a walk' },
    { hold: 'Coffee', legs: INK, hair: 'Bun', face: 'Calm', note: 'holding coffee' },
    { top: 'stripes', fill: PAPER, legs: INK, hair: 'Long', glasses: 'GlassRound', face: 'Cute', note: 'striped top' },
    { hold: 'Paper', legs: PAPER, hair: 'GrayShort', glasses: 'GlassRoundThick', face: 'OldAged', note: 'reading' },
    { top: 'kurta', fill: PAPER, legs: PAPER, slim: 1, hair: 'Turban', beard: 'FullMedium', face: 'Calm', note: 'wearing a kurta' },
    { hold: 'Device', legs: INK, hair: 'Afro', face: 'Cheeky', note: 'on the phone' },
    { top: 'dress', fill: INK, legs: PAPER, hair: 'MediumBangsFilled', face: 'Smile', note: 'wearing a dress' },
    { hold: 'Geek', legs: INK, hair: 'Twists', glasses: 'GlassClubmaster', face: 'Serious', note: 'on a laptop' },
    { top: 'pack', fill: PAPER, legs: INK, hair: 'Beanie', face: 'Driven', note: 'carrying a backpack' },
    { hold: 'ArmsCrossed', legs: PAPER, hair: 'FlatTop', beard: 'PaintersFilled', face: 'Suspicious', note: 'arms crossed' }
  ];
  var back = [
    { top: 'tee', fill: PAPER, legs: INK, hair: 'Medium', face: 'Smile' },
    { top: 'stripes', fill: PAPER, legs: INK, hair: 'ShavedWavy', face: 'Calm' },
    { hold: 'Gaming', legs: INK, hair: 'ShortMessy', face: 'Driven' },
    { top: 'dress', fill: PAPER, legs: PAPER, hair: 'BunCurly', face: 'Cute' },
    { top: 'kurta', fill: PAPER, legs: PAPER, slim: 1, hair: 'Hijab', face: 'Smile' },
    { top: 'pack', fill: PAPER, legs: INK, hair: 'ShortVolumed', glasses: 'GlassAviator', face: 'Tired' },
    { hold: 'Sweater', legs: INK, hair: 'GrayBun', glasses: 'GlassButterfly', face: 'OldAged' },
    { top: 'tee', fill: INK, legs: PAPER, hair: 'CornRows', face: 'Calm' },
    { hold: 'Device', legs: INK, hair: 'HatHip', face: 'Smile' }
  ];
  var front = [
    { bust: 'Hoodie', hair: 'ShortMessy', face: 'Tired', note: 'needs coffee' },
    { bust: 'StripedShirt', hair: 'LongCurly', face: 'Smile', note: 'having a good day' },
    { bust: 'FurJacket', hair: 'ShortCurly', beard: 'MoustacheThin', glasses: 'SunglassWayfarer', face: 'Smile', note: 'wearing sunglasses' },
    { bust: 'PointingUp', hair: 'LongBangs', glasses: 'GlassRound', face: 'Explaining', note: 'has a question' },
    { bust: 'ButtonShirt', hair: 'GrayShort', beard: 'GrayFull', face: 'EatingHappy', note: 'on the way home' },
    { bust: 'Explaining', hair: 'Buns', face: 'Cute', note: 'explaining' }
  ];
  var ME = { top: 'shirt', fill: SHIRT, legs: INK, hair: 'Pomp', beard: 'Chin', glasses: 'GlassClubmaster', face: 'Smile', wow: 'Smile', me: true };

  /* ---------- Drawing helpers ---------- */

  var art, paths = {}, sprites = {};

  function shapes(kind, name) {
    var key = kind + name;
    if (!paths[key]) paths[key] = art[kind][name][1].map(function (s) { return [s[0], new Path2D(s[1])]; });
    return paths[key];
  }

  /* Detailed drawings are painted once at the size they are shown, then reused every frame. */
  function stamp(c, kind, name, x, y, p) {
    var b = art[kind][name][0], k = p.scale * ratio, key = kind + name + p.ink + k.toFixed(4), s = sprites[key];
    if (!s) {
      var pad = 6, o = document.createElement('canvas');
      o.width = Math.ceil((b[2] - b[0] + pad * 2) * k);
      o.height = Math.ceil((b[3] - b[1] + pad * 2) * k);
      var q = o.getContext('2d');
      q.scale(k, k); q.translate(pad - b[0], pad - b[1]);
      shapes(kind, name).forEach(function (part) { q.fillStyle = part[0] ? p.ink : PAPER; q.fill(part[1], 'evenodd'); });
      s = sprites[key] = { img: o, x: b[0] - pad, y: b[1] - pad, w: o.width / k, h: o.height / k };
    }
    c.drawImage(s.img, x + s.x, y + s.y, s.w, s.h);
  }

  /* A limb is a chain of rounded, tapering pieces. `flat` cuts the last end straight, like a trouser hem. */
  function limb(c, pts, r, grow, flat) {
    for (var i = 0; i < pts.length; i++) {
      var end = i === pts.length - 1;
      if (!(end && flat)) { c.beginPath(); c.arc(pts[i][0], pts[i][1], r[i] + grow, 0, TAU); c.fill(); }
      if (end) break;
      var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      dx /= l; dy /= l;
      var more = flat && i === pts.length - 2 ? grow : 0, r0 = r[i] + grow, r1 = r[i + 1] + grow;
      var bx = b[0] + dx * more, by = b[1] + dy * more;
      c.beginPath();
      c.moveTo(a[0] - dy * r0, a[1] + dx * r0); c.lineTo(bx - dy * r1, by + dx * r1);
      c.lineTo(bx + dy * r1, by - dx * r1); c.lineTo(a[0] + dy * r0, a[1] - dx * r0);
      c.fill();
    }
  }
  function outlined(c, p, pts, r, fill, flat) {
    c.fillStyle = p.ink; limb(c, pts, r, LINE / 2, flat);
    c.fillStyle = tone(p, fill); limb(c, pts, r, -LINE / 2, flat);
  }
  function tone(p, fill) { return fill === INK ? p.ink : fill; }
  function stroke(c, p, d, width, colour) {
    c.strokeStyle = colour || p.ink; c.lineWidth = width; c.lineCap = c.lineJoin = 'round';
    c.stroke(paths[d] || (paths[d] = new Path2D(d)));
  }
  function shape(c, p, d, fill) {
    var path = paths[d] || (paths[d] = new Path2D(d));
    c.fillStyle = tone(p, fill); c.fill(path);
    c.strokeStyle = p.ink; c.lineWidth = LINE; c.lineJoin = 'round'; c.stroke(path);
    return path;
  }

  /* ---------- Walking ---------- */

  /* How a relaxed adult moves through one stride, in degrees at every tenth of the way.
     A stride starts as the heel lands. Thigh and foot are measured against the ground, the knee is its bend. */
  var THIGH = [27, 24, 15, 5, -5, -12, -7, 10, 24, 30], KNEE = [4, 14, 15, 8, 4, 9, 33, 57, 49, 19], FOOT = [19, 3, 0, 0, -3, -18, -48, -50, -19, 11];
  var UPPER = 596, SHIN = 616, SOLE = [[-92, 125], [150, 125], [232, 106]], RAD = Math.PI / 180, STEPS = 96;

  function curve(list, t) {
    t = (t % 1 + 1) % 1 * list.length;
    var i = Math.floor(t), f = t - i, n = list.length, a = list[(i + n - 1) % n], b = list[i % n], c = list[(i + 1) % n], d = list[(i + 2) % n];
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  }

  function soften(list, size) {
    return list.map(function (_, k) {
      var sum = 0, all = 0;
      for (var j = -size; j <= size; j++) { var m = 1 - Math.abs(j) / (size + 1); sum += m * list[(k + j + STEPS) % STEPS]; all += m; }
      return sum / all;
    });
  }
  function at(list, t) { var f = (t % 1 + 1) % 1 * STEPS, i = Math.floor(f); return mix(list[i % STEPS], list[(i + 1) % STEPS], f - i); }

  /* Works out one person's stride. The joint angles give the length and the swing of the lifted leg.
     While a foot is down it is pinned to the ground and the body moves over it at an even speed. */
  function gait(reach, knee) {
    var raw = [], i, k;
    for (i = 0; i < STEPS; i++) {
      var t = i / STEPS, thigh = curve(THIGH, t) * RAD * reach, shin = thigh - curve(KNEE, t) * RAD * knee, tilt = -curve(FOOT, t) * RAD * reach;
      raw.push({ x: UPPER * Math.sin(thigh) + SHIN * Math.sin(shin), y: UPPER * Math.cos(thigh) + SHIN * Math.cos(shin), tilt: tilt });
    }
    var hips = raw.map(function (q, n) {
      return Math.max.apply(null, [q, raw[(n + STEPS / 2) % STEPS]].map(function (o) {
        return Math.max.apply(null, SOLE.map(function (e) { return o.y + e[0] * Math.sin(o.tilt) + e[1] * Math.cos(o.tilt); }));
      }));
    });
    hips = soften(hips, 6);
    /* Half a stride is the distance between the two feet while both are down. */
    var flat = .3 * STEPS, off = Math.round(.61 * STEPS), mid = at(soften(raw.map(function (q) { return q.x; }), 1), .3);
    var length = 2 * (raw[0].x - raw[STEPS / 2].x) * .97, x = [], y = [], tilts = [];
    function pinned(n) {
      var turn = raw[n % STEPS].tilt, pivot = turn > 0 ? 150 : -92, c = Math.cos(turn), d = Math.sin(turn);
      return [mid - length * (n - flat) / STEPS + pivot - pivot * c + 125 * d, -pivot * d - 125 * c];
    }
    function free(n) { var q = raw[n % STEPS]; return [q.x, q.y - hips[n % STEPS]]; }
    var first = pinned(off), start = free(off), land = pinned(0), finish = free(0);
    for (i = 0; i < STEPS; i++) {
      var spot;
      if (i <= off) spot = pinned(i);
      else {
        var e = ease((i - off) / (STEPS - off)); spot = free(i);
        for (k = 0; k < 2; k++) spot[k] += mix(first[k] - start[k], land[k] - finish[k], e);
      }
      x.push(spot[0]); y.push(spot[1]); tilts.push(raw[i].tilt);
    }
    x = soften(x, 2); y = soften(y, 2); tilts = soften(tilts, 2);
    /* The hips ride as high as the two legs allow, smoothed into a gentle rise and fall. */
    var full = UPPER + SHIN - 3, high = x.map(function (_, n) {
      return Math.max.apply(null, [n, (n + STEPS / 2) % STEPS].map(function (m) { return m > off ? -9999 : y[m] - Math.sqrt(full * full - x[m] * x[m]); }));
    });
    var ride = soften(high, 9);
    for (k = 0; k < 4; k++) ride = soften(ride.map(function (h, n) { return Math.max(h, high[n]); }), 5);
    return { x: x, y: y, tilt: tilts, hip: ride.map(function (h) { return GROUND - 26 + h + 4; }), length: length };
  }

  function shoe(c, p, flex) {
    var dark = p.look.legs === PAPER;
    function f(x, y) {
      /* Points beyond the ball turn back up by the amount the heel has lifted. */
      var m = ease(clamp((x - 90) / 90, 0, 1)) * -flex, dx = x - 140, dy = y - 4;
      return m ? [140 + dx * Math.cos(m) - dy * Math.sin(m), 4 + dx * Math.sin(m) + dy * Math.cos(m)] : [x, y];
    }
    function line(points) {
      var o = f(points[0], points[1]); c.moveTo(o[0], o[1]);
      for (var i = 2; i < points.length; i += 6) { var a = f(points[i], points[i + 1]), b = f(points[i + 2], points[i + 3]), d = f(points[i + 4], points[i + 5]); c.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]); }
    }
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = p.ink; c.lineWidth = LINE;
    c.beginPath(); line([-86, -150, -50, -172, 34, -172, 62, -140, 104, -96, 170, -86, 222, -70, 250, -62, 258, -34, 254, -8, 252, 4, 244, 8, 234, 8, 190, 8, 150, 8, 120, 8, 60, 8, -20, 8, -84, 8, -100, 6, -104, -4, -102, -20, -100, -64, -94, -108, -86, -150]); c.closePath();
    c.fillStyle = dark ? p.ink : PAPER; c.fill(); c.stroke();
    c.strokeStyle = dark ? PAPER : p.ink; c.lineWidth = 11;
    c.beginPath(); line(dark ? [-84, -16, 10, -16, 70, -16, 110, -16, 150, -16, 190, -18, 234, -18] : [-92, -26, 10, -26, 70, -26, 110, -26, 150, -26, 200, -28, 248, -28]); c.stroke();
    if (!dark) stroke(c, p, 'M70-128L104-150M104-108L138-130', 11);
  }

  /* One leg at a moment: the ankle comes from the stride, the knee follows from the leg's two bones. */
  function pose(p, t, hipY) {
    var g = p.gait, w = p.walk, ax = at(g.x, t) * w, ay = mix(GROUND - 151, GROUND - 26 + at(g.y, t), w) - hipY, tilt = at(g.tilt, t) * w;
    var d = Math.hypot(ax, ay), most = UPPER + SHIN - 1;
    var bend = Math.acos(clamp((UPPER * UPPER + Math.min(d, most) * Math.min(d, most) - SHIN * SHIN) / (2 * UPPER * Math.min(d, most)), -1, 1)), aim = Math.atan2(ay, ax) - bend;
    return { ax: ax, ay: ay, tilt: tilt, kx: UPPER * Math.cos(aim), ky: UPPER * Math.sin(aim) };
  }

  function leg(c, p, hipX, t, hipY) {
    var q = pose(p, t, hipY), slim = p.look.slim;
    var hip = [hipX, hipY], knee = [hipX + q.kx, hipY + q.ky], ax = hipX + q.ax, ay = hipY + q.ay;
    var hem = [mix(knee[0], ax, .87), mix(knee[1], ay, .87)];

    c.save(); c.translate(ax, ay); c.rotate(q.tilt); c.translate(0, 125);
    outlined(c, p, [[0, -190], [0, -110]], [44, 46], PAPER);
    /* Shoes flex at the ball of the foot while pushing off. */
    var u = (t % 1 + 1) % 1; shoe(c, p, u < .72 ? Math.max(0, q.tilt) * (1 - ease(clamp((u - .6) / .12, 0, 1))) : 0);
    c.restore();

    if (p.look.top === 'dress') { outlined(c, p, [hip, knee, [ax, ay - 30]], [110, 64, 42], PAPER); return; }
    var r = slim ? [130, 86, 64] : [172, 128, 116];
    /* A hairline gap keeps two dark legs readable when they pass each other. */
    c.fillStyle = PAPER; trouser(c, hip, knee, hem, r, LINE / 2 + 7);
    c.fillStyle = p.ink; trouser(c, hip, knee, hem, r, LINE / 2);
    c.fillStyle = tone(p, p.look.legs); trouser(c, hip, knee, hem, r, -LINE / 2);
  }

  /* One trouser leg, with cloth that bends softly at the knee and a straight hem. */
  function trouser(c, hip, knee, hem, r, grow) {
    function side(a, b, s) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return { nx: -dy / l * s, ny: dx / l * s, dx: dx / l, dy: dy / l }; }
    function edge(s) {
      var u = side(hip, knee, s), v = side(knee, hem, s), k = r[1] + grow;
      return [[hip[0] + u.nx * (r[0] + grow), hip[1] + u.ny * (r[0] + grow)],
        [knee[0] + (u.nx + v.nx) / 2 * k, knee[1] + (u.ny + v.ny) / 2 * k],
        [hem[0] + v.nx * (r[2] + grow) + v.dx * grow, hem[1] + v.ny * (r[2] + grow) + v.dy * grow]];
    }
    function part(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; }
    var f = edge(1), g = edge(-1), a = part(f[1], f[0], .62), b = part(f[1], f[2], .62), d = part(g[1], g[2], .62), e = part(g[1], g[0], .62);
    c.beginPath(); c.arc(hip[0], hip[1], r[0] + grow, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(f[0][0], f[0][1]); c.lineTo(a[0], a[1]); c.quadraticCurveTo(f[1][0], f[1][1], b[0], b[1]); c.lineTo(f[2][0], f[2][1]);
    c.lineTo(g[2][0], g[2][1]); c.lineTo(d[0], d[1]); c.quadraticCurveTo(g[1][0], g[1][1], e[0], e[1]); c.lineTo(g[0][0], g[0][1]); c.fill();
  }

  /* Hands hang down from the wrist at 0,0 with the thumb on the right. They are drawn over the end of the
     arm and left open at the wrist, so skin runs from one to the other without a line. */
  var REST = 'M-52-24C-50 14-60 38-63 70C-66 100-65 128-59 150C-54 169-38 171-31 159C-27 183-7 188 2 172C9 188 28 185 33 167C47 169 57 153 56 128L52-24';
  var THUMB = 'M52-24C53 8 69 28 75 56C81 88 78 122 66 129C54 134 47 116 47 98C47 82 42 70 33 60';
  var PALM = 'M-42-34C-41 14-60 42-64 76L-62 100Q0 134 66 108L62 40C52 22 41 8 42-34';
  var DIGITS = [
    [[[48, 40], [90, 70], [120, 110]], [27, 21, 15]], [[[50, 104], [69, 158], [82, 198]], [17, 16, 13]],
    [[[17, 112], [22, 170], [23, 217]], [17, 16, 13]], [[[-16, 108], [-26, 164], [-34, 204]], [17, 15, 13]], [[[-47, 92], [-69, 137], [-85, 169]], [15, 14, 11]]
  ];
  /* Like faces and hair, each hand is painted once and then reused. */
  function hand(c, p, x, y, turn, open, halo) {
    var k = p.scale * ratio * 1.5, key = 'hand' + (halo ? 2 : open ? 1 : 0) + p.ink + k.toFixed(4), s = sprites[key];
    if (!s) {
      s = sprites[key] = document.createElement('canvas');
      s.width = Math.ceil(290 * k); s.height = Math.ceil(320 * k);
      var q = s.getContext('2d'); q.scale(k, k); q.translate(130, 70); drawHand(q, p, open, halo);
    }
    c.save(); c.translate(x, y); c.rotate(-turn); c.drawImage(s, -130, -70, s.width / k, s.height / k); c.restore();
  }
  function drawHand(c, p, open, halo) {
    if (halo) [REST, THUMB].forEach(function (d) { stroke(c, p, d, LINE + 18, PAPER); });
    else if (open) {
      stroke(c, p, PALM, LINE * 2);
      [LINE, 0].forEach(function (grow) {
        c.fillStyle = grow ? p.ink : PAPER; if (!grow) { c.fill(paths[PALM]); c.fillRect(-41, -58, 82, 30); }
        DIGITS.forEach(function (d) { limb(c, d[0], d[1], grow); });
      });
      stroke(c, p, 'M50 92Q22 78 17 38', 11);
    } else {
      [REST, THUMB].forEach(function (d) { stroke(c, p, d, LINE); c.fillStyle = PAPER; c.fill(paths[d]); stroke(c, p, d, LINE); });
      stroke(c, p, 'M-31 159Q-36 134-32 106M2 172Q-3 142 0 110M33 167Q34 142 31 118', 11);
    }
  }

  function arm(c, p, x, y, t, wave, isFar) {
    var fill = p.look.fill, long = p.look.top === 'shirt' || p.look.top === 'kurta';
    /* A raised arm waves from the elbow. */
    var w = p.walk, fwd = -Math.cos(TAU * (t - .035)), late = -Math.cos(TAU * (t - .1));
    var a = mix(.05 + (p.arms * fwd - .05) * w, 2.05, wave), b = mix(.05 + a * (1 - wave) + .1 + (.13 + .2 * (late + 1) / 2) * w, 2.95 + .34 * Math.sin(p.clock * 9), wave);
    var hang = mix(b + .1 * w * -Math.cos(TAU * (t - .16)), b, wave);
    var ex = x + 310 * Math.sin(a), ey = y + 310 * Math.cos(a);
    var wx = ex + 290 * Math.sin(b), wy = ey + 290 * Math.cos(b);
    var arms = [[x, y], [ex, ey], [wx, wy]], r = [96, 74, 50];
    /* A white edge separates a dark sleeve from a dark shirt. */
    if (fill === INK && !isFar) { c.fillStyle = PAPER; limb(c, [[mix(x, ex, .5), mix(y, ey, .5)], [ex, ey], [wx, wy]], [88, 74, 50], LINE / 2 + 9); hand(c, p, wx, wy, hang, false, true); }
    outlined(c, p, arms, r, PAPER);
    hand(c, p, wx, wy, wave > .35 ? b : hang, wave > .35);
    var cut = long ? .93 : .74, cx = long ? mix(ex, wx, cut) : mix(x, ex, cut), cy = long ? mix(ey, wy, cut) : mix(y, ey, cut);
    var sleeve = long ? [[x, y], [ex, ey], [cx, cy]] : [[x, y], [cx, cy]], sr = long ? [98, 80, 62] : [100, 92];
    outlined(c, p, sleeve, sr, fill, true);
    if (p.look.top === 'stripes') {
      c.save(); c.translate(x, y); c.rotate(-a);
      [40, 130, 205].forEach(function (d) { c.fillStyle = p.ink; c.fillRect(-90, d, 180, 24); });
      c.restore();
    }
  }

  /* ---------- Clothes ---------- */

  var BODY = 'M330 580C290 606 190 634 138 706L196 960C184 1150 156 1300 142 1470Q460 1514 790 1465C772 1300 766 1100 762 950L806 716C772 640 680 618 610 585Q470 706 330 580Z';
  var KURTA = 'M330 580C290 606 190 634 138 706L196 960C184 1200 140 1600 116 1960Q300 1990 440 1976L452 1700L466 1976Q640 1986 826 1950C792 1600 768 1200 762 950L806 716C772 640 680 618 610 585Q470 706 330 580Z';

  function torso(c, p) {
    var look = p.look, top = look.top, dark = look.fill === INK, mark = dark ? PAPER : null;
    /* Neck */
    c.fillStyle = PAPER; c.fill(paths.neck || (paths.neck = new Path2D('M378 470Q392 556 330 588Q470 706 612 588Q570 566 584 470Z')));
    stroke(c, p, 'M380 486Q388 560 332 588M582 494Q572 566 610 586', 14);

    if (top === 'dress') {
      var s = p.sway * 60, hem = 'M170 1380C130 1640 ' + Math.round(70 + s) + ' 1860 ' + Math.round(20 + s) + ' 2060Q' + Math.round(470 + s) + ' 2120 ' + Math.round(910 + s) + ' 2050C' + Math.round(860 + s) + ' 1860 800 1640 770 1380Z';
      var skirt = new Path2D(hem); c.fillStyle = tone(p, look.fill); c.fill(skirt); c.strokeStyle = p.ink; c.lineWidth = LINE; c.lineJoin = 'round'; c.stroke(skirt);
      c.save(); c.clip(skirt); c.strokeStyle = mark || p.ink; c.lineWidth = 11; c.lineCap = 'round';
      [260, 440, 640].forEach(function (x, i) { c.beginPath(); c.moveTo(x, 1600 + i % 2 * 90); c.quadraticCurveTo(x - 20 + s * .4, 1840, x - 44 + i * 40 + s, 2010); c.stroke(); });
      c.restore();
    }

    var body = shape(c, p, top === 'kurta' ? KURTA : BODY, look.fill);
    c.save(); c.clip(body);
    if (top === 'stripes') {
      c.fillStyle = p.ink;
      for (var y = 700; y < 1450; y += 96) { c.beginPath(); c.moveTo(100, y); c.quadraticCurveTo(460, y + 34, 820, y - 6); c.lineTo(820, y + 20); c.quadraticCurveTo(460, y + 62, 100, y + 26); c.fill(); }
    } else if (top === 'kurta') {
      c.fillStyle = p.ink;
      for (var ky = 760; ky < 1940; ky += 130) for (var kx = 210 + (ky / 130 | 0) % 2 * 70; kx < 800; kx += 140) { c.beginPath(); c.ellipse(kx, ky, 11, 20, .3, 0, TAU); c.fill(); }
      c.fillStyle = PAPER; c.fillRect(442, 640, 62, 380);
      stroke(c, p, 'M440 650L440 1024L506 1024L506 650', 12);
      [720, 810, 900].forEach(function (by) { c.beginPath(); c.arc(473, by, 10, 0, TAU); c.fillStyle = p.ink; c.fill(); });
    } else if (top === 'shirt') {
      stroke(c, p, 'M486 690C492 940 486 1220 480 1500', 11);
      [780, 910, 1040, 1170, 1300].forEach(function (by) { c.beginPath(); c.arc(512, by, 11, 0, TAU); c.fillStyle = p.ink; c.fill(); });
      stroke(c, p, 'M588 850L716 842L712 980Q652 1010 594 984Z', 11);
      stroke(c, p, 'M250 1180Q300 1230 292 1300M700 1130Q664 1200 676 1270', 11);
    } else {
      stroke(c, p, 'M236 1130Q300 1180 300 1262M716 1090Q668 1170 684 1240', 12, mark);
      stroke(c, p, 'M330 1400Q440 1424 540 1412', 12, mark);
    }
    c.restore();

    if (top === 'shirt') {
      shape(c, p, 'M334 566L292 622L396 742L472 676Z', look.fill);
      shape(c, p, 'M606 568L640 626L560 742L472 676Z', look.fill);
    } else if (top === 'kurta') {
      shape(c, p, 'M330 574Q470 700 612 580L604 624Q470 744 338 620Z', PAPER);
    } else if (top === 'pack') {
      stroke(c, p, 'M300 616C250 760 246 900 258 1040M660 616C716 760 716 900 706 1040', 60);
      stroke(c, p, 'M300 616C250 760 246 900 258 1040M660 616C716 760 716 900 706 1040', 34, '#fff');
    } else if (!dark) {
      stroke(c, p, 'M322 606Q470 744 618 610', 11);
    }
  }

  /* Hides the line where the front arm meets the shoulder, so the sleeve reads as one piece. */
  function shoulder(c, p, by) {
    c.fillStyle = tone(p, p.look.fill);
    c.beginPath(); c.moveTo(212 + by, 680); c.lineTo(330 + by, 652); c.lineTo(322 + by, 812); c.lineTo(236 + by, 826); c.fill();
  }

  /* Upper bodies that already hold something continue down to the waist here. */
  var LOWER = {
    ArmsCrossed: [126, 722, INK], Coffee: [168, 676, PAPER, 1], Device: [172, 690, PAPER, 1, 1], Gaming: [172, 664, PAPER],
    Geek: [160, 664, PAPER], Paper: [160, 744, INK], Sweater: [190, 724, PAPER, 0, 1]
  };
  function holding(c, p) {
    var l = LOWER[p.look.hold], a = l[0], b = l[1];
    if (l[3]) { hand(c, p, 744, 1350, .05); outlined(c, p, [[738, 1080], [742, 1300], [742, 1345]], [56, 54, 56], PAPER, true); }
    shape(c, p, 'M' + a + ' 1100C' + (a - 4) + ' 1240 ' + (a - 18) + ' 1360 ' + (a - 24) + ' 1470Q460 1512 ' + (b + 34) + ' 1464C' + (b + 22) + ' 1340 ' + (b + 4) + ' 1240 ' + b + ' 1100Z', l[2]);
    if (l[4]) { c.fillStyle = p.ink; [[260, 1250], [420, 1210], [580, 1270], [330, 1380], [500, 1360], [660, 1400]].forEach(function (d, i) { c.beginPath(); c.ellipse(d[0], d[1], 10, 20, i, 0, TAU); c.fill(); }); }
    else stroke(c, p, 'M300 1240Q330 1300 322 1360M600 1220Q572 1290 586 1350', 12, l[2] === INK ? PAPER : null);
    stamp(c, 'bust', p.look.hold, 0, 0, p);
  }

  function head(c, p) {
    var look = p.look;
    c.save();
    c.translate(MID, 520); c.rotate(p.nod); c.translate(-MID, -520);
    stamp(c, 'hair', look.hair, 225, 0, p);
    if (look.beard) stamp(c, 'facialHair', look.beard, 348, 338, p);
    stamp(c, 'face', p.wow > .5 ? look.wow || 'Awe' : look.face, 384 + p.lookX, 186 + p.lookY, p);
    if (look.glasses) stamp(c, 'accessories', look.glasses, 272 + p.lookX, 241 + p.lookY, p);
    c.restore();
  }

  function draw(c, p) {
    var look = p.look, t = p.phase, w = p.walk, turn = Math.cos(TAU * t) * w;
    c.save();
    c.translate(p.x, p.y - p.hop); c.scale(p.dir * p.scale, p.scale);
    if (look.bust) {
      var dip = mix(0, at(p.gait.hip, t) - HIP, w);
      c.translate(-MID + 11 * Math.sin(TAU * t) * w, -GROUND);
      c.translate(MID, 1300); c.rotate(.014 * Math.sin(TAU * (t - .05)) * w + p.lean * w); c.translate(-MID, -1300 + dip);
      stamp(c, 'bust', look.bust, 0, 0, p); head(c, p);
      c.restore(); return;
    }
    /* Weight shifts over the standing leg; hips and shoulders turn against each other. */
    var hipY = mix(HIP, at(p.gait.hip, t), w), chest = mix(HIP, at(p.gait.hip, t - .035), w), over = 13 * Math.sin(TAU * t) * w;
    var hips = 20 * turn, shoulders = -26 * Math.cos(TAU * (t - .04)) * w;
    c.translate(-MID, -GROUND);
    function upper(fn) {
      c.save(); c.translate(MID + over, chest); c.rotate(p.lean * w + .013 * Math.sin(TAU * (t - .06)) * w + .008 * Math.sin(TAU * 2 * t) * w); c.translate(-MID, -HIP); fn(); c.restore();
    }
    if (look.top) upper(function () {
      if (look.top === 'pack') { c.save(); c.translate(0, 9 * Math.sin(TAU * (2 * t - .2)) * w); shape(c, p, 'M150 690Q30 700 14 860L20 1180Q30 1290 160 1290L300 1290L300 690Z', INK); c.restore(); }
      arm(c, p, 738 - shoulders, 770, t + .5, p.wave, true);
    });
    leg(c, p, mix(590, 512, w) - hips + over * .5, t + .5, hipY); leg(c, p, mix(345, 410, w) + hips + over * .5, t, hipY);
    upper(function () {
      if (look.hold) { holding(c, p); head(c, p); return; }
      torso(c, p); head(c, p);
      arm(c, p, 200 + shoulders, 772, t, 0, false); shoulder(c, p, shoulders);
    });
    c.restore();
  }

  /* A soft patch under each foot, fading as it lifts. */
  function ground(c, p) {
    if (p.look.bust) return;
    var w = p.walk, hipY = mix(HIP, at(p.gait.hip, p.phase), w), hips = 20 * Math.cos(TAU * p.phase) * w;
    [[mix(590, 512, w) - hips, .5], [mix(345, 410, w) + hips, 0]].forEach(function (f) {
      var q = pose(p, p.phase + f[1], hipY), lift = clamp((GROUND - 26 - (hipY + q.ay + 125)) / 260, 0, 1);
      c.fillStyle = 'rgba(20,20,20,' + (.13 * (1 - lift * .8)).toFixed(3) + ')';
      c.beginPath(); c.ellipse(p.x + p.dir * (f[0] + q.ax + 70 - MID) * p.scale, p.y - 12 * p.scale, 200 * p.scale * (1 - lift * .35), 20 * p.scale, 0, 0, TAU); c.fill();
    });
  }

  /* ---------- The scene ---------- */

  var W = 0, H = 0, ratio = 1, unit = 1, people = [], me, found = false, clock = 0, sweep = -1, pointer = null, running = false, visible = false, paused = false, last = 0, frame = 0, seen = 0;

  function random(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function add(look, lane, size, y, x, dir, rnd) {
    /* People looking at something take shorter, slower steps. */
    var busy = look.hold && look.hold !== 'ArmsCrossed', every = mix(1.22, 1.42, rnd()) + (busy ? .14 : 0), walk = gait(mix(.8, .96, rnd()) - (busy ? .1 : 0), mix(.9, 1.06, rnd()));
    var p = {
      look: look, lane: lane, scale: size / GROUND, size: size, y: y, x: x, dir: dir, every: every, gait: walk, arms: mix(.27, .43, rnd()), lean: mix(.008, .04, rnd()), gaze: busy ? .05 : 0,
      ink: lane === 0 ? FAR : INK, phase: rnd(), walk: 1, nod: 0, lookX: 0, lookY: 0, wow: 0, wave: 0, hop: 0, jump: 0,
      sway: 0, clock: Math.random() * 9, box: null, shown: 0, conf: .9 + Math.random() * .08, checked: false
    };
    people.push(p); return p;
  }

  function build() {
    W = scene.clientWidth; H = scene.clientHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    unit = H / 640; people = []; sprites = {};
    /* This start keeps people spread out, with room around Abijith when the match happens. */
    var rnd = random(977), wide = clamp(W / 1440, 0, 1.4);
    function lane(list, n, index, size, y, jitter) {
      var room = W + size * .8;
      for (var i = 0; i < n; i++) {
        var dir = index === 2 ? -1 : (i * 7 + index) % 3 ? 1 : -1;
        add(list[i % list.length], index, size * (1 + (rnd() - .5) * .07), y + (rnd() - .5) * jitter, -size * .4 + room * (i + .2 + rnd() * .6) / n, dir, rnd);
      }
    }
    lane(back, clamp(Math.round(9 * wide), 4, 12), 0, 300 * unit, 498 * unit, 26 * unit);
    lane(middle, clamp(Math.round(8 * wide), 3, 10), 1, 432 * unit, 598 * unit, 34 * unit);
    lane(front, clamp(Math.round(4 * wide), 2, 6), 2, 800 * unit, 1130 * unit, 30 * unit);
    me = add(ME, 1.5, 500 * unit, 634 * unit, -160 * unit, 1, function () { return .5; });
    me.phase = 0; me.every = 1.16; me.gait = gait(.96, 1); me.speed = me.gait.length * me.scale / me.every;
    me.delay = Math.max(.4, 4.4 - (W / 2 + 160 * unit) / me.speed);
    people.sort(function (a, b) { return a.lane - b.lane || a.y - b.y; });
  }

  function headOf(p) { return { x: p.x, y: p.y - p.hop - p.size * .9 }; }

  function step(dt) {
    clock += dt;
    if (sweep >= 0) { sweep += dt * W / 2.1; if (sweep > W * 1.2) sweep = -2; }
    var target = null, best = 1e9;
    if (pointer) people.forEach(function (p) {
      /* The person nearest the cursor, preferring whoever is drawn in front. */
      var h = headOf(p), half = p.size * .16, dx = Math.abs(pointer.x - p.x), top = h.y - p.size * .1;
      if (dx < half && pointer.y > top && pointer.y < p.y && p.lane >= (target ? target.lane : -1) && dx / half - p.lane < best) { best = dx / half - p.lane; target = p; }
    });

    people.forEach(function (p) {
      var hot = p === target, stop = false;
      p.hot = hot; p.clock += dt;
      var still = false;
      if (p === me) {
        /* Shorter steps on the way in, so the walk settles instead of stopping dead. */
        var left = W / 2 - me.x, calmDown = clamp(left / (me.gait.length * me.scale * .5), 0, 1);
        if (clock <= me.delay) { me.walk = 1; still = true; }
        else if (found) me.walk = near(me.walk, 0, 6, dt);
        else {
          me.walk = near(me.walk, mix(.3, 1, calmDown), 9, dt);
          if (left < 3 * unit) { found = true; me.since = clock; scene.classList.add('found'); say(); }
        }
        me.wave = near(me.wave, found && clock - me.since > .25 && (clock - me.since < 4.4 || hot) ? 1 : 0, 7, dt);
      } else {
        stop = hot && p.lane > 0;
        p.walk = near(p.walk, stop ? 0 : 1, stop ? 6 : 4, dt);
        p.wave = near(p.wave, hot && p.look.top ? 1 : 0, 8, dt);
      }
      if (!still && p.walk > .01) {
        var was = p.phase, pace = p.lane === 2 ? .62 : 1;
        p.phase += dt / p.every * mix(.55, 1, p.walk);
        p.x += p.dir * p.scale * p.walk * pace * p.gait.length * (p.phase - was);
      }
      p.sway = near(p.sway, Math.sin(TAU * p.phase) * p.walk, 9, dt);
      if (p !== me) {
        var edge = p.size * .42;
        if (p.x > W + edge && p.dir > 0) { p.x = -edge; p.shown = 0; p.box = null; }
        if (p.x < -edge && p.dir < 0) { p.x = W + edge; p.shown = 0; p.box = null; }
      }
      if (p.jump > 0) { p.jump = Math.max(0, p.jump - dt / .5); p.hop = Math.sin(Math.PI * p.jump) * p.size * .09; }

      /* Heads turn towards the cursor, or towards Abijith once the detector has found him. */
      var h = headOf(p), at = pointer || (found && p !== me && p.lane > 0 && clock - me.since < 5 ? headOf(me) : null);
      if (p === me && found && !pointer) at = { x: me.x + Math.sin(clock * .5) * 40, y: h.y + 20 };
      var tx = 0, ty = 0, nod = p.gaze + .009 * Math.sin(TAU * (p.phase * 2 - .15)) * p.walk;
      if (at) {
        var ax = clamp((at.x - h.x) / (240 * unit), -1, 1) * p.dir, ay = clamp((at.y - h.y) / (260 * unit), -1, 1);
        tx = ax < 0 ? ax * 40 : ax * 10; ty = ay * 16; nod += (ax > 0 ? ay : -ay * .3) * .07;
      }
      p.lookX = near(p.lookX, tx, 8, dt); p.lookY = near(p.lookY, ty, 8, dt); p.nod = near(p.nod, nod, 10, dt);
      p.wow = hot || p.jump > 0 || (p === me && found && clock - me.since < 4.2) ? 1 : near(p.wow, 0, 5, dt);
      track(p, dt);
    });
  }

  /* ---------- The detector ---------- */

  function goal(p) {
    if (p.lane === 2) { var s = p.scale; return [p.x - 330 * s, p.y - 2830 * s, 660 * s, 640 * s]; }
    var k = p.scale, spread = 350 + 90 * Math.abs(Math.cos(TAU * p.phase)) * p.walk, up = p === me ? 2830 : 2790;
    return [p.x - (spread + (p.dir < 0 ? p.wave * 330 : 0)) * k, p.y - p.hop - up * k, (spread * 2 + p.wave * 330) * k, (up + 20) * k];
  }

  function track(p, dt) {
    var g = goal(p), covered = false, h = headOf(p);
    if (p.lane < 2 && p !== me) people.forEach(function (o) {
      if (o.lane > p.lane && Math.abs(o.x - p.x) < o.size * (o === me ? .09 : .1) && h.y > o.y - o.size && h.y < o.y - o.size * .5) covered = true;
    });
    var inside = p.x > 20 && p.x < W - 20, scanned = sweep === -2 || sweep > p.x;
    var on = inside && scanned && !covered && (p === me ? clock > me.delay : true);
    if (on && !p.box) p.box = [g[0] - g[2] * .3, g[1] - g[3] * .12, g[2] * 1.6, g[3] * 1.24];
    if (p.box) for (var i = 0; i < 4; i++) p.box[i] = near(p.box[i], g[i], 13, dt);
    p.shown = near(p.shown, on ? 1 : 0, on ? 9 : 6, dt);
    if (on && !p.checked) { p.checked = true; seen++; say(); }
    if (Math.random() < dt * 5) p.confTo = p === me ? 0 : .91 + Math.random() * .08;
    if (p === me) p.conf = found ? near(p.conf, .99, 5, dt) : clamp(.42 + .42 * clamp(me.x / (W / 2), 0, 1) + .03 * Math.sin(clock * 11), .3, .88);
    else p.conf = near(p.conf, covered ? .5 : p.confTo || .95, 6, dt);
  }

  function corners(c, b, len, width, colour) {
    var x = b[0], y = b[1], r = x + b[2], d = Math.min(y + b[3], H - width);
    c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'square'; c.lineJoin = 'miter';
    c.beginPath();
    c.moveTo(x, y + len); c.lineTo(x, y); c.lineTo(x + len, y); c.moveTo(r - len, y); c.lineTo(r, y); c.lineTo(r, y + len);
    c.moveTo(r, d - len); c.lineTo(r, d); c.lineTo(r - len, d); c.moveTo(x + len, d); c.lineTo(x, d); c.lineTo(x, d - len);
    c.stroke();
  }

  function tag(c, text, x, y, size, colour) {
    c.font = '600 ' + size + 'px "Space Grotesk", sans-serif'; c.textBaseline = 'middle';
    var w = c.measureText(text).width + size * 1.1, h = size * 1.75;
    x = clamp(x, 4, W - w - 4); y = clamp(y, h + 4, H);
    c.fillStyle = colour; c.fillRect(x, y - h, w, h);
    c.fillStyle = '#fff'; c.fillText(text, x + size * .55, y - h / 2 + size * .06);
  }

  function boxes(c) {
    var small = clamp(12 * Math.sqrt(unit), 10, 13);
    people.forEach(function (p) {
      if (!p.box || p.shown < .02 || p === me) return;
      var quiet = found && !p.hot ? .45 : 1;
      c.globalAlpha = p.shown * (p.lane === 0 && !p.hot ? .5 : quiet);
      corners(c, p.box, p.size * (p.lane === 2 ? .03 : .045), p.hot ? 2.5 : 1.5, INK);
      if (p.hot) tag(c, (p.look.note || 'passing by') + ' ' + p.conf.toFixed(2), p.box[0] - 1, p.box[1] - 1, small + 1, INK);
      else if (p.lane > 0 && !found) tag(c, 'person ' + p.conf.toFixed(2), p.box[0] - 1, p.box[1] - 1, small, INK);
    });
    if (me.box && me.shown > .02) {
      c.globalAlpha = me.shown;
      var pulse = found ? Math.max(0, 1 - (clock - me.since) / .7) : 0;
      if (pulse > 0) { c.globalAlpha = pulse * .8; var g = (1 - pulse) * 60 * unit; corners(c, [me.box[0] - g, me.box[1] - g, me.box[2] + g * 2, me.box[3] + g * 2], me.size * .09, 3, LOCK); c.globalAlpha = me.shown; }
      corners(c, me.box, me.size * .075, found ? 4 : 2, found ? LOCK : INK);
      tag(c, (found ? 'Abijith ' : 'Abijith? ') + me.conf.toFixed(2), me.box[0] - 2, me.box[1] - 2, small + (found ? 5 : 1), found ? LOCK : INK);
    }
    c.globalAlpha = 1;
  }

  function say() { if (status) status.textContent = found ? 'Detected: one Abijith, plenty of strangers.' : 'Looking for Abijith. ' + seen + (seen === 1 ? ' person' : ' people') + ' checked.'; }

  function paint() {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    people.forEach(function (p) { if (p.x > -p.size && p.x < W + p.size) { ground(ctx, p); draw(ctx, p); } });
    if (sweep >= 0 && sweep < W) {
      var g = ctx.createLinearGradient(sweep - 130 * unit, 0, sweep, 0);
      g.addColorStop(0, 'rgba(31,79,224,0)'); g.addColorStop(1, 'rgba(31,79,224,.16)');
      ctx.fillStyle = g; ctx.fillRect(sweep - 130 * unit, 0, 130 * unit, H);
      ctx.fillStyle = LOCK; ctx.fillRect(sweep, 0, 2, H);
    }
    boxes(ctx);
  }

  function tick(now) {
    if (!running) return;
    step(Math.max(0, Math.min((now - last) / 1000 || 0, .05))); last = now;
    paint(); frame = requestAnimationFrame(tick);
  }

  function update() {
    var go = !!art && visible && !paused && !calm.matches && !document.hidden;
    if (go && !running) { running = true; if (sweep === -1) sweep = 0; last = performance.now(); frame = requestAnimationFrame(tick); }
    if (!go && running) { running = false; cancelAnimationFrame(frame); }
  }

  /* With reduced motion on, show the finished picture and leave it still. */
  function still() {
    sweep = -2; clock = 60; found = true; me.since = 0; me.x = W / 2; me.delay = 0; me.wave = 1; me.walk = 0; me.wow = 1; me.conf = .99;
    scene.classList.add('found');
    people.forEach(function (p) { track(p, 10); p.shown = p.box ? 1 : 0; });
    say(); paint();
  }

  function reset() {
    var was = found, w = W;
    if (scene.clientWidth === w && scene.clientHeight === H) return;
    build();
    if (was) { me.x = W / 2; me.delay = 0; me.since = clock - 9; me.walk = 0; me.checked = true; }
    if (calm.matches) still(); else if (!running) paint();
  }

  /* ---------- Starting up and controls ---------- */

  function place(e) { var r = canvas.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; }
  var leave;
  canvas.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') place(e); });
  canvas.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') pointer = null; });
  canvas.addEventListener('pointerdown', function (e) {
    if (!running) return;
    place(e); step(0);
    people.forEach(function (p) { if (p.hot) p.jump = 1; });
    if (e.pointerType !== 'mouse') { clearTimeout(leave); leave = setTimeout(function () { pointer = null; }, 2600); }
  });
  if (toggle) toggle.addEventListener('click', function () {
    paused = !paused; toggle.classList.toggle('still', paused);
    toggle.setAttribute('aria-label', paused ? 'Play the crowd animation' : 'Pause the crowd animation');
    update();
  });
  document.addEventListener('visibilitychange', update);
  if (calm.addEventListener) calm.addEventListener('change', function () { if (art && calm.matches) { running = false; cancelAnimationFrame(frame); still(); } update(); });

  function load() {
    var s = document.createElement('script'); s.src = 'crowd-art.js?v=fb0742d5';
    s.onload = function () { art = window.CROWD_ART; build(); say(); if (calm.matches) still(); else paint(); update(); if (window.ResizeObserver) new ResizeObserver(reset).observe(scene); };
    document.head.appendChild(s);
  }
  if (!('IntersectionObserver' in window)) { visible = true; load(); return; }
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '1400px' }).observe(scene);
  new IntersectionObserver(function (e) { visible = e[0].intersectionRatio > (sweep === -1 ? .4 : 0); update(); }, { threshold: [0, .4, .6] }).observe(scene);
})();
