# OpenClaw Desktop - Installation Guide

**Welcome!** This guide will help you install and set up OpenClaw Desktop on your Mac.

## What You'll Need

1. **A Mac** running macOS 11 (Big Sur) or later
2. **OpenClaw CLI** installed (see below)
3. **Anthropic API Key** (get one at [console.anthropic.com](https://console.anthropic.com))
4. **WhatsApp account** OR **Telegram account**

## Step 1: Install OpenClaw CLI

OpenClaw Desktop requires the OpenClaw command-line tool to be installed first.

### If you have Node.js installed:

Open Terminal and run:
```bash
npm install -g openclaw
```

### If you don't have Node.js:

1. Download Node.js from [nodejs.org](https://nodejs.org)
2. Install it
3. Open Terminal and run: `npm install -g openclaw`

**Verify installation:**
```bash
openclaw --version
```

You should see a version number (e.g., `0.x.x`).

## Step 2: Download OpenClaw Desktop

1. Go to [GitHub Releases](https://github.com/gauravsinghal1/openclaw-desktop/releases)
2. Download `OpenClaw-1.0.0.dmg`
3. Wait for download to complete (~100MB)

## Step 3: Install the App

1. **Open** the downloaded `OpenClaw-1.0.0.dmg` file
2. A window will appear showing OpenClaw and Applications
3. **Drag** the OpenClaw icon to the Applications folder
4. **Eject** the OpenClaw disk image (click eject button in Finder)

## Step 4: Launch OpenClaw

1. Open **Applications** folder
2. Find **OpenClaw** and double-click it

### Security Warning (First Time Only)

macOS will show: *"OpenClaw cannot be opened because it is from an unidentified developer"*

**To fix this:**
1. **Right-click** (or Control+click) on OpenClaw
2. Select **Open**
3. Click **Open** again in the dialog

This only needs to be done once. Future launches will work normally.

## Step 5: Setup Wizard

When you first launch OpenClaw, a setup wizard will guide you through configuration:

### Screen 1: Choose Your Channel

Pick how you want to chat with OpenClaw:
- **WhatsApp** (Recommended) - Use WhatsApp on your phone
- **Telegram** - Use a Telegram bot

Click **Continue**.

### Screen 2: Connect Your Channel

**If you chose WhatsApp:**
1. A QR code will appear
2. Open WhatsApp on your phone
3. Go to Settings → Linked Devices
4. Tap "Link a Device"
5. Scan the QR code on your screen
6. Wait for connection (icon will turn green)

**If you chose Telegram:**
1. Open Telegram and search for `@BotFather`
2. Send `/newbot` and follow instructions
3. Copy the bot token (looks like `123456:ABC-DEF...`)
4. Paste it in the app
5. Click **Continue**

### Screen 3: AI Provider

1. Enter your **Anthropic API Key**
   - Get one at [console.anthropic.com](https://console.anthropic.com)
   - Should start with `sk-ant-`
2. Choose a model:
   - **Claude Sonnet 4.5** (Recommended) - Best balance
   - **Claude Haiku 4** - Faster, cheaper
   - **Claude Opus 4.6** - Most capable
3. Click **Continue**

### Screen 4: Done!

- You'll see a success message 🎉
- The wizard will close
- A 🥒 pickle icon will appear in your menu bar (top-right)

## Step 6: Start Using OpenClaw

### Send Your First Message

**WhatsApp:**
- Open WhatsApp on your phone
- Find the chat with "OpenClaw" (or whatever name you gave it)
- Send a message: "Hello!"
- OpenClaw will respond

**Telegram:**
- Open Telegram
- Find your bot (search for the name you gave it)
- Send `/start`
- Then send: "Hello!"

### Menu Bar Controls

Click the 🥒 icon in your menu bar to:
- See connection status
- View logs (for troubleshooting)
- Restart OpenClaw
- Quit the app

### Status Indicators

- **🟢 Connected** - Everything working!
- **🟡 Starting...** - OpenClaw is booting up
- **🔴 Error** - Something went wrong (check logs)
- **⚪ Stopped** - OpenClaw is not running

## Troubleshooting

### "openclaw: command not found"

The OpenClaw CLI isn't installed. Go back to Step 1.

### Setup wizard doesn't appear

Delete the config file and restart:
```bash
rm ~/.openclaw/config.yaml
```

Then launch OpenClaw again.

### WhatsApp QR code won't scan

- Make sure your phone has internet connection
- Try closing and reopening WhatsApp
- Make sure you're in Settings → Linked Devices → Link a Device

### Telegram bot doesn't respond

- Check that you entered the correct token
- Make sure you sent `/start` first
- Try restarting OpenClaw (click 🥒 → Restart Gateway)

### Can't see the menu bar icon

- Look in the top-right of your screen
- It's a small 🥒 emoji
- Click it to open the menu

### App won't open

- Make sure you right-clicked → Open (to bypass security)
- Check that OpenClaw CLI is installed: `openclaw --version`
- Try restarting your Mac

### Still Having Issues?

1. Click 🥒 → View Logs to see error messages
2. Check [GitHub Issues](https://github.com/gauravsinghal1/openclaw-desktop/issues)
3. Contact support with your log file

## Uninstalling

1. Quit OpenClaw (🥒 → Quit)
2. Drag OpenClaw from Applications to Trash
3. Delete config (optional):
   ```bash
   rm -rf ~/.openclaw
   ```

## What's Next?

Now that OpenClaw is running:
- Chat with it in WhatsApp or Telegram
- Ask it to help with tasks
- Check the logs to see what's happening
- Customize your configuration

**Enjoy your AI assistant!** 🥒

---

**Need help?** Open an issue on [GitHub](https://github.com/gauravsinghal1/openclaw-desktop/issues)
