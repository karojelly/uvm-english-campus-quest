/* PERSONAJES — 100% FICTICIOS Y ANÓNIMOS.
   Regla de privacidad: ningún personaje usa nombres de personas de los documentos.
   Los docentes se identifican solo por su función; los estudiantes, por denominaciones genéricas. */
window.UVM = window.UVM || {}; UVM.data = UVM.data || {};
UVM.data.characters = {
  teachers: [
    { id: 'prof-english', role: 'Profesor de Inglés', roleEn: 'English Professor', personality: 'Cálido, paciente y entusiasta; habla despacio y celebra cada avance.',
      app: { body: 'a', skin: 3, face: 'square', eyes: 'round', eyeColor: '#3b2a20', hair: 'short', hairColor: '#4a4a55', top: 'blazer', topColor: '#2c2c34', bottom: 'slacks', bottomColor: '#1a1a1f', shoes: '#3a2516', acc: 'round', accColor: '#c9a15b', bag: 'books', bagColor: '#7a4b2a' },
      voice: 520,
      lines: [
        ['Remember: mistakes are part of learning. Every error tells us what to practice next.', 'Recuerda: los errores son parte del aprendizaje. Cada error nos dice qué practicar después.'],
        ['In a flipped classroom, you prepare before class, so we can use our time together to speak.', 'En el aula invertida te preparas antes de clase, para usar nuestro tiempo juntos para hablar.'],
        ['Short daily practice beats long sessions once a week.', 'Practicar poco cada día funciona mejor que sesiones largas una vez a la semana.'],
        ['If an AI explains something, compare it with your materials and ask me. Never assume it is perfect.', 'Si una IA te explica algo, compáralo con tus materiales y pregúntame. Nunca asumas que es perfecta.']
      ] },
    { id: 'prof-math', role: 'Profesor de Matemáticas', roleEn: 'Math Professor', personality: 'Preciso y con humor seco; ama los números en inglés.',
      app: { body: 'c', skin: 1, face: 'oval', eyes: 'narrow', eyeColor: '#2a1d16', hair: 'buzz', hairColor: '#141012', top: 'shirt', topColor: '#b8c4cc', bottom: 'slacks', bottomColor: '#2c3e57', shoes: '#1d1d1f', acc: 'glasses', accColor: '#1d1d1f', bag: 'messenger', bagColor: '#26262b' }, voice: 380,
      challenge: [
        { q: 'How do you say 15 in English?', es: '¿Cómo se dice 15 en inglés?', o: ['Fifty', 'Fifteen', 'Five-teen'], a: 1 },
        { q: 'What is twelve plus eight?', es: '¿Cuánto es doce más ocho?', o: ['Twenty', 'Eighteen', 'Twelve'], a: 0 },
        { q: 'Which is correct?', es: '¿Cuál es correcta?', o: ['How many sugar?', 'How much students?', 'How many students?'], a: 2 }
      ] },
    { id: 'prof-history', role: 'Profesora de Historia', roleEn: 'History Professor', personality: 'Narradora apasionada; convierte cada dato en una historia.',
      app: { body: 'b', skin: 4, face: 'heart', eyes: 'lashes', eyeColor: '#3b2a20', hair: 'bun', hairColor: '#2b1d16', top: 'cardigan', topColor: '#5a2a4a', bottom: 'pleated', bottomColor: '#2c2c34', shoes: '#3a2516', acc: 'earrings', accColor: '#c9a15b', bag: 'tote', bagColor: '#c9a15b' }, voice: 600,
      challenge: [
        { q: 'Choose the past simple: "The Aztecs ___ Tenochtitlan in 1325."', es: 'Elige el pasado simple.', o: ['found', 'founded', 'have founded'], a: 1 },
        { q: '"Ancient" means…', es: '"Ancient" significa…', o: ['very old', 'very new', 'very big'], a: 0 },
        { q: 'Which question is correct?', es: '¿Qué pregunta es correcta?', o: ['When did the war end?', 'When the war ended?', 'When did the war ended?'], a: 0 }
      ] },
    { id: 'prof-science', role: 'Profesor de Ciencias', roleEn: 'Science Professor', personality: 'Curioso e inquieto; siempre está midiendo algo.',
      app: { body: 'a', skin: 6, face: 'round', eyes: 'wide', eyeColor: '#1a1210', hair: 'curly', hairColor: '#141012', top: 'shirt', topColor: '#f5f3ee', bottom: 'jeans', bottomColor: '#2c3e57', shoes: '#f5f3ee', acc: 'glasses', accColor: '#2c2c34', bag: 'none', bagColor: '#26262b' }, voice: 440,
      challenge: [
        { q: 'Zero conditional: "If you heat ice, it ___."', es: 'Condicional cero.', o: ['melts', 'will melted', 'melted'], a: 0 },
        { q: 'A "hypothesis" is…', es: 'Una "hypothesis" es…', o: ['a final result', 'an idea you can test', 'a laboratory'], a: 1 },
        { q: 'Water ___ at 100 degrees Celsius.', es: 'El agua ___ a 100 °C.', o: ['boil', 'boils', 'is boil'], a: 1 }
      ] },
    { id: 'prof-literature', role: 'Profesora de Literatura', roleEn: 'Literature Professor', personality: 'Elegante y reflexiva; cita poemas de memoria.',
      app: { body: 'b', skin: 0, face: 'oval', eyes: 'sleepy', eyeColor: '#2f5a8a', hair: 'long', hairColor: '#8a1328', top: 'turtleneck', topColor: '#1a1a1f', bottom: 'skirt', bottomColor: '#4a4a55', shoes: '#1d1d1f', acc: 'beret', accColor: '#c4122f', bag: 'books', bagColor: '#26262b' }, voice: 640,
      challenge: [
        { q: '"Once upon a time" is used to…', es: '"Once upon a time" se usa para…', o: ['start a story', 'end a letter', 'ask the time'], a: 0 },
        { q: 'The "plot" of a novel is…', es: 'El "plot" de una novela es…', o: ['the author', 'the sequence of events', 'the cover'], a: 1 },
        { q: '"She read the book in one sitting" means she…', es: 'Significa que ella…', o: ['read it sitting on a chair', 'read it all without stopping', 'read only one page'], a: 1 }
      ] },
    { id: 'prof-tech', role: 'Profesor de Tecnología', roleEn: 'Technology Professor', personality: 'Optimista con la innovación, pero insiste en el uso responsable.',
      app: { body: 'c', skin: 2, face: 'square', eyes: 'round', eyeColor: '#4a6b3a', hair: 'undercut', hairColor: '#2b1d16', top: 'hoodie', topColor: '#1f5a8a', bottom: 'joggers', bottomColor: '#1a1a1f', shoes: '#f5f3ee', acc: 'headphones', accColor: '#1a1a1f', bag: 'classic', bagColor: '#1a1a1f' }, voice: 470,
      challenge: [
        { q: 'To "upload" a file means to…', es: '"Upload" significa…', o: ['send it to the internet', 'delete it', 'print it'], a: 0 },
        { q: 'Which word means "fiable"?', es: '¿Qué palabra significa "confiable"?', o: ['reliable', 'available', 'readable'], a: 0 },
        { q: '"Log in" is the opposite of…', es: '"Log in" es lo contrario de…', o: ['log on', 'log out', 'sign up'], a: 1 }
      ] },
    { id: 'prof-cs', role: 'Profesor de Informática', roleEn: 'Computer Science Professor', personality: 'Metódico; explica todo en pasos numerados.',
      app: { body: 'a', skin: 5, face: 'oval', eyes: 'narrow', eyeColor: '#1a1210', hair: 'short', hairColor: '#141012', top: 'sweater', topColor: '#2f6b4f', bottom: 'slacks', bottomColor: '#2c2c34', shoes: '#1d1d1f', acc: 'lanyard', accColor: '#c4122f', bag: 'messenger', bagColor: '#2c3e57' }, voice: 410,
      challenge: [
        { q: 'A "password" should be…', es: 'Una "password" debería ser…', o: ['shared with friends', 'secret and strong', 'your name'], a: 1 },
        { q: '"Download" means…', es: '"Download" significa…', o: ['descargar', 'subir', 'borrar'], a: 0 },
        { q: 'Choose the correct sentence.', es: 'Elige la oración correcta.', o: ['The computer don\'t work.', 'The computer doesn\'t work.', 'The computer not work.'], a: 1 }
      ] },
    { id: 'prof-advisor', role: 'Orientador Académico', roleEn: 'Academic Advisor', personality: 'Sereno y analítico; te ayuda a planear con base en tus datos.',
      app: { body: 'a', skin: 2, face: 'round', eyes: 'round', eyeColor: '#3b2a20', hair: 'wavy', hairColor: '#9a9aa3', top: 'blazer', topColor: '#4a4a55', bottom: 'slacks', bottomColor: '#2c2c34', shoes: '#1d1d1f', acc: 'none', accColor: '#1d1d1f', bag: 'none', bagColor: '#26262b' }, voice: 400 },
    { id: 'librarian', role: 'Bibliotecaria', roleEn: 'Librarian', personality: 'Amable y estricta con el silencio; conoce cada libro del edificio.',
      app: { body: 'b', skin: 1, face: 'heart', eyes: 'round', eyeColor: '#2f5a8a', hair: 'bob', hairColor: '#e6e6ea', top: 'cardigan', topColor: '#8a0c21', bottom: 'skirt', bottomColor: '#2c2c34', shoes: '#3a2516', acc: 'glasses', accColor: '#5a2a4a', bag: 'none', bagColor: '#26262b' }, voice: 680 }
  ],
  studentRoles: [
    ['Estudiante', 'Student'], ['Compañero de clase', 'Classmate'], ['Alumna de inglés', 'English student'], ['Estudiante de intercambio', 'Exchange student'],
    ['Compañero de equipo', 'Teammate'], ['Estudiante de biblioteca', 'Library student'], ['Estudiante de primer semestre', 'First-semester student'], ['Asistente de laboratorio', 'Lab assistant'],
    ['Estudiante de ingeniería', 'Engineering student'], ['Estudiante de diseño', 'Design student'], ['Voluntaria del festival', 'Festival volunteer'], ['Tutor par', 'Peer tutor']
  ],
  ambientLines: [
    ['I can\'t believe the exam is next week!', '¡No puedo creer que el examen sea la próxima semana!'],
    ['Have you tried the study lounge? It\'s so quiet.', '¿Ya probaste el Study Lounge? Es muy silencioso.'],
    ['The jacarandas look amazing today.', 'Las jacarandas se ven increíbles hoy.'],
    ['I\'m reviewing my flashcards before class.', 'Estoy repasando mis tarjetas antes de clase.'],
    ['Let\'s grab a coffee after this.', 'Vamos por un café después de esto.'],
    ['My team meets in the Computer Lab on Thursdays.', 'Mi equipo se reúne en el Computer Lab los jueves.'],
    ['I always compare AI answers with my notes.', 'Siempre comparo las respuestas de la IA con mis apuntes.'],
    ['Did you finish the reading for today?', '¿Terminaste la lectura de hoy?']
  ]
};
