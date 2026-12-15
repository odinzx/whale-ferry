#!/bin/zsh
set -eu
mkdir -p music/compressed
for stem in bed night day intro sunrise train cousin sun; do
 f=music/stem-$stem.wav; out=music/compressed/$stem.mp3
 if [ -f $out ] && [ $out -nt $f ];then continue;fi
 rate=144
 if [[ "$stem" = "bed" || "$stem" = "train" ]];then rate=112;fi
 if [[ "$stem" = "intro" || "$stem" = "sunrise" ]];then rate=176;fi
 ffmpeg -hide_banner -loglevel error -y -i $f -map_metadata -1 -ar 32000 -c:a libmp3lame -b:a "$rate"k -write_xing 1 $out
done
du -ch music/compressed/*.mp3 |tail -1
