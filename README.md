# UVM ENGLISH: THE CAMPUS QUEST

RPG universitario en 2D para estudiar inglés, completamente offline. Creas a tu protagonista, llegas a tu primer día en el campus Coyoacán, exploras 13 áreas, conversas con profesores y estudiantes y avanzas una campaña de 10 capítulos mientras practicas vocabulario, gramática, reading, listening, writing y conversación.

> Proyecto educativo **no oficial**. Se inspira en la *Evaluación parcial #3 — Estrategias de aprendizaje y habilidades digitales* (UVM, Campus Coyoacán, asignatura Inglés, aula invertida). No usa el logotipo oficial de UVM, no se conecta con Cambridge One, Gemini, Padlet, Teams, Blackboard ni Vicuna, y **no contiene nombres reales de personas**.

---

## 1. Cómo jugar

### Opción recomendada (modo offline completo)

El modo offline (Service Worker) **solo funciona en `http://localhost` o HTTPS**, no al abrir `index.html` con doble clic.

| Sistema | Qué hacer |
|---|---|
| Windows | Doble clic en `start-windows.bat` (usa Python o Node.js si están instalados) |
| macOS / Linux | `./start-mac-linux.sh` en una terminal dentro de la carpeta |
| Cualquiera con Python 3 | `python3 serve.py` |
| Cualquiera con Node.js | `node server.js` y abre `http://localhost:8080` |

Se abre el navegador en `http://localhost:8080/`. Tras la primera carga todo queda en caché: puedes desconectarte de internet y el juego sigue funcionando (también puedes "Instalar app" desde el navegador, porque es una PWA).

### Opción rápida (sin servidor)

Abrir `index.html` directamente funciona: el juego, el guardado y todas las actividades corren desde `file://`. Lo único que no funciona así es la caché del Service Worker, porque el navegador no la permite en `file://`.

Navegadores probados: Google Chrome (escritorio y viewport móvil). Funciona en navegadores modernos basados en Chromium, Firefox y Safari recientes.

### Controles

| Tecla | Acción |
|---|---|
| WASD / flechas | Moverse (Shift para correr) |
| E / Espacio / Enter | Interactuar, avanzar diálogos |
| 1–4 o A–D | Elegir respuesta |
| M · Q · I · F · P · C · T | Mapa · Misiones · Inventario · Flashcards · Perfil · Personaje · Sesión de estudio |
| Esc | Pausa / cerrar ventana |

En pantallas táctiles aparecen un joystick y un botón de acción.

---

## 2. Qué incluye

**Mundo:** campus exterior de 72×54 casillas con plaza, fuente, jardín central de jacarandas, caminos, faroles y 12 edificios con interior propio: Main Hall, English Classroom, Vocabulary Laboratory, Grammar Library, Conversation Center, Listening Room, Reading Library, Examination Arena, Student Hub, Cafeteria, Study Lounge, Professor's Office y Computer Laboratory. La iluminación sigue la hora real (día, atardecer dorado, noche con faroles y ventanas encendidas) o la que elijas en Configuración. Hay partículas: pétalos de jacaranda, agua de la fuente, polvo y luciérnagas.

**Personajes:** el creador usa sprites modulares por capas: 3 siluetas, 8 tonos de piel, 4 rostros, 5 tipos de ojos, 13 peinados, 10 prendas superiores, 6 inferiores, 11 accesorios, 5 mochilas, colores libres, 6 poses y 4 direcciones. Los 9 docentes se identifican por función (Profesor de Inglés, Profesora de Historia, Orientador Académico, Bibliotecaria…). Unos 40 estudiantes sin nombre caminan, se sientan, leen, conversan, entran y salen de edificios y reaccionan cuando te acercas.

**Actividades:**

| Actividad | Qué hace |
|---|---|
| Estación Tutor | Inspirada en la gema del documento: nivel 1–5 → unidad → palabras con traducción, definición EN/ES y ejemplos EN/ES → cuestionario → retroalimentación → tarjetas de estudio |
| Flashcards | Tarjetas volteables con repetición espaciada (SM‑2 local); listas de pendientes, difíciles y aprendidas |
| Memory Cards | Memorama inglés ↔ español con pronunciación |
| Word Hunt | Palabras escondidas en escenarios, con pistas y señuelos |
| Spelling Challenge | Dictado con pistas de letras |
| Grammar Library | 14 temas con explicación, fórmulas, ejemplos, errores comunes y ejercicios |
| Sentence Builder | Ordenar palabras para formar oraciones |
| Grammar Battle | Duelo por turnos contra criaturas ficticias, con combos, pistas y escudos |
| Writing Studio | Completar, ordenar, corregir errores, respuestas abiertas y párrafos con lista de requisitos |
| Dialogue Simulator | 8 situaciones con respuestas de distinta calidad y retroalimentación |
| Listening Challenge | 10 grabaciones con dos voces, control de velocidad y transcripción accesible |
| Reading Detective | 10 casos que se resuelven con comprensión lectora y una deducción final |
| Translation Lab | Expresiones en contexto y traducción escrita ES→EN |
| AI Compare | Inspirada en la propuesta de Vicuna: comparar dos explicaciones y detectar la incorrecta |
| Evaluaciones | Examen de práctica, Evaluación Parcial y Examen Final con calificación por sección y certificado del juego |
| Sesión de estudio | 15/25/45/60 min, objetivos, descansos opcionales y resumen con recomendaciones |

