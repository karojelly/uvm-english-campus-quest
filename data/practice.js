/* TRANSLATION LAB, WRITING STUDIO y AI COMPARE — CONTENIDO COMPLEMENTARIO ORIGINAL.
   La corrección de escritura es LOCAL: compara con respuestas esperadas y patrones.
   No hay IA generativa ni corrección semántica perfecta. */
window.UVM = window.UVM || {}; UVM.data = UVM.data || {};

UVM.data.translation = { source: 'complementary',
  /* Expresiones: elegir el significado en contexto */
  expressions: [
    { en: 'break the ice', ctx: 'The teacher told a joke to break the ice on the first day.', o: ['romper el hielo (relajar el ambiente)', 'romper algo frío', 'cancelar la clase', 'hacer mucho ruido'], a: 0, level: 2 },
    { en: 'hit the books', ctx: 'I can\'t go out tonight; I have to hit the books.', o: ['golpear libros', 'ponerse a estudiar', 'vender libros', 'ir a la biblioteca a dormir'], a: 1, level: 2 },
    { en: 'a piece of cake', ctx: 'Don\'t worry, the quiz was a piece of cake.', o: ['un postre', 'algo muy fácil', 'algo dulce', 'una parte del examen'], a: 1, level: 1 },
    { en: 'under the weather', ctx: 'She stayed home because she was feeling under the weather.', o: ['afuera bajo la lluvia', 'un poco enfermo', 'muy feliz', 'preocupado por el clima'], a: 1, level: 3 },
    { en: 'catch up', ctx: 'I missed two classes, so I need to catch up.', o: ['atrapar algo', 'ponerse al corriente', 'levantarse temprano', 'llegar tarde'], a: 1, level: 2 },
    { en: 'figure out', ctx: 'I can\'t figure out this exercise.', o: ['dibujar', 'entender / resolver', 'calcular números', 'olvidar'], a: 1, level: 2 },
    { en: 'keep in touch', ctx: 'Let\'s keep in touch after the semester ends.', o: ['seguir en contacto', 'tocar algo', 'mantener el orden', 'quedarse quieto'], a: 0, level: 2 },
    { en: 'on the same page', ctx: 'Before we start, let\'s make sure we\'re all on the same page.', o: ['leyendo la misma página', 'de acuerdo / con la misma idea', 'en el mismo salón', 'en el mismo libro'], a: 1, level: 3 },
    { en: 'it\'s up to you', ctx: 'Pizza or tacos? It\'s up to you.', o: ['está arriba', 'tú decides', 'es tu culpa', 'te toca pagar'], a: 1, level: 2 },
    { en: 'get the hang of', ctx: 'The new platform is confusing, but you\'ll get the hang of it.', o: ['colgar algo', 'agarrarle la onda / aprender a usarlo', 'enojarse', 'perderlo'], a: 1, level: 4 },
    { en: 'pull an all-nighter', ctx: 'I pulled an all-nighter to finish my project.', o: ['jalar algo toda la noche', 'desvelarse toda la noche (trabajando o estudiando)', 'ir a una fiesta', 'dormir mucho'], a: 1, level: 4 },
    { en: 'call it a day', ctx: 'We\'ve worked for six hours. Let\'s call it a day.', o: ['llamar por teléfono', 'terminar por hoy', 'empezar el día', 'ponerle nombre al día'], a: 1, level: 3 },
    { en: 'learn by heart', ctx: 'You don\'t need to learn the text by heart; just understand it.', o: ['aprender con el corazón', 'memorizar', 'aprender con emoción', 'olvidar'], a: 1, level: 3 },
    { en: 'take it easy', ctx: 'You look stressed. Take it easy!', o: ['tómalo fácil (relájate)', 'llévatelo', 'hazlo rápido', 'tómalo en serio'], a: 0, level: 1 },
    { en: 'a long shot', ctx: 'Getting a perfect score is a long shot, but I\'ll try.', o: ['un tiro lejano', 'algo poco probable', 'una larga espera', 'un examen largo'], a: 1, level: 5 },
    { en: 'bite off more than you can chew', ctx: 'With three jobs and six classes, he bit off more than he could chew.', o: ['comer demasiado', 'abarcar más de lo que puedes manejar', 'hablar con la boca llena', 'morder algo duro'], a: 1, level: 5 },
    { en: 'think outside the box', ctx: 'To solve this problem, we need to think outside the box.', o: ['pensar fuera de la caja (de forma creativa)', 'pensar en mudarse', 'salir del salón', 'pensar en regalos'], a: 0, level: 4 },
    { en: 'the bottom line', ctx: 'The bottom line is that we need more practice.', o: ['la última línea', 'lo esencial / la conclusión', 'el renglón de abajo', 'el precio más bajo'], a: 1, level: 5 }
  ],
  /* Traducción escrita ES → EN (corrección local por respuestas aceptadas) */
  typed: [
    { es: '¿Dónde está la biblioteca?', accept: ['Where is the library?', 'Where\'s the library?'], level: 1 },
    { es: 'Tengo clase de inglés los lunes.', accept: ['I have English class on Mondays.', 'I have English class on Monday.', 'I have an English class on Mondays.'], level: 1 },
    { es: 'Ella estudia en la biblioteca.', accept: ['She studies in the library.', 'She studies at the library.'], level: 1 },
    { es: 'No entiendo la pregunta.', accept: ['I don\'t understand the question.', 'I do not understand the question.'], level: 1 },
    { es: '¿Puedes repetir, por favor?', accept: ['Can you repeat, please?', 'Can you repeat that, please?', 'Could you repeat, please?', 'Could you repeat that, please?', 'Can you please repeat?', 'Could you please repeat that?'], level: 1 },
    { es: 'Ayer fui al campus en autobús.', accept: ['Yesterday I went to campus by bus.', 'I went to campus by bus yesterday.', 'Yesterday I went to the campus by bus.', 'I went to the campus by bus yesterday.'], level: 2 },
    { es: 'Estoy estudiando para el examen.', accept: ['I am studying for the exam.', 'I\'m studying for the exam.', 'I am studying for the test.', 'I\'m studying for the test.'], level: 2 },
    { es: 'La cafetería está junto a la biblioteca.', accept: ['The cafeteria is next to the library.', 'The cafeteria is beside the library.'], level: 2 },
    { es: 'Nunca he estado en Londres.', accept: ['I have never been to London.', 'I\'ve never been to London.'], level: 3 },
    { es: 'Deberías dormir más.', accept: ['You should sleep more.'], level: 3 },
    { es: 'Voy a estudiar en el extranjero el próximo año.', accept: ['I am going to study abroad next year.', 'I\'m going to study abroad next year.', 'I will study abroad next year.', 'I\'ll study abroad next year.'], level: 3 },
    { es: 'Si estudio, aprobaré el examen.', accept: ['If I study, I will pass the exam.', 'If I study, I\'ll pass the exam.', 'If I study I will pass the exam.', 'If I study, I will pass the test.'], level: 4 },
    { es: 'Ha vivido aquí desde 2020.', accept: ['He has lived here since 2020.', 'She has lived here since 2020.', 'He\'s lived here since 2020.', 'She\'s lived here since 2020.'], level: 4 },
    { es: 'Si tuviera más tiempo, viajaría más.', accept: ['If I had more time, I would travel more.', 'If I had more time, I\'d travel more.', 'If I had more time I would travel more.'], level: 5 },
    { es: 'Aunque estaba cansado, terminé el ensayo.', accept: ['Although I was tired, I finished the essay.', 'Even though I was tired, I finished the essay.', 'Although I was tired I finished the essay.'], level: 5 }
  ]
};

