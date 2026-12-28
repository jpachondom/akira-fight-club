#!/bin/bash
# Versión 2K (2560x1440, H.265) para YouTube, desde los tramos originales del render (render/vNN.mp4) y no desde el mp4 ya comprimido.
# Uso: exportar_2k.sh salida.mp4 [crf]. Entre 18 y 22; 20 da cerca de 450 MB en 14 minutos.
cd "$(dirname "$0")/../render" || exit 1
CRF=${2:-20}; T=k2_$CRF; mkdir -p "$T"
uno() { [ -s "$2/$1.mp4" ] || { ffmpeg -v error -y -i "$1.mp4" -vf scale=2560:1440:flags=lanczos -c:v libx265 -preset fast -crf "$3" -x265-params log-level=error:pools=2:open-gop=0 -tag:v hvc1 -pix_fmt yuv420p "$2/$1.tmp.mp4" && mv "$2/$1.tmp.mp4" "$2/$1.mp4"; }; }
export -f uno
ls v??.mp4 | sed 's/.mp4//' | xargs -P2 -I{} bash -c "uno {} $T $CRF"
for f in v??.mp4; do echo "file '$T/$f'"; done > "l_$T.txt"
ffmpeg -v error -y -f concat -safe 0 -i "l_$T.txt" -i mix.wav -c:v copy -tag:v hvc1 -c:a aac -b:a 320k -shortest -movflags +faststart "$1"
ls -la "$1"
