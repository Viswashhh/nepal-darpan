# How the code works

No framework and no build step. The pages load a few plain scripts in order, and they share one global scope. That is why the names are short, and why a new name must not clash with an existing one.

## Files in `engine/`

| File | What it does |
|---|---|
| `engine.js` | Maths, sun, moon and stars, light, sky, layers, clouds, rain, basic shapes |
| `kit.js` | 3D mountains, lamps, windows, flags, people, crowds, water, brick and roof pieces |
| `places1.js` to `places4.js` | The heritage and nature places |
| `drone.js` | The WebGL2 city: ground, houses, landmarks, shadows, flight |
| `street.js` | Street level: vehicles, stalls, shops |
| `cities.js` | The 7 cities: roads, landmarks, people, what is sold |
| `run.js` | Which place is shown when, weather, text, keys, the frame loop |

`original/src/` is a frozen copy of the first version. Improve `engine/`, not that one.

`shared/show.js` adds the buttons and full screen. `together/load.js` loads the engine, then every file in `together/places/`, then starts.

## One frame

1. `place(now)` picks the place. It uses only the clock and a fixed shuffle, so everyone gets the same one.
2. When the place changes, `build()` draws its layers once, in daylight, on canvases in memory.
3. Every 15 seconds `env(now)` works out the light, and the layers are recoloured.
4. About 20 times a second `draw(t)` puts sky, layers, lamps, moving things and rain on the screen.

## Names you will meet

| Name | Meaning |
|---|---|
| `PL`, `P` | All places by id, and the current one |
| `CT` | The cities |
| `L` | The light right now: `L.night` (0 to 1), `L.hr` (hour in Nepal), `L.fog`, `L.amb`, `L.s` sun, `L.m` moon |
| `wx` | The weather: `code`, `cloud`, `wind`, `temp` |
| `VW`, `VH` | Width and height in drawing units. `VH` is always 900 |
| `HZ`, `FOV`, `VC` | Horizon height, field of view, direction you look (0 is north) |
| `X`, `g` | The pen for the screen, and the pen for a layer |
| `LY`, `TR` | The layers, and the 3D mountains, of the current place |
| `WIN`, `lamp`, `shine` | Windows that light up, and lamplight |
| `seed`, `rnd()`, `rr(a, b)`, `pick(list)` | Random numbers that are the same every time for the same `seed` |
| `lerp`, `clamp`, `ss`, `mix` | Blend, limit, smooth step, blend colours |

## Working on it

```
npm install                 only needed for tests and formatting
npm start                   http://localhost:8000
npm test -- rara bandipur   checks those places and saves pictures in test-output/
npm test                    checks everything, takes a few minutes
npm run format              tidies the code
```

The first time, `npx playwright install chromium` gets the test browser.

Useful in the address: `p` place id, `t` Nepal time, `wx` weather as code, cloud, wind, temperature, `m=d` or `m=s` for drone or street, `u` from 0 to 1 for the position in the flight, `still=1` to hide the buttons and ignore the mouse.

The pages have a content security policy: scripts come only from this site, and the only outside address they may contact is the weather service. Please don't loosen it.
