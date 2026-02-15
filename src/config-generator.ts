import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import * as yaml from 'js-yaml';

/**
 * Configuration structure for OpenClaw
 */
export interface OpenClawConfig {
  channels: {
    whatsapp?: {
      enabled: boolean;
      sessionDir: string;
    };
    telegram?: {
      enabled: boolean;
      botToken: string;
    };
  };
  ai: {
    provider: string;
    apiKey: string;
    defaultModel: string;
  };
  workspace: string;
}

/**
 * User inputs from the setup wizard
 */
export interface SetupWizardInputs {
  channel: 'whatsapp' | 'telegram';
  telegramBotToken?: string;
  anthropicApiKey: string;
  anthropicModel: string;
}

/**
 * Generate OpenClaw configuration from wizard inputs
 */
export function generateConfig(inputs: SetupWizardInputs): OpenClawConfig {
  const config: OpenClawConfig = {
    channels: {},
    ai: {
      provider: 'anthropic',
      apiKey: inputs.anthropicApiKey,
      defaultModel: inputs.anthropicModel
    },
    workspace: path.join(os.homedir(), '.openclaw', 'workspace')
  };

  if (inputs.channel === 'whatsapp') {
    config.channels.whatsapp = {
      enabled: true,
      sessionDir: path.join(os.homedir(), '.openclaw', 'sessions', 'whatsapp')
    };
  } else if (inputs.channel === 'telegram') {
    if (!inputs.telegramBotToken) {
      throw new Error('Telegram bot token is required for Telegram channel');
    }
    config.channels.telegram = {
      enabled: true,
      botToken: inputs.telegramBotToken
    };
  }

  return config;
}

/**
 * Write configuration to ~/.openclaw/config.yaml
 */
export function writeConfig(config: OpenClawConfig): void {
  const configDir = path.join(os.homedir(), '.openclaw');
  const configPath = path.join(configDir, 'config.yaml');

  // Ensure directory exists
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }

  // Convert config to YAML
  const yamlContent = yaml.dump(config, {
    indent: 2,
    lineWidth: -1 // No line wrapping
  });

  // Write to file
  fs.writeFileSync(configPath, yamlContent, 'utf8');
}

/**
 * Check if OpenClaw config exists
 */
export function configExists(): boolean {
  const configPath = path.join(os.homedir(), '.openclaw', 'config.yaml');
  return fs.existsSync(configPath);
}

/**
 * Ensure required directories exist
 */
export function ensureDirectories(config: OpenClawConfig): void {
  // Create workspace directory
  if (!fs.existsSync(config.workspace)) {
    fs.mkdirSync(config.workspace, { recursive: true });
  }

  // Create session directory for WhatsApp if enabled
  if (config.channels.whatsapp?.enabled) {
    const sessionDir = config.channels.whatsapp.sessionDir;
    if (!fs.existsSync(sessionDir)) {
      fs.mkdirSync(sessionDir, { recursive: true });
    }
  }
}
