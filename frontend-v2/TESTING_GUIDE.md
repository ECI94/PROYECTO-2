# 🧪 Guía de Pruebas - Funcionalidades de Voz

## ✅ Lista de Verificación Pre-Despliegue

### 1. Verificación de Instalación
```bash
# Frontend
cd frontend-v2
npm install
npm run build

# Backend
cd backend-v1
npm install
npm test
```

### 2. Verificación de Archivos Creados
```bash
# Verificar que todos los archivos existen
ls frontend-v2/src/services/apiVoice.js
ls frontend-v2/src/services/VoiceService.js
ls frontend-v2/src/services/VoiceRecognitionService.js
ls frontend-v2/src/contexts/VoiceContext.jsx
ls frontend-v2/src/components/VoiceSettings.jsx
ls frontend-v2/src/components/VoiceHistory.jsx
ls frontend-v2/src/components/AudioTutorial.jsx
ls frontend-v2/src/pages/VoiceSettingsPage.jsx
```

## 🧪 Plan de Pruebas

### A. Pruebas de Registro (US1)
1. **Registro con Dificultad Visual**
   - [ ] Ir a /register
   - [ ] Llenar email y contraseña
   - [ ] Marcar checkbox "Tengo dificultades visuales"
   - [ ] Verificar que se guarda correctamente en Firestore
   - [ ] Verificar que el campo `visualDifficulty: true` existe

2. **Completar Perfil con Dificultad Visual**
   - [ ] Ir a /complete-profile después del registro
   - [ ] Llenar displayName
   - [ ] Marcar checkbox de dificultad visual si no estaba marcado
   - [ ] Verificar guardado en Firestore

### B. Pruebas de Activación Automática (US2)
1. **Login con Usuario con Dificultad Visual**
   - [ ] Iniciar sesión con usuario que tiene `visualDifficulty: true`
   - [ ] Verificar que el modo de voz se activa automáticamente
   - [ ] Verificar indicador en navbar (debe mostrar "Voz ON")
   - [ ] Verificar mensaje de confirmación auditivo

2. **Login con Usuario Normal**
   - [ ] Iniciar sesión con usuario sin dificultad visual
   - [ ] Verificar que el modo de voz NO se activa automáticamente
   - [ ] Verificar que puede activarse manualmente desde navbar

### C. Pruebas de Text-to-Speech (US3)
1. **Lectura Automática de Preguntas**
   - [ ] Activar modo de voz
   - [ ] Unirse a un juego
   - [ ] Verificar que la pregunta se lee automáticamente al aparecer
   - [ ] Verificar que las 4 opciones se leen en secuencia
   - [ ] Verificar botón "Leer" para repetir

2. **Control de Lectura**
   - [ ] Hacer clic en botón "Detener" durante la lectura
   - [ ] Verificar que la lectura se detiene inmediatamente
   - [ ] Hacer clic en botón "Leer" nuevamente
   - [ ] Verificar que la lectura se reinicia

### D. Pruebas de Reconocimiento de Voz (US3 + US9)
1. **Respuesta por Letra**
   - [ ] Hacer clic en botón de micrófono
   - [ ] Decir "A", "B", "C" o "D"
   - [ ] Verificar reconocimiento correcto
   - [ ] Verificar selección de respuesta
   - [ ] Verificar confirmación auditiva

2. **Respuesta por Número**
   - [ ] Hacer clic en botón de micrófono
   - [ ] Decir "uno", "dos", "tres" o "cuatro"
   - [ ] Verificar reconocimiento correcto
   - [ ] Probar también con "1", "2", "3", "4"

3. **Respuesta por Posición**
   - [ ] Hacer clic en botón de micrófono
   - [ ] Decir "primera opción", "segunda", "tercera", "cuarta"
   - [ ] Verificar reconocimiento correcto

4. **Respuesta por Texto**
   - [ ] Hacer clic en botón de micrófono
   - [ ] Decir parte del texto de una opción
   - [ ] Verificar que reconoce la opción correcta

5. **Manejo de Errores**
   - [ ] Decir algo que no coincide con ninguna opción
   - [ ] Verificar mensaje de error claro
   - [ ] Verificar sugerencias de comandos
   - [ ] No hablar (timeout)
   - [ ] Verificar mensaje de timeout

