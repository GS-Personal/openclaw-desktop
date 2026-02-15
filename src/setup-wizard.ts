import { BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import {
  generateConfig,
  writeConfig,
  ensureDirectories,
  SetupWizardInputs
} from './config-generator';

/**
 * Setup Wizard Window Manager
 * Handles the first-run setup experience
 */
export class SetupWizard {
  private window: BrowserWindow | null = null;
  private onCompleteCallback: (() => void) | null = null;

  /**
   * Show the setup wizard
   * @param onComplete Callback when wizard is completed
   */
  public show(onComplete: () => void): void {
    this.onCompleteCallback = onComplete;

    // Create wizard window
    this.window = new BrowserWindow({
      width: 600,
      height: 550,
      resizable: false,
      center: true,
      title: 'OpenClaw Setup',
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'setup-preload.js')
      },
      // macOS-specific options
      titleBarStyle: 'hiddenInset',
      trafficLightPosition: { x: 15, y: 15 }
    });

    // Load the wizard UI
    this.window.loadFile(path.join(__dirname, 'setup', 'index.html'));

    // Handle window close
    this.window.on('closed', () => {
      this.window = null;
      // Clean up IPC handlers
      ipcMain.removeHandler('wizard:complete');
      ipcMain.removeHandler('wizard:validate-telegram-token');
      ipcMain.removeHandler('wizard:validate-anthropic-key');
      ipcMain.removeHandler('wizard:generate-whatsapp-qr');
    });

    // Setup IPC handlers
    this.setupIpcHandlers();

    // Open DevTools in development
    if (process.argv.includes('--dev')) {
      this.window.webContents.openDevTools();
    }
  }

  /**
   * Setup IPC handlers for wizard communication
   */
  private setupIpcHandlers(): void {
    // Handle wizard completion
    ipcMain.handle('wizard:complete', async (_event, inputs: SetupWizardInputs) => {
      try {
        // Generate configuration
        const config = generateConfig(inputs);

        // Ensure directories exist
        ensureDirectories(config);

        // Write config file
        writeConfig(config);

        // Close wizard window
        if (this.window) {
          this.window.close();
        }

        // Trigger completion callback
        if (this.onCompleteCallback) {
          this.onCompleteCallback();
        }

        return { success: true };
      } catch (error) {
        console.error('Failed to complete wizard:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    // Validate Telegram bot token
    ipcMain.handle('wizard:validate-telegram-token', async (_event, token: string) => {
      // Basic format validation: should be like "123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
      const tokenRegex = /^\d+:[\w-]+$/;
      return {
        valid: tokenRegex.test(token),
        error: tokenRegex.test(token) ? null : 'Invalid token format'
      };
    });

    // Validate Anthropic API key
    ipcMain.handle('wizard:validate-anthropic-key', async (_event, apiKey: string) => {
      // Basic format validation: should start with "sk-ant-"
      const isValid = apiKey.startsWith('sk-ant-');
      return {
        valid: isValid,
        error: isValid ? null : 'Invalid API key format (should start with sk-ant-)'
      };
    });

    // Generate WhatsApp QR code
    // Note: This is a placeholder. Actual WhatsApp Web integration is complex
    // and may require whatsapp-web.js or similar library
    ipcMain.handle('wizard:generate-whatsapp-qr', async () => {
      try {
        // For MVP, we'll return a placeholder QR code
        // In production, integrate with whatsapp-web.js
        const QRCode = require('qrcode');
        const placeholderData = 'https://wa.me/qr/placeholder-for-demo';
        const qrDataUrl = await QRCode.toDataURL(placeholderData, {
          width: 300,
          margin: 2
        });
        
        return {
          success: true,
          qrCode: qrDataUrl,
          message: 'Scan this code with WhatsApp'
        };
      } catch (error) {
        console.error('Failed to generate QR code:', error);
        return {
          success: false,
          error: 'Failed to generate QR code'
        };
      }
    });
  }

  /**
   * Check if wizard is currently open
   */
  public isOpen(): boolean {
    return this.window !== null && !this.window.isDestroyed();
  }
}
