/* ================= mountains, lakes and forests ================= */
const cr_ = (...v) => v;
const snowMat = (o) =>
  function (h, ny, x, z, rk) {
    const n = fbm(x * (o.f || 3.2), z * (o.f || 3.2), 3),
      sl = o.sl - [0.75, 0.75, 0.6, 0.4, 0.15, 0, 0, 0, 0, 0.1, 0.3, 0.6][L.mth] * (o.ws ?? 0.8),
      sn = ss(0.4, 0.64, ny + (n - 0.5) * 0.58 - rk * 0.32 + 0.1) * ss(sl, sl + 0.45, h + n * 0.4);
    if (h > o.tl + n * 0.35) {
      const s = fbm(x * 2, h * 26, 2),
        c = o.rock || [112, 98, 88];
      rgb(c[0] + n * 44 + s * 18 - 9, c[1] + n * 38 + s * 15 - 8, c[2] + n * 34 + s * 12 - 6);
      if (h < o.tl + 0.55 && !o.dry) {
        const q = ss(0.55, 0, h - o.tl) * 0.7;
        mr += (122 + n * 40 - mr) * q;
        mg += (112 + n * 36 - mg) * q;
        mb += (62 + n * 24 - mb) * q;
      }
    } else {
      const q = vn(x * 34, z * 34),
        m = fbm(x * 3, z * 3, 3);
      if (o.ter && m > 0.56) {
        const u = (h * 46) % 1;
        rgb(142 + m * 50 - u * 34, 150 + m * 40 - u * 26, 76 + q * 20);
      } else rgb(34 + q * 42 + m * 18, 56 + q * 46 + m * 22, 32 + q * 20);
    }
    snowOn(ss(0.28, 0.58, sn));
  };
const G_ = (lat, lng) => ({
  p: (a, o) => km(lat, lng, a, o),
  s(a, h1, b, h2, sl, r) {
    return [...km(lat, lng, ...a), h1, ...km(lat, lng, ...b), h2, sl, r];
  },
});
function NAT(o) {
  return Object.assign({ g: 'n', mist: 0.2, fov: 62, hz: 600 }, o, {
    build() {
      let i = 0;
      for (const T_ of o.T.call(this)) terrain('t' + i++, T_);
      this.nT = i;
      o.pre && o.pre.call(this);
      layer(
        'near',
        0.03,
        (g) => {
          seed = o.seed || 70;
          o.near.call(this, g);
        },
        { ground: 1, fogk: 0.2 },
      );
      this.lt && lamp('lt', ['near'], this.lt);
    },
    draw(t) {
      sky(t);
      for (let i = 0; i < this.nT; i++) {
        putT('t' + i);
        const b = (o.bands || [])[i];
        if (b !== undefined)
          mist(b, 70, 0.36 * L.c + L.fog * 0.8 + (o.sea || 0) * (i === this.nT - 1 ? 1 : 0.3), 3 - i, t, i * 600);
      }
      o.mid && o.mid.call(this, t);
      if (o.WL) water(t, o.WL, o.wc[0], o.wc[1], o.wd || 0.62, o.rip || 0.9);
      o.over && o.over.call(this, t);
      put('near');
      if (this.lt) shine('lt', L.night * (L.hr >= 22 || L.hr < 4.6 ? 0.35 : 0.9) * (0.93 + 0.07 * sin(t * 7)));
      putWin();
      o.life && o.life.call(this, t);
      if (o.cf) {
        const e = ss(0.4, 0.8, L.night) * max(0.4, DUR(L.hr, 17.3, 22.6, 0.6));
        campFire(t, VW * o.cf[0], o.cf[1] < 0 ? VH + o.cf[1] : o.cf[1], o.cf[2] || 1, e);
      }
      snow(t);
      finish(t);
    },
  });
}
/* ---- foreground pieces ---- */
function bankOf(g, top, c1, c2, tex = 3000, cols) {
  const q = g.createLinearGradient(0, VH - 220, 0, VH);
  q.addColorStop(0, c1);
  q.addColorStop(1, c2);
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(-5, VH + 4);
  for (let x = -5; x < VW + 20; x += 8) g.lineTo(x, top(x) + rr(-1.6, 1.6));
  g.lineTo(VW + 20, VH + 4);
  g.fill();
  for (let i = 0; i < tex; i++) {
    const x = rr(-5, VW + 5),
      y = top(x) + rnd() ** 1.3 * (VH - top(x) + 20),
      q = clamp((y - top(x)) / 150);
    ell(g, x, y, rr(1.4, 7) * (q + 0.35), rr(0.7, 3) * (q + 0.35), pick(cols));
  }
}
const ROCKY = ['#a5917a', '#75645a', '#9b8770', '#665850', '#b8a68e', '#84705e'],
  MEAD = ['#8a8a4a', '#6f7a3a', '#a39a56', '#5d6a34', '#b5a868', '#7a8242'];
function blades(g, top, n, cols, h = 16) {
  for (let i = 0; i < n; i++) {
    const x = rr(-5, VW + 5),
      y = top(x) + rnd() ** 1.2 * (VH - top(x) + 10),
      q = clamp((y - top(x)) / 160);
    line(
      g,
      [
        [x, y],
        [x + rr(-4, 4) * (q + 0.4), y - rr(0.4, 1) * h * (q + 0.35)],
      ],
      rr(0.7, 1.7) * (q + 0.5),
      pick(cols),
    );
  }
}
function pine(g, x, y, h, c = ['#1c3324', '#254230', '#315239', '#3f6343']) {
  line(
    g,
    [
      [x, y],
      [x, y - h * 0.3],
    ],
    h * 0.035,
    '#4a382a',
  );
  for (let i = 0; i < 15; i++) {
    const u = i / 14,
      w = h * 0.21 * (1 - u) ** 0.85 + 1.5,
      yy = y - h * 0.16 - u * h * 0.82;
    for (let j = 0; j < 11; j++) {
      const d = rr(-1, 1);
      line(
        g,
        [
          [x + d * w * 0.2, yy - h * 0.03],
          [x + d * w, yy + h * 0.035 + abs(d) * h * 0.02],
        ],
        h * 0.017,
        pick(c),
      );
    }
  }
}
function yak(g, x, y, s, f, c = '#2a2320') {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  for (const a of [-16, -10, 12, 18])
    line(
      g,
      [
        [a, -16],
        [a, -1],
      ],
      4.4,
      '#171210',
    );
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-26, -24);
  g.bezierCurveTo(-24, -42, -6, -40, 4, -46);
  g.bezierCurveTo(16, -48, 26, -40, 27, -28);
  g.lineTo(25, -8);
  g.lineTo(-24, -8);
  g.fill();
  for (let i = 0; i < 60; i++) {
    const a = rr(-25, 25);
    line(
      g,
      [
        [a, -20],
        [a + rr(-2, 2), -3 - rnd() * 4],
      ],
      1.3,
      pick(['#1b1614', '#3a302a', '#4a3d34']),
    );
  }
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(32, -27, 9, 7, 0.5, 0, TAU);
  g.fill();
  line(
    g,
    [
      [29, -34],
      [24, -43],
      [30, -50],
    ],
    2.2,
    '#cfc6b4',
  );
  line(
    g,
    [
      [34, -34],
      [40, -42],
      [37, -50],
    ],
    2.2,
    '#cfc6b4',
  );
  line(
    g,
    [
      [-26, -28],
      [-33, -18],
      [-31, -8],
    ],
    5,
    '#14100e',
  );
  dot(g, 24, -14, 2.4, '#c9302e');
  g.restore();
}
function horse(g, x, y, s, f, c = '#6a4428') {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  for (const [a, b] of [
    [-15, -2],
    [-10, 2],
    [13, -1],
    [18, 3],
  ])
    line(
      g,
      [
        [a, -22],
        [a + b, -11],
        [a + b * 0.3, -1],
      ],
      3.4,
      c,
    );
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-20, -33);
  g.bezierCurveTo(-8, -39, 8, -35, 17, -37);
  g.bezierCurveTo(26, -30, 20, -20, 12, -20);
  g.bezierCurveTo(-2, -16, -14, -19, -20, -24);
  g.fill();
  poly(
    g,
    [
      [12, -36],
      [22, -26],
      [31, -12],
      [27, -9],
    ],
    c,
  );
  poly(
    g,
    [
      [26, -14],
      [36, -6],
      [33, -2],
      [25, -9],
    ],
    c,
  );
  line(
    g,
    [
      [14, -37],
      [27, -16],
    ],
    3,
    '#1f1510',
  );
  line(
    g,
    [
      [-20, -31],
      [-26, -18],
      [-24, -8],
    ],
    3,
    '#1f1510',
  );
  g.restore();
}
function lodge(g, x, y, w, o = {}) {
  const h = o.h || 34;
  bricks(g, x - w / 2, y - h, w, h, o.c || '#a59a8a', 5);
  const n = max(2, floor(w / 22));
  for (let i = 0; i < n; i++) {
    const a = x - w / 2 + ((i + 0.5) * w) / n;
    g.fillStyle = o.t || '#2f5f9a';
    g.fillRect(a - 7, y - h * 0.74, 14, h * 0.42);
    g.fillStyle = '#e8eef0';
    g.fillRect(a - 5.4, y - h * 0.69, 10.8, h * 0.33);
    g.fillStyle = '#3a444c';
    g.fillRect(a - 4.6, y - h * 0.66, 9.2, h * 0.27);
    win(g, a - 5, y - h * 0.68, 10, h * 0.31);
  }
  poly(
    g,
    [
      [x - w / 2 - 6, y - h + 2],
      [x + w / 2 + 6, y - h + 2],
      [x + w / 2 - 5, y - h - h * 0.48],
      [x - w / 2 + 5, y - h - h * 0.48],
    ],
    o.r || '#2f6fae',
  );
  for (let i = 0; i < w / 7; i++)
    line(
      g,
      [
        [x - w / 2 + 5 + i * 7, y - h - h * 0.46],
        [x - w / 2 + i * 7.2 - 4, y - h + 1],
      ],
      0.7,
      'rgba(255,255,255,.22)',
    );
  if (o.snow)
    for (let i = 0; i < w / 5; i++)
      ell(g, x + rr(-w / 2, w / 2), y - h - rr(3, h * 0.42), rr(4, 11), rr(1.5, 3.4), 'rgba(248,251,255,.9)');
}
function chorten(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#d9d2c4';
  g.fillRect(-24, -10, 48, 10);
  g.fillStyle = '#efeadf';
  g.fillRect(-20, -22, 40, 13);
  g.fillStyle = '#a8322a';
  g.fillRect(-20, -15, 40, 3);
  g.fillStyle = '#f6f2e8';
  g.beginPath();
  g.moveTo(-14, -22);
  g.quadraticCurveTo(-21, -46, 0, -48);
  g.quadraticCurveTo(21, -46, 14, -22);
  g.fill();
  g.fillStyle = '#e6bd55';
  g.fillRect(-6, -56, 12, 9);
  for (let i = 0; i < 7; i++) {
    g.fillStyle = i % 2 ? '#c9973a' : '#e8c260';
    g.fillRect(-5 + i * 0.6, -59 - i * 3.4, 10 - i * 1.2, 3.4);
  }
  dot(g, 0, -85, 2.6, '#f0cb60');
  g.restore();
}
const cairn = (g, cx, cy) => {
  [
    [0, 0, 24],
    [-16, 2, 17],
    [17, 3, 18],
    [2, -17, 18],
    [-3, -32, 14],
    [3, -45, 11],
    [0, -56, 8],
  ].forEach((a) => rock(g, cx + a[0], cy + a[1], a[2], [128, 114, 102]));
};
const trekkers = (t, y, s, n, d, x0, x1) => {
  const a = DUR(L.hr, 6.4, 17.4, 0.6);
  if (a < 0.2) return;
  for (let i = 0; i < n; i++) {
    const W_ = x1 - x0,
      u = ((i * W_) / n + t * 7 * s + i * 23) % W_,
      x = d > 0 ? x0 + u : x1 - u,
      ph = t * 2.6 + i * 1.3,
      l = [
        ['pack', '#c9632c', '#3a5f7a'],
        ['pack', '#2f6f8a', '#8a3a2e'],
        ['doko', '#7a5a4a', '#4a4a3a'],
        ['pack', '#3f7a4a', '#5a4a3a'],
        ['coat', '#e0b43c', '#2a2c33'],
      ][i % 5];
    tint(
      (g) => {
        g.save();
        g.translate(x, y(x));
        g.scale(d * s, s);
        g.translate(-FW / 2, -FHH + 3);
        person(g, l, ph);
        g.restore();
      },
      x - 34 * s,
      y(x) - 68 * s,
      68 * s,
      72 * s,
    );
  }
};
const herdOf = (t, fn, L_) => {
  for (const [x, y, s, f, c] of L_)
    tint((g) => fn(g, x * VW + sin(t * 0.05 + x * 40) * 8, y, s, f, c), x * VW - 60 * s, y - 60 * s, 120 * s, 66 * s);
};
const wild = (x, y, w, h, fn) => tint(fn, x - w / 2, y - h, w, h + 6);
/* ---- animals of the Terai ---- */
function rhino(g, x, y, s, f) {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  const c = '#7d7a78',
    d = '#5d5a59';
  for (const [a, q] of [
    [-30, d],
    [24, d],
    [-22, c],
    [34, c],
  ])
    poly(
      g,
      [
        [a - 6, -24],
        [a + 6, -24],
        [a + 5, 0],
        [a - 5, 0],
      ],
      q,
    );
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-42, -32);
  g.bezierCurveTo(-40, -56, -10, -54, 10, -54);
  g.bezierCurveTo(34, -56, 44, -44, 42, -30);
  g.bezierCurveTo(30, -14, -24, -14, -42, -24);
  g.fill();
  for (const P_ of [
    [
      [-20, -53],
      [-25, -34],
      [-22, -18],
    ],
    [
      [14, -54],
      [19, -36],
      [15, -18],
    ],
    [
      [-40, -28],
      [-28, -24],
      [-24, -18],
    ],
  ]) {
    g.strokeStyle = d;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(...P_[0]);
    g.quadraticCurveTo(...P_[1], ...P_[2]);
    g.stroke();
  }
  for (let i = 0; i < 34; i++) dot(g, rr(-36, -14), rr(-46, -22), 0.9, 'rgba(50,46,46,.5)');
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(36, -50);
  g.bezierCurveTo(52, -50, 58, -34, 72, -26);
  g.lineTo(70, -17);
  g.bezierCurveTo(56, -14, 46, -20, 38, -26);
  g.fill();
  poly(
    g,
    [
      [64, -29],
      [71, -46],
      [72, -25],
    ],
    '#b9b2a4',
  );
  ell(g, 45, -50, 3, 6, d, 0.4);
  dot(g, 56, -31, 1.4, '#1a1716');
  line(
    g,
    [
      [-42, -38],
      [-47, -24],
    ],
    2,
    d,
  );
  g.restore();
}
function tusker(g, x, y, s, f, mahout) {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  const c = '#6d6865',
    d = '#4f4b49';
  for (const [a, q] of [
    [-26, d],
    [22, d],
    [-17, c],
    [31, c],
  ])
    poly(
      g,
      [
        [a - 7, -40],
        [a + 7, -40],
        [a + 6, 0],
        [a - 6, 0],
      ],
      q,
    );
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-38, -50);
  g.bezierCurveTo(-36, -88, 0, -92, 18, -84);
  g.bezierCurveTo(40, -80, 44, -54, 36, -40);
  g.bezierCurveTo(12, -28, -20, -30, -36, -38);
  g.fill();
  g.beginPath();
  g.ellipse(46, -74, 17, 18, 0, 0, TAU);
  g.fill();
  line(
    g,
    [
      [58, -68],
      [66, -44],
      [62, -20],
      [70, -10],
    ],
    8,
    c,
  );
  g.fillStyle = d;
  g.beginPath();
  g.ellipse(36, -70, 12, 17, 0.2, 0, TAU);
  g.fill();
  line(
    g,
    [
      [57, -60],
      [70, -54],
      [76, -58],
    ],
    3,
    '#f0e8d4',
  );
  dot(g, 54, -78, 1.5, '#14110f');
  line(
    g,
    [
      [-38, -58],
      [-44, -34],
    ],
    2.2,
    d,
  );
  if (mahout) {
    g.fillStyle = '#a83a2e';
    g.fillRect(-22, -93, 34, 9);
    sitP(g, 22, -88, '#5a6a4a');
    sitP(g, -12, -92, '#c9862e');
    sitP(g, 2, -92, '#3a6f8a');
  }
  g.restore();
}
function tiger(g, x, y, s, f, ph) {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  const c = '#d98232',
    w = sin(ph) * 5;
  for (const [a, q] of [
    [-22, -w],
    [20, w],
    [-16, w],
    [26, -w],
  ])
    line(
      g,
      [
        [a, -20],
        [a + q * 0.6, -10],
        [a + q, -1],
      ],
      5,
      q > 0 ? c : '#b56a26',
    );
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-30, -26);
  g.bezierCurveTo(-20, -35, 14, -32, 28, -32);
  g.bezierCurveTo(36, -26, 30, -15, 20, -14);
  g.bezierCurveTo(4, -11, -18, -12, -28, -17);
  g.fill();
  ell(g, 0, -14, 20, 2.6, '#f6e6cc');
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(39, -31, 9.4, 8, 0, 0, TAU);
  g.fill();
  ell(g, 45, -28, 4, 3.4, '#f6e6cc');
  dot(g, 33, -38, 2.8, '#26190f');
  dot(g, 43, -33, 1.1, '#111');
  for (let i = 0; i < 13; i++) {
    const a = -26 + i * 4.4;
    line(
      g,
      [
        [a, -31],
        [a + rr(-2, 2), -21 + rr(-3, 3)],
      ],
      1.7,
      '#26190f',
    );
  }
  for (const a of [34, 38, 42])
    line(
      g,
      [
        [a, -38],
        [a - 0.6, -33.5],
      ],
      1.2,
      '#26190f',
    );
  g.strokeStyle = c;
  g.lineWidth = 3.6;
  g.beginPath();
  g.moveTo(-29, -24);
  g.bezierCurveTo(-46, -20, -46, -38, -56, -34);
  g.stroke();
  g.restore();
}
function gharial(g, x, y, s, f) {
  g.save();
  g.translate(x, y);
  g.scale(s * f, s);
  g.fillStyle = '#6f6a4a';
  g.beginPath();
  g.moveTo(-70, -2);
  g.quadraticCurveTo(-30, -12, 0, -13);
  g.quadraticCurveTo(24, -13, 34, -9);
  g.lineTo(66, -5);
  g.lineTo(66, -2);
  g.lineTo(30, -1);
  g.quadraticCurveTo(-20, 2, -70, -2);
  g.fill();
  for (let i = 0; i < 16; i++)
    poly(
      g,
      [
        [-60 + i * 6, -7 - min(i, 6) * 0.8],
        [-57 + i * 6, -12 - min(i, 6) * 0.6],
        [-54 + i * 6, -7 - min(i, 6) * 0.8],
      ],
      '#5a553a',
    );
  dot(g, 31, -11, 1.6, '#1a1a10');
  g.restore();
}
/* ---- a river or wetland bank, used by the Terai parks ---- */
function parkFar(cols, h1 = 74, h2 = 104, gr = 1, WL = 572) {
  return [
    [
      'far',
      0.44,
      (g) => {
        seed = 8;
        treeLine(g, HZ + 12, h1, cols, -10, VW + 10, 1.35);
        g.clearRect(0, WL, VW, VH);
      },
    ],
    [
      'mid',
      0.2,
      (g) => {
        seed = 15;
        treeLine(g, HZ + 18, h2, cols, VW * 0.68, VW + 30, 1.1);
        treeLine(g, HZ + 16, h2 * 0.8, cols, -20, VW * 0.16, 1);
        if (gr)
          for (let i = 0; i < 9000; i++) {
            const y = HZ + 8 + rnd() ** 0.8 * (WL - HZ - 8),
              q = (y - HZ) / (WL - HZ),
              h = lerp(5, 15, q),
              x = rr(-5, VW + 5);
            line(
              g,
              [
                [x, y + 1],
                [x + rr(-3, 3), y - h],
              ],
              rr(0.6, 1.4),
              pick(gr),
            );
          }
        g.clearRect(0, WL, VW, VH);
      },
      { fogk: 0.35 },
    ],
  ];
}
const DRY = ['#c4a25c', '#d8bb74', '#a98a48', '#b39a55', '#8f8a44', '#e2cb8c'],
  WET = ['#6f9a44', '#86ae52', '#5a8438', '#a3bc62', '#4c7432', '#93a84e'],
  grassNow = () => ([4, 5, 6, 7, 8, 9].includes(L.mth) ? WET : DRY);
