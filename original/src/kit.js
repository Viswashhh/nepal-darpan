/* ================= noise ================= */
const PM = (() => {
    seed = 1234;
    const p = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) {
      const j = floor(rnd() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    return new Uint8Array([...p, ...p]);
  })(),
  VV = (() => {
    seed = 99;
    return new Float32Array(256).map(() => rnd());
  })();
function vn(x, y) {
  const xi = floor(x),
    yi = floor(y),
    a = x - xi,
    b = y - yi,
    u = a * a * (3 - 2 * a),
    v = b * b * (3 - 2 * b),
    X0 = xi & 255,
    Y0 = yi & 255,
    A = PM[X0] + Y0,
    B = PM[X0 + 1] + Y0;
  return (
    (VV[PM[A & 511]] * (1 - u) + VV[PM[B & 511]] * u) * (1 - v) +
    (VV[PM[(A + 1) & 511]] * (1 - u) + VV[PM[(B + 1) & 511]] * u) * v
  );
}
const fbm = (x, y, o = 4) => {
    let s = 0,
      a = 0.5,
      n = 0;
    for (let i = 0; i < o; i++) {
      s += a * vn(x, y);
      n += a;
      a *= 0.5;
      x = x * 2.03 + 17.1;
      y = y * 2.03 + 9.7;
    }
    return s / n;
  },
  rdg = (x, y, o = 3) => {
    let s = 0,
      a = 0.5,
      n = 0;
    for (let i = 0; i < o; i++) {
      s += a * (1 - abs(2 * vn(x, y) - 1));
      n += a;
      a *= 0.5;
      x = x * 2.07 + 5.3;
      y = y * 2.07 + 31.7;
    }
    return s / n;
  };

/* ================= real 3D terrain =================
   segs: ridges in km relative to the eye, [E1,N1,h1,E2,N2,h2,slope,rock].  Lit per pixel by the real sun and moon. */
let hB = 0,
  mr = 0,
  mg = 0,
  mb = 0;
const TR = {};
function terrain(n, c) {
  const w = min(W, 1500),
    q = w / W,
    h = Math.ceil(H * q),
    K = k * q,
    f = (PXD / R) * K,
    ex = w / 2,
    hz = HZ * K,
    ca = cos(VC * R),
    sa = sin(VC * R),
    N = w * h;
  const sg = c.segs.map((s) => {
    const a = [s[0] * ca - s[1] * sa, s[0] * sa + s[1] * ca],
      b = [s[3] * ca - s[4] * sa, s[3] * sa + s[4] * ca],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = max(1e-4, dx * dx + dz * dz);
    return { x: a[0], z: a[1], dx, dz, l, L: sqrt(l), h1: s[2], h2: s[5], s: s[6], r: s[7] || 0 };
  });
  const rf = c.rib || 1;
  const vx = c.vex || 1;
  function Hh(x, z) {
    return vx === 1 ? Hr(x, z) : c.eye + (Hr(x, z) - c.eye) * vx;
  }
  function Hr(x, z) {
    let m = c.base(x, z);
    hB = 0;
    for (let i = 0; i < sg.length; i++) {
      const s = sg[i],
        px = x - s.x,
        pz = z - s.z;
      const tu = (px * s.dx + pz * s.dz) / s.l,
        t = tu < 0 ? 0 : tu > 1 ? 1 : tu;
      const ox = px - t * s.dx,
        oz = pz - t * s.dz,
        d = sqrt(ox * ox + oz * oz);
      let v = s.h1 + (s.h2 - s.h1) * t - d * s.s;
      if (v < m - 0.9) continue;
      const al = tu * s.L,
        sd = (px * s.dz - pz * s.dx) / s.L;
      v -=
        (1 - rdg(al * 2.1 * rf + i * 7.3, sd * 0.55 * rf + i * 3.1 + vn(al * 3 + 9, sd * 2 + 50) * 0.5, 3)) *
        min(d * 1.15, 0.62) *
        s.s *
        0.8;
      if (t > 0 && t < 1) {
        const e = 4 * t * (1 - t);
        v -=
          ((1 - vn(al * 5.5 + i, 3.3)) * 0.07 + (1 - fbm(al * 1.5 + i * 5.1, 7.7, 2)) * (c.jag || 0.1)) *
          min(1, s.L) *
          e;
      }
      if (v > m) {
        m = v;
        hB = s.r;
      }
    }
    return m + (rdg(x * 3.1 * rf, z * 3.1 * rf, 3) - 0.6) * c.rough;
  }
  const T = {
    w,
    h,
    n: new Float32Array(N * 3),
    a: new Uint8ClampedArray(N * 3),
    d: new Float32Array(N),
    e: new Float32Array(N),
    o: new Uint8Array(N),
    cfg: c,
    c: mk(w, h),
  };
  T.im = T.c.getContext('2d').createImageData(w, h);
  const R0 = c.step || 1.009,
    bot = c.bottom ? c.bottom * K : h;
  for (let x = 0; x < w; x++) {
    const tx = (x - ex) / f;
    let z = c.zn,
      pz = z,
      ph = Hh(tx * z, z),
      yb = min(bot, max(0, Math.ceil(hz - (f * (ph - c.eye)) / z)));
    const y00 = yb;
    while (z < c.zf && yb > 0) {
      const hh = Hh(tx * z, z),
        y = hz - (f * (hh - c.eye)) / z;
      if (y < yb) {
        const y0 = hz - (f * (ph - c.eye)) / pz,
          gap = min(yb, y0) - y,
          m = min(70, max(1, Math.ceil(gap / 1.4)));
        for (let j = 1; j <= m; j++) {
          const zz = pz + ((z - pz) * j) / m,
            H1 = m > 1 ? Hh(tx * zz, zz) : hh,
            bb = hB,
            yy = hz - (f * (H1 - c.eye)) / zz;
          if (yy >= yb) continue;
          const e = max(0.004, zz * 0.0016),
            xx = tx * zz,
            gx = (Hh(xx + e, zz) - H1) / e,
            gz = (Hh(xx, zz + e) - H1) / e,
            L_ = 1 / sqrt(gx * gx + gz * gz + 1);
          hB = bb;
          c.mat(H1, L_, xx, zz, bb, -gx * L_);
          const yt = max(0, floor(yy));
          if (yb < y00 && yb < h) T.o[yb * w + x] = 255;
          for (let r = min(h - 1, Math.ceil(yb) - 1); r >= yt; r--) {
            const i = r * w + x,
              i3 = i * 3;
            T.n[i3] = -gx * L_;
            T.n[i3 + 1] = L_;
            T.n[i3 + 2] = -gz * L_;
            T.a[i3] = mr;
            T.a[i3 + 1] = mg;
            T.a[i3 + 2] = mb;
            T.d[i] = zz;
            T.e[i] = H1;
            T.o[i] = r === yt ? 255 * (1 - (yy - yt)) : 255;
          }
          yb = yt;
        }
      }
      pz = z;
      ph = hh;
      z = z * R0 + 0.002;
    }
    if (c.fill !== 0) {
      const lim = min(h, Math.ceil((c.fill || VH) * K)),
        y1 = y00 - 1;
      if (y1 > 0 && y1 < lim) {
        let q0 = y1;
        while (q0 > 0 && T.o[q0 * w + x] < 255 && T.o[(q0 - 1) * w + x]) q0--;
        const a = q0 * w + x;
        if (T.o[a])
          for (let r = max(0, y1 - 1); r < lim; r++) {
            const i = r * w + x,
              i3 = i * 3,
              u = (r - y1) / 60,
              sr = max(0, q0 - floor((r - y1) * 0.45)) * w + x,
              b = T.o[sr] === 255 ? sr : a,
              b3 = b * 3;
            for (let j = 0; j < 3; j++) {
              T.n[i3 + j] = T.n[b3 + j];
              T.a[i3 + j] = T.a[b3 + j] * (1 - 0.18 * clamp(u));
            }
            T.d[i] = T.d[a];
            T.e[i] = T.e[a];
            T.o[i] = 255;
          }
      }
    }
  }
  TR[n] = T;
}
function litTerrain(T) {
  const c = T.cfg,
    D = T.im.data,
    s = L.s,
    a = s.alt * R,
    b = (s.az - VC) * R,
    S = [cos(a) * sin(b), sin(a), cos(a) * cos(b)],
    ma = L.m.alt * R,
    mz = (L.m.az - VC) * R,
    M = [cos(ma) * sin(mz), sin(ma), cos(ma) * cos(mz)],
    mI = L.mo * L.night * (1 - L.c * 0.8) * 0.62,
    cl_ = 1 - L.c * 0.82,
    nq = 1 + 0.3 * L.night,
    A = [
      ((L.amb[0] * lerp(0.5, 0.58, L.night)) / 255) * nq,
      ((L.amb[1] * lerp(0.56, 0.6, L.night)) / 255) * nq,
      ((L.amb[2] * lerp(0.68, 0.62, L.night)) / 255) * nq,
    ],
    HA = L.haze,
    hk = 1 / (c.haze * (1 - 0.93 * (L.fogc ? 1 : L.fog * 0.55)) * (1 - 0.45 * L.c));
  const nb = L.night * 0.05;
  for (let i = 0, j = 0, n = T.w * T.h; i < n; i++, j += 4) {
    const o = T.o[i];
    if (!o) {
      D[j + 3] = 0;
      continue;
    }
    const i3 = i * 3,
      nx = T.n[i3],
      ny = T.n[i3 + 1],
      nz = T.n[i3 + 2],
      e = T.e[i];
    const es = s.alt + 0.93 * sqrt(max(0, e)) - (c.block || 0.8);
    let r = A[0],
      g = A[1],
      u = A[2];
    const sk = 0.72 + 0.28 * ny;
    r *= sk;
    g *= sk;
    u *= sk;
    if (es > -0.8) {
      const on = clamp((es + 0.8) / 1.6),
        lm = max(0, nx * S[0] + ny * max(S[1], 0.03) + nz * S[2]) * on * cl_ * 0.98,
        w1 = clamp(es / 11),
        w2 = clamp(es / 19);
      r += lm * 1.0;
      g += lm * (0.44 + 0.52 * w1);
      u += lm * (0.22 + 0.7 * w2);
    }
    if (mI > 0) {
      const lm = max(0, nx * M[0] + ny * M[1] + nz * M[2]) * mI;
      r += lm * 0.5;
      g += lm * 0.62;
      u += lm * 0.92;
    }
    r = T.a[i3] * r;
    g = T.a[i3 + 1] * g;
    u = T.a[i3 + 2] * u + nb * 40;
    const hz_ = 1 - Math.exp(-T.d[i] * hk);
    D[j] = r + (HA[0] - r) * hz_;
    D[j + 1] = g + (HA[1] - g) * hz_;
    D[j + 2] = u + (HA[2] - u) * hz_;
    D[j + 3] = o;
  }
  T.c.getContext('2d').putImageData(T.im, 0, 0);
}
const putT = (n) => {
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.imageSmoothingQuality = 'high';
  X.drawImage(TR[n].c, 0, 0, W, H);
  X.setTransform(k, 0, 0, k, 0, 0);
};
const rgb = (r, g, b) => {
    mr = r;
    mg = g;
    mb = b;
  },
  snowOn = (a) => {
    mr += (246 - mr) * a;
    mg += (249 - mg) * a;
    mb += (255 - mb) * a;
  };

/* ================= light helpers ================= */
const litc = (c, b = 1) => {
  const v = c.map((q, i) => ((q * L.amb[i]) / 255) * b);
  return mix(v, mix([22, 30, 60], [52, 68, 110], L.mo), 0.34 * L.night);
};
const FLAG = [
  [44, 86, 190],
  [244, 244, 240],
  [206, 40, 46],
  [34, 140, 74],
  [242, 196, 40],
];
let FLc = [],
  lamps = {},
  WIN = [],
  winC;
function lamp(id, names, lights, col = '#ffc983') {
  const c = mk(),
    m = mk(),
    g = c.getContext('2d'),
    q = m.getContext('2d');
  for (const n of names) g.drawImage(LY[n].base, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = col;
  g.fillRect(0, 0, W, H);
  q.scale(k, k);
  for (const [x, y, r, a = 1, sq = 1] of lights) {
    q.save();
    q.translate(x, y);
    q.scale(1, sq);
    const z = q.createRadialGradient(0, 0, 0, 0, 0, r);
    z.addColorStop(0, `rgba(0,0,0,${a})`);
    z.addColorStop(0.3, `rgba(0,0,0,${a * 0.6})`);
    z.addColorStop(0.65, `rgba(0,0,0,${a * 0.18})`);
    z.addColorStop(1, 'rgba(0,0,0,0)');
    q.fillStyle = z;
    q.fillRect(-r, -r, 2 * r, 2 * r);
    q.restore();
  }
  const u = mk(),
    v = u.getContext('2d');
  for (const n of names) v.drawImage(LY[n].base, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(u, 0, 0);
  g.drawImage(m, 0, 0);
  lamps[id] = c;
}
function shine(id, a) {
  if (a < 0.02) return;
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = clamp(a);
  X.drawImage(lamps[id], 0, 0);
  X.globalAlpha = 1;
  X.globalCompositeOperation = 'source-over';
  X.setTransform(k, 0, 0, k, 0, 0);
}
// windows remember where they are, and light up by the hour
function win(g, x, y, w, h, c = '#ffbf6a') {
  if (w) WIN.push([x, y, w, h, rnd() < 0.2 ? '#f3e9cf' : rnd() < 0.5 ? c : '#f2a552', rnd(), curL, rnd()]);
}
function buildWin() {
  winC = mk();
  const g = winC.getContext('2d');
  g.scale(k, k);
  const h = L.hr,
    f = h < 4.8 ? 0.05 : h < 7 ? 0.35 : h < 16.5 ? 0.0 : h < 21 ? 0.56 : h < 23 ? 0.3 : 0.09;
  winC.f = f;
  for (const nm in LY) {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-out';
    g.drawImage(LY[nm].base, 0, 0);
    g.restore();
    for (const w of WIN) {
      if (w[6] !== nm || w[5] > f) continue;
      g.globalAlpha = 0.42;
      const q = g.createRadialGradient(
        w[0] + w[2] / 2,
        w[1] + w[3] / 2,
        0,
        w[0] + w[2] / 2,
        w[1] + w[3] / 2,
        w[2] * 1.7,
      );
      q.addColorStop(0, 'rgba(255,160,70,.34)');
      q.addColorStop(1, 'rgba(255,140,50,0)');
      g.fillStyle = q;
      g.fillRect(w[0] - w[2] * 1.3, w[1] - w[2] * 1.3, w[2] * 3.6, w[3] + w[2] * 2.6);
      g.globalAlpha = 0.5 + 0.42 * w[7];
      g.fillStyle = w[4];
      g.fillRect(w[0], w[1], w[2], w[3]);
      g.fillStyle = 'rgba(70,34,14,.55)';
      if (w[2] > 5) {
        g.fillRect(w[0] + w[2] / 2 - 0.6, w[1], 1.2, w[3]);
        g.fillRect(w[0], w[1] + w[3] * 0.45, w[2], 1.1);
      }
    }
  }
}
const putWin = () => {
  const a = ss(0.25, 0.8, L.night);
  if (a < 0.03) return;
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.globalAlpha = a;
  X.drawImage(winC, 0, 0);
  X.globalAlpha = 1;
  X.setTransform(k, 0, 0, k, 0, 0);
};

/* ================= a small fire with people around it ================= */
function campFire(t, x, y, s, a) {
  if (a < 0.03) return;
  tint(
    (g) => {
      for (const d of [-0.35, 0.3, 0.05])
        line(
          g,
          [
            [x - 13 * s * cos(d), y + d * 7 * s],
            [x + 13 * s * cos(d), y - d * 7 * s],
          ],
          3.4 * s,
          '#3a291d',
        );
    },
    x - 40 * s,
    y - 14 * s,
    80 * s,
    24 * s,
  );
  X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i++) {
    const u = (t * 1.25 + i / 10) % 1,
      px = x + sin(t * 5 + i * 2.4) * 5 * (1 - u) * s + (i - 4.5) * 1.6 * (1 - u) * s,
      py = y - u * 34 * s,
      r = (9.5 * (1 - u) + 1.2) * s,
      q = X.createRadialGradient(px, py, 0, px, py, r);
    q.addColorStop(0, `rgba(255,${(190 - u * 100) | 0},${(90 - u * 70) | 0},${a * 0.8 * (1 - u)})`);
    q.addColorStop(1, 'rgba(255,70,0,0)');
    X.fillStyle = q;
    X.beginPath();
    X.ellipse(px, py, r * 0.75, r * 1.5, 0, 0, TAU);
    X.fill();
  }
  const f = 0.85 + 0.15 * sin(t * 9);
  glow(x, y - 10 * s, 190 * s, '255,130,44', 0.46 * a * f);
  X.save();
  X.translate(x, y + 4 * s);
  X.scale(1, 0.26);
  glow(0, 0, 260 * s, '255,140,60', 0.42 * a * f);
  X.restore();
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.38 + i * 0.143) % 1;
    X.fillStyle = `rgba(255,170,80,${a * (1 - u) * 0.9})`;
    X.fillRect(x + sin(i * 7 + t * 0.9) * 16 * u, y - 12 * s - u * 92 * s, 1.7, 1.7);
  }
  X.globalCompositeOperation = 'source-over';
  tintWarm(
    (g) => {
      sitter(g, x - 34 * s, y + 3 * s, 1.15 * s, 1, '#8a3f3a');
      sitter(g, x + 34 * s, y + 4 * s, 1.1 * s, -1, '#48607a');
      sitter(g, x - 14 * s, y + 14 * s, 1.0 * s, 1, '#8b7a55');
    },
    x - 60 * s,
    y - 40 * s,
    120 * s,
    62 * s,
  );
}
function tintWarm(fn, x, y, w, h) {
  const k_ = L.amb,
    n = L.night;
  L.amb = mix(L.amb, [250, 176, 110], 0.7 * n);
  L.night = n * 0.15;
  tint(fn, x, y, w, h);
  L.amb = k_;
  L.night = n;
}
/* ================= prayer flags ================= */
function flags(t, x1, y1, x2, y2, sag, n, s, ph = 0) {
  const wd = 0.5 + min(2.2, wx.wind * 0.09);
  X.strokeStyle = css(litc([90, 84, 78]), 0.7);
  X.lineWidth = max(0.5, s * 0.07);
  X.beginPath();
  X.moveTo(x1, y1);
  X.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2);
  X.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      v = 1 - u,
      x = v * v * x1 + (2 * u * v * (x1 + x2)) / 2 + u * u * x2,
      y = v * v * y1 + 2 * u * v * ((y1 + y2) / 2 + sag * 2) + u * u * y2,
      b = sin(t * (2.6 + wd) + i * 0.9 + ph) * 0.35 * wd + 0.25 * wd,
      h = s * 1.15 * (1 - 0.12 * abs(b));
    X.fillStyle = FLc[(i + (ph | 0)) % 5];
    X.beginPath();
    X.moveTo(x - s * 0.45, y);
    X.lineTo(x + s * 0.45, y);
    X.quadraticCurveTo(x + s * (0.45 + b * 0.3), y + h * 0.5, x + s * (0.45 + b), y + h);
    X.lineTo(x + s * (-0.45 + b), y + h * (1 + 0.06 * sin(t * 5 + i)));
    X.quadraticCurveTo(x + s * (-0.45 + b * 0.3), y + h * 0.5, x - s * 0.45, y);
    X.fill();
  }
}

