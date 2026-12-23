#!/usr/bin/env bash
# Copies the pages into the apps. Run from anywhere, after the site is built: bash android/fill.sh
set -euo pipefail
R="$(cd "$(dirname "$0")/.." && pwd)"; W="$R/android/app/src/main/assets/www"; rm -rf "$W"; mkdir -p "$W/boot/brands"
cp -r "$R/public/app" "$W/app"; rm -rf "$W/app/t" "$W/app/shelf" "$W/app/craft" "$W/app/og.jpg"
cd "$R/public/boot"; cp ./*.js ./*.css ./*.json ./*.webmanifest ./icon-*.png ./zeroing-mark.png "$W/boot/"; for f in index creators connect help how links look sale twelve workshops; do cp "$f.html" "$W/boot/"; done; cp -r fonts art hero "$W/boot/"; cp brands/brands.json "$W/boot/brands/"
cp "$R/public/consent.js" "$W/" 2>/dev/null || true; du -sh "$W"
