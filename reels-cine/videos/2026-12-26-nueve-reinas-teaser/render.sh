#!/bin/bash
# Render completo. Desde reels-cine/: bash videos/2026-12-26-nueve-reinas-teaser/render.sh [salida.mp4]
# La imagen se hace en 4 tramos a la vez (parte.js) y se une; el audio = voz + efectos (kit.py) + música original que baja bajo la voz.
set -e; D=videos/2026-12-26-nueve-reinas-teaser; T=$(mktemp -d); OUT=${1:-$D/render/principal.mp4}; mkdir -p "$(dirname "$OUT")"
[ -f $D/audio/voz.wav ] || python3 $D/audio/editar.py
python3 $D/audio/musica.py $T/m.wav & 
node --input-type=module -e "import {SFX,DUR} from '$PWD/$D/tiempos.js'; console.log(JSON.stringify([DUR,SFX]))" 2>/dev/null > $T/s.json
python3 -c "import sys,json;sys.dont_write_bytecode=True;sys.path.insert(0,'estilo');from kit import write_audio;d,s=json.load(open('$T/s.json'));write_audio('$T/s.wav',d,s)" &
PIDS=(); i=0; for h in 0_12.5 12.5_25.2 25.2_37.6 37.6_49.6; do node estilo3d/render.mjs $D/parte.js $T/p$i.mp4 $h & PIDS+=($!); i=$((i+1)); done
for p in ${PIDS[@]}; do wait $p; done; wait
for i in 0 1 2 3; do ffmpeg -y -loglevel error -i $T/p$i.mp4 -an -c copy $T/v$i.mp4; echo "file '$T/v$i.mp4'"; done > $T/l.txt
ffmpeg -y -loglevel error -i $T/m.wav -i $T/s.wav -i $D/audio/voz.wav -filter_complex "[0]volume=.42[a];[1]volume=.5[b];[a][b]amix=inputs=2:normalize=0[c];[2]apad,asplit[v][k];[c][k]sidechaincompress=threshold=.03:ratio=5:attack=15:release=280[d];[v][d]amix=inputs=2:duration=shortest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.6dB,alimiter=limit=0.75:attack=4:release=60:level=disabled,aresample=48000[o]" -map "[o]" -t 49.6 $T/a.wav
ffmpeg -y -loglevel error -f concat -safe 0 -i $T/l.txt -i $T/a.wav -map 0:v -map 1:a -r 30 -c:v libx264 -preset fast -crf 20 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
rm -rf $T; echo "listo: $OUT"
