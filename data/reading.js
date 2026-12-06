/* READING DETECTIVE — CONTENIDO COMPLEMENTARIO ORIGINAL (textos de ficción creados para el juego).
   Ningún personaje tiene nombre propio. Tipos de pregunta: mc, tf, vocab, expr. */
window.UVM = window.UVM || {}; UVM.data = UVM.data || {};
UVM.data.reading = { source: 'complementary', cases: [
{
  id: 'r1', level: 1, title: 'The Missing Notebook', titleEs: 'El cuaderno perdido',
  brief: 'Un estudiante perdió su cuaderno de vocabulario antes del examen. Lee la nota que dejó y descubre dónde está.',
  text: ['Hi! My name is not important, but my notebook is very important. I am a first-year student. Every morning I take the bus to campus and I arrive at 7:30.', 'On Monday I had English at eight in the classroom on the second floor. After class I went to the cafeteria and had a coffee with my classmate. Then I studied in the library for one hour. I always sit next to the big window.', 'At twelve I wanted to review my words, but my notebook was not in my backpack! I didn\'t go to the cafeteria with my notebook, because I left it on my desk in the library to buy the coffee. Wait... no. I bought the coffee before the library. Hmm.', 'I remember one more thing: in the library I took out my notebook to write new words. I never put it back in my backpack.'],
  questions: [
    { type: 'mc', q: 'What time does the student arrive on campus?', o: ['7:00', '7:30', '8:00', '12:00'], a: 1, e: 'El texto dice: "I arrive at 7:30".', clue: 'Llega a las 7:30' },
    { type: 'tf', q: 'The English class is on the first floor.', o: ['True', 'False'], a: 1, e: 'Está en el segundo piso (second floor).', clue: 'Clase en el 2.º piso' },
    { type: 'mc', q: 'Where did the student go right after class?', o: ['The library', 'The cafeteria', 'The bus stop', 'Home'], a: 1, e: '"After class I went to the cafeteria".', clue: 'Cafetería → biblioteca' },
    { type: 'vocab', q: 'In the text, "review" means…', o: ['to buy again', 'to study again', 'to lose', 'to write for the first time'], a: 1, e: 'Review = repasar, estudiar otra vez.', clue: 'Quería repasar' },
    { type: 'mc', q: 'What did the student do with the notebook in the library?', o: ['Put it in the backpack', 'Gave it to a classmate', 'Took it out to write new words', 'Left it at the cafeteria'], a: 2, e: 'Lo sacó para escribir palabras nuevas y no lo guardó.', clue: 'Lo sacó en la biblioteca' }
  ],
  final: { q: 'Where is the notebook most likely?', o: ['In the cafeteria', 'On the bus', 'In the library, next to the big window', 'In the English classroom'], a: 2, e: 'Fue a la cafetería ANTES de la biblioteca, sacó el cuaderno en la biblioteca y nunca lo guardó: sigue junto a la ventana.' }
},
{
  id: 'r2', level: 1, title: 'A Message on the Board', titleEs: 'Un mensaje en el pizarrón',
  brief: 'Alguien dejó un mensaje en el pizarrón del Student Hub. ¿Quién lo escribió y qué quiere?',
  text: ['Hello, everyone! I am new here. I am an exchange student and I come from Canada. I speak English and French, but my Spanish is not very good.', 'I am looking for a study partner. I can help you with English conversation, and you can help me with Spanish. We can meet in the cafeteria on Tuesdays and Thursdays after 2 p.m.', 'I like music, soccer and tacos — especially tacos al pastor! I don\'t like waking up early. Please write your name and phone number below if you are interested. See you around!'],
  questions: [
    { type: 'mc', q: 'Where is the writer from?', o: ['Mexico', 'France', 'Canada', 'The United States'], a: 2, e: '"I come from Canada".', clue: 'Viene de Canadá' },
    { type: 'tf', q: 'The writer speaks Spanish very well.', o: ['True', 'False'], a: 1, e: '"My Spanish is not very good".', clue: 'Español básico' },
    { type: 'mc', q: 'When can they meet?', o: ['Every morning', 'Tuesdays and Thursdays after 2 p.m.', 'On weekends', 'Mondays at 8 a.m.'], a: 1, e: 'Martes y jueves después de las 2 p.m.', clue: 'Mar/Jue > 2 p.m.' },
    { type: 'expr', q: '"See you around!" means…', o: ['I will look for you', 'Goodbye, I will probably see you again', 'Look around you', 'I can\'t see you'], a: 1, e: 'Es una despedida informal: "nos vemos".', clue: 'Despedida informal' },
    { type: 'vocab', q: 'A "study partner" is…', o: ['a teacher', 'a person you study with', 'a book', 'a classroom'], a: 1, e: 'Compañero de estudio.', clue: 'Busca compañero' }
  ],
  final: { q: 'What does the writer want?', o: ['To sell tacos', 'A language exchange partner', 'A new phone', 'A job in the cafeteria'], a: 1, e: 'Busca un intercambio de idiomas: enseña inglés y aprende español.' }
},
{
  id: 'r3', level: 2, title: 'The Cafeteria Mystery', titleEs: 'El misterio de la cafetería',
  brief: 'Cada viernes desaparecen los pastelitos de la cafetería antes de las 10. El encargado escribió un reporte.',
  text: ['Every Friday, the cafeteria prepares thirty small cakes for the morning break. Last Friday, the cakes disappeared before ten o\'clock, but nobody paid for them.', 'The cashier arrived at 9:15 and opened the register. She said the cakes were on the counter at that time. At 9:30, a group of students came in to buy coffee. They were talking loudly and they were carrying big backpacks.', 'The cleaning staff finished at 9:40. They said the counter was empty when they left. However, a professor ordered thirty cakes on Thursday for a special meeting and asked the kitchen to deliver them on Friday morning. The kitchen assistant forgot to write the order in the book.', 'So, were the cakes stolen? The manager is not so sure anymore.'],
  questions: [
    { type: 'mc', q: 'How many cakes does the cafeteria prepare?', o: ['Ten', 'Twenty', 'Thirty', 'Forty'], a: 2, e: 'Thirty small cakes.', clue: '30 pastelitos' },
    { type: 'mc', q: 'When were the cakes still on the counter?', o: ['At 9:15', 'At 9:45', 'At 10:00', 'At 8:00'], a: 0, e: 'La cajera los vio a las 9:15.', clue: '9:15 sí estaban' },
    { type: 'tf', q: 'The students paid for the cakes.', o: ['True', 'False'], a: 1, e: 'Nadie pagó; los estudiantes compraron café.', clue: 'Estudiantes: café' },
    { type: 'vocab', q: '"Deliver" means…', o: ['to cook', 'to take something to a person or place', 'to steal', 'to pay'], a: 1, e: 'Deliver = entregar.', clue: 'Pedido para entregar' },
    { type: 'mc', q: 'What did the kitchen assistant forget?', o: ['To bake the cakes', 'To write the order in the book', 'To open the register', 'To clean the counter'], a: 1, e: 'Olvidó anotar el pedido.', clue: 'Pedido sin registrar' }
  ],
  final: { q: 'What most likely happened to the cakes?', o: ['The students stole them', 'The cleaning staff ate them', 'They were delivered to the professor\'s meeting', 'The cashier took them home'], a: 2, e: 'Un profesor pidió exactamente 30 pasteles y la cocina no lo anotó: fueron entregados a su reunión.' }
},
{
  id: 'r4', level: 2, title: 'Weekend in Coyoacán', titleEs: 'Fin de semana en Coyoacán',
  brief: 'Un estudiante de intercambio escribió en su blog. Descubre qué lugar le gustó más.',
  text: ['Last weekend I went sightseeing in Coyoacán with two classmates. We met in the main square at ten. It was sunny but not too hot.', 'First, we visited a museum. It was interesting, but there was a long line and we waited for forty minutes. Then we walked to the market and had lunch. The quesadillas were delicious, but they were a little spicy for me.', 'In the afternoon we went to a small bookstore with a café inside. It was quieter than the market and the coffee was cheaper. I bought a book of short stories in Spanish. I can\'t read all of it yet, but I will practice!', 'Honestly, the museum was famous and the market was fun, but the place I want to visit again is the quiet one with books and coffee.'],
  questions: [
    { type: 'mc', q: 'What time did they meet?', o: ['At nine', 'At ten', 'At noon', 'At four'], a: 1, e: '"We met in the main square at ten".', clue: 'Se vieron a las 10' },
    { type: 'tf', q: 'They waited forty minutes at the market.', o: ['True', 'False'], a: 1, e: 'Esperaron 40 minutos en el museo.', clue: 'Fila en el museo' },
    { type: 'vocab', q: '"Quieter" is the comparative of…', o: ['quick', 'quiet', 'quite', 'quit'], a: 1, e: 'Quiet → quieter.', clue: 'Lugar más tranquilo' },
    { type: 'mc', q: 'What did the writer buy?', o: ['A museum ticket', 'Quesadillas to take away', 'A book of short stories', 'A coffee machine'], a: 2, e: 'Compró un libro de cuentos.', clue: 'Compró un libro' },
    { type: 'expr', q: '"I can\'t read all of it yet" means…', o: ['The writer will never read it', 'The writer is not able to read all of it now, but maybe later', 'The book is too short', 'The writer already finished it'], a: 1, e: 'Yet indica que todavía no, pero se espera hacerlo.', clue: 'Todavía no, pero practicará' }
  ],
  final: { q: 'Which place did the writer like the most?', o: ['The museum', 'The market', 'The bookstore café', 'The main square'], a: 2, e: '"The place I want to visit again is the quiet one with books and coffee".' }
},
{
  id: 'r5', level: 3, title: 'The Locked Computer Lab', titleEs: 'El laboratorio cerrado',
  brief: 'Un archivo importante desapareció del laboratorio de cómputo. Analiza el registro de accesos.',
  text: ['On Wednesday evening, a team presentation disappeared from computer 12 in the Computer Laboratory. The team had saved the file at 6:05 p.m. and logged out.', 'The access log shows three entries after that: the Computer Science Professor at 6:20, a student assistant at 6:45, and a cleaning worker at 7:10. The lab was locked at 7:30.', 'The professor says she only updated the software on all computers. The student assistant says he restarted computer 12 because it was not working. The cleaning worker never touches the computers.', 'An IT technician explained that the update deletes temporary files when the computer restarts. "If the team saved the file in the temporary folder instead of their cloud folder, the file was deleted automatically," he said.'],
  questions: [
    { type: 'mc', q: 'When did the team save the file?', o: ['At 6:05 p.m.', 'At 6:20 p.m.', 'At 6:45 p.m.', 'At 7:30 p.m.'], a: 0, e: 'Guardaron a las 6:05 p.m.', clue: 'Guardado 6:05' },
    { type: 'mc', q: 'What did the professor do?', o: ['Deleted the file', 'Updated the software', 'Locked the team out', 'Restarted computer 12'], a: 1, e: 'Actualizó el software.', clue: 'Actualización 6:20' },
    { type: 'tf', q: 'The student assistant restarted computer 12.', o: ['True', 'False'], a: 0, e: 'Lo reinició porque no funcionaba.', clue: 'Reinicio 6:45' },
    { type: 'vocab', q: '"Temporary" means…', o: ['permanent', 'lasting only for a short time', 'very old', 'secret'], a: 1, e: 'Temporary = temporal.', clue: 'Carpeta temporal' },
    { type: 'expr', q: 'In the text, "logged out" means…', o: ['they closed their session', 'they wrote a log', 'they went outside', 'they lost the file'], a: 0, e: 'Log out = cerrar sesión.', clue: 'Cerraron sesión' }
  ],
  final: { q: 'What is the most logical explanation?', o: ['The cleaning worker stole it', 'The professor deleted it on purpose', 'The file was in the temporary folder and was deleted when the updated computer restarted', 'The lab was never locked'], a: 2, e: 'Actualización + reinicio = borrado automático de archivos temporales. Nadie lo borró intencionalmente.' }
},
{
  id: 'r6', level: 3, title: 'Sleep and Memory', titleEs: 'Sueño y memoria',
  brief: 'La Orientadora Académica publicó un artículo en el periódico universitario. Determina su consejo principal.',
  text: ['Many students believe that studying all night before an exam is the best strategy. However, research on memory suggests the opposite.', 'While we sleep, the brain organizes the information we learned during the day. Students who sleep at least seven hours usually remember vocabulary better than students who stay awake. Sleep deprivation also affects concentration and mood.', 'This does not mean you should study less. It means you should study earlier and in shorter sessions. For example, reviewing new words for twenty minutes every day is more effective than studying for four hours the night before a test. This strategy is called spaced repetition.', 'Next time you have an exam, plan your reviews, get some rest, and trust your brain to do its work.'],
  questions: [
    { type: 'mc', q: 'What do many students believe?', o: ['Sleep is the best strategy', 'Studying all night is the best strategy', 'Exams are easy', 'Vocabulary is not important'], a: 1, e: 'Creen que estudiar toda la noche es lo mejor.', clue: 'Mito: desvelarse' },
    { type: 'tf', q: 'The article says students should study less.', o: ['True', 'False'], a: 1, e: '"This does not mean you should study less".', clue: 'No estudiar menos' },
    { type: 'vocab', q: '"Sleep deprivation" means…', o: ['too much sleep', 'not enough sleep', 'a type of dream', 'a sleeping pill'], a: 1, e: 'Falta de sueño.', clue: 'Falta de sueño afecta' },
    { type: 'mc', q: 'Which is more effective according to the text?', o: ['Four hours the night before', 'Twenty minutes every day', 'No review at all', 'Only reading the book once'], a: 1, e: 'Sesiones cortas y diarias.', clue: '20 min diarios' },
    { type: 'expr', q: '"Trust your brain to do its work" means…', o: ['Stop studying completely', 'Believe that your brain will process the information', 'Ask your brain questions', 'Work harder at night'], a: 1, e: 'Confía en que tu cerebro procesará lo aprendido.', clue: 'Confía en tu cerebro' }
  ],
  final: { q: 'What is the main advice of the article?', o: ['Drink more coffee', 'Study in short daily sessions and sleep well', 'Avoid exams', 'Study only on weekends'], a: 1, e: 'Repetición espaciada + descanso.' }
},
{
  id: 'r7', level: 4, title: 'The Fake News Case', titleEs: 'El caso de la noticia falsa',
  brief: 'Una noticia sobre el cierre del campus se volvió viral. Investiga su fuente.',
  text: ['On Monday morning, a post appeared on social media with the headline: "Campus will close for two weeks starting tomorrow!" Within an hour, it had been shared more than three thousand times.', 'The post included a photo of an official-looking document, but several details were strange. The document had no date, the logo was blurry, and the text contained spelling mistakes such as "anouncement" and "studens".', 'Students who checked the university\'s official channels found no information about a closure. Later that day, the administration published a statement explaining that the campus would remain open and asking the community to verify information before sharing it.', 'Media literacy experts recommend three questions before sharing a story: Who is the source? Is there evidence? Do other trustworthy sources report the same thing?'],
  questions: [
    { type: 'mc', q: 'How fast did the post spread?', o: ['Three thousand shares in a week', 'More than three thousand shares in an hour', 'It was never shared', 'Thirty shares in a day'], a: 1, e: 'Más de 3,000 en una hora.', clue: 'Viral en 1 hora' },
    { type: 'mc', q: 'Which detail made the document suspicious?', o: ['It had a clear date', 'It had spelling mistakes', 'It was published by the administration', 'It had a perfect logo'], a: 1, e: 'Errores de ortografía, sin fecha, logo borroso.', clue: 'Errores ortográficos' },
    { type: 'tf', q: 'The official channels confirmed the closure.', o: ['True', 'False'], a: 1, e: 'No había información oficial del cierre.', clue: 'Canales oficiales: nada' },
    { type: 'vocab', q: '"Verify" means…', o: ['to delete', 'to check that something is true', 'to like a post', 'to translate'], a: 1, e: 'Verify = verificar.', clue: 'Verificar antes de compartir' },
    { type: 'expr', q: '"Official-looking" means…', o: ['It was official', 'It seemed official but maybe was not', 'It was ugly', 'It was written by an official'], a: 1, e: '-looking = que parece.', clue: 'Parecía oficial' }
  ],
  final: { q: 'What is the best conclusion?', o: ['The campus closed for two weeks', 'The post was fake news; the campus stayed open', 'The administration made a spelling mistake', 'Social media is always reliable'], a: 1, e: 'La administración confirmó que el campus seguiría abierto.' }
},
{
  id: 'r8', level: 4, title: 'The Flipped Classroom Experiment', titleEs: 'El experimento del aula invertida',
  brief: 'Dos grupos de inglés probaron métodos distintos. Lee el reporte y decide qué funcionó y por qué.',
  text: ['Last semester, two English groups took part in a small experiment. Group A followed a traditional model: the teacher explained the grammar in class and students did exercises at home. Group B used a flipped classroom: students reviewed vocabulary and grammar at home with digital tools, and class time was used for conversation and group work.', 'At the end of the semester, both groups took the same test. The written grammar scores were similar. However, Group B scored much higher in speaking, and students reported feeling more confident.', 'Not everything was perfect. Some students in Group B said that at the beginning they did not prepare before class, so they felt lost. The teacher solved this problem by adding short quizzes at the start of each session.', 'The report concludes that the flipped model works best when students take responsibility for preparing and when class time is truly used for practice.'],
  questions: [
    { type: 'mc', q: 'How did Group B use class time?', o: ['For long explanations', 'For conversation and group work', 'For exams only', 'They did not have class'], a: 1, e: 'Conversación y trabajo en equipo.', clue: 'B: clase = práctica' },
    { type: 'tf', q: 'Group B had much higher grammar scores.', o: ['True', 'False'], a: 1, e: 'Los resultados escritos fueron similares.', clue: 'Gramática: similar' },
    { type: 'mc', q: 'Where did Group B improve the most?', o: ['Speaking', 'Spelling', 'Math', 'Handwriting'], a: 0, e: 'Speaking y confianza.', clue: 'Mejoró speaking' },
    { type: 'expr', q: '"They felt lost" means…', o: ['They could not find the classroom', 'They did not understand what was happening', 'They lost their books', 'They were very happy'], a: 1, e: 'Sentirse perdido = no entender.', clue: 'Al inicio, perdidos' },
    { type: 'vocab', q: 'The teacher "solved" the problem. "Solve" means…', o: ['create', 'find an answer to', 'ignore', 'repeat'], a: 1, e: 'Solve = resolver.', clue: 'Quizzes al inicio' }
  ],
  final: { q: 'According to the report, when does the flipped classroom work best?', o: ['When there is no homework', 'When students prepare beforehand and class is used for practice', 'When the teacher talks all class', 'Only for grammar tests'], a: 1, e: 'Responsabilidad del estudiante + clase dedicada a práctica: es la idea central del aula invertida.' }
},
{
  id: 'r9', level: 5, title: 'The Two Answers', titleEs: 'Las dos respuestas',
  brief: 'Un estudiante comparó dos explicaciones generadas por IA. Evalúa su razonamiento.',
  text: ['When I started using AI tools to study, I assumed that every answer was correct. That assumption changed during a homework assignment on the present perfect.', 'I asked two different chatbots the same question: "When do we use the present perfect instead of the past simple?" The first answer was short and clear, with examples such as "I have lived here since 2020." The second answer was longer and sounded more academic. Nevertheless, it included the sentence "I have seen her yesterday" as a correct example.', 'At first, I trusted the second answer because it seemed more sophisticated. However, when I compared both explanations with my course materials and asked my teacher, I realized that the second one was misleading: we cannot use "yesterday" with the present perfect.', 'Since then, I evaluate AI answers the way I evaluate any source. Length and confident language are not evidence of accuracy.'],
  questions: [
    { type: 'mc', q: 'What did the writer assume at first?', o: ['That AI is always wrong', 'That every AI answer was correct', 'That teachers are unnecessary', 'That grammar is easy'], a: 1, e: '"I assumed that every answer was correct".', clue: 'Suposición inicial' },
    { type: 'mc', q: 'Which example was incorrect?', o: ['I have lived here since 2020.', 'I have seen her yesterday.', 'I saw her yesterday.', 'I have never been there.'], a: 1, e: 'Yesterday (tiempo definido) no va con present perfect.', clue: 'Error con yesterday' },
    { type: 'vocab', q: '"Misleading" means…', o: ['giving the wrong idea', 'very long', 'well organized', 'funny'], a: 0, e: 'Misleading = engañoso.', clue: 'Respuesta engañosa' },
    { type: 'tf', q: 'The writer checked the answers with course materials and the teacher.', o: ['True', 'False'], a: 0, e: 'Lo comparó con sus materiales y su profesor.', clue: 'Contrastó con fuentes' },
    { type: 'expr', q: '"Length and confident language are not evidence of accuracy" means…', o: ['Long answers are always correct', 'An answer can sound sure and be long but still be wrong', 'Short answers are always wrong', 'AI never sounds confident'], a: 1, e: 'Sonar seguro no es lo mismo que ser correcto.', clue: 'Forma ≠ exactitud' }
  ],
  final: { q: 'What is the main lesson?', o: ['Never use AI', 'Always choose the longest answer', 'Compare AI answers with reliable sources before trusting them', 'Grammar rules change every year'], a: 2, e: 'Es la "regla de oro" del proyecto: contrastar con los materiales del curso y con el docente.' }
},
{
  id: 'r10', level: 5, title: 'The Silent Festival', titleEs: 'El festival silencioso',
  brief: 'El comité estudiantil debe elegir un evento. Analiza la propuesta y sus contraargumentos.',
  text: ['The student committee proposed a "silent festival" for the end of the semester: participants would wear wireless headphones and choose between three music channels, so the event would not disturb the neighborhood.', 'Supporters claim that the idea is innovative, inclusive and respectful of the community. Furthermore, the headphones could be rented from a local company, which would reduce costs.', 'Critics, however, raised two concerns. First, renting four hundred headphones might be more expensive than expected. Second, some students argued that a festival where people cannot talk easily goes against the goal of practicing English together.', 'After a long debate, the committee reached a compromise: the festival would include a silent music area and a separate "conversation garden" with games and activities in English. The final budget was reviewed by the administration and approved the following week.'],
  questions: [
    { type: 'mc', q: 'Why did the committee propose headphones?', o: ['To make the music louder', 'To avoid disturbing the neighborhood', 'To sell them', 'Because there was no music'], a: 1, e: 'Para no molestar al vecindario.', clue: 'No molestar' },
    { type: 'vocab', q: '"Furthermore" introduces…', o: ['a contrast', 'an additional idea', 'a conclusion', 'a question'], a: 1, e: 'Furthermore = además.', clue: 'Argumento extra' },
    { type: 'mc', q: 'What was one concern of the critics?', o: ['The festival was too short', 'People could not talk easily', 'There were too many teachers', 'The music was in Spanish'], a: 1, e: 'Va contra la práctica de conversación.', clue: 'Contraargumento' },
    { type: 'expr', q: '"Reached a compromise" means…', o: ['Made a promise', 'Found a solution that partly satisfies both sides', 'Cancelled the event', 'Voted against everything'], a: 1, e: 'Llegar a un acuerdo intermedio.', clue: 'Acuerdo intermedio' },
    { type: 'tf', q: 'The administration rejected the budget.', o: ['True', 'False'], a: 1, e: 'Lo aprobó la semana siguiente.', clue: 'Presupuesto aprobado' }
  ],
  final: { q: 'What was the final decision?', o: ['Only a silent music festival', 'No festival', 'A silent music area plus a conversation garden in English', 'A traditional concert with loudspeakers'], a: 2, e: 'El compromiso combinó ambas propuestas.' }
}
] };
