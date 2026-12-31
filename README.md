# Hue's Who

[Hue’s Who](https://hue.seamio.dev) pairs colors and turns a palette into light and dark themes.

## Local preview

    node test.js && python3 build.py
    python3 -m http.server 51823 --bind 127.0.0.1 --directory public

Open http://127.0.0.1:51823/ or open `public/index.html` directly.

- Pick the main color on the wheel, use the color picker or enter a 3- or 6-digit hex code. The wheel animates once on a fresh visit. Interaction stops the intro. Saved links and reduced motion skip it.
- **See combinations** shows six palettes based on the main color. **Use** applies the palette and scrolls to the theme sample. Changing the main color regenerates the partners in that style. **Fine-tune** exposes the individual roles, harmonies and dark preview.
- Switch between art, swatches and text. Text shows the highest-contrast pair in each set. The ratio applies to that pair only. Click a swatch to copy it, or copy the full set.
- The 12 ready-made palettes are available below the matches. Choosing one sets all four colors. Editing its main color generates fresh matches.
- A link ending in `#match-2456D7` starts with that color. Existing theme links preserve their exact values until edited.

## Source

`core.js` handles color calculations. `combinations.js` contains the collection and converts it to wheel state. The artwork in `prints.js` follows the same order as the collection. Each print uses the four palette colors for its background and shapes.

`page.html`, `gallery.css` and `gallery.js` define the interface. Run the tests and rebuild after editing these sources. The build writes `public/index.html` and the Arabic page, `public/ar/index.html`.

The Arabic page comes from the same sources. `ar.py` holds its wording. The build stops if an English phrase changes without it. New English text needs a line there too.

## Publish

To publish a tested build, run `firebase deploy --only hosting`.

## Licence

The code is MIT, see [LICENSE](LICENSE). The Hue's Who name and mark stay with SEAMIO.
