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

Kneed is een tekentool voor computer en tablet. Je tekent met penselen die eruitzien als chroom, klei, glas of bot, en elke streek is een echte 3D-vorm. Draai je tekening rond, duw en trek eraan zoals aan klei, en neem ze mee naar Blender of een 3D-printer.

Het werkt in je browser, in het Nederlands en het Engels. Je hoeft niets te installeren en het werkt zonder internet.

## Beginnen

1. Open [`dist/kneed.html`](dist/kneed.html) en klik op *Download raw file*.
2. Dubbelklik op het bestand en teken. Je tekening wordt bewaard in de browser.

## Wat je ermee kunt

- Tekenen met 200 penselen, van een gewone ronde lijn tot chroom, vacht, jade en porselein, elk met eigen schuiven
- Je eigen penseel maken van iets dat je tekende of van een plaatje, in 2D of 3D
- Een trui, een hoofd of je hele figuur in één tik van goud, glas, vacht of porselein maken
- Het materiaal van een hele laag veranderen: glans, metaal, doorzichtig, gloed, fluweel en meer
- Je eigen licht bewaren, sterretjes zetten waar jij wilt, en alles van licht en achtergrond in één tik uitzetten
- Tekenen met licht: gloeiende ogen schijnen op de huid eromheen
- Dunne, strakke 2D-lijnen tekenen, en diep inzoomen voor kleine details
- Een foto in lijnen veranderen en er verder op tekenen
- Een lijn, cirkel of driehoek uit de losse hand schetsen, Kneed trekt ze recht
- De ankerpunten van een lijn verslepen, en uiteinden aan elkaar klikken of verbinden
- Een heel personage kiezen en met één tik het haar, de trui, de broek of de schoenen wisselen
- Je personage laten zitten, lopen, dansen of vliegen: 24 houdingen, en alles wat het draagt gaat mee
- Aan handen, voeten, knieën of het hoofd trekken voor een eigen houding, die bewaren en op elk ander personage gebruiken
- Een hand aantikken en je personage steekt zijn eigen arm op, met een vredesteken, een microfoon, een spuitbus of een sigaret
- Een personage maken: begin met een bol, tik ogen, oren en slagtanden aan, of laat Kneed een monster voor je maken
- Een gezicht zelf samenstellen: de ogen van het ene, de neus of mond van het andere
- Eigen assets bewaren in je bibliotheek, als bestand meenemen, of los als PNG zonder achtergrond ophalen
- Meer dingen tegelijk kiezen met een kader en ze samen verplaatsen, groter maken of kleuren
- Aan de blokjes van een vorm trekken om hem te rekken, met Shift vanuit het midden
- Alles in 3D verschuiven, draaien en schalen, met pijlen, ringen en blokjes zoals in Blender
- Eén stuk van een klare vorm aantikken, zoals de lippen van een mond, en alleen dat stuk verplaatsen, groter maken of kleuren
- Het uiteinde van een arm verslepen om hem te buigen, de hand gaat mee
- Een kleur pakken van iets dat al in je tekening staat
- Een foto op je figuur plakken, zoals een echt oog
- Een 3D-model openen (GLB, OBJ of STL) en het verder kneden
- Vormen samenvoegen, uitsnijden en uitlijnen
- Hele figuren in elkaar laten smelten, en met één schuif kiezen hoe zacht de overgang is
- Elke vorm herhalen in een rij, een raster of een cirkel
- Je kleuren uit een foto halen
- Je eigen logo openen (SVG of PNG) en het in 3D zien in elke stijl
- Rechtstreeks op je vorm tekenen in het 3D-beeld
- Eerst boetseren in gewone klei en daarna inkleuren met verf, een kwast of een spuitbus
- Streken en vormen laten smelten, op elkaar leggen, groeven maken of gaten snijden
- Kneden wat je tekende: trekken, duwen, draaien, opblazen, gladmaken
- Een woord in 3D zetten in veertien stijlen, ook met je eigen lettertypes, of gewone tekst voor een poster
- Woorden en tekeningen buigen met vijftien warpvormen
- Werken met lagen en spiegels, van elke vorm een klein plaatje zien in de lijst, en elke laag of losse lijn even verbergen met haar oogje
- Meerdere figuren in één tekening maken, elk met een eigen spiegellijn, en ze in hun geheel verplaatsen
- Een gloed, rand of schaduw toevoegen
- Van een personage een speeltje uit een oud computerspel maken, of gevouwen papier
- Je tekening belichten met studiolampen of een HDRI-foto, ook een eigen, of ze in een fotostudio in elke kleur of in een eenvoudig landschap zetten
- Je beeld eerst bekijken voor je het opslaat, met klare camerastanden of een eigen stand
- Een korte video bewaren waarin je tekening ronddraait
- Exporteren naar OBJ, GLB, STL, PNG, JPG (tot 8000 pixels), SVG of een postkaart in PDF

## Goed om te weten

Kneed is nog in ontwikkeling. Het is niet gemaakt voor gsm en nog niet getest op een echte iPad.

Een getekende lijn kun je achteraf dikker maken, verplaatsen, aan haar punten verslepen of een andere kleur of een ander penseel geven. Bij tekeningen uit oudere versies kan dat soms alleen per deel.

Je eigen penselen blijven in de browser waarin je ze maakte. Ze gaan ook mee in elke tekening die ze gebruikt.

Elk gedetailleerd figuur vraagt geheugen. Wordt je computer traag, zet Detail dan een stap lager of verberg de figuren waar je niet aan werkt.

## Code

Gewone JavaScript met three.js. Bouwen doe je met `python build.py`, testen met `sh test/alles.sh`. Wat elk bestand doet staat in [docs/code.md](docs/code.md).

HDRI-foto's van [Poly Haven](https://polyhaven.com) (CC0). [three.js](https://threejs.org) heeft een MIT-licentie.
