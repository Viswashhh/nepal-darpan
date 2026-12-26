/* ================= sprites for vehicles: drawn once, lit with the hour ================= */
let SPR = {};
function spr(id, w, h, fn) {
  if (SPR[id]) return;
  const z = k * 1.45,
    b = mk(Math.ceil(w * z), Math.ceil(h * z)),
    g = b.getContext('2d');
  g.scale(z, z);
  g.translate(w / 2, h - 3);
  fn(g);
  SPR[id] = { b, l: mk(b.width, b.height), w, h };
}
function litSpr() {
  for (const i in SPR) {
    const s = SPR[i],
      g = s.l.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, s.l.width, s.l.height);
    g.drawImage(s.b, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = css(mix(L.amb, [150, 118, 84], 0.55 * L.night));
    g.fillRect(0, 0, s.l.width, s.l.height);
    g.globalCompositeOperation = 'source-over';
    if (L.night > 0) {
      g.fillStyle = css([24, 30, 54], 0.12 * L.night);
      g.fillRect(0, 0, s.l.width, s.l.height);
    }
    if (L.fogc) {
      g.fillStyle = css(L.haze, 0.34);
      g.fillRect(0, 0, s.l.width, s.l.height);
    }
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(s.b, 0, 0);
  }
}
function putS(id, x, y, s, d) {
  const q = (d < 0 && SPR[id + '~L']) || SPR[id];
  if (!q) return;
  X.save();
  X.translate(x, y);
  X.scale(d * s, s);
  X.drawImage(q.l, -q.w / 2, -q.h + 3, q.w, q.h);
  X.restore();
}
const wheel = (g, x, r, sp = 0) => {
  g.strokeStyle = '#17161a';
  g.lineWidth = r * 0.24;
  g.beginPath();
  g.arc(x, -r, r * 0.88, 0, TAU);
  g.stroke();
  if (sp) {
    g.lineWidth = 0.6;
    g.strokeStyle = '#8b8b90';
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 8;
      g.beginPath();
      g.moveTo(x + cos(a) * r * 0.8, -r + sin(a) * r * 0.8);
      g.lineTo(x - cos(a) * r * 0.8, -r - sin(a) * r * 0.8);
      g.stroke();
    }
  } else {
    dot(g, x, -r, r * 0.62, '#2a2a30');
    dot(g, x, -r, r * 0.34, '#9a9aa0');
  }
};
const rider = (g, x, y, c, o = {}) => {
  poly(
    g,
    [
      [x - 6, y],
      [x + 4, y],
      [x + 6, y - 20],
      [x - 2, y - 21],
    ],
    c,
  );
  line(
    g,
    [
      [x + 2, y - 17],
      [x + 10, y - 9],
      [x + 16, y - 11],
    ],
    3,
    c,
  );
  line(
    g,
    [
      [x, y - 1],
      [x + 11, y - 2],
      [x + 9, y + 12],
    ],
    4.4,
    o.p || '#33363f',
  );
  ell(g, x + 3, y - 27, 4.3, 4.9, '#8a5a3c');
  if (o.h) {
    g.fillStyle = o.h;
    g.beginPath();
    g.arc(x + 2.6, y - 28, 5.8, PI * 0.75, PI * 2.02);
    g.fill();
  } else {
    g.fillStyle = '#17110e';
    g.beginPath();
    g.ellipse(x + 2, y - 28.4, 5, 4.8, 0, PI * 0.6, PI * 1.9);
    g.fill();
  }
};
const sitP = (g, x, y, c, o = {}) => {
  poly(
    g,
    [
      [x - 6, y],
      [x + 6, y],
      [x + 5, y - 20],
      [x - 5, y - 20],
    ],
    c,
  );
  ell(g, x + 1, y - 25.5, 4, 4.8, o.s || '#8a5a3c');
  g.fillStyle = o.v || '#17110e';
  g.beginPath();
  g.ellipse(x, y - 27, 4.9, 4.8, 0, PI * 0.6, PI * 1.92);
  g.fill();
  if (o.v)
    poly(
      g,
      [
        [x - 4.6, y - 27],
        [x - 7, y - 12],
        [x, y - 16],
        [x - 1, y - 24],
      ],
      o.v,
    );
};
const VEH = {
  erick(id, c) {
    spr(id, 150, 96, (g) => {
      ell(g, 0, 0, 58, 3, 'rgba(0,0,0,.3)');
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-54, -16);
      g.lineTo(-54, -34);
      g.lineTo(28, -34);
      g.lineTo(44, -40);
      g.quadraticCurveTo(56, -34, 57, -14);
      g.lineTo(-54, -12);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.fillRect(-52, -28, 78, 3);
      sitP(g, -34, -32, '#a8263a');
      sitP(g, -17, -32, '#e0b43c', { v: '#e0b43c' });
      sitP(g, 20, -32, '#4a5f7a');
      for (const x of [-54, -4, 30])
        line(
          g,
          [
            [x, -32],
            [x + (x > 20 ? 8 : 0), -78],
          ],
          2.4,
          '#d9d9de',
        );
      g.fillStyle = '#ece6d4';
      g.beginPath();
      g.moveTo(-60, -76);
      g.quadraticCurveTo(-4, -90, 46, -78);
      g.lineTo(46, -72);
      g.lineTo(-60, -72);
      g.fill();
      for (let i = 0; i < 17; i++) dot(g, -57 + i * 6.3, -70, 1.6, ['#c9302e', '#e8b52e', '#2f8a5a'][i % 3]);
      poly(
        g,
        [
          [38, -76],
          [48, -40],
          [45, -39],
          [35, -74],
        ],
        'rgba(170,210,225,.5)',
      );
      dot(g, 55, -26, 3, '#fdf6d0');
      wheel(g, -38, 11);
      wheel(g, 46, 11);
    });
  },
  rick(id, c) {
    spr(id, 140, 92, (g) => {
      ell(g, 0, 0, 52, 3, 'rgba(0,0,0,.3)');
      wheel(g, -30, 16, 1);
      wheel(g, 42, 15, 1);
      line(
        g,
        [
          [-30, -16],
          [2, -14],
          [20, -36],
          [40, -38],
          [42, -15],
        ],
        2.4,
        '#7a2a2a',
      );
      line(
        g,
        [
          [2, -14],
          [16, -36],
        ],
        2.4,
        '#7a2a2a',
      );
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-50, -26);
      g.lineTo(-8, -26);
      g.lineTo(-8, -34);
      g.lineTo(-44, -36);
      g.lineTo(-50, -56);
      g.lineTo(-54, -54);
      g.fill();
      sitP(g, -32, -34, '#c2562a', { v: '#c2562a' });
      g.fillStyle = '#1f5f7a';
      g.beginPath();
      g.moveTo(-54, -50);
      g.quadraticCurveTo(-54, -86, -14, -78);
      g.lineTo(-8, -70);
      g.quadraticCurveTo(-34, -76, -44, -46);
      g.fill();
      for (let i = 0; i < 5; i++) dot(g, -50 + i * 9, -70 - sin(i) * 6, 1.6, '#f2d24a');
      rider(g, 16, -37, '#d9d2c0', { p: '#5a6a7a' });
    });
  },
  moto(id, c, h) {
    spr(id, 96, 80, (g) => {
      ell(g, 0, 0, 36, 2.6, 'rgba(0,0,0,.3)');
      wheel(g, -24, 11.5);
      wheel(g, 25, 11.5);
      poly(
        g,
        [
          [-30, -24],
          [-2, -24],
          [4, -32],
          [18, -30],
          [12, -16],
          [-14, -14],
        ],
        c,
      );
      line(
        g,
        [
          [25, -11],
          [17, -36],
          [12, -40],
        ],
        2.6,
        '#55565c',
      );
      dot(g, 20, -31, 3, '#fdf6d0');
      line(
        g,
        [
          [-26, -12],
          [-6, -10],
        ],
        2.6,
        '#9a9aa0',
      );
      rider(g, -2, -28, pick2(c.charCodeAt(1)), { h });
      if (c.charCodeAt(2) & 1) {
        sitP(g, -15, -28, '#b84a6a');
      }
    });
  },
  cycle(id, c, load) {
    spr(id, 96, 84, (g) => {
      wheel(g, -21, 14, 1);
      wheel(g, 22, 14, 1);
      line(
        g,
        [
          [-21, -14],
          [-6, -33],
          [14, -34],
          [0, -14],
          [-21, -14],
        ],
        2,
        c,
      );
      line(
        g,
        [
          [0, -14],
          [-7, -37],
        ],
        2,
        c,
      );
      line(
        g,
        [
          [22, -14],
          [14, -40],
          [9, -42],
        ],
        2,
        c,
      );
      rider(g, -5, -37, pick2(c.charCodeAt(3)), { p: '#6a6458' });
      if (load === 'milk')
        for (const x of [-32, -16]) {
          g.fillStyle = '#b9c0c6';
          g.fillRect(x, -26, 10, 17);
          g.fillRect(x + 3, -30, 4, 5);
        }
      if (load === 'grass') leafClump(g, -26, -36, 17, GREEN, 90, 4);
      if (load === 'sack') {
        ell(g, -24, -33, 15, 8, '#c9a96a');
        ell(g, -22, -44, 13, 7, '#b99a5c');
      }
      if (load === 'banana') for (let i = 0; i < 9; i++) ell(g, -28 + i * 2.4, -28 + (i % 3) * 5, 3, 6, '#e8c93c', 0.4);
    });
  },
  tanga(id) {
    spr(id, 230, 104, (g) => {
      ell(g, 0, 0, 92, 3, 'rgba(0,0,0,.3)');
      const h = '#7a4a2a',
        hd = '#5a351e';
      for (const [a, b] of [
        [40, 3],
        [48, -4],
        [78, 4],
        [86, -3],
      ])
        line(
          g,
          [
            [a, -34],
            [a + b, -17],
            [a + b * 0.4, -1],
          ],
          4,
          b > 0 ? h : hd,
        );
      g.fillStyle = h;
      g.beginPath();
      g.moveTo(34, -46);
      g.bezierCurveTo(48, -54, 70, -50, 86, -52);
      g.bezierCurveTo(96, -60, 98, -74, 102, -80);
      g.lineTo(113, -66);
      g.lineTo(108, -60);
      g.bezierCurveTo(100, -44, 94, -32, 84, -30);
      g.bezierCurveTo(66, -26, 48, -28, 38, -32);
      g.fill();
      line(
        g,
        [
          [88, -56],
          [100, -80],
        ],
        3,
        '#1f1510',
      );
      poly(
        g,
        [
          [100, -80],
          [102, -87],
          [105, -79],
        ],
        h,
      );
      line(
        g,
        [
          [35, -45],
          [28, -30],
          [30, -18],
        ],
        3,
        '#1f1510',
      );
      line(
        g,
        [
          [92, -54],
          [96, -44],
        ],
        3,
        '#d9302e',
      );
      for (let i = 0; i < 4; i++) dot(g, 90 + i * 2, -50 + i * 3, 1.8, '#f2c12e');
      dot(g, 104, -86, 2.6, '#e0482e');
      line(
        g,
        [
          [84, -40],
          [-10, -32],
        ],
        2.6,
        '#8a5a34',
      );
      wheel(g, -28, 26, 1);
      g.fillStyle = '#8a2f3a';
      g.fillRect(-72, -40, 66, 8);
      g.fillStyle = '#d9a53a';
      g.fillRect(-72, -33, 66, 2);
      sitP(g, -52, -40, '#2f6b5a', { v: '#2f6b5a' });
      sitP(g, -34, -40, '#f0ece0');
      for (const x of [-70, -12])
        line(
          g,
          [
            [x, -40],
            [x, -88],
          ],
          2.2,
          '#5a3a24',
        );
      g.fillStyle = '#e8dcc0';
      g.beginPath();
      g.moveTo(-78, -86);
      g.quadraticCurveTo(-42, -102, -4, -86);
      g.lineTo(-4, -82);
      g.lineTo(-78, -82);
      g.fill();
      for (let i = 0; i < 12; i++)
        poly(
          g,
          [
            [-77 + i * 6.2, -82],
            [-71 + i * 6.2, -82],
            [-74 + i * 6.2, -76],
          ],
          i & 1 ? '#c9302e' : '#2f7a5a',
        );
      sitP(g, -12, -40, '#d9d2c0');
      line(
        g,
        [
          [-6, -52],
          [60, -46],
          [104, -66],
        ],
        0.9,
        '#2a1a10',
      );
    });
  },
  tempo(id, c) {
    spr(id, 130, 92, (g) => {
      ell(g, 0, 0, 52, 3, 'rgba(0,0,0,.3)');
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-56, -12);
      g.lineTo(-56, -76);
      g.lineTo(16, -78);
      g.quadraticCurveTo(44, -72, 54, -38);
      g.lineTo(56, -12);
      g.fill();
      g.fillStyle = '#e9e4d4';
      g.fillRect(-58, -80, 76, 5);
      g.fillStyle = '#1f2a30';
      g.fillRect(-48, -66, 24, 22);
      g.fillRect(-19, -66, 24, 22);
      poly(
        g,
        [
          [14, -66],
          [30, -64],
          [42, -40],
          [14, -40],
        ],
        '#a9c6d0',
      );
      g.fillStyle = '#f0ece0';
      g.fillRect(-56, -36, 108, 4);
      dot(g, 53, -28, 3, '#fdf6d0');
      wheel(g, -38, 11);
      wheel(g, 40, 11);
    });
  },
  car(id, c) {
    spr(id, 180, 70, (g) => {
      ell(g, 0, 0, 76, 3, 'rgba(0,0,0,.3)');
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-76, -14);
      g.quadraticCurveTo(-78, -36, -58, -38);
      g.quadraticCurveTo(-42, -58, -20, -58);
      g.lineTo(10, -58);
      g.quadraticCurveTo(30, -54, 42, -38);
      g.quadraticCurveTo(72, -36, 76, -14);
      g.fill();
      g.fillStyle = '#26323a';
      g.beginPath();
      g.moveTo(-50, -38);
      g.quadraticCurveTo(-38, -53, -20, -53);
      g.lineTo(-10, -53);
      g.lineTo(-10, -38);
      g.fill();
      g.beginPath();
      g.moveTo(-5, -53);
      g.lineTo(9, -53);
      g.quadraticCurveTo(24, -50, 33, -38);
      g.lineTo(-5, -38);
      g.fill();
      ell(g, 70, -28, 5, 3.4, '#fdf6d0');
      ell(g, -73, -28, 3, 3.4, '#c9302e');
      wheel(g, -46, 12);
      wheel(g, 46, 12);
    });
  },
  bus(id, c, txt, c2 = '#f4efe0', fl = 0) {
    if (!fl) VEH.bus(id + '~L', c, txt, c2, 1);
    spr(id, 430, 140, (g) => {
      ell(g, 0, 0, 200, 4, 'rgba(0,0,0,.32)');
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(-204, -124, 408, 112, 12);
      g.fill();
      g.fillStyle = c2;
      g.fillRect(-204, -62, 408, 17);
      g.fillStyle = '#24303a';
      for (let i = 0; i < 8; i++) {
        g.beginPath();
        g.roundRect(-190 + i * 43, -112, 37, 38, 4);
        g.fill();
      }
      g.beginPath();
      g.roundRect(160, -112, 38, 60, 5);
      g.fill();
      g.fillStyle = 'rgba(180,215,225,.35)';
      for (let i = 0; i < 9; i++)
        poly(
          g,
          [
            [-186 + i * 43, -76],
            [-172 + i * 43, -110],
            [-162 + i * 43, -110],
            [-176 + i * 43, -76],
          ],
          'rgba(190,220,230,.28)',
        );
      for (let i = 0; i < 7; i++) {
        ell(g, -172 + i * 43, -88, 5, 6.4, pick(['#8a5a3c', '#9a6a48']));
        ell(g, -173 + i * 43, -92, 5.6, 4.6, '#17110e');
      }
      g.fillStyle = '#3a2a2a';
      g.fillRect(112, -104, 34, 88);
      g.fillStyle = c;
      g.font = '700 14px "Nirmala UI","Noto Sans Devanagari",sans-serif';
      g.textAlign = 'center';
      g.save();
      g.translate(-20, -48.5);
      if (fl) g.scale(-1, 1);
      g.fillText(txt, 0, 0);
      g.restore();
      ell(g, 200, -34, 4, 5, '#fdf6d0');
      wheel(g, -128, 17);
      wheel(g, 130, 17);
      for (let i = 0; i < 10; i++) dot(g, 166 + i * 3.6, -118 + sin(i) * 2, 2, pick(['#e8a82e', '#d9562e', '#f2d24a']));
    });
  },
  truck(id, c) {
    spr(id, 340, 136, (g) => {
      ell(g, 0, 0, 152, 4, 'rgba(0,0,0,.32)');
      g.fillStyle = '#8a5a34';
      g.fillRect(-156, -104, 222, 86);
      for (let i = 0; i < 9; i++) {
        g.fillStyle = ['#c9302e', '#e8b52e', '#2f7a5a', '#2f5fae'][i % 4];
        g.fillRect(-152 + i * 24.4, -98, 20, 30);
        dot(g, -142 + i * 24.4, -83, 6, '#f4efe0');
        dot(g, -142 + i * 24.4, -83, 3, '#d9562e');
      }
      g.fillStyle = '#e8b52e';
      g.fillRect(-156, -64, 222, 4);
      for (let i = 0; i < 7; i++) ell(g, -136 + i * 30, -110 - (i % 2) * 6, 20, 12, '#c9a96a');
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(72, -14);
      g.lineTo(72, -112);
      g.lineTo(136, -112);
      g.quadraticCurveTo(154, -96, 156, -14);
      g.fill();
      g.fillStyle = '#24303a';
      poly(
        g,
        [
          [104, -104],
          [134, -104],
          [147, -68],
          [104, -68],
        ],
        '#24303a',
      );
      g.fillStyle = '#f4efe0';
      g.fillRect(72, -60, 84, 6);
      for (let i = 0; i < 9; i++) dot(g, 76 + i * 8, -116, 3.4, ['#d9302e', '#f2c12e', '#2f8a5a'][i % 3]);
      ell(g, 152, -36, 4, 5, '#fdf6d0');
      for (const x of [-118, -80, 112]) wheel(g, x, 18);
    });
  },
  micro(id, c) {
    spr(id, 220, 104, (g) => {
      ell(g, 0, 0, 96, 3, 'rgba(0,0,0,.3)');
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-98, -14);
      g.lineTo(-98, -84);
      g.quadraticCurveTo(-96, -92, -86, -92);
      g.lineTo(50, -92);
      g.quadraticCurveTo(74, -86, 86, -52);
      g.quadraticCurveTo(98, -46, 98, -14);
      g.fill();
      g.fillStyle = '#24303a';
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.roundRect(-90 + i * 34, -82, 30, 28, 3);
        g.fill();
      }
      poly(
        g,
        [
          [48, -82],
          [60, -80],
          [76, -54],
          [48, -54],
        ],
        '#24303a',
      );
      for (let i = 0; i < 4; i++) {
        ell(g, -75 + i * 34, -64, 4.8, 6, '#8a5a3c');
        ell(g, -76 + i * 34, -68, 5.4, 4.4, '#17110e');
      }
      g.fillStyle = '#2f7a52';
      g.fillRect(-98, -44, 190, 6);
      ell(g, 94, -34, 4, 4.6, '#fdf6d0');
      wheel(g, -62, 14);
      wheel(g, 62, 14);
    });
  },
};
/* ================= stalls and small street life ================= */
const umb = (g, x, y, w, c) => {
  line(
    g,
    [
      [x, y],
      [x, y - 86],
    ],
    2.4,
    '#5a4632',
  );
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x - w, y - 78);
  g.quadraticCurveTo(x - w * 0.5, y - 104, x, y - 106);
  g.quadraticCurveTo(x + w * 0.5, y - 104, x + w, y - 78);
  g.closePath();
  g.fill();
  for (let i = -2; i < 3; i++)
    poly(
      g,
      [
        [x, y - 106],
        [x + i * w * 0.4 - w * 0.09, y - 78],
        [x + i * w * 0.4 + w * 0.09, y - 78],
      ],
      'rgba(255,255,255,.35)',
    );
};
const cart = (g, x, y, w, c) => {
  g.fillStyle = c;
  g.fillRect(x - w / 2, y - 34, w, 14);
  g.fillStyle = 'rgba(255,255,255,.5)';
  g.fillRect(x - w / 2, y - 32, w, 2);
  line(
    g,
    [
      [x + w / 2, y - 28],
      [x + w / 2 + 14, y - 34],
    ],
    3,
    '#6a4a2c',
  );
  for (const a of [-0.32, 0.32]) {
    g.save();
    g.translate(x + a * w, y);
    wheel(g, 0, 10, 1);
    g.restore();
  }
};
const std = (g, x, y, l, s = 1) => {
  g.save();
  g.translate(x - (FW / 2) * s, y - (FHH - 3) * s);
  g.scale(s, s);
  person(g, l, 0.2);
  g.restore();
};
const lbl = (g, x, y, t, c = '#7a1f1a', z = 11) => {
  g.fillStyle = c;
  g.font = `700 ${z}px "Nirmala UI","Noto Sans Devanagari",sans-serif`;
  g.textAlign = 'center';
  g.fillText(t, x, y);
};
const ST = {
  bhakka(g, x, y) {
    sitter(g, x - 20, y, 1.25, 1, '#7d3b58');
    poly(
      g,
      [
        [x + 2, y],
        [x + 36, y],
        [x + 32, y - 17],
        [x + 6, y - 17],
      ],
      '#a5673f',
    );
    g.fillStyle = '#1c100a';
    g.beginPath();
    g.arc(x + 19, y - 2, 8, PI, 0);
    g.fill();
    dot(g, x + 19, y - 4, 4, '#ff8a2e');
    ell(g, x + 19, y - 24, 13, 9, '#6b6f74');
    ell(g, x + 19, y - 32, 8, 3, '#e9e4d8');
    ell(g, x + 19, y - 35, 6, 3.4, '#fffdf6');
    for (let i = 0; i < 5; i++)
      line(
        g,
        [
          [x + 38 + i * 3, y - 1],
          [x + 52 + i * 2, y - 4],
        ],
        2.4,
        '#6a4a2c',
      );
    ell(g, x + 64, y - 4, 15, 4, '#8a6a3a');
    for (let i = 0; i < 6; i++) ell(g, x + 54 + i * 4, y - 7 - (i % 2) * 2.6, 5, 2.6, '#fffaf0');
    ell(g, x + 66, y - 1, 18, 3, '#4f7a3a');
    std(g, x + 104, y + 2, ['shawl', '#5a4a3c', '#8a3f3a'], 1.12);
    std(g, x + 128, y + 2, ['student', '#a9c6e0', '#26334a'], 1.0);
    return [[x + 19, y - 38]];
  },
  chatpate(g, x, y) {
    cart(g, x, y, 78, '#2f7fae');
    g.fillStyle = 'rgba(210,230,235,.55)';
    g.fillRect(x - 34, y - 58, 68, 24);
    g.strokeStyle = '#8a6a42';
    g.strokeRect(x - 34, y - 58, 68, 24);
    for (let i = 0; i < 40; i++)
      dot(g, x + rr(-31, 31), y - 37 - rnd() * 9, 2, pick(['#e8c26a', '#d99a3a', '#f0e0b0']));
    for (let i = 0; i < 5; i++) dot(g, x - 24 + i * 12, y - 62, 3.6, pick(['#6a8f3a', '#c9302e', '#e8c93c']));
    g.fillStyle = '#e8d23c';
    g.fillRect(x - 34, y - 20, 68, 13);
    lbl(g, x, y - 10, 'चटपटे · पानीपुरी');
    umb(g, x - 28, y - 30, 46, '#d9482e');
    std(g, x + 6, y - 3, ['coat', '#c98a3a', '#3a3f4a'], 1.15);
  },
  momo(g, x, y) {
    cart(g, x, y, 92, '#c9302e');
    for (const a of [-24, 8]) {
      for (let i = 0; i < 4; i++) {
        g.fillStyle = i % 2 ? '#b9c0c6' : '#a3abb2';
        g.fillRect(x + a - 13, y - 41 - i * 8, 28, 7.4);
      }
      ell(g, x + a + 1, y - 68, 14, 3.4, '#cfd6da');
    }
    g.fillStyle = '#f4efe0';
    g.fillRect(x - 46, y - 20, 92, 14);
    lbl(g, x, y - 9, 'मःम · चाउमिन', '#a8261f', 12);
    umb(g, x + 34, y - 26, 48, '#2f6b8a');
    std(g, x + 30, y - 3, ['kurti', '#7a3f6a', '#2a2c33', '#e8b0c0'], 1.18);
    std(g, x - 66, y + 3, ['youth', '#26303c', '#4a6a8a'], 1.15);
    return [
      [x - 23, y - 72],
      [x + 9, y - 72],
    ];
  },
  chana(g, x, y) {
    cart(g, x, y, 90, '#d9862e');
    ell(g, x - 20, y - 38, 20, 6, '#3a3a3e');
    ell(g, x - 20, y - 40, 17, 4.6, '#a5642a');
    for (let i = 0; i < 14; i++) dot(g, x - 20 + rr(-14, 14), y - 40 + rr(-3, 3), 1.8, '#d9a24a');
    for (let i = 0; i < 9; i++) ell(g, x + 14 + (i % 5) * 6, y - 38 - floor(i / 5) * 6, 6, 3.2, '#e8b85a');
    g.fillStyle = '#fbf3dc';
    g.fillRect(x - 45, y - 20, 90, 13);
    lbl(g, x, y - 10, 'चना पुरी');
    std(g, x + 4, y - 3, ['kurta', '#e8e4d8', '#fff'], 1.18);
    std(g, x - 68, y + 2, ['dhoti', '#d9d2c0', '#fff'], 1.12);
    return [[x - 20, y - 44]];
  },
  fruit(g, x, y) {
    cart(g, x, y, 104, '#5a7f4a');
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 8 - r; i++)
        dot(g, x - 46 + i * 7.4 + r * 3.7, y - 38 - r * 6, 4, ['#e8842e', '#f0953a'][(i + r) % 2]);
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 6 - r; i++) dot(g, x + 16 + i * 7 + r * 3.5, y - 38 - r * 6, 3.8, '#c9302e');
    for (let i = 0; i < 8; i++) ell(g, x - 40 + i * 3.4, y - 70 + sin(i) * 3, 3, 8, '#e8c93c', 0.3);
    line(
      g,
      [
        [x - 50, y - 34],
        [x - 50, y - 84],
        [x + 50, y - 84],
        [x + 50, y - 34],
      ],
      2,
      '#6a4a2c',
    );
    poly(
      g,
      [
        [x - 58, y - 82],
        [x + 58, y - 82],
        [x + 48, y - 96],
        [x - 48, y - 96],
      ],
      '#3a7fae',
    );
    std(g, x + 70, y + 2, ['lungi', '#7a8a9a', '#4a6a8a'], 1.15);
  },
  tea(g, x, y) {
    g.fillStyle = '#7a5434';
    g.fillRect(x - 38, y - 30, 76, 30);
    g.fillStyle = '#4a3220';
    g.fillRect(x - 38, y - 32, 76, 4);
    ell(g, x - 14, y - 42, 12, 10, '#b9b9be');
    line(
      g,
      [
        [x - 4, y - 44],
        [x + 6, y - 52],
      ],
      3,
      '#b9b9be',
    );
    g.strokeStyle = '#8a8a90';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x - 14, y - 51, 8, PI, 0);
    g.stroke();
    for (let i = 0; i < 7; i++) {
      g.fillStyle = '#c98a4a';
      g.fillRect(x + 8 + i * 4.4, y - 39, 3.2, 6);
    }
    lbl(g, x, y - 12, 'तातो चिया', '#f4e6c0', 12);
    std(g, x - 2, y - 30 + 27, ['topi', '#6a5a4c', '#e8e2d2'], 1.12);
    for (const a of [62, 92]) {
      g.fillStyle = '#3a6f9a';
      g.fillRect(x + a - 8, y - 14, 16, 3);
      line(
        g,
        [
          [x + a - 6, y - 12],
          [x + a - 8, y],
        ],
        1.8,
        '#3a6f9a',
      );
      line(
        g,
        [
          [x + a + 6, y - 12],
          [x + a + 8, y],
        ],
        1.8,
        '#3a6f9a',
      );
      sitter(g, x + a, y - 13, 1.0, a > 80 ? -1 : 1, a > 80 ? '#5a6a4a' : '#8a4a3a');
    }
    return [[x - 4, y - 54]];
  },
  sabji(g, x, y) {
    ell(g, x + 26, y - 1, 62, 7, '#c9b48a');
    const v = [
      ['#3f7a3a', '#5f9a4a'],
      ['#c9302e', '#e04a34'],
      ['#f4efe0', '#e6dfca'],
      ['#6a3f7a', '#7f5290'],
      ['#e8842e', '#f09a42'],
    ];
    v.forEach((c, j) => {
      for (let i = 0; i < 13; i++) ell(g, x - 20 + j * 23 + rr(-8, 8), y - 4 - rnd() * 9, 3.4, 2.9, pick(c));
    });
    sitter(g, x - 40, y + 2, 1.25, 1, '#a8455a');
    sitter(g, x + 100, y + 2, 1.2, -1, '#3f6a7a');
  },
  taas(g, x, y) {
    cart(g, x, y, 96, '#8a2f2a');
    ell(g, x - 18, y - 38, 30, 7, '#2a2a2e');
    for (let i = 0; i < 34; i++)
      ell(g, x - 18 + rr(-23, 23), y - 40 + rr(-3, 3), 3, 2, pick(['#8a4a26', '#a55a2c', '#6a3418']));
    for (let i = 0; i < 30; i++) dot(g, x + 30 + rr(-11, 11), y - 39 - rnd() * 7, 1.7, '#fbf6e6');
    g.fillStyle = '#f4e2b0';
    g.fillRect(x - 48, y - 20, 96, 14);
    lbl(g, x, y - 9, 'तास · भुजा', '#8a1f1a', 12);
    umb(g, x + 38, y - 26, 46, '#e0a02e');
    std(g, x + 6, y - 3, ['coat', '#e8e4d8', '#4a4a52'], 1.2);
    return [[x - 18, y - 46]];
  },
  biryani(g, x, y) {
    g.fillStyle = '#2f6b4a';
    g.fillRect(x - 46, y - 34, 92, 34);
    lbl(g, x, y - 12, 'बिरयानी सेन्टर', '#f6e2a0', 12);
    for (const a of [-22, 22]) {
      ell(g, x + a, y - 44, 19, 13, '#b5702f');
      ell(g, x + a, y - 54, 13, 4, '#d99a4a');
      ell(g, x + a, y - 56, 9, 3.4, '#f0dca0');
    }
    std(g, x + 2, y - 3, ['kurta', '#f4f1e6', '#fff'], 1.2);
    std(g, x + 64, y + 2, ['kurta', '#a9c0b4', 'old'], 1.14);
    return [[x - 22, y - 60]];
  },
  peanut(g, x, y) {
    ell(g, x, y - 8, 22, 8, '#a9824a');
    for (let i = 0; i < 50; i++)
      ell(g, x + rr(-17, 17), y - 13 - rnd() * 6, 2.2, 1.5, pick(['#d9a86a', '#c9905a', '#e2bc84']));
    ell(g, x + 2, y - 24, 6, 5, '#8a4a2e');
    sitter(g, x - 34, y + 1, 1.2, 1, '#5a5f6a');
    return [[x + 2, y - 30]];
  },
  jute(g, x, y) {
    for (const [a, b] of [
      [-34, 0],
      [0, 0],
      [34, 0],
      [-17, -22],
      [17, -22],
      [0, -44],
    ]) {
      g.fillStyle = '#c9a465';
      g.beginPath();
      g.roundRect(x + a - 17, y + b - 22, 34, 22, 7);
      g.fill();
      for (let i = 0; i < 5; i++)
        line(
          g,
          [
            [x + a - 15, y + b - 18 + i * 4],
            [x + a + 15, y + b - 18 + i * 4],
          ],
          0.7,
          'rgba(110,78,36,.4)',
        );
      line(
        g,
        [
          [x + a - 17, y + b - 11],
          [x + a + 17, y + b - 11],
        ],
        1.6,
        '#8a6a34',
      );
    }
    std(g, x + 62, y + 2, ['sack', '#8a9a8a', '#4a4a52'], 1.18);
  },
  ghur(g, x, y) {
    for (const a of [-0.35, 0.3, 0.05])
      line(
        g,
        [
          [x - 14 * cos(a), y + a * 7],
          [x + 14 * cos(a), y - a * 7],
        ],
        3.6,
        '#3a291d',
      );
    sitter(g, x - 38, y, 1.25, 1, '#7d5a38');
    sitter(g, x + 38, y + 1, 1.2, -1, '#48607a');
    sitter(g, x - 14, y - 10, 1.05, 1, '#8a3f3a');
    std(g, x + 20, y - 9, ['shawl', '#5a4a3c', '#6a7a5a'], 1.1);
  },
};
/* ================= buildings of a bazaar street ================= */
const SHOP = [
  'किराना पसल',
  'कपडा पसल',
  'मोबाइल सेन्टर',
  'मिठाई भण्डार',
  'औषधि पसल',
  'जुत्ता पसल',
  'पुस्तक पसल',
  'चिया नास्ता',
  'सुनचाँदी पसल',
  'फोटो स्टुडियो',
  'हार्डवेयर',
  'टेलर्स',
  'ब्युटी पार्लर',
  'भाँडा पसल',
  'घडी चस्मा',
  'खेलौना पसल',
];
function shopRow(g, x, y, w, fl, sh, pal) {
  const fh = 60,
    H_ = fh * fl,
    c = pick(pal);
  g.fillStyle = c;
  g.fillRect(x, y - H_, w, H_);
  const q = g.createLinearGradient(x, 0, x + w, 0);
  q.addColorStop(0, 'rgba(0,0,0,.18)');
  q.addColorStop(0.35, 'rgba(0,0,0,0)');
  q.addColorStop(1, 'rgba(0,0,0,.12)');
  g.fillStyle = q;
  g.fillRect(x, y - H_, w, H_);
  for (let i = 0; i < (w * H_) / 420; i++)
    ell(
      g,
      x + rr(4, w - 4),
      y - rr(60, H_),
      rr(2, 9),
      rr(1, 5),
      pick(['rgba(60,50,40,.05)', 'rgba(255,250,235,.07)', 'rgba(70,90,60,.05)']),
    );
  for (let f = 1; f < fl; f++) {
    const yy = y - f * fh,
      n = max(2, Math.round(w / 54));
    g.fillStyle = 'rgba(60,50,44,.45)';
    g.fillRect(x, yy - 2, w, 3);
    const bal = rnd() < 0.6;
    for (let i = 0; i < n; i++) {
      const cx = x + ((i + 0.5) * w) / n;
      g.fillStyle = '#efe8d8';
      g.fillRect(cx - 13, yy - 42, 26, 29);
      g.fillStyle = pick(['#26343e', '#2f3a34', '#3a2f28']);
      g.fillRect(cx - 11, yy - 40, 22, 25);
      g.fillStyle = 'rgba(190,215,220,.25)';
      poly(
        g,
        [
          [cx - 9, yy - 17],
          [cx - 1, yy - 39],
          [cx + 5, yy - 39],
          [cx - 3, yy - 17],
        ],
        'rgba(190,215,220,.22)',
      );
      line(
        g,
        [
          [cx, yy - 40],
          [cx, yy - 15],
        ],
        1.2,
        '#d9d0bc',
      );
      win(g, cx - 11, yy - 40, 22, 25);
    }
    if (bal) {
      g.fillStyle = 'rgba(40,34,30,.35)';
      g.fillRect(x + 4, yy, w - 8, 5);
      line(
        g,
        [
          [x + 3, yy - 13],
          [x + w - 3, yy - 13],
        ],
        1.8,
        pick(['#8a2f2a', '#3a5f7a', '#5a5a5e']),
      );
      for (let i = x + 6; i < x + w - 3; i += 6)
        line(
          g,
          [
            [i, yy - 13],
            [i, yy],
          ],
          0.8,
          '#6a6a6e',
        );
      if (rnd() < 0.6)
        for (let i = 0; i < 4; i++) {
          g.fillStyle = pick(['#c9302e', '#e8c26a', '#f2eee2', '#3a6f9a', '#7a4a7a']);
          g.fillRect(x + w * 0.2 + i * 15, yy - 13, 12, 15 + rnd() * 5);
        }
    }
  }
  g.fillStyle = '#8a8078';
  g.fillRect(x - 3, y - H_ - 5, w + 6, 7);
  if (rnd() < 0.7) {
    g.fillStyle = '#17181b';
    g.beginPath();
    g.roundRect(x + w * 0.62, y - H_ - 29, 26, 24, 4);
    g.fill();
    g.fillRect(x + w * 0.62 + 9, y - H_ - 33, 8, 5);
  }
  if (rnd() < 0.6)
    for (const a of [0.08, 0.3, 0.5]) {
      line(
        g,
        [
          [x + w * a, y - H_ - 4],
          [x + w * a + 2, y - H_ - 20],
        ],
        1.4,
        '#7a5a4a',
      );
      line(
        g,
        [
          [x + w * a + 4, y - H_ - 4],
          [x + w * a + 5, y - H_ - 17],
        ],
        1.2,
        '#7a5a4a',
      );
    }
  const n = max(1, Math.round(w / 78));
  for (let i = 0; i < n; i++) {
    const a = x + (i * w) / n + 4,
      ww = w / n - 8,
      op = rnd() < 0.8;
    g.fillStyle = '#1e1917';
    g.fillRect(a, y - 38, ww, 38);
    if (op) {
      win(g, a, y - 37, ww, 36, '#ffdc9a');
      WIN[WIN.length - 1][5] *= 0.45;
      for (let j = 0; j < ww / 5; j++)
        for (let r = 0; r < 3; r++)
          if (rnd() < 0.7) {
            g.fillStyle = pick(['#c9302e', '#e8b52e', '#2f7a9a', '#5a8a3a', '#e8e2d2', '#a8556a', '#d9862e']);
            g.fillRect(a + 3 + j * 5, y - 34 + r * 11, 4, rr(4, 9));
          }
      g.fillStyle = '#6a4a30';
      g.fillRect(a + 2, y - 9, ww * 0.55, 9);
    } else {
      g.fillStyle = pick(['#4a6f8a', '#7a8288', '#5a7a62']);
      g.fillRect(a, y - 38, ww, 38);
      for (let j = 0; j < 38; j += 3.4)
        line(
          g,
          [
            [a, y - 38 + j],
            [a + ww, y - 38 + j],
          ],
          0.8,
          'rgba(0,0,0,.25)',
        );
    }
    const sc = pick([
      ['#b5261f', '#fff4d0'],
      ['#1f4f8a', '#fff'],
      ['#e8c02e', '#8a1f1a'],
      ['#2f7a4a', '#fff6d8'],
      ['#f4efe0', '#a8261f'],
      ['#6a2f6a', '#fff0d8'],
    ]);
    g.fillStyle = sc[0];
    g.fillRect(a - 2, y - 55, ww + 4, 17);
    lbl(g, a + ww / 2, y - 42.5, sh[(P.sc_ = (P.sc_ || 0) + 1) % sh.length], sc[1], ww > 64 ? 12 : 10);
    g.fillStyle = 'rgba(255,220,150,.9)';
  }
}
function wires(g, y) {
  for (let x = -20; x < VW + 200; x += 330) {
    line(
      g,
      [
        [x, y],
        [x, y - 250],
      ],
      6,
      '#8f8b82',
    );
    line(
      g,
      [
        [x - 22, y - 238],
        [x + 22, y - 238],
      ],
      3,
      '#6a665e',
    );
    line(
      g,
      [
        [x - 18, y - 222],
        [x + 18, y - 222],
      ],
      3,
      '#6a665e',
    );
    g.fillStyle = '#5f6a72';
    g.fillRect(x + 4, y - 196, 15, 24);
    for (let i = 0; i < 11; i++) {
      g.strokeStyle = 'rgba(26,24,26,.72)';
      g.lineWidth = rr(0.7, 1.8);
      g.beginPath();
      g.moveTo(x - 20 + i * 4, y - 238 + (i > 5 ? 16 : 0));
      g.quadraticCurveTo(x + 165, y - 212 + rr(-8, 26), x + 310 + i * 4, y - 238 + (i > 5 ? 16 : 0));
      g.stroke();
    }
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(x + rr(-6, 6), y - 214 + rr(-6, 6), rr(6, 11), 0, TAU);
      g.lineWidth = 1;
      g.stroke();
    }
  }
}
/* ================= the street itself ================= */
const SB = 716;
function streetBuild(o) {
  const C = VW / 2;
  this.o = o;
  this.sc_ = 0;
  const sh = (o.shops || []).concat(SHOP);
  if (o.hills)
    layer('hills', 0.42, (g) => {
      seed = 5;
      ridge(g, o.hills[0] + 10, o.hills[1], 0.0036, '#5f7a62', 0, VW, o.hills[2] || 1);
      ridge(g, o.hills[0] + 60, o.hills[1] * 0.62, 0.0062, '#4f6d48', 0, VW, 4);
      for (let i = 0; i < 2600; i++) {
        const x = rr(0, VW),
          y = rr(o.hills[0] - o.hills[1] * 0.7, SB - 120);
        g.globalCompositeOperation = 'source-atop';
        ell(g, x, y, rr(3, 10), rr(2, 6), pick(['rgba(40,70,36,.35)', 'rgba(110,136,70,.25)', 'rgba(60,90,50,.3)']));
      }
      g.globalCompositeOperation = 'source-over';
    });
  layer('back', 0.2, (g) => {
    seed = o.seed || 9;
    g.fillStyle = '#8f8270';
    g.fillRect(0, SB - 40, VW, 60);
    treeLine(g, SB - 10, 120, GREEN, 0, VW, 0.7);
    const gap = o.gap || [0.5, 0.18];
    for (let x = -30; x < VW + 30;) {
      const w = rr(130, 210),
        m = (x + w / 2) / VW;
      if (abs(m - gap[0]) < gap[1]) {
        x += 20;
        continue;
      }
      shopRow(g, x, SB, w, pick(o.fl || [2, 3, 3, 4]), sh, o.pal);
      x += w + rr(-1, 3);
    }
  });
  layer('mark', 0.07, (g) => {
    seed = 44;
    o.mark.call(this, g, C);
  });
  layer(
    'front',
    0.03,
    (g) => {
      seed = 61;
      const y = SB;
      g.fillStyle = '#b5a692';
      g.fillRect(0, y, VW, 34);
      for (let i = 0; i < VW; i += 26) {
        g.fillStyle = (i / 26) & 1 ? 'rgba(200,90,70,.35)' : 'rgba(230,214,160,.35)';
        g.fillRect(i, y + 3, 25, 27);
      }
      g.fillStyle = '#8f887e';
      g.fillRect(0, y + 33, VW, 6);
      const q = g.createLinearGradient(0, y + 38, 0, VH);
      q.addColorStop(0, '#6d6964');
      q.addColorStop(1, '#55514e');
      g.fillStyle = q;
      g.fillRect(0, y + 38, VW, VH);
      for (let i = 0; i < 2600; i++) {
        const p = rnd();
        ell(
          g,
          rr(0, VW),
          y + 40 + p * 150,
          rr(2, 26) * (p + 0.3),
          rr(0.6, 3) * (p + 0.3),
          pick(['rgba(190,170,140,.12)', 'rgba(30,26,26,.14)', 'rgba(160,140,112,.12)']),
        );
      }
      for (let x = -40; x < VW; x += 120)
        poly(
          g,
          [
            [x, y + 103],
            [x + 62, y + 103],
            [x + 58, y + 109],
            [x - 6, y + 109],
          ],
          'rgba(244,240,226,.75)',
        );
      if (o.dust)
        for (let i = 0; i < 120; i++)
          ell(g, rr(0, VW), pick([y + 42, y + 178]) + rr(-3, 3), rr(20, 90), rr(2, 5), 'rgba(196,172,134,.35)');
      wires(g, y + 8);
      this.steam = [];
      for (const [k_, u] of o.stalls) {
        const s = ST[k_](g, u * VW, y + 31);
        if (s) this.steam.push(...s);
        if (k_ === 'ghur') this.gh = [u * VW, y + 31];
      }
    },
    { ground: 1 },
  );
  lamp(
    'flood',
    ['back', 'mark', 'front'],
    [...Array(9).keys()]
      .map((i) => [(VW * (i + 0.5)) / 9, SB - 22, 190, 0.95, 0.8])
      .concat((o.lamps || []).map((l) => [l[0] * VW, l[1], l[2], 1, 1])),
    '#ffcb86',
  );
  const T_ = o.traffic;
  this.tv = [];
  seed = 77;
  const lane = [
    [SB + 92, 1.18, 1],
    [SB + 158, 1.42, -1],
  ];
  for (const [y, s, d] of lane) {
    let n = o.n || 9;
    for (let i = 0; i < n; i++) {
      const v = pick(T_),
        id = v.join('_');
      VEH[v[0]](id, ...v.slice(1));
      this.tv.push({
        id,
        t: v[0],
        y: y + rr(-7, 5),
        s,
        d,
        u: (i + rnd() * 0.5) / n,
        v: {
          moto: 150,
          car: 120,
          bus: 86,
          micro: 110,
          truck: 70,
          erick: 66,
          tempo: 84,
          cycle: 44,
          rick: 40,
          tanga: 46,
        }[v[0]],
      });
    }
  }
  // spread each lane so nothing overlaps: everybody moves at the pace of the lane, with a little drift
}
function streetDraw(t) {
  const o = this.o,
    h = L.hr,
    n = L.night;
  sky(t);
  if (DUR(h, 5.6, 18, 0.4) > 0.2) flock(t, 190, 1, 190, 35, 9, birds());
  if (o.hills) {
    put('hills');
    mist(o.hills[0] + 30, 110, L.fog * 0.8 + 0.2 * L.c, 3, t);
  }
  put('back');
  mist(SB - 120, 170, L.fog * 0.6, 4, t);
  put('mark');
  o.move && o.move.call(this, t, VW / 2);
  put('front');
  shine('flood', n * (h >= 22 || h < 4.5 ? 0.42 : 0.95));
  putWin();
  o.glow && n > 0.25 && o.glow.call(this, t, VW / 2, n);
  const bz = busy(5, 21.5);
  if (n < 0.55) pigeons(t, VW * 0.5, SB + 22, 170, 22, 49);
  crowd(
    t,
    [
      [SB + 18, 1.02, 17, 1, 15, 1],
      [SB + 30, 1.12, 13, -1, 17, 6],
    ],
    bz,
  );
  if (bz > 0.15) {
    for (const [x, y] of this.steam) {
      const a = 0.5 * (L.mth >= 10 || L.mth <= 1 ? 1 : 0.6);
      for (let i = 0; i < 9; i++) {
        const u = (t * 0.32 + i / 9) % 1,
          r = 4 + u * 20,
          q = X.createRadialGradient(0, 0, 0, 0, 0, r);
        X.save();
        X.translate(x + sin(i * 2 + t * 0.7) * 7 * u + u * 9, y - u * 62);
        q.addColorStop(0, css(mix(L.haze, [255, 255, 255], 0.6), a * (1 - u) * min(1, u * 5) * (n > 0.5 ? 0.35 : 0.6)));
        q.addColorStop(1, 'rgba(255,255,255,0)');
        X.fillStyle = q;
        X.fillRect(-r, -r, 2 * r, 2 * r);
        X.restore();
      }
    }
  }
  if (this.gh) {
    const q = max(0.25, DUR(h, 17, 21.5, 0.6), DUR(h, 4.6, 9, 0.7)) * (L.mth >= 10 || L.mth <= 1 ? 1 : 0);
    if (q > 0.1) {
      X.save();
      X.translate(this.gh[0], this.gh[1] - 3);
      X.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const u = (t * 1.25 + i / 9) % 1,
          x = sin(t * 5 + i * 2.4) * 5 * (1 - u) + (i - 4) * 1.6 * (1 - u),
          y = -u * 33,
          r = 9 * (1 - u) + 1.2,
          g_ = X.createRadialGradient(x, y, 0, x, y, r);
        g_.addColorStop(0, `rgba(255,${(190 - u * 100) | 0},${(90 - u * 70) | 0},${q * 0.8 * (1 - u)})`);
        g_.addColorStop(1, 'rgba(255,70,0,0)');
        X.fillStyle = g_;
        X.beginPath();
        X.ellipse(x, y, r * 0.75, r * 1.5, 0, 0, TAU);
        X.fill();
      }
      X.restore();
      X.globalCompositeOperation = 'lighter';
      glow(this.gh[0], this.gh[1] - 8, 130, '255,130,44', 0.5 * q * n);
      X.globalCompositeOperation = 'source-over';
    }
  }
  for (const y of [0, 1]) {
    const L_ = this.tv.filter((v) => v.d > 0 === (y === 0)),
      pace = y ? 74 : 62;
    L_.forEach((v, i) => {
      if (i / L_.length > max(0.12, bz * 1.05)) return;
      const W_ = VW + 900,
        x0 = ((((v.u * W_ + t * pace + sin(t * 0.07 + i * 1.9) * 46) % W_) + W_) % W_) - 450,
        x = v.d > 0 ? x0 : VW - x0,
        b = sin(t * 9 + i * 2) * 0.7;
      putS(v.id, x, v.y + b, v.s, v.d);
      if (n > 0.3 && !['cycle', 'rick', 'tanga'].includes(v.t)) {
        const q = SPR[v.id],
          hx = x + v.d * (q.w * 0.42) * v.s,
          hy = v.y - 30 * v.s;
        X.globalCompositeOperation = 'lighter';
        glow(hx, hy, 34, '255,238,190', 0.75 * n);
        const g_ = X.createLinearGradient(hx, 0, hx + v.d * 230, 0);
        g_.addColorStop(0, `rgba(255,232,180,${0.2 * n})`);
        g_.addColorStop(1, 'rgba(255,232,180,0)');
        X.fillStyle = g_;
        X.beginPath();
        X.moveTo(hx, hy - 3);
        X.lineTo(hx + v.d * 230, hy + 16);
        X.lineTo(hx + v.d * 230, v.y + 10);
        X.lineTo(hx, hy + 5);
        X.fill();
        glow(x - v.d * (q.w * 0.42) * v.s, hy, 16, '255,40,24', 0.6 * n);
        X.globalCompositeOperation = 'source-over';
      }
    });
    if (!y) crowd(t, [[SB + 126, 1.26, 4, 1, 20, 3]], bz * 0.7);
  }
  crowd(
    t,
    [
      [VH + 14, 1.95, 5, 1, 30, 2],
      [VH + 22, 2.05, 4, -1, 32, 9],
    ],
    bz,
  );
  mist(SB + 60, 170, L.fog * 0.42, 8, t, 500);
  finish(t);
}
