'use strict';
const Q = new URLSearchParams(location.search),
  cv = document.getElementById('c'),
  X = cv.getContext('2d');
let W, H, k, VW;
const VH = 900;
const { PI, sin, cos, tan, asin, atan2, abs, min, max, sqrt, floor, hypot } = Math,
  TAU = PI * 2,
  R = PI / 180;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  ss = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
let seed = 1;
const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  },
  rr = (a, b) => a + (b - a) * rnd(),
  pick = (a) => a[floor(rnd() * a.length)];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)),
  mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)),
  css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

const mul = (a, b) => a.map((v, i) => v * b[i]);
let stars = [],
  puffs = [],
  mistC,
  P = {},
  LAT = 27.7,
  LNG = 85.3,
  VC = 0,
  FOV = 90,
  HZ = 560,
  PXD = 17;
const E = 23.4397 * R,
  days = (ms) => ms / 864e5 - 0.5 + 2440588 - 2451545;
const side = (d) => (280.16 + 360.9856235 * d) * R + LNG * R;
function altaz(ra, dec, d) {
  const h = side(d) - ra,
    p = LAT * R;
  return {
    alt: asin(sin(p) * sin(dec) + cos(p) * cos(dec) * cos(h)) / R,
    az: (atan2(sin(h), cos(h) * sin(p) - tan(dec) * cos(p)) / R + 180 + 360) % 360,
  };
}
function ecl(l, b, d) {
  return altaz(atan2(sin(l) * cos(E) - tan(b) * sin(E), cos(l)), asin(sin(b) * cos(E) + cos(b) * sin(E) * sin(l)), d);
}
const sunL = (d) => {
  const M = (357.5291 + 0.98560028 * d) * R;
  return M + (1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M)) * R + 102.9372 * R + PI;
};
const sunAt = (ms) => ecl(sunL(days(ms)), 0, days(ms));
function moonAt(ms) {
  const d = days(ms),
    M = (134.963 + 13.064993 * d) * R,
    F = (93.272 + 13.22935 * d) * R,
    l = (218.316 + 13.176396 * d) * R + 6.289 * R * sin(M),
    b = 5.128 * R * sin(F),
    e = l - sunL(d),
    o = ecl(l, b, d);
  o.f = (1 - cos(e) * cos(b)) / 2;
  o.wax = sin(e) > 0;
  return o;
}
const np = (ms) => new Date(ms + 20700000); // read with getUTC*
function riseSet(ms) {
  const n = np(ms),
    d0 = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()) - 20700000;
  let r,
    s,
    p = sunAt(d0).alt + 0.83;
  for (let m = 2; m <= 1440; m += 2) {
    const a = sunAt(d0 + m * 6e4).alt + 0.83;
    if (p < 0 && a >= 0) r = d0 + m * 6e4;
    if (p >= 0 && a < 0) s = d0 + m * 6e4;
    p = a;
  }
  return [r, s];
}
const sx = (az) => {
    let a = az - VC;
    if (a > 180) a -= 360;
    if (a < -180) a += 360;
    return VW / 2 + a * PXD;
  },
  sy = (alt) => HZ - alt * PXD;
/* ---------- light ---------- */
//        alt  top       mid       sunside   antiside  ambient
const KEY = [
  [-18, '#050a1f', '#0b1735', '#16264a', '#13213f', [44, 56, 98]],
  [-12, '#0a1536', '#182a58', '#33406c', '#1d2c52', [54, 66, 110]],
  [-7, '#1a2c62', '#46508a', '#bd6f5e', '#4a5080', [86, 92, 134]],
  [-3, '#34508f', '#8f82a6', '#f3985c', '#a68aa6', [138, 126, 150]],
  [1, '#4d78b4', '#c3ada9', '#ffb868', '#d2b0b2', [206, 172, 150]],
  [7, '#4d8ac6', '#a6c4d6', '#ffe0a8', '#cfd6d8', [250, 226, 192]],
  [18, '#3f82c4', '#82b4dc', '#e9ecdf', '#cfe2ea', [255, 248, 232]],
  [40, '#3577be', '#76aedd', '#d8eaf0', '#cfe5ef', [255, 253, 246]],
].map((r) => r.map((v, i) => (i > 0 && i < 5 ? hex(v) : v)));
let L = {};
function env(ms) {
  const s = sunAt(ms),
    m = moonAt(ms);
  let i = 0;
  while (i < KEY.length - 2 && s.alt > KEY[i + 1][0]) i++;
  const a = KEY[i],
    b = KEY[i + 1],
    t = clamp((s.alt - a[0]) / (b[0] - a[0]));
  let da = abs(((s.az - VC + 540) % 360) - 180),
    side_ = 1 - ss(40, 120, da);
  let top = mix(a[1], b[1], t),
    mid = mix(a[2], b[2], t),
    hor = mix(mix(a[4], b[4], t), mix(a[3], b[3], t), side_),
    amb = mix(a[5], b[5], t);
  const night = 1 - ss(-9, -1, s.alt),
    mo = m.alt > 0 ? ss(0, 14, m.alt) * m.f : 0,
    c = clamp(wx.cloud / 100),
    fogc = wx.code === 45 || wx.code === 48;
  const mth = np(ms).getUTCMonth(),
    winter = mth === 11 || mth <= 1 ? 1 : mth === 10 || mth === 2 ? 0.6 : 0.25,
    hr = np(ms).getUTCHours() + np(ms).getUTCMinutes() / 60;
  const dawnmist =
    (P.mist ?? 1) * winter * (hr < 10 ? ss(-1, 4, hr) * (1 - ss(8, 10.5, hr)) : hr > 17 ? ss(17, 20, hr) * 0.6 : 0);
  const fog = clamp((fogc ? 0.85 : 0) + dawnmist * 0.42);
  if (mo * night > 0) {
    const q = mo * night * (1 - c * 0.6);
    top = mix(top, [26, 46, 96], q * 0.6);
    mid = mix(mid, [46, 72, 126], q * 0.6);
    hor = mix(hor, [88, 112, 156], q * 0.6);
    amb = mix(amb, [104, 126, 176], q * 0.72);
  }
  const lum = (v) => v[0] * 0.3 + v[1] * 0.55 + v[2] * 0.15,
    g = c * c * 0.8 + (fogc ? 0.15 : 0),
    gr = (v) => {
      const l = lum(v) * 0.96;
      return [l * 0.97, l, l * 1.05];
    };
  top = mix(top, mix(gr(mid), gr(top), 0.45), g);
  mid = mix(mid, gr(mid), g);
  hor = mix(hor, gr(hor), g * 0.75);
  amb = mix(
    amb,
    gr(amb).map((v) => v * 0.86),
    g * 0.8,
  );
  if (P.high) {
    top = mix(top, mul(top, [0.62, 0.74, 0.9]), P.high * (1 - night));
    mid = mix(mid, mul(mid, [0.8, 0.9, 1]), P.high * 0.6 * (1 - night));
  }
  if (fogc) {
    const w = mix(hor, mix(mid, gr(mid), 0.7), 0.55);
    top = mix(top, w, 0.72);
    mid = mix(mid, w, 0.85);
    hor = mix(hor, w, 0.5);
    amb = mix(amb, gr(amb), 0.4);
  }
  if (P.g === 'n' && night > 0) {
    const q = night * (1 - c * 0.35);
    amb = mix(amb, [118, 136, 180], 0.62 * q);
    top = mix(top, [16, 30, 70], 0.55 * q);
    mid = mix(mid, [34, 58, 112], 0.6 * q);
    hor = mix(hor, [74, 98, 146], 0.55 * q);
  }
  return {
    fogc,
    ms,
    s,
    m,
    top,
    mid,
    hor,
    amb,
    night,
    mo,
    c,
    fog,
    side: side_,
    hr,
    mth,
    haze: mix(hor, mid, 0.35),
    star: (1 - ss(-13, -5, s.alt)) * (1 - c * 0.92) * (1 - mo * 0.45) * (fogc ? 0.15 : 1),
    low: ss(-8, -1, s.alt) * (1 - ss(6, 24, s.alt)) * (1 - c * 0.75) * (fogc ? 0.45 : 1),
  };
}

