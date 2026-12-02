#!/usr/bin/env bash
# Zip each skill folder into dist/<skill>.zip for upload to Claude apps.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir dist
for d in uxkit-*/; do
  name="${d%/}"
  (zip -qr "dist/${name}.zip" "$name" -x '*.DS_Store')
  echo "dist/${name}.zip"
done
