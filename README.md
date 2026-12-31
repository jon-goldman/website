# jonagold.nyc

jon goldman's site. plain html, css and js, no build step for the main page. it is meant to run on github pages.

- `index.html`: the main page. the works come from `assets/data.js`, drawn by `assets/main.js`.
- `work/<id>/`: a page for each row of the index. after editing `assets/data.js`, run `node tools/build.mjs` to rewrite them.
- `cv.html`: the cv, one page. `cv.pdf` is the same sheet printed from chrome (letter, no headers or footers).
- `img/og/`: the link preview cards, the picture a text, email or post shows for a link to the site. each is a plate: number, title, year and medium on the left, the work flush right, prints on speckletone. `node tools/og.mjs` draws them all (or `node tools/og.mjs matador` for one) with google chrome; `tools/og.html` lays them out. plate numbers come from the order in `assets/data.js`, so after adding or moving a work run `node tools/build.mjs`, then `node tools/og.mjs`.
- the book on plate 01: `pages` in `assets/data.js` lists the spreads in order, and `open` is the one it rests on. each spread needs three pictures: `img/book-<n>.jpg` (1600 × 1040, both pages), `img/book-m-<n>.jpg` (900 × 585) for the rows on the book's own page, and `img/book-s-<n>.jpg` (480 × 312) for the contact sheet under it. the sheet is seven across, so keep the cover plus the spreads to a multiple of seven.
- the pots on plates 10 and 11: `sides` in `assets/data.js` lists every side of a pot, with each picture's width and height, and they stand in one row at one height. `make` is the strip under them on the main page; each picture there needs a small square one too, `img/<name>-s.jpg` (480 × 480).
- `img/`: photos (jpg), ink plates (`img/layers/*.webp`, transparent), the film loop.
- `system-log/`: the daily are.na and letterboxd log. `update-log.mjs` runs each morning (`.github/workflows/update-log.yml`) and the "lately" section reads `system-log/entries.json`. `system-log/sources.json` keeps each source's last good rows, so if are.na or letterboxd is down that morning, its rows stay up.

to look at it locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## rules for the design

a catalogue: the film and one line, the contents, then each work as a numbered plate. a plate is a label column on the left (big plate number, title, year and medium, a sentence or two, links) and the work hung flush to the right edge, with only space between plates, no rules. the prints share one plate: six prints on one wall at their sizes next to each other, whole in one window on a computer and on an upright phone (`WALL` in `assets/data.js` says where each hangs, in inches; wavy lights is 5% small, to stand level with matador), on a full-width speckletone sheet that fades in and out with no hard edge; press a print and that sheet comes off the wall, as large as the window allows, on the same paper (swipe or arrow keys for the next; press it, pull it down or go back to return it); ceramics float on the white page. a work page with a picture opens with the work, as large as the window allows, with a small label beside its foot and any other views under the two; on a phone the work comes right under the bar and the label under it, and the three trees go one at a time, by swiping. a work in words keeps its big title. the book's page lays it flat: the cover and the opening note first, then every spread at one size, three across (two on a phone), and a press on any page opens it to fill the window; on an upright phone a spread opens one page at a time. under the trees, matador and green water stands the print half made: a band for each ink, left to right, the last one the finished print (`INKED` in `assets/page.js` says where the ink files sit on each scan). on a computer, the next work comes up over the bottom edge of the window at the foot of every work page, on its own ground (paper or white); one with no picture comes up as its title. phones and tablets keep two plain links there. which picture and how wide is `RISE` in `assets/page.js`, so a new work needs a row there. lately is a contact sheet of edge-to-edge squares. white page, plain black type (archivo, dm mono), color only from the prints.  no grain, halftones, beige, serif, blue links, fluorescent pink or dark mode. hover stays subtle. copy is lowercase, plain and specific.

## still missing

- photos of the gospel of wealth pages
- a title for the untitled print
- a longer film loop (8–10 seconds)
- a scan of jon's handwriting for the spot reserved in `index.html`
