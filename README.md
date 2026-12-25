<div align="center">

<p>
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/logo-donker.svg"><img src="docs/logo.svg" width="260" alt="Kneed"></picture>
</p>

<p>
<img alt="status: in development" src="https://img.shields.io/badge/status-in_development-e2725b?style=flat-square&labelColor=2b2b2b">
<img alt="runs in: your browser" src="https://img.shields.io/badge/runs_in-your_browser-3a3cf0?style=flat-square&labelColor=2b2b2b">
<img alt="install: nothing" src="https://img.shields.io/badge/install-nothing-3f9b6c?style=flat-square&labelColor=2b2b2b">
<img alt="language: EN · NL" src="https://img.shields.io/badge/language-EN_·_NL-8a5cd1?style=flat-square&labelColor=2b2b2b">
<img alt="export: OBJ · GLB · STL · PNG · PDF" src="https://img.shields.io/badge/export-OBJ_·_GLB_·_STL_·_PNG_·_PDF-555555?style=flat-square&labelColor=2b2b2b">
</p>

<p>
<a href="#english"><img alt="Read in English" src="https://img.shields.io/badge/Read_in_English-e2725b?style=for-the-badge"></a>
<a href="#nederlands"><img alt="Lees in het Nederlands" src="https://img.shields.io/badge/Lees_in_het_Nederlands-3a3cf0?style=for-the-badge"></a>
</p>

# Kneed

**Draw flat, get real 3D. Every stroke has volume the moment you make it.**

*Teken plat, krijg echt 3D. Elke streek heeft meteen volume.*

</div>

---

<img src="docs/scherm.jpg" alt="Kneed: a word in night chrome, with the styles and sliders on the left">

## English

Kneed is a drawing tool for computer and tablet. You draw with brushes that look like chrome, clay, glass or bone. What you draw is a real 3D shape, so you can turn it, keep drawing on the sides, push and pull it like clay, and take it to Blender, a 3D printer or a postcard.

### Open it

1. Open [`dist/kneed.html`](dist/kneed.html) and click *Download raw file*.
2. Double-click the file. It works without internet and saves your drawing in the browser by itself.

### What you can do

| | |
|---|---|
| **Draw** | 116 brushes in eleven families. Strokes melt together, lie on top, carve a groove or cut a hole. Every brush has its own sliders. |
| **Sculpt** | Ten tools: grab, hook, push, stretch, twist, pinch, inflate, groove, smooth and flatten. |
| **Text** | Type a word, tap a style, done. Twelve styles, a built-in alphabet, and your own fonts. Pull on letters to make spikes and swashes. |
| **Warp** | Fifteen shapes such as arc, wave and fish, for words and for drawings. |
| **Shapes** | One tap gives a row, a wreath, a frame or a pattern, in your own brush and color. |
| **Mirror** | Left and right, four sides, all around, or as a repeating pattern. Works for drawing and sculpting. |
| **Light** | Studio lamps, eight HDRI photos or your own. The background is separate: any color, or the photo itself. |
| **Effects** | Glow, outline, shadow, blending and opacity for the whole drawing. |
| **Layers** | Show, hide, group, merge and rename. Everything can be undone. |
| **Export** | OBJ and GLB for Blender, STL for printing, PNG, and postcards as PDF. |

<img src="docs/stijlen.webp" alt="The same word in nine text styles">

*One word, nine of the twelve styles. All pictures on this page are made with Kneed.*

### Good to know

- Made for computer and tablet, not for phones.
- A stroke cannot be redrawn afterwards, but you can sculpt it, move it, turn it and recolor it.
- Very large drawings continue on a coarser grid, so they always fit in memory.
- Not yet tested on a real iPad with Apple Pencil.

## Nederlands

Kneed is een tekentool voor computer en tablet. Je tekent met penselen die eruitzien als chroom, klei, glas of bot. Wat je tekent is een echte 3D-vorm. Je kunt ze draaien, op de zijkant verder tekenen, trekken en duwen zoals klei, en meenemen naar Blender, de 3D-printer of een postkaart.

### Openen

1. Open [`dist/kneed.html`](dist/kneed.html) en klik op *Download raw file*.
2. Dubbelklik op het bestand. Het werkt zonder internet en bewaart je tekening vanzelf in de browser.

### Wat je ermee kunt

| | |
|---|---|
| **Teken** | 116 penselen in elf groepen. Streken smelten samen, liggen erop, maken een groef of snijden een gat. Elk penseel heeft eigen schuiven. |
| **Kneden** | Tien gereedschappen: trekken, haak, duwen, rekken, draaien, knijpen, opblazen, groef, glad en plat. |
| **Tekst** | Typ een woord, tik een stijl aan, klaar. Twaalf stijlen, een eigen alfabet en je eigen lettertypes. Trek aan letters voor punten en zwier. |
| **Warp** | Vijftien vormen zoals boog, golf en vis, voor woorden en voor tekeningen. |
| **Vormen** | In één tik een rij, krans, kader of patroon, in je eigen penseel en kleur. |
| **Spiegel** | Links en rechts, vier kanten, rondom, of als patroon. Ook bij het kneden. |
| **Licht** | Studiolampen, acht HDRI-foto's of je eigen. De achtergrond staat daar los van: een kleur, of de foto zelf. |
| **Effecten** | Gloed, rand, schaduw, mengen en dekking voor je hele tekening. |
| **Lagen** | Tonen, verbergen, groeperen, samenvoegen en hernoemen. Alles kan terug. |
| **Export** | OBJ en GLB voor Blender, STL om te printen, PNG, en postkaarten als PDF. |

