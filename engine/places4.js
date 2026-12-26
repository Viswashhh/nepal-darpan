/* ================= temples, palaces and old towns ================= */
const GT = ['#b5302c', '#d9a53a', '#2f6b52'];
function HER(o) {
  return Object.assign({ g: 'h', fov: 92, hz: 640, warm: 0.55, mist: 0.7, vc: 0 }, o, {
    build() {
      const C = VW / 2;
      o.build.call(this, C);
      lamp(
        'flood',
        o.lit || ['back', 'main', 'front'],
        o.lights(C).map((l) => [l[0], l[1], l[2], l[3] ?? 1, l[4] ?? 1]),
        o.lc || '#ffca88',
      );
    },
    draw(t) {
      const C = VW / 2,
        n = L.night,
        h = L.hr;
      sky(t);
      for (const i in TR) putT(i);
      if (LY.hills) {
        put('hills');
        mist(HZ - 10, 120, L.fog * 1.1, 3, t);
      }
      if (DUR(h, 5.6, 18, 0.4) > 0.2) flock(t, o.fy || 180, 1, 190, 40, 9, birds());
      if (LY.back) {
        put('back');
        putWinL && 0;
      }
      o.mid && o.mid.call(this, t, C);
      mist(HZ + 70, 120, L.fog * 0.7, 5, t, 400);
      put('main');
      o.water && o.water.call(this, t, C);
      LY.front && put('front');
      shine('flood', n * (h >= 22.5 || h < 4.5 ? 0.42 : 1));
      putWin();
      o.life && o.life.call(this, t, C);
      o.lanes && crowd(t, o.lanes, busy(o.op || 4.8, o.cl || 21));
      mist((o.gy || 772) + 20, 140, L.fog * 0.4, 8, t);
      snow(t);
      finish(t);
    },
  });
}
const putWinL = null;
const hillsL = (a = 110, y = 0) =>
  layer('hills', 0.6, (g) => {
    seed = 5;
    ridge(g, HZ - 10 + y, a, 0.0042, '#6d7f86', 0, VW, 2.2);
    ridge(g, HZ + 20 + y, a * 0.62, 0.007, '#5c7060', 0, VW, 4);
  });
