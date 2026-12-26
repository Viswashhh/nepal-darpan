/* Loads the original, then every added place, then starts the show. */
const TRY = (new URLSearchParams(location.search).get('try') || '').match(/^[a-z0-9_-]+\.js$/)?.[0] || '';
function oops(where, e) {
  console.error(where, e);
  if (!TRY) return;
  let d = document.getElementById('oops');
  if (!d) {
    d = document.createElement('div');
    d.id = 'oops';
    document.body.append(d);
  }
  d.textContent = where + '\n' + ((e && e.message) || e);
}
/* PLACE('id', {...}) puts a place in the window. Using the id of an existing place replaces that drawing. */
function PLACE(id, o) {
  for (const n of ['build', 'draw']) {
    const f = o[n];
    o[n] = function (...a) {
      try {
        return f.apply(this, a);
      } catch (e) {
        oops('Problem in ' + id + ', ' + n + '()', e);
        if (!TRY && n === 'draw') shift++;
      }
    };
  }
  PL[id] = o;
}
(() => {
  const files = [
    ...['engine', 'kit', 'places1', 'places2', 'places3', 'places4', 'drone', 'street', 'cities'].map(
      (f) => '../engine/' + f + '.js',
    ),
    ...(window.TOGETHER || []).filter((f) => f !== TRY).map((f) => 'places/' + f),
    ...(TRY ? ['places/' + TRY] : []),
    '../engine/run.js',
    '../shared/show.js',
  ];
  if (TRY) addEventListener('error', (e) => oops((e.filename || '').split('/').pop() + ' line ' + e.lineno, e.message));
  for (const f of files) {
    const s = document.createElement('script');
    s.src = f;
    s.async = false;
    s.onerror = () => oops('Could not load', f);
    document.body.append(s);
  }
})();
