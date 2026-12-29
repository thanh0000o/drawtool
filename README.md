<div align="center">

<p>
<img src="docs/logo.webp" width="560" alt="Kneed">
</p>

<p>
<img alt="status: in development" src="https://img.shields.io/badge/status-in_development-e01460?style=flat&labelColor=4a4a4a">
<img alt="runs in: your browser" src="https://img.shields.io/badge/runs_in-your_browser-2338c4?style=flat&labelColor=4a4a4a">
<img alt="export: OBJ, GLB, STL, PNG, SVG, PDF" src="https://img.shields.io/badge/export-OBJ_·_GLB_·_STL_·_PNG_·_SVG_·_PDF-dcb548?style=flat&labelColor=4a4a4a">
</p>

<p>
<a href="README.md"><img alt="Read in English" src="https://img.shields.io/badge/Read_in_English-2338c4?style=for-the-badge"></a>
<a href="README.nl.md"><img alt="Lees in het Nederlands" src="https://img.shields.io/badge/Lees_in_het_Nederlands-e01460?style=for-the-badge"></a>
</p>

</div>

---

Kneed is a drawing tool for computer and tablet. You draw with brushes that look like chrome, clay, glass or bone, and every stroke is a real 3D shape. Turn your drawing around, push and pull it like clay, and take it to Blender or a 3D printer.

It runs in your browser, in English and Dutch. You don't install anything and it works offline.

## Get started

1. Open [`dist/kneed.html`](dist/kneed.html) and click *Download raw file*.
2. Double-click the file and draw. Your drawing is saved in the browser.

## What you can do

- Draw with 200 brushes, from a plain round line to chrome, fur, jade and porcelain, each with its own sliders
- Make your own brush from something you drew or from a picture, in 2D or 3D
- Save your own light, place sparkles where you want, and switch off all light and background with one tap
- Draw with light: glowing eyes shine on the skin around them
- Draw thin, clean 2D lines, and zoom in deep for small details
- Turn a photo into lines and keep drawing on it
- Sketch a line, circle or triangle by hand and Kneed straightens it for you
- Move the anchor points of a line, and snap or join line ends
- Pick a whole character and swap the hair, sweater, pants or shoes with one tap
- Let your character sit, walk, dance or fly: 24 poses, and everything it wears comes along
- Pull its hands, feet, knees or head to make your own pose, save it, and use it on any other character
- Tap a hand and your character raises its own arm, with a peace sign, a mic, a spray can or a cigarette
- Build a character: start with a ball, tap eyes, ears and fangs, or let Kneed make a monster for you
- Mix your own face: the eyes of one, the nose or mouth of another
- Save your own assets in a library, take them along as a file, or get them as a PNG without background
- Select several things with a box and move, resize or color them together
- Pull the handles of a shape to stretch it, with Shift from the middle
- Move, rotate and scale anything in 3D, with arrows, rings and little cubes like in Blender
- Tap one piece of a ready-made shape, like the lips of a mouth, and move, resize or recolor only that piece
- Drag the end of an arm to bend it, and the hand comes along
- Pick a color from anything already in your drawing
- Stick a photo on your figure, like a real eye
- Open a 3D model (GLB, OBJ or STL) and keep sculpting it
- Join, cut out and line up shapes
- Melt whole figures into each other, and choose with one slider how soft the join is
- Repeat any shape in a row, a grid or a circle
- Get your colors from a photo
- Open your own logo (SVG or PNG) and see it in 3D in every style
- Draw straight onto your shape in the 3D view
- Sculpt in plain clay first, then color it in with fills, a brush or a spray can
- Turn a sweater, a head or your whole figure into gold, glass, fur or porcelain with one tap
- Change the material of a whole layer: gloss, metal, see-through, glow, velvet and more
- Melt strokes and shapes together, stack them, carve grooves or cut holes
- Sculpt what you drew: grab, push, twist, inflate, smooth
- Turn a word into 3D in fourteen styles, also with your own fonts, or set plain text for a poster
- Bend words and drawings with fifteen warp shapes
- Work with layers and mirrors, see a small picture of every shape in the list, and hide any layer or single line with its eye
- Make several figures in one drawing, each with its own mirror line, and move them as a whole
- Add a glow, outline or shadow
- Turn a character into a toy from an old video game, or into folded paper
- Light your drawing with studio lamps or an HDRI photo, also your own, or put it in a photo studio in any color, or in a simple landscape
- See your picture before you save it, with ready-made camera shots or your own
- Save a short video of your drawing turning around
- Export to OBJ, GLB, STL, PNG, JPG (up to 8000 pixels), SVG or a PDF postcard

## Good to know

Kneed is still in development. It isn't made for phones and hasn't been tested on a real iPad yet.

You can make a line thicker, move it or its points, or give it another color or brush after you drew it. In drawings from older versions, this may only work per part.

Your own brushes stay in the browser you made them in. They also travel along inside every drawing that uses them.

Each detailed figure takes memory. If your computer gets slow, set Detail one step lower or hide the figures you aren't working on.

## Code

Plain JavaScript with three.js. Build with `python build.py`, test with `sh test/alles.sh`. The files are explained in [docs/code.md](docs/code.md) (in Dutch).

HDRI photos by [Poly Haven](https://polyhaven.com) (CC0). [three.js](https://threejs.org) is MIT licensed.
