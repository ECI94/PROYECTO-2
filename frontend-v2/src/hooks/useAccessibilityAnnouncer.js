/**
 * Hook for accessibility announcements
 * Provides automatic voice guidance for users with visual difficulties
 */

import { useEffect, useRef } from 'react';
import { useVoice } from '../contexts/VoiceContext';
import { useLocation } from 'react-router-dom';

export function useAccessibilityAnnouncer() {
  const { voiceModeEnabled, hasVisualDifficulty, speak, speakMessage } = useVoice();
  const location = useLocation();
  const announcedPage = useRef(null);

  // Announce page changes
  useEffect(() => {
    if (voiceModeEnabled && hasVisualDifficulty && location.pathname !== announcedPage.current) {
      announcedPage.current = location.pathname;
      announcePageContent();
    }
  }, [location.pathname, voiceModeEnabled, hasVisualDifficulty]);

  const announcePageContent = async () => {
    const announcements = getPageAnnouncement(location.pathname);
    
    for (const announcement of announcements) {
      await speak(announcement);
      // Small pause between announcements
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  /**
   * Announce element focus
   */
  const announceElement = async (description, type = 'elemento') => {
    if (!voiceModeEnabled || !hasVisualDifficulty) return;
    await speakMessage(`${type}: ${description}`, true);
  };

  /**
   * Announce button
   */
  const announceButton = async (label, position = '') => {
    if (!voiceModeEnabled || !hasVisualDifficulty) return;
    const announcement = position 
      ? `Botón ${label}, ubicado ${position}` 
      : `Botón ${label}`;
    await speakMessage(announcement);
  };

  /**
   * Announce input field
   */
  const announceInput = async (label, type = 'texto', value = '') => {
    if (!voiceModeEnabled || !hasVisualDifficulty) return;
    const announcement = value 
      ? `Campo ${label}, tipo ${type}, valor actual: ${value}` 
      : `Campo ${label}, tipo ${type}`;
    await speakMessage(announcement);
  };

  /**
   * Announce form validation error
   */
  const announceError = async (error) => {
    if (!voiceModeEnabled || !hasVisualDifficulty) return;
    await speakMessage(`Error: ${error}`, true);
  };

  /**
   * Announce success message
   */
  const announceSuccess = async (message) => {
    if (!voiceModeEnabled || !hasVisualDifficulty) return;
    await speakMessage(`Éxito: ${message}`, true);
  };

  /**
   * Announce navigation action
   */
  const announceNavigation = async (destination) => {
    if (!voiceModeEnabled || !hasVisualDifficulty) return;
    await speakMessage(`Navegando a ${destination}`);
  };

  /**
   * Announce list of options
   */
  const announceOptions = async (options, context = 'opciones disponibles') => {
    if (!voiceModeEnabled || !hasVisualDifficulty) return;
    const optionsList = options.map((opt, idx) => `${idx + 1}: ${opt}`).join('. ');
    await speak(`${context}. ${optionsList}`);
  };

  return {
    announceElement,
    announceButton,
    announceInput,
    announceError,
    announceSuccess,
    announceNavigation,
    announceOptions,
    announcePageContent,
  };
}

/**
 * Get page-specific announcements
 */
function getPageAnnouncement(pathname) {
  const announcements = {
    '/': [
      'Página de inicio de BrainBlitz',
      'Aquí puedes ver información sobre el juego de preguntas y respuestas',
      'Encontrarás botones para iniciar sesión o registrarte en la parte superior',
    ],
    '/login': [
      'Página de inicio de sesión',
      'Ingresa tu correo electrónico y contraseña para acceder',
      'El formulario contiene dos campos: correo electrónico y contraseña, seguidos del botón iniciar sesión',
    ],
    '/register': [
      'Página de registro',
      'Completa el formulario para crear tu cuenta',
      'El formulario incluye campos para correo, contraseña, confirmación de contraseña, y una casilla para indicar si tienes dificultad visual',
    ],
    '/dashboard': [
      'Tablero principal',
      'Aquí puedes ver tu perfil, estadísticas, y unirte a juegos',
      'En la parte superior encontrarás tu información de usuario',
      'Los botones principales son: crear juego, unirse a juego, y ver ranking',
    ],
    '/profile': [
      'Página de perfil',
      'Aquí puedes ver y editar tu información personal',
      'Encontrarás tu avatar, nombre de usuario, correo, y estadísticas de juego',
      'Puedes actualizar tu avatar y configurar la accesibilidad',
    ],
    '/voice-settings': [
      'Configuración de voz',
      'Aquí puedes personalizar la experiencia de audio',
      'Puedes ajustar la velocidad de lectura, el volumen, el tono, y elegir la voz que prefieres',
      'También puedes activar o desactivar la lectura automática de preguntas',
    ],
    '/ai-questions': [
      'Generador de preguntas con inteligencia artificial',
      'Aquí puedes crear preguntas personalizadas para tus juegos',
      'Primero, selecciona una categoría o tema',
      'Luego, ingresa el tema específico sobre el que quieres generar preguntas',
      'Finalmente, presiona el botón generar para crear las preguntas',
    ],
    '/lobby': [
      'Sala de espera del juego',
      'Esperando a que otros jugadores se unan',
      'Puedes ver la lista de jugadores conectados',
      'El juego comenzará cuando el creador presione iniciar',
    ],
  };

  return announcements[pathname] || [
    'Nueva página cargada',
    'Usa los controles de navegación para moverte por la aplicación',
  ];
}
