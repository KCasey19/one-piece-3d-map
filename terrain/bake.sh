#!/usr/bin/env bash
# Build the relief maps and selection mask from coast.txt with g++, libwebp and ImageMagick.
# Keep the coast order stable so the 8-bit region numbers match globe.js.
set -eu
root="$(cd "$(dirname "$0")/.." && pwd)"
scratch="$(mktemp -d)"
trap 'rm -f "$scratch"/{coast.txt,bake,coast.webp,base.webp,keys.pgm,ids.json,shores.png}; rmdir "$scratch"' EXIT
cd "$scratch"
cp "$root/terrain/coast.txt" .
g++ -std=c++17 -O3 -ffast-math "$root/terrain/bake.cpp" -o bake -l:libwebp.so.7
./bake
if ! grep -Fq "const landKeys=$(cat ids.json)" "$root/dist/globe.js"; then
  echo "Update landKeys in globe.js to match this order before rebuilding" >&2
  cat ids.json >&2
  exit 1
fi
convert keys.pgm -depth 8 -define png:color-type=0 -strip shores.png
# Provide a lightweight first draw and a fallback for devices with limited graphics memory.
convert coast.webp -resize 1024x512 -quality 84 base.webp
cp base.webp "$root/dist/images/land-base.webp"
cp coast.webp "$root/dist/images/land.webp"
cp shores.png "$root/dist/images/shores.png"