function TERAI(o) {
  return Object.assign({ g: 'n', mist: 1, fov: 112, hz: 548 }, o, {
    build() {
      for (const a of parkFar(SAL, 74, 104, grassNow())) layer(...a);
      layer(
        'near',
        0.03,
        (g) => {
          seed = o.seed || 25;
          o.near.call(this, g);
        },
        { fogk: 0.08 },
      );
      seed = o.seed || 25;
      fg = [];
      const sp = [];
      for (let i = 0; i < 8; i++) {
        const c = mk(Math.ceil(220 * k), Math.ceil(420 * k)),
          g = c.getContext('2d');
        g.scale(k, k);
        reed(g, 110, 416);
        sp.push(c);
      }
      for (let i = 0; i < (o.reeds ?? 50); i++) {
        const e = rnd() < 0.62,
          x = e ? VW * (1 - 0.27 * rnd() ** 1.3) + 30 : rr(-40, VW * 0.5),
          d = rnd();
        fg.push({
          s: floor(rnd() * 8),
          x,
          y: VH + lerp(10, 150, d) + (e ? 0 : 120),
          z: lerp(0.6, 1.05, d),
          p: rr(0, 9),
        });
      }
      fg.sort((a, b) => a.y - b.y);
      fg.sp = sp;
      fg.lit = sp.map((c) => mk(c.width, c.height));
    },
    draw(t) {
      sky(t);
      const F = L.fog,
        h = L.hr;
      put('far');
      mist(HZ + 4, 70, F * 1.1, 4, t, 700);
      if (DUR(h, 5.6, 18.4, 0.4) > 0.2) {
        flock(t, 190, -1, 150, 60, 13, birds());
        flock(t, 262, 1, 200, 150, 9, birds());
      }
      put('mid');
      o.back.call(this, t);
      mist(560, 80, F * 1.2, 6, t, 200);
      water(t, 572, o.wc ? o.wc[0] : [16, 40, 46], o.wc ? o.wc[1] : [70, 104, 112], 0.6, 1);
      o.over && o.over.call(this, t);
      mist(622, 110, F * 1.1, 9, t, 1100);
      put('near');
      o.life && o.life.call(this, t);
      mist(792, 130, F * 0.55, 13, t, 300);
      if (L.mth >= 4 && L.mth <= 8 && L.night > 0.5)
        for (let i = 0; i < 40; i++) {
          const x = (i * 173.3 + sin(t * 0.3 + i) * 40) % VW,
            y = 552 + ((i * 67.7) % 300) + sin(t * 0.5 + i * 2) * 14,
            a = max(0, sin(t * 1.3 + i * 1.9)) ** 3;
          glow(x, y, 9, '200,255,110', a * 0.9);
        }
      {
        const e = ss(0.4, 0.8, L.night) * max(0.45, DUR(h, 17.5, 23, 0.6));
        if (e > 0.03) {
          campFire(t, VW * (o.cf || 0.53), VH - 52, 1.15, e);
          X.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 5; i++) {
            const x = VW * (0.84 + i * 0.021),
              y = 560 - (i % 2) * 3;
            glow(x, y, 20, '255,180,90', 0.6 * e);
            const q = X.createLinearGradient(0, 575, 0, 650);
            q.addColorStop(0, `rgba(255,190,110,${0.28 * e})`);
            q.addColorStop(1, 'rgba(255,170,80,0)');
            X.fillStyle = q;
            X.fillRect(x - 1.4 + sin(t * 1.6 + i) * 1.2, 575, 2.8, 75);
          }
          X.globalCompositeOperation = 'source-over';
        }
      }
      foreground(t, 1.3 + wx.wind * 0.26);
      finish(t);
    },
  });
}
const bankLine = (x) =>
  830 + sin(x * 0.006) * 20 + sin(x * 0.021 + 1) * 7 - (x < VW * 0.25 ? 22 * (1 - x / VW / 0.25) : 0);
