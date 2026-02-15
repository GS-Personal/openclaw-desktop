# Testing Guide - OpenClaw Desktop M1

## Prerequisites

Before testing, ensure you have:

- macOS 11.0+ (Big Sur or later)
- Node.js 18+ and npm installed
- OpenClaw CLI installed globally: `npm install -g openclaw`
- OpenClaw configured with at least one channel (WhatsApp/Telegram)

## Installation

```bash
# Clone the repository
git clone https://github.com/gauravsinghal1/openclaw-desktop.git
cd openclaw-desktop

# Install dependencies
npm install

# If npm install times out or has issues, try:
npm install --legacy-peer-deps
# or
npm install --ignore-scripts && npm rebuild electron
```

## Build and Run

```bash
# Build TypeScript
npm run build

# Run the application
npm start
```

## What to Expect

### 1. Tray Icon Appears
- Look at your macOS menu bar (top-right corner)
- You should see a 🥒 pickle emoji icon appear
- The app runs in the background with no visible window

### 2. Gateway Process Spawns
- The app automatically starts the OpenClaw gateway
- Check Activity Monitor - you should see:
  - `Electron` process (the tray app)
  - `openclaw gateway start` process (spawned subprocess)

### 3. Tray Menu
Right-click the pickle emoji to see the menu:

```
🟡 Starting...          (yellow - gateway is starting)
─────────────────
View Logs
Restart Gateway         (disabled while starting)
─────────────────
Quit OpenClaw
```

After a few seconds, the status should change to:

```
🟢 Connected            (green - gateway running)
─────────────────
View Logs
Restart Gateway         (now enabled)
─────────────────
Quit OpenClaw
```

### 4. View Logs
- Click "View Logs" from the tray menu
- A window should open showing captured gateway output
- You should see OpenClaw gateway startup logs
- Example log entries:
  ```
  [2026-02-15T00:30:15.123Z] Starting OpenClaw gateway...
  [2026-02-15T00:30:16.456Z] Gateway started successfully
  [2026-02-15T00:30:16.789Z] Listening on port 8080
  ```
- Click "Refresh" button to reload current logs
- Window should auto-scroll to the bottom

### 5. Restart Gateway
- Click "Restart Gateway" from the tray menu
- Status indicator should change to 🟡 "Starting..."
- Gateway process is killed and restarted
- After a few seconds, status returns to 🟢 "Connected"
- Check logs to verify restart sequence

### 6. Quit Application
- Click "Quit OpenClaw" from the tray menu
- Tray icon disappears
- Gateway process is gracefully terminated
- Check Activity Monitor - both processes should be gone

## Status Indicators

| Icon | Status | Meaning |
|------|--------|---------|
| 🟢 | Connected | Gateway is running normally |
| 🟡 | Starting... | Gateway is starting up |
| 🔴 | Error | Gateway failed to start or crashed |
| ⚪ | Stopped | Gateway is not running |

## Testing Scenarios

### Scenario 1: Normal Startup
1. Run `npm start`
2. ✅ Tray icon appears
3. ✅ Status starts as 🟡 "Starting..."
4. ✅ Within 5-10 seconds, changes to 🟢 "Connected"
5. ✅ View Logs shows gateway output

### Scenario 2: Gateway Restart
1. With app running, click "Restart Gateway"
2. ✅ Status changes to 🟡 "Starting..."
3. ✅ Old gateway process is killed
4. ✅ New gateway process spawns
5. ✅ Status returns to 🟢 "Connected"
6. ✅ Logs show restart sequence

### Scenario 3: Gateway Failure
1. Kill the gateway process manually: `pkill -f "openclaw gateway"`
2. ✅ Tray status changes to 🔴 "Error" or ⚪ "Stopped"
3. ✅ Click "Restart Gateway" to recover
4. ✅ Gateway restarts and status returns to green

### Scenario 4: No OpenClaw Installed
1. Uninstall OpenClaw: `npm uninstall -g openclaw` (don't actually do this if you need it!)
2. Run `npm start`
3. ✅ Tray icon appears
4. ✅ Status shows 🟡 "Starting..." then 🔴 "Error"
5. ✅ Logs show error: "openclaw: command not found" or similar
6. ✅ "Restart Gateway" option is available

### Scenario 5: Graceful Shutdown
1. With app running normally
2. Click "Quit OpenClaw"
3. ✅ Tray icon disappears immediately
4. ✅ Gateway process is terminated within 1-2 seconds
5. ✅ No orphaned processes remain

## Troubleshooting

### Tray Icon Doesn't Appear
- Check console output for errors: `npm start 2>&1 | tee startup.log`
- Verify Electron is installed: `ls node_modules/electron`
- Try rebuilding: `npm run build && npm start`

### Gateway Doesn't Start
- Verify OpenClaw is installed: `which openclaw`
- Test OpenClaw manually: `openclaw gateway start`
- Check OpenClaw config: `~/.openclaw/config.yaml`
- View logs for error messages

### Status Stuck on "Starting..."
- Wait up to 30 seconds (gateway can be slow on first start)
- Check if gateway process is actually running: `ps aux | grep openclaw`
- View logs to see what's happening
- Try restarting the app

### Logs Window is Empty
- Gateway might not have produced output yet
- Click "Refresh" to reload
- Check if gateway is actually running
- Look at main app console for errors

### Can't Quit App
- Use Activity Monitor to force quit Electron process
- Check for zombie gateway processes
- File a bug report with steps to reproduce

## Success Criteria ✅

M1 is successful if:

1. ✅ Developer can clone repo
2. ✅ `npm install` completes without errors
3. ✅ `npm start` launches the app
4. ✅ Tray icon appears with pickle emoji
5. ✅ Gateway process spawns automatically
6. ✅ Logs are captured and viewable
7. ✅ Restart Gateway works correctly
8. ✅ Quit gracefully terminates both processes

## Known Issues

- npm install can take 5-10 minutes due to Electron download (~100MB)
- First gateway start may be slow (10-20 seconds) while initializing
- Tray icon emoji may render slightly differently across macOS versions
- Log window doesn't auto-update (must click Refresh)

## Next Steps

After confirming M1 works:

- **M2:** Build setup wizard UI
- **M3:** Package as .dmg installer
- **M4:** Add auto-update and polish

## Reporting Issues

When reporting bugs, include:

1. macOS version (check in About This Mac)
2. Node.js version (`node --version`)
3. OpenClaw CLI version (`openclaw --version`)
4. Console output (`npm start 2>&1 > debug.log`)
5. Gateway logs (from View Logs window)
6. Steps to reproduce

---

**Last Updated:** 2026-02-15  
**Milestone:** M1 - Electron Skeleton  
**Status:** Ready for Testing ✅
