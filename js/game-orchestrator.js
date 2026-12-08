// Orquestación compartida de minijuegos, resultados y retos de Asteroid.
(() => {
  const gameDifficultyModes = Object.freeze(["normal", "random", "hard"]);
  const asteroidChallenges = new Map([
    ["life", { title: "¡Otra vida!", message: "Reto o 5 min → +1 vida." }],
    ["time", { title: "¡Tiempo fuera!", message: "Reto o 5 min → +1 min." }],
    ["boost", { title: "¡Reto de potenciador!", message: "Supera un minijuego para activar el potenciador." }]
  ]);
  let activeController = null;

  function publishOutcome(detail) {
    window.dispatchEvent(new CustomEvent("english-time:game-outcome", { detail }));
    return detail;
  }

  function createController({
    audio,
    gameHost,
    rewards,
    translate,
    setLocalizedText,
    games,
    gamesById,
    gameChains,
    asteroidRequiredGames,
    elements,
    hooks,
    durations
  }) {
    const asteroidCartridge = gameHost.registry.get("asteroid");
    let pendingGame = null;
    let asteroidGameApi = null;
    let activeAsteroidChallenge = null;
    let asteroidMinutesExchangePending = false;
    let previousMistakesRemaining = null;
    let numberDifficultyRedirectTimer = null;

    function gameDisplayTitle(game) {
      return translate(game.title);
    }

    function getGamePages() {
      return new Set(Object.values(games).map((game) => game.page));
    }

    function hideCartridgePages() {
      getGamePages().forEach((page) => {
        page.hidden = true;
      });
    }

    function resetPendingGame() {
      pendingGame = null;
    }

    function clearNumberDifficultyRedirect() {
      if (numberDifficultyRedirectTimer) {
        window.clearTimeout(numberDifficultyRedirectTimer);
        numberDifficultyRedirectTimer = null;
      }
    }

    function destroyActiveAsteroid() {
      if (asteroidCartridge
        && asteroidCartridge.ready
        && (activeAsteroidChallenge || !elements.asteroidGamePage.hidden)) {
        activeAsteroidChallenge = null;
        elements.asteroidChallengeOverlay.hidden = true;
        asteroidCartridge.destroy();
        asteroidGameApi = null;
      }
    }

    function requestGame(game) {
      hooks.cancelTopicCompletionSequence();
      const blockInfo = hooks.getGameBlockInfo(game);
      if (!blockInfo.available) {
        hooks.notifyBlocked(
          blockInfo.pendingSteps.length ? blockInfo.pendingSteps : [game.button],
          { nextGame: hooks.getNextUnlockableGame(game) }
        );
        if (blockInfo.reason === "parent") {
          setLocalizedText(elements.homePracticeStatus, "Mantén al menos un tema activo.");
          elements.homePracticeStatus.hidden = false;
          return;
        }
        setLocalizedText(
          elements.homePracticeStatus,
          blockInfo.needsPractice
            ? "Complete Practice: {practiceTitle} to unlock {title}."
            : "Complete the previous game in this path to unlock {title}.",
          {
            practiceTitle: blockInfo.prerequisite
              ? blockInfo.prerequisite.practiceTitle
              : game.practiceTitle,
            title: game.title
          }
        );
        elements.homePracticeStatus.hidden = false;
        return;
      }
      elements.homePracticeStatus.hidden = true;
      pendingGame = game;
      showGameMode(game);
    }

    function showGameMode(game) {
      elements.gameModeTitle.textContent = game.title;
      elements.gameModeGuide.replaceChildren();
      elements.gameModeGuide.hidden = !game.guide;
      if (game.guide) {
        const demo = document.createElement("div");
        demo.className = "game-mode-guide-demo";
        game.guide.icons.forEach((icon, index) => {
          const step = document.createElement("span");
          step.className = `game-mode-guide-step${icon === "→" ? " is-arrow" : ""}`;
          step.style.setProperty("--guide-index", index);
          step.textContent = icon;
          demo.append(step);
        });
        const help = document.createElement("p");
        help.className = "game-mode-guide-help";
        help.textContent = translate(game.guide.help);
        elements.gameModeGuide.append(demo, help);
      }
      const easyMinutes = rewards.getRewardMinutes(game.id, "normal");
      const normalMinutes = rewards.getRewardMinutes(game.id, "random");
      const hardMinutes = rewards.getRewardMinutes(game.id, "hard");
      elements.easyModeRewardValue.textContent = `+${easyMinutes} min`;
      elements.normalModeRewardValue.textContent = `+${normalMinutes} min`;
      elements.hardModeRewardValue.textContent = `+${hardMinutes} min`;
      if (game.practiceSection === "numbers") {
        elements.easyModeDetail.textContent = translate("1–20");
        elements.normalModeDetail.textContent = translate("Decenas y centenas");
      } else {
        elements.easyModeDetail.textContent = translate("Con pistas");
        elements.normalModeDetail.textContent = translate("Orden variado");
      }
      const hideReferenceNumbers = game.id === games.daysDetective.id
        || game.id === games.monthsDetective.id
        || game.practiceSection === "numbers";
      elements.hardGameModeButton.hidden = game.challengeMode !== "hard";
      elements.hardModeDetail.textContent = game.practiceSection === "numbers"
        ? translate("Hasta 1000")
        : translate(hideReferenceNumbers ? "Números ocultos" : "Sin pista");
      const numberLevelTwoLocked = game.practiceSection === "numbers"
        && !hooks.isNumberPracticeLevelCompleted(2);
      const numberSecondGameLocked = numberLevelTwoLocked
        && game.id === games.numbersMatch.id;
      elements.randomGameModeButton.classList.toggle(
        "is-number-level-lock",
        numberLevelTwoLocked
      );
      elements.hardGameModeButton.classList.toggle(
        "is-number-level-lock",
        numberLevelTwoLocked
      );
      elements.normalGameModeButton.classList.toggle(
        "is-number-level-lock",
        numberSecondGameLocked
      );
      elements.gameModeOverlay.hidden = false;
      elements.normalGameModeButton.focus();
    }

    function startGame(game, mode) {
      return hooks.startCartridge(game, mode);
    }

    function closeGameMode() {
      clearNumberDifficultyRedirect();
      elements.gameModeOverlay
        .querySelector(".game-mode-card")
        .classList.remove("is-number-prerequisite-redirect");
      const redirectStatus = document.getElementById("number-level-redirect-status");
      if (redirectStatus) {
        redirectStatus.hidden = true;
      }
      elements.randomGameModeButton.classList.remove("is-missing-prerequisite");
      elements.hardGameModeButton.classList.remove("is-missing-prerequisite");
      elements.gameModeOverlay.hidden = true;
      if (pendingGame) {
        (pendingGame.button || games.clock.button).focus();
      }
      pendingGame = null;
    }

    function startPendingGame(mode) {
      if (!pendingGame) {
        return;
      }
      const numberModeRedirect = getNumberModeRedirectTarget(pendingGame, mode);
      if (numberModeRedirect !== null) {
        redirectNumberLevelRequirement(
          mode === "hard"
            ? elements.hardGameModeButton
            : mode === "random"
              ? elements.randomGameModeButton
              : elements.normalGameModeButton,
          numberModeRedirect
        );
        return;
      }
      startGame(pendingGame, mode);
    }

    function getNumberModeRedirectTarget(game, mode) {
      if (game.practiceSection !== "numbers"
        || hooks.isNumberPracticeLevelCompleted(2)) {
        return null;
      }
      const chain = hooks.getGameChain(game);
      const numberIndex = chain ? chain.indexOf(game) : -1;
      if (numberIndex > 0) {
        return 1;
      }
      if (numberIndex === 0 && ["random", "hard"].includes(mode)) {
        return hooks.isNumberPracticeLevelCompleted(1) ? 1 : 0;
      }
      return null;
    }

    function getNumberLossRedirectTarget(game, outcome) {
      if (!game || game.practiceSection !== "numbers") {
        return null;
      }
      const mode = outcome && outcome.mode ? outcome.mode : "normal";
      const chain = hooks.getGameChain(game);
      const numberIndex = chain ? chain.indexOf(game) : -1;
      if (numberIndex > 0) {
        return 1;
      }
      if (numberIndex === 0) {
        return ["random", "hard"].includes(mode) ? 1 : 0;
      }
      return null;
    }

    function redirectNumberLevelRequirement(button, targetStage) {
      clearNumberDifficultyRedirect();
      const card = elements.gameModeOverlay.querySelector(".game-mode-card");
      card.classList.remove("is-number-prerequisite-redirect");
      button.classList.remove("is-missing-prerequisite");
      void card.offsetWidth;
      card.classList.add("is-number-prerequisite-redirect");
      button.classList.add("is-missing-prerequisite");
      hooks.notifyBlocked([button]);
      const redirectStatus = document.getElementById("number-level-redirect-status");
      if (redirectStatus) {
        redirectStatus.textContent = translate(
          targetStage === 1 ? "Completando el Nivel 2…" : "Completando el Nivel 1…"
        );
        redirectStatus.hidden = false;
      }

      numberDifficultyRedirectTimer = window.setTimeout(() => {
        numberDifficultyRedirectTimer = null;
        card.classList.remove("is-number-prerequisite-redirect");
        button.classList.remove("is-missing-prerequisite");
        closeGameMode();
        hooks.openSection("numbers", targetStage === null ? 0 : targetStage);
      }, durations.numberLevelTransitionMs);
    }

    function startAsteroidGame() {
      if (hooks.isTopicCompletionSequenceActive()) {
        hooks.notifyBlocked([elements.asteroidFuelSystem]);
        setLocalizedText(
          elements.homePracticeStatus,
          "El combustible se está recargando. Asteroid estará listo en unos segundos."
        );
        elements.homePracticeStatus.hidden = false;
        return;
      }
      const asteroidSettings = rewards.readSettings().asteroid;
      const progress = hooks.getAsteroidTopicProgress();
      const requiredTopics = rewards.readParentSettings().requiredTopicCount;
      const fuelUnlockPending = !asteroidSettings.allowDirectAccess
        && progress.completedTopics.length >= requiredTopics
        && hooks.isAsteroidFuelRefillPending(requiredTopics);
      if (fuelUnlockPending) {
        hooks.notifyBlocked([elements.asteroidFuelSystem]);
        setLocalizedText(
          elements.homePracticeStatus,
          "El combustible se está recargando. Asteroid estará listo en unos segundos."
        );
        elements.homePracticeStatus.hidden = false;
        return;
      }
      if (progress.completedTopics.length < requiredTopics
        && !asteroidSettings.allowDirectAccess) {
        const missingSteps = [elements.asteroidFuelSystem];
        progress.incompleteTopics.forEach((topic) => {
          missingSteps.push(
            document.querySelector(`.topic-button[data-section="${topic.section}"]`)
          );
          topic.games.forEach((game) => missingSteps.push(game.button));
        });
        hooks.notifyBlocked(missingSteps);
        setLocalizedText(
          elements.homePracticeStatus,
          progress.enabledTopicCount < requiredTopics
            ? "Activa al menos {total} temas en Controles para la familia."
            : "Desbloquea Asteroid completando {total} temas ({completed}/{total}).",
          {
            completed: Math.min(progress.completedTopics.length, requiredTopics),
            total: requiredTopics
          }
        );
        elements.homePracticeStatus.hidden = false;
        return;
      }

      hooks.cancelTopicCompletionSequence();
      hooks.pauseAsteroidFuelAnimation();
      elements.homePage.hidden = true;
      elements.parentSettingsTrigger.hidden = true;
      hooks.fadeOutDashboardMusic();
      elements.sectionPage.hidden = true;
      hideCartridgePages();
      elements.asteroidGamePage.hidden = false;
      hooks.enterAsteroidCleanView();
      elements.asteroidResult.hidden = true;
      elements.backButton.hidden = false;
      if (!asteroidCartridge || !asteroidCartridge.isAvailable()) {
        hooks.leaveAsteroidCleanView();
        elements.asteroidGamePage.hidden = true;
        elements.homePage.hidden = false;
        elements.backButton.hidden = true;
        hooks.updateGameProgression();
        hooks.syncDashboardMusic(true);
        setLocalizedText(
          elements.homePracticeStatus,
          "Asteroid no está disponible. Comprueba que js/asteroid-game.js esté cargado."
        );
        elements.homePracticeStatus.hidden = false;
        return;
      }
      if (!asteroidCartridge.ready) {
        const callbacks = {
          onNeedLife: (info, api) => showAsteroidChallenge("life", api),
          onTimeExpired: (info, api) => showAsteroidChallenge("time", api),
          onBoostChallenge: (boostType, info, api) => (
            showAsteroidChallenge("boost", api, boostType)
          ),
          onGameOver: showAsteroidGameOver
        };
        try {
          const settings = rewards.readSettings();
          gameHost.start({
            gameId: "asteroid",
            options: {
              container: elements.asteroidGameContainer,
              callbacks,
              config: {
                audioMap: settings.asteroid.audioMap,
                texts: {
                  title: translate("Asteroid"),
                  subtitle: translate("ENGLISH TIME! · MISIÓN ESPACIAL"),
                  tapToStart: translate("TOCA PARA EMPEZAR"),
                  tapToRetry: translate("TOCA PARA REINTENTAR"),
                  paused: translate("PAUSA"),
                  tapToResume: translate("TOCA PARA CONTINUAR"),
                  score: translate("PUNTOS"),
                  level: translate("NIVEL"),
                  best: translate("RÉCORD"),
                  gameOver: translate("FIN DE LA MISIÓN"),
                  challengeLife: translate("¡NECESITAS UNA VIDA!"),
                  challengeTime: translate("¡TIEMPO AGOTADO!"),
                  challengeBoost: translate("¡CÁPSULA DE PODER!"),
                  challengeHint: translate("Supera el minijuego para continuar"),
                  waiting: translate("Minijuego en curso…"),
                  levelUp: translate("¡NIVEL {n}!"),
                  rotate: translate("GIRO"),
                  thrust: translate("TURBO"),
                  fire: "Fire!",
                  menuHelp: [
                    translate("JOYSTICK · WASD / FLECHAS · S o Flecha abajo retrocede"),
                    translate("ESPACIO DISPARA · RECOGE CÁPSULAS"),
                    translate("SOBREVIVE HASTA QUE EL TIEMPO ACABE")
                  ],
                  combo: translate("COMBO"),
                  cooling: translate("ENFRIANDO"),
                  heat: translate("CALOR"),
                  turnThrust: translate("GIRA · AVANZA / ATRÁS"),
                  boostDouble: translate("DISPARO DOBLE"),
                  boostShield: translate("ESCUDO"),
                  boostLaser: translate("LÁSER VELOZ")
                },
                keepAspect: false
              }
            },
            services: {
              app: window.EnglishTimeApp,
              rewards
            }
          });
          asteroidGameApi = asteroidCartridge.api;
        } catch (error) {
          console.error("No se pudo iniciar Asteroid.", error);
          hooks.leaveAsteroidCleanView();
          elements.asteroidGamePage.hidden = true;
          elements.homePage.hidden = false;
          elements.backButton.hidden = true;
          hooks.updateGameProgression();
          hooks.syncDashboardMusic(true);
          setLocalizedText(
            elements.homePracticeStatus,
            "No se pudo iniciar Asteroid: {error}",
            { error: error.message }
          );
          elements.homePracticeStatus.hidden = false;
          return;
        }
      } else if (asteroidCartridge.state === "gameover") {
        gameHost.start({ gameId: "asteroid" });
        asteroidGameApi = asteroidCartridge.api;
      }
      elements.asteroidGameStatus.hidden = true;
      elements.asteroidGameStatus.textContent = "";
    }

    function showAsteroidChallenge(kind, api, boostType) {
      const challenge = asteroidChallenges.get(kind);
      if (!challenge) {
        api.gameOver();
        return;
      }
      if (kind === "boost") {
        startAsteroidBoostChallenge(api, boostType);
        return;
      }
      asteroidMinutesExchangePending = false;
      elements.asteroidChallengeOverlay.classList.remove("is-minutes-spending");
      elements.asteroidSpendMinuteButton.classList.remove("is-spending");
      elements.asteroidChallengeOverlay.querySelectorAll("button").forEach((button) => {
        button.disabled = false;
      });
      activeAsteroidChallenge = { kind, api, boostType };
      hooks.setAsteroidChallengeView(true);
      elements.asteroidChallengeTitle.textContent = translate(challenge.title);
      elements.asteroidChallengeMessage.textContent = translate(challenge.message);
      elements.asteroidChallengeOptions.replaceChildren();
      const challengeGames = kind === "time"
        ? [getAsteroidChallengeSelection()].filter(Boolean)
        : getAsteroidChallengeGames({ requireAvailable: true })
          .map((game) => ({ game }));
      challengeGames.forEach((selection) => {
        const game = selection.game;
        const button = document.createElement("button");
        button.className = "game-mode-button asteroid-challenge-game";
        button.type = "button";
        const title = document.createElement("strong");
        title.textContent = kind === "time"
          ? `🎲 ${translate("Minijuego aleatorio")}`
          : gameDisplayTitle(game);
        const detail = document.createElement("span");
        detail.textContent = translate(
          kind === "time" ? "Gánalo para seguir" : "Jugar en modo normal"
        );
        button.append(title, detail);
        button.addEventListener("click", () => {
          if (!activeAsteroidChallenge
            || activeAsteroidChallenge.kind !== kind) {
            return;
          }
          if (kind !== "time") {
            startGame(game, "normal");
            return;
          }
          const mode = game.challengeMode === "hard" ? "hard" : "random";
          activeAsteroidChallenge = {
            ...activeAsteroidChallenge,
            gameId: game.id,
            mode
          };
          try {
            startGame(game, mode);
          } catch (error) {
            console.error("No se pudo iniciar el reto de tiempo de Asteroid.", error);
            gameHost.stopAll("asteroid-time-challenge-error");
            activeAsteroidChallenge = null;
            hooks.setAsteroidChallengeView(false);
            hideCartridgePages();
            elements.asteroidGamePage.hidden = false;
            api.gameOver();
          }
        });
        elements.asteroidChallengeOptions.append(button);
      });
      if (!elements.asteroidChallengeOptions.childElementCount) {
        const unavailable = document.createElement("p");
        unavailable.className = "asteroid-no-challenges";
        unavailable.textContent = translate("No hay minijuegos disponibles ahora.");
        elements.asteroidChallengeOptions.append(unavailable);
      }
      elements.asteroidSpendMinuteButton.hidden = !["time", "life"].includes(kind);
      elements.asteroidSpendReward.textContent = translate(
        kind === "life" ? "+1 vida" : "+1 min"
      );
      elements.asteroidSpendAction.textContent = translate("Continuar");
      const availableMinutes = rewards.readSettings().availableMinutes;
      setLocalizedText(
        elements.asteroidSpendStock,
        "Stock actual: {minutes} min",
        { minutes: availableMinutes }
      );
      elements.asteroidSpendMinuteButton.disabled = availableMinutes < 5;
      elements.asteroidSkipBoostButton.hidden = kind !== "boost";
      elements.asteroidChallengeOverlay.hidden = false;
      elements.backButton.hidden = true;
      const firstOption = elements.asteroidChallengeOptions.querySelector("button");
      if (firstOption) {
        firstOption.focus();
      } else {
        const fallbackButton = kind === "boost"
          ? elements.asteroidSkipBoostButton
          : (["time", "life"].includes(kind)
            && !elements.asteroidSpendMinuteButton.disabled
            ? elements.asteroidSpendMinuteButton
            : document.getElementById("asteroid-end-run"));
        fallbackButton.focus();
      }
    }

    function getAsteroidChallengeSelection() {
      const parentSettings = rewards.readParentSettings();
      const playableTopics = hooks.getEnabledTopicSections(parentSettings)
        .map((section) => ({
          section,
          games: getAsteroidChallengeGames()
            .filter((game) => game.practiceSection === section)
        }))
        .filter((topic) => topic.games.length > 0);
      if (!playableTopics.length) {
        return null;
      }
      const topic = rewards.shuffle(playableTopics)[0];
      return {
        topic: topic.section,
        game: rewards.shuffle(topic.games)[0]
      };
    }

    function getAsteroidChallengeGames({ requireAvailable = false } = {}) {
      const parentSettings = rewards.readParentSettings();
      const enabledSections = new Set(
        hooks.getEnabledTopicSections(parentSettings)
      );
      return asteroidRequiredGames.filter((game) => (
        enabledSections.has(game.practiceSection)
        && rewards.isParentSectionEnabled(game.practiceSection)
        && rewards.isParentActivityEnabled(game.id)
        && game.game
        && typeof game.game.start === "function"
        && (!requireAvailable || hooks.isGameAvailable(game))
      ));
    }

    function getHighestCompletedAsteroidDifficulty() {
      for (let index = gameDifficultyModes.length - 1; index >= 0; index -= 1) {
        const mode = gameDifficultyModes[index];
        if (asteroidRequiredGames.some((game) => (
          rewards.isGameCompletedInMode(game.id, mode)
        ))) {
          return mode;
        }
      }
      return "normal";
    }

    function getAsteroidBoostMode(game) {
      const preferredMode = game.challengeMode === "hard" ? "hard" : "random";
      const maximumMode = getHighestCompletedAsteroidDifficulty();
      const maximumIndex = gameDifficultyModes.indexOf(maximumMode);
      const preferredIndex = gameDifficultyModes.indexOf(preferredMode);
      for (
        let index = Math.min(maximumIndex, preferredIndex);
        index >= 0;
        index -= 1
      ) {
        const mode = gameDifficultyModes[index];
        if (game.game.supportsMode(mode)) {
          return mode;
        }
      }
      return "normal";
    }

    function getAsteroidBoostChallengeSelection() {
      const selection = getAsteroidChallengeSelection();
      if (!selection) {
        return null;
      }
      return {
        ...selection,
        mode: getAsteroidBoostMode(selection.game)
      };
    }

    function startAsteroidBoostChallenge(api, boostType) {
      const selection = getAsteroidBoostChallengeSelection();
      if (!selection) {
        elements.asteroidChallengeOverlay.hidden = true;
        api.denyBoost();
        setLocalizedText(
          elements.asteroidGameStatus,
          "No hay retos disponibles para los temas activados. Continúas sin potenciador."
        );
        elements.asteroidGameStatus.hidden = false;
        window.requestAnimationFrame(() => {
          elements.asteroidGameContainer.focus({ preventScroll: true });
        });
        return;
      }
      activeAsteroidChallenge = {
        kind: "boost",
        api,
        boostType,
        gameId: selection.game.id,
        mode: selection.mode
      };
      hooks.setAsteroidChallengeView(true);
      elements.asteroidChallengeOverlay.hidden = true;
      try {
        startGame(selection.game, activeAsteroidChallenge.mode);
      } catch (error) {
        console.error("No se pudo iniciar el reto de Asteroid.", error);
        gameHost.stopAll("asteroid-boost-challenge-error");
        activeAsteroidChallenge = null;
        hooks.setAsteroidChallengeView(false);
        hideCartridgePages();
        elements.asteroidGamePage.hidden = false;
        api.denyBoost();
        setLocalizedText(
          elements.asteroidGameStatus,
          "No se pudo iniciar el reto de {topic}. Continúas sin potenciador.",
          { topic: hooks.sectionDisplayTitle(selection.topic) }
        );
        elements.asteroidGameStatus.hidden = false;
        window.requestAnimationFrame(() => {
          elements.asteroidGameContainer.focus({ preventScroll: true });
        });
      }
    }

    function finishAsteroidChallenge(won, outcome) {
      const challenge = activeAsteroidChallenge;
      if (!challenge) {
        return false;
      }
      gameHost.stopAll("asteroid-challenge-result");
      activeAsteroidChallenge = null;
      hooks.setAsteroidChallengeView(false);
      elements.asteroidChallengeOverlay.hidden = true;
      hideCartridgePages();
      elements.asteroidGamePage.hidden = false;
      elements.backButton.hidden = false;
      if (won) {
        if (challenge.kind === "life") {
          challenge.api.addLife();
        } else if (challenge.kind === "time") {
          challenge.api.addTime(60);
        } else {
          challenge.api.activateBoost(challenge.boostType);
        }
        const completedGame = outcome.gameId ? gamesById[outcome.gameId] : null;
        setLocalizedText(
          elements.asteroidGameStatus,
          "¡Reto superado! {game} completado.",
          { game: completedGame ? completedGame.title : "Minijuego" }
        );
        elements.asteroidGameStatus.hidden = false;
      } else if (challenge.kind === "boost") {
        challenge.api.denyBoost();
        window.requestAnimationFrame(() => {
          elements.asteroidGameContainer.focus({ preventScroll: true });
        });
      } else {
        challenge.api.gameOver();
      }
      return true;
    }

    function returnToAsteroidFromChallenge() {
      if (!activeAsteroidChallenge || asteroidMinutesExchangePending) {
        return false;
      }
      const challenge = activeAsteroidChallenge;
      gameHost.stopAll("asteroid-challenge-back");
      activeAsteroidChallenge = null;
      hooks.setAsteroidChallengeView(false);
      elements.asteroidChallengeOverlay.hidden = true;
      hideCartridgePages();
      elements.asteroidGamePage.hidden = false;
      elements.backButton.hidden = false;
      if (challenge.kind === "boost") {
        challenge.api.denyBoost();
        window.requestAnimationFrame(() => {
          elements.asteroidGameContainer.focus({ preventScroll: true });
        });
      } else {
        challenge.api.gameOver();
      }
      return true;
    }

    function showAsteroidGameOver(info) {
      activeAsteroidChallenge = null;
      hooks.setAsteroidChallengeView(false);
      elements.asteroidChallengeOverlay.hidden = true;
      elements.asteroidGamePage.hidden = false;
      elements.backButton.hidden = true;
      setLocalizedText(elements.asteroidResultTitle, "Fin del vuelo");
      setLocalizedText(
        elements.asteroidResultSummary,
        "Puntuación: {score} · Récord: {best} · Nivel: {level}",
        info
      );
      elements.asteroidResult.hidden = false;
      document.getElementById("asteroid-retry").focus();
    }

    function exchangeAsteroidMinutes() {
      const challenge = activeAsteroidChallenge;
      if (!challenge
        || !["time", "life"].includes(challenge.kind)
        || asteroidMinutesExchangePending) {
        return;
      }
      if (rewards.readSettings().availableMinutes < 5) {
        setLocalizedText(
          elements.asteroidChallengeMessage,
          "Necesitas 5 minutos para continuar."
        );
        elements.asteroidSpendMinuteButton.disabled = true;
        return;
      }
      if (!rewards.spendMinutes(5)) {
        setLocalizedText(
          elements.asteroidChallengeMessage,
          "No se pudieron descontar 5 minutos. Inténtalo otra vez."
        );
        return;
      }
      const remainingMinutes = rewards.readSettings().availableMinutes;
      setLocalizedText(
        elements.asteroidSpendStock,
        "Stock actual: {minutes} min",
        { minutes: remainingMinutes }
      );
      asteroidMinutesExchangePending = true;
      elements.asteroidChallengeOverlay.classList.add("is-minutes-spending");
      elements.asteroidSpendMinuteButton.classList.add("is-spending");
      elements.asteroidChallengeOverlay.querySelectorAll("button").forEach((button) => {
        button.disabled = true;
      });
      setLocalizedText(elements.asteroidChallengeMessage, "Canjeando 5 min…");
      hooks.updateMinutesCounter();
      rewards.playFeedback("correct");
      window.setTimeout(() => {
        if (activeAsteroidChallenge !== challenge) {
          asteroidMinutesExchangePending = false;
          return;
        }
        asteroidMinutesExchangePending = false;
        activeAsteroidChallenge = null;
        hooks.setAsteroidChallengeView(false);
        elements.asteroidChallengeOverlay.classList.remove("is-minutes-spending");
        elements.asteroidSpendMinuteButton.classList.remove("is-spending");
        elements.asteroidChallengeOverlay.hidden = true;
        if (challenge.kind === "life") {
          challenge.api.addLife();
          setLocalizedText(elements.asteroidGameStatus, "Canjeaste 5 min. +1 vida.");
        } else {
          challenge.api.addTime(60);
          setLocalizedText(elements.asteroidGameStatus, "Canjeaste 5 min. +1 min.");
        }
        elements.asteroidGameStatus.hidden = false;
        window.requestAnimationFrame(() => {
          elements.asteroidGameContainer.focus({ preventScroll: true });
        });
      }, durations.asteroidMinutesExchangeMs);
    }

    function closeAsteroidChallenge() {
      if (returnToAsteroidFromChallenge()) {
        return true;
      }
      if (activeAsteroidChallenge || asteroidMinutesExchangePending) {
        return false;
      }
      elements.asteroidChallengeOverlay.hidden = true;
      elements.backButton.hidden = false;
      return true;
    }

    function retryAsteroidGame() {
      elements.asteroidResult.hidden = true;
      elements.backButton.hidden = false;
      gameHost.start({
        gameId: "asteroid",
        options: { restart: true }
      });
      asteroidGameApi = asteroidCartridge.api;
    }

    function showGameOutcome(event) {
      const outcome = event.detail;
      const cartridgeResult = gameHost.normalizeOutcome(outcome);
      const won = cartridgeResult.status === "won";
      hooks.stopPlayback();
      elements.mistakesCounter.hidden = true;
      const game = outcome.gameId ? gamesById[outcome.gameId] : null;
      let topicCompleted = false;
      let asteroidTopicCompleted = false;
      if (won && game) {
        const completedChain = gameChains.find((chain) => chain.includes(game));
        const asteroidProgress = hooks.getAsteroidTopicProgress();
        const requiredTopics = rewards.readParentSettings().requiredTopicCount;
        const asteroidTopic = asteroidProgress.enabledTopics.find((topic) => (
          topic.section === game.practiceSection
        ));
        const asteroidTopicWillComplete = Boolean(
          !hooks.isGameCompleted(game)
          && asteroidTopic
          && !asteroidTopic.completed
          && asteroidTopic.games.length
          && asteroidTopic.games.every((item) => (
            item === game || hooks.isGameCompleted(item)
          ))
        );
        const sequenceMusic = audio.isDashboardMusicEnabled();
        const fuelProgressPending = Boolean(
          asteroidTopicWillComplete
          && asteroidProgress.completedTopics.length < requiredTopics
        );
        const sequenceStarted = Boolean(
          fuelProgressPending
          && !activeAsteroidChallenge
          && sequenceMusic
        );
        if (sequenceStarted) {
          const unlocksAsteroids = (
            asteroidProgress.completedTopics.length + 1 >= requiredTopics
          );
          hooks.startTopicCompletionSequence(outcome.minutes, unlocksAsteroids);
        }
        const newlyCompleted = rewards.markGameCompleted(
          game.id,
          cartridgeResult.mode
        );
        hooks.updateGameProgression();
        if (newlyCompleted && !activeAsteroidChallenge) {
          topicCompleted = Boolean(
            completedChain && completedChain.every(hooks.isGameCompleted)
          );
          asteroidTopicCompleted = asteroidTopicWillComplete;
          if ((topicCompleted || asteroidTopicCompleted) && !sequenceStarted) {
            hooks.openHome();
            setLocalizedText(
              elements.homePracticeStatus,
              fuelProgressPending
                ? "¡Tema completado! +{minutes} min. Cargando combustible para Asteroid…"
                : "¡Tema completado! +{minutes} min.",
              { minutes: outcome.minutes }
            );
            elements.homePracticeStatus.hidden = false;
            if (fuelProgressPending) {
              window.requestAnimationFrame(() => {
                elements.asteroidFuelSystem.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                  inline: "nearest"
                });
                elements.asteroidFuelTank.focus({ preventScroll: true });
              });
            }
          }
        }
      }

      if (activeAsteroidChallenge) {
        if (!won && game && !hooks.isGameCompleted(game)) {
          rewards.requirePractice(game.id, game.practiceSection, true);
          hooks.updateGameProgression();
        }
        finishAsteroidChallenge(won, outcome);
        return;
      }

      if (topicCompleted || asteroidTopicCompleted) {
        return;
      }

      if (!won) {
        const numberLossRedirectTarget = getNumberLossRedirectTarget(game, outcome);
        if (numberLossRedirectTarget !== null) {
          if (game) {
            rewards.requirePractice(game.id, game.practiceSection, true);
          }
          hooks.updateGameProgression();
          hooks.openSection("numbers", numberLossRedirectTarget);
          return;
        }
        let message = "Game over.";
        let messageVariables = {};
        if (game && !hooks.isGameCompleted(game)) {
          const practiceSaved = rewards.requirePractice(
            game.id,
            game.practiceSection,
            true
          );
          hooks.updateGameProgression();
          message = practiceSaved
            ? "Game over. Complete Practice: {practiceTitle} before trying {title} again."
            : "Game over. Practice: {practiceTitle} could not be saved; try again in this session.";
          messageVariables = {
            practiceTitle: game.practiceTitle,
            title: game.title
          };
        } else if (game) {
          message = "{title} is still complete. You can play it again any time.";
          messageVariables = { title: game.title };
        }
        hooks.openHome();
        setLocalizedText(
          elements.homePracticeStatus,
          message,
          messageVariables
        );
        elements.homePracticeStatus.hidden = false;
        return;
      }
      setLocalizedText(elements.resultTitle, "¡Buen trabajo!");
      elements.resultMinutes.textContent = `+${outcome.minutes}`;
      setLocalizedText(
        elements.resultBalance,
        "Saldo disponible: {minutes} min",
        { minutes: outcome.availableMinutes }
      );
      elements.gameResult.hidden = false;
      elements.backButton.hidden = true;
      document.getElementById("close-result-button").focus();
    }

    function closeGameOutcome() {
      elements.gameResult.hidden = true;
      hooks.openHome();
    }

    function updateMistakesCounter(event) {
      const remaining = event.detail.remaining;
      if (previousMistakesRemaining !== null
        && remaining < previousMistakesRemaining) {
        elements.mistakesCounter.classList.remove("is-life-lost");
        void elements.mistakesCounter.offsetWidth;
        elements.mistakesCounter.classList.add("is-life-lost");
      }
      previousMistakesRemaining = remaining;
      elements.mistakesCounterValue.textContent = "❤️".repeat(Math.max(0, remaining));
      elements.mistakesCounter.setAttribute(
        "aria-label",
        remaining === 1
          ? translate("1 life")
          : translate("{count} lives", { count: remaining })
      );
    }

    const controller = Object.freeze({
      requestGame,
      showGameMode,
      startGame,
      closeGameMode,
      startPendingGame,
      getNumberModeRedirectTarget,
      getNumberLossRedirectTarget,
      redirectNumberLevelRequirement,
      clearNumberDifficultyRedirect,
      startAsteroidGame,
      showAsteroidChallenge,
      getAsteroidChallengeSelection,
      getAsteroidChallengeGames,
      getHighestCompletedAsteroidDifficulty,
      getAsteroidBoostMode,
      getAsteroidBoostChallengeSelection,
      startAsteroidBoostChallenge,
      finishAsteroidChallenge,
      returnToAsteroidFromChallenge,
      showAsteroidGameOver,
      exchangeAsteroidMinutes,
      closeAsteroidChallenge,
      retryAsteroidGame,
      destroyActiveAsteroid,
      resetPendingGame,
      showGameOutcome,
      closeGameOutcome,
      updateMistakesCounter,
      isAsteroidChallengeActive() {
        return Boolean(activeAsteroidChallenge);
      },
      isAsteroidMinutesExchangePending() {
        return asteroidMinutesExchangePending;
      },
      get activeAsteroidChallenge() {
        return activeAsteroidChallenge;
      },
      get pendingGame() {
        return pendingGame;
      }
    });
    activeController = controller;
    return controller;
  }

  window.EnglishTimeGameOrchestrator = Object.freeze({
    createController,
    publishOutcome,
    get controller() {
      return activeController;
    }
  });
})();
