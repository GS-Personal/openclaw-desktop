# OpenClaw Desktop

**One-click installer and menu bar app for OpenClaw AI assistant**

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg)](LICENSE)
[![Platform: macOS](https://img.shields.io/badge/Platform-macOS-blue.svg)](https://www.apple.com/macos/)

## Overview

OpenClaw Desktop is a native macOS application that makes OpenClaw accessible to non-developers. Instead of CLI installation and manual configuration, users can simply:

1. Download the .dmg installer
2. Drag to Applications
3. Launch and complete a simple setup wizard
4. Start chatting with their AI assistant

The app runs as a menu bar application with no visible window, managing the OpenClaw gateway process in the background.

## Features

### ✅ M1: Electron Skeleton

- **Menu bar app** with 🥒 pickle emoji tray icon
- **Gateway process management**
  - Spawns `openclaw gateway start` as subprocess
  - Captures stdout/stderr to log buffer
  - Monitors process health (running/stopped/errored)
- **Tray menu**
  - Status indicator (🟢 green = running, 🟡 yellow = starting, 🔴 red = error)
  - View Logs window
  - Restart Gateway
  - Quit OpenClaw

### ✅ M2: Setup Wizard (Current)

- **First-run detection** - Automatically shows wizard if no config exists
- **4-screen setup flow:**
  1. **Choose Channel** - WhatsApp or Telegram with visual card selection
  2. **Channel Setup** - WhatsApp QR code or Telegram bot token input
  3. **AI Provider** - Anthropic API key and model selection
  4. **Completion** - Success animation and gateway startup
- **Real-time validation** - Telegram token and API key format checking
- **Config generation** - Automatic `~/.openclaw/config.yaml` creation
- **Modern UI** - Clean gradient design with smooth animations
- **Secure IPC** - Context isolation with preload bridge

### 🚧 Upcoming

- .dmg installer packaging
- Code signing and notarization
- WhatsApp Web.js integration (replace placeholder QR)
- Auto-update mechanism

## Installation (For End Users)

### Prerequisites
**Important:** OpenClaw CLI must be installed first.

```bash
npm install -g openclaw
```

### Install OpenClaw Desktop

1. **Download** `OpenClaw-1.0.0.dmg` from [GitHub Releases](https://github.com/gauravsinghal1/openclaw-desktop/releases)

2. **Open** the .dmg file

3. **Drag** OpenClaw to the Applications folder

4. **Launch** OpenClaw from Applications

   **Note:** Since the app is unsigned, macOS will show a security warning:
   - Right-click the app → Click "Open"
   - Click "Open" again in the dialog
   - This only needs to be done once

5. **Setup Wizard** will appear automatically:
   - Choose WhatsApp or Telegram
   - Scan QR code or enter bot token
   - Enter your Anthropic API key
   - Click Finish

6. **Done!** OpenClaw will start and you'll see the 🥒 icon in your menu bar.

### Using the App

- **Menu bar icon (🥒):** Click to see status and options
- **Status colors:**
  - 🟢 Green = Connected and running
  - 🟡 Yellow = Starting up
  - 🔴 Red = Error occurred
  - ⚪ White = Stopped
- **View Logs:** See gateway output and errors
- **Restart Gateway:** Restart the OpenClaw process
- **Quit:** Completely close the app

## Development

### Prerequisites

- macOS 11.0+ (Big Sur or later)
- Node.js 18+ and npm
- OpenClaw CLI installed globally (`npm install -g openclaw`)

### Setup

```bash
# Clone the repository
git clone https://github.com/gauravsinghal1/openclaw-desktop.git
cd openclaw-desktop

# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development mode
npm start
```

### Project Structure

```
openclaw-desktop/
├── src/
│   ├── main.ts              # Main Electron process
│   ├── gateway-manager.ts   # Gateway subprocess management
│   ├── setup-wizard.ts      # Setup wizard window manager
│   ├── setup-preload.ts     # Secure IPC bridge
│   ├── config-generator.ts  # Config YAML generation
│   └── setup/               # Wizard UI
│       ├── index.html       # 4-screen wizard flow
│       ├── styles.css       # Modern UI styling
│       └── wizard.js        # Frontend logic
├── assets/
│   └── (icons coming soon)
├── dist/                    # Compiled TypeScript output
├── package.json
├── tsconfig.json
├── README.md
└── M2-DELIVERABLES.md       # M2 completion summary
```

### Testing

**First Run (no config):**
```bash
# Remove config to trigger setup wizard
rm ~/.openclaw/config.yaml

# Run the app
npm start
```

You should see:
1. Setup wizard window appears automatically
2. Complete the 4-screen setup flow
3. Config is written to `~/.openclaw/config.yaml`
4. Wizard closes, tray icon appears
5. Gateway starts automatically

**Subsequent Runs (config exists):**

After running `npm start`, you should see:
1. 🥒 Pickle emoji in your menu bar (top-right)
2. Right-click the icon to see the menu
3. Gateway process spawns automatically
4. Logs are captured (View Logs → see output)
5. Restart Gateway stops and restarts the process

### Building

```bash
# Build for distribution (creates .dmg)
npm run dist

# Build for local testing (creates app in release/ folder)
npm run pack
```

## Architecture

```
┌─────────────────────────────────┐
│   OpenClaw.app (Electron)       │
│                                 │
│  ┌───────────────────────────┐ │
│  │  Menu Bar Icon (Tray)     │ │  ← Main UI
│  └───────────────────────────┘ │
│                                 │
│  ┌───────────────────────────┐ │
│  │  Gateway Process Manager  │ │  ← Spawns openclaw
│  └───────────────────────────┘ │
└─────────────────────────────────┘
           │
           ├─ Spawns: openclaw gateway start
           ├─ Monitors: logs, status
           └─ Config: ~/.openclaw/config.yaml
```

## Technical Details

### Gateway Management

The `GatewayManager` class handles:

- **Process spawning:** Uses Node.js `child_process.spawn()` to run `openclaw gateway start`
- **Health monitoring:** Tracks process status (stopped/starting/running/error)
- **Log capture:** Buffers stdout/stderr (last 1000 lines)
- **Lifecycle management:** Provides start(), stop(), restart() methods
- **Event emission:** Emits `statusChange` events for UI updates

### Tray Icon

- Uses Electron's `Tray` API
- Renders 🥒 emoji as SVG data URL
- Context menu updates based on gateway status
- No dock icon (menu bar only app)

### Logs Window

- Simple BrowserWindow with HTML/CSS
- Displays captured logs in monospace font
- Auto-scrolls to bottom
- Refresh button to reload current logs

## Roadmap

### M1: Electron Skeleton ✅
- Basic app structure
- Tray icon and menu
- Gateway process management

### M2: Setup Wizard ✅ (Current)
- First-run configuration UI
- WhatsApp QR generation (placeholder)
- Telegram bot token validation
- API key input and model selection
- Config generation and directory setup

### M3: Packaging 📦 (Future)
- .dmg installer creation
- Bundle Node.js runtime
- Code signing + notarization

### M4: Polish ✨ (Future)
- Auto-update mechanism
- Error handling improvements
- Fresh install testing

## Contributing

This is a private, closed-source project. Contributions are limited to authorized developers.

## License

Proprietary - All Rights Reserved

## Related Projects

- [OpenClaw](https://github.com/openclaw/openclaw) - The core OpenClaw framework (open source)
- This desktop app bundles OpenClaw similar to how VS Code builds on Chromium

## Support

For issues or questions, contact the development team.

---

**Status:** M2 Complete - Setup wizard fully functional, ready for packaging (M3)
