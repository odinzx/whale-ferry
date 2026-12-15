#!/bin/zsh
# 从 Source/ 运行。只写入本工程，刻意把费时的环节分开。
set -eu
cd "${0:a:h:h}"
mkdir -p output logs proof
PY=${PY:-python3}
BPY=${BPY:-/Applications/Blender.app/Contents/Resources/5.2/python/bin/python3.13}
case "${1:-help}" in
  paper)
    node art/brush.cjs
    node art/paper.cjs
    node art/trace.cjs
    node art/inscription.cjs
    node art/timing.cjs
    node art/virgin.cjs
    node art/sunletter.cjs
    node lab/small.cjs paper ;;
  clouds)
    ./lab/cc.sh art/moon
    ./art/moon
    ./lab/cc.sh art/sky
    ./art/sky 12288 art/skydome 1 0
    node art/sky-pack.cjs
    node lab/small.cjs moon ;;
  cast)
    ./lab/cc.sh art/ambient
    ./lab/cc.sh art/direct
    node art/ambient.mjs
    ./art/ambient 640 5
    ./art/direct 103
    node lab/small.cjs desk
    node art/clearance.mjs check
    node forge/etch.mjs
    node parcel/wrap.cjs output/Letter.html materials ;;
  planets)
    ./lab/cc.sh art/jovian
    ./art/jovian gsr 3072
    node art/exosphere.cjs ;;
  score)
    ./lab/cc.sh music/composer
    ./music/composer master ;;
  stems)
    ./lab/cc.sh music/cycle
    ./music/cycle
    zsh music/encode.sh
    zsh music/billet.sh
    zsh music/kepler.sh ;;
  plan)
    node film/export.mjs film 1.52
    node film/export.mjs studio 1.52
    node film/slate.mjs all feature
    node film/project.mjs feature
    ./lab/cc.sh film/develop ;;
  stage)
    ./lab/cc.sh film/pavilion
    node film/boards.cjs
    ./lab/blend.sh film/exhibit.py
    "${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" --background --factory-startup --disable-autoexec -t 6 --python-exit-code 3 output/Whale.blend --python film/examine.py -- all ;;
  dry)
    node tests/strait.mjs film studio live pier reunion dome ;;
  frame)
    frame=${2:-842}
    ./lab/blend.sh film/negative.py --job feature --dir samples --w 2048 --h 928 --n 52 --blur feature --first "$frame" --last "$frame" --redo yes
    ./film/develop -in film/samples -track feature -a "$frame" -b "$frame" -out proof -strict 1 ;;
  shoot)
    ./lab/blend.sh film/negative.py --job feature --dir plates --w 2048 --h 928 --n 52 --blur feature --first "${2:-0}" --last "${3:-2303}" ;;
  status) node film/edit.mjs status ;;
  print)
    node film/edit.mjs write
    node film/edit.mjs assemble music/master.wav output/Whale-Film.mp4
    "$PY" film/gate.py --feature output/Whale-Film.mp4 ;;
  bronze)
    node forge/etch.mjs
    node forge/export.mjs forge/stage --check
    "$BPY" -B forge/cast.py --target Whale
    "$BPY" -B forge/gauge.py forge/stage/Whale.usdz
    cp forge/stage/Whale.usdz output/ ;;
  lathe)
    mkdir -p forge/stock
    node forge/etch.mjs forge/stock
    node forge/export.mjs forge/stock --lathe
    "$BPY" -B forge/cast.py forge/stock --target Blank
    "$BPY" -B forge/concord.py
    node tests/foundry.mjs
    "$BPY" -B forge/reader.py proof/{mail,all,bare,fancy}.usdz ;;
  spool)
    node pier/stock.cjs
    ./lab/blend.sh pier/spool.py 1840 36
    node pier/media.cjs spool ;;
  jacket)
    node pier/binding.mjs ;;
  poster)
    node tide/deck.mjs
    node tests/strait.mjs portrait
    ./lab/blend.sh tide/cyclorama.py --tag transfer --width 4864 --quality 160 --skiff 2128 --pond 2144 --plates boat,pond,3
    ./lab/cc.sh tide/cover
    folder=tide/tests/transfer
    ./tide/cover -w 4096 -h 6144 -in transfer -pose 3 -out "$folder/poster.png"
    node tide/foil.cjs "$folder/poster.png" output/Whale-Poster.jpg one
    ./tide/cover -w 5120 -h 3200 -in transfer -pose 3 -out "$folder/wallpaper.png"
    node -e "require('sharp')('$folder/wallpaper.png').withMetadata({density:220}).jpeg({quality:96,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile('output/Whale-Wallpaper.jpg')" ;;
  flip)
    mkdir -p manual/artwork manual/interim
    ./lab/cc.sh manual/stipple
    node manual/reeds.mjs
    node manual/ticket.cjs
    node manual/deckhead.cjs
    "$PY" manual/bind.py ;;
  lamps)
    mkdir -p manual/artwork manual/interim
    ./lab/blend.sh manual/sidelight.py --mode lamps --angle bridge,post,high,iris --w 2560 --n 134
    ./lab/cc.sh manual/radiance
    node manual/lenses.mjs ;;
  musicdesk)
    mkdir -p manual/artwork manual/interim
    ./lab/cc.sh manual/busses
    ./manual/busses
    node manual/stems.mjs
    node manual/leader.mjs ;;
  book)
    node manual/paper.cjs
    node manual/nib.cjs
    ./lab/cc.sh manual/etch
    node manual/panels.mjs feature plates press
    npm run book ;;
  help) print 'paper  clouds  cast  planets  score  stems  plan  stage  dry  frame [842]  shoot [0] [2303]  status  print  bronze  lathe  jacket  spool  poster  flip  lamps  musicdesk  book' ;;
  *) print -u2 '没有这个工序。见 README.md'; exit 2 ;;
esac
