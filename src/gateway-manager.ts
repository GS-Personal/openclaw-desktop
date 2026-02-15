import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import * as path from 'path';
import * as os from 'os';

/**
 * Gateway status states
 */
export enum GatewayStatus {
  Stopped = 'stopped',
  Starting = 'starting',
  Running = 'running',
  Error = 'error'
}

/**
 * Manages the OpenClaw gateway subprocess
 * 
 * Responsibilities:
 * - Spawn and monitor `openclaw gateway start`
 * - Capture stdout/stderr to log buffer
 * - Monitor process health
 * - Provide restart() and stop() methods
 * - Emit status change events
 */
export class GatewayManager extends EventEmitter {
  private process: ChildProcess | null = null;
  private status: GatewayStatus = GatewayStatus.Stopped;
  private logBuffer: string[] = [];
  private maxLogLines = 1000; // Keep last 1000 lines
  private startTimeout: NodeJS.Timeout | null = null;

  constructor() {
    super();
  }

  /**
   * Start the gateway process
   */
  public start(): void {
    if (this.process) {
      this.log('Gateway already running, skipping start');
      return;
    }

    this.setStatus(GatewayStatus.Starting);
    this.log('Starting OpenClaw gateway...');

    try {
      // Spawn the openclaw gateway process
      // In production, this should use the bundled openclaw binary
      // For development, we use the globally installed openclaw CLI
      this.process = spawn('openclaw', ['gateway', 'start'], {
        cwd: path.join(os.homedir(), '.openclaw'),
        env: {
          ...process.env,
          // Force color output for better logs
          FORCE_COLOR: '1'
        },
        // Use shell on macOS to find openclaw in PATH
        shell: process.platform === 'darwin'
      });

      // Capture stdout
      this.process.stdout?.on('data', (data: Buffer) => {
        const text = data.toString();
        this.log(text);
        
        // If we see "Gateway started" or similar, mark as running
        if (text.includes('Gateway started') || text.includes('listening')) {
          this.setStatus(GatewayStatus.Running);
          if (this.startTimeout) {
            clearTimeout(this.startTimeout);
            this.startTimeout = null;
          }
        }
      });

      // Capture stderr
      this.process.stderr?.on('data', (data: Buffer) => {
        const text = data.toString();
        this.log(`[ERROR] ${text}`);
      });

      // Handle process exit
      this.process.on('exit', (code: number | null, signal: string | null) => {
        this.log(`Gateway process exited with code ${code}, signal ${signal}`);
        this.process = null;
        
        if (code !== 0 && code !== null) {
          this.setStatus(GatewayStatus.Error);
        } else {
          this.setStatus(GatewayStatus.Stopped);
        }
        
        if (this.startTimeout) {
          clearTimeout(this.startTimeout);
          this.startTimeout = null;
        }
      });

      // Handle process errors
      this.process.on('error', (error: Error) => {
        this.log(`[ERROR] Failed to start gateway: ${error.message}`);
        this.setStatus(GatewayStatus.Error);
        this.process = null;
        
        if (this.startTimeout) {
          clearTimeout(this.startTimeout);
          this.startTimeout = null;
        }
      });

      // Set a timeout to detect if gateway doesn't start
      this.startTimeout = setTimeout(() => {
        if (this.status === GatewayStatus.Starting) {
          this.log('[WARN] Gateway taking longer than expected to start');
          // Don't mark as error yet, just warn
        }
      }, 10000); // 10 second warning

    } catch (error) {
      this.log(`[ERROR] Exception starting gateway: ${error}`);
      this.setStatus(GatewayStatus.Error);
    }
  }

  /**
   * Stop the gateway process
   */
  public stop(): void {
    if (!this.process) {
      this.log('Gateway not running, nothing to stop');
      return;
    }

    this.log('Stopping OpenClaw gateway...');
    
    try {
      // Try graceful shutdown first (SIGTERM)
      this.process.kill('SIGTERM');
      
      // Force kill after 5 seconds if still running
      setTimeout(() => {
        if (this.process) {
          this.log('Force killing gateway process...');
          this.process.kill('SIGKILL');
        }
      }, 5000);
    } catch (error) {
      this.log(`[ERROR] Failed to stop gateway: ${error}`);
    }
  }

  /**
   * Restart the gateway process
   */
  public restart(): void {
    this.log('Restarting gateway...');
    
    if (this.process) {
      this.stop();
      
      // Wait a bit before restarting
      setTimeout(() => {
        this.start();
      }, 2000);
    } else {
      this.start();
    }
  }

  /**
   * Get current gateway status
   */
  public getStatus(): GatewayStatus {
    return this.status;
  }

  /**
   * Get all logs as a single string
   */
  public getLogs(): string {
    return this.logBuffer.join('');
  }

  /**
   * Add a log entry to the buffer
   */
  private log(message: string): void {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${message}`;
    
    this.logBuffer.push(logEntry);
    
    // Trim buffer if too large
    if (this.logBuffer.length > this.maxLogLines) {
      this.logBuffer = this.logBuffer.slice(-this.maxLogLines);
    }
    
    // Also log to console in development
    console.log(logEntry);
  }

  /**
   * Update status and emit event
   */
  private setStatus(newStatus: GatewayStatus): void {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.log(`Status changed: ${newStatus}`);
      this.emit('statusChange', newStatus);
    }
  }
}
