import React, { useState } from 'react';
import { auth, db } from '../services/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Alert from '../components/ui/Alert';
import { useAccessibilityAnnouncer } from '../hooks/useAccessibilityAnnouncer';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visualDifficulty, setVisualDifficulty] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { announceError, announceSuccess } = useAccessibilityAnnouncer();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Save visualDifficulty preference to Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: userCredential.user.email,
        visualDifficulty,
        createdAt: new Date().toISOString(),
        stats: { gamesPlayed: 0, wins: 0, correctAnswers: 0 }
      }, { merge: true });
      
      const message = visualDifficulty 
        ? 'Cuenta creada exitosamente. El modo de voz se activará automáticamente para ayudarte con la accesibilidad. Redirigiendo para completar tu perfil'
        : 'Cuenta creada exitosamente. Redirigiendo para completar tu perfil';
      await announceSuccess(message);
      
      navigate('/complete-profile');
    } catch (err) {
      setError(err.message);
      await announceError('Error al crear la cuenta: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container min-h-screen px-4 py-10 grid place-items-center">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl p-6">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold">⚡ BrainBlitz</h1>
          <h2 className="mt-2 text-xl font-bold">¡Únete a la diversión!</h2>
          <p className="text-white/70">Crea tu cuenta y comienza a jugar</p>
        </div>

        <form onSubmit={handleRegister} className="grid gap-4">
          <div>
            <label className="block mb-1 text-sm text-white/80" htmlFor="email">Correo electrónico</label>
            <Input id="email" type="email" placeholder="tú@correo.com" value={email} onChange={e => setEmail(e.target.value)} required disabled={loading} />
          </div>
          <div>
            <label className="block mb-1 text-sm text-white/80" htmlFor="password">Contraseña</label>
            <Input id="password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required disabled={loading} />
          </div>

          <div className="flex items-start gap-3 p-4 rounded-lg bg-white/5 border border-white/10">
            <input 
              id="visualDifficulty" 
              type="checkbox" 
              checked={visualDifficulty}
              onChange={e => setVisualDifficulty(e.target.checked)}
              disabled={loading}
              className="mt-1 h-4 w-4 rounded border-white/20 bg-white/10 text-bb-primary focus:ring-2 focus:ring-bb-primary focus:ring-offset-0"
            />
            <label htmlFor="visualDifficulty" className="flex-1 text-sm">
              <div className="font-semibold text-white">🎤 Tengo dificultades visuales</div>
              <div className="text-white/70 mt-1">Activar el modo de voz para accesibilidad (permite responder preguntas por voz y escuchar las preguntas)</div>
            </label>
          </div>

          {error && <Alert intent="error">{error}</Alert>}

          <Button type="submit" size="lg" disabled={loading}>
            {loading ? 'Creando cuenta…' : 'Crear cuenta'}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm">
          <p>
            ¿Ya tienes cuenta? <Link className="underline" to="/login">Inicia sesión aquí</Link>
          </p>
        </div>
      </div>
    </div>
  );
}