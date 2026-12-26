# Nepal Darpan · नेपाल दर्पण

The dynamic screensaver. A free **Nepali screensaver** (नेपाली स्क्रिनसेभर) that runs in real Nepal time and weather.

[![Nepali screensaver showing Pashupatinath in the evening, inside a carved Newar window](pictures/share.jpg)](https://viswashhh.github.io/nepal-darpan/)

**[Open it here](https://viswashhh.github.io/nepal-darpan/)**. It runs in the browser, nothing to install.

Namaste. This is a hobby project of mine. It shows places of Nepal on your screen, in Nepal time and with the weather they are having right now. If it is raining in Dharan, it rains here. When it gets dark there, it gets dark here.

- 49 places for now: temples, durbar squares, lakes, himals, jungles
- 7 cities: Kathmandu, Biratnagar, Dharan, Birgunj, Butwal, Nepalgunj and Dhangadhi. First a drone flight over the city, then the street with its people, rickshaws and shops
- The place changes every 15 minutes, and everyone sees the same one
- One screen, second screen or all screens together

I live in Finland, and it is dark here most of the winter. That is how the idea came.

## Some things will be wrong

AI (Claude) did most of the drawing, from what is written online. City layouts are simplified and most ordinary houses are made up, so please don't use it as a map. If you know a place and something looks off, tell me. Also, 45 districts are not there at all yet.

## If you want to join

| | |
|---|---|
| **Describe your place** | [Fill this form](https://github.com/Viswashhh/nepal-darpan/issues/new?template=place.yml). Nepali or English, no coding |
| **Something is wrong** | [Tell me here](https://github.com/Viswashhh/nepal-darpan/issues/new?template=fix.yml) |
| **Draw a place** | [Copy one file and change it](docs/DRAW_A_PLACE.md). You can use AI for it, there is [a ready text to paste](docs/ASK_AN_AI.md) |
| **Make your own version** | [Do whatever you like with it](community/README.md). It gets listed on the site with your name |

More in [CONTRIBUTING.md](CONTRIBUTING.md).

## For developers

Plain JavaScript, canvas and WebGL2, no libraries. Every house, person and mountain is drawn by code, there are no image files behind it.

```
git clone https://github.com/Viswashhh/nepal-darpan.git
cd nepal-darpan
npm start          # then open http://localhost:8000 (needs Node 20 or newer)
```

- [How it was made](docs/HOW_IT_WAS_MADE.md): the tools, the steps, and what I know is weak
- [How the code works](docs/ENGINE.md)

If you know a better way to do something, please [tell me](https://github.com/Viswashhh/nepal-darpan/issues/new).

## Folders

```
original/     my first version, stays as it is
engine/       the code that draws everything, improve this one
together/     what everyone sees: the original plus places people add
community/    your own versions, one folder each
docs/         how to draw a place, how it was made, how the code works
tools/        local server, tests and checks
```

## Small things

- You start it yourself in the browser. It does not switch on by itself like a Windows screensaver.
- For two or more screens use Chrome or Edge on a computer. The browser asks for permission the first time.
- **←** **→** change the place, **D** shows a full day in one minute, **Esc** closes.
- [MIT licence](LICENSE): use it and change it, just keep the credit. Fonts and weather have [their own](THIRD_PARTY.md).
- Weather comes from [Open-Meteo](https://open-meteo.com/). I don't collect anything.

Bishwas Basnet ([@Viswashhh](https://github.com/Viswashhh))
