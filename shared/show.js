/* What the web needs around the show: buttons, full screen, closing. Loaded last, after run.js.
   ?embed  small silent copy inside the front page     ?popup  its own window on another screen */
(() => {
  const TO = /^http/.test(location.origin) ? location.origin : '*';
  const embed = Q.has('embed'),
    popup = Q.has('popup'),
    framed = window.parent !== window,
    root = document.documentElement;
  if (Q.has('still')) return;
  if (embed) {
    let on = true,
      wait = null;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => (on ? raf(f) : ((wait = f), 0));
    addEventListener('message', (e) => {
      if (e.source !== parent || !e.data || e.data.darpan !== 'run') return;
      on = !!e.data.on;
      if (on && wait) {
        const f = wait;
        wait = null;
        raf(f);
      }
    });
    let last = '';
    setInterval(() => {
      const p = info();
      if (p.id + hm(now()) !== last) {
        last = p.id + hm(now());
        parent.postMessage({ darpan: 'now', ...p }, TO);
      }
    }, 500);
    return;
  }
  function info() {
    const p = (window.PLACES || []).find((a) => a.id === cur),
      o = PL[cur] || {};
    return {
      id: cur,
      en: o.en || (p && p.en) || cur,
      by: o.by || '',
      time: new Date(now() + 20700000).toISOString().slice(11, 16),
      temp: wx.temp == null ? null : Math.round(wx.temp),
    };
  }
  const realClose = window.close.bind(window);
  function leave() {
    if (framed) parent.postMessage({ darpan: 'close' }, TO);
    else if (popup) realClose();
    else location.href = '../';
  }
  window.close = leave;
  const bar = document.createElement('div');
  bar.id = 'bar';
  bar.innerHTML =
    '<button data-a="prev" aria-label="Previous place">‹</button><p><b></b><small></small></p><button data-a="next" aria-label="Next place">›</button><button data-a="day" class="wide" title="See a whole day in one minute">One day in a minute</button><button data-a="full" aria-label="Full screen">⛶</button><button data-a="quit" aria-label="Close">✕</button>';
  document.body.append(bar);
  if (!document.fullscreenEnabled || framed) bar.querySelector('[data-a=full]').remove();
  const [b, s] = bar.querySelectorAll('p>*');
  function label() {
    const i = info();
    b.textContent = i.en;
    s.textContent = i.time + ' in Nepal' + (i.temp == null ? '' : ' · ' + i.temp + '°') + (i.by ? ' · by ' + i.by : '');
  }
  let hide;
  function show() {
    label();
    bar.classList.add('on');
    root.style.cursor = 'default';
    clearTimeout(hide);
    hide = setTimeout(() => {
      bar.classList.remove('on');
      root.style.cursor = 'none';
    }, 3200);
  }
  for (const v of ['pointermove', 'pointerdown', 'keydown']) addEventListener(v, show);
  setInterval(() => bar.classList.contains('on') && label(), 400);
  const step = (d) => {
    if (Q.has('p')) {
      const at = IDS.indexOf(cur);
      Q.delete('p');
      for (let i = 0; i < IDS.length; i++) {
        if (place(Date.now()) === IDS[at]) break;
        shift++;
      }
    }
    shift += d;
  };
  addEventListener(
    'keydown',
    (e) => {
      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && Q.has('p')) {
        e.stopImmediatePropagation();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }
    },
    true,
  );
  bar.addEventListener('dblclick', (e) => e.stopPropagation());
  bar.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (!a) return;
    e.stopPropagation();
    e.target.blur();
    if (a === 'prev' || a === 'next') step(a === 'next' ? 1 : -1);
    if (a === 'day') dispatchEvent(new KeyboardEvent('keydown', { key: 'd' }));
    if (a === 'full') document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen().catch(() => {});
    if (a === 'quit') leave();
  });
  if (popup) {
    const ask = document.createElement('div');
    ask.id = 'ask';
    ask.innerHTML =
      '<span>Click once to fill this screen<small>Move this window to the screen you want first. Esc closes it.</small></span>';
    document.body.append(ask);
    ask.addEventListener('dblclick', (e) => e.stopPropagation());
    ask.addEventListener('click', () => {
      ask.remove();
      root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    });
    let was = false;
    document.addEventListener('fullscreenchange', () => {
      if (document.fullscreenElement) was = true;
      else if (was) realClose();
    });
  }
})();
