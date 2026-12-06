/* Areas: building footprints on the campus map and interior layouts.
   Interiors are 24 x 15 tiles. Stations open activities; NPCs live here. */
(function () {
  'use strict';
  const rows = (type, x0, y0, cols, rws, dx, dy, extra) => {
    const out = [];
    for (let r = 0; r < rws; r++) for (let c = 0; c < cols; c++) out.push(Object.assign({ type, x: x0 + c * dx, y: y0 + r * dy }, extra || {}));
    return out;
  };

  const A = (UVM.areas = {
    campus: { id: 'campus', name: 'Main Campus', nameEs: 'Campus principal', letter: 'A', music: 'campus', ambient: 'campus' },

    main: { id: 'main', letter: 'A', name: 'Main Hall', nameEs: 'Edificio principal · Orientación', desc: 'Lobby, orientación, mapa y tablero de avisos.',
      b: { x: 29, y: 2, w: 14, h: 9 }, style: { wall: '#e9e6df', accent: '#c4122f', roof: '#2c2c34', trim: '#8d8d99', floors: 3, columns: true },
      music: 'campus', ambient: 'room',
      interior: { floor: 'marble', floorColor: '#d8d4cc', wall: '#ecebe7', trim: '#c4122f',
        wallDecor: [{ type: 'banner', x: 3 }, { type: 'window', x: 6, w: 3 }, { type: 'board', x: 10, w: 4, label: 'CAMPUS MAP' }, { type: 'window', x: 15, w: 3 }, { type: 'banner', x: 20 }],
        furniture: [{ type: 'counter', x: 9, y: 5, w: 6, h: 1 }, { type: 'plant', x: 2, y: 3 }, { type: 'plant', x: 21, y: 3 }, { type: 'sofa', x: 2, y: 9, w: 3 }, { type: 'sofa', x: 19, y: 9, w: 3 }, { type: 'rug', x: 8, y: 8, w: 8, h: 4 }],
        stations: [
          { x: 12, y: 3, w: 2, h: 1, kind: 'board', label: 'Mapa del campus', act: 'panel:map', icon: 'map' },
          { x: 4, y: 3, w: 2, h: 1, kind: 'notice', label: 'Tablero de avisos y metas', act: 'panel:quests', icon: 'scroll' },
          { x: 18, y: 3, w: 2, h: 1, kind: 'notice', label: 'Créditos del proyecto', act: 'panel:credits', icon: 'info' }],
        npcs: [{ student: 'Recepcionista estudiantil', roleEn: 'Student receptionist', x: 12, y: 4.2, dir: 'down', behavior: 'static', seed: 'recep', line: ['Welcome to the Main Hall! The campus map is on the wall behind me.', '¡Bienvenido al edificio principal! El mapa del campus está en la pared detrás de mí.'] },
          { student: true, x: 4, y: 10, behavior: 'sit' }, { student: true, x: 20, y: 10, behavior: 'sit' }, { student: true, x: 14, y: 11, behavior: 'wander' }] } },

    english: { id: 'english', letter: 'B', name: 'English Classroom', nameEs: 'Salón de inglés', desc: 'El Profesor de Inglés presenta misiones y explica contenidos. Estación Tutor (gema personalizada).',
      b: { x: 16, y: 3, w: 10, h: 8 }, style: { wall: '#f2efe8', accent: '#c4122f', roof: '#3a3a44', trim: '#c4122f', floors: 2 },
      music: 'library', ambient: 'room',
      interior: { floor: 'wood', floorColor: '#8a6440', wall: '#efe9dd', trim: '#8a0c21',
        wallDecor: [{ type: 'window', x: 1, w: 3 }, { type: 'board', x: 8, w: 8, label: 'ENGLISH · LEVEL UP' }, { type: 'clock', x: 17 }, { type: 'window', x: 19, w: 3 }],
        furniture: [{ type: 'desk', x: 10, y: 4, w: 4, h: 1, teacher: true }].concat(rows('studentdesk', 4, 7, 5, 3, 4, 2.4)).concat([{ type: 'plant', x: 1, y: 13 }, { type: 'shelf', x: 21, y: 3, w: 2 }]),
        stations: [
          { x: 2, y: 4, w: 2, h: 1, kind: 'terminal', label: 'Estación Tutor (Vocabulary Explorer)', act: 'vocab', icon: 'book' },
          { x: 20, y: 6, w: 2, h: 1, kind: 'terminal', label: 'Flashcards: repaso espaciado', act: 'flashcards', icon: 'cards' },
          { x: 20, y: 10, w: 2, h: 1, kind: 'easel', label: 'Sentence Builder', act: 'sentence', icon: 'puzzle' }],
        npcs: [{ teacher: 'prof-english', x: 12, y: 3.6, dir: 'down', behavior: 'static' }, { student: true, x: 5, y: 8.5, behavior: 'seat' }, { student: true, x: 13, y: 10.9, behavior: 'seat' }, { student: 'Alumna de inglés', x: 17, y: 8.5, behavior: 'seat' }] } },

    vocab: { id: 'vocab', letter: 'C', name: 'Vocabulary Laboratory', nameEs: 'Laboratorio de vocabulario', desc: 'Memory Cards, Word Hunt, Spelling y repaso de tarjetas.',
      b: { x: 3, y: 17, w: 10, h: 8 }, style: { wall: '#dfe4e6', accent: '#1f5a8a', roof: '#26262d', trim: '#1f5a8a', floors: 2, glass: true },
      music: 'library', ambient: 'room',
      interior: { floor: 'tile', floorColor: '#c7ccd0', wall: '#e3e8ea', trim: '#1f5a8a',
        wallDecor: [{ type: 'screen', x: 2, w: 4, label: 'WORD OF THE DAY' }, { type: 'window', x: 8, w: 2 }, { type: 'poster', x: 11 }, { type: 'window', x: 13, w: 2 }, { type: 'screen', x: 17, w: 5, label: 'MEMORY' }],
        furniture: [{ type: 'labbench', x: 3, y: 7, w: 6, h: 1 }, { type: 'labbench', x: 15, y: 7, w: 6, h: 1 }, { type: 'labbench', x: 3, y: 11, w: 6, h: 1 }, { type: 'labbench', x: 15, y: 11, w: 6, h: 1 }, { type: 'plant', x: 22, y: 13 }],
        stations: [
          { x: 5, y: 6, w: 2, h: 1, kind: 'terminal', label: 'Memory Cards', act: 'memory', icon: 'cards' },
          { x: 17, y: 6, w: 2, h: 1, kind: 'terminal', label: 'Word Hunt', act: 'wordhunt', icon: 'search' },
          { x: 5, y: 10, w: 2, h: 1, kind: 'terminal', label: 'Spelling Challenge', act: 'spelling', icon: 'keyboard' },
          { x: 17, y: 10, w: 2, h: 1, kind: 'terminal', label: 'Flashcards', act: 'flashcards', icon: 'layers' },
          { x: 11, y: 3, w: 2, h: 1, kind: 'terminal', label: 'Estación Tutor', act: 'vocab', icon: 'book' }],
        npcs: [{ student: 'Asistente de laboratorio', x: 12, y: 5, behavior: 'wander' }, { student: true, x: 8, y: 8.2, behavior: 'study' }, { student: true, x: 20, y: 12.2, behavior: 'study' }] } },

    grammar: { id: 'grammar', letter: 'D', name: 'Grammar Library', nameEs: 'Biblioteca de gramática', desc: 'Lecciones de 14 temas, Grammar Battle y Writing Studio.',
      b: { x: 16, y: 17, w: 10, h: 8 }, style: { wall: '#8a3a2a', accent: '#d9b26b', roof: '#2a2226', trim: '#d9b26b', floors: 2, brick: true },
      music: 'library', ambient: 'room',
      interior: { floor: 'wood', floorColor: '#5a3a22', wall: '#3a2a22', trim: '#d9b26b', dark: true,
        wallDecor: rows('bookwall', 1, 0, 4, 1, 3, 0).concat([{ type: 'window', x: 13, w: 2 }, { type: 'painting', x: 16 }]).concat(rows('bookwall', 18, 0, 2, 1, 3, 0)),
        furniture: [{ type: 'shelf', x: 1, y: 6, w: 1, h: 3, vertical: true }, { type: 'shelf', x: 22, y: 6, w: 1, h: 3, vertical: true }, { type: 'readtable', x: 5, y: 8, w: 4, h: 2 }, { type: 'readtable', x: 15, y: 8, w: 4, h: 2 }, { type: 'lamp', x: 7, y: 7.5 }, { type: 'lamp', x: 17, y: 7.5 }, { type: 'rug', x: 9, y: 11, w: 6, h: 3, color: '#6a1020' }],
        stations: [
          { x: 3, y: 3, w: 2, h: 1, kind: 'shelf', label: 'Lecciones de gramática', act: 'grammar', icon: 'book' },
          { x: 11, y: 4, w: 2, h: 1, kind: 'portal', label: 'Arena de duelos: Grammar Battle', act: 'battle', icon: 'sword' },
          { x: 19, y: 3, w: 2, h: 1, kind: 'desk', label: 'Writing Studio', act: 'writing', icon: 'pencil' },
          { x: 11, y: 12, w: 2, h: 1, kind: 'easel', label: 'Sentence Builder', act: 'sentence', icon: 'puzzle' }],
        npcs: [{ student: 'Estudiante de biblioteca', x: 6, y: 10.2, behavior: 'study' }, { student: true, x: 16, y: 10.2, behavior: 'study' }] } },

    conversation: { id: 'conversation', letter: 'E', name: 'Conversation Center', nameEs: 'Centro de conversación', desc: 'Dialogue Simulator y práctica de situaciones reales.',
      b: { x: 46, y: 17, w: 10, h: 8 }, style: { wall: '#ece4d6', accent: '#c4122f', roof: '#2c2c34', trim: '#c4122f', floors: 2, awning: true },
      music: 'social', ambient: 'cafe',
      interior: { floor: 'carpet', floorColor: '#5a2a32', wall: '#efe7da', trim: '#c4122f',
        wallDecor: [{ type: 'window', x: 2, w: 3 }, { type: 'banner', x: 7 }, { type: 'poster', x: 10, label: 'SPEAK UP' }, { type: 'banner', x: 16 }, { type: 'window', x: 19, w: 3 }],
        furniture: [{ type: 'sofa', x: 3, y: 6, w: 3 }, { type: 'coffeetable', x: 3, y: 8, w: 3, h: 1 }, { type: 'sofa', x: 18, y: 6, w: 3 }, { type: 'coffeetable', x: 18, y: 8, w: 3, h: 1 }, { type: 'roundtable', x: 6, y: 11 }, { type: 'roundtable', x: 17, y: 11 }, { type: 'plant', x: 1, y: 13 }, { type: 'plant', x: 22, y: 13 }],
        stations: [
          { x: 11, y: 4, w: 2, h: 1, kind: 'stage', label: 'Dialogue Simulator', act: 'dialogue', icon: 'chat' },
          { x: 11, y: 9, w: 2, h: 1, kind: 'board', label: 'Translation Lab: expresiones', act: 'translation', icon: 'globe' }],
        npcs: [{ teacher: 'prof-literature', x: 9, y: 5, dir: 'down', behavior: 'static' }, { student: 'Estudiante de intercambio', x: 4, y: 6.3, behavior: 'sit' }, { student: true, x: 19, y: 6.3, behavior: 'sit' }, { pair: true, x: 6, y: 12, behavior: 'chat' }] } },

    listening: { id: 'listening', letter: 'F', name: 'Listening Room', nameEs: 'Sala de comprensión auditiva', desc: 'Cabinas de audio con transcripciones accesibles.',
      b: { x: 59, y: 17, w: 10, h: 8 }, style: { wall: '#2c3e57', accent: '#7fc3ff', roof: '#1a1a1f', trim: '#7fc3ff', floors: 2, glass: true },
      music: 'focus', ambient: 'room',
      interior: { floor: 'carpet', floorColor: '#24324a', wall: '#2c3a52', trim: '#7fc3ff', dark: true,
        wallDecor: [{ type: 'acoustic', x: 1, w: 22 }],
        furniture: rows('booth', 2, 5, 5, 1, 4, 0).concat(rows('booth', 2, 10, 5, 1, 4, 0)),
        stations: [
          { x: 3, y: 6, w: 1, h: 1, kind: 'booth', label: 'Listening Challenge', act: 'listening', icon: 'headphones' },
          { x: 11, y: 6, w: 1, h: 1, kind: 'booth', label: 'Listening Challenge', act: 'listening', icon: 'headphones' },
          { x: 19, y: 6, w: 1, h: 1, kind: 'booth', label: 'Spelling Challenge (dictado)', act: 'spelling', icon: 'keyboard' },
          { x: 7, y: 11, w: 1, h: 1, kind: 'booth', label: 'Listening Challenge', act: 'listening', icon: 'headphones' }],
        npcs: [{ student: true, x: 15, y: 6.3, behavior: 'static', dir: 'up' }, { student: true, x: 11, y: 11.3, behavior: 'static', dir: 'up' }] } },

    reading: { id: 'reading', letter: 'G', name: 'Reading Library', nameEs: 'Biblioteca de lectura', desc: 'Reading Detective: casos que se resuelven leyendo.',
      b: { x: 16, y: 31, w: 10, h: 8 }, style: { wall: '#6e2a22', accent: '#d9b26b', roof: '#221c1e', trim: '#d9b26b', floors: 3, brick: true, columns: true },
      music: 'library', ambient: 'room',
      interior: { floor: 'wood', floorColor: '#4a301c', wall: '#2e221c', trim: '#d9b26b', dark: true,
        wallDecor: rows('bookwall', 1, 0, 7, 1, 3, 0),
        furniture: [{ type: 'shelf', x: 2, y: 5, w: 5, h: 1 }, { type: 'shelf', x: 17, y: 5, w: 5, h: 1 }, { type: 'shelf', x: 2, y: 9, w: 5, h: 1 }, { type: 'shelf', x: 17, y: 9, w: 5, h: 1 }, { type: 'readtable', x: 9, y: 7, w: 6, h: 2 }, { type: 'lamp', x: 10, y: 6.6 }, { type: 'lamp', x: 13, y: 6.6 }, { type: 'counter', x: 9, y: 12, w: 4, h: 1 }],
        stations: [
          { x: 11, y: 3, w: 2, h: 1, kind: 'caseboard', label: 'Reading Detective: tablero de casos', act: 'reading', icon: 'search' },
          { x: 13, y: 12, w: 1, h: 1, kind: 'desk', label: 'Préstamo de lecturas', act: 'talk:librarian', icon: 'book' }],
        npcs: [{ teacher: 'librarian', x: 10.5, y: 11.6, dir: 'down', behavior: 'static' }, { student: 'Estudiante de biblioteca', x: 10, y: 9.4, behavior: 'study' }, { student: true, x: 14, y: 9.4, behavior: 'study' }] } },

    arena: { id: 'arena', letter: 'H', name: 'Examination Arena', nameEs: 'Arena de evaluación', desc: 'Evaluación parcial y Examen Final.',
      b: { x: 59, y: 2, w: 11, h: 9 }, style: { wall: '#1c1c21', accent: '#c4122f', roof: '#0f0f12', trim: '#c4122f', floors: 3, arena: true },
      music: 'challenge', ambient: 'room',
      interior: { floor: 'marble', floorColor: '#2a2a31', wall: '#1a1a1f', trim: '#c4122f', dark: true,
        wallDecor: [{ type: 'banner', x: 2 }, { type: 'banner', x: 6 }, { type: 'screen', x: 9, w: 6, label: 'EXAMINATION' }, { type: 'banner', x: 17 }, { type: 'banner', x: 21 }],
        furniture: rows('examdesk', 3, 7, 6, 3, 3.2, 2.2).concat([{ type: 'podium', x: 11, y: 4, w: 2, h: 1 }]),
        stations: [
          { x: 5, y: 4, w: 2, h: 1, kind: 'terminal', label: 'Evaluación Parcial', act: 'exam', params: { variant: 'midterm' }, icon: 'clipboard' },
          { x: 17, y: 4, w: 2, h: 1, kind: 'terminal', label: 'Examen Final', act: 'exam', params: { variant: 'final' }, icon: 'cap' },
          { x: 11, y: 4, w: 2, h: 1, kind: 'podium', label: 'Examen de práctica', act: 'exam', params: { variant: 'practice' }, icon: 'target' }],
        npcs: [{ student: 'Compañero de clase', x: 4, y: 8, behavior: 'static', dir: 'up' }] } },

    hub: { id: 'hub', letter: 'I', name: 'Student Hub', nameEs: 'Zona estudiantil', desc: 'Tienda universitaria, canal del grupo y vida social.',
      b: { x: 46, y: 31, w: 10, h: 8 }, style: { wall: '#f2efe8', accent: '#c4122f', roof: '#c4122f', trim: '#1a1a1f', floors: 2, awning: true },
      music: 'social', ambient: 'cafe',
      interior: { floor: 'tile', floorColor: '#b9b4aa', wall: '#f2eee6', trim: '#c4122f',
        wallDecor: [{ type: 'board', x: 2, w: 4, label: 'GROUP CHANNEL' }, { type: 'window', x: 8, w: 3 }, { type: 'banner', x: 12 }, { type: 'window', x: 14, w: 2 }, { type: 'board', x: 18, w: 4, label: 'STORE' }],
        furniture: [{ type: 'counter', x: 17, y: 5, w: 5, h: 1 }, { type: 'sofa', x: 2, y: 9, w: 3 }, { type: 'beanbag', x: 7, y: 11 }, { type: 'beanbag', x: 9, y: 12 }, { type: 'roundtable', x: 14, y: 10 }, { type: 'plant', x: 22, y: 13 }, { type: 'arcade', x: 1, y: 4 }],
        stations: [
          { x: 3, y: 3, w: 2, h: 1, kind: 'notice', label: 'Canal del grupo (inspirado en Teams)', act: 'panel:channel', icon: 'message' },
          { x: 19, y: 4, w: 2, h: 1, kind: 'counter', label: 'Tienda universitaria', act: 'panel:shop', icon: 'bag' },
          { x: 1, y: 4, w: 1, h: 1, kind: 'arcade', label: 'Arcade: Memory Cards', act: 'memory', icon: 'dice' }],
        npcs: [{ student: 'Encargado de la tienda', roleEn: 'Store clerk', x: 19.5, y: 4.4, dir: 'down', behavior: 'static', seed: 'clerk' }, { student: true, x: 3, y: 9.3, behavior: 'sit' }, { pair: true, x: 12, y: 8, behavior: 'chat' }, { student: 'Tutor par', x: 15, y: 12, behavior: 'wander' }] } },

    cafeteria: { id: 'cafeteria', letter: 'J', name: 'Cafeteria', nameEs: 'Cafetería', desc: 'Descanso, conversación y práctica para pedir comida.',
      b: { x: 59, y: 31, w: 10, h: 8 }, style: { wall: '#e6d2b8', accent: '#7a4b2a', roof: '#3a2516', trim: '#c4122f', floors: 1, awning: true },
      music: 'social', ambient: 'cafe',
      interior: { floor: 'tile', floorColor: '#a8957c', wall: '#e9dcc8', trim: '#7a4b2a', checker: true,
        wallDecor: [{ type: 'menu', x: 2, w: 5, label: 'MENU' }, { type: 'window', x: 9, w: 3 }, { type: 'clock', x: 13 }, { type: 'window', x: 15, w: 3 }, { type: 'poster', x: 20 }],
        furniture: [{ type: 'counter', x: 1, y: 5, w: 7, h: 1, food: true }].concat(rows('cafetable', 10, 6, 3, 3, 4, 3)).concat([{ type: 'plant', x: 22, y: 3 }]),
        stations: [
          { x: 3, y: 4, w: 2, h: 1, kind: 'counter', label: 'Pedir en inglés (Dialogue: Ordering Lunch)', act: 'dialogue', params: { id: 'd3' }, icon: 'cup' },
          { x: 6, y: 4, w: 1, h: 1, kind: 'counter', label: 'Comprar café (+energía de estudio)', act: 'panel:coffee', icon: 'coffee' }],
        npcs: [{ student: 'Cajero de la cafetería', roleEn: 'Cashier', x: 3.5, y: 4.4, dir: 'down', behavior: 'static', seed: 'cashier' }, { teacher: 'prof-math', x: 11, y: 7.4, behavior: 'sit' }, { teacher: 'prof-history', x: 18, y: 10.4, behavior: 'sit' }, { student: true, x: 14, y: 13.4, behavior: 'sit' }, { pair: true, x: 16, y: 13, behavior: 'chat' }] } },

    lounge: { id: 'lounge', letter: 'K', name: 'Study Lounge', nameEs: 'Sala de estudio', desc: 'Sesiones de estudio sin distracciones (15–60 min).',
      b: { x: 3, y: 31, w: 10, h: 8 }, style: { wall: '#d8d2c4', accent: '#2f6b4f', roof: '#2a2e2a', trim: '#2f6b4f', floors: 2, glass: true },
      music: 'focus', ambient: 'room',
      interior: { floor: 'wood', floorColor: '#7a5a3c', wall: '#e2dccd', trim: '#2f6b4f',
        wallDecor: [{ type: 'window', x: 1, w: 4 }, { type: 'window', x: 7, w: 4 }, { type: 'clock', x: 12 }, { type: 'window', x: 14, w: 4 }, { type: 'window', x: 20, w: 3 }],
        furniture: rows('carrel', 2, 6, 5, 2, 4.2, 4).concat([{ type: 'plant', x: 22, y: 6 }, { type: 'plant', x: 1, y: 13 }, { type: 'sofa', x: 19, y: 12, w: 3 }]),
        stations: [
          { x: 11, y: 3, w: 2, h: 1, kind: 'terminal', label: 'Iniciar sesión de estudio', act: 'study', icon: 'clock' },
          { x: 2, y: 6, w: 2, h: 1, kind: 'carrel', label: 'Flashcards', act: 'flashcards', icon: 'cards' }],
        npcs: [{ student: true, x: 6.6, y: 6.4, behavior: 'study' }, { student: true, x: 15, y: 10.4, behavior: 'study' }, { student: 'Tutor par', x: 20, y: 12.3, behavior: 'sit' }] } },

    office: { id: 'office', letter: 'L', name: "Professor's Office", nameEs: 'Oficina de profesores', desc: 'Orientación académica, progreso y tablero de curso.',
      b: { x: 46, y: 3, w: 10, h: 8 }, style: { wall: '#cfc6b6', accent: '#8a0c21', roof: '#2c2622', trim: '#8a0c21', floors: 2 },
      music: 'library', ambient: 'room',
      interior: { floor: 'carpet', floorColor: '#3a2a2e', wall: '#e4ddd0', trim: '#8a0c21',
        wallDecor: [{ type: 'bookwall', x: 1 }, { type: 'bookwall', x: 4 }, { type: 'window', x: 8, w: 3 }, { type: 'painting', x: 12 }, { type: 'window', x: 14, w: 3 }, { type: 'board', x: 18, w: 5, label: 'COURSE BOARD' }],
        furniture: [{ type: 'desk', x: 9, y: 6, w: 5, h: 1 }, { type: 'chair', x: 11, y: 8 }, { type: 'plant', x: 1, y: 13 }, { type: 'sofa', x: 2, y: 9, w: 3 }, { type: 'desk', x: 17, y: 10, w: 4, h: 1 }],
        stations: [
          { x: 19, y: 3, w: 2, h: 1, kind: 'board', label: 'Tablero de curso (inspirado en Blackboard)', act: 'panel:course', icon: 'board' },
          { x: 17, y: 9, w: 2, h: 1, kind: 'desk', label: 'Historial de aprendizaje', act: 'panel:profile:history', icon: 'history' }],
        npcs: [{ teacher: 'prof-advisor', x: 11.5, y: 5.6, dir: 'down', behavior: 'static' }, { teacher: 'prof-tech', x: 19, y: 11.6, dir: 'up', behavior: 'static' }] } },

    computer: { id: 'computer', letter: 'M', name: 'Computer Laboratory', nameEs: 'Laboratorio de cómputo', desc: 'Ecosistema digital: AI Compare, Muro de recursos, Translation Lab.',
      b: { x: 3, y: 3, w: 10, h: 8 }, style: { wall: '#9aa3a8', accent: '#7fc3ff', roof: '#1f2326', trim: '#2c3e57', floors: 2, glass: true },
      music: 'focus', ambient: 'room',
      interior: { floor: 'tile', floorColor: '#5c6268', wall: '#cfd6da', trim: '#2c3e57',
        wallDecor: [{ type: 'screen', x: 2, w: 5, label: 'AI COMPARE' }, { type: 'window', x: 9, w: 2 }, { type: 'board', x: 12, w: 4, label: 'RESOURCE WALL' }, { type: 'window', x: 17, w: 2 }, { type: 'poster', x: 21 }],
        furniture: rows('pcdesk', 2, 6, 4, 2, 5.2, 4),
        stations: [
          { x: 4, y: 3, w: 2, h: 1, kind: 'terminal', label: 'AI Compare (inspirado en Vicuna)', act: 'aicompare', icon: 'scale' },
          { x: 13, y: 3, w: 2, h: 1, kind: 'notice', label: 'Muro de recursos (inspirado en Padlet)', act: 'panel:wall', icon: 'pin' },
          { x: 3, y: 6, w: 2, h: 1, kind: 'pc', label: 'Translation Lab', act: 'translation', icon: 'globe' },
          { x: 8, y: 6, w: 2, h: 1, kind: 'pc', label: 'Spelling Challenge', act: 'spelling', icon: 'keyboard' },
          { x: 13, y: 6, w: 2, h: 1, kind: 'pc', label: 'Estación Tutor', act: 'vocab', icon: 'book' },
          { x: 18, y: 6, w: 2, h: 1, kind: 'pc', label: 'Writing Studio', act: 'writing', icon: 'pencil' }],
        npcs: [{ teacher: 'prof-cs', x: 11, y: 9, dir: 'down', behavior: 'wander' }, { student: true, x: 3.6, y: 11.2, behavior: 'static', dir: 'up' }, { student: true, x: 14, y: 11.2, behavior: 'static', dir: 'up' }] } }
  });

  /* Teachers who roam the campus outdoors (besides the ones in interiors) */
  UVM.areaOrder = ['main', 'english', 'vocab', 'grammar', 'conversation', 'listening', 'reading', 'arena', 'hub', 'cafeteria', 'lounge', 'office', 'computer'];
  UVM.areaColors = { main: '#c4122f', english: '#e0233f', vocab: '#1f5a8a', grammar: '#d9b26b', conversation: '#ff8a5b', listening: '#7fc3ff', reading: '#a8703c', arena: '#8a0c21', hub: '#f2efe8', cafeteria: '#c9a15b', lounge: '#3fae7a', office: '#b07a8a', computer: '#9aa3a8' };
  Object.keys(A).forEach((k) => {
    const a = A[k];
    if (a.b) { a.door = { x: a.b.x + Math.floor(a.b.w / 2) - 1, y: a.b.y + a.b.h - 1, w: 2 }; }
  });
})();
