#!/bin/sh
# Versión con «Numbers» (con copyright: NO subir al repositorio ni publicar por vidIQ).
# uso: scripts/numbers.sh <nombre> <numbers.mp3>
set -e
n=$1; m=$2; v=${3:-0.30}
NOMUSIC=1 python3 scripts/audio.py "$n"
ffmpeg -v error -y -i "out/$n/chiki_${n}_short.mp4" -i "public/$n/mezcla_sinmusica.wav" -stream_loop -1 -i "$m" \
 -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=stereo[a];[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=$v[b];[a][b]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[o]" \
 -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "out/$n/chiki_${n}_NUMBERS.mp4"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "out/$n/chiki_${n}_NUMBERS.mp4"
ffmpeg -hide_banner -i "out/$n/chiki_${n}_NUMBERS.mp4" -af loudnorm=print_format=summary -vn -f null - 2>&1 | grep -E "Input (Int|True)"
