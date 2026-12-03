// Short multiple-choice games built from the existing word properties.
(() => {
  const translate = (text, variables = {}, preserveVariables = []) => (
    window.EnglishTimeApp.translate(text, variables, preserveVariables)
  );
  const gameIds = {
    days: "weekdays-detective",
    months: "months-detective",
    greetings: "greetings-mini-games",
    "numbers-place": "numbers-place-the-number",
    "numbers-match": "numbers-match"
  };
  const titles = {
    days: "Days Minijuego 2",
    months: "Months Minijuego 2",
    sound: "Greetings Minijuego 1",
    "numbers-place": "Numbers Minijuego 1",
    "numbers-match": "Numbers Minijuego 2"
  };
  const session = window.EnglishTimeRewards.createGameSession();
  const title = document.getElementById("detective-title");
  const progress = document.getElementById("detective-progress");
  const clue = document.getElementById("detective-clue");
  const prompt = document.getElementById("detective-prompt");
  const audioButton = document.getElementById("detective-audio");
  const options = document.getElementById("detective-options");
  const referenceGuide = document.getElementById("detective-reference-guide");
  const orderedDays = WORDS.days.slice().sort((left, right) => left.position - right.position);
  const orderedMonths = WORDS.months.slice().sort((left, right) => left.position - right.position);
  const numberCatalog = window.EnglishTimeNumberCatalog;
  const numberItemsByValue = Object.fromEntries(
    WORDS.numbers.map((item) => [String(item.value), item])
  );

  let rounds = [];
  let index = 0;
  let active = false;
  let gameMode = "normal";
  let variantId = "days";
  let section = "days";
  let gameId = gameIds.days;
  let referenceGuideVariant = "";
  let recentNumberValues = [];

  function option(value, label) {
    return { value: String(value), label };
  }

  function buildRound(item, currentVariant) {
    if (currentVariant === "days") {
      return {
        item, prompt: "Choose the day's number.", clue: "🔊",
        answer: item.position, choices: orderedDays.map((day) => option(day.position, String(day.position))),
        audioClue: true
      };
    }

    if (currentVariant === "months") {
      return {
        item, prompt: "Choose the month's number.", clue: "🔊",
        answer: item.position, choices: orderedMonths.map((month) => option(month.position, String(month.position))),
        audioClue: true
      };
    }

    return {
      item, prompt: "Which greeting did you hear?", clue: "",
      answer: item.id, choices: greetingChoices(item), audioClue: true
    };
  }

  function greetingChoices(answer) {
    const distractors = window.EnglishTimeRewards.shuffle(
      WORDS.greetings.filter((item) => item.id !== answer.id)
    ).slice(0, 3);
    return window.EnglishTimeRewards.shuffle([answer, ...distractors])
      .map((item) => option(item.id, item.texto));
  }

  function numberPoolForMode(mode) {
    if (mode === "hard") {
      return numberCatalog.hard
        .map((value) => numberItemsByValue[String(value)])
        .filter(Boolean);
    }
    if (mode === "random") {
      return numberCatalog.random
        .map((value) => numberItemsByValue[String(value)])
        .filter(Boolean);
    }
    return numberCatalog.basic
      .map((value) => numberItemsByValue[String(value)])
      .filter(Boolean);
  }

  function numberStageLabel(mode) {
    if (mode === "hard") {
      return "Hard · combinations";
    }
    if (mode === "random") {
      return "Level 2 · Tens and hundreds";
    }
    return "Level 1 · Numbers 1–20";
  }

  function makeNumberQueue(pool, count) {
    let previous = null;
    const queue = [];
    for (let position = 0; position < count; position += 1) {
      const candidates = pool.filter((item) => item.value !== previous);
      if (!candidates.length) {
        break;
      }
      const recentValues = recentNumberValues.slice(-4).map((value) => String(value));
      const freshCandidates = candidates.filter((item) => (
        !recentValues.includes(String(item.value))
      ));
      const choicePool = freshCandidates.length ? freshCandidates : candidates;
      const choice = window.EnglishTimeRewards.shuffle(choicePool)[0];
      queue.push(choice);
      previous = choice.value;
      recentNumberValues.push(choice.value);
      if (recentNumberValues.length > 12) {
        recentNumberValues = recentNumberValues.slice(-12);
      }
    }
    return queue;
  }

  function numberChoices(answer, pool) {
    const candidates = pool.filter((item) => item.value !== answer.value);
    const recentValues = new Set(recentNumberValues.slice(-3).map((value) => String(value)));
    const freshDistractors = candidates.filter((item) => (
      !recentValues.has(String(item.value))
    ));
    const distractorPool = freshDistractors.length >= 3
      ? freshDistractors
      : candidates;
    const distractors = window.EnglishTimeRewards.shuffle(distractorPool).slice(0, 3);
    return window.EnglishTimeRewards.shuffle([answer, ...distractors])
      .map((item) => option(item.value, String(item.value)));
  }

  function makeRounds(currentVariant) {
    if (currentVariant === "days") {
      return orderedDays.map((item) => buildRound(item, currentVariant));
    }
    if (currentVariant === "months") {
      return orderedMonths.map((item) => buildRound(item, currentVariant));
    }
    if (["numbers-place", "numbers-match"].includes(currentVariant)) {
      const pool = numberPoolForMode(gameMode);
      return makeNumberQueue(pool, 10).map((item) => {
        if (currentVariant === "numbers-match") {
          return {
            item,
            prompt: "Match the English number.",
            clue: item.texto,
            answer: item.value,
            choices: numberChoices(item, pool),
            audioClue: false
          };
        }
        return {
          item,
          prompt: "Choose the number.",
          clue: numberStageLabel(gameMode),
          answer: item.value,
          choices: numberChoices(item, pool),
          audioClue: true
        };
      });
    }
    return WORDS.greetings
      .filter((item) => item.timeOfDay || item.cue)
      .map((item) => buildRound(item, currentVariant));
  }

  function renderReferenceGuide() {
    const isDays = variantId === "days";
    const items = isDays ? orderedDays : orderedMonths;
    referenceGuide.replaceChildren();
    referenceGuide.className = `detective-reference-guide is-${variantId}`;
    referenceGuide.setAttribute("aria-label", translate(
      isDays ? "Days of the week reference" : "Months reference"
    ));
    const hideNumbers = gameMode !== "normal";
    referenceGuide.classList.toggle("hide-numbers", hideNumbers);
    items.forEach((item) => {
      const step = document.createElement("span");
      step.className = "detective-reference-step";
      step.setAttribute("role", "listitem");
      step.dataset.item = item.id;
      step.setAttribute("aria-label", hideNumbers
        ? item.texto
        : translate("{position}. {word}", { position: item.position, word: item.texto }, ["word"]));

      const number = document.createElement("span");
      number.className = "detective-reference-number";
      number.setAttribute("aria-hidden", "true");
      number.hidden = hideNumbers;
      number.textContent = String(item.position);

      const label = document.createElement("span");
      label.className = "detective-reference-label";
      label.textContent = item.texto;
      step.append(number, label);
      referenceGuide.append(step);
    });
    referenceGuideVariant = variantId;
  }

  function renderRound() {
    const round = rounds[index];
    if (!round) {
      return;
    }
    active = true;
    session.beginQuestion();
    const hasReferenceGuide = ["days", "months"].includes(variantId);
    referenceGuide.hidden = !hasReferenceGuide;
    if (hasReferenceGuide && referenceGuideVariant !== variantId) {
      renderReferenceGuide();
    }
    title.textContent = translate(titles[variantId]);
    progress.textContent = translate("Challenge {current} of {total}", {
      current: index + 1,
      total: rounds.length
    });
    const isSoundMatch = variantId === "sound";
    const isNumberPlace = variantId === "numbers-place";
    const isNumberMatch = variantId === "numbers-match";
    clue.replaceChildren();
    if (isSoundMatch) {
      const visualCue = round.item.timeOfDay
        ? window.EnglishTimeApp.createTimeArc(round.item.timeOfDay, false)
        : window.EnglishTimeApp.createGreetingCue(round.item.cue);
      if (visualCue) {
        clue.append(visualCue);
      }
    } else if (isNumberMatch) {
      clue.textContent = round.clue;
      clue.classList.add("is-number-word");
    } else {
      if (isNumberPlace) {
        const badge = document.createElement("span");
        badge.className = "detective-stage-badge";
        badge.textContent = translate(round.clue);
        clue.append(badge);
      } else {
        clue.textContent = round.clue;
      }
    }
    const isAudioClue = ["days", "months", "numbers-place"].includes(variantId);
    clue.classList.toggle("is-audio-clue", isAudioClue);
    clue.classList.toggle("is-visual-cue", isSoundMatch);
    clue.classList.toggle("is-number-clue", isNumberPlace);
    clue.classList.toggle("is-number-word", isNumberMatch);
    const clueLabel = variantId === "days"
      ? translate("Listen for the day")
      : variantId === "months"
        ? translate("Listen for the month")
        : isNumberPlace
          ? translate("Listen to the number")
          : round.clue;
    clue.setAttribute("aria-label", clueLabel);
    prompt.textContent = translate(round.prompt);
    options.replaceChildren();
    options.dataset.variant = variantId;
    options.classList.toggle("is-number-grid", ["days", "months", "numbers-place", "numbers-match"].includes(variantId));
    audioButton.hidden = !round.audioClue && variantId !== "days";
    audioButton.disabled = !round.audioClue;
    audioButton.textContent = variantId === "days"
      ? translate("🔊 Hear the day again")
      : variantId === "months"
        ? translate("🔊 Hear the month again")
        : isNumberPlace
          ? translate("🔊 Listen to the number")
          : translate("🔊 Listen again");
    round.choices.forEach((choice) => {
      const button = document.createElement("button");
      button.className = "detective-choice";
      button.type = "button";
      button.textContent = choice.label;
      button.dataset.answer = choice.value;
      button.disabled = round.audioClue;
      button.addEventListener("click", () => answer(choice));
      options.append(button);
    });
    if (round.audioClue) {
      playClue(round);
    } else {
      session.markAudioPlayed();
    }
  }

  function playClue(round) {
    audioButton.disabled = true;
    options.querySelectorAll("button").forEach((button) => { button.disabled = true; });
    const finishPlayback = (played) => {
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
      options.querySelectorAll("button").forEach((button) => { button.disabled = false; });
    };
    if (variantId === "numbers-place") {
      window.EnglishTimeApp.playNumber(round.item.value, finishPlayback);
      return;
    }
    window.EnglishTimeApp.playWord(round.item, finishPlayback);
  }

  audioButton.addEventListener("click", () => {
    if (active && rounds[index]) {
      playClue(rounds[index]);
    }
  });

  function answer(selected) {
    if (!active || !session.canAnswer()) {
      return;
    }
    active = false;
    const round = rounds[index];
    const buttons = [...options.querySelectorAll("button")];
    const selectedButton = buttons.find((button) => button.dataset.answer === selected.value);
    const correctButton = buttons.find((button) => button.dataset.answer === String(round.answer));
    const sectionItems = WORDS[section];
    const selectedItem = sectionItems.find((item) => item.id === selected.value) || round.item;
    const isCorrect = selected.value === String(round.answer);
    const revealsWord = isCorrect && ["days", "months"].includes(variantId);
    audioButton.disabled = true;
    buttons.forEach((button) => { button.disabled = true; });
    if (revealsWord) {
      selectedButton.textContent = round.item.texto;
      selectedButton.classList.add("is-word-revealed");
      selectedButton.setAttribute(
        "aria-label",
        translate("{word}, correct", { word: round.item.texto }, ["word"])
      );
      const referenceStep = referenceGuide.querySelector(`[data-item="${round.item.id}"]`);
      if (referenceStep) {
        referenceStep.classList.add("is-correct");
      }
    }

    const finishAnswer = () => {
      const attempt = session.recordAnswer(isCorrect);
      window.EnglishTimeRewards.showAnswerFeedback(selectedButton, correctButton, () => {
        if (!isCorrect) {
          if (attempt.lost) {
            window.EnglishTimeRewards.offerRetry(
              () => start(gameMode, variantId),
              undefined,
              gameId,
              gameMode
            );
            return;
          }
          active = true;
          audioButton.disabled = false;
          buttons.forEach((button) => { button.disabled = false; });
          return;
        }
        index += 1;
        if (index === rounds.length) {
          progress.textContent = translate("You solved all {total} challenges! 🏆", { total: rounds.length });
          options.replaceChildren();
          window.EnglishTimeRewards.award(gameId, () => start(gameMode, variantId), gameMode);
          return;
        }
        renderRound();
      }, { playIncorrect: !attempt.lost });
    };

    if (["days", "months", "numbers-place", "numbers-match"].includes(variantId) && !isCorrect) {
      finishAnswer();
      return;
    }
    if (variantId === "numbers-place" || variantId === "numbers-match") {
      finishAnswer();
      return;
    }
    window.EnglishTimeApp.playWord(revealsWord ? round.item : selectedItem, (played) => {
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
      finishAnswer();
    });
  }

  function start(mode = "normal", selectedVariant = "days") {
    window.EnglishTimeRewards.clearAnswerFeedback();
    variantId = ["sound", "days", "months", "numbers-place", "numbers-match"].includes(selectedVariant)
      ? selectedVariant
      : "days";
    section = ["days", "months"].includes(variantId)
      ? variantId
      : variantId === "numbers-place" || variantId === "numbers-match"
        ? "numbers"
        : "greetings";
    gameId = ["numbers-place", "numbers-match"].includes(variantId)
      ? gameIds[variantId]
      : gameIds[section];
    gameMode = ["random", "hard"].includes(mode) ? mode : "normal";
    session.start(gameMode);
    rounds = makeRounds(variantId);
    if (["random", "hard"].includes(gameMode)
      && !["numbers-place", "numbers-match"].includes(variantId)) {
      rounds = window.EnglishTimeRewards.shuffle(rounds);
    }
    index = 0;
    referenceGuideVariant = "";
    renderRound();
  }

  function stop() {
    active = false;
    window.EnglishTimeRewards.clearAnswerFeedback();
    audioButton.disabled = true;
    if (window.EnglishTimeApp
      && typeof window.EnglishTimeApp.stopPlayback === "function") {
      window.EnglishTimeApp.stopPlayback();
    }
  }

  window.MissingDataGame = Object.freeze({ start, stop });
})();
