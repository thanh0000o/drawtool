#!/bin/sh
# Alle testen tegelijk, opgedeeld zodat het samen ruim een minuut duurt. Zwijgt over wat goed is.
cd "$(dirname "$0")/.." || exit 1; T=$(mktemp -d)
loop() { n="$1-$2"; if node test/$1.js $2 $3 > "$T/$n" 2>&1; then echo ok > "$T/$n.uit"; else { echo "FOUT in $1 deel $2 van $3"; grep -v '^goed' "$T/$n" | tail -5; } > "$T/$n.uit"; fi; }
for i in 0 1 2 3 4; do loop streek $i 5 & done
for t in rek speel herhaal naden vloei lagen werker hdri groot plaatjes letters kneden detail taal leggen effect strak punten figuren stempel logo poppetje huid inkleur materiaal oog oor assen stukken verfijn handen einden vormmaat strepen instellen open foto gids diepte assets lid plat samen svg lijnfoto model raam stof draai3 studio buis stroop tabs beeldlook straal versies; do loop $t 0 1 & done
for i in 0 1 2 3 4 5; do loop kit $i 6 & done
for r in 3300 3301 3302 3303; do loop toeval $r 1 & done
for r in 1 9 17 25; do loop snel $r 4 & done
for i in 0 1 2 3; do loop net $i 4 & loop instellingen $i 4 & loop vol $i 4 & done
for i in 0 1 2 3 4 5 6 7 8 9; do loop houding $i 10 & done
for i in 0 1 2 3 4 5; do loop houdpunt $i 6 & done
for i in 0 1 2 3 4 5; do loop smelt $i 6 & loop lezen $i 6 & loop verhuis $i 6 & done
wait; if grep -l FOUT "$T"/*.uit > /dev/null; then cat "$T"/*.uit | grep -v '^ok'; r=1; else echo "alle $(ls "$T"/*.uit | wc -l) testen goed"; r=0; fi; rm -rf "$T"; exit $r
