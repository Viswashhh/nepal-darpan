# Draw a place

You change one small file. The engine takes care of sunrise, night, stars, fog, rain and lamps.

## Start

1. Fork the project and download it, or open it in GitHub's web editor (press `.` on the page).
2. Copy `together/places/_template.js` to a new name in the same folder, such as `jumla-sinja.js`.
3. See it. In the project folder run `npm start` (or `python -m http.server`). Opening the file directly does not work, then open
   `http://localhost:8000/together/?try=jumla-sinja.js&p=my-place`

   `p` is the id in the first line of your file. If something is wrong, a red box tells you what and where.

Add these to the address to test:

| Add | You see |
|---|---|
| `&still=1&t=2026-12-26T18:30` | half past six in the evening, Nepal time |
| `&still=1&t=2026-07-15T14:00&wx=65,95,10,22` | monsoon rain (weather code, cloud %, wind, temperature) |
| `&still=1&t=2026-01-10T07:30&wx=45,100,2,8` | winter fog |

## The picture

The picture is always 900 tall, with 0 at the top. `VW` is its width, which changes with the screen, so place things from the middle: `C - 200`, `C + 350`. You draw daylight only.

- `layer('back')`, `layer('main')`, `layer('front')`: three sheets, far to near. All three are needed.
- `lights`: where lamps shine after dark.
- `life`: what moves, drawn again and again.
- `lanes`: people walking.

## Ready-made pieces

Inside a layer, `g` is a normal canvas pen, so you can draw anything. These save time:

| Piece | Draws |
|---|---|
| `house(g, x, y, width, floors, floorHeight)` | painted concrete house |
| `newari(g, x, y, width, floors)` | brick house with carved windows |
| `pag(g, x, y, {pw, core, ch, roofs, gold})` | tiered temple. `roofs: [[width, height], ...]`, `gold: 1` gilds the top one |
| `chaitya(g, x, y, size)`, `chorten(g, x, y, size)` | small stupas |
| `lodge(g, x, y, width, {c, r, t})` | stone mountain house. Colours: wall, roof, window |
| `bigTree(g, x, y, height, GREEN)`, `pine(g, x, y, height)`, `treeLine(g, y, height, GREEN, x0, x1)` | trees |
| `leafClump(g, x, y, radius, GREEN, leaves, size)` | bushes |
| `paving(g, y, colour, colour2, C)` | stone ground |
| `rock`, `patch`, `line`, `poly`, `dot`, `ell`, `bricks`, `tiles` | simple shapes |
| `win(g, x, y, w, h)` | a window that lights up at night |

Inside `life`: `flags`, `pigeons`, `redflag`, `campFire`, `water`, and `yak` or `horse` through `herdOf`. Search `engine/` for examples of each.

People: `sari`, `ghunghat`, `dhoti`, `lungi`, `kurta`, `kurti`, `burqa`, `rana`, `limbuni`, `topi`, `coat`, `student`, `youth`, `football`, `shawl`, `sack`, `doko`, `traffic`, `monk`, `pack`. Give each two colours.

Good places to learn from: `PL.changu` in `places4.js` (temple), `PL.rara` in `places3.js` (lake and mountains), `engine/cities.js` (a whole city).

## With an AI assistant

Copy the text in [ASK_AN_AI.md](ASK_AN_AI.md), add what you know about your place, and give it to Claude, ChatGPT or another assistant. Then check it properly, because it will get local things wrong.

## Before you send it

- [ ] It looks right by day and by night
- [ ] Name in Nepali and English, real latitude and longitude
- [ ] Someone from there would recognise it
- [ ] `by:` has your GitHub name