/* ================= people ================= */
const LOOK = [
  ['sari', '#a8263a', '#d9a33c'],
  ['sari', '#1f6f78', '#e0c26a'],
  ['topi', '#8d8574', '#5c564c'],
  ['monk', '#7d1f2b', '#c98a2c'],
  ['coat', '#2f4a6b', '#2a2c33'],
  ['coat', '#9a3d2b', '#3a3f4a'],
  ['pack', '#4d7a4a', '#6b5a42'],
  ['sari', '#c2562a', '#7c2347'],
  ['monk', '#8a2431', '#8a2431'],
  ['coat', '#d0b24a', '#33425a'],
  ['topi', '#556072', '#e8e2d2'],
  ['sari', '#6b2f73', '#d98fb0'],
];
let FK = [];
const FW = 46,
  FHH = 66;
function person(g, L_, ph) {
  const [k_, a, b, c_] = L_,
    sk = c_ && c_[0] === '#' ? c_ : '#8a5a3c',
    w = sin(ph) * 5.5,
    x = FW / 2,
    y = FHH - 3,
    hair = '#17110e';
  g.save();
  g.translate(x, y);
  ell(g, 0, 0, 9, 2, 'rgba(0,0,0,.28)');
  const leg = (o, c, s = '#241c18', th = 4) => {
      line(
        g,
        [
          [0, -24],
          [o * 0.55 + 1, -12],
          [o, -1.5],
        ],
        th,
        c,
      );
      line(
        g,
        [
          [o - 1, -1],
          [o + 3.4, -1],
        ],
        2.6,
        s,
      );
    },
    folds = () => {
      for (let i = -4; i < 6; i += 3)
        line(
          g,
          [
            [i, -24],
            [i * 1.25, -7],
          ],
          0.7,
          'rgba(0,0,0,.22)',
        );
    };
  const skirt = ['sari', 'monk', 'ghunghat', 'burqa', 'rana', 'limbuni'].includes(k_);
  if (skirt) {
    leg(w * 0.6, '#5a3a28');
    leg(-w * 0.6, '#5a3a28');
    poly(
      g,
      [
        [-5.5, -40],
        [5, -40],
        [7.5 + abs(w) * 0.35, -4],
        [-7 - abs(w) * 0.35, -4],
      ],
      a,
    );
    if (k_ === 'rana') {
      for (let i = 0; i < 5; i++) {
        const u = i / 5,
          v = (i + 1) / 5;
        poly(
          g,
          [
            [-6.4 - 3.4 * u, -26 + 22 * u],
            [6 - -3.4 * u, -26 + 22 * u],
            [6 + 3.4 * v, -26 + 22 * v],
            [-6.4 - 3.4 * v, -26 + 22 * v],
          ],
          ['#c42f3a', '#e8b52e', '#2f8a5a', '#2f5fae', '#d9568a'][i],
        );
        for (let q = -6; q < 8; q += 3) dot(g, q * (1 + u * 0.4), -23 + 22 * u, 0.6, '#fff');
      }
      poly(
        g,
        [
          [-6, -41],
          [5.4, -41],
          [6, -26],
          [-6, -26],
        ],
        '#7d2347',
      );
      dot(g, 1, -34, 1.4, '#dfe3e8');
      line(
        g,
        [
          [-3, -38],
          [1, -33],
          [5, -38],
        ],
        1.3,
        '#dfe3e8',
      );
      line(
        g,
        [
          [w * 0.6 - 2, -4],
          [w * 0.6 + 3, -4],
        ],
        1.8,
        '#dfe3e8',
      );
    } else {
      poly(
        g,
        [
          [-6, -41],
          [5.4, -41],
          [6, -26],
          [-6, -25],
        ],
        b,
      );
      if (k_ === 'sari' || k_ === 'ghunghat')
        poly(
          g,
          [
            [-6, -42],
            [-1, -42],
            [-8.5, -15],
            [-10.5, -18],
          ],
          a,
        );
      else if (k_ === 'monk')
        poly(
          g,
          [
            [-6, -41],
            [0, -41],
            [6.5, -20],
            [4, -16],
          ],
          a,
        );
      else if (k_ === 'limbuni') {
        poly(
          g,
          [
            [-6, -42],
            [-2, -42],
            [5, -24],
            [1, -22],
          ],
          '#e6dfd0',
        );
        line(
          g,
          [
            [-3, -39],
            [1, -34],
            [4, -39],
          ],
          1.6,
          '#e6b740',
        );
        line(
          g,
          [
            [-6, -25],
            [6, -25],
          ],
          2.4,
          '#e8d9a0',
        );
      }
      folds();
    }
  } else if (k_ === 'dhoti' || k_ === 'lungi') {
    line(
      g,
      [
        [w, -9],
        [w, -1.5],
      ],
      3,
      sk,
    );
    line(
      g,
      [
        [-w, -9],
        [-w, -1.5],
      ],
      3,
      sk,
    );
    line(
      g,
      [
        [w - 1, -1],
        [w + 3.4, -1],
      ],
      2.4,
      '#4a3020',
    );
    line(
      g,
      [
        [-w - 1, -1],
        [-w + 3.4, -1],
      ],
      2.4,
      '#4a3020',
    );
    poly(
      g,
      [
        [-6, -25],
        [6, -25],
        [6 + abs(w) * 0.7, -7],
        [1, -10],
        [-5 - abs(w) * 0.7, -7],
      ],
      k_ === 'dhoti' ? '#f3efe4' : b,
    );
    poly(
      g,
      [
        [-6.4, -42],
        [6, -42],
        [6.8, -19],
        [-6.8, -19],
      ],
      a,
    );
    poly(
      g,
      [
        [-6.6, -43],
        [-1.5, -43],
        [-3, -22],
        [-7.5, -24],
      ],
      k_ === 'dhoti' ? '#c9342e' : '#d9862e',
    );
    for (let i = 0; i < 4; i++)
      line(
        g,
        [
          [-6.6, -40 + i * 4],
          [-2.4, -40 + i * 4],
        ],
        0.6,
        'rgba(255,255,255,.6)',
      );
  } else if (k_ === 'kurta') {
    leg(w, '#efece2', '#4a3020');
    leg(-w, '#e2ded2', '#4a3020');
    poly(
      g,
      [
        [-6.2, -42],
        [6, -42],
        [7, -13],
        [-7, -13],
      ],
      a,
    );
    line(
      g,
      [
        [1, -41],
        [1, -30],
      ],
      0.8,
      'rgba(0,0,0,.25)',
    );
  } else if (k_ === 'kurti') {
    leg(w, b);
    leg(-w, b);
    poly(
      g,
      [
        [-5.4, -42],
        [5, -42],
        [7, -14],
        [-7, -14],
      ],
      a,
    );
    poly(
      g,
      [
        [-5.6, -43],
        [4, -43],
        [6, -38],
        [-3, -37],
        [-9, -20],
        [-10.5, -22],
      ],
      c_ && c_[0] !== '#' ? c_ : '#e8d9b0',
    );
  } else if (k_ === 'football') {
    leg(w, sk, '#e8e6e0');
    leg(-w, sk, '#e8e6e0');
    poly(
      g,
      [
        [-6, -27],
        [6, -27],
        [7, -15],
        [1, -16],
        [-6.6, -15],
      ],
      b,
    );
    poly(
      g,
      [
        [-6.6, -42],
        [6.2, -42],
        [6.4, -25],
        [-6.4, -25],
      ],
      a,
    );
    g.fillStyle = '#fff';
    g.font = '700 8px sans-serif';
    g.fillText('९', -3, -30);
  } else {
    const tp = k_ === 'topi';
    leg(w, tp ? '#c9c1ae' : b, k_ === 'youth' ? '#f0eee8' : undefined);
    leg(-w, tp ? '#b5ad9b' : b, k_ === 'youth' ? '#f0eee8' : undefined);
    poly(
      g,
      [
        [-6.4, -42],
        [6, -42],
        [6.6, k_ === 'student' ? -24 : -21],
        [-6.6, k_ === 'student' ? -24 : -21],
      ],
      a,
    );
    if (tp)
      poly(
        g,
        [
          [-1.5, -42],
          [2.5, -42],
          [3.5, -21],
          [-2.5, -21],
        ],
        'rgba(255,255,255,.12)',
      );
    if (k_ === 'student') {
      line(
        g,
        [
          [2, -41],
          [2.6, -30],
        ],
        1.6,
        '#8a2a2a',
      );
      line(
        g,
        [
          [-5, -42],
          [-5, -28],
        ],
        1.3,
        b,
      );
    }
    if (k_ === 'traffic') {
      line(
        g,
        [
          [-6, -25],
          [6, -25],
        ],
        1.8,
        '#1c1c22',
      );
      line(
        g,
        [
          [-5, -41],
          [5, -28],
        ],
        1.6,
        '#f0eee8',
      );
    }
    if (k_ === 'youth')
      poly(
        g,
        [
          [-2, -42],
          [3, -42],
          [2, -36],
          [-1, -36],
        ],
        '#f0ece0',
      );
  }
  if (k_ === 'pack' || k_ === 'student')
    poly(
      g,
      [
        [-6, -42],
        [-13, -40],
        [-13, -24],
        [-6, -23],
      ],
      k_ === 'student' ? '#33507a' : b,
    );
  if (k_ === 'doko') {
    poly(
      g,
      [
        [-7, -46],
        [-20, -44],
        [-16, -22],
        [-7, -22],
      ],
      '#a9824a',
    );
    for (let i = 0; i < 5; i++)
      line(
        g,
        [
          [-19 + i * 0.8, -41 + i * 4],
          [-7, -42 + i * 4],
        ],
        0.8,
        '#7a5a30',
      );
    leafClump(g, -13, -47, 8, GREEN, 20, 2);
    line(
      g,
      [
        [-9, -44],
        [3, -53],
      ],
      1.2,
      '#d9c9a0',
    );
  }
  if (k_ === 'sack') {
    ell(g, 1, -60, 13, 5.4, '#c9a96a');
    line(
      g,
      [
        [-10, -61],
        [12, -61],
      ],
      0.8,
      '#8a6a3a',
    );
    line(
      g,
      [
        [2, -40],
        [8, -50],
        [8, -57],
      ],
      2.8,
      a,
    );
  }
  const slv = ['sari', 'ghunghat', 'football', 'dhoti', 'rana'].includes(k_) ? sk : a;
  if (k_ === 'traffic') {
    line(
      g,
      [
        [-0.5, -39],
        [8, -41],
        [17, -41],
      ],
      3,
      '#e9eef4',
    );
    dot(g, 18, -41, 1.9, '#fff');
  } else if (k_ !== 'sack') {
    line(
      g,
      [
        [-0.5, -38],
        [2 - w * 0.7, -29],
        [4 - w, -22],
      ],
      2.9,
      slv,
    );
    dot(g, 4 - w, -21.5, 1.6, sk);
  }
  if (k_ === 'shawl' || (COLD && ['sari', 'ghunghat', 'dhoti', 'topi', 'lungi'].includes(k_))) {
    const sc = k_ === 'shawl' ? b : pick2(a.charCodeAt(2) + k_.length);
    g.globalAlpha = 0.96;
    poly(
      g,
      [
        [-7, -44],
        [5.5, -44],
        [8, -27],
        [2, -21],
        [-8.5, -20],
      ],
      sc,
    );
    line(
      g,
      [
        [-6, -39],
        [5, -26],
      ],
      1,
      'rgba(255,255,255,.28)',
    );
    g.globalAlpha = 1;
  }
  line(
    g,
    [
      [1, -43],
      [1.2, -46],
    ],
    3.4,
    sk,
  );
  ell(g, 1.4, -50, 4.1, 4.9, sk);
  if (k_ === 'monk') {
    g.fillStyle = '#3a2a22';
    g.beginPath();
    g.arc(1, -51, 4.6, PI * 0.85, PI * 1.95);
    g.fill();
  } else if (k_ === 'burqa' || k_ === 'ghunghat' || k_ === 'rana') {
    g.fillStyle = k_ === 'rana' ? '#191619' : a;
    g.beginPath();
    g.moveTo(4.6, -55);
    g.quadraticCurveTo(-1, -59, -5, -53);
    g.quadraticCurveTo(-7, -45, -8, k_ === 'burqa' ? -30 : -36);
    g.lineTo(-1, -41);
    g.quadraticCurveTo(-2, -49, 4.6, -55);
    g.fill();
    if (k_ === 'rana') dot(g, 4.6, -48.6, 0.8, '#e8e8ee');
  } else {
    g.fillStyle = k_ === 'kurta' && b === 'old' ? '#cfcac0' : hair;
    g.beginPath();
    g.ellipse(0.4, -51.4, 4.9, 4.8, 0, PI * 0.6, PI * 1.92);
    g.fill();
    if (['sari', 'limbuni'].includes(k_)) ell(g, -3.8, -49, 2.7, 3.2, hair);
    if (k_ === 'kurti')
      poly(
        g,
        [
          [-4, -52],
          [-6.6, -38],
          [-3, -39],
          [-1.5, -47],
        ],
        hair,
      );
    if (k_ === 'limbuni') dot(g, -1, -55, 1.8, '#e0482e');
    if (k_ === 'topi')
      poly(
        g,
        [
          [-3.6, -53],
          [6, -53.5],
          [4.5, -59.5],
          [-1, -58.5],
        ],
        pick(['#a33a34', '#3b3b42', '#b08a3a']),
      );
    if (k_ === 'kurta') {
      poly(
        g,
        [
          [-3.6, -53],
          [5.4, -53.4],
          [4.4, -57],
          [-2.4, -57],
        ],
        '#fbfaf4',
      );
      poly(
        g,
        [
          [1.4, -46.8],
          [5.4, -48],
          [4, -43.6],
        ],
        hair,
      );
    }
    if (k_ === 'youth') {
      poly(
        g,
        [
          [-4, -53],
          [8.6, -52.4],
          [4.8, -56.6],
          [-2, -57],
        ],
        b,
      );
      line(
        g,
        [
          [3, -50.6],
          [5.8, -50.6],
        ],
        1.6,
        '#111',
      );
    }
    if (k_ === 'traffic') {
      poly(
        g,
        [
          [-4, -53],
          [8, -52.4],
          [6, -57.4],
          [-3.4, -57.6],
        ],
        '#f4f4f2',
      );
      line(
        g,
        [
          [-3.6, -53.4],
          [7, -53],
        ],
        1.3,
        '#1f3c78',
      );
    }
    if (k_ === 'lungi')
      poly(
        g,
        [
          [-4, -52.4],
          [5.8, -53],
          [4.6, -56.6],
          [-3, -56.6],
        ],
        '#d9d2c0',
      );
  }
  if (COLD && ['coat', 'student'].includes(k_)) {
    g.fillStyle = b;
    g.beginPath();
    g.arc(1, -52, 5.1, PI, PI * 1.98);
    g.fill();
  }
  g.restore();
}
let COLD = false;
function buildFolk() {
  FK = [];
  seed = 8;
  COLD = [10, 11, 0, 1].includes(L.mth);
  const z = k * 1.5;
  for (const l of P.looks || LOOK) {
    const fr = [];
    for (let i = 0; i < 6; i++) {
      const b = mk(Math.ceil(FW * z), Math.ceil(FHH * z)),
        g = b.getContext('2d');
      g.scale(z, z);
      person(g, l, (i / 6) * TAU);
      fr.push({ b, l: mk(b.width, b.height) });
    }
    FK.push(fr);
  }
}
function litFolk() {
  for (const f of FK)
    for (const s of f) {
      const g = s.l.getContext('2d');
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, s.l.width, s.l.height);
      g.drawImage(s.b, 0, 0);
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = css(P.warm ? mix(L.amb, [150, 118, 84], P.warm * L.night) : L.amb);
      g.fillRect(0, 0, s.l.width, s.l.height);
      if (L.night > 0) {
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = css([24, 30, 54], (P.warm ? 0.12 : 0.42) * L.night);
        g.fillRect(0, 0, s.l.width, s.l.height);
      }
      if (L.fogc) {
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = css(L.haze, 0.4);
        g.fillRect(0, 0, s.l.width, s.l.height);
      }
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(s.b, 0, 0);
    }
}
// lanes: [y, scale, count, direction, speed, offset, x0, x1]
const busy = (a = 5, b = 21) =>
  clamp(DUR(L.hr, a, b, 1.1) * (0.75 + 0.25 * max(DUR(L.hr, 6, 9), DUR(L.hr, 16.5, 19.5))) * (wx.code >= 61 ? 0.5 : 1));
