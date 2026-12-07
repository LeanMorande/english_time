// "texto" is the English practice stimulus; es/pt are optional meaning hints.
// Routes are relative to index.html and remain unchanged during data migration.
(() => {
  const numberEnglishTens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty",
    "Sixty", "Seventy", "Eighty", "Ninety"
  ];
  const numberEnglishHundreds = {
    200: "Two hundred",
    300: "Three hundred",
    400: "Four hundred",
    500: "Five hundred",
    600: "Six hundred",
    700: "Seven hundred",
    800: "Eight hundred",
    900: "Nine hundred"
  };
  const numberEnglishUnderTwenty = [
    "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven",
    "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen",
    "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
  ];

  function numberEnglishName(value) {
    if (value === 100) return "One hundred";
    if (value === 1000) return "One thousand";
    if (Object.prototype.hasOwnProperty.call(numberEnglishHundreds, value)) {
      return numberEnglishHundreds[value];
    }
    if (value > 100 && value < 1000) {
      const hundreds = Math.floor(value / 100) * 100;
      const remainder = value % 100;
      if (remainder === 0) {
        return numberEnglishHundreds[hundreds] || "One hundred";
      }
      const hundredName = hundreds === 100
        ? "One hundred"
        : numberEnglishHundreds[hundreds];
      return `${hundredName} ${numberEnglishName(remainder).toLowerCase()}`;
    }
    if (value < 20) return numberEnglishUnderTwenty[value];
    const tens = Math.floor(value / 10);
    const ones = value % 10;
    return ones ? `${numberEnglishTens[tens]}-${numberEnglishUnderTwenty[ones].toLowerCase()}` : numberEnglishTens[tens];
  }

  const numberSpanishTens = [
    "", "", "Veinte", "Treinta", "Cuarenta", "Cincuenta",
    "Sesenta", "Setenta", "Ochenta", "Noventa"
  ];
  const numberSpanishUnderTwenty = [
    "Cero", "Uno", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete",
    "Ocho", "Nueve", "Diez", "Once", "Doce", "Trece",
    "Catorce", "Quince", "Dieciséis", "Diecisiete", "Dieciocho", "Diecinueve"
  ];
  const numberSpanishTwenty = [
    "Veinte", "Veintiuno", "Veintidós", "Veintitrés", "Veinticuatro",
    "Veinticinco", "Veintiséis", "Veintisiete", "Veintiocho", "Veintinueve"
  ];
  const numberSpanishHundreds = {
    200: "Doscientos",
    300: "Trescientos",
    400: "Cuatrocientos",
    500: "Quinientos",
    600: "Seiscientos",
    700: "Setecientos",
    800: "Ochocientos",
    900: "Novecientos"
  };

  function numberSpanishName(value) {
    if (value === 100) return "Cien";
    if (value === 1000) return "Mil";
    if (Object.prototype.hasOwnProperty.call(numberSpanishHundreds, value)) {
      return numberSpanishHundreds[value];
    }
    if (value > 100 && value < 1000) {
      const hundreds = Math.floor(value / 100) * 100;
      const remainder = value % 100;
      if (remainder === 0) {
        return numberSpanishHundreds[hundreds] || "Cien";
      }
      const hundredName = hundreds === 100
        ? "Ciento"
        : numberSpanishHundreds[hundreds];
      return `${hundredName} ${numberSpanishName(remainder).toLowerCase()}`;
    }
    if (value < 20) return numberSpanishUnderTwenty[value];
    if (value < 30) return numberSpanishTwenty[value - 20];
    const tens = Math.floor(value / 10);
    const ones = value % 10;
    return ones
      ? `${numberSpanishTens[tens]} y ${numberSpanishUnderTwenty[ones].toLowerCase()}`
      : numberSpanishTens[tens];
  }

  const numberPortugueseTens = [
    "", "", "Vinte", "Trinta", "Quarenta", "Cinquenta",
    "Sessenta", "Setenta", "Oitenta", "Noventa"
  ];
  const numberPortugueseUnderTwenty = [
    "Zero", "Um", "Dois", "Três", "Quatro", "Cinco", "Seis", "Sete",
    "Oito", "Nove", "Dez", "Onze", "Doze", "Treze",
    "Catorze", "Quinze", "Dezasseis", "Dezassete", "Dezoito", "Dezanove"
  ];
  const numberPortugueseHundreds = {
    200: "Duzentos",
    300: "Trezentos",
    400: "Quatrocentos",
    500: "Quinhentos",
    600: "Seiscentos",
    700: "Setecentos",
    800: "Oitocentos",
    900: "Novecentos"
  };

  function numberPortugueseName(value) {
    if (value === 100) return "Cem";
    if (value === 1000) return "Mil";
    if (Object.prototype.hasOwnProperty.call(numberPortugueseHundreds, value)) {
      return numberPortugueseHundreds[value];
    }
    if (value > 100 && value < 1000) {
      const hundreds = Math.floor(value / 100) * 100;
      const remainder = value % 100;
      if (remainder === 0) {
        return numberPortugueseHundreds[hundreds] || "Cem";
      }
      const hundredName = hundreds === 100
        ? "Cento"
        : numberPortugueseHundreds[hundreds];
      return `${hundredName} e ${numberPortugueseName(remainder).toLowerCase()}`;
    }
    if (value < 20) return numberPortugueseUnderTwenty[value];
    const tens = Math.floor(value / 10);
    const ones = value % 10;
    return ones
      ? `${numberPortugueseTens[tens]} e ${numberPortugueseUnderTwenty[ones].toLowerCase()}`
      : numberPortugueseTens[tens];
  }

  const WORDS = {
    // cue y timeOfDay are optional and enable visual hints for Greetings.
    greetings: [
      { id: "hello", texto: "Hello", es: "Hola", pt: "Olá", cue: "meet", imagen: "img/hello.png", audio: "audio/greetings/hello.wav" },
      { id: "hi", texto: "Hi", es: "Hola", pt: "Olá", cue: "meet", imagen: "img/hi.png", audio: "audio/greetings/hi.wav" },
      { id: "good-morning", texto: "Good morning", es: "Buenos días", pt: "Bom dia", timeOfDay: "morning", imagen: "img/good-morning.png", audio: "audio/greetings/good-morning.wav" },
      { id: "good-afternoon", texto: "Good afternoon", es: "Buenas tardes", pt: "Boa tarde", timeOfDay: "afternoon", imagen: "img/good-afternoon.png", audio: "audio/greetings/good-afternoon.wav" },
      { id: "good-evening", texto: "Good evening", es: "Buenas tardes / noches", pt: "Boa noite", timeOfDay: "evening", imagen: "img/good-evening.png", audio: "audio/greetings/good-evening.wav" },
      { id: "good-night", texto: "Good night", es: "Buenas noches", pt: "Boa noite", timeOfDay: "night", imagen: "img/good-night.png", audio: "audio/greetings/good-night.wav" },
      { id: "goodbye", texto: "Goodbye", es: "Adiós", pt: "Adeus", cue: "part", imagen: "img/goodbye.png", audio: "audio/greetings/goodbye.wav" },
      { id: "bye", texto: "Bye", es: "Chao", pt: "Tchau", cue: "part", imagen: "img/bye.png", audio: "audio/greetings/bye.wav" },
      { id: "see-you-later", texto: "See you later", es: "Hasta luego", pt: "Até logo", cue: "later", imagen: "img/see-you-later.png", audio: "audio/greetings/see-you-later.wav" },
      { id: "thank-you", texto: "Thank you", es: "Gracias", pt: "Obrigado/a", imagen: "img/thank-you.png", audio: "audio/greetings/thank-you.wav" },
      { id: "please", texto: "Please", es: "Por favor", pt: "Por favor", imagen: "img/please.png", audio: "audio/greetings/please.wav" }
    ],
    // The order starts on Sunday: Sunday is day 1 and Saturday is day 7.
    days: [
      { id: "sunday", texto: "Sunday", es: "Domingo", pt: "Domingo", position: 1, imagen: "img/sunday.png", audio: "audio/days/sunday.wav", weekend: true },
      { id: "monday", texto: "Monday", es: "Lunes", pt: "Segunda-feira", position: 2, imagen: "img/monday.png", audio: "audio/days/monday.wav" },
      { id: "tuesday", texto: "Tuesday", es: "Martes", pt: "Terça-feira", position: 3, imagen: "img/tuesday.png", audio: "audio/days/tuesday.wav" },
      { id: "wednesday", texto: "Wednesday", es: "Miércoles", pt: "Quarta-feira", position: 4, imagen: "img/wednesday.png", audio: "audio/days/wednesday.wav" },
      { id: "thursday", texto: "Thursday", es: "Jueves", pt: "Quinta-feira", position: 5, imagen: "img/thursday.png", audio: "audio/days/thursday.wav" },
      { id: "friday", texto: "Friday", es: "Viernes", pt: "Sexta-feira", position: 6, imagen: "img/friday.png", audio: "audio/days/friday.wav" },
      { id: "saturday", texto: "Saturday", es: "Sábado", pt: "Sábado", position: 7, imagen: "img/saturday.png", audio: "audio/days/saturday.wav", weekend: true }
    ],
    // Northern hemisphere seasons: winter (Dec-Feb), spring (Mar-May), summer (Jun-Aug), autumn (Sep-Nov).
    months: [
      { id: "january", texto: "January", es: "Enero", pt: "Janeiro", position: 1, season: "winter", imagen: "img/january.png", audio: "audio/months/january.wav" },
      { id: "february", texto: "February", es: "Febrero", pt: "Fevereiro", position: 2, season: "winter", imagen: "img/february.png", audio: "audio/months/february.wav" },
      { id: "march", texto: "March", es: "Marzo", pt: "Março", position: 3, season: "spring", imagen: "img/march.png", audio: "audio/months/march.wav" },
      { id: "april", texto: "April", es: "Abril", pt: "Abril", position: 4, season: "spring", imagen: "img/april.png", audio: "audio/months/april.wav" },
      { id: "may", texto: "May", es: "Mayo", pt: "Maio", position: 5, season: "spring", imagen: "img/may.png", audio: "audio/months/may.wav" },
      { id: "june", texto: "June", es: "Junio", pt: "Junho", position: 6, season: "summer", imagen: "img/june.png", audio: "audio/months/june.wav" },
      { id: "july", texto: "July", es: "Julio", pt: "Julho", position: 7, season: "summer", imagen: "img/july.png", audio: "audio/months/july.wav" },
      { id: "august", texto: "August", es: "Agosto", pt: "Agosto", position: 8, season: "summer", imagen: "img/august.png", audio: "audio/months/august.wav" },
      { id: "september", texto: "September", es: "Septiembre", pt: "Setembro", position: 9, season: "autumn", imagen: "img/september.png", audio: "audio/months/september.wav" },
      { id: "october", texto: "October", es: "Octubre", pt: "Outubro", position: 10, season: "autumn", imagen: "img/october.png", audio: "audio/months/october.wav" },
      { id: "november", texto: "November", es: "Noviembre", pt: "Novembro", position: 11, season: "autumn", imagen: "img/november.png", audio: "audio/months/november.wav" },
      { id: "december", texto: "December", es: "Diciembre", pt: "Dezembro", position: 12, season: "winter", imagen: "img/december.png", audio: "audio/months/december.wav" }
    ],
    alphabet: [
      { id: "letter-a", texto: "A", example: "Apple", exampleIcon: "🍎", audio: "audio/letters/a.wav" },
      { id: "letter-b", texto: "B", example: "Ball", exampleIcon: "⚽", audio: "audio/letters/b.wav" },
      { id: "letter-c", texto: "C", example: "Cat", exampleIcon: "🐱", audio: "audio/letters/c.wav" },
      { id: "letter-d", texto: "D", example: "Dog", exampleIcon: "🐶", audio: "audio/letters/d.wav" },
      { id: "letter-e", texto: "E", example: "Elephant", exampleIcon: "🐘", audio: "audio/letters/e.wav" },
      { id: "letter-f", texto: "F", example: "Fish", exampleIcon: "🐟", audio: "audio/letters/f.wav" },
      { id: "letter-g", texto: "G", example: "Giraffe", exampleIcon: "🦒", audio: "audio/letters/g.wav" },
      { id: "letter-h", texto: "H", example: "House", exampleIcon: "🏠", audio: "audio/letters/h.wav" },
      { id: "letter-i", texto: "I", example: "Ice cream", exampleIcon: "🍦", audio: "audio/letters/i.wav" },
      { id: "letter-j", texto: "J", example: "Juice", exampleIcon: "🧃", audio: "audio/letters/j.wav" },
      { id: "letter-k", texto: "K", example: "Kite", exampleIcon: "🪁", audio: "audio/letters/k.wav" },
      { id: "letter-l", texto: "L", example: "Lion", exampleIcon: "🦁", audio: "audio/letters/l.wav" },
      { id: "letter-m", texto: "M", example: "Moon", exampleIcon: "🌙", audio: "audio/letters/m.wav" },
      { id: "letter-n", texto: "N", example: "Nest", exampleIcon: "🪺", audio: "audio/letters/n.wav" },
      { id: "letter-o", texto: "O", example: "Octopus", exampleIcon: "🐙", audio: "audio/letters/o.wav" },
      { id: "letter-p", texto: "P", example: "Pizza", exampleIcon: "🍕", audio: "audio/letters/p.wav" },
      { id: "letter-q", texto: "Q", example: "Queen", exampleIcon: "👑", audio: "audio/letters/q.wav" },
      { id: "letter-r", texto: "R", example: "Robot", exampleIcon: "🤖", audio: "audio/letters/r.wav" },
      { id: "letter-s", texto: "S", example: "Sun", exampleIcon: "☀️", audio: "audio/letters/s.wav" },
      { id: "letter-t", texto: "T", example: "Tiger", exampleIcon: "🐯", audio: "audio/letters/t.wav" },
      { id: "letter-u", texto: "U", example: "Umbrella", exampleIcon: "☂️", audio: "audio/letters/u.wav" },
      { id: "letter-v", texto: "V", example: "Violin", exampleIcon: "🎻", audio: "audio/letters/v.wav" },
      { id: "letter-w", texto: "W", example: "Whale", exampleIcon: "🐳", audio: "audio/letters/w.wav" },
      { id: "letter-x", texto: "X", example: "Xylophone", exampleIcon: "🎼", audio: "audio/letters/x.wav" },
      { id: "letter-y", texto: "Y", example: "Yo-yo", exampleIcon: "🪀", audio: "audio/letters/y.wav" },
      { id: "letter-z", texto: "Z", example: "Zebra", exampleIcon: "🦓", audio: "audio/letters/z.wav" }
    ],
    numbers: [
      {
        id: "number-0",
        value: 0,
        texto: numberEnglishName(0),
        es: numberSpanishName(0),
        pt: numberPortugueseName(0),
        audio: "audio/numbers/0.wav"
      },
      ...Array.from({ length: 1000 }, (_, index) => {
        const value = index + 1;
        return {
          id: `number-${value}`,
          value,
          texto: numberEnglishName(value),
          es: numberSpanishName(value),
          pt: numberPortugueseName(value),
          audio: `audio/numbers/${value}.wav`
        };
      })
    ]
  };

  window.EnglishTimeVocabularyData = Object.freeze({
    numberEnglishTens,
    numberEnglishHundreds,
    numberEnglishUnderTwenty,
    numberEnglishName,
    numberSpanishTens,
    numberSpanishUnderTwenty,
    numberSpanishTwenty,
    numberSpanishHundreds,
    numberSpanishName,
    numberPortugueseTens,
    numberPortugueseUnderTwenty,
    numberPortugueseHundreds,
    numberPortugueseName,
    words: WORDS
  });
})();