### Goed om te weten

- Gemaakt voor computer en tablet, niet voor gsm.
- Een streek kun je achteraf niet hertekenen, wel kneden, verplaatsen, draaien en kleuren.
- Heel grote tekeningen rekenen op een grover raster verder, zodat ze altijd passen.
- Je eigen .hdr-bestand onthoudt Kneed niet na het herladen.
- Nog niet getest op een echte iPad met Apple Pencil.

---

<details>
<summary><b>For developers / Voor wie de code wil lezen</b></summary>

### Hoe een streek ontstaat

1. De lijn wordt gladgestreken (`Rustige hand`) en krijgt per punt een dikte, met pendruk als je een pen gebruikt.
2. Van die lijn maakt de motor een afstandsveld: een fijn 3D-raster dat voor elk punt zegt hoe ver het oppervlak is. Penselen vervormen dat veld.
3. Streken smelten samen in dat raster. Alleen het geraakte stuk verandert.
4. Daaruit komt een net van vierhoeken. Elk punt schuift nog precies op het oppervlak.

Dat rekenwerk gebeurt in een werker op de achtergrond. Het scherm tekent intussen een voorproefje. Zodra je stilzit, stapelt het tot 28 beelden met een licht verschoven lamp, voor zachte schaduwen en gladde randen.

### Code

| Bestand | Wat |
|---|---|
| `src/engine.js` | van streek naar volume naar net, en alle exportformaten |
| `src/werker.js` | houdt de tekening bij op de achtergrond: tegels, lagen, terug en opnieuw, bewaren |
| `src/letters.js` | van letters naar omtrek en hartlijn, en meten of je ze nog leest |
| `src/app.js` | beeld, invoer, knoppen |
| `src/tekst.js` | tabblad Tekst: woorden, stijlen, lettertypes |
| `src/alfabet.js` | het eigen alfabet van Kneed |
| `src/kneden.js` | tabblad Kneden: gereedschap en het directe voorproefje |
| `src/vervorm.js` | het rekenwerk achter het kneden |
| `src/engels.js` | elke tekst als Nederlands\|Engels, en de taalknop |
| `src/voorbeelden.js` | klare vormen en de drie voorbeelden |
| `src/index.html` | opmaak |
| `src/hdri/` | de HDRI-foto's, omgezet naar kleine webp-bestanden |
| `build.py` | maakt `dist/kneed.html` (alles in één) en `dist/web.html` (three.js via cdnjs) |
| `test/smelt.js` | kijkt bij elk penseel of streken echt één geheel worden, zonder streep of gat in de rand |
| `test/plaatjes.js` | kijkt of elk penseel en elke vorm een eigen plaatje heeft |
| `tools/plaatjes.py` | bakt de plaatjes van penselen en voorbeelden (vraagt Playwright en Pillow) |
| `test/alles.sh` | draait alle testen tegelijk, in ongeveer een halve minuut |
| `test/lezen.js` | meet of een woord leesbaar blijft in elk penseel |
| `test/letters.js` | rekent de omtrek en hartlijn van letters na |
| `test/net.js` | kijkt of elk penseel een gesloten net geeft |
| `test/instellingen.js` | zet alle creatieve schuiven op uiterste standen en kijkt of het net gesloten blijft |
| `test/werker.js` | tekent op alle kanten en kijkt of terug en opnieuw exact kloppen |
| `test/lagen.js` | lagen en groepen: volgorde, samenvoegen, kopie, weg, terug |
| `test/kneden.js` | elk kneedgereedschap: vorm klopt, net blijft gesloten, terug is exact |
| `test/vol.js` | vult elk penseel een vorm echt op |
| `test/taal.js` | heeft elke tekst een Engelse vertaling |
| `test/groot.js` | heel dikke, grote streken worden nooit geweigerd |
| `test/hdri.js` | leest een nagemaakte HDRI en weigert kapotte bestanden |

Bouwen: `python3 build.py`. Testen: `node test/<naam>.js`. `net.js` en `instellingen.js` kun je in stukken tegelijk draaien: `node test/net.js 0 4` doet het eerste kwart. De HDRI-foto's komen van [Poly Haven](https://polyhaven.com) (CC0): studio_small_09, neon_photostudio, meadow_2, spruit_sunrise, venice_sunset, belfast_sunset_puresky, moonlit_golf en qwantani_moon_noon_puresky. Gebruikt [three.js](https://threejs.org) r128 (MIT, zie `vendor/`).

</details>
