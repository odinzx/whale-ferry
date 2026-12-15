set -eu
./lab/cc.sh music/billet
./music/billet
ffmpeg -hide_banner -loglevel error -y -i music/pocket.wav -ar 48000 -codec:a libmp3lame -b:a 160k music/compressed/pocket.mp3
ffmpeg -hide_banner -loglevel error -y -i music/pocket-standard.wav -ar 48000 -codec:a aac -b:a 168k -f adts music/compressed/standard.aac

