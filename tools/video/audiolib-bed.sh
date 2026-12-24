#!/bin/sh
# Music bed for the 2027 videos from two YouTube Audio Library tracks (free to use on YouTube, monetized too).
# Plays track 1, 2, 1, 2 with 4 s crossfades (about 11 minutes, so a long video never jumps back to the start)
# and levels to -16 LUFS. The video tool cuts the bed to length and fades its end.
# Usage: sh tools/video/audiolib-bed.sh raag-ahir-bhairav-drut.mp3 raag-charukeshi-madhyalaya.mp3 out.wav
set -e
ffmpeg -hide_banner -loglevel error -y -i "$1" -i "$2" -i "$1" -i "$2" -filter_complex \
  "[0:a][1:a]acrossfade=d=4:c1=tri:c2=tri[x];[x][2:a]acrossfade=d=4:c1=tri:c2=tri[y];[y][3:a]acrossfade=d=4:c1=tri:c2=tri,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100[a]" \
  -map "[a]" "$3"
