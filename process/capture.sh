#!/bin/zsh
# Captures the screenshots used in the process frames, and exports each frame as a PNG.
# Needs the local server running from the Prototype 2 folder:
#   python3 -m http.server 8642
# Usage: process/capture.sh shots | frames
set -e
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
BASE="http://localhost:8642"
mkdir -p img frames

shot(){ # name, url, width, height, budget(ms)
  "$CHROME" --headless=new --hide-scrollbars --disable-gpu-sandbox --use-angle=swiftshader \
    --window-size="$3,$4" --virtual-time-budget="${5:-12000}" \
    --screenshot="$PWD/$1" "$2" >/dev/null 2>&1
  echo "saved $1"
}
cap(){ # name, src, selector, offset, extra
  shot "img/$1.png" "$BASE/process/shot.html?src=$2&sel=$3&off=$4$5" 1440 900 "${6:-14000}"
}

if [[ "$1" == "shots" ]]; then
  cap d1-hero    "../draft%201/" "" 0
  cap d2-hero    "../draft%202/" "" 0
  cap d2-strip   "../draft%202/" ".chooser" 40
  cap d1-flat    "../draft%201/" ".sheet" 30
  cap d2-flat    "../draft%202/" ".sheet" 60
  cap d2-3d      "../draft%202/" "%5Bdata-key%3Dstack%5D" 70
  cap d2-forms   "../draft%202/" "%23formsMount" 110
  cap d2-compare "../draft%202/" "%23setTools" 20 "&fill=vessel" 22000
fi

if [[ "$1" == "frames" ]]; then
  for n in 1 2 3 4 5; do
    shot "frames/0$n.png" "$BASE/process/?frame=$n" 1920 1080 6000
  done
fi
