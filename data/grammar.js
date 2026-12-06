/* GRAMMAR — CONTENIDO COMPLEMENTARIO ORIGINAL.
   Los temas no se atribuyen a los PDF ni a Cambridge One. Única referencia documental:
   el PDF usa "Present Perfect vs Past Simple" como ejemplo para comparar explicaciones
   de IA (sección Vicuna); por eso existe la actividad AI Compare.
   exercises: { q: enunciado con ___, o: opciones, a: índice correcto, e: explicación }
   sentences: oraciones para Sentence Builder
   fix: { w: oración incorrecta, r: [correcciones aceptadas], e: nota } para Writing */
window.UVM = window.UVM || {}; UVM.data = UVM.data || {};
UVM.data.grammar = { source: 'complementary', topics: [
{
  id: 'present-simple', title: 'Present Simple', titleEs: 'Presente simple', level: 1,
  summary: 'Se usa para hábitos, rutinas, hechos generales y horarios.',
  formulas: ['I / You / We / They + verb → I study every day.', 'He / She / It + verb + -s / -es → She studies every day.', 'Negativo: do / does + not + verb → He doesn\'t work on Sundays.', 'Pregunta: Do / Does + sujeto + verb? → Do you live near campus?'],
  notes: ['Con he/she/it el verbo lleva -s: works, plays. Verbos en -s, -sh, -ch, -x, -o agregan -es: watches, goes.', 'Consonante + y → -ies: study → studies.', 'Después de does / doesn\'t el verbo va en forma base: Does she work? (no "works").', 'Adverbios de frecuencia van antes del verbo principal: I usually walk.'],
  examples: [['I take the bus to campus.', 'Tomo el autobús al campus.'], ['She teaches English on Mondays.', 'Ella enseña inglés los lunes.'], ['Water boils at 100 degrees.', 'El agua hierve a 100 grados.'], ['Does the library open at eight?', '¿La biblioteca abre a las ocho?']],
  mistakes: [['She work in a bank.', 'She works in a bank.', 'Falta la -s de tercera persona.'], ['Does he plays soccer?', 'Does he play soccer?', 'Después de does, verbo en forma base.']],
  exercises: [
    { q: 'My brother ___ in a hospital.', o: ['work', 'works', 'working', 'is work'], a: 1, e: 'Tercera persona singular (my brother = he) → works.' },
    { q: 'We ___ coffee in the morning.', o: ['drinks', 'drinking', 'drink', 'are drink'], a: 2, e: 'Con we el verbo va en forma base: drink.' },
    { q: '___ you speak French?', o: ['Does', 'Do', 'Are', 'Is'], a: 1, e: 'Preguntas con you usan do.' },
    { q: 'She ___ like spicy food.', o: ['don\'t', 'isn\'t', 'doesn\'t', 'not'], a: 2, e: 'Negativo de tercera persona: doesn\'t + verbo base.' },
    { q: 'The class ___ at nine o\'clock.', o: ['start', 'starts', 'is start', 'starting'], a: 1, e: 'Horarios usan presente simple; the class = it → starts.' },
    { q: 'He ___ his homework after dinner.', o: ['do', 'dos', 'does', 'doing'], a: 2, e: 'Do termina en -o → does.' },
    { q: 'I ___ late for class.', o: ['never am', 'am never', 'never be', 'be never'], a: 1, e: 'Con el verbo be, el adverbio de frecuencia va después: I am never late.' },
    { q: 'Does your sister ___ at UVM?', o: ['studies', 'studying', 'study', 'studys'], a: 2, e: 'Después de does → forma base: study.' }
  ],
  sentences: ['She usually studies in the library', 'We do not have class on Friday', 'Does the cafeteria open early', 'My classmate lives near the campus'],
  fix: [{ w: 'He go to the gym every day.', r: ['He goes to the gym every day.'], e: 'Tercera persona: goes.' }, { w: 'Do she like music?', r: ['Does she like music?'], e: 'Con she se usa does.' }]
},
{
  id: 'present-continuous', title: 'Present Continuous', titleEs: 'Presente continuo', level: 2,
  summary: 'Acciones que ocurren ahora, situaciones temporales y planes futuros acordados.',
  formulas: ['am / is / are + verb-ing → I am reading.', 'Negativo: am / is / are + not + verb-ing → They aren\'t listening.', 'Pregunta: Am / Is / Are + sujeto + verb-ing? → Are you working?'],
  notes: ['Verbos que terminan en -e pierden la e: write → writing.', 'Una vocal + consonante final tónica duplica: run → running, sit → sitting.', 'Verbos de estado (know, like, want, believe) normalmente NO usan -ing.', 'Planes acordados: I\'m meeting my tutor tomorrow.'],
  examples: [['I am studying for the test right now.', 'Estoy estudiando para el examen ahora mismo.'], ['They are living with their aunt this semester.', 'Están viviendo con su tía este semestre.'], ['We\'re having a party on Friday.', 'Vamos a hacer una fiesta el viernes.']],
  mistakes: [['I am know the answer.', 'I know the answer.', 'Know es verbo de estado.'], ['She studying now.', 'She is studying now.', 'Falta el auxiliar be.']],
  exercises: [
    { q: 'Look! It ___.', o: ['rains', 'is raining', 'rain', 'raining'], a: 1, e: 'Acción en este momento → is raining.' },
    { q: 'They ___ to the teacher right now.', o: ['are listening', 'listen', 'is listening', 'listening'], a: 0, e: 'They + are + -ing.' },
    { q: 'I ___ the answer.', o: ['am knowing', 'know', 'knowing', 'am know'], a: 1, e: 'Know es verbo de estado: presente simple.' },
    { q: '___ she working today?', o: ['Does', 'Do', 'Is', 'Are'], a: 2, e: 'She → is.' },
    { q: 'He is ___ an email.', o: ['writeing', 'writting', 'writing', 'write'], a: 2, e: 'Write pierde la e: writing.' },
    { q: 'We ___ a test tomorrow morning.', o: ['are having', 'have having', 'having', 'is having'], a: 0, e: 'Plan acordado → presente continuo.' },
    { q: 'Why ___ you laughing?', o: ['do', 'is', 'are', 'does'], a: 2, e: 'You → are.' },
    { q: 'The students ___ not sitting in the classroom.', o: ['is', 'are', 'do', 'am'], a: 1, e: 'The students = they → are.' }
  ],
  sentences: ['I am waiting for my classmate', 'Are you studying for the exam', 'They are not using their phones', 'She is meeting her tutor tomorrow'],
  fix: [{ w: 'She is study in the library.', r: ['She is studying in the library.'], e: 'Be + verbo con -ing.' }, { w: 'They watching a movie now.', r: ['They are watching a movie now.', 'They\'re watching a movie now.'], e: 'Falta are.' }]
},
{
  id: 'past-simple', title: 'Past Simple', titleEs: 'Pasado simple', level: 2,
  summary: 'Acciones terminadas en un momento definido del pasado.',
  formulas: ['Regulares: verb + -ed → I visited the museum.', 'Irregulares: forma propia → go → went, see → saw.', 'Negativo: did not (didn\'t) + verbo base → We didn\'t go.', 'Pregunta: Did + sujeto + verbo base? → Did you finish?'],
  notes: ['Marcadores típicos: yesterday, last week, in 2020, two days ago.', 'Después de did/didn\'t el verbo vuelve a la forma base.', 'Was / were es el pasado de be: I was tired; they were late.'],
  examples: [['I finished my essay last night.', 'Terminé mi ensayo anoche.'], ['We went to Coyoacán on Saturday.', 'Fuimos a Coyoacán el sábado.'], ['Did you see the announcement?', '¿Viste el anuncio?']],
  mistakes: [['I didn\'t went.', 'I didn\'t go.', 'Después de didn\'t, forma base.'], ['She buyed a book.', 'She bought a book.', 'Buy es irregular: bought.']],
  exercises: [
    { q: 'Yesterday I ___ my keys.', o: ['lose', 'losed', 'lost', 'losing'], a: 2, e: 'Lose es irregular: lost.' },
    { q: 'They ___ the movie last night.', o: ['watch', 'watched', 'watches', 'did watched'], a: 1, e: 'Regular: watched.' },
    { q: 'Did she ___ the bus?', o: ['took', 'takes', 'take', 'taking'], a: 2, e: 'Después de did → take.' },
    { q: 'We ___ at home yesterday.', o: ['was', 'were', 'are', 'did'], a: 1, e: 'Pasado de be con we → were.' },
    { q: 'He ___ come to class on Monday.', o: ['didn\'t', 'doesn\'t', 'wasn\'t', 'don\'t'], a: 0, e: 'Negativo en pasado: didn\'t + verbo base.' },
    { q: 'I ___ a great teacher two years ago.', o: ['meet', 'met', 'meeted', 'have met'], a: 1, e: 'Two years ago → pasado simple; meet → met.' },
    { q: 'Where ___ you go on vacation?', o: ['did', 'were', 'do', 'was'], a: 0, e: 'Pregunta en pasado con verbo principal: did.' },
    { q: 'The test ___ very difficult.', o: ['were', 'did', 'was', 'is been'], a: 2, e: 'The test = it → was.' }
  ],
  sentences: ['I visited my grandparents last weekend', 'Did you finish the reading', 'We did not understand the question', 'She wrote a long essay yesterday'],
  fix: [{ w: 'I goed to the library yesterday.', r: ['I went to the library yesterday.'], e: 'Go → went.' }, { w: 'Did you saw the email?', r: ['Did you see the email?'], e: 'Did + forma base.' }]
},
{
  id: 'past-continuous', title: 'Past Continuous', titleEs: 'Pasado continuo', level: 3,
  summary: 'Acciones en progreso en un momento del pasado, a menudo interrumpidas.',
  formulas: ['was / were + verb-ing → I was reading at 8 p.m.', 'Interrupción: past continuous + when + past simple → I was walking when it started to rain.', 'Acciones simultáneas: while + past continuous → While she was cooking, he was studying.'],
  notes: ['When suele ir con la acción corta (pasado simple).', 'While suele ir con la acción larga (pasado continuo).'],
  examples: [['I was sleeping when you called.', 'Estaba durmiendo cuando llamaste.'], ['They were playing soccer at five.', 'Estaban jugando fútbol a las cinco.']],
  mistakes: [['I was study when he arrived.', 'I was studying when he arrived.', 'Was + -ing.'], ['When I was arriving, they left.', 'When I arrived, they were leaving.', 'La acción corta va en pasado simple.']],
  exercises: [
    { q: 'At 9 p.m. I ___ TV.', o: ['watched', 'was watching', 'am watching', 'were watching'], a: 1, e: 'Acción en progreso en un momento del pasado.' },
    { q: 'They ___ when the teacher came in.', o: ['were talking', 'was talking', 'talked', 'are talking'], a: 0, e: 'They → were + -ing; acción interrumpida.' },
    { q: 'I was walking home when I ___ my friend.', o: ['was seeing', 'see', 'saw', 'seen'], a: 2, e: 'Acción corta que interrumpe → pasado simple.' },
    { q: '___ she was cooking, he set the table.', o: ['When', 'While', 'During', 'Because'], a: 1, e: 'While + acción larga.' },
    { q: 'What ___ you doing at midnight?', o: ['was', 'were', 'did', 'are'], a: 1, e: 'You → were.' },
    { q: 'It ___ raining when we left.', o: ['were', 'was', 'is', 'did'], a: 1, e: 'It → was.' },
    { q: 'He ___ not listening during the lecture.', o: ['was', 'were', 'did', 'is'], a: 0, e: 'He → was.' },
    { q: 'The phone rang while I ___ a shower.', o: ['took', 'was taking', 'take', 'were taking'], a: 1, e: 'Acción larga interrumpida → was taking.' }
  ],
  sentences: ['I was reading when the lights went out', 'They were studying while we were cooking', 'What were you doing yesterday at noon'],
  fix: [{ w: 'We was playing when it started to rain.', r: ['We were playing when it started to rain.'], e: 'We → were.' }]
},
{
  id: 'present-perfect', title: 'Present Perfect', titleEs: 'Presente perfecto', level: 4,
  summary: 'Conecta el pasado con el presente: experiencias, cambios y acciones sin tiempo definido. Comparado constantemente con el pasado simple.',
  formulas: ['have / has + participio → I have visited Oaxaca.', 'Negativo: haven\'t / hasn\'t + participio.', 'Pregunta: Have / Has + sujeto + participio? → Have you ever been abroad?', 'for + periodo (for two years) · since + punto de inicio (since 2024).'],
  notes: ['Present Perfect: tiempo NO definido o que sigue (ever, never, already, yet, just, for, since).', 'Past Simple: tiempo terminado y definido (yesterday, last year, in 2020, ago).', 'Compara: I have lost my keys (todavía no las tengo) / I lost my keys yesterday (dato terminado).'],
  examples: [['I have never eaten sushi.', 'Nunca he comido sushi.'], ['She has studied English for three years.', 'Ella ha estudiado inglés durante tres años.'], ['Have you finished the reading yet?', '¿Ya terminaste la lectura?']],
  mistakes: [['I have seen him yesterday.', 'I saw him yesterday.', 'Con yesterday usa pasado simple.'], ['She have finished.', 'She has finished.', 'Tercera persona: has.']],
  exercises: [
    { q: 'I ___ to London twice.', o: ['went', 'have been', 'have went', 'was'], a: 1, e: 'Experiencia sin tiempo definido → present perfect.' },
    { q: 'She ___ here since 2022.', o: ['works', 'has worked', 'worked', 'is work'], a: 1, e: 'Since + punto de inicio → present perfect.' },
    { q: 'We ___ the movie last Friday.', o: ['have seen', 'has seen', 'saw', 'seen'], a: 2, e: 'Last Friday = tiempo definido → past simple.' },
    { q: 'Have you ___ finished?', o: ['yet', 'already', 'since', 'ago'], a: 1, e: 'Already va entre have y el participio en preguntas de sorpresa / afirmaciones.' },
    { q: 'He hasn\'t called me ___.', o: ['already', 'yet', 'ago', 'since'], a: 1, e: 'Yet al final en negativas y preguntas.' },
    { q: 'I have known her ___ ten years.', o: ['since', 'for', 'ago', 'during'], a: 1, e: 'For + periodo de tiempo.' },
    { q: '___ you ever tried mole?', o: ['Did', 'Have', 'Has', 'Do'], a: 1, e: 'Ever + experiencia → Have you ever...?' },
    { q: 'They ___ their project two days ago.', o: ['have finished', 'finished', 'has finished', 'finish'], a: 1, e: 'Ago = pasado definido → past simple.' }
  ],
  sentences: ['I have already finished my homework', 'Have you ever studied abroad', 'She has lived here for five years', 'We have not seen the new library yet'],
  fix: [{ w: 'I have visited Puebla last year.', r: ['I visited Puebla last year.'], e: 'Last year → pasado simple.' }, { w: 'He has went home.', r: ['He has gone home.'], e: 'Participio de go: gone.' }]
},
{
  id: 'future-forms', title: 'Future Forms', titleEs: 'Formas de futuro', level: 3,
  summary: 'Will, be going to y presente continuo para hablar del futuro.',
  formulas: ['will + verbo → decisiones espontáneas, predicciones, promesas: I\'ll help you.', 'be going to + verbo → planes e intenciones; predicción con evidencia: Look at the clouds, it\'s going to rain.', 'present continuous → acuerdos fijos: I\'m seeing the doctor at 5.'],
  notes: ['Will no lleva "to": I will go (no "will to go").', 'Won\'t = will not.'],
  examples: [['I think it will be sunny tomorrow.', 'Creo que mañana hará sol.'], ['We are going to study together tonight.', 'Vamos a estudiar juntos esta noche.'], ['The phone is ringing. — I\'ll answer it!', 'Suena el teléfono. — ¡Yo contesto!']],
  mistakes: [['I will to call you.', 'I will call you.', 'Will + verbo sin to.'], ['She going to travel.', 'She is going to travel.', 'Falta is.']],
  exercises: [
    { q: 'I\'m thirsty. — I ___ get you some water.', o: ['am going to', 'will', 'am getting', 'going'], a: 1, e: 'Decisión espontánea → will.' },
    { q: 'Look at that sky! It ___ rain.', o: ['will', 'is going to', 'rains', 'is raining to'], a: 1, e: 'Predicción con evidencia → going to.' },
    { q: 'We ___ meet the coordinator at 10 tomorrow; it\'s arranged.', o: ['are meeting', 'meet', 'will to meet', 'meeting'], a: 0, e: 'Acuerdo fijo → presente continuo.' },
    { q: 'I promise I ___ tell anyone.', o: ['won\'t', 'am not going', 'don\'t', 'not will'], a: 0, e: 'Promesa → will / won\'t.' },
    { q: 'She ___ study medicine next year. She has decided.', o: ['will to', 'is going to', 'going to', 'goes to'], a: 1, e: 'Plan decidido → going to.' },
    { q: 'Do you think they ___ win?', o: ['will', 'are', 'going to', 'do'], a: 0, e: 'Opinión / predicción → will.' },
    { q: '___ you going to come to the festival?', o: ['Will', 'Are', 'Do', 'Is'], a: 1, e: 'Are you going to...?' },
    { q: 'He ___ probably arrive late.', o: ['is', 'will', 'going', 'does'], a: 1, e: 'Will + probably.' }
  ],
  sentences: ['I am going to practice every day', 'I think you will pass the exam', 'We are meeting the tutor on Monday'],
  fix: [{ w: 'They will to travel in July.', r: ['They will travel in July.'], e: 'Sin to después de will.' }]
},
{
  id: 'modal-verbs', title: 'Modal Verbs', titleEs: 'Verbos modales', level: 3,
  summary: 'Can, could, should, must, have to, might, may: habilidad, permiso, consejo, obligación y posibilidad.',
  formulas: ['modal + verbo base (sin to) → You should rest.', 'can / could → habilidad, permiso, peticiones.', 'should → consejo · must / have to → obligación · mustn\'t → prohibición.', 'might / may → posibilidad · don\'t have to → no es necesario.'],
  notes: ['Los modales no llevan -s en tercera persona: She can swim.', 'Mustn\'t (prohibido) ≠ don\'t have to (no es necesario).'],
  examples: [['You should review your notes before class.', 'Deberías repasar tus apuntes antes de clase.'], ['Students must show their ID.', 'Los estudiantes deben mostrar su credencial.'], ['It might rain later.', 'Podría llover más tarde.']],
  mistakes: [['She cans speak English.', 'She can speak English.', 'Los modales no llevan -s.'], ['You should to sleep more.', 'You should sleep more.', 'Sin to.']],
  exercises: [
    { q: 'You look tired. You ___ go to bed early.', o: ['should', 'must to', 'can to', 'might to'], a: 0, e: 'Consejo → should.' },
    { q: 'You ___ smoke inside the building. It\'s forbidden.', o: ['don\'t have to', 'mustn\'t', 'shouldn\'t to', 'might not'], a: 1, e: 'Prohibición → mustn\'t.' },
    { q: 'It\'s Saturday. I ___ wake up early.', o: ['mustn\'t', 'don\'t have to', 'can\'t to', 'couldn\'t'], a: 1, e: 'No es necesario → don\'t have to.' },
    { q: '___ I open the window?', o: ['Must', 'Can', 'Should to', 'Have'], a: 1, e: 'Pedir permiso → Can I...?' },
    { q: 'She ___ play the piano when she was six.', o: ['can', 'could', 'might', 'must'], a: 1, e: 'Habilidad en el pasado → could.' },
    { q: 'Take an umbrella. It ___ rain.', o: ['might', 'must', 'should to', 'has'], a: 0, e: 'Posibilidad → might.' },
    { q: 'He ___ speak three languages.', o: ['cans', 'can', 'can to', 'is can'], a: 1, e: 'Can sin -s.' },
    { q: 'All students ___ wear their ID on campus.', o: ['have to', 'might', 'could', 'has to'], a: 0, e: 'Obligación con sujeto plural → have to.' }
  ],
  sentences: ['You should practice speaking every day', 'Can I borrow your notes', 'Students must arrive on time'],
  fix: [{ w: 'He musts finish the project.', r: ['He must finish the project.', 'He has to finish the project.'], e: 'Los modales no llevan -s.' }]
},
{
  id: 'comparatives', title: 'Comparatives & Superlatives', titleEs: 'Comparativos y superlativos', level: 2,
  summary: 'Comparar dos cosas o destacar una entre varias.',
  formulas: ['Corto: adj + -er + than → taller than · the + adj + -est → the tallest.', 'Largo: more + adj + than → more interesting than · the most + adj → the most interesting.', 'Irregulares: good → better → the best · bad → worse → the worst · far → farther → the farthest.', 'Igualdad: as + adj + as → as fast as.'],
  notes: ['Consonante + y → -ier: easy → easier.', 'CVC → duplica: big → bigger.'],
  examples: [['The library is quieter than the cafeteria.', 'La biblioteca es más silenciosa que la cafetería.'], ['This is the most difficult exam of the year.', 'Este es el examen más difícil del año.'], ['My English is better than last year.', 'Mi inglés es mejor que el año pasado.']],
  mistakes: [['more easier', 'easier', 'No combines more con -er.'], ['the most good', 'the best', 'Good es irregular.']],
  exercises: [
    { q: 'This book is ___ than that one.', o: ['more interesting', 'interestinger', 'most interesting', 'more interestinger'], a: 0, e: 'Adjetivo largo → more ... than.' },
    { q: 'Mount Everest is ___ mountain in the world.', o: ['the higher', 'the highest', 'highest', 'the most high'], a: 1, e: 'Superlativo corto → the highest.' },
    { q: 'Today is ___ than yesterday.', o: ['hoter', 'hotter', 'more hot', 'hottest'], a: 1, e: 'CVC → hotter.' },
    { q: 'She is the ___ student in the class.', o: ['better', 'goodest', 'best', 'most good'], a: 2, e: 'Good → the best.' },
    { q: 'My commute is ___ than yours.', o: ['badder', 'worse', 'worst', 'more bad'], a: 1, e: 'Bad → worse.' },
    { q: 'English is ___ than I thought.', o: ['easyer', 'more easy', 'easier', 'easiest'], a: 2, e: 'Easy → easier.' },
    { q: 'He is as tall ___ his father.', o: ['than', 'as', 'like', 'that'], a: 1, e: 'Igualdad: as ... as.' },
    { q: 'It was ___ day of my life.', o: ['the most happy', 'the happiest', 'happier', 'the happier'], a: 1, e: 'Happy → the happiest.' }
  ],
  sentences: ['The library is quieter than the cafeteria', 'This is the best class of the semester', 'My new phone is more expensive than my old one'],
  fix: [{ w: 'This exercise is more easier than the last one.', r: ['This exercise is easier than the last one.'], e: 'No uses more con -er.' }]
},
{
  id: 'articles', title: 'Articles', titleEs: 'Artículos (a, an, the)', level: 1,
  summary: 'A / an para algo no específico; the para algo específico o ya mencionado; sin artículo en generalizaciones.',
  formulas: ['a + sonido consonante → a book, a university', 'an + sonido vocal → an apple, an hour', 'the → específico, único o mencionado: the sun, the teacher of this class', 'Ø (sin artículo) → plurales e incontables en general: Students need sleep.'],
  notes: ['Importa el sonido, no la letra: a university (/ju/), an hour (h muda).', 'Profesiones: She is a doctor (en español no se usa artículo).'],
  examples: [['I have a question.', 'Tengo una pregunta.'], ['The question you asked is interesting.', 'La pregunta que hiciste es interesante.'], ['She is an engineer.', 'Ella es ingeniera.']],
  mistakes: [['She is engineer.', 'She is an engineer.', 'Profesiones llevan a/an.'], ['The life is beautiful.', 'Life is beautiful.', 'Generalización sin artículo.']],
  exercises: [
    { q: 'I need ___ umbrella.', o: ['a', 'an', 'the', '—'], a: 1, e: 'Umbrella empieza con sonido vocal → an.' },
    { q: 'He studies at ___ university in Mexico City.', o: ['an', 'a', 'the', '—'], a: 1, e: 'University suena /ju/ → a.' },
    { q: '___ sun rises in the east.', o: ['A', 'An', 'The', '—'], a: 2, e: 'Único → the.' },
    { q: 'My mother is ___ nurse.', o: ['—', 'the', 'a', 'an'], a: 2, e: 'Profesión → a.' },
    { q: 'I waited for ___ hour.', o: ['a', 'an', 'the', '—'], a: 1, e: 'Hour tiene h muda → an.' },
    { q: '___ music helps me relax.', o: ['The', 'A', 'An', '—'], a: 3, e: 'Generalización con incontable → sin artículo.' },
    { q: 'I bought a book. ___ book is about history.', o: ['A', 'The', 'An', '—'], a: 1, e: 'Ya mencionado → the.' },
    { q: 'Can you play ___ guitar?', o: ['a', 'the', 'an', '—'], a: 1, e: 'Instrumentos musicales → the.' }
  ],
  sentences: ['She is an excellent teacher', 'The library closes at nine', 'I have a question about the homework'],
  fix: [{ w: 'He is a engineer.', r: ['He is an engineer.'], e: 'Sonido vocal → an.' }]
},
{
  id: 'prepositions', title: 'Prepositions', titleEs: 'Preposiciones de tiempo y lugar', level: 1,
  summary: 'In, on, at para tiempo y lugar, y otras preposiciones de ubicación.',
  formulas: ['Tiempo: at + hora (at 7:00) · on + día/fecha (on Monday) · in + mes/año/parte del día (in May, in the morning)', 'Lugar: at + punto (at the bus stop) · on + superficie (on the table) · in + espacio cerrado (in the classroom)', 'Otras: next to, between, behind, in front of, across from, under, above'],
  notes: ['Excepción: at night, at the weekend (UK) / on the weekend (US).', 'Arrive in + ciudad / arrive at + lugar concreto.'],
  examples: [['The exam is on Friday at ten.', 'El examen es el viernes a las diez.'], ['My keys are in my backpack.', 'Mis llaves están en mi mochila.'], ['The café is between the bank and the library.', 'El café está entre el banco y la biblioteca.']],
  mistakes: [['in Monday', 'on Monday', 'Días → on.'], ['at the morning', 'in the morning', 'Partes del día → in (excepto at night).']],
  exercises: [
    { q: 'The class starts ___ 8 a.m.', o: ['in', 'on', 'at', 'by'], a: 2, e: 'Hora → at.' },
    { q: 'My birthday is ___ March.', o: ['in', 'on', 'at', 'for'], a: 0, e: 'Mes → in.' },
    { q: 'We have English ___ Tuesdays.', o: ['in', 'at', 'on', 'by'], a: 2, e: 'Días → on.' },
    { q: 'I study better ___ night.', o: ['in', 'on', 'at', 'during'], a: 2, e: 'Expresión fija: at night.' },
    { q: 'Your phone is ___ the desk.', o: ['on', 'at', 'in', 'of'], a: 0, e: 'Superficie → on.' },
    { q: 'Wait for me ___ the bus stop.', o: ['in', 'on', 'at', 'to'], a: 2, e: 'Punto específico → at.' },
    { q: 'The pharmacy is ___ the bank and the café.', o: ['among', 'between', 'next', 'across'], a: 1, e: 'Entre dos cosas → between.' },
    { q: 'She was born ___ 2006.', o: ['on', 'at', 'in', 'since'], a: 2, e: 'Año → in.' }
  ],
  sentences: ['The exam is on Monday at nine', 'My notebook is in my backpack', 'The cafeteria is next to the library'],
  fix: [{ w: 'I have class in Monday.', r: ['I have class on Monday.'], e: 'Días → on.' }]
},
{
  id: 'pronouns', title: 'Pronouns', titleEs: 'Pronombres', level: 1,
  summary: 'Pronombres sujeto, objeto, posesivos y reflexivos.',
  formulas: ['Sujeto: I, you, he, she, it, we, they', 'Objeto: me, you, him, her, it, us, them', 'Adjetivo posesivo: my, your, his, her, its, our, their (+ sustantivo)', 'Pronombre posesivo: mine, yours, his, hers, ours, theirs (sin sustantivo)', 'Reflexivo: myself, yourself, himself, herself, itself, ourselves, themselves'],
  notes: ['En inglés el sujeto es obligatorio: It is raining (no "Is raining").', 'His = de él, her = de ella: el posesivo concuerda con el poseedor.'],
  examples: [['She called me yesterday.', 'Ella me llamó ayer.'], ['This notebook is mine.', 'Este cuaderno es mío.'], ['They did it themselves.', 'Lo hicieron ellos mismos.']],
  mistakes: [['Is very interesting.', 'It is very interesting.', 'El sujeto es obligatorio.'], ['Me and him went.', 'He and I went.', 'Sujeto → pronombres sujeto.']],
  exercises: [
    { q: 'Can you help ___?', o: ['I', 'me', 'my', 'mine'], a: 1, e: 'Objeto → me.' },
    { q: 'This is my sister\'s bag. It\'s ___.', o: ['her', 'hers', 'she', 'herself'], a: 1, e: 'Pronombre posesivo sin sustantivo → hers.' },
    { q: 'The students did the project by ___.', o: ['themselves', 'theirs', 'them', 'theirselves'], a: 0, e: 'Reflexivo plural → themselves.' },
    { q: '___ is raining.', o: ['He', 'It', 'This', '—'], a: 1, e: 'Sujeto impersonal → it.' },
    { q: 'My brother lost ___ wallet.', o: ['her', 'its', 'his', 'him'], a: 2, e: 'Poseedor masculino → his.' },
    { q: 'We invited ___ to the party.', o: ['they', 'their', 'them', 'theirs'], a: 2, e: 'Objeto → them.' },
    { q: 'Is this pen ___ or mine?', o: ['your', 'yours', 'you', 'yourself'], a: 1, e: 'Sin sustantivo → yours.' },
    { q: 'The dog hurt ___ leg.', o: ['it\'s', 'its', 'his', 'it'], a: 1, e: 'Posesivo de it → its (sin apóstrofo).' }
  ],
  sentences: ['She explained it to us', 'This laptop is not mine', 'They introduced themselves in English'],
  fix: [{ w: 'Is a beautiful day.', r: ['It is a beautiful day.', 'It\'s a beautiful day.'], e: 'Falta el sujeto it.' }]
},
{
  id: 'conditionals', title: 'Conditionals', titleEs: 'Condicionales', level: 4,
  summary: 'Condicional cero, primero, segundo y tercero.',
  formulas: ['Zero: If + present, present → If you heat ice, it melts.', 'First: If + present, will + verbo → If I study, I will pass.', 'Second: If + past, would + verbo → If I had time, I would travel.', 'Third: If + had + participio, would have + participio → If I had studied, I would have passed.'],
  notes: ['En la cláusula con if no se usa will: If it rains (no "If it will rain").', 'En el segundo condicional se puede usar were con todos: If I were you...'],
  examples: [['If you mix red and white, you get pink.', 'Si mezclas rojo y blanco, obtienes rosa.'], ['If it rains, we will stay inside.', 'Si llueve, nos quedaremos adentro.'], ['If I were you, I would talk to the tutor.', 'Yo que tú, hablaría con el tutor.']],
  mistakes: [['If it will rain, I will stay.', 'If it rains, I will stay.', 'No uses will después de if.'], ['If I would have money...', 'If I had money...', 'Segundo condicional: pasado después de if.']],
  exercises: [
    { q: 'If you ___ water to 100°C, it boils.', o: ['heat', 'will heat', 'heated', 'would heat'], a: 0, e: 'Verdad general → zero conditional.' },
    { q: 'If I ___ time tomorrow, I will call you.', o: ['will have', 'have', 'had', 'would have'], a: 1, e: 'First conditional: if + present.' },
    { q: 'If I won the lottery, I ___ a house.', o: ['will buy', 'buy', 'would buy', 'bought'], a: 2, e: 'Second conditional → would + verbo.' },
    { q: 'If I ___ you, I would apologize.', o: ['am', 'were', 'will be', 'be'], a: 1, e: 'If I were you (consejo).' },
    { q: 'If she had studied, she ___ passed.', o: ['would have', 'will have', 'would', 'had'], a: 0, e: 'Third conditional → would have + participio.' },
    { q: 'We will miss the bus if we ___ now.', o: ['don\'t leave', 'won\'t leave', 'didn\'t leave', 'not leave'], a: 0, e: 'Cláusula if en presente.' },
    { q: 'What would you do if you ___ fluent in English?', o: ['are', 'will be', 'were', 'have been'], a: 2, e: 'Hipótesis → were.' },
    { q: 'If they had left earlier, they ___ late.', o: ['wouldn\'t be', 'wouldn\'t have been', 'won\'t be', 'weren\'t'], a: 1, e: 'Third conditional negativo.' }
  ],
  sentences: ['If I practice every day I will improve', 'If I had more time I would read more', 'If you heat ice it melts'],
  fix: [{ w: 'If it will rain, we will cancel the trip.', r: ['If it rains, we will cancel the trip.', 'If it rains, we\'ll cancel the trip.'], e: 'Después de if, presente.' }]
},
{
  id: 'sentence-structure', title: 'Sentence Structure', titleEs: 'Estructura de la oración y conectores', level: 5,
  summary: 'Orden de palabras (S + V + O + lugar + tiempo), cláusulas relativas y conectores.',
  formulas: ['Sujeto + verbo + objeto + lugar + tiempo → I met my tutor in the library yesterday.', 'Adjetivo antes del sustantivo → a difficult exam.', 'Relativas: who (personas), which (cosas), that (ambos), where (lugares)', 'Conectores: because, although, however, therefore, so, while'],
  notes: ['However va al inicio con coma: However, the results were different.', 'Although + oración completa: Although it was late, we continued.'],
  examples: [['The student who sits next to me is from Brazil.', 'El estudiante que se sienta junto a mí es de Brasil.'], ['I was tired; however, I finished the essay.', 'Estaba cansado; sin embargo, terminé el ensayo.'], ['This is the café where we study.', 'Este es el café donde estudiamos.']],
  mistakes: [['I like very much English.', 'I like English very much.', 'El objeto va justo después del verbo.'], ['a exam difficult', 'a difficult exam', 'El adjetivo va antes.']],
  exercises: [
    { q: 'The teacher ___ helped me is very patient.', o: ['which', 'who', 'where', 'whose'], a: 1, e: 'Persona → who.' },
    { q: 'That is the building ___ I have my classes.', o: ['which', 'who', 'where', 'what'], a: 2, e: 'Lugar → where.' },
    { q: 'It was raining; ___, we went for a walk.', o: ['because', 'however', 'so', 'although'], a: 1, e: 'Contraste entre oraciones → however.' },
    { q: '___ she was tired, she kept studying.', o: ['Although', 'However', 'Because', 'So'], a: 0, e: 'Although + oración.' },
    { q: 'Choose the correct order:', o: ['I speak very well English.', 'I speak English very well.', 'I very well speak English.', 'Very well I speak English.'], a: 1, e: 'Verbo + objeto + adverbio.' },
    { q: 'He studied hard, ___ he passed.', o: ['so', 'because', 'although', 'while'], a: 0, e: 'Resultado → so.' },
    { q: 'The book ___ you lent me is great.', o: ['who', 'which', 'where', 'whom'], a: 1, e: 'Cosa → which / that.' },
    { q: 'Choose the correct order:', o: ['She has a red new car.', 'She has a new red car.', 'She has a car new red.', 'She has new a red car.'], a: 1, e: 'Orden de adjetivos: edad antes que color.' }
  ],
  sentences: ['I met my tutor in the library yesterday', 'The student who helped me is very kind', 'Although it was late we finished the project'],
  fix: [{ w: 'I like very much the English class.', r: ['I like the English class very much.', 'I really like the English class.'], e: 'Objeto después del verbo.' }]
},
{
  id: 'questions', title: 'Question Formation', titleEs: 'Formación de preguntas', level: 1,
  summary: 'Preguntas de sí/no y preguntas con wh- usando auxiliares.',
  formulas: ['Auxiliar + sujeto + verbo → Do you like it? / Is she here? / Can you help?', 'Wh- + auxiliar + sujeto + verbo → Where do you live? / What are you doing?', 'Pregunta de sujeto (sin auxiliar) → Who called you?'],
  notes: ['Wh-words: what, where, when, who, why, how, which, whose, how much, how many, how often.', 'En preguntas de sujeto no se usa do: Who wrote this? (no "Who did write").'],
  examples: [['Where do you study?', '¿Dónde estudias?'], ['How often do you practice?', '¿Con qué frecuencia practicas?'], ['Who teaches this class?', '¿Quién da esta clase?']],
  mistakes: [['Where you live?', 'Where do you live?', 'Falta el auxiliar.'], ['What time the class starts?', 'What time does the class start?', 'Auxiliar does + base.']],
  exercises: [
    { q: '___ do you live?', o: ['What', 'Where', 'Who', 'Whose'], a: 1, e: 'Lugar → where.' },
    { q: 'How ___ do you go to the gym?', o: ['much', 'many', 'often', 'long'], a: 2, e: 'Frecuencia → how often.' },
    { q: 'What time ___ the library close?', o: ['do', 'does', 'is', 'are'], a: 1, e: 'The library = it → does.' },
    { q: '___ is your favorite subject?', o: ['What', 'Where', 'Who', 'How'], a: 0, e: 'Cosa → what.' },
    { q: 'Who ___ this essay?', o: ['did write', 'wrote', 'does wrote', 'writed'], a: 1, e: 'Pregunta de sujeto → sin did.' },
    { q: '___ you ever been to Oaxaca?', o: ['Did', 'Have', 'Do', 'Are'], a: 1, e: 'Ever + experiencia → Have you ever been...?' },
    { q: 'How ___ students are in your class?', o: ['much', 'many', 'often', 'long'], a: 1, e: 'Contables → how many.' },
    { q: '___ backpack is this?', o: ['Who', 'Whose', 'Who\'s', 'Which'], a: 1, e: 'Posesión → whose.' }
  ],
  sentences: ['Where do you usually study', 'How often do you practice English', 'What time does the class start'],
  fix: [{ w: 'Where you are from?', r: ['Where are you from?'], e: 'Inversión: are + you.' }, { w: 'What you did yesterday?', r: ['What did you do yesterday?'], e: 'Did + sujeto + verbo base.' }]
}
] };
