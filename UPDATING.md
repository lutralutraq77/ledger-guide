# Updating the guide

The guide is one HTML page, `index.html`, plus its screenshots in
`images/`. If GitHub Pages is switched on, it serves the page as it is from
`main`, folder `/ (root)`.

## Change the words

Each chapter is a `<section id="…">` in `index.html`. Edit the text in place.
To add a chapter, copy a section, give it a new `id`, and add a matching link
to the sidebar (`<aside>`) and to the chip row (`<nav class="chips">`).

Keep to the house style: plain, short, task-based sentences for shop staff,
and no shop or owner names.

## Retake the screenshots

The screenshots come from the clickable UI reference (the mock-up HTML).
You need Node with Playwright, and Python with Pillow.

```sh
cd tools
UI_HTML=/path/to/ui-reference.html OUT=shots node cap.js        # every screen
UI_HTML=/path/to/ui-reference.html OUT=shots node cap.js listings,review   # some
python3 draw.py            # optional: shots/chk-*.png show where the callouts land
```

`cap.js` signs in as the Owner, opens each screen, hides demo-only items, and
saves `shots/<name>.png` plus `shots/marks.json`, which holds each numbered
callout's box (as percentages) and its caption. To change a caption or what a
callout points at, edit that screen's list in `cap.js`.

Each screen has a dark and a light picture, because the guide has a
light/dark switch. Take the light set with `MODE=light` (for example
`MODE=light OUT=shots-light node cap.js`); the callout boxes are the same.

Then put both sets into the guide:

```sh
python3 apply.py shots shots-light                    # every screen that was taken
python3 apply.py shots shots-light listings,review    # only some
```

`apply.py` saves each picture in `images/` in three widths (WebP), and
rewrites that screen's callouts, legend and picture height in `index.html`.
For a new screen, first copy another screen's `<figure class="shot">` and the
`<ol class="legend">` after it, and change the file names in it.

`preview.png` is a picture of the guide itself: the Dashboard chapter in the
light theme, 1280 × 760. The application's README shows it.
