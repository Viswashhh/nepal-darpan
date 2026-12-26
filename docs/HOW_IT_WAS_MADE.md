# How this was made

For developers, and anyone curious. If you know a better way to do any of this, [open an issue](https://github.com/Viswashhh/nepal-darpan/issues/new) and tell me.

## Tools

| For | Used |
|---|---|
| Writing the code | [Claude](https://claude.ai), an AI assistant, in a normal chat. I described what I wanted, looked at the result and asked for changes |
| Drawing | Plain JavaScript on an HTML canvas. The drone views are WebGL2 with hand-written shaders |
| Libraries in the site | None |
| Weather | [Open-Meteo](https://open-meteo.com/) |
| Checking the pictures | [Playwright](https://playwright.dev/) opening the page in headless Chromium |
| Formatting | [Prettier](https://prettier.io/) |
| Fonts | [Mukta](https://fonts.google.com/specimen/Mukta) and [Rozha One](https://fonts.google.com/specimen/Rozha+One) |

There are no image files behind the scenes. No image generator was used, no photo was traced and no map or satellite data went in. Every house, person and mountain is drawn by code when the page opens. The small pictures on the front page are screenshots of that.

## Steps for each place

1. **Read about it.** News articles and Wikipedia, mostly for the cities: what the main chowk is, what people sell, what they wear. The list is in [SOURCES.md](SOURCES.md).
2. **Draw it in daylight only.** Three or four flat layers, from far to near, made from shared pieces such as brick walls, tiled roofs, trees and people.
3. **Let the engine do the light.** Position and time give the sun and moon. That gives the sky colours, and every layer is recoloured to match. Windows and lamps are kept separately so they can come on at night.
4. **Mountains are a small 3D model.** Peaks and ridges are typed in as position and height, noise adds the rough surface, and each pixel is lit from the real direction of the sun.
5. **Cities are a small 3D model too.** Main roads, river and landmarks are placed by hand, then the ordinary houses are filled in by a random generator with a fixed seed. The camera follows a fixed path over it.
6. **Look at it.** Take screenshots in the morning, at sunset, at night, in fog and in rain. Put them side by side, find what is wrong, fix it, repeat.

Step 6 was most of the work. The first tries had lamplight on the sky, windows shining through temples, mirrored text on buses and mountains with visible lines across them.

## What I know is weak

- **City layouts** are simplified. Real roads from OpenStreetMap would be better, if someone knows how to bring them in without making it heavy, and with the right credit.
- **Mountain shapes** come from a few points per peak. Real elevation data would be more true.
- **Names in the code are short** (`P`, `L`, `VW`). It grew as a one-person hobby. [ENGINE.md](ENGINE.md) explains them, and clearer names are welcome.
- **Slow computers.** The drone view lowers its own sharpness when it is slow, but I have only tried it on one laptop.
- **No sound**, and little for people who use a screen reader.
- **Local details.** The biggest one. See [how to correct something](../CONTRIBUTING.md).

## If you use AI to contribute

That is fine, most of this was made that way. Three things matter:

- Say so in the pull request.
- Run it and look at it by day and by night before you send it.
- Check the facts about the place yourself. AI makes up local details easily.