/* ---------- layers ---------- */
const mk = (w = W, h = H) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
let LY = {};
let curL = '';
function layer(n, haze, draw, opt = {}) {
  curL = n;
  const c = mk(),
    g = c.getContext('2d');
  g.scale(k, k);
  draw(g);
  LY[n] = { base: c, lit: mk(), haze, ...opt };
}
function relight(l) {
  const g = l.lit.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.clearRect(0, 0, W, H);
  g.drawImage(l.base, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = css(L.amb);
  g.fillRect(0, 0, W, H);
  g.setTransform(k, 0, 0, k, 0, 0);
  const x = sx(L.s.az),
    y = sy(max(L.s.alt, 0));
  if (L.low > 0 && L.side > 0) {
    g.globalCompositeOperation = 'soft-light';
    let q = g.createRadialGradient(x, y, 0, x, y, VW * 0.75);
    q.addColorStop(0, css([255, 190, 90], 0.95 * L.low * L.side));
    q.addColorStop(1, css([255, 140, 60], 0));
    g.fillStyle = q;
    g.fillRect(0, 0, VW, VH);
  }
  if (L.night > 0) {
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = css(mix([20, 30, 62], [44, 62, 108], L.mo), (0.46 - 0.2 * L.mo) * L.night);
    g.fillRect(0, 0, VW, VH);
    const mx = sx(L.m.az);
    if (L.mo > 0.1) {
      g.globalCompositeOperation = 'soft-light';
      const q = g.createRadialGradient(mx, HZ - 120, 0, mx, HZ - 120, VW * 0.8);
      q.addColorStop(0, css([224, 236, 255], 1 * L.mo * L.night));
      q.addColorStop(0.6, css([120, 140, 200], 0.1 * L.night));
      q.addColorStop(1, css([0, 0, 16], 0.8 * L.mo * L.night));
      g.fillStyle = q;
      g.fillRect(0, 0, VW, VH);
    }
  }
  g.globalCompositeOperation = 'source-over';
  const h =
      clamp(l.haze * (1 + L.fog * 1.5) + L.fog * (l.fogk ?? 0.25) + (L.fogc ? 0.1 + (l.fogk ?? 0.25) * 0.55 : 0)) *
      (1 - (L.fogc ? 0.1 : 0.42) * L.night),
    q = g.createLinearGradient(0, HZ - 30, 0, l.hb ?? VH);
  q.addColorStop(0, css(L.haze, h));
  q.addColorStop(0.25, css(L.haze, h * (l.ground ? 0.5 : 1)));
  q.addColorStop(1, css(L.haze, l.ground ? h * 0.05 : h));
  g.fillStyle = q;
  g.fillRect(0, 0, VW, VH);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(l.base, 0, 0);
  g.globalCompositeOperation = 'source-over';
}

/* ---------- painting tools ---------- */
const dot = (g, x, y, r, c) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};
const poly = (g, p, c) => {
  g.fillStyle = c;
  g.beginPath();
  p.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])));
  g.closePath();
  g.fill();
};
const line = (g, p, w, c) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  p.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])));
  g.stroke();
};
const ell = (g, x, y, a, b, c, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
function ridge(g, y0, amp, f, c, x0 = 0, x1 = VW, o = 0) {
  const p = [[x0, VH]];
  for (let x = x0; x <= x1 + 6; x += 6)
    p.push([
      x,
      y0 -
        amp *
          (0.55 +
            0.28 * sin(x * f + o) +
            0.17 * sin(x * f * 2.7 + o * 2) +
            0.09 * sin(x * f * 7.1 + o) +
            0.03 * sin(x * f * 19)),
    ]);
  p.push([x1 + 6, VH]);
  poly(g, p, c);
}
function leafClump(g, x, y, r, cols, n, s) {
  for (let i = 0; i < n; i++) {
    const a = rr(0, TAU),
      q = sqrt(rnd()) * r,
      px = x + cos(a) * q * 1.15,
      py = y + sin(a) * q * 0.8,
      t = clamp(((py - y) / r) * 0.6 + 0.5 + rr(-0.22, 0.22));
    g.fillStyle = cols[min(cols.length - 1, floor((1 - t) * cols.length))];
    g.beginPath();
    g.ellipse(px, py, s * rr(0.7, 1.4), s * rr(0.35, 0.6), rr(0, PI), 0, TAU);
    g.fill();
  }
}
const GREEN = ['#1f3316', '#2b451c', '#3a5a24', '#4d722d', '#668a3a', '#86a34c'],
  SAL = ['#24351c', '#304624', '#42592c', '#586e37', '#728545', '#93984f'];
function treeLine(g, y, h, cols, x0, x1, dens = 1) {
  for (let x = x0; x < x1; x += rr(8, 20) / dens) {
    const r = rr(0.35, 1) * h * 0.5;
    line(
      g,
      [
        [x, y],
        [x + rr(-2, 2), y - r],
      ],
      max(1, r * 0.09),
      '#3a3324',
    );
    leafClump(g, x, y - r * 1.25, r * 0.8, cols, floor(26 + r * 3), max(1.5, r * 0.13));
  }
}
function branch(g, x, y, a, len, w, d, cb, c) {
  const x2 = x + cos(a) * len,
    y2 = y + sin(a) * len;
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo((x + x2) / 2 + rr(-0.09, 0.09) * len, (y + y2) / 2 + rr(-0.09, 0.09) * len, x2, y2);
  g.stroke();
  if (!d) {
    cb && cb(x2, y2);
    return;
  }
  const n = rnd() < 0.4 ? 3 : 2;
  for (let i = 0; i < n; i++)
    branch(
      g,
      x2,
      y2,
      a + (i - (n - 1) / 2) * rr(0.45, 0.85) + rr(-0.14, 0.14),
      len * rr(0.66, 0.84),
      w * 0.66,
      d - 1,
      cb,
      c,
    );
  if (d < 3) cb && cb(x2, y2);
}
function bigTree(g, x, y, h, cols) {
  const tips = [];
  branch(g, x, y, -PI / 2 + 0.05, h * 0.3, h * 0.06, 4, (a, b) => tips.push([a, b]), '#4a3b2a');
  line(
    g,
    [
      [x - h * 0.035, y + 3],
      [x, y - h * 0.12],
      [x + h * 0.04, y + 3],
    ],
    h * 0.03,
    '#43352a',
  );
  tips.sort((a, b) => b[1] - a[1]);
  for (const t of tips) leafClump(g, t[0], t[1], h * 0.115, cols, 120, h * 0.011);
}
function palm(g, x, y, h) {
  const top = [x + h * 0.06, y - h];
  g.strokeStyle = '#5b4a36';
  g.lineWidth = h * 0.03;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + h * 0.01, y - h * 0.5, ...top);
  g.stroke();
  for (let i = 0; i < 13; i++) {
    const a = -PI * 0.95 + (i / 12) * PI * 0.9 + rr(-0.08, 0.08),
      l = h * rr(0.24, 0.33),
      ex = top[0] + cos(a) * l,
      ey = top[1] + sin(a) * l * 0.7 + h * 0.09;
    for (let j = 0; j < 12; j++) {
      const t = j / 12,
        bx = lerp(top[0], ex, t),
        by = lerp(top[1], ey, t) - sin(t * PI) * h * 0.07;
      line(
        g,
        [
          [bx, by],
          [bx + cos(a) * h * 0.03, by + h * 0.055 * (1 - t * 0.4)],
        ],
        h * 0.008,
        pick(['#3d5a26', '#4f702e', '#2e4720']),
      );
    }
  }
}
function bamboo(g, x, y, h) {
  for (let i = 0; i < 26; i++) {
    const l = rr(-0.5, 0.5),
      x2 = x + l * h * 0.75,
      y2 = y - h * rr(0.65, 1);
    g.strokeStyle = pick(['#6f8240', '#5b7035', '#87924c']);
    g.lineWidth = h * 0.012;
    g.beginPath();
    g.moveTo(x + l * h * 0.12, y);
    g.quadraticCurveTo(x + l * h * 0.2, y - h * 0.6, x2, y2);
    g.stroke();
    leafClump(g, x2, y2 + h * 0.05, h * 0.11, GREEN.slice(2), 34, h * 0.02);
  }
}

