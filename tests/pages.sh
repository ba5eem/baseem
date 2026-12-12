#!/bin/bash
set -eu
npm run site
cp site/build/index.html .
mkdir -p assets
cp site/build/assets/* assets/
cp node_modules/three/LICENSE assets/three-LICENSE.txt
for font in dm-sans nunito; do
  cp "node_modules/@fontsource-variable/$font/LICENSE" "assets/$font-LICENSE.txt"
done
