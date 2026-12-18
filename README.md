# jonagold.nyc

jon goldman's site. plain html, css and js, no build step for the main page. it is meant to run on github pages.

- `index.html`: the main page. the works come from `assets/data.js`, drawn by `assets/main.js`.
- `work/<id>/`: a page for each row of the index. after editing `assets/data.js`, run `node tools/build.mjs` to rewrite them.
- `cv.html`: the cv, printable.
- `img/`: photos (jpg), ink plates (`img/layers/*.webp`, transparent), the film loop.
- `system-log/`: the daily are.na and letterboxd log. `update-log.mjs` runs each morning (`.github/workflows/update-log.yml`) and the "lately" section reads `system-log/entries.json`. `system-log/sources.json` keeps each source's last good rows, so if are.na or letterboxd is down that morning, its rows stay up.

to look at it locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## rules for the design

a catalogue: a title page with the contents, then each work as a numbered plate on a grey mat (#f1f1f1; speckletone paper under every print, and no mat for the ceramics, which float on the white page), with a three-column label under it. lately is a contact sheet of hairline cells. white page, plain black type (archivo, dm mono), color only from the prints.  no grain, halftones, beige, serif, blue links, fluorescent pink or dark mode. hover stays subtle. copy is lowercase, plain and specific.

## still missing

- photos of the gospel of wealth pages
- a title for the untitled print
- a longer film loop (8–10 seconds)
- a scan of jon's handwriting for the spot reserved in `index.html`
