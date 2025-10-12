import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useVoice } from '../contexts/VoiceContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';

export default function ProfilePage() {
  const { user } = useAuth();
  const { voiceModeEnabled, toggleVoiceMode, hasVisualDifficulty, updateVisualDifficulty, speak } = useVoice();
  const [stats, setStats] = useState(null);
  const [apiError, setApiError] = useState('');
  const [apiRaw, setApiRaw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingAccessibility, setUpdatingAccessibility] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      if (!user) return;
      let statsData = null;
      try {
  const apiBase = import.meta.env.VITE_API_URL;
        // Obtener el token de Firebase
        const token = user && (await user.getIdToken());
        const statsRes = await fetch(`${apiBase}/api/users/me/stats?uid=${user.uid}`,
          {
            headers: {
              'Authorization': token ? `Bearer ${token}` : '',
              'Content-Type': 'application/json'
            }
          }
        );
        if (statsRes.ok) {
          statsData = await statsRes.json();
          setApiRaw(statsData);
        } else {
          setApiError(`Error HTTP: ${statsRes.status}`);
        }
      } catch (err) {
        setApiError('Error de conexión: ' + err.message);
      }
      setStats(statsData?.stats || null);
      setLoading(false);
    }
    fetchProfile();
  }, [user]);

  const handleToggleVoiceMode = async () => {
    toggleVoiceMode();
    const newState = !voiceModeEnabled;
    if (newState) {
      // Speak after a small delay to let voice mode initialize
      setTimeout(() => {
        speak('Modo de voz activado. Ahora las preguntas se leerán automáticamente y podrás responder por voz').catch(console.error);
      }, 500);
    }
  };

  const handleToggleVisualDifficulty = async () => {
    setUpdatingAccessibility(true);
    try {
      const newValue = !hasVisualDifficulty;
      await updateVisualDifficulty(newValue);
      
      if (voiceModeEnabled) {
        const message = newValue 
          ? 'Configuración de dificultad visual activada. El modo de voz se activará automáticamente cuando inicies sesión'
          : 'Configuración de dificultad visual desactivada';
        await speak(message);
      }
    } catch (error) {
      console.error('[ProfilePage] Error updating visual difficulty:', error);
      alert('Error al actualizar la configuración de accesibilidad');
      if (voiceModeEnabled) {
        await speak('Error al actualizar la configuración de accesibilidad');
      }
    } finally {
      setUpdatingAccessibility(false);
    }
  };

  if (loading) return (
    <div className="px-4 py-10 min-h-screen container">
      <Card>
        <CardBody>
          <div className="loading-spinner" aria-busy="true">Cargando perfil...</div>
        </CardBody>
      </Card>
    </div>
  );
  return (
    <div className="container min-h-screen px-4 py-8 pt-24 space-y-6">
      <Card className="mx-auto max-w-3xl">
        <CardHeader className="flex items-center gap-4">
          <img
            src={`https://api.dicebear.com/7.x/identicon/svg?seed=${user?.uid || 'user'}`}
            alt="avatar"
            className="bg-white/10 rounded-full w-16 h-16"
            loading="lazy"
            decoding="async"
          />
          <div>
            <h2 className="font-bold text-2xl">{user?.displayName || user?.email}</h2>
            <span className="text-white/70 text-sm">UID: ******</span>
          </div>
        </CardHeader>
        <CardBody>
          <h3 className="mb-3 font-semibold text-xl">Estadísticas</h3>
          {apiError && <Alert intent="error" className="mb-3">{apiError}</Alert>}
          {stats ? (
            <div className="gap-4 grid grid-cols-1 sm:grid-cols-3">
              <div className="bg-white/5 px-4 py-3 border border-white/10 rounded-xl">
                <div className="text-white/70 text-sm">Partidas jugadas</div>
                <div className="font-bold text-2xl">{stats.gamesPlayed}</div>
              </div>
              <div className="bg-white/5 px-4 py-3 border border-white/10 rounded-xl">
                <div className="text-white/70 text-sm">Victorias</div>
                <div className="font-bold text-2xl">{stats.wins}</div>
              </div>
              <div className="bg-white/5 px-4 py-3 border border-white/10 rounded-xl">
                <div className="text-white/70 text-sm">Respuestas correctas</div>
                <div className="font-bold text-2xl">{stats.correctAnswers}</div>
              </div>
            </div>
          ) : (
            <>
              <p className="text-white/70">No hay estadísticas.</p>
              {apiRaw && (
                <details className="mt-2">
                  <summary className="underline cursor-pointer">Respuesta de la API</summary>
                  <pre className="bg-black/40 mt-2 p-3 rounded-xl overflow-auto text-xs">{JSON.stringify(apiRaw, null, 2)}</pre>
                </details>
              )}
            </>
          )}
        </CardBody>
      </Card>

      {/* Accessibility Settings Card */}
      <Card className="mx-auto max-w-3xl">
        <CardHeader>
          <h3 className="font-bold text-xl">🎤 Configuración de Accesibilidad</h3>
          <p className="text-sm text-white/70 mt-1">
            Ajusta las opciones de voz y accesibilidad
          </p>
        </CardHeader>
        <CardBody className="space-y-4">
          {/* Visual Difficulty Setting */}
          <div className="p-4 rounded-lg bg-white/5 border border-white/10">
            <label className="flex items-start justify-between cursor-pointer">
              <div className="flex-1">
                <div className="font-semibold text-white">🎤 Tengo dificultades visuales</div>
                <div className="text-sm text-white/70 mt-1">
                  Activa automáticamente el modo de voz para accesibilidad
                </div>
              </div>
              <input
                type="checkbox"
                checked={hasVisualDifficulty}
                onChange={handleToggleVisualDifficulty}
                disabled={updatingAccessibility}
                className="mt-1 h-5 w-5 rounded border-white/20 bg-white/10 text-bb-primary focus:ring-2 focus:ring-bb-primary"
              />
            </label>
          </div>

          {/* Voice Mode Toggle */}
          <div className="p-4 rounded-lg bg-white/5 border border-white/10">
            <label className="flex items-start justify-between cursor-pointer">
              <div className="flex-1">
                <div className="font-semibold text-white">🔊 Modo de Voz</div>
                <div className="text-sm text-white/70 mt-1">
                  {voiceModeEnabled 
                    ? 'El modo de voz está activo. Las preguntas se leerán automáticamente y podrás responder por voz.'
                    : 'Activa el modo de voz para que las preguntas se lean automáticamente y poder responder por voz.'
                  }
                </div>
              </div>
              <input
                type="checkbox"
                checked={voiceModeEnabled}
                onChange={handleToggleVoiceMode}
                className="mt-1 h-5 w-5 rounded border-white/20 bg-white/10 text-bb-primary focus:ring-2 focus:ring-bb-primary"
              />
            </label>
          </div>

          {/* Link to Voice Settings */}
          {voiceModeEnabled && (
            <div className="pt-3 border-t border-white/10">
              <Button as={Link} to="/voice-settings" className="w-full" variant="secondary">
                ⚙️ Configuración Avanzada de Voz
              </Button>
              <p className="text-xs text-white/60 mt-2 text-center">
                Personaliza la velocidad, volumen, tono y voz del lector de pantalla
              </p>
            </div>
          )}
          
          {!voiceModeEnabled && (
            <Alert intent="info">
              <div className="text-sm">
                <strong>💡 ¿Sabías qué?</strong> El modo de voz te permite:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Escuchar las preguntas automáticamente</li>
                  <li>Responder usando tu voz</li>
                  <li>Recibir retroalimentación de audio</li>
                  <li>Navegar la aplicación con guías de audio</li>
                </ul>
              </div>
            </Alert>
          )}
        </CardBody>
      </Card>
    </div>
  );
}