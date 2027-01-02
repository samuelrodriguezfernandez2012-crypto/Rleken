#!/bin/bash
# hoja.sh <salida.png> <t1 t2 ...>  (COMP=<Composicion>): hoja de fotogramas, 4 procesos
cd "$(dirname "$0")/.."; O=$1; shift; D=$(mktemp -d "${TMPDIR:-/tmp}/hojaXXXX"); F=(); for x in "$@"; do F+=($(python3 -c "print(round($x*30))")); done
P=(); for i in 0 1 2 3; do G=(); for ((j=i;j<${#F[@]};j+=4)); do G+=(${F[$j]}); done; [ ${#G[@]} -gt 0 ] && { node .stills.mjs $COMP $D ${G[@]} >$D/$i.log 2>&1 & P+=($!); }; done
for p in ${P[@]}; do wait $p || cat $D/*.log | grep -i error | head -3; done
ffmpeg -v error -y -pattern_type glob -i "$D/*.png" -vf "scale=250:-1,tile=10x2:padding=4" -frames:v 1 "$O"; ls $D/*.png | xargs -n1 basename | tr '\n' ' '; rm -rf "$D"