### E. Pruebas de Configuración (US4)
1. **Ajustes de Velocidad**
   - [ ] Ir a /voice-settings
   - [ ] Tab "Configuración"
   - [ ] Ajustar velocidad a 0.5x
   - [ ] Probar voz → debe sonar lento
   - [ ] Ajustar a 2.0x
   - [ ] Probar voz → debe sonar rápido

2. **Ajustes de Volumen**
   - [ ] Ajustar volumen a 20%
   - [ ] Probar voz → debe sonar bajo
   - [ ] Ajustar a 100%
   - [ ] Probar voz → debe sonar fuerte

3. **Ajustes de Tono**
   - [ ] Ajustar tono a 0.5
   - [ ] Probar voz → debe sonar grave
   - [ ] Ajustar a 2.0
   - [ ] Probar voz → debe sonar agudo

4. **Selección de Voz**
   - [ ] Abrir selector de voz
   - [ ] Verificar que hay voces en español
   - [ ] Seleccionar una voz diferente
   - [ ] Probar voz → debe usar la voz seleccionada

5. **Persistencia**
   - [ ] Cambiar configuración
   - [ ] Recargar página
   - [ ] Verificar que los cambios persisten

### F. Pruebas de Historial (US5)
1. **Visualización de Historial**
   - [ ] Ir a /voice-settings
   - [ ] Tab "Historial"
   - [ ] Verificar que se muestran interacciones previas
   - [ ] Verificar timestamps correctos
   - [ ] Verificar estadísticas (total, duración promedio)

2. **Estadísticas**
   - [ ] Verificar "Total de interacciones"
   - [ ] Verificar "Duración promedio"
   - [ ] Verificar que los números son correctos

3. **Eliminación de Historial**
   - [ ] Hacer clic en "Eliminar Todo"
   - [ ] Confirmar acción
   - [ ] Verificar que el historial se elimina
   - [ ] Verificar actualización de estadísticas

### G. Pruebas de Tutorial (US6)
1. **Navegación del Tutorial**
   - [ ] Ir a /voice-settings
   - [ ] Tab "Tutorial"
   - [ ] Verificar 6 pasos
   - [ ] Hacer clic en "Siguiente"
   - [ ] Verificar que avanza al siguiente paso
   - [ ] Hacer clic en "Anterior"
   - [ ] Verificar que retrocede

2. **Reproducción de Audio**
   - [ ] Hacer clic en "Reproducir"
   - [ ] Verificar que el paso se lee en voz alta
   - [ ] Hacer clic en "Pausar"
   - [ ] Verificar que se detiene

3. **Saltar Tutorial**
   - [ ] Hacer clic en "Saltar Tutorial"
   - [ ] Verificar que sale del tutorial

### H. Pruebas de Integración WebSocket (US8)
1. **Juego Multijugador con Voz**
   - [ ] Crear juego con usuario con modo de voz
   - [ ] Unir otro jugador sin modo de voz
   - [ ] Responder pregunta por voz (jugador 1)
   - [ ] Responder pregunta por clic (jugador 2)
   - [ ] Verificar que ambas respuestas se procesan
   - [ ] Verificar que el juego continúa normalmente

2. **Sincronización en Tiempo Real**
   - [ ] Activar modo de voz durante un juego
   - [ ] Verificar que los otros jugadores no son afectados
   - [ ] Desactivar modo de voz
   - [ ] Verificar que funciona normalmente

### I. Pruebas de Navbar (US15)
1. **Toggle de Modo de Voz**
   - [ ] Verificar botón de modo de voz en navbar
   - [ ] Hacer clic para activar
   - [ ] Verificar cambio visual (color púrpura, "Voz ON")
   - [ ] Hacer clic para desactivar
   - [ ] Verificar cambio visual (gris, "Voz OFF")

2. **Indicador de Habla**
   - [ ] Activar modo de voz
   - [ ] Ir a un juego
   - [ ] Cuando esté hablando, verificar indicador pulsante
   - [ ] Cuando termine, verificar que el indicador desaparece

3. **Link a Configuración**
   - [ ] Para usuario con visualDifficulty: true
   - [ ] Verificar que aparece "⚙️ Voz" en navbar
   - [ ] Hacer clic
   - [ ] Verificar que va a /voice-settings

4. **Versión Móvil**
   - [ ] Abrir en dispositivo móvil o responsive mode
   - [ ] Abrir menú hamburguesa
   - [ ] Verificar toggle de modo de voz en menú
   - [ ] Verificar que funciona correctamente

