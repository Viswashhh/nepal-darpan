/* ---------- PHEWA AND MACHHAPUCHHRE ---------- */
{
  const e = [28.2005, 83.957],
    p = (la, ln) => km(e[0], e[1], la, ln),
    sg = (a, h1, b, h2, s, r) => [...p(...a), h1, ...p(...b), h2, s, r];
  const M = [28.495, 83.9493],
    AS = [28.5181, 83.806],
    HI = [28.513, 83.83],
    A1 = [28.5961, 83.8203],
    A3 = [28.585, 83.9908],
    A4 = [28.5378, 84.0828],
    A2 = [28.5358, 84.122],
    LJ = [28.4847, 84.1847];
  PL.phewa = {
    g: 'n',
    ne: 'फेवाताल र माछापुच्छ्रे',
    at: 'पोखरा',
    lat: 28.2005,
    lng: 83.957,
    vc: 6,
    fov: 54,
    hz: 556,
    mist: 0.8,
    WL: 590,
    build() {
      const WL = this.WL;
      terrain('far', {
        eye: 0.8,
        vex: 1.2,
        zn: 13,
        zf: 52,
        haze: 125,
        step: 1.006,
        rough: 0.16,
        rib: 0.62,
        block: 0.6,
        base: (x, z) => 0.5 + min(3.1, max(0, z - 13) * 0.16) + fbm(x * 0.35, z * 0.35) * 0.9,
        segs: [
          sg(M, 6.993, [28.4905, 83.9505], 6.55, 2.1, 0.4),
          sg([28.4905, 83.9505], 6.55, [28.4875, 83.9525], 6.62, 2.0, 0.4),
          sg([28.4875, 83.9525], 6.6, [28.455, 83.972], 4.5, 1.15, 0.35),
          sg(M, 6.9, [28.506, 83.935], 5.7, 1.6, 0.3),
          sg([28.506, 83.935], 5.7, [28.505, 83.9], 5.3, 1.1, 0.2),
          sg(M, 6.85, [28.487, 83.925], 4.6, 1.5, 0.4),
          sg(AS, 7.219, HI, 6.441, 1.15, 0.2),
          sg(AS, 7.2, [28.49, 83.79], 5.2, 1.0, 0.3),
          sg(HI, 6.44, [28.47, 83.85], 4.4, 0.95, 0.3),
          sg(A1, 7.7, [28.56, 83.815], 6.3, 1.1, 0.2),
          sg(A1, 7.6, [28.6, 83.87], 6.4, 1.1, 0.2),
          sg([28.6, 83.87], 6.3, [28.59, 83.95], 5.9, 1.0, 0.2),
          sg([28.585, 83.965], 5.9, A3, 7.45, 1.05, 0.2),
          sg(A3, 7.45, [28.565, 84.03], 6.2, 1.05, 0.2),
          sg([28.565, 84.03], 6.2, A4, 7.4, 1.05, 0.2),
          sg(A4, 7.4, [28.538, 84.1], 6.75, 1.05, 0.2),
          sg([28.538, 84.1], 6.75, A2, 7.937, 1.3, 0.25),
          sg(A2, 7.93, [28.515, 84.15], 5.9, 1.25, 0.3),
          sg([28.515, 84.15], 5.7, LJ, 6.983, 1.0, 0.2),
          sg(LJ, 6.98, [28.45, 84.24], 4.8, 1.0, 0.3),
          sg(A3, 7.3, [28.52, 84.0], 4.6, 0.9, 0.3),
          sg(A4, 7.2, [28.48, 84.075], 4.2, 0.85, 0.35),
          sg(A2, 7.7, [28.49, 84.11], 4.5, 0.95, 0.35),
        ],
        mat(h, ny, x, z, rk) {
          const n = fbm(x * 2.3, z * 2.3, 3);
          if (h > 4.1 + n * 0.6) rgb(104 + n * 36, 98 + n * 32, 100 + n * 30);
          else rgb(58 + n * 24, 78 + n * 24, 58 + n * 16);
          snowOn(ss(0.28, 0.56, ss(0.4, 0.6, ny + (n - 0.5) * 0.5 - rk * 0.22 + 0.08) * ss(4.5, 5.4, h + n * 0.9)));
        },
      });
      terrain('hills', {
        eye: 0.8,
        zn: 1.2,
        zf: 15,
        haze: 26,
        step: 1.008,
        rough: 0.1,
        rib: 1.5,
        block: 0,
        base: (x, z) => 0.765 + max(0, z - 2.2) * 0.012 + fbm(x * 0.9, z * 0.9, 4) * 0.22 * ss(1.5, 4, z),
        segs: [
          [-6, 2.6, 1.5, -2.9, 4.0, 1.46, 0.4, 0],
          [-2.9, 4.0, 1.46, -1.3, 4.7, 1.22, 0.38, 0],
          [-1.3, 4.7, 1.22, 0.6, 5.6, 1.02, 0.32, 0],
          [2.2, 7.4, 1.1, 6.5, 8.2, 1.42, 0.3, 0],
          [-4, 8.5, 1.85, 0, 11, 1.35, 0.28, 0],
          [0, 12, 1.38, 4, 12.5, 1.6, 0.28, 0],
          [4, 12.5, 1.6, 9, 12, 2.0, 0.3, 0],
        ],
        mat(h, ny, x, z) {
          const n = vn(x * 26, z * 26),
            m = fbm(x * 3, z * 3, 3);
          if (m > 0.6 && h < 1.35) {
            const u = (h * 42) % 1;
            rgb(148 + n * 30 - u * 30, 150 + n * 24 - u * 24, 84);
          } else rgb(38 + n * 46 + m * 20, 62 + n * 50 + m * 22, 34 + n * 20);
        },
      });
      layer('town', 0.22, (g) => {
        seed = 14;
        for (let i = 0; i < 150; i++) {
          const x = VW * (0.6 + 0.42 * rnd() ** 0.8),
            y = WL - 1 - rnd() ** 1.6 * 30,
            w = rr(7, 17),
            h = rr(7, 20);
          g.fillStyle = pick(['#e8dfd0', '#d9c4a4', '#c98f72', '#b7c6cc', '#f2ede2', '#d6a27c']);
          g.fillRect(x, y - h, w, h);
          g.fillStyle = 'rgba(40,40,50,.5)';
          for (let q = y - h + 3; q < y - 3; q += 5)
            for (let a = x + 2; a < x + w - 2; a += 4.4) g.fillRect(a, q, 2.2, 2.6);
          win(g, x + 2, y - h + 3, 2.4, 2.8, '#ffd894');
          win(g, x + w * 0.55, y - h * 0.55, 2.4, 2.8, '#ffcb80');
        }
        g.globalCompositeOperation = 'destination-over';
        g.fillStyle = '#46663a';
        g.fillRect(0, WL - 16, VW, 20);
        g.globalCompositeOperation = 'source-over';
        treeLine(g, WL + 1, 30, GREEN, -10, VW * 0.62, 1.6);
        treeLine(g, WL + 1, 24, GREEN, VW * 0.6, VW + 10, 1);
        g.clearRect(0, WL, VW, VH);
      });
      layer('isle', 0.07, (g) => {
        seed = 26;
        const x = VW * 0.7,
          y = WL + 17;
        ell(g, x, y, 92, 8, '#6a5a48');
        ell(g, x, y - 2, 88, 6, '#a08a72');
        bigTree(g, x - 46, y - 1, 104, GREEN);
        bigTree(g, x + 52, y - 1, 92, GREEN);
        bricks(g, x - 15, y - 32, 30, 29, '#b5563a', 3);
        g.fillStyle = '#2a170e';
        g.fillRect(x - 5, y - 22, 10, 19);
        win(g, x - 5, y - 22, 10, 18, '#ffc06a');
        WIN[WIN.length - 1][5] = 0.02;
        pagodaRoof(g, x, y - 31, 12, 29, 16);
        bricks(g, x - 9, y - 56, 18, 10, '#b5563a', 3);
        pagodaRoof(g, x, y - 55, 3, 19, 15, true);
        gajur(g, x, y - 69, 7);
        for (let i = -70; i < 74; i += 9)
          line(
            g,
            [
              [x + i, y - 3],
              [x + i, y - 11],
            ],
            1.2,
            '#d9d2c4',
          );
        line(
          g,
          [
            [x - 72, y - 10],
            [x + 72, y - 10],
          ],
          1.3,
          '#d9d2c4',
        );
      });
      layer('bank', 0.02, (g) => {
        seed = 36;
        bigTree(g, VW * -0.005, VH - 10, 470, GREEN);
        treeLine(g, VH + 10, 150, GREEN, VW * 0.955, VW + 40, 0.5);
        for (let i = 0; i < 900; i++) {
          const e = rnd() < 0.5,
            x = e ? VW * 0.24 * rnd() ** 1.4 : VW * (1 - 0.16 * rnd() ** 1.4),
            q = e ? 1 - x / (VW * 0.24) : 1 - (VW - x) / (VW * 0.16),
            y = VH + 6 - rnd() * 46 * q;
          line(
            g,
            [
              [x, y],
              [x + rr(-9, 9), y - rr(14, 40)],
            ],
            rr(1, 2.2),
            pick(['#4d722d', '#668a3a', '#3a5a24', '#86a34c']),
          );
        }
      });
      lamp('isle', ['isle'], [[VW * 0.7, WL - 6, 96, 0.9, 0.7]], '#ffbf74');
      this.bo = [
        [0.3, 664, 0.95, 1, '#2f7fc4', 1],
        [0.43, 634, 0.68, -1, '#d9412f', 1],
        [0.555, 690, 1.12, 1, '#e8b52e', 1],
        [0.23, 742, 1.5, 1, '#3c9a5a', 0],
        [0.345, 772, 1.62, -1, '#d9568a', 0],
        [0.47, 790, 1.72, 1, '#3aa0b8', 0],
        [0.8, 650, 0.75, -1, '#e8842e', 1],
      ];
    },
    draw(t) {
      const WL = this.WL,
        n = L.night;
      sky(t);
      putT('far');
      mist(HZ - 128, 60, 0.3 * L.c + L.fog * 0.7, 3, t);
      putT('hills');
      mist(HZ - 16, 70, L.fog * 1.2, 4, t, 500);
      if (DUR(L.hr, 5.6, 18, 0.4) > 0.2) flock(t, 250, 1, 200, 30, 9, birds());
      if (L.night > 0.3)
        for (let i = 0; i < 24; i++) {
          const x = VW * fr(i * 0.618 + 0.13),
            y = WL - 34 - fr(i * 0.7548) * 72,
            a = L.night * (0.35 + 0.4 * fr(i * 0.31));
          X.fillStyle = `rgba(255,204,130,${a})`;
          X.fillRect(x, y, 1.7, 1.7);
        }
      put('town');
      putWin();
      put('isle');
      shine('isle', n * 0.9);
      water(t, WL, [18, 62, 66], [60, 112, 128], 0.6, 0.8);
      put2('isle', WL - 120, 150);
      shine('isle', n * 0.9);
      if (n > 0.3) {
        X.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 26; i++) {
          const x = VW * (0.61 + 0.39 * ((i * 0.618) % 1)),
            a = n * 0.34 * (0.6 + 0.4 * sin(t * 2 + i * 2)) * (winC.f || 0.1);
          const q = X.createLinearGradient(0, WL, 0, WL + 70);
          q.addColorStop(0, `rgba(255,200,120,${a})`);
          q.addColorStop(1, 'rgba(255,180,90,0)');
          X.fillStyle = q;
          X.fillRect(x + sin(t * 1.7 + i) * 1.5, WL, 2.4, 70);
        }
        X.globalCompositeOperation = 'source-over';
      }
      const day = busy(6, 18.6);
      this.bo.forEach((b, i) => {
        const mv = b[5] && day > 0.3,
          x = mv
            ? ((((b[0] * VW + t * 4.2 * b[3] * b[2] + i * 50) % (VW * 0.9)) + VW * 0.9) % (VW * 0.9)) + VW * 0.05
            : b[0] * VW + sin(t * 0.22 + i) * 5;
        if (b[5] && !mv) return;
        const y = b[1] + sin(t * 0.9 + i * 1.7) * 1.3 * b[2],
          s = b[2];
        X.save();
        X.globalAlpha = 0.32;
        X.translate(x, y + 9 * s);
        X.scale(1, -0.55);
        tintAt((g) => doonga(g, 0, 0, s, b[3], b[4], mv, t + i), s);
        X.restore();
        X.save();
        X.translate(x, y);
        X.rotate(sin(t * 0.8 + i) * 0.012);
        tintAt((g) => doonga(g, 0, 0, s, b[3], b[4], mv, t + i), s);
        X.restore();
      });
      mist(WL + 30, 90, L.fog * 1.1, 7, t, 900);
      put('bank');
      finish(t);
    },
  };
}
function put2(n, y, h) {
  const s = LY[n].lit;
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.drawImage(s, 0, y * k, W, h * k, 0, y * k, W, h * k);
  X.setTransform(k, 0, 0, k, 0, 0);
}
function tintAt(fn, s) {
  tint((g) => fn(g), -100 * s, -64 * s, 200 * s, 84 * s);
}
function doonga(g, x, y, s, d, c, row, t) {
  g.save();
  g.scale(s * d, s);
  g.fillStyle = '#5a3b26';
  g.beginPath();
  g.moveTo(-84, -13);
  g.quadraticCurveTo(-60, 9, 0, 9);
  g.quadraticCurveTo(60, 9, 88, -16);
  g.quadraticCurveTo(50, -4, 0, -3);
  g.quadraticCurveTo(-54, -4, -84, -13);
  g.fill();
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-85, -14);
  g.quadraticCurveTo(-58, 2, 0, 3);
  g.quadraticCurveTo(58, 2, 90, -17);
  g.lineTo(84, -8);
  g.quadraticCurveTo(56, 7, 0, 7);
  g.quadraticCurveTo(-56, 7, -79, -6);
  g.fill();
  g.strokeStyle = 'rgba(255,250,235,.75)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-82, -10);
  g.quadraticCurveTo(-56, 4.5, 0, 5);
  g.quadraticCurveTo(57, 4.5, 87, -12);
  g.stroke();
  g.fillStyle = '#3a2618';
  g.beginPath();
  g.ellipse(0, -5, 62, 3.4, 0, 0, TAU);
  g.fill();
  for (const a of [-34, 0, 34]) {
    g.fillStyle = '#9a7048';
    g.fillRect(a - 5, -9, 10, 4);
  }
  if (row) {
    for (const [a, q, h] of [
      [-36, '#c2562a', '#17110e'],
      [6, '#2f6a8a', '#17110e'],
      [30, '#d9d2c0', '#17110e'],
    ]) {
      poly(
        g,
        [
          [a - 7, -7],
          [a + 7, -7],
          [a + 5, -25],
          [a - 5, -25],
        ],
        q,
      );
      ell(g, a + 1, -30, 4, 4.6, '#8a5a3c');
      g.fillStyle = h;
      g.beginPath();
      g.arc(a, -31.5, 4.5, PI * 0.7, PI * 1.95);
      g.fill();
    }
    const q = sin(t * 1.7);
    line(
      g,
      [
        [-40, -19],
        [-52 + q * 6, -12],
      ],
      2.6,
      '#8a5a3c',
    );
    line(
      g,
      [
        [-46 + q * 4, -30],
        [-60 + q * 13, 8],
      ],
      2.2,
      '#b98d5a',
    );
    ell(g, -61 + q * 13, 9, 2.6, 6, '#b98d5a', 0.3);
  } else {
    line(
      g,
      [
        [-50, -7],
        [46, -15],
      ],
      2.2,
      '#b98d5a',
    );
  }
  g.restore();
}

