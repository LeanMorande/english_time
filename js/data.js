// Contenido editable: para agregar una palabra, añade un objeto a la lista correspondiente.
// Las rutas de imagen y audio son relativas a index.html.
const WORDS = {
  // cue y timeOfDay son opcionales y activan las ayudas visuales de Greetings.
  greetings: [
    { id: "hello", texto: "Hello", es: "Hola", cue: "meet", imagen: "img/hello.png", audio: "audio/hello.webm" },
    { id: "hi", texto: "Hi", es: "Hola", cue: "meet", imagen: "img/hi.png", audio: "audio/hi.webm" },
    { id: "good-morning", texto: "Good morning", es: "Buenos días", timeOfDay: "morning", imagen: "img/good-morning.png", audio: "audio/good-morning.webm" },
    { id: "good-afternoon", texto: "Good afternoon", es: "Buenas tardes", timeOfDay: "afternoon", imagen: "img/good-afternoon.png", audio: "audio/good-afternoon.webm" },
    { id: "good-evening", texto: "Good evening", es: "Buenas tardes / noches", timeOfDay: "evening", imagen: "img/good-evening.png", audio: "audio/good-evening.webm" },
    { id: "good-night", texto: "Good night", es: "Buenas noches", timeOfDay: "night", imagen: "img/good-night.png", audio: "audio/good-night.webm" },
    { id: "goodbye", texto: "Goodbye", es: "Adiós", cue: "part", imagen: "img/goodbye.png", audio: "audio/goodbye.webm" },
    { id: "bye", texto: "Bye", es: "Chao", cue: "part", imagen: "img/bye.png", audio: "audio/bye.webm" },
    { id: "see-you-later", texto: "See you later", es: "Hasta luego", cue: "later", imagen: "img/see-you-later.png", audio: "audio/see-you-later.webm" },
    { id: "thank-you", texto: "Thank you", es: "Gracias", imagen: "img/thank-you.png", audio: "audio/thank-you.webm" },
    { id: "please", texto: "Please", es: "Por favor", imagen: "img/please.png", audio: "audio/please.webm" }
  ],
  // El orden comienza en domingo: Sunday es el día 1 y Saturday el día 7.
  days: [
    { id: "sunday", texto: "Sunday", es: "Domingo", position: 1, imagen: "img/sunday.png", audio: "audio/sunday.webm", weekend: true },
    { id: "monday", texto: "Monday", es: "Lunes", position: 2, imagen: "img/monday.png", audio: "audio/monday.webm" },
    { id: "tuesday", texto: "Tuesday", es: "Martes", position: 3, imagen: "img/tuesday.png", audio: "audio/tuesday.webm" },
    { id: "wednesday", texto: "Wednesday", es: "Miércoles", position: 4, imagen: "img/wednesday.png", audio: "audio/wednesday.webm" },
    { id: "thursday", texto: "Thursday", es: "Jueves", position: 5, imagen: "img/thursday.png", audio: "audio/thursday.webm" },
    { id: "friday", texto: "Friday", es: "Viernes", position: 6, imagen: "img/friday.png", audio: "audio/friday.webm" },
    { id: "saturday", texto: "Saturday", es: "Sábado", position: 7, imagen: "img/saturday.png", audio: "audio/saturday.webm", weekend: true }
  ],
  // Estaciones del hemisferio norte: invierno (dic-feb), primavera (mar-may), verano (jun-ago), otoño (sep-nov).
  months: [
    { id: "january", texto: "January", es: "Enero", position: 1, season: "winter", imagen: "img/january.png", audio: "audio/january.webm" },
    { id: "february", texto: "February", es: "Febrero", position: 2, season: "winter", imagen: "img/february.png", audio: "audio/february.webm" },
    { id: "march", texto: "March", es: "Marzo", position: 3, season: "spring", imagen: "img/march.png", audio: "audio/march.webm" },
    { id: "april", texto: "April", es: "Abril", position: 4, season: "spring", imagen: "img/april.png", audio: "audio/april.webm" },
    { id: "may", texto: "May", es: "Mayo", position: 5, season: "spring", imagen: "img/may.png", audio: "audio/may.webm" },
    { id: "june", texto: "June", es: "Junio", position: 6, season: "summer", imagen: "img/june.png", audio: "audio/june.webm" },
    { id: "july", texto: "July", es: "Julio", position: 7, season: "summer", imagen: "img/july.png", audio: "audio/july.webm" },
    { id: "august", texto: "August", es: "Agosto", position: 8, season: "summer", imagen: "img/august.png", audio: "audio/august.webm" },
    { id: "september", texto: "September", es: "Septiembre", position: 9, season: "autumn", imagen: "img/september.png", audio: "audio/september.webm" },
    { id: "october", texto: "October", es: "Octubre", position: 10, season: "autumn", imagen: "img/october.png", audio: "audio/october.webm" },
    { id: "november", texto: "November", es: "Noviembre", position: 11, season: "autumn", imagen: "img/november.png", audio: "audio/november.webm" },
    { id: "december", texto: "December", es: "Diciembre", position: 12, season: "winter", imagen: "img/december.png", audio: "audio/december.webm" }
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
