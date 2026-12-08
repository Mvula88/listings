#!/bin/sh
# Renders the logo SVGs to PNGs in out/. Needs Google Chrome.
cd "$(dirname "$0")" && mkdir -p out
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
W="$(pwd -W 2>/dev/null || pwd)"
shot() { # svg width height out
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --default-background-color=00000000 --virtual-time-budget=3000 --force-device-scale-factor=1 \
    --window-size="$2,$3" --screenshot="$W/out/$4" "file:///$W/render.html#$1" >/dev/null 2>&1
}
shot logo.svg 1000 250 logo.png
shot logo.svg 2000 500 logo@2x.png
shot icon.svg 512 512 icon-512.png
shot icon.svg 180 180 apple-touch-icon.png
shot icon.svg 192 192 icon-192.png
shot favicon.svg 48 48 favicon-48.png
shot favicon.svg 32 32 favicon-32.png
shot favicon.svg 16 16 favicon-16.png
ls out
