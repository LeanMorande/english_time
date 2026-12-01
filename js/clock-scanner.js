// Minijuego de saludos que reutiliza los audios y resultados compartidos.
(() => {
  const translate = (text, variables = {}) => window.EnglishTimeApp.translate(text, variables);
  const gameId = "escanner-del-reloj";
  const periods = [
    { id: "morning", label: "Morning", emoji: "🌅" },
    { id: "afternoon", label: "Afternoon", emoji: "☀️" },
    { id: "evening", label: "Evening", emoji: "🌇" },
    { id: "night", label: "Night", emoji: "🌙" }
  ];
  const greetings = WORDS.greetings;
  const periodEmoji = document.getElementById("clock-scanner-period-emoji");
  const periodLabel = document.getElementById("clock-scanner-period");
  const directionLabel = document.getElementById("clock-scanner-direction");
  const progress = document.getElementById("clock-scanner-progress");
  const choices = document.getElementById("clock-scanner-choices");
  const audioButton = document.getElementById("clock-scanner-audio");
  const scene = document.getElementById("clock-scanner-scene");
  const session = window.EnglishTimeRewards.createGameSession();

  let rounds = [];
  let index = 0;
  let active = false;
  let gameMode = "normal";

  function makeRounds(mode) {
    const roundsInOrder = [
      ...periods.map((period) => ({
        period,
        arriving: true,
        answer: greetings.find((item) => item.timeOfDay === period.id)
      })),
      {
        period: periods.find((period) => period.id === "afternoon"),
        arriving: false,
        answer: greetings.find((item) => item.id === "goodbye")
      },
      {
        period: periods.find((period) => period.id === "evening"),
        arriving: false,
        answer: greetings.find((item) => item.id === "see-you-later")
      }
    ];
    return ["random", "hard"].includes(mode)
      ? window.EnglishTimeRewards.shuffle(roundsInOrder)
      : roundsInOrder;
  }

  function renderRound() {
    const round = rounds[index];
    if (!round) {
      return;
    }

    active = true;
    session.beginQuestion();
    audioButton.hidden = gameMode === "hard";
    audioButton.disabled = false;
    audioButton.textContent = translate("🔊 Listen to the greeting");
    periodEmoji.textContent = round.period.emoji;
    periodLabel.textContent = translate(round.period.label);
    scene.classList.toggle("is-approaching", round.arriving);
    scene.classList.toggle("is-leaving", !round.arriving);
    directionLabel.textContent = translate(round.arriving ? "Approaching" : "Leaving");
    progress.textContent = translate("Scene {current} of 6", { current: index + 1 });
    choices.replaceChildren();

    const isValidForScene = (item) => round.arriving
      ? item.cue === "meet" || item.timeOfDay === round.period.id
      : ["part", "later"].includes(item.cue);
    const distractors = window.EnglishTimeRewards.shuffle(greetings.filter((item) => (
      item.id !== round.answer.id && !isValidForScene(item)
    ))).slice(0, 3);
    const options = window.EnglishTimeRewards.shuffle([round.answer, ...distractors]);
    options.forEach((item) => {
      const button = document.createElement("button");
      button.className = "clock-scanner-choice";
      button.type = "button";
      button.textContent = item.texto;
      button.dataset.answer = item.id;
      button.disabled = gameMode !== "hard";
      button.addEventListener("click", () => answer(item));
      choices.append(button);
    });
    if (gameMode === "hard") {
      progress.textContent = translate("Scene {current} of 6 · choose without a hint", { current: index + 1 });
    } else {
      playHint(round);
    }
  }

  function start(mode = gameMode) {
    window.EnglishTimeRewards.clearAnswerFeedback();
    gameMode = ["random", "hard"].includes(mode) ? mode : "normal";
    session.start(gameMode);
    index = 0;
    rounds = makeRounds(gameMode);
    scene.hidden = false;
    renderRound();
  }

  function stop() {
    active = false;
    window.EnglishTimeRewards.clearAnswerFeedback();
    audioButton.disabled = true;
    audioButton.hidden = false;
    scene.classList.remove("is-approaching", "is-leaving");
  }

  function playHint(round) {
    audioButton.disabled = true;
    choices.querySelectorAll("button").forEach((button) => { button.disabled = true; });
    window.EnglishTimeApp.playWord(round.answer, (played) => {
      if (!active || rounds[index] !== round) {
        return;
      }
      if (!played) {
        audioButton.disabled = false;
        progress.textContent = translate("The audio could not be played. Try again.");
        return;
      }
      session.markAudioPlayed();
      audioButton.disabled = false;
      audioButton.textContent = translate("Listen again");
      choices.querySelectorAll("button").forEach((button) => { button.disabled = false; });
    });
  }

  audioButton.addEventListener("click", () => {
    const round = rounds[index];
    if (!active || !round) {
      return;
    }
    playHint(round);
  });

  function answer(item) {
    if (!active || !session.canAnswer()) {
      return;
    }

    active = false;
    const round = rounds[index];
    const buttons = [...choices.querySelectorAll("button")];
    const selectedButton = buttons.find((button) => button.dataset.answer === item.id);
    const correctButton = buttons.find((button) => button.dataset.answer === round.answer.id);
    const isCorrect = item.id === round.answer.id;
    audioButton.disabled = true;
    buttons.forEach((button) => { button.disabled = true; });
    window.EnglishTimeApp.playWord(item, (played) => {
      if (rounds[index] !== round) {
        return;
      }
      if (!played) {
        active = true;
        audioButton.disabled = false;
        buttons.forEach((button) => { button.disabled = false; });
        progress.textContent = translate("The audio could not be played. Try again.");
        return;
      }
      const attempt = session.recordAnswer(isCorrect);
      window.EnglishTimeRewards.showAnswerFeedback(selectedButton, correctButton, () => {
        if (!isCorrect) {
          if (attempt.lost) {
            window.EnglishTimeRewards.offerRetry(() => start(gameMode), {
              selectedItem: item,
              expectedItem: round.answer,
              period: round.period,
              arriving: round.arriving
            }, gameId);
            return;
          }
          active = true;
          audioButton.disabled = false;
          buttons.forEach((button) => { button.disabled = false; });
          return;
        }

        index += 1;
        if (index === 6) {
          progress.textContent = translate("You completed all 6 scenes! 🏆");
          choices.replaceChildren();
          window.EnglishTimeRewards.award(gameId, () => start(gameMode), gameMode);
          return;
        }

        renderRound();
      }, { playIncorrect: !attempt.lost });
    });
  }

  window.ClockScannerGame = Object.freeze({ start, stop });
})();
