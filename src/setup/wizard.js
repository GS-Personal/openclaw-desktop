/**
 * OpenClaw Setup Wizard - Frontend Logic
 */

// State management
const state = {
  currentScreen: 1,
  channel: 'whatsapp',
  telegramToken: '',
  anthropicKey: '',
  anthropicModel: 'claude-sonnet-4-5',
  previousScreen: 1 // Track for back navigation
};

// Navigation
function nextScreen(screenNum) {
  const currentScreenEl = document.getElementById(`screen-${state.currentScreen}${state.currentScreen === 2 ? (state.channel === 'whatsapp' ? 'a' : 'b') : ''}`);
  
  // Save current screen before moving
  state.previousScreen = state.currentScreen;
  
  // Update channel selection if on screen 1
  if (state.currentScreen === 1) {
    const selectedChannel = document.querySelector('input[name="channel"]:checked');
    state.channel = selectedChannel ? selectedChannel.value : 'whatsapp';
  }
  
  // Hide current screen
  if (currentScreenEl) {
    currentScreenEl.classList.remove('active');
  }
  
  // Determine next screen ID
  let nextScreenId;
  if (screenNum === 2) {
    nextScreenId = state.channel === 'whatsapp' ? 'screen-2a' : 'screen-2b';
  } else {
    nextScreenId = `screen-${screenNum}`;
  }
  
  // Show next screen
  const nextScreenEl = document.getElementById(nextScreenId);
  if (nextScreenEl) {
    nextScreenEl.classList.add('active');
    state.currentScreen = screenNum;
    
    // Trigger screen-specific logic
    onScreenEnter(screenNum);
  }
}

function prevScreen(targetScreen) {
  const currentScreenEl = document.getElementById(`screen-${state.currentScreen}${state.currentScreen === 2 ? (state.channel === 'whatsapp' ? 'a' : 'b') : ''}`);
  
  if (currentScreenEl) {
    currentScreenEl.classList.remove('active');
  }
  
  // If target specified, go there; otherwise go to previous
  const target = targetScreen || state.previousScreen;
  
  let prevScreenId;
  if (target === 2) {
    prevScreenId = state.channel === 'whatsapp' ? 'screen-2a' : 'screen-2b';
  } else {
    prevScreenId = `screen-${target}`;
  }
  
  const prevScreenEl = document.getElementById(prevScreenId);
  if (prevScreenEl) {
    prevScreenEl.classList.add('active');
    state.currentScreen = target;
  }
}

// Screen-specific logic
function onScreenEnter(screenNum) {
  if (screenNum === 2 && state.channel === 'whatsapp') {
    // Generate WhatsApp QR code
    generateWhatsAppQR();
  } else if (screenNum === 4) {
    // Final screen - start setup
    initializeSetup();
  }
}

// WhatsApp QR generation
async function generateWhatsAppQR() {
  const qrContainer = document.getElementById('qr-code');
  qrContainer.innerHTML = '<div class="spinner"></div><p>Generating QR code...</p>';
  
  try {
    const result = await window.wizardAPI.generateWhatsAppQR();
    
    if (result.success && result.qrCode) {
      qrContainer.innerHTML = `<img src="${result.qrCode}" alt="WhatsApp QR Code">`;
      document.getElementById('whatsapp-status').textContent = 'Waiting for scan...';
    } else {
      qrContainer.innerHTML = '<p style="color: #e74c3c;">Failed to generate QR code</p>';
    }
  } catch (error) {
    console.error('Error generating QR:', error);
    qrContainer.innerHTML = '<p style="color: #e74c3c;">Error generating QR code</p>';
  }
}

// Telegram token validation
async function validateTelegramToken() {
  const tokenInput = document.getElementById('telegram-token');
  const errorEl = document.getElementById('telegram-token-error');
  const continueBtn = document.getElementById('telegram-continue');
  
  const token = tokenInput.value.trim();
  state.telegramToken = token;
  
  if (!token) {
    errorEl.textContent = '';
    continueBtn.disabled = true;
    tokenInput.classList.remove('error');
    return;
  }
  
  try {
    const result = await window.wizardAPI.validateTelegramToken(token);
    
    if (result.valid) {
      errorEl.textContent = '';
      continueBtn.disabled = false;
      tokenInput.classList.remove('error');
    } else {
      errorEl.textContent = result.error || 'Invalid token format';
      continueBtn.disabled = true;
      tokenInput.classList.add('error');
    }
  } catch (error) {
    console.error('Validation error:', error);
    errorEl.textContent = 'Validation error';
    continueBtn.disabled = true;
  }
}

