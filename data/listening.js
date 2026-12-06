/* LISTENING — CONTENIDO COMPLEMENTARIO ORIGINAL.
   Los guiones se reproducen con la voz del sistema (offline). Si agregas archivos
   de audio locales, indica "audio": "assets/audio/listening/archivo.mp3" en el guion
   y se reproducirán en lugar de la síntesis de voz. Siempre hay transcripción. */
window.UVM = window.UVM || {}; UVM.data = UVM.data || {};
UVM.data.listening = { source: 'complementary', tracks: [
{
  id: 'l1', level: 1, title: 'First Day at the Front Desk', titleEs: 'Primer día en recepción',
  speakers: { A: { label: 'Receptionist', pitch: 1.15, voice: 1 }, B: { label: 'New student', pitch: 0.9, voice: 0 } },
  lines: [['A', 'Good morning! Welcome to campus. How can I help you?'], ['B', 'Hi. I\'m a new student. I need my student ID card.'], ['A', 'Sure. Can you spell your last name for me?'], ['B', 'Yes. It\'s on my registration form. Here you are.'], ['A', 'Thank you. Your card will be ready in ten minutes. You can wait in the lobby.'], ['B', 'Great. Where is the English classroom?'], ['A', 'It\'s on the second floor, next to the elevator.']],
  questions: [
    { q: 'What does the student need?', o: ['A map', 'A student ID card', 'A book', 'A schedule'], a: 1, e: '"I need my student ID card".' },
    { q: 'When will the card be ready?', o: ['In two minutes', 'Tomorrow', 'In ten minutes', 'In one hour'], a: 2, e: '"Ready in ten minutes".' },
    { q: 'Where can the student wait?', o: ['In the lobby', 'In the cafeteria', 'Outside', 'In the library'], a: 0, e: '"You can wait in the lobby".' },
    { q: 'Where is the English classroom?', o: ['First floor, near the stairs', 'Second floor, next to the elevator', 'Third floor', 'Next to the cafeteria'], a: 1, e: 'Segundo piso, junto al elevador.' }
  ]
},
{
  id: 'l2', level: 1, title: 'Weekend Plans', titleEs: 'Planes de fin de semana',
  speakers: { A: { label: 'Classmate', pitch: 1.1, voice: 1 }, B: { label: 'You', pitch: 0.95, voice: 0 } },
  lines: [['A', 'Hey! What do you usually do on weekends?'], ['B', 'I usually play soccer on Saturday mornings. On Sundays I visit my grandparents.'], ['A', 'Nice. I never play sports. I prefer to watch movies.'], ['B', 'Do you want to watch a movie with us on Saturday night?'], ['A', 'Yes, I\'d love to! What time?'], ['B', 'At seven. We can meet at the main entrance.']],
  questions: [
    { q: 'What does the speaker do on Saturday mornings?', o: ['Watches movies', 'Plays soccer', 'Visits grandparents', 'Studies'], a: 1, e: 'Juega fútbol los sábados por la mañana.' },
    { q: 'Who does the speaker visit on Sundays?', o: ['Friends', 'Teachers', 'Grandparents', 'Cousins'], a: 2, e: 'Sus abuelos.' },
    { q: 'What time will they meet?', o: ['At six', 'At seven', 'At eight', 'At eleven'], a: 1, e: 'At seven.' },
    { q: 'Where will they meet?', o: ['At the cinema', 'At the main entrance', 'At the library', 'At home'], a: 1, e: 'En la entrada principal.' }
  ]
},
{
  id: 'l3', level: 2, title: 'Ordering at the Cafeteria', titleEs: 'Pedir en la cafetería',
  speakers: { A: { label: 'Cashier', pitch: 1.2, voice: 1 }, B: { label: 'Student', pitch: 0.92, voice: 0 } },
  lines: [['A', 'Hi there, what can I get you?'], ['B', 'Can I have a chicken sandwich and a large orange juice, please?'], ['A', 'Sorry, we don\'t have orange juice today. We have mango or apple.'], ['B', 'Mango, then. And is the sandwich spicy?'], ['A', 'A little. I can make it without chili if you want.'], ['B', 'Yes, without chili, please. How much is it?'], ['A', 'That\'s eighty-five pesos. Is it for here or to take away?'], ['B', 'To take away. I have class in five minutes!']],
  questions: [
    { q: 'What drink does the student finally choose?', o: ['Orange juice', 'Apple juice', 'Mango juice', 'Coffee'], a: 2, e: 'No había naranja; eligió mango.' },
    { q: 'How does the student want the sandwich?', o: ['Extra spicy', 'Without chili', 'Without chicken', 'Hot'], a: 1, e: 'Sin chile.' },
    { q: 'How much does the order cost?', o: ['58 pesos', '75 pesos', '85 pesos', '95 pesos'], a: 2, e: 'Eighty-five pesos.' },
    { q: 'Why does the student want it to take away?', o: ['The cafeteria is full', 'There is class in five minutes', 'It is raining', 'A friend is waiting'], a: 1, e: 'Tiene clase en cinco minutos.' }
  ]
},
{
  id: 'l4', level: 2, title: 'Asking for Directions', titleEs: 'Pedir direcciones',
  speakers: { A: { label: 'Exchange student', pitch: 1.0, voice: 0 }, B: { label: 'Librarian', pitch: 1.15, voice: 1 } },
  lines: [['A', 'Excuse me, how do I get to the Computer Laboratory?'], ['B', 'Go straight ahead until you see the fountain. Then turn right.'], ['A', 'Turn right at the fountain. Okay.'], ['B', 'Walk past the cafeteria. The lab is the gray building across from the Study Lounge.'], ['A', 'Is it far?'], ['B', 'No, it\'s about a five-minute walk. But it closes at six today, so hurry!']],
  questions: [
    { q: 'Where does the student want to go?', o: ['The library', 'The cafeteria', 'The Computer Laboratory', 'The Study Lounge'], a: 2, e: 'Al laboratorio de cómputo.' },
    { q: 'What should the student do at the fountain?', o: ['Turn left', 'Turn right', 'Stop', 'Go back'], a: 1, e: 'Turn right.' },
    { q: 'The lab is across from…', o: ['the fountain', 'the cafeteria', 'the Study Lounge', 'the main entrance'], a: 2, e: 'Enfrente del Study Lounge.' },
    { q: 'Why should the student hurry?', o: ['It is raining', 'The lab closes at six', 'The class started', 'The fountain is closing'], a: 1, e: 'Cierra a las seis.' }
  ]
},
{
  id: 'l5', level: 3, title: 'Office Hours', titleEs: 'Horario de asesoría',
  speakers: { A: { label: 'English Professor', pitch: 0.85, voice: 0 }, B: { label: 'Student', pitch: 1.1, voice: 1 } },
  lines: [['B', 'Professor, do you have a minute? I\'m worried about the listening section of the exam.'], ['A', 'Of course. What is the main problem?'], ['B', 'People speak too fast. I understand the words when I read them, but not when I hear them.'], ['A', 'That\'s very common. Try listening to short audios every day, first without the transcript, then with it.'], ['B', 'Should I listen to the same audio more than once?'], ['A', 'Yes, at least three times. The first time, focus on the general idea. The second time, on details. The third time, read the transcript while you listen.'], ['B', 'That sounds useful. I\'ll start tonight.']],
  questions: [
    { q: 'What is the student worried about?', o: ['Grammar', 'Listening', 'Writing', 'Vocabulary'], a: 1, e: 'La sección de listening.' },
    { q: 'What is the student\'s problem?', o: ['People speak too fast', 'The audio is too quiet', 'There is no transcript', 'The words are too long'], a: 0, e: 'Hablan demasiado rápido.' },
    { q: 'How many times should the student listen?', o: ['Once', 'Twice', 'At least three times', 'Ten times'], a: 2, e: 'Al menos tres veces.' },
    { q: 'What should the student focus on the first time?', o: ['Details', 'Spelling', 'The general idea', 'The transcript'], a: 2, e: 'La idea general.' }
  ]
},
{
  id: 'l6', level: 3, title: 'Team Project Meeting', titleEs: 'Reunión de proyecto',
  speakers: { A: { label: 'Team member 1', pitch: 1.05, voice: 0 }, B: { label: 'Team member 2', pitch: 1.2, voice: 1 } },
  lines: [['A', 'Okay, the deadline is next Friday. We need to divide the tasks.'], ['B', 'I can design the slides. I\'m good at that.'], ['A', 'Perfect. I\'ll write the introduction and the conclusion.'], ['B', 'Who is going to do the research?'], ['A', 'The other two members will look for sources, but they must be reliable, not random websites.'], ['B', 'Agreed. Let\'s meet again on Wednesday to check our progress.'], ['A', 'Sounds good. I\'ll create a shared folder tonight.']],
  questions: [
    { q: 'When is the deadline?', o: ['Next Monday', 'Next Wednesday', 'Next Friday', 'Tonight'], a: 2, e: 'Next Friday.' },
    { q: 'Who will design the slides?', o: ['Team member 1', 'Team member 2', 'The other two members', 'The professor'], a: 1, e: 'Team member 2 dice "I can design the slides".' },
    { q: 'What kind of sources do they need?', o: ['Random websites', 'Reliable sources', 'Videos only', 'Social media'], a: 1, e: 'Fuentes confiables.' },
    { q: 'When will they meet again?', o: ['On Wednesday', 'On Friday', 'Tomorrow', 'Next month'], a: 0, e: 'El miércoles.' }
  ]
},
{
  id: 'l7', level: 4, title: 'Campus Radio: Recycling Week', titleEs: 'Radio del campus: semana del reciclaje',
  speakers: { A: { label: 'Radio host', pitch: 1.0, voice: 0 }, B: { label: 'Science Professor', pitch: 0.85, voice: 1 } },
  lines: [['A', 'Welcome back to Campus Radio. Today we\'re talking about Recycling Week with the Science Professor.'], ['B', 'Thanks for having me. This year our goal is to reduce plastic waste by thirty percent.'], ['A', 'That\'s ambitious. How are you going to do it?'], ['B', 'We\'ve installed new recycling stations next to every building, and the cafeteria will stop selling plastic bottles.'], ['A', 'What can students do?'], ['B', 'Bring a reusable bottle, separate your waste correctly, and, above all, raise awareness among your friends. Small actions add up.']],
  questions: [
    { q: 'What is the goal of Recycling Week?', o: ['Reduce plastic waste by 30%', 'Close the cafeteria', 'Plant trees', 'Reduce paper by 50%'], a: 0, e: 'Reducir plástico 30%.' },
    { q: 'Where are the new recycling stations?', o: ['Only in the library', 'Next to every building', 'In the parking lot', 'Online'], a: 1, e: 'Junto a cada edificio.' },
    { q: 'What will the cafeteria stop selling?', o: ['Coffee', 'Sandwiches', 'Plastic bottles', 'Paper cups'], a: 2, e: 'Botellas de plástico.' },
    { q: '"Small actions add up" means…', o: ['Small actions are useless', 'Small actions together make a big difference', 'You need to do math', 'Only big actions matter'], a: 1, e: 'Las pequeñas acciones suman.' }
  ]
},
{
  id: 'l8', level: 4, title: 'A Job Interview', titleEs: 'Una entrevista de trabajo',
  speakers: { A: { label: 'Interviewer', pitch: 0.9, voice: 1 }, B: { label: 'Candidate', pitch: 1.1, voice: 0 } },
  lines: [['A', 'So, tell me about yourself.'], ['B', 'I\'m a third-year student. I\'ve worked as a tutor for two years, helping first-year students with English.'], ['A', 'Why do you want this internship?'], ['B', 'I want to improve my communication skills in a professional environment, and your company works with international clients.'], ['A', 'What is one weakness you have?'], ['B', 'Sometimes I spend too much time on details. I\'ve learned to use checklists to manage my time better.'], ['A', 'Great. We\'ll contact you by email next week.']],
  questions: [
    { q: 'How long has the candidate worked as a tutor?', o: ['One year', 'Two years', 'Three years', 'Six months'], a: 1, e: '"For two years".' },
    { q: 'Why does the candidate want the internship?', o: ['For the salary', 'To improve communication skills professionally', 'Because it\'s close to home', 'To stop studying'], a: 1, e: 'Mejorar habilidades de comunicación.' },
    { q: 'What is the candidate\'s weakness?', o: ['Arriving late', 'Spending too much time on details', 'Speaking too fast', 'Not working in teams'], a: 1, e: 'Dedicar demasiado tiempo a los detalles.' },
    { q: 'How will the company contact the candidate?', o: ['By phone', 'By email', 'In person', 'By letter'], a: 1, e: 'Por correo.' }
  ]
},
{
  id: 'l9', level: 5, title: 'Debate: AI in the Classroom', titleEs: 'Debate: IA en el aula',
  speakers: { A: { label: 'Moderator', pitch: 1.0, voice: 0 }, B: { label: 'Panelist', pitch: 1.15, voice: 1 } },
  lines: [['A', 'Our topic today is artificial intelligence in language learning. Is it a helpful tutor or a shortcut that prevents real learning?'], ['B', 'I\'d argue it depends on how it\'s used. As a personalized tutor that adapts to your level, it can be extremely valuable.'], ['A', 'But critics claim students simply copy the answers.'], ['B', 'That\'s a fair point. Nevertheless, the solution isn\'t banning it; it\'s teaching students to evaluate its answers critically.'], ['A', 'How would you do that in practice?'], ['B', 'For instance, students could compare two AI explanations of the same grammar point and check both against their course materials and their teacher.']],
  questions: [
    { q: 'What is the panelist\'s general position?', o: ['AI should be banned', 'It depends on how AI is used', 'AI is always a shortcut', 'Teachers are unnecessary'], a: 1, e: '"It depends on how it\'s used".' },
    { q: 'What do critics claim?', o: ['AI is too expensive', 'Students copy the answers', 'AI is too slow', 'AI doesn\'t speak English'], a: 1, e: 'Que los estudiantes copian.' },
    { q: 'What solution does the panelist propose?', o: ['Banning AI', 'Teaching students to evaluate AI answers critically', 'Using AI only at home', 'Using only one AI'], a: 1, e: 'Evaluar críticamente las respuestas.' },
    { q: 'What practical example is given?', o: ['Writing essays with AI', 'Comparing two AI explanations and checking them with course materials and the teacher', 'Translating everything', 'Asking AI to take exams'], a: 1, e: 'Comparar dos explicaciones y contrastarlas.' }
  ]
},
{
  id: 'l10', level: 5, title: 'Lecture: How Memory Works', titleEs: 'Conferencia: cómo funciona la memoria',
  speakers: { A: { label: 'Lecturer', pitch: 0.9, voice: 0 }, B: { label: 'Student', pitch: 1.15, voice: 1 } },
  lines: [['A', 'Today we\'ll look at why we forget. Shortly after learning something new, we lose a large part of it unless we review it.'], ['A', 'However, each time we review the information at the right moment, the memory becomes stronger and we forget it more slowly.'], ['B', 'So, is it better to review every day?'], ['A', 'Not necessarily. The intervals should grow: review after one day, then after three days, then after a week, and so on. This is the principle behind spaced repetition.'], ['B', 'And what happens if I get an answer wrong?'], ['A', 'Then the interval becomes shorter again. Mistakes aren\'t failures; they simply tell you what needs more attention.']],
  questions: [
    { q: 'What happens shortly after we learn something new?', o: ['We remember everything', 'We forget a large part unless we review', 'We learn faster', 'Nothing changes'], a: 1, e: 'Olvidamos gran parte si no repasamos.' },
    { q: 'According to the lecturer, review intervals should…', o: ['stay the same', 'grow longer', 'be random', 'be one hour'], a: 1, e: 'Los intervalos deben crecer.' },
    { q: 'What happens to the interval after a wrong answer?', o: ['It becomes longer', 'It becomes shorter', 'It disappears', 'It doubles'], a: 1, e: 'Se acorta.' },
    { q: 'How does the lecturer describe mistakes?', o: ['As failures', 'As signs of what needs more attention', 'As unimportant', 'As the end of learning'], a: 1, e: 'Indican qué necesita más atención.' }
  ]
}
] };
