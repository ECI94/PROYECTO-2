# Guía de Asistencia por Voz para Usuarios con Discapacidad Visual

## 🎯 Descripción General

BrainBlitz ahora incluye un sistema completo de asistencia por voz diseñado específicamente para usuarios con discapacidad visual. El sistema proporciona una experiencia 100% guiada por audio, similar a TalkBack (Android) o VoiceOver (iOS), permitiendo navegar y usar la aplicación completamente sin necesidad de ver la pantalla.

## ✨ Características Principales

### 1. **Activación Automática**
- Al registrarte marcando la opción "Tengo dificultades visuales", el modo de voz se activa automáticamente
- El sistema te saluda y te guía desde el primer momento
- No necesitas configurar nada manualmente

### 2. **Anuncios de Navegación Automáticos**
Cada vez que cambias de página, el sistema anuncia:
- Dónde estás ubicado
- Qué funcionalidades están disponibles
- Ubicación de botones y controles principales

**Páginas con guías automáticas:**
- Inicio de sesión
- Registro
- Tablero principal (Dashboard)
- Perfil
- Configuración de voz
- Generador de preguntas con IA
- Sala de espera del juego
- Juego en progreso

### 3. **Asistencia en Formularios**
Cuando interactúas con formularios, el sistema:
- Anuncia cada campo cuando lo enfocas
- Te indica qué tipo de información debes ingresar
- Confirma cuando completas acciones exitosamente
- Te alerta de errores de manera clara

### 4. **Guía Paso a Paso para Crear Preguntas**
El generador de preguntas con IA incluye una guía completa:
1. **Paso 1:** "Selecciona un tema de la lista. Usa las flechas para navegar"
2. **Paso 2:** Te anuncia el tema seleccionado
3. **Paso 3:** "Generando preguntas... por favor espera"
4. **Paso 4:** "¡Preguntas generadas exitosamente! Se crearon X preguntas"

### 5. **Lectura Automática de Preguntas**
Durante el juego:
- Las preguntas se leen automáticamente cuando aparecen
- Se anuncian todas las opciones de respuesta (A, B, C, D)
- Puedes responder por voz diciendo:
  - La letra: "A", "B", "C", "D"
  - El número: "Uno", "Dos", "Tres", "Cuatro"
  - La posición: "Primera", "Segunda", "Tercera", "Cuarta"
  - Parte del texto de la respuesta

### 6. **Retroalimentación Inmediata**
El sistema anuncia:
- ✅ Respuestas correctas: "¡Respuesta correcta! Bien hecho"
- ❌ Respuestas incorrectas: "Respuesta incorrecta. La correcta era..."
- 📝 Explicaciones de las respuestas
- 🏆 Cambios en tu posición en el ranking

## 🎮 Cómo Usar el Sistema

### Primera Vez

1. **Registro:**
   - Entra a la página de registro
   - Marca la casilla "Tengo dificultades visuales"
   - Completa el formulario
   - El sistema te confirmará por voz cada paso

2. **Inicio de Sesión:**
   - El sistema anuncia la página: "Página de inicio de sesión"
   - Te guía sobre los campos a completar
   - Confirma cuando inicias sesión exitosamente

3. **Tablero Principal:**
   - Escucharás: "Estás en el panel de control"
   - Te indica las opciones disponibles
   - Te guía sobre cómo crear o unirte a juegos

### Crear un Juego

1. **Generar Preguntas:**
   - Presiona el botón "Generar preguntas"
   - Escucha las instrucciones paso a paso
   - Selecciona el tema y dificultad
   - El sistema anuncia cuando las preguntas están listas

2. **Crear Partida:**
   - Presiona "Crear partida"
   - El sistema te confirma la creación
   - Automáticamente entras a la sala de espera

3. **Jugar:**
   - Las preguntas se leen automáticamente
   - Usa el botón de micrófono para responder por voz
   - Escucha la retroalimentación después de cada pregunta
   - Al final, se anuncia tu posición final