## 🔧 Pruebas Técnicas

### 1. Compatibilidad de Navegadores
```javascript
// Verificar Web Speech API
console.log('speechSynthesis:', 'speechSynthesis' in window);
console.log('SpeechRecognition:', 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

// Verificar voces disponibles
const voices = speechSynthesis.getVoices();
console.log('Voces disponibles:', voices.length);
console.log('Voces en español:', voices.filter(v => v.lang.startsWith('es')).length);
```

### 2. Verificación de APIs Backend
```bash
# Verificar endpoints de voz
curl -X GET http://localhost:5000/api/assemblyai/status
curl -X GET http://localhost:5000/api/admin/accessibility-settings \
  -H "Authorization: Bearer <token>"
```

### 3. Verificación de localStorage
```javascript
// En consola del navegador
console.log('Voice Settings:', localStorage.getItem('voiceSettings'));
console.log('Voice Recognition Settings:', localStorage.getItem('voiceRecognitionSettings'));
```

### 4. Verificación de Firestore
```javascript
// En consola de Firebase
// Verificar que los usuarios tienen el campo visualDifficulty
// Verificar que hay documentos en la colección voiceInteractions
```

## 📊 Métricas de Éxito

### Criterios de Aceptación Mínimos:
- [ ] 100% de funcionalidades implementadas (9/9 US)
- [ ] Registro con checkbox funciona
- [ ] Activación automática funciona
- [ ] Lectura de preguntas funciona
- [ ] Reconocimiento de voz funciona (al menos letras A-D)
- [ ] Configuración persiste
- [ ] Historial se guarda correctamente
- [ ] Tutorial es navegable
- [ ] Navbar muestra estado correcto
- [ ] No hay errores en consola

### Criterios de Excelencia:
- [ ] Reconocimiento de voz >85% de precisión
- [ ] Todas las formas de respuesta funcionan (letras, números, posiciones, texto)
- [ ] Fallback a AssemblyAI funciona
- [ ] UI/UX es intuitiva y accesible
- [ ] Rendimiento óptimo (sin lag)
- [ ] Funciona en móviles

## 🐛 Checklist de Bugs Comunes

- [ ] Web Speech API no disponible → Verificar fallback
- [ ] Permisos de micrófono denegados → Mensaje claro al usuario
- [ ] Voces no cargan → Esperar evento onvoiceschanged
- [ ] Reconocimiento no funciona en Firefox → Usar prefijo webkit
- [ ] Audio no se escucha → Verificar volumen del sistema
- [ ] Configuración no persiste → Verificar localStorage
- [ ] Indicador de habla no aparece → Verificar eventos de VoiceService

## ✅ Checklist Final

### Antes de Commit:
- [ ] Todos los archivos nuevos agregados a git
- [ ] Sin errores de linter
- [ ] Sin console.logs innecesarios
- [ ] Sin TODOs pendientes
- [ ] Documentación actualizada

### Antes de Deploy:
- [ ] Build de frontend exitoso
- [ ] Tests de backend pasando
- [ ] Variables de entorno configuradas
- [ ] Firebase configurado correctamente
- [ ] CORS configurado para dominio de producción

### Después de Deploy:
- [ ] Verificar que el sitio carga
- [ ] Verificar registro de nuevo usuario
- [ ] Verificar modo de voz funciona en producción
- [ ] Verificar APIs del backend responden
- [ ] Verificar que no hay errores en consola
- [ ] Verificar en dispositivos móviles

## 📝 Reporte de Bugs

Si encuentras bugs, documentarlos así:

```
### Bug: [Descripción corta]

**Severidad**: Alta/Media/Baja
**Navegador**: Chrome/Firefox/Safari
**Pasos para reproducir**:
1. 
2. 
3. 

**Comportamiento esperado**:

**Comportamiento actual**:

**Screenshots**:

**Logs de consola**:
```

## 🎉 Checklist de Lanzamiento

- [ ] Todas las pruebas pasadas
- [ ] Documentación completa
- [ ] Build exitoso
- [ ] Deploy en staging probado
- [ ] Revisión de código completada
- [ ] Aprobación del equipo
- [ ] Deploy en producción
- [ ] Monitoreo activo las primeras 24h
- [ ] Comunicación a usuarios
- [ ] Documentación de usuario publicada

---

**Última actualización**: 2025-10-12
**Estado**: ✅ LISTO PARA PRUEBAS
