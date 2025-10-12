/**
 * Voice Recognition Service - Speech-to-Text using Web Speech API
 */

import { voiceResponses, assemblyAI } from './apiVoice';

class VoiceRecognitionService {
  constructor() {
    // Check for Web Speech API support
    this.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.isWebSpeechAvailable = !!this.SpeechRecognition;
    this.recognition = null;
    this.isListening = false;
    this.settings = this.loadSettings();

    // Event handlers
    this.onResult = null;
    this.onError = null;
    this.onStart = null;
    this.onEnd = null;

    if (this.isWebSpeechAvailable) {
      this.initRecognition();
    }
  }

  /**
   * Initialize Speech Recognition
   */
  initRecognition() {
    this.recognition = new this.SpeechRecognition();
    this.recognition.lang = this.settings.language || 'es-ES';
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.maxAlternatives = 3;

    this.recognition.onstart = () => {
      this.isListening = true;
      console.log('[VoiceRecognition] Started listening');
      if (this.onStart) this.onStart();
    };

    this.recognition.onresult = (event) => {
      const result = event.results[0];
      const transcript = result[0].transcript;
      const confidence = result[0].confidence;

      console.log('[VoiceRecognition] Recognized:', transcript, 'Confidence:', confidence);

      if (this.onResult) {
        this.onResult({
          transcript: transcript.trim(),
          confidence,
          alternatives: Array.from(result).map(r => ({
            transcript: r.transcript,
            confidence: r.confidence,
          })),
        });
      }
    };

    this.recognition.onerror = (event) => {
      console.error('[VoiceRecognition] Error:', event.error);
      this.isListening = false;
      if (this.onError) this.onError(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      console.log('[VoiceRecognition] Stopped listening');
      if (this.onEnd) this.onEnd();
    };
  }

  /**
   * Load settings from localStorage
   */
  loadSettings() {
    const defaultSettings = {
      language: 'es-ES',
      continuous: false,
      interimResults: false,
    };

    try {
      const saved = localStorage.getItem('voiceRecognitionSettings');
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch (error) {
      console.error('[VoiceRecognition] Error loading settings:', error);
      return defaultSettings;
    }
  }

  /**
   * Save settings to localStorage
   */
  saveSettings(settings) {
    try {
      this.settings = { ...this.settings, ...settings };
      localStorage.setItem('voiceRecognitionSettings', JSON.stringify(this.settings));
      
      // Update recognition settings
      if (this.recognition) {
        this.recognition.lang = this.settings.language;
        this.recognition.continuous = this.settings.continuous;
        this.recognition.interimResults = this.settings.interimResults;
      }
    } catch (error) {
      console.error('[VoiceRecognition] Error saving settings:', error);
    }
  }

  /**
   * Start listening for voice input
   */
  startListening() {
    if (!this.isWebSpeechAvailable) {
      console.error('[VoiceRecognition] Web Speech API not available');
      if (this.onError) this.onError('not_supported');
      return;
    }

    if (this.isListening) {
      console.warn('[VoiceRecognition] Already listening');
      return;
    }

    try {
      this.recognition.start();
    } catch (error) {
      console.error('[VoiceRecognition] Error starting:', error);
      if (this.onError) this.onError(error.message);
    }
  }

  /**
   * Stop listening
   */
  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  /**
   * Abort recognition
   */
  abort() {
    if (this.recognition && this.isListening) {
      this.recognition.abort();
      this.isListening = false;
    }
  }

  /**
   * Match voice response to question options
   */
  matchAnswer(transcript, options) {
    const normalized = transcript.toLowerCase().trim();
    
    // 1. Direct letter match (A, B, C, D)
    const letterMatch = normalized.match(/\b([a-d])\b/i);
    if (letterMatch) {
      const index = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
      if (index >= 0 && index < options.length) {
        return {
          index,
          option: options[index],
          method: 'letter',
          confidence: 0.95,
        };
      }
    }

    // 2. Number match (1, 2, 3, 4 or uno, dos, tres, cuatro)
    const numberWords = {
      'uno': 0, 'primera': 0, 'primero': 0, '1': 0,
      'dos': 1, 'segunda': 1, 'segundo': 1, '2': 1,
      'tres': 2, 'tercera': 2, 'tercero': 2, '3': 2,
      'cuatro': 3, 'cuarta': 3, 'cuarto': 3, '4': 3,
    };

    for (const [word, index] of Object.entries(numberWords)) {
      if (normalized.includes(word) && index < options.length) {
        return {
          index,
          option: options[index],
          method: 'number',
          confidence: 0.9,
        };
      }
    }

    // 3. Partial text match (contains option text)
    for (let i = 0; i < options.length; i++) {
      const option = options[i].toLowerCase();
      if (normalized.includes(option) || option.includes(normalized)) {
        return {
          index: i,
          option: options[i],
          method: 'text',
          confidence: 0.8,
        };
      }
    }

    // 4. Word similarity (fuzzy match)
    const similarities = options.map((option, index) => ({
      index,
      option,
      similarity: this.calculateSimilarity(normalized, option.toLowerCase()),
    }));

    const bestMatch = similarities.reduce((best, current) => 
      current.similarity > best.similarity ? current : best
    );

    if (bestMatch.similarity > 0.6) {
      return {
        index: bestMatch.index,
        option: bestMatch.option,
        method: 'similarity',
        confidence: bestMatch.similarity,
      };
    }

    // No match found
    return null;
  }

  /**
   * Calculate similarity between two strings (simple Levenshtein-based)
   */
  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Calculate Levenshtein distance
   */
  levenshteinDistance(str1, str2) {
    const matrix = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  /**
   * Listen for answer with automatic matching
   */
  async listenForAnswer(options, userId, questionId) {
    return new Promise((resolve, reject) => {
      let hasResolved = false;

      // Set up result handler
      this.onResult = async (result) => {
        if (hasResolved) return;

        const match = this.matchAnswer(result.transcript, options);
        
        if (match) {
          console.log('[VoiceRecognition] Matched answer:', match);
          
          // Validate with backend
          try {
            const validation = await voiceResponses.validate({
              userId,
              questionId,
              voiceResponse: result.transcript,
              questionOptions: options,
            });

            hasResolved = true;
            resolve({
              ...match,
              transcript: result.transcript,
              originalConfidence: result.confidence,
              validation,
            });
          } catch (error) {
            console.error('[VoiceRecognition] Validation error:', error);
            hasResolved = true;
            reject(error);
          }
        } else {
          console.warn('[VoiceRecognition] No match found for:', result.transcript);
          hasResolved = true;
          reject(new Error('no_match'));
        }
      };

      // Set up error handler
      this.onError = (error) => {
        if (!hasResolved) {
          hasResolved = true;
          reject(new Error(error));
        }
      };

      // Set up end handler (timeout)
      this.onEnd = () => {
        if (!hasResolved) {
          hasResolved = true;
          reject(new Error('timeout'));
        }
      };

      // Start listening
      this.startListening();

      // Timeout after 10 seconds
      setTimeout(() => {
        if (!hasResolved) {
          this.stopListening();
          hasResolved = true;
          reject(new Error('timeout'));
        }
      }, 10000);
    });
  }

  /**
   * Process audio file with AssemblyAI
   */
  async processAudioFile(audioBlob, options = []) {
    try {
      // Convert blob to base64
      const base64Audio = await this.blobToBase64(audioBlob);

      // Send to AssemblyAI
      const response = await assemblyAI.processAudio({
        audioBase64: base64Audio,
        language: this.settings.language,
        punctuate: true,
        formatText: true,
      });

      if (response.success && response.text) {
        const match = this.matchAnswer(response.text, options);
        return {
          transcript: response.text,
          confidence: response.confidence,
          match,
        };
      }

      throw new Error('Failed to process audio');
    } catch (error) {
      console.error('[VoiceRecognition] AssemblyAI error:', error);
      throw error;
    }
  }

  /**
   * Convert Blob to Base64
   */
  blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /**
   * Generate suggestions for voice commands
   */
  generateSuggestions(options) {
    return [
      'Puedes decir la letra: A, B, C o D',
      'Puedes decir el número: 1, 2, 3 o 4',
      'Puedes decir: primera, segunda, tercera o cuarta opción',
      'O puedes decir parte del texto de la respuesta',
    ];
  }
}

// Export singleton instance
const voiceRecognitionService = new VoiceRecognitionService();
export default voiceRecognitionService;
