import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { voiceInteractions } from '../services/apiVoice';
import { Card, CardBody, CardHeader } from './ui/Card';
import Button from './ui/Button';
import Alert from './ui/Alert';
import Spinner from './ui/Spinner';

export default function VoiceHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      loadHistory();
      loadStats();
    }
  }, [user]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await voiceInteractions.getHistory(user.uid);
      setHistory(data);
      setError(null);
    } catch (err) {
      console.error('Error loading voice history:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await voiceInteractions.getStats(user.uid);
      setStats(data);
    } catch (err) {
      console.error('Error loading voice stats:', err);
    }
  };

  const handleDeleteHistory = async () => {
    if (!confirm('¿Estás seguro de que quieres eliminar todo tu historial de voz?')) {
      return;
    }

    try {
      setDeleting(true);
      await voiceInteractions.deleteHistory(user.uid);
      setHistory([]);
      await loadStats();
      alert('Historial eliminado exitosamente');
    } catch (err) {
      console.error('Error deleting history:', err);
      alert('Error al eliminar el historial: ' + err.message);
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Fecha desconocida';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getActionLabel = (action) => {
    const labels = {
      question_read: '📖 Pregunta leída',
      voice_answer: '🎤 Respuesta por voz',
      voice_answer_assemblyai: '🎙️ Respuesta (AssemblyAI)',
      voice_mode_toggle: '🔄 Cambio de modo',
    };
    return labels[action] || action;
  };

  if (loading) {
    return (
      <Card>
        <CardBody className="flex items-center justify-center py-8">
          <Spinner />
          <p className="ml-3">Cargando historial...</p>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold">📊 Historial de Voz</h3>
            <p className="text-sm text-white/70 mt-1">
              Todas tus interacciones con el modo de voz
            </p>
          </div>
          {history.length > 0 && (
            <Button
              onClick={handleDeleteHistory}
              disabled={deleting}
              intent="danger"
              size="sm"
            >
              {deleting ? 'Eliminando...' : '🗑️ Eliminar Todo'}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardBody className="space-y-6">
        {error && (
          <Alert intent="error">
            Error al cargar el historial: {error}
          </Alert>
        )}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="text-2xl font-bold text-bb-primary">{stats.total || 0}</div>
              <div className="text-sm text-white/70">Total de interacciones</div>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="text-2xl font-bold text-bb-accent">
                {stats.averageDuration ? `${(stats.averageDuration / 1000).toFixed(1)}s` : 'N/A'}
              </div>
              <div className="text-sm text-white/70">Duración promedio</div>
            </div>
          </div>
        )}

        {/* History list */}
        {history.length === 0 ? (
          <Alert intent="info">
            No hay interacciones de voz registradas todavía. Usa el modo de voz durante los juegos para ver tu historial aquí.
          </Alert>
        ) : (
          <div className="space-y-3">
            <h4 className="font-semibold text-white/90">Interacciones recientes</h4>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {history.map((item, index) => (
                <div
                  key={item.id || index}
                  className="p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">{getActionLabel(item.action)}</span>
                        {item.confidence && (
                          <span className="px-2 py-0.5 rounded text-xs bg-green-500/20 text-green-300">
                            {Math.round(item.confidence * 100)}% confianza
                          </span>
                        )}
                      </div>
                      {item.voiceText && (
                        <div className="text-sm text-white/70 mb-1">
                          💬 "{item.voiceText}"
                        </div>
                      )}
                      {item.metadata?.matchedOption && (
                        <div className="text-sm text-white/60">
                          ✓ Opción reconocida: {item.metadata.matchedOption}
                        </div>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs text-white/50">
                        {formatDate(item.timestamp)}
                      </div>
                      {item.duration && (
                        <div className="text-xs text-white/40 mt-1">
                          {(item.duration / 1000).toFixed(1)}s
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Information */}
        <Alert intent="info">
          <div className="text-sm">
            <strong>🔒 Privacidad:</strong> Tu historial de voz se almacena de forma segura y solo tú puedes verlo. 
            Puedes eliminar todos tus datos en cualquier momento.
          </div>
        </Alert>
      </CardBody>
    </Card>
  );
}
