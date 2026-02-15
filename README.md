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

### ✅ M1: Electron Skeleton (Current)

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

### 🚧 Upcoming

- Setup wizard for first-run configuration
- WhatsApp QR code scanning
- Telegram bot token input
- Anthropic API key configuration
- .dmg installer packaging
- Code signing and notarization

## Development

### Prerequisites

- macOS 11.0+ (Big Sur or later)
- Node.js 18+ and npm
- OpenClaw CLI installed globally (`npm install -g openclaw`)

### Setup

```bash
# Clone the repository
git clone https://github.com/gauravsinghal/openclaw-desktop.git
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
│   └── (setup wizard coming soon)
├── assets/
│   └── (icons coming soon)
├── dist/                    # Compiled TypeScript output
├── package.json
├── tsconfig.json
└── README.md
```

### Testing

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

### M1: Electron Skeleton ✅ (Current)
- Basic app structure
- Tray icon and menu
- Gateway process management

### M2: Setup Wizard 🚧 (Next)
- First-run configuration UI
- WhatsApp QR scanning
- Telegram bot setup
- API key input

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

For issues or questions, contact: [your-email@example.com]

---

**Status:** M1 Complete - Basic Electron skeleton with gateway management working
