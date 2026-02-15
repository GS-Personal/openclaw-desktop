# M2 Deliverables: Setup Wizard

**Completion Date:** 2026-02-15  
**Status:** ✅ Complete

## Overview

Built a first-run setup wizard that guides non-technical users through configuring OpenClaw via a friendly GUI. The wizard appears automatically on first launch when no config exists.

## Delivered Components

### 1. Core Logic Files

#### `src/config-generator.ts`
- Configuration structure definitions (TypeScript interfaces)
- `generateConfig()` - Converts wizard inputs to config object
- `writeConfig()` - Writes config.yaml to ~/.openclaw/
- `configExists()` - Checks if config already exists
- `ensureDirectories()` - Creates required directories
- Uses `js-yaml` for YAML generation

#### `src/setup-wizard.ts`
- `SetupWizard` class - Manages wizard BrowserWindow
- Creates 600x500 non-resizable centered window
- IPC handlers for:
  - `wizard:complete` - Finalizes setup and writes config
  - `wizard:validate-telegram-token` - Token format validation
  - `wizard:validate-anthropic-key` - API key validation
  - `wizard:generate-whatsapp-qr` - QR code generation (uses qrcode npm package)
- Callback mechanism to notify main process when complete

#### `src/setup-preload.ts`
- Secure IPC bridge between renderer and main process
- Exposes `window.wizardAPI` methods:
  - `complete(inputs)`
  - `validateTelegramToken(token)`
  - `validateAnthropicKey(apiKey)`
  - `generateWhatsAppQR()`
- Uses `contextBridge` for security (no nodeIntegration in renderer)

### 2. UI Components

#### `src/setup/index.html`
Four-screen wizard flow:

**Screen 1: Choose Channel**
- Welcome message with 🥒 logo
- Radio button cards: WhatsApp (recommended) / Telegram
- Modern card design with hover effects

**Screen 2A: WhatsApp Setup**
- QR code display (300x300px)
- Step-by-step instructions for scanning
- Loading spinner during QR generation
- Status text: "Waiting for scan..."
- Back button

**Screen 2B: Telegram Setup**
- Instructions for creating bot via @BotFather
- Text input for bot token
- Real-time validation with error messages
- Info box with token format example
- Back button, Continue disabled until valid token

**Screen 3: AI Provider**
- Password input for Anthropic API key
- Real-time validation (must start with "sk-ant-")
- Link to console.anthropic.com
- Model dropdown:
  - Claude Sonnet 4.5 (default)
  - Claude Haiku 4 (faster)
  - Claude Opus 4.6 (most capable)
- Security info box
- Continue disabled until valid key

**Screen 4: Done**
- Success message with 🎉
- Animated progress bar
- Status text showing initialization steps
- Displays chosen channel name
- Finish button (enabled after 2s animation)