Conversar con estudiantes del campus también es práctica: te hacen preguntas y eliges la respuesta natural.

**Herramientas del ecosistema, representadas en el juego:**
- Muro de recursos (Padlet): notas locales.
- Canal del grupo (Teams): mensajes de NPC y práctica de pronunciación con modelo de voz.
- Tablero de curso (Blackboard): materiales antes, actividades durante y calificaciones al final.

Ninguna se conecta con la plataforma real.

**Progresión:** XP, niveles, rangos académicos, créditos, tienda de cosméticos, consumibles, objetos clave, 27 logros, 10 capítulos, 14 misiones secundarias, 3 objetivos diarios, metas personales configurables y una racha con un día de gracia semanal (perder un día no castiga fuerte).

**Aprendizaje adaptativo:** cada respuesta actualiza un modelo local por habilidad y por tema:
- Precisión con media móvil, ponderada por el número de intentos.
- Errores repetidos por ítem y retención.
- El tiempo de respuesta solo suma como fluidez en respuestas correctas y con peso bajo: la rapidez no cuenta como dominio.

El juego recomienda refuerzos y ajusta la dificultad sugerida.

**Perfil:** estadísticas con gráficas: minutos de estudio de 14 días, vocabulario por estado, precisión por habilidad y tiempo de juego frente a estudio efectivo. El estudio efectivo solo cuenta dentro de actividades con interacción en los últimos 90 segundos. También incluye historial de actividades y sesiones.

**Audio:** música original generada en tiempo real con Web Audio, con 6 pistas: menú, campus, biblioteca, desafío, enfoque y social. Además hay ambiente (brisa, aves, murmullo) y más de 25 efectos. Volúmenes independientes de general, música, efectos y ambiente. El audio no suena antes de tu primera interacción.

**Accesibilidad:**
- Transcripciones y traducciones alternables.
- Reducción de animaciones (respeta `prefers-reduced-motion`).
- Alto contraste y 4 tamaños de texto.
- Velocidad del texto ajustable.
- Controles visibles y navegación por teclado.

---

## 3. Contenido educativo y fidelidad documental

Los PDF proporcionados **no contienen listas de vocabulario, lecturas ni audios**. Por eso todo el contenido de idioma es **complementario y original**: 150 palabras en 15 unidades (5 niveles × 3), 14 temas de gramática con 112 ejercicios, 10 lecturas, 10 audios con transcripción, 8 diálogos, 15 conversaciones breves, 18 expresiones, 15 traducciones, 16 tareas de escritura y 8 casos de AI Compare. El juego lo marca como "contenido complementario" y nunca lo atribuye a Cambridge One ni a los PDF.

Del documento se tomaron:
- El contexto: UVM, Campus Coyoacán, Inglés, aula invertida, Evaluación parcial #3.
- Las funciones de la gema personalizada.
- El papel de cada herramienta.
- El ejemplo *Present Perfect vs Past Simple*.
- La "regla de oro" de contrastar las respuestas de IA con los materiales y el docente.

Los niveles 1–5 **no** se presentan como equivalentes a CEFR.

**Pronunciación y listening:** se usa la síntesis de voz del sistema operativo (`speechSynthesis`), que funciona sin internet con las voces instaladas en Windows, macOS, Android e iOS. El juego incluye además un campo para archivos de audio locales, que tienen prioridad sobre la síntesis. Si no hay voces en inglés instaladas, cada audio tiene transcripción. La corrección de escritura es local, por respuestas esperadas y patrones, y no hace evaluación semántica completa.

---

## 4. Agregar nuevas unidades y vocabulario

### Desde el juego (sin programar)

1. Ve a **Configuración → Contenido → Descargar plantilla**.
2. Edita el JSON con tus unidades. El formato es este:

```json
{
  "format": "uvm-campus-quest-pack",
  "name": "Unidades de mi curso",
  "units": [
    { "level": 2, "unit": 4, "title": "At the Airport", "titleEs": "En el aeropuerto",
      "words": [
        { "en": "boarding pass", "es": "pase de abordar", "pos": "noun",
          "defEn": "A document that lets you get on a plane.", "defEs": "Documento para subir al avión.",
          "exEn": "Show your boarding pass at the gate.", "exEs": "Muestra tu pase en la puerta.",
          "diff": 2, "audio": "assets/audio/words/boarding-pass.mp3" }
      ] }
  ]
}
```

Solo `en` y `es` son obligatorios. `diff` va de 1 a 3, y `audio` es opcional y debe apuntar a una ruta local. También se aceptan palabras como lista: `["en","es","pos","defEn","defEs","exEn","exEs",diff]`. Un paquete también puede traer `reading` y `listening` con el mismo formato que `data/reading.js` y `data/listening.js`.

