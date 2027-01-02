# De code van Kneed

## Hoe een streek ontstaat

1. De lijn wordt gladgestreken (`Rustige hand`) en krijgt per punt een dikte, met pendruk als je een pen gebruikt.
2. Van die lijn maakt de motor een afstandsveld: een fijn 3D-raster dat voor elk punt zegt hoe ver het oppervlak is. Penselen vervormen dat veld.
3. Streken smelten samen in dat raster. Alleen het geraakte stuk verandert.
4. Daaruit komt een net van vierhoeken. Elk punt schuift nog precies op het oppervlak. Waar een vorm sterk bolt, zoals bij een dunne vinger, krijgt het net op het scherm vanzelf extra punten (`verfijn`). De export houdt de gewone vierhoeken. Zitten er kleine stukken in een deel, zoals tanden, dan rekent Kneed dat deel voor het bestand opnieuw uit, twee keer fijner (`netUit` in `src/werker.js`).

Dat rekenwerk gebeurt in een werker op de achtergrond. Het scherm tekent intussen een voorproefje. Elk deel onthoudt uit welke streken het gemaakt is. Verander je later een streek, dan speelt de werker die stappen opnieuw af vanaf dat punt. Zodra je stilzit, stapelt het tot 28 beelden met een licht verschoven lamp, voor zachte schaduwen en gladde randen.

## De vier stappen

Bovenaan staan Vorm, Inkleuren, Licht en Bewaar. In Vorm kies je links het gereedschap (`T.modus`): teken, kneed, tekst, vormen of schik. Inkleuren is dezelfde modus als teken, met `T.verf` erbij: vul, kwast, spuit of gom. Staat `T.houd` aan (Alleen kleur), dan houdt elk stukje huid zijn materiaal. Naast de penselen is er een gewone kwast (`KWAST`), die alleen kleur zet. De gom speelt de streken opnieuw af zonder verf en neemt daar de kleur van over.

## Materiaal per laag

Eén stuk apart een ander materiaal geven (Materiaal in de balk bij wat je koos) werkt anders: de lijn houdt haar vorm en krijgt `als`, het penseel waarvan ze de huid leent. Probeer je er een paar na elkaar, dan begint elke keer weer bij je eigen kleuren.

Een laag heeft een eigen `m`, met alleen wat afwijkt van gewoon (`src/materiaal.js`). De vorm en de tegels blijven gelijk: zo'n laag krijgt een kopie van `stof` met eigen getallen (`uMa`, `uMb`, `uMr`, `uMk`) en hetzelfde programma op de videokaart. Daarom werkt elke schuif meteen, ook op een grote tekening. In OBJ en GLB gaan kleur, glans, metaal, doorzichtig, lak en gloed mee. Parelmoer, was, lichte rand en reliëf zie je alleen in Kneed. Licht is `decor`.

Werk je eerst in klei, dan krijgt elke streek `klei: 1`. De werker geeft ze een eigen nummer (`kn`), en dus een eigen tint die je niet ziet. Zo vindt Vul later elk stuk apart terug. Een kopie houdt dat nummer.

## Eigen penselen, figuren en oogjes

Een eigen penseel is een stempel: een klein blokje volume (`src/stempel.js`). Langs je lijn komt het telkens opnieuw, of het wordt één keer uitgerekt. Het staat in de opslag van de browser en in elk bestand dat het gebruikt.

Een figuur is een groep lagen met een eigen midden `sp`, voor haar spiegellijn. Figuren waar je niet aan werkt, rusten: hun raster staat dan klein ingepakt in het geheugen.

Zet je een lijn uit met haar oogje, dan krijgt ze `uit: 1` in het recept en speelt de werker de vorm opnieuw af zonder die lijn. Staat alles van een deel uit, dan blijft zijn vorm bewaard en krijgt het deel zelf `uit: 1`.

## Klare vormen

