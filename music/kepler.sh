#!/bin/zsh
set -eu
./lab/cc.sh music/kepler
./music/kepler
for part in birth waltz gems; do
 ffmpeg -v error -y -i music/stem-$part.wav -map_metadata -1 -ar 32000 -c:a libmp3lame -b:a 160k -write_xing 1 music/compressed/$part.mp3
done
