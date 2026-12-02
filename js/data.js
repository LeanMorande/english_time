// "texto" is the English practice stimulus; es/pt are optional meaning hints.
// Contenido editable: para agregar una palabra, añade un objeto a la lista correspondiente.
// Las rutas de imagen y audio son relativas a index.html.
const WORDS = {
  // cue y timeOfDay son opcionales y activan las ayudas visuales de Greetings.
  greetings: [
    { id: "hello", texto: "Hello", es: "Hola", pt: "Olá", cue: "meet", imagen: "img/hello.png", audio: "audio/hello.webm" },
    { id: "hi", texto: "Hi", es: "Hola", pt: "Olá", cue: "meet", imagen: "img/hi.png", audio: "audio/hi.webm" },
    { id: "good-morning", texto: "Good morning", es: "Buenos días", pt: "Bom dia", timeOfDay: "morning", imagen: "img/good-morning.png", audio: "audio/good-morning.webm" },
    { id: "good-afternoon", texto: "Good afternoon", es: "Buenas tardes", pt: "Boa tarde", timeOfDay: "afternoon", imagen: "img/good-afternoon.png", audio: "audio/good-afternoon.webm" },
    { id: "good-evening", texto: "Good evening", es: "Buenas tardes / noches", pt: "Boa noite", timeOfDay: "evening", imagen: "img/good-evening.png", audio: "audio/good-evening.webm" },
    { id: "good-night", texto: "Good night", es: "Buenas noches", pt: "Boa noite", timeOfDay: "night", imagen: "img/good-night.png", audio: "audio/good-night.webm" },
    { id: "goodbye", texto: "Goodbye", es: "Adiós", pt: "Adeus", cue: "part", imagen: "img/goodbye.png", audio: "audio/goodbye.webm" },
    { id: "bye", texto: "Bye", es: "Chao", pt: "Tchau", cue: "part", imagen: "img/bye.png", audio: "audio/bye.webm" },
    { id: "see-you-later", texto: "See you later", es: "Hasta luego", pt: "Até logo", cue: "later", imagen: "img/see-you-later.png", audio: "audio/see-you-later.webm" },
    { id: "thank-you", texto: "Thank you", es: "Gracias", pt: "Obrigado/a", imagen: "img/thank-you.png", audio: "audio/thank-you.webm" },
    { id: "please", texto: "Please", es: "Por favor", pt: "Por favor", imagen: "img/please.png", audio: "audio/please.webm" }
  ],
  // El orden comienza en domingo: Sunday es el día 1 y Saturday el día 7.
  days: [
    { id: "sunday", texto: "Sunday", es: "Domingo", pt: "Domingo", position: 1, imagen: "img/sunday.png", audio: "audio/sunday.webm", weekend: true },
    { id: "monday", texto: "Monday", es: "Lunes", pt: "Segunda-feira", position: 2, imagen: "img/monday.png", audio: "audio/monday.webm" },
    { id: "tuesday", texto: "Tuesday", es: "Martes", pt: "Terça-feira", position: 3, imagen: "img/tuesday.png", audio: "audio/tuesday.webm" },
    { id: "wednesday", texto: "Wednesday", es: "Miércoles", pt: "Quarta-feira", position: 4, imagen: "img/wednesday.png", audio: "audio/wednesday.webm" },
    { id: "thursday", texto: "Thursday", es: "Jueves", pt: "Quinta-feira", position: 5, imagen: "img/thursday.png", audio: "audio/thursday.webm" },
    { id: "friday", texto: "Friday", es: "Viernes", pt: "Sexta-feira", position: 6, imagen: "img/friday.png", audio: "audio/friday.webm" },
    { id: "saturday", texto: "Saturday", es: "Sábado", pt: "Sábado", position: 7, imagen: "img/saturday.png", audio: "audio/saturday.webm", weekend: true }
  ],
  // Estaciones del hemisferio norte: invierno (dic-feb), primavera (mar-may), verano (jun-ago), otoño (sep-nov).
  months: [
    { id: "january", texto: "January", es: "Enero", pt: "Janeiro", position: 1, season: "winter", imagen: "img/january.png", audio: "audio/january.webm" },
    { id: "february", texto: "February", es: "Febrero", pt: "Fevereiro", position: 2, season: "winter", imagen: "img/february.png", audio: "audio/february.webm" },
    { id: "march", texto: "March", es: "Marzo", pt: "Março", position: 3, season: "spring", imagen: "img/march.png", audio: "audio/march.webm" },
    { id: "april", texto: "April", es: "Abril", pt: "Abril", position: 4, season: "spring", imagen: "img/april.png", audio: "audio/april.webm" },
    { id: "may", texto: "May", es: "Mayo", pt: "Maio", position: 5, season: "spring", imagen: "img/may.png", audio: "audio/may.webm" },
    { id: "june", texto: "June", es: "Junio", pt: "Junho", position: 6, season: "summer", imagen: "img/june.png", audio: "audio/june.webm" },
    { id: "july", texto: "July", es: "Julio", pt: "Julho", position: 7, season: "summer", imagen: "img/july.png", audio: "audio/july.webm" },
    { id: "august", texto: "August", es: "Agosto", pt: "Agosto", position: 8, season: "summer", imagen: "img/august.png", audio: "audio/august.webm" },
    { id: "september", texto: "September", es: "Septiembre", pt: "Setembro", position: 9, season: "autumn", imagen: "img/september.png", audio: "audio/september.webm" },
    { id: "october", texto: "October", es: "Octubre", pt: "Outubro", position: 10, season: "autumn", imagen: "img/october.png", audio: "audio/october.webm" },
    { id: "november", texto: "November", es: "Noviembre", pt: "Novembro", position: 11, season: "autumn", imagen: "img/november.png", audio: "audio/november.webm" },
    { id: "december", texto: "December", es: "Diciembre", pt: "Dezembro", position: 12, season: "winter", imagen: "img/december.png", audio: "audio/december.webm" }
  ],
  alphabet: [
    { id: "letter-a", texto: "A", example: "Apple", exampleIcon: "🍎" },
    { id: "letter-b", texto: "B", example: "Ball", exampleIcon: "⚽" },
    { id: "letter-c", texto: "C", example: "Cat", exampleIcon: "🐱" },
    { id: "letter-d", texto: "D", example: "Dog", exampleIcon: "🐶" },
    { id: "letter-e", texto: "E", example: "Elephant", exampleIcon: "🐘" },
    { id: "letter-f", texto: "F", example: "Fish", exampleIcon: "🐟" },
    { id: "letter-g", texto: "G", example: "Giraffe", exampleIcon: "🦒" },
    { id: "letter-h", texto: "H", example: "House", exampleIcon: "🏠" },
    { id: "letter-i", texto: "I", example: "Ice cream", exampleIcon: "🍦" },
    { id: "letter-j", texto: "J", example: "Juice", exampleIcon: "🧃" },
    { id: "letter-k", texto: "K", example: "Kite", exampleIcon: "🪁" },
    { id: "letter-l", texto: "L", example: "Lion", exampleIcon: "🦁" },
    { id: "letter-m", texto: "M", example: "Moon", exampleIcon: "🌙" },
    { id: "letter-n", texto: "N", example: "Nest", exampleIcon: "🪺" },
    { id: "letter-o", texto: "O", example: "Octopus", exampleIcon: "🐙" },
    { id: "letter-p", texto: "P", example: "Pizza", exampleIcon: "🍕" },
    { id: "letter-q", texto: "Q", example: "Queen", exampleIcon: "👑" },
    { id: "letter-r", texto: "R", example: "Robot", exampleIcon: "🤖" },
    { id: "letter-s", texto: "S", example: "Sun", exampleIcon: "☀️" },
    { id: "letter-t", texto: "T", example: "Tiger", exampleIcon: "🐯" },
    { id: "letter-u", texto: "U", example: "Umbrella", exampleIcon: "☂️" },
    { id: "letter-v", texto: "V", example: "Violin", exampleIcon: "🎻" },
    { id: "letter-w", texto: "W", example: "Whale", exampleIcon: "🐳" },
    { id: "letter-x", texto: "X", example: "Xylophone", exampleIcon: "🎼" },
    { id: "letter-y", texto: "Y", example: "Yo-yo", exampleIcon: "🪀" },
    { id: "letter-z", texto: "Z", example: "Zebra", exampleIcon: "🦓" }
  ]
};