Een onderdeel in `BIB` is getekend op een bol van maat 1. `opLijf` zoekt zijn plek op het echte lijf. Een mond komt uit `mondje`: eerst een holte (`stapel: 'druk'`), dan een lip eromheen, een donkere bodem en de tanden erin. Een hand of voet klikt vast aan het einde van een lijn (`handAan`) en krijgt de dikte van die lijn. `bouw` maakt pas een net als alle streken er liggen.

Golfarmen en toeters hebben geen eigen lijf: `rondom` zoekt de rand van je eigen vorm en zet ze daar neer. Een klare vorm staat in de lagen als één rij, met haar stukken eronder. Kies je die rij, dan gaan slepen, vergroten, Erop en Versmolten over de hele vorm (`vorm` in de werker). Heb je een vorm net neergezet, dan geldt een nieuw penseel of een nieuwe kleur nog voor die vorm, tot je iets anders tekent (`MEE`).

Een kleur kiezen toont meteen op de vorm: het scherm verkleurt de tegels zelf (`kleurOm`), de werker rekent pas na als je loslaat.

## Licht, look, effecten en achtergrond

Alles van de stap Licht staat in `decorK` (de achtergrondkleur) en `DL` (de rest). Een HDRI is een foto of een licht dat Kneed zelf tekent (`LICHT` in `src/lichten.js`). Een eigen HDRI of achtergrondfoto zit in `EIG` en gaat mee in het bestand, niet in de opslag van de browser. De weerspiegeling schuift een beetje mee met de plek op de vorm. Zo krijgt een plat stuk metaal een verloop en geen egaal grijs.

In het lagenpaneel krijgt elk van die dingen een rij (`src/sfeer.js`). Zet je er een uit, dan gaat haar instelling naar `DL.uit` en staat het gewone in de plaats. De rest van de code hoeft dus niet te weten dat er iets uit staat.

Van licht en achtergrond kun je meerdere versies hebben, om te vergelijken. De versie die je ziet staat gewoon in `DL`. De andere bewaren hun stand in `LGN`, en hun eigen foto of HDRI in `EIG.lg`. Tonen is dus hetzelfde als een tekening openen: `neemDecor` met die stand.

Een look is `DL.w`, de waarden waar ze naartoe wil. Wat je ziet is `DL.r`: gewoon plus het verschil keer `DL.hoe`. Elke look in `LOOK` noemt ook de schuiven die erbij horen.

## Terug en opnieuw

De werker houdt bij wat je tekent. Wat je instelt staat in `STEL`: een foto van alle instellingen per stap. Elke stap van de werker heeft een nummer dat altijd oploopt, en een instelling onthoudt na welk nummer ze kwam. Zo weet Ctrl+Z welke van de twee het laatst was.

## Bestanden

