import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { db } from '../services/firebase';
import { doc, getDoc } from 'firebase/firestore';
import voiceService from '../services/VoiceService';
import voiceRecognitionService from '../services/VoiceRecognitionService';
import { adminAccessibility } from '../services/apiVoice';

const VoiceContext = createContext();

export function useVoice() {
  return useContext(VoiceContext);
}

export function VoiceProvider({ children }) {
  const { user } = useAuth();
  const [voiceModeEnabled, setVoiceModeEnabled] = useState(false);
  const [isVoiceModeReady, setIsVoiceModeReady] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceSettings, setVoiceSettings] = useState(voiceService.getSettings());
  const [hasVisualDifficulty, setHasVisualDifficulty] = useState(false);

  /**
   * Load user's accessibility settings
   */
  useEffect(() => {
    if (!user) {
      setVoiceModeEnabled(false);
      setHasVisualDifficulty(false);
      setIsVoiceModeReady(false);
      return;
    }

    const loadUserSettings = async () => {
      try {
        // Get user data from Firestore
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          const visualDifficulty = userData.visualDifficulty || false;
          
          setHasVisualDifficulty(visualDifficulty);

          // Auto-enable voice mode for users with visual difficulty
          if (visualDifficulty) {
            console.log('[VoiceContext] User has visual difficulty, enabling voice mode');
            enableVoiceMode();
          } else {
            // Check if user manually enabled voice mode
            const settings = voiceService.getSettings();
            if (settings.enabled) {
              enableVoiceMode();
            }
          }
        }

        setIsVoiceModeReady(true);
      } catch (error) {
        console.error('[VoiceContext] Error loading user settings:', error);
        setIsVoiceModeReady(true);
      }
    };

    loadUserSettings();
  }, [user]);

  /**
   * Set up voice service event handlers
   */
  useEffect(() => {
    voiceService.onSpeakStart = () => setIsSpeaking(true);
    voiceService.onSpeakEnd = () => setIsSpeaking(false);
    voiceService.onError = (error) => {
      console.error('[VoiceContext] Voice error:', error);
      setIsSpeaking(false);
    };

    voiceRecognitionService.onStart = () => setIsListening(true);
    voiceRecognitionService.onEnd = () => setIsListening(false);
    voiceRecognitionService.onError = (error) => {
      console.error('[VoiceContext] Recognition error:', error);
      setIsListening(false);
    };

    return () => {
      voiceService.onSpeakStart = null;
      voiceService.onSpeakEnd = null;
      voiceService.onError = null;
      voiceRecognitionService.onStart = null;
      voiceRecognitionService.onEnd = null;
      voiceRecognitionService.onError = null;
    };
  }, []);

  /**
   * Enable voice mode
   */
  const enableVoiceMode = () => {
    voiceService.enableVoiceMode();
    setVoiceModeEnabled(true);
    setVoiceSettings(voiceService.getSettings());
    
    // Announce activation
    if (voiceService.isWebSpeechAvailable) {
      voiceService.speak('Modo de voz activado');
    }
  };

  /**
   * Disable voice mode
   */
  const disableVoiceMode = () => {
    voiceService.disableVoiceMode();
    setVoiceModeEnabled(false);
    voiceRecognitionService.stopListening();
  };

  /**
   * Toggle voice mode
   */
  const toggleVoiceMode = () => {
    if (voiceModeEnabled) {
      disableVoiceMode();
    } else {
      enableVoiceMode();
    }
  };

  /**
   * Speak text
   */
  const speak = async (text, options = {}) => {
    if (!voiceModeEnabled) {
      console.warn('[VoiceContext] Voice mode not enabled. Current state:', {
        voiceModeEnabled,
        isVoiceModeReady,
        hasVisualDifficulty,
        voiceSettings
      });
      return;
    }
    console.log('[VoiceContext] Calling voiceService.speak with text:', text.substring(0, 50));
    return await voiceService.speak(text, options);
  };

  /**
   * Speak a question with its options
   */
  const speakQuestion = async (questionText, options = []) => {
    if (!voiceModeEnabled) {
      console.warn('[VoiceContext] Voice mode not enabled for speakQuestion. Current state:', {
        voiceModeEnabled,
        isVoiceModeReady,
        hasVisualDifficulty,
        voiceSettings
      });
      return;
    }
    console.log('[VoiceContext] Calling voiceService.speakQuestion with text:', questionText.substring(0, 50));
    return await voiceService.speakQuestion(questionText, options);
  };

  /**
   * Stop speaking
   */
  const stopSpeaking = () => {
    voiceService.stop();
  };

  /**
   * Start listening for voice input
   */
  const startListening = () => {
    if (!voiceModeEnabled) {
      console.warn('[VoiceContext] Voice mode not enabled');
      return;
    }
    voiceRecognitionService.startListening();
  };

  /**
   * Stop listening
   */
  const stopListening = () => {
    voiceRecognitionService.stopListening();
  };

  /**
   * Listen for answer
   */
  const listenForAnswer = async (options, questionId) => {
    if (!voiceModeEnabled) {
      throw new Error('Voice mode not enabled');
    }
    if (!user) {
      throw new Error('User not authenticated');
    }
    return await voiceRecognitionService.listenForAnswer(options, user.uid, questionId);
  };

  /**
   * Update voice settings
   */
  const updateVoiceSettings = (newSettings) => {
    voiceService.updateSettings(newSettings);
    setVoiceSettings(voiceService.getSettings());
  };

  /**
   * Update user's accessibility preference
   */
  const updateVisualDifficulty = async (value) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      // Update in Firestore
      const { doc: docRef, setDoc } = await import('firebase/firestore');
      const userRef = docRef(db, 'users', user.uid);
      await setDoc(userRef, { visualDifficulty: value }, { merge: true });

      // Update in backend (optional, for stats)
      try {
        await adminAccessibility.updateConfig({ visualDifficulty: value });
      } catch (apiError) {
        console.warn('[VoiceContext] API update failed (not critical):', apiError);
      }

      setHasVisualDifficulty(value);

      // Auto-enable/disable voice mode based on setting
      if (value && !voiceModeEnabled) {
        enableVoiceMode();
      }
    } catch (error) {
      console.error('[VoiceContext] Error updating visual difficulty:', error);
      throw error;
    }
  };

  const value = {
    // State
    voiceModeEnabled,
    isVoiceModeReady,
    isSpeaking,
    isListening,
    voiceSettings,
    hasVisualDifficulty,

    // Actions
    enableVoiceMode,
    disableVoiceMode,
    toggleVoiceMode,
    speak,
    speakQuestion,
    stopSpeaking,
    startListening,
    stopListening,
    listenForAnswer,
    updateVoiceSettings,
    updateVisualDifficulty,

    // Services
    voiceService,
    voiceRecognitionService,
  };

  return (
    <VoiceContext.Provider value={value}>
      {children}
    </VoiceContext.Provider>
  );
}