UVM.data.writing = { source: 'complementary', tasks: [
  { type: 'complete', level: 1, q: 'My name ___ (be) Alex and I ___ (study) at UVM.', hint: 'My name = it → is; con I el verbo va en forma base', model: 'My name is Alex and I study at UVM.', blanks: [['is'], ['study']] },
  { type: 'complete', level: 1, q: 'She ___ (not / like) coffee.', blanks: [['doesn\'t like', 'does not like']], hint: 'Negativo en tercera persona', model: 'She doesn\'t like coffee.' },
  { type: 'complete', level: 2, q: 'Last night I ___ (watch) a movie and ___ (go) to bed late.', blanks: [['watched'], ['went']], hint: 'Pasado simple: regular e irregular', model: 'Last night I watched a movie and went to bed late.' },
  { type: 'complete', level: 2, q: 'Right now, we ___ (wait) for the bus.', blanks: [['are waiting', '\'re waiting']], hint: 'Presente continuo', model: 'Right now, we are waiting for the bus.' },
  { type: 'complete', level: 3, q: 'I ___ (walk) home when it ___ (start) to rain.', blanks: [['was walking'], ['started']], hint: 'Pasado continuo + pasado simple', model: 'I was walking home when it started to rain.' },
  { type: 'complete', level: 4, q: 'She ___ (live) in Coyoacán since 2021.', blanks: [['has lived', 'has been living', '\'s lived']], hint: 'Since → present perfect', model: 'She has lived in Coyoacán since 2021.' },
  { type: 'complete', level: 4, q: 'If I ___ (have) more time, I ___ (learn) French.', blanks: [['had'], ['would learn', '\'d learn']], hint: 'Segundo condicional', model: 'If I had more time, I would learn French.' },
  { type: 'complete', level: 5, q: 'The book ___ I borrowed is excellent; ___, it is very long.', blanks: [['that', 'which'], ['however', 'nevertheless']], hint: 'Pronombre relativo + conector de contraste', model: 'The book that I borrowed is excellent; however, it is very long.' },
  { type: 'answer', level: 1, prompt: 'What is your favorite subject and why? (1–2 sentences)', patterns: ['\\b(my favorite subject is|i like|i love|i enjoy)\\b', '\\b(because|since)\\b'], minWords: 8, model: 'My favorite subject is English because I like talking to people from other countries.', checks: ['Usa "My favorite subject is…" o "I like…"', 'Explica con "because"'] },
  { type: 'answer', level: 1, prompt: 'Describe your daily routine using at least two frequency adverbs.', patterns: ['\\b(always|usually|often|sometimes|rarely|never)\\b.*\\b(always|usually|often|sometimes|rarely|never)\\b'], minWords: 12, model: 'I usually wake up at six. I always have breakfast, and I never miss my English class.', checks: ['Dos adverbios de frecuencia', 'Mínimo 12 palabras'] },
  { type: 'answer', level: 2, prompt: 'What did you do last weekend? Use the past simple.', patterns: ['\\b(went|visited|watched|played|ate|saw|did|studied|cooked|met|stayed|was|were|had|read|bought)\\b', '\\b(last|on saturday|on sunday|weekend)\\b'], minWords: 12, model: 'Last weekend I visited my cousins and we watched a movie. On Sunday I studied for my exam.', checks: ['Verbos en pasado', 'Referencia temporal (last weekend, on Saturday…)'] },
  { type: 'answer', level: 3, prompt: 'Give advice to a new student. Use should and must or have to.', patterns: ['\\bshould\\b', '\\b(must|have to|has to)\\b'], minWords: 14, model: 'You should visit the library in your first week. You must bring your student ID, and you have to check your schedule every day.', checks: ['Usa should', 'Usa must / have to'] },
  { type: 'answer', level: 4, prompt: 'Write about an experience you have had. Use the present perfect with ever, never, already or since/for.', patterns: ['\\b(have|has|\'ve|\'s)\\s+(never\\s+|already\\s+|ever\\s+|just\\s+)?\\w+(ed|en|wn|ne|ght|un|ok|ade|ad|id|ung|ept|eft|ost|elt|aid|old|ome|one|een)\\b', '\\b(ever|never|already|since|for|yet|just)\\b'], minWords: 14, model: 'I have never traveled abroad, but I have already saved money for a trip. I have studied English for three years.', checks: ['have/has + participio', 'ever, never, already, since o for'] },
  { type: 'paragraph', level: 3, prompt: 'Write a short paragraph (50+ words) about how you study English outside class. Include a connector of addition and one of contrast.', minWords: 50, require: [{ label: 'Conector de adición (also, in addition, furthermore, moreover)', any: ['also', 'in addition', 'furthermore', 'moreover', 'besides'] }, { label: 'Conector de contraste (but, however, although, nevertheless)', any: ['but', 'however', 'although', 'nevertheless', 'even though'] }, { label: 'Una herramienta o estrategia (flashcards, vocabulary, listen, read, practice…)', any: ['flashcard', 'vocabulary', 'listen', 'read', 'practice', 'review', 'app', 'podcast', 'tutor', 'notes'] }], model: 'Outside class, I review vocabulary with flashcards every morning. I also listen to short podcasts on the bus. In addition, I practice conversation with a classmate on Thursdays. However, I find grammar difficult, so I write example sentences in my notebook. Although it takes time, this routine helps me arrive prepared for class.' },
  { type: 'paragraph', level: 4, prompt: 'Explain what the flipped classroom is and one advantage and one disadvantage (60+ words).', minWords: 60, require: [{ label: 'Menciona "before class" / "at home"', any: ['before class', 'at home', 'beforehand', 'before the class'] }, { label: 'Ventaja (advantage, benefit, helps)', any: ['advantage', 'benefit', 'helps', 'useful', 'positive'] }, { label: 'Desventaja (disadvantage, problem, however, difficult)', any: ['disadvantage', 'problem', 'however', 'difficult', 'challenge', 'drawback'] }], model: 'In a flipped classroom, students study the content at home before class, for example with videos or digital tools. Class time is then used for practice and conversation. One advantage is that students can learn at their own pace and arrive prepared. However, a disadvantage is that if students do not prepare, they can feel lost during the activities.' },
  { type: 'paragraph', level: 5, prompt: 'Should students trust AI tutors? Write an argument (70+ words) with a claim, evidence and a counterargument.', minWords: 70, require: [{ label: 'Postura (I believe, I think, in my opinion)', any: ['i believe', 'i think', 'in my opinion', 'i would argue', 'i argue'] }, { label: 'Ejemplo o evidencia (for example, for instance)', any: ['for example', 'for instance', 'such as', 'evidence'] }, { label: 'Contraargumento (however, on the other hand, nevertheless, critics)', any: ['however', 'on the other hand', 'nevertheless', 'critics', 'although', 'some people'] }, { label: 'Conclusión (therefore, in conclusion, overall)', any: ['therefore', 'in conclusion', 'overall', 'to sum up', 'thus'] }], model: 'In my opinion, students can use AI tutors, but they should not trust them blindly. For example, a tutor can adapt explanations to your level and generate practice quizzes. However, AI answers can sound confident and still contain mistakes. Some people argue that this makes AI useless; nevertheless, comparing answers with course materials and the teacher solves the problem. Therefore, AI is a helpful tool when used critically.' }
] };

