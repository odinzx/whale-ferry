#!/bin/zsh
set -eu
cd "${0:a:h:h}"
file=$1
shift
"${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" --background --factory-startup --disable-autoexec -t 6 --python-exit-code 3 --python "$file" -- "$@"
