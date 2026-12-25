<picture><source media="(prefers-color-scheme: dark)" srcset="docs/logo-donker.svg"><img src="docs/logo.svg" width="200" alt="Kneed"></picture>

Kneed is een tekentool waarin elke streek 3D is. Je tekent plat, met penselen die eruitzien als chroom, klei, glas of bot. Daarna draai je je tekening rond, duw en trek je eraan zoals aan klei, en neem je ze mee naar Blender of een 3D-printer.

Het werkt in je browser op computer of tablet, in het Nederlands en het Engels. Je hoeft niets te installeren en het werkt zonder internet.

[Read this in English](README.md)

## Beginnen

1. Open [`dist/kneed.html`](dist/kneed.html) en klik op *Download raw file*.
2. Dubbelklik op het bestand en teken. Je tekening wordt bewaard in de browser.

## Wat je ermee kunt

- Tekenen met 116 penselen, elk met eigen schuiven
- Streken laten smelten, op elkaar leggen, groeven maken of gaten snijden
- Kneden wat je tekende: trekken, duwen, draaien, opblazen, gladmaken
- Een woord in 3D zetten in twaalf stijlen, ook met je eigen lettertypes
- Woorden en tekeningen buigen met vijftien warpvormen
- Werken met lagen en spiegels
- Een gloed, rand of schaduw toevoegen
- Je tekening belichten met studiolampen of een HDRI-foto
- Exporteren naar OBJ, GLB, STL, PNG of een postkaart in PDF

## Goed om te weten

Kneed is nog in ontwikkeling. Het is niet gemaakt voor gsm en nog niet getest op een echte iPad.

Een streek kun je achteraf niet hertekenen, wel nog kneden, verplaatsen, draaien en kleuren.

## Code

Gewone JavaScript met three.js. Bouwen doe je met `python build.py`, testen met `sh test/alles.sh`. Wat elk bestand doet staat in [docs/code.md](docs/code.md).

HDRI-foto's van [Poly Haven](https://polyhaven.com) (CC0). [three.js](https://threejs.org) heeft een MIT-licentie.
