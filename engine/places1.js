const PL = {};
const km = (la0, ln0, la, ln) => [(ln - ln0) * 111.32 * cos(la0 * R), (la - la0) * 110.9];
const birds = () => css(mix([24, 26, 36], L.haze, 0.25), 0.85);
/* ---------- BOUDHANATH ---------- */
PL.boudha = {
  g: 'h',
  ne: 'बौद्धनाथ',
  at: 'काठमाडौँ',
  lat: 27.7215,
  lng: 85.362,
  vc: 0,
  fov: 92,
  hz: 640,
  warm: 0.55,
  mist: 0.7,
  build() {
    const C = VW / 2,
      B = 772;
    layer('hills', 0.6, (g) => {
      seed = 5;
      ridge(g, HZ - 10, 120, 0.0042, '#6d7f86', 0, VW, 2.2);
      ridge(g, HZ + 10, 74, 0.007, '#5c7060', 0, VW, 4);
    });
    layer('back', 0.16, (g) => {
      seed = 12;
      g.fillStyle = '#8f7660';
      g.fillRect(0, 716, VW, 70);
      for (let x = -30; x < VW + 40;) {
        const w = rr(80, 128),
          f = pick([3, 4, 4, 5]);
        if (abs(x + w / 2 - C) > 330) house(g, x, 722, w, f, rr(38, 44));
        x += w - 1;
      }
      gompa(g, C - 505, 722, 1);
      treeLine(g, 722, 60, GREEN, C - 330, C - 250, 1);
      treeLine(g, 722, 60, GREEN, C + 250, C + 330, 1);
    });
    layer('stupa', 0.04, (g) => {
      seed = 22;
      // three terraces with recessed corners
      const T = [
        [B, 58, 640],
        [B - 58, 48, 500],
        [B - 106, 42, 392],
      ];
      for (const [y, h, w] of T) {
        const q = g.createLinearGradient(0, y - h, 0, y);
        q.addColorStop(0, '#fbf8f0');
        q.addColorStop(1, '#d9d2c4');
        for (const [f, s, dy] of [
          [1, '#cfc8ba', 0],
          [0.86, '#ddd7ca', 2],
          [0.72, '#ebe6da', 4],
          [0.56, '#f6f2e9', 6],
        ]) {
          g.fillStyle = s;
          g.fillRect(C - w * f, y - h + dy * 0.2, w * f * 2, h);
        }
        g.fillStyle = q;
        g.fillRect(C - w * 0.42, y - h, w * 0.84, h);
        for (const f of [1, 0.86, 0.72, 0.56, 0.42]) {
          g.fillStyle = 'rgba(70,60,60,.16)';
          g.fillRect(C - w * f, y - h, 3, h);
          g.fillRect(C + w * f - 3, y - h, 3, h);
        }
        g.fillStyle = '#fffdf6';
        g.fillRect(C - w - 5, y - h - 5, w * 2 + 10, 7);
        g.fillStyle = 'rgba(80,70,70,.25)';
        g.fillRect(C - w - 3, y - h + 2, w * 2 + 6, 3);
        g.fillStyle = 'rgba(222,160,52,.55)';
        g.fillRect(C - w, y - h + 7, w * 2, 2);
      }
      // niches with prayer wheels round the base
      for (let x = C - 622; x < C + 622; x += 25) {
        if (abs(x - C) < 46) continue;
        g.fillStyle = '#6b3a26';
        g.fillRect(x - 8, B - 34, 17, 25);
        g.fillStyle = '#26140d';
        g.fillRect(x - 6, B - 32, 13, 21);
        for (const d of [-3, 1.6, 6])
          if (d < 5) {
            const q = g.createLinearGradient(x + d - 2, 0, x + d + 3, 0);
            q.addColorStop(0, '#7d4d18');
            q.addColorStop(0.5, '#f0c257');
            q.addColorStop(1, '#8a561c');
            g.fillStyle = q;
            g.fillRect(x + d - 2, B - 28, 4.4, 14);
          }
      }
      // stairway and gate
      poly(
        g,
        [
          [C - 34, B - 106],
          [C + 34, B - 106],
          [C + 44, B],
          [C - 44, B],
        ],
        '#e6dfd0',
      );
      for (let i = 0; i < 17; i++) {
        g.fillStyle = 'rgba(80,70,64,.3)';
        g.fillRect(C - 34 - i * 0.6, B - 106 + i * 6.2, 68 + i * 1.2, 1.6);
      }
      for (const d of [-1, 1]) {
        elephant(g, C + d * 66, B - 58, 0.8 * d);
        chaitya(g, C + d * 330, B - 106, 0.8);
        chaitya(g, C + d * 590, B - 58, 0.72);
      }
      // dome
      const DY = B - 148,
        rx = 296,
        ry = 232,
        q = g.createRadialGradient(C - 90, DY - 170, 20, C, DY - 40, 360);
      q.addColorStop(0, '#ffffff');
      q.addColorStop(0.5, '#f4f0e6');
      q.addColorStop(1, '#c9c1b4');
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(C - rx, DY);
      g.bezierCurveTo(C - rx * 1.02, DY - ry * 0.72, C - rx * 0.62, DY - ry, C, DY - ry);
      g.bezierCurveTo(C + rx * 0.62, DY - ry, C + rx * 1.02, DY - ry * 0.72, C + rx, DY);
      g.fill();
      g.save();
      g.clip();
      for (const [r0, y0, n, a] of [
        [1, -0.3, 9, 0.62],
        [0.93, -0.6, 7, 0.5],
      ])
        for (let i = 0; i < n; i++) {
          const u0 = (i / n) * 2 - 1,
            u1 = ((i + 1) / n) * 2 - 1,
            f = (u) => C + sin((u * PI) / 2) * rx * r0 * 0.985,
            x0 = f(u0),
            x1 = f(u1),
            yy = DY + ry * y0 - (1 - ((u0 + u1) / 2) ** 2) * 8;
          for (let j = 0; j < 3; j++) {
            g.strokeStyle = `rgba(214,150,42,${a - j * 0.13})`;
            g.lineWidth = 5.5 - j * 1.6;
            g.beginPath();
            g.moveTo(x0, yy - j * 9);
            g.quadraticCurveTo((x0 + x1) / 2, yy - 58 - j * 7, x1, yy - j * 9);
            g.stroke();
          }
          for (let j = 0; j < 5; j++) {
            const dx = x0 + rr(-3, 3);
            line(
              g,
              [
                [dx, yy],
                [dx + rr(-1, 1), yy + rr(12, 40)],
              ],
              rr(1, 2.4),
              'rgba(214,150,42,.32)',
            );
          }
        }
      for (let i = 0; i < 900; i++)
        ell(
          g,
          C + rr(-rx, rx),
          DY - rr(0, ry),
          rr(3, 22),
          rr(1, 4),
          pick(['rgba(120,110,104,.035)', 'rgba(255,255,255,.07)', 'rgba(196,160,90,.03)']),
        );
      g.restore();
      for (let i = 0; i < 46; i++) {
        const u = (i / 45) * 2 - 1,
          x = C + sin((u * PI) / 2) * rx * 0.99;
        g.fillStyle = '#4a3a30';
        g.fillRect(x - 3, DY - 13, 6, 11);
        dot(g, x, DY - 8, 1.7, '#d9a53a');
      }
      // harmika with the eyes
      const HY_ = DY - ry + 8;
      g.fillStyle = '#d9cfb8';
      g.fillRect(C - 74, HY_ - 6, 148, 10);
      const z = g.createLinearGradient(C - 62, 0, C + 62, 0);
      z.addColorStop(0, '#c58f2c');
      z.addColorStop(0.25, '#f3cf66');
      z.addColorStop(0.7, '#eabf50');
      z.addColorStop(1, '#a87420');
      g.fillStyle = z;
      g.fillRect(C - 62, HY_ - 78, 124, 74);
      g.strokeStyle = '#8f6420';
      g.lineWidth = 1.4;
      g.strokeRect(C - 62, HY_ - 78, 124, 74);
      for (const d of [-1, 1]) {
        const ex = C + d * 29,
          ey = HY_ - 42;
        g.save();
        g.translate(ex, ey);
        g.scale(d, 1);
        g.fillStyle = '#fffaf0';
        g.beginPath();
        g.moveTo(-19, 4);
        g.quadraticCurveTo(-4, -12, 20, -3);
        g.quadraticCurveTo(6, 10, -19, 4);
        g.fill();
        g.save();
        g.clip();
        dot(g, 0, -0.5, 8, '#2a63ae');
        dot(g, 0, -0.5, 4.4, '#0c1626');
        g.restore();
        g.strokeStyle = '#1b1a2a';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(-21, 5);
        g.quadraticCurveTo(-4, -14, 23, -4);
        g.stroke();
        g.strokeStyle = '#b5302c';
        g.lineWidth = 1.7;
        g.beginPath();
        g.moveTo(-19, 6);
        g.quadraticCurveTo(6, 12, 20, -1);
        g.stroke();
        g.strokeStyle = '#1f3c78';
        g.lineWidth = 3.4;
        g.beginPath();
        g.moveTo(-20, -9);
        g.quadraticCurveTo(0, -27, 25, -13);
        g.stroke();
        g.restore();
      }
      g.strokeStyle = '#b5302c';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(C + 1, HY_ - 40);
      g.bezierCurveTo(C + 9, HY_ - 32, C - 9, HY_ - 28, C - 4, HY_ - 20);
      g.bezierCurveTo(C + 2, HY_ - 13, C + 10, HY_ - 22, C + 2, HY_ - 24);
      g.stroke();
      dot(g, C, HY_ - 58, 3.2, '#b5302c');
      // thirteen steps, canopy, pinnacle
      const S0 = HY_ - 78;
      for (let i = 0; i < 19; i++) {
        g.fillStyle = css(FLAG[[2, 0, 4, 3][i % 4]]);
        g.beginPath();
        g.moveTo(C - 66 + i * 7, S0 - 1);
        g.lineTo(C - 59 + i * 7, S0 - 1);
        g.lineTo(C - 62.5 + i * 7, S0 + 11);
        g.fill();
      }
      g.fillStyle = '#f0cb60';
      g.fillRect(C - 68, S0 - 7, 136, 7);
      for (let i = 0; i < 13; i++) {
        const w = lerp(58, 16, i / 12),
          y = S0 - 7 - i * 9.7,
          q = g.createLinearGradient(C - w, 0, C + w, 0);
        q.addColorStop(0, '#94671f');
        q.addColorStop(0.3, '#ffe48c');
        q.addColorStop(0.6, '#e2b03e');
        q.addColorStop(1, '#8c5f1a');
        g.fillStyle = q;
        g.fillRect(C - w, y - 8.6, w * 2, 8.6);
        g.fillStyle = 'rgba(70,36,6,.5)';
        g.fillRect(C - w, y - 1.6, w * 2, 1.6);
      }
      const U = S0 - 7 - 13 * 9.7;
      for (let i = 0; i < 13; i++) {
        g.fillStyle = css(FLAG[[2, 4, 0][i % 3]]);
        g.beginPath();
        g.moveTo(C - 29 + i * 4.5, U - 6);
        g.lineTo(C - 24.5 + i * 4.5, U - 6);
        g.lineTo(C - 26.7 + i * 4.5, U + 8);
        g.fill();
      }
      ell(g, C, U - 8, 32, 6, '#f6d571');
      ell(g, C, U - 10, 30, 4.6, '#c08d2c');
      line(
        g,
        [
          [C - 15, U],
          [C - 15, U - 10],
        ],
        1.6,
        '#8c5f1a',
      );
      line(
        g,
        [
          [C + 15, U],
          [C + 15, U - 10],
        ],
        1.6,
        '#8c5f1a',
      );
      gajur(g, C, U - 10, 17);
      this.top = [C, U - 30];
      this.S0 = S0;
    });
    layer(
      'front',
      0.02,
      (g) => {
        seed = 40;
        paving(g, B, '#a2866c', '#7d6350');
        for (let i = 0; i < 9; i++) {
          const x = C + (i - 4) * 176 + 88;
          if (abs(x - C) < 40) continue;
          lampStand(g, x, B + 12);
        }
      },
      { ground: 1 },
    );
    lamp(
      'flood',
      ['back', 'stupa', 'front'],
      [
        [C, B - 190, 520, 1, 0.9],
        [C, B - 190, 420, 0.8, 0.8],
        [C, B - 430, 210, 1, 1],
        [C - 560, B + 6, 330, 0.6, 0.55],
        [C + 560, B + 6, 330, 0.6, 0.55],
        [C, B + 30, 520, 0.62, 0.36],
      ],
      '#ffca86',
    );
  },
  draw(t) {
    const C = VW / 2,
      n = L.night,
      h = L.hr;
    sky(t);
    put('hills');
    mist(HZ - 10, 110, L.fog * 1.1, 3, t);
    if (DUR(h, 5.6, 18, 0.4) > 0.2) flock(t, 170, 1, 210, 40, 9, birds());
    put('back');
    putWin();
    mist(HZ + 70, 120, L.fog * 0.7, 5, t, 400);
    put('stupa');
    put('front');
    const on = n * (h >= 22.5 || h < 4.5 ? 0.42 : 1);
    shine('flood', on);
    const [tx, ty] = this.top;
    for (const [d, x, y, s, m] of [
      [1, C + 250, 430, 30, 19],
      [-1, C - 250, 430, 30, 19],
      [1, C + 395, 618, 34, 30],
      [-1, C - 395, 618, 34, 30],
      [1, C + 560, 664, 36, 36],
      [-1, C - 560, 664, 36, 36],
      [1, C + 735, 560, 30, 40],
      [-1, C - 735, 560, 30, 40],
      [1, C + 120, 470, 14, 15],
      [-1, C - 120, 470, 14, 15],
    ])
      flags(t, tx + d * 8, ty + 22, x, y, s, m, abs(x - C) > 300 ? 12.5 : 10.5, d > 0 ? x % 7 : x % 5);
    // butter lamps
    if (n > 0.2) {
      X.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 64; i++) {
        const x = C - 600 + i * 19;
        if (abs(x - C) < 48) continue;
        const f = 0.7 + 0.3 * sin(t * 7 + i * 2.1) * sin(t * 3.1 + i);
        dot(X, x, B_ - 3 + (i % 3), 1.7, `rgba(255,214,120,${n * f})`);
        if (i % 3 === 0) glow(x, B_ - 4, 17, '255,150,50', 0.42 * n * f);
      }
      X.globalCompositeOperation = 'source-over';
    }
    pigeons(t, C - 330, 822, 130, 34, 41);
    pigeons(t, C + 420, 846, 110, 22, 57, 20);
    crowd(
      t,
      [
        [B_ + 22, 0.92, 22, -1, 17, 1],
        [B_ + 48, 1.12, 16, -1, 21, 4],
        [B_ + 92, 1.5, 8, -1, 27, 9],
      ],
      busy(4.2, 21.8),
    );
    mist(B_ + 20, 140, L.fog * 0.4, 8, t);
    finish(t);
  },
};
const B_ = 772;
function house(g, x, y, w, f, fh) {
  const c = pick(['#c98f5a', '#b9654a', '#d8b27a', '#8fa3a0', '#c77b62', '#d9c9a4', '#a8573f', '#9aa58a']),
    H_ = f * fh;
  g.fillStyle = c;
  g.fillRect(x, y - H_, w, H_);
  const q = g.createLinearGradient(x, 0, x + w, 0);
  q.addColorStop(0, 'rgba(0,0,0,.22)');
  q.addColorStop(0.4, 'rgba(0,0,0,0)');
  q.addColorStop(1, 'rgba(0,0,0,.1)');
  g.fillStyle = q;
  g.fillRect(x, y - H_, w, H_);
  const n = max(2, Math.round(w / 32));
  for (let i = 0; i < f; i++) {
    const yy = y - (i + 1) * fh;
    g.fillStyle = 'rgba(255,255,255,.3)';
    g.fillRect(x - 2, yy + fh - 3, w + 4, 3);
    for (let j = 0; j < n; j++) {
      const cx = x + ((j + 0.5) * w) / n;
      if (!i) {
        g.fillStyle = '#2a1c15';
        g.fillRect(cx - 12, y - 28, 24, 28);
        win(g, cx - 11, y - 27, 22, 26, '#ffd391');
        g.fillStyle = pick(['#a83a2e', '#2f6b52', '#2f4f86', '#c98a2c']);
        g.fillRect(cx - 14, y - 33, 28, 7);
      } else {
        g.fillStyle = '#f0e6d2';
        g.fillRect(cx - 9, yy + 7, 18, 24);
        g.fillStyle = '#33291f';
        g.fillRect(cx - 7, yy + 9, 14, 20);
        win(g, cx - 7, yy + 9, 14, 20);
      }
    }
  }
  g.fillStyle = '#5f4a3c';
  g.fillRect(x - 4, y - H_ - 4, w + 8, 6);
  if (rnd() < 0.6) {
    for (let i = x + 4; i < x + w; i += 9)
      line(
        g,
        [
          [i, y - H_ - 4],
          [i, y - H_ - 15],
        ],
        1.3,
        '#6d5a4b',
      );
    line(
      g,
      [
        [x + 2, y - H_ - 15],
        [x + w - 2, y - H_ - 15],
      ],
      1.6,
      '#6d5a4b',
    );
    if (rnd() < 0.6)
      poly(
        g,
        [
          [x + w * 0.15, y - H_ - 34],
          [x + w * 0.5, y - H_ - 46],
          [x + w * 0.85, y - H_ - 34],
        ],
        pick(['#c2412f', '#e0b43c', '#2f6b8a']),
      );
    line(
      g,
      [
        [x + w * 0.5, y - H_ - 40],
        [x + w * 0.5, y - H_ - 5],
      ],
      1.5,
      '#4d4038',
    );
  } else {
    g.fillStyle = '#3a3a40';
    g.fillRect(x + w * 0.6, y - H_ - 20, 16, 16);
  }
}
function gompa(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#e9dcc4';
  g.fillRect(-85, -190, 170, 190);
  g.fillStyle = '#8e2a26';
  g.fillRect(-85, -190, 170, 18);
  g.fillRect(-85, -126, 170, 8);
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 5; i++) {
      g.fillStyle = '#1d1512';
      g.fillRect(-72 + i * 31, -164 + r * 58, 20, 32);
      g.fillStyle = '#c9a23f';
      g.fillRect(-75 + i * 31, -168 + r * 58, 26, 4);
      win(g, x - 72 + i * 31 + 72 - 72, 0, 0, 0);
    }
  poly(
    g,
    [
      [-100, -190],
      [100, -190],
      [62, -224],
      [-62, -224],
    ],
    '#d9a53a',
  );
  poly(
    g,
    [
      [-58, -224],
      [58, -224],
      [32, -250],
      [-32, -250],
    ],
    '#e9bd4f',
  );
  gajur(g, 0, -250, 14);
  for (const d of [-1, 1]) ell(g, d * 20, -196, 5, 7, '#f0cb60');
  dot(g, 0, -198, 9, '#f6da7c');
  g.restore();
}
function elephant(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, abs(s));
  const c = '#b9b0a0';
  for (const a of [-12, -5, 6, 12]) ((g.fillStyle = '#948b7d'), g.fillRect(a - 3, -14, 6, 14));
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(0, -20, 18, 12, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.arc(-17, -26, 9, 0, TAU);
  g.fill();
  line(
    g,
    [
      [-23, -24],
      [-27, -13],
      [-25, -4],
    ],
    4.5,
    c,
  );
  ell(g, -12, -26, 5, 7, '#d3ccbe');
  g.fillStyle = '#b5302c';
  g.fillRect(-8, -33, 15, 9);
  g.fillStyle = '#e0b43c';
  g.fillRect(-8, -26, 15, 2);
  g.restore();
}
function chaitya(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#e4ddcf';
  g.fillRect(-22, -12, 44, 12);
  g.fillStyle = '#f3efe5';
  g.fillRect(-17, -22, 34, 10);
  g.beginPath();
  g.arc(0, -22, 15, PI, 0);
  g.fill();
  g.fillStyle = '#e3b84a';
  g.fillRect(-5, -44, 10, 8);
  poly(
    g,
    [
      [-6, -44],
      [6, -44],
      [0, -66],
    ],
    '#e8c055',
  );
  g.restore();
}
function lampStand(g, x, y) {
  line(
    g,
    [
      [x, y],
      [x, y - 22],
    ],
    2.4,
    '#7b5320',
  );
  for (const d of [-9, 0, 9]) {
    line(
      g,
      [
        [x, y - 16],
        [x + d, y - 22],
      ],
      1.4,
      '#a9782e',
    );
    ell(g, x + d, y - 23, 3.6, 1.6, '#d9a53a');
  }
  ell(g, x, y, 7, 2, '#7b5320');
}

