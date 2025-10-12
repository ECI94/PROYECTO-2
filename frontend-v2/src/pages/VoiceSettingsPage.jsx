import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import VoiceSettings from '../components/VoiceSettings';
import VoiceHistory from '../components/VoiceHistory';
import AudioTutorial from '../components/AudioTutorial';
import { Card, CardBody } from '../components/ui/Card';

export default function VoiceSettingsPage() {
  const [activeTab, setActiveTab] = useState('settings');
  const navigate = useNavigate();

  const tabs = [
    { id: 'settings', label: '⚙️ Configuración', component: VoiceSettings },
    { id: 'history', label: '📊 Historial', component: VoiceHistory },
    { id: 'tutorial', label: '🎧 Tutorial', component: AudioTutorial },
  ];

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || VoiceSettings;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="text-sm text-white/70 hover:text-white flex items-center gap-2 mb-4"
          >
            ← Volver
          </button>
          <h1 className="text-3xl font-bold">🎤 Modo de Voz y Accesibilidad</h1>
          <p className="text-white/70 mt-2">
            Configura tu experiencia de accesibilidad y revisa tu historial de uso
          </p>
        </div>

        {/* Tabs */}
        <Card className="mb-6">
          <CardBody className="p-0">
            <div className="flex border-b border-white/10">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 px-6 py-4 font-medium transition ${
                    activeTab === tab.id
                      ? 'border-b-2 border-bb-primary text-white bg-white/5'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Content */}
        <ActiveComponent
          onComplete={() => {
            if (activeTab === 'tutorial') {
              setActiveTab('settings');
            }
          }}
        />
      </div>
    </Layout>
  );
}