3. Usa **Importar unidad (JSON)**. El juego valida el archivo y muestra los errores si los hay. Las unidades importadas aparecen en la Estación Tutor, las flashcards, las actividades y el Tablero de curso.

### Editando los archivos

Agrega un bloque `{ level, unit, title, titleEs, words: [...] }` en `data/vocabulary.js`. Para gramática, lecturas, audios y diálogos edita `data/grammar.js`, `data/reading.js`, `data/listening.js`, `data/dialogues.js` y `data/practice.js`. Cada archivo explica su formato en el encabezado.

**Audios locales:** copia los archivos a `assets/audio/…` y referéncialos en el campo `audio`. En listening, `audio` es una lista con un archivo por línea del guion. Después ejecuta `python3 tools/build-sw.py` para que el Service Worker también los precargue.

---

## 5. Respaldar partidas

- **Guardado automático:** cada cambio importante, cada 30 s y al cerrar la pestaña. Se guarda en `localStorage` con una copia rotativa de respaldo y un espejo en IndexedDB. Si el almacenamiento principal falla, la partida se recupera de la copia.
- **Exportar:** Pausa (Esc) → *Exportar respaldo (JSON)*, o Configuración → Datos. Se descarga `uvm-campus-quest-<nombre>-<fecha>.json`.
- **Importar:** Configuración → Datos → *Importar partida*. El archivo se valida: se revisan el formato y la versión, se reparan los campos que falten y se sanean los valores.
- Los datos viven en el navegador del dispositivo. Si borras los datos del sitio, pierdes la partida, así que exporta respaldos con regularidad. Para pasar tu progreso a otro equipo, exporta en uno e importa en el otro.

---

## 6. Arquitectura

```
uvm-english-campus-quest/
├── index.html            Pantallas y orden de carga
├── manifest.json         PWA
├── service-worker.js     Caché offline (generado por tools/build-sw.py)
├── serve.py · server.js · start-windows.bat · start-mac-linux.sh
├── assets/  fonts (Lora, DM Sans · OFL) · icons (PWA) · audio/ (para archivos opcionales)
├── css/     main · components · activities · animations · responsive
├── data/    vocabulary · grammar · reading · listening · dialogues · practice · characters
├── js/
│   ├── core/        util (helpers, bus de eventos) · storage (guardado) · audio (música/SFX/voz) · input
│   ├── systems/     content (paquetes) · progression · learning (SRS + adaptativo) · quests · achievements
│   ├── world/       avatar (sprites modulares) · tiles (arte procedural) · areas · world (motor) · npc (IA + A*)
│   ├── ui/          ui · icons · dialogue · hud · panels
│   ├── activities/  core (motor común) · vocab · grammar · comms · exam (+ sesión de estudio)
│   ├── scenes/      arranque · menú · creador de personajes
│   ├── game.js      orquestación, narrativa, conversaciones
│   └── main.js      arranque
├── docs/GDD.md      Game Design Document y análisis documental
├── tools/           build-sw.py · make_icons.py
└── tests/           e2e.js · smoke.js (Playwright)
```

Decisiones técnicas:
- **Sin dependencias.** Se usó un motor Canvas 2D propio en lugar de Phaser 3: el entorno de construcción no tenía red para descargarlo, y el motor propio pesa menos y cubre todo lo necesario (mapa por casillas, cámara, profundidad por línea base, iluminación, partículas, pathfinding).
- **Scripts clásicos con el espacio de nombres `UVM`** en vez de módulos ES, para que el juego funcione también desde `file://`. Los datos están en `.js` por la misma razón: `fetch` de JSON local no funciona en `file://`.
- **Todo el arte es procedural**, dibujado en código como pixel art. Los iconos son un set SVG propio, sin emojis. Las fuentes están incluidas en el proyecto.

## 7. Pruebas

Con Chrome y Playwright instalados:

```
python3 serve.py 8765 --no-browser &
node tests/e2e.js
```

La prueba e2e recorre estos flujos:
- Menú, creador y validación de nombre.
- Movimiento, colisiones, diálogo con el profesor, capítulos y áreas bloqueadas/desbloqueadas.
- Las 16 actividades hasta sus resultados.
- SRS, modelo adaptativo, sesión de estudio, todos los paneles y sus pestañas, y la tienda.
- Edición del personaje sin perder progreso, la página coleccionable y la conversación con NPC.
- Exportar, importar y validar partidas y paquetes de contenido.
- Recarga con Continuar, Service Worker y recarga **sin conexión**.
- Todos los interiores, iluminación nocturna, y errores de consola.

## 8. Créditos y licencias

Código, arte procedural, música procedural y contenido educativo creados para este proyecto. Tipografías Lora y DM Sans bajo SIL Open Font License 1.1 (licencias en `assets/fonts/`). UVM, Cambridge One, Gemini, Padlet, Microsoft Teams, Blackboard y Vicuna son marcas de sus respectivos titulares; aquí solo se mencionan como contexto del proyecto académico.