/* ---------- BHAKTAPUR: NYATAPOLA ---------- */
PL.bhaktapur = {
  g: 'h',
  ne: 'न्यातपोल',
  at: 'भक्तपुर',
  lat: 27.6714,
  lng: 85.4286,
  vc: 0,
  fov: 92,
  hz: 640,
  warm: 0.6,
  mist: 0.9,
  build() {
    const C = VW * 0.47,
      B = 806;
    this.C = C;
    layer('hills', 0.62, (g) => {
      seed = 9;
      ridge(g, HZ - 60, 110, 0.0046, '#7b8f9c', 0, VW, 0.6);
      ridge(g, HZ + 6, 80, 0.0075, '#5c7060', 0, VW, 3);
    });
    layer('back', 0.1, (g) => {
      seed = 31;
      g.fillStyle = '#8f5742';
      g.fillRect(0, B - 52, VW, 60);
      for (let x = -30; x < C - 215;) {
        const w = rr(105, 150);
        newari(g, x, B - 34, w, pick([3, 4, 4]), { fh: rr(47, 53) });
        x += w - 1;
      }
      for (let x = C + 225; x < VW + 30;) {
        const w = rr(100, 140);
        newari(g, x, B - 46, w, pick([3, 4]), { fh: rr(45, 51) });
        x += w - 1;
      }
    });
    layer('bhairav', 0.05, (g) => {
      seed = 44;
      bhairavnath(g, VW * 0.845, B - 14, 1.0);
    });
    layer('nyata', 0.03, (g) => {
      seed = 52;
      // five plinths with the paired guardians
      const PH = [44, 40, 37, 34, 31],
        PW = [262, 222, 185, 151, 120];
      let y = B;
      const L0 = [];
      for (let i = 0; i < 5; i++) {
        const w = PW[i],
          h = PH[i];
        bricks(g, C - w, y - h, w * 2, h, '#9a4c34', 3.6);
        g.fillStyle = '#b98d70';
        g.fillRect(C - w - 4, y - h - 3, w * 2 + 8, 6);
        g.fillStyle = 'rgba(30,10,6,.3)';
        g.fillRect(C - w, y - h + 3, w * 2, 3);
        g.fillStyle = '#8a5f4a';
        g.fillRect(C - w - 3, y - 4, w * 2 + 6, 4);
        L0.push([y - h, w]);
        y -= h;
      }
      poly(
        g,
        [
          [C - 27, y],
          [C + 27, y],
          [C + 50, B + 4],
          [C - 50, B + 4],
        ],
        '#b98a6c',
      );
      const ns = 34;
      for (let i = 0; i < ns; i++) {
        const u = i / ns,
          yy = lerp(y, B + 4, u),
          w = lerp(27, 50, u);
        g.fillStyle = `rgba(44,18,12,${0.32})`;
        g.fillRect(C - w, yy, w * 2, 1.8);
        g.fillStyle = 'rgba(255,226,196,.14)';
        g.fillRect(C - w, yy + 1.8, w * 2, 1.2);
      }
      for (const d of [-1, 1])
        poly(
          g,
          [
            [C + d * 27, y - 5],
            [C + d * 33, y - 5],
            [C + d * 60, B + 4],
            [C + d * 50, B + 4],
          ],
          '#8c4a34',
        );
      const kinds = ['wrestler', 'elephant', 'lion', 'griffin', 'goddess'];
      for (let i = 0; i < 5; i++)
        for (const d of [-1, 1])
          guardian(
            g,
            C + d * lerp(82, 46, i / 4),
            (i ? L0[i - 1][0] : B) - (i ? 3 : 0),
            d,
            kinds[i],
            lerp(1.05, 0.66, i / 4),
          );
      for (const d of [-1, 1]) {
        shrine(g, C + d * 200, L0[0][0] - 3, 0.55);
      }
      // colonnade and sanctum
      const Y = y - 3;
      bricks(g, C - 66, Y - 62, 132, 62, '#94452f', 3.4);
      carvedDoor(g, C, Y, 1);
      for (const d of [-1, 1]) carvedDoor(g, C + d * 44, Y, 0.72);
      for (let i = 0; i < 6; i++) {
        const x = C - 98 + i * 39.2;
        g.fillStyle = '#4b2a18';
        g.fillRect(x - 3.4, Y - 64, 6.8, 64);
        g.fillStyle = '#6e4327';
        g.fillRect(x - 5.5, Y - 66, 11, 6);
        g.fillRect(x - 5, Y - 6, 10, 6);
        line(
          g,
          [
            [x, Y - 60],
            [x, Y - 8],
          ],
          1,
          '#8a5a36',
        );
      }
      g.fillStyle = '#4b2a18';
      g.fillRect(C - 106, Y - 72, 212, 9);
      for (let i = 0; i < 26; i++) dot(g, C - 102 + i * 8.2, Y - 67, 1.4, '#b8813c');
      // five roofs
      let ry = Y - 76;
      const RW = [168, 138, 110, 83, 57],
        RH = [56, 48, 42, 36, 46],
        GAP = [34, 30, 27, 24, 0];
      this.bells = [];
      for (let i = 0; i < 5; i++) {
        const wall = RW[i] * 0.55,
          top = i < 4 ? RW[i + 1] * 0.52 : 8;
        struts(g, C, ry - 3, wall, RW[i], 24, 11 - i);
        pagodaRoof(g, C, ry - 4, top, RW[i], RH[i]);
        this.bells.push([C, ry, RW[i]]);
        const wy = ry - 4 - RH[i];
        if (i < 4) {
          bricks(g, C - top, wy - GAP[i], top * 2, GAP[i] + 3, '#8e4230', 3.2);
          g.fillStyle = '#4b2a18';
          g.fillRect(C - top - 3, wy - 7, top * 2 + 6, 7);
          const m = max(2, 4 - i);
          for (let j = 0; j < m * 2 + 1; j++) {
            const x = C - top + ((j + 0.5) * top * 2) / (m * 2 + 1);
            g.fillStyle = '#1c110b';
            g.fillRect(x - 5, wy - GAP[i] + 7, 10, GAP[i] - 15);
            g.strokeStyle = '#7d5233';
            g.lineWidth = 1.3;
            g.strokeRect(x - 6, wy - GAP[i] + 6, 12, GAP[i] - 13);
          }
          ry = wy - GAP[i] + 1;
        } else {
          gajur(g, C, wy + 2, 19);
          this.top = [C, wy - 36];
        }
      }
    });
    layer(
      'front',
      0.02,
      (g) => {
        seed = 61;
        paving(g, B, '#a5684e', '#7f4a3a', C);
        for (const [x, s] of [
          [VW * 0.045, 1],
          [VW * 0.085, 0.8],
          [VW * 0.965, 1],
        ])
          pots(g, x, B + 20, s);
      },
      { ground: 1 },
    );
    lamp(
      'flood',
      ['back', 'bhairav', 'nyata', 'front'],
      [
        [C, B - 60, 360, 1, 0.8],
        [C, B - 190, 260, 0.9, 0.9],
        [C, B - 400, 260, 0.95, 1.1],
        [VW * 0.845, B - 90, 230, 0.95, 1],
        [VW * 0.845, B - 250, 170, 0.95, 0.8],
        [VW * 0.16, B - 20, 300, 0.62, 0.75],
        [C, B + 40, 620, 0.5, 0.3],
      ],
      '#ffbe74',
    );
  },
  draw(t) {
    const n = L.night,
      h = L.hr,
      C = this.C;
    sky(t);
    put('hills');
    mist(HZ - 30, 130, L.fog * 1.1, 3, t);
    if (DUR(h, 5.6, 18, 0.4) > 0.2) flock(t, 190, -1, 190, 60, 9, birds());
    put('back');
    put('bhairav');
    mist(HZ + 110, 120, L.fog * 0.55, 5, t, 300);
    put('nyata');
    put('front');
    shine('flood', n * (h >= 22.5 || h < 4.5 ? 0.4 : 0.95));
    putWin();
    // cloth valance stirring under each eave
    for (const [cx, y, w] of this.bells) {
      X.fillStyle = css(litc([178, 38, 34], n > 0.5 ? 1.5 : 1));
      X.beginPath();
      X.moveTo(cx - w * 0.93, y + 1);
      for (let i = 0; i <= 24; i++) {
        const u = (i / 24) * 2 - 1;
        X.lineTo(cx + u * w * 0.93, y + 1.5);
      }
      for (let i = 24; i >= 0; i--) {
        const u = (i / 24) * 2 - 1;
        X.lineTo(cx + u * w * 0.93, y + 7.5 + sin(t * 3 + i * 0.8 + y) * 1.5 * (0.5 + wx.wind * 0.06));
      }
      X.fill();
    }
    pigeons(t, C - 300, 846, 120, 32, 47);
    pigeons(t, C + 200, 860, 90, 16, 63, 30);
    if (n < 0.4) pigeons(t, VW * 0.72, 330, 170, 20, 90, 12, 0);
    crowd(
      t,
      [
        [B2 + 14, 0.86, 15, 1, 13, 2],
        [B2 + 30, 1, 14, -1, 16, 5],
        [B2 + 66, 1.36, 7, 1, 21, 8],
      ],
      busy(5, 21),
    );
    mist(B2 + 20, 130, L.fog * 0.4, 8, t);
    finish(t);
  },
};
const B2 = 806;
function carvedDoor(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#3a2013';
  g.fillRect(-21, -54, 42, 54);
  g.fillStyle = '#6b3f22';
  g.fillRect(-28, -58, 56, 6);
  g.fillStyle = '#160d08';
  g.fillRect(-11, -44, 22, 44);
  g.strokeStyle = '#c08a3e';
  g.lineWidth = 1.3;
  g.strokeRect(-14, -47, 28, 47);
  g.fillStyle = '#8a5a2c';
  g.beginPath();
  g.arc(0, -55, 19, PI, 0);
  g.fill();
  g.strokeStyle = '#d9a94e';
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(0, -55, 14, PI, 0);
  g.stroke();
  dot(g, 0, -62, 3, '#e2b552');
  g.restore();
  win(g, x - 11 * s, y - 44 * s, 22 * s, 44 * s, '#ffb04e');
  WIN[WIN.length - 1][5] *= 0.3;
}
function guardian(g, x, y, d, kind, s) {
  g.save();
  g.translate(x, y);
  g.scale(d * s, s);
  const c = '#a39687',
    b = '#6f655b',
    hi = '#c9bdac';
  g.fillStyle = '#8a7466';
  g.fillRect(-13, -6, 26, 6);
  if (kind === 'wrestler' || kind === 'goddess') {
    const w = kind === 'wrestler';
    poly(
      g,
      [
        [-10, -6],
        [10, -6],
        [8, -20],
        [-8, -20],
      ],
      b,
    );
    poly(
      g,
      [
        [-9, -20],
        [9, -20],
        [w ? 11 : 7, -37],
        [w ? -11 : -7, -37],
      ],
      c,
    );
    line(
      g,
      [
        [w ? 10 : 7, -35],
        [14, -26],
        [10, -19],
      ],
      4,
      c,
    );
    line(
      g,
      [
        [w ? -10 : -7, -35],
        [-14, -26],
        [-10, -19],
      ],
      4,
      b,
    );
    if (w)
      line(
        g,
        [
          [14, -20],
          [15, -44],
        ],
        3,
        b,
      );
    else {
      line(
        g,
        [
          [-7, -34],
          [-15, -42],
        ],
        3,
        c,
      );
      line(
        g,
        [
          [7, -34],
          [15, -42],
        ],
        3,
        c,
      );
    }
    ell(g, 0, -43, 5.6, 6.4, c);
    poly(
      g,
      [
        [-6, -46],
        [6, -46],
        [w ? 4 : 7, -54],
        [w ? -4 : 0, w ? -52 : -60],
        [w ? -4 : -7, w ? -52 : -54],
      ],
      w ? b : hi,
    );
    ell(g, -2, -44, 1.8, 3, hi);
  } else if (kind === 'elephant') {
    for (const a of [-9, 8]) ((g.fillStyle = b), g.fillRect(a - 3.6, -17, 7.2, 12));
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(0, -24, 14, 11, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.arc(-12, -31, 8.6, 0, TAU);
    g.fill();
    line(
      g,
      [
        [-18, -29],
        [-20, -18],
        [-16, -11],
      ],
      4.4,
      c,
    );
    ell(g, -7, -31, 5, 7.4, b);
    ell(g, -14, -34, 3.4, 3, hi);
    g.fillStyle = '#8c3a2e';
    g.fillRect(-2, -36, 12, 8);
  } else {
    const gr = kind === 'griffin';
    poly(
      g,
      [
        [-3, -6],
        [12, -6],
        [11, -24],
        [2, -30],
        [-5, -26],
      ],
      c,
    );
    line(
      g,
      [
        [-4, -26],
        [-6, -6],
      ],
      5.4,
      b,
    );
    line(
      g,
      [
        [-1, -25],
        [-1, -6],
      ],
      4,
      c,
    );
    ell(g, -4, -36, 8, 8, b);
    ell(g, -6, -36, 6, 6.4, c);
    poly(
      g,
      [
        [-11, -35],
        [-15, -32],
        [-10, -31],
      ],
      hi,
    );
    if (gr) {
      poly(
        g,
        [
          [2, -28],
          [17, -44],
          [14, -22],
        ],
        hi,
      );
      poly(
        g,
        [
          [-3, -42],
          [-1, -52],
          [3, -41],
        ],
        b,
      );
    } else for (let i = 0; i < 7; i++) dot(g, -1 + cos(i) * 7, -37 + sin(i) * 7, 2.6, b);
    line(
      g,
      [
        [11, -10],
        [17, -20],
        [14, -28],
      ],
      2.4,
      b,
    );
  }
  g.restore();
}
function shrine(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#8e4230';
  g.fillRect(-14, -26, 28, 26);
  g.fillStyle = '#1c110b';
  g.fillRect(-6, -18, 12, 18);
  poly(
    g,
    [
      [-24, -25],
      [24, -25],
      [7, -46],
      [-7, -46],
    ],
    '#8a4a35',
  );
  gajur(g, 0, -45, 8);
  g.restore();
}
function bhairavnath(g, cx, y, s) {
  g.save();
  g.translate(cx, y);
  g.scale(s, s);
  bricks(g, -128, -96, 256, 96, '#97472f', 3.6);
  g.fillStyle = '#b98d70';
  g.fillRect(-134, -5, 268, 7);
  g.restore();
  for (let i = 0; i < 5; i++) carved(g, cx - 104 + i * 44 + 4, y - 78, 20, 38);
  carvedDoor(g, cx, y, 0.62);
  for (const d of [-1, 1])
    for (const a of [42, 84]) {
      g.fillStyle = '#24150d';
      g.fillRect(cx + d * a - 9, y - 26, 18, 24);
    }
  struts(g, cx, y - 100, 112, 158, 24, 10);
  pagodaRoof(g, cx, y - 100, 92, 160, 48);
  bricks(g, cx - 92, y - 178, 184, 32, '#8e4230', 3.4);
  for (let i = 0; i < 5; i++) carved(g, cx - 74 + i * 33, y - 172, 13, 20);
  struts(g, cx, y - 180, 88, 122, 18, 8);
  pagodaRoof(g, cx, y - 180, 58, 122, 40);
  bricks(g, cx - 58, y - 246, 116, 28, '#8e4230', 3.4);
  for (let i = 0; i < 3; i++) carved(g, cx - 34 + i * 28, y - 241, 12, 17);
  struts(g, cx, y - 247, 54, 82, 15, 6);
  pagodaRoof(g, cx, y - 247, 26, 82, 40, true);
  for (let i = 0; i < 7; i++) gajur(g, cx - 24 + i * 8, y - 286, i === 3 ? 13 : 8);
  line(
    g,
    [
      [cx + 30, y - 284],
      [cx + 33, y - 4],
    ],
    3.2,
    '#d9a53a',
  );
}
function pots(g, x, y, s) {
  for (let i = 0; i < 11; i++) {
    const a = x + ((i % 5) - 2) * 17 * s + (i > 4 ? 8 * s : 0),
      b = y + (i > 4 ? 9 * s : 0),
      r = 8.4 * s;
    ell(g, a, b - r * 0.8, r, r * 0.86, pick(['#8c4a30', '#a55a3a', '#7a3f2a']));
    ell(g, a, b - r * 1.6, r * 0.55, r * 0.2, '#3a1c12');
    ell(g, a - r * 0.35, b - r, r * 0.2, r * 0.34, 'rgba(255,210,170,.3)');
  }
}

/* ---------- JANAKI MANDIR ---------- */
PL.janaki = {
  g: 'h',
  ne: 'जानकी मन्दिर',
  at: 'जनकपुर',
  lat: 26.7305,
  lng: 85.9256,
  vc: 250,
  fov: 96,
  hz: 660,
  warm: 0.45,
  build() {
    const C = VW / 2,
      B = 744;
    layer('back', 0.42, (g) => {
      seed = 4;
      g.fillStyle = '#6f8a4a';
      g.fillRect(0, HZ + 34, VW, 70);
      treeLine(g, HZ + 40, 110, GREEN, -10, VW + 10, 1);
      for (const x of [0.03, 0.07, 0.95, 0.985]) palm(g, VW * x, HZ + 60, 190);
    });
    layer('pal', 0.04, (g) => {
      seed = 17;
      const w0 = '#f7f3ea',
        tr = ['#d9a441', '#c65b6b', '#5b8fb5', '#6aa06a'];
      const wall = (x, y, w, h) => {
        const q = g.createLinearGradient(0, y - h, 0, y);
        q.addColorStop(0, '#fdfbf5');
        q.addColorStop(1, '#d9d3c8');
        g.fillStyle = q;
        g.fillRect(x, y - h, w, h);
      };
      // wings, three storeys
      const X0 = C - 640,
        WW = 1280,
        SH = [78, 74, 70];
      let y = B;
      wall(X0, B, WW, 222);
      for (let f = 0; f < 3; f++) {
        const n = 34;
        for (let i = 0; i < n; i++) {
          const x = X0 + ((i + 0.5) * WW) / n;
          if (abs(x - C) < 118 || [222, 438, 640].some((q) => abs(abs(x - C) - q) < 36)) continue;
          const h = SH[f] * 0.62,
            yy = y - SH[f] * 0.16;
          g.fillStyle = ['#e7c98a', '#e9b5ae', '#b5cfe0'][f];
          cusp(g, x, yy, 14, h + 5);
          g.fillStyle = '#4d3e3a';
          cusp(g, x, yy, 10.5, h);
          win(g, x - 7, yy - h * 0.64, 14, h * 0.62, '#ffd99a');
          g.strokeStyle = 'rgba(255,255,255,.5)';
          g.lineWidth = 0.8;
          for (let j = -6; j < 8; j += 4)
            line(
              g,
              [
                [x + j, yy - h * 0.24],
                [x + j, yy],
              ],
              0.9,
              'rgba(250,245,232,.75)',
            );
          line(
            g,
            [
              [x - 10, yy - h * 0.24],
              [x + 10, yy - h * 0.24],
            ],
            1.6,
            '#f7f3ea',
          );
          line(
            g,
            [
              [x + WW / n / 2, yy + 6],
              [x + WW / n / 2, yy - h - 8],
            ],
            3.2,
            '#ebe5d8',
          );
          dot(g, x, yy - h - 9, 1.8, tr[(i + f) % 4]);
        }
        y -= SH[f];
        g.fillStyle = '#fffdf7';
        g.fillRect(X0 - 6, y - 4, WW + 12, 8);
        g.fillStyle = 'rgba(80,60,60,.28)';
        g.fillRect(X0, y + 4, WW, 4);
        for (let i = 0; i < WW; i += 11) {
          g.fillStyle = tr[((i / 11) | 0) % 4];
          g.globalAlpha = 0.55;
          g.fillRect(X0 + i + 2, y - 1.5, 5, 3);
          g.globalAlpha = 1;
        }
      }
      // parapet and roof pavilions
      for (let i = 0; i < WW; i += 13)
        if (abs(X0 + i - C) > 126) {
          g.fillStyle = '#f3eee3';
          g.beginPath();
          g.arc(X0 + i + 6, y - 5, 5.4, PI, 0);
          g.fill();
        }
      for (const u of [-0.8, -0.58, -0.36, 0.36, 0.58, 0.8]) chhatri(g, C + u * 640, y - 4, 1, u * 10);
      // corner towers
      for (const d of [-1, 1])
        for (const [a, s] of [
          [640, 1.12],
          [438, 0.9],
          [222, 1.0],
        ])
          tower(g, C + d * a, B, s, y);
      // main domes behind the gate
      bangla(g, C, y - 58, 132, 96);
      for (const d of [-1, 1]) dome(g, C + d * 158, y - 18, 44, 62, '#f4efe4');
      // central portal
      wall(C - 112, B, 224, 300);
      g.fillStyle = '#ece5d6';
      g.fillRect(C - 112, B - 300, 224, 5);
      for (const d of [-1, 1]) {
        tower(g, C + d * 112, B, 0.86, B - 300);
      }
      g.fillStyle = '#e2b458';
      cusp(g, C, B, 70, 196);
      g.fillStyle = '#f8f2e4';
      cusp(g, C, B, 63, 188);
      g.fillStyle = '#c55f66';
      cusp(g, C, B, 55, 176);
      g.fillStyle = '#fbf6ea';
      cusp(g, C, B, 50, 168);
      const q = g.createLinearGradient(0, B - 150, 0, B);
      q.addColorStop(0, '#3c2622');
      q.addColorStop(1, '#7a5440');
      g.fillStyle = q;
      cusp(g, C, B, 43, 156);
      for (let i = 0; i < 5; i++) {
        const x = C - 72 + i * 36;
        g.fillStyle = ['#e9b5ae', '#b5cfe0', '#e7c98a', '#b5cfe0', '#e9b5ae'][i];
        cusp(g, x, B - 222, 14, 46);
        g.fillStyle = '#4d3e3a';
        cusp(g, x, B - 222, 10, 40);
        win(g, x - 8, B - 254, 16, 30, '#ffd99a');
      }
      g.fillStyle = '#b5302c';
      g.fillRect(C - 86, B - 216, 172, 15);
      g.fillStyle = '#ffe9a8';
      g.font = '700 11px "Nirmala UI","Noto Sans Devanagari",sans-serif';
      g.textAlign = 'center';
      g.fillText('श्री जानकी मन्दिर', C, B - 204.5);
      for (let i = 0; i < 17; i++) {
        g.fillStyle = '#fffdf7';
        g.beginPath();
        g.arc(C - 106 + i * 13.2, B - 302, 5.4, PI, 0);
        g.fill();
      }
      bangla(g, C, B - 304, 88, 50);
      this.y = y;
    });
    layer(
      'front',
      0.02,
      (g) => {
        seed = 30;
        paving(g, B, '#cdbfae', '#a4917f');
        for (const d of [-1, 1]) {
          poly(
            g,
            [
              [C + d * 150, B + 12],
              [C + d * 690, B + 12],
              [C + d * 1050, B + 92],
              [C + d * 250, B + 92],
            ],
            '#5d8238',
          );
          for (let i = 0; i < 2600; i++) {
            const v = rnd(),
              y = B + 13 + v * 78,
              x = C + d * lerp(lerp(152, 252, v), lerp(690, 1040, v), rnd());
            line(
              g,
              [
                [x, y],
                [x + rr(-1, 1), y - rr(2, 5)],
              ],
              1,
              pick(['#6d9440', '#4c6f2c', '#84a84e']),
            );
          }
          for (let i = 0; i < 30; i++) {
            const u = i / 29;
            const x = C + d * lerp(170, 700, u);
            leafClump(g, x, B + 12, 8, GREEN, 14, 2);
            if (i % 2) dot(g, x, B + 7, 2.6, pick(['#e88a1e', '#e0482e', '#f2c12e', '#d9568a']));
          }
        }
        for (const [u, s] of [
          [-0.36, 1],
          [0.37, 1],
          [0.3, 0.9],
        ])
          stall(g, C + u * VW, B + 112, s);
      },
      { ground: 1 },
    );
    lamp(
      'flood',
      ['pal', 'front'],
      [
        [C, B - 150, 400, 1, 1],
        [C, B - 40, 120, 1, 1.2],
        [C - 300, B - 110, 330, 0.9, 0.8],
        [C + 300, B - 110, 330, 0.9, 0.8],
        [C - 560, B - 110, 280, 0.9, 0.9],
        [C + 560, B - 110, 280, 0.9, 0.9],
        [C, B + 30, 700, 0.5, 0.24],
      ],
      '#ffd9a2',
    );
  },
  draw(t) {
    const C = VW / 2,
      B = B3,
      n = L.night,
      h = L.hr;
    sky(t);
    if (DUR(h, 5.6, 18, 0.4) > 0.2) flock(t, 200, 1, 180, 30, 11, birds());
    put('back');
    mist(HZ + 10, 140, L.fog * 1.1, 4, t);
    put('pal');
    put('front');
    const on = n * (h >= 23 || h < 4 ? 0.4 : 1);
    shine('flood', on);
    putWin();
    // festival lights: strings that breathe through colours
    if (n > 0.25) {
      X.globalCompositeOperation = 'lighter';
      const y = this.y,
        cs = ['255,70,80', '255,190,60', '70,220,130', '90,150,255', '235,90,220'];
      const put_ = (x, yy, i) => {
        const c = cs[floor(i * 0.25 + t * 0.55) % 5],
          a = n * on * (0.55 + 0.45 * sin(t * 2.2 + i * 0.5));
        X.fillStyle = `rgba(${c},${a})`;
        X.fillRect(x - 1.5, yy - 1.5, 3, 3);
        if (i % 4 === 0) glow(x, yy, 13, c, a * 0.36);
      };
      for (let i = 0; i < 116; i++) {
        const x = C - 640 + i * 11.1;
        if (abs(x - C) > 122) for (const o of [0, 74, 148]) put_(x, y + o - 1, i + o);
      }
      for (let i = 0; i < 44; i++) {
        const a = PI + (i / 43) * PI;
        put_(C + cos(a) * 74, B - 134 + sin(a) * 66, i);
      }
      for (let i = 0; i < 20; i++) for (const d of [-1, 1]) put_(C + d * 112, B - i * 15, i * 2);
      X.globalCompositeOperation = 'source-over';
    }
    // flags over the domes
    for (const [x, y] of [
      [C, B - 394],
      [C - 640, B - 352],
      [C + 640, B - 352],
    ]) {
      X.fillStyle = css(litc([224, 92, 28], 1 + n * 0.4));
      X.beginPath();
      X.moveTo(x, y);
      X.quadraticCurveTo(x + 13, y - 4 + sin(t * 4) * 3, x + 27, y + 5 + sin(t * 4 + 1) * 4);
      X.quadraticCurveTo(x + 13, y + 8 + sin(t * 4) * 3, x, y + 13);
      X.fill();
    }
    pigeons(t, C - 60, 856, 190, 40, 43);
    if (n < 0.4) pigeons(t, C + 420, 360, 200, 18, 77, 22, 0);
    crowd(
      t,
      [
        [B + 18, 0.78, 18, 1, 12, 3],
        [B + 30, 0.86, 16, -1, 13, 6],
        [B + 104, 1.36, 9, 1, 20, 2],
        [B + 122, 1.5, 6, -1, 22, 11],
      ],
      busy(4.5, 21.5),
    );
    mist(B + 20, 150, L.fog * 0.5, 8, t);
    finish(t);
  },
};
const B3 = 744;
function cusp(g, x, y, w, h) {
  const s = h * 0.42;
  g.beginPath();
  g.moveTo(x - w, y);
  g.lineTo(x - w, y - h + s);
  g.bezierCurveTo(x - w, y - h + s * 0.4, x - w * 0.55, y - h + s * 0.34, x - w * 0.5, y - h + s * 0.3);
  g.bezierCurveTo(x - w * 0.4, y - h + s * 0.1, x - w * 0.12, y - h + s * 0.12, x, y - h);
  g.bezierCurveTo(x + w * 0.12, y - h + s * 0.12, x + w * 0.4, y - h + s * 0.1, x + w * 0.5, y - h + s * 0.3);
  g.bezierCurveTo(x + w * 0.55, y - h + s * 0.34, x + w, y - h + s * 0.4, x + w, y - h + s);
  g.lineTo(x + w, y);
  g.fill();
}
function dome(g, x, y, r, h, c) {
  const q = g.createRadialGradient(x - r * 0.35, y - h * 0.6, 2, x, y - h * 0.35, r * 1.5);
  q.addColorStop(0, '#ffffff');
  q.addColorStop(0.5, c);
  q.addColorStop(1, '#b9b0a4');
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(x - r * 0.86, y);
  g.bezierCurveTo(x - r * 1.28, y - h * 0.42, x - r * 0.55, y - h * 0.82, x, y - h);
  g.bezierCurveTo(x + r * 0.55, y - h * 0.82, x + r * 1.28, y - h * 0.42, x + r * 0.86, y);
  g.fill();
  for (let i = -3; i < 4; i++) {
    g.strokeStyle = 'rgba(120,104,92,.22)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y - h);
    g.quadraticCurveTo(x + i * r * 0.44, y - h * 0.55, x + i * r * 0.27, y);
    g.stroke();
  }
  g.fillStyle = '#e2b458';
  g.fillRect(x - r * 0.9, y - 3, r * 1.8, 4);
  gajur(g, x, y - h + 2, max(6, r * 0.26));
}
function bangla(g, x, y, w, h) {
  const q = g.createLinearGradient(0, y - h, 0, y);
  q.addColorStop(0, '#fffdf8');
  q.addColorStop(1, '#cfc7ba');
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(x - w, y + 4);
  g.quadraticCurveTo(x - w * 0.86, y - h * 0.82, x, y - h);
  g.quadraticCurveTo(x + w * 0.86, y - h * 0.82, x + w, y + 4);
  g.quadraticCurveTo(x, y - h * 0.3, x - w, y + 4);
  g.fill();
  g.fillStyle = '#ece5d6';
  g.beginPath();
  g.moveTo(x - w * 0.9, y + 4);
  g.quadraticCurveTo(x, y - h * 0.28, x + w * 0.9, y + 4);
  g.lineTo(x + w * 0.9, y + 8);
  g.lineTo(x - w * 0.9, y + 8);
  g.fill();
  for (let i = -5; i < 6; i++) {
    g.strokeStyle = 'rgba(130,110,96,.2)';
    g.beginPath();
    g.moveTo(x + i * w * 0.03, y - h);
    g.quadraticCurveTo(x + i * w * 0.17, y - h * 0.7, x + i * w * 0.17, y - h * 0.2 + abs(i) * h * 0.03);
    g.stroke();
  }
  g.strokeStyle = '#e2b458';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(x - w, y + 4);
  g.quadraticCurveTo(x, y - h * 0.3, x + w, y + 4);
  g.stroke();
  for (const d of [-0.24, 0, 0.24]) gajur(g, x + d * w, y - h * (1 - abs(d) * 0.16) + 2, d ? w * 0.09 : w * 0.13);
}
function chhatri(g, x, y, s, i) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#efe9dc';
  g.fillRect(-23, -5, 46, 6);
  for (const a of [-17, -6, 6, 17])
    line(
      g,
      [
        [a, -5],
        [a, -31],
      ],
      3,
      '#f4efe4',
    );
  g.fillStyle = 'rgba(70,54,50,.4)';
  g.fillRect(-16, -29, 32, 24);
  for (const a of [-17, -6, 6, 17])
    line(
      g,
      [
        [a, -5],
        [a, -31],
      ],
      3,
      '#f8f4ea',
    );
  g.fillStyle = '#fffaf0';
  g.fillRect(-24, -35, 48, 5);
  g.restore();
  dome(g, x, y - 34 * s, 18 * s, 28 * s, '#f4efe4');
}
function tower(g, x, B, s, ytop) {
  const w = 30 * s,
    t = ytop - 26 * s;
  const q = g.createLinearGradient(x - w, 0, x + w, 0);
  q.addColorStop(0, '#c9c1b5');
  q.addColorStop(0.35, '#fffdf8');
  q.addColorStop(0.7, '#f0eadf');
  q.addColorStop(1, '#bdb4a8');
  g.fillStyle = q;
  g.fillRect(x - w, t, w * 2, B - t);
  for (const a of [-0.42, 0.42])
    line(
      g,
      [
        [x + a * w, t],
        [x + a * w, B],
      ],
      1,
      'rgba(110,96,88,.28)',
    );
  const n = floor((B - t) / 62);
  for (let i = 0; i < n; i++) {
    const y = B - 10 - (i * (B - t - 12)) / n;
    g.fillStyle = ['#e7c98a', '#e9b5ae', '#b5cfe0', '#c9dcb8'][i % 4];
    cusp(g, x, y, w * 0.36, 40 * s);
    g.fillStyle = '#54423c';
    cusp(g, x, y, w * 0.26, 35 * s);
    win(g, x - w * 0.2, y - 26 * s, w * 0.4, 24 * s, '#ffd99a');
  }
  for (let y = B - 62; y > t; y -= 62) {
    g.fillStyle = '#fffdf7';
    g.fillRect(x - w - 3, y, w * 2 + 6, 4);
  }
  g.fillStyle = '#fffdf7';
  g.fillRect(x - w - 6, t - 5, w * 2 + 12, 7);
  for (const a of [-0.8, -0.28, 0.28, 0.8])
    line(
      g,
      [
        [x + a * w, t - 5],
        [x + a * w, t - 29 * s],
      ],
      3 * s,
      '#f8f4ea',
    );
  g.fillStyle = 'rgba(70,54,50,.35)';
  g.fillRect(x - w * 0.8, t - 28 * s, w * 1.6, 23 * s);
  for (const a of [-0.8, -0.28, 0.28, 0.8])
    line(
      g,
      [
        [x + a * w, t - 5],
        [x + a * w, t - 29 * s],
      ],
      2.6 * s,
      '#f8f4ea',
    );
  g.fillStyle = '#fffaf0';
  g.fillRect(x - w - 5, t - 33 * s, w * 2 + 10, 5 * s);
  dome(g, x, t - 32 * s, w * 0.92, 44 * s, '#f4efe4');
}
function stall(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#7a5a3c';
  g.fillRect(-42, -24, 84, 24);
  for (let i = 0; i < 34; i++)
    dot(g, rr(-38, 38), -26 + rr(-4, 2), rr(2, 4), pick(['#e88a1e', '#f2b52e', '#c9302e', '#e0568a', '#f0e2c0']));
  for (const a of [-40, 40])
    line(
      g,
      [
        [a, -4],
        [a, -66],
      ],
      2.6,
      '#5a412b',
    );
  poly(
    g,
    [
      [-50, -62],
      [50, -62],
      [38, -80],
      [-38, -80],
    ],
    pick(['#c2412f', '#2f6b8a', '#d99a2c']),
  );
  for (let i = -44; i < 50; i += 16)
    poly(
      g,
      [
        [i, -62],
        [i + 8, -62],
        [i + 7, -80 + 8],
        [i + 1, -72],
      ],
      'rgba(255,245,225,.75)',
    );
  g.restore();
}
