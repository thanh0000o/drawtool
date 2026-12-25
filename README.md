<picture><source media="(prefers-color-scheme: dark)" srcset="docs/logo-donker.svg"><img src="docs/logo.svg" width="200" alt="Kneed"></picture>

Kneed is a drawing tool where every stroke is 3D. You draw flat, with brushes that look like chrome, clay, glass or bone. Then you turn your drawing around, push and pull it like clay, and take it to Blender or a 3D printer.

It runs in your browser on a computer or tablet, in English and Dutch. You don't install anything and it works offline.

[Lees dit in het Nederlands](README.nl.md)

## Get started

1. Open [`dist/kneed.html`](dist/kneed.html) and click *Download raw file*.
2. Double-click the file and draw. Your drawing is saved in the browser.

## What you can do

- Draw with 116 brushes, each with its own sliders
- Melt strokes together, stack them, carve grooves or cut holes
- Sculpt what you drew: grab, push, twist, inflate, smooth
- Turn a word into 3D in twelve styles, also with your own fonts
- Bend words and drawings with fifteen warp shapes
- Work with layers and mirrors
- Add a glow, outline or shadow
- Light your drawing with studio lamps or an HDRI photo
- Export to OBJ, GLB, STL, PNG or a PDF postcard

## Good to know

Kneed is still in development. It isn't made for phones and hasn't been tested on a real iPad yet.

You can't redraw a stroke afterwards, but you can still sculpt, move, turn and recolor it.

## Code

Plain JavaScript with three.js. Build with `python build.py`, test with `sh test/alles.sh`. The files are explained in [docs/code.md](docs/code.md) (in Dutch).

HDRI photos by [Poly Haven](https://polyhaven.com) (CC0). [three.js](https://threejs.org) is MIT licensed.
