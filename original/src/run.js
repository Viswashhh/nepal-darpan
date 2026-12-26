/* cities join the list */
for (const id in CT) {
  const c = CT[id];
  PL[id] = {
    g: 'h',
    city: c,
    ne: c.ne,
    at: c.at,
    lat: c.lat,
    lng: c.lng,
    vc: c.vc ?? 0,
    fov: 92,
    hz: 640,
    warm: 0.55,
    mist: c.mist ?? 1,
    looks: c.looks,
    build() {
      this.dr = MODE === 'd' && DR.build(c);
      WIN = [];
      if (!this.dr) c.street ? c.street.build.call(this, c) : 0;
    },
    draw(t) {
      if (this.dr) {
        const sp = C_SPEED();
        DR.render(t, Q.get('u') ? +Q.get('u') * DR.len : (t - droneT) * sp);
        const lo = L.low;
        L.low = 0;
        finish(t);
        L.low = lo;
      } else c.street && c.street.draw.call(this, t, c);
    },
  };
}
let MODE = 'd',
  droneT = 0;
const C_SPEED = () => DR.len / (PLAY ? 40 : 470);
const modeOf = (id, ms) =>
  !PL[id].city ? '' : Q.get('m') || ((ms % SLOT) / SLOT < (PLAY ? 0.6 : 0.55) || !PL[id].city.street ? 'd' : 's');
/* ================= which place, and when ================= */
const G = Q.get('g') || 'all',
  STAY = Q.has('stay'),
  PLAY = Q.has('play'),
  SLOT = PLAY ? 45e3 : 9e5,
  IDS = Object.keys(PL).filter((i) => G === 'all' || PL[i].g === G);
