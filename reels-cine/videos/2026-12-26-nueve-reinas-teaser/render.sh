#!/bin/bash
# Render completo: imagen + efectos (motor) + música original. Cuando exista audio/voz.wav (mono, 48 kHz), la música baja sola bajo la voz.
# Uso, desde reels-cine/: bash videos/2026-12-26-nueve-reinas-teaser/render.sh
set -e; D=videos/2026-12-26-nueve-reinas-teaser; T=$(mktemp -d); OUT=${1:-$D/render/principal.mp4}; mkdir -p "$(dirname "$OUT")"
python3 $D/audio/musica.py $T/m.wav
node estilo3d/render.mjs $D/escenas.js $T/v.mp4 H1
FIN="loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000"
if [ -f $D/audio/voz.wav ]; then
  ffmpeg -y -loglevel error -i $T/v.mp4 -i $T/m.wav -i $D/audio/voz.wav -filter_complex "[1]volume=.5[m];[m][2]sidechaincompress=threshold=.02:ratio=8:attack=20:release=350[d];[0:a][d]amix=inputs=2:normalize=0,$FIN[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart $OUT
else
  ffmpeg -y -loglevel error -i $T/v.mp4 -i $T/m.wav -filter_complex "[0:a]volume=.8[s];[1]volume=.75[m];[s][m]amix=inputs=2:normalize=0,$FIN[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart $OUT
fi
rm -rf $T; echo "listo: $OUT"
