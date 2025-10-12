import React, { useState, useEffect } from 'react';
import { useVoice } from '../contexts/VoiceContext';
import { Card, CardBody, CardHeader } from './ui/Card';
import Button from './ui/Button';
import Alert from './ui/Alert';

export default function VoiceSettings() {
  const { voiceSettings, updateVoiceSettings, voiceService, voiceModeEnabled, speak } = useVoice();
  const [settings, setSettings] = useState({
    rate: 1.0,
    volume: 1.0,
    pitch: 1.0,
    voice: null,
    language: 'es-ES',
    autoRead: true,
  });
  const [availableVoices, setAvailableVoices] = useState([]);
  const [testText, setTestText] = useState('Hola, esta es una prueba de voz.');
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (voiceSettings) {
      setSettings(voiceSettings);
    }
  }, [voiceSettings]);

  useEffect(() => {
    if (voiceService) {
      const voices = voiceService.getVoices();
      setAvailableVoices(voices);
    }
  }, [voiceService]);

  const handleChange = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    updateVoiceSettings(newSettings);
  };

  const handleTestVoice = async () => {
    if (!voiceModeEnabled) {
      alert('Activa el modo de voz primero');
      return;
    }

    setIsTesting(true);
    try {
      await speak(testText);
    } catch (error) {
      console.error('Error testing voice:', error);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <h3 className="text-xl font-bold">⚙️ Configuración de Voz</h3>
        <p className="text-sm text-white/70 mt-1">
          Personaliza la experiencia de lectura y reconocimiento de voz
        </p>
      </CardHeader>
      <CardBody className="space-y-6">
        {!voiceModeEnabled && (
          <Alert intent="warning">
            El modo de voz está desactivado. Actívalo desde el menú de navegación para usar estas funcionalidades.
          </Alert>
        )}

        {/* Auto-read questions */}
        <div>
          <label className="flex items-center justify-between">
            <div>
              <div className="font-semibold">Lectura automática de preguntas</div>
              <div className="text-sm text-white/70">Lee automáticamente cada pregunta al aparecer</div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoRead}
              onChange={(e) => handleChange('autoRead', e.target.checked)}
              className="h-5 w-5 rounded border-white/20 bg-white/10 text-bb-primary focus:ring-2 focus:ring-bb-primary"
            />
          </label>
        </div>

        {/* Voice selection */}
        <div>
          <label className="block mb-2 font-semibold">Voz</label>
          <select
            value={settings.voice || ''}
            onChange={(e) => handleChange('voice', e.target.value || null)}
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 focus:border-bb-primary focus:ring-2 focus:ring-bb-primary text-white"
            disabled={availableVoices.length === 0}
          >
            <option value="">Voz predeterminada</option>
            {availableVoices.map((voice) => (
              <option key={voice.name} value={voice.name}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
          {availableVoices.length === 0 && (
            <p className="text-sm text-white/50 mt-1">Cargando voces disponibles...</p>
          )}
        </div>

        {/* Rate (speed) */}
        <div>
          <label className="block mb-2 font-semibold">
            Velocidad: {settings.rate.toFixed(1)}x
          </label>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={settings.rate}
            onChange={(e) => handleChange('rate', parseFloat(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-white/50 mt-1">
            <span>Lento (0.5x)</span>
            <span>Normal (1.0x)</span>
            <span>Rápido (2.0x)</span>
          </div>
        </div>

        {/* Volume */}
        <div>
          <label className="block mb-2 font-semibold">
            Volumen: {Math.round(settings.volume * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={settings.volume}
            onChange={(e) => handleChange('volume', parseFloat(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-white/50 mt-1">
            <span>Silencio (0%)</span>
            <span>Medio (50%)</span>
            <span>Máximo (100%)</span>
          </div>
        </div>

        {/* Pitch */}
        <div>
          <label className="block mb-2 font-semibold">
            Tono: {settings.pitch.toFixed(1)}
          </label>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={settings.pitch}
            onChange={(e) => handleChange('pitch', parseFloat(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-white/50 mt-1">
            <span>Grave (0.5)</span>
            <span>Normal (1.0)</span>
            <span>Agudo (2.0)</span>
          </div>
        </div>

        {/* Test section */}
        <div className="border-t border-white/10 pt-6">
          <label className="block mb-2 font-semibold">Probar configuración</label>
          <input
            type="text"
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            placeholder="Escribe un texto para probar..."
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 focus:border-bb-primary focus:ring-2 focus:ring-bb-primary text-white mb-3"
          />
          <Button
            onClick={handleTestVoice}
            disabled={!voiceModeEnabled || isTesting || !testText.trim()}
            className="w-full"
          >
            {isTesting ? '🔊 Reproduciendo...' : '🎤 Probar Voz'}
          </Button>
        </div>

        {/* Information */}
        <Alert intent="info">
          <div className="text-sm">
            <strong>💡 Consejos:</strong>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Ajusta la velocidad según tu preferencia de lectura</li>
              <li>Elige una voz clara y fácil de entender</li>
              <li>El volumen se puede ajustar independientemente del sistema</li>
              <li>Los cambios se guardan automáticamente</li>
            </ul>
          </div>
        </Alert>
      </CardBody>
    </Card>
  );
}