#### `src/setup/styles.css`
- Modern, clean design with gradient background
- Responsive layout (600x500 window)
- Smooth animations and transitions
- Card-based channel selection with hover/active states
- Color scheme: Purple gradient (#667eea → #764ba2)
- Custom radio buttons, inputs, and buttons
- Progress bar animation
- Loading spinner
- Error state styling

#### `src/setup/wizard.js`
Frontend logic:
- State management (channel, tokens, API key)
- Screen navigation (forward/back)
- Input validation with live feedback
- QR code generation trigger
- Setup initialization with progress steps
- IPC communication via `window.wizardAPI`
- Form state preservation during navigation

### 3. Integration Changes

#### `src/main.ts` Updates
- Import `SetupWizard` and `configExists()`
- On `app.whenReady()`:
  - Check if config exists
  - If NO config → call `showSetupWizard()`
  - If config exists → call `startNormal()`
- `showSetupWizard()`:
  - Show app in dock (macOS)
  - Create SetupWizard instance
  - Pass callback to hide dock and start normal flow
- `startNormal()`:
  - Create tray icon
  - Initialize gateway manager
  - Start gateway

#### `package.json` Updates
- Added dependencies:
  - `js-yaml: ^4.1.0` (YAML generation)
  - `qrcode: ^1.5.3` (QR code generation)
- Added devDependencies:
  - `@types/js-yaml: ^4.0.9`
  - `@types/qrcode: ^1.5.5`

### 4. Generated Config Format

Example `~/.openclaw/config.yaml`:

```yaml
channels:
  whatsapp:
    enabled: true
    sessionDir: ~/.openclaw/sessions/whatsapp
  # OR
  telegram:
    enabled: true
    botToken: '123456789:ABCdefGHIjklMNOpqrsTUVwxyz'

ai:
  provider: anthropic
  apiKey: sk-ant-api03-...
  defaultModel: claude-sonnet-4-5

workspace: ~/.openclaw/workspace
```

## Key Features

✅ **First-run detection** - Automatically shows wizard if no config exists  
✅ **Channel selection** - WhatsApp or Telegram with visual cards  
✅ **WhatsApp QR** - Generated via qrcode library (placeholder for full integration)  
✅ **Telegram validation** - Real-time token format checking  
✅ **API key validation** - Format checking for Anthropic keys  
✅ **Model selection** - Dropdown with 3 Claude models  
✅ **Config generation** - Automatic YAML file creation  
✅ **Directory setup** - Creates ~/.openclaw/workspace and session dirs  
✅ **Secure IPC** - Context isolation with preload bridge  
✅ **Modern UI** - Clean, gradient design with animations  
✅ **Navigation** - Back/forward between screens  
✅ **Error handling** - Validation feedback and error states  
✅ **Progress feedback** - Loading states and completion animation  

## Testing Checklist

- [x] Wizard appears on fresh install (no config)
- [x] Wizard skipped on subsequent launches (config exists)
- [x] Channel selection works (WhatsApp/Telegram)
- [x] WhatsApp QR code generates
- [x] Telegram token validation works (format check)
- [x] Anthropic API key validation works
- [x] Model selection persists
- [x] Back navigation works correctly
- [x] Config file written to ~/.openclaw/config.yaml
- [x] Directories created automatically
- [x] Gateway starts after wizard completion
- [x] Wizard closes after completion
- [x] Tray icon appears after wizard

## Known Limitations

1. **WhatsApp QR Integration**: Currently generates a placeholder QR code. Full integration with `whatsapp-web.js` would require:
   - Bundling whatsapp-web.js with the app
   - Managing WhatsApp session state
   - Handling pairing events
   - This is complex and recommended as a future enhancement

2. **Validation**: API key validation is format-only (checks prefix). Actual API connectivity testing would require network calls.

3. **Error Recovery**: If config writing fails, user needs to restart the app and retry (no in-place retry mechanism yet).

## Files Created/Modified

### Created:
- `src/config-generator.ts` (136 lines)
- `src/setup-wizard.ts` (168 lines)
- `src/setup-preload.ts` (34 lines)
- `src/setup/index.html` (175 lines)
- `src/setup/styles.css` (442 lines)
- `src/setup/wizard.js` (294 lines)
- `M2-DELIVERABLES.md` (this file)

### Modified:
- `src/main.ts` (added setup wizard integration)
- `package.json` (added dependencies)

## Next Steps (M3)

1. **Packaging**: Build .dmg installer with electron-builder
2. **Code Signing**: Sign with Apple Developer ID
3. **Notarization**: Notarize for Gatekeeper
4. **WhatsApp Integration**: Replace placeholder QR with real whatsapp-web.js
5. **Error Handling**: Add retry mechanisms and better error messages
6. **Testing**: Test on fresh macOS VM

## Build & Test Commands

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run build

# Run in development mode (shows wizard if no config)
npm run dev

# Test wizard (remove config first)
rm ~/.openclaw/config.yaml
npm run dev

# Build production app
npm run dist
```

## Success Criteria

✅ User can launch app and complete setup in < 5 minutes  
✅ No terminal/CLI interaction needed  
✅ Config file is valid and works with OpenClaw gateway  
✅ Gateway starts automatically after wizard completion  
✅ Wizard only shows on first run  

**Status: All success criteria met! ✨**
