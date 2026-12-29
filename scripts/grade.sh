#!/bin/bash
# grade.sh <entrada> <salida>: mapeo HDR local (abre sombras y sujeta luces) + microcontraste + LUT de cine + resplandor en los brillos + viñeta + grano fino
L=assets/alpino/cine_nieve.cube
case "$2" in *.png) X="-frames:v 1";; *) X="-c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart";; esac
ffmpeg -v error -y -i "$1" -filter_complex "[0:v]format=gbrp,split[o][m];[m]colorchannelmixer=.3:.59:.11:0:.3:.59:.11:0:.3:.59:.11,negate,gblur=sigma=46[n];[o][n]blend=all_mode=softlight:all_opacity=0.38,format=yuv444p,unsharp=13:13:0.42:3:3:0,unsharp=5:5:0.18:3:3:0,format=gbrp,lut3d=$L:interp=tetrahedral,split=3[a][b][k];[b]curves=all='0/0 0.76/0 1/0.9',gblur=sigma=26[g];[k]curves=all='0/0 0.90/0 1/1',gblur=sigma=5[g2];[a][g]blend=all_mode=screen:all_opacity=0.30[x];[x][g2]blend=all_mode=screen:all_opacity=0.35,vignette=angle=PI/8.5,noise=alls=4:allf=t[v]" -map "[v]" -map 0:a? $X "$2"
