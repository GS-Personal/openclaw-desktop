# Installation Notes

## Standard Installation

```bash
npm install
```

## If npm install hangs or times out

The Electron dependency is large (~100MB) and can cause timeouts. Try these alternatives:

### Option 1: Install with increased timeout

```bash
npm install --timeout=600000  # 10 minute timeout
```

### Option 2: Install without optional dependencies

```bash
npm install --no-optional
```

### Option 3: Install with legacy peer deps

```bash
npm install --legacy-peer-deps
```

### Option 4: Manual Electron download

```bash
# Install TypeScript and types first
npm install --save-dev typescript @types/node

# Then install Electron and builder separately
npm install --save-dev electron
npm install --save-dev electron-builder
```

### Option 5: Use Yarn instead

```bash
yarn install
```

### Option 6: Clear cache and retry

```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## Verification

After successful installation, verify:

```bash
# Check node_modules exists
ls node_modules/electron

# Check TypeScript can build
npm run build

# Should create dist/ directory with compiled .js files
ls dist/
```

## Known Issues

- **Slow download:** Electron binary is ~100MB, can take 5-10 minutes on slower connections
- **Timeout on CI:** May need to increase npm timeout in automated environments
- **Network issues:** Some corporate firewalls block GitHub releases (where Electron is downloaded from)

## Environment-Specific Notes

### macOS with Apple Silicon (M1/M2/M3)
Electron has native ARM64 support, should work fine.

### macOS with Rosetta
If running under Rosetta, may need to force x64 architecture:
```bash
arch -x86_64 npm install
```

### Corporate Networks
If behind proxy:
```bash
npm config set proxy http://proxy.company.com:8080
npm config set https-proxy http://proxy.company.com:8080
npm install
```

## Still Having Issues?

1. Check Node.js version: `node --version` (should be 18+)
2. Check npm version: `npm --version` (should be 8+)
3. Check available disk space: `df -h` (need ~500MB free)
4. Try installing in a different directory
5. File an issue on GitHub with error details

## Success Indicator

Installation successful when:
- ✅ `node_modules/electron/` directory exists
- ✅ `npm run build` completes without errors
- ✅ `dist/main.js` and `dist/gateway-manager.js` created
- ✅ `npm start` launches Electron app

---

**Last Updated:** 2026-02-15