function buffalo(g, x, y, s, f = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  const c = '#35302d',
    d = '#26221f';
  for (const [a, q] of [
    [-19, d],
    [13, d],
    [-14, c],
    [18, c],
  ])
    poly(
      g,
      [
        [a - 3.4, -17],
        [a + 3.4, -17],
        [a + 2, 0],
        [a - 2, 0],
      ],
      q,
    );
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-25, -30);
  g.bezierCurveTo(-20, -38, 8, -37, 20, -35);
  g.bezierCurveTo(28, -34, 29, -24, 24, -18);
  g.bezierCurveTo(8, -11, -14, -12, -23, -17);
  g.bezierCurveTo(-28, -21, -28, -27, -25, -30);
  g.fill();
  poly(
    g,
    [
      [18, -34],
      [31, -35],
      [33, -24],
      [22, -20],
    ],
    c,
  );
  g.beginPath();
  g.moveTo(28, -37);
  g.lineTo(37, -34);
  g.lineTo(44, -23);
  g.lineTo(39, -20);
  g.lineTo(29, -26);
  g.fill();
  line(
    g,
    [
      [31, -36],
      [24, -42],
      [17, -41],
      [13, -37],
    ],
    2.2,
    '#5b534a',
  );
  ell(g, 28, -32, 5, 2, d, 0.5);
  line(
    g,
    [
      [-25, -29],
      [-29, -18],
      [-28, -9],
    ],
    1.5,
    d,
  );
  ell(g, -6, -32, 15, 3, 'rgba(255,255,255,.07)');
  g.restore();
}
function deer(g, x, y, s, f, graze, stag) {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  const c = '#a06d3c',
    d = '#6d4829',
    l = '#cda673';
  for (const [a, q, b] of [
    [-12.5, d, 1.4],
    [10, d, -1],
    [-15, c, -0.8],
    [12.6, c, 0.8],
  ]) {
    line(
      g,
      [
        [a, -22],
        [a + b * 1.5, -12],
      ],
      3.4,
      q,
    );
    line(
      g,
      [
        [a + b * 1.5, -12],
        [a + b * 0.4, -1],
      ],
      1.9,
      q,
    );
    line(
      g,
      [
        [a + b * 0.4, -1.2],
        [a + b * 0.4 + 0.8, 0],
      ],
      2.2,
      '#33241a',
    );
  }
  const q = g.createLinearGradient(0, -36, 0, -18);
  q.addColorStop(0, '#8a5a30');
  q.addColorStop(0.5, c);
  q.addColorStop(1, l);
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(-18, -31);
  g.bezierCurveTo(-12, -36, -2, -33, 6, -34);
  g.bezierCurveTo(14, -36, 19, -31, 17, -25);
  g.bezierCurveTo(15, -18, 6, -18, -2, -19);
  g.bezierCurveTo(-8, -20, -11, -18, -15, -19);
  g.bezierCurveTo(-20, -22, -21, -28, -18, -31);
  g.fill();
  ell(g, -18.6, -27, 1.7, 4, '#ead9b6', 0.2);
  line(
    g,
    [
      [-19, -29],
      [-21, -24],
    ],
    1.6,
    d,
  );
  g.save();
  g.translate(13, -29);
  g.rotate(graze);
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-6, 3);
  g.bezierCurveTo(-3, -6, 2, -13, 6, -20);
  g.lineTo(11.5, -17);
  g.bezierCurveTo(9, -9, 7, -3, 4, 6);
  g.fill();
  if (stag)
    poly(
      g,
      [
        [2, -1],
        [8, -13],
        [10, -11],
        [6, 3],
      ],
      '#7a5230',
    );
  g.translate(8, -19);
  g.rotate(-graze * 0.52);
  poly(
    g,
    [
      [-3, -3],
      [3, -4.4],
      [12, 0.4],
      [12.4, 2.6],
      [4, 3.6],
      [-2, 3],
    ],
    c,
  );
  poly(
    g,
    [
      [4, 2],
      [12.4, 2.4],
      [5, 3.7],
    ],
    l,
  );
  dot(g, 12, 1.2, 1.1, '#2b1d12');
  dot(g, 3.6, -1.6, 0.85, '#1c120b');
  ell(g, -3.4, -4.4, 4, 1.5, d, 0.5);
  if (stag)
    for (const [o, k2] of [
      [1.6, '#8f7752'],
      [0, '#d3bd92'],
    ])
      for (const P of [
        [
          [0, -4],
          [-6, -12],
          [-7, -21],
          [-1, -29],
        ],
        [
          [0, -5],
          [6, -10],
          [9, -15],
        ],
        [
          [-7, -19],
          [-13, -26],
          [-12, -32],
        ],
        [
          [-5, -24],
          [-7, -34],
        ],
        [
          [-2, -28],
          [3, -35],
        ],
        [
          [-12.4, -26],
          [-17, -30],
        ],
      ])
        line(
          g,
          P.map((v) => [v[0] + o * 1.6, v[1] + o * 0.3]),
          1.35,
          k2,
        );
  g.restore();
  g.restore();
}
function crane(g, x, y, s, f, dip = 0) {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  line(
    g,
    [
      [-1, -22],
      [-2, 0],
    ],
    1,
    '#b98078',
  );
  line(
    g,
    [
      [3, -22],
      [4, 0],
    ],
    1,
    '#b98078',
  );
  g.fillStyle = '#b9bfc4';
  g.beginPath();
  g.moveTo(-17, -23);
  g.bezierCurveTo(-10, -34, 4, -34, 11, -30);
  g.bezierCurveTo(10, -22, -2, -19, -17, -23);
  g.fill();
  ell(g, -13, -23, 7, 2.4, '#8b9298', 0.35);
  g.translate(9, -30);
  g.rotate(dip);
  g.strokeStyle = '#c4c9cd';
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 1);
  g.bezierCurveTo(8, -6, -1, -14, 4, -22);
  g.stroke();
  line(
    g,
    [
      [4, -22],
      [3, -17],
    ],
    2.6,
    '#b0322b',
  );
  dot(g, 4.4, -23, 2.2, '#c0392f');
  line(
    g,
    [
      [6, -23],
      [13, -21.5],
    ],
    1.3,
    '#8d8a72',
  );
  g.restore();
}
function egret(g, x, y, s, f) {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  line(
    g,
    [
      [0, -10],
      [0, 0],
    ],
    0.9,
    '#2c2a28',
  );
  line(
    g,
    [
      [2, -10],
      [2.6, 0],
    ],
    0.9,
    '#2c2a28',
  );
  g.fillStyle = '#fff';
  g.beginPath();
  g.moveTo(-9, -10);
  g.bezierCurveTo(-4, -17, 4, -17, 6, -14);
  g.bezierCurveTo(5, -9, -2, -8, -9, -10);
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 1.7;
  g.beginPath();
  g.moveTo(5, -14);
  g.bezierCurveTo(10, -18, 3, -21, 6, -25);
  g.stroke();
  line(
    g,
    [
      [6, -25],
      [11, -24],
    ],
    1,
    '#e0a52c',
  );
  g.restore();
}
/* ---------- sky ---------- */
const BR =
  `5.92 7.41 .4 r|5.24 -8.2 .1 b|5.42 6.35 1.6 b|5.8 -9.67 2 b|5.53 -.3 2.2 b|5.6 -1.2 1.7 b|5.68 -1.94 1.7 b|5.59 -5.4 2.8 b|6.75 -16.7 -1.4 b|7.65 5.22 .4 w|4.6 16.5 .9 r|5.44 28.6 1.6 b|5.28 46 .1 y|6 44.9 1.9 w|7.58 31.9 1.6 w|7.76 28 1.1 y|6.63 16.4 1.9 w|3.79 24.1 2.9 b|3.77 24.4 3.6 b|3.82 24 3.6 b|3.75 24.1 3.7 b|10.14 11.97 1.35 b|10.33 19.8 2 y|11.82 14.57 2.1 w|11.24 20.5 2.5 w|13.42 -11.2 1 b|14.26 19.2 0 r|14.66 -60.8 0 y|14.06 -60.4 .6 b|12.44 -63.1 .8 b|12.8 -59.7 1.3 b|12.52 -57.1 1.6 r|16.49 -26.4 1 r|16.09 -19.8 2.6 b|16 -22.6 2.3 b|17.56 -37.1 1.6 b|17.62 -43 1.9 w|16.84 -34.3 2.3 y|18.62 38.8 0 b|19.85 8.87 .8 w|20.69 45.3 1.25 w|19.5 28 3 y|20.37 40.3 2.2 w|22.96 -29.6 1.2 w|11.06 61.75 1.8 y|11.03 56.4 2.4 w|11.9 53.7 2.4 w|12.26 57 3.3 w|12.9 56 1.8 w|13.4 54.9 2.2 w|13.79 49.3 1.9 b|.68 56.5 2.2 y|.15 59.1 2.3 w|.95 60.7 2.5 b|1.43 60.2 2.7 w|1.9 63.7 3.4 b|6.4 -52.7 -.7 w|1.63 -57.2 .5 b|9.46 -8.7 2 y|7.14 -26.4 1.8 w|6.98 -29 1.5 b|7.4 -29.3 2.4 b|0.14 29.1 2 b|1.16 35.6 2 r|2.07 42.3 2.1 y|2.12 23.5 2 y|15.58 26.7 2.2 w|5.63 21.1 3 b|4.33 15.6 3.6 y|4.48 15.9 3.4 y|4.48 19.2 3.5 y`
    .split('|')
    .map((s) => s.split(' '));
