import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useVoice } from '../contexts/VoiceContext'

function MenuIcon({ open }) {
  return (
    <div className="relative w-6 h-6">
      <span className={`block h-0.5 w-6 bg-white transition-transform ${open ? 'rotate-45 translate-y-2' : ''}`}></span>
      <span className={`block h-0.5 w-6 bg-white my-1 transition-opacity ${open ? 'opacity-0' : 'opacity-100'}`}></span>
      <span className={`block h-0.5 w-6 bg-white transition-transform ${open ? '-rotate-45 -translate-y-2' : ''}`}></span>
    </div>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const isHome = location.pathname === '/'
  const { user } = useAuth()
  const { voiceModeEnabled, toggleVoiceMode, hasVisualDifficulty, isSpeaking } = useVoice()

  return (
    <header className="bg-transparent backdrop-blur-md border-white/10 border-b w-full py-2">
      <div className="flex justify-between items-center mx-auto px-4 py-3 container">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <div className="flex justify-center items-center bg-gradient-to-br from-bb-primary to-bb-accent rounded-md w-10 h-10 font-bold text-xl">⚡</div>
          <span className="font-bold text-lg">BrainBlitz</span>
        </Link>

        <nav className="hidden md:flex items-center gap-4">
          {!isHome && <Link to="/" className="text-sm hover:underline">Inicio</Link>}
          <Link to="/dashboard" className="text-sm hover:underline">Panel</Link>
          {!isHome && <Link to="/ranking" className="text-sm hover:underline">Ranking</Link>}
          {user && hasVisualDifficulty && (
            <Link to="/voice-settings" className="text-sm hover:underline flex items-center gap-1">
              ⚙️ Voz
            </Link>
          )}
          {user ? (
            <Link to="/profile" className="bg-bb-primary px-3 py-2 rounded-md text-sm">Perfil</Link>
          ) : (
            <Link to="/login" className="bg-bb-primary px-3 py-2 rounded-md text-sm">Iniciar</Link>
          )}
        </nav>

        <button
          aria-label="Abrir menú"
          aria-expanded={open}
          className="md:hidden p-3 rounded-md"
          onClick={() => setOpen((v) => !v)}
        >
          <MenuIcon open={open} />
        </button>
      </div>

      {/* Mobile drawer */}
      <div className={`md:hidden bg-bb-bg-primary/95 border-t border-white/5 transition-[max-height] duration-300 overflow-hidden ${open ? 'max-h-80' : 'max-h-0'}`}>
        <div className="flex flex-col gap-2 px-4 py-4">
          {user && (
            <button
              onClick={() => { toggleVoiceMode(); setOpen(false); }}
              className={`flex items-center justify-center gap-2 px-3 py-3 rounded-md text-base font-medium transition ${
                voiceModeEnabled
                  ? 'bg-purple-500/20 border border-purple-400/40 text-purple-200'
                  : 'bg-white/5 border border-white/20 text-white/60'
              }`}
            >
              {voiceModeEnabled ? '🎤' : '🎙️'}
              <span>{voiceModeEnabled ? 'Modo de Voz: ON' : 'Modo de Voz: OFF'}</span>
            </button>
          )}
          {!isHome && <Link to="/" className="block px-3 py-3 rounded-md text-base" onClick={() => setOpen(false)}>Inicio</Link>}
          <Link to="/dashboard" className="block px-3 py-3 rounded-md text-base" onClick={() => setOpen(false)}>Panel</Link>
          {!isHome && <Link to="/ranking" className="block px-3 py-3 rounded-md text-base" onClick={() => setOpen(false)}>Ranking</Link>}
          {user && hasVisualDifficulty && (
            <Link to="/voice-settings" className="block px-3 py-3 rounded-md text-base" onClick={() => setOpen(false)}>⚙️ Configuración de Voz</Link>
          )}
          {user ? (
            <Link to="/profile" className="block bg-bb-primary px-3 py-3 rounded-md text-white text-base" onClick={() => setOpen(false)}>Perfil</Link>
          ) : (
            <Link to="/login" className="block bg-bb-primary px-3 py-3 rounded-md text-white text-base" onClick={() => setOpen(false)}>Iniciar</Link>
          )}
        </div>
      </div>
    </header>
  )
}
