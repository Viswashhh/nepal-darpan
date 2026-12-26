/* A small working place. Copy this file, rename it "district-place.js", and change it bit by bit.
   See it:  together/index.html?try=_template.js&p=my-place
   Night:   add  &still=1&t=2026-12-26T19:00      Rain: add  &wx=63,95,10,22
   The full guide is in docs/DRAW_A_PLACE.md */

PLACE('my-place', {
  en: 'My village',
  district: 'Jumla',
  by: 'your-github-name',

  ...HER({
    ne: 'मेरो गाउँ', // big name on screen
    at: 'जुम्ला', // small line under it
    lat: 29.27,
    lng: 82.18, // real position: gives the sun, moon and weather
    vc: 0, // which way you look: 0 north, 90 east, 180 south, 270 west
    hz: 640, // horizon height. The picture is always 900 tall, 0 is the top
    fov: 80,

    // who walks here: [kind, main colour, second colour]
    looks: [
      ['sari', '#a8263a', '#d9a33c'],
      ['topi', '#8d8574', '#5c564c'],
      ['doko', '#7a5a4a', '#4a4a3a'],
      ['student', '#a9c6e0', '#26334a'],
      ['shawl', '#6a5a4c', '#a8322e'],
      ['youth', '#26262c', '#4a4a52'],
    ],

    // drawn once, in daylight. The engine makes it dusk, night and fog. C is the middle of the screen, VW the width
    build(C) {
      const ground = 770;
      hillsL(200, 0); // hills on the horizon

      layer('back', 0.25, (g) => {
        // .25 = how much haze it gets
        seed = 11; // same seed, same drawing every time
        g.fillStyle = '#7f8f52';
        g.fillRect(0, ground - 110, VW, 130);
        treeLine(g, ground - 90, 120, GREEN, -10, VW + 10, 0.7);
      });

      layer('main', 0.05, (g) => {
        seed = 12;
        for (const x of [-420, -250, 210, 380]) house(g, C + x, ground, 140, 2, 52); // x, y, width, floors, floor height
        pag(g, C, ground, {
          pw: [[96, 18]],
          core: 44,
          ch: 58,
          roofs: [
            [104, 44],
            [66, 48],
          ],
          gj: 16,
        }); // a two-roof temple
        bigTree(g, C - 520, ground + 8, 300, GREEN);
      });

      layer(
        'front',
        0.02,
        (g) => {
          seed = 13;
          paving(g, ground, '#a5937a', '#7c6c58', C); // stone ground
        },
        { ground: 1 },
      );
    },

    // lamps after dark: [x, y, size, strength]
    lights: (C) => [
      [C, 700, 260, 1],
      [C - 300, 730, 240, 0.8],
      [C + 340, 730, 240, 0.8],
    ],

    // things that move, drawn every frame. t is seconds, L.hr is the hour in Nepal, L.night goes 0 to 1
    life(t, C) {
      flags(t, C, 560, C - 330, 660, 24, 22, 11); // prayer flags between two points
      pigeons(t, C - 120, 836, 130, 20, 45);
    },

    // walking people: [y, size, how many, direction, speed, offset]
    lanes: [
      [792, 0.95, 9, 1, 12, 1],
      [824, 1.15, 7, -1, 14, 4],
    ],
    op: 5,
    cl: 20, // busy from 5 in the morning to 8 at night
  }),
});