/*
 * Contrato interno para temas y minijuegos:
 * - Cada tema se registra una sola vez aquí con su práctica y sus dos juegos.
 * - Los módulos de juego exponen start(mode, variant) y stop(); los resultados
 *   se publican con EnglishTimeRewards.award u offerRetry.
 * - La puntuación, el audio, los errores y los minutos se gestionan mediante
 *   EnglishTimeRewards; no se duplica esa lógica en cada juego.
 * - Título, estímulos y respuestas permanecen en inglés. Las ayudas de interfaz
 *   pasan por EnglishTimeApp.translate y se redactan en ES/PT.
 * - Para añadir Numbers u otro tema: registrar WORDS, tema y juegos aquí; luego
 *   conectar una columna y un módulo existentes con el mismo ciclo y helpers.
 */
const englishTimeTopics = [
  {
    id: "greetings",
    title: "Greetings",
    adminResourceLabel: "Greetings",
    gameIds: ["greetings-mini-games", "escanner-del-reloj"]
  },
  {
    id: "days",
    title: "Days of the week",
    adminResourceLabel: "Days of the week",
    gameIds: ["mochila-o-pelota", "weekdays-detective"]
  },
  {
    id: "months",
    title: "Months",
    adminResourceLabel: "Months",
    gameIds: ["ascensor-de-las-estaciones", "months-detective"]
  },
  {
    id: "alphabet",
    title: "Alphabet",
    gameIds: ["alphabet-listen-and-find", "alphabet-letter-blaster"]
  }
];

