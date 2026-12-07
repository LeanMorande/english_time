// Estado de sesión, navegación y ciclo PWA de English Time.
(() => {
  const selectedTopicStorageKey = "english-time-selected-topic-v1";
  const numberLevelsStorageKey = "english-time-number-levels-v1";
  const shortcutStorageKey = "english-time-shortcut-ready-v1";

  function createProgressController({
    numberPracticeStages,
    findNumberItem,
    topicColumns,
    gameChains,
    rewards,
    getSectionTitle
  }) {
    function getEnabledTopicSections(settings = rewards.readParentSettings()) {
      return settings.enabledSections.filter((section) => (
        topicColumns.some((column) => column.dataset.topicColumn === section)
          && settings.enabledActivities.some((activity) => (
            activity === `practice:${section}`
              || gameChains.some((chain) => chain[0].practiceSection === section
                && chain.some((game) => game.id === activity))
          ))
      ));
    }

    function getNumberPracticeStageItems(stageIndex) {
      const stage = numberPracticeStages[stageIndex];
      if (!stage) {
        return [];
      }
      return stage.values
        .map((value) => findNumberItem(value))
        .filter(Boolean);
    }

    function getNumberPracticeItemIds() {
      return [...new Set(numberPracticeStages.flatMap((stage) => (
        stage.values
          .map((value) => findNumberItem(value))
          .filter(Boolean)
          .map((item) => item.id)
      )))];
    }

    function getNumberPracticeStageItemIds(stageIndex) {
      return getNumberPracticeStageItems(stageIndex).map((item) => item.id);
    }

    function loadNumberPracticeLevels() {
      try {
        const stored = JSON.parse(window.localStorage.getItem(numberLevelsStorageKey) || "{}");
        return {
          level1: stored.level1 === true,
          level2: stored.level2 === true
        };
      } catch (error) {
        console.error("No se pudo leer el progreso de niveles de Numbers.", error);
        return { level1: false, level2: false };
      }
    }

    function saveNumberPracticeLevels(levels) {
      try {
        window.localStorage.setItem(numberLevelsStorageKey, JSON.stringify({
          level1: levels.level1 === true,
          level2: levels.level2 === true
        }));
        return true;
      } catch (error) {
        console.error("No se pudo guardar el progreso de niveles de Numbers.", error);
        return false;
      }
    }

    function isNumberPracticeLevelCompleted(level) {
      const levels = loadNumberPracticeLevels();
      return level === 1 ? levels.level1 : level === 2 ? levels.level2 : false;
    }

    function completeNumberPracticeLevel(level) {
      const levels = loadNumberPracticeLevels();
      const alreadyCompleted = level === 1
        ? levels.level1
        : level === 2
          ? levels.level2
          : true;
      if (alreadyCompleted) {
        return false;
      }
      if (level === 1) {
        levels.level1 = true;
      } else if (level === 2) {
        levels.level2 = true;
      } else {
        return false;
      }
      return saveNumberPracticeLevels(levels);
    }

    function resetNumberPracticeLevels() {
      saveNumberPracticeLevels({ level1: false, level2: false });
    }

    function isNumberPracticeStageUnlocked(stageIndex) {
      if (stageIndex <= 0) {
        return true;
      }
      return isNumberPracticeLevelCompleted(1);
    }

    function isNumberPracticeStageCompleted(stageIndex) {
      if (stageIndex === 0) {
        return isNumberPracticeLevelCompleted(1);
      }
      if (stageIndex === 1) {
        return isNumberPracticeLevelCompleted(2);
      }
      return false;
    }

    function loadSelectedTopic(validTopics, fallbackTopic) {
      try {
        const storedTopic = window.localStorage.getItem(selectedTopicStorageKey);
        return Object.prototype.hasOwnProperty.call(validTopics, storedTopic)
          ? storedTopic
          : fallbackTopic;
      } catch (error) {
        console.error("No se pudo leer el tema seleccionado.", error);
        return fallbackTopic;
      }
    }

    function saveSelectedTopic(section) {
      try {
        window.localStorage.setItem(selectedTopicStorageKey, section);
        return true;
      } catch (error) {
        console.error("No se pudo guardar el tema seleccionado.", error);
        return false;
      }
    }

    function isGameCompleted(game) {
      return rewards.isGameCompleted(game.id);
    }

    function getGameChain(game) {
      return gameChains.find((items) => items.includes(game)) || null;
    }

    function getGameBlockInfo(game) {
      if (!rewards.isParentActivityEnabled(game.id)
        || !rewards.isParentSectionEnabled(game.practiceSection)) {
        return {
          available: false,
          reason: "parent",
          prerequisite: null,
          needsPractice: false,
          pendingSteps: [game.button]
        };
      }
      if (isGameCompleted(game)) {
        return {
          available: true,
          reason: "completed",
          prerequisite: null,
          needsPractice: false,
          pendingSteps: []
        };
      }

      const chain = getGameChain(game);
      if (!chain) {
        return {
          available: false,
          reason: "missing-chain",
          prerequisite: game,
          needsPractice: false,
          pendingSteps: [game.button]
        };
      }

      const requestedIndex = chain.indexOf(game);
      const previousIncomplete = chain
        .slice(0, requestedIndex)
        .find((item) => !isGameCompleted(item));
      if (previousIncomplete) {
        const needsPractice = rewards.hasGamePracticeRequirement(previousIncomplete.id);
        const pendingSteps = chain
          .slice(0, requestedIndex)
          .filter((item) => !isGameCompleted(item))
          .flatMap((item) => [
            rewards.hasGamePracticeRequirement(item.id)
              ? document.querySelector(`.topic-button[data-section="${item.practiceSection}"]`)
              : null,
            item.button
          ])
          .filter(Boolean);
        return {
          available: false,
          reason: "previous-game",
          prerequisite: previousIncomplete,
          needsPractice,
          pendingSteps: [...new Set(pendingSteps)]
        };
      }

      if (game.practiceSection === "numbers") {
        const numberIndex = chain.indexOf(game);
        if (numberIndex === 0 && !isNumberPracticeLevelCompleted(1)) {
          return {
            available: false,
            reason: "numbers-level-1",
            prerequisite: game,
            needsPractice: true,
            pendingSteps: [
              document.querySelector('.topic-button[data-section="numbers"]'),
              game.button
            ].filter(Boolean)
          };
        }
        if (numberIndex > 0) {
          const previousNumberGame = chain[numberIndex - 1];
          const level1Complete = isNumberPracticeLevelCompleted(1);
          const easyBaseCompleted = rewards.isGameCompletedInMode(
            previousNumberGame.id,
            "normal"
          );
          if (!level1Complete || !easyBaseCompleted) {
            return {
              available: false,
              reason: "numbers-level-1",
              prerequisite: level1Complete ? previousNumberGame : game,
              needsPractice: !level1Complete,
              pendingSteps: [
                document.querySelector('.topic-button[data-section="numbers"]'),
                level1Complete ? previousNumberGame.button : game.button
              ].filter(Boolean)
            };
          }
        }
      }

      if (rewards.hasGamePracticeRequirement(game.id)) {
        return {
          available: false,
          reason: "practice",
          prerequisite: game,
          needsPractice: true,
          pendingSteps: [
            document.querySelector(`.topic-button[data-section="${game.practiceSection}"]`),
            game.button
          ].filter(Boolean)
        };
      }

      return {
        available: true,
        reason: "ready",
        prerequisite: null,
        needsPractice: false,
        pendingSteps: []
      };
    }

    function isGameAvailable(game) {
      return getGameBlockInfo(game).available;
    }

    function getNextUnlockableGame(game) {
      const chain = getGameChain(game);
      if (!chain) {
        return null;
      }
      return chain.find((item) => !isGameCompleted(item) && isGameAvailable(item)) || null;
    }

    function getTopicProgress() {
      const parentSettings = rewards.readParentSettings();
      const requiredGameIds = new Set(rewards.readSettings().asteroid.requiredGames);
      const enabledTopics = topicColumns
        .filter((column) => parentSettings.enabledSections.includes(column.dataset.topicColumn))
        .map((column) => {
          const section = column.dataset.topicColumn;
          const chain = (gameChains.find((items) => items[0].practiceSection === section) || [])
            .filter((game) => requiredGameIds.has(game.id));
          return {
            section,
            title: getSectionTitle(section),
            games: chain,
            completed: chain.length > 0 && chain.every(isGameCompleted)
          };
        })
        .filter((topic) => topic.games.length > 0);
      const completedTopics = enabledTopics.filter((topic) => topic.completed);
      const incompleteTopics = enabledTopics.filter((topic) => !topic.completed);
      return {
        completedTopics,
        configuredTopicCount: topicColumns.length,
        enabledTopicCount: enabledTopics.length,
        enabledTopics,
        incompleteTopics
      };
    }

    return Object.freeze({
      completeNumberPracticeLevel,
      getEnabledTopicSections,
      getGameBlockInfo,
      getGameChain,
      getNextUnlockableGame,
      getNumberPracticeItemIds,
      getNumberPracticeStageItemIds,
      getNumberPracticeStageItems,
      getTopicProgress,
      isGameAvailable,
      isGameCompleted,
      isNumberPracticeLevelCompleted,
      isNumberPracticeStageCompleted,
      isNumberPracticeStageUnlocked,
      loadNumberPracticeLevels,
      loadSelectedTopic,
      resetNumberPracticeLevels,
      saveNumberPracticeLevels,
      saveSelectedTopic
    });
  }

  function createNavigationController({
    state,
    progress,
    gameHost,
    rewards,
    elements,
    hooks,
    getGamePages,
    getItems,
    getSectionTitle
  }) {
    function clearNumberStageTransition() {
      if (state.numberStageTransitionTimer) {
        window.clearTimeout(state.numberStageTransitionTimer);
        state.numberStageTransitionTimer = null;
      }
    }

    function setNumberPracticeStage(stageIndex) {
      if (!progress.isNumberPracticeStageUnlocked(stageIndex)) {
        return;
      }
      clearNumberStageTransition();
      state.numberPracticeStageIndex = stageIndex;
      elements.sectionPage.classList.add("is-numbers-section");
      state.guidedPracticeIndex = 0;
      state.guidedPracticeActive = !progress.isNumberPracticeStageCompleted(stageIndex);
      state.practiceAudioReady = false;
      state.currentIndex = 0;
      state.currentItems = progress.getNumberPracticeStageItems(stageIndex);
      hooks.renderSectionGuide("numbers");
      hooks.renderWords("numbers");
      hooks.updateGuidedPractice();
      hooks.updatePracticeStatus("numbers");
      if (stageIndex === 1 && !state.numberLevelTwoIntroShown) {
        state.numberLevelTwoIntroShown = true;
        hooks.showNumberLevelTwoIntroTransition();
      }
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(() => {
          const firstCard = elements.wordList.querySelector('.word-card[data-index="0"]');
          if (firstCard) {
            firstCard.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
            firstCard.focus({ preventScroll: true });
          }
        });
      }
    }

    function openSection(section, preferredNumberStageIndex = null) {
      hooks.cancelTopicCompletionSequence();
      hooks.leaveAsteroidCleanView();
      clearNumberStageTransition();
      state.numberKeypadActive = false;
      if (!rewards.isParentSectionEnabled(section)
        || !rewards.isParentActivityEnabled(`practice:${section}`)) {
        hooks.notifyBlocked([document.querySelector(`.topic-button[data-section="${section}"]`)]);
        hooks.setLocalizedText(elements.homePracticeStatus, "Mantén al menos un tema activo.");
        elements.homePracticeStatus.hidden = false;
        return;
      }
      hooks.stopPlayback();
      gameHost.stopAll("practice");
      elements.homePracticeStatus.hidden = true;
      elements.mistakesCounter.hidden = true;
      state.practiceAudioReady = false;
      state.currentSection = section;
      elements.sectionPage.classList.toggle("is-numbers-section", section === "numbers");
      state.selectedTopic = section;
      state.guidedPracticeIndex = 0;
      state.numberPracticeStageIndex = section === "numbers"
        && preferredNumberStageIndex === 1
        && progress.isNumberPracticeStageUnlocked(1)
        ? 1
        : 0;
      state.guidedPracticeActive = section === "numbers"
        ? !progress.isNumberPracticeStageCompleted(state.numberPracticeStageIndex)
        : !rewards.isPracticeCompleted(section);
      state.numberLevelTwoIntroShown = state.numberPracticeStageIndex !== 1;
      state.currentItems = section === "numbers"
        ? progress.getNumberPracticeStageItems(state.numberPracticeStageIndex)
        : getItems(section);
      elements.sectionTitle.textContent = getSectionTitle(section);
      hooks.updatePracticeStatus(section);
      hooks.renderSectionGuide(section);
      hooks.renderWords(section);
      hooks.updateGuidedPractice();
      hooks.pauseAsteroidFuelAnimation();
      if (section === "numbers" && state.numberPracticeStageIndex === 1) {
        state.numberLevelTwoIntroShown = true;
        hooks.showNumberLevelTwoIntroTransition();
      }
      elements.homePage.hidden = true;
      elements.parentSettingsTrigger.hidden = true;
      elements.backpackGamePage.hidden = true;
      elements.clockScannerPage.hidden = true;
      elements.seasonsElevatorPage.hidden = true;
      elements.detectivePage.hidden = true;
      elements.alphabetGamePage.hidden = true;
      elements.sectionPage.hidden = false;
      hooks.syncDashboardMusic();
      elements.backButton.hidden = false;
      elements.backButton.disabled = false;
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(() => {
          const firstCard = elements.wordList.querySelector(
            `.word-card[data-index="${state.guidedPracticeIndex}"]`
          );
          if (firstCard) {
            firstCard.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
            firstCard.focus({ preventScroll: true });
          }
        });
      }
      elements.backButton.focus();
    }

    function openHome(options = {}) {
      const preserveTopicCompletionSequence = options
        && options.preserveTopicCompletionSequence === true;
      clearNumberStageTransition();
      hooks.clearNumberDifficultyRedirect();
      hooks.clearNumberKeypadTimers();
      state.numberKeypadActive = false;
      if (!preserveTopicCompletionSequence) {
        hooks.cancelTopicCompletionSequence();
      }
      hooks.leaveAsteroidCleanView();
      hooks.setAsteroidChallengeView(false);
      hooks.destroyActiveAsteroid();
      hooks.stopPlayback();
      gameHost.stopAll("home");
      elements.gameModeOverlay.hidden = true;
      hooks.resetPendingGame();
      elements.detailOverlay.hidden = true;
      elements.sectionPage.hidden = true;
      elements.practiceStatus.hidden = true;
      elements.mistakesCounter.hidden = true;
      elements.backpackGamePage.hidden = true;
      elements.clockScannerPage.hidden = true;
      elements.seasonsElevatorPage.hidden = true;
      elements.detectivePage.hidden = true;
      elements.alphabetGamePage.hidden = true;
      elements.asteroidGamePage.hidden = true;
      elements.asteroidChallengeOverlay.hidden = true;
      elements.asteroidResult.hidden = true;
      elements.homePage.hidden = false;
      hooks.scheduleDashboardIntroCollapse();
      elements.backButton.hidden = true;
      elements.backButton.disabled = false;
      state.currentSection = "";
      state.currentItems = [];
      state.guidedPracticeActive = false;
      elements.sectionGuide.replaceChildren();
      hooks.updateGameProgression();
      if (hooks.isTopicCompletionSequenceActive() && preserveTopicCompletionSequence) {
        hooks.pauseDashboardMusic();
      } else {
        hooks.syncDashboardMusic(true);
      }
      const activePracticeButton = document.querySelector(
        `.topic-button[data-section="${state.selectedTopic}"]`
      );
      (activePracticeButton && !activePracticeButton.disabled
        ? activePracticeButton
        : elements.parentSettingsTrigger).focus();
    }

    function startGame(game, mode) {
      hooks.cancelTopicCompletionSequence();
      hooks.setAsteroidChallengeView(hooks.isAsteroidChallengeActive());
      elements.gameModeOverlay.hidden = true;
      elements.asteroidChallengeOverlay.hidden = true;
      hooks.resetPendingGame();
      hooks.stopPlayback();
      state.currentSection = "";
      state.currentItems = [];
      elements.sectionPage.hidden = true;
      hooks.pauseAsteroidFuelAnimation();
      elements.homePage.hidden = true;
      elements.parentSettingsTrigger.hidden = true;
      hooks.fadeOutDashboardMusic();
      getGamePages().forEach((page) => { page.hidden = true; });
      elements.asteroidGamePage.hidden = true;
      game.page.hidden = false;
      elements.backButton.hidden = false;
      elements.mistakesCounter.hidden = false;
      gameHost.start({
        gameId: game.id,
        root: game.page,
        topic: game.practiceSection,
        dataset: getItems(game.practiceSection),
        mode,
        variant: game.variant,
        services: {
          app: window.EnglishTimeApp,
          rewards
        }
      });
      game.focusTarget.focus();
    }

    return Object.freeze({
      openHome,
      openSection,
      setNumberPracticeStage,
      startGame
    });
  }

  function createPwaController({
    version,
    elements,
    translate,
    setLocalizedText,
    cancelTopicCompletionSequence,
    isNativeFullscreenRestrictedDevice
  }) {
    let updateWaitingWorker = null;
    let registration = null;
    let deferredInstallPrompt = null;
    let shortcutReady = false;
    let screenWakeLock = null;
    let screenWakeLockDenied = false;
    let screenWakeLockRequestPending = false;
    let screenWakeLockRequestId = 0;

    function isInstalled() {
      return navigator.standalone === true
        || window.matchMedia("(display-mode: standalone)").matches;
    }

    function isShortcutSaved() {
      try {
        return window.localStorage.getItem(shortcutStorageKey) === "true";
      } catch (error) {
        console.warn("No se pudo comprobar el acceso directo guardado.", error);
        return false;
      }
    }

    function updateInstallButton() {
      const installed = shortcutReady || isInstalled() || isShortcutSaved();
      elements.installButton.hidden = installed;
      elements.installButton.disabled = installed;
      if (!installed) {
        setLocalizedText(elements.installButton, "＋ Guardar acceso directo");
      }
    }

    function updateTranslations() {
      const label = elements.updateButton && elements.updateButton.querySelector("span:last-child");
      if (!label) {
        return;
      }
      label.textContent = elements.updateButton.disabled
        ? translate("Actualizando…")
        : translate("Actualizar");
    }

    function showPwaUpdateAvailable(worker) {
      updateWaitingWorker = worker || null;
      if (!elements.updateButton) {
        return;
      }
      elements.updateButton.hidden = false;
      elements.updateButton.disabled = false;
      elements.updateButton.querySelector("span:last-child").textContent = translate("Actualizar");
    }

    function activatePwaUpdate() {
      const waiting = updateWaitingWorker || (registration && registration.waiting);
      if (!waiting) {
        if (registration) {
          registration.update().catch((error) => {
            console.warn("No se pudo comprobar una actualización.", error);
          });
        }
        return;
      }
      elements.updateButton.disabled = true;
      elements.updateButton.querySelector("span:last-child").textContent = translate("Actualizando…");
      waiting.postMessage({ type: "SKIP_WAITING" });
    }

    async function requestScreenWakeLock() {
      if (!navigator.wakeLock
        || document.visibilityState !== "visible"
        || screenWakeLock
        || screenWakeLockDenied
        || screenWakeLockRequestPending) {
        return;
      }

      const requestId = ++screenWakeLockRequestId;
      screenWakeLockRequestPending = true;
      try {
        const wakeLock = await navigator.wakeLock.request("screen");
        if (requestId !== screenWakeLockRequestId || document.visibilityState !== "visible") {
          if (requestId === screenWakeLockRequestId) {
            screenWakeLockRequestPending = false;
          }
          await wakeLock.release();
          return;
        }
        screenWakeLockRequestPending = false;
        screenWakeLock = wakeLock;
        wakeLock.addEventListener("release", () => {
          if (screenWakeLock !== wakeLock) {
            return;
          }
          screenWakeLock = null;
          if (document.visibilityState === "visible") {
            requestScreenWakeLock();
          }
        });
      } catch (error) {
        if (requestId === screenWakeLockRequestId) {
          screenWakeLockRequestPending = false;
          screenWakeLockDenied = true;
          console.warn("No se pudo mantener activa la pantalla con Wake Lock.", error);
        }
      }
    }

    async function releaseScreenWakeLock() {
      screenWakeLockRequestId += 1;
      if (document.visibilityState !== "visible") {
        screenWakeLockDenied = false;
      }
      screenWakeLockRequestPending = false;
      const wakeLock = screenWakeLock;
      screenWakeLock = null;
      if (!wakeLock || wakeLock.released) {
        return;
      }
      try {
        await wakeLock.release();
      } catch (error) {
        console.warn("No se pudo liberar Wake Lock.", error);
      }
    }

    function showInstallGuide() {
      cancelTopicCompletionSequence();
      if (isInstalled() || isShortcutSaved()) {
        elements.installOverlay.hidden = true;
        updateInstallButton();
        return;
      }
      const helpText = isInstalled()
        ? "Ya puedes salir del navegador. Se recomienda abrir English Time desde el acceso directo creado en la pantalla de inicio."
        : "En Cloudflare Pages, abre el menú del navegador y elige «Añadir a pantalla de inicio» o «Instalar aplicación».";
      setLocalizedText(elements.installHelp, helpText);
      elements.installAction.hidden = !deferredInstallPrompt;
      elements.installOverlay.hidden = false;
      document.getElementById("close-install").focus();
    }

    function showShortcutReadyMessage() {
      shortcutReady = true;
      try {
        window.localStorage.setItem(shortcutStorageKey, "true");
      } catch (error) {
        console.warn("No se pudo guardar el estado del acceso directo.", error);
      }
      updateInstallButton();
      elements.installOverlay.hidden = true;
    }

    async function triggerInstall() {
      if (!deferredInstallPrompt) {
        showInstallGuide();
        return;
      }
      const promptEvent = deferredInstallPrompt;
      deferredInstallPrompt = null;
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice.outcome === "accepted") {
          showShortcutReadyMessage();
        } else {
          showInstallGuide();
        }
      } catch (error) {
        console.error("No se pudo iniciar la instalación de English Time.", error);
        setLocalizedText(
          elements.installHelp,
          "No se pudo iniciar la instalación. Usa el menú del navegador para añadir English Time a la pantalla de inicio."
        );
        elements.installOverlay.hidden = false;
      }
    }

    function closeInstallGuide() {
      elements.installOverlay.hidden = true;
      (elements.installButton.hidden
        ? document.querySelector(".topic-button")
        : elements.installButton).focus();
    }

    function captureInstallPrompt(event) {
      event.preventDefault();
      deferredInstallPrompt = event;
      elements.installAction.hidden = false;
    }

    function handleAppInstalled() {
      deferredInstallPrompt = null;
      showShortcutReadyMessage();
    }

    async function toggleFullscreen() {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (isNativeFullscreenRestrictedDevice()) {
        setLocalizedText(
          elements.installHelp,
          "En móviles y pantallas táctiles estrechas, English Time usa el modo limpio dentro del navegador."
        );
        return;
      }
      if (!document.documentElement.requestFullscreen) {
        setLocalizedText(
          elements.installHelp,
          "Este navegador no permite activar pantalla completa. Usa la opción de instalación del menú."
        );
        return;
      }
      try {
        await document.documentElement.requestFullscreen();
        elements.installOverlay.hidden = true;
      } catch (error) {
        console.error("No se pudo activar la pantalla completa.", error);
        setLocalizedText(
          elements.installHelp,
          "No se pudo activar la pantalla completa. Usa el menú del navegador para añadir la app."
        );
      }
    }

    function registerServiceWorker() {
      if (!("serviceWorker" in navigator) || window.location.protocol === "file:") {
        return;
      }
      const reloadKey = `english-time-pwa-reloaded-${version}`;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        try {
          if (!window.sessionStorage.getItem(reloadKey)) {
            window.sessionStorage.setItem(reloadKey, "1");
            window.location.reload();
          }
        } catch (error) {
          console.warn("No se pudo recargar la PWA después de una actualización.", error);
        }
      });
      const register = () => {
        navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
          .then((nextRegistration) => {
            registration = nextRegistration;
            if (nextRegistration.waiting && navigator.serviceWorker.controller) {
              showPwaUpdateAvailable(nextRegistration.waiting);
            }
            nextRegistration.addEventListener("updatefound", () => {
              const installingWorker = nextRegistration.installing;
              if (!installingWorker) {
                return;
              }
              installingWorker.addEventListener("statechange", () => {
                if (installingWorker.state === "installed"
                  && navigator.serviceWorker.controller) {
                  showPwaUpdateAvailable(nextRegistration.waiting || installingWorker);
                }
              });
            });
            return nextRegistration.update();
          })
          .catch((error) => {
            console.error("No se pudo registrar el Service Worker.", error);
          });
      };
      if (document.readyState === "complete") {
        register();
      } else {
        window.addEventListener("load", register, { once: true });
      }
    }

    return Object.freeze({
      activatePwaUpdate,
      captureInstallPrompt,
      closeInstallGuide,
      handleAppInstalled,
      isInstalled,
      isShortcutSaved,
      registerServiceWorker,
      releaseScreenWakeLock,
      requestScreenWakeLock,
      showInstallGuide,
      showPwaUpdateAvailable,
      showShortcutReadyMessage,
      toggleFullscreen,
      triggerInstall,
      updateInstallButton,
      updateTranslations
    });
  }

  window.EnglishTimeSessionNav = Object.freeze({
    createNavigationController,
    createProgressController,
    createPwaController
  });
})();