function crowd(t, lanes, dens) {
  for (const [y, s, n, dir, v, o, x0 = -40, x1 = VW + 40] of lanes)
    for (let i = 0; i < n; i++) {
      const h = (i * 0.61803 + o * 0.37) % 1;
      if (((i * 7 + o * 3) % n) / n >= dens) continue;
      const sp = v * (0.75 + 0.5 * ((i * 0.377) % 1)),
        W_ = x1 - x0;
      let u = (h * W_ + t * sp) % W_;
      const x = dir > 0 ? x0 + u : x1 - u,
        f = FK[(i * 5 + o) % FK.length][floor((((t * sp) / s) * 0.115 + i * 1.7) % 6)].l,
        w = FW * s,
        hh = FHH * s,
        yy = y + ((i * 13) % 7) * s * 0.6;
      X.save();
      X.translate(x, yy);
      if (dir < 0) X.scale(-1, 1);
      X.globalAlpha = min(1, min(u, W_ - u) / 30);
      X.drawImage(f, -w / 2, -hh, w, hh);
      X.restore();
    }
  X.globalAlpha = 1;
}
const fr = (v) => v - floor(v);
function pigeons(t, cx, cy, r, n, per = 38, off = 0, rest = 1) {
  if (L.night > 0.55) return;
  const u = ((t + off) % per) / 11,
    c = css(litc([92, 98, 110])),
    c2 = css(litc([168, 172, 180]));
  if (u < 1) {
    for (let i = 0; i < n; i++) {
      const a = u * TAU * 1.15 + i * 0.085 + ((i * 37) % 11) * 0.05,
        q = r * (0.75 + ((i * 53) % 17) / 34) * sin(min(1, u * 1.05) * PI) ** 0.6,
        x = cx + cos(a) * q * 1.5,
        y = cy - sin(u * PI) * 150 + sin(a) * q * 0.42 + ((i * 29) % 13) * 4,
        f = sin(t * 17 + i * 1.3) * 5;
      X.fillStyle = i % 3 ? c : c2;
      X.beginPath();
      X.moveTo(x - 7, y - f);
      X.quadraticCurveTo(x, y - 1.5, x + 7, y - f);
      X.quadraticCurveTo(x, y + 3.4, x - 7, y - f);
      X.fill();
    }
  } else if (rest)
    for (let i = 0; i < n; i++) {
      const x = cx + (fr(i * 0.618034 + cx * 0.01) * 2 - 1) * r * 1.25 * (0.4 + 0.6 * fr(i * 0.37)),
        y = cy + (fr(i * 0.7548777) - 0.5) * 42,
        b = max(0, sin(t * 2.2 + i * 1.9)) * 1.6;
      X.fillStyle = i % 3 ? c : c2;
      X.beginPath();
      X.ellipse(x, y, 4.4, 2.5, -0.2, 0, TAU);
      X.fill();
      X.beginPath();
      X.arc(x + (i & 1 ? 4 : -4), y - 2.8 + b, 1.5, 0, TAU);
      X.fill();
    }
}

