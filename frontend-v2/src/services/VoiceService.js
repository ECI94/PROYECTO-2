/**
 * Voice Service - Text-to-Speech using Web Speech API with AssemblyAI fallback
 */

import { assemblyAI } from './apiVoice';

class VoiceService {
  constructor() {
    this.isWebSpeechAvailable = 'speechSynthesis' in window;
    this.synthesis = this.isWebSpeechAvailable ? window.speechSynthesis : null;
    this.currentUtterance = null;
    this.voices = [];
    this.settings = this.loadSettings();
    this.onSpeakStart = null;
    this.onSpeakEnd = null;
    this.onError = null;

    if (this.isWebSpeechAvailable) {
      this.loadVoices();
      // Chrome loads voices asynchronously
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  /**
   * Load available voices
   */
  loadVoices() {
    this.voices = this.synthesis.getVoices();
    console.log('[VoiceService] Loaded voices:', this.voices.length);
  }

  /**
   * Get available voices filtered by language
   */
  getVoices(lang = 'es') {
    return this.voices.filter(voice => voice.lang.startsWith(lang));
  }

  /**
   * Load voice settings from localStorage
   */
  loadSettings() {
    const defaultSettings = {
      rate: 1.0,      // 0.5 to 2.0
      volume: 1.0,    // 0 to 1.0
      pitch: 1.0,     // 0 to 2.0
      voice: null,    // Selected voice name
      language: 'es-ES',
      autoRead: true, // Auto-read questions
      enabled: false, // Voice mode enabled
    };

    try {
      const saved = localStorage.getItem('voiceSettings');
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch (error) {
      console.error('[VoiceService] Error loading settings:', error);
      return defaultSettings;
    }
  }

  /**
   * Save voice settings to localStorage
   */
  saveSettings(settings) {
    try {
      this.settings = { ...this.settings, ...settings };
      localStorage.setItem('voiceSettings', JSON.stringify(this.settings));
      console.log('[VoiceService] Settings saved:', this.settings);
    } catch (error) {
      console.error('[VoiceService] Error saving settings:', error);
    }
  }

  /**
   * Get current settings
   */
  getSettings() {
    return { ...this.settings };
  }

  /**
   * Update settings
   */
  updateSettings(newSettings) {
    this.saveSettings(newSettings);
  }

  /**
   * Stop any ongoing speech
   */
  stop() {
    if (this.synthesis && this.synthesis.speaking) {
      this.synthesis.cancel();
    }
    this.currentUtterance = null;
  }

  /**
   * Pause speech
   */
  pause() {
    if (this.synthesis && this.synthesis.speaking) {
      this.synthesis.pause();
    }
  }

  /**
   * Resume speech
   */
  resume() {
    if (this.synthesis && this.synthesis.paused) {
      this.synthesis.resume();
    }
  }

  /**
   * Check if currently speaking
   */
  isSpeaking() {
    return this.synthesis && this.synthesis.speaking;
  }

  /**
   * Check if paused
   */
  isPaused() {
    return this.synthesis && this.synthesis.paused;
  }

  /**
   * Speak text using Web Speech API
   */
  async speakWithWebSpeech(text, options = {}) {
    return new Promise((resolve, reject) => {
      if (!this.isWebSpeechAvailable) {
        reject(new Error('Web Speech API not available'));
        return;
      }

      // Stop any ongoing speech
      this.stop();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Apply settings
      utterance.rate = options.rate || this.settings.rate;
      utterance.volume = options.volume || this.settings.volume;
      utterance.pitch = options.pitch || this.settings.pitch;
      utterance.lang = options.language || this.settings.language;

      // Select voice
      if (this.voices.length > 0) {
        const voiceName = options.voice || this.settings.voice;
        let selectedVoice = null;

        if (voiceName) {
          selectedVoice = this.voices.find(v => v.name === voiceName);
        }

        // Fallback to first Spanish voice
        if (!selectedVoice) {
          selectedVoice = this.voices.find(v => 
            v.lang.startsWith('es') || v.lang.startsWith('ES')
          );
        }

        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }

      // Event handlers
      utterance.onstart = () => {
        console.log('[VoiceService] Started speaking:', text.substring(0, 50));
        if (this.onSpeakStart) this.onSpeakStart();
      };

      utterance.onend = () => {
        console.log('[VoiceService] Finished speaking');
        this.currentUtterance = null;
        if (this.onSpeakEnd) this.onSpeakEnd();
        resolve();
      };

      utterance.onerror = (event) => {
        console.error('[VoiceService] Speech error:', event);
        this.currentUtterance = null;
        if (this.onError) this.onError(event.error);
        reject(new Error(event.error));
      };

      this.currentUtterance = utterance;
      this.synthesis.speak(utterance);
    });
  }

  /**
   * Speak text using AssemblyAI (fallback)
   */
  async speakWithAssemblyAI(text, options = {}) {
    try {
      // Check if AssemblyAI is available
      const status = await assemblyAI.getStatus();
      if (!status.available) {
        throw new Error('AssemblyAI service not available');
      }

      if (this.onSpeakStart) this.onSpeakStart();

      const response = await assemblyAI.tts({
        text,
        voice: options.voice || 'es-ES-EnriqueNeural',
        speed: options.rate || this.settings.rate,
        format: 'mp3',
      });

      if (response.success && response.audioUrl) {
        const audio = new Audio(response.audioUrl);
        audio.volume = options.volume || this.settings.volume;

        return new Promise((resolve, reject) => {
          audio.onended = () => {
            console.log('[VoiceService] AssemblyAI audio finished');
            if (this.onSpeakEnd) this.onSpeakEnd();
            resolve();
          };

          audio.onerror = (error) => {
            console.error('[VoiceService] AssemblyAI audio error:', error);
            if (this.onError) this.onError(error);
            reject(error);
          };

          audio.play();
        });
      } else {
        throw new Error('Invalid response from AssemblyAI');
      }
    } catch (error) {
      console.error('[VoiceService] AssemblyAI error:', error);
      throw error;
    }
  }

  /**
   * Speak text with automatic fallback
   */
  async speak(text, options = {}) {
    if (!text || text.trim() === '') {
      console.warn('[VoiceService] Empty text provided');
      return;
    }

    console.log('[VoiceService] Speaking:', text.substring(0, 100));

    try {
      // Try Web Speech API first
      if (this.isWebSpeechAvailable) {
        await this.speakWithWebSpeech(text, options);
      } else {
        // Fallback to AssemblyAI
        await this.speakWithAssemblyAI(text, options);
      }
    } catch (error) {
      console.error('[VoiceService] Primary speech failed, trying fallback:', error);
      
      // If Web Speech failed, try AssemblyAI
      if (this.isWebSpeechAvailable) {
        try {
          await this.speakWithAssemblyAI(text, options);
        } catch (fallbackError) {
          console.error('[VoiceService] Fallback also failed:', fallbackError);
          throw fallbackError;
        }
      } else {
        throw error;
      }
    }
  }

  /**
   * Speak a question with its options
   */
  async speakQuestion(questionText, options = []) {
    const optionsText = options.map((opt, idx) => 
      `Opción ${String.fromCharCode(65 + idx)}: ${opt}`
    ).join('. ');

    const fullText = `${questionText}. ${optionsText}`;
    await this.speak(fullText);
  }

  /**
   * Speak a short message (confirmation, error, etc.)
   */
  async speakMessage(message, priority = false) {
    if (priority) {
      this.stop();
    }
    await this.speak(message);
  }

  /**
   * Enable voice mode
   */
  enableVoiceMode() {
    console.log('[VoiceService] Enabling voice mode');
    this.settings.enabled = true;
    this.saveSettings({ enabled: true });
    console.log('[VoiceService] Voice mode enabled. Settings:', this.settings);
  }

  /**
   * Disable voice mode
   */
  disableVoiceMode() {
    this.settings.enabled = false;
    this.stop();
    this.saveSettings({ enabled: false });
  }

  /**
   * Check if voice mode is enabled
   */
  isVoiceModeEnabled() {
    return this.settings.enabled;
  }

  /**
   * Toggle voice mode
   */
  toggleVoiceMode() {
    if (this.isVoiceModeEnabled()) {
      this.disableVoiceMode();
    } else {
      this.enableVoiceMode();
    }
    return this.isVoiceModeEnabled();
  }
}

// Export singleton instance
const voiceService = new VoiceService();
export default voiceService;
 return this.isVoiceModeEnabled();
  }
}

// Export singleton instance
const voiceService = new VoiceService();
export default voiceService;
