#!/bin/bash
# Render 3D pesado en 4 procesos (cada uno con su propia GPU por software). Uso: render_paralelo.sh <Comp> <fotogramas> <audio.wav> <salida.mp4> [escala]
set -e; C=$1; N=$2; A=$3; F=$4; E=${5:-0.75}; T=$(mktemp -d); B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
npx remotion bundle src/index.ts --out-dir $T/b >$T/b.log 2>&1
P=(); for i in 0 1 2 3; do a=$((N*i/4)); z=$((N*(i+1)/4-1)); npx remotion render $T/b $C $T/s$i.mp4 --frames=$a-$z --muted --browser-executable=$B --concurrency=1 --gl=swangle --scale=$E --crf=14 --timeout=120000 > /tmp/rp_$i.log 2>&1 & P+=($!); done
for p in ${P[@]}; do wait $p; done
for i in 0 1 2 3; do echo "file '$T/s$i.mp4'"; done > $T/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -i $A -map 0:v -map 1:a -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.5" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $F
rm -rf $T; ffprobe -v error -count_frames -show_entries stream=codec_type,width,height,nb_read_frames,duration -of csv $F
