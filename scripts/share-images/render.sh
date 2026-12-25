#!/bin/sh
# Renders the link preview card and the app icons into public/. Needs Google Chrome and rsvg-convert.
set -eu
cd "$(dirname "$0")"
OUT=../../public
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PROFILE=$(mktemp -d "${TMPDIR:-/tmp}/tuxie.XXXXXX")
"$CHROME" --headless=new --user-data-dir="$PROFILE" --allow-file-access-from-files --hide-scrollbars \
  --window-size=1200,630 --screenshot="$PWD/$OUT/og.png" "file://$PWD/card.html"
# tuxie.svg is written by src/Tuxie.test.tsx from the app's own drawing: npx vitest run -u src/Tuxie.test.tsx
# Icons: Tuxie on ice blue with enough margin for round masks.
ICON=$(mktemp "${TMPDIR:-/tmp}/tuxie-icon.XXXXXX")
{ printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" fill="#cdeafc"/><g transform="translate(27 32) scale(1.05)">'
  sed -e 's/^<svg[^>]*>//' -e 's/<\/svg>$//' tuxie.svg
  printf '</g></svg>'; } > "$ICON"
for s in 192 512; do rsvg-convert -w $s -h $s "$ICON" -o "$OUT/icon-$s.png"; done
rsvg-convert -w 180 -h 180 "$ICON" -o "$OUT/apple-touch-icon.png"
