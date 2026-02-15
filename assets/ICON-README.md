# Icon Placeholder

The app needs an icon at `assets/icon.png` (512x512 or larger).

## Quick Solution:

1. **Use online emoji-to-PNG converter:**
   - Visit https://emoji.aranja.com/
   - Enter 🥒 pickle emoji
   - Download as 512x512 PNG
   - Save as `assets/icon.png`

2. **Or create simple icon:**
   ```bash
   # Use ImageMagick (if installed)
   convert -size 512x512 xc:transparent -font Arial -pointsize 400 \
           -draw "text 50,450 '🥒'" assets/icon.png
   ```

3. **Temporary placeholder** (until you create proper icon):
   Just create any 512x512 PNG and name it `icon.png` in this directory.

The build will work with any PNG, but for best results use a proper icon design.
