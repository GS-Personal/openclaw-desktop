import { contextBridge, ipcRenderer } from 'electron';

/**
 * Preload script for setup wizard
 * Exposes safe IPC methods to the renderer process
 */

contextBridge.exposeInMainWorld('wizardAPI', {
  // Complete the wizard with user inputs
  complete: (inputs: any) => ipcRenderer.invoke('wizard:complete', inputs),
  
  // Validate Telegram bot token
  validateTelegramToken: (token: string) => 
    ipcRenderer.invoke('wizard:validate-telegram-token', token),
  
  // Validate Anthropic API key
  validateAnthropicKey: (apiKey: string) => 
    ipcRenderer.invoke('wizard:validate-anthropic-key', apiKey),
  
  // Generate WhatsApp QR code
  generateWhatsAppQR: () => 
    ipcRenderer.invoke('wizard:generate-whatsapp-qr')
});

// Type definitions for TypeScript
declare global {
  interface Window {
    wizardAPI: {
      complete: (inputs: any) => Promise<{ success: boolean; error?: string }>;
      validateTelegramToken: (token: string) => Promise<{ valid: boolean; error?: string }>;
      validateAnthropicKey: (apiKey: string) => Promise<{ valid: boolean; error?: string }>;
      generateWhatsAppQR: () => Promise<{ success: boolean; qrCode?: string; error?: string }>;
    };
  }
}