/* AI COMPARE — inspirado en la propuesta de Vicuna del PDF (comparar dos respuestas de IA
   y contrastarlas con los materiales del curso y el docente). Las "respuestas" son textos
   de ejemplo escritos para el juego, no salidas reales de ningún modelo. */
UVM.data.aicompare = { source: 'complementary', cases: [
  { prompt: 'Explain the use of Present Perfect vs. Past Simple', level: 3,
    A: 'Use the past simple for finished actions at a specific time: "I visited Oaxaca in 2022." Use the present perfect for experiences or actions connected to now, without a specific time: "I have visited Oaxaca twice."',
    B: 'The present perfect is the more formal version of the past simple, so you can use it in any situation. For example: "I have seen her yesterday at the library."',
    correct: 'A', error: 'B dice que son intercambiables y usa "have seen… yesterday": con un tiempo definido se usa past simple.',
    clarity: 'A', why: 'A da una regla y un ejemplo para cada tiempo.' },
  { prompt: 'When do I use "a" vs "an"?', level: 1,
    A: 'Use "an" before words that start with a vowel letter: an apple, an university, an hour.',
    B: 'It depends on the first SOUND: "an" before a vowel sound (an apple, an hour) and "a" before a consonant sound (a university, a book).',
    correct: 'B', error: 'A se basa en la letra y da "an university", que es incorrecto (university suena /ju/).',
    clarity: 'B', why: 'B explica el criterio real (el sonido) con contraejemplos.' },
  { prompt: 'Explain the first conditional', level: 3,
    A: 'First conditional: If + present simple, will + verb. It talks about real possibilities in the future. "If it rains, I will stay home."',
    B: 'First conditional: If + will, will + verb. Example: "If it will rain, I will stay home." It is used for future possibilities.',
    correct: 'A', error: 'B pone will después de if, un error muy común.',
    clarity: 'A', why: 'Ambas son cortas, pero solo A es correcta.' },
  { prompt: 'What is the difference between "make" and "do"?', level: 2,
    A: '"Do" is generally used for tasks and activities (do homework, do exercise) and "make" for creating or producing something (make a cake, make a decision). Some expressions must be memorized.',
    B: '"Make" and "do" mean exactly the same, so you can choose either. For example: "make homework" and "do a cake" are both correct.',
    correct: 'A', error: 'B dice que son iguales y da combinaciones incorrectas (make homework, do a cake).',
    clarity: 'A', why: 'A da la tendencia general y reconoce las excepciones.' },
  { prompt: 'Explain "since" and "for"', level: 4,
    A: 'Use "for" with a period of time (for three years) and "since" with the starting point (since 2021). Both are common with the present perfect.',
    B: '"For" and "since" are used with the present perfect. "Since" goes with periods, like "since three years," and "for" with dates, like "for Monday."',
    correct: 'A', error: 'B invierte las reglas: debe ser "for three years" y "since Monday".',
    clarity: 'A', why: 'A es directa y correcta.' },
  { prompt: 'How do I form questions in the past simple?', level: 2,
    A: 'Use did + subject + base verb: "Did you finish?" "Where did she go?" The main verb does not change to the past form.',
    B: 'Use did + subject + past verb: "Did you finished?" "Where did she went?" Both verbs show the past.',
    correct: 'A', error: 'B marca el pasado dos veces (did + finished). Solo did lleva el pasado.',
    clarity: 'A', why: 'A incluye la regla clave: el verbo principal queda en forma base.' },
  { prompt: 'Explain "much" vs "many"', level: 2,
    A: 'Use "many" with countable nouns (many books) and "much" with uncountable nouns (much time). In positive sentences, "a lot of" is often more natural.',
    B: '"Much" is used for big quantities and "many" for small ones: "much books," "many water."',
    correct: 'A', error: 'B confunde el criterio: depende de si el sustantivo es contable, no del tamaño.',
    clarity: 'A', why: 'A agrega un consejo de uso natural.' },
  { prompt: 'Is "people" singular or plural?', level: 1,
    A: '"People" is plural: "People are friendly here." The singular is "person."',
    B: '"People" is singular because it doesn\'t end in -s: "People is friendly here."',
    correct: 'A', error: 'B usa una regla falsa (terminar en -s) y produce "People is".',
    clarity: 'A', why: 'A da el singular correspondiente.' }
] };