const englishTimeGames = [
  {
    id: "greetings-mini-games",
    title: "Sound Match",
    practiceSection: "greetings",
    challengeMode: "random",
    variant: "sound",
    guide: {
      icons: ["🔊", "→", "💬"],
      help: "Escucha. Elige el saludo."
    }
  },
  {
    id: "escanner-del-reloj",
    title: "The Clock Scanner",
    practiceSection: "greetings",
    challengeMode: "hard",
    guide: {
      icons: ["🕒", "→", "👋"],
      help: "Mira. Elige el saludo."
    }
  },
  {
    id: "mochila-o-pelota",
    title: "Backpack or Ball",
    practiceSection: "days",
    challengeMode: "random",
    guide: {
      icons: ["🔊", "→", "🎒", "⚽"],
      help: "School: con clase. Weekend: sábado y domingo."
    }
  },
  {
    id: "weekdays-detective",
    title: "Day Detective",
    practiceSection: "days",
    challengeMode: "hard",
    variant: "days",
    guide: {
      icons: ["🔊", "→", "1 2 3"],
      help: "Oye el día. Toca su número."
    }
  },
  {
    id: "ascensor-de-las-estaciones",
    title: "The Seasons Elevator",
    practiceSection: "months",
    challengeMode: "random",
    guide: {
      icons: ["📅", "→", "❄️ 🌸 ☀️ 🍂"],
      help: "Oye el mes. Elige la estación."
    }
  },
  {
    id: "months-detective",
    title: "Month Detective",
    practiceSection: "months",
    challengeMode: "hard",
    variant: "months",
    guide: {
      icons: ["🔊", "→", "1 2 3"],
      help: "Oye el mes. Toca su número."
    }
  },
  {
    id: "alphabet-listen-and-find",
    title: "Listen & Find",
    practiceSection: "alphabet",
    challengeMode: "random",
    variant: "listen",
    guide: {
      icons: ["🔊", "→", "ABC"],
      help: "Oye. Toca la letra."
    }
  },
  {
    id: "alphabet-letter-blaster",
    title: "Letter Blaster",
    practiceSection: "alphabet",
    challengeMode: "random",
    variant: "letter-blaster",
    guide: {
      icons: ["🔊", "→", "💥"],
      help: "Oye. Dispara a la letra."
    }
  }
];

window.EnglishTimeGameCatalog = Object.freeze({
  topics: Object.freeze(englishTimeTopics.map((topic) => Object.freeze({
    ...topic,
    gameIds: Object.freeze(topic.gameIds.slice())
  }))),
  games: Object.freeze(englishTimeGames.map((game) => Object.freeze({
    ...game,
    guide: Object.freeze({
      ...game.guide,
      icons: Object.freeze(game.guide.icons.slice())
    })
  })))
});
