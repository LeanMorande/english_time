// Interfaz y navegación de English Time.
(() => {
  const i18n = window.EnglishTimeI18n;
  if (!i18n) {
    throw new Error("js/i18n.js must load before js/app.js.");
  }
  const audio = window.EnglishTimeAudio;
  if (!audio) {
    throw new Error("js/audio.js must load before js/app.js.");
  }
  const sessionNav = window.EnglishTimeSessionNav;
  if (!sessionNav) {
    throw new Error("js/session-nav.js must load before js/app.js.");
  }
  const practiceViewsModule = window.EnglishTimePracticeViews;
  if (!practiceViewsModule) {
    throw new Error("js/practice-views.js must load before js/app.js.");
  }
  const gameOrchestration = window.EnglishTimeGameOrchestrator;
  if (!gameOrchestration) {
    throw new Error("js/game-orchestrator.js must load before js/app.js.");
  }
  const asteroidFuelRefillDurationMs = 4000;
  const asteroidFinalFuelRefillDurationMs = 1800;
  const topicCompletionPhaseDurationMs = 4000;
  const dashboardUnlockDurationMs = 2200;
  const numberLevelTransitionDurationMs = 2600;
  const asteroidMinutesExchangeDurationMs = 2500;
  const parentRedemptionDurationMs = 3200;
  const numberUnlockTransitionDurationMs = 2800;
  const pwaVersion = "1.3.31";
  const gameCatalog = window.EnglishTimeGameCatalog;
  const translate = i18n.translate;
  let currentLanguage = i18n.getLanguage();
  const gameDefinitionsById = Object.fromEntries(
    gameCatalog.games.map((game) => [game.id, game])
  );
  const sectionTitles = Object.fromEntries(
    gameCatalog.topics.map((topic) => [topic.id, topic.title])
  );

  const homePage = document.getElementById("home-page");
  const intro = homePage.querySelector(".intro");
  const introHero = document.getElementById("intro-hero");
  const sectionPage = document.getElementById("section-page");
  const practiceStatus = document.getElementById("practice-status");
  const homePracticeStatus = document.getElementById("practice-required-status");
  const practiceLinks = document.getElementById("practice-links");
  const topicMenu = document.querySelector(".topic-menu");
  const backpackGamePage = document.getElementById("backpack-game-page");
  const clockScannerPage = document.getElementById("clock-scanner-page");
  const seasonsElevatorPage = document.getElementById("seasons-elevator-page");
  const detectivePage = document.getElementById("detective-page");
  const alphabetGamePage = document.getElementById("alphabet-game-page");
  const alphabetGameTitle = document.getElementById("alphabet-game-title");
  const asteroidGamePage = document.getElementById("asteroid-game-page");
  const asteroidGameContainer = document.getElementById("asteroid-game-container");
  const asteroidGroup = document.querySelector(".asteroid-group");
  const asteroidGameButton = document.getElementById("asteroid-game-button");
  const asteroidGameStatus = document.getElementById("asteroid-game-status");
  const asteroidFuelSystem = document.getElementById("asteroid-fuel-system");
  const asteroidFuelTank = document.getElementById("asteroid-fuel-tank");
  const asteroidFuelFill = document.getElementById("asteroid-fuel-fill");
  const asteroidFuelPercent = document.getElementById("asteroid-fuel-percent");
  const languageSelector = document.getElementById("language-selector");
  const languageCurrentButton = document.getElementById("language-current-button");
  const languageCurrentSvg = document.getElementById("language-current-svg");
  const languageCurrentCode = document.getElementById("language-current-code");
  const languageOptions = document.getElementById("language-options");
  const pwaUpdateButton = document.getElementById("pwa-update-button");
  const parentSettingsTrigger = document.getElementById("parent-settings-trigger");
  const parentSettingsOverlay = document.getElementById("parent-settings-overlay");
  const parentSettingsForm = document.getElementById("parent-settings-form");
  const parentSettingsOptions = document.getElementById("parent-settings-options");
  const parentSettingsRequiredCount = document.getElementById("parent-settings-required-count");
  const parentSettingsStatus = document.getElementById("parent-settings-status");
  const previousTopicButton = document.getElementById("previous-topic");
  const nextTopicButton = document.getElementById("next-topic");
  const selectedTopicTitle = document.getElementById("selected-topic-title");
  const topicColumns = [...document.querySelectorAll(".topic-column[data-topic-column]")];
  const asteroidChallengeOverlay = document.getElementById("asteroid-challenge-overlay");
  const asteroidChallengeTitle = document.getElementById("asteroid-challenge-title");
  const asteroidChallengeMessage = document.getElementById("asteroid-challenge-message");
  const asteroidChallengeOptions = document.getElementById("asteroid-challenge-options");
  const asteroidSpendMinuteButton = document.getElementById("asteroid-spend-minute");
  const asteroidSpendReward = document.getElementById("asteroid-spend-reward");
  const asteroidSpendAction = document.getElementById("asteroid-spend-action");
  const asteroidSpendStock = document.getElementById("asteroid-spend-stock");
  const asteroidSkipBoostButton = document.getElementById("asteroid-skip-boost");
  const asteroidResult = document.getElementById("asteroid-result");
  const asteroidResultTitle = document.getElementById("asteroid-result-title");
  const asteroidResultSummary = document.getElementById("asteroid-result-summary");
  const gameModeOverlay = document.getElementById("game-mode-overlay");
  const gameModeTitle = document.getElementById("game-mode-title");
  const normalGameModeButton = document.getElementById("normal-game-mode");
  const randomGameModeButton = document.getElementById("random-game-mode");
  const hardGameModeButton = document.getElementById("hard-game-mode");
  const gameModeGuide = document.getElementById("game-mode-guide");
  const easyModeRewardValue = document.getElementById("easy-mode-reward-value");
  const normalModeRewardValue = document.getElementById("normal-mode-reward-value");
  const hardModeRewardValue = document.getElementById("hard-mode-reward-value");
  const easyModeDetail = document.getElementById("easy-mode-detail");
  const normalModeDetail = document.getElementById("normal-mode-detail");
  const hardModeDetail = document.getElementById("hard-mode-detail");
  const mistakesCounter = document.getElementById("mistakes-counter");
  const mistakesCounterValue = document.getElementById("mistakes-counter-value");
  const backButton = document.getElementById("back-button");
  const sectionTitle = document.getElementById("section-title");
  const sectionGuide = document.getElementById("section-guide");
  const wordList = document.getElementById("word-list");
  const detailOverlay = document.getElementById("detail-overlay");
  const gameResult = document.getElementById("game-result");
  const minutesOverlay = document.getElementById("minutes-overlay");
  const minutesCounterValue = document.getElementById("minutes-counter-value");
  const minutesBalance = document.getElementById("minutes-balance");
  const minutesHelp = document.getElementById("minutes-help");
  const minutesStatus = document.getElementById("minutes-status");
  const closeMinutesButton = document.getElementById("close-minutes");
  const installButton = document.getElementById("install-app-button");
  const installOverlay = document.getElementById("install-overlay");
  const installTitle = document.getElementById("install-title");
  const installHelp = document.getElementById("install-help");
  const installAction = document.getElementById("install-action");
  const fullscreenAction = document.getElementById("fullscreen-action");
  const redeemForm = document.getElementById("redeem-form");
  const parentRedeemTrigger = document.getElementById("parent-redeem-trigger");
  const redeemButton = document.getElementById("redeem-minutes");
  const minutesRedemptionAnimation = document.getElementById("minutes-redemption-animation");
  const minutesRedemptionCost = document.getElementById("minutes-redemption-cost");
  const minutesRedemptionRemaining = document.getElementById("minutes-redemption-remaining");
  const minutesRedemptionCountdown = document.getElementById("minutes-redemption-countdown");
  const minutesRedemptionSummary = document.getElementById("minutes-redemption-summary");
  const minutesRedeemedPoints = document.getElementById("minutes-redeemed-points");
  const resultTitle = document.getElementById("result-title");
  const resultMinutes = document.getElementById("result-minutes");
  const resultBalance = document.getElementById("result-balance");
  const detailArt = document.getElementById("detail-art");
  const detailWord = document.getElementById("detail-word");
  const detailTranslation = document.getElementById("detail-translation");
  const detailContext = document.getElementById("detail-context");
  const wordPosition = document.getElementById("word-position");
  const previousButton = document.getElementById("previous-word");
  const nextButton = document.getElementById("next-word");
  const numberKeypad = document.getElementById("number-keypad");
  const numberKeypadDisplay = document.getElementById("number-keypad-display");
  const numberKeypadGrid = document.getElementById("number-keypad-grid");
  const numberKeypadDelete = document.getElementById("number-keypad-delete");
  const numberKeypadListen = document.getElementById("number-keypad-listen");
  const numberKeypadHistoryList = document.getElementById("number-keypad-history-list");
  const numberPracticeStages = window.EnglishTimeNumberLevelData.practiceStages;
  const gameRegistry = window.EnglishTimeGameRegistry;
  const gameHost = window.EnglishTimeGameHost;

  function runtimeGame(id) {
    const cartridge = gameRegistry.require(id);
    const definition = gameDefinitionsById[id];
    return {
      ...definition,
      practiceTitle: cartridge.topicDefinition.title,
      page: cartridge.root,
      game: cartridge,
      button: cartridge.button,
      focusTarget: cartridge.focusTarget
    };
  }

  const games = {
    backpack: runtimeGame("mochila-o-pelota"),
    clock: runtimeGame("escanner-del-reloj"),
    seasons: runtimeGame("ascensor-de-las-estaciones"),
    soundMatch: runtimeGame("greetings-mini-games"),
    daysDetective: runtimeGame("weekdays-detective"),
    monthsDetective: runtimeGame("months-detective"),
    alphabetListen: runtimeGame("alphabet-listen-and-find"),
    alphabetLetterBlaster: runtimeGame("alphabet-letter-blaster"),
    numbersPlace: runtimeGame("numbers-place-the-number"),
    numbersMatch: runtimeGame("numbers-match")
  };
  const gamesById = Object.fromEntries(Object.values(games).map((game) => [game.id, game]));
  function gameDisplayTitle(game) {
    return translate(game.title);
  }

  function sectionDisplayTitle(section) {
    return translate(sectionTitles[section]);
  }

  function getEnabledTopicSections(settings = window.EnglishTimeRewards.readParentSettings()) {
    return practiceViews.getEnabledTopicSections(settings);
  }

  function updateTopicSelection(animate = false) {
    return practiceViews.updateTopicSelection(animate);
  }

  function saveSelectedTopic(section) {
    return practiceViews.saveSelectedTopic(section);
  }

  function selectTopic(section, { animate = false, focus = false } = {}) {
    return practiceViews.selectTopic(section, { animate, focus });
  }

  function moveSelectedTopic(direction) {
    return practiceViews.moveSelectedTopic(direction);
  }

  function updateParentAccess() {
    return practiceViews.updateParentAccess();
  }

  function renderParentSettingsOptions() {
    const settings = window.EnglishTimeRewards.readParentSettings();
    parentSettingsOptions.replaceChildren();
    topicColumns.forEach((column) => {
      const section = column.dataset.topicColumn;
      const fieldset = document.createElement("fieldset");
      fieldset.className = "parent-settings-section";
      const legend = document.createElement("legend");
      legend.textContent = sectionDisplayTitle(section);
      fieldset.append(legend);

      const sectionLabel = document.createElement("label");
      sectionLabel.className = "parent-settings-choice parent-settings-column-choice";
      const sectionCheckbox = document.createElement("input");
      sectionCheckbox.type = "checkbox";
      sectionCheckbox.name = "enabledSections";
      sectionCheckbox.value = section;
      sectionCheckbox.checked = settings.enabledSections.includes(section);
      const sectionText = document.createElement("span");
      sectionText.textContent = translate("Activar tema");
      sectionLabel.append(sectionCheckbox, sectionText);
      fieldset.append(sectionLabel);
      sectionCheckbox.addEventListener("change", () => {
        syncParentRequiredCountOptions();
      });
      parentSettingsOptions.append(fieldset);
    });
    syncParentRequiredCountOptions(settings.requiredTopicCount);
  }

  function syncParentRequiredCountOptions(preferredCount) {
    const enabledCount = [...parentSettingsForm.querySelectorAll('input[name="enabledSections"]:checked')]
      .filter((checkbox) => gameChains.some((chain) => chain[0].practiceSection === checkbox.value))
      .length;
    const previousCount = Number(preferredCount || parentSettingsRequiredCount.value) || 1;
    parentSettingsRequiredCount.replaceChildren();
    for (let count = 1; count <= enabledCount; count += 1) {
      const option = document.createElement("option");
      option.value = String(count);
      option.textContent = String(count);
      parentSettingsRequiredCount.append(option);
    }
    if (!enabledCount) {
      parentSettingsRequiredCount.disabled = true;
      return;
    }
    parentSettingsRequiredCount.disabled = false;
    parentSettingsRequiredCount.value = String(Math.max(1, Math.min(enabledCount, previousCount)));
  }

  function openParentSettings() {
    cancelTopicCompletionSequence();
    parentSettingsReturnFocus = document.activeElement;
    parentSettingsStatus.textContent = "";
    renderParentSettingsOptions();
    parentSettingsOverlay.hidden = false;
    const firstOption = parentSettingsOptions.querySelector("input:not(:disabled)");
    if (firstOption) {
      firstOption.focus();
    } else {
      document.getElementById("close-parent-settings").focus();
    }
  }

  function closeParentSettings() {
    parentSettingsOverlay.hidden = true;
    if (parentSettingsReturnFocus && document.contains(parentSettingsReturnFocus)) {
      parentSettingsReturnFocus.focus();
    }
  }

  function saveParentSettings(event) {
    event.preventDefault();
    const enabledSections = [...parentSettingsForm.querySelectorAll('input[name="enabledSections"]:checked')]
      .map((checkbox) => checkbox.value);
    if (!enabledSections.length) {
      setLocalizedText(parentSettingsStatus, "Mantén al menos un tema activo.");
      return;
    }
    const eligibleEnabledCount = enabledSections.filter((section) => (
      gameChains.some((chain) => chain[0].practiceSection === section)
    )).length;
    const requiredTopicCount = Math.max(
      1,
      Math.min(eligibleEnabledCount || gameCatalog.topics.length, Number(parentSettingsRequiredCount.value) || 1)
    );
    if (requiredTopicCount > enabledSections.length) {
      setLocalizedText(parentSettingsStatus, "Elige como máximo {count} temas para este ajuste.", {
        count: enabledSections.length
      });
      return;
    }
    if (!window.EnglishTimeRewards.saveParentSettings({
      enabledSections,
      requiredTopicCount,
      enabledActivities: [],
      catalogVersion: 1
    })) {
      setLocalizedText(parentSettingsStatus, "No se pudieron guardar los ajustes. Inténtalo otra vez.");
      return;
    }
    closeParentSettings();
    setLocalizedText(homePracticeStatus, "Ajustes guardados.");
    homePracticeStatus.hidden = false;
  }

  const gameChains = gameCatalog.topics.map((topic) => (
    topic.gameIds.map((gameId) => gamesById[gameId]).filter(Boolean)
  )).filter((chain) => chain.length);
  const asteroidRequiredGames = gameChains.flat();

  let parentSettingsReturnFocus = null;
  let minutesReturnFocus = null;
  let hasAsteroidFuelBaseline = false;
  let asteroidFuelRequestedTopics = 0;
  let asteroidFuelDisplayedTopics = 0;
  let asteroidFuelAnimationFrame = 0;
  let asteroidFuelAnimationId = 0;
  let asteroidFuelAnimationRunning = false;
  let asteroidFuelAnimationTargetTopics = 0;
  let introCollapseTimer = 0;
  let introAutoCollapsed = false;
  let minutesRedemptionPending = false;
  let minutesRedemptionFrame = 0;
  let topicCompletionSequenceActive = false;
  let topicCompletionSequenceId = 0;
  let topicCompletionSequenceAnimationFrame = 0;
  const topicCompletionSequenceTimers = new Set();
  const asteroidFuelQueue = [];

  const sessionProgress = sessionNav.createProgressController({
    numberPracticeStages,
    findNumberItem: (value) => WORDS.numbers.find((item) => item.value === value),
    topicColumns,
    gameChains,
    rewards: window.EnglishTimeRewards,
    getSectionTitle: sectionDisplayTitle
  });
  let sessionNavigation = null;
  const practiceViews = practiceViewsModule.createController({
    words: WORDS,
    numberPracticeStages,
    games,
    gameChains,
    progress: sessionProgress,
    validTopics: sectionTitles,
    rewards: window.EnglishTimeRewards,
    translate,
    setLocalizedText,
    sectionTitles,
    sectionDisplayTitle,
    gameDisplayTitle,
    elements: {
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
    },
    hooks: {
      cancelTopicCompletionSequence,
      fadeOutDashboardMusic,
      getLanguage: () => i18n.getLanguage(),
      isTopicCompletionSequenceActive: () => topicCompletionSequenceActive,
      openHome,
      playLetter,
      playNumber,
      playWord,
      setNumberPracticeStage,
      stopPlayback,
      syncDashboardMusic,
      updateAsteroidAccess
    },
    durations: {
      dashboardUnlockMs: dashboardUnlockDurationMs,
      numberLevelTransitionMs: numberLevelTransitionDurationMs,
      numberUnlockTransitionMs: numberUnlockTransitionDurationMs
    }
  });
  const gameOrchestrator = gameOrchestration.createController({
    audio,
    gameHost,
    rewards: window.EnglishTimeRewards,
    translate,
    setLocalizedText,
    games,
    gamesById,
    gameChains,
    asteroidRequiredGames,
    elements: {
      homePage,
      homePracticeStatus,
      parentSettingsTrigger,
      sectionPage,
      backButton,
      backpackGamePage,
      clockScannerPage,
      seasonsElevatorPage,
      detectivePage,
      alphabetGamePage,
      asteroidGamePage,
      asteroidGameContainer,
      asteroidGameStatus,
      asteroidFuelSystem,
      asteroidFuelTank,
      asteroidChallengeOverlay,
      asteroidChallengeTitle,
      asteroidChallengeMessage,
      asteroidChallengeOptions,
      asteroidSpendMinuteButton,
      asteroidSpendReward,
      asteroidSpendAction,
      asteroidSpendStock,
      asteroidSkipBoostButton,
      asteroidResult,
      asteroidResultTitle,
      asteroidResultSummary,
      gameModeOverlay,
      gameModeTitle,
      normalGameModeButton,
      randomGameModeButton,
      hardGameModeButton,
      gameModeGuide,
      easyModeRewardValue,
      normalModeRewardValue,
      hardModeRewardValue,
      easyModeDetail,
      normalModeDetail,
      hardModeDetail,
      mistakesCounter,
      mistakesCounterValue,
      gameResult,
      resultTitle,
      resultMinutes,
      resultBalance
    },
    hooks: {
      cancelTopicCompletionSequence,
      enterAsteroidCleanView,
      fadeOutDashboardMusic,
      getAsteroidTopicProgress,
      getEnabledTopicSections,
      getGameBlockInfo,
      getGameChain,
      getNextUnlockableGame,
      isAsteroidFuelRefillPending: (requiredTopics) => (
        asteroidFuelDisplayedTopics < requiredTopics
        || asteroidFuelAnimationRunning
        || asteroidFuelQueue.length > 0
      ),
      isGameAvailable,
      isGameCompleted,
      isNumberPracticeLevelCompleted,
      isTopicCompletionSequenceActive: () => topicCompletionSequenceActive,
      leaveAsteroidCleanView,
      notifyBlocked,
      openHome,
      openSection,
      pauseAsteroidFuelAnimation,
      sectionDisplayTitle,
      setAsteroidChallengeView,
      startCartridge: (game, mode) => sessionNavigation.startGame(game, mode),
      startTopicCompletionSequence,
      stopPlayback,
      syncDashboardMusic,
      updateGameProgression,
      updateMinutesCounter
    },
    durations: {
      numberLevelTransitionMs: numberLevelTransitionDurationMs,
      asteroidMinutesExchangeMs: asteroidMinutesExchangeDurationMs
    }
  });
  sessionNavigation = sessionNav.createNavigationController({
    state: practiceViews.state,
    progress: sessionProgress,
    gameHost,
    rewards: window.EnglishTimeRewards,
    elements: {
      homePage,
      sectionPage,
      practiceStatus,
      homePracticeStatus,
      parentSettingsTrigger,
      backpackGamePage,
      clockScannerPage,
      seasonsElevatorPage,
      detectivePage,
      alphabetGamePage,
      asteroidGamePage,
      asteroidChallengeOverlay,
      asteroidResult,
      gameModeOverlay,
      mistakesCounter,
      backButton,
      sectionTitle,
      sectionGuide,
      wordList,
      detailOverlay
    },
    hooks: {
      cancelTopicCompletionSequence,
      clearNumberDifficultyRedirect: gameOrchestrator.clearNumberDifficultyRedirect,
      clearNumberKeypadTimers: practiceViews.clearNumberKeypadTimers,
      destroyActiveAsteroid: gameOrchestrator.destroyActiveAsteroid,
      fadeOutDashboardMusic,
      isAsteroidChallengeActive: gameOrchestrator.isAsteroidChallengeActive,
      isTopicCompletionSequenceActive: () => topicCompletionSequenceActive,
      leaveAsteroidCleanView,
      notifyBlocked,
      pauseAsteroidFuelAnimation,
      pauseDashboardMusic,
      renderSectionGuide,
      renderWords,
      resetPendingGame: gameOrchestrator.resetPendingGame,
      scheduleDashboardIntroCollapse,
      setAsteroidChallengeView,
      setLocalizedText,
      showNumberLevelTwoIntroTransition,
      stopPlayback,
      syncDashboardMusic,
      updateGameProgression,
      updateGuidedPractice,
      updatePracticeStatus
    },
    getGamePages: () => new Set(Object.values(games).map((item) => item.page)),
    getItems: (section) => WORDS[section],
    getSectionTitle: sectionDisplayTitle
  });
  const sessionPwa = sessionNav.createPwaController({
    version: pwaVersion,
    elements: {
      updateButton: pwaUpdateButton,
      installButton,
      installOverlay,
      installHelp,
      installAction
    },
    translate,
    setLocalizedText,
    cancelTopicCompletionSequence,
    isNativeFullscreenRestrictedDevice
  });

  audio.configure({
    isDashboardMusicArea,
    isDashboardMusicSuspended: () => topicCompletionSequenceActive
  });

  function setLocalizedText(element, text, variables = {}) {
    i18n.setLocalizedText(element, text, variables);
  }

  function collapseDashboardIntro() {
    if (homePage.hidden || !intro || introAutoCollapsed) {
      return;
    }
    introAutoCollapsed = true;
    intro.classList.add("is-collapsed");
  }

  function scheduleDashboardIntroCollapse() {
    if (introCollapseTimer) {
      window.clearTimeout(introCollapseTimer);
    }
    introCollapseTimer = window.setTimeout(collapseDashboardIntro, 2800);
  }

  function updateStaticTranslations() {
    currentLanguage = i18n.getLanguage();
    i18n.applyToDocument(document);
    languageOptions.querySelectorAll("[data-language]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === currentLanguage));
      button.hidden = button.dataset.language === currentLanguage;
    });
    if (languageCurrentCode) {
      languageCurrentCode.textContent = i18n.getLanguageDefinition().shortCode;
    }
    if (languageCurrentSvg) {
      languageCurrentSvg.innerHTML = currentLanguage === "pt"
        ? '<path fill="#046a38" d="M0 0h10v16H0z"/><path fill="#da291c" d="M10 0h14v16H10z"/><circle cx="10" cy="8" r="3.1" fill="#ffcd00"/><circle cx="10" cy="8" r="2.1" fill="#fff"/>'
        : '<path fill="#aa151b" d="M0 0h24v16H0z"/><path fill="#f1bf00" d="M0 4h24v8H0z"/>';
    }
    sessionPwa.updateTranslations();
  }

  function closeLanguageMenu() {
    if (!languageOptions || !languageCurrentButton) {
      return;
    }
    languageOptions.hidden = true;
    languageSelector.classList.remove("is-open");
    languageCurrentButton.setAttribute("aria-expanded", "false");
  }

  function setInterfaceLanguage(language) {
    if (!i18n.isSupportedLanguage(language)) {
      closeLanguageMenu();
      return;
    }
    closeLanguageMenu();
    if (language === currentLanguage) {
      return;
    }
    const languageResult = i18n.setLanguage(language);
    if (!languageResult.changed) {
      return;
    }
    currentLanguage = languageResult.language;
    updateStaticTranslations();
    updateDashboardMusicControl();
    updateGameProgression();
    updateParentAccess();
    updateTopicSelection();
    updateInstallButton();
    updateMinutesCounter();
    const asteroidRequirement = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    setAsteroidFuelLevel(asteroidFuelDisplayedTopics * 100 / asteroidRequirement);
    if (!parentSettingsOverlay.hidden) {
      renderParentSettingsOptions();
    }
    if (!languageResult.saved) {
      setLocalizedText(homePracticeStatus, "Language changed, but couldn't save the preference.");
      homePracticeStatus.hidden = false;
    }
  }

  function isDashboardMusicArea() {
    return !homePage.hidden || (!sectionPage.hidden && detailOverlay.hidden);
  }

  function updateDashboardMusicControl() {
    audio.updateDashboardMusicControl();
  }

  function cancelDashboardMusicFade() {
    audio.cancelDashboardMusicFade();
  }

  function pauseDashboardMusic() {
    audio.pauseDashboardMusic();
  }

  function fadeOutDashboardMusic() {
    audio.fadeOutDashboardMusic();
  }

  function startDashboardMusic(restart = false) {
    audio.startDashboardMusic(restart);
  }

  function fadeInDashboardMusic(durationMs) {
    audio.fadeInDashboardMusic(durationMs);
  }

  function syncDashboardMusic(restart = false) {
    audio.syncDashboardMusic(restart);
  }

  function createGreetingCue(cue) {
    return practiceViews.createGreetingCue(cue);
  }

  function createTimeArc(activePeriod, showLabels = true) {
    return practiceViews.createTimeArc(activePeriod, showLabels);
  }

  // Detiene tanto el archivo de audio como cualquier pronunciación anterior.
  function stopPlayback() {
    audio.stopPlayback();
  }

  function playSpeech(text, onComplete, onStarted) {
    audio.playSpeech(text, onComplete, onStarted);
  }

  function playNumber(value, onComplete, onStarted, options = {}) {
    audio.playNumber(value, onComplete, onStarted, options);
  }

  // Si no se solicita fallback, el juego informa que falta la grabación en vez de hablarla.
  function playWord(item, onComplete, onStarted, options = {}) {
    audio.playWord(item, onComplete, onStarted, options);
  }

  function playLetter(letter, onComplete, onStarted, options = {}) {
    audio.playLetter(letter, onComplete, onStarted, options);
  }

  function renderWords(section) {
    return practiceViews.renderWords(section);
  }

  function renderSectionGuide(section) {
    return practiceViews.renderSectionGuide(section);
  }

  function enterAsteroidCleanView() {
    setAsteroidChallengeView(false);
    document.body.classList.add("is-asteroid-fullscreen");
    if (!isNativeFullscreenRestrictedDevice()
      && !document.fullscreenElement
      && document.documentElement.requestFullscreen
      && document.fullscreenEnabled !== false) {
      const fullscreenRequest = document.documentElement.requestFullscreen();
      if (fullscreenRequest && typeof fullscreenRequest.catch === "function") {
        fullscreenRequest.catch((error) => {
          console.warn("No se pudo activar la vista completa de Asteroid.", error);
        });
      }
    }
  }

  function isNativeFullscreenRestrictedDevice() {
    const narrowViewport = window.matchMedia
      && window.matchMedia("(max-width: 650px)").matches;
    const coarsePointer = window.matchMedia
      && window.matchMedia("(pointer: coarse)").matches;
    const touchCapable = typeof navigator.maxTouchPoints === "number"
      && navigator.maxTouchPoints > 0;
    return Boolean(narrowViewport || coarsePointer || touchCapable);
  }

  function leaveAsteroidCleanView() {
    setAsteroidChallengeView(false);
    document.body.classList.remove("is-asteroid-fullscreen");
    if (document.fullscreenElement
      && document.exitFullscreen
      && typeof document.exitFullscreen === "function") {
      const exitRequest = document.exitFullscreen();
      if (exitRequest && typeof exitRequest.catch === "function") {
        exitRequest.catch((error) => {
          console.warn("No se pudo salir de la vista completa de Asteroid.", error);
        });
      }
    }
  }

  function setAsteroidChallengeView(active) {
    const isActive = Boolean(active);
    document.body.classList.toggle("is-asteroid-challenge", isActive);
    const label = backButton.querySelector(".back-button-label");
    if (label) {
      setLocalizedText(label, isActive ? "Volver a Asteroid" : "Home");
    }
    const ariaLabel = isActive ? "Volver a Asteroid" : "Volver al inicio";
    backButton.dataset.i18nAriaLabel = ariaLabel;
    backButton.setAttribute("aria-label", translate(ariaLabel));
  }

  function getNumberPracticeStageItems(stageIndex) {
    return sessionProgress.getNumberPracticeStageItems(stageIndex);
  }

  function getNumberPracticeItemIds() {
    return sessionProgress.getNumberPracticeItemIds();
  }

  function getNumberPracticeStageItemIds(stageIndex) {
    return sessionProgress.getNumberPracticeStageItemIds(stageIndex);
  }

  function loadNumberPracticeLevels() {
    return sessionProgress.loadNumberPracticeLevels();
  }

  function saveNumberPracticeLevels(levels) {
    return sessionProgress.saveNumberPracticeLevels(levels);
  }

  function isNumberPracticeLevelCompleted(level) {
    return sessionProgress.isNumberPracticeLevelCompleted(level);
  }

  function completeNumberPracticeLevel(level) {
    return sessionProgress.completeNumberPracticeLevel(level);
  }

  function resetNumberPracticeLevels() {
    sessionProgress.resetNumberPracticeLevels();
  }

  function isNumberPracticeStageUnlocked(stageIndex) {
    return sessionProgress.isNumberPracticeStageUnlocked(stageIndex);
  }

  function isNumberPracticeStageCompleted(stageIndex) {
    return sessionProgress.isNumberPracticeStageCompleted(stageIndex);
  }

  function setNumberPracticeStage(stageIndex) {
    return sessionNavigation.setNumberPracticeStage(stageIndex);
  }

  function openSection(section, preferredNumberStageIndex = null) {
    return sessionNavigation.openSection(section, preferredNumberStageIndex);
  }

  function openHome(options = {}) {
    return sessionNavigation.openHome(options);
  }

  function updateGuidedPractice() {
    return practiceViews.updateGuidedPractice();
  }

  function updatePracticeStatus(section, completed = false) {
    return practiceViews.updatePracticeStatus(section, completed);
  }

  function playPracticeItem(item) {
    return practiceViews.playPracticeItem(item);
  }

  function requestGame(game) {
    return gameOrchestrator.requestGame(game);
  }

  function showGameMode(game) {
    return gameOrchestrator.showGameMode(game);
  }

  function notifyBlocked(elements, options = {}) {
    return practiceViews.notifyBlocked(elements, options);
  }

  function setGameLockOverlay(button) {
    return practiceViews.setGameLockOverlay(button);
  }

  function removeGameLockOverlay(button) {
    return practiceViews.removeGameLockOverlay(button);
  }

  function isGameCompleted(game) {
    return sessionProgress.isGameCompleted(game);
  }

  function getGameChain(game) {
    return sessionProgress.getGameChain(game);
  }

  function getGameBlockInfo(game) {
    return sessionProgress.getGameBlockInfo(game);
  }

  function isGameAvailable(game) {
    return sessionProgress.isGameAvailable(game);
  }

  function getNextUnlockableGame(game) {
    return sessionProgress.getNextUnlockableGame(game);
  }

  function updateGameProgression() {
    return practiceViews.updateGameProgression();
  }

  function updatePracticeConnections() {
    return practiceViews.updatePracticeConnections();
  }

  function getAsteroidTopicProgress() {
    return sessionProgress.getTopicProgress();
  }

  function setAsteroidFuelLevel(percent) {
    const level = Math.max(0, Math.min(100, Math.round(percent)));
    asteroidFuelFill.style.transform = `scaleY(${level / 100})`;
    asteroidFuelPercent.textContent = `${level}%`;
    asteroidFuelTank.setAttribute("aria-valuenow", String(level));
    asteroidFuelTank.setAttribute("aria-valuetext", translate("Combustible al {level} por ciento", { level }));
  }

  function pauseAsteroidFuelAnimation() {
    if (!asteroidFuelAnimationRunning) {
      return;
    }
    asteroidFuelAnimationId += 1;
    if (asteroidFuelAnimationFrame) {
      window.cancelAnimationFrame(asteroidFuelAnimationFrame);
    }
    asteroidFuelAnimationFrame = 0;
    asteroidFuelAnimationRunning = false;
    asteroidFuelQueue.unshift(asteroidFuelAnimationTargetTopics);
    asteroidFuelAnimationTargetTopics = 0;
    asteroidFuelSystem.classList.remove("is-refueling", "is-final-refuel");
    asteroidFuelTank.setAttribute("aria-busy", "false");
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    setAsteroidFuelLevel(asteroidFuelDisplayedTopics * 100 / requiredTopics);
  }

  function clearTopicCompletionTransitionClasses() {
    document.body.classList.remove("is-topic-completion-sequence");
    topicColumns.forEach((column) => {
      column.classList.remove("is-topic-departing", "is-topic-arriving");
    });
  }

  function scheduleTopicCompletionStep(callback, delay, sequenceId) {
    const timerId = window.setTimeout(() => {
      topicCompletionSequenceTimers.delete(timerId);
      if (!topicCompletionSequenceActive || sequenceId !== topicCompletionSequenceId) {
        return;
      }
      callback();
    }, delay);
    topicCompletionSequenceTimers.add(timerId);
    return timerId;
  }

  function cancelTopicCompletionSequence() {
    if (!topicCompletionSequenceActive) {
      return;
    }
    topicCompletionSequenceActive = false;
    topicCompletionSequenceId += 1;
    topicCompletionSequenceTimers.forEach((timerId) => window.clearTimeout(timerId));
    topicCompletionSequenceTimers.clear();
    if (topicCompletionSequenceAnimationFrame) {
      window.cancelAnimationFrame(topicCompletionSequenceAnimationFrame);
      topicCompletionSequenceAnimationFrame = 0;
    }
    pauseAsteroidFuelAnimation();
    asteroidFuelQueue.length = 0;
    asteroidFuelDisplayedTopics = asteroidFuelRequestedTopics;
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    setAsteroidFuelLevel(asteroidFuelDisplayedTopics * 100 / requiredTopics);
    cancelDashboardMusicFade();
    window.EnglishTimeRewards.stopFeedback();
    homePracticeStatus.hidden = true;
    practiceViews.clearPendingDashboardUnlockSound();
    practiceViews.setDashboardUnlockSoundSuspended(false);
    clearTopicCompletionTransitionClasses();
    syncDashboardMusic();
  }

  function finishTopicCompletionSequence(sequenceId) {
    if (!topicCompletionSequenceActive || sequenceId !== topicCompletionSequenceId) {
      return;
    }
    topicCompletionSequenceActive = false;
    topicCompletionSequenceId += 1;
    if (topicCompletionSequenceAnimationFrame) {
      window.cancelAnimationFrame(topicCompletionSequenceAnimationFrame);
      topicCompletionSequenceAnimationFrame = 0;
    }
    clearTopicCompletionTransitionClasses();
    cancelDashboardMusicFade();
    practiceViews.setDashboardUnlockSoundSuspended(true);
    updateGameProgression();
    practiceViews.setDashboardUnlockSoundSuspended(false);
    practiceViews.clearPendingDashboardUnlockSound();
    syncDashboardMusic();
  }

  function startTopicCompletionSequence(minutes, unlocksAsteroids = false) {
    if (topicCompletionSequenceActive) {
      cancelTopicCompletionSequence();
    }
    const sequenceId = topicCompletionSequenceId + 1;
    topicCompletionSequenceId = sequenceId;
    topicCompletionSequenceActive = true;
    document.body.classList.add("is-topic-completion-sequence");
    pauseDashboardMusic();
    openHome({ preserveTopicCompletionSequence: true });
    setLocalizedText(
      homePracticeStatus,
      "¡Tema completado! +{minutes} min. Cargando combustible para Asteroid…",
      { minutes }
    );
    homePracticeStatus.hidden = false;
    topicCompletionSequenceAnimationFrame = window.requestAnimationFrame(() => {
      topicCompletionSequenceAnimationFrame = 0;
      if (!topicCompletionSequenceActive || sequenceId !== topicCompletionSequenceId) {
        return;
      }
      asteroidFuelSystem.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest"
      });
      asteroidFuelTank.focus({ preventScroll: true });
    });

    const isFinalFuelLoad = Boolean(unlocksAsteroids);
    const initialDelay = isFinalFuelLoad ? 600 : topicCompletionPhaseDurationMs;
    scheduleTopicCompletionStep(() => {
      window.EnglishTimeRewards.stopFeedback();
      animateNextAsteroidFuelRefill({
        guideAfterRefill: false,
        continueQueue: false,
        onComplete: () => {
          window.EnglishTimeRewards.stopFeedback();
          if (isFinalFuelLoad) {
            const finishDelay = 900;
            fadeInDashboardMusic(finishDelay);
            scheduleTopicCompletionStep(
              () => finishTopicCompletionSequence(sequenceId),
              finishDelay,
              sequenceId
            );
            return;
          }
          fadeInDashboardMusic(topicCompletionPhaseDurationMs);
          scheduleTopicCompletionStep(() => {
            const guided = guideToNextPendingAsteroidTopic(topicCompletionPhaseDurationMs);
            if (!guided) {
              setLocalizedText(homePracticeStatus, "Asteroid estará listo en unos segundos.");
              homePracticeStatus.hidden = false;
              asteroidGroup.scrollIntoView({
                behavior: "smooth",
                block: "center",
                inline: "nearest"
              });
            }
            scheduleTopicCompletionStep(
              () => finishTopicCompletionSequence(sequenceId),
              topicCompletionPhaseDurationMs,
              sequenceId
            );
          }, topicCompletionPhaseDurationMs, sequenceId);
        }
      });
    }, initialDelay, sequenceId);
  }

  function queueAsteroidFuelRefill(completedTopics, requiredTopics) {
    const targetTopics = Math.min(completedTopics, requiredTopics);
    if (!hasAsteroidFuelBaseline) {
      hasAsteroidFuelBaseline = true;
      asteroidFuelRequestedTopics = targetTopics;
      asteroidFuelDisplayedTopics = targetTopics;
      setAsteroidFuelLevel(targetTopics * 100 / requiredTopics);
      return;
    }

    if (targetTopics < asteroidFuelRequestedTopics) {
      asteroidFuelAnimationId += 1;
      if (asteroidFuelAnimationFrame) {
        window.cancelAnimationFrame(asteroidFuelAnimationFrame);
      }
      asteroidFuelAnimationFrame = 0;
      asteroidFuelAnimationRunning = false;
      asteroidFuelAnimationTargetTopics = 0;
      asteroidFuelQueue.length = 0;
      asteroidFuelRequestedTopics = targetTopics;
      asteroidFuelDisplayedTopics = targetTopics;
      asteroidFuelSystem.classList.remove("is-refueling", "is-final-refuel");
      asteroidFuelTank.setAttribute("aria-busy", "false");
      setAsteroidFuelLevel(targetTopics * 100 / requiredTopics);
      return;
    }

    for (let nextTopic = asteroidFuelRequestedTopics + 1; nextTopic <= targetTopics; nextTopic += 1) {
      asteroidFuelQueue.push(nextTopic);
    }
    asteroidFuelRequestedTopics = targetTopics;
  }

  function animateNextAsteroidFuelRefill(options = {}) {
    const guideAfterRefill = options.guideAfterRefill !== false;
    const continueQueue = options.continueQueue !== false;
    if (homePage.hidden
      || asteroidFuelAnimationRunning
      || (topicCompletionSequenceActive && guideAfterRefill)) {
      return;
    }
    if (!asteroidFuelQueue.length) {
      if (typeof options.onComplete === "function") {
        options.onComplete();
      }
      return;
    }

    const nextTopic = asteroidFuelQueue.shift();
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    const startLevel = asteroidFuelDisplayedTopics * 100 / requiredTopics;
    const targetLevel = nextTopic * 100 / requiredTopics;
    const isFinalRefill = targetLevel >= 100;
    const refillDurationMs = isFinalRefill
      ? asteroidFinalFuelRefillDurationMs
      : asteroidFuelRefillDurationMs;
    const animationId = ++asteroidFuelAnimationId;
    const startedAt = window.performance.now();
    asteroidFuelAnimationRunning = true;
    asteroidFuelAnimationTargetTopics = nextTopic;
    asteroidFuelTank.setAttribute("aria-busy", "true");
    asteroidFuelSystem.classList.remove("is-refueling", "is-final-refuel");
    void asteroidFuelSystem.offsetWidth;
    asteroidFuelSystem.classList.toggle("is-final-refuel", isFinalRefill);
    asteroidFuelSystem.classList.add("is-refueling");

    const animate = (timestamp) => {
      if (animationId !== asteroidFuelAnimationId) {
        return;
      }
      const progress = Math.min((timestamp - startedAt) / refillDurationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAsteroidFuelLevel(startLevel + (targetLevel - startLevel) * eased);
      if (progress < 1) {
        asteroidFuelAnimationFrame = window.requestAnimationFrame(animate);
        return;
      }

      asteroidFuelAnimationFrame = 0;
      asteroidFuelDisplayedTopics = nextTopic;
      asteroidFuelAnimationRunning = false;
      asteroidFuelAnimationTargetTopics = 0;
      asteroidFuelSystem.classList.remove("is-refueling", "is-final-refuel");
      asteroidFuelTank.setAttribute("aria-busy", "false");
      setAsteroidFuelLevel(targetLevel);
      if (guideAfterRefill) {
        guideToNextPendingAsteroidTopic();
      }
      if (continueQueue && asteroidFuelQueue.length) {
        animateNextAsteroidFuelRefill(options);
      } else {
        updateGameProgression();
      }
      if (typeof options.onComplete === "function") {
        options.onComplete();
      }
    };
    asteroidFuelAnimationFrame = window.requestAnimationFrame(animate);
  }

  function guideToNextPendingAsteroidTopic(transitionDurationMs = 0) {
    const progress = getAsteroidTopicProgress();
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    if (progress.completedTopics.length >= requiredTopics) {
      return false;
    }
    const enabledTopics = progress.enabledTopics;
    const currentIndex = enabledTopics.findIndex((topic) => (
      topic.section === practiceViews.state.selectedTopic
    ));
    for (let offset = 1; offset <= enabledTopics.length; offset += 1) {
      const topic = enabledTopics[(currentIndex + offset + enabledTopics.length) % enabledTopics.length];
      if (!topic || topic.completed) {
        continue;
      }
      const moveToTopic = () => {
        if (!selectTopic(topic.section, { animate: true })) {
          return;
        }
        const column = topicColumns.find((item) => item.dataset.topicColumn === topic.section);
        if (column) {
          column.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        }
        const firstIncompleteGame = topic.games.find((game) => !isGameCompleted(game));
        const focusTarget = firstIncompleteGame
          && !window.EnglishTimeRewards.hasGamePracticeRequirement(firstIncompleteGame.id)
          ? firstIncompleteGame.button
          : document.querySelector(`.topic-button[data-section="${topic.section}"]`);
        if (focusTarget && !focusTarget.disabled) {
          focusTarget.focus({ preventScroll: true });
        }
        setLocalizedText(homePracticeStatus, "Ahora continúa con {topic}.", { topic: topic.title });
        homePracticeStatus.hidden = false;
      };
      if (transitionDurationMs > 0 && topicCompletionSequenceActive) {
        const currentColumn = topicColumns.find((item) => (
          item.dataset.topicColumn === practiceViews.state.selectedTopic
        ));
        if (currentColumn) {
          currentColumn.classList.add("is-topic-departing");
          scheduleTopicCompletionStep(
            moveToTopic,
            transitionDurationMs / 2,
            topicCompletionSequenceId
          );
        } else {
          moveToTopic();
        }
      } else {
        moveToTopic();
      }
      return true;
    }
    return false;
  }

  function updateAsteroidAccess() {
    const asteroidSettings = window.EnglishTimeRewards.readSettings().asteroid;
    const progress = getAsteroidTopicProgress();
    const requiredTopics = window.EnglishTimeRewards.readParentSettings().requiredTopicCount;
    const wasLocked = asteroidGameButton.classList.contains("is-game-locked");
    queueAsteroidFuelRefill(progress.completedTopics.length, requiredTopics);
    const fuelUnlockPending = !asteroidSettings.allowDirectAccess
      && progress.completedTopics.length >= requiredTopics
      && (asteroidFuelDisplayedTopics < requiredTopics
        || asteroidFuelAnimationRunning
        || asteroidFuelQueue.length > 0
        || topicCompletionSequenceActive);
    const unlocked = asteroidSettings.allowDirectAccess
      || (progress.completedTopics.length >= requiredTopics && !fuelUnlockPending);
    asteroidGroup.classList.toggle("has-completed-column", progress.completedTopics.length > 0);
    asteroidGroup.classList.toggle("is-asteroid-unlocked", unlocked);
    asteroidGameButton.classList.toggle("is-game-locked", !unlocked);
    asteroidGameButton.classList.toggle("is-game-unlocked", unlocked);
    asteroidGameButton.querySelector(".topic-label").textContent = translate("Asteroid");
    if (unlocked) {
      asteroidGameButton.setAttribute("aria-label", translate("Asteroid"));
      removeGameLockOverlay(asteroidGameButton);
      if (wasLocked) {
        practiceViews.queueAsteroidUnlockCelebration();
      }
    } else {
      asteroidGameButton.setAttribute(
        "aria-label",
        fuelUnlockPending
          ? translate("Asteroid. El combustible se está recargando.")
          : requiredTopics === 1
            ? translate("Asteroid. Completa 1 tema para desbloquear.")
            : translate("Asteroid. Completa {total} temas para desbloquear.", { total: requiredTopics })
      );
      setGameLockOverlay(asteroidGameButton);
    }
    animateNextAsteroidFuelRefill();
  }

  function startAsteroidGame() {
    return gameOrchestrator.startAsteroidGame();
  }

  function showAsteroidChallenge(kind, api, boostType) {
    return gameOrchestrator.showAsteroidChallenge(kind, api, boostType);
  }

  function getAsteroidChallengeSelection() {
    return gameOrchestrator.getAsteroidChallengeSelection();
  }

  function getAsteroidChallengeGames({ requireAvailable = false } = {}) {
    return gameOrchestrator.getAsteroidChallengeGames({ requireAvailable });
  }

  function startAsteroidBoostChallenge(api, boostType) {
    return gameOrchestrator.startAsteroidBoostChallenge(api, boostType);
  }

  function finishAsteroidChallenge(won, outcome) {
    return gameOrchestrator.finishAsteroidChallenge(won, outcome);
  }

  function returnToAsteroidFromChallenge() {
    return gameOrchestrator.returnToAsteroidFromChallenge();
  }

  function showAsteroidGameOver(info) {
    return gameOrchestrator.showAsteroidGameOver(info);
  }

  function startGame(game, mode) {
    return gameOrchestrator.startGame(game, mode);
  }

  function closeGameMode() {
    return gameOrchestrator.closeGameMode();
  }

  function startPendingGame(mode) {
    return gameOrchestrator.startPendingGame(mode);
  }

  function getNumberModeRedirectTarget(game, mode) {
    return gameOrchestrator.getNumberModeRedirectTarget(game, mode);
  }

  function getNumberLossRedirectTarget(game, outcome) {
    return gameOrchestrator.getNumberLossRedirectTarget(game, outcome);
  }

  function redirectNumberLevelRequirement(button, targetStage) {
    return gameOrchestrator.redirectNumberLevelRequirement(button, targetStage);
  }

  function openBackpackGame() {
    requestGame(games.backpack);
  }

  function openClockScannerGame() {
    requestGame(games.clock);
  }

  function openSeasonsElevatorGame() {
    requestGame(games.seasons);
  }

  function openDetail(index, focusTarget) {
    return practiceViews.openDetail(index, focusTarget);
  }

  function updateDetail() {
    return practiceViews.updateDetail();
  }

  function updatePracticeNavigation() {
    return practiceViews.updatePracticeNavigation();
  }

  function updateContext(item) {
    return practiceViews.updateContext(item);
  }

  function moveDetail(direction) {
    return practiceViews.moveDetail(direction);
  }

  function showNumberLevelTwoIntroTransition() {
    return practiceViews.showNumberLevelTwoIntroTransition();
  }

  function showNumberLevelTwoCompletionTransition() {
    return practiceViews.showNumberLevelTwoCompletionTransition();
  }

  function updateNumberKeypad() {
    return practiceViews.updateNumberKeypad();
  }

  function renderNumberKeypadHistory() {
    return practiceViews.renderNumberKeypadHistory();
  }

  function addNumberKeypadHistory(value) {
    return practiceViews.addNumberKeypadHistory(value);
  }

  function openNumberKeypad() {
    return practiceViews.openNumberKeypad();
  }

  function appendNumberKeypadDigit(digit) {
    return practiceViews.appendNumberKeypadDigit(digit);
  }

  function deleteNumberKeypadDigit() {
    return practiceViews.deleteNumberKeypadDigit();
  }

  function setNumberKeypadPlaybackEnabled(enabled) {
    return practiceViews.setNumberKeypadPlaybackEnabled(enabled);
  }

  function playNumberInKeypad(value) {
    return practiceViews.playNumberInKeypad(value);
  }

  function playNumberDigit(digit) {
    return practiceViews.playNumberDigit(digit);
  }

  function listenToNumberKeypad() {
    return practiceViews.listenToNumberKeypad();
  }

  function listenToHistoryNumber(value) {
    return practiceViews.listenToHistoryNumber(value);
  }

  function closeDetail(resumeDashboardMusic = true) {
    return practiceViews.closeDetail(resumeDashboardMusic);
  }

  function showGameOutcome(event) {
    return gameOrchestrator.showGameOutcome(event);
  }

  function closeGameOutcome() {
    return gameOrchestrator.closeGameOutcome();
  }

  function updateMinutesCounter() {
    const availableMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    minutesCounterValue.textContent = `${availableMinutes} min`;
    minutesBalance.textContent = `${availableMinutes} min`;
  }

  function updateMistakesCounter(event) {
    return gameOrchestrator.updateMistakesCounter(event);
  }

  function isInstalled() {
    return sessionPwa.isInstalled();
  }

  function isShortcutSaved() {
    return sessionPwa.isShortcutSaved();
  }

  function updateInstallButton() {
    return sessionPwa.updateInstallButton();
  }

  function showPwaUpdateAvailable(worker) {
    return sessionPwa.showPwaUpdateAvailable(worker);
  }

  function activatePwaUpdate() {
    return sessionPwa.activatePwaUpdate();
  }

  async function requestScreenWakeLock() {
    return sessionPwa.requestScreenWakeLock();
  }

  async function releaseScreenWakeLock() {
    return sessionPwa.releaseScreenWakeLock();
  }

  function showInstallGuide() {
    return sessionPwa.showInstallGuide();
  }

  function showShortcutReadyMessage() {
    return sessionPwa.showShortcutReadyMessage();
  }

  async function triggerInstall() {
    return sessionPwa.triggerInstall();
  }

  function closeInstallGuide() {
    return sessionPwa.closeInstallGuide();
  }

  function openMinutes() {
    if (minutesRedemptionPending) {
      return;
    }
    cancelTopicCompletionSequence();
    minutesReturnFocus = document.activeElement;
    const availableMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    minutesBalance.textContent = `${availableMinutes} min`;
    const helpText = availableMinutes
      ? "Son los minutos negociables para acordar con Papá o Mamá un tiempo limitado de diversión."
      : "Completa un juego para ganar minutos de diversión libre.";
    setLocalizedText(minutesHelp, helpText);
    minutesStatus.textContent = "";
    redeemForm.hidden = true;
    parentRedeemTrigger.hidden = availableMinutes === 0;
    redeemButton.disabled = availableMinutes === 0;
    closeMinutesButton.disabled = false;
    minutesRedemptionAnimation.hidden = true;
    minutesRedemptionSummary.hidden = true;
    document.querySelector(".minutes-card").classList.remove("is-redeemed", "is-redeeming");
    minutesOverlay.hidden = false;
    if (availableMinutes) {
      parentRedeemTrigger.focus();
    } else {
      closeMinutesButton.focus();
    }
  }

  function closeMinutes() {
    if (minutesRedemptionPending) {
      return;
    }
    minutesOverlay.hidden = true;
    if (minutesReturnFocus && document.contains(minutesReturnFocus)) {
      minutesReturnFocus.focus();
    }
  }

  redeemForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const earnedMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    if (!earnedMinutes) {
      setLocalizedText(minutesStatus, "No hay minutos para canjear.");
      return;
    }
    if (!window.EnglishTimeRewards.resetAvailableMinutes()) {
      setLocalizedText(minutesStatus, "No se pudo descontar el saldo. Inténtalo otra vez.");
      return;
    }
    window.EnglishTimeRewards.resetGameProgress();
    resetNumberPracticeLevels();
    updateGameProgression();
    updateMinutesCounter();
    minutesRedemptionPending = true;
    closeMinutesButton.disabled = true;
    redeemButton.disabled = true;
    redeemForm.hidden = true;
    parentRedeemTrigger.hidden = true;
    const minutesCard = document.querySelector(".minutes-card");
    minutesCard.classList.remove("is-redeemed");
    minutesCard.classList.add("is-redeeming");
    minutesRedemptionAnimation.hidden = false;
    minutesRedemptionCost.textContent = "−0";
    minutesRedemptionRemaining.textContent = `${earnedMinutes} min`;
    minutesRedemptionCountdown.textContent = "3";
    minutesBalance.textContent = `${earnedMinutes} min`;
    setLocalizedText(minutesHelp, "Restando {minutes} min…", {
      minutes: earnedMinutes
    });
    minutesStatus.textContent = "";
    const startedAt = window.performance.now();
    const animateRedemption = (timestamp) => {
      if (!minutesRedemptionPending) {
        return;
      }
      const progress = Math.min((timestamp - startedAt) / parentRedemptionDurationMs, 1);
      const countdown = progress < 0.34
        ? 3
        : progress < 0.67
          ? 2
          : progress < 1
            ? 1
            : 0;
      const remaining = progress === 1
        ? 0
        : Math.max(0, Math.ceil(earnedMinutes * (1 - progress)));
      const redeemed = earnedMinutes - remaining;
      minutesBalance.textContent = `${remaining} min`;
      minutesRedemptionCost.textContent = `−${redeemed}`;
      minutesRedemptionRemaining.textContent = `${remaining} min`;
      minutesRedemptionCountdown.textContent = String(countdown);
      if (progress < 1) {
        minutesRedemptionFrame = window.requestAnimationFrame(animateRedemption);
        return;
      }
      minutesRedemptionFrame = 0;
      minutesRedemptionPending = false;
      closeMinutesButton.disabled = false;
      minutesCard.classList.remove("is-redeeming");
      minutesCard.classList.add("is-redeemed");
      setLocalizedText(minutesRedeemedPoints, "Puntos canjeados: {points}", {
        points: earnedMinutes
      });
      minutesRedemptionSummary.hidden = false;
      setLocalizedText(minutesHelp, "Canje completado.");
      closeMinutesButton.focus();
    };
    minutesRedemptionFrame = window.requestAnimationFrame(animateRedemption);
  });

  window.addEventListener("english-time:game-outcome", showGameOutcome);
  window.addEventListener("english-time:mistakes-changed", updateMistakesCounter);
  mistakesCounter.addEventListener("animationend", (event) => {
    if (event.target === mistakesCounter && event.animationName === "life-loss") {
      mistakesCounter.classList.remove("is-life-lost");
    }
  });
  window.addEventListener("english-time:practice-unlocked", (event) => {
    updateGameProgression();
    homePracticeStatus.hidden = true;
  });
  window.addEventListener("english-time:game-progress-changed", (event) => {
    if (event.detail && event.detail.reset) {
      resetNumberPracticeLevels();
    }
    updateGameProgression();
  });
  window.addEventListener("english-time:settings-changed", updateMinutesCounter);
  window.addEventListener("english-time:settings-changed", updateGameProgression);
  window.addEventListener("english-time:settings-changed", updateParentAccess);
  window.addEventListener("english-time:settings-changed", () => syncDashboardMusic());
  window.addEventListener("english-time:parent-settings-changed", () => {
    updateParentAccess();
    updateGameProgression();
  });
  window.addEventListener("english-time:storage-error", (event) => {
    const error = event.detail && event.detail.error;
    setLocalizedText(homePracticeStatus, "No se pudo guardar el progreso: {error}.", {
      error: error ? error.message : "error de almacenamiento"
    });
    homePracticeStatus.hidden = false;
  });
  window.addEventListener("storage", updateMinutesCounter);
  window.addEventListener("storage", updateGameProgression);
  window.addEventListener("storage", updateParentAccess);
  window.addEventListener("storage", () => syncDashboardMusic());
  languageCurrentButton.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = !languageOptions.hidden;
    languageOptions.hidden = isOpen;
    languageSelector.classList.toggle("is-open", !isOpen);
    languageCurrentButton.setAttribute("aria-expanded", String(!isOpen));
  });
  languageOptions.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => setInterfaceLanguage(button.dataset.language));
  });
  document.addEventListener("click", (event) => {
    if (!languageSelector.contains(event.target)) {
      closeLanguageMenu();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !languageOptions.hidden) {
      closeLanguageMenu();
      languageCurrentButton.focus();
    }
  });
  pwaUpdateButton.addEventListener("click", activatePwaUpdate);
  parentSettingsTrigger.addEventListener("click", openParentSettings);
  document.getElementById("close-parent-settings").addEventListener("click", closeParentSettings);
  parentSettingsForm.addEventListener("submit", saveParentSettings);
  previousTopicButton.addEventListener("click", () => moveSelectedTopic(-1));
  nextTopicButton.addEventListener("click", () => moveSelectedTopic(1));
  window.addEventListener("beforeinstallprompt", (event) => sessionPwa.captureInstallPrompt(event));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      requestScreenWakeLock();
      syncDashboardMusic();
    } else {
      cancelTopicCompletionSequence();
      window.EnglishTimeRewards.stopFeedback();
      pauseDashboardMusic();
      releaseScreenWakeLock();
    }
  });
  window.addEventListener("pagehide", () => {
    cancelTopicCompletionSequence();
    window.EnglishTimeRewards.stopFeedback();
    pauseDashboardMusic();
    releaseScreenWakeLock();
  });
  window.addEventListener("pageshow", requestScreenWakeLock);
  window.addEventListener("appinstalled", () => sessionPwa.handleAppInstalled());
  window.addEventListener("resize", updatePracticeConnections);
  homePage.addEventListener("scroll", updatePracticeConnections);
  document.getElementById("close-result-button").addEventListener("click", closeGameOutcome);
  document.getElementById("minutes-counter").addEventListener("click", openMinutes);
  installButton.addEventListener("click", triggerInstall);
  installAction.addEventListener("click", triggerInstall);
  fullscreenAction.addEventListener("click", () => sessionPwa.toggleFullscreen());
  document.getElementById("close-install").addEventListener("click", closeInstallGuide);
  closeMinutesButton.addEventListener("click", closeMinutes);
  parentRedeemTrigger.addEventListener("click", () => {
    parentRedeemTrigger.hidden = true;
    redeemForm.hidden = false;
    const availableMinutes = window.EnglishTimeRewards.readSettings().availableMinutes;
    setLocalizedText(
      minutesHelp,
      "Papá / Mamá: acuerden con el niño cuándo usará {minutes} min. Pulsa Sí para canjearlos y reiniciar las misiones.",
      { minutes: availableMinutes }
    );
    redeemButton.focus();
  });
  asteroidGameButton.addEventListener("click", startAsteroidGame);
  document.getElementById("asteroid-spend-minute").addEventListener(
    "click",
    gameOrchestrator.exchangeAsteroidMinutes
  );
  document.getElementById("asteroid-skip-boost").addEventListener("click", () => {
    returnToAsteroidFromChallenge();
  });
  document.getElementById("asteroid-end-run").addEventListener("click", () => {
    if (gameOrchestrator.isAsteroidMinutesExchangePending()) {
      return;
    }
    openHome();
  });
  document.getElementById("asteroid-challenge-close").addEventListener(
    "click",
    gameOrchestrator.closeAsteroidChallenge
  );
  document.getElementById("asteroid-retry").addEventListener(
    "click",
    gameOrchestrator.retryAsteroidGame
  );
  document.getElementById("asteroid-home").addEventListener("click", openHome);
  document.getElementById("close-asteroid-result").addEventListener("click", openHome);

  document.querySelectorAll(".topic-button[data-section]").forEach((button) => {
    button.addEventListener("click", () => openSection(button.dataset.section));
  });
  games.backpack.button.addEventListener("click", openBackpackGame);
  games.clock.button.addEventListener("click", openClockScannerGame);
  games.seasons.button.addEventListener("click", openSeasonsElevatorGame);
  games.daysDetective.button.addEventListener("click", () => requestGame(games.daysDetective));
  games.monthsDetective.button.addEventListener("click", () => requestGame(games.monthsDetective));
  games.soundMatch.button.addEventListener("click", () => requestGame(games.soundMatch));
  games.alphabetListen.button.addEventListener("click", () => requestGame(games.alphabetListen));
  games.alphabetLetterBlaster.button.addEventListener("click", () => requestGame(games.alphabetLetterBlaster));
  games.numbersPlace.button.addEventListener("click", () => requestGame(games.numbersPlace));
  games.numbersMatch.button.addEventListener("click", () => requestGame(games.numbersMatch));
  normalGameModeButton.addEventListener("click", () => startPendingGame("normal"));
  randomGameModeButton.addEventListener("click", () => startPendingGame("random"));
  hardGameModeButton.addEventListener("click", () => startPendingGame("hard"));
  document.getElementById("close-game-mode").addEventListener("click", closeGameMode);
  backButton.addEventListener("click", () => {
    if (gameOrchestrator.isAsteroidChallengeActive()) {
      returnToAsteroidFromChallenge();
      return;
    }
    openHome();
  });
  document.getElementById("close-detail").addEventListener("click", closeDetail);
  document.getElementById("repeat-button").addEventListener("click", () => {
    if (audio.retryPendingAudioGesture()) {
      return;
    }
    practiceViews.repeatCurrentPracticeItem();
  });
  numberKeypadGrid.querySelectorAll("[data-number-digit]").forEach((button) => {
    button.addEventListener("click", () => appendNumberKeypadDigit(button.dataset.numberDigit));
  });
  numberKeypadDelete.addEventListener("click", deleteNumberKeypadDigit);
  numberKeypadListen.addEventListener("click", listenToNumberKeypad);
  previousButton.addEventListener("click", () => moveDetail(-1));
  nextButton.addEventListener("click", () => moveDetail(1));

  const brandAdminTrigger = document.getElementById("brand-admin-trigger");
  let brandTapCount = 0;
  let brandTapLastTime = 0;
  let brandTapResetTimer = 0;

  function resetBrandTapSequence() {
    brandTapCount = 0;
    brandTapLastTime = 0;
    if (brandTapResetTimer) {
      window.clearTimeout(brandTapResetTimer);
      brandTapResetTimer = 0;
    }
  }

  if (brandAdminTrigger) {
    brandAdminTrigger.addEventListener("click", () => {
      const now = Date.now();
      brandTapCount = brandTapLastTime && now - brandTapLastTime <= 1400
        ? brandTapCount + 1
        : 1;
      brandTapLastTime = now;
      if (brandTapResetTimer) {
        window.clearTimeout(brandTapResetTimer);
      }
      brandTapResetTimer = window.setTimeout(resetBrandTapSequence, 1400);
      if (brandTapCount >= 3) {
        resetBrandTapSequence();
        window.location.assign("admin.html");
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const isTextEntry = target instanceof HTMLElement
      && (target.isContentEditable || target.matches("input, textarea, select"));
    if (event.key.toLowerCase() === "a"
      && !event.altKey
      && !event.ctrlKey
      && !event.metaKey
      && !isTextEntry
      && parentSettingsOverlay.hidden
      && gameModeOverlay.hidden
      && gameResult.hidden
      && minutesOverlay.hidden
      && installOverlay.hidden
      && asteroidChallengeOverlay.hidden
      && !homePage.hidden) {
      event.preventDefault();
      window.location.assign("admin.html");
      return;
    }

    if (!gameModeOverlay.hidden && event.key === "Escape") {
      closeGameMode();
      return;
    }
    if (!gameResult.hidden && event.key === "Escape") {
      closeGameOutcome();
      return;
    }
    if (!parentSettingsOverlay.hidden && event.key === "Escape") {
      closeParentSettings();
      return;
    }
    if (!minutesOverlay.hidden && event.key === "Escape") {
      closeMinutes();
      return;
    }
    if (!installOverlay.hidden && event.key === "Escape") {
      closeInstallGuide();
      return;
    }
    if (!asteroidChallengeOverlay.hidden) {
      if (gameOrchestrator.isAsteroidMinutesExchangePending()) {
        event.preventDefault();
        return;
      }
      if (event.key === "Escape") {
        document.getElementById("asteroid-challenge-close").click();
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const controls = [...asteroidChallengeOverlay.querySelectorAll("button:not([hidden]):not(:disabled)")];
        if (controls.length) {
          const currentIndex = controls.indexOf(document.activeElement);
          const direction = event.key === "ArrowRight" ? 1 : -1;
          const nextIndex = currentIndex < 0
            ? (direction > 0 ? 0 : controls.length - 1)
            : (currentIndex + direction + controls.length) % controls.length;
          controls[nextIndex].focus();
          event.preventDefault();
        }
        return;
      }
    }
    if (practiceViews.isNumberKeypadActive() && !detailOverlay.hidden) {
      if (event.key === "Escape") {
        closeDetail();
      } else if (event.key === "Backspace" || event.key === "Delete") {
        deleteNumberKeypadDigit();
      } else if (/^[0-9]$/.test(event.key)) {
        appendNumberKeypadDigit(event.key);
      } else if (event.key === "Enter") {
        listenToNumberKeypad();
      }
      if (event.key !== "Escape") {
        event.preventDefault();
      }
      return;
    }
    if (detailOverlay.hidden) {
      return;
    }
    if (event.key === "Escape") {
      closeDetail();
    } else if (event.key === "ArrowLeft") {
      moveDetail(-1);
    } else if (event.key === "ArrowRight") {
      moveDetail(1);
    }
  });

  practiceViews.initializeSelectedTopic("greetings");
  updateStaticTranslations();
  updateMinutesCounter();
  updateInstallButton();
  updateParentAccess();
  updateGameProgression();
  syncDashboardMusic();
  requestScreenWakeLock();
  scheduleDashboardIntroCollapse();
  sessionPwa.registerServiceWorker();
  window.EnglishTimeApp = Object.freeze({
    playWord,
    playNumber,
    playLetter,
    playSpeech,
    stopPlayback,
    createTimeArc,
    createGreetingCue,
    translate
  });
})();