## ⚙️ Configuración de Voz

Puedes personalizar la experiencia de audio desde tu perfil:

### Ajustes Disponibles:
- **Velocidad de lectura:** De 0.5x (muy lento) a 2.0x (muy rápido)
- **Volumen:** De 0% a 100%
- **Tono de voz:** Grave (0.5) a Agudo (2.0)
- **Selección de voz:** Diferentes voces en español
- **Lectura automática:** Activar/desactivar lectura automática de preguntas

### Cómo Acceder:
1. Ve a tu perfil
2. Busca la sección "Configuración de Accesibilidad"
3. Activa/desactiva el modo de voz
4. Presiona "Configuración Avanzada de Voz" para ajustes detallados

## 🎯 Comandos de Voz Soportados

### Durante las Preguntas:
- **Responder:** "A", "B", "C", "D"
- **Por número:** "Uno", "Dos", "Tres", "Cuatro"
- **Por posición:** "Primera", "Segunda", "Tercera", "Cuarta opción"
- **Por contenido:** Di parte del texto de la respuesta

### Controles de Audio:
- **Botón "Leer":** Repite la pregunta actual
- **Botón "Detener":** Detiene la lectura actual
- **Botón "Responder":** Activa el reconocimiento de voz

## 🔧 Tecnología Utilizada

### Web Speech API
- Síntesis de voz nativa del navegador
- Funciona sin conexión a internet
- Múltiples voces en español disponibles

### Fallback a AssemblyAI
- Si Web Speech API no está disponible
- Requiere conexión a internet
- Voces de alta calidad

### Compatibilidad:
- ✅ Chrome/Edge (Recomendado)
- ✅ Safari
- ✅ Firefox (limitado)
- ✅ Dispositivos móviles

## 💡 Consejos y Buenas Prácticas

1. **Primera Configuración:**
   - Prueba diferentes voces y velocidades
   - Usa el botón "Probar Voz" para encontrar tu preferencia
   - Ajusta el volumen según el ambiente

2. **Durante el Juego:**
   - Habla claro y sin prisa cuando respondas por voz
   - Si no reconoce tu respuesta, intenta con la letra o número
   - Puedes repetir la pregunta presionando "Leer"

3. **Navegación:**
   - Usa Tab para moverte entre elementos
   - Enter para activar botones
   - Las teclas de flecha en listas desplegables

4. **Problemas Comunes:**
   - Si no escuchas nada, verifica que el modo de voz esté activado
   - Asegúrate de que el volumen del sistema no esté en silencio
   - Prueba diferentes navegadores si tienes problemas

## 🆘 Solución de Problemas

### No escucho nada:
1. Verifica que el modo de voz esté activado en tu perfil
2. Revisa la configuración "Lectura automática de preguntas"
3. Asegúrate de que tu navegador soporte Web Speech API
4. Verifica el volumen del sistema y del navegador

### El reconocimiento de voz no funciona:
1. Permite el acceso al micrófono cuando el navegador lo solicite
2. Verifica que el micrófono esté funcionando
3. Habla más cerca del micrófono
4. Intenta en un ambiente más silencioso

### La voz es muy rápida/lenta:
1. Ve a tu perfil → Configuración de voz
2. Ajusta el slider de "Velocidad"
3. Prueba con el botón "Probar Voz"

## 📱 Contacto y Soporte

Si tienes problemas o sugerencias sobre la funcionalidad de accesibilidad, por favor:
- Revisa los logs de la consola del navegador (F12)
- Reporta el problema con detalles específicos
- Indica tu navegador y sistema operativo

## 🎉 ¡Disfruta de BrainBlitz!

Este sistema está diseñado para que todos puedan disfrutar de nuestro juego de preguntas y respuestas. Tu retroalimentación nos ayuda a mejorar continuamente la experiencia de accesibilidad.

¡Diviértete jugando y aprendiendo! 🧠⚡