/* ================= water ================= */
function water(t, WL, near, far, dn = 0.62, rip = 1) {
  const top = WL * k,
    hh = (VH - WL) * k,
    st = max(2, Math.round(3 * k)),
    wind = (0.5 + wx.wind * 0.07) * rip;
  X.setTransform(1, 0, 0, 1, 0, 0);
  if (!water.c || water.c.width !== W || water.c.height !== Math.ceil(top)) water.c = mk(W, Math.ceil(top));
  const rc = water.c,
    rg = rc.getContext('2d');
  rg.globalCompositeOperation = 'copy';
  rg.drawImage(cv, 0, 0, W, top | 0, 0, 0, W, top | 0);
  for (let y = 0; y < hh; y += st) {
    const p = y / hh,
      sq = 1.12,
      src = top - (y + st) * sq;
    if (src < 0) {
      X.fillStyle = css(L.top);
      X.fillRect(0, top + y, W, hh - y);
      break;
    }
    const o =
      (sin((y / k) * 0.33 - t * 1.5) * 1.1 +
        sin((y / k) * 0.12 + t * 0.8) * 1.6 +
        sin((y / k) * 0.71 + t * 2.3) * 0.6) *
      (0.35 + p * 5) *
      wind *
      k;
    X.drawImage(rc, 0, src, W, st * sq, o - 8 * k, top + y, W + 16 * k, st + 0.6);
  }
  X.setTransform(k, 0, 0, k, 0, 0);
  const q = X.createLinearGradient(0, WL, 0, VH);
  q.addColorStop(0, css(litc(far), 0.16));
  q.addColorStop(0.45, css(litc(far), 0.38));
  q.addColorStop(1, css(litc(near), dn));
  X.fillStyle = q;
  X.fillRect(0, WL, VW, VH - WL);
  X.fillStyle = css(mix(L.hor, [255, 255, 255], 0.25), 0.22);
  X.fillRect(0, WL, VW, 1.3);
  X.globalCompositeOperation = 'lighter';
  const S =
    L.low > 0.05 && L.side > 0.1
      ? [sx(L.s.az), [255, 206, 140], L.low * L.side]
      : L.mo > 0.05 && L.night > 0.3
        ? [sx(L.m.az), [214, 226, 255], L.mo * L.night * (1 - L.c * 0.7)]
        : null;
  if (S && S[0] > -60 && S[0] < VW + 60)
    for (let i = 0; i < 300; i++) {
      const p = ((i * 0.6180339) % 1) ** 1.25,
        y = WL + 3 + p * 230,
        w = 8 + p * 70,
        x = S[0] + sin(i * 12.9) * w * (0.5 + 0.5 * sin(i * 3.3)),
        a = max(0, sin(t * (1.6 + (i % 5) * 0.37) + i * 2.4));
      X.fillStyle = css(S[1], a * a * a * 0.6 * S[2]);
      X.beginPath();
      X.ellipse(x, y, 2 + p * 9, 0.5 + p * 0.8, 0, 0, TAU);
      X.fill();
    }
  for (let i = 0; i < 60; i++) {
    const p = (i * 0.6180339) % 1,
      y = WL + 5 + p * p * (VH - WL),
      x = ((i * 331.7 + t * (3 + p * 9)) % (VW + 240)) - 120,
      a = 0.5 + 0.5 * sin(t * 0.7 + i);
    X.fillStyle = css(mix(L.hor, [255, 255, 255], 0.3), 0.11 * a * (1 - L.night * 0.6));
    X.beginPath();
    X.ellipse(x, y, 18 + p * 80, 0.5 + p * 1.1, 0, 0, TAU);
    X.fill();
  }
  X.globalCompositeOperation = 'source-over';
}

