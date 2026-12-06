# UVM ENGLISH: THE CAMPUS QUEST — Game Design Document

## 1. Análisis documental (Fase 1)

Fuentes analizadas:

1. *Evaluación parcial #3 — Estrategias de aprendizaje y habilidades digitales* (documento escrito, 6 páginas).
2. *Ecosistema Digital de Aprendizaje: Integración Tecnológica* (presentación, 10 diapositivas).

| Elemento | Lo que dicen los documentos | Cómo se usa en el juego |
|---|---|---|
| Institución / campus | UVM, campus Coyoacán | Ambientación: "UVM Campus Coyoacán" (los PDF escriben "Coayacan"; se usa la grafía correcta) |
| Asignatura | Inglés | Asignatura principal de la aventura |
| Metodología | Aula invertida: estudio previo a ritmo propio, clase para práctica y conversación | Ciclo del juego: *Prepara → Practica → Aplica*; el campus es "antes y después de clase" |
| Cambridge One | Eje central del contenido; vocabulario por unidades | Estructura Nivel → Unidad. **No** se incluye contenido de Cambridge One (no está en los PDF) |
| Gema de Gemini | Nivel 1–5, unidad, palabras con traducción, definición EN/ES, ejemplos EN/ES, cuestionario, retroalimentación, tarjetas de estudio | *Estación Tutor* / Vocabulary Explorer con exactamente esas funciones, offline |
| Juego web | Refuerzo dinámico antes y después de clase | El propio videojuego |
| Padlet | Repositorio colaborativo de recursos | *Muro de recursos* local en el Computer Lab |
| Microsoft Teams | Comunicación, audios/videos para feedback de pronunciación | *Canal del grupo* con mensajes de compañeros NPC y práctica de pronunciación con voz del sistema |
| Blackboard | Materiales antes de la unidad, actividades durante, calificaciones al final | *Tablero de curso*: misiones como tareas y libreta de calificaciones |
| Vicuna | Comparar dos respuestas de IA; regla de oro: contrastar con Cambridge One y el docente | Actividad *AI Compare*: comparar dos explicaciones, detectar la incorrecta |
| Ejemplo gramatical explícito | Present Perfect vs Past Simple (diapositiva de Vicuna) | Primer caso de AI Compare y tema del Grammar Library |

**Lo que no se inventa:** los PDF no contienen listas de vocabulario, unidades concretas, lecturas ni audios. Todo el contenido de idioma del juego está marcado como **contenido complementario original** (`source: "complementary"`). La arquitectura permite importar unidades reales después (ver README).

**Privacidad:** los documentos contienen nombres de integrantes y del docente. Ninguno se usa. Todos los NPC se nombran por función ("Profesor de Inglés", "Estudiante de intercambio"...). Una prueba automática busca esos nombres en todo el proyecto.

## 2. Concepto

RPG universitario de exploración en vista superior 2D. El jugador crea su personaje, vive su primer día en el campus y avanza por una campaña de diez capítulos que desbloquea edificios; cada edificio contiene mecánicas educativas distintas. La meta jugable es aprobar el Examen Final; la meta real es estudiar inglés a diario.

Pilares: (1) aprendizaje real y medible, (2) mundo vivo con identidad *dark academia* UVM (rojo, negro, grises, blanco), (3) constancia sin castigo.

## 3. Narrativa

| Cap. | Misión principal | Desbloquea |
|---|---|---|
| 1 | Primer día: encontrar al Profesor de Inglés en la plaza | English Classroom |
| 2 | Elegir nivel y estudiar una unidad en la Estación Tutor | Vocabulary Lab |
| 3 | Superar Memory Cards o Word Hunt | Grammar Library, Cafeteria |
| 4 | Lección de gramática + Grammar Battle | Conversation Center, Student Hub |
| 5 | Hablar con 3 estudiantes y completar un Dialogue Simulator | Listening Room |
| 6 | Listening Challenge | Reading Library |
| 7 | Resolver un caso de Reading Detective | Computer Lab, Study Lounge |
| 8 | Completar una sesión de estudio | Professor's Office |
| 9 | Evaluación parcial (Examination Arena) | Final Examination |
| 10 | Examen Final → Festival de Inglés del campus (epílogo) | Modo libre completo |

Hay un "modo libre" en Configuración que abre todas las áreas desde el principio para quien solo quiere estudiar.

## 4. Personajes

- **Protagonista:** nombre libre, avatar modular de capas (presentación, piel, rostro, ojos, cabello y color, prendas superiores e inferiores, colores, calzado, accesorios, mochila).
- **Docentes (función, sin nombre propio):** Profesor de Inglés (NPC principal), Profesor de Matemáticas, Profesora de Historia, Profesor de Ciencias, Profesora de Literatura, Profesor de Tecnología, Profesor de Informática, Orientador Académico, Bibliotecaria.
- **Estudiantes:** Estudiante, Compañero de clase, Alumna de inglés, Estudiante de intercambio, Compañero de equipo, Estudiante de biblioteca, etc. Apariencia generada de forma determinista.

## 5. Mundo

Campus exterior (plaza con fuente, jardines con jacarandas, caminos, bancas, faroles) con 12 edificios y un interior temático por edificio. Iluminación según la hora real del dispositivo (mañana, tarde, atardecer, noche), partículas (pétalos de jacaranda, agua, polvo, luciérnagas), NPC con rutinas: caminar, sentarse, leer, conversar, entrar y salir de edificios y reaccionar al jugador.

## 6. Sistemas educativos

Vocabulary Explorer (gema), Flashcards con repetición espaciada (SM‑2 simplificado), Grammar Library (14 temas), Reading Detective, Listening Challenge, Writing Studio, Sentence Builder, Grammar Battle, Dialogue Simulator, Memory Cards, Word Hunt, Spelling Challenge, Translation Lab, AI Compare, Evaluación parcial y Examen Final.

Algoritmo adaptativo local: dominio por habilidad y por tema mediante precisión con media móvil exponencial, ponderada por cantidad de intentos; el tiempo solo suma como fluidez en respuestas correctas y con peso bajo (rapidez ≠ dominio); errores repetidos del mismo ítem generan refuerzo.

## 7. Progresión

XP → nivel de personaje y rango académico; Créditos (moneda) → tienda de cosméticos; insignias y logros; misiones principales, secundarias y tres objetivos diarios; metas personales configurables; racha con un día de gracia semanal (sin castigos duros).

## 8. Arquitectura técnica

- HTML5 + CSS3 + JavaScript sin dependencias. **No se usa Phaser:** el entorno de construcción no tenía red para descargarlo y un motor Canvas 2D propio cubre lo necesario con menos peso.
- Scripts clásicos con espacio de nombres global `UVM` para que el juego funcione también desde `file://` (el Service Worker solo en `localhost`/HTTPS).
- Datos educativos en `data/*.js` (funciona sin servidor) + paquetes JSON importables guardados localmente.
- Guardado: localStorage (principal) + copia en IndexedDB + respaldo rotativo; exportar/importar JSON con validación.
- Audio: música y efectos generados con Web Audio API; voz con la síntesis de voz del sistema (sin red) y soporte para archivos de audio locales.
