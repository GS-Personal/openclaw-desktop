# OpenClaw Desktop - Packaging Guide

This guide explains how to build the distributable .dmg installer for macOS.

## Prerequisites

### 1. Development Environment
- macOS 11.0 (Big Sur) or later
- Node.js 18+ and npm
- Xcode Command Line Tools: `xcode-select --install`

### 2. OpenClaw CLI (Important!)
**Users must have OpenClaw CLI installed** before running the app.

For MVP, the app expects `openclaw` to be in PATH. Install it:
```bash
npm install -g openclaw
```

Future versions will bundle OpenClaw inside the app.

### 3. App Icon
Create `assets/icon.png` (512x512 or larger). See `assets/ICON-README.md` for instructions.

## Building the .dmg

### Step 1: Clone and Install Dependencies
```bash
git clone https://github.com/gauravsinghal1/openclaw-desktop.git
cd openclaw-desktop
npm install
```

**Note:** `npm install` downloads ~150MB of Electron binaries. This can take 5-10 minutes.

### Step 2: Build TypeScript
```bash
npm run build
```

This compiles TypeScript (src/*.ts) to JavaScript (dist/*.js).

### Step 3: Build the .dmg
```bash
npm run dist
```

This runs electron-builder and generates:
- `dist-installer/OpenClaw-1.0.0.dmg` (~100MB)

**Build time:** 2-5 minutes depending on your Mac.

### Quick Test (Optional)
Before building the .dmg, you can test the app locally:
```bash
npm start
```

## Output Files

After `npm run dist`:

```
dist-installer/
├── OpenClaw-1.0.0.dmg        # Main installer (distribute this)
├── mac/
│   └── OpenClaw.app          # Unpacked app bundle
└── builder-effective-config.yaml
```

**The .dmg file is what you distribute to users.**

## Testing the .dmg

### On Your Machine
1. Open `dist-installer/OpenClaw-1.0.0.dmg`
2. Drag OpenClaw to Applications
3. Eject the .dmg
4. Launch OpenClaw from Applications
5. Setup wizard should appear (if no config exists)

### On a Clean Mac (Recommended)
To test the real user experience:

1. Use a Mac without:
   - Node.js
   - OpenClaw installed
   - Developer tools
   
2. Install OpenClaw CLI first:
   ```bash
   npm install -g openclaw
   ```

3. Download and install the .dmg

4. Launch OpenClaw → Setup wizard should work

**Note:** Since OpenClaw isn't bundled yet, users need to install it separately for MVP.

## Distribution

### Phase 1: GitHub Releases (Current)

1. Create a GitHub Release
2. Upload `OpenClaw-1.0.0.dmg`
3. Users download and install

**Important:** Since the app is unsigned, users will see:
> "OpenClaw cannot be opened because it is from an unidentified developer"

**Workaround:** Right-click → Open → Open anyway

### Phase 2: Code Signing (Future)

To avoid the Gatekeeper warning, you need an Apple Developer account ($99/year).

**Steps:**
1. Get Apple Developer ID certificate
2. Set environment variables:
   ```bash
   export CSC_LINK="/path/to/certificate.p12"
   export CSC_KEY_PASSWORD="your-password"
   ```
3. Update package.json build config with:
   ```json
   "mac": {
     "hardenedRuntime": true,
     "gatekeeperAssess": false,
     "entitlements": "assets/entitlements.mac.plist"
   }
   ```
4. Run `npm run dist`
5. Notarize with Apple: `xcrun notarytool submit ...`

**Result:** Users can install without security warnings.

## Troubleshooting

### "npm install" hangs
- Downloading Electron binaries can take 5-10 minutes
- Try: `npm install --verbose` to see progress
- Or: `npm install --legacy-peer-deps`

### "No icon found"
- Make sure `assets/icon.png` exists
- Can be any 512x512 PNG as placeholder

### Build fails with "Cannot find module"
- Run `npm run build` first (compiles TypeScript)
- Check that `dist/` directory has .js files

### .dmg won't open
- Make sure you built on macOS (not Linux/Windows)
- electron-builder needs macOS to build .dmg

### "openclaw: command not found" when app runs
- Users need to install OpenClaw CLI: `npm install -g openclaw`
- Future version will bundle it

## Build Options

### Directory build (faster, for testing)
```bash
npm run pack
```

Outputs to `dist-installer/mac/OpenClaw.app` (no .dmg)

### macOS only
```bash
npm run dist:mac
```

### Custom version
```json
// package.json
"version": "1.0.1"
```

Then rebuild: `npm run dist`

## File Sizes

**Uncompressed:**
- OpenClaw.app: ~200MB (includes Electron + Node.js)

**Compressed:**
- OpenClaw-1.0.0.dmg: ~100MB

**Why so large?**
- Electron runtime: ~80MB
- Node.js bundled: ~30MB
- Dependencies: ~20MB
- App code: <1MB

## Next Steps

After building the .dmg:

1. **Test thoroughly** on clean Mac
2. **Upload to GitHub Releases**
3. **Document installation** for users
4. **Consider code signing** ($99 + time investment)
5. **Bundle OpenClaw CLI** inside app (removes dependency)

---

**Questions?** Check the main README or open an issue on GitHub.