let shift = 0;
function shuffled(c) {
  seed = c * 977 + (G === 'n' ? 5 : G === 'h' ? 3 : 1);
  const a = IDS.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function place(ms) {
  if (Q.get('p')) return Q.get('p');
  const n = IDS.length,
    s = floor(ms / SLOT) + shift,
    c = floor(s / n),
    a = shuffled(c),
    b = shuffled(c - 1);
  if (n > 2 && a[0] === b[n - 1]) {
    [a[0], a[1]] = [a[1], a[0]];
  }
  return a[((s % n) + n) % n];
}
const real0 = Date.now(),
  base = Q.get('t') ? Date.parse(Q.get('t') + ':00+05:45') : real0,
  DAY0 = ((d) => d - (d % 864e5) - 20700000)(Date.now() + 20700000);
let dayPlay = 0,
  dayT0 = 0;
const now = () =>
  PLAY
    ? DAY0 + 5 * 36e5 + ((Date.now() % SLOT) / SLOT) * 864e5
    : dayPlay
      ? dayPlay + (performance.now() - dayT0) * 1440
      : base + (Date.now() - real0);

/* ================= weather, asked once per place ================= */
const CALM = { code: 0, cloud: 14, wind: 6, temp: null },
  WC = {};
let wx = { ...CALM };
function weather(id) {
  const p = PL[id];
  if (Q.get('wx')) {
    const a = Q.get('wx').split(',').map(Number);
    wx = { code: a[0], cloud: a[1], wind: a[2], temp: a[3] };
    return;
  }
  const c = WC[id];
  wx = c && Date.now() - c.at < 108e5 ? c : { ...CALM };
  if (c && Date.now() - c.at < 9e5) return;
  fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lng}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m`,
  )
    .then((r) => r.json())
    .then((j) => {
      const q = j.current;
      WC[id] = {
        code: q.weather_code,
        cloud: q.cloud_cover,
        wind: q.wind_speed_10m,
        temp: q.temperature_2m,
        at: Date.now(),
      };
      if (cur === id) {
        wx = WC[id];
        light = 0;
      }
    })
    .catch(() => {});
}

/* ================= words ================= */
const T = document.getElementById('t');
T.className = G === 'n' ? 'r' : '';
let lastW = '';
function words(ms) {
  const v =
    P.ne +
    '|' +
    P.at +
    ' · ' +
    hm(ms) +
    (wx.temp == null ? '' : ' · ' + nd(Math.round(wx.temp)).replace('-', '−') + '°');
  if (v !== lastW) {
    lastW = v;
    const [a, b] = v.split('|');
    T.children[0].textContent = a;
    T.children[1].textContent = b;
  }
}

/* ================= run ================= */
let cur = '',
  light = 0,
  last = 0,
  busyB = 0;
const hold = document.getElementById('h');
function setPlace(id) {
  cur = id;
  const md = modeOf(id, Date.now());
  if (md !== 'd') DR.free();
  MODE = md;
  droneT = performance.now() / 1000 + 40;
  P = PL[id];
  LAT = P.lat;
  LNG = P.lng;
  VC = P.vc;
  FOV = P.fov;
  HZ = P.hz;
  PXD = VW / FOV;
  WIN = [];
  lamps = {};
  LY = {};
  for (const n in TR) delete TR[n];
  weather(id);
  L = env(now());
  SPR = {};
  fg = [];
  if (P.g === 'h') buildFolk();
  P.build();
  P.mm = L.mth;
  light = 0;
}
function change(id) {
  hold.width = W;
  hold.height = H;
  hold.getContext('2d').drawImage(cv, 0, 0);
  hold.style.transition = 'none';
  hold.style.opacity = 1;
  busyB = 1;
  setTimeout(() => {
    setPlace(id);
    relightAll();
    P.draw(performance.now() / 1000 + 40);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        hold.style.transition = 'opacity 2.6s ease-in-out';
        hold.style.opacity = 0;
        busyB = 0;
      }),
    );
  }, 60);
}
let winH = -1;
function relightAll() {
  const ms = now();
  L = env(ms);
  FLc = FLAG.map((c) => css(litc(c, 1 + (P.warm ? 1.1 : 0.25) * L.night)));
  litSky();
  litMist();
  for (const n in LY) relight(LY[n]);
  for (const n in TR) litTerrain(TR[n]);
  if (P.g === 'h') litFolk();
  litSpr();
  if (fg.length) relightFg();
  buildWin();
  words(ms);
}
function size() {
  const r = min(devicePixelRatio || 1, 1920 / innerWidth);
  W = cv.width = Math.round(innerWidth * r);
  H = cv.height = Math.round(innerHeight * r);
  k = H / VH;
  VW = W / k;
  setPlace(place(Date.now()));
}
function frame(p) {
  requestAnimationFrame(frame);
  const fast = dayPlay || PLAY;
  if (p - last < (fast ? 60 : STAY ? 50 : 40) || busyB) return;
  last = p;
  if (dayPlay && p - dayT0 > 60000) {
    dayPlay = 0;
    light = 0;
  }
  const id = place(Date.now());
  if (id !== cur || modeOf(id, Date.now()) !== MODE) {
    change(id);
    return;
  }
  if (fast ? p - light > 150 : !light || p - light > 15000) {
    relightAll();
    light = p || 1;
  }
  P.draw(Q.get('ft') ? +Q.get('ft') : p / 1000 + 40);
}
W = innerWidth;
H = innerHeight;
buildSky();
size();
let rz;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(size, 150);
});
requestAnimationFrame(frame);
setInterval(() => {
  if (!PLAY) weather(cur);
}, 9e5);

/* leave: normally any movement or key. In second-screen mode only Esc or a double click, so the mouse can pass over. */
const t0 = performance.now();
let m0 = null;
const bye = () => {
  if (performance.now() - t0 < 1500 || Q.get('still')) return;
  window.close();
};
if (STAY) {
  addEventListener('dblclick', bye);
  addEventListener('mousemove', () => {
    document.documentElement.style.cursor = 'default';
    clearTimeout(m0);
    m0 = setTimeout(() => (document.documentElement.style.cursor = 'none'), 1500);
  });
} else {
  addEventListener('mousemove', (e) => {
    if (performance.now() - t0 < 2500) {
      m0 = null;
      return;
    }
    if (!m0) {
      m0 = [e.screenX, e.screenY];
      return;
    }
    if (hypot(e.screenX - m0[0], e.screenY - m0[1]) > 14) bye();
  });
  for (const v of ['mousedown', 'wheel', 'touchstart']) addEventListener(v, bye, { passive: true });
}
addEventListener('keydown', (e) => {
  if (e.repeat || ['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
  if (e.key === 'ArrowRight') {
    shift++;
    return;
  }
  if (e.key === 'ArrowLeft') {
    shift--;
    return;
  }
  if (e.key === 'd' || e.key === 'D') {
    dayPlay = dayPlay ? 0 : now();
    dayT0 = performance.now();
    light = 0;
    return;
  }
  if (!STAY || e.key === 'Escape') bye();
});
let lock;
const awake = async () => {
  try {
    const b = navigator.getBattery ? await navigator.getBattery() : { charging: true };
    if (b.charging && !document.hidden) {
      if (!lock || lock.released) lock = await navigator.wakeLock.request('screen');
    } else if (lock) {
      lock.release();
      lock = null;
    }
  } catch (e) {}
};
awake();
setInterval(awake, 3e4);
document.addEventListener('visibilitychange', awake);
