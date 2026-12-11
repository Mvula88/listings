#!/bin/sh
# Propzuri Facebook Page images: profile picture (1080x1080) and cover (1640x624). Needs Google Chrome.
cd "$(dirname "$0")" && mkdir -p out
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
D="$(pwd -W 2>/dev/null || pwd)"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=1080,1080 --screenshot="$D/out/profile.png" "file://$D/profile.html" >/dev/null 2>&1
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=1640,624 --screenshot="$D/out/cover.png" "file://$D/cover.html" >/dev/null 2>&1
ls out