function grassBank(g) {
  g.fillStyle = '#6f6338';
  g.beginPath();
  g.moveTo(-5, VH);
  for (let x = -5; x <= VW + 20; x += 16) g.lineTo(x, bankLine(x));
  g.lineTo(VW + 20, VH);
  g.fill();
  const c = grassNow().concat(['#6f7434', '#5b642c']);
  for (let i = 0; i < 5200; i++) {
    const x = rr(-5, VW + 5),
      y = bankLine(x) + rnd() * 90;
    line(
      g,
      [
        [x, y],
        [x + rr(-7, 7), y - rr(14, 36)],
      ],
      rr(0.8, 2),
      pick(c),
    );
  }
}
/* ================= the places ================= */
{
  const J = G_(28.7, 80.18);
  PL.suklaphanta = TERAI({
    ne: 'शुक्लाफाँटा',
    at: 'कञ्चनपुर',
    lat: 28.85,
    lng: 80.2,
    vc: 248,
    near(g) {
      simal(g, VW * 0.105, VH - 28, 640);
      grassBank(g);
      boat(g, VW * 0.66, 820);
    },
    back(t) {
      tint((g) => machan(g, VW * 0.615, 570, 1), VW * 0.615 - 40, 430, 80, 144);
      const H_ = [
        [0.305, 1.05, 1, 0, 1],
        [0.352, 0.9, -1, 1, 0],
        [0.395, 0.94, 1, 1, 0],
        [0.445, 1.08, -1, 0, 1],
        [0.472, 0.62, 1, 0, 0],
        [0.508, 0.9, 1, 1, 0],
        [0.553, 0.88, -1, 0, 0],
        [0.252, 0.86, 1, 1, 0],
      ];
      H_.forEach((d, i) => {
        const c = (t * 0.06 + i * 0.31) % 1,
          q = d[3] ? 2.05 - 2.05 * ss(0.6, 0.72, c) * (1 - ss(0.9, 0.99, c)) : 0,
          x = d[0] * VW,
          y = 571 - ((i * 5) % 9);
        tint((g) => deer(g, x, y, d[1] * 1.12, d[2], q, d[4]), x - 66, y - 92, 132, 96);
      });
      tint(
        (g) => {
          crane(g, VW * 0.775, 573, 1.35, -1, 0.05 * sin(t * 0.5));
          crane(g, VW * 0.826, 571, 1.28, 1, 0);
        },
        VW * 0.72,
        500,
        VW * 0.15,
        76,
      );
    },
  });
  PL.chitwan = TERAI({
    ne: 'चितवन',
    at: 'राप्ती नदी · सौराहा',
    lat: 27.575,
    lng: 84.5,
    vc: 262,
    seed: 27,
    wc: [
      [40, 48, 40],
      [108, 118, 104],
    ],
    reeds: 34,
    near(g) {
      grassBank(g);
      boat(g, VW * 0.3, 826);
      boat(g, VW * 0.44, 842);
      bigTree(g, VW * 0.03, VH - 20, 520, SAL);
    },
    back(t) {
      const x = VW * 0.36 + sin(t * 0.03) * 30;
      wild(x, 572, 170, 80, (g) => rhino(g, x, 571, 1.05, 1));
      wild(VW * 0.49, 570, 150, 70, (g) => rhino(g, VW * 0.49, 568, 0.72, -1));
      const e = ((t * 5 + 300) % (VW + 500)) - 250,
        on = DUR(L.hr, 6.5, 17.5, 0.5) > 0.3;
      if (on)
        wild(e, 571, 190, 150, (g) => {
          g.save();
          g.translate(0, abs(sin(t * 1.6)) * -1.2);
          tusker(g, e, 571, 1.05, 1, 1);
          g.restore();
        });
      tint(
        (g) => {
          egret(g, VW * 0.6, 572, 1.1, 1);
          egret(g, VW * 0.63, 571, 1, -1);
          egret(g, x - 20, 571 - 58, 0.8, 1);
        },
        VW * 0.3,
        490,
        VW * 0.36,
        86,
      );
    },
    over(t) {
      tint(
        (g) => {
          ell(g, VW * 0.7, 640, 120, 9, '#d2c4a0');
          gharial(g, VW * 0.68, 637, 1.0, -1);
          gharial(g, VW * 0.735, 641, 0.8, 1);
        },
        VW * 0.6,
        606,
        VW * 0.2,
        46,
      );
    },
  });
  PL.bardiya = TERAI({
    ne: 'बर्दिया',
    at: 'कर्णाली नदी',
    lat: 28.45,
    lng: 81.25,
    vc: 285,
    seed: 33,
    wc: [
      [14, 58, 66],
      [78, 136, 144],
    ],
    reeds: 44,
    near(g) {
      grassBank(g);
      bigTree(g, VW * 0.97, VH - 10, 480, SAL);
    },
    back(t) {
      for (const [a, f, q] of [
        [0.62, 1, 1],
        [0.655, -1, 1],
        [0.69, 1, 0],
        [0.72, -1, 1],
      ])
        wild(a * VW, 571, 130, 96, (g) => deer(g, a * VW, 571, 0.86, f, q * 2, 0));
      const u = ((t + 20) % 260) / 150;
      if (u < 1) {
        const x = lerp(-60, VW * 0.56, u);
        wild(x, 572, 140, 60, (g) => tiger(g, x, 571, 1.05, 1, t * 3));
      }
    },
    over(t) {
      const u = (t * 0.12) % 1,
        x = VW * (0.36 + 0.1 * floor((t * 0.12) % 3));
      if (u < 0.35) {
        const a = sin((u / 0.35) * PI);
        tint(
          (g) => {
            g.save();
            g.beginPath();
            g.rect(x - 60, 600, 120, 62);
            g.clip();
            ell(g, x, 664 - a * 14, 26, 11, '#8a8f94', -0.2);
            poly(
              g,
              [
                [x - 6, 654 - a * 14],
                [x + 2, 643 - a * 14],
                [x + 8, 655 - a * 14],
              ],
              '#767b80',
            );
            g.restore();
          },
          x - 60,
          610,
          120,
          54,
        );
      }
    },
  });
  PL.koshitappu = TERAI({
    ne: 'कोशी टप्पु',
    at: 'सप्तकोशी',
    lat: 26.65,
    lng: 87.0,
    vc: 100,
    seed: 39,
    wc: [
      [36, 54, 58],
      [116, 138, 140],
    ],
    reeds: 46,
    near(g) {
      grassBank(g);
      boat(g, VW * 0.6, 826);
    },
    back(t) {
      for (const [a, s, f] of [
        [0.24, 1.0, 1],
        [0.29, 1.1, -1],
        [0.34, 0.92, 1],
        [0.4, 1.05, 1],
        [0.45, 0.7, -1],
      ])
        wild(a * VW, 572, 110, 56, (g) => buffalo(g, a * VW, 571, s, f));
      tint(
        (g) => {
          for (let i = 0; i < 7; i++)
            egret(g, VW * (0.55 + i * 0.036), 572 - (i % 3), 1.0 + (i % 2) * 0.2, i % 2 ? 1 : -1);
          crane(g, VW * 0.52, 572, 1.2, -1, 0);
        },
        VW * 0.48,
        500,
        VW * 0.36,
        76,
      );
    },
    over(t) {
      tint(
        (g) => {
          for (let i = 0; i < 46; i++) {
            const x = (i * 61.8 + t * (2 + (i % 3))) % VW,
              y = 596 + ((i * 37) % 70);
            ell(g, x, y, 7 + (y - 590) * 0.06, 3, '#5a4636');
            dot(g, x + 7, y - 5, 2.3, i % 3 ? '#2a4a38' : '#8a5a34');
          }
        },
        0,
        580,
        VW,
        96,
      );
      const x = ((t * 6) % (VW + 300)) - 150;
      if (DUR(L.hr, 6, 18) > 0.3)
        wild(x, 700, 200, 70, (g) => {
          g.save();
          g.translate(x, 694);
          g.scale(0.8, 0.8);
          g.fillStyle = '#4b3422';
          g.beginPath();
          g.moveTo(-92, -15);
          g.quadraticCurveTo(0, 20, 96, -18);
          g.quadraticCurveTo(0, 0, -92, -15);
          g.fill();
          g.restore();
          std(g, x - 30, 694, ['lungi', '#7a8a9a', '#4a6a8a'], 0.8);
        });
    },
  });
  PL.ghodaghodi = TERAI({
    ne: 'घोडाघोडी ताल',
    at: 'कैलाली',
    lat: 28.684,
    lng: 80.945,
    vc: 170,
    seed: 43,
    wc: [
      [18, 54, 40],
      [78, 120, 96],
    ],
    reeds: 36,
    near(g) {
      grassBank(g);
      bigTree(g, VW * 0.98, VH, 520, SAL);
      boat(g, VW * 0.36, 834);
    },
    back(t) {
      tint(
        (g) => {
          pagodaRoof(g, VW * 0.3, 540, 12, 34, 20);
          g.fillStyle = '#b5563a';
          g.fillRect(VW * 0.3 - 17, 540, 34, 32);
          g.fillStyle = '#2a170e';
          g.fillRect(VW * 0.3 - 6, 548, 12, 24);
          gajur(g, VW * 0.3, 521, 8);
          for (let i = 0; i < 6; i++) egret(g, VW * (0.42 + i * 0.05), 572, 1, i % 2 ? 1 : -1);
        },
        VW * 0.26,
        490,
        VW * 0.5,
        86,
      );
    },
    over(t) {
      tint(
        (g) => {
          seed = 5;
          for (let i = 0; i < 150; i++) {
            const q = rnd(),
              x = rr(-20, VW + 20),
              y = 590 + q * 190,
              s = 0.4 + q * 1.5;
            ell(g, x, y, 13 * s, 4.4 * s, pick(['#3f7a44', '#4f8a4c', '#35683c', '#5f9a56']));
            line(
              g,
              [
                [x, y],
                [x + 11 * s, y - 1 * s],
              ],
              0.7,
              'rgba(20,50,24,.5)',
            );
            if (rnd() < (L.mth >= 5 && L.mth <= 9 ? 0.4 : 0.1)) {
              for (let j = -2; j < 3; j++)
                poly(
                  g,
                  [
                    [x - 1 * s, y - 3 * s],
                    [x + j * 4 * s, y - 12 * s + abs(j) * 2 * s],
                    [x + 1 * s, y - 3 * s],
                  ],
                  j % 2 ? '#e88ab0' : '#f3b6cc',
                );
            }
          }
        },
        0,
        574,
        VW,
        226,
      );
    },
  });
}
/* Rara, Gosaikunda, Gokyo, Phoksundo */
{
  const flat = (x) => VH - 96 + sin(x * 0.004) * 22 + sin(x * 0.011) * 8;
  PL.rara = NAT({
    cf: [0.52, -60, 1.1],
    ne: 'रारा ताल',
    at: 'मुगु · २९९० मि.',
    lat: 29.53,
    lng: 82.085,
    vc: 12,
    fov: 66,
    hz: 548,
    WL: 590,
    wc: [
      [6, 34, 84],
      [30, 92, 150],
    ],
    wd: 0.7,
    mist: 0.35,
    seed: 71,
    T() {
      const S = (a, b, c, d, e, f, g_, h) => {
        const q = VC * R,
          v = (x, z) => [x * cos(q) + z * sin(q), -x * sin(q) + z * cos(q)];
        return [...v(a, b), c, ...v(d, e), f, g_, h];
      };
      return [
        {
          eye: 3.02,
          zn: 16,
          zf: 60,
          haze: 90,
          step: 1.007,
          rough: 0.2,
          rib: 0.6,
          jag: 1.9,
          vex: 1.5,
          block: 0.4,
          base: (x, z) => 3 + min(1.2, (z - 16) * 0.06) + fbm(x * 0.3, z * 0.3) * 0.7,
          segs: [
            S(-14, 44, 6.4, -4, 40, 5.6, 0.8, 0.2),
            S(-4, 40, 5.6, 5, 46, 6.6, 0.9, 0.2),
            S(5, 46, 6.6, 16, 40, 5.8, 0.9, 0.2),
            S(16, 40, 5.8, 26, 46, 6.9, 0.9, 0.2),
          ],
          mat: snowMat({ sl: 4.3, tl: 3.9 }),
        },
        {
          eye: 3.02,
          zn: 2.6,
          zf: 15,
          haze: 40,
          step: 1.007,
          rough: 0.08,
          rib: 1.1,
          block: 0,
          base: (x, z) => 2.985 + max(0, z - 3.6) * 0.03 + fbm(x * 0.8, z * 0.8, 4) * 0.22 * ss(2.8, 5, z),
          segs: [
            S(-8, 4.6, 3.7, -2.6, 6, 3.62, 0.42, 0),
            S(-2.6, 6, 3.62, 1.6, 6.4, 3.42, 0.4, 0),
            S(1.6, 6.4, 3.42, 7, 5, 3.85, 0.42, 0),
            S(-5, 10, 4.2, 6, 11, 4.3, 0.4, 0),
          ],
          mat: snowMat({ sl: 4.0, tl: 3.75, ws: 0.6 }),
        },
      ];
    },
    bands: [430, 500],
    near(g) {
      bankOf(g, flat, '#8f8a52', '#5f6a38', 2600, MEAD);
      blades(g, flat, 4200, MEAD, 15);
      for (const [x, h] of [
        [0.03, 330],
        [0.09, 250],
        [0.14, 180],
        [0.93, 300],
        [0.985, 380],
        [0.88, 190],
      ])
        pine(g, VW * x, flat(VW * x) + 16, h);
      lodge(g, VW * 0.27, flat(VW * 0.27) + 12, 86, { c: '#b9a88c', r: '#6a5a48', t: '#7a4a2a' });
      if (L.mth <= 2 || L.mth === 11)
        for (let i = 0; i < 26; i++) {
          const x = rr(0, VW);
          patch(g, x, flat(x) + rr(8, 80), rr(20, 60), rr(3, 7));
        }
    },
    life(t) {
      herdOf(t, horse, [
        [0.4, flat(0.4 * VW) + 14, 0.95, 1, '#6a4428'],
        [0.46, flat(0.46 * VW) + 24, 1.05, -1, '#8a6a4a'],
        [0.62, flat(0.62 * VW) + 20, 0.9, 1, '#3a2c22'],
      ]);
      trekkers(t, (x) => flat(x) + 38, 1.0, 3, 1, VW * 0.2, VW * 0.9);
    },
  });
  PL.gosaikunda = NAT({
    cf: [0.4, -52, 1.1],
    ne: 'गोसाइँकुण्ड',
    at: 'रसुवा · ४३८० मि.',
    lat: 28.082,
    lng: 85.415,
    vc: 70,
    fov: 74,
    hz: 520,
    WL: 600,
    high: 0.6,
    wc: [
      [6, 30, 52],
      [34, 84, 112],
    ],
    wd: 0.7,
    seed: 73,
    T() {
      const S = (a, b, c, d, e, f, g_, h) => {
        const q = VC * R,
          v = (x, z) => [x * cos(q) + z * sin(q), -x * sin(q) + z * cos(q)];
        return [...v(a, b), c, ...v(d, e), f, g_, h];
      };
      return [
        {
          eye: 4.42,
          zn: 0.55,
          zf: 14,
          haze: 80,
          step: 1.007,
          rough: 0.055,
          rib: 2.2,
          jag: 0.3,
          block: 1,
          base: (x, z) => 4.375 + ss(0.75, 2.6, z + abs(x) * 0.5) * 0.32 + fbm(x * 2, z * 2, 4) * 0.06,
          segs: [
            S(-2.4, 1.3, 4.95, -1.1, 2.3, 4.86, 0.62, 0.6),
            S(-1.1, 2.3, 4.86, 0.2, 2.9, 4.72, 0.6, 0.6),
            S(0.2, 2.9, 4.72, 1.4, 2.4, 5.0, 0.66, 0.7),
            S(1.4, 2.4, 5.0, 2.6, 1.2, 4.9, 0.64, 0.6),
            S(1.4, 2.4, 4.98, 1.0, 1.4, 4.55, 0.5, 0.5),
            S(-1.1, 2.3, 4.84, -0.9, 1.3, 4.5, 0.5, 0.5),
            S(-3, 8, 5.4, 3, 9, 5.6, 0.8, 0.3),
          ],
          mat: snowMat({ sl: 4.85, tl: 3.6, f: 6, ws: 0.35, rock: [104, 96, 88] }),
        },
      ];
    },
    bands: [430],
    near(g) {
      const top = (x) => VH - 100 + sin(x * 0.0043 + 1) * 26 + sin(x * 0.013) * 8;
      bankOf(g, top, '#8d7a66', '#5d5046', 3200, ROCKY);
      for (let i = 0; i < 60; i++) {
        const x = rr(0, VW),
          q = rnd();
        rock(
          g,
          x,
          top(x) + 8 + q * 90,
          5 + q * 22,
          pick([
            [132, 120, 108],
            [108, 102, 96],
            [146, 130, 112],
          ]),
        );
      }
      if (L.mth <= 3 || L.mth >= 10)
        for (let i = 0; i < 34; i++) {
          const x = rr(0, VW),
            q = rnd();
          patch(g, x, top(x) + 10 + q * 90, rr(20, 60) * (q + 0.5), rr(3, 9) * (q + 0.5));
        }
      const x = VW * 0.68,
        y = top(VW * 0.68) + 10;
      g.fillStyle = '#b9ad9a';
      g.fillRect(x - 60, y - 10, 120, 14);
      bricks(g, x - 22, y - 54, 44, 46, '#e2d6c0', 5);
      g.fillStyle = '#2a1c14';
      g.fillRect(x - 9, y - 40, 18, 32);
      pagodaRoof(g, x, y - 52, 9, 36, 24, true);
      gajur(g, x, y - 74, 10);
      for (const d of [-44, 44]) {
        line(
          g,
          [
            [x + d, y - 8],
            [x + d, y - 86],
          ],
          2.6,
          '#c9973a',
        );
        for (const a of [-8, 0, 8])
          line(
            g,
            [
              [x + d, y - 72],
              [x + d + a, y - 78],
              [x + d + a, y - 92],
            ],
            2,
            '#d9a53a',
          );
      }
      for (let i = 0; i < 7; i++) {
        line(
          g,
          [
            [x - 40 + i * 13, y - 62],
            [x - 40 + i * 13, y - 56],
          ],
          1,
          '#6a5a3a',
        );
        ell(g, x - 40 + i * 13, y - 53, 2.6, 3.2, '#d9a53a');
      }
      line(
        g,
        [
          [x - 44, y - 62],
          [x + 44, y - 62],
        ],
        1.6,
        '#8a6a3a',
      );
      this.sh = [x, y];
      this.top = top;
      this.lt = [[x, y - 24, 150, 1, 0.8]];
    },
    over(t) {
      const ic = [0.95, 1, 0.95, 0.7, 0.1, 0, 0, 0, 0, 0, 0.1, 0.6][L.mth];
      iceSheet(t, 600, ic);
    },
    life(t) {
      const [x, y] = this.sh;
      flags(t, x, y - 76, VW * 0.44, VH - 70, 24, 24, 14, 1);
      flags(t, x, y - 76, VW * 0.97, VH - 120, 24, 24, 14, 3);
      trekkers(t, (q) => this.top(q) + 44, 1.1, 3, 1, VW * 0.1, VW * 0.6);
      tint(
        (g) => {
          std(g, x - 86, y + 8, ['sari', '#c9302e', '#e0a93c'], 1);
          std(g, x + 88, y + 8, ['monk', '#d9762e', '#d9762e'], 1);
        },
        x - 120,
        y - 70,
        240,
        84,
      );
    },
  });
  {
    const q = G_(27.954, 86.694);
    PL.gokyo = NAT({
      cf: [0.3, -44, 1.1],
      ne: 'गोक्यो ताल र चोयु',
      at: 'सोलुखुम्बु · ४७९० मि.',
      lat: 27.954,
      lng: 86.694,
      vc: 4,
      fov: 62,
      hz: 560,
      WL: 598,
      high: 0.9,
      mist: 0,
      wc: [
        [4, 48, 78],
        [26, 120, 150],
      ],
      wd: 0.72,
      seed: 75,
      T() {
        return [
          {
            eye: 4.83,
            zn: 4.2,
            zf: 26,
            haze: 130,
            step: 1.006,
            rough: 0.12,
            rib: 1.0,
            block: 1.2,
            base: (x, z) => 4.79 + ss(4.5, 13, z) * 0.75 + fbm(x * 1.3, z * 1.3, 4) * 0.16,
            segs: [
              q.s([28.0942, 86.6608], 8.188, [28.097, 86.705], 7.6, 0.95, 0.15),
              q.s([28.097, 86.705], 7.55, [28.0981, 86.7422], 7.952, 1.05, 0.35),
              q.s([28.0981, 86.7422], 7.95, [28.07, 86.78], 7.0, 1.1, 0.3),
              q.s([28.0942, 86.6608], 8.18, [28.09, 86.6], 7.35, 0.95, 0.15),
              q.s([28.09, 86.6], 7.35, [28.05, 86.58], 6.6, 1, 0.3),
              q.s([28.0942, 86.6608], 8.1, [28.05, 86.675], 6.0, 0.95, 0.25),
              q.s([28.0981, 86.7422], 7.9, [28.05, 86.735], 5.9, 1.0, 0.4),
              q.s([28.045, 86.63], 6.2, [27.995, 86.655], 5.55, 0.75, 0.6),
              q.s([28.03, 86.76], 6.1, [27.985, 86.735], 5.45, 0.75, 0.6),
            ],
            mat: snowMat({ sl: 5.35, tl: 3.9 }),
          },
        ];
      },
      bands: [430],
      near(g) {
        const top = (x) => VH - 104 + sin(x * 0.0051) * 20 + sin(x * 0.014) * 8;
        this.top = top;
        bankOf(g, top, '#8d7a66', '#5d5046', 3200, ROCKY);
        for (let i = 0; i < 50; i++) {
          const x = rr(0, VW),
            z = rnd();
          rock(
            g,
            x,
            top(x) + 8 + z * 90,
            4 + z * 20,
            pick([
              [132, 120, 108],
              [108, 102, 96],
            ]),
          );
        }
        for (const [x, w] of [
          [0.13, 120],
          [0.215, 96],
          [0.05, 90],
        ])
          lodge(g, VW * x, top(VW * x) + 10, w, { r: pick(['#2f7a5a', '#2f6fae', '#a83a2e']) });
        cairn(g, VW * 0.74, top(VW * 0.74) + 4);
        this.cn = [VW * 0.74, top(VW * 0.74) - 58];
      },
      over(t) {
        iceSheet(t, 598, [0.9, 1, 0.95, 0.7, 0.15, 0, 0, 0, 0, 0, 0.05, 0.4][L.mth]);
      },
      life(t) {
        const [a, b] = this.cn;
        flags(t, a, b, VW * 0.48, VH - 66, 18, 25, 15, 2);
        flags(t, a, b, VW * 1.02, VH - 190, 18, 24, 15, 0);
        herdOf(t, yak, [
          [0.36, this.top(0.36 * VW) + 26, 1.15, 1],
          [0.44, this.top(0.44 * VW) + 44, 1.3, -1, '#4a3a30'],
        ]);
      },
    });
  }
  PL.phoksundo = NAT({
    cf: [0.6, -34, 1.15],
    ne: 'शे-फोक्सुण्डो ताल',
    at: 'डोल्पा · ३६११ मि.',
    lat: 29.2,
    lng: 82.95,
    vc: 352,
    fov: 66,
    hz: 540,
    WL: 596,
    high: 0.5,
    wc: [
      [0, 92, 118],
      [20, 168, 180],
    ],
    wd: 0.78,
    seed: 77,
    T() {
      const S = (a, b, c, d, e, f, g_, h) => {
        const q = VC * R,
          v = (x, z) => [x * cos(q) + z * sin(q), -x * sin(q) + z * cos(q)];
        return [...v(a, b), c, ...v(d, e), f, g_, h];
      };
      return [
        {
          eye: 3.66,
          zn: 2.2,
          zf: 26,
          haze: 90,
          step: 1.006,
          rough: 0.09,
          rib: 1.4,
          block: 1.2,
          jag: 0.25,
          base: (x, z) => 3.6 + ss(3.4, 7, z + abs(x) * 0.6) * 0.5,
          segs: [
            S(-1.0, 14, 6.6, -3.4, 16, 6.2, 1, 0.2),
            S(-1.0, 14, 6.6, 1.6, 15, 6.88, 1.1, 0.2),
            S(1.6, 15, 6.88, 4, 16, 6.1, 1, 0.2),
            S(-1.5, 3.4, 4.75, -1.7, 7, 5.3, 1.25, 0.9),
            S(-1.7, 7, 5.3, -2.4, 10, 5.7, 1.2, 0.8),
            S(1.5, 2.9, 4.7, 1.9, 6, 5.25, 1.25, 0.9),
            S(1.9, 6, 5.25, 2.2, 10, 5.6, 1.2, 0.8),
            S(-2.2, 2.4, 4.6, -1.5, 3.4, 4.75, 1.2, 0.8),
            S(1.5, 2.9, 4.7, 3.2, 2.3, 4.9, 1.2, 0.8),
          ],
          mat: snowMat({ sl: 5.25, tl: 3.85, rock: [150, 120, 92], ws: 0.5 }),
        },
      ];
    },
    bands: [420],
    near(g) {
      const top = (x) => VH - 92 + sin(x * 0.004 + 2) * 24;
      this.top = top;
      bankOf(g, top, '#9a8a62', '#6a6040', 2600, MEAD.concat(ROCKY));
      blades(g, top, 2200, MEAD, 13);
      for (const [x, h] of [
        [0.02, 360],
        [0.075, 280],
        [0.965, 400],
        [0.91, 260],
        [0.87, 180],
      ])
        pine(g, VW * x, top(VW * x) + 16, h, ['#24402f', '#2f5240', '#3f6650', '#517a5e']);
      chorten(g, VW * 0.3, top(VW * 0.3) + 14, 1.35);
      chorten(g, VW * 0.355, top(VW * 0.355) + 12, 0.9);
      for (const [x, w] of [
        [0.62, 74],
        [0.67, 60],
      ])
        lodge(g, VW * x, top(VW * x) + 14, w, { c: '#b0a08a', r: '#8a7a62', t: '#6a4a34', h: 30 });
    },
    life(t) {
      const x = VW * 0.3,
        y = this.top(x) - 100;
      flags(t, x, y, VW * 0.5, VH - 88, 20, 20, 13, 1);
      flags(t, x, y, VW * 0.1, VH - 120, 20, 20, 13, 3);
      herdOf(t, yak, [
        [0.46, this.top(0.46 * VW) + 34, 1.15, 1],
        [0.76, this.top(0.76 * VW) + 30, 1.05, -1],
      ]);
      trekkers(t, (q) => this.top(q) + 46, 1.05, 3, -1, VW * 0.12, VW * 0.88);
    },
  });
}
function iceSheet(t, WL, n) {
  if (n < 0.02) return;
  if (n > 0.85) {
    X.fillStyle = css(litc([214, 228, 238]), 0.72);
    X.fillRect(0, WL, VW, VH - WL);
    for (let i = 0; i < 34; i++) {
      const y = WL + 4 + ((i * 0.618) % 1) ** 1.6 * 300,
        x = (i * 391) % VW;
      X.strokeStyle = css(litc([130, 168, 192]), 0.55);
      X.lineWidth = 1 + (y - WL) / 200;
      X.beginPath();
      X.moveTo(x, y);
      for (let j = 1; j < 5; j++)
        X.lineTo(x + j * (26 + (y - WL) * 0.35), y + sin(i * 3 + j * 2) * (3 + (y - WL) * 0.05));
      X.stroke();
    }
  } else
    for (let i = 0; i < 110; i++) {
      if ((i * 0.37) % 1 > n) continue;
      const v = ((i * 0.618034) % 1) ** 1.7,
        y = WL + 3 + v * 290,
        q = v,
        x = (((i * 0.7548) % 1.1) - 0.05) * VW + sin(t * 0.05 + i) * 5,
        w = (22 + q * 150) * (0.6 + (i % 7) / 6),
        h = (1.6 + q * 15) * (0.6 + (i % 5) / 5);
      X.fillStyle = css(litc([226, 238, 248]), 0.8);
      X.beginPath();
      for (let j = 0; j < 7; j++) {
        const a = (j / 7) * TAU + i,
          r = 0.75 + 0.3 * sin(i * 7 + j * 2.4);
        j ? X.lineTo(x + cos(a) * w * r, y + sin(a) * h * r) : X.moveTo(x + cos(a) * w * r, y + sin(a) * h * r);
      }
      X.closePath();
      X.fill();
    }
}
/* high trails and villages under the big peaks */
{
  const ridge_ = (a, b, c) => (x) => VH - a + sin(x * 0.0045 + c) * b + sin(x * 0.012 + c) * b * 0.3;
  {
    const q = G_(28.452, 83.915);
    PL.mardi = NAT({
      cf: [0.6, -46, 1.2],
      ne: 'मर्दी हिमाल',
      at: 'कास्की · ४२०० मि.',
      lat: 28.452,
      lng: 83.915,
      vc: 26,
      fov: 72,
      hz: 700,
      high: 0.7,
      sea: 0.55,
      seed: 81,
      T() {
        return [
          {
            eye: 4.22,
            zn: 0.8,
            zf: 24,
            haze: 120,
            step: 1.006,
            rough: 0.12,
            rib: 1.1,
            block: 1,
            base: (x, z) => 3.3 - ss(0.8, 2.6, z) * 0.5 + ss(3, 7, z) * 0.7 + fbm(x * 1.5, z * 1.5, 4) * 0.2,
            segs: [
              q.s([28.495, 83.9493], 6.993, [28.4915, 83.9505], 6.62, 2.0, 0.4),
              q.s([28.4915, 83.9505], 6.62, [28.489, 83.9525], 6.74, 1.9, 0.4),
              q.s([28.495, 83.9493], 6.9, [28.507, 83.935], 5.9, 1.5, 0.3),
              q.s([28.489, 83.9525], 6.6, [28.484, 83.975], 5.3, 1.3, 0.35),
              q.s([28.495, 83.9493], 6.7, [28.487, 83.941], 5.2, 1.5, 0.45),
              q.s([28.484, 83.975], 5.3, [28.47, 84.01], 4.6, 0.95, 0.35),
              q.s([28.507, 83.935], 5.9, [28.53, 83.9], 6.3, 1.0, 0.2),
              q.s([28.53, 83.9], 6.3, [28.592, 83.85], 7.3, 1, 0.2),
              q.s([28.5961, 83.8203], 8.0, [28.575, 83.86], 6.8, 1, 0.2),
              q.s([28.5181, 83.806], 7.219, [28.513, 83.83], 6.441, 1.1, 0.2),
              q.s([28.513, 83.83], 6.44, [28.49, 83.85], 5.0, 0.95, 0.3),
            ],
            mat: snowMat({ sl: 4.9, tl: 4.0 }),
          },
        ];
      },
      bands: [600],
      near(g) {
        const top = ridge_(118, 40, 0.5);
        this.top = top;
        bankOf(g, top, '#a08e58', '#6a6238', 2600, MEAD);
        blades(g, top, 3600, MEAD.concat(['#c4b070']), 14);
        const a = [],
          b = [];
        for (let u = 0; u <= 1.01; u += 0.04) {
          const x = VW * (0.12 + 0.62 * u) + sin(u * 9) * 24,
            y = lerp(VH + 6, top(VW * 0.72) + 4, u ** 0.7),
            w = lerp(34, 5, u ** 0.6);
          a.push([x - w, y]);
          b.unshift([x + w, y]);
        }
        poly(g, [...a, ...b], '#b59a72');
        for (const [x, w] of [
          [0.84, 104],
          [0.915, 84],
        ])
          lodge(g, VW * x, top(VW * x) + 12, w, { r: '#2f6fae' });
        for (let i = 0; i < 20; i++) {
          const x = rr(0, VW),
            z = rnd();
          rock(g, x, top(x) + 10 + z * 90, 4 + z * 14);
        }
        cairn(g, VW * 0.27, top(VW * 0.27) + 2);
        this.cn = [VW * 0.27, top(VW * 0.27) - 60];
      },
      life(t) {
        const [a, b] = this.cn;
        flags(t, a, b, VW * 0.06, VH - 120, 16, 20, 14, 1);
        flags(t, a, b, VW * 0.47, VH - 90, 18, 20, 14, 3);
        trekkers(
          t,
          (x) => lerp(VH - 14, this.top(VW * 0.72) + 16, clamp((x / VW - 0.14) / 0.6) ** 0.8),
          1.0,
          4,
          1,
          VW * 0.2,
          VW * 0.72,
        );
      },
    });
  }
  {
    const q = G_(28.2117, 85.5683);
    PL.langtang = NAT({
      cf: [0.5, -60, 1.25],
      ne: 'लाङटाङ उपत्यका',
      at: 'क्यान्जिन · ३८७० मि.',
      lat: 28.2117,
      lng: 85.5683,
      vc: 322,
      fov: 70,
      hz: 680,
      high: 0.6,
      seed: 83,
      T() {
        return [
          {
            eye: 3.93,
            zn: 0.7,
            zf: 16,
            haze: 110,
            step: 1.006,
            rough: 0.1,
            rib: 1.2,
            block: 1.4,
            base: (x, z) => 3.84 + ss(1.2, 4.5, z) * 0.7 + fbm(x * 2, z * 2, 4) * 0.12,
            segs: [
              q.s([28.2564, 85.5169], 7.227, [28.262, 85.55], 6.45, 1.1, 0.2),
              q.s([28.262, 85.55], 6.45, [28.27, 85.585], 6.66, 1.05, 0.2),
              q.s([28.27, 85.585], 6.66, [28.262, 85.62], 6.2, 1, 0.3),
              q.s([28.2564, 85.5169], 7.2, [28.245, 85.49], 6.5, 1.1, 0.3),
              q.s([28.245, 85.49], 6.5, [28.225, 85.46], 5.9, 1, 0.3),
              q.s([28.2564, 85.5169], 7.1, [28.232, 85.535], 5.3, 1.0, 0.3),
              q.s([28.262, 85.55], 6.4, [28.236, 85.556], 5.0, 0.9, 0.35),
              q.s([28.24, 85.5], 5.6, [28.215, 85.525], 4.55, 0.75, 0.7),
              q.s([28.25, 85.6], 5.5, [28.225, 85.59], 4.5, 0.72, 0.7),
            ],
            mat: snowMat({ sl: 4.95, tl: 3.6 }),
          },
        ];
      },
      bands: [560],
      near(g) {
        const top = ridge_(150, 22, 2);
        this.top = top;
        bankOf(g, top, '#a39866', '#6f6a40', 2800, MEAD.concat(ROCKY));
        blades(g, top, 2600, MEAD, 12);
        for (const [x, w, c] of [
          [0.62, 110, '#2f6fae'],
          [0.7, 92, '#a83a2e'],
          [0.77, 104, '#2f7a5a'],
          [0.84, 86, '#2f6fae'],
          [0.905, 100, '#c9973a'],
          [0.66, 76, '#5a6f7a'],
          [0.8, 70, '#a83a2e'],
        ])
          lodge(g, VW * x, top(VW * x) + (w < 80 ? -6 : 16), w, { r: c });
        g.fillStyle = '#a59a8a';
        for (let i = 0; i < 130; i++)
          rock(g, VW * 0.1 + i * 3.1, top(VW * 0.2) + 44 + rr(-5, 5), rr(4, 8), [150, 142, 130]);
        for (let i = 0; i < 26; i++) {
          g.fillStyle = '#c9c0b0';
          g.fillRect(VW * 0.1 + i * 15, top(VW * 0.2) + 30, 11, 8);
          line(
            g,
            [
              [VW * 0.1 + i * 15 + 2, top(VW * 0.2) + 34],
              [VW * 0.1 + i * 15 + 9, top(VW * 0.2) + 34],
            ],
            1,
            '#6a6258',
          );
        }
        chorten(g, VW * 0.4, top(VW * 0.4) + 20, 1.7);
        this.cn = [VW * 0.4, top(VW * 0.4) - 124];
      },
      life(t) {
        const [a, b] = this.cn;
        flags(t, a, b, VW * 0.17, VH - 150, 22, 26, 15, 1);
        flags(t, a, b, VW * 0.6, VH - 168, 18, 22, 15, 2);
        herdOf(t, yak, [
          [0.2, this.top(0.2 * VW) + 80, 1.4, 1],
          [0.3, this.top(0.3 * VW) + 98, 1.55, -1, '#4a3a30'],
          [0.52, this.top(0.52 * VW) + 72, 1.3, 1],
        ]);
        trekkers(t, (x) => this.top(x) + 58, 1.15, 4, -1, VW * 0.42, VW * 0.98);
        for (const x of [0.62, 0.77])
          smoke(
            t + x * 90,
            VW * x + 20,
            this.top(VW * x) - 36,
            0.8 * max(DUR(L.hr, 5.5, 9), DUR(L.hr, 16.5, 20.5)),
            0.7,
          );
      },
    });
  }
  {
    const q = G_(28.5306, 83.8781);
    PL.abc = NAT({
      cf: [0.47, -48, 1.3],
      ne: 'अन्नपूर्ण आधार शिविर',
      at: 'कास्की · ४१३० मि.',
      lat: 28.5306,
      lng: 83.8781,
      vc: 298,
      fov: 82,
      hz: 690,
      high: 0.8,
      seed: 85,
      T() {
        return [
          {
            eye: 4.17,
            zn: 0.6,
            zf: 16,
            haze: 130,
            step: 1.006,
            rough: 0.1,
            rib: 1.25,
            block: 1.8,
            base: (x, z) => 4.06 + ss(1.4, 4.5, z) * 0.5 + fbm(x * 2.2, z * 2.2, 4) * 0.14,
            segs: [
              q.s([28.5961, 83.8203], 8.091, [28.592, 83.85], 7.4, 1.15, 0.35),
              q.s([28.592, 83.85], 7.4, [28.603, 83.875], 7.0, 1.05, 0.3),
              q.s([28.5961, 83.8203], 8.05, [28.5711, 83.795], 7.0, 1.1, 0.3),
              q.s([28.5711, 83.795], 7.647, [28.55, 83.8], 6.6, 1.1, 0.25),
              q.s([28.55, 83.8], 6.6, [28.5181, 83.806], 7.219, 1.1, 0.2),
              q.s([28.5181, 83.806], 7.2, [28.513, 83.83], 6.441, 1.1, 0.2),
              q.s([28.513, 83.83], 6.44, [28.507, 83.85], 5.4, 1.0, 0.25),
              q.s([28.5181, 83.806], 7.1, [28.526, 83.835], 5.1, 0.95, 0.3),
              q.s([28.5961, 83.8203], 7.9, [28.567, 83.84], 5.3, 1.0, 0.4),
              q.s([28.592, 83.85], 7.3, [28.567, 83.862], 5.2, 0.95, 0.4),
            ],
            mat: snowMat({ sl: 4.75, tl: 3.5 }),
          },
        ];
      },
      bands: [560],
      near(g) {
        const top = ridge_(140, 20, 4);
        this.top = top;
        const w = [1, 1, 0.9, 0.5, 0.1, 0, 0, 0, 0, 0.1, 0.4, 0.8][L.mth];
        bankOf(g, top, '#8f8468', '#5f5844', 3000, ROCKY.concat(MEAD));
        for (let i = 0; i < 40; i++) {
          const x = rr(0, VW),
            z = rnd();
          rock(g, x, top(x) + 8 + z * 120, 5 + z * 20);
        }
        for (let i = 0; i < 70 * w; i++) {
          const x = rr(0, VW),
            z = rnd();
          patch(g, x, top(x) + 8 + z * 130, rr(24, 80) * (z + 0.5), rr(4, 11) * (z + 0.5));
        }
        for (const [x, k_] of [
          [0.1, 150],
          [0.21, 130],
          [0.31, 104],
        ])
          lodge(g, VW * x, top(VW * x) + 16, k_, { r: '#2f6fae', snow: w > 0.5, h: 38 });
        const x = VW * 0.66,
          y = top(VW * 0.66) + 30;
        for (const d of [-74, 74])
          line(
            g,
            [
              [x + d, y],
              [x + d, y - 78],
            ],
            5,
            '#6a4a30',
          );
        g.fillStyle = '#7a5434';
        g.fillRect(x - 88, y - 82, 176, 48);
        g.strokeStyle = '#e8d9b0';
        g.strokeRect(x - 84, y - 78, 168, 40);
        lbl(g, x, y - 62, 'अन्नपूर्ण आधार शिविर', '#fff4d0', 15);
        lbl(g, x, y - 44, '४१३० मि. · स्वागत छ', '#ffe08a', 13);
        this.sg = [x, y];
      },
      life(t) {
        const [x, y] = this.sg;
        flags(t, x - 74, y - 80, VW * 0.38, VH - 100, 20, 24, 16, 1);
        flags(t, x + 74, y - 80, VW * 0.98, VH - 150, 22, 26, 16, 3);
        trekkers(t, (q) => this.top(q) + 66, 1.25, 5, 1, VW * 0.06, VW * 0.96);
        tint(
          (g) => {
            std(g, x - 26, y + 14, ['pack', '#c9302e', '#3a5f7a'], 1.3);
            std(g, x + 14, y + 14, ['pack', '#e0b43c', '#2f5f4a'], 1.3);
          },
          x - 70,
          y - 90,
          150,
          110,
        );
      },
    });
  }
  {
    const q = G_(28.4, 83.69);
    PL.poonhill = NAT({
      cf: [0.55, -42, 1.25],
      ne: 'पुनहिल',
      at: 'म्याग्दी · ३२१० मि.',
      lat: 28.4,
      lng: 83.69,
      vc: 352,
      fov: 84,
      hz: 640,
      high: 0.3,
      sea: 0.5,
      seed: 87,
      mist: 0.3,
      T() {
        return [
          {
            eye: 3.25,
            vex: 1.35,
            zn: 9,
            zf: 62,
            haze: 130,
            step: 1.006,
            rough: 0.18,
            rib: 0.6,
            block: 0.6,
            base: (x, z) => 1.6 + min(2.4, (z - 9) * 0.1) + fbm(x * 0.3, z * 0.3) * 0.9,
            segs: [
              q.s([28.6975, 83.4875], 8.167, [28.735, 83.52], 6.6, 1.1, 0.3),
              q.s([28.735, 83.52], 6.6, [28.745, 83.555], 6.92, 1, 0.2),
              q.s([28.6975, 83.4875], 8.1, [28.68, 83.43], 6.9, 1.05, 0.3),
              q.s([28.68, 83.43], 6.9, [28.66, 83.34], 7.1, 1, 0.2),
              q.s([28.6975, 83.4875], 7.9, [28.65, 83.51], 5.0, 1.0, 0.4),
              q.s([28.686, 83.745], 7.061, [28.655, 83.76], 6.94, 1.05, 0.2),
              q.s([28.655, 83.76], 6.9, [28.65, 83.8], 6.84, 1, 0.2),
              q.s([28.5961, 83.8203], 8.091, [28.5711, 83.795], 7.647, 1.05, 0.2),
              q.s([28.5711, 83.795], 7.6, [28.5181, 83.806], 7.219, 1.05, 0.2),
              q.s([28.5181, 83.806], 7.2, [28.513, 83.83], 6.441, 1.1, 0.2),
              q.s([28.5181, 83.806], 7.0, [28.47, 83.79], 4.6, 0.95, 0.3),
              q.s([28.513, 83.83], 6.4, [28.47, 83.85], 4.4, 0.9, 0.3),
              q.s([28.745, 83.555], 6.92, [28.735, 83.65], 4.4, 0.8, 0.2),
              q.s([28.686, 83.745], 7.06, [28.7, 83.68], 4.6, 0.85, 0.2),
              q.s([28.495, 83.9493], 6.993, [28.485, 83.955], 6.6, 1.7, 0.4),
              q.s([28.485, 83.955], 6.6, [28.45, 83.98], 4.6, 1.1, 0.4),
            ],
            mat: snowMat({ sl: 4.5, tl: 3.9 }),
          },
          {
            eye: 3.25,
            zn: 1.4,
            zf: 9,
            haze: 36,
            step: 1.008,
            rough: 0.08,
            rib: 1.2,
            base: (x, z) => 2.4 - ss(1.4, 4, z) * 0.5 + fbm(x * 1.2, z * 1.2, 4) * 0.3,
            segs: [
              [-6, 2.5, 2.9, -1, 5, 2.55, 0.4, 0],
              [-1, 5, 2.55, 6, 4, 2.85, 0.4, 0],
            ],
            mat: snowMat({ sl: 9, tl: 5 }),
          },
        ];
      },
      bands: [520, 650],
      near(g) {
        const top = ridge_(120, 16, 1);
        this.top = top;
        bankOf(g, top, '#7f8a4a', '#55602f', 2200, MEAD);
        blades(g, top, 2600, MEAD, 14);
        const fl = L.mth === 2 || L.mth === 3;
        for (const [x, h] of [
          [0.03, 250],
          [0.1, 190],
          [0.95, 270],
          [0.88, 180],
        ]) {
          const X0 = VW * x,
            Y0 = top(X0) + 14;
          bigTree(g, X0, Y0, h, ['#24381f', '#304a28', '#3f5c30', '#55733a']);
          if (fl)
            for (let i = 0; i < 70; i++)
              dot(
                g,
                X0 + rr(-0.34, 0.34) * h,
                Y0 - h * rr(0.42, 0.98),
                rr(3, 5.4),
                pick(['#c9203a', '#e0384f', '#a8182e']),
              );
        }
        const x = VW * 0.74,
          y = top(VW * 0.74) + 10;
        for (const d of [-34, 34]) {
          line(
            g,
            [
              [x + d * 1.3, y],
              [x + d, y - 190],
            ],
            6,
            '#4a5a64',
          );
        }
        for (let i = 0; i < 6; i++) {
          line(
            g,
            [
              [x - 42 + i * 1.4, y - 10 - i * 32],
              [x + 38 - i * 1, y - 36 - i * 32],
            ],
            2.4,
            '#5a6a74',
          );
          line(
            g,
            [
              [x + 42 - i * 1.4, y - 10 - i * 32],
              [x - 38 + i * 1, y - 36 - i * 32],
            ],
            2.4,
            '#5a6a74',
          );
        }
        g.fillStyle = '#5a6a74';
        g.fillRect(x - 50, y - 196, 100, 7);
        for (let i = -48; i < 50; i += 12)
          line(
            g,
            [
              [x + i, y - 196],
              [x + i, y - 220],
            ],
            2,
            '#5a6a74',
          );
        line(
          g,
          [
            [x - 50, y - 220],
            [x + 50, y - 220],
          ],
          3,
          '#5a6a74',
        );
        for (let i = 0; i < 5; i++)
          std(
            g,
            x - 36 + i * 18,
            y - 196,
            pick([
              ['coat', '#c9302e', '#2a2c33'],
              ['pack', '#e0b43c', '#33425a'],
              ['youth', '#2f5f8a', '#26303c'],
            ]),
            0.86,
          );
        this.lt = [[VW * 0.45, top(VW * 0.45) + 30, 260, 0.5, 0.4]];
      },
      life(t) {
        const a = max(DUR(L.hr, 5.2, 8.6, 0.4), DUR(L.hr, 16.4, 18.6, 0.4), 0.2);
        tint(
          (g) => {
            const n = Math.round(15 * a);
            for (let i = 0; i < n; i++)
              std(
                g,
                VW * (0.18 + 0.034 * i) + ((i * 17) % 9),
                this.top(VW * (0.18 + 0.034 * i)) + 30 + ((i * 29) % 30),
                [
                  ['pack', '#c9632c', '#3a5f7a'],
                  ['coat', '#2f6f8a', '#2a2c33'],
                  ['shawl', '#5a4a3c', '#8a3f3a'],
                  ['youth', '#d9d2c0', '#c9302e'],
                  ['coat', '#e0b43c', '#33425a'],
                ][i % 5],
                1.12 + ((i * 7) % 5) * 0.05,
              );
          },
          VW * 0.12,
          VH - 250,
          VW * 0.62,
          250,
        );
        flags(t, VW * 0.74, this.top(VW * 0.74) - 206, VW * 0.5, VH - 150, 18, 20, 14, 1);
      },
    });
  }
  {
    const q = G_(28.376, 83.806);
    PL.ghandruk = NAT({
      cf: [0.5, -60, 1.3],
      ne: 'घान्द्रुक',
      at: 'कास्की · २०१० मि.',
      lat: 28.376,
      lng: 83.806,
      vc: 20,
      fov: 74,
      hz: 690,
      mist: 0.4,
      seed: 89,
      T() {
        return [
          {
            eye: 2.06,
            zn: 4,
            zf: 28,
            haze: 90,
            step: 1.006,
            rough: 0.13,
            rib: 0.9,
            block: 0.9,
            base: (x, z) => 1.5 + min(1.8, (z - 4) * 0.16) + fbm(x * 0.6, z * 0.6) * 0.5,
            segs: [
              q.s([28.5181, 83.806], 7.219, [28.513, 83.83], 6.441, 1.1, 0.2),
              q.s([28.5181, 83.806], 7.15, [28.51, 83.77], 5.9, 1.05, 0.3),
              q.s([28.5181, 83.806], 7.0, [28.48, 83.8], 4.7, 0.95, 0.3),
              q.s([28.513, 83.83], 6.4, [28.48, 83.85], 4.4, 0.95, 0.3),
              q.s([28.495, 83.9493], 6.993, [28.4895, 83.9535], 6.75, 1.9, 0.4),
              q.s([28.4895, 83.9535], 6.7, [28.455, 83.955], 4.6, 1.1, 0.35),
              q.s([28.495, 83.9493], 6.8, [28.5, 83.915], 4.9, 1.3, 0.3),
              q.s([28.47, 83.78], 4.1, [28.42, 83.79], 3.0, 0.5, 0),
              q.s([28.44, 83.87], 3.7, [28.4, 83.86], 2.6, 0.5, 0),
              q.s([28.44, 83.92], 3.6, [28.39, 83.87], 2.3, 0.45, 0),
            ],
            mat: snowMat({ sl: 4.5, tl: 3.7, ter: 1 }),
          },
        ];
      },
      bands: [540],
      near(g) {
        const top = ridge_(196, 26, 3);
        this.top = top;
        g.fillStyle = '#7a8a42';
        g.beginPath();
        g.moveTo(-5, VH);
        for (let x = -5; x < VW + 20; x += 10) g.lineTo(x, top(x));
        g.lineTo(VW + 20, VH);
        g.fill();
        for (let i = 0; i < 9; i++) {
          const f = (x) => top(x) + 14 + i * (10 + i * 2.4) + sin(x * 0.01 + i) * 4;
          g.strokeStyle = '#6a5a3a';
          g.lineWidth = 2.4 + i * 0.5;
          g.beginPath();
          for (let x = -5; x < VW + 20; x += 12) x < 0 ? g.moveTo(x, f(x)) : g.lineTo(x, f(x));
          g.stroke();
          for (let j = 0; j < 420; j++) {
            const x = rr(0, VW);
            line(
              g,
              [
                [x, f(x) - 1],
                [x + rr(-2, 2), f(x) - rr(5, 10 + i)],
              ],
              1.2,
              pick(
                crop(L.ms).n === 'mustard'
                  ? ['#e8cc2e', '#8fae4e', '#6d8a34', '#f0da4a']
                  : ['#8fae4e', '#6d8a34', '#b5b04e', '#5d8a33'],
              ),
            );
          }
        }
        for (const [x, o, s] of [
          [0.08, 20, 1],
          [0.17, 2, 0.86],
          [0.25, 44, 1.12],
          [0.36, 10, 0.9],
          [0.72, 16, 1],
          [0.82, -2, 0.84],
          [0.9, 40, 1.1],
        ]) {
          const X0 = VW * x,
            Y0 = top(X0) + 30 + o;
          gurung(g, X0, Y0, s);
        }
      },
      life(t) {
        trekkers(t, (x) => this.top(x) + 150, 1.4, 3, 1, -20, VW + 20);
        for (const x of [0.08, 0.36, 0.82])
          smoke(t + x * 70, VW * x, this.top(VW * x) - 46, 0.9 * max(DUR(L.hr, 5.4, 9), DUR(L.hr, 16.8, 20.4)), 0.8);
      },
    });
  }
}
function gurung(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  bricks(g, -52, -58, 104, 58, '#b9a688', 5);
  g.fillStyle = '#e9e0cc';
  g.fillRect(-52, -58, 104, 24);
  g.fillStyle = '#a5502e';
  g.fillRect(-52, -10, 104, 10);
  for (const a of [-34, 0, 34]) {
    g.fillStyle = '#4a2f1c';
    g.fillRect(a - 8, -52, 16, 15);
    g.fillStyle = '#2a1a10';
    g.fillRect(a - 5, -50, 10, 11);
  }
  g.fillStyle = '#3a2414';
  g.fillRect(-7, -30, 15, 30);
  poly(
    g,
    [
      [-64, -55],
      [64, -55],
      [46, -84],
      [-46, -84],
    ],
    '#6a6e74',
  );
  for (let i = 0; i < 130; i++) {
    const u = rnd();
    g.fillStyle = pick(['rgba(150,156,164,.6)', 'rgba(60,64,70,.5)', 'rgba(110,116,124,.6)']);
    g.fillRect(rr(-46 - 16 * u, 40 + 16 * u), -83 + u * 26, rr(5, 10), 2.6);
  }
  for (const a of [-24, 24]) {
    g.fillStyle = '#e0b43c';
    for (let i = 0; i < 6; i++) ell(g, a + i * 2.4 - 6, -32 + (i % 2) * 4, 1.9, 5, '#e8b83c');
  }
  g.restore();
  for (const a of [-34, 0, 34]) win(g, x + (a - 5) * s, y - 50 * s, 10 * s, 11 * s);
}
{
  const q = G_(27.8361, 86.7639);
  PL.tengboche = NAT({
    cf: [0.62, -50, 1.3],
    ne: 'तेङ्बोचे र अमादब्लम',
    at: 'सोलुखुम्बु · ३८६७ मि.',
    lat: 27.8361,
    lng: 86.7639,
    vc: 60,
    fov: 62,
    hz: 660,
    high: 0.7,
    seed: 91,
    T() {
      return [
        {
          eye: 3.92,
          zn: 1.2,
          zf: 30,
          haze: 130,
          step: 1.006,
          rough: 0.1,
          rib: 1.0,
          block: 1.2,
          base: (x, z) => 3.5 + ss(4, 10, z) * 0.8 + fbm(x * 1.2, z * 1.2, 4) * 0.2,
          segs: [
            q.s([27.8611, 86.8614], 6.812, [27.866, 86.849], 6.0, 2.1, 0.3),
            q.s([27.866, 86.849], 6.0, [27.878, 86.838], 5.2, 1.0, 0.4),
            q.s([27.8611, 86.8614], 6.75, [27.852, 86.852], 5.75, 1.7, 0.3),
            q.s([27.852, 86.852], 5.75, [27.838, 86.842], 5.0, 0.95, 0.5),
            q.s([27.8611, 86.8614], 6.5, [27.858, 86.89], 5.9, 1.2, 0.3),
            q.s([27.9664, 86.89], 7.861, [27.9617, 86.933], 8.516, 1.1, 0.3),
            q.s([27.9664, 86.89], 7.8, [27.965, 86.85], 6.6, 1.1, 0.3),
            q.s([27.9881, 86.925], 8.849, [27.985, 86.91], 8.3, 1.0, 0.9),
            q.s([27.9617, 86.933], 8.5, [27.95, 86.97], 7.6, 1.1, 0.6),
            q.s([27.93, 86.78], 6.3, [27.88, 86.79], 4.9, 0.8, 0.5),
            q.s([27.8, 86.82], 6.2, [27.82, 86.8], 5.0, 0.9, 0.4),
          ],
          mat: snowMat({ sl: 5.1, tl: 4.15 }),
        },
      ];
    },
    bands: [540],
    near(g) {
      const top = (x) => VH - 150 + sin(x * 0.004) * 16;
      this.top = top;
      bankOf(g, top, '#9a9260', '#66643c', 2400, MEAD);
      blades(g, top, 2600, MEAD, 12);
      for (const [x, h] of [
        [0.02, 290],
        [0.06, 220],
        [0.96, 300],
        [0.915, 230],
      ])
        pine(g, VW * x, top(VW * x) + 16, h);
      const x = VW * 0.27,
        y = top(VW * 0.27) + 26;
      for (const [w, h, o, c] of [
        [300, 74, 0, '#a8483a'],
        [220, 56, 72, '#b5523f'],
        [120, 42, 126, '#c9604a'],
      ]) {
        g.fillStyle = c;
        g.fillRect(x - w / 2, y - o - h, w, h);
        g.fillStyle = '#7a2a22';
        g.fillRect(x - w / 2, y - o - h, w, 9);
        const n = floor(w / 30);
        for (let i = 0; i < n; i++) {
          const a = x - w / 2 + ((i + 0.5) * w) / n;
          g.fillStyle = '#1f1512';
          g.fillRect(a - 8, y - o - h + 18, 16, 24);
          g.fillStyle = '#f0e6cc';
          g.fillRect(a - 10, y - o - h + 15, 20, 4);
          win(g, a - 7, y - o - h + 19, 14, 22);
        }
        poly(
          g,
          [
            [x - w / 2 - 14, y - o - h + 2],
            [x + w / 2 + 14, y - o - h + 2],
            [x + w / 2 - 10, y - o - h - 20],
            [x - w / 2 + 10, y - o - h - 20],
          ],
          o === 126 ? '#e2b13c' : '#3f7a5a',
        );
      }
      gajur(g, x, y - 186, 18);
      chorten(g, VW * 0.49, top(VW * 0.49) + 22, 1.4);
      poly(
        g,
        [
          [x - 30, y],
          [x + 30, y],
          [x + 52, VH],
          [x - 52, VH],
        ],
        '#b5a68c',
      );
      this.cn = [VW * 0.49, top(VW * 0.49) - 98];
    },
    life(t) {
      const [a, b] = this.cn;
      flags(t, a, b, VW * 0.72, VH - 130, 20, 22, 14, 1);
      flags(t, a, b, VW * 0.38, VH - 250, 10, 12, 14, 3);
      herdOf(t, yak, [
        [0.6, this.top(0.6 * VW) + 66, 1.35, 1],
        [0.7, this.top(0.7 * VW) + 88, 1.5, -1, '#4a3a30'],
        [0.8, this.top(0.8 * VW) + 60, 1.25, 1],
      ]);
      tint(
        (g) => {
          for (let i = 0; i < 4; i++)
            std(
              g,
              VW * 0.27 + (i - 1.5) * 40 + sin(t * 0.1 + i) * 8,
              this.top(VW * 0.27) + 52,
              ['monk', '#7d1f2b', '#c98a2c'],
              1.05,
            );
        },
        VW * 0.17,
        VH - 240,
        VW * 0.2,
        140,
      );
      trekkers(t, (x) => this.top(x) + 104, 1.35, 3, -1, VW * 0.42, VW * 1.02);
    },
  });
}
{
  const q = G_(27.8069, 86.714);
  PL.namche = NAT({
    ne: 'नाम्चे बजार',
    at: 'सोलुखुम्बु · ३४४० मि.',
    lat: 27.8069,
    lng: 86.714,
    vc: 262,
    fov: 74,
    hz: 560,
    high: 0.6,
    seed: 93,
    T() {
      return [
        {
          eye: 3.56,
          zn: 2.4,
          zf: 18,
          haze: 110,
          step: 1.006,
          rough: 0.1,
          rib: 1.1,
          block: 1.4,
          base: (x, z) => 2.9 + ss(3, 6, z) * 0.9 + fbm(x * 1.2, z * 1.2, 4) * 0.2,
          segs: [
            q.s([27.8, 86.637], 6.187, [27.815, 86.632], 5.95, 1.1, 0.35),
            q.s([27.815, 86.632], 5.95, [27.835, 86.625], 6.05, 1.05, 0.35),
            q.s([27.8, 86.637], 6.15, [27.778, 86.642], 5.7, 1.05, 0.35),
            q.s([27.778, 86.642], 5.7, [27.755, 86.65], 5.9, 1, 0.35),
            q.s([27.8, 86.637], 6.0, [27.802, 86.665], 4.3, 0.95, 0.5),
            q.s([27.835, 86.625], 6.0, [27.83, 86.66], 4.3, 0.95, 0.5),
            q.s([27.755, 86.65], 5.8, [27.775, 86.672], 4.2, 0.95, 0.5),
          ],
          mat: snowMat({ sl: 4.7, tl: 3.9 }),
        },
      ];
    },
    bands: [470],
    near(g) {
      const f = (x, r) => VH - 28 - r * 58 - (x / VW - 0.5) ** 2 * lerp(60, 330, r / 6);
      const top = (x) => f(x, 5.6);
      this.f = f;
      g.fillStyle = '#7d7450';
      g.beginPath();
      g.moveTo(-5, VH);
      for (let x = -5; x < VW + 20; x += 10) g.lineTo(x, top(x) - 24);
      g.lineTo(VW + 20, VH);
      g.fill();
      for (let i = 0; i < 3400; i++) {
        const x = rr(0, VW),
          y = rr(top(x) - 20, VH);
        ell(g, x, y, rr(3, 13), rr(1, 3.4), pick(MEAD.concat(ROCKY)));
      }
      for (let r = 5; r >= 0; r--) {
        g.strokeStyle = '#a89a82';
        g.lineWidth = 5 + (5 - r);
        g.beginPath();
        for (let x = -5; x < VW + 20; x += 12) x < 0 ? g.moveTo(x, f(x, r) + 6) : g.lineTo(x, f(x, r) + 6);
        g.stroke();
        const s = lerp(1.2, 0.62, r / 5);
        for (let x = rr(0, 40); x < VW;) {
          const w = rr(74, 120) * s;
          if (rnd() < 0.86)
            lodge(g, x + w / 2, f(x + w / 2, r) + 4, w, {
              h: rr(40, 58) * s,
              c: pick(['#d9d2c0', '#c9bca4', '#efe8da', '#b5a890']),
              r: pick(['#2f6fae', '#2f7a5a', '#a83a2e', '#4a86b8', '#3f8a66']),
              t: pick(['#2f5f9a', '#7a4a2a', '#2f6a4a']),
            });
          x += w + rr(4, 22) * s;
        }
      }
      chorten(g, VW * 0.5, f(VW * 0.5, 0) + 16, 1.5);
      for (const x of [0.01, 0.04, 0.96, 0.99]) pine(g, VW * x, top(VW * x) + 10, 150);
      this.cn = [VW * 0.5, f(VW * 0.5, 0) - 110];
    },
    life(t) {
      const [a, b] = this.cn;
      for (const d of [-1, 1]) flags(t, a, b, a + d * 330, VH - 190, 26, 24, 14, d > 0 ? 1 : 3);
      trekkers(t, (x) => this.f(x, 0) + 16, 1.2, 5, 1, -20, VW + 20);
      herdOf(t, yak, [
        [0.16, this.f(0.16 * VW, 0) + 16, 1.2, 1],
        [0.21, this.f(0.21 * VW, 0) + 16, 1.25, 1, '#4a3a30'],
      ]);
      for (const x of [0.2, 0.42, 0.66, 0.83])
        smoke(t + x * 50, VW * x, this.f(VW * x, 2) - 40, 0.7 * max(DUR(L.hr, 5.5, 9), DUR(L.hr, 16.5, 20.5)), 0.6);
    },
  });
}
{
  const q = G_(28.57, 84.69);
  PL.manaslu = NAT({
    cf: [0.55, -56, 1.3],
    ne: 'मनास्लु',
    at: 'ल्हो गाउँ · गोरखा · ३१८० मि.',
    lat: 28.57,
    lng: 84.69,
    vc: 266,
    fov: 58,
    hz: 690,
    high: 0.5,
    seed: 95,
    T() {
      return [
        {
          eye: 3.25,
          zn: 1.6,
          zf: 22,
          haze: 120,
          step: 1.006,
          rough: 0.11,
          rib: 1.0,
          block: 1.3,
          base: (x, z) => 2.95 + ss(4, 9, z) * 0.9 + fbm(x * 1.2, z * 1.2, 4) * 0.2,
          segs: [
            q.s([28.5497, 84.5597], 8.163, [28.5535, 84.566], 7.75, 1.35, 0.35),
            q.s([28.5535, 84.566], 7.75, [28.558, 84.572], 7.99, 1.4, 0.3),
            q.s([28.558, 84.572], 7.95, [28.577, 84.583], 7.157, 1.1, 0.2),
            q.s([28.577, 84.583], 7.15, [28.6, 84.595], 6.2, 1, 0.3),
            q.s([28.5497, 84.5597], 8.1, [28.53, 84.57], 7.0, 1.1, 0.3),
            q.s([28.53, 84.57], 7.0, [28.5, 84.568], 7.6, 1.1, 0.3),
            q.s([28.558, 84.572], 7.8, [28.563, 84.615], 5.0, 1.0, 0.3),
            q.s([28.53, 84.57], 6.9, [28.54, 84.615], 4.8, 0.95, 0.35),
            q.s([28.6, 84.6], 5.6, [28.59, 84.645], 3.9, 0.7, 0.2),
            q.s([28.52, 84.62], 5.4, [28.545, 84.655], 3.8, 0.65, 0.2),
          ],
          mat: snowMat({ sl: 4.7, tl: 4.0 }),
        },
      ];
    },
    bands: [560],
    near(g) {
      const top = (x) => VH - 150 + sin(x * 0.0046 + 2) * 24 - ss(0.62, 0.95, x / VW) * 70;
      this.top = top;
      bankOf(g, top, '#a89a5a', '#6a6a3a', 2200, MEAD);
      blades(g, top, 3600, MEAD.concat(['#d9b84a', '#c9a23c']), 14);
      for (const [x, w] of [
        [0.12, 96],
        [0.2, 84],
        [0.3, 100],
      ])
        lodge(g, VW * x, top(VW * x) + 16, w, { c: '#b0a08a', r: '#7a6a54', t: '#7a4a2a' });
      for (const [x, h] of [
        [0.02, 260],
        [0.055, 200],
        [0.55, 150],
        [0.58, 120],
      ])
        pine(g, VW * x, top(VW * x) + 14, h);
      const x = VW * 0.83,
        y = top(VW * 0.83) + 14;
      g.fillStyle = '#e9dfca';
      g.fillRect(x - 86, y - 70, 172, 70);
      g.fillStyle = '#8a2c24';
      g.fillRect(x - 86, y - 70, 172, 14);
      g.fillStyle = '#b5493a';
      g.fillRect(x - 48, y - 116, 96, 46);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = '#1f1512';
        g.fillRect(x - 74 + i * 33, y - 46, 17, 26);
        win(g, x - 74 + i * 33, y - 46, 17, 26);
      }
      poly(
        g,
        [
          [x - 98, y - 68],
          [x + 98, y - 68],
          [x + 60, y - 88],
          [x - 60, y - 88],
        ],
        '#d9a53a',
      );
      poly(
        g,
        [
          [x - 60, y - 114],
          [x + 60, y - 114],
          [x + 30, y - 140],
          [x - 30, y - 140],
        ],
        '#e6b83f',
      );
      gajur(g, x, y - 138, 14);
      chorten(g, VW * 0.7, top(VW * 0.7) + 18, 1.3);
      this.cn = [VW * 0.7, top(VW * 0.7) - 92];
    },
    life(t) {
      const [a, b] = this.cn;
      flags(t, a, b, VW * 0.44, VH - 140, 20, 24, 14, 1);
      flags(t, a, b, VW * 0.78, VH - 300, 10, 9, 14, 3);
      herdOf(t, yak, [
        [0.4, this.top(0.4 * VW) + 60, 1.3, 1],
        [0.48, this.top(0.48 * VW) + 82, 1.45, -1, '#4a3a30'],
      ]);
      trekkers(t, (x) => this.top(x) + 100, 1.3, 3, 1, -20, VW + 20);
    },
  });
}
{
  const q = G_(27.43, 87.77);
  PL.pathibhara = NAT({
    cf: [0.52, -46, 1.2],
    ne: 'पाथीभरा र कञ्चनजङ्घा',
    at: 'ताप्लेजुङ · ३७९४ मि.',
    lat: 27.43,
    lng: 87.77,
    vc: 50,
    fov: 62,
    hz: 640,
    high: 0.4,
    sea: 0.6,
    seed: 97,
    mist: 0.3,
    T() {
      return [
        {
          eye: 3.85,
          vex: 1.6,
          jag: 0.9,
          zn: 10,
          zf: 70,
          haze: 140,
          step: 1.006,
          rough: 0.17,
          rib: 0.6,
          block: 0.8,
          base: (x, z) => 2 + min(2, (z - 10) * 0.07) + fbm(x * 0.3, z * 0.3) * 0.8,
          segs: [
            q.s([27.7025, 88.1475], 8.586, [27.695, 88.155], 8.35, 1.05, 0.3),
            q.s([27.7025, 88.1475], 8.55, [27.705, 88.136], 8.505, 1.0, 0.3),
            q.s([27.705, 88.136], 8.4, [27.715, 88.115], 7.4, 1.05, 0.3),
            q.s([27.695, 88.155], 8.4, [27.66, 88.165], 7.3, 1.05, 0.3),
            q.s([27.66, 88.165], 7.3, [27.58, 88.17], 7.0, 1, 0.2),
            q.s([27.6819, 88.0378], 7.711, [27.69, 88.055], 6.9, 1.5, 0.35),
            q.s([27.6819, 88.0378], 7.65, [27.67, 88.02], 6.4, 1.3, 0.35),
            q.s([27.69, 88.055], 6.9, [27.715, 88.115], 7.3, 1, 0.25),
            q.s([27.75, 87.95], 6.6, [27.7, 88.0], 6.0, 1, 0.3),
            q.s([27.8, 87.85], 7.0, [27.75, 87.95], 6.6, 1, 0.3),
            q.s([27.7, 88.0], 6.0, [27.6819, 88.0378], 7.2, 1.1, 0.3),
            q.s([27.58, 88.17], 7.0, [27.5, 88.165], 4.0, 0.9, 0.2),
            q.s([27.8, 87.85], 7.0, [27.8, 87.7], 5.6, 0.9, 0.2),
          ],
          mat: snowMat({ sl: 4.5, tl: 3.9 }),
        },
      ];
    },
    bands: [540],
    near(g) {
      const top = (x) => VH - 120 + sin(x * 0.005 + 1) * 22 - ss(0.3, 0, x / VW) * 70;
      this.top = top;
      bankOf(g, top, '#8a8450', '#5a5a34', 2400, MEAD.concat(ROCKY));
      blades(g, top, 2800, MEAD, 13);
      const x = VW * 0.24,
        y = top(VW * 0.24) + 14;
      poly(
        g,
        [
          [x - 28, y],
          [x + 28, y],
          [x + 70, VH],
          [x - 20, VH],
        ],
        '#b9a98e',
      );
      for (let i = 0; i < 12; i++)
        line(
          g,
          [
            [x - 28 + i * 0.6, y + i * 11],
            [x + 28 + i * 3.8, y + i * 11],
          ],
          1.6,
          'rgba(60,46,34,.45)',
        );
      g.fillStyle = '#c9baa0';
      g.fillRect(x - 86, y - 14, 172, 16);
      bricks(g, x - 40, y - 74, 80, 62, '#e8d9bc', 5);
      g.fillStyle = '#b5302c';
      g.fillRect(x - 14, y - 54, 28, 42);
      pagodaRoof(g, x, y - 70, 16, 62, 34, true);
      gajur(g, x, y - 102, 14);
      for (const d of [-66, 66]) {
        line(
          g,
          [
            [x + d, y - 10],
            [x + d, y - 96],
          ],
          3,
          '#c9973a',
        );
        for (let i = 0; i < 5; i++)
          ell(g, x + d * 0.98 - d * 0.27 * i * 0.9, y - 86 + sin(i * 1.2) * 3, 3.4, 4.4, '#d9a53a');
      }
      line(
        g,
        [
          [x - 66, y - 92],
          [x + 66, y - 92],
        ],
        2.4,
        '#8a6a3a',
      );
      this.sh = [x, y];
      this.lt = [[x, y - 36, 170, 1, 0.8]];
    },
    life(t) {
      const [x, y] = this.sh;
      for (let i = 0; i < 9; i++) redflag(t + i, x - 120 - i * 20, y - 70 + sin(i) * 8 + i * 3, 0.62);
      flags(t, x, y - 104, VW * 0.52, VH - 104, 24, 28, 14, 1);
      trekkers(t, (q) => this.top(q) + 62, 1.15, 4, -1, VW * 0.3, VW * 1.02);
      tint(
        (g) => {
          std(g, x - 56, y + 8, ['sari', '#c9302e', '#e0a93c'], 1.02);
          std(g, x + 50, y + 8, ['limbuni', '#8a2f3a', '#1f1f26'], 1.02);
        },
        x - 90,
        y - 70,
        180,
        84,
      );
      smoke(t, x + 34, y - 20, 0.8 * DUR(L.hr, 5.5, 18), 0.4);
    },
  });
}
/* Khaptad, Ilam, Mustang */
{
  const S = (a, b, c, d, e, f, g_, h) => {
    const q = VC * R,
      v = (x, z) => [x * cos(q) + z * sin(q), -x * sin(q) + z * cos(q)];
    return [...v(a, b), c, ...v(d, e), f, g_, h];
  };
  PL.khaptad = {
    ...NAT({
      cf: [0.62, -52, 1.25],
      ne: 'खप्तड',
      at: 'सुदूरपश्चिम · ३०५० मि.',
      lat: 29.37,
      lng: 81.13,
      vc: 15,
      fov: 66,
      hz: 590,
      mist: 0.6,
      seed: 101,
      T() {
        const q = G_(29.37, 81.13);
        return [
          {
            eye: 3.1,
            vex: 1.9,
            jag: 1.8,
            zn: 18,
            zf: 90,
            haze: 110,
            step: 1.006,
            rough: 0.2,
            rib: 0.5,
            block: 0.5,
            base: (x, z) => 1.8 + min(2.2, (z - 18) * 0.05) + fbm(x * 0.25, z * 0.25) * 0.9,
            segs: [
              q.s([29.885, 81.495], 7.031, [29.9, 81.4], 6.2, 0.95, 0.2),
              q.s([29.9, 81.4], 6.2, [29.95, 81.25], 6.4, 0.9, 0.2),
              q.s([29.95, 81.25], 6.4, [30.004, 80.935], 7.132, 0.9, 0.2),
              q.s([29.885, 81.495], 7.0, [29.86, 81.6], 6.3, 0.95, 0.2),
            ],
            mat: snowMat({ sl: 4.4, tl: 3.9 }),
          },
          {
            eye: 3.1,
            zn: 0.5,
            zf: 9,
            haze: 34,
            step: 1.008,
            rough: 0.012,
            rib: 0.9,
            base: (x, z) => 3.02 + fbm(x * 0.55, z * 0.55, 3) * 0.16 - 0.06 + z * 0.006,
            segs: [],
            mat(h, ny, x, z) {
              const n = vn(x * 60, z * 60),
                m = fbm(x * 1.5 + 4, z * 1.5, 3);
              if (m > 0.54 + 0.1 * n) rgb(28 + n * 30, 48 + n * 34, 28 + n * 16);
              else rgb(134 + n * 34, 132 + n * 30, 68 + n * 20);
              if (L.mth <= 2 || L.mth === 11) snowOn(ss(0.56, 0.7, fbm(x * 5, z * 5, 3)) * 0.85);
            },
          },
        ];
      },
      bands: [470, 540],
      near(g) {
        const top = (x) => VH - 104 + sin(x * 0.0046) * 24;
        this.top = top;
        bankOf(g, top, '#a09a58', '#6f7038', 2200, MEAD);
        blades(g, top, 5200, MEAD.concat(['#c4b870', '#d9cc8a']), 20);
        for (let i = 0; i < 240; i++) {
          const x = rr(0, VW),
            y = top(x) + rr(4, 90);
          dot(
            g,
            x,
            y,
            rr(1.4, 3),
            pick(
              L.mth >= 4 && L.mth <= 9 ? ['#e0568a', '#f2d24a', '#8a6ad9', '#fff', '#e8842e'] : ['#c4b870', '#b5a868'],
            ),
          );
        }
        for (const [x, h] of [
          [0.02, 270],
          [0.07, 200],
          [0.95, 290],
        ])
          pine(g, VW * x, top(VW * x) + 14, h);
        hut(g, VW * 0.8, top(VW * 0.8) + 20, 0.62);
      },
      life(t) {
        herdOf(t, horse, [
          [0.24, this.top(0.24 * VW) + 30, 1.15, 1, '#6a4428'],
          [0.31, this.top(0.31 * VW) + 52, 1.3, -1, '#8a6a4a'],
          [0.42, this.top(0.42 * VW) + 34, 1.1, 1, '#3a2c22'],
        ]);
        tint(
          (g) => {
            for (let i = 0; i < 15; i++) {
              const x = VW * (0.52 + ((i * 0.618) % 1) * 0.2) + sin(t * 0.07 + i) * 6,
                y = this.top(x) + 24 + ((i * 37) % 46);
              ell(g, x, y - 9, 10, 6.4, i % 5 ? '#efe8d8' : '#4a3d34');
              dot(g, x + 10, y - 12, 3.4, '#3a302a');
              line(
                g,
                [
                  [x - 5, y - 4],
                  [x - 5, y],
                ],
                1.6,
                '#3a302a',
              );
              line(
                g,
                [
                  [x + 5, y - 4],
                  [x + 5, y],
                ],
                1.6,
                '#3a302a',
              );
            }
            std(g, VW * 0.5, this.top(VW * 0.5) + 48, ['shawl', '#5a4a3c', '#e8e2d2'], 1.15);
          },
          VW * 0.46,
          VH - 170,
          VW * 0.3,
          150,
        );
      },
    }),
  };
  PL.ilam = NAT({
    cf: [0.5, -30, 1.2],
    ne: 'इलाम चियाबारी',
    at: 'इलाम · कन्याम',
    lat: 26.875,
    lng: 88.07,
    vc: 330,
    fov: 66,
    hz: 560,
    mist: 0.9,
    sea: 0.25,
    seed: 103,
    T() {
      return [
        {
          eye: 1.72,
          zn: 3,
          zf: 26,
          haze: 22,
          step: 1.007,
          rough: 0.05,
          rib: 0.8,
          base: (x, z) => 1.1 + fbm(x * 0.5, z * 0.5, 4) * 0.5,
          segs: [
            S(-9, 9, 2.3, -1, 12, 1.95, 0.36, 0),
            S(-1, 12, 1.95, 8, 10, 2.4, 0.36, 0),
            S(-8, 18, 3.0, 8, 20, 2.8, 0.35, 0),
          ],
          mat: snowMat({ sl: 9, tl: 6 }),
        },
        {
          eye: 1.72,
          zn: 0.1,
          zf: 3.4,
          haze: 14,
          step: 1.006,
          rough: 0.0,
          rib: 1,
          base: (x, z) =>
            1.62 +
            0.09 * sin(x * 2.1 + z * 1.1 + 1) +
            0.07 * sin(z * 2.6 - x * 1.3) +
            fbm(x * 1.2, z * 1.2, 3) * 0.12 -
            0.07 -
            ss(0.9, 3, z) * 0.1,
          segs: [],
          mat(h, ny, x, z) {
            const u = h * 620 + vn(x * 8, z * 8) * 0.8,
              f = u - floor(u),
              n = vn(x * 260, z * 260);
            const row = ss(0.1, 0.24, f) * (1 - ss(0.86, 0.98, f));
            if (row < 0.5) rgb(92 + n * 24, 78 + n * 20, 48 + n * 14);
            else rgb(46 + n * 52 + f * 22, 92 + n * 58 + f * 24, 34 + n * 26);
            if (vn(x * 3 + 9, z * 3) > 0.8 && vn(x * 40, z * 40) > 0.6) rgb(30 + n * 20, 56 + n * 22, 28);
          },
        },
      ];
    },
    bands: [440, 560],
    near(g) {
      const row = (y, s, n) => {
        for (let i = 0; i < n; i++) {
          const x = -40 + (i * (VW + 80)) / n + rr(-8, 8);
          leafClump(
            g,
            x,
            y + sin(x * 0.006 + y) * 10,
            34 * s,
            ['#22401c', '#2f5a24', '#3f7a2e', '#56963a', '#7ab84e'],
            90,
            5 * s,
          );
          for (let j = 0; j < 10; j++)
            line(
              g,
              [
                [x + rr(-28, 28) * s, y - 20 * s + sin(x * 0.006 + y) * 10],
                [x + rr(-28, 28) * s, y - 30 * s + sin(x * 0.006 + y) * 10],
              ],
              1.5 * s,
              '#a3d468',
            );
        }
      };
      row(VH - 96, 0.8, 44);
      row(VH - 46, 1.12, 34);
      row(VH + 6, 1.5, 26);
      for (const [x, h] of [
        [0.05, 330],
        [0.93, 300],
      ]) {
        line(
          g,
          [
            [VW * x, VH - 60],
            [VW * x + 6, VH - 60 - h],
          ],
          7,
          '#5a4a3a',
        );
        leafClump(g, VW * x + 6, VH - 60 - h, 70, GREEN, 420, 6);
      }
    },
    life(t) {
      const a = DUR(L.hr, 6.6, 16.6, 0.5);
      if (a > 0.2)
        tint(
          (g) => {
            for (let i = 0; i < 7; i++) {
              const x = VW * (0.16 + i * 0.115),
                y = VH - 70 + (i % 3) * 26,
                b = sin(t * 1.1 + i) * 2;
              g.save();
              g.beginPath();
              g.rect(x - 50, y - 130, 100, 112);
              g.clip();
              std(
                g,
                x,
                y + b,
                [
                  ['sari', '#c9302e', '#e0b43c'],
                  ['sari', '#d9568a', '#2f6f8a'],
                  ['limbuni', '#8a2f3a', '#1f1f26'],
                  ['sari', '#e8842e', '#7a2f6a'],
                ][i % 4],
                1.35,
              );
              poly(
                g,
                [
                  [x - 13, y - 60 + b],
                  [x - 32, y - 58 + b],
                  [x - 27, y - 26 + b],
                  [x - 12, y - 26 + b],
                ],
                '#b98f52',
              );
              leafClump(g, x - 21, y - 61 + b, 10, ['#3f7a2e', '#7ab84e', '#56963a'], 30, 2.6);
              line(
                g,
                [
                  [x - 14, y - 58 + b],
                  [x + 3, y - 72 + b],
                ],
                1.4,
                '#e8d9b0',
              );
              g.restore();
            }
          },
          VW * 0.1,
          VH - 210,
          VW * 0.86,
          210,
        );
    },
  });
  PL.mustang = NAT({
    cf: [0.4, -34, 1.3],
    ne: 'लोमान्थाङ',
    at: 'उपल्लो मुस्ताङ · ३८४० मि.',
    lat: 29.1833,
    lng: 83.9667,
    vc: 200,
    fov: 70,
    hz: 600,
    high: 0.8,
    seed: 105,
    T() {
      const q = G_(29.1833, 83.9667);
      const strata = function (h, ny, x, z) {
        const n = fbm(x * 3, z * 3, 3),
          u = h * 30 + n * 1.6,
          b = vn(u, 3.3),
          c = [
            [206, 168, 122],
            [186, 120, 86],
            [222, 196, 158],
            [168, 136, 112],
            [204, 148, 102],
            [150, 118, 104],
          ][floor(b * 5.99)];
        const e = 1.0 + 0.28 * n;
        rgb(c[0] * e, c[1] * e, c[2] * e);
        if (ny > 0.93 && h < 3.99 && n < 0.6) rgb(150 + n * 30, 142 + n * 26, 96 + n * 20);
        if (L.mth <= 1 || L.mth === 11) snowOn(ss(0.62, 0.78, n + ny * 0.1) * 0.5);
      };
      return [
        {
          eye: 3.92,
          vex: 1.2,
          zn: 20,
          zf: 85,
          haze: 150,
          step: 1.007,
          rough: 0.2,
          rib: 0.5,
          block: 0.7,
          base: (x, z) => 3.8 + min(1.2, (z - 20) * 0.03) + fbm(x * 0.3, z * 0.3) * 0.6,
          segs: [
            q.s([28.686, 83.745], 7.061, [28.65, 83.8], 6.84, 0.95, 0.2),
            q.s([28.65, 83.8], 6.84, [28.5961, 83.8203], 8.091, 0.95, 0.2),
            q.s([28.68, 83.99], 6.2, [28.75, 84.05], 6.5, 0.9, 0.2),
            q.s([28.6975, 83.4875], 8.167, [28.745, 83.555], 6.9, 0.95, 0.2),
          ],
          mat: snowMat({ sl: 5.3, tl: 4.0, rock: [168, 138, 110], dry: 1 }),
        },
        {
          eye: 3.92,
          zn: 1.6,
          zf: 16,
          haze: 60,
          step: 1.006,
          rough: 0.05,
          rib: 2.4,
          jag: 0.2,
          base: (x, z) => 3.82 + ss(2.6, 5, z) * 0.1 + fbm(x * 1.4, z * 1.4, 3) * 0.05,
          segs: [
            S(-7, 4.6, 4.35, -3.6, 5.4, 4.28, 1.25, 0.5),
            S(-3.6, 5.4, 4.28, -1.6, 7, 4.18, 1.2, 0.5),
            S(1.4, 6.6, 4.22, 4, 5.2, 4.42, 1.3, 0.5),
            S(4, 5.2, 4.42, 8, 4.4, 4.5, 1.2, 0.5),
            S(-5, 10, 4.7, 6, 11, 4.8, 0.8, 0.4),
          ],
          mat: strata,
        },
      ];
    },
    bands: [470, 560],
    near(g) {
      const top = (x) => VH - 150 + sin(x * 0.004) * 14;
      this.top = top;
      bankOf(g, top, '#c4a67e', '#94785a', 3000, ['#d2b48c', '#a98a68', '#bfa07a', '#8f7458', '#dcc4a0']);
      for (let i = 0; i < 7; i++) {
        const y = top(VW * 0.5) + 48 + i * 16;
        for (let j = 0; j < 700; j++) {
          const x = rr(VW * (0.0 + i * 0.012), VW * 0.46);
          line(
            g,
            [
              [x, y + rr(-3, 3)],
              [x + rr(-1, 1), y - rr(5, 11)],
            ],
            1.3,
            pick(L.mth >= 5 && L.mth <= 8 ? ['#7aa84a', '#93bd5a', '#e89ab5'] : ['#c9a85c', '#b5944a', '#d9bc74']),
          );
        }
      }
      const y = top(VW * 0.7) + 16,
        x0 = VW * 0.5,
        x1 = VW * 0.97;
      for (let i = 0; i < 46; i++) {
        const x = rr(x0 + 20, x1 - 30),
          w = rr(38, 72),
          h = rr(46, 96);
        g.fillStyle = pick(['#efe6d4', '#e6dac4', '#f4eee0', '#dccdb2']);
        g.fillRect(x, y - h, w, h);
        g.fillStyle = '#6a3f2e';
        g.fillRect(x - 2, y - h - 4, w + 4, 6);
        for (let j = 0; j < w / 9; j++)
          line(
            g,
            [
              [x + j * 9, y - h - 4],
              [x + j * 9 + 3, y - h - 9],
            ],
            3,
            '#8a7a5a',
          );
        for (let j = 0; j < w / 22; j++)
          for (let r = 0; r < (h - 44) / 28; r++) {
            g.fillStyle = '#2a1c16';
            g.fillRect(x + 7 + j * 20, y - h + 12 + r * 28, 9, 13);
            win(g, x + 7 + j * 20, y - h + 12 + r * 28, 9, 13);
          }
        if (i % 6 === 0)
          line(
            g,
            [
              [x + w / 2, y - h],
              [x + w / 2, y - h - 34],
            ],
            1.6,
            '#6a5a48',
          );
      }
      for (const [u, w, h] of [
        [0.62, 90, 140],
        [0.8, 104, 156],
      ]) {
        const x = VW * u;
        g.fillStyle = '#9a3a2e';
        g.fillRect(x - w / 2, y - h, w, h);
        g.fillStyle = '#6a241e';
        g.fillRect(x - w / 2 - 3, y - h - 6, w + 6, 16);
        for (let r = 0; r < 3; r++)
          for (let j = 0; j < 3; j++) {
            g.fillStyle = '#1d1210';
            g.fillRect(x - w / 2 + 14 + j * 28, y - h + 24 + r * 38, 13, 20);
            win(g, x - w / 2 + 14 + j * 28, y - h + 24 + r * 38, 13, 20);
          }
        gajur(g, x, y - h - 5, 12);
      }
      g.fillStyle = '#e9dcc4';
      g.fillRect(x0, y - 34, x1 - x0, 38);
      for (let i = 0; i < 500; i++) ell(g, rr(x0, x1), y - rr(-2, 32), rr(3, 12), rr(1, 4), 'rgba(150,120,86,.15)');
      g.fillStyle = '#b5604a';
      g.fillRect(x0, y - 37, x1 - x0, 6);
      g.fillStyle = '#3a261c';
      g.fillRect(x0 + 60, y - 26, 24, 30);
      for (const [a, s, c] of [
        [0.12, 1.7],
        [0.19, 1.3],
        [0.25, 1.05],
      ]) {
        const x = VW * a;
        chorten(g, x, top(x) + 16, s);
        g.globalAlpha = 0.75;
        for (const [b, c] of [
          [0, '#a8452e'],
          [8, '#e8dfc8'],
          [16, '#6a7078'],
        ]) {
          g.fillStyle = c;
          g.fillRect(x - 24 * s, top(x) + 16 - 10 * s + b * 0.6, 48 * s, 4 * s * 0.6);
        }
        g.globalAlpha = 1;
      }
      this.cn = [VW * 0.12, top(VW * 0.12) - 130];
    },
    life(t) {
      const [a, b] = this.cn;
      flags(t, a, b, VW * 0.34, VH - 150, 20, 20, 14, 1);
      flags(t, a, b, -20, VH - 220, 10, 9, 14, 3);
      herdOf(t, horse, [
        [0.36, this.top(0.36 * VW) + 40, 1.2, 1, '#6a4428'],
        [0.42, this.top(0.42 * VW) + 60, 1.35, -1, '#7a5a3c'],
      ]);
      const u = ((t * 9) % (VW + 500)) - 250;
      if (DUR(L.hr, 6.5, 17.5) > 0.3)
        tint(
          (g) => {
            for (let i = 0; i < 4; i++) {
              horse(g, u - i * 74, VH - 26, 1.5, 1, ['#5a3a24', '#8a6a4a', '#3a2c22', '#7a5a3c'][i]);
              if (!i) sitP(g, u, VH - 26 - 56, '#8a2f2a');
            }
          },
          u - 300,
          VH - 140,
          360,
          140,
        );
    },
  });
}