// Anthropic API key validation
async function validateAnthropicKey() {
  const keyInput = document.getElementById('anthropic-key');
  const errorEl = document.getElementById('anthropic-key-error');
  const continueBtn = document.getElementById('ai-continue');
  const modelSelect = document.getElementById('model-select');
  
  const apiKey = keyInput.value.trim();
  state.anthropicKey = apiKey;
  state.anthropicModel = modelSelect.value;
  
  if (!apiKey) {
    errorEl.textContent = '';
    continueBtn.disabled = true;
    keyInput.classList.remove('error');
    return;
  }
  
  try {
    const result = await window.wizardAPI.validateAnthropicKey(apiKey);
    
    if (result.valid) {
      errorEl.textContent = '';
      continueBtn.disabled = false;
      keyInput.classList.remove('error');
    } else {
      errorEl.textContent = result.error || 'Invalid API key format';
      continueBtn.disabled = true;
      keyInput.classList.add('error');
    }
  } catch (error) {
    console.error('Validation error:', error);
    errorEl.textContent = 'Validation error';
    continueBtn.disabled = true;
  }
}

// Initialize setup on final screen
function initializeSetup() {
  const statusEl = document.getElementById('setup-status');
  const finishBtn = document.getElementById('finish-btn');
  const chosenChannelEl = document.getElementById('chosen-channel');
  
  // Update channel name
  chosenChannelEl.textContent = state.channel === 'whatsapp' ? 'WhatsApp' : 'Telegram';
  
  // Simulate initialization steps
  const steps = [
    { text: 'Creating configuration...', delay: 500 },
    { text: 'Setting up directories...', delay: 1000 },
    { text: 'Starting gateway...', delay: 1500 },
    { text: 'Ready!', delay: 2000 }
  ];
  
  let currentStep = 0;
  
  function nextStep() {
    if (currentStep < steps.length) {
      statusEl.textContent = steps[currentStep].text;
      currentStep++;
      
      if (currentStep < steps.length) {
        setTimeout(nextStep, steps[currentStep].delay - steps[currentStep - 1].delay);
      } else {
        // All done, enable finish button
        finishBtn.disabled = false;
        statusEl.textContent = '✓ All set! Click Finish to get started.';
      }
    }
  }
  
  setTimeout(nextStep, steps[0].delay);
}

// Finish setup and write configuration
async function finishSetup() {
  const statusEl = document.getElementById('setup-status');
  const finishBtn = document.getElementById('finish-btn');
  
  finishBtn.disabled = true;
  statusEl.textContent = 'Finalizing setup...';
  
  try {
    // Prepare inputs for config generation
    const inputs = {
      channel: state.channel,
      anthropicApiKey: state.anthropicKey,
      anthropicModel: state.anthropicModel
    };
    
    if (state.channel === 'telegram') {
      inputs.telegramBotToken = state.telegramToken;
    }
    
    // Call IPC to complete wizard
    const result = await window.wizardAPI.complete(inputs);
    
    if (result.success) {
      statusEl.textContent = '✓ Setup complete! Starting OpenClaw...';
      // Window will close automatically and gateway will start
    } else {
      statusEl.textContent = `❌ Error: ${result.error || 'Unknown error'}`;
      statusEl.style.color = '#e74c3c';
      finishBtn.disabled = false;
      finishBtn.textContent = 'Retry';
    }
  } catch (error) {
    console.error('Setup error:', error);
    statusEl.textContent = `❌ Error: ${error.message}`;
    statusEl.style.color = '#e74c3c';
    finishBtn.disabled = false;
    finishBtn.textContent = 'Retry';
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  console.log('Setup wizard loaded');
  
  // Set up channel change listener
  document.querySelectorAll('input[name="channel"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      state.channel = e.target.value;
    });
  });
  
  // Set up model change listener
  const modelSelect = document.getElementById('model-select');
  if (modelSelect) {
    modelSelect.addEventListener('change', (e) => {
      state.anthropicModel = e.target.value;
    });
  }
});