/* ---------- TILICHO ---------- */
PL.tilicho = {
  g: 'n',
  ne: 'तिलिचो ताल',
  at: 'मनाङ · ४९१९ मि.',
  lat: 28.69,
  lng: 83.868,
  vc: 240,
  fov: 66,
  hz: 520,
  mist: 0,
  high: 0.8,
  WL: 566,
  build() {
    const WL = this.WL,
      v = (x, z) => {
        const c = cos(VC * R),
          s = sin(VC * R);
        return [x * c + z * s, -x * s + z * c];
      },
      S = (a, h1, b, h2, sl, r) => [...v(...a), h1, ...v(...b), h2, sl, r];
    terrain('far', {
      eye: 4.99,
      zn: 2.0,
      zf: 26,
      haze: 120,
      step: 1.006,
      rough: 0.055,
      rib: 1.35,
      jag: 0.42,
      block: 1.2,
      base: (x, z) =>
        4.9 +
        ss(2.5, 6.8, z + x * 0.1 + fbm(x * 0.55 + 3, z * 0.3) * 1.5) * 0.6 +
        (1 - rdg(x * 1.1 + z * 0.12, z * 0.22, 3)) * -0.16 * ss(2.8, 4.2, z),
      segs: [
        S([-1.1, 7.6], 7.134, [-3.4, 6.4], 6.75, 1.05, 0.15),
        S([-3.4, 6.4], 6.75, [-6.4, 5.2], 7.0, 1.0, 0.1),
        S([-6.4, 5.2], 7.0, [-9, 3], 6.6, 1, 0.1),
        S([-1.1, 7.6], 7.134, [0.9, 8.4], 6.55, 1.0, 0.2),
        S([0.9, 8.4], 6.55, [2.8, 10.8], 6.9, 0.95, 0.2),
        S([2.8, 10.8], 6.95, [4.4, 11.5], 6.35, 1, 0.3),
        S([4.4, 11.5], 6.35, [6.2, 12.5], 7.02, 1.05, 0.3),
        S([-1.1, 7.6], 7.1, [-1.2, 5.2], 5.75, 0.95, 0.2),
        S([-3.4, 6.4], 6.7, [-3.2, 4.7], 5.6, 0.9, 0.15),
        S([0.9, 8.4], 6.5, [0.7, 6.0], 5.5, 0.85, 0.3),
        S([6.2, 6.2], 5.95, [3.5, 5.2], 5.42, 0.55, 0.7),
        S([6.2, 6.2], 5.95, [9, 4.5], 6.1, 0.55, 0.8),
        S([-6, 5], 6.8, [-5.2, 3.4], 5.5, 0.8, 0.1),
      ],
      mat(h, ny, x, z, rk) {
        const n = fbm(x * 3.6, z * 3.6, 3),
          w = [1, 1, 0.85, 0.6, 0.2, 0, 0, 0, 0, 0.15, 0.35, 0.7][L.mth],
          sn =
            ss(0.42, 0.66, ny + (n - 0.5) * 0.62 - rk * 0.34 + 0.1) * ss(5.75 - w * 0.75, 6.15 - w * 0.6, h + n * 0.35),
          f = fbm(x * 22, z * 7, 3),
          q = fbm(x * 2, h * 34, 2);
        rgb(108 + f * 52 + q * 26, 92 + f * 42 + q * 20, 80 + f * 32 + q * 14);
        snowOn(
          max(ss(0.25, 0.6, sn), w * 0.8 * ss(0.5, 0.7, fbm(x * 7, z * 5, 4) + (h - 5.15) * 0.3) * ss(0.5, 0.8, ny)),
        );
      },
    });
    layer(
      'near',
      0.03,
      (g) => {
        seed = 70;
        const top = (x) => VH - 108 + sin(x * 0.0043 + 1) * 34 + sin(x * 0.013) * 9 - ss(0.62, 1, x / VW) * 84;
        g.fillStyle = '#8d7a66';
        g.beginPath();
        g.moveTo(-5, VH);
        for (let x = -5; x < VW + 20; x += 8) g.lineTo(x, top(x) + rr(-1.5, 1.5));
        g.lineTo(VW + 20, VH);
        g.fill();
        for (let i = 0; i < 3600; i++) {
          const x = rr(-5, VW + 5),
            y = top(x) + rnd() ** 1.3 * 160,
            q = clamp((y - top(x)) / 130);
          ell(
            g,
            x,
            y,
            rr(1.4, 7) * (q + 0.35),
            rr(0.7, 3) * (q + 0.35),
            pick(['#a5917a', '#75645a', '#9b8770', '#665850', '#b8a68e', '#84705e']),
          );
        }
        for (let i = 0; i < 44; i++) {
          const x = rr(0, VW),
            q = rnd();
          rock(
            g,
            x,
            top(x) + 12 + q * 90,
            4 + q * 20,
            pick([
              [132, 116, 102],
              [112, 102, 96],
              [146, 128, 108],
            ]),
          );
        }
        const w = [1, 1, 0.8, 0.4, 0, 0, 0, 0, 0, 0, 0.35, 0.8][L.mth];
        for (let i = 0; i < 70 * w; i++) {
          const x = rr(0, VW),
            q = rnd() ** 1.4;
          patch(g, x, top(x) + 8 + q * 110, rr(20, 70) * (q + 0.5), rr(3, 9) * (q + 0.5));
        }
        // cairn
        const cx = VW * 0.8,
          cy = top(VW * 0.8) + 8;
        [
          [0, 0, 24],
          [-16, 2, 17],
          [17, 3, 18],
          [2, -17, 18],
          [-3, -32, 14],
          [3, -45, 11],
          [0, -56, 8],
        ].forEach((a) => rock(g, cx + a[0], cy + a[1], a[2], [128, 114, 102]));
        this.cn = [cx, cy - 62];
      },
      { ground: 1 },
    );
    this.ice = [0.95, 1, 0.95, 0.75, 0.25, 0, 0, 0, 0, 0, 0.05, 0.5][L.mth];
    seed = 81;
    this.fl = [];
    for (let i = 0; i < 120; i++)
      this.fl.push([rr(-0.05, 1.05), rnd() ** 1.7, rr(0.5, 1.7), rr(0, 9), floor(rr(5, 9))]);
  },
  draw(t) {
    const WL = this.WL;
    sky(t);
    putT('far');
    mist(HZ - 150, 70, 0.42 * L.c, 3, t);
    mist(HZ - 60, 60, 0.3 * L.c, -2, t, 700);
    water(t, WL, [4, 44, 86], [22, 104, 150], 0.72, 1.05 * (1 - this.ice * 0.45));
    if (this.ice > 0.02) {
      const c = litc([226, 238, 248]),
        n = this.ice;
      for (const [u, v, s, p, m] of this.fl) {
        if (p * 0.111 > n * 1.05) continue;
        const y = WL + 3 + v * 300,
          q = (y - WL) / 330,
          x = u * VW + sin(t * 0.05 + p) * 5,
          w = (24 + q * 170) * s,
          h = (1.6 + q * 17) * s;
        X.fillStyle = css(c, 0.8);
        X.beginPath();
        for (let i = 0; i < m; i++) {
          const a = (i / m) * TAU + p,
            r = 0.75 + 0.3 * sin(p * 7 + i * 2.4);
          i ? X.lineTo(x + cos(a) * w * r, y + sin(a) * h * r) : X.moveTo(x + cos(a) * w * r, y + sin(a) * h * r);
        }
        X.closePath();
        X.fill();
        X.strokeStyle = css(litc([150, 190, 214]), 0.6);
        X.lineWidth = 0.8 + q;
        X.stroke();
      }
    }
    put('near');
    const [cx, cy] = this.cn;
    flags(t, cx, cy, VW * 0.6, VH - 62, 14, 26, 15, 1);
    flags(t, cx, cy, VW * 1.02, VH - 250, 20, 26, 15, 3);
    flags(t, cx, cy + 3, VW * 0.93, VH - 24, 12, 17, 16, 2);
    if (DUR(L.hr, 6, 17.5, 0.5) > 0.2) {
      const x = VW * (0.3 + 0.24 * sin(t * 0.045)),
        y = 210 + sin(t * 0.071) * 70;
      eagle(x, y, 1.2, cos(t * 0.045) > 0 ? 1 : -1, t);
    }
    snow(t);
    finish(t);
  },
};
function eagle(x, y, s, d, t) {
  const f = sin(t * 0.9) > 0.8 ? sin(t * 8) * 6 : sin(t * 0.6) * 1.5;
  X.fillStyle = css(litc([58, 46, 38]));
  X.beginPath();
  X.moveTo(x - 34 * s, y - 5 * s - f);
  X.quadraticCurveTo(x - 14 * s, y - 7 * s, x - 4 * s, y - 2 * s);
  X.lineTo(x + 4 * s, y - 2 * s);
  X.quadraticCurveTo(x + 14 * s, y - 7 * s, x + 34 * s, y - 5 * s - f);
  X.quadraticCurveTo(x + 16 * s, y + 1 * s, x + 5 * s, y + 3 * s);
  X.lineTo(x + d * 2 * s, y + 10 * s);
  X.lineTo(x - 5 * s, y + 3 * s);
  X.quadraticCurveTo(x - 16 * s, y + 1 * s, x - 34 * s, y - 5 * s - f);
  X.fill();
}
function snow(t) {
  const c = wx.code;
  if (!((c >= 71 && c <= 77) || c === 85 || c === 86)) return;
  const n = c === 71 ? 160 : 330;
  X.fillStyle = css(mix(L.haze, [255, 255, 255], 0.75), 0.85);
  for (let i = 0; i < n; i++) {
    const z = 0.5 + ((i * 37) % 10) / 10,
      x = ((i * 397.3 + t * (8 + wx.wind) * z + sin(t * 0.8 + i) * 16) % (VW + 40)) - 20,
      y = ((i * 211.7 + t * 46 * z) % (VH + 30)) - 15;
    X.beginPath();
    X.arc(x, y, 1.1 + z * 1.5, 0, TAU);
    X.fill();
  }
}

