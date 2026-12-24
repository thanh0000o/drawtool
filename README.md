# Kneed (werktitel)

Tekentool in de browser. Je tekent in 2D met penselen die eruitzien als chroom, klei, glas of folie. Elke streek is meteen echt volume, dus dezelfde tekening kun je kantelen, naar Blender halen, 3D-printen of als postkaart afdrukken.

## Openen

Dubbelklik op `dist/kneed.html`. Dat is één bestand dat zonder internet werkt, op computer en tablet (niet op telefoon). Je tekening wordt vanzelf bewaard in de browser.

## Wat deze eerste versie moet uitwijzen

1. Snappen mensen de tool zonder uitleg?
2. Welke van de 35 penselen gebruiken ze echt?
3. Gaan ze na het tekenen verder: naar Blender, de 3D-printer of een postkaart?

## Wat erin zit

- 35 penselen in vijf groepen: Metaal, Glans, Zacht, Pop en Wild
- lijn, opgeblazen kussen of blok, met vrije hand of zeven vormen
- streken laten smelten, erop leggen, een groef of een gat laten maken
- spiegelen, ook rondom
- bibliotheek met vormen die bij je penseel passen, en woorden in 3D
- zes decors waarvan de kleur meekomt in de weerschijn
- export: OBJ met kleuren (alleen vierhoeken), GLB, STL in millimeter, PNG, postkaart als PDF of rechtstreeks afdrukken

## Later

Boetseren en vrij in de ruimte tekenen. De code voor boetseren staat er al in, de knop staat uit (`data-m="boetseer"` in `src/index.html`).

## Code

| Bestand | Wat |
|---|---|
| `src/engine.js` | van streek naar volume naar net, en alle exportformaten |
| `src/app.js` | beeld, invoer, bibliotheek, knoppen |
| `src/index.html` | opmaak |
| `build.py` | maakt `dist/kneed.html` (alles in één) en `dist/web.html` (three.js via cdnjs) |
| `test/net.js` | kijkt of elk penseel een gesloten net geeft: `node test/net.js` |

Bouwen: `python3 build.py`. Er is niets te installeren. Gebruikt [three.js](https://threejs.org) r128 (MIT, zie `vendor/`).