/* ================= buildings ================= */
function bricks(g, x, y, w, h, c, s = 4) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
  for (let i = 0; i < h; i += s) {
    g.fillStyle = 'rgba(40,14,8,.16)';
    g.fillRect(x, y + i, w, 0.8);
  }
  const n = (w * h) / (s * s * 7);
  for (let i = 0; i < n; i++) {
    g.fillStyle = pick(['rgba(255,190,150,.13)', 'rgba(60,16,8,.17)', 'rgba(180,70,40,.18)', 'rgba(30,10,8,.12)']);
    g.fillRect(
      x + floor((rnd() * w) / (s * 2)) * s * 2 + floor(rnd() * 2) * s,
      y + floor((rnd() * h) / s) * s,
      s * 1.9,
      s - 0.8,
    );
  }
  g.restore();
}
function carved(g, x, y, w, h, lit = 1) {
  // Newar window: wide sill and lintel, lattice inside
  g.fillStyle = '#3a2316';
  g.fillRect(x - w * 0.34, y - h * 0.1, w * 1.68, h * 0.13);
  g.fillRect(x - w * 0.28, y + h * 0.95, w * 1.56, h * 0.12);
  g.fillStyle = '#4b2e1c';
  g.fillRect(x - w * 0.12, y, w * 1.24, h);
  g.fillStyle = '#1c110b';
  g.fillRect(x, y + h * 0.08, w, h * 0.84);
  if (w > 9) {
    g.strokeStyle = '#6e4629';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let i = 0; i < w; i += w / 5) {
      g.moveTo(x + i, y + h * 0.08);
      g.lineTo(x + i, y + h * 0.92);
    }
    for (let i = 0.08; i < 0.92; i += 0.17) {
      g.moveTo(x, y + h * i);
      g.lineTo(x + w, y + h * i);
    }
    g.stroke();
  }
  g.strokeStyle = '#7d5233';
  g.lineWidth = 0.8;
  g.strokeRect(x - w * 0.12, y, w * 1.24, h);
  if (lit) win(g, x, y + h * 0.08, w, h * 0.84);
}
function tiles(g, p, c, n = 60) {
  poly(g, p, c);
  g.save();
  g.beginPath();
  p.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v)));
  g.clip();
  const xs = p.map((v) => v[0]),
    ys = p.map((v) => v[1]),
    x0 = min(...xs),
    x1 = max(...xs),
    y0 = min(...ys),
    y1 = max(...ys);
  for (let y = y0; y < y1; y += 3.2) {
    g.fillStyle = 'rgba(30,10,6,.2)';
    g.fillRect(x0, y, x1 - x0, 1);
  }
  for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 26; i++) {
    g.fillStyle = pick(['rgba(255,190,150,.12)', 'rgba(40,14,8,.2)', 'rgba(90,110,60,.14)', 'rgba(200,110,70,.14)']);
    g.fillRect(rr(x0, x1), y0 + floor((rnd() * (y1 - y0)) / 3.2) * 3.2, rr(2, 6), 2.6);
  }
  g.restore();
}
function newari(g, x, y, w, fl, o = {}) {
  const fh = o.fh || 46,
    H_ = fl * fh,
    c = o.c || pick(['#9c4a30', '#a65236', '#8e4530', '#b06a48']);
  bricks(g, x, y - H_, w, H_, c);
  if (o.plaster) {
    g.fillStyle = o.plaster;
    g.fillRect(x, y - H_, w, H_ - fh);
  }
  const sh = g.createLinearGradient(x, 0, x + w, 0);
  sh.addColorStop(0, 'rgba(0,0,0,.2)');
  sh.addColorStop(0.3, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(0,0,0,.12)');
  g.fillStyle = sh;
  g.fillRect(x, y - H_, w, H_);
  for (let f = 0; f < fl; f++) {
    const yy = y - (f + 1) * fh,
      n = max(1, Math.round(w / (o.ww || 44)));
    g.fillStyle = 'rgba(60,30,18,.5)';
    if (f) g.fillRect(x - 1, yy + fh - 1.5, w + 2, 2.4);
    for (let i = 0; i < n; i++) {
      const cx = x + ((i + 0.5) * w) / n;
      if (!f) {
        g.fillStyle = '#3a2316';
        g.fillRect(cx - 12, y - 31, 24, 31);
        g.fillStyle = pick(['#1c120c', '#27415a', '#5a2a1e', '#2c4a34']);
        g.fillRect(cx - 9.5, y - 28, 19, 28);
        if (rnd() < 0.7) win(g, cx - 9.5, y - 28, 19, 27, '#ffd08a');
      } else if (f === fl - 1 && fl > 2 && !i && n > 1 && w < 150) {
        carved(g, x + w * 0.2, yy + 12, w * 0.6, fh * 0.5);
        i = n;
      } else carved(g, cx - 6.5, yy + 11, 13, fh * 0.52);
    }
  }
  const e = o.eave || 13,
    rh = o.rh || 30;
  g.fillStyle = 'rgba(20,8,4,.4)';
  g.fillRect(x, y - H_, w, 8);
  for (let i = x + 5; i < x + w; i += 14)
    line(
      g,
      [
        [i, y - H_ + 11],
        [i, y - H_],
      ],
      2,
      '#4b2e1c',
    );
  tiles(
    g,
    [
      [x - e, y - H_ + 3],
      [x + w + e, y - H_ + 3],
      [x + w - 6, y - H_ - rh],
      [x + 6, y - H_ - rh],
    ],
    o.roof || '#8c4a34',
  );
  line(
    g,
    [
      [x + 5, y - H_ - rh],
      [x + w - 5, y - H_ - rh],
    ],
    3,
    '#6b3626',
  );
}
function pagodaRoof(g, cx, y, wt, wb, h, gold) {
  // y = eave line
  const up = h * 0.16,
    p = [
      [cx - wb, y - up],
      [cx - wb * 0.94, y + 1],
      [cx - wb * 0.5, y + 4],
      [cx, y + 5],
      [cx + wb * 0.5, y + 4],
      [cx + wb * 0.94, y + 1],
      [cx + wb, y - up],
      [cx + lerp(wt, wb, 0.42), y - h * 0.62],
      [cx + wt, y - h],
      [cx - wt, y - h],
      [cx - lerp(wt, wb, 0.42), y - h * 0.62],
    ];
  if (gold) {
    const q = g.createLinearGradient(0, y - h, 0, y);
    q.addColorStop(0, '#f2cf62');
    q.addColorStop(0.55, '#c9932e');
    q.addColorStop(1, '#8b5f1b');
    poly(g, p, q);
  } else tiles(g, p, '#8a4a35');
  const n = max(7, floor(wb / 9));
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1;
    line(
      g,
      [
        [cx + u * wt, y - h],
        [cx + u * wb * 0.72, y - h * 0.42],
        [cx + u * wb * 0.97, y + 3],
      ],
      1,
      gold ? 'rgba(255,240,170,.35)' : 'rgba(40,14,8,.28)',
    );
  }
  for (const d of [-1, 1])
    line(
      g,
      [
        [cx + d * wt, y - h],
        [cx + d * lerp(wt, wb, 0.42), y - h * 0.62],
        [cx + d * wb, y - up],
      ],
      3,
      gold ? '#f7dc80' : '#a5654a',
    );
  g.strokeStyle = '#4a2415';
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(cx - wb, y - up);
  g.quadraticCurveTo(cx - wb * 0.9, y + 5, cx, y + 6);
  g.quadraticCurveTo(cx + wb * 0.9, y + 5, cx + wb, y - up);
  g.stroke();
  for (const d of [-1, 1]) {
    line(
      g,
      [
        [cx + d * wb, y - up],
        [cx + d * (wb + 5), y - up - 7],
      ],
      2,
      '#d9a53a',
    );
  }
}
function gajur(g, x, y, s) {
  g.fillStyle = '#e6b740';
  g.beginPath();
  g.moveTo(x - s * 0.5, y);
  g.quadraticCurveTo(x - s * 0.55, y - s * 0.4, x - s * 0.18, y - s * 0.5);
  g.quadraticCurveTo(x - s * 0.5, y - s * 0.95, x - s * 0.12, y - s * 1.15);
  g.lineTo(x, y - s * 2);
  g.lineTo(x + s * 0.12, y - s * 1.15);
  g.quadraticCurveTo(x + s * 0.5, y - s * 0.95, x + s * 0.18, y - s * 0.5);
  g.quadraticCurveTo(x + s * 0.55, y - s * 0.4, x + s * 0.5, y);
  g.fill();
  line(
    g,
    [
      [x - s * 0.2, y - s * 0.1],
      [x - s * 0.12, y - s * 0.45],
    ],
    s * 0.09,
    '#fff0b0',
  );
}
function struts(g, cx, y, wall, wb, h, n) {
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1;
    line(
      g,
      [
        [cx + u * wall, y + h],
        [cx + u * lerp(wall, wb, 0.72), y + 2],
      ],
      3,
      '#5a3018',
    );
    line(
      g,
      [
        [cx + u * wall, y + h - 2],
        [cx + u * lerp(wall, wb, 0.72), y + 3],
      ],
      1.1,
      pick(['#c9702f', '#3f7a5a', '#d0a13e', '#a83a2e']),
    );
  }
}
function paving(g, y0, c1, c2, vx = VW / 2, rows = 22) {
  const q = g.createLinearGradient(0, y0, 0, VH);
  q.addColorStop(0, c1);
  q.addColorStop(1, c2);
  g.fillStyle = q;
  g.fillRect(0, y0, VW, VH - y0);
  for (let i = 0; i <= rows; i++) {
    const p = (i / rows) ** 1.8,
      y = y0 + p * (VH - y0);
    line(
      g,
      [
        [0, y],
        [VW, y],
      ],
      0.4 + p * 1.6,
      'rgba(30,18,12,.22)',
    );
  }
  for (let i = -26; i <= 26; i++)
    line(
      g,
      [
        [vx + i * 34, y0],
        [vx + i * 170, VH],
      ],
      0.7,
      'rgba(30,18,12,.16)',
    );
  for (let i = 0; i < 1500; i++) {
    const p = rnd() ** 1.4,
      y = y0 + p * (VH - y0);
    ell(
      g,
      rr(0, VW),
      y,
      rr(6, 28) * (p + 0.2),
      rr(0.8, 3.4) * (p + 0.25),
      pick(['rgba(255,225,190,.10)', 'rgba(40,20,14,.10)', 'rgba(120,80,60,.10)']),
    );
  }
}
function patch(g, x, y, w, h) {
  const q = [];
  for (let i = 0; i < 5; i++) q.push([x + rr(-w, w) * 0.6, y + rr(-h, h) * 0.5, rr(0.3, 0.7)]);
  for (let i = 0; i < w * 1.5 + 20; i++) {
    const c = pick(q),
      a = rr(0, TAU),
      r = sqrt(rnd());
    ell(
      g,
      c[0] + cos(a) * r * w * c[2],
      c[1] + sin(a) * r * h * c[2],
      rr(1.4, 5),
      rr(0.8, 2.2),
      pick(['#f7faff', '#eef4fc', '#dfe8f4', '#ffffff']),
    );
  }
}
function rock(g, x, y, r, c = [122, 108, 96]) {
  const n = 9,
    a0 = rr(0, 1),
    P_ = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * TAU,
      q = r * rr(0.78, 1.12);
    P_.push([x + cos(a) * q * 1.25, y + sin(a) * q * 0.75]);
  }
  poly(g, P_, css(c));
  g.save();
  g.beginPath();
  P_.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v)));
  g.clip();
  poly(
    g,
    [
      [x - r * 2, y + r * 0.05],
      [x - r * 0.2, y - r * 0.12],
      [x + r * 0.5, y + r * 0.2],
      [x + r * 2, y + r * 0.1],
      [x + r * 2, y + r * 2],
      [x - r * 2, y + r * 2],
    ],
    css(mul(c, [0.62, 0.62, 0.68])),
  );
  poly(
    g,
    [
      [x - r * 0.9, y - r],
      [x + r * 0.8, y - r],
      [x + r * 0.3, y - r * 0.25],
      [x - r * 0.5, y - r * 0.32],
    ],
    css(mul(c, [1.2, 1.18, 1.12]), 0.85),
  );
  for (let i = 0; i < r * 1.6; i++)
    ell(
      g,
      x + rr(-r, r) * 1.2,
      y + rr(-r, r) * 0.8,
      rr(0.6, 2.6),
      rr(0.4, 1.4),
      pick(['rgba(255,240,220,.16)', 'rgba(20,14,12,.2)', 'rgba(190,150,60,.14)']),
    );
  g.restore();
}
const pick2 = (i) => ['#b99b52', '#2f6f8a', '#c0392b', '#3a3f4a', '#7d3c78', '#2f7a52', '#e6dfd0'][abs(i | 0) % 7];