| Bestand | Wat |
|---|---|
| `src/engine.js` | van streek naar volume naar net, en alle exportformaten |
| `src/werker.js` | houdt de tekening bij op de achtergrond: tegels, lagen, terug en opnieuw, bewaren |
| `src/letters.js` | van letters naar omtrek en hartlijn, en meten of je ze nog leest |
| `src/app.js` | beeld, invoer, knoppen |
| `src/strak.js` | herkent een lijn, cirkel, driehoek of vierkant in wat je tekent en maakt die recht |
| `src/logo.js` | maakt van een plaatje omtrekken per kleur. Daarna is een logo een woord waarvan elke kleur een letter is |
| `src/tekst.js` | het gereedschap Tekst: gewone tekst, stijlen, lettertypes, je eigen logo. Gewone tekst komt op het scherm als scherpe letterranden, het raster eronder blijft nodig om te kneden |
| `src/alfabet.js` | het eigen alfabet van Kneed |
| `src/kneden.js` | het gereedschap Kneden en het directe voorproefje |
| `src/rekken.js` | de acht blokjes rond een gekozen deel (Shift rekt vanuit het midden), de schuiven Breedte, Hoogte en Diepte, en in het 3D-beeld de pijlen om te schuiven, de ringen om te draaien en de blokjes om te schalen (`HOE`) |
| `src/effect.js` | de effecten rond je tekening: rand, gloed, schaduw en de vier andere |
| `src/speel.js` | het effect Speelfiguurtje: je figuur in grote vlakken, driehoekjes of blokjes |
| `src/lichten.js` | de lichten die Kneed zelf tekent, je eigen HDRI en je eigen achtergrondfoto |
| `src/sfeer.js` | licht, look, effecten en achtergrond als rijen bij de lagen, hoe sterk een look is, terug na een instelling, en getallen typen bij een schuif |
| `src/gloed.js` | wat gloeit: een zachte gloed eromheen, en tot acht lichtpunten die op de rest schijnen |
| `src/vacht.js` | haartjes: dezelfde huid in een reeks laagjes, elk een stukje hoger, met alleen puntjes over. Het raster en de export blijven glad |
| `src/korrel.js` | de looks met korrel, drukwerk en een oud computerscherm |
| `src/landschap.js` | grond, lucht, water, wolken en planten rond je tekening |
| `src/studio.js` | de fotostudio: een wand die in de vloer overloopt, in zes soorten en elke kleur |
| `src/in3d.js` | tekenen in het 3D-beeld: van een streek op je scherm naar een pad op de vorm, en de ring op de huid |
| `src/huid.js` | het rekenwerk daarachter: buigt een streek langs de huid, en verft de huid zonder de vorm te veranderen |
| `src/inkleur.js` | de stap Inkleuren (Vul, Kwast, Spuitbus, Gom) en de schakelaar voor klei |
| `src/detail.js` | de keuze Detail: van Vlot tot Ultra, en de berekening wat je toestel aankan |
| `src/keuze.js` | lijnen kiezen in het lagenpaneel, ook meer tegelijk, assets in- en uitklappen, stukken van een klare vorm kiezen en apart bewerken, de kiesbalk en de hulplijnen |
| `src/punten.js` | ankerpunten verslepen, ook die van een klare vorm (een hand gaat mee met haar arm), uiteinden vastklikken en lijnen verbinden |
| `src/plakfoto.js` | een eigen foto uitknippen en op je figuur plakken |
| `src/lijnfoto.js`, `src/lijnfotoui.js` | een foto in dunne gladde lijnen veranderen, en het paneel daarvoor |
| `src/svg.js` | je tekening als SVG: gladde krommen uit het fijne platte beeld |
| `src/model.js` | een 3D-model (GLB, OBJ, STL) lezen en er klei van maken, als stempel |
| `src/kit.js` | personages: onderdelen in één maat, hele figuren, en wisselen met één tik |
| `src/shots.js` | het voorbeeld en de camerastanden bij het opslaan |
| `src/video.js` | de draaivideo: elk beeld apart maken, inpakken en het MP4-bestand schrijven |
| `src/herhaal.js` | wat je koos herhalen in een rij, een raster of een cirkel |
| `src/palet.js` | kleuren uit een foto halen |
| `src/tabs.js` | de tabs in het paneel: per gereedschap welke secties samen op een tab staan |
| `src/figuren.js` | meerdere figuren, elk met een eigen spiegellijn |
| `src/stempel.js` | het rekenwerk achter eigen penselen |
| `src/penmaken.js` | eigen penselen maken, bewaren en kiezen |
| `src/kijken.js` | de kubus om van kant te wisselen en de spiegellijn die je versleept |
| `src/materiaal.js` | het materiaal van een laag: twaalf klare materialen en de schuiven |
| `src/gewricht.js` | het geraamte van een figuur: waar de gewrichten zitten en hoe elke lijn meebuigt. Elke lijn onthoudt hoe ze was toen het figuur recht stond |
| `src/houding.js` | de lijst met houdingen en het paneel van de stap Houding om er een te kiezen |
| `src/houdpunt.js` | de punten waaraan je zelf trekt, alleen in de stap Houding, de snelle kopie die meteen meebuigt, en je eigen houdingen |
| `src/ster.js` | sterretjes die je zelf zet |
| `src/straal.js` | echt licht: een blok met afstanden uit je tekening (processor, op de achtergrond), en daar stralen doorheen (videokaart, als je stilzit) |
| `src/mijnlicht.js` | je eigen licht bewaren en weer kiezen |
| `src/vervorm.js` | het rekenwerk achter het kneden |
| `tools/proef.py` | opent Kneed op je eigen computer en bewaart elke tekening ook in de map `kopie` |
| `src/engels.js` | elke tekst als Nederlands\|Engels, en de taalknop |
| `src/voorbeelden.js` | klare vormen, onderdelen voor personages (`opLijf` zet ze op hun plek, `poppetje` en `monstertje` verzinnen er een) en de voorbeelden |
| `src/index.html` | opmaak |
| `src/penselen.webp`, `src/landen.webp` | de fotootjes op de knoppen |
| `src/logo.webp`, `docs/logo.webp` | het logo, klein voor in Kneed en groot voor de README |
| `src/hdri/` | de HDRI-foto's, omgezet naar kleine webp-bestanden |
| `build.py` | maakt `dist/kneed.html` (alles in één) en `dist/web.html` (three.js via cdnjs) |
| `test/smelt.js` | kijkt bij elk penseel of streken echt één geheel worden, zonder streep of gat in de rand |
| `test/plaatjes.js` | kijkt of elk penseel en elke vorm een eigen plaatje heeft |
| `tools/plaatjes.py` | bakt de plaatjes van penselen en voorbeelden (vraagt Playwright en Pillow) |
| `test/alles.sh` | draait alle testen tegelijk, in ruim een minuut |
| `test/lezen.js` | meet of een woord leesbaar blijft in elk penseel |
| `test/letters.js` | rekent de omtrek en hartlijn van letters na |
| `test/net.js` | kijkt of elk penseel een gesloten net geeft |
| `test/instellingen.js` | zet alle creatieve schuiven op uiterste standen en kijkt of het net gesloten blijft |
| `test/werker.js` | tekent op alle kanten en kijkt of terug en opnieuw exact kloppen |
| `test/streek.js` | verandert streken achteraf: zonder wijziging komt er precies hetzelfde uit, en wat erop ligt gaat mee |
| `test/lagen.js` | lagen en groepen: volgorde, samenvoegen, kopie, weg, terug, en meer lagen of rijen samen kiezen |
| `test/diepte.js` | een lijn over een bol of kubus blijft op de huid liggen, van elke kant en in elke dikte |
| `test/oog.js` | een lijn uitzetten en weer aan geeft precies terug wat er was |
| `test/snel.js` | het oogje rekent alleen het stukje rond de lijn na: vergelijkt dat vakje voor vakje met alles opnieuw rekenen. `node test/snel.js 1 8` doet acht figuren |
| `test/assen.js` | verplaatsen met de pijlen, ook in de diepte, en je keuze blijft staan na terug en opnieuw |
| `test/stukken.js` | elke klare vorm heeft evenveel namen als lijnen, en een lijn vindt haar stuk terug, ook in een oude tekening |
| `test/oor.js` | een oor op een lijf krijgt geen dubbele lijn, en bewaren wacht niet tot je stopt met tekenen |
| `test/punten.js` | ankerpunten en verbinden |
| `test/figuren.js` | figuren schuiven met hun spiegellijn mee |
| `test/stempel.js` | eigen penselen, van een tekening en van een plaatje |
| `test/toeval.js` | willekeurige stappen door elkaar, na elke stap moet alles nog kloppen. `node test/toeval.js 0 10` doet tien reeksen |
| `test/inkleur.js` | inkleuren houdt het materiaal, en de gom brengt terug wat eronder zat |
| `test/materiaal.js` | materiaal per laag: veilig uit een bestand, en mee in OBJ en GLB |
| `test/houding.js` | elk figuur in elke houding: voeten op de vloer, niets los, en eigen strepen blijven hangen |
| `test/houdpunt.js` | trekken aan een hand, voet, knie, heup of hoofd: botten blijven even lang, de hand komt waar je trekt en dubbeltik zet hem terug |
| `test/draai3.js` | draaien in 3D: alles kantelt als één stijf ding, en terugdraaien komt precies uit |
| `test/stof.js` | een ander materiaal in één tik, en je eigen kleuren komen terug |
| `test/raam.js` | kleine stukken zoals tanden krijgen hun eigen fijne net, zonder kier met de rest, ook in een 3D-bestand en ook als je erop verft |
| `test/studio.js` | elke studio heeft een kleur en geldige schuiven |
| `test/beeldlook.js` | de punten van een look zijn op je bewaarde beeld even groot als op het scherm |
| `test/huid.js` | een streek rond een bol is overal even dik, verf laat de vorm met rust, een vorm vastzetten, klei en Vul |
| `test/rek.js` | een gerekte vorm heeft de juiste maat, de overkant blijft staan, ze blijft scherp en terug is exact |
| `test/kneden.js` | elk kneedgereedschap: vorm klopt, net blijft gesloten, terug is exact |
| `test/handen.js` | een hand wijst naar buiten en zit vast, een mond is een echte holte, en elke look gebruikt bestaande schuiven |
| `test/verfijn.js` | het fijnere net van dunne vormen heeft nergens een kier, ook niet tussen twee tegels of na het kneden |
| `test/vol.js` | vult elk penseel een vorm echt op |
| `test/taal.js` | heeft elke tekst een Engelse vertaling |
| `test/groot.js` | heel dikke, grote streken worden nooit geweigerd |
| `test/naden.js` | een penseel mag zijn eigen rand niet uitwissen, en de grens tussen twee materialen blijft glad |
| `test/logo.js` | wordt een plaatje de juiste omtrekken, rond en op maat |
| `test/poppetje.js` | zit elk onderdeel van een personage echt op het lijf |
| `test/buis.js` | een ronde lijn die schuin de diepte in loopt is een gladde buis, zonder ribbels |
| `test/kit.js` | klopt elk onderdeel en elk heel personage, zit elke hand aan de arm vast en elke sigaret op de mond |
| `test/strak.js` | herkent Strak de juiste vorm, en blijft een losse krabbel met rust |
| `test/vloei.js` | bij "Loopt over" gaan kleur en glans zonder sprong in elkaar over |
| `test/leggen.js` | rij, krans, kader en patroon blijven netjes liggen, met elke vorm |
| `test/effect.js` | gloed, rand, schaduw en de andere effecten rekenen juist |
| `test/speel.js` | het speelfiguurtje rekent juist |
| `test/tabs.js` | elke sectie van het paneel staat op precies één tab |
| `test/stroop.js` | hoe zachter je smelt, hoe dikker de overgang, glad en met de juiste kleuren, en binnen één figuur smelt er niets dat niet hoort |
| `test/herhaal.js` | herhalen, kleuren uit een foto, dpi in PNG en JPG, en het MP4-bestand |
| `test/vormmaat.js` | een hele klare vorm groter, kleiner, verslepen, kopiëren en vastzetten |
| `test/strepen.js` | geen strepen in de zachte schaduw van een naad, ook niet na rekken |
| `test/instellen.js` | hoe sterk een look is, en terug en opnieuw in de goede volgorde door tekenen en instellen heen |
| `test/foto.js` | een geplakte foto blijft op haar plek, ook gespiegeld, en gaat mee in OBJ en GLB |
| `test/gids.js` | de ring van je penseel ligt echt op de huid |
| `test/hdri.js` | leest een nagemaakte HDRI en weigert kapotte bestanden |

## Bouwen en testen

Bouwen: `python build.py`. Testen: `node test/<naam>.js`. `net.js` en `instellingen.js` kun je in stukken tegelijk draaien: `node test/net.js 0 4` doet het eerste kwart.

## Bronnen

De HDRI-foto's komen van [Poly Haven](https://polyhaven.com) (CC0): studio_small_09, neon_photostudio, meadow_2, spruit_sunrise, venice_sunset, belfast_sunset_puresky, moonlit_golf en qwantani_moon_noon_puresky. Gebruikt [three.js](https://threejs.org) r128 (MIT, zie [`vendor/`](../vendor)).
