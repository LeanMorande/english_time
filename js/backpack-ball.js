// Minijuego de clasificación de días: audio y resultados se comparten con la app.
(() => {
  const translate = (text, variables = {}, preserveVariables = []) => (
    window.EnglishTimeApp.translate(text, variables, preserveVariables)
  );
  const gameId = "mochila-o-pelota";
  const card = document.getElementById("backpack-day-card");
  const dayName = document.getElementById("backpack-day-name");
  const progress = document.getElementById("backpack-game-progress");
  const dayOrder = document.getElementById("backpack-day-order");
  const zones = [...document.querySelectorAll(".backpack-drop-zone")];
  const orderedDays = WORDS.days.slice().sort((left, right) => left.position - right.position);
  const session = window.EnglishTimeRewards.createGameSession();
  const daySteps = orderedDays.map((day) => {
    const step = document.createElement("span");
    step.className = "backpack-day-step";
    step.setAttribute("role", "listitem");
    step.setAttribute("aria-label", `${day.position}. ${day.texto}`);
    step.textContent = `${day.position} ${day.texto.slice(0, 3)}`;
    dayOrder.append(step);
    return step;
  });

  let days = orderedDays.slice();
  const classifiedDays = new Map();
  let index = 0;
  let active = false;
  let gameMode = "normal";
  let dragging = null;
  let ignoreClick = false;

  function renderDayOrder() {
    orderedDays.forEach((day, dayIndex) => {
      const step = daySteps[dayIndex];
      step.classList.toggle("is-current", days[index] === day && index < days.length);
      step.classList.toggle("is-school", classifiedDays.get(day.id) === "school");
      step.classList.toggle("is-weekend", classifiedDays.get(day.id) === "weekend");
    });
  }

  function renderDay() {
    const day = days[index];
    session.beginQuestion();
    card.disabled = false;
    zones.forEach((zone) => { zone.disabled = !session.canAnswer(); });
    card.style.transform = "";
    dayName.textContent = day.texto;
    progress.textContent = translate("Day {current} of {total} · listen before sorting", {
      current: index + 1,
      total: days.length
    });
    card.setAttribute("aria-label", translate(
      "{day}. Tap to listen or drag to sort.",
      { day: day.texto },
      ["day"]
    ));
    renderDayOrder();
    playDay(day);
  }

  function playDay(day) {
    if (!active || days[index] !== day) {
      return;
    }
    window.EnglishTimeApp.playWord(day, (played) => {
      if (!active || days[index] !== day) {
        return;
      }
      if (!played) {
        progress.textContent = translate("The audio could not be played. Try again.");
        return;
      }
      session.markAudioPlayed();
      zones.forEach((zone) => { zone.disabled = false; });
      progress.textContent = translate("Day {current} of {total} · choose a category", {
        current: index + 1,
        total: days.length
      });
    });
  }

  function start(mode = gameMode) {
    window.EnglishTimeRewards.clearAnswerFeedback();
    gameMode = mode === "random" ? "random" : "normal";
    session.start(gameMode);
    days = gameMode === "random" ? window.EnglishTimeRewards.shuffle(orderedDays) : orderedDays.slice();
    classifiedDays.clear();
    index = 0;
    active = true;
    renderDay();
  }

  function stop() {
    active = false;
    window.EnglishTimeRewards.clearAnswerFeedback();
    dragging = null;
    card.classList.remove("is-dragging");
    card.style.transform = "";
  }

  function classify(selectedZone) {
    if (!active || !session.canAnswer() || !days[index]) {
      return;
    }

    active = false;
    const day = days[index];
    const correctCategory = day.weekend ? "weekend" : "school";
    const correctZone = zones.find((zone) => zone.dataset.category === correctCategory);
    const isCorrect = selectedZone === correctZone;
    const attempt = session.recordAnswer(isCorrect);
    zones.forEach((zone) => { zone.disabled = true; });
    window.EnglishTimeRewards.showAnswerFeedback(selectedZone, correctZone, () => {
      if (!isCorrect) {
        if (attempt.lost) {
          card.disabled = true;
          window.EnglishTimeRewards.offerRetry(() => start(gameMode), undefined, gameId, gameMode);
          return;
        }
        active = true;
        zones.forEach((zone) => { zone.disabled = false; });
        return;
      }

      classifiedDays.set(day.id, correctCategory);
      index += 1;
      renderDayOrder();
      if (index === days.length) {
        card.disabled = true;
        progress.textContent = translate("You sorted all 7 days! 🏆");
        window.EnglishTimeRewards.award(gameId, () => start(gameMode), gameMode);
        return;
      }

      active = true;
      renderDay();
    }, { playIncorrect: !attempt.lost });
  }

  card.addEventListener("click", () => {
    if (ignoreClick) {
      ignoreClick = false;
      return;
    }
    if (active && days[index]) {
      playDay(days[index]);
    }
  });

  card.addEventListener("pointerdown", (event) => {
    if (!active || !session.canAnswer() || event.button !== 0) {
      return;
    }
    dragging = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    card.setPointerCapture(event.pointerId);
    card.classList.add("is-dragging");
  });

  card.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== dragging.pointerId) {
      return;
    }
    card.style.transform = `translate(${event.clientX - dragging.x}px, ${event.clientY - dragging.y}px)`;
  });

  card.addEventListener("pointerup", (event) => {
    if (!dragging || event.pointerId !== dragging.pointerId) {
      return;
    }
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const zone = target ? target.closest(".backpack-drop-zone") : null;
    const moved = Math.hypot(event.clientX - dragging.x, event.clientY - dragging.y) > 8;
    dragging = null;
    card.classList.remove("is-dragging");
    card.style.transform = "";

    if (zone && !zone.disabled) {
      ignoreClick = true;
      classify(zone);
      window.setTimeout(() => { ignoreClick = false; }, 0);
    } else if (moved) {
      ignoreClick = true;
      window.setTimeout(() => { ignoreClick = false; }, 0);
    }
  });

  card.addEventListener("pointercancel", () => {
    dragging = null;
    card.classList.remove("is-dragging");
    card.style.transform = "";
  });

  zones.forEach((zone) => {
    zone.addEventListener("click", () => classify(zone));
  });

  window.BackpackBallGame = Object.freeze({ start, stop });
})();
