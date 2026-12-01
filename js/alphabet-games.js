// Minijuegos del abecedario con el mismo feedback, errores y recompensas que el resto.
(() => {
  const translate = (text, variables = {}, preserveVariables = []) => (
    window.EnglishTimeApp.translate(text, variables, preserveVariables)
  );
  const gameIds = {
    listen: "alphabet-listen-and-find",
    "letter-blaster": "alphabet-letter-blaster"
  };
  const title = document.getElementById("alphabet-game-title");
  const progress = document.getElementById("alphabet-game-progress");
  const prompt = document.getElementById("alphabet-game-prompt");
  const wordClue = document.getElementById("alphabet-word-clue");
  const wordIcon = document.getElementById("alphabet-word-icon");
  const audioButton = document.getElementById("alphabet-game-audio");
  const choices = document.getElementById("alphabet-game-choices");
  const session = window.EnglishTimeRewards.createGameSession();
  const alphabet = WORDS.alphabet;

  let rounds = [];
  let index = 0;
  let active = false;
  let gameMode = "normal";
  let variant = "listen";
  let explosionContext = null;

  function makeChoices(answer) {
    const distractors = window.EnglishTimeRewards.shuffle(
      alphabet.filter((item) => item.texto !== answer.texto)
    ).slice(0, 3);
    return window.EnglishTimeRewards.shuffle([answer, ...distractors]);
  }

  function makeRounds(selectedVariant) {
    const targetSides = window.EnglishTimeRewards.shuffle(
      Array.from({ length: 10 }, (_, index) => (index % 2 === 0 ? "left" : "right"))
    );
    return alphabet.slice(0, 10).map((item, index) => {
      if (selectedVariant !== "letter-blaster") {
        return { answer: item, choices: makeChoices(item) };
      }
      const distractor = window.EnglishTimeRewards.shuffle(
        alphabet.filter((letter) => letter.texto !== item.texto)
      )[0];
      return {
        answer: item,
        correctSide: targetSides[index],
        choices: targetSides[index] === "left" ? [item, distractor] : [distractor, item]
      };
    });
  }

  function setChoicesEnabled(enabled) {
    choices.querySelectorAll("button").forEach((button) => {
      button.disabled = !enabled;
    });
  }

  function playRoundAudio(round) {
    if (!active || rounds[index] !== round) {
      return;
    }
    audioButton.disabled = true;
    setChoicesEnabled(false);
    const onComplete = (played) => {
      if (!active || rounds[index] !== round) {
        return;
      }
      if (!played) {
        progress.textContent = variant === "letter-blaster"
          ? translate("Audio for {letter} is unavailable. Add its recording in Admin, then try again.", {
            letter: round.answer.texto
          }, ["letter"])
          : translate("Audio is unavailable. Try again or check the letter recording in Admin.");
        audioButton.disabled = false;
        return;
      }
      session.markAudioPlayed();
      progress.textContent = translate("Challenge {current} of {total} · choose the letter", {
        current: index + 1,
        total: rounds.length
      });
      audioButton.disabled = false;
      setChoicesEnabled(true);
    };
    window.EnglishTimeApp.playLetter(
      round.answer.texto,
      onComplete,
      undefined,
      { allowSpeechFallback: variant !== "letter-blaster" }
    );
  }

  function playExplosionFallback() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      return;
    }
    try {
      explosionContext = explosionContext || new AudioContext();
      const context = explosionContext;
      const duration = 0.32;
      const buffer = context.createBuffer(1, Math.floor(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) {
        samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length);
      }
      const source = context.createBufferSource();
      const gain = context.createGain();
      const now = context.currentTime;
      source.buffer = buffer;
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      source.connect(gain);
      gain.connect(context.destination);
      source.start(now);
      source.stop(now + duration);
    } catch (error) {
      console.error("Could not play the fallback explosion sound.", error);
    }
  }

  function playExplosion() {
    const engine = window.AsteroidGame;
    if (!engine || typeof engine.setAudioMap !== "function" || typeof engine.playEffect !== "function") {
      playExplosionFallback();
      return;
    }
    let fallbackPlayed = false;
    const playFallbackOnce = () => {
      if (fallbackPlayed) {
        return;
      }
      fallbackPlayed = true;
      playExplosionFallback();
    };
    const audioMap = window.EnglishTimeRewards.readSettings().asteroid.audioMap;
    if (!engine.playEffect("explosion", playFallbackOnce, audioMap, 0.8)) {
      playFallbackOnce();
    }
  }

  function fireAtTarget(target) {
    const board = choices.closest(".alphabet-game-board");
    if (!board || !target) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const boardRect = board.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const startX = boardRect.width / 2;
      const startY = boardRect.height - 18;
      const targetX = targetRect.left + targetRect.width / 2 - boardRect.left;
      const targetY = targetRect.top + targetRect.height / 2 - boardRect.top;
      const shot = document.createElement("span");
      shot.className = "letter-blaster-shot";
      shot.setAttribute("aria-hidden", "true");
      shot.style.left = `${startX}px`;
      shot.style.top = `${startY}px`;
      shot.style.width = `${Math.hypot(targetX - startX, targetY - startY)}px`;
      shot.style.setProperty("--shot-angle", `${Math.atan2(targetY - startY, targetX - startX)}rad`);
      board.append(shot);

      let shotResolved = false;
      let shotTimer;
      const arrive = () => {
        if (shotResolved) {
          return;
        }
        shotResolved = true;
        window.clearTimeout(shotTimer);
        shot.remove();
        if (!target.isConnected) {
          resolve();
          return;
        }

        const fragments = document.createElement("span");
        fragments.className = "letter-blaster-fragments";
        fragments.setAttribute("aria-hidden", "true");
        for (let index = 0; index < 12; index += 1) {
          const angle = (Math.PI * 2 * index) / 12;
          const distance = 55 + (index % 3) * 18;
          const fragment = document.createElement("span");
          fragment.className = "letter-blaster-fragment";
          fragment.style.setProperty("--fragment-x", `${Math.cos(angle) * distance}px`);
          fragment.style.setProperty("--fragment-y", `${Math.sin(angle) * distance}px`);
          fragment.style.setProperty("--fragment-delay", `${(index % 3) * 24}ms`);
          fragments.append(fragment);
        }
        target.append(fragments);
        target.classList.add("is-exploding");
        playExplosion();

        let finished = false;
        let animationTimer;
        const finishExplosion = (event) => {
          if (finished || (event && event.target !== target)) {
            return;
          }
          finished = true;
          window.clearTimeout(animationTimer);
          target.removeEventListener("animationend", finishExplosion);
          resolve();
        };
        target.addEventListener("animationend", finishExplosion);
        animationTimer = window.setTimeout(finishExplosion, 760);
      };

      shot.addEventListener("animationend", arrive, { once: true });
      shotTimer = window.setTimeout(arrive, 260);
    });
  }

  function renderRound() {
    const round = rounds[index];
    if (!round) {
      return;
    }
    active = true;
    session.beginQuestion();
    const isLetterBlaster = variant === "letter-blaster";
    title.textContent = translate(isLetterBlaster ? "Letter Blaster" : "Listen & Find");
    prompt.textContent = translate(isLetterBlaster
      ? "Listen to the letter, then blast the matching target."
      : "Listen to the letter, then choose it.");
    progress.textContent = translate("Challenge {current} of {total}", {
      current: index + 1,
      total: rounds.length
    });
    wordClue.hidden = true;
    audioButton.setAttribute("aria-label", isLetterBlaster
      ? translate("Listen to letter {letter} again", { letter: round.answer.texto }, ["letter"])
      : translate("Listen to the letter again"));
    wordIcon.textContent = "";
    wordClue.removeAttribute("aria-label");

    choices.replaceChildren();
    choices.classList.toggle("letter-blaster-targets", isLetterBlaster);
    round.choices.forEach((item) => {
      const button = document.createElement("button");
      button.className = `alphabet-choice${isLetterBlaster ? " letter-blaster-target" : ""}`;
      button.type = "button";
      if (isLetterBlaster) {
        const letterLabel = document.createElement("span");
        letterLabel.className = "letter-blaster-letter";
        letterLabel.textContent = item.texto;
        button.append(letterLabel);
      } else {
        button.textContent = item.texto;
      }
      button.setAttribute("aria-label", translate(isLetterBlaster
        ? "Target letter {letter}"
        : "Letter {letter}", { letter: item.texto }, ["letter"]));
      if (isLetterBlaster) {
        button.dataset.side = choices.children.length === 0 ? "Left" : "Right";
      }
      button.disabled = true;
      button.addEventListener("click", () => answer(item));
      choices.append(button);
    });

    playRoundAudio(round);
  }

  function answer(selected) {
    if (!active || !session.canAnswer()) {
      return;
    }
    active = false;
    const round = rounds[index];
    const buttons = [...choices.querySelectorAll("button")];
    const selectedButton = buttons.find((button) => button.textContent === selected.texto);
    const correctButton = buttons.find((button) => button.textContent === round.answer.texto);
    const isCorrect = selected.texto === round.answer.texto;
    const attempt = session.recordAnswer(isCorrect);
    audioButton.disabled = true;
    setChoicesEnabled(false);
    const explosion = isCorrect && variant === "letter-blaster"
      ? fireAtTarget(selectedButton)
      : null;
    window.EnglishTimeRewards.showAnswerFeedback(selectedButton, correctButton, () => {
      const finishAnswer = () => {
        selectedButton.classList.remove("is-exploding");
        if (!isCorrect) {
          if (attempt.lost) {
            window.EnglishTimeRewards.offerRetry(
              () => start(gameMode, variant),
              undefined,
              gameIds[variant]
            );
            return;
          }
          active = true;
          audioButton.disabled = false;
          setChoicesEnabled(true);
          return;
        }
        index += 1;
        if (index === rounds.length) {
          progress.textContent = translate("You solved all {total} challenges! 🏆", { total: rounds.length });
          choices.replaceChildren();
          window.EnglishTimeRewards.award(gameIds[variant], () => start(gameMode, variant), gameMode);
          return;
        }
        renderRound();
      };
      if (explosion) {
        explosion.then(finishAnswer);
      } else {
        finishAnswer();
      }
    }, { playIncorrect: !attempt.lost });
  }

  audioButton.addEventListener("click", () => {
    if (active && rounds[index]) {
      playRoundAudio(rounds[index]);
    }
  });

  function start(mode = "normal", selectedVariant = "listen") {
    window.EnglishTimeRewards.clearAnswerFeedback();
    variant = selectedVariant === "letter-blaster" ? "letter-blaster" : "listen";
    gameMode = mode === "random" ? "random" : "normal";
    session.start(gameMode);
    rounds = makeRounds(variant);
    if (gameMode === "random") {
      rounds = window.EnglishTimeRewards.shuffle(rounds);
    }
    index = 0;
    renderRound();
  }

  function stop() {
    active = false;
    window.EnglishTimeRewards.clearAnswerFeedback();
    audioButton.disabled = true;
    setChoicesEnabled(false);
  }

  window.AlphabetGames = Object.freeze({ start, stop });
})();