/* ---------- EVEREST FROM KALA PATTHAR ---------- */
{
  const e = [27.9956, 86.8283],
    p = (la, ln) => km(e[0], e[1], la, ln);
  const E_ = [...p(27.9881, 86.925)],
    Q_ = (a, h1, b, h2, s, r) => [...a, h1, ...b, h2, s, r];
  const WS = [6.45, -0.25],
    LL = [5.3, 0.55],
    KH = [3.55, 1.35],
    CH = [8.45, 3.25],
    SC = [E_[0] + 0.55, E_[1] - 1.35],
    LO = [...p(27.9617, 86.933)],
    NU = [...p(27.9664, 86.89)],
    N2 = [8.3, -3.55];
  PL.everest = {
    g: 'n',
    ne: 'सगरमाथा',
    at: 'सोलुखुम्बु · ८८४८.८६ मि.',
    lat: 27.9956,
    lng: 86.8283,
    vc: 101,
    fov: 62,
    hz: 660,
    mist: 0,
    high: 1,
    build() {
      terrain('far', {
        eye: 5.63,
        zn: 0.9,
        zf: 24,
        haze: 150,
        step: 1.006,
        rough: 0.13,
        rib: 1.15,
        block: 1.6,
        base: (x, z) => 5.16 + ss(3.2, 5.6, z) * 0.45 + fbm(x * 2.2, z * 2.2, 4) * 0.2,
        segs: [
          Q_(E_, 8.849, [7.75, -0.55], 7.86, 1.22, 0.95),
          Q_([7.75, -0.55], 7.86, WS, 7.28, 1.1, 0.7),
          Q_(WS, 7.27, LL, 6.1, 1.05, 0.5),
          Q_(LL, 6.08, KH, 6.62, 1.0, 0.55),
          Q_(KH, 6.64, [2.9, 2.6], 6.7, 1.0, 0.5),
          Q_([2.9, 2.6], 6.7, [2.2, 4], 6.2, 0.9, 0.5),
          Q_(E_, 8.84, [10.6, 0.25], 8.35, 1.2, 0.9),
          Q_([10.6, 0.25], 8.35, [11.6, 1.6], 7.6, 1.1, 0.7),
          Q_(E_, 8.8, SC, 7.95, 1.2, 0.8),
          Q_(SC, 7.95, LO, 8.516, 1.1, 0.7),
          Q_(LO, 8.5, N2, 7.75, 1.1, 0.4),
          Q_(N2, 7.75, NU, 7.861, 1.15, 0.1),
          Q_(NU, 7.86, [4.7, -3.0], 6.75, 1.12, 0.12),
          Q_([4.7, -3.0], 6.75, [3.2, -2.7], 5.75, 0.95, 0.35),
          Q_(CH, 7.54, [8.9, 1.5], 7.0, 1.05, 0.3),
          Q_(CH, 7.53, [7.2, 3.4], 6.5, 1, 0.3),
          Q_([8.9, 1.5], 7.0, [10.6, 0.25], 8.3, 1.1, 0.5),
          Q_(NU, 7.8, [5.55, -1.95], 6.35, 1.12, 0.15),
          Q_(WS, 7.2, [5.1, -0.75], 5.95, 1.0, 0.7),
          Q_(KH, 6.6, [3.1, 0.35], 5.65, 0.95, 0.6),
        ],
        mat(h, ny, x, z, rk) {
          const n = fbm(x * 4.2, z * 4.2, 3),
            lo = h < 5.62 + n * 0.12;
          if (lo) {
            const q = vn(x * 30, z * 30);
            if (n > 0.6) rgb(196 + q * 40, 206 + q * 36, 216 + q * 30);
            else rgb(112 + q * 44, 104 + q * 40, 98 + q * 36);
            return;
          }
          const sn = ss(0.36, 0.6, ny + (n - 0.5) * 0.62 - rk * 0.3 + 0.13) * ss(5.45, 5.9, h + n * 0.4);
          if (h > 8.12 + n * 0.1 && h < 8.52 + n * 0.1 && z > 8) rgb(118 + n * 36, 100 + n * 32, 82 + n * 26);
          else {
            const s = (h * 7 + n * 1.2) % 1;
            rgb(74 + n * 44 - s * 10, 68 + n * 38 - s * 10, 70 + n * 36 - s * 8);
          }
          snowOn(ss(0.3, 0.58, sn));
        },
      });
      layer(
        'near',
        0.02,
        (g) => {
          seed = 90;
          const top = (x) =>
            VH - 62 - ss(0.3, 0, x / VW) * 150 - ss(0.72, 1, x / VW) * 40 + sin(x * 0.017) * 8 + sin(x * 0.006) * 14;
          g.fillStyle = '#6f6055';
          g.beginPath();
          g.moveTo(-5, VH);
          for (let x = -5; x < VW + 20; x += 8) g.lineTo(x, top(x) + rr(-3, 3));
          g.lineTo(VW + 20, VH);
          g.fill();
          for (let i = 0; i < 210; i++) {
            const x = rr(-10, VW + 10),
              q = rnd();
            rock(
              g,
              x,
              top(x) + 4 + q * 170,
              8 + q * 30 + rnd() * 9,
              pick([
                [126, 110, 98],
                [104, 94, 90],
                [142, 122, 104],
                [92, 84, 82],
              ]),
            );
          }
          for (let i = 0; i < 40; i++) {
            const x = rr(0, VW),
              q = rnd();
            patch(g, x, top(x) + 8 + q * 110, rr(18, 54) * (q + 0.5), rr(3, 9) * (q + 0.5));
          }
          const cx = VW * 0.115,
            cy = top(VW * 0.115) + 4;
          [
            [0, 0, 30],
            [-20, 3, 20],
            [22, 4, 22],
            [2, -22, 23],
            [-5, -40, 17],
            [4, -56, 14],
            [0, -70, 10],
          ].forEach((a) => rock(g, cx + a[0], cy + a[1], a[2], [116, 102, 92]));
          line(
            g,
            [
              [cx, cy - 70],
              [cx + 2, cy - 138],
            ],
            3,
            '#5a4a3c',
          );
          this.cn = [cx + 2, cy - 136];
        },
        { ground: 1 },
      );
    },
    draw(t) {
      sky(t);
      putT('far');
      // the plume that jet winds tear off the summit
      const f = PXD / R,
        ca = cos(VC * R),
        sa = sin(VC * R),
        ex = E_[0] * ca - E_[1] * sa,
        ez = E_[0] * sa + E_[1] * ca,
        sxx = VW / 2 + (f * ex) / ez,
        syy = HZ - (f * (8.849 - 5.63)) / ez,
        lt = ss(-3, 2, L.s.alt),
        pc = mix(mix(L.haze, [255, 255, 255], 0.5 * (1 - L.night)), [255, 170, 110], 0.55 * L.low);
      for (let i = 0; i < 30; i++) {
        const u = (t * 0.035 + i / 30) % 1,
          x = sxx + u * 230 + sin(i * 2.3) * 6,
          y = syy - 2 - u * 34 + sin(t * 0.6 + i * 1.4) * 7 * u,
          r = 5 + u * 40,
          a = 0.17 * (1 - u) * min(1, u * 9) * (0.45 + 0.55 * (1 - L.night));
        const q = X.createRadialGradient(x, y, 0, x, y, r);
        q.addColorStop(0, css(pc, a));
        q.addColorStop(1, css(pc, 0));
        X.fillStyle = q;
        X.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      mist(HZ - 120, 70, 0.4 * L.c, 3, t);
      mist(HZ - 10, 60, 0.25 * L.c, -2, t, 600);
      // base camp glow and climbers' lamps in the icefall in spring
      if (L.night > 0.4 && (L.mth === 3 || L.mth === 4)) {
        X.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 34; i++) {
          const x = VW * 0.47 + ((i * 37) % 60) * 2.6,
            y = HZ + 74 + ((i * 17) % 11);
          glow(x, y, 9, pick2c(i), 0.5);
        }
        X.globalCompositeOperation = 'source-over';
      }
      put('near');
      const [cx, cy] = this.cn;
      flags(t, cx, cy, VW * 0.52, VH - 40, 44, 38, 17, 0);
      flags(t, cx, cy + 4, VW * 0.33, VH - 46, 24, 22, 17, 2);
      flags(t, cx, cy, -20, cy + 60, 10, 9, 17, 4);
      flags(t, cx, cy + 8, VW * 0.24, VH - 30, 16, 14, 17, 1);
      if (DUR(L.hr, 6, 17.5, 0.5) > 0.2) {
        eagle(VW * (0.55 + 0.2 * sin(t * 0.05)), 240 + sin(t * 0.08) * 60, 1, cos(t * 0.05) > 0 ? 1 : -1, t);
      }
      snow(t);
      finish(t);
    },
  };
}
const pick2c = (i) => ['255,190,90', '255,140,60', '250,220,140'][i % 3];
