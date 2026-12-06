/* DIALOGUE SIMULATOR + SMALL TALK DEL CAMPUS — CONTENIDO COMPLEMENTARIO ORIGINAL.
   Puntuación de opciones: 2 = natural y correcta, 1 = comprensible pero mejorable, 0 = incorrecta o inapropiada. */
window.UVM = window.UVM || {}; UVM.data = UVM.data || {};
UVM.data.dialogues = { source: 'complementary', scenarios: [
{
  id: 'd1', level: 1, title: 'Meeting a Classmate', titleEs: 'Conocer a un compañero', partner: 'Compañero de clase', setting: 'English Classroom',
  turns: [
    { npc: 'Hi! I don\'t think we\'ve met. I\'m in your English class.', es: '¡Hola! Creo que no nos conocemos. Estoy en tu clase de inglés.', o: [
      { t: 'Hi! Nice to meet you. I\'m new here.', es: '¡Hola! Mucho gusto. Soy nuevo aquí.', s: 2, fb: 'Saludo natural y amable.' },
      { t: 'Yes. Class.', es: 'Sí. Clase.', s: 1, fb: 'Se entiende, pero es demasiado corto para una presentación.' },
      { t: 'I am fine, thank you.', es: 'Estoy bien, gracias.', s: 0, fb: 'No te preguntó cómo estás; responde al saludo y preséntate.' }] },
    { npc: 'Nice to meet you too! Where are you from?', es: '¡Igualmente! ¿De dónde eres?', o: [
      { t: 'I\'m from Mexico City. And you?', es: 'Soy de la Ciudad de México. ¿Y tú?', s: 2, fb: 'Respondes y devuelves la pregunta: excelente.' },
      { t: 'I from Mexico City.', es: 'Yo de la Ciudad de México.', s: 1, fb: 'Falta el verbo be: I\'m from...' },
      { t: 'I go to Mexico City.', es: 'Voy a la Ciudad de México.', s: 0, fb: '"Where are you from?" pregunta tu origen: I\'m from...' }] },
    { npc: 'I\'m from Guadalajara. What do you think of the campus so far?', es: 'Soy de Guadalajara. ¿Qué te parece el campus hasta ahora?', o: [
      { t: 'I really like it. The library is amazing.', es: 'Me gusta mucho. La biblioteca es increíble.', s: 2, fb: 'Opinión clara con un detalle.' },
      { t: 'It\'s good.', es: 'Está bien.', s: 1, fb: 'Correcto, pero agrega un detalle para mantener la conversación.' },
      { t: 'I think so far.', es: 'Pienso hasta ahora.', s: 0, fb: 'No responde la pregunta. Usa: I like it / It\'s great because...' }] },
    { npc: 'Do you want to study together before the next class?', es: '¿Quieres que estudiemos juntos antes de la próxima clase?', o: [
      { t: 'Sure! How about Tuesday at the library?', es: '¡Claro! ¿Qué tal el martes en la biblioteca?', s: 2, fb: 'Aceptas y propones un plan concreto.' },
      { t: 'Yes, I want.', es: 'Sí, quiero.', s: 1, fb: 'Más natural: Yes, I\'d like that / Sure!' },
      { t: 'No, thank you, I am student.', es: 'No, gracias, soy estudiante.', s: 0, fb: 'Respuesta incoherente y falta el artículo: a student.' }] }
  ], end: 'Great! See you on Tuesday, then.', endEs: '¡Genial! Nos vemos el martes entonces.'
},
{
  id: 'd2', level: 1, title: 'At the Library Desk', titleEs: 'En el mostrador de la biblioteca', partner: 'Bibliotecaria', setting: 'Reading Library',
  turns: [
    { npc: 'Good afternoon. Can I help you?', es: 'Buenas tardes. ¿Puedo ayudarte?', o: [
      { t: 'Yes, please. I\'m looking for an English grammar book.', es: 'Sí, por favor. Busco un libro de gramática inglesa.', s: 2, fb: 'Petición clara y educada.' },
      { t: 'Give me a grammar book.', es: 'Dame un libro de gramática.', s: 1, fb: 'Correcto, pero suena brusco. Agrega please o usa Could I...?' },
      { t: 'Good afternoon, I help you.', es: 'Buenas tardes, yo te ayudo.', s: 0, fb: 'Ella te ofrece ayuda; tú debes decir qué necesitas.' }] },
    { npc: 'Sure. Do you want a book for beginners or for advanced students?', es: 'Claro. ¿Quieres un libro para principiantes o para avanzados?', o: [
      { t: 'For beginners, please.', es: 'Para principiantes, por favor.', s: 2, fb: 'Respuesta precisa.' },
      { t: 'Beginners advanced.', es: 'Principiantes avanzados.', s: 0, fb: 'Elige una opción.' },
      { t: 'I think for beginners is better.', es: 'Creo que para principiantes es mejor.', s: 1, fb: 'Se entiende; más natural: I think a book for beginners is better.' }] },
    { npc: 'Here you are. You can borrow it for two weeks. Do you have your student ID?', es: 'Aquí tienes. Puedes llevártelo dos semanas. ¿Traes tu credencial?', o: [
      { t: 'Yes, here it is.', es: 'Sí, aquí está.', s: 2, fb: 'Perfecto.' },
      { t: 'Yes, here is it.', es: 'Sí, aquí está.', s: 1, fb: 'Orden correcto: here it is.' },
      { t: 'Two weeks is a lot.', es: 'Dos semanas es mucho.', s: 0, fb: 'No responde la pregunta sobre la credencial.' }] }
  ], end: 'Perfect. Please return it by the 15th. Enjoy!', endEs: 'Perfecto. Por favor devuélvelo antes del día 15. ¡Disfrútalo!'
},
{
  id: 'd3', level: 2, title: 'Ordering Lunch', titleEs: 'Pedir la comida', partner: 'Cajero de la cafetería', setting: 'Cafeteria',
  turns: [
    { npc: 'Hi! What would you like?', es: '¡Hola! ¿Qué te gustaría?', o: [
      { t: 'I\'d like the vegetarian burger, please.', es: 'Quisiera la hamburguesa vegetariana, por favor.', s: 2, fb: 'I\'d like... es la forma educada estándar.' },
      { t: 'I want burger.', es: 'Quiero hamburguesa.', s: 1, fb: 'Falta el artículo y suena directo: I\'d like a burger.' },
      { t: 'I like burgers very much.', es: 'Me gustan mucho las hamburguesas.', s: 0, fb: 'Expresa gusto general, no un pedido. Usa I\'d like...' }] },
    { npc: 'Would you like fries with that?', es: '¿Quieres papas con eso?', o: [
      { t: 'No, thanks. Just a salad on the side.', es: 'No, gracias. Solo una ensalada de acompañamiento.', s: 2, fb: 'Rechazo educado y alternativa.' },
      { t: 'No.', es: 'No.', s: 1, fb: 'Correcto pero seco: No, thanks.' },
      { t: 'Yes, I would like with that.', es: 'Sí, me gustaría con eso.', s: 0, fb: 'Incompleto: Yes, I\'d like some fries, please.' }] },
    { npc: 'Anything to drink?', es: '¿Algo de tomar?', o: [
      { t: 'A bottle of water, please. How much is it all together?', es: 'Una botella de agua, por favor. ¿Cuánto es todo?', s: 2, fb: 'Pides y preguntas el total: muy natural.' },
      { t: 'Water. How many is it?', es: 'Agua. ¿Cuántos es?', s: 1, fb: 'Para precios: How much is it?' },
      { t: 'I am drinking.', es: 'Estoy bebiendo.', s: 0, fb: 'No responde a la oferta.' }] },
    { npc: 'That\'s ninety pesos. For here or to go?', es: 'Son noventa pesos. ¿Para aquí o para llevar?', o: [
      { t: 'For here, please. Can I pay by card?', es: 'Para aquí, por favor. ¿Puedo pagar con tarjeta?', s: 2, fb: 'Excelente.' },
      { t: 'Here.', es: 'Aquí.', s: 1, fb: 'Se entiende; más completo: For here, please.' },
      { t: 'To go here.', es: 'Para llevar aquí.', s: 0, fb: 'Contradictorio: elige for here o to go.' }] }
  ], end: 'Sure, card is fine. Enjoy your meal!', endEs: 'Claro, con tarjeta está bien. ¡Buen provecho!'
},
{
  id: 'd4', level: 2, title: 'Helping an Exchange Student', titleEs: 'Ayudar a un estudiante de intercambio', partner: 'Estudiante de intercambio', setting: 'Main Campus',
  turns: [
    { npc: 'Excuse me, I\'m lost. Where is the Grammar Library?', es: 'Disculpa, estoy perdido. ¿Dónde está la Grammar Library?', o: [
      { t: 'It\'s next to the English Classroom. Go straight and turn left.', es: 'Está junto al English Classroom. Sigue derecho y da vuelta a la izquierda.', s: 2, fb: 'Indicaciones claras.' },
      { t: 'Is there, left.', es: 'Está ahí, izquierda.', s: 1, fb: 'Usa it\'s y una indicación completa: It\'s over there, on the left.' },
      { t: 'You are lost.', es: 'Estás perdido.', s: 0, fb: 'Repite el problema, no ayuda.' }] },
    { npc: 'Thanks! Is it far from here?', es: '¡Gracias! ¿Está lejos de aquí?', o: [
      { t: 'Not really. It\'s about a two-minute walk.', es: 'No mucho. Está como a dos minutos caminando.', s: 2, fb: 'Respuesta natural con dato útil.' },
      { t: 'No far.', es: 'No lejos.', s: 1, fb: 'Mejor: It\'s not far.' },
      { t: 'Yes, it\'s near.', es: 'Sí, está cerca.', s: 0, fb: 'Contradice: "Yes" significaría que sí está lejos.' }] },
    { npc: 'Great. By the way, how long have you studied here?', es: 'Genial. Por cierto, ¿cuánto tiempo llevas estudiando aquí?', o: [
      { t: 'I\'ve studied here since August.', es: 'He estudiado aquí desde agosto.', s: 2, fb: 'Present perfect + since: correcto.' },
      { t: 'I study here since August.', es: 'Estudio aquí desde agosto.', s: 1, fb: 'Con since se usa present perfect: I\'ve studied...' },
      { t: 'I studied here tomorrow.', es: 'Estudié aquí mañana.', s: 0, fb: 'Tiempos mezclados.' }] }
  ], end: 'Awesome. Thanks for your help! Maybe I\'ll see you at the Student Hub.', endEs: '¡Genial! Gracias por tu ayuda. Quizá te vea en el Student Hub.'
},
{
  id: 'd5', level: 3, title: 'Asking for an Extension', titleEs: 'Pedir una prórroga', partner: 'Profesora de Historia', setting: 'Professor\'s Office',
  turns: [
    { npc: 'Come in. What can I do for you?', es: 'Pasa. ¿En qué te puedo ayudar?', o: [
      { t: 'I wanted to ask if I could have a little more time for the essay.', es: 'Quería preguntarle si podría tener un poco más de tiempo para el ensayo.', s: 2, fb: 'Petición formal y educada (could, wanted to ask).' },
      { t: 'I need more time for the essay.', es: 'Necesito más tiempo para el ensayo.', s: 1, fb: 'Claro, pero muy directo para una profesora.' },
      { t: 'Give me more days.', es: 'Deme más días.', s: 0, fb: 'Demasiado brusco en un contexto formal.' }] },
    { npc: 'I see. Why do you need an extension?', es: 'Ya veo. ¿Por qué necesitas una prórroga?', o: [
      { t: 'I was sick last week, and I couldn\'t finish my research.', es: 'Estuve enfermo la semana pasada y no pude terminar mi investigación.', s: 2, fb: 'Razón clara con pasado simple y could.' },
      { t: 'Because I am sick last week.', es: 'Porque estoy enfermo la semana pasada.', s: 1, fb: 'Last week requiere pasado: I was sick.' },
      { t: 'Because essays are boring.', es: 'Porque los ensayos son aburridos.', s: 0, fb: 'No es una razón apropiada.' }] },
    { npc: 'All right. Can you submit it by next Monday?', es: 'Está bien. ¿Puedes entregarlo el próximo lunes?', o: [
      { t: 'Yes, definitely. Thank you so much for understanding.', es: 'Sí, por supuesto. Muchas gracias por su comprensión.', s: 2, fb: 'Aceptas y agradeces: excelente.' },
      { t: 'Yes, Monday.', es: 'Sí, lunes.', s: 1, fb: 'Correcto, pero agradecer sería lo apropiado.' },
      { t: 'Maybe Friday is better for me.', es: 'Quizás el viernes es mejor para mí.', s: 0, fb: 'Ya te concedió tiempo; negociar más no es apropiado.' }] }
  ], end: 'You\'re welcome. I hope you\'re feeling better.', endEs: 'De nada. Espero que te sientas mejor.'
},
{
  id: 'd6', level: 3, title: 'Team Disagreement', titleEs: 'Desacuerdo en el equipo', partner: 'Compañero de equipo', setting: 'Study Lounge',
  turns: [
    { npc: 'I think we should present the project without slides. It\'s faster.', es: 'Creo que deberíamos presentar sin diapositivas. Es más rápido.', o: [
      { t: 'I see your point, but slides could help the audience follow us.', es: 'Entiendo tu punto, pero las diapositivas podrían ayudar al público a seguirnos.', s: 2, fb: 'Desacuerdo respetuoso con argumento.' },
      { t: 'No. Bad idea.', es: 'No. Mala idea.', s: 1, fb: 'Se entiende, pero puede sonar agresivo.' },
      { t: 'Yes, slides are faster.', es: 'Sí, las diapositivas son más rápidas.', s: 0, fb: 'Malinterpreta lo que dijo tu compañero.' }] },
    { npc: 'Maybe. But making slides takes a lot of time.', es: 'Tal vez. Pero hacer diapositivas toma mucho tiempo.', o: [
      { t: 'What if we make just five simple slides? I can do them tonight.', es: '¿Y si hacemos solo cinco diapositivas simples? Puedo hacerlas esta noche.', s: 2, fb: 'Propones un acuerdo y te ofreces: excelente trabajo en equipo.' },
      { t: 'You must do the slides.', es: 'Tú debes hacer las diapositivas.', s: 0, fb: 'Imponer tareas no resuelve el desacuerdo.' },
      { t: 'Okay, maybe less slides.', es: 'Ok, quizá menos diapositivas.', s: 1, fb: 'Con contables usa fewer: fewer slides.' }] }
  ], end: 'That works for me. Thanks! Let\'s do it.', endEs: 'Me parece bien. ¡Gracias! Hagámoslo.'
},
{
  id: 'd7', level: 4, title: 'Internship Interview', titleEs: 'Entrevista de prácticas', partner: 'Orientador Académico (simulación)', setting: 'Professor\'s Office',
  turns: [
    { npc: 'Let\'s practice. Tell me a little about yourself.', es: 'Practiquemos. Cuéntame un poco sobre ti.', o: [
      { t: 'I\'m a second-year student. I\'m interested in technology, and I\'ve been improving my English through daily practice.', es: 'Soy estudiante de segundo año. Me interesa la tecnología y he mejorado mi inglés con práctica diaria.', s: 2, fb: 'Resumen profesional con present perfect continuous.' },
      { t: 'I like pizza and video games.', es: 'Me gusta la pizza y los videojuegos.', s: 0, fb: 'En una entrevista enfócate en tu perfil académico y profesional.' },
      { t: 'I am student of second year.', es: 'Soy estudiante de segundo año.', s: 1, fb: 'Mejor: I\'m a second-year student.' }] },
    { npc: 'What is your greatest strength?', es: '¿Cuál es tu mayor fortaleza?', o: [
      { t: 'I\'m very organized. For example, I plan my study sessions every week.', es: 'Soy muy organizado. Por ejemplo, planifico mis sesiones de estudio cada semana.', s: 2, fb: 'Fortaleza + ejemplo concreto.' },
      { t: 'I don\'t have weaknesses.', es: 'No tengo debilidades.', s: 0, fb: 'No responde la pregunta y suena poco creíble.' },
      { t: 'Organized.', es: 'Organizado.', s: 1, fb: 'Respuesta incompleta; agrega un ejemplo.' }] },
    { npc: 'Where do you see yourself in five years?', es: '¿Dónde te ves en cinco años?', o: [
      { t: 'I\'d like to be working on international projects and using English every day.', es: 'Me gustaría estar trabajando en proyectos internacionales y usando inglés a diario.', s: 2, fb: 'Meta clara con estructura avanzada.' },
      { t: 'I will be in five years.', es: 'Estaré en cinco años.', s: 0, fb: 'No tiene sentido.' },
      { t: 'I want work in a big company.', es: 'Quiero trabajar en una empresa grande.', s: 1, fb: 'Falta to: I want to work...' }] }
  ], end: 'Excellent answers. You\'re ready for a real interview.', endEs: 'Excelentes respuestas. Estás listo para una entrevista real.'
},
{
  id: 'd8', level: 5, title: 'Debate Club', titleEs: 'Club de debate', partner: 'Profesora de Literatura', setting: 'Conversation Center',
  turns: [
    { npc: 'Today\'s motion: "Universities should replace exams with projects." What\'s your position?', es: 'Moción de hoy: "Las universidades deberían reemplazar exámenes por proyectos." ¿Cuál es tu postura?', o: [
      { t: 'I partly agree. Projects show applied skills; however, exams can still measure individual understanding.', es: 'Estoy parcialmente de acuerdo. Los proyectos muestran habilidades aplicadas; sin embargo, los exámenes aún miden la comprensión individual.', s: 2, fb: 'Postura matizada con conector de contraste.' },
      { t: 'Exams are bad.', es: 'Los exámenes son malos.', s: 1, fb: 'Postura sin argumento.' },
      { t: 'I am agree.', es: 'Estoy de acuerdo.', s: 0, fb: 'Error común: I agree (sin am).' }] },
    { npc: 'Interesting. Can you support your claim with evidence?', es: 'Interesante. ¿Puedes respaldar tu afirmación con evidencia?', o: [
      { t: 'For instance, in our flipped classroom, group projects improved speaking, while written tests stayed similar.', es: 'Por ejemplo, en nuestra aula invertida, los proyectos mejoraron el speaking y los exámenes escritos se mantuvieron similares.', s: 2, fb: 'Evidencia concreta y conector while.' },
      { t: 'Everybody knows it.', es: 'Todo el mundo lo sabe.', s: 0, fb: 'No es evidencia; es una generalización.' },
      { t: 'Because my friend says.', es: 'Porque mi amigo dice.', s: 1, fb: 'Evidencia débil y gramática incompleta.' }] },
    { npc: 'A counterargument: projects allow some students to do less work. How would you respond?', es: 'Contraargumento: los proyectos permiten que algunos trabajen menos. ¿Cómo responderías?', o: [
      { t: 'That\'s a valid concern. Nevertheless, peer review and individual reflections can make everyone accountable.', es: 'Es una preocupación válida. No obstante, la revisión entre pares y las reflexiones individuales pueden hacer responsables a todos.', s: 2, fb: 'Reconoces y refutas: debate de alto nivel.' },
      { t: 'That\'s not true.', es: 'Eso no es verdad.', s: 1, fb: 'Refutación sin argumento.' },
      { t: 'Yes, so we need more exams.', es: 'Sí, entonces necesitamos más exámenes.', s: 0, fb: 'Contradice tu propia postura.' }] }
  ], end: 'Well argued. That was a strong performance.', endEs: 'Bien argumentado. Fue una gran participación.'
}
],
/* Micro-conversaciones con estudiantes NPC en el mundo */
smalltalk: [
  { q: 'Hey! How are you today?', es: '¡Hey! ¿Cómo estás hoy?', o: ['I\'m good, thanks. And you?', 'I\'m twenty years old.', 'Yes, I am.'], a: 0, r: 'Pretty good, thanks!' },
  { q: 'What\'s your major?', es: '¿Qué carrera estudias?', o: ['I\'m studying engineering.', 'It\'s major.', 'I have a major.'], a: 0, r: 'Cool! I\'m in business.' },
  { q: 'Do you know where the library is?', es: '¿Sabes dónde está la biblioteca?', o: ['Yes, it\'s next to the Grammar Library.', 'Yes, I know library.', 'The library is book.'], a: 0, r: 'Thanks a lot!' },
  { q: 'Have you finished the reading for today?', es: '¿Ya terminaste la lectura de hoy?', o: ['Not yet. I\'ll read it at lunch.', 'Yes, I finish yesterday.', 'I have reading.'], a: 0, r: 'Same here, haha.' },
  { q: 'What did you do last weekend?', es: '¿Qué hiciste el fin de semana pasado?', o: ['I visited my cousins in Puebla.', 'I visit my cousins next weekend.', 'I am visiting last weekend.'], a: 0, r: 'Sounds fun!' },
  { q: 'Can you lend me a pen?', es: '¿Me prestas una pluma?', o: ['Sure, here you go.', 'Yes, I can lend.', 'No pen yes.'], a: 0, r: 'Thanks, I\'ll give it back.' },
  { q: 'Is this seat free?', es: '¿Está libre este asiento?', o: ['Yes, go ahead.', 'It costs nothing.', 'I am free.'], a: 0, r: 'Thanks!' },
  { q: 'How long have you been studying English?', es: '¿Cuánto tiempo llevas estudiando inglés?', o: ['For about three years.', 'Since three years.', 'Three years ago.'], a: 0, r: 'Nice, your English is good!' },
  { q: 'Would you like to join our study group?', es: '¿Quieres unirte a nuestro grupo de estudio?', o: ['I\'d love to! When do you meet?', 'I would like join.', 'Yes, I like groups.'], a: 0, r: 'We meet on Thursdays!' },
  { q: 'What time is it?', es: '¿Qué hora es?', o: ['It\'s a quarter past two.', 'It\'s two hours.', 'Is two.'], a: 0, r: 'Oh no, I\'m late!' },
  { q: 'Which do you prefer, coffee or tea?', es: '¿Qué prefieres, café o té?', o: ['I prefer tea, actually.', 'I prefer more tea than.', 'Coffee is prefer.'], a: 0, r: 'Me too!' },
  { q: 'Are you going to the English festival?', es: '¿Vas a ir al festival de inglés?', o: ['Yes, I\'m going with some friends.', 'Yes, I go yesterday.', 'I going.'], a: 0, r: 'See you there!' },
  { q: 'Why are you studying so hard?', es: '¿Por qué estudias tanto?', o: ['Because I have an exam tomorrow.', 'Because of I have exam.', 'For I exam.'], a: 0, r: 'Good luck!' },
  { q: 'Did you understand the homework?', es: '¿Entendiste la tarea?', o: ['Mostly, but I have a question about exercise three.', 'Yes, I understanded.', 'I did understood.'], a: 0, r: 'Ask the English Professor, he explains well.' },
  { q: 'Where should we meet?', es: '¿Dónde nos vemos?', o: ['Let\'s meet in front of the fountain.', 'We meet the fountain in.', 'Meet at fountain front.'], a: 0, r: 'Perfect.' }
]
};
