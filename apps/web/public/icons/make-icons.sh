set -e
NAVY="#021120"

# 1. Trim the margin
convert app-icon.png -fuzz 8% -trim +repage trimmed.png

# 2. Crop to a square using the shorter side
W=$(identify -format %w trimmed.png)
H=$(identify -format %h trimmed.png)
S=$(( W < H ? W : H ))
convert trimmed.png -gravity center -crop ${S}x${S}+0+0 +repage \
  -fuzz 8% -transparent white tile.png

# 3. iOS: opaque 180x180, corners filled with navy
convert tile.png -background "$NAVY" -alpha remove -alpha off \
  -resize 180x180 apple-touch-icon.png

# 4. Android "any" icons
convert tile.png -resize 192x192 icon-192x192.png
convert tile.png -resize 512x512 icon-512x512.png

# 5. Android maskable: tile at ~70% on navy
convert tile.png -resize 360x360 -background "$NAVY" \
  -gravity center -extent 512x512 -alpha remove -alpha off \
  maskable-512x512.png

rm trimmed.png
identify tile.png apple-touch-icon.png icon-192x192.png icon-512x512.png maskable-512x512.png