function buildSky() {
  stars = BR.map((b) => ({
    ra: b[0] * 15 * R,
    dec: b[1] * R,
    m: +b[2],
    c: { r: '255,196,150', b: '196,216,255', w: '240,244,255', y: '255,230,190' }[b[3]],
    p: rnd() * 9,
  }));
  seed = 5;
  for (let i = 0; i < 2300; i++)
    stars.push({
      ra: rr(0, TAU),
      dec: asin(rr(-0.85, 1)),
      m: 3 + rnd() ** 0.45 * 2.6,
      c: pick(['210,222,255', '245,245,255', '255,236,214']),
      p: rr(0, 9),
    });
  // milky way: galactic plane
  for (let i = 0; i < 2600; i++) {
    const l = rr(0, TAU),
      b = (rnd() + rnd() + rnd() - 1.5) * 0.17,
      p = [cos(b) * cos(l), cos(b) * sin(l), sin(b)],
      M = [
        [-0.0549, 0.4941, -0.8677],
        [-0.8734, -0.4448, -0.1981],
        [-0.4838, 0.747, 0.456],
      ],
      v = M.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]);
    stars.push({ ra: atan2(v[1], v[0]), dec: asin(clamp(v[2], -1, 1)), m: 5.3 + rnd(), c: '205,214,245', p: 0, mw: 1 });
  }
  puffs = [];
  seed = 17;
  for (let i = 0; i < 7; i++) {
    const c = mk(640, 260),
      g = c.getContext('2d'),
      flat = i > 4;
    for (let j = 0; j < (flat ? 110 : 420); j++) {
      const t = rr(-1, 1),
        x = 320 + t * 250,
        y = flat
          ? 130 + rr(-22, 22)
          : 172 - (1 - t * t) * rnd() ** 0.8 * (70 + 34 * sin(t * 7 + i) + 20 * sin(t * 13 + i * 2)) + rr(-6, 8),
        r = flat ? rr(18, 60) : rr(9, 42) * (1.1 - abs(t) * 0.6),
        q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(255,255,255,${flat ? 0.07 : 0.14})`);
      q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q;
      g.save();
      g.translate(0, y);
      g.scale(1, flat ? 0.3 : 0.8);
      g.translate(0, -y);
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.restore();
    }
    puffs.push({ b: c, l: mk(640, 260), flat });
  }
  mistC = mk(1400, 200);
  const g = mistC.getContext('2d');
  for (let i = 0; i < 230; i++) {
    const x = rr(0, 1400),
      r = rr(40, 150),
      y = 100 + rr(-34, 34);
    for (const o of [-1400, 0, 1400]) {
      const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
      q.addColorStop(0, 'rgba(255,255,255,.07)');
      q.addColorStop(1, 'rgba(255,255,255,0)');
      g.save();
      g.translate(x + o, y);
      g.scale(1, 0.3);
      g.fillStyle = q;
      g.fillRect(-r, -r, 2 * r, 2 * r);
      g.restore();
    }
  }
}
let skyC,
  cl = [];
function litSky() {
  if (!skyC || skyC.width !== W) skyC = mk();
  const g = skyC.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  const q = g.createLinearGradient(0, 0, 0, HZ + 20);
  q.addColorStop(0, css(L.top));
  q.addColorStop(0.52, css(mix(L.top, L.mid, 0.72)));
  q.addColorStop(0.8, css(mix(L.mid, L.hor, 0.45)));
  q.addColorStop(1, css(L.hor));
  g.fillStyle = q;
  g.fillRect(0, 0, VW, VH);
  const x = sx(L.s.az),
    y = sy(L.s.alt),
    up = ss(-9, 0, L.s.alt),
    dim = 1 - L.c * 0.8;
  if (up > 0 && L.side > 0) {
    g.globalCompositeOperation = 'screen';
    let r = VW * 0.62,
      G = g.createRadialGradient(x, min(y, HZ + 20), 0, x, min(y, HZ + 20), r);
    const w = 1 - ss(8, 30, L.s.alt);
    G.addColorStop(0, css([255, lerp(238, 176, w), lerp(210, 96, w)], 0.8 * up * dim));
    G.addColorStop(0.18, css([255, lerp(236, 142, w), lerp(214, 78, w)], 0.36 * up * dim));
    G.addColorStop(0.5, css([255, 120, 90], 0.12 * up * w * dim));
    G.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = G;
    g.fillRect(0, 0, VW, VH);
  }
  g.globalCompositeOperation = 'source-over';
  if (L.star > 0.02) {
    const d = days(L.ms);
    for (const s of stars) {
      const a = altaz(s.ra, s.dec, d);
      if (a.alt < 0.5 || a.alt > 58) continue;
      const px = sx(a.az),
        py = sy(a.alt);
      if (px < 0 || px > VW || py < -5) continue;
      if (s.mw && s.p < 1) {
        const r = 46;
        const G = g.createRadialGradient(px, py, 0, px, py, r);
        G.addColorStop(0, `rgba(176,190,236,${0.02 * L.star * (P.g === 'n' ? 1.6 : 1)})`);
        G.addColorStop(1, 'rgba(150,170,230,0)');
        g.fillStyle = G;
        g.fillRect(px - r, py - r, 2 * r, 2 * r);
      }
      const ex = ss(0, 14, a.alt),
        al = clamp((s.mw ? 0.32 : lerp(1.05, 0.2, clamp((s.m + 1) / 6.6))) * L.star * ex * (P.g === 'n' ? 1.75 : 1.15));
      if (s.m < 2.2) {
        const r = lerp(8, 3.5, clamp((s.m + 1.4) / 3.6)),
          G = g.createRadialGradient(px, py, 0, px, py, r);
        G.addColorStop(0, `rgba(${s.c},${al * 0.5})`);
        G.addColorStop(1, `rgba(${s.c},0)`);
        g.fillStyle = G;
        g.fillRect(px - r, py - r, 2 * r, 2 * r);
      }
      g.fillStyle = `rgba(${s.c},${al})`;
      g.beginPath();
      g.arc(px, py, s.mw ? 0.85 : lerp(2.1, 0.72, clamp((s.m + 1) / 6)), 0, TAU);
      g.fill();
    }
  }
  if (!litSky.n) {
    const c = mk(256, 256),
      q = c.getContext('2d'),
      d = q.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = Math.random() * 9;
    }
    q.putImageData(d, 0, 0);
    litSky.n = c;
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = g.createPattern(litSky.n, 'repeat');
  g.fillRect(0, 0, W, H);
  g.restore();
  // sun disc
  if (L.s.alt > -1.5 && L.c < 0.85 && x > -80 && x < VW + 80) {
    const w = 1 - ss(2, 16, L.s.alt),
      r = lerp(17, 25, w);
    const G = g.createRadialGradient(x, y, 0, x, y, r * 3.4);
    const c = [255, lerp(250, 206, w), lerp(232, 128, w)];
    G.addColorStop(0, css(c, 1));
    G.addColorStop(0.28, css(c, 1));
    G.addColorStop(0.33, css(c, 0.5));
    G.addColorStop(1, css(c, 0));
    g.fillStyle = G;
    g.globalAlpha = (1 - L.c * 0.7) * (1 - L.fog * 0.35);
    g.beginPath();
    g.arc(x, y, r * 3.4, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
  }
  // moon
  if (L.m.alt > -1) {
    const a = sx(L.m.az),
      b = sy(L.m.alt),
      v = (1 - ss(-6, 8, L.s.alt) * 0.72) * (1 - L.c * 0.75),
      r = 21;
    if (a > -200 && a < VW + 200) {
      g.globalCompositeOperation = 'screen';
      let G = g.createRadialGradient(a, b, r * 0.9, a, b, 260);
      G.addColorStop(0, css([176, 196, 236], 0.55 * L.m.f * v * L.night));
      G.addColorStop(0.22, css([120, 146, 206], 0.2 * L.m.f * v * L.night));
      G.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = G;
      g.fillRect(0, 0, VW, VH);
      g.globalCompositeOperation = 'source-over';
      const lo = 1 - ss(0, 14, L.m.alt),
        mc = mix([250, 248, 238], [255, 206, 140], lo);
      g.save();
      g.translate(a, b);
      g.rotate((L.m.wax ? 1 : -1) * (VC < 180 ? -1 : 1) * -0.6 + (VC < 180 ? -0.5 : 0.5));
      g.globalAlpha = v;
      const f = L.m.f,
        e = (1 - 2 * f) * r,
        d = L.m.wax ? 1 : -1;
      g.beginPath();
      g.arc(0, 0, r, -PI / 2, PI / 2, d < 0);
      g.ellipse(0, 0, abs(e), r, 0, PI / 2, -PI / 2, d > 0 ? e > 0 : e <= 0);
      g.fillStyle = css(mc);
      g.fill();
      g.clip();
      for (const [u, w, z, q] of [
        [-6, -6, 6, 0.16],
        [3, -8, 4.5, 0.14],
        [8, -2, 4, 0.13],
        [-9, 3, 6.5, 0.13],
        [-2, 4, 4, 0.09],
        [5, 9, 3, 0.07],
      ])
        dot(g, u, w, z, css([110, 112, 130], q));
      g.restore();
      g.globalAlpha = 1;
    }
  }
  // cloud sprites tinted by the light
  const cc = mix(
    mix(L.mid, [255, 255, 255], L.night > 0.5 ? 0.05 : 0.72 * ss(-4, 14, L.s.alt)),
    L.hor,
    0.34 + 0.3 * L.low,
  );
  puffs.forEach((p) => {
    const G = p.l.getContext('2d');
    G.globalCompositeOperation = 'source-over';
    G.clearRect(0, 0, 640, 260);
    G.drawImage(p.b, 0, 0);
    G.globalCompositeOperation = 'source-in';
    const q = G.createLinearGradient(0, 40, 0, 220),
      hi = mix(
        cc,
        L.low > 0.2 && L.side > 0.3 ? [255, 170, 130] : [255, 255, 255],
        L.night > 0.5 ? 0.05 + L.mo * 0.1 : 0.35,
      ),
      lo = mix(cc, L.top, 0.32);
    q.addColorStop(0, css(L.low > 0.3 ? lo : hi));
    q.addColorStop(1, css(L.low > 0.3 ? hi : lo));
    G.fillStyle = q;
    G.fillRect(0, 0, 640, 260);
  });
}
function clouds(t) {
  const n = Math.round(lerp(0, 17, clamp(L.c * 1.15)));
  if (!cl.length) {
    seed = 77;
    for (let i = 0; i < 17; i++) cl.push({ x: rnd(), y: rr(0.04, 0.72), z: rr(0.7, 1.6), s: i % 7, v: rr(0.6, 1.3) });
  }
  for (let i = 0; i < n; i++) {
    const c = cl[i],
      w = 640 * c.z * 1.15,
      span = VW + w * 2;
    let x = ((c.x * span + t * c.v * (0.8 + wx.wind * 0.16)) % span) - w,
      y = c.y * HZ * 0.86 - 60;
    X.globalAlpha = lerp(0.95, 0.5, c.y) * (L.night > 0.6 ? 0.55 : 0.85) * (L.fogc ? 0.22 : 1);
    X.drawImage(puffs[c.s].l, x, y, w, 260 * c.z * (1 - c.y * 0.45));
  }
  X.globalAlpha = 1;
}
function mist(y, h, a, sp, t, o = 0) {
  if (a < 0.02) return;
  a *= 1 - (L.fogc ? 0.15 : 0.45) * L.night;
  X.globalAlpha = clamp(a);
  const w = 1400 * 1.35;
  let x = -((t * sp + o) % w);
  if (!mistL) return;
  for (; x < VW; x += w) X.drawImage(mistL, x, y - h / 2, w + 1, h);
  X.globalAlpha = 1;
}
let mistL;
function litMist() {
  mistL = mistL || mk(1400, 200);
  const g = mistL.getContext('2d');
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, 1400, 200);
  g.drawImage(mistC, 0, 0);
  g.drawImage(mistC, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = css(mix(L.haze, [255, 255, 255], 0.12 + 0.1 * (1 - L.night)));
  g.fillRect(0, 0, 1400, 200);
}

function flock(t, y0, dir, per, off, n, col) {
  const u = ((t + off) % per) / 70;
  if (u > 1) return;
  const x = dir > 0 ? lerp(-120, VW + 160, u) : lerp(VW + 120, -160, u),
    y = y0 - u * 46 + sin(u * 9) * 8;
  X.strokeStyle = col;
  X.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const s = i & 1 ? 1 : -1,
      r = (i + 1) >> 1,
      bx = x - dir * r * 17,
      by = y + s * r * 7 + sin(t * 0.7 + i) * 2,
      f = sin(t * 6.5 + i * 1.1) * 4.6;
    X.lineWidth = 1.7;
    X.beginPath();
    X.moveTo(bx - 7, by - f);
    X.quadraticCurveTo(bx - 2.5, by - 1.2, bx, by);
    X.quadraticCurveTo(bx + 2.5, by - 1.2, bx + 7, by - f);
    X.stroke();
  }
}
const sm = [];
function smoke(t, x, y, a, w = 1) {
  if (a < 0.02) return;
  for (let i = 0; i < 16; i++) {
    const u = (t * 0.045 + i / 16) % 1,
      px = x + u * u * 150 * w * (0.5 + wx.wind * 0.05) + sin(u * 6 + i * 1.7 + t * 0.15) * 9 * u,
      py = y - u * 165,
      r = 6 + u * 38;
    const q = X.createRadialGradient(px, py, 0, px, py, r);
    q.addColorStop(0, css(mix(L.haze, [235, 235, 240], 0.25 * (1 - L.night)), a * 0.26 * (1 - u) * min(1, u * 7)));
    q.addColorStop(1, css(L.haze, 0));
    X.fillStyle = q;
    X.fillRect(px - r, py - r, 2 * r, 2 * r);
  }
}
function tint(fn, x, y, w, h) {
  // draw a moving figure, then light it like everything else
  const c = tint.c || (tint.c = mk(700, 500)),
    g = c.getContext('2d');
  if (w * k > 700 || h * k > 500) {
    c.width = max(700, w * k);
    c.height = max(500, h * k);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, c.width, c.height);
  g.setTransform(k, 0, 0, k, -x * k, -y * k);
  fn(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  const a = L.amb;
  g.fillStyle = css(mix([12, 14, 22], L.haze, 0.12), clamp(1 - ((a[0] + a[1] + a[2]) / 765) * 0.95));
  g.fillRect(0, 0, c.width, c.height);
  if (L.fogc) {
    g.fillStyle = css(L.haze, 0.42);
    g.fillRect(0, 0, c.width, c.height);
  }
  if (L.night > 0) {
    g.fillStyle = css(mix([22, 30, 56], [52, 66, 104], L.mo), 0.86 * L.night);
    g.fillRect(0, 0, c.width, c.height);
  }
  X.drawImage(c, 0, 0, w * k, h * k, x, y, w, h);
}
const glow = (x, y, r, c, a) => {
  const q = X.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, `rgba(${c},${a})`);
  q.addColorStop(0.3, `rgba(${c},${a * 0.28})`);
  q.addColorStop(1, `rgba(${c},0)`);
  X.fillStyle = q;
  X.fillRect(x - r, y - r, 2 * r, 2 * r);
};
const put = (n) => {
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.drawImage(LY[n].lit, 0, 0);
  X.setTransform(k, 0, 0, k, 0, 0);
};
const DUR = (h, a, b, e = 0.5) => ss(a - e, a + e, h) * (1 - ss(b - e, b + e, h));
let vig;
function finish(t) {
  // light bloom, rain, vignette
  if (L.low > 0 && L.side > 0) {
    X.globalCompositeOperation = 'screen';
    const x = sx(L.s.az),
      y = sy(max(L.s.alt, -1)),
      q = X.createRadialGradient(x, y, 0, x, y, VW * 0.42);
    q.addColorStop(0, css([255, 176, 96], 0.34 * L.low * L.side));
    q.addColorStop(0.35, css([255, 140, 80], 0.11 * L.low * L.side));
    q.addColorStop(1, 'rgba(0,0,0,0)');
    X.fillStyle = q;
    X.fillRect(0, 0, VW, VH);
    X.globalCompositeOperation = 'source-over';
  }
  const rain = (wx.code >= 51 && wx.code <= 67) || (wx.code >= 80 && wx.code <= 82) || wx.code >= 95;
  if (rain) {
    const n = wx.code < 56 ? 110 : wx.code === 61 || wx.code === 80 ? 220 : 420;
    X.strokeStyle = css(mix(L.haze, [255, 255, 255], 0.4), 0.32);
    X.lineWidth = 1.1;
    X.beginPath();
    for (let i = 0; i < n; i++) {
      const x = (i * 397.3 + t * -60) % (VW + 80),
        y = ((i * 211.7 + t * (1050 + (i % 7) * 50)) % (VH + 60)) - 40;
      X.moveTo(x + (x < 0 ? VW + 80 : 0), y);
      X.lineTo(x + (x < 0 ? VW + 80 : 0) - 3, y + 24);
    }
    X.stroke();
  }
  if (wx.code >= 95 && sin(t * 0.37) * sin(t * 1.13) > 0.93 && sin(t * 31) > 0) {
    X.fillStyle = 'rgba(210,220,255,.25)';
    X.fillRect(0, 0, VW, VH);
  }
  if (!vig || vig.width !== W) {
    vig = mk();
    const g = vig.getContext('2d'),
      q = g.createRadialGradient(W / 2, H * 0.52, H * 0.45, W / 2, H * 0.52, hypot(W, H) * 0.56);
    q.addColorStop(0, 'rgba(0,0,10,0)');
    q.addColorStop(1, 'rgba(0,0,10,.42)');
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
  }
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.drawImage(vig, 0, 0);
}
function sky(t) {
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.drawImage(skyC, 0, 0);
  X.setTransform(k, 0, 0, k, 0, 0);
  if (L.star > 0.3) {
    const d = days(L.ms);
    for (let i = 0; i < 40; i++) {
      const s = stars[i];
      if (!s.q || s.q.at !== L.ms) {
        const a = altaz(s.ra, s.dec, d);
        s.q = { at: L.ms, x: sx(a.az), y: sy(a.alt), ok: a.alt > 2 && a.alt < 56 };
      }
      if (s.q.ok) {
        const a = 0.5 + 0.5 * sin(t * (2 + s.p * 0.4) + s.p * 7);
        X.fillStyle = `rgba(${s.c},${a * 0.55 * L.star})`;
        X.beginPath();
        X.arc(s.q.x, s.q.y, 2.3, 0, TAU);
        X.fill();
      }
    }
    const m = (t % 97) / 1.1;
    if (m < 1) {
      const n = floor(t / 97),
        a = (((n * 733) % 97) / 97) * VW,
        b = 60 + ((n * 311) % 53) * 3,
        x = a + m * 230,
        y = b + m * 80,
        q = X.createLinearGradient(x - 90, y - 31, x, y);
      q.addColorStop(0, 'rgba(255,255,255,0)');
      q.addColorStop(1, `rgba(255,255,255,${0.85 * sin(m * PI) * L.star})`);
      X.strokeStyle = q;
      X.lineWidth = 1.8;
      X.beginPath();
      X.moveTo(x - 90, y - 31);
      X.lineTo(x, y);
      X.stroke();
    }
  }
  clouds(t);
}
const nd = (s) => String(s).replace(/\d/g, (d) => '०१२३४५६७८९'[d]),
  hm = (ms) => {
    const n = np(ms);
    return nd(n.getUTCHours() + ':' + String(n.getUTCMinutes()).padStart(2, '0'));
  },
  DAY = ['आइतबार', 'सोमबार', 'मङ्गलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'];
function crop(ms) {
  const n = np(ms),
    d = (n.getUTCMonth() + 1) * 100 + n.getUTCDate();
  if (d >= 1120 || d < 212)
    return {
      n: 'mustard',
      h: ['#f6d626', '#eac314', '#ffe95c', '#d9ae12', '#fbdf3a'],
      g: ['#5f7d2a', '#75923a', '#4c6a22'],
      b: '#8c9a30',
      d: 0.78,
    };
  if (d < 322)
    return { n: 'wheat', h: ['#7fae45', '#93bd52', '#6a9a3a'], g: ['#4f7d2c', '#5f8e35'], b: '#5d8a33', d: 0.6 };
  if (d < 425)
    return { n: 'ripe wheat', h: ['#dcb65a', '#e8c670', '#cda348'], g: ['#b48f42', '#a3813c'], b: '#b9944a', d: 0.7 };
  if (d < 615)
    return { n: 'sugarcane', h: ['#8fae4e', '#a6be5e', '#7c9c42'], g: ['#5e7f34', '#6d8d3c'], b: '#8a8648', d: 0.55 };
  if (d < 1008)
    return { n: 'paddy', h: ['#5fae3e', '#79c04b', '#4b9a34'], g: ['#3c8130', '#4a9138'], b: '#3f8a34', d: 0.6 };
  return { n: 'ripe paddy', h: ['#d9b84a', '#e6ca62', '#c6a23c'], g: ['#94963a', '#a99c40'], b: '#b0a044', d: 0.72 };
}

let fg = [];
function foreground(t, amp) {
  for (const f of fg) {
    const s = fg.lit[f.s],
      w = (s.width / k) * f.z,
      h = (s.height / k) * f.z,
      b = (sin(t * 0.8 + f.x * 0.006 + f.p * 0.12) + 0.45 * sin(t * 1.9 + f.p + f.x * 0.02)) * amp * f.z;
    X.save();
    X.translate(f.x, f.y);
    X.transform(1, 0, b * 0.012, 1, 0, 0);
    X.drawImage(s, -w / 2, -h, w, h);
    X.restore();
  }
}
function relightFg() {
  fg.sp.forEach((b, i) => {
    const c = fg.lit[i],
      g = c.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(b, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = css(L.amb.map((v) => v * 0.94));
    g.fillRect(0, 0, c.width, c.height);
    if (L.night > 0) {
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = css(mix([18, 28, 56], [46, 62, 104], L.mo), (0.42 - 0.16 * L.mo) * L.night);
      g.fillRect(0, 0, c.width, c.height);
      if (L.mo > 0.1) {
        const q = g.createLinearGradient(0, 0, 0, c.height);
        q.addColorStop(0, css([206, 222, 255], 0.75 * L.mo * L.night));
        q.addColorStop(0.6, css([90, 110, 170], 0));
        g.globalCompositeOperation = 'soft-light';
        g.fillStyle = q;
        g.fillRect(0, 0, c.width, c.height);
      }
    }
    if (L.low > 0.05 && L.side > 0.1) {
      g.globalCompositeOperation = 'soft-light';
      const q = g.createLinearGradient(0, 0, 0, c.height);
      q.addColorStop(0, css([255, 190, 90], 0.85 * L.low * L.side));
      q.addColorStop(0.7, css([255, 150, 60], 0));
      g.fillStyle = q;
      g.fillRect(0, 0, c.width, c.height);
    }
    const d = g.createLinearGradient(0, c.height * 0.35, 0, c.height);
    d.addColorStop(0, 'rgba(8,12,6,0)');
    d.addColorStop(1, 'rgba(8,12,6,.6)');
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = d;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(b, 0, 0);
  });
}

function hut(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  poly(
    g,
    [
      [-120, -4],
      [112, -4],
      [118, 6],
      [-128, 6],
    ],
    '#93724c',
  );
  const q = g.createLinearGradient(0, -66, 0, 0);
  q.addColorStop(0, '#8a6440');
  q.addColorStop(0.35, '#c79a66');
  q.addColorStop(1, '#b58653');
  g.fillStyle = q;
  g.fillRect(-112, -62, 218, 60);
  g.fillStyle = '#e2cda3';
  g.fillRect(-112, -15, 218, 12);
  g.fillStyle = '#9c4a32';
  g.fillRect(-112, -17, 218, 2.4);
  if (s > 0.6) {
    for (let i = 0; i < 420; i++)
      ell(
        g,
        rr(-112, 106),
        rr(-60, -16),
        rr(1, 5),
        rr(0.4, 1.4),
        pick(['rgba(90,58,32,.12)', 'rgba(235,205,160,.13)']),
      );
    // Tharu wall relief: peacock, elephant, sun, dancers
    g.strokeStyle = g.fillStyle = '#f3e6c8';
    g.lineWidth = 1.5;
    const el = (X0) => {
      g.fillStyle = '#f3e6c8';
      g.beginPath();
      g.ellipse(X0, -33, 9, 6, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(X0 + 10, -37, 4.6, 0, TAU);
      g.fill();
      for (const a of [-6, -2, 3, 7]) g.fillRect(X0 + a - 1, -29, 2, 7);
      line(
        g,
        [
          [X0 + 14, -36],
          [X0 + 17, -30],
          [X0 + 16, -25],
        ],
        1.7,
        '#f3e6c8',
      );
    };
    el(-92);
    for (let i = 0; i < 5; i++) {
      const a = (X) => 18 + i * 6.2;
      line(
        g,
        [
          [a(), -24],
          [a(), -33],
        ],
        1.6,
        '#f3e6c8',
      );
      dot(g, a(), -36, 1.6, '#f3e6c8');
      line(
        g,
        [
          [a() - 3, -31],
          [a() + 3, -31],
        ],
        1,
        '#f3e6c8',
      );
      line(
        g,
        [
          [a() - 2.4, -24],
          [a(), -29],
          [a() + 2.4, -24],
        ],
        1,
        '#f3e6c8',
      );
    }
    g.strokeStyle = '#b5512f';
    g.beginPath();
    g.arc(-68, -38, 5, 0, TAU);
    g.stroke();
    for (let a = 0; a < TAU; a += PI / 4)
      line(
        g,
        [
          [-68 + cos(a) * 6.5, -38 + sin(a) * 6.5],
          [-68 + cos(a) * 9, -38 + sin(a) * 9],
        ],
        1.1,
        '#b5512f',
      );
  }
  g.fillStyle = '#3c281a';
  g.fillRect(-45, -50, 24, 47);
  g.fillStyle = '#5b3e27';
  g.fillRect(-45, -50, 10, 47);
  line(
    g,
    [
      [-46, -51],
      [-20, -51],
    ],
    2.6,
    '#6d4c2f',
  );
  g.fillStyle = '#33231a';
  g.fillRect(43, -45, 18, 17);
  line(
    g,
    [
      [43, -45],
      [61, -45],
      [61, -28],
      [43, -28],
      [43, -45],
    ],
    2,
    '#6d4c2f',
  );
  for (const a of [49, 55])
    line(
      g,
      [
        [a, -44],
        [a, -29],
      ],
      1.2,
      '#6d4c2f',
    );
  for (const a of [-117, -62, -6, 86, 112])
    line(
      g,
      [
        [a, 4],
        [a, -60],
      ],
      3.4,
      '#5d432c',
    );
  // thatch
  g.fillStyle = 'rgba(40,24,12,.42)';
  g.fillRect(-112, -62, 218, 10);
  const r = g.createLinearGradient(0, -140, 0, -52);
  r.addColorStop(0, '#b39a66');
  r.addColorStop(0.6, '#94794c');
  r.addColorStop(1, '#6d5636');
  g.fillStyle = r;
  g.beginPath();
  g.moveTo(-138, -52);
  g.quadraticCurveTo(-112, -96, -80, -136);
  g.quadraticCurveTo(0, -131, 74, -137);
  g.quadraticCurveTo(104, -98, 132, -52);
  g.quadraticCurveTo(0, -59, -138, -52);
  g.fill();
  const nn = s > 0.6 ? 1500 : 160;
  for (let i = 0; i < nn; i++) {
    const t = rnd(),
      u = rr(-1, 1),
      yy = lerp(-133, -56, t),
      hw = lerp(78, 130, t),
      x0 = -3 + u * hw,
      l = rr(7, 17);
    line(
      g,
      [
        [x0, yy],
        [x0 + u * l * 0.55, min(yy + l, -50)],
      ],
      rr(0.5, 1.3),
      pick(['rgba(212,190,136,.6)', 'rgba(92,72,44,.5)', 'rgba(168,142,92,.6)', 'rgba(66,50,30,.4)']),
    );
  }
  for (let i = 0; i < (s > 0.6 ? 130 : 20); i++) {
    const a = rr(-134, 128);
    line(
      g,
      [
        [a, -55],
        [a + a * 0.02, -48 + rr(-2, 3)],
      ],
      1.2,
      '#7d6540',
    );
  }
  line(
    g,
    [
      [-80, -136],
      [-3, -132.5],
      [74, -137],
    ],
    5,
    '#8b7347',
  );
  for (let a = -70; a < 70; a += 12)
    line(
      g,
      [
        [a - 4, -139],
        [a + 4, -129],
      ],
      1.5,
      '#5f4b2d',
    );
  if (s > 0.6) {
    for (const [a, c] of [
      [-30, '#d8862c'],
      [-12, '#c97625'],
      [8, '#e09a3a'],
    ])
      ell(g, a + 38, -101 + abs(a) * 0.1, 7, 5, c);
    leafClump(g, 42, -96, 24, GREEN.slice(2), 70, 3.4);
  } // pumpkins on the roof
  g.restore();
}
function haystack(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#b8974f';
  g.beginPath();
  g.moveTo(-38, 0);
  g.bezierCurveTo(-50, -40, -26, -74, 0, -104);
  g.bezierCurveTo(26, -74, 50, -40, 38, 0);
  g.fill();
  for (let i = 0; i < 900; i++) {
    const t = rnd(),
      hw = lerp(4, 42, sqrt(t)),
      u = rr(-1, 1),
      yy = lerp(-100, -2, t);
    line(
      g,
      [
        [u * hw, yy],
        [u * (hw + 4), yy + rr(5, 14)],
      ],
      rr(0.5, 1.2),
      pick(['rgba(232,204,130,.55)', 'rgba(120,92,44,.45)', 'rgba(200,168,92,.6)']),
    );
  }
  line(
    g,
    [
      [0, -100],
      [1, -118],
    ],
    2.6,
    '#6b5236',
  );
  g.restore();
}
function handpump(g, x, y) {
  line(
    g,
    [
      [x, y],
      [x, y - 25],
    ],
    4.5,
    '#4d6b62',
  );
  line(
    g,
    [
      [x, y - 19],
      [x + 9, y - 19],
      [x + 10, y - 14],
    ],
    3,
    '#4d6b62',
  );
  line(
    g,
    [
      [x, y - 26],
      [x - 14, y - 30],
      [x - 21, y - 16],
    ],
    2,
    '#5e564b',
  );
  ell(g, x + 6, y + 2, 17, 4, '#a7a294');
  ell(g, x + 11, y - 3, 5, 4, '#b7bcc0');
  ell(g, x + 11, y - 6, 5, 1.5, '#6e767c');
}
function bike(g, x, y) {
  for (const w of [-12, 12]) {
    g.strokeStyle = '#26221f';
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(x + w, y - 9, 8.4, 9, 0, 0, TAU);
    g.stroke();
  }
  line(
    g,
    [
      [x - 12, y - 9],
      [x - 4, y - 21],
      [x + 8, y - 21],
      [x, y - 9],
      [x - 12, y - 9],
    ],
    1.4,
    '#2d5a44',
  );
  line(
    g,
    [
      [x + 12, y - 9],
      [x + 8, y - 25],
      [x + 4, y - 27],
    ],
    1.4,
    '#2d5a44',
  );
  line(
    g,
    [
      [x - 7, y - 24],
      [x - 1, y - 24],
    ],
    2.4,
    '#2a211b',
  );
}
function sitter(g, x, y, s, f, shawl, skin = '#8a5a3c') {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  line(
    g,
    [
      [-3, -4],
      [8, -11],
      [10, -1],
    ],
    4.2,
    '#4a4038',
  );
  line(
    g,
    [
      [9, -1],
      [13, -0.6],
    ],
    2.6,
    skin,
  );
  g.fillStyle = shawl;
  g.beginPath();
  g.moveTo(-10, 0);
  g.bezierCurveTo(-12, -10, -7, -20, -1, -21);
  g.bezierCurveTo(5, -21, 6, -14, 8, -9);
  g.bezierCurveTo(4, -5, 4, -2, 3, 0);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,.2)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-6, -2);
  g.quadraticCurveTo(-7, -12, 1, -18);
  g.stroke();
  line(
    g,
    [
      [3, -15],
      [9, -13.5],
      [14, -15],
    ],
    2.3,
    skin,
  );
  ell(g, 2.2, -25, 3.5, 4.1, skin);
  dot(g, 5.4, -24.6, 0.9, skin);
  g.fillStyle = shawl;
  g.beginPath();
  g.moveTo(3.4, -29.4);
  g.bezierCurveTo(-3, -31, -5.6, -25, -4, -19);
  g.lineTo(1.4, -20.4);
  g.bezierCurveTo(-0.6, -24, 0.4, -27, 3.4, -29.4);
  g.fill();
  g.restore();
}
function reed(g, x, y) {
  for (let j = 0; j < 13; j++) {
    const l = rr(-1, 1),
      h = rr(180, 390),
      tx = x + l * 85,
      ty = y - h;
    g.strokeStyle = pick(['#8f7f42', '#a8914e', '#6f7434', '#bda262', '#59652c']);
    g.lineWidth = rr(1.4, 3);
    g.beginPath();
    g.moveTo(x + l * 16, y);
    g.quadraticCurveTo(x + l * 24, y - h * 0.6, tx, ty);
    g.stroke();
    if (h > 285) {
      for (let q = 0; q < 90; q++) {
        const t = rnd(),
          a = tx + l * (1 - t) * 7 + rr(-1, 1) * lerp(2, 8, sin(t * PI)),
          b = ty - 34 + t * 72;
        line(
          g,
          [
            [a, b],
            [a + rr(-4, 8), b - rr(4, 12)],
          ],
          rr(0.5, 1),
          pick(['rgba(240,228,200,.75)', 'rgba(214,194,154,.7)', 'rgba(255,248,232,.7)']),
        );
      }
    }
  }
}
function simal(g, x, y, h) {
  const c = '#7b7164',
    tips = [];
  g.fillStyle = c;
  const q = g.createLinearGradient(x - 20, 0, x + 22, 0);
  q.addColorStop(0, '#948a7b');
  q.addColorStop(1, '#5a5147');
  for (const [t, l] of [
    [0.44, 0.27],
    [0.55, 0.27],
    [0.66, 0.24],
    [0.76, 0.19],
    [0.85, 0.14],
  ])
    for (const d of [-1, 1]) {
      const u = t + rr(-0.025, 0.025);
      branch(
        g,
        x + d * 3,
        y - h * u,
        d > 0 ? -0.34 + rr(-0.1, 0.1) : PI + 0.34 + rr(-0.1, 0.1),
        h * l * 0.62,
        lerp(10, 4, t),
        4,
        (a, b) => tips.push([a, b]),
        c,
      );
    }
  branch(g, x, y - h * 0.86, -PI / 2 - 0.12, h * 0.1, 5, 4, (a, b) => tips.push([a, b]), c);
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(x - 52, y + 12);
  g.quadraticCurveTo(x - 15, y - 34, x - 13, y - h * 0.45);
  g.quadraticCurveTo(x - 8, y - h * 0.7, x - 2.5, y - h * 0.88);
  g.lineTo(x + 2.5, y - h * 0.88);
  g.quadraticCurveTo(x + 9, y - h * 0.7, x + 14, y - h * 0.45);
  g.quadraticCurveTo(x + 17, y - 34, x + 60, y + 12);
  g.fill();
  g.strokeStyle = 'rgba(50,42,34,.4)';
  g.lineWidth = 3;
  for (const o of [-20, 2, 26]) {
    g.beginPath();
    g.moveTo(x + o, y + 10);
    g.quadraticCurveTo(x + o * 0.35, y - 40, x + o * 0.25, y - 130);
    g.stroke();
  }
  for (let i = 0; i < 340; i++) {
    const t = rnd() * 0.86,
      yy = y - h * t,
      w = lerp(14, 3, t);
    line(
      g,
      [
        [x + rr(-w, w), yy],
        [x + rr(-w, w) * 0.8, yy - rr(4, 18)],
      ],
      rr(0.6, 1.6),
      pick(['rgba(60,52,44,.3)', 'rgba(200,190,172,.25)', 'rgba(40,34,28,.22)']),
    );
  }
  const m = np(L.ms).getUTCMonth(),
    leafy = m >= 3 && m <= 9,
    flower = m === 1 || m === 2;
  if (leafy || flower)
    for (let i = 0; i < (leafy ? 150 : 70); i++) {
      const u = rnd(),
        yy = y - h * lerp(0.46, 1.0, u),
        w = lerp(0.4, 0.1, u) * h * rr(-1, 1);
      if (leafy) leafClump(g, x + w, yy, rr(16, 30), GREEN, 30, 4.6);
      else
        for (let z = 0; z < 5; z++)
          ell(
            g,
            x + w + cos(z * 1.257) * 3,
            yy + sin(z * 1.257) * 2.6,
            3,
            1.9,
            pick(['#c9331f', '#e04a2a', '#b02718']),
            z * 1.257,
          );
    }
  for (const t of tips) {
    if (leafy && t[1] > y - h * 0.36) continue;
    if (m === 1 || m === 2) {
      if (rnd() < 0.6)
        for (let i = 0; i < 2; i++) {
          const a = t[0] + rr(-7, 7),
            b = t[1] + rr(-6, 6);
          for (let z = 0; z < 5; z++)
            ell(
              g,
              a + cos(z * 1.257) * 3,
              b + sin(z * 1.257) * 2.6,
              3,
              1.9,
              pick(['#c9331f', '#e04a2a', '#b02718']),
              z * 1.257,
            );
        }
    } else if (m >= 3 && m <= 9) leafClump(g, t[0], t[1], 20, GREEN, 20, 4.6);
    else if (rnd() < 0.16) leafClump(g, t[0], t[1], 10, ['#8a7a3a', '#a08c44', '#6f7434'], 5, 3);
  }
}
function machan(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  for (const a of [-17, 17]) {
    line(
      g,
      [
        [a * 1.25, 2],
        [a * 0.9, -74],
      ],
      3,
      '#6b5236',
    );
  }
  line(
    g,
    [
      [-20, -8],
      [16, -68],
    ],
    1.8,
    '#5d462e',
  );
  line(
    g,
    [
      [20, -8],
      [-16, -68],
    ],
    1.8,
    '#5d462e',
  );
  g.fillStyle = '#7a5d3c';
  g.fillRect(-23, -76, 46, 4);
  g.fillRect(-21, -90, 42, 2.4);
  for (const a of [-20, -10, 0, 10, 20])
    line(
      g,
      [
        [a, -75],
        [a, -90],
      ],
      1.5,
      '#6b5236',
    );
  for (const a of [-19, 19])
    line(
      g,
      [
        [a, -76],
        [a, -106],
      ],
      2.4,
      '#6b5236',
    );
  poly(
    g,
    [
      [-29, -104],
      [0, -124],
      [29, -104],
    ],
    '#8d7345',
  );
  for (let i = 0; i < 60; i++) {
    const u = rr(-1, 1),
      t = rnd();
    line(
      g,
      [
        [u * 27 * t, -122 + 17 * t],
        [u * 29 * t + u, -117 + 17 * t],
      ],
      0.8,
      pick(['#b0945c', '#6a5432']),
    );
  }
  line(
    g,
    [
      [22, 2],
      [30, -74],
    ],
    1.3,
    '#5d462e',
  );
  for (let i = 0; i < 9; i++)
    line(
      g,
      [
        [22 + i * 0.8 - 3, -2 - i * 8],
        [22 + i * 0.8 + 3, -2 - i * 8],
      ],
      1,
      '#5d462e',
    );
  g.restore();
}
function boat(g, x, y) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.05);
  g.fillStyle = '#4b3422';
  g.beginPath();
  g.moveTo(-92, -15);
  g.quadraticCurveTo(-68, 9, 0, 10);
  g.quadraticCurveTo(66, 9, 96, -18);
  g.quadraticCurveTo(60, -6, 0, -5);
  g.quadraticCurveTo(-58, -5, -92, -15);
  g.fill();
  g.fillStyle = '#2b1d13';
  g.beginPath();
  g.ellipse(2, -7, 72, 4, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#8a6846';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-92, -15);
  g.quadraticCurveTo(-58, -4, 0, -3);
  g.quadraticCurveTo(60, -4, 96, -18);
  g.stroke();
  line(
    g,
    [
      [-30, -8],
      [74, -44],
    ],
    2.6,
    '#a08359',
  );
  g.restore();
}
