import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useVoice } from '../contexts/VoiceContext';

export default function Question({ text, question, options, onSelect, selected, showResult = false, correctIndex = null, questionId }) {
  const title = typeof text === 'string' && text.length > 0 ? text : question;
  const { voiceModeEnabled, voiceSettings, speakQuestion, listenForAnswer, isSpeaking, isListening, stopSpeaking, stopListening } = useVoice();
  const [voiceError, setVoiceError] = useState(null);
  const [recognizedAnswer, setRecognizedAnswer] = useState(null);

  // Auto-read question when it appears (if voice mode is enabled AND autoRead is true)
  useEffect(() => {
    const shouldAutoRead = voiceModeEnabled && voiceSettings?.autoRead !== false;
    
    if (shouldAutoRead && title && options.length > 0 && !showResult) {
      const readQuestion = async () => {
        try {
          console.log('[Question] Auto-reading question:', title);
          await speakQuestion(title, options);
        } catch (error) {
          console.error('[Question] Error reading question:', error);
        }
      };
      readQuestion();
    }

    return () => {
      stopSpeaking();
    };
  }, [title, voiceModeEnabled, voiceSettings?.autoRead]);

  // Handle voice answer button click
  const handleVoiceAnswer = async () => {
    if (selected !== null) return; // Already answered
    
    setVoiceError(null);
    setRecognizedAnswer(null);

    try {
      stopSpeaking();
      await speakQuestion('Escuchando tu respuesta', []);
      
      const result = await listenForAnswer(options, questionId || 'unknown');
      
      console.log('[Question] Voice answer result:', result);
      setRecognizedAnswer(result);
      
      if (result.index !== null && result.index !== undefined) {
        // Announce recognition
        await speakQuestion(`Reconocí: Opción ${String.fromCharCode(65 + result.index)}`, []);
        // Select the answer
        onSelect(result.index);
      } else {
        setVoiceError('No se pudo reconocer la respuesta. Intenta de nuevo.');
      }
    } catch (error) {
      console.error('[Question] Voice answer error:', error);
      let errorMessage = 'Error al reconocer la respuesta.';
      
      if (error.message === 'no_match') {
        errorMessage = 'No se reconoció ninguna opción válida. Intenta decir A, B, C, D o el número de la opción.';
      } else if (error.message === 'timeout') {
        errorMessage = 'Tiempo de espera agotado. Intenta de nuevo.';
      } else if (error.message === 'not_supported') {
        errorMessage = 'Tu navegador no soporta reconocimiento de voz.';
      }
      
      setVoiceError(errorMessage);
      await speakQuestion(errorMessage, []);
    }
  };

  const getOptionClasses = (idx) => {
    if (showResult) {
      if (idx === correctIndex) return 'border-emerald-400/60 bg-emerald-500/10';
      if (selected === idx && idx !== correctIndex) return 'border-red-400/60 bg-red-500/10';
      return 'border-white/15 bg-white/5';
    }
    return selected === idx
      ? 'border-bb-primary bg-white/10'
      : 'border-white/20 bg-white/5 hover:bg-white/10';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg md:text-xl font-bold leading-snug break-words flex-1">{title}</h2>
        
        {voiceModeEnabled && !showResult && (
          <div className="flex gap-2">
            {isSpeaking && (
              <button
                onClick={stopSpeaking}
                className="shrink-0 px-3 py-2 rounded-lg bg-red-500/20 border border-red-400/40 hover:bg-red-500/30 transition text-sm flex items-center gap-2"
                title="Detener lectura"
              >
                <span>⏸️</span>
                <span className="hidden sm:inline">Detener</span>
              </button>
            )}
            
            {!isSpeaking && (
              <button
                onClick={() => speakQuestion(title, options)}
                className="shrink-0 px-3 py-2 rounded-lg bg-blue-500/20 border border-blue-400/40 hover:bg-blue-500/30 transition text-sm flex items-center gap-2"
                title="Leer pregunta"
                disabled={selected !== null}
              >
                <span>🔊</span>
                <span className="hidden sm:inline">Leer</span>
              </button>
            )}
            
            <button
              onClick={handleVoiceAnswer}
              disabled={selected !== null || isListening}
              className="shrink-0 px-3 py-2 rounded-lg bg-purple-500/20 border border-purple-400/40 hover:bg-purple-500/30 transition text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Responder por voz"
            >
              <span>{isListening ? '🎤' : '🎙️'}</span>
              <span className="hidden sm:inline">{isListening ? 'Escuchando...' : 'Responder'}</span>
            </button>
          </div>
        )}
      </div>

      {voiceError && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-400/40 text-sm text-red-200">
          {voiceError}
        </div>
      )}

      {recognizedAnswer && (
        <div className="p-3 rounded-lg bg-green-500/10 border border-green-400/40 text-sm text-green-200">
          ✅ Reconocido: {recognizedAnswer.transcript} (Opción {String.fromCharCode(65 + recognizedAnswer.index)})
        </div>
      )}

      <motion.div
        role="group"
        aria-label="Opciones de respuesta"
        className="grid grid-cols-1 sm:grid-cols-2 gap-2"
        initial="hidden" animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
      >
        {options.map((opt, idx) => (
          <motion.button
            key={idx}
            onClick={() => onSelect(idx)}
            disabled={selected !== null}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: selected === null ? 1.01 : 1 }}
            whileTap={{ scale: selected === null ? 0.99 : 1 }}
            transition={{ type: 'spring', stiffness: 160, damping: 14 }}
            className={`col-span-1 text-left w-full rounded-xl border px-4 py-3 text-sm md:text-base transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bb-primary break-words ${getOptionClasses(idx)}`}
            aria-pressed={selected === idx}
          >
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-md bg-white/10 text-sm font-semibold">{String.fromCharCode(65 + idx)}</span>
            <span className="align-middle">{opt}</span>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}