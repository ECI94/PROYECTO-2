import React, { useState, useEffect } from 'react';
import { useVoice } from '../contexts/VoiceContext';
import { Card, CardBody, CardHeader } from './ui/Card';
import Button from './ui/Button';

const tutorialSteps = [
  {
    id: 'welcome',
    title: 'Bienvenido al Tutorial de Voz',
    content: 'Este tutorial te guiará por las funcionalidades de accesibilidad por voz de BrainBlitz. Puedes pausar o saltar en cualquier momento.',
  },
  {
    id: 'voice-mode',
    title: 'Modo de Voz',
    content: 'El modo de voz te permite interactuar con el juego usando comandos de voz. Las preguntas se leerán automáticamente y podrás responder hablando.',
  },
  {
    id: 'answering',
    title: 'Responder Preguntas por Voz',
    content: 'Para responder una pregunta, haz clic en el botón de micrófono y di la letra de tu respuesta: A, B, C, o D. También puedes decir "primera opción", "segunda opción", o parte del texto de la respuesta.',
  },
  {
    id: 'controls',
    title: 'Controles de Voz',
    content: 'Puedes pausar la lectura, volver a escuchar una pregunta, o ajustar la velocidad y el volumen desde la configuración de voz.',
  },
  {
    id: 'settings',
    title: 'Personalización',
    content: 'Visita la sección de configuración de voz para ajustar la velocidad de lectura, el volumen, el tono, y seleccionar tu voz preferida.',
  },
  {
    id: 'practice',
    title: '¡A Practicar!',
    content: 'Ahora estás listo para usar el modo de voz. Únete a un juego y prueba responder preguntas por voz. ¡Buena suerte!',
  },
];

export default function AudioTutorial({ onComplete }) {
  const { speak, stopSpeaking, isSpeaking, voiceModeEnabled } = useVoice();
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentStepData = tutorialSteps[currentStep];
  const isLastStep = currentStep === tutorialSteps.length - 1;

  useEffect(() => {
    // Auto-play first step if voice mode is enabled
    if (voiceModeEnabled && currentStep === 0) {
      playStep();
    }

    return () => {
      stopSpeaking();
    };
  }, []);

  const playStep = async () => {
    if (!voiceModeEnabled) {
      alert('Activa el modo de voz primero para escuchar el tutorial');
      return;
    }

    setIsPlaying(true);
    try {
      const text = `${currentStepData.title}. ${currentStepData.content}`;
      await speak(text);
    } catch (error) {
      console.error('Error playing tutorial step:', error);
    } finally {
      setIsPlaying(false);
    }
  };

  const handleNext = () => {
    stopSpeaking();
    if (isLastStep) {
      if (onComplete) onComplete();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    stopSpeaking();
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    stopSpeaking();
    if (onComplete) onComplete();
  };

  // Auto-play when step changes
  useEffect(() => {
    if (voiceModeEnabled && currentStep > 0) {
      playStep();
    }
  }, [currentStep]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold">🎧 Tutorial de Audio</h3>
            <p className="text-sm text-white/70 mt-1">
              Paso {currentStep + 1} de {tutorialSteps.length}
            </p>
          </div>
          <Button onClick={handleSkip} intent="secondary" size="sm">
            Saltar Tutorial
          </Button>
        </div>
      </CardHeader>
      <CardBody className="space-y-6">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="h-2 w-full rounded-full bg-white/10">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-bb-primary to-bb-accent transition-all duration-300"
              style={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6 rounded-lg bg-white/5 border border-white/10">
          <h4 className="text-lg font-bold mb-3">{currentStepData.title}</h4>
          <p className="text-white/80 leading-relaxed">{currentStepData.content}</p>
        </div>

        {/* Tips based on step */}
        {currentStep === 2 && (
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-400/40">
            <div className="font-semibold mb-2">💡 Ejemplos de comandos:</div>
            <ul className="text-sm text-white/80 space-y-1">
              <li>• "A" o "Opción A"</li>
              <li>• "Primera opción" o "Uno"</li>
              <li>• "B" o "Segunda"</li>
              <li>• Parte del texto de la respuesta</li>
            </ul>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
          <Button
            onClick={handlePrevious}
            disabled={currentStep === 0}
            intent="secondary"
          >
            ← Anterior
          </Button>

          <Button
            onClick={isPlaying ? stopSpeaking : playStep}
            disabled={!voiceModeEnabled}
            intent={isPlaying ? 'danger' : 'primary'}
          >
            {isPlaying ? '⏸️ Pausar' : '▶️ Reproducir'}
          </Button>

          <Button onClick={handleNext}>
            {isLastStep ? '✓ Finalizar' : 'Siguiente →'}
          </Button>
        </div>

        {!voiceModeEnabled && (
          <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-400/40 text-sm text-yellow-200">
            ⚠️ Activa el modo de voz desde el menú de navegación para escuchar el tutorial con audio.
          </div>
        )}
      </CardBody>
    </Card>
  );
}
