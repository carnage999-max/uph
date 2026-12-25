#!/usr/bin/env bash
# Re-runnable source-image optimisation.
#
# These are the files next/image reads from. Oversized sources make every
# first-time optimisation slow and bloat the repo; 2560 px is already larger
# than the biggest width the hero ever requests.
#
# Proportional resize only. Nothing here crops, pads or retouches: every image
# keeps its full frame and its own aspect ratio.
#
# Untouched originals live in design/source/originals/ and are never served.
set -euo pipefail

cd "$(dirname "$0")/.."

MAX_PHOTO_WIDTH=2560
MAX_LOGO_WIDTH=512

restore_or_use() {
  # Prefer the pristine original when one exists, so repeated runs do not
  # recompress an already-compressed file.
  local served="$1" original="design/source/originals/$(basename "$1")"
  if [ -f "$original" ]; then echo "$original"; else echo "$served"; fi
}

optimise_photo() {
  local served="$1"
  [ -f "$served" ] || { echo "skip (missing): $served"; return; }
  local src; src="$(restore_or_use "$served")"
  local before; before=$(wc -c < "$served")
  sips --resampleWidth "$MAX_PHOTO_WIDTH" --setProperty formatOptions 72 \
       "$src" --out "$served" >/dev/null
  local after; after=$(wc -c < "$served")
  printf '%s: %s KB -> %s KB\n' "$served" "$((before/1024))" "$((after/1024))"
}

optimise_logo() {
  local served="$1"
  [ -f "$served" ] || { echo "skip (missing): $served"; return; }
  local src; src="$(restore_or_use "$served")"
  local before; before=$(wc -c < "$served")
  sips --resampleWidth "$MAX_LOGO_WIDTH" "$src" --out "$served" >/dev/null
  local after; after=$(wc -c < "$served")
  printf '%s: %s KB -> %s KB\n' "$served" "$((before/1024))" "$((after/1024))"
}

optimise_photo public/images/hero/howland-front.jpeg
optimise_photo public/images/hero/pittsfield-front.jpeg
optimise_logo public/logo/atlas.png

echo "Done. Originals are untouched in design/source/originals/."
