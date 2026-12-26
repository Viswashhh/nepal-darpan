# How to take part

Thank you for coming. Write in Nepali or English, Roman Nepali is fine too.

**No coding:** [describe a place](https://github.com/Viswashhh/nepal-darpan/issues/new?template=place.yml) or [correct a detail](https://github.com/Viswashhh/nepal-darpan/issues/new?template=fix.yml). You need a free GitHub account.

**Drawing a place for the shared version**
1. Press **Fork** at the top of the page.
2. Copy `together/places/_template.js` to `together/places/district-place.js`, for example `jumla-sinja.js`.
3. Change it, following [the guide](docs/DRAW_A_PLACE.md).
4. Open a pull request with one picture by day and one by night.

**Your own version:** see [community/README.md](community/README.md).

## What gets accepted

- Real places in Nepal, drawn with respect.
- Getting the local details right matters more than how pretty it looks.
- One place per file. If two people draw the same place, we keep the more accurate one in the shared version, and the other is welcome in `community/`.
- Correcting an existing place: use the same id in your file, and yours replaces it. The original stays as it was.
- Only photos you took yourself, or that are free to use. Do not copy other people's artwork.
- No links to other sites, no visitor tracking, no advertising, no party politics. Every contribution is read before it goes live.

## Changing the code

1. For anything bigger than a small fix, open an issue first so we don't do the same work twice.
2. Work in `engine/`, `shared/` or `tools/`. Not in `original/`.
3. Run `npm run format` and `npm test`.
4. One thing per pull request, with a picture before and after if it changes how something looks.

[How the code works](docs/ENGINE.md) explains the files and the short names. If AI wrote part of it, that is fine, just say so and check it yourself.

By sending something you agree that it is shared under the [MIT licence](LICENSE), and that you have the right to share it.

Please read [Being decent here](CODE_OF_CONDUCT.md) too.
