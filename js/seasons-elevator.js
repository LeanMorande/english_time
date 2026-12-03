// Minijuego de clasificación de meses que reutiliza los audios y resultados compartidos.
(() => {
  const translate = (text, variables = {}, preserveVariables = []) => (
    window.EnglishTimeApp.translate(text, variables, preserveVariables)
  );
  const gameId = "ascensor-de-las-estaciones";
  const card = document.getElementById("seasons-month-card");
  const monthNumber = document.getElementById("seasons-month-number");
  const monthName = document.getElementById("seasons-month-name");
  const progress = document.getElementById("seasons-elevator-progress");
  const calendar = document.getElementById("seasons-calendar");
  const zones = [...document.querySelectorAll(".seasons-drop-zone")];
  const orderedMonths = WORDS.months.slice().sort((left, right) => left.position - right.position);
  const session = window.EnglishTimeRewards.createGameSession();

  let months = orderedMonths.slice();
  let index = 0;
  let active = false;
  let gameMode = "normal";
  let dragging = null;
  let ignoreClick = false;
  const completedMonths = new Set();

  const calendarMonths = orderedMonths.map((month) => {
    const cell = document.createElement("span");
    cell.className = "seasons-calendar-month";
    cell.setAttribute("role", "listitem");
    cell.setAttribute("aria-label", month.texto);
    cell.textContent = month.texto.slice(0, 3);
    calendar.append(cell);
    return cell;
  });

  function renderCalendar() {
    calendarMonths.forEach((cell, monthIndex) => {
      const month = orderedMonths[monthIndex];
      const completed = completedMonths.has(month.id);
      cell.classList.toggle("is-current", months[index] === month && index < months.length);
      cell.classList.toggle("is-complete", completed);
      ["winter", "spring", "summer", "autumn"].forEach((season) => {
        cell.classList.toggle(`season-${season}`, completed && month.season === season);
      });
    });
  }

  function playCurrentMonth() {
    const month = months[index];
    if (!active || !month) {
      return;
    }
    window.EnglishTimeApp.playWord(month, (played) => {
      if (!active || months[index] !== month) {
        return;
      }
      if (!played) {
        progress.textContent = translate("The audio could not be played. Try again.");
        return;
      }
      session.markAudioPlayed();
      zones.forEach((zone) => { zone.disabled = false; });
      progress.textContent = translate("Month {current} of {total} · choose a season", {
        current: index + 1,
        total: months.length
      });
    });
  }

  function renderMonth() {
    const month = months[index];
    session.beginQuestion();
    card.disabled = false;
    zones.forEach((zone) => { zone.disabled = !session.canAnswer(); });
    card.style.transform = "";
    monthNumber.textContent = String(month.position);
    monthName.textContent = month.texto;
    progress.textContent = translate("Month {current} of {total}", {
      current: index + 1,
      total: months.length
    });
    card.setAttribute("aria-label", translate("{position}. {month}. Tap to listen or drag to a season.", {
      position: month.position,
      month: month.texto
    }, ["month"]));
    renderCalendar();
    playCurrentMonth();
  }

  function start(mode = gameMode) {
    window.EnglishTimeRewards.clearAnswerFeedback();
    gameMode = mode === "random" ? "random" : "normal";
    session.start(gameMode);
    months = gameMode === "random"
      ? window.EnglishTimeRewards.shuffle(orderedMonths)
      : orderedMonths.slice();
    completedMonths.clear();
    index = 0;
    active = true;
    renderMonth();
  }

  function stop() {
    active = false;
    window.EnglishTimeRewards.clearAnswerFeedback();
    dragging = null;
    card.classList.remove("is-dragging");
    card.style.transform = "";
  }

  function classify(selectedZone) {
    if (!active || !session.canAnswer() || !months[index]) {
      return;
    }

    active = false;
    const month = months[index];
    const correctZone = zones.find((zone) => zone.dataset.season === month.season);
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

      completedMonths.add(month.id);
      index += 1;
      renderCalendar();
      if (index === months.length) {
        card.disabled = true;
        progress.textContent = translate("You sorted all {total} months! 🏆", { total: months.length });
        window.EnglishTimeRewards.award(gameId, () => start(gameMode), gameMode);
        return;
      }

      active = true;
      renderMonth();
    }, { playIncorrect: !attempt.lost });
  }

  card.addEventListener("click", () => {
    if (ignoreClick) {
      ignoreClick = false;
      return;
    }
    playCurrentMonth();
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
    const moved = Math.hypot(event.clientX - dragging.x, event.clientY - dragging.y) > 8;
    const zone = zones.find((candidate) => {
      const bounds = candidate.getBoundingClientRect();
      return event.clientX >= bounds.left
        && event.clientX <= bounds.right
        && event.clientY >= bounds.top
        && event.clientY <= bounds.bottom;
    });
    dragging = null;
    card.classList.remove("is-dragging");
    card.style.transform = "";

    if (zone && !zone.disabled) {
      ignoreClick = true;
      classify(zone);
    } else if (moved) {
      ignoreClick = true;
    }
    if (ignoreClick) {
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

  window.SeasonsElevatorGame = Object.freeze({ start, stop });
})();
