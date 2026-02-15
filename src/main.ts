import { app, Tray, Menu, BrowserWindow, nativeImage } from 'electron';
import * as path from 'path';
import { GatewayManager, GatewayStatus } from './gateway-manager';
import { SetupWizard } from './setup-wizard';
import { configExists } from './config-generator';

/**
 * Main entry point for OpenClaw Desktop
 * Runs as a menu bar app with no visible window by default
 */

let tray: Tray | null = null;
let logWindow: BrowserWindow | null = null;
let gatewayManager: GatewayManager;
let setupWizard: SetupWizard;

// Prevent app from showing in dock on macOS (will be re-enabled during setup)
if (process.platform === 'darwin') {
  app.dock.hide();
}

app.whenReady().then(() => {
  // Check if config exists
  if (!configExists()) {
    // First run - show setup wizard
    showSetupWizard();
  } else {
    // Config exists - start normally
    startNormal();
  }
});

/**
 * Show setup wizard for first-run experience
 */
function showSetupWizard() {
  // Show app in dock during setup
  if (process.platform === 'darwin') {
    app.dock.show();
  }
  
  setupWizard = new SetupWizard();
  setupWizard.show(() => {
    // Setup complete, hide dock and start normal flow
    if (process.platform === 'darwin') {
      app.dock.hide();
    }
    startNormal();
  });
}

/**
 * Start normal operation (post-setup)
 */
function startNormal() {
  createTray();
  
  // Initialize and start gateway
  gatewayManager = new GatewayManager();
  
  // Listen for status changes to update tray
  gatewayManager.on('statusChange', (status: GatewayStatus) => {
    updateTrayMenu();
  });
  
  // Start the gateway process
  gatewayManager.start();
}

/**
 * Create the menu bar tray icon with pickle emoji
 */
function createTray() {
  // Use pickle emoji as tray icon
  // On macOS, we'll create a template image with the emoji
  const icon = nativeImage.createFromDataURL(
    'data:image/svg+xml;utf8,' + 
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22">' +
      '<text x="0" y="18" font-size="18">🥒</text>' +
      '</svg>'
    )
  );
  
  tray = new Tray(icon.resize({ width: 22, height: 22 }));
  tray.setToolTip('OpenClaw');
  
  updateTrayMenu();
}

/**
 * Update tray menu based on current gateway status
 */
function updateTrayMenu() {
  if (!tray) return;
  
  const status = gatewayManager.getStatus();
  const isRunning = status === GatewayStatus.Running;
  const isStarting = status === GatewayStatus.Starting;
  const isError = status === GatewayStatus.Error;
  
  // Status indicator and text
  let statusText = 'Unknown';
  let statusIcon = '⚪';
  
  if (isRunning) {
    statusText = 'Connected';
    statusIcon = '🟢';
  } else if (isStarting) {
    statusText = 'Starting...';
    statusIcon = '🟡';
  } else if (isError) {
    statusText = 'Error';
    statusIcon = '🔴';
  } else {
    statusText = 'Stopped';
    statusIcon = '⚪';
  }
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: `${statusIcon} ${statusText}`,
      enabled: false
    },
    { type: 'separator' },
    {
      label: 'View Logs',
      click: openLogWindow
    },
    {
      label: 'Restart Gateway',
      enabled: isRunning || isError,
      click: () => {
        gatewayManager.restart();
      }
    },
    { type: 'separator' },
    {
      label: 'Quit OpenClaw',
      click: () => {
        gatewayManager.stop();
        app.quit();
      }
    }
  ]);
  
  tray.setContextMenu(contextMenu);
}

/**
 * Open a window showing gateway logs
 */
function openLogWindow() {
  if (logWindow) {
    logWindow.focus();
    return;
  }
  
  logWindow = new BrowserWindow({
    width: 800,
    height: 600,
    title: 'OpenClaw Logs',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  
  // Create simple HTML to display logs
  const logs = gatewayManager.getLogs();
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>OpenClaw Logs</title>
      <style>
        body {
          margin: 0;
          padding: 20px;
          font-family: 'Monaco', 'Menlo', monospace;
          font-size: 12px;
          background: #1e1e1e;
          color: #d4d4d4;
        }
        pre {
          white-space: pre-wrap;
          word-wrap: break-word;
        }
        .header {
          position: sticky;
          top: 0;
          background: #1e1e1e;
          padding: 10px 0;
          border-bottom: 1px solid #444;
          margin-bottom: 10px;
        }
        button {
          background: #0e639c;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        }
        button:hover {
          background: #1177bb;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <button onclick="refreshLogs()">Refresh</button>
      </div>
      <pre id="logs">${escapeHtml(logs)}</pre>
      <script>
        const { ipcRenderer } = require('electron');
        
        function refreshLogs() {
          location.reload();
        }
        
        // Auto-scroll to bottom
        window.scrollTo(0, document.body.scrollHeight);
      </script>
    </body>
    </html>
  `;
  
  logWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  
  logWindow.on('closed', () => {
    logWindow = null;
  });
}

/**
 * Escape HTML for safe display
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Handle quit
app.on('window-all-closed', () => {
  // Don't quit when all windows are closed (menu bar app)
  // User must explicitly quit from tray menu
});

app.on('before-quit', () => {
  if (gatewayManager) {
    gatewayManager.stop();
  }
});
