# Kneed (werktitel)

Tekentool in de browser, voor computer en tablet. Je tekent plat, met penselen die eruitzien als chroom, klei, glas of folie. Elke streek is meteen echt volume. Je tekent verder op de zijkant, bovenkant of achterkant, en haalt het resultaat naar Blender, de 3D-printer of een postkaart.

## Openen

Dubbelklik op `dist/kneed.html`. Dat is één bestand dat zonder internet werkt. Je tekening wordt vanzelf bewaard in de browser.

## Wat deze versie moet uitwijzen

1. Snappen mensen de tool zonder uitleg?
2. Welke van de 73 penselen gebruiken ze echt?
3. Tekenen ze ook op de andere kanten, of blijft het bij voorkant?
4. Gaan ze daarna verder: naar Blender, de 3D-printer of een postkaart?

## Wat erin zit

- 73 penselen in acht groepen: Metaal, Glans, Zacht, 2D, Pop, Kunst, Huid en Wild. De 2D-penselen tekenen witte vlakken met een zwarte rand; een schuif maakt er echt 3D van
- lijn, kussen of blok, met vrije hand, rechte lijn, punten of een vorm; een rand errond en een hoogste dikte
- elk penseel afstelbaar: ritme, golven, patroon uitrekken en verdiepen, draaiing, tussenruimte, lengte van uitlopers en punten, plus mat, metaal en korrel; `Varieer` husselt ze
- streken laten smelten, erop leggen, een groef of een gat laten maken
- zes kanten om op te tekenen, plus een vrije 3D-weergave
- diepte: op wat er al ligt, of op een vaste diepte
- spiegelen: links en rechts, boven en onder, vier kanten, rondom (2 tot 32), herhalen als patroon, en aan de andere kant
- lagen en groepen: tonen, verbergen, hernoemen, slepen, kopiëren, samenvoegen. Een laag hoger in de lijst ligt ook echt vooraan. Alles kan terug
- snelbalk naast je tekening: terug, gom, dikte, smelt, erop, groef, gat, kleur, pipet, spiegel, vullen, vorige penselen en Wis alles
- licht: een studiolamp, acht HDRI-foto's of je eigen .hdr-bestand. De achtergrond staat daar los van: een kleur, of de foto zelf
- formaten zoals vierkant, 4:5, 9:16, postkaart en A4
- vormen die bij je penseel passen, en woorden in 3D
- export: OBJ met kleuren (alleen vierhoeken), GLB, STL in millimeter, PNG, postkaart als PDF of rechtstreeks afdrukken

## Hoe een streek ontstaat

1. De lijn wordt gladgestreken (`Rustige hand`) en krijgt per punt een dikte, met pendruk als je een pen gebruikt.
2. Van die lijn maakt de motor een afstandsveld: een fijn 3D-raster dat voor elk punt zegt hoe ver het oppervlak is. Penselen vervormen dat veld.
3. Streken smelten samen in dat raster. Alleen het geraakte stuk verandert.
4. Daaruit komt een net van vierhoeken. Elk punt schuift nog precies op het oppervlak.

Dat rekenwerk gebeurt in een werker op de achtergrond. Het scherm tekent intussen een voorproefje. Zodra je stilzit, stapelt het tot 28 beelden met een licht verschoven lamp, voor zachte schaduwen en gladde randen.

## Bekende grenzen

- Een getekende streek kun je niet meer van vorm veranderen, wel het hele deel verplaatsen, draaien, schalen en kleuren.
- Heel grote of heel dikke tekeningen rekenen op een grover raster verder, zodat ze altijd passen. Zo'n overgang duurt een paar seconden.
- Groepen gaan één niveau diep: een groep in een groep kan niet.
- Je eigen .hdr-bestand onthoudt Kneed niet na het herladen.
- Nog niet getest op een echte iPad met Apple Pencil.

## Code

| Bestand | Wat |
|---|---|
| `src/engine.js` | van streek naar volume naar net, en alle exportformaten |
| `src/werker.js` | houdt de tekening bij op de achtergrond: tegels, lagen, terug en opnieuw, bewaren |
| `src/letters.js` | van letters naar omtrek en hartlijn, en meten of je ze nog leest |
| `src/app.js` | beeld, invoer, knoppen |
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
| `test/groot.js` | heel dikke, grote streken worden nooit geweigerd |
| `test/hdri.js` | leest een nagemaakte HDRI en weigert kapotte bestanden |

Bouwen: `python3 build.py`. Testen: `node test/<naam>.js`. `net.js` en `instellingen.js` kun je in stukken tegelijk draaien: `node test/net.js 0 4` doet het eerste kwart. De HDRI-foto's komen van [Poly Haven](https://polyhaven.com) (CC0): studio_small_09, neon_photostudio, meadow_2, spruit_sunrise, venice_sunset, belfast_sunset_puresky, moonlit_golf en qwantani_moon_noon_puresky. Gebruikt [three.js](https://threejs.org) r128 (MIT, zie `vendor/`).