/* one Newar pagoda: plinth steps, core, struts and roofs. returns the top */
function pag(g, x, y, o) {
  const pw = o.pw || [],
    s = o.s || 1;
  for (const [w, h] of pw) {
    bricks(g, x - w, y - h, w * 2, h, '#9a4c34', 3.6);
    g.fillStyle = '#b98d70';
    g.fillRect(x - w - 4, y - h - 3, w * 2 + 8, 5);
    y -= h;
  }
  if (pw.length && o.st !== 0) {
    const h = pw.reduce((a, b) => a + b[1], 0),
      w = o.sw || 22;
    poly(
      g,
      [
        [x - w, y],
        [x + w, y],
        [x + w * 1.5, y + h + 3],
        [x - w * 1.5, y + h + 3],
      ],
      '#b98a6c',
    );
    for (let i = 0; i < h / 5; i++) {
      g.fillStyle = 'rgba(44,18,12,.32)';
      g.fillRect(x - w * (1 + (0.5 * i * 5) / h), y + i * 5, w * 2 * (1 + (0.5 * i * 5) / h), 1.6);
    }
  }
  const c = o.core || 46,
    ch = o.ch || 56;
  bricks(g, x - c, y - ch, c * 2, ch + 2, o.bc || '#94452f', 3.4);
  if (o.door !== 0) {
    carvedDoor(g, x, y, min(1, ch / 62));
    if (c > 40) for (const d of [-1, 1]) carvedDoor(g, x + d * c * 0.64, y, ch / 82);
  }
  if (o.col)
    for (let i = 0; i < o.col; i++) {
      const a = x - c * 1.5 + (i * c * 3) / (o.col - 1);
      g.fillStyle = '#4b2a18';
      g.fillRect(a - 3, y - ch - 2, 6, ch + 2);
    }
  let ry = y - ch - 6;
  const R_ = o.roofs;
  for (let i = 0; i < R_.length; i++) {
    const [w, h] = R_[i],
      nx = R_[i + 1],
      top = nx ? nx[0] * 0.5 : 7;
    struts(g, x, ry - 2, w * 0.52, w, min(22, w * 0.2), max(4, floor(w / 14)));
    pagodaRoof(g, x, ry - 3, top, w, h, o.gold && (o.gold === 2 || i === R_.length - 1));
    const wy = ry - 3 - h;
    if (nx) {
      const gp = o.gap || h * 0.5;
      bricks(g, x - top, wy - gp, top * 2, gp + 3, '#8e4230', 3.2);
      for (let j = 0; j < 3; j++) {
        const a = x + (j - 1) * top * 0.62;
        g.fillStyle = '#1c110b';
        g.fillRect(a - 4, wy - gp + 5, 8, gp - 8);
        g.strokeStyle = '#7d5233';
        g.lineWidth = 1.1;
        g.strokeRect(a - 5, wy - gp + 4, 10, gp - 6);
      }
      ry = wy - gp + 1;
    } else {
      gajur(g, x, wy + 2, o.gj || 15);
      return [x, wy - (o.gj || 15) * 2];
    }
  }
}
function lionS(g, x, y, d, s = 1, c) {
  guardian(g, x, y, d, 'lion', s);
}
const pillar = (g, x, y, h, top) => {
  g.fillStyle = '#8a7f72';
  g.fillRect(x - 12, y - 8, 24, 10);
  const q = g.createLinearGradient(x - 6, 0, x + 6, 0);
  q.addColorStop(0, '#7a6f62');
  q.addColorStop(0.5, '#b5a998');
  q.addColorStop(1, '#6f6558');
  g.fillStyle = q;
  g.fillRect(x - 5.4, y - h, 10.8, h - 6);
  ell(g, x, y - h, 15, 6, '#c9973a');
  if (top === 'king') {
    sitter(g, x, y - h - 5, 1, 1, '#d9a53a', '#d9a53a');
    poly(
      g,
      [
        [x - 13, y - h - 34],
        [x + 13, y - h - 34],
        [x, y - h - 44],
      ],
      '#e6b740',
    );
  } else if (top === 'garuda') {
    poly(
      g,
      [
        [x - 7, y - h - 4],
        [x + 7, y - h - 4],
        [x + 5, y - h - 26],
        [x - 5, y - h - 26],
      ],
      '#c9973a',
    );
    poly(
      g,
      [
        [x - 6, y - h - 24],
        [x - 20, y - h - 36],
        [x - 8, y - h - 10],
      ],
      '#b5852f',
    );
    poly(
      g,
      [
        [x + 6, y - h - 24],
        [x + 20, y - h - 36],
        [x + 8, y - h - 10],
      ],
      '#b5852f',
    );
    dot(g, x, y - h - 31, 5, '#d9a53a');
  } else gajur(g, x, y - h - 4, 11);
};
const brickRow = (g, x0, x1, y, sk = () => false) => {
  for (let x = x0; x < x1;) {
    const w = rr(96, 142);
    if (!sk(x + w / 2, w)) newari(g, x, y, w, pick([3, 3, 4]), { fh: rr(43, 51) });
    x += w - 1;
  }
};
const pilgrims = [
  ['sari', '#a8263a', '#d9a33c'],
  ['sari', '#c2562a', '#7c2347'],
  ['topi', '#8d8574', '#5c564c'],
  ['coat', '#2f4a6b', '#2a2c33'],
  ['kurti', '#2f5f7a', '#2a2c33', '#e8c0a0'],
  ['sari', '#2f6f3a', '#e0c26a'],
  ['shawl', '#6a5a4c', '#a8322e'],
  ['monk', '#d9762e', '#d9762e'],
  ['pack', '#4d7a4a', '#6b5a42'],
  ['student', '#a9c6e0', '#26334a'],
  ['doko', '#7a5a4a', '#4a4a3a'],
  ['youth', '#26262c', '#4a4a52'],
];
/* Swayambhu: the hill, 365 steps, gold spire, monkeys */
PL.swayambhu = HER({
  ne: 'स्वयम्भूनाथ',
  at: 'काठमाडौँ',
  lat: 27.7149,
  lng: 85.2904,
  vc: 270,
  hz: 690,
  gy: 800,
  looks: pilgrims,
  build(C) {
    hillsL(70, 10);
    layer('main', 0.05, (g) => {
      seed = 12;
      g.fillStyle = '#3f5f30';
      g.beginPath();
      g.moveTo(-5, VH);
      g.lineTo(-5, 700);
      g.quadraticCurveTo(C - 560, 560, C - 420, 452);
      g.lineTo(C + 420, 452);
      g.quadraticCurveTo(C + 560, 560, VW + 5, 700);
      g.lineTo(VW + 5, VH);
      g.fill();
      for (let i = 0; i < 150; i++) {
        const x = rr(-10, VW + 10),
          e = abs(x - C) / VW,
          top = 452 + max(0, e - 0.24) * 560,
          y = rr(top + 6, VH);
        if (abs(x - C) < 74 && y > 470) continue;
        leafClump(g, x, y, rr(26, 58), GREEN, 130, rr(4, 7));
      }
      g.fillStyle = '#cfc4b0';
      g.fillRect(C - 430, 440, 860, 22);
      poly(
        g,
        [
          [C - 34, 452],
          [C + 34, 452],
          [C + 104, VH],
          [C - 104, VH],
        ],
        '#c2b096',
      );
      for (let i = 0; i < 44; i++) {
        const u = (i / 44) ** 1.35,
          y = 452 + u * 448,
          w = lerp(34, 104, u);
        g.fillStyle = 'rgba(60,46,34,.4)';
        g.fillRect(C - w, y, w * 2, 1.2 + u * 3);
      }
      line(
        g,
        [
          [C, 452],
          [C, VH],
        ],
        3,
        '#8a8074',
      );
      for (const d of [-1, 1])
        for (let i = 0; i < 6; i++) {
          const u = 0.1 + i * 0.15;
          g.save();
          const x = C + d * (lerp(34, 104, u) + 16 + u * 14),
            y = 452 + u * 448;
          g.fillStyle = '#e9e0d0';
          g.fillRect(x - 11 - u * 8, y - 5, 22 + u * 16, 10 + u * 8);
          sitter(g, x, y - 4, 0.75 + u * 0.6, -d, '#e0b43c', '#d9a53a');
          g.restore();
        }
      // side shrines
      for (const [d, c] of [
        [-1, '#f3efe4'],
        [1, '#f3efe4'],
      ]) {
        const x = C + d * 250;
        g.fillStyle = '#d8d0c0';
        g.fillRect(x - 34, 430, 68, 14);
        g.fillStyle = c;
        for (let i = 0; i < 8; i++) {
          const w = lerp(27, 7, (i / 8) ** 1.4);
          g.beginPath();
          g.roundRect(x - w, 430 - (i + 1) * 18, w * 2, 18.5, 3);
          g.fill();
          line(
            g,
            [
              [x - w, 430 - i * 18],
              [x + w, 430 - i * 18],
            ],
            1,
            'rgba(110,100,90,.4)',
          );
        }
        gajur(g, x, 288, 12);
      }
      pag(g, C - 370, 442, {
        core: 26,
        ch: 34,
        roofs: [
          [52, 24],
          [34, 28],
        ],
        gold: 2,
        gj: 9,
      });
      for (let i = 0; i < 7; i++) chaitya(g, C + 318 + i * 22, 442, 0.55);
      // white dome
      const y = 442,
        rx = 196,
        ry = 128,
        q = g.createRadialGradient(C - 60, y - 96, 12, C, y - 24, 240);
      q.addColorStop(0, '#fff');
      q.addColorStop(0.55, '#f1ede3');
      q.addColorStop(1, '#bfb7aa');
      g.fillStyle = '#d9d2c4';
      g.fillRect(C - 212, y - 13, 424, 14);
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(C - rx, y - 12);
      g.bezierCurveTo(C - rx, y - ry * 0.8, C - rx * 0.6, y - ry, C, y - ry);
      g.bezierCurveTo(C + rx * 0.6, y - ry, C + rx, y - ry * 0.8, C + rx, y - 12);
      g.fill();
      for (let i = 0; i < 9; i++) {
        const x = C - 172 + i * 43;
        if (i === 4) {
          g.fillStyle = '#d9a53a';
          g.fillRect(x - 24, y - 62, 48, 52);
          g.fillStyle = '#2a1a10';
          g.fillRect(x - 12, y - 48, 24, 38);
          poly(
            g,
            [
              [x - 30, y - 60],
              [x + 30, y - 60],
              [x, y - 88],
            ],
            '#e6b740',
          );
        } else if (i % 2 === 0) {
          g.fillStyle = '#d9a53a';
          g.fillRect(x - 9, y - 40, 18, 28);
          poly(
            g,
            [
              [x - 12, y - 39],
              [x + 12, y - 39],
              [x, y - 54],
            ],
            '#e6b740',
          );
          g.fillStyle = '#2a1a10';
          g.fillRect(x - 4.5, y - 32, 9, 20);
        }
      }
      const h = y - ry + 4;
      g.fillStyle = '#b5852f';
      g.fillRect(C - 54, h - 6, 108, 9);
      const z = g.createLinearGradient(C - 46, 0, C + 46, 0);
      z.addColorStop(0, '#b98228');
      z.addColorStop(0.3, '#f7d672');
      z.addColorStop(1, '#a87420');
      g.fillStyle = z;
      g.fillRect(C - 45, h - 64, 90, 59);
      for (const d of [-1, 1]) {
        g.save();
        g.translate(C + d * 21, h - 36);
        g.scale(d * 0.72, 0.72);
        g.fillStyle = '#fffaf0';
        g.beginPath();
        g.moveTo(-19, 4);
        g.quadraticCurveTo(-4, -12, 20, -3);
        g.quadraticCurveTo(6, 10, -19, 4);
        g.fill();
        dot(g, 0, -0.5, 6.6, '#1f3c78');
        dot(g, 0, -0.5, 3.6, '#0c1626');
        g.strokeStyle = '#1b1a2a';
        g.lineWidth = 3.4;
        g.beginPath();
        g.moveTo(-21, 5);
        g.quadraticCurveTo(-4, -14, 23, -4);
        g.stroke();
        g.strokeStyle = '#1b1a2a';
        g.lineWidth = 3.6;
        g.beginPath();
        g.moveTo(-20, -9);
        g.quadraticCurveTo(0, -26, 25, -13);
        g.stroke();
        g.restore();
      }
      g.strokeStyle = '#b5302c';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(C, h - 34);
      g.bezierCurveTo(C + 7, h - 27, C - 7, h - 24, C - 3, h - 17);
      g.bezierCurveTo(C + 2, h - 12, C + 8, h - 19, C + 1, h - 21);
      g.stroke();
      dot(g, C, h - 49, 2.5, '#b5302c');
      poly(
        g,
        [
          [C - 52, h - 62],
          [C + 52, h - 62],
          [C + 44, h - 92],
          [C + 20, h - 78],
          [C, h - 98],
          [C - 20, h - 78],
          [C - 44, h - 92],
        ],
        '#e2ad36',
      );
      for (let i = 0; i < 13; i++) {
        const w = lerp(38, 13, i / 12),
          yy = h - 84 - i * 9;
        const q2 = g.createLinearGradient(C - w, 0, C + w, 0);
        q2.addColorStop(0, '#94671f');
        q2.addColorStop(0.3, '#ffe48c');
        q2.addColorStop(1, '#8c5f1a');
        g.fillStyle = q2;
        g.beginPath();
        g.ellipse(C, yy - 4, w, 5.4, 0, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(70,36,6,.45)';
        g.fillRect(C - w, yy - 1, w * 2, 1.4);
      }
      ell(g, C, h - 204, 24, 5, '#f6d571');
      gajur(g, C, h - 206, 15);
      this.top = [C, h - 218];
    });
    layer('front', 0.02, (g) => {
      seed = 30;
      for (const d of [-1, 1]) leafClump(g, C + d * VW * 0.4, VH - 20, 170, GREEN, 900, 8);
    });
  },
  lit: ['main'],
  lights: (C) => [
    [C, 380, 300, 1, 1],
    [C, 200, 150, 1, 1.1],
    [C, 560, 170, 0.7, 1.2],
    [C, 780, 220, 0.7, 0.9],
    [C - 330, 420, 140, 0.8],
    [C + 330, 420, 140, 0.8],
  ],
  life(t, C) {
    const [x, y] = this.top;
    for (const [a, b, n] of [
      [-420, 440, 30],
      [420, 440, 30],
      [-250, 290, 20],
      [250, 290, 20],
      [-600, 520, 42],
      [600, 520, 42],
    ])
      flags(t, x + (a > 0 ? 6 : -6), y + 18, C + a, b, 26, n, 11, abs(a) % 5);
    tint(
      (g) => {
        for (const [u, v, f] of [
          [-128, 664, 1],
          [-150, 700, -1],
          [140, 650, -1],
          [-96, 560, 1],
          [168, 742, -1],
          [118, 582, -1],
        ]) {
          const a = C + u + sin(t * 0.2 + u) * 5,
            s = 0.9;
          g.save();
          g.translate(a, v);
          g.scale(f * s, s);
          g.strokeStyle = '#7a5a3c';
          g.lineWidth = 2.4;
          g.beginPath();
          g.moveTo(-9, -4);
          g.bezierCurveTo(-20, -2, -20, -18, -14, -20);
          g.stroke();
          ell(g, 0, -8, 8.4, 8, '#8a6a48');
          ell(g, 4, -19, 5.4, 5.2, '#8a6a48');
          ell(g, 6, -18, 3.2, 3.6, '#c98f74');
          line(
            g,
            [
              [2, -10],
              [9, -3],
            ],
            2.6,
            '#7a5a3c',
          );
          line(
            g,
            [
              [-4, -4],
              [4, 0],
            ],
            3,
            '#6a4a30',
          );
          g.restore();
        }
      },
      C - 190,
      540,
      390,
      215,
    );
    const bz = busy(4.4, 20.5);
    for (let i = 0; i < 13 * bz; i++) {
      const u = (((i * 0.173 + t * 0.008 * (i % 2 ? 1 : -1)) % 1) + 1) % 1,
        v = lerp(0.05, 0.98, u),
        yy = 452 + v ** 1.0 * 440,
        s = lerp(0.42, 1.45, v),
        f = FK[i % FK.length][floor(t * 3 + i) % 6].l;
      X.drawImage(f, C + (i % 2 ? -1 : 1) * lerp(13, 52, v) - (FW * s) / 2, yy - FHH * s, FW * s, FHH * s);
    }
    crowd(t, [[448, 0.56, 14, -1, 10, 3, C - 420, C + 420]], bz);
    pigeons(t, C - 60, 420, 150, 24, 51, 12, 0);
  },
});
/* Pashupati: twin gold roofs, the Bagmati, ghats and the evening aarti */
PL.pashupati = HER({
  ne: 'पशुपतिनाथ',
  at: 'बागमती · काठमाडौँ',
  lat: 27.7105,
  lng: 85.3488,
  vc: 275,
  hz: 660,
  looks: pilgrims.concat([
    ['monk', '#e8842e', '#e8842e'],
    ['monk', '#d9a02e', '#c9562e'],
  ]),
  build(C) {
    hillsL(70, -30);
    this.WL = 726;
    layer('back', 0.14, (g) => {
      seed = 14;
      treeLine(g, 640, 170, GREEN, -10, VW + 10, 1.1);
    });
    layer('main', 0.04, (g) => {
      seed = 15;
      const B = 640;
      g.fillStyle = '#8f7a66';
      g.fillRect(0, B - 6, VW, 96);
      for (let x = -30; x < VW + 30;) {
        const w = rr(70, 120);
        if (abs(x + w / 2 - C) > 220) {
          const h = rr(70, 120);
          bricks(g, x, B - h, w, h, pick(['#a8593f', '#b8a890', '#9a4c34', '#c9b79a']), 4);
          for (let i = 0; i < w / 24; i++) carved(g, x + 8 + i * 24, B - h + 16, 10, 22);
          tiles(
            g,
            [
              [x - 7, B - h + 2],
              [x + w + 7, B - h + 2],
              [x + w - 8, B - h - 20],
              [x + 8, B - h - 20],
            ],
            '#8a4a35',
          );
        } else {
          const h = 54;
          bricks(g, x, B - h, w, h, '#a8593f', 4);
        }
        x += w - 1;
      }
      for (const [a, s] of [
        [-430, 0.8],
        [-330, 0.62],
        [360, 0.7],
        [470, 0.85],
        [-560, 0.7],
        [590, 0.66],
      ]) {
        g.save();
        g.translate(C + a, B - 90);
        g.scale(s, s);
        g.fillStyle = '#efe8da';
        for (let i = 0; i < 8; i++) {
          const w = lerp(28, 8, (i / 8) ** 1.4);
          g.beginPath();
          g.roundRect(-w, -(i + 1) * 17, w * 2, 17.5, 3);
          g.fill();
        }
        gajur(g, 0, -134, 12);
        g.restore();
      }
      this.top = pag(g, C, B - 4, {
        pw: [
          [196, 16],
          [168, 16],
        ],
        st: 0,
        core: 84,
        ch: 78,
        bc: '#c9c2b4',
        roofs: [
          [196, 78],
          [116, 80],
        ],
        gold: 2,
        gap: 44,
        gj: 26,
      });
      for (let i = 0; i < 9; i++) {
        g.fillStyle = '#d9dde0';
        g.fillRect(C - 76 + i * 18, B - 104, 12, 64);
      }
      for (const d of [-1, 1]) {
        g.fillStyle = '#d9a53a';
        ell(g, C + d * 232, B - 34, 26, 14, '#d9a53a');
        dot(g, C + d * 256, B - 48, 10, '#d9a53a');
        for (const a of [-14, 14]) g.fillRect(C + d * 232 + a - 3, B - 26, 6, 20);
      }
      // stepped ghats
      for (let i = 0; i < 9; i++) {
        g.fillStyle = i % 2 ? '#b5a48c' : '#c9baa0';
        g.fillRect(0, B + i * 9.6, VW, 9.8);
        g.fillStyle = 'rgba(50,40,32,.3)';
        g.fillRect(0, B + i * 9.6 + 8, VW, 1.8);
      }
      for (let i = 0; i < 6; i++) {
        const x = VW * (0.07 + i * 0.172);
        if (abs(x - C) < 90) continue;
        g.fillStyle = '#cfc4b0';
        g.beginPath();
        g.ellipse(x, B + 52, 44, 9, 0, 0, TAU);
        g.fill();
        g.fillStyle = '#a89a84';
        g.beginPath();
        g.ellipse(x, B + 50, 34, 6, 0, 0, TAU);
        g.fill();
      }
    });
    layer('front', 0.02, (g) => {
      seed = 16;
      const y = 826;
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? '#a89880' : '#bcae94';
        g.fillRect(0, y + i * 10, VW, 10.4);
        g.fillStyle = 'rgba(50,40,32,.32)';
        g.fillRect(0, y + i * 10 + 8.4, VW, 2);
      }
    });
  },
  lit: ['back', 'main'],
  lights: (C) => [
    [C, 560, 330, 1, 0.9],
    [C, 390, 240, 1, 1],
    [C - 420, 600, 300, 0.8, 0.8],
    [C + 420, 600, 300, 0.8, 0.8],
    [C, 690, 560, 0.8, 0.22],
  ],
  water(t, C) {
    water(t, this.WL, [34, 40, 36], [96, 104, 92], 0.62, 0.6);
  },
  life(t, C) {
    const [x, y] = this.top;
    redflag(t, x + 3, y + 4, 1);
    const h = L.hr,
      ar = DUR(h, 17.9, 19.6, 0.3);
    if (ar > 0.05) {
      X.globalCompositeOperation = 'lighter';
      for (const d of [-1, 0, 1]) {
        const cx = C + d * 170,
          cy = 712;
        for (let r = 0; r < 4; r++)
          for (let i = 0; i < 6 - r; i++) {
            const a = sin(t * 1.1) * 16,
              px = cx + (i - (5 - r) / 2) * 7 + a * (1 + r * 0.24),
              py = cy - 52 - r * 11 + cos(t * 1.1) * 9,
              f = 0.75 + 0.25 * sin(t * 11 + i * 3 + r);
            dot(X, px, py, 2.3, `rgba(255,214,120,${ar * f})`);
            glow(px, py, 16, '255,140,40', 0.42 * ar * f);
          }
        glow(cx, cy - 60, 140, '255,150,60', 0.34 * ar);
      }
      for (let i = 0; i < 34; i++) {
        const px = ((i * 83 + t * 6) % (VW + 60)) - 30,
          py = 744 + ((i * 29) % 70);
        dot(X, px, py, 1.8, `rgba(255,210,120,${ar})`);
        glow(px, py, 15, '255,150,50', 0.4 * ar);
      }
      X.globalCompositeOperation = 'source-over';
      tint(
        (g) => {
          for (const d of [-1, 0, 1]) std(g, C + d * 170, 718, ['monk', '#e8842e', '#fff4e0'], 1.1);
        },
        C - 230,
        640,
        460,
        84,
      );
    }
    tint(
      (g) => {
        for (const [u, f] of [
          [-0.36, 1],
          [-0.29, -1],
          [0.31, 1],
        ]) {
          sitter(g, VW * (0.5 + u), 700, 1.15, f, '#e07a2a', '#9a7a5a');
          ell(g, VW * (0.5 + u) + 2 * f, 700 - 30, 5, 3, '#5a4a3c');
        }
      },
      VW * 0.08,
      650,
      VW * 0.8,
      54,
    );
    smoke(t, VW * 0.86, 676, 0.5, 1.2);
    smoke(t + 6, VW * 0.8, 676, 0.35, 1);
    pigeons(t, C - 240, 806, 170, 34, 43, 0, 0);
    if (L.night < 0.5) pigeons(t, C + 260, 700, 140, 22, 67, 9);
  },
  lanes: [
    [664, 0.8, 18, 1, 9, 1],
    [688, 0.9, 14, -1, 11, 4],
    [872, 1.5, 10, 1, 17, 8],
  ],
});
/* Patan: Krishna Mandir and the palace */
PL.patan = HER({
  ne: 'पाटन दरबार स्क्वायर',
  at: 'ललितपुर',
  lat: 27.6727,
  lng: 85.3253,
  vc: 350,
  looks: pilgrims,
  build(C) {
    hillsL();
    const B = 772;
    layer('back', 0.1, (g) => {
      seed = 31;
      g.fillStyle = '#8f5742';
      g.fillRect(0, B - 52, VW, 60);
      bricks(g, VW * 0.6, B - 196, VW * 0.42, 178, '#a04e36', 3.8);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) carved(g, VW * 0.62 + i * 72, B - 180 + r * 82, 30, 42);
      for (let i = 0; i < 4; i++) carvedDoor(g, VW * 0.655 + i * 158, B - 18, 0.9);
      tiles(
        g,
        [
          [VW * 0.59, B - 194],
          [VW * 1.03, B - 194],
          [VW * 1.01, B - 236],
          [VW * 0.605, B - 236],
        ],
        '#8a4a35',
      );
      brickRow(g, -30, VW * 0.13, B - 34);
    });
    layer('main', 0.03, (g) => {
      seed = 33;
      pag(g, VW * 0.72, B - 226, {
        core: 40,
        ch: 30,
        roofs: [
          [84, 32],
          [60, 30],
          [36, 34],
        ],
        gold: 1,
        gj: 13,
        door: 0,
      });
      // Krishna Mandir in stone: pavilions in tiers under a shikhara
      const x = C - 60,
        st = '#a59a8c',
        lt = '#c2b7a8',
        dk = '#6f665b';
      let y = B;
      for (const [w, h] of [
        [190, 22],
        [164, 22],
      ]) {
        g.fillStyle = dk;
        g.fillRect(x - w, y - h, w * 2, h);
        g.fillStyle = lt;
        g.fillRect(x - w - 4, y - h - 3, w * 2 + 8, 6);
        y -= h;
      }
      poly(
        g,
        [
          [x - 30, y],
          [x + 30, y],
          [x + 44, B + 3],
          [x - 44, B + 3],
        ],
        lt,
      );
      for (let i = 0; i < 9; i++) {
        g.fillStyle = 'rgba(40,34,30,.35)';
        g.fillRect(x - 30 - i * 1.5, y + i * 5, 60 + i * 3, 1.6);
      }
      const tier = (w, h, n) => {
        g.fillStyle = '#2b2420';
        g.fillRect(x - w, y - h, w * 2, h);
        for (let i = 0; i <= n; i++) {
          const a = x - w + (i * w * 2) / n;
          g.fillStyle = lt;
          g.fillRect(a - 4.5, y - h, 9, h);
          g.fillStyle = st;
          g.fillRect(a - 7, y - h, 14, 6);
          g.fillRect(a - 6, y - 6, 12, 6);
        }
        for (let i = 0; i < n; i++) {
          const a = x - w + ((i + 0.5) * w * 2) / n;
          g.strokeStyle = st;
          g.lineWidth = 5;
          g.beginPath();
          g.arc(a, y - h + 12, (w / n) * 0.72, PI, 0);
          g.stroke();
        }
        g.fillStyle = lt;
        g.fillRect(x - w - 12, y - h - 9, w * 2 + 24, 10);
        g.fillStyle = st;
        g.fillRect(x - w - 6, y - h - 17, w * 2 + 12, 8);
        y -= h + 17;
      };
      tier(132, 76, 8);
      for (const a of [-108, -54, 54, 108]) chhatri(g, x + a, y + 2, 0.8);
      tier(92, 58, 6);
      for (const a of [-74, 74]) chhatri(g, x + a, y + 2, 0.7);
      tier(56, 44, 4);
      for (let i = 0; i < 11; i++) {
        const u = i / 11,
          w = lerp(40, 11, u ** 1.5);
        g.fillStyle = i % 2 ? st : lt;
        g.beginPath();
        g.roundRect(x - w, y - (i + 1) * 12, w * 2, 12.6, 3);
        g.fill();
        for (const d of [-0.5, 0, 0.5])
          line(
            g,
            [
              [x + d * w, y - i * 12],
              [x + d * w, y - (i + 1) * 12],
            ],
            1,
            'rgba(60,52,46,.35)',
          );
      }
      ell(g, x, y - 136, 16, 5, '#d9a53a');
      gajur(g, x, y - 136, 17);
      this.top = [x, y - 168];
      this.p2 = pag(g, VW * 0.205, B, {
        pw: [
          [120, 24],
          [98, 24],
        ],
        core: 52,
        ch: 60,
        col: 6,
        roofs: [
          [118, 46],
          [80, 50],
        ],
        gj: 17,
      });
      lionS(g, VW * 0.205 - 74, B, 1, 0.8);
      lionS(g, VW * 0.205 + 74, B, -1, 0.8);
      pillar(g, C + 214, B + 4, 250, 'king');
      pillar(g, C - 282, B + 4, 170, 'garuda');
      g.save();
      g.translate(VW * 0.565, B);
      const bx = 0;
      g.fillStyle = '#8e4230';
      g.fillRect(-46, -10, 92, 12);
      for (const d of [-34, 34]) {
        g.fillStyle = '#5a3018';
        g.fillRect(d - 4, -86, 8, 78);
      }
      ell(g, 0, -44, 17, 20, '#4a5a52');
      g.fillRect(-19, -30, 38, 6);
      g.restore();
      pagodaRoof(g, VW * 0.565, B - 84, 14, 50, 22);
    });
    layer(
      'front',
      0.02,
      (g) => {
        seed = 40;
        paving(g, B, '#a8674c', '#7f4a3a', C);
      },
      { ground: 1 },
    );
  },
  lights: (C) => [
    [C - 60, 650, 330, 1, 1],
    [C - 60, 440, 220, 1, 1.1],
    [VW * 0.205, 650, 250, 0.9, 0.9],
    [VW * 0.8, 650, 330, 0.9, 0.7],
    [VW * 0.72, 480, 170, 0.8],
    [C, 810, 680, 0.6, 0.26],
  ],
  life(t, C) {
    pigeons(t, C + 60, 846, 210, 58, 39);
    pigeons(t, VW * 0.2, 850, 110, 18, 61, 20);
  },
  lanes: [
    [790, 0.92, 18, 1, 13, 1],
    [812, 1.08, 14, -1, 16, 5],
    [858, 1.44, 7, 1, 21, 8],
  ],
});
/* Basantapur: nine-storey tower, Gaddi Baithak, Taleju */
PL.basantapur = HER({
  ne: 'बसन्तपुर दरबार स्क्वायर',
  at: 'हनुमानढोका · काठमाडौँ',
  lat: 27.704,
  lng: 85.307,
  vc: 20,
  looks: pilgrims,
  build(C) {
    hillsL();
    const B = 776;
    layer('back', 0.1, (g) => {
      seed = 51;
      g.fillStyle = '#8f5742';
      g.fillRect(0, B - 52, VW, 60);
      brickRow(g, -30, VW * 0.12, B - 34);
      pag(g, VW * 0.33, B - 150, {
        pw: [
          [84, 20],
          [66, 18],
        ],
        st: 0,
        core: 44,
        ch: 44,
        roofs: [
          [100, 40],
          [72, 38],
          [46, 46],
        ],
        gold: 2,
        gj: 18,
        door: 0,
      });
      bricks(g, VW * 0.2, B - 160, VW * 0.27, 126, '#9a4c34', 3.8);
      for (let i = 0; i < 7; i++) carved(g, VW * 0.215 + i * 58, B - 136, 26, 40);
      tiles(
        g,
        [
          [VW * 0.19, B - 158],
          [VW * 0.48, B - 158],
          [VW * 0.465, B - 190],
          [VW * 0.205, B - 190],
        ],
        '#8a4a35',
      );
    });
    layer('main', 0.03, (g) => {
      seed = 53;
      const x = VW * 0.565,
        w = 78;
      let y = B;
      bricks(g, x - w - 26, B - 120, w * 2 + 52, 120, '#a04e36', 3.8);
      bricks(g, x - w, B - 470, w * 2, 352, '#a04e36', 3.8);
      for (let f = 0; f < 6; f++)
        for (let i = 0; i < 3; i++)
          carved(g, x - 56 + i * 46, B - 458 + f * 56, i === 1 ? 26 : 18, f === 1 || f === 3 ? 34 : 26);
      for (let i = 0; i < 4; i++) carved(g, x - 90 + i * 52, B - 100, 24, 48);
      for (const h of [300, 180]) {
        tiles(
          g,
          [
            [x - w - 20, B - h + 2],
            [x + w + 20, B - h + 2],
            [x + w, B - h - 16],
            [x - w, B - h - 16],
          ],
          '#8a4a35',
        );
      }
      struts(g, x, B - 472, w, w + 34, 22, 8);
      this.top = [x, 0];
      pagodaRoof(g, x, B - 472, 46, w + 34, 40);
      bricks(g, x - 46, B - 546, 92, 36, '#8e4230', 3.4);
      for (let i = 0; i < 3; i++) carved(g, x - 34 + i * 26, B - 540, 14, 24);
      struts(g, x, B - 548, 44, 72, 14, 6);
      pagodaRoof(g, x, B - 548, 10, 72, 46);
      gajur(g, x, B - 590, 15);
      // Gaddi Baithak, the white neoclassical wing
      const a = VW * 0.655,
        W_ = VW * 0.34;
      g.fillStyle = '#f4f1e8';
      g.fillRect(a, B - 214, W_, 214);
      g.fillStyle = '#fffdf6';
      g.fillRect(a - 6, B - 222, W_ + 12, 11);
      g.fillRect(a - 4, B - 116, W_ + 8, 7);
      for (let i = 0; i <= 9; i++) {
        const q = a + 8 + (i * (W_ - 16)) / 9;
        g.fillStyle = '#fffefa';
        g.fillRect(q - 6, B - 206, 12, 90);
        g.fillRect(q - 6, B - 108, 12, 108);
        g.fillStyle = 'rgba(90,86,80,.22)';
        g.fillRect(q + 3, B - 206, 3, 200);
      }
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 9; i++) {
          const q = a + 8 + ((i + 0.5) * (W_ - 16)) / 9,
            yy = r ? B - 10 : B - 124;
          g.fillStyle = '#3d4348';
          g.beginPath();
          g.moveTo(q - 12, yy);
          g.lineTo(q - 12, yy - 58);
          g.arc(q, yy - 58, 12, PI, 0);
          g.lineTo(q + 12, yy);
          g.fill();
          win(g, q - 11, yy - 56, 22, 54, '#ffe0a4');
        }
      poly(
        g,
        [
          [a + W_ * 0.34, B - 222],
          [a + W_ * 0.66, B - 222],
          [a + W_ * 0.5, B - 262],
        ],
        '#f4f1e8',
      );
      for (let i = 0; i < W_ / 13; i++)
        line(
          g,
          [
            [a + i * 13, B - 222],
            [a + i * 13, B - 236],
          ],
          3,
          '#efeadd',
        );
      g.fillStyle = '#efeadd';
      g.fillRect(a, B - 238, W_ * 0.33, 4);
      g.fillRect(a + W_ * 0.67, B - 238, W_ * 0.33, 4);
      this.p2 = pag(g, VW * 0.12, B, {
        pw: [
          [156, 26],
          [136, 24],
          [116, 22],
        ],
        core: 60,
        ch: 60,
        col: 6,
        roofs: [
          [138, 52],
          [98, 48],
          [60, 52],
        ],
        gj: 18,
      });
      for (const d of [-1, 1]) lionS(g, VW * 0.12 + d * 70, B, -d, 0.8);
    });
    layer(
      'front',
      0.02,
      (g) => {
        seed = 60;
        paving(g, B, '#a8674c', '#7f4a3a', C);
        for (let j = 0; j < 4; j++) {
          const x = VW * (0.3 + j * 0.1),
            y = B + 42 + (j % 2) * 18;
          g.fillStyle = '#8a2f3a';
          g.fillRect(x - 34, y - 3, 68, 9);
          for (let i = 0; i < 26; i++)
            dot(
              g,
              x + rr(-31, 31),
              y - 3 - rnd() * 5,
              rr(1.8, 3.6),
              pick(['#d9a53a', '#c98a2e', '#5a6a4a', '#b5bcc4', '#c9302e', '#2f6b8a']),
            );
        }
      },
      { ground: 1 },
    );
  },
  lights: (C) => [
    [VW * 0.565, 600, 300, 1, 1.1],
    [VW * 0.565, 330, 230, 1, 1],
    [VW * 0.82, 680, 340, 1, 0.7],
    [VW * 0.12, 650, 260, 0.9, 1],
    [VW * 0.33, 560, 220, 0.9],
    [C, 816, 700, 0.6, 0.26],
  ],
  life(t, C) {
    pigeons(t, C - 120, 850, 240, 70, 37);
    pigeons(t, VW * 0.33, 440, 160, 22, 71, 20, 0);
  },
  lanes: [
    [794, 0.92, 20, 1, 13, 1],
    [816, 1.08, 15, -1, 16, 5],
    [862, 1.46, 8, 1, 21, 8],
  ],
});
/* Kaal Bhairav, close up */
PL.kaalbhairav = HER({
  ne: 'काल भैरव',
  at: 'हनुमानढोका · काठमाडौँ',
  lat: 27.7046,
  lng: 85.3073,
  vc: 10,
  looks: pilgrims,
  build(C) {
    hillsL(60);
    const B = 790;
    layer('back', 0.08, (g) => {
      seed = 61;
      g.fillStyle = '#8f5742';
      g.fillRect(0, B - 52, VW, 60);
      brickRow(g, -30, C - 236, B - 30);
      brickRow(g, C + 236, VW + 30, B - 30);
      pag(g, VW * 0.15, B - 40, {
        pw: [[96, 22]],
        core: 46,
        ch: 54,
        roofs: [
          [98, 42],
          [64, 46],
        ],
        gj: 15,
      });
    });
    layer('main', 0.02, (g) => {
      seed = 63;
      const x = C;
      bricks(g, x - 216, B - 520, 432, 522, '#a04e36', 4.4);
      g.fillStyle = '#8a5f4a';
      g.fillRect(x - 226, B - 22, 452, 24);
      g.fillStyle = '#b98d70';
      g.fillRect(x - 230, B - 27, 460, 7);
      tiles(
        g,
        [
          [x - 250, B - 516],
          [x + 250, B - 516],
          [x + 204, B - 566],
          [x - 204, B - 566],
        ],
        '#8a4a35',
      );
      struts(g, x, B - 514, 208, 246, 24, 16);
      // stone frame and flame halo
      g.fillStyle = '#4a433e';
      g.beginPath();
      g.moveTo(x - 158, B - 24);
      g.lineTo(x - 158, B - 360);
      g.quadraticCurveTo(x - 150, B - 490, x, B - 498);
      g.quadraticCurveTo(x + 150, B - 490, x + 158, B - 360);
      g.lineTo(x + 158, B - 24);
      g.fill();
      for (let i = 0; i <= 34; i++) {
        const u = i / 34,
          a = PI + u * PI,
          px = x + cos(a) * 148,
          py = B - 350 + sin(a) * 138;
        poly(
          g,
          [
            [px - 9, py + 7],
            [px + 9, py + 7],
            [px + cos(a) * 24, py + sin(a) * 24],
          ],
          i % 2 ? '#c9502e' : '#e0a03a',
        );
      }
      for (const d of [-1, 1])
        for (let i = 0; i < 9; i++) {
          const py = B - 50 - i * 34;
          poly(
            g,
            [
              [x + d * 146, py - 12],
              [x + d * 146, py + 12],
              [x + d * 170, py - 8],
            ],
            i % 2 ? '#c9502e' : '#e0a03a',
          );
        }
      g.fillStyle = '#231d1b';
      g.beginPath();
      g.moveTo(x - 132, B - 26);
      g.lineTo(x - 132, B - 352);
      g.quadraticCurveTo(x - 124, B - 470, x, B - 476);
      g.quadraticCurveTo(x + 124, B - 470, x + 132, B - 352);
      g.lineTo(x + 132, B - 26);
      g.fill();
      const k0 = '#1c1d26',
        k1 = '#2f3242',
        k2 = '#454a5e',
        gd = '#e2ad36',
        rd = '#c9302e';
      // fallen figure below
      ell(g, x, B - 44, 112, 17, '#6f665b');
      ell(g, x - 86, B - 54, 15, 13, '#8a7f72');
      // legs
      for (const d of [-1, 1]) {
        line(
          g,
          [
            [x + d * 26, B - 190],
            [x + d * 66, B - 130],
            [x + d * 46, B - 62],
          ],
          38,
          k0,
        );
        line(
          g,
          [
            [x + d * 24, B - 190],
            [x + d * 60, B - 132],
            [x + d * 42, B - 66],
          ],
          24,
          k1,
        );
        ell(g, x + d * 50, B - 58, 27, 10, k1);
        for (const q of [82, 112]) ell(g, x + d * (q > 100 ? 56 : 47), B - q, 19, 5, gd);
      }
      // tiger skin, belly, garland of heads
      poly(
        g,
        [
          [x - 62, B - 218],
          [x + 62, B - 218],
          [x + 72, B - 160],
          [x + 20, B - 138],
          [x, B - 160],
          [x - 20, B - 138],
          [x - 72, B - 160],
        ],
        '#d9862e',
      );
      for (let i = 0; i < 20; i++)
        line(
          g,
          [
            [x + rr(-60, 60), B - rr(168, 212)],
            [x + rr(-60, 60), B - rr(160, 206)],
          ],
          3,
          '#3a2414',
        );
      ell(g, x, B - 258, 68, 62, k0);
      ell(g, x - 8, B - 264, 54, 50, k1);
      ell(g, x - 16, B - 280, 30, 26, k2);
      for (let i = 0; i < 15; i++) {
        const u = (i / 14) * PI,
          px = x - cos(u) * 82,
          py = B - 292 + sin(u) * 112;
        dot(g, px, py, 9.4, '#e6d9c4');
        dot(g, px - 3, py - 1, 1.6, '#2a1a16');
        dot(g, px + 3, py - 1, 1.6, '#2a1a16');
        line(
          g,
          [
            [px - 3, py + 4],
            [px + 3, py + 4],
          ],
          1.2,
          '#a8322e',
        );
      }
      // six arms and what they hold
      for (const d of [-1, 1])
        for (const [ex, ey, hx, hy] of [
          [86, -330, 112, -410],
          [104, -286, 122, -318],
          [92, -248, 104, -206],
        ]) {
          line(
            g,
            [
              [x + d * 50, B - 304],
              [x + d * ex, B + ey],
              [x + d * hx, B + hy],
            ],
            22,
            k0,
          );
          line(
            g,
            [
              [x + d * 50, B - 305],
              [x + d * ex, B + ey - 1],
              [x + d * hx, B + hy],
            ],
            13,
            k1,
          );
          ell(g, x + (d * (ex + hx)) / 2, B + (ey + hy) / 2, 10, 5, gd);
          dot(g, x + d * hx, B + hy, 10, k1);
        }
      poly(
        g,
        [
          [x + 106, B - 414],
          [x + 118, B - 414],
          [x + 130, B - 478],
          [x + 117, B - 490],
          [x + 107, B - 478],
        ],
        '#c9d0d6',
      );
      line(
        g,
        [
          [x + 103, B - 414],
          [x + 122, B - 414],
        ],
        5,
        gd,
      );
      line(
        g,
        [
          [x - 112, B - 398],
          [x - 112, B - 474],
        ],
        4,
        gd,
      );
      for (const q of [-12, 0, 12])
        line(
          g,
          [
            [x - 112, B - 452],
            [x - 112 + q, B - 464],
            [x - 112 + q, B - 486],
          ],
          3.4,
          gd,
        );
      ell(g, x - 122, B - 322, 11, 13, '#e6d9c4');
      ell(g, x + 122, B - 322, 14, 8, '#8a6a3a');
      ell(g, x + 104, B - 204, 13, 9, rd);
      ell(g, x - 104, B - 202, 13, 9, rd);
      // face and crown
      ell(g, x, B - 372, 53, 50, k0);
      ell(g, x - 5, B - 376, 44, 41, k1);
      for (const d of [-1, 1]) {
        ell(g, x + d * 21, B - 382, 14.5, 11, '#fffaf0');
        ell(g, x + d * 21, B - 382, 14.5, 11, 'rgba(201,48,46,.18)');
        dot(g, x + d * 20, B - 381, 6, '#1a1212');
        line(
          g,
          [
            [x + d * 6, B - 398],
            [x + d * 22, B - 403],
            [x + d * 38, B - 392],
          ],
          5.4,
          gd,
        );
        ell(g, x + d * 56, B - 366, 8, 14, gd);
      }
      ell(g, x, B - 404, 6, 9, '#fffaf0');
      dot(g, x, B - 404, 3, '#1a1212');
      ell(g, x, B - 365, 9, 8, k2);
      g.fillStyle = '#8a1f1a';
      g.beginPath();
      g.ellipse(x, B - 344, 29, 12, 0, 0, PI);
      g.fill();
      g.fillStyle = '#fffaf0';
      g.fillRect(x - 26, B - 346, 52, 6);
      for (const d of [-1, 1])
        poly(
          g,
          [
            [x + d * 19, B - 342],
            [x + d * 26, B - 342],
            [x + d * 23, B - 328],
          ],
          '#fffaf0',
        );
      poly(
        g,
        [
          [x - 10, B - 336],
          [x + 10, B - 336],
          [x + 5, B - 318],
          [x - 5, B - 318],
        ],
        rd,
      );
      for (let i = 0; i < 7; i++) {
        const a = PI + ((i + 0.5) / 7) * PI,
          px = x + cos(a) * 47,
          py = B - 404 + sin(a) * 30;
        poly(
          g,
          [
            [px - 9, py + 7],
            [px + 9, py + 7],
            [px + cos(a) * 7, py - 23],
          ],
          gd,
        );
        dot(g, px, py + 1, 5.8, '#f0e6d4');
        dot(g, px - 2, py, 1.1, '#222');
        dot(g, px + 2, py, 1.1, '#222');
      }
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 24; i++) {
          const u = (i / 23) * PI;
          dot(g, x - cos(u) * (58 + j * 13), B - 322 + sin(u) * (44 + j * 30), 3.8, j % 2 ? '#e88a1e' : '#f2c12e');
        }
      g.fillStyle = '#cfc4b0';
      g.fillRect(x - 140, B - 30, 280, 10);
      for (let i = 0; i < 40; i++)
        dot(g, x + rr(-130, 130), B - 33, rr(2, 4), pick(['#c9302e', '#e88a1e', '#f2c12e', '#e8e2d2']));
    });
    layer(
      'front',
      0.02,
      (g) => {
        seed = 70;
        paving(g, B, '#a8674c', '#7f4a3a', C);
        for (const d of [-1, 1]) lionS(g, C + d * 268, B + 20, -d, 1.5);
      },
      { ground: 1 },
    );
  },
  lights: (C) => [
    [C, 560, 330, 1, 1.1],
    [C, 740, 260, 1, 0.6],
    [C - 420, 690, 300, 0.8, 0.8],
    [C + 420, 690, 300, 0.8, 0.8],
    [C, 826, 620, 0.6, 0.26],
  ],
  lc: '#ffb870',
  life(t, C) {
    if (L.night > 0.15) {
      X.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 34; i++) {
        const x = C - 150 + i * 9.1,
          f = 0.7 + 0.3 * sin(t * 8 + i * 2.3);
        dot(X, x, 756, 1.9, `rgba(255,214,120,${L.night * f})`);
        if (i % 2) glow(x, 755, 17, '255,150,50', 0.45 * L.night * f);
      }
      X.globalCompositeOperation = 'source-over';
    }
    smoke(t, C - 172, 752, 0.45, 0.5);
    smoke(t + 3, C + 172, 752, 0.45, 0.5);
    tint(
      (g) => {
        for (const [d, l] of [
          [-64, 0],
          [-22, 5],
          [30, 2],
          [74, 7],
        ])
          std(g, C + d, 816 + abs(d) * 0.08, pilgrims[l], 1.22);
      },
      C - 110,
      720,
      230,
      106,
    );
    pigeons(t, C + 330, 860, 130, 34, 41);
  },
  lanes: [
    [822, 1.1, 13, 1, 14, 1],
    [866, 1.5, 8, -1, 20, 5],
  ],
});
/* Changu Narayan */
PL.changu = HER({
  ne: 'चाँगुनारायण',
  at: 'भक्तपुर',
  lat: 27.7164,
  lng: 85.4279,
  vc: 80,
  looks: pilgrims,
  build(C) {
    hillsL(140, -20);
    const B = 780;
    layer('back', 0.12, (g) => {
      seed = 71;
      g.fillStyle = '#8f5742';
      g.fillRect(0, B - 60, VW, 68);
      treeLine(g, B - 70, 190, GREEN, -10, VW + 10, 0.9);
      for (const [a, b] of [
        [-30, VW * 0.24],
        [VW * 0.76, VW + 30],
      ])
        for (let x = a; x < b;) {
          const w = rr(120, 170);
          newari(g, x, B - 30, w, 2, { fh: 52 });
          x += w - 1;
        }
    });
    layer('main', 0.03, (g) => {
      seed = 73;
      this.top = pag(g, C, B, {
        pw: [
          [238, 24],
          [206, 24],
        ],
        core: 110,
        ch: 96,
        roofs: [
          [238, 92],
          [150, 98],
        ],
        gold: 1,
        gap: 52,
        gj: 28,
        sw: 34,
      });
      for (const d of [-1, 1]) {
        guardian(g, C + d * 150, B - 46, -d, 'griffin', 1.5);
        guardian(g, C + d * 186, B, -d, 'lion', 1.3);
      }
      pillar(g, C - 300, B + 4, 150, 'gajur');
      pillar(g, C + 300, B + 4, 150, 'gajur');
      g.fillStyle = '#8a8074';
      g.beginPath();
      g.roundRect(C + 338, B - 74, 46, 78, 18);
      g.fill();
      for (let i = 0; i < 8; i++)
        line(
          g,
          [
            [C + 345, B - 60 + i * 8],
            [C + 377, B - 60 + i * 8],
          ],
          1.1,
          '#4a433c',
        );
      pag(g, VW * 0.235, B, {
        pw: [[62, 16]],
        core: 28,
        ch: 36,
        roofs: [
          [60, 28],
          [38, 30],
        ],
        gj: 11,
        st: 0,
      });
      chaitya(g, VW * 0.71, B, 1.2);
    });
    layer(
      'front',
      0.02,
      (g) => {
        seed = 75;
        paving(g, B, '#a8674c', '#7f4a3a', C);
      },
      { ground: 1 },
    );
  },
  lights: (C) => [
    [C, 640, 360, 1, 0.9],
    [C, 440, 250, 1, 1],
    [VW * 0.12, 690, 280, 0.8, 0.8],
    [VW * 0.88, 690, 280, 0.8, 0.8],
    [C, 816, 600, 0.6, 0.26],
  ],
  life(t, C) {
    pigeons(t, C - 250, 848, 150, 30, 45);
    if (L.fog > 0.1 || L.c > 0.4) mist(HZ, 90, 0.4, 3, t);
  },
  lanes: [
    [798, 0.96, 12, 1, 12, 1],
    [826, 1.18, 9, -1, 15, 5],
  ],
});
/* Lumbini */
PL.lumbini = HER({
  ne: 'लुम्बिनी',
  at: 'मायादेवी मन्दिर · रुपन्देही',
  lat: 27.4696,
  lng: 83.2758,
  vc: 355,
  mist: 1,
  hz: 630,
  looks: [
    ['monk', '#d9762e', '#d9762e'],
    ['monk', '#7d1f2b', '#c98a2c'],
    ['monk', '#8a8a86', '#a5a59e'],
    ['monk', '#f2efe6', '#f2efe6'],
    ...pilgrims.slice(0, 7),
  ],
  build(C) {
    const B = 700;
    this.WL = 742;
    layer('back', 0.3, (g) => {
      seed = 81;
      g.fillStyle = '#7a9a52';
      g.fillRect(0, B - 60, VW, 70);
      treeLine(g, B - 50, 130, GREEN, -10, VW + 10, 1.1);
      g.save();
      g.globalAlpha = 0.8;
      stupaW(g, VW * 0.86, B - 52, 0.62);
      g.restore();
    });
    layer('main', 0.04, (g) => {
      seed = 83;
      g.fillStyle = '#86a856';
      g.fillRect(0, B - 14, VW, 60);
      for (let i = 0; i < 2600; i++) {
        const x = rr(0, VW),
          y = B - 12 + rnd() * 52;
        line(
          g,
          [
            [x, y],
            [x + rr(-1, 1), y - rr(2, 5)],
          ],
          1,
          pick(['#7a9a4a', '#5f8238', '#a3bc62']),
        );
      }
      g.fillStyle = '#d8c4a4';
      g.fillRect(C - 330, B - 8, 660, 18);
      const w = 170;
      g.fillStyle = '#f6f3ea';
      g.fillRect(C - w, B - 128, w * 2, 122);
      g.fillStyle = '#fffdf6';
      g.fillRect(C - w - 9, B - 134, w * 2 + 18, 10);
      g.fillRect(C - w - 5, B - 70, w * 2 + 10, 6);
      for (let i = 0; i < 9; i++) {
        const x = C - w + 20 + i * 37.5;
        g.fillStyle = '#8a8f94';
        g.fillRect(x - 9, B - 116, 18, 34);
        win(g, x - 9, B - 116, 18, 34, '#ffe8b8');
      }
      g.fillStyle = '#4a3a30';
      g.fillRect(C - 17, B - 60, 34, 54);
      win(g, C - 16, B - 58, 32, 50, '#ffd89a');
      g.fillStyle = '#f6f3ea';
      g.fillRect(C - 74, B - 172, 148, 40);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = '#8a8f94';
        g.fillRect(C - 60 + i * 27, B - 164, 13, 20);
      }
      g.fillStyle = '#fffdf6';
      g.fillRect(C - 80, B - 178, 160, 8);
      g.beginPath();
      g.arc(C, B - 176, 40, PI, 0);
      g.fill();
      g.fillStyle = '#e9bd4a';
      g.fillRect(C - 15, B - 242, 30, 28);
      for (const d of [-1, 1]) ell(g, C + d * 7, B - 229, 4, 2.2, '#1f3c78');
      for (let i = 0; i < 9; i++) {
        g.fillStyle = i % 2 ? '#c9973a' : '#ecc860';
        g.fillRect(C - 15 + i * 1.4, B - 248 - i * 5, 30 - i * 2.8, 5);
      }
      gajur(g, C, B - 290, 11);
      // Ashoka pillar inside its railing
      const px = C - 262;
      const q = g.createLinearGradient(px - 9, 0, px + 9, 0);
      q.addColorStop(0, '#a08a72');
      q.addColorStop(0.4, '#dcc8ac');
      q.addColorStop(1, '#8f7a62');
      g.fillStyle = q;
      g.fillRect(px - 8, B - 176, 16, 176);
      for (const h of [60, 110])
        line(
          g,
          [
            [px - 9, B - h],
            [px + 9, B - h],
          ],
          3,
          '#4a4a4e',
        );
      for (let i = 0; i < 4; i++)
        line(
          g,
          [
            [px - 6, B - 40 + i * 6],
            [px + 6, B - 40 + i * 6],
          ],
          1,
          '#5a4a3c',
        );
      for (let i = -46; i < 48; i += 11)
        line(
          g,
          [
            [px + i, B + 2],
            [px + i, B - 26],
          ],
          2.4,
          '#6a7a6a',
        );
      line(
        g,
        [
          [px - 48, B - 26],
          [px + 48, B - 26],
        ],
        2.6,
        '#6a7a6a',
      );
      // sacred pipal
      bigTree(g, C + 330, B + 8, 330, ['#24401f', '#325428', '#466c34', '#5d8642', '#7da25a']);
      g.fillStyle = '#c9302e';
      g.fillRect(C + 313, B - 34, 34, 8);
      for (let i = 0; i < 16; i++) {
        g.fillStyle = '#b5a48c';
        g.fillRect(C - 330 + i * 14 - 120, B + 4 + (i % 3) * 4, 12, 7);
      }
      for (let i = 0; i < 5; i++) {
        g.fillStyle = i % 2 ? '#c98f6a' : '#b57a56';
        g.fillRect(C - 380 - i * 16, B + 8 + i * 7, 760 + i * 32, 7.6);
      }
    });
    layer('front', 0.02, (g) => {
      seed = 85;
      const y = 846;
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? '#c98f6a' : '#b57a56';
        g.fillRect(0, y + i * 10, VW, 10.4);
        g.fillStyle = 'rgba(60,30,20,.25)';
        g.fillRect(0, y + i * 10 + 8.6, VW, 1.8);
      }
    });
  },
  lit: ['back', 'main'],
  lights: (C) => [
    [C, 610, 280, 1, 0.9],
    [C, 470, 130, 1],
    [C - 262, 620, 150, 0.9, 1.1],
    [C + 330, 560, 230, 0.8],
    [VW * 0.86, 600, 140, 0.9],
    [C, 712, 600, 0.5, 0.2],
  ],
  water(t) {
    water(t, this.WL, [20, 50, 44], [80, 116, 100], 0.55, 0.35);
    const c = litc([232, 140, 176]),
      g = litc([70, 130, 70]);
    for (let i = 0; i < 40; i++) {
      const x = (i * 173.7) % VW,
        y = 752 + ((i * 0.618) % 1) * 80,
        s = 0.5 + (y - 752) / 110;
      X.fillStyle = css(g);
      X.beginPath();
      X.ellipse(x, y, 12 * s, 3.6 * s, 0, 0, TAU);
      X.fill();
      if (i % 4 === 0 && L.mth >= 4 && L.mth <= 9) {
        X.fillStyle = css(c);
        X.beginPath();
        X.ellipse(x, y - 5 * s, 5 * s, 4.4 * s, 0, 0, TAU);
        X.fill();
      }
    }
  },
  life(t, C) {
    flags(t, C + 330, 450, C + 60, 690, 30, 30, 13, 1);
    flags(t, C + 330, 450, VW * 1.01, 560, 30, 24, 13, 3);
    flags(t, C + 300, 520, C + 120, 700, 20, 20, 12, 2);
    tint(
      (g) => {
        for (let i = 0; i < 7; i++)
          sitter(
            g,
            C + 262 + i * 22,
            714 + (i % 2) * 6,
            0.86,
            i % 2 ? 1 : -1,
            ['#d9762e', '#7d1f2b', '#f2efe6', '#8a8a86'][i % 4],
          );
      },
      C + 230,
      680,
      190,
      46,
    );
    if (L.night > 0.2) {
      X.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 80; i++) {
        const x = C - 380 + i * 9.6,
          f = 0.7 + 0.3 * sin(t * 6 + i * 2);
        dot(X, x, 706 + (i % 4) * 7, 1.6, `rgba(255,214,130,${L.night * f})`);
        if (i % 3 === 0) glow(x, 706 + (i % 4) * 7, 14, '255,160,60', 0.36 * L.night * f);
      }
      X.globalCompositeOperation = 'source-over';
    }
  },
  lanes: [
    [716, 0.74, 14, 1, 8, 1],
    [728, 0.8, 10, -1, 9, 4],
    [884, 1.5, 6, 1, 16, 7],
  ],
  op: 5,
  cl: 20,
});
function stupaW(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  for (const [w, h, b] of [
    [150, 22, 0],
    [120, 20, 22],
  ]) {
    g.fillStyle = '#e9e6dc';
    g.fillRect(-w, -b - h, w * 2, h);
    g.fillStyle = '#fff';
    g.fillRect(-w - 4, -b - h - 3, w * 2 + 8, 5);
  }
  dome(g, 0, -42, 92, 120, '#f6f4ec');
  g.fillStyle = '#e6b740';
  g.fillRect(-10, -176, 20, 18);
  gajur(g, 0, -172, 24);
  g.restore();
}
/* Muktinath */
{
  const q = G_(28.8167, 83.8717);
  PL.muktinath = HER({
    ne: 'मुक्तिनाथ',
    at: 'मुस्ताङ · ३७१० मि.',
    lat: 28.8167,
    lng: 83.8717,
    vc: 232,
    fov: 66,
    hz: 560,
    mist: 0,
    looks: pilgrims.concat([['pack', '#c9632c', '#3a5f7a']]),
    build(C) {
      terrain('m', {
        eye: 3.8,
        zn: 3,
        zf: 50,
        haze: 130,
        step: 1.006,
        rough: 0.12,
        rib: 0.8,
        block: 0.9,
        jag: 0.3,
        base: (x, z) => 3.1 + fbm(x * 0.6, z * 0.6, 4) * 0.5 + ss(6, 16, z) * 0.3,
        segs: [
          q.s([28.6975, 83.4875], 8.167, [28.735, 83.52], 6.7, 1.1, 0.3),
          q.s([28.735, 83.52], 6.7, [28.745, 83.555], 6.92, 1, 0.2),
          q.s([28.745, 83.555], 6.9, [28.76, 83.62], 5.4, 0.9, 0.3),
          q.s([28.6975, 83.4875], 8.1, [28.67, 83.42], 6.6, 1, 0.3),
          q.s([28.686, 83.745], 7.061, [28.655, 83.76], 6.9, 1.1, 0.2),
          q.s([28.686, 83.745], 7.0, [28.72, 83.72], 4.6, 0.9, 0.3),
          q.s([28.8, 83.75], 4.4, [28.77, 83.8], 4.0, 0.5, 0.8),
        ],
        mat: snowMat({ sl: 5.0, tl: 3.0, rock: [172, 138, 106], dry: 1 }),
      });
      const B = 768;
      layer('main', 0.04, (g) => {
        seed = 91;
        bankOf(g, (x) => B - 34 + sin(x * 0.005) * 10, '#b59a72', '#8a7050', 2600, [
          '#c4a67e',
          '#a98a68',
          '#8f7458',
          '#d2b48c',
        ]);
        for (let i = 0; i < 13; i++) {
          const x = VW * (0.02 + i * 0.021);
          line(
            g,
            [
              [x, B - 20],
              [x + rr(-5, 5), B - 200 - rr(0, 60)],
            ],
            4,
            '#b5ab98',
          );
          for (let j = 0; j < 16; j++)
            line(
              g,
              [
                [x, B - 70 - j * 10],
                [x + rr(-15, 15), B - 104 - j * 10],
              ],
              1.3,
              L.mth >= 4 && L.mth <= 9 ? pick(['#7a9a4a', '#9ab45e']) : '#a89a84',
            );
        }
        // wall of 108 cow-mouth spouts
        bricks(g, C - 440, B - 96, 880, 96, '#cfc6b6', 6);
        g.fillStyle = '#b9ae9c';
        g.fillRect(C - 448, B - 103, 896, 9);
        for (let i = 0; i < 36; i++) {
          const x = C - 428 + i * 24.4;
          if (abs(x - C) < 118) continue;
          ell(g, x, B - 66, 6.4, 5, '#c9973a');
          poly(
            g,
            [
              [x - 3, B - 63],
              [x + 3, B - 63],
              [x + 2, B - 56],
              [x - 2, B - 56],
            ],
            '#a8782a',
          );
        }
        this.top = pag(g, C, B, {
          pw: [[128, 18]],
          core: 62,
          ch: 66,
          bc: '#efe6d6',
          roofs: [
            [126, 46],
            [86, 42],
            [52, 46],
          ],
          gold: 1,
          gj: 18,
        });
        for (const d of [-1, 1]) {
          line(
            g,
            [
              [C + d * 104, B - 18],
              [C + d * 104, B - 112],
            ],
            3,
            '#c9973a',
          );
          ell(g, C + d * 92, B - 84, 8, 11, '#d9a53a');
          line(
            g,
            [
              [C + d * 104, B - 108],
              [C + d * 80, B - 108],
            ],
            3,
            '#c9973a',
          );
        }
        g.fillStyle = '#8a2c24';
        g.fillRect(VW * 0.86 - 66, B - 96, 132, 96);
        g.fillStyle = '#e9dfca';
        g.fillRect(VW * 0.86 - 66, B - 60, 132, 60);
        for (let i = 0; i < 4; i++) {
          g.fillStyle = '#1f1512';
          g.fillRect(VW * 0.86 - 50 + i * 30, B - 48, 14, 24);
          win(g, VW * 0.86 - 50 + i * 30, B - 48, 14, 24);
        }
        poly(
          g,
          [
            [VW * 0.86 - 78, B - 94],
            [VW * 0.86 + 78, B - 94],
            [VW * 0.86 + 46, B - 116],
            [VW * 0.86 - 46, B - 116],
          ],
          '#d9a53a',
        );
        chorten(g, VW * 0.765, B + 4, 1.4);
      });
      layer(
        'front',
        0.02,
        (g) => {
          seed = 93;
          paving(g, B, '#b5a48e', '#85745f', C);
          for (const d of [-1, 1]) {
            g.fillStyle = '#8a8074';
            g.fillRect(C + d * 230 - 86, B + 14, 172, 26);
            g.fillStyle = '#4f8a94';
            g.fillRect(C + d * 230 - 80, B + 18, 160, 18);
          }
        },
        { ground: 1 },
      );
    },
    lit: ['main', 'front'],
    lights: (C) => [
      [C, 640, 250, 1, 1],
      [C, 730, 520, 0.9, 0.4],
      [VW * 0.86, 710, 190, 0.9],
    ],
    life(t, C) {
      for (let i = 0; i < 36; i++) {
        const x = C - 428 + i * 24.4;
        if (abs(x - C) < 118) continue;
        X.strokeStyle = css(litc([222, 238, 246], 1.05), 0.8);
        X.lineWidth = 2.2;
        X.beginPath();
        X.moveTo(x, 713);
        X.quadraticCurveTo(x + sin(t * 9 + i) * 0.8, 738, x + sin(t * 7 + i) * 1.4, 768);
        X.stroke();
      }
      const [x, y] = this.top;
      flags(t, x, y + 20, C - 430, 664, 30, 34, 13, 1);
      flags(t, x, y + 20, C + 430, 664, 30, 34, 13, 3);
      flags(t, VW * 0.765, 646, VW * 1.01, 600, 16, 18, 13, 2);
      redflag(t, x + 3, y + 8, 0.8);
      tint(
        (g) => {
          std(g, C - 330, 790, ['dhoti', '#c98a5a', '#fff'], 1);
          std(g, C - 240, 792, ['sari', '#e0b43c', '#c9302e'], 1);
          std(g, C + 300, 790, ['monk', '#e8842e', '#e8842e'], 1);
        },
        C - 370,
        710,
        710,
        90,
      );
    },
    lanes: [
      [800, 1.0, 14, 1, 12, 1],
      [838, 1.26, 9, -1, 16, 5],
    ],
    op: 5,
    cl: 19,
  });
}
/* Swargadwari and Manakamana and Gorkha on their hilltops */
const farHim = (o) =>
  terrain(
    'm',
    Object.assign(
      {
        zn: 9,
        zf: 75,
        haze: 110,
        step: 1.006,
        rough: 0.17,
        rib: 0.55,
        block: 0.5,
        jag: 0.9,
        vex: 1.5,
        base: (x, z) => 0.7 + min(2.4, (z - 9) * 0.05) + fbm(x * 0.35, z * 0.35, 4) * 0.9,
      },
      o,
    ),
  );
{
  const q = G_(27.98, 82.86);
  PL.swargadwari = HER({
    ne: 'स्वर्गद्वारी',
    at: 'प्युठान · २१२१ मि.',
    lat: 28.12,
    lng: 82.66,
    vc: 350,
    fov: 74,
    hz: 600,
    mist: 0.6,
    looks: pilgrims.concat([['monk', '#e0a02e', '#c9562e']]),
    build(C) {
      farHim({
        eye: 2.15,
        zn: 3,
        base: (x, z) => 1.2 + min(1.6, z * 0.04) + fbm(x * 0.4, z * 0.4, 4) * 0.8,
        segs: [
          [-22, 72, 6.9, -8, 68, 7.1, 0.9, 0.2],
          [-8, 68, 7.1, 6, 70, 6.6, 0.9, 0.2],
          [6, 70, 6.6, 26, 64, 7.4, 0.9, 0.2],
          [26, 64, 7.4, 40, 60, 6.9, 0.9, 0.2],
        ],
        mat: snowMat({ sl: 4.4, tl: 3.6, ter: 1 }),
      });
      const B = 772;
      layer('main', 0.04, (g) => {
        seed = 101;
        bankOf(g, (x) => B - 30 + sin(x * 0.005 + 1) * 12, '#7a8a48', '#5a6a34', 2400, MEAD);
        for (const x of [0.04, 0.1, 0.92, 0.97]) bigTree(g, VW * x, B - 6, 250, GREEN);
        const long = (x, y, w, h, fl) => {
          g.fillStyle = '#f6efe0';
          g.fillRect(x - w / 2, y - h, w, h);
          g.fillStyle = '#d9682e';
          g.fillRect(x - w / 2, y - 12, w, 12);
          const n = floor(w / 36);
          for (let f = 0; f < fl; f++)
            for (let i = 0; i < n; i++) {
              const a = x - w / 2 + ((i + 0.5) * w) / n;
              g.fillStyle = '#d9682e';
              cusp(g, a, y - 14 - (f * h) / fl, 12, (h / fl) * 0.66);
              g.fillStyle = '#3a2620';
              cusp(g, a, y - 14 - (f * h) / fl, 9, (h / fl) * 0.58);
              win(g, a - 7, y - 14 - (f * h) / fl - (h / fl) * 0.4, 14, (h / fl) * 0.38);
            }
          poly(
            g,
            [
              [x - w / 2 - 14, y - h + 2],
              [x + w / 2 + 14, y - h + 2],
              [x + w / 2 - 12, y - h - 26],
              [x - w / 2 + 12, y - h - 26],
            ],
            '#b5402a',
          );
        };
        long(C - 330, B, 330, 112, 2);
        long(C + 330, B, 330, 112, 2);
        shikhara(g, C, B + 2, 1.02, '#fbf3df', '#e07a2e');
        for (let i = 0; i < 8; i++) {
          g.fillStyle = i % 2 ? '#d9ccb4' : '#c4b59a';
          g.fillRect(C - 120 - i * 8, B + i * 7, 240 + i * 16, 7.4);
        }
        // the undying havan fire has its own pavilion
        const x = VW * 0.8;
        for (const d of [-46, 46]) {
          g.fillStyle = '#f0e6d0';
          g.fillRect(x + d - 5, B - 80, 10, 82);
        }
        poly(
          g,
          [
            [x - 68, B - 78],
            [x + 68, B - 78],
            [x + 26, B - 112],
            [x - 26, B - 112],
          ],
          '#d9682e',
        );
        gajur(g, x, B - 110, 11);
        g.fillStyle = '#a5522e';
        g.fillRect(x - 24, B - 14, 48, 16);
        g.fillStyle = '#7a3a20';
        g.fillRect(x - 18, B - 20, 36, 8);
        this.fp = [x, B - 20];
      });
      layer(
        'front',
        0.02,
        (g) => {
          seed = 103;
          paving(g, B + 44, '#c4b59a', '#8f7f66', C);
        },
        { ground: 1 },
      );
    },
    lit: ['main', 'front'],
    lights: (C) => [
      [C, 620, 300, 1, 1],
      [C - 330, 720, 250, 0.9, 0.8],
      [C + 330, 720, 250, 0.9, 0.8],
      [C, 830, 560, 0.5, 0.26],
    ],
    life(t, C) {
      const [x, y] = this.fp;
      X.save();
      X.translate(x, y);
      X.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 10; i++) {
        const u = (t * 1.2 + i / 10) % 1,
          a = sin(t * 5 + i * 2.4) * 5 * (1 - u) + (i - 4.5) * 2.2 * (1 - u),
          r = 10 * (1 - u) + 1.2,
          b = -u * 40,
          q = X.createRadialGradient(a, b, 0, a, b, r);
        q.addColorStop(0, `rgba(255,${(190 - u * 100) | 0},${(90 - u * 70) | 0},${0.8 * (1 - u)})`);
        q.addColorStop(1, 'rgba(255,70,0,0)');
        X.fillStyle = q;
        X.beginPath();
        X.ellipse(a, b, r * 0.8, r * 1.5, 0, 0, TAU);
        X.fill();
      }
      X.restore();
      X.globalCompositeOperation = 'lighter';
      glow(x, y - 12, 150, '255,130,44', 0.16 + 0.45 * L.night);
      X.globalCompositeOperation = 'source-over';
      smoke(t, x, y - 60, 0.7, 0.7);
      for (const d of [0, -76, 76]) redflag(t, C + 5 + d, d ? 512 : 388, 1.2, [224, 96, 28]);
      tint(
        (g) => {
          for (const d of [-1, 1]) sitter(g, x + d * 66, 774, 1.1, -d, '#e8a02e', '#9a6a4a');
        },
        x - 100,
        730,
        200,
        50,
      );
      tint(
        (g) => {
          for (const [a, c] of [
            [0.17, '#e9e0d0'],
            [0.215, '#8a5a3a'],
            [0.25, '#d9d0bc'],
          ]) {
            const X0 = VW * a;
            g.save();
            g.translate(X0, 838);
            g.scale(1.05, 1.05);
            g.fillStyle = c;
            for (const p of [-18, -12, 12, 18]) g.fillRect(p - 2, -18, 4, 18);
            g.beginPath();
            g.ellipse(0, -26, 25, 11, 0, 0, TAU);
            g.fill();
            g.beginPath();
            g.ellipse(29, -33, 9, 6.4, 0.3, 0, TAU);
            g.fill();
            line(
              g,
              [
                [27, -39],
                [24, -46],
                [30, -50],
              ],
              2.2,
              '#4a3a2c',
            );
            line(
              g,
              [
                [-25, -28],
                [-31, -14],
              ],
              2.4,
              c,
            );
            g.restore();
          }
        },
        VW * 0.14,
        776,
        VW * 0.15,
        68,
      );
    },
    lanes: [
      [806, 1.0, 13, 1, 12, 1],
      [846, 1.3, 8, -1, 16, 5],
    ],
    op: 4.6,
    cl: 20,
  });
}
{
  const q = G_(27.9046, 84.5842);
  PL.manakamana = HER({
    ne: 'मनकामना',
    at: 'गोरखा · १३०२ मि.',
    lat: 27.9046,
    lng: 84.5842,
    vc: 352,
    fov: 82,
    hz: 610,
    mist: 0.6,
    looks: pilgrims,
    build(C) {
      farHim({
        eye: 1.4,
        zn: 4,
        segs: [
          q.s([28.5497, 84.5597], 8.163, [28.558, 84.572], 7.9, 1.2, 0.3),
          q.s([28.558, 84.572], 7.9, [28.6, 84.6], 6.6, 1, 0.2),
          q.s([28.5497, 84.5597], 8.1, [28.5, 84.568], 7.6, 1.1, 0.3),
          q.s([28.5, 84.568], 7.6, [28.46, 84.52], 5.2, 0.9, 0.2),
          q.s([28.41, 84.64], 7.6, [28.4355, 84.6433], 7.893, 1, 0.2),
          q.s([28.41, 84.64], 7.5, [28.38, 84.7], 5.6, 0.9, 0.2),
          q.s([28.5358, 84.122], 7.937, [28.4847, 84.1847], 6.983, 0.9, 0.2),
          q.s([28.4847, 84.1847], 6.9, [28.45, 84.28], 5.0, 0.9, 0.2),
          q.s([28.395, 85.12], 7.42, [28.36, 85.05], 6.2, 0.9, 0.2),
        ],
        mat: snowMat({ sl: 4.4, tl: 3.7, ter: 1 }),
      });
      const B = 776;
      layer('back', 0.1, (g) => {
        seed = 111;
        g.fillStyle = '#6f8a48';
        g.fillRect(0, B - 60, VW, 66);
        for (const [a, b] of [
          [-20, VW * 0.3],
          [VW * 0.7, VW + 20],
        ])
          for (let x = a; x < b;) {
            const w = rr(76, 116);
            house(g, x, B - 22, w, pick([2, 3, 3]), 40);
            x += w - 1;
          }
        line(
          g,
          [
            [VW * 0.7, 424],
            [VW * 1.05, 250],
          ],
          1.6,
          '#3a3f44',
        );
        line(
          g,
          [
            [VW * 0.7, 440],
            [VW * 1.05, 268],
          ],
          1.6,
          '#3a3f44',
        );
        g.fillStyle = '#c9ccd0';
        g.fillRect(VW * 0.7 - 26, 420, 52, B - 440);
        g.fillStyle = '#d9482e';
        g.fillRect(VW * 0.7 - 34, 408, 68, 20);
      });
      layer('main', 0.03, (g) => {
        seed = 113;
        this.top = pag(g, C, B, {
          pw: [
            [176, 22],
            [146, 20],
          ],
          core: 72,
          ch: 74,
          roofs: [
            [166, 70],
            [106, 74],
          ],
          gold: 1,
          gap: 42,
          gj: 23,
          sw: 30,
        });
        for (const d of [-1, 1]) {
          lionS(g, C + d * 112, B, -d, 1.1);
          g.fillStyle = '#8a5a3a';
          g.fillRect(C + d * 250 - 34, B - 60, 6, 60);
          g.fillRect(C + d * 250 + 28, B - 60, 6, 60);
          line(
            g,
            [
              [C + d * 250 - 34, B - 58],
              [C + d * 250 + 34, B - 58],
            ],
            5,
            '#8a5a3a',
          );
          for (let i = 0; i < 5; i++) ell(g, C + d * 250 - 24 + i * 12, B - 44, 5, 8, '#d9a53a');
        }
      });
      layer(
        'front',
        0.02,
        (g) => {
          seed = 115;
          paving(g, B, '#a87a5c', '#7f5a44', C);
          for (const u of [0.14, 0.24, 0.8, 0.9]) stall(g, VW * u, B + 34, 0.95);
        },
        { ground: 1 },
      );
    },
    lights: (C) => [
      [C, 640, 300, 1, 0.95],
      [C, 480, 200, 1],
      [VW * 0.14, 710, 300, 0.85, 0.7],
      [VW * 0.86, 710, 300, 0.85, 0.7],
      [C, 812, 620, 0.6, 0.26],
    ],
    mid(t) {
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.01 + i / 6) % 1,
          dn = i % 2,
          x = lerp(VW * 0.7, VW * 1.05, u),
          y = lerp(424 + dn * 16, 250 + dn * 18, u),
          s = lerp(1, 1.35, u);
        tint(
          (g) => {
            line(
              g,
              [
                [x, y],
                [x, y + 12 * s],
              ],
              2,
              '#4a4f55',
            );
            g.fillStyle = ['#d9302e', '#2f6fae', '#e8b52e'][i % 3];
            g.beginPath();
            g.roundRect(x - 13 * s, y + 12 * s, 26 * s, 25 * s, 5 * s);
            g.fill();
            g.fillStyle = '#cfe2ea';
            g.fillRect(x - 10 * s, y + 16 * s, 20 * s, 10 * s);
          },
          x - 24 * s,
          y - 4,
          48 * s,
          48 * s,
        );
      }
    },
    life(t, C) {
      const [x, y] = this.top;
      redflag(t, x + 3, y + 6, 1);
      pigeons(t, C - 210, 842, 170, 44, 40);
      tint(
        (g) => {
          for (const [u, c] of [
            [-0.2, '#6a5a4a'],
            [0.23, '#e9e4d8'],
          ]) {
            const X0 = C + u * VW;
            g.save();
            g.translate(X0, 826);
            g.fillStyle = c;
            for (const p of [-10, -6, 7, 11]) g.fillRect(p - 1.4, -10, 2.8, 10);
            g.beginPath();
            g.ellipse(0, -15, 14, 7, 0, 0, TAU);
            g.fill();
            g.beginPath();
            g.ellipse(15, -22, 5.4, 4.4, 0.3, 0, TAU);
            g.fill();
            line(
              g,
              [
                [14, -26],
                [10, -32],
              ],
              1.8,
              '#3a3028',
            );
            g.restore();
          }
        },
        C - VW * 0.25,
        784,
        VW * 0.52,
        48,
      );
    },
    lanes: [
      [794, 0.92, 18, 1, 11, 1],
      [818, 1.08, 14, -1, 14, 5],
      [864, 1.44, 7, 1, 19, 8],
    ],
  });
  PL.gorkha = HER({
    ne: 'गोरखा दरबार',
    at: 'गोरखा · १००० मि.',
    lat: 28.005,
    lng: 84.632,
    vc: 350,
    fov: 78,
    hz: 600,
    mist: 0.7,
    looks: pilgrims,
    build(C) {
      const p = G_(28.005, 84.632);
      farHim({
        eye: 1.08,
        zn: 4,
        base: (x, z) => 0.45 + min(2.2, z * 0.045) + fbm(x * 0.35, z * 0.35, 4) * 0.8,
        segs: [
          p.s([28.5497, 84.5597], 8.163, [28.558, 84.572], 7.9, 1.2, 0.3),
          p.s([28.558, 84.572], 7.9, [28.6, 84.6], 6.6, 1, 0.2),
          p.s([28.5497, 84.5597], 8.1, [28.5, 84.568], 7.5, 1.1, 0.3),
          p.s([28.5, 84.568], 7.4, [28.45, 84.5], 5.0, 0.9, 0.2),
          p.s([28.41, 84.64], 7.6, [28.4355, 84.6433], 7.893, 1, 0.2),
          p.s([28.41, 84.64], 7.6, [28.37, 84.72], 5.4, 0.9, 0.2),
          p.s([28.395, 85.12], 7.42, [28.36, 85.0], 6.0, 0.9, 0.2),
          p.s([28.5358, 84.122], 7.937, [28.4847, 84.1847], 6.983, 0.9, 0.2),
        ],
        mat: snowMat({ sl: 4.4, tl: 3.7, ter: 1 }),
      });
      const B = 760;
      layer('main', 0.03, (g) => {
        seed = 121;
        g.fillStyle = '#4f6f38';
        g.beginPath();
        g.moveTo(-5, VH);
        g.lineTo(-5, B + 30);
        g.quadraticCurveTo(VW * 0.2, B - 30, VW * 0.32, B - 46);
        g.lineTo(VW * 0.86, B - 46);
        g.quadraticCurveTo(VW * 0.95, B - 10, VW + 5, B + 20);
        g.lineTo(VW + 5, VH);
        g.fill();
        for (let i = 0; i < 70; i++) {
          const x = rr(-10, VW + 10);
          if (x > VW * 0.3 && x < VW * 0.88 && rnd() < 0.75) continue;
          leafClump(g, x, B + rr(-20, 60), rr(26, 56), GREEN, 110, 5);
        }
        for (let i = 0; i < 900; i++)
          rock(
            g,
            rr(VW * 0.3, VW * 0.88),
            B - 46 + rnd() * 62,
            rr(4, 8),
            pick([
              [150, 140, 126],
              [126, 116, 104],
              [168, 156, 140],
            ]),
          );
        const y = B - 46;
        bricks(g, VW * 0.36, y - 150, VW * 0.3, 150, '#a5523a', 3.8);
        for (let r = 0; r < 2; r++)
          for (let i = 0; i < 8; i++) carved(g, VW * 0.372 + i * 57, y - 138 + r * 70, r ? 20 : 26, 42);
        carvedDoor(g, VW * 0.51, y, 1.05);
        struts(g, VW * 0.51, y - 152, VW * 0.15, VW * 0.166, 24, 18);
        tiles(
          g,
          [
            [VW * 0.335, y - 146],
            [VW * 0.685, y - 146],
            [VW * 0.655, y - 198],
            [VW * 0.365, y - 198],
          ],
          '#8a4a35',
        );
        for (let i = 0; i < 3; i++) gajur(g, VW * (0.44 + i * 0.07), y - 196, 12);
        this.top = pag(g, VW * 0.76, y, {
          pw: [[96, 18]],
          core: 50,
          ch: 62,
          roofs: [
            [106, 46],
            [72, 50],
          ],
          gold: 1,
          gj: 17,
        });
        pag(g, VW * 0.4, y - 196, {
          core: 28,
          ch: 26,
          roofs: [
            [52, 26],
            [32, 30],
          ],
          gj: 10,
          door: 0,
        });
        poly(
          g,
          [
            [VW * 0.485, y],
            [VW * 0.535, y],
            [VW * 0.6, VH],
            [VW * 0.42, VH],
          ],
          '#b9a88e',
        );
        for (let i = 0; i < 30; i++) {
          const u = (i / 30) ** 1.2,
            yy = lerp(y, VH, u);
          line(
            g,
            [
              [lerp(VW * 0.485, VW * 0.42, u), yy],
              [lerp(VW * 0.535, VW * 0.6, u), yy],
            ],
            1.4 + u * 2,
            'rgba(60,46,34,.4)',
          );
        }
      });
      layer('front', 0.02, (g) => {
        seed = 123;
        for (const d of [0.05, 0.95]) leafClump(g, VW * d, VH - 10, 150, GREEN, 700, 8);
      });
    },
    lit: ['main'],
    lights: (C) => [
      [VW * 0.51, 600, 330, 1, 0.9],
      [VW * 0.76, 600, 220, 1],
      [VW * 0.4, 460, 130, 0.8],
      [VW * 0.51, 800, 260, 0.7, 1],
    ],
    life(t, C) {
      const [x, y] = this.top;
      redflag(t, x + 3, y + 5, 0.9);
      redflag(t, VW * 0.51 + 4, 478, 1.3, [200, 30, 40]);
      const bz = busy(5.4, 18.6);
      for (let i = 0; i < 9 * bz; i++) {
        const u = (((i * 0.173 + t * 0.009 * (i % 2 ? 1 : -1)) % 1) + 1) % 1,
          yy = lerp(716, VH - 6, u),
          s = lerp(0.72, 1.5, u),
          f = FK[i % FK.length][floor(t * 3 + i) % 6].l;
        X.drawImage(f, VW * 0.51 + (i % 2 ? -1 : 1) * lerp(18, 66, u) - (FW * s) / 2, yy - FHH * s, FW * s, FHH * s);
      }
      crowd(t, [[716, 0.74, 9, 1, 8, 2, VW * 0.33, VW * 0.84]], bz);
      pigeons(t, VW * 0.6, 560, 150, 20, 57, 8, 0);
      if (DUR(L.hr, 6.5, 17.5) > 0.3)
        eagle(VW * (0.25 + 0.1 * sin(t * 0.06)), 260 + sin(t * 0.09) * 40, 1, cos(t * 0.06) > 0 ? 1 : -1, t);
    },
    op: 5.4,
    cl: 18.6,
  });
}
/* Bandipur, Panauti, Namobuddha, Tansen */
{
  const q = G_(27.9385, 84.4075);
  PL.bandipur = HER({
    ne: 'बन्दिपुर',
    at: 'तनहुँ · १०३० मि.',
    lat: 27.9385,
    lng: 84.4075,
    vc: 8,
    fov: 80,
    hz: 590,
    mist: 0.7,
    looks: pilgrims.concat([
      ['pack', '#c9632c', '#3a5f7a'],
      ['pack', '#2f6f8a', '#8a3a2e'],
    ]),
    build(C) {
      farHim({
        eye: 1.15,
        zn: 5,
        segs: [
          q.s([28.495, 83.9493], 6.993, [28.49, 83.96], 6.4, 1.6, 0.3),
          q.s([28.5358, 84.122], 7.937, [28.5378, 84.0828], 7.525, 1, 0.2),
          q.s([28.5358, 84.122], 7.93, [28.4847, 84.1847], 6.983, 0.95, 0.2),
          q.s([28.4847, 84.1847], 6.9, [28.45, 84.27], 5.2, 0.9, 0.2),
          q.s([28.5497, 84.5597], 8.163, [28.558, 84.572], 7.9, 1.2, 0.3),
          q.s([28.5497, 84.5597], 8.1, [28.5, 84.568], 7.5, 1.1, 0.2),
          q.s([28.5, 84.568], 7.4, [28.46, 84.48], 5, 0.9, 0.2),
          q.s([28.41, 84.64], 7.6, [28.4355, 84.6433], 7.893, 1, 0.2),
          q.s([28.41, 84.64], 7.6, [28.37, 84.72], 5.4, 0.9, 0.2),
        ],
        mat: snowMat({ sl: 4.4, tl: 3.7, ter: 1 }),
      });
      const B = 790;
      layer('main', 0.04, (g) => {
        seed = 131;
        g.fillStyle = '#6f665c';
        g.fillRect(0, B - 60, VW, VH);
        // the slate-paved bazaar: tall Newar houses in perspective to a small temple
        const side = (d) => {
          for (let i = 6; i >= 0; i--) {
            const u0 = i / 7,
              u1 = (i + 1) / 7,
              f = (u) => C + d * lerp(VW * 0.56, 96, u ** 0.62),
              yb = (u) => lerp(B + 60, B - 66, u ** 0.62),
              h = (u) => lerp(430, 120, u ** 0.62),
              x0 = f(u0),
              x1 = f(u1),
              c = pick(['#b5563a', '#a04a32', '#c4714e', '#e9dcc2', '#b5624a']);
            const w = abs(x0 - x1),
              P_ = (a, b) => [
                lerp(x0, x1, a),
                lerp(lerp(yb(u0), yb(u1), a), lerp(yb(u0) - h(u0), yb(u1) - h(u1), a), b),
              ];
            poly(g, [P_(0, 0), P_(1, 0), P_(1, 1), P_(0, 1)], c);
            poly(g, [P_(0, 0), P_(1, 0), P_(1, 1), P_(0, 1)], d > 0 ? 'rgba(30,14,10,.16)' : 'rgba(255,230,200,.05)');
            for (let r = 0; r < 3; r++) {
              const b0 = [0.03, 0.36, 0.68][r],
                b1 = [0.27, 0.6, 0.9][r];
              for (let k_ = 0; k_ < 3; k_++) {
                const a0 = 0.08 + k_ * 0.31,
                  a1 = a0 + 0.21;
                poly(
                  g,
                  [
                    P_(a0 - 0.02, b0 - 0.012),
                    P_(a1 + 0.02, b0 - 0.012),
                    P_(a1 + 0.02, b1 + 0.012),
                    P_(a0 - 0.02, b1 + 0.012),
                  ],
                  '#4b2e1c',
                );
                poly(g, [P_(a0, b0), P_(a1, b0), P_(a1, b1), P_(a0, b1)], '#1c110b');
                const p = P_(a0 + 0.02, b1 - 0.01),
                  q2 = P_(a1 - 0.02, b0 + 0.01);
                if (r)
                  for (let j = 1; j < 5; j++) line(g, [P_(a0 + j * 0.042, b0), P_(a0 + j * 0.042, b1)], 1, '#7a5233');
                win(g, min(p[0], q2[0]), p[1], abs(q2[0] - p[0]), q2[1] - p[1], '#ffc070');
              }
              line(g, [P_(0, b1 + 0.05), P_(1, b1 + 0.05)], 3.4 - i * 0.3, '#5a3a24');
            }
            poly(
              g,
              [
                P_(-0.02, 1.0),
                P_(1.02, 1.0),
                [P_(1, 1)[0] - d * w * 0.02, P_(1, 1)[1] - h(u1) * 0.13],
                [P_(0, 1)[0] + d * w * 0.02, P_(0, 1)[1] - h(u0) * 0.13],
              ],
              '#6f4436',
            );
            for (let j = 0; j < 9; j++) {
              const p = P_(j / 8, 0.98);
              line(g, [p, [p[0] - d * 8 * (1 - u0), p[1] + 14 * (1 - u0 * 0.6)]], 2, '#4b2e1c');
            }
            for (let j = 0; j < 4; j++) {
              const p = P_(0.14 + j * 0.24, 0.33);
              leafClump(g, p[0], p[1], 9 * (1 - u0 * 0.6), ['#3f6f34', '#5f9a48', '#7ab05a'], 22, 2.4);
              dot(g, p[0] + rr(-5, 5), p[1] - 3, 2.2, pick(['#e0383a', '#f2a02e', '#e86aa0']));
            }
          }
        };
        side(-1);
        side(1);
        this.top = pag(g, C, B - 62, {
          pw: [[56, 10]],
          core: 28,
          ch: 36,
          roofs: [
            [62, 28],
            [42, 30],
          ],
          gold: 1,
          gj: 12,
          st: 0,
        });
      });
      layer(
        'front',
        0.02,
        (g) => {
          seed = 133;
          const y0 = B - 64;
          poly(
            g,
            [
              [C - 92, y0],
              [C + 92, y0],
              [VW + 260, VH + 20],
              [-260, VH + 20],
            ],
            '#8f877c',
          );
          for (let i = 0; i < 24; i++) {
            const u = (i / 24) ** 1.7,
              y = lerp(y0, VH, u),
              w = lerp(92, VW * 0.66, u);
            line(
              g,
              [
                [C - w, y],
                [C + w, y],
              ],
              0.6 + u * 2,
              'rgba(40,34,30,.35)',
            );
            for (let j = -9; j < 10; j++) {
              const a = C + ((j + (i % 2) * 0.5) * w) / 9;
              line(
                g,
                [
                  [a, y],
                  [a + j * 2 * u, y + lerp(3, 26, u)],
                ],
                0.6 + u * 1.4,
                'rgba(40,34,30,.28)',
              );
            }
          }
          for (let i = 0; i < 900; i++) {
            const u = rnd() ** 1.4,
              y = lerp(y0, VH, u);
            ell(
              g,
              C + rr(-1, 1) * lerp(92, VW * 0.62, u),
              y,
              rr(4, 20) * (u + 0.2),
              rr(0.8, 3) * (u + 0.2),
              pick(['rgba(200,196,188,.14)', 'rgba(30,26,24,.12)', 'rgba(150,130,100,.12)']),
            );
          }
          for (const [a, b, s] of [
            [-0.33, 834, 1.2],
            [0.31, 846, 1.3],
            [-0.2, 784, 0.8],
            [0.19, 782, 0.78],
          ]) {
            const x = C + a * VW;
            g.fillStyle = '#6a4a30';
            g.fillRect(x - 26 * s, b - 22 * s, 52 * s, 4 * s);
            for (const d of [-22, 22]) g.fillRect(x + d * s - 2, b - 20 * s, 4, 20 * s);
            for (const d of [-1, 1])
              sitter(g, x + d * 38 * s, b, 0.95 * s, -d, pick(['#8a3f3a', '#3f6a7a', '#7a6a4a', '#c9862e']));
            for (let i = 0; i < 3; i++) ell(g, x - 10 * s + i * 10 * s, b - 25 * s, 3 * s, 2.4 * s, '#f0ece0');
          }
        },
        { ground: 1 },
      );
    },
    lit: ['main', 'front'],
    lights: (C) => [
      [C, 690, 190, 1, 1],
      [C - 380, 740, 360, 1, 0.8],
      [C + 380, 740, 360, 1, 0.8],
      [C, 820, 520, 0.8, 0.3],
    ],
    lc: '#ffc27a',
    life(t, C) {
      const bz = busy(5.4, 21.4);
      for (let i = 0; i < 17 * bz; i++) {
        const u = (((i * 0.173 + t * 0.007 * (i % 2 ? 1 : -1)) % 1) + 1) % 1,
          yy = lerp(742, VH + 20, u ** 1.2),
          s = lerp(0.52, 2, u ** 1.2),
          f = FK[(i * 5) % FK.length][floor(t * 3 + i) % 6].l;
        X.drawImage(
          f,
          C + (((i * 0.618) % 1) * 2 - 1) * lerp(58, VW * 0.3, u) - (FW * s) / 2,
          yy - FHH * s,
          FW * s,
          FHH * s,
        );
      }
      pigeons(t, C, 640, 110, 16, 63, 10, 0);
    },
  });
}
PL.panauti = HER({
  ne: 'पनौती',
  at: 'इन्द्रेश्वर · काभ्रे',
  lat: 27.5846,
  lng: 85.5148,
  vc: 30,
  hz: 650,
  looks: pilgrims,
  build(C) {
    hillsL(150, -10);
    this.WL = 752;
    const B = 700;
    layer('back', 0.12, (g) => {
      seed = 141;
      g.fillStyle = '#7a6a4a';
      g.fillRect(0, B - 60, VW, 70);
      treeLine(g, B - 50, 150, GREEN, -10, VW + 10, 0.9);
      brickRow(g, -30, VW * 0.17, B - 20);
      brickRow(g, VW * 0.83, VW + 30, B - 20);
    });
    layer('main', 0.04, (g) => {
      seed = 143;
      this.top = pag(g, C - 90, B, {
        pw: [
          [190, 18],
          [160, 16],
        ],
        core: 76,
        ch: 74,
        roofs: [
          [182, 70],
          [122, 60],
          [72, 66],
        ],
        gold: 1,
        gap: 34,
        gj: 22,
        sw: 26,
      });
      pag(g, C + 240, B, {
        pw: [[92, 16]],
        core: 42,
        ch: 48,
        roofs: [
          [90, 40],
          [58, 42],
        ],
        gj: 15,
      });
      for (const d of [-1, 1]) lionS(g, C - 90 + d * 112, B, -d, 1);
      newari(g, C - 470, B, 150, 2, { fh: 46, c: '#a5523a' });
      newari(g, C + 350, B, 140, 2, { fh: 46, c: '#b5624a' });
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? '#a88a70' : '#c0a286';
        g.fillRect(0, B + i * 8.8, VW, 9);
        g.fillStyle = 'rgba(50,34,26,.3)';
        g.fillRect(0, B + i * 8.8 + 7, VW, 1.8);
      }
      for (let i = 0; i < 9; i++) chaitya(g, VW * (0.04 + i * 0.115), B + 26, 0.62);
    });
    layer('front', 0.02, (g) => {
      seed = 145;
      const y = 842;
      for (let i = 0; i < 7; i++) {
        g.fillStyle = i % 2 ? '#a08872' : '#b59a80';
        g.fillRect(0, y + i * 9.4, VW, 9.6);
        g.fillStyle = 'rgba(50,34,26,.3)';
        g.fillRect(0, y + i * 9.4 + 7.6, VW, 1.8);
      }
    });
  },
  lit: ['back', 'main'],
  lights: (C) => [
    [C - 90, 590, 320, 1, 0.95],
    [C - 90, 420, 210, 1],
    [C + 240, 620, 200, 0.9],
    [C - 470, 650, 190, 0.8],
    [C + 430, 650, 190, 0.8],
    [C, 716, 620, 0.6, 0.2],
  ],
  water(t) {
    water(t, this.WL, [34, 52, 44], [96, 116, 100], 0.58, 0.7);
  },
  life(t, C) {
    pigeons(t, C + 60, 716, 170, 30, 47);
    tint(
      (g) => {
        for (const [u, c] of [
          [-0.3, '#c9302e'],
          [-0.26, '#e0a93c'],
          [0.33, '#2f6f8a'],
        ]) {
          sitter(g, C + u * VW, 752, 1, 1, c);
          ell(g, C + u * VW + 18, 752, 11, 4, '#d9d2c4');
        }
      },
      C - VW * 0.34,
      710,
      VW * 0.72,
      46,
    );
  },
  lanes: [
    [718, 0.84, 13, 1, 10, 1],
    [734, 0.92, 9, -1, 12, 5],
    [888, 1.5, 6, 1, 18, 7],
  ],
  gy: 740,
});
{
  const q = G_(27.5717, 85.58);
  PL.namobuddha = HER({
    ne: 'नमोबुद्ध',
    at: 'काभ्रे · १७५० मि.',
    lat: 27.5717,
    lng: 85.58,
    vc: 8,
    fov: 78,
    hz: 600,
    mist: 0.6,
    looks: [
      ['monk', '#7d1f2b', '#c98a2c'],
      ['monk', '#8a2431', '#8a2431'],
      ['monk', '#7d1f2b', '#7d1f2b'],
      ...pilgrims.slice(0, 6),
    ],
    build(C) {
      farHim({
        eye: 1.8,
        zn: 4,
        segs: [
          q.s([28.2564, 85.5169], 7.227, [28.27, 85.585], 6.66, 1, 0.2),
          q.s([28.2564, 85.5169], 7.2, [28.22, 85.44], 5.6, 0.95, 0.2),
          q.s([28.27, 85.585], 6.6, [28.16, 85.7], 6.4, 0.9, 0.2),
          q.s([28.16, 85.7], 6.4, [28.146, 85.78], 6.98, 0.95, 0.2),
          q.s([28.146, 85.78], 6.98, [28.1, 85.9], 6.1, 0.9, 0.2),
          q.s([27.96, 86.33], 7.18, [28.0, 86.1], 6.1, 0.9, 0.2),
        ],
        mat: snowMat({ sl: 4.4, tl: 3.7, ter: 1 }),
      });
      const B = 780;
      layer('main', 0.04, (g) => {
        seed = 151;
        bankOf(g, (x) => B - 24 + sin(x * 0.004 + 2) * 22 - ss(0.5, 1, x / VW) * 70, '#6f8a44', '#4f6a30', 2400, MEAD);
        for (const x of [0.03, 0.09, 0.3]) pine(g, VW * x, B - 10, 230, ['#24402f', '#2f5240', '#3f6650', '#517a5e']);
        const x = VW * 0.73,
          y = B - 66;
        for (const [w, h, o, c] of [
          [420, 86, 0, '#f2ead8'],
          [300, 66, 84, '#f2ead8'],
          [190, 54, 148, '#8a2c24'],
        ]) {
          g.fillStyle = c;
          g.fillRect(x - w / 2, y - o - h, w, h);
          g.fillStyle = '#8a2c24';
          g.fillRect(x - w / 2, y - o - h, w, 14);
          const n = floor(w / 34);
          for (let i = 0; i < n; i++) {
            const a = x - w / 2 + ((i + 0.5) * w) / n;
            g.fillStyle = '#d9a53a';
            g.fillRect(a - 12, y - o - h + 22, 24, 5);
            g.fillStyle = '#1f1512';
            g.fillRect(a - 9, y - o - h + 27, 18, 28);
            win(g, a - 8, y - o - h + 28, 16, 26);
          }
          poly(
            g,
            [
              [x - w / 2 - 20, y - o - h + 3],
              [x + w / 2 + 20, y - o - h + 3],
              [x + w / 2 - 16, y - o - h - 24],
              [x - w / 2 + 16, y - o - h - 24],
            ],
            o === 148 ? '#e6b83f' : '#d9a53a',
          );
        }
        gajur(g, x, y - 228, 20);
        for (const d of [-1, 1]) ell(g, x + d * 24, y - 232, 7, 8, '#e6b740');
        dot(g, x, y - 236, 10, '#f6da7c');
        g.save();
        g.translate(VW * 0.3, B + 6);
        g.scale(0.62, 0.62);
        g.fillStyle = '#d9d2c4';
        g.fillRect(-170, -26, 340, 26);
        g.fillStyle = '#ece6da';
        g.fillRect(-140, -48, 280, 22);
        dome(g, 0, -46, 118, 130, '#f4f0e6');
        g.fillStyle = '#ecc452';
        g.fillRect(-32, -208, 64, 48);
        for (const d of [-1, 1]) {
          ell(g, d * 14, -186, 10, 5, '#fff');
          dot(g, d * 14, -186, 4, '#1f3c78');
        }
        for (let i = 0; i < 10; i++) {
          g.fillStyle = i % 2 ? '#c9973a' : '#f0cb60';
          g.fillRect(-28 + i * 2, -216 - i * 9, 56 - i * 4, 9);
        }
        gajur(g, 0, -302, 22);
        g.restore();
        this.top = [VW * 0.3, B - 206];
      });
      layer(
        'front',
        0.02,
        (g) => {
          seed = 153;
          paving(g, B + 34, '#b5a68c', '#857660', C);
          for (let i = 0; i < 16; i++) {
            const x = VW * (0.02 + i * 0.036);
            g.fillStyle = '#6b3a26';
            g.fillRect(x - 12, B + 2, 24, 34);
            const q2 = g.createLinearGradient(x - 8, 0, x + 8, 0);
            q2.addColorStop(0, '#7d4d18');
            q2.addColorStop(0.5, '#f0c257');
            q2.addColorStop(1, '#8a561c');
            g.fillStyle = q2;
            g.fillRect(x - 8, B + 7, 16, 25);
          }
        },
        { ground: 1 },
      );
    },
    lit: ['main', 'front'],
    lights: (C) => [
      [VW * 0.73, 610, 330, 1, 0.85],
      [VW * 0.3, 690, 220, 1],
      [C, 820, 620, 0.5, 0.26],
    ],
    life(t, C) {
      const [x, y] = this.top;
      for (const [a, b] of [
        [-20, 540],
        [VW * 0.16, 700],
        [VW * 0.44, 700],
        [VW * 0.55, 560],
      ])
        flags(t, x, y + 20, a, b, 26, 26, 13, ((a | 0) % 5) + 5);
      flags(t, VW * 0.55, 560, VW * 0.95, 520, 34, 34, 13, 2);
      if (DUR(L.hr, 6.5, 17.5) > 0.3)
        eagle(VW * (0.5 + 0.2 * sin(t * 0.05)), 230 + sin(t * 0.08) * 50, 1, cos(t * 0.05) > 0 ? 1 : -1, t);
      pigeons(t, VW * 0.3, 846, 120, 20, 53);
    },
    lanes: [
      [826, 1.0, 13, -1, 11, 1],
      [860, 1.3, 8, 1, 15, 5],
    ],
    op: 4.6,
    cl: 19,
  });
}
{
  const q = G_(27.8673, 83.5467);
  PL.tansen = HER({
    ne: 'तानसेन र रानीमहल',
    at: 'पाल्पा · कालीगण्डकी',
    lat: 27.93,
    lng: 83.55,
    vc: 10,
    fov: 78,
    hz: 560,
    mist: 0.8,
    looks: pilgrims,
    build(C) {
      this.WL = 742;
      terrain('m', {
        eye: 0.55,
        zn: 1.0,
        zf: 12,
        haze: 22,
        step: 1.007,
        rough: 0.06,
        rib: 1.1,
        base: (x, z) => 0.42 + ss(1.2, 3.6, z + abs(x) * 0.3) * 0.25 + fbm(x * 1.2, z * 1.2, 4) * 0.16,
        fill: 744,
        segs: [
          [-4, 2.4, 1.55, -1.4, 3.8, 1.25, 0.62, 0],
          [-1.4, 3.8, 1.25, 0.4, 5.4, 1.35, 0.6, 0],
          [0.9, 3.2, 1.2, 3.6, 2.2, 1.7, 0.62, 0],
          [0.4, 5.4, 1.35, 3, 6, 1.8, 0.55, 0],
          [-5, 8, 2.2, 5, 9, 2.3, 0.5, 0],
        ],
        mat: snowMat({ sl: 9, tl: 6, ter: 1 }),
      });
      const B = 706;
      layer('main', 0.05, (g) => {
        seed = 161;
        for (let i = 0; i < 260; i++) {
          const x = C + rr(-460, 460),
            e = 1 - (abs(x - C) / 460) ** 2;
          if (e < 0) continue;
          rock(
            g,
            x,
            B + 36 - rnd() * 52 * e,
            rr(8, 26),
            pick([
              [150, 142, 130],
              [126, 118, 108],
              [170, 160, 146],
            ]),
          );
        }
        for (const d of [-1, 1]) {
          bigTree(g, C + d * 400, B + 10, 220, GREEN);
          palm(g, C + d * 300, B - 10, 190);
        }
        const w = 236,
          y = B - 28;
        const wl = (a, b, c) => {
          const q2 = g.createLinearGradient(0, y - b, 0, y - a);
          q2.addColorStop(0, '#fdfbf4');
          q2.addColorStop(1, '#d6cfc2');
          g.fillStyle = q2;
          g.fillRect(C - c, y - b, c * 2, b - a);
        };
        wl(0, 170, w);
        wl(0, 206, 72);
        for (let r = 0; r < 2; r++)
          for (let i = 0; i < 13; i++) {
            const x = C - w + 18 + (i * (w * 2 - 36)) / 12;
            if (abs(x - C) < 64) continue;
            const yy = y - 8 - r * 84;
            g.fillStyle = '#8aa0a8';
            g.beginPath();
            g.moveTo(x - 10, yy);
            g.lineTo(x - 10, yy - 48);
            g.arc(x, yy - 48, 10, PI, 0);
            g.lineTo(x + 10, yy);
            g.fill();
            win(g, x - 9, yy - 46, 18, 44, '#ffe0a8');
            g.fillStyle = '#fffefa';
            g.fillRect(x + 13, yy - 70, 5, 74);
          }
        for (let i = 0; i < 4; i++) {
          g.fillStyle = '#fffefa';
          g.fillRect(C - 58 + i * 36, y - 196, 9, 196);
        }
        g.fillStyle = '#5a4a40';
        g.fillRect(C - 16, y - 62, 32, 62);
        win(g, C - 15, y - 60, 30, 60, '#ffd89a');
        poly(
          g,
          [
            [C - 84, y - 204],
            [C + 84, y - 204],
            [C, y - 250],
          ],
          '#f4f0e6',
        );
        g.fillStyle = '#fffdf6';
        g.fillRect(C - w - 7, y - 176, w * 2 + 14, 9);
        g.fillRect(C - w - 4, y - 90, w * 2 + 8, 6);
        for (let i = 0; i < (w * 2) / 13; i++)
          if (abs(-w + i * 13) > 74)
            line(
              g,
              [
                [C - w + i * 13, y - 176],
                [C - w + i * 13, y - 190],
              ],
              3,
              '#efeadd',
            );
        for (let i = 0; i < 9; i++) {
          g.fillStyle = i % 2 ? '#c9bda6' : '#ddd2bc';
          g.fillRect(C - 90 - i * 9, y + i * 7, 180 + i * 18, 7.4);
        }
      });
      layer('front', 0.02, (g) => {
        seed = 163;
        bankOf(
          g,
          (x) => VH - 46 + sin(x * 0.007) * 12 - ss(0.25, 0, x / VW) * 70 - ss(0.8, 1, x / VW) * 50,
          '#b5a994',
          '#857a68',
          2600,
          ROCKY,
        );
        for (let i = 0; i < 60; i++)
          rock(
            g,
            rr(0, VW),
            VH - rr(-4, 34),
            rr(6, 20),
            pick([
              [150, 142, 130],
              [126, 118, 108],
            ]),
          );
        for (const x of [0.03, 0.97]) leafClump(g, VW * x, VH - 60, 120, GREEN, 500, 7);
      });
    },
    lit: ['main'],
    lights: (C) => [
      [C, 600, 330, 1, 0.8],
      [C, 690, 380, 0.7, 0.4],
    ],
    water(t) {
      water(t, this.WL, [24, 70, 72], [84, 136, 134], 0.55, 1.2);
    },
    life(t, C) {
      const x = ((t * 7) % (VW + 300)) - 150,
        day = DUR(L.hr, 6, 18) > 0.3;
      if (day) {
        X.save();
        X.translate(x, 800);
        tintAt((g) => doonga(g, 0, 0, 1, 1, '#2f7fc4', 1, t), 1);
        X.restore();
      }
      crowd(t, [[700, 0.62, 8, 1, 7, 2, C - 330, C + 330]], busy(6, 18.5));
    },
    op: 6,
    cl: 18.5,
  });
}
