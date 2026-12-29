#!/bin/bash
# grade.sh <entrada> <salida> [opciones ffmpeg]: LUT de cine + resplandor suave en las luces + viñeta + grano fino
L=assets/alpino/cine_nieve.cube
case "$2" in *.png) X="-frames:v 1";; *) X="-c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart";; esac
ffmpeg -v error -y -i "$1" -filter_complex "[0:v]format=gbrp,lut3d=$L:interp=tetrahedral,split[a][b];[b]curves=all='0/0 0.74/0 1/0.8',gblur=sigma=26[g];[a][g]blend=all_mode=screen:all_opacity=0.22,vignette=angle=PI/8.5,noise=alls=4:allf=t[v]" -map "[v]" -map 0:a? $X "$2"
