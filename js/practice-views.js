// Vistas de práctica, tarjeta numérica y progresión visual de English Time.
(() => {
  const seasons = {
    winter: { en: "Winter", es: "Invierno", icon: "❄" },
    spring: { en: "Spring", es: "Primavera", icon: "✿" },
    summer: { en: "Summer", es: "Verano", icon: "☀" },
    autumn: { en: "Autumn", es: "Otoño", icon: "🍂" }
  };
  const periods = [
    { id: "morning", label: "Morning", color: "morning" },
    { id: "afternoon", label: "Afternoon", color: "afternoon" },
    { id: "evening", label: "Evening", color: "evening" },
    { id: "night", label: "Night", color: "night" }
  ];
  const weekDays = [
    { name: "Sunday", short: "Sun" },
    { name: "Monday", short: "Mon" },
    { name: "Tuesday", short: "Tue" },
    { name: "Wednesday", short: "Wed" },
    { name: "Thursday", short: "Thu" },
    { name: "Friday", short: "Fri" },
    { name: "Saturday", short: "Sat" }
  ];

  function createController({
    words,
    numberPracticeStages,
    games,
    gameChains,
    progress,
    validTopics,
    rewards,
    translate,
    setLocalizedText,
    sectionTitles,
    sectionDisplayTitle,
    gameDisplayTitle,
    elements,
    hooks,
    durations
  }) {
    const {
      homePage,
      sectionPage,
      practiceStatus,
      homePracticeStatus,
      practiceLinks,
      topicMenu,
      previousTopicButton,
      nextTopicButton,
      selectedTopicTitle,
      topicColumns,
      asteroidGroup,
      asteroidGameButton,
      backButton,
      sectionGuide,
      wordList,
      detailOverlay,
      detailArt,
      detailWord,
      detailTranslation,
      detailContext,
      wordPosition,
      previousButton,
      nextButton,
      numberKeypad,
      numberKeypadDisplay,
      numberKeypadGrid,
      numberKeypadDelete,
      numberKeypadListen,
      numberKeypadHistoryList
    } = elements;

    let currentSection = "";
    let currentItems = [];
    let currentIndex = 0;
    let guidedPracticeIndex = 0;
    let guidedPracticeActive = false;
    let numberPracticeStageIndex = 0;
    let numberStageTransitionTimer = null;
    let numberLevelTwoIntroShown = false;
    let numberKeypadActive = false;
    let numberKeypadDigits = [];
    let numberKeypadHistory = [];
    let numberKeypadHistoryNewIndex = null;
    let numberKeypadHistoryTimer = null;
    let numberKeypadListenTimer = null;
    let selectedTopic = "";
    let practiceAudioReady = false;
    let returnFocus = null;
    let pendingDashboardUnlockSound = false;
    let pendingAsteroidUnlockCelebration = false;
    let asteroidCelebrationId = 0;
    let dashboardUnlockSoundSuspended = false;
    const pendingUnlockedGameButtons = new Set();

    const state = {
      get currentSection() { return currentSection; },
      set currentSection(value) { currentSection = value; },
      get currentItems() { return currentItems; },
      set currentItems(value) { currentItems = value; },
      get currentIndex() { return currentIndex; },
      set currentIndex(value) { currentIndex = value; },
      get guidedPracticeIndex() { return guidedPracticeIndex; },
      set guidedPracticeIndex(value) { guidedPracticeIndex = value; },
      get guidedPracticeActive() { return guidedPracticeActive; },
      set guidedPracticeActive(value) { guidedPracticeActive = value; },
      get numberPracticeStageIndex() { return numberPracticeStageIndex; },
      set numberPracticeStageIndex(value) { numberPracticeStageIndex = value; },
      get numberStageTransitionTimer() { return numberStageTransitionTimer; },
      set numberStageTransitionTimer(value) { numberStageTransitionTimer = value; },
      get numberLevelTwoIntroShown() { return numberLevelTwoIntroShown; },
      set numberLevelTwoIntroShown(value) { numberLevelTwoIntroShown = value; },
      get numberKeypadActive() { return numberKeypadActive; },
      set numberKeypadActive(value) { numberKeypadActive = value; },
      get selectedTopic() { return selectedTopic; },
      set selectedTopic(value) { selectedTopic = value; },
      get practiceAudioReady() { return practiceAudioReady; },
      set practiceAudioReady(value) { practiceAudioReady = value; }
    };

    function initializeSelectedTopic(fallbackTopic) {
      selectedTopic = progress.loadSelectedTopic(validTopics, fallbackTopic);
      return selectedTopic;
    }

    function getEnabledTopicSections(settings = rewards.readParentSettings()) {
      return progress.getEnabledTopicSections(settings);
    }

    function updateTopicSelection(animate = false) {
      const enabledSections = getEnabledTopicSections();
      if (!enabledSections.length) {
        return;
      }
      if (!enabledSections.includes(selectedTopic)) {
        selectedTopic = enabledSections[0];
      }
      selectedTopicTitle.textContent = sectionDisplayTitle(selectedTopic);
      previousTopicButton.disabled = enabledSections.length < 2;
      nextTopicButton.disabled = enabledSections.length < 2;
      topicColumns.forEach((column) => {
        const active = column.dataset.topicColumn === selectedTopic;
        column.hidden = !active;
        column.classList.toggle("is-active-column", active);
        if (animate && active) {
          column.classList.remove("is-topic-arriving");
          void column.offsetWidth;
          column.classList.add("is-topic-arriving");
          column.addEventListener("animationend", (event) => {
            if (event.target === column && event.animationName === "topic-arrive") {
              column.classList.remove("is-topic-arriving");
            }
          }, { once: true });
        }
      });
      updatePracticeConnections();
    }

    function saveSelectedTopic(section) {
      if (!progress.saveSelectedTopic(section)) {
        setLocalizedText(homePracticeStatus, "No se pudo guardar el tema seleccionado.");
        homePracticeStatus.hidden = false;
      }
    }

    function selectTopic(section, { animate = false, focus = false } = {}) {
      const enabledSections = getEnabledTopicSections();
      if (!enabledSections.includes(section)) {
        return false;
      }
      selectedTopic = section;
      saveSelectedTopic(section);
      updateTopicSelection(animate);
      if (focus) {
        const practiceButton = document.querySelector(`.topic-button[data-section="${selectedTopic}"]`);
        if (practiceButton && !practiceButton.disabled) {
          practiceButton.focus();
        }
      }
      return true;
    }

    function moveSelectedTopic(direction) {
      hooks.cancelTopicCompletionSequence();
      const enabledSections = getEnabledTopicSections();
      if (enabledSections.length < 2) {
        return;
      }
      const currentIndexValue = enabledSections.indexOf(selectedTopic);
      const nextIndexValue = (
        currentIndexValue + direction + enabledSections.length
      ) % enabledSections.length;
      selectTopic(enabledSections[nextIndexValue], { animate: true, focus: true });
    }

    function updateParentAccess() {
      const settings = rewards.readParentSettings();
      topicColumns.forEach((column) => {
        const section = column.dataset.topicColumn;
        column.hidden = section !== selectedTopic || !settings.enabledSections.includes(section);
        column.querySelectorAll("[data-parent-activity]").forEach((button) => {
          const enabled = settings.enabledSections.includes(section)
            && settings.enabledActivities.includes(button.dataset.parentActivity);
          const wasEnabled = !button.disabled;
          button.disabled = !enabled;
          button.classList.toggle("is-parent-disabled", !enabled);
          if (!enabled) {
            button.setAttribute("aria-label", translate("{title}. Disabled by Papá / Mamá", {
              title: button.querySelector(".topic-label").textContent
            }));
            if (wasEnabled) {
              button.classList.remove("is-parent-locking");
              void button.offsetWidth;
              button.classList.add("is-parent-locking");
              button.addEventListener("animationend", (event) => {
                if (event.target === button && event.animationName === "parent-locking") {
                  button.classList.remove("is-parent-locking");
                }
              }, { once: true });
            }
          } else {
            button.removeAttribute("aria-label");
          }
        });
      });
      updateTopicSelection();
      updatePracticeConnections();
    }

    function setImage(container, path) {
      container.replaceChildren();
      container.classList.remove("image-placeholder");

      const image = document.createElement("img");
      image.alt = "";
      image.src = path;
      image.addEventListener("error", () => {
        container.replaceChildren(document.createTextNode("✦"));
        container.classList.add("image-placeholder");
      }, { once: true });
      container.append(image);
    }

    function makeSvg(className, viewBox, label) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", viewBox);
      svg.setAttribute("class", className);
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", label);
      return svg;
    }

    function createGreetingCue(cue) {
      const labels = {
        meet: "Two people coming together to greet",
        part: "Two people moving apart to say goodbye",
        later: "Two people parting and meeting again later"
      };
      if (!labels[cue]) {
        return null;
      }

      const svg = makeSvg(`greeting-cue cue-${cue}`, "0 0 64 28", translate(labels[cue]));
      if (cue === "meet") {
        svg.innerHTML = `
          <circle cx="9" cy="7" r="4"></circle><path d="M2 25c0-6 3-10 7-10s7 4 7 10"></path>
          <circle cx="55" cy="7" r="4"></circle><path d="M48 25c0-6 3-10 7-10s7 4 7 10"></path>
          <path d="M20 20h9m-3-3 3 3-3 3M44 20h-9m3-3-3 3 3 3"></path>`;
      } else if (cue === "part") {
        svg.innerHTML = `
          <circle cx="9" cy="7" r="4"></circle><path d="M2 25c0-6 3-10 7-10s7 4 7 10"></path>
          <circle cx="55" cy="7" r="4"></circle><path d="M48 25c0-6 3-10 7-10s7 4 7 10"></path>
          <path d="M30 20h-9m3-3-3 3 3 3M34 20h9m-3-3 3 3-3 3"></path>`;
      } else {
        svg.innerHTML = `
          <circle cx="8" cy="8" r="4"></circle><path d="M1 25c0-6 3-9 7-9s7 3 7 9"></path>
          <circle cx="56" cy="8" r="4"></circle><path d="M49 25c0-6 3-9 7-9s7 3 7 9"></path>
          <path d="M21 8a11 11 0 0 1 21 0m-3-3 3 3 3-3"></path>
          <circle cx="32" cy="20" r="5"></circle><path d="M32 17v3l2 1"></path>`;
      }
      return svg;
    }

    function createTimeArc(activePeriod, showLabels = true) {
      const svg = makeSvg(
        `time-arc${activePeriod ? " is-active" : ""}`,
        "0 0 320 142",
        translate("Daily cycle: morning, afternoon, evening, night")
      );
      const centerX = 160;
      const centerY = 120;
      const outerRadius = 108;
      const innerRadius = 72;
      const point = (angle, radius) => {
        const radians = angle * Math.PI / 180;
        return {
          x: centerX + radius * Math.cos(radians),
          y: centerY - radius * Math.sin(radians)
        };
      };

      const widths = [45, 58.5, 31.5, 45];
      let angle = 180;
      periods.forEach((period, index) => {
        const startAngle = angle;
        const endAngle = startAngle - widths[index];
        angle = endAngle;
        const outerStart = point(startAngle, outerRadius);
        const outerEnd = point(endAngle, outerRadius);
        const innerEnd = point(endAngle, innerRadius);
        const innerStart = point(startAngle, innerRadius);
        const segment = document.createElementNS("http://www.w3.org/2000/svg", "path");
        segment.setAttribute(
          "d",
          `M ${outerStart.x} ${outerStart.y} A ${outerRadius} ${outerRadius} 0 0 1 ${outerEnd.x} ${outerEnd.y} L ${innerEnd.x} ${innerEnd.y} A ${innerRadius} ${innerRadius} 0 0 0 ${innerStart.x} ${innerStart.y} Z`
        );
        segment.setAttribute(
          "class",
          `time-segment period-${period.color}${activePeriod === period.id ? " is-current" : ""}`
        );
        svg.append(segment);

        if (showLabels) {
          const labelPoint = point((startAngle + endAngle) / 2, 88);
          const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
          label.setAttribute("x", String(labelPoint.x));
          label.setAttribute("y", String(labelPoint.y));
          label.setAttribute("text-anchor", "middle");
          label.setAttribute("dominant-baseline", "middle");
          label.setAttribute("class", "time-label");
          label.textContent = period.label;
          svg.append(label);
        }

        const iconPoint = point((startAngle + endAngle) / 2, 101);
        const celestial = document.createElementNS("http://www.w3.org/2000/svg", "g");
        celestial.setAttribute("transform", `translate(${iconPoint.x} ${iconPoint.y})`);
        celestial.setAttribute("aria-hidden", "true");
        const symbol = document.createElementNS("http://www.w3.org/2000/svg", "g");
        symbol.setAttribute(
          "class",
          `time-celestial celestial-${period.id}${activePeriod === period.id ? " is-current" : ""}`
        );
        if (period.id === "morning") {
          symbol.innerHTML = '<path d="M-6 3A6 6 0 0 1 6 3"></path><path d="M-8 4H8M0-7v3M-6-5l2 2M6-5l-2 2"></path>';
        } else if (period.id === "afternoon") {
          symbol.innerHTML = '<circle r="4"></circle><path d="M0-8v2M0 6v2M-8 0h2M6 0h2M-6-6l2 2M4 4l2 2M6-6 4-4M-4 4l-2 2"></path>';
        } else if (period.id === "evening") {
          symbol.innerHTML = '<path d="M-6 2A6 6 0 0 1 6 2"></path><path d="M-9 4H9"></path>';
        } else {
          symbol.innerHTML = '<path d="M2-7A7 7 0 1 0 7 4A5.8 5.8 0 1 1 2-7Z"></path><circle cx="6" cy="-4" r="1"></circle>';
        }
        celestial.append(symbol);
        svg.append(celestial);
      });
      updatePracticeConnections();

      const horizon = document.createElementNS("http://www.w3.org/2000/svg", "path");
      horizon.setAttribute("d", "M 50 120 H 270");
      horizon.setAttribute("class", "time-horizon");
      svg.append(horizon);
      return svg;
    }

    function createDayIcon(isWeekend) {
      const svg = makeSvg("day-icon", "0 0 24 24", isWeekend ? "Weekend sun" : "School building");
      svg.setAttribute("aria-hidden", "true");
      svg.removeAttribute("role");
      svg.removeAttribute("aria-label");
      if (isWeekend) {
        svg.innerHTML = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1m0-14.2L17 7M7 17l-2.1 2.1"></path>';
      } else {
        svg.innerHTML = '<path d="m3 10 9-7 9 7v11H3zM8 21v-7h8v7M7 11h.01M12 11h.01M17 11h.01"></path>';
      }
      return svg;
    }

    function createGuideCaption(icon, label, className) {
      const caption = document.createElement("div");
      caption.className = `guide-caption ${className || ""}`;
      if (icon instanceof SVGElement) {
        caption.append(icon);
      } else {
        const symbol = document.createElement("span");
        symbol.className = "guide-symbol";
        symbol.textContent = icon;
        symbol.setAttribute("aria-hidden", "true");
        caption.append(symbol);
      }
      const text = document.createElement("span");
      text.textContent = label;
      caption.append(text);
      return caption;
    }

    function createWeekGuide(activePosition, showLegend) {
      const guide = document.createElement("div");
      guide.className = "week-guide";
      const track = document.createElement("div");
      track.className = "week-track";

      weekDays.forEach((day, index) => {
        const position = index + 1;
        const isWeekend = position === 1 || position === 7;
        const step = document.createElement("div");
        step.className = `week-step${isWeekend ? " is-weekend" : ""}${activePosition === position ? " is-current" : ""}`;
        step.setAttribute("aria-label", translate("{position}: {day}{kind}", {
          position,
          day: day.name,
          kind: isWeekend ? translate(", weekend") : translate(", school day")
        }, ["day"]));
        const number = document.createElement("span");
        number.className = "week-number";
        number.textContent = String(position);
        const name = document.createElement("span");
        name.className = "week-day";
        name.textContent = day.short;
        step.append(number, name);
        track.append(step);
      });
      guide.append(track);

      if (showLegend) {
        const legend = document.createElement("div");
        legend.className = "guide-legend";
        legend.append(
          createGuideCaption(createDayIcon(false), translate("School")),
          createGuideCaption(createDayIcon(true), translate("Weekend"), "legend-weekend")
        );
        guide.append(legend);
      }
      return guide;
    }

    function createMonthGuide(activePosition, showLegend) {
      const guide = document.createElement("div");
      guide.className = "month-guide";
      const track = document.createElement("div");
      track.className = "month-track";
      words.months.forEach((month, index) => {
        const position = index + 1;
        const dot = document.createElement("span");
        dot.className = `month-dot season-${month.season}${activePosition === position ? " is-current" : ""}`;
        dot.setAttribute("aria-label", translate("{month}, month {position}", {
          month: month.texto,
          position
        }, ["month"]));
        dot.textContent = String(position);
        track.append(dot);
      });
      guide.append(track);

      if (showLegend) {
        const legend = document.createElement("div");
        legend.className = "season-legend";
        Object.entries(seasons).forEach(([key, season]) => {
          const chip = document.createElement("span");
          chip.className = `season-chip season-${key}`;
          const icon = document.createElement("span");
          icon.setAttribute("aria-hidden", "true");
          icon.textContent = season.icon;
          const label = document.createElement("span");
          label.textContent = season.en;
          chip.append(icon, label);
          legend.append(chip);
        });
        guide.append(legend);
      }
      return guide;
    }

    function makeWordCard(item, index, className) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `word-card ${className}`;
      if (className === "day-card" && item.weekend) {
        button.classList.add("weekend-day");
      }
      if (item.season) {
        button.classList.add(`season-${item.season}`);
      }
      button.dataset.index = String(index);

      const art = document.createElement("span");
      art.className = "card-art image-placeholder";
      art.setAttribute("aria-hidden", "true");
      if (className === "alphabet-card") {
        art.classList.add("alphabet-card-letter");
        art.textContent = item.texto;
      } else if (className === "number-card") {
        art.classList.add("number-card-number");
        art.textContent = String(item.value);
      } else {
        art.textContent = "✦";
        setImage(art, item.imagen);
      }

      const label = document.createElement("span");
      label.className = "card-label";
      label.textContent = className === "alphabet-card"
        ? `${item.texto} · ${item.example}`
        : item.texto;
      button.append(art, label);

      if (className === "greeting-card" && item.cue) {
        const cue = createGreetingCue(item.cue);
        if (cue) {
          button.append(cue);
        }
      }

      if (className === "day-card") {
        const position = document.createElement("span");
        position.className = "card-position";
        position.textContent = String(item.position || index + 1);
        position.setAttribute("aria-label", translate("Day {day} of 7", {
          day: item.position || index + 1
        }));
        const kind = document.createElement("span");
        kind.className = `day-kind${item.weekend ? " is-weekend" : ""}`;
        kind.append(createDayIcon(Boolean(item.weekend)));
        const kindLabel = document.createElement("span");
        kindLabel.textContent = item.weekend ? "Weekend" : "School";
        kind.append(kindLabel);
        button.append(position, kind);
      }

      if (className === "month-card") {
        const season = seasons[item.season];
        const meta = document.createElement("span");
        meta.className = `month-card-meta season-${item.season}`;
        const position = document.createElement("span");
        position.className = "month-position";
        position.textContent = String(item.position || index + 1).padStart(2, "0");
        position.setAttribute("aria-label", translate("Month {position} of 12", {
          position: item.position || index + 1
        }));
        const icon = document.createElement("span");
        icon.className = "month-season-icon";
        icon.textContent = season.icon;
        icon.setAttribute("aria-label", translate(season.en));
        meta.append(position, icon);
        button.append(meta);
      }
      button.addEventListener("click", () => openDetail(index, button));
      return button;
    }

    function renderWords(section) {
      wordList.replaceChildren();

      if (section === "numbers") {
        wordList.className = "word-list numbers-list";
        const cards = document.createElement("div");
        cards.className = "number-card-grid";
        currentItems.forEach((item, index) => {
          cards.append(makeWordCard(item, index, "number-card"));
        });
        wordList.append(cards);
        return;
      }

      if (section === "alphabet") {
        wordList.className = "word-list alphabet-list";
        const cards = document.createElement("div");
        cards.className = "alphabet-card-grid";
        currentItems.forEach((item, index) => {
          cards.append(makeWordCard(item, index, "alphabet-card"));
        });
        wordList.append(cards);
        return;
      }

      if (section === "greetings") {
        wordList.className = "word-list greetings-list";
        const cards = document.createElement("div");
        cards.className = "greeting-card-grid";
        currentItems.forEach((item, index) => {
          cards.append(makeWordCard(item, index, "greeting-card"));
        });
        wordList.append(cards);
        return;
      }

      if (section === "days") {
        wordList.className = "word-list days-list";
        currentItems.forEach((item, index) => {
          wordList.append(makeWordCard(item, index, "day-card"));
        });
        return;
      }

      wordList.className = "word-list month-list";
      currentItems.forEach((item, index) => {
        wordList.append(makeWordCard(item, index, "month-card"));
      });
    }

    function renderSectionGuide(section) {
      sectionGuide.replaceChildren();
      sectionGuide.className = `section-guide ${section}-guide`;
      if (section === "numbers") {
        sectionGuide.setAttribute("aria-hidden", "false");
        const guide = document.createElement("div");
        guide.className = "numbers-reference-guide";
        guide.setAttribute("aria-label", translate("Number practice levels"));
        const tabs = document.createElement("div");
        tabs.className = "number-practice-stage-tabs";
        tabs.setAttribute("role", "group");
        numberPracticeStages.forEach((stage, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "number-practice-stage-button";
          button.classList.toggle("is-active", index === numberPracticeStageIndex);
          button.setAttribute(
            "aria-pressed",
            index === numberPracticeStageIndex ? "true" : "false"
          );
          button.disabled = index > 0 && !isNumberPracticeStageUnlocked(index);
          button.textContent = translate(stage.label);
          button.addEventListener("click", () => hooks.setNumberPracticeStage(index));
          tabs.append(button);
        });
        guide.append(tabs);
        const keypadUnlocked = isNumberPracticeLevelCompleted(2);
        const keypadAchievement = document.createElement("button");
        keypadAchievement.type = "button";
        keypadAchievement.className = "number-keypad-achievement";
        keypadAchievement.classList.toggle("is-unlocked", keypadUnlocked);
        keypadAchievement.disabled = !keypadUnlocked;
        keypadAchievement.setAttribute("aria-label", keypadUnlocked
          ? translate("Marcador numérico")
          : translate("Completa el Nivel 2 para desbloquear el Marcador numérico"));
        const icon = document.createElement("span");
        icon.className = "number-keypad-achievement-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = "🔢";
        const label = document.createElement("span");
        label.textContent = translate("Marcador numérico");
        keypadAchievement.append(icon, label);
        keypadAchievement.addEventListener("click", openNumberKeypad);
        guide.append(keypadAchievement);
        sectionGuide.append(guide);
      } else if (section === "greetings") {
        sectionGuide.setAttribute("aria-hidden", "true");
        sectionGuide.append(createTimeArc(""));
      } else if (section === "days") {
        sectionGuide.setAttribute("aria-hidden", "true");
        sectionGuide.append(createWeekGuide(null, true));
      } else if (section === "months") {
        sectionGuide.setAttribute("aria-hidden", "true");
        sectionGuide.append(createMonthGuide(null, true));
      } else if (section === "alphabet") {
        sectionGuide.setAttribute("aria-hidden", "true");
        const guide = document.createElement("div");
        guide.className = "alphabet-reference-guide";
        guide.setAttribute("aria-label", translate("Alphabet A to Z"));
        currentItems.forEach((item) => {
          const letter = document.createElement("span");
          letter.textContent = item.texto;
          guide.append(letter);
        });
        sectionGuide.append(guide);
      }
    }

    function updateGuidedPractice() {
      wordList.querySelectorAll(".word-card").forEach((card) => {
        card.classList.remove("is-guided-step");
        const existingBadge = card.querySelector(".guided-card-badge");
        if (existingBadge) {
          existingBadge.remove();
        }
      });
      if (!guidedPracticeActive || !currentItems.length) {
        return;
      }
      wordList.querySelectorAll(".word-card").forEach((card, index) => {
        const isGuidedStep = index === guidedPracticeIndex;
        card.classList.toggle("is-guided-step", isGuidedStep);
        const existingBadge = card.querySelector(".guided-card-badge");
        if (existingBadge) {
          existingBadge.remove();
        }
        if (isGuidedStep) {
          const badge = document.createElement("span");
          badge.className = "guided-card-badge";
          badge.setAttribute("aria-hidden", "true");
          badge.textContent = translate("TOCA AQUÍ");
          card.append(badge);
          if (window.requestAnimationFrame) {
            window.requestAnimationFrame(() => {
              card.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
            });
          }
        }
      });
      if (currentSection === "numbers") {
        practiceStatus.hidden = true;
        practiceStatus.classList.remove("is-unlocked");
        return;
      }
      const stepText = translate("Guided step {current} of {total}: tap the highlighted card.", {
        current: guidedPracticeIndex + 1,
        total: currentItems.length
      });
      practiceStatus.textContent = currentSection === "numbers"
        ? `${translate(numberPracticeStages[numberPracticeStageIndex].label)} · ${stepText}`
        : stepText;
      practiceStatus.hidden = false;
    }

    function updatePracticeStatus(section, completed = false) {
      if (section === "numbers") {
        practiceStatus.hidden = true;
        practiceStatus.classList.remove("is-unlocked");
        return;
      }
      practiceStatus.classList.toggle("is-unlocked", completed);
      if (completed) {
        if (section === "numbers") {
          setLocalizedText(
            practiceStatus,
            numberPracticeStageIndex === 0
              ? "Level 1 complete! The base game is unlocked."
              : "Level 2 complete! The number keypad is ready.",
            {}
          );
        } else {
          const total = words[section].length;
          setLocalizedText(
            practiceStatus,
            section === "alphabet"
              ? "Alphabet complete! You explored and heard all {total} letters. Both games are unlocked."
              : "Practice complete: {total}/{total} {section} items heard. Your games are unlocked.",
            { total, section: sectionTitles[section] }
          );
        }
        practiceStatus.hidden = false;
        return;
      }
      if (!rewards.hasPracticeRequirement(section)) {
        practiceStatus.hidden = true;
        return;
      }
      const itemIds = section === "numbers"
        ? getNumberPracticeStageItemIds(numberPracticeStageIndex)
        : words[section].map((item) => item.id);
      const total = itemIds.length;
      const reviewed = rewards.getPracticeProgress(section, itemIds);
      if (section === "numbers") {
        setLocalizedText(
          practiceStatus,
          "Numbers practice: listen to {reviewed}/{total} numbers.",
          { reviewed, total }
        );
      } else {
        setLocalizedText(
          practiceStatus,
          section === "alphabet"
            ? "Explore and listen to all 26 letters to unlock the games ({reviewed}/{total})."
            : "Practice required: listen to every word to unlock the game ({reviewed}/{total}).",
          { reviewed, total }
        );
      }
      practiceStatus.hidden = false;
    }

    function playPracticeItem(item) {
      const section = currentSection;
      const itemIds = section === "numbers"
        ? getNumberPracticeStageItemIds(numberPracticeStageIndex)
        : currentItems.map((practiceItem) => practiceItem.id);
      let recorded = false;
      const recordPracticeItem = () => {
        if (recorded
          || currentSection !== section
          || !rewards.hasPracticeRequirement(section)) {
          return;
        }
        recorded = true;
        const completed = rewards.recordPractice(section, item.id, itemIds);
        updatePracticeStatus(section, completed);
      };
      practiceAudioReady = false;
      updatePracticeNavigation();
      const onComplete = (played) => {
        if (currentSection !== section) {
          return;
        }
        practiceAudioReady = true;
        updatePracticeNavigation();
        if (!played) {
          setLocalizedText(
            practiceStatus,
            "The audio could not be played. Try listening again."
          );
          return;
        }
        recordPracticeItem();
      };
      if (section === "alphabet") {
        hooks.playLetter(
          item.texto,
          onComplete,
          recordPracticeItem,
          { allowSpeechFallback: false }
        );
      } else if (section === "numbers") {
        hooks.playNumber(
          item.value,
          onComplete,
          recordPracticeItem,
          { allowSpeechFallback: false }
        );
      } else {
        hooks.playWord(item, onComplete, recordPracticeItem, { allowSpeechFallback: false });
      }
    }

    function shakePrerequisites(elementsToShake) {
      [...new Set(elementsToShake.filter(Boolean))].forEach((element) => {
        element.classList.remove("is-missing-prerequisite");
        void element.offsetWidth;
        element.classList.add("is-missing-prerequisite");
        element.addEventListener("animationend", (event) => {
          if (event.target === element
            && event.animationName === "missing-prerequisite-shake") {
            element.classList.remove("is-missing-prerequisite");
          }
        }, { once: true });
      });
    }

    function notifyBlocked(elementsToNotify, options = {}) {
      const visualTargets = options.nextGame && options.nextGame.button
        ? [...elementsToNotify, options.nextGame.button]
        : elementsToNotify;
      shakePrerequisites(visualTargets);
      if (typeof navigator.vibrate === "function") {
        navigator.vibrate(options.vibrate || [70, 40, 70]);
      }
      rewards.playBlockedFeedback();
    }

    function setButtonCue(button, className, label) {
      button.classList.remove("is-practice-required", "is-game-unlocked", "is-game-completed");
      button.classList.add(className);
      let cue = button.querySelector(".game-state-cue");
      if (!cue) {
        cue = document.createElement("span");
        cue.className = "game-state-cue";
        cue.setAttribute("aria-hidden", "true");
        button.append(cue);
      }
      cue.dataset.state = className === "is-game-completed"
        ? "complete"
        : className === "is-game-locked"
          ? "locked"
          : className === "is-practice-required"
            ? "practice"
            : "ready";
      cue.textContent = label;
    }

    function setGameLockOverlay(button) {
      button.querySelectorAll(".dashboard-unlock-overlay").forEach((overlay) => overlay.remove());
      button.classList.remove("is-dashboard-unlocking", "is-asteroid-unlocking");
      if (button === asteroidGameButton) {
        asteroidGroup.classList.remove("is-unlocking");
      }
      button.disabled = false;
      let overlay = button.querySelector(".game-lock-overlay:not(.dashboard-unlock-overlay)");
      if (overlay) {
        return;
      }
      overlay = document.createElement("span");
      overlay.className = "game-lock-overlay";
      overlay.setAttribute("aria-hidden", "true");
      overlay.innerHTML = '<span class="lock-padlock">🔒</span>';
      button.append(overlay);
    }

    function removeGameLockOverlay(button) {
      const overlay = button.querySelector(".game-lock-overlay:not(.dashboard-unlock-overlay)");
      if (!overlay) {
        return;
      }
      overlay.classList.add("is-unlocking");
      const removeOverlay = () => overlay.remove();
      overlay.addEventListener("animationend", removeOverlay, { once: true });
      window.setTimeout(removeOverlay, durations.dashboardUnlockMs + 200);
    }

    function isGameCompleted(game) {
      return progress.isGameCompleted(game);
    }

    function isGameAvailable(game) {
      return progress.isGameAvailable(game);
    }

    function addRewardBadge(game) {
      if (!game.button.querySelector(".game-reward-badge")) {
        const badge = document.createElement("span");
        badge.className = "game-reward-badge";
        game.button.append(badge);
      }
      const settings = rewards.readSettings();
      const minutes = Number.isInteger(settings.gameMinutes[game.id])
        ? settings.gameMinutes[game.id]
        : settings.defaultMinutes;
      game.button.querySelector(".game-reward-badge").textContent = `🏆 +${minutes} min`;
    }

    function syncCatalogGameChain(chain) {
      const nextGame = chain.find((game) => !isGameCompleted(game));
      if (!nextGame) {
        return;
      }
      const nextIndex = chain.indexOf(nextGame);
      const previousGamesCompleted = chain
        .slice(0, nextIndex)
        .every((game) => isGameCompleted(game));
      if (!previousGamesCompleted) {
        return;
      }

      if (rewards.isPracticeCompleted(nextGame.practiceSection)) {
        if (rewards.hasGamePracticeRequirement(nextGame.id)
          && !rewards.isPracticeRetryRequired(nextGame.id)) {
          rewards.clearPracticeRequirement(nextGame.id);
        }
        return;
      }

      if (!rewards.hasGamePracticeRequirement(nextGame.id)
        && !rewards.isGamePracticeUnlocked(nextGame.id)
        && !rewards.isPracticeRetryRequired(nextGame.id)) {
        const saved = rewards.requirePractice(nextGame.id, nextGame.practiceSection);
        if (!saved) {
          setLocalizedText(
            homePracticeStatus,
            "No se pudo guardar el bloqueo de práctica para {title}.",
            { title: gameDisplayTitle(nextGame) }
          );
          homePracticeStatus.hidden = false;
        }
      }
    }

    function syncNumberGameChain(chain) {
      const baseGame = chain[0];
      const nextGame = chain[1];
      const level1Complete = isNumberPracticeLevelCompleted(1);
      const level2Complete = isNumberPracticeLevelCompleted(2);

      if (baseGame && !isGameCompleted(baseGame) && !level1Complete) {
        if (!rewards.hasGamePracticeRequirement(baseGame.id)
          && !rewards.isGamePracticeUnlocked(baseGame.id)) {
          rewards.requirePractice(baseGame.id, baseGame.practiceSection);
        }
        if (nextGame && rewards.hasGamePracticeRequirement(nextGame.id)) {
          rewards.clearPracticeRequirement(nextGame.id);
        }
        return;
      }

      if (baseGame
        && level1Complete
        && rewards.hasGamePracticeRequirement(baseGame.id)
        && !rewards.isPracticeRetryRequired(baseGame.id)) {
        rewards.clearPracticeRequirement(baseGame.id);
      }

      if (nextGame
        && level1Complete
        && baseGame
        && rewards.isGameCompletedInMode(baseGame.id, "normal")
        && rewards.hasGamePracticeRequirement(nextGame.id)
        && !rewards.isPracticeRetryRequired(nextGame.id)) {
        rewards.clearPracticeRequirement(nextGame.id);
      }

      if (nextGame
        && level2Complete
        && rewards.hasGamePracticeRequirement(nextGame.id)
        && !rewards.isPracticeRetryRequired(nextGame.id)) {
        rewards.clearPracticeRequirement(nextGame.id);
      }
    }

    function updateGameProgression() {
      gameChains.forEach((chain) => {
        const firstIncomplete = chain.find((game) => !isGameCompleted(game));
        const isNumberChain = chain.length
          && chain.every((game) => game.practiceSection === "numbers");
        if (isNumberChain) {
          syncNumberGameChain(chain);
        } else {
          syncCatalogGameChain(chain);
        }
        chain.forEach((game) => {
          const completed = isGameCompleted(game);
          const parentEnabled = rewards.isParentSectionEnabled(game.practiceSection)
            && rewards.isParentActivityEnabled(game.id);
          const locked = !completed && !isGameAvailable(game);
          const wasLocked = game.button.classList.contains("is-game-locked");
          game.button.classList.toggle("is-game-completed", completed);
          game.button.classList.toggle("is-game-locked", locked);
          game.button.classList.toggle("is-game-unlocked", !locked && !completed);
          if (wasLocked && !locked && !completed) {
            pendingUnlockedGameButtons.add(game.button);
            pendingDashboardUnlockSound = true;
          }
          if (completed) {
            game.button.setAttribute("aria-label", translate("{title}. Done!", {
              title: gameDisplayTitle(game)
            }));
            setButtonCue(game.button, "is-game-completed", `✓ ${translate("Done!")}`);
            removeGameLockOverlay(game.button);
          } else if (locked) {
            game.button.setAttribute(
              "aria-label",
              parentEnabled
                ? translate("{title}. {status}", {
                  title: gameDisplayTitle(game),
                  status: rewards.hasGamePracticeRequirement(game.id)
                    ? translate("Complete Practice: {practiceTitle} to unlock.", {
                      practiceTitle: translate(game.practiceTitle)
                    })
                    : translate("Complete the previous game to unlock.")
                })
                : translate("{title}. Disabled by Papá / Mamá", {
                  title: gameDisplayTitle(game)
                })
            );
            const cue = game.button.querySelector(".game-state-cue");
            if (cue) {
              cue.remove();
            }
            setButtonCue(
              game.button,
              "is-game-locked",
              !parentEnabled
                ? translate("Disabled by Papá / Mamá")
                : rewards.hasGamePracticeRequirement(game.id)
                  ? translate("Falta práctica")
                  : translate("Falta el anterior")
            );
            setGameLockOverlay(game.button);
          } else {
            game.button.removeAttribute("aria-label");
            const cue = game.button.querySelector(".game-state-cue");
            if (cue) {
              cue.remove();
            }
            removeGameLockOverlay(game.button);
          }
          addRewardBadge(game);
        });

        const nextUnlockableGame = chain.find((game) => (
          !isGameCompleted(game) && isGameAvailable(game)
        ));
        if (nextUnlockableGame) {
          setButtonCue(
            nextUnlockableGame.button,
            "is-game-unlocked",
            `➜ ${gameDisplayTitle(nextUnlockableGame)}`
          );
        }

        const practiceButton = document.querySelector(
          `.topic-button[data-section="${chain[0].practiceSection}"]`
        );
        const practiceRequired = Boolean(firstIncomplete
          && rewards.hasGamePracticeRequirement(firstIncomplete.id));
        if (practiceButton) {
          if (practiceRequired) {
            setButtonCue(
              practiceButton,
              "is-practice-required",
              `← ${translate("Práctica")}`
            );
          } else {
            practiceButton.classList.remove("is-practice-required");
            const cue = practiceButton.querySelector(".game-state-cue");
            if (cue) {
              cue.remove();
            }
          }
        }
      });
      hooks.updateAsteroidAccess();
      updatePracticeConnections();
      showDashboardUnlockCelebration();
    }

    function updatePracticeConnections() {
      practiceLinks.replaceChildren();
      const menuBounds = topicMenu.getBoundingClientRect();
      practiceLinks.setAttribute("viewBox", `0 0 ${menuBounds.width} ${menuBounds.height}`);
      if (!menuBounds.width || !menuBounds.height) {
        return;
      }
      const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
      ["greetings", "days", "months", "alphabet", "numbers"].forEach((section) => {
        const marker = document.createElementNS("http://www.w3.org/2000/svg", "marker");
        marker.setAttribute("id", `practice-arrow-${section}`);
        marker.setAttribute("viewBox", "0 0 8 8");
        marker.setAttribute("refX", "7");
        marker.setAttribute("refY", "4");
        marker.setAttribute("markerWidth", "8");
        marker.setAttribute("markerHeight", "8");
        marker.setAttribute("orient", "auto");
        marker.setAttribute("markerUnits", "userSpaceOnUse");
        const arrow = document.createElementNS("http://www.w3.org/2000/svg", "path");
        arrow.setAttribute("d", "M 0 0 L 8 4 L 0 8 Z");
        arrow.setAttribute("class", `practice-link-arrow practice-link-arrow-${section}`);
        marker.append(arrow);
        defs.append(marker);
      });
      practiceLinks.append(defs);
      const drawLink = (source, target, section, completed) => {
        if (!source || !target) {
          return;
        }
        const sourceBounds = source.getBoundingClientRect();
        const targetBounds = target.getBoundingClientRect();
        if (!sourceBounds.width
          || !sourceBounds.height
          || !targetBounds.width
          || !targetBounds.height) {
          return;
        }
        const startX = sourceBounds.left + sourceBounds.width / 2 - menuBounds.left;
        const startY = sourceBounds.bottom - menuBounds.top;
        const endX = targetBounds.left + targetBounds.width / 2 - menuBounds.left;
        const endY = targetBounds.top - menuBounds.top;
        const bend = Math.max(12, (endY - startY) * 0.45);
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute(
          "d",
          `M ${startX} ${startY} C ${startX} ${startY + bend}, ${endX} ${endY - bend}, ${endX} ${endY}`
        );
        path.setAttribute("pathLength", "1");
        path.setAttribute("class", `practice-link practice-link-${section}`);
        path.classList.toggle("is-completed", completed);
        path.setAttribute("marker-end", `url(#practice-arrow-${section})`);
        practiceLinks.append(path);
      };
      gameChains.filter((chain) => (
        chain[0].practiceSection === selectedTopic
      )).forEach((chain) => {
        const practiceButton = document.querySelector(
          `.topic-button[data-section="${chain[0].practiceSection}"]`
        );
        drawLink(
          practiceButton,
          chain[0].button,
          chain[0].practiceSection,
          isGameAvailable(chain[0]) || isGameCompleted(chain[0])
        );
        chain.slice(1).forEach((game, index) => {
          drawLink(
            chain[index].button,
            game.button,
            game.practiceSection,
            isGameCompleted(chain[index])
          );
        });
      });
    }

    function showDashboardUnlockCelebration() {
      if (homePage.hidden || hooks.isTopicCompletionSequenceActive()) {
        return;
      }

      const buttonsToUnlock = [...pendingUnlockedGameButtons]
        .filter((button) => !button.classList.contains("is-game-locked")
          && !button.classList.contains("is-game-completed"));
      pendingUnlockedGameButtons.clear();
      const asteroidJustUnlocked = pendingAsteroidUnlockCelebration
        && asteroidGameButton.classList.contains("is-game-unlocked");
      if (asteroidJustUnlocked) {
        pendingAsteroidUnlockCelebration = false;
        buttonsToUnlock.push(asteroidGameButton);
      }
      const playUnlockSound = !dashboardUnlockSoundSuspended
        && pendingDashboardUnlockSound
        && buttonsToUnlock.length > 0;
      if (!buttonsToUnlock.length && !playUnlockSound) {
        return;
      }
      pendingDashboardUnlockSound = false;

      const celebrationId = ++asteroidCelebrationId;
      document.querySelectorAll(".dashboard-unlock-overlay").forEach((overlay) => {
        const button = overlay.closest(".topic-button");
        overlay.remove();
        if (button) {
          button.disabled = button.classList.contains("is-game-locked");
          button.classList.remove("is-dashboard-unlocking", "is-asteroid-unlocking");
        }
      });
      asteroidGroup.classList.remove("is-unlocking");
      const overlays = buttonsToUnlock.map((button) => {
        const overlay = document.createElement("span");
        const isAsteroid = button === asteroidGameButton;
        overlay.className = `game-lock-overlay dashboard-unlock-overlay${isAsteroid ? " asteroid-unlock-overlay" : ""}`;
        overlay.setAttribute("aria-hidden", "true");
        overlay.innerHTML = '<span class="lock-padlock">🔒</span>';
        button.append(overlay);
        button.disabled = true;
        button.classList.add(
          isAsteroid ? "is-asteroid-unlocking" : "is-dashboard-unlocking"
        );
        if (isAsteroid) {
          asteroidGroup.classList.add("is-unlocking");
        }
        return { button, overlay, isAsteroid };
      });
      let celebrationFinished = false;
      const finishCelebration = () => {
        if (celebrationFinished || celebrationId !== asteroidCelebrationId) {
          return;
        }
        celebrationFinished = true;
        overlays.forEach(({ button, overlay, isAsteroid }) => {
          overlay.remove();
          button.disabled = button.classList.contains("is-game-locked");
          button.classList.remove(
            isAsteroid ? "is-asteroid-unlocking" : "is-dashboard-unlocking"
          );
          if (isAsteroid) {
            asteroidGroup.classList.remove("is-unlocking");
          }
        });
      };

      window.requestAnimationFrame(() => {
        overlays.forEach(({ overlay }) => {
          overlay.classList.add("is-opening");
          overlay.addEventListener("animationend", finishCelebration, { once: true });
        });
        if (playUnlockSound) {
          rewards.playFeedback("unlock");
        }
        window.setTimeout(() => {
          overlays.forEach(({ overlay }) => {
            if (overlay.isConnected) {
              overlay.querySelector(".lock-padlock").textContent = "🔓";
              overlay.classList.add("is-open");
            }
          });
        }, 720);
        window.setTimeout(finishCelebration, durations.dashboardUnlockMs + 200);
      });
    }

    function isNumberPracticeLevelCompleted(level) {
      return progress.isNumberPracticeLevelCompleted(level);
    }

    function getNumberPracticeStageItemIds(stageIndex) {
      return progress.getNumberPracticeStageItemIds(stageIndex);
    }

    function isNumberPracticeStageUnlocked(stageIndex) {
      return progress.isNumberPracticeStageUnlocked(stageIndex);
    }

    function completeNumberPracticeLevel(level) {
      return progress.completeNumberPracticeLevel(level);
    }

    function openDetail(index, focusTarget) {
      if (guidedPracticeActive && index !== guidedPracticeIndex) {
        const nextCard = wordList.querySelector(
          `.word-card[data-index="${guidedPracticeIndex}"]`
        );
        notifyBlocked([nextCard]);
        setLocalizedText(
          practiceStatus,
          "Complete the highlighted card before moving on."
        );
        practiceStatus.hidden = false;
        if (nextCard) {
          nextCard.focus();
        }
        return;
      }
      currentIndex = index;
      practiceAudioReady = false;
      returnFocus = focusTarget || document.activeElement;
      updateDetail();
      detailOverlay.hidden = false;
      backButton.hidden = true;
      hooks.fadeOutDashboardMusic();
      document.getElementById("close-detail").focus();
      playPracticeItem(currentItems[currentIndex]);
    }

    function updateDetail() {
      const item = currentItems[currentIndex];
      const isAlphabetLetter = Boolean(item.example);
      const isNumber = currentSection === "numbers";
      detailWord.hidden = isAlphabetLetter;
      detailWord.textContent = isAlphabetLetter ? "" : item.texto;
      detailTranslation.textContent = item.example
        ? translate(
          "{letter} is for {example}",
          { letter: item.texto, example: item.example },
          ["letter", "example"]
        )
        : hooks.getLanguage() === "pt" ? (item.pt || item.es) : item.es;
      wordPosition.textContent = `${currentIndex + 1} / ${currentItems.length}`;
      updatePracticeNavigation();
      updateContext(item);
      detailArt.classList.toggle("alphabet-detail-art", Boolean(item.example));
      detailArt.classList.toggle("number-detail-art", isNumber);
      if (item.example) {
        detailArt.textContent = item.texto;
      } else if (isNumber) {
        detailArt.classList.remove("image-placeholder");
        detailArt.replaceChildren(document.createTextNode(String(item.value)));
      } else {
        setImage(detailArt, item.imagen);
      }
    }

    function updatePracticeNavigation() {
      previousButton.disabled = !practiceAudioReady || currentIndex === 0;
      nextButton.disabled = !practiceAudioReady || currentItems.length === 0;
      const showGuidedNext = guidedPracticeActive && practiceAudioReady;
      nextButton.classList.toggle("is-guided-next", showGuidedNext);
    }

    function updateContext(item) {
      detailContext.replaceChildren();

      if (currentSection === "numbers") {
        const position = document.createElement("strong");
        position.className = "number-detail-position";
        if (numberPracticeStageIndex === 0) {
          position.textContent = translate("Number {position} of 20", {
            position: currentIndex + 1
          });
        } else if (numberPracticeStageIndex === 1) {
          position.textContent = translate("Level 2 number {position}", {
            position: item.value
          });
        } else {
          position.textContent = translate("Combination {position}", {
            position: item.value
          });
        }
        detailContext.hidden = false;
        detailContext.append(position);
        return;
      }

      if (currentSection === "greetings") {
        if (item.timeOfDay) {
          detailContext.append(createTimeArc(item.timeOfDay));
          detailContext.hidden = false;
          return;
        }

        const cue = createGreetingCue(item.cue);
        detailContext.hidden = !cue;
        if (cue) {
          detailContext.append(cue);
        }
        return;
      }

      if (currentSection === "days") {
        const position = item.position || currentIndex + 1;
        const isWeekend = Boolean(item.weekend);
        detailContext.hidden = false;
        detailContext.append(
          createWeekGuide(position, false),
          createGuideCaption(
            createDayIcon(isWeekend),
            translate(isWeekend ? "Weekend" : "School"),
            isWeekend ? "legend-weekend" : ""
          )
        );
        return;
      }

      if (currentSection === "months" && seasons[item.season]) {
        const position = item.position || currentIndex + 1;
        const season = seasons[item.season];
        detailContext.hidden = false;
        detailContext.append(
          createMonthGuide(position, false),
          createGuideCaption(
            season.icon,
            translate(season.en),
            `season-caption season-${item.season}`
          )
        );
        return;
      }

      if (currentSection === "alphabet") {
        const exampleIcon = document.createElement("span");
        exampleIcon.className = "alphabet-example-icon";
        exampleIcon.setAttribute("aria-hidden", "true");
        exampleIcon.textContent = item.exampleIcon;
        const example = document.createElement("strong");
        example.className = "alphabet-example-word";
        example.textContent = translate(
          "{letter} is for {example}",
          { letter: item.texto, example: item.example },
          ["letter", "example"]
        );
        const hint = document.createElement("span");
        hint.className = "alphabet-example-hint";
        hint.textContent = translate(
          "{example} starts with {letter}",
          { example: item.example, letter: item.texto },
          ["example", "letter"]
        );
        detailContext.hidden = false;
        detailContext.append(exampleIcon, example, hint);
        return;
      }

      detailContext.hidden = true;
    }

    function moveDetail(direction) {
      if (!practiceAudioReady) {
        return;
      }
      if (guidedPracticeActive && direction > 0 && currentIndex !== guidedPracticeIndex) {
        notifyBlocked([
          wordList.querySelector(`.word-card[data-index="${guidedPracticeIndex}"]`)
        ]);
        return;
      }
      const nextIndex = currentIndex + direction;
      if (nextIndex < 0) {
        return;
      }
      if (nextIndex >= currentItems.length) {
        if (currentSection === "numbers" && numberPracticeStageIndex === 0) {
          const newlyCompleted = completeNumberPracticeLevel(1);
          if (games.numbersPlace
            && rewards.hasGamePracticeRequirement(games.numbersPlace.id)) {
            rewards.clearPracticeRequirement(games.numbersPlace.id);
          }
          updateGameProgression();
          practiceAudioReady = false;
          guidedPracticeIndex = 0;
          guidedPracticeActive = false;
          closeDetail(false);
          hooks.openHome();
          if (newlyCompleted) {
            const minutes = rewards.getRewardMinutes(
              games.numbersPlace.id,
              "normal"
            );
            const grantedMinutes = rewards.grantMinutes(minutes);
            if (grantedMinutes !== false) {
              setLocalizedText(
                homePracticeStatus,
                "¡Práctica completada! +{minutes} min. Numbers Minijuego 1 desbloqueado.",
                { minutes }
              );
            } else {
              setLocalizedText(
                homePracticeStatus,
                "La práctica se completó, pero no se pudieron guardar los minutos."
              );
            }
          } else {
            setLocalizedText(homePracticeStatus, "Nivel 1 ya completado.");
          }
          homePracticeStatus.hidden = false;
          return;
        }
        if (currentSection === "numbers" && numberPracticeStageIndex === 1) {
          const newlyCompleted = completeNumberPracticeLevel(2);
          if (games.numbersMatch
            && rewards.hasGamePracticeRequirement(games.numbersMatch.id)) {
            rewards.clearPracticeRequirement(games.numbersMatch.id);
          }
          updateGameProgression();
          practiceAudioReady = false;
          guidedPracticeIndex = 0;
          guidedPracticeActive = false;
          closeDetail(false);
          if (newlyCompleted) {
            showNumberLevelTwoCompletionTransition();
          } else {
            hooks.openHome();
            setLocalizedText(homePracticeStatus, "Nivel 2 ya completado.");
            homePracticeStatus.hidden = false;
          }
          return;
        }
        guidedPracticeActive = false;
        backButton.disabled = false;
        closeDetail(false);
        hooks.openHome();
        homePracticeStatus.hidden = true;
        return;
      }
      practiceAudioReady = false;
      currentIndex = nextIndex;
      if (guidedPracticeActive) {
        guidedPracticeIndex = nextIndex;
        updateGuidedPractice();
      }
      updateDetail();
      playPracticeItem(currentItems[currentIndex]);
    }

    function showNumberLevelTwoIntroTransition() {
      if (numberStageTransitionTimer) {
        window.clearTimeout(numberStageTransitionTimer);
      }
      const transition = document.createElement("div");
      transition.className = "number-stage-transition is-keypad-achievement";
      transition.setAttribute("role", "status");
      transition.setAttribute("aria-live", "polite");

      const completed = document.createElement("strong");
      completed.textContent = translate("Level 2");
      const icon = document.createElement("span");
      icon.className = "number-stage-transition-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "🔢";
      const arrow = document.createElement("span");
      arrow.className = "number-stage-transition-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "→";
      const next = document.createElement("strong");
      next.textContent = translate("Marcador numérico");
      transition.append(completed, icon, arrow, next);
      sectionGuide.append(transition);
      sectionPage.classList.add("is-number-stage-transitioning");
      window.requestAnimationFrame(() => {
        transition.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "nearest"
        });
      });

      numberStageTransitionTimer = window.setTimeout(() => {
        numberStageTransitionTimer = null;
        sectionPage.classList.remove("is-number-stage-transitioning");
        transition.remove();
      }, durations.numberLevelTransitionMs);
    }

    function showNumberLevelTwoCompletionTransition() {
      if (numberStageTransitionTimer) {
        window.clearTimeout(numberStageTransitionTimer);
      }
      renderSectionGuide("numbers");
      const achievement = sectionPage.querySelector(".number-keypad-achievement");
      sectionPage.classList.add("is-marker-unlock-focus");
      if (achievement) {
        achievement.classList.add("is-level2-unlocking");
        const lock = document.createElement("span");
        lock.className = "number-keypad-unlock-lock";
        lock.setAttribute("aria-hidden", "true");
        lock.textContent = "🔒";
        achievement.append(lock);
        window.requestAnimationFrame(() => {
          achievement.scrollIntoView({
            behavior: "smooth",
            block: "center",
            inline: "center"
          });
          window.setTimeout(() => {
            lock.textContent = "🔓";
          }, 420);
        });
      }
      rewards.playFeedback("unlock");

      numberStageTransitionTimer = window.setTimeout(() => {
        numberStageTransitionTimer = null;
        sectionPage.classList.remove("is-marker-unlock-focus");
        if (achievement) {
          achievement.classList.remove("is-level2-unlocking");
          achievement.querySelector(".number-keypad-unlock-lock")?.remove();
        }
        hooks.openHome();
        setLocalizedText(
          homePracticeStatus,
          "¡Nivel 2 completado! Marcador numérico desbloqueado. Normal y Difícil están disponibles."
        );
        homePracticeStatus.hidden = false;
      }, durations.numberUnlockTransitionMs);
    }

    function updateNumberKeypad() {
      if (!numberKeypad) {
        return;
      }
      const digits = numberKeypadDigits.join("");
      numberKeypadDisplay.textContent = digits || "—";
      const atThreeDigits = numberKeypadDigits.length >= 3;
      numberKeypadDelete.hidden = numberKeypadDigits.length === 0;
      numberKeypadListen.hidden = numberKeypadDigits.length < 1;
      numberKeypad.classList.toggle("is-three-digits", atThreeDigits);
      numberKeypadGrid.querySelectorAll("button").forEach((button) => {
        button.disabled = atThreeDigits;
      });
    }

    function renderNumberKeypadHistory() {
      if (!numberKeypadHistoryList) {
        return;
      }
      if (numberKeypadHistoryList.querySelectorAll(
        ".number-keypad-history-slot"
      ).length !== 3) {
        numberKeypadHistoryList.replaceChildren();
        for (let slotIndex = 0; slotIndex < 3; slotIndex += 1) {
          const slot = document.createElement("div");
          slot.className = "number-keypad-history-slot";
          slot.dataset.slot = String(slotIndex);
          const placeholder = document.createElement("span");
          placeholder.className = "number-keypad-history-placeholder";
          placeholder.setAttribute("aria-hidden", "true");
          placeholder.textContent = "—";
          const button = document.createElement("button");
          button.type = "button";
          button.className = "number-keypad-history-button";
          button.hidden = true;
          slot.append(placeholder, button);
          numberKeypadHistoryList.append(slot);
        }
      }
      [...numberKeypadHistoryList.querySelectorAll(
        ".number-keypad-history-slot"
      )].forEach((slot, slotIndex) => {
        const button = slot.querySelector(".number-keypad-history-button");
        const placeholder = slot.querySelector(".number-keypad-history-placeholder");
        const value = numberKeypadHistory[slotIndex];
        button.classList.remove("is-exploding");
        button.classList.remove("is-entering");
        button.hidden = value === undefined;
        placeholder.hidden = value !== undefined;
        if (value === undefined) {
          button.onclick = null;
          button.removeAttribute("aria-label");
          return;
        }
        button.textContent = String(value);
        button.setAttribute(
          "aria-label",
          translate("Listen to number {value}", { value })
        );
        button.onclick = () => listenToHistoryNumber(value);
        if (numberKeypadHistoryNewIndex === slotIndex) {
          button.classList.add("is-entering");
          window.requestAnimationFrame(() => button.classList.remove("is-entering"));
        }
      });
      numberKeypadHistoryNewIndex = null;
    }

    function addNumberKeypadHistory(value) {
      const safeValue = Number(value);
      if (!Number.isInteger(safeValue) || safeValue < 0 || safeValue > 1000) {
        return;
      }
      if (numberKeypadHistory.length >= 3) {
        const outgoingSlot = numberKeypadHistoryList.querySelector(
          '.number-keypad-history-slot[data-slot="0"]'
        );
        const outgoingButton = outgoingSlot
          ? outgoingSlot.querySelector(".number-keypad-history-button")
          : null;
        if (outgoingButton) {
          outgoingButton.classList.add("is-exploding");
          for (let particleIndex = 0; particleIndex < 8; particleIndex += 1) {
            const particle = document.createElement("span");
            particle.className = "number-history-particle";
            particle.setAttribute("aria-hidden", "true");
            const angle = (Math.PI * 2 * particleIndex) / 8;
            particle.style.setProperty(
              "--particle-x",
              `${Math.cos(angle) * 34}px`
            );
            particle.style.setProperty(
              "--particle-y",
              `${Math.sin(angle) * 34}px`
            );
            outgoingSlot.append(particle);
          }
        }
        if (numberKeypadHistoryTimer) {
          window.clearTimeout(numberKeypadHistoryTimer);
        }
        numberKeypadHistoryTimer = window.setTimeout(() => {
          numberKeypadHistoryTimer = null;
          numberKeypadHistory = [
            numberKeypadHistory[1],
            numberKeypadHistory[2],
            safeValue
          ];
          numberKeypadHistoryNewIndex = 2;
          outgoingSlot?.querySelectorAll(".number-history-particle")
            .forEach((particle) => particle.remove());
          renderNumberKeypadHistory();
        }, 420);
        return;
      }
      numberKeypadHistory.push(safeValue);
      numberKeypadHistoryNewIndex = numberKeypadHistory.length - 1;
      renderNumberKeypadHistory();
    }

    function openNumberKeypad() {
      numberKeypadActive = true;
      numberKeypadDigits = [];
      detailOverlay.classList.add("is-number-keypad");
      numberKeypad.hidden = false;
      detailOverlay.hidden = false;
      backButton.hidden = true;
      updateNumberKeypad();
      setNumberKeypadPlaybackEnabled(true);
      renderNumberKeypadHistory();
      hooks.fadeOutDashboardMusic();
      document.getElementById("close-detail").focus({ preventScroll: true });
    }

    function appendNumberKeypadDigit(digit) {
      if (!numberKeypadActive || numberKeypadDigits.length >= 3) {
        return;
      }
      numberKeypadDigits.push(digit);
      updateNumberKeypad();
      playNumberDigit(digit);
    }

    function deleteNumberKeypadDigit() {
      if (!numberKeypadActive || !numberKeypadDigits.length) {
        return;
      }
      numberKeypadDigits.pop();
      updateNumberKeypad();
    }

    function setNumberKeypadPlaybackEnabled(enabled) {
      numberKeypadListen.disabled = !enabled;
      numberKeypadDelete.disabled = !enabled;
      const atThreeDigits = numberKeypadDigits.length >= 3;
      numberKeypadGrid.querySelectorAll("button").forEach((button) => {
        button.disabled = !enabled || atThreeDigits;
      });
    }

    function playNumberInKeypad(value) {
      if (!numberKeypadActive) {
        return;
      }
      setNumberKeypadPlaybackEnabled(false);
      hooks.playNumber(value, () => {
        setNumberKeypadPlaybackEnabled(true);
      });
    }

    function playNumberDigit(digit) {
      const singularDigit = String(digit);
      if (!/^[0-9]$/.test(singularDigit)) {
        return;
      }
      hooks.playNumber(Number(singularDigit));
    }

    function listenToNumberKeypad() {
      if (!numberKeypadActive || numberKeypadDigits.length < 1) {
        return;
      }
      const value = Number(numberKeypadDigits.join(""));
      if (!Number.isInteger(value) || value < 0 || value > 1000) {
        return;
      }
      setNumberKeypadPlaybackEnabled(false);
      numberKeypadDisplay.classList.add("is-listening");
      if (numberKeypadListenTimer) {
        window.clearTimeout(numberKeypadListenTimer);
        numberKeypadListenTimer = null;
      }
      hooks.playNumber(value, () => {
        numberKeypadListenTimer = window.setTimeout(() => {
          numberKeypadListenTimer = null;
          if (!numberKeypadActive) {
            return;
          }
          numberKeypadDisplay.classList.remove("is-listening");
          addNumberKeypadHistory(value);
          numberKeypadDigits = [];
          updateNumberKeypad();
          setNumberKeypadPlaybackEnabled(true);
        }, 1400);
      });
    }

    function listenToHistoryNumber(value) {
      playNumberInKeypad(value);
    }

    function clearNumberKeypadTimers() {
      if (numberKeypadListenTimer) {
        window.clearTimeout(numberKeypadListenTimer);
        numberKeypadListenTimer = null;
      }
      if (numberKeypadHistoryTimer) {
        window.clearTimeout(numberKeypadHistoryTimer);
        numberKeypadHistoryTimer = null;
      }
    }

    function closeDetail(resumeDashboardMusic = true) {
      hooks.stopPlayback();
      practiceAudioReady = false;
      numberKeypadActive = false;
      numberKeypadDigits = [];
      updateNumberKeypad();
      setNumberKeypadPlaybackEnabled(true);
      if (numberKeypad) {
        numberKeypad.hidden = true;
      }
      if (detailOverlay) {
        detailOverlay.classList.remove("is-number-keypad");
      }
      nextButton.classList.remove("is-guided-next");
      detailOverlay.hidden = true;
      backButton.hidden = !homePage.hidden;
      if (resumeDashboardMusic) {
        hooks.syncDashboardMusic();
      }
      if (returnFocus && document.contains(returnFocus)) {
        returnFocus.focus();
      }
    }

    function repeatCurrentPracticeItem() {
      if (!currentItems[currentIndex]) {
        return;
      }
      playPracticeItem(currentItems[currentIndex]);
    }

    function queueAsteroidUnlockCelebration() {
      pendingAsteroidUnlockCelebration = true;
      pendingDashboardUnlockSound = true;
    }

    function clearPendingDashboardUnlockSound() {
      pendingDashboardUnlockSound = false;
    }

    function setDashboardUnlockSoundSuspended(suspended) {
      dashboardUnlockSoundSuspended = Boolean(suspended);
    }

    return Object.freeze({
      state,
      addNumberKeypadHistory,
      appendNumberKeypadDigit,
      clearNumberKeypadTimers,
      clearPendingDashboardUnlockSound,
      closeDetail,
      createGreetingCue,
      createTimeArc,
      deleteNumberKeypadDigit,
      getEnabledTopicSections,
      initializeSelectedTopic,
      isNumberKeypadActive: () => numberKeypadActive,
      listenToHistoryNumber,
      listenToNumberKeypad,
      moveDetail,
      moveSelectedTopic,
      notifyBlocked,
      openDetail,
      openNumberKeypad,
      playPracticeItem,
      playNumberDigit,
      playNumberInKeypad,
      queueAsteroidUnlockCelebration,
      renderSectionGuide,
      renderNumberKeypadHistory,
      renderWords,
      removeGameLockOverlay,
      repeatCurrentPracticeItem,
      saveSelectedTopic,
      selectTopic,
      setDashboardUnlockSoundSuspended,
      setGameLockOverlay,
      showNumberLevelTwoCompletionTransition,
      showNumberLevelTwoIntroTransition,
      setNumberKeypadPlaybackEnabled,
      updateGameProgression,
      updateContext,
      updateDetail,
      updateGuidedPractice,
      updateNumberKeypad,
      updateParentAccess,
      updatePracticeConnections,
      updatePracticeNavigation,
      updatePracticeStatus,
      updateTopicSelection
    });
  }

  window.EnglishTimePracticeViews = Object.freeze({
    createController
  });
})();
