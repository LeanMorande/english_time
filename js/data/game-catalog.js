/*
 * Internal contract for topics and minigames:
 * - Each topic is registered once with its practice and associated games.
 * - Game modules keep exposing start(mode, variant) and stop().
 * - Results and rewards continue through EnglishTimeRewards.
 * - The shared result is english-time:game-outcome.
 */
(() => {
  const topics = [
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
    },
    {
      id: "numbers",
      title: "Numbers",
      adminResourceLabel: "Numbers",
      gameIds: ["numbers-place-the-number", "numbers-match"]
    }
  ];

  const games = [
    {
      id: "greetings-mini-games",
      title: "Greetings Minijuego 1",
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
      title: "Greetings Minijuego 2",
      practiceSection: "greetings",
      challengeMode: "hard",
      guide: {
        icons: ["🕒", "→", "👋"],
        help: "Mira. Elige el saludo."
      }
    },
    {
      id: "mochila-o-pelota",
      title: "Days Minijuego 1",
      practiceSection: "days",
      challengeMode: "random",
      guide: {
        icons: ["🔊", "→", "🎒", "⚽"],
        help: "School: día de escuela. Weekend: Fin de semana."
      }
    },
    {
      id: "weekdays-detective",
      title: "Days Minijuego 2",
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
      title: "Months Minijuego 1",
      practiceSection: "months",
      challengeMode: "random",
      guide: {
        icons: ["📅", "→", "❄️ 🌸 ☀️ 🍂"],
        help: "Oye el mes. Elige la estación."
      }
    },
    {
      id: "months-detective",
      title: "Months Minijuego 2",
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
      title: "Alphabet Minijuego 1",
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
      title: "Alphabet Minijuego 2",
      practiceSection: "alphabet",
      challengeMode: "random",
      variant: "letter-blaster",
      guide: {
        icons: ["🔊", "→", "💥"],
        help: "Oye. Dispara a la letra."
      }
    },
    {
      id: "numbers-place-the-number",
      title: "Numbers Minijuego 1",
      practiceSection: "numbers",
      challengeMode: "hard",
      variant: "numbers-place",
      guide: {
        icons: ["🔊", "→", "333"],
        help: "Escucha el número. Coloca su cifra."
      }
    },
    {
      id: "numbers-match",
      title: "Numbers Minijuego 2",
      practiceSection: "numbers",
      challengeMode: "hard",
      variant: "numbers-match",
      guide: {
        icons: ["one hundred five", "→", "105"],
        help: "Asocia el número escrito en inglés con su cifra."
      }
    }
  ];

  const catalog = Object.freeze({
    topics: Object.freeze(topics.map((topic) => Object.freeze({
      ...topic,
      gameIds: Object.freeze(topic.gameIds.slice())
    }))),
    games: Object.freeze(games.map((game) => Object.freeze({
      ...game,
      guide: Object.freeze({
        ...game.guide,
        icons: Object.freeze(game.guide.icons.slice())
      })
    })))
  });

  window.EnglishTimeGameCatalogData = Object.freeze({
    topics,
    games,
    catalog
  });
})();
