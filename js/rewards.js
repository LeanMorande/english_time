// Ajustes compartidos de feedback y recompensas para la app y el administrador.
(() => {
  const storageKey = "english-time-rewards-v1";
  const parentSettingsStorageKey = "english-time-parent-settings-v1";
  const practiceStorageKey = "english-time-practice-v1";
  const practiceBackupStorageKey = `${practiceStorageKey}-session`;
  const gameMinutesMigrationVersion = 7;
  const gameCatalog = window.EnglishTimeGameCatalog;
  const practiceSections = gameCatalog.topics.map((topic) => topic.id);
  const gamePracticeSections = Object.freeze(Object.fromEntries(
    gameCatalog.games.map((game) => [game.id, game.practiceSection])
  ));
  const legacyGameIdAliases = Object.freeze({
    "alphabet-letter-sequence": "alphabet-letter-blaster",
    "alphabet-initial-sound-pop": "alphabet-letter-blaster"
  });
  const asteroidAudioIds = [
    "laser", "explosion", "thrust", "powerup", "gameOver",
    ...Array.from({ length: 26 }, (_, index) => `letter${String.fromCharCode(65 + index)}`)
  ];
  const defaultAsteroidGames = gameCatalog.games.map((game) => game.id);
  const feedbackIds = ["correct", "incorrect", "win", "fail", "unlock", "dashboard-music"];
  const audioExtensions = ["webm", "ogg", "mp3", "m4a", "mp4", "wav", "aac"];
  const canonicalAudioExtensions = Object.freeze(["wav", "mp3", "ogg", "m4a", "mp4", "aac", "webm"]);
  let activeFeedback = null;
  let answerFeedbackTimer = null;
  let answerFeedbackOptions = [];
  let practiceState = loadPracticeState();

  function defaultSettings() {
    return {
      defaultMinutes: 2,
      gameMinutes: {},
      availableMinutes: 0,
      feedbackAudios: {
        correct: null,
        incorrect: null,
        win: null,
        fail: null,
        unlock: null,
        "dashboard-music": null
      },
      asteroid: {
        audioMap: {},
        requiredGames: defaultAsteroidGames.slice(),
        unlockRequiredTopics: 2,
        unlockRequiredExercises: 2,
        allowDirectAccess: false
      }
    };
  }

  function nonNegativeInteger(value, fallback) {
    const number = Number(value);
    return Number.isInteger(number) && number >= 0 ? number : fallback;
  }

  function canonicalGameId(gameId) {
    return Object.prototype.hasOwnProperty.call(legacyGameIdAliases, gameId)
      ? legacyGameIdAliases[gameId]
      : gameId;
  }

  function canonicalizeAudioPath(path) {
    if (typeof path !== "string" || !path.trim()) {
      return "";
    }
    const normalized = path.trim();
    const feedbackMatch = normalized.match(/^audio\/feedback\/([a-z-]+)\.mp3$/i);
    if (feedbackMatch) {
      return `audio/feedback/${feedbackMatch[1].toLowerCase()}.wav`;
    }
    const asteroidMatch = normalized.match(/^audio\/asteroid\/([a-z]+)\.mp3$/i);
    if (asteroidMatch) {
      const asteroidId = asteroidMatch[1].toLowerCase();
      const canonicalId = asteroidId === "gameover" ? "gameOver" : asteroidId;
      return `audio/asteroid/${canonicalId}.wav`;
    }
    const letterMatch = normalized.match(/^audio\/letters\/([a-z])\.(?:mp3|ogg|m4a|mp4|wav|aac|webm)$/i);
    if (letterMatch) {
      return `audio/letters/${letterMatch[1].toLowerCase()}.wav`;
    }
    const legacyWordMatch = normalized.match(/^audio\/([a-z-]+)\.(?:mp3|ogg|m4a|mp4|wav|aac|webm)$/i);
    if (legacyWordMatch && typeof WORDS === "object") {
      const wordId = legacyWordMatch[1].toLowerCase();
      for (const section of ["greetings", "days", "months"]) {
        const item = WORDS[section].find((candidate) => candidate.id === wordId);
        if (item && typeof item.audio === "string") {
          return item.audio;
        }
      }
    }
    return normalized;
  }

  function getAudioCandidates(path) {
    const canonical = canonicalizeAudioPath(path);
    if (!canonical) {
      return [];
    }
    const extensionMatch = canonical.match(/\.([a-z0-9]+)$/i);
    if (!extensionMatch) {
      return [canonical];
    }
    const basePath = canonical.slice(0, -(extensionMatch[1].length + 1));
    const candidates = [canonical];
    canonicalAudioExtensions.forEach((extension) => {
      const candidate = `${basePath}.${extension}`;
      if (!candidates.includes(candidate)) {
        candidates.push(candidate);
      }
    });
    return candidates;
  }

  function normalizedSettings(source) {
    const settings = defaultSettings();
    const config = source && typeof source === "object" ? source : {};
    settings.defaultMinutes = nonNegativeInteger(config.defaultMinutes, settings.defaultMinutes);

    if (config.gameMinutes && typeof config.gameMinutes === "object") {
      Object.entries(config.gameMinutes).forEach(([gameId, minutes]) => {
        if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId) && Number.isInteger(minutes) && minutes >= 0) {
          const canonicalId = canonicalGameId(gameId);
          if (canonicalId === gameId || !Object.prototype.hasOwnProperty.call(config.gameMinutes, canonicalId)) {
            settings.gameMinutes[canonicalId] = minutes;
          }
        }
      });
    }

    const configuredFeedbackAudios = window.EnglishTimeRewardConfig
      && window.EnglishTimeRewardConfig.feedbackAudios
      && typeof window.EnglishTimeRewardConfig.feedbackAudios === "object"
      ? window.EnglishTimeRewardConfig.feedbackAudios
      : {};
    const storedFeedbackAudios = config.feedbackAudios && typeof config.feedbackAudios === "object"
      ? config.feedbackAudios
      : null;
    const legacyFeedbackStorage = Boolean(storedFeedbackAudios
      && !["correct", "incorrect", "win", "fail"].some((id) => (
        Object.prototype.hasOwnProperty.call(storedFeedbackAudios, id)
      )));
    feedbackIds.forEach((id) => {
      const storedHasId = storedFeedbackAudios
        && Object.prototype.hasOwnProperty.call(storedFeedbackAudios, id);
      const path = legacyFeedbackStorage
        ? configuredFeedbackAudios[id]
        : storedHasId
          ? config.feedbackAudios[id]
          : configuredFeedbackAudios[id];
      if (path === null && (id === "unlock" || id === "dashboard-music")) {
        settings.feedbackAudios[id] = null;
      } else if (typeof path === "string") {
        const canonicalPath = canonicalizeAudioPath(path);
        if (new RegExp(`^audio/feedback/${id}\\.(?:${audioExtensions.join("|")})$`, "i").test(canonicalPath)) {
          settings.feedbackAudios[id] = canonicalPath;
        }
      }
    });

    const asteroid = config.asteroid && typeof config.asteroid === "object" ? config.asteroid : {};
    const storedAudioMap = asteroid.audioMap && typeof asteroid.audioMap === "object"
      ? asteroid.audioMap
      : {};
    const configuredAsteroid = window.EnglishTimeRewardConfig
      && window.EnglishTimeRewardConfig.asteroid
      && typeof window.EnglishTimeRewardConfig.asteroid === "object"
      ? window.EnglishTimeRewardConfig.asteroid
      : null;
    const configuredAudioMap = configuredAsteroid
      && configuredAsteroid.audioMap
      && typeof configuredAsteroid.audioMap === "object"
      ? configuredAsteroid.audioMap
      : {};
    asteroidAudioIds.forEach((id) => {
      const pathPattern = id.startsWith("letter")
        ? new RegExp(`^audio/letters/${id.slice(-1).toLowerCase()}\\.(${audioExtensions.join("|")})$`, "i")
        : new RegExp(`^audio/asteroid/${id}\\.(${audioExtensions.join("|")})$`, "i");
      const storedPath = canonicalizeAudioPath(storedAudioMap[id]);
      const configuredPath = canonicalizeAudioPath(configuredAudioMap[id]);
      const legacyDefaultLetterPath = id.startsWith("letter")
        ? `audio/letters/${id.slice(-1).toLowerCase()}.webm`
        : "";
      if (storedPath === legacyDefaultLetterPath && typeof configuredPath === "string") {
        settings.asteroid.audioMap[id] = configuredPath;
      } else if (typeof storedPath === "string" && pathPattern.test(storedPath)) {
        settings.asteroid.audioMap[id] = storedPath;
      } else if (typeof configuredPath === "string" && pathPattern.test(configuredPath)) {
        settings.asteroid.audioMap[id] = configuredPath;
      } else if (id.startsWith("letter")) {
        settings.asteroid.audioMap[id] = `audio/letters/${id.slice(-1).toLowerCase()}.wav`;
      }
    });
    if (Array.isArray(asteroid.requiredGames)) {
      settings.asteroid.requiredGames = [...new Set(asteroid.requiredGames.filter((gameId) => (
        typeof gameId === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId)
      )).map(canonicalGameId))];
      const numberGameIds = gameCatalog.games
        .filter((game) => game.practiceSection === "numbers")
        .map((game) => game.id);
      settings.asteroid.requiredGames = [...new Set([
        ...settings.asteroid.requiredGames,
        ...numberGameIds
      ])];
    }
    const configuredTopics = asteroid.unlockRequiredTopics === undefined
      ? asteroid.unlockRequiredExercises
      : asteroid.unlockRequiredTopics;
    settings.asteroid.unlockRequiredTopics = Math.max(
      1,
      Math.min(practiceSections.length, nonNegativeInteger(configuredTopics, 2))
    );
    settings.asteroid.unlockRequiredExercises = settings.asteroid.unlockRequiredTopics;
    settings.asteroid.allowDirectAccess = asteroid.allowDirectAccess === true;
    return settings;
  }

  function defaultParentSettings() {
    return {
      catalogVersion: 1,
      enabledSections: practiceSections.slice(),
      enabledActivities: [
        ...practiceSections.map((section) => `practice:${section}`),
        ...defaultAsteroidGames
      ],
      requiredTopicCount: 2
    };
  }

  function normalizeParentSettings(source) {
    const defaults = defaultParentSettings();
    const settings = source && typeof source === "object" ? source : {};
    const sourceCatalogVersion = nonNegativeInteger(settings.catalogVersion, 0);
    let enabledSections;
    if (Array.isArray(settings.enabledSections)) {
      enabledSections = [...new Set(settings.enabledSections.filter((section) => practiceSections.includes(section)))];
      if (sourceCatalogVersion < 1 && practiceSections.includes("numbers")
        && !enabledSections.includes("numbers")) {
        enabledSections.push("numbers");
      }
    } else if (Array.isArray(settings.enabledActivities)) {
      enabledSections = [...new Set(settings.enabledActivities
        .map((activity) => activity === "greetings-mini-games"
          ? "greetings"
          : gamePracticeSections[activity] || (activity.startsWith("practice:")
            ? activity.slice("practice:".length)
            : null))
        .filter((section) => practiceSections.includes(section)))];
    } else {
      enabledSections = defaults.enabledSections.slice();
    }
    if (sourceCatalogVersion < 1 && practiceSections.includes("numbers")
      && !enabledSections.includes("numbers")) {
      enabledSections.push("numbers");
    }
    const enabledActivities = [];
    enabledSections.forEach((section) => {
      enabledActivities.push(`practice:${section}`);
      Object.entries(gamePracticeSections).forEach(([gameId, gameSection]) => {
        if (gameSection === section) {
          enabledActivities.push(gameId);
        }
      });
    });
    const configuredCount = nonNegativeInteger(settings.requiredTopicCount, 2);
    const requiredTopicCount = enabledSections.length
      ? Math.max(1, Math.min(practiceSections.length, configuredCount, enabledSections.length))
      : 0;
    return {
      catalogVersion: 1,
      enabledSections,
      enabledActivities,
      requiredTopicCount
    };
  }

  function isParentSettingsPlayable(settings) {
    return settings.enabledSections.length > 0
      && settings.enabledActivities.length > 0
      && settings.requiredTopicCount >= 1
      && settings.requiredTopicCount <= settings.enabledSections.length;
  }

  function readParentSettings() {
    try {
      const stored = window.localStorage.getItem(parentSettingsStorageKey);
      if (!stored) {
        return defaultParentSettings();
      }
      const settings = normalizeParentSettings(JSON.parse(stored));
      if (!isParentSettingsPlayable(settings)) {
        reportStorageError(new Error("Los ajustes guardados deben mantener al menos un tema activo."), "validar los ajustes de Papá / Mamá");
        return defaultParentSettings();
      }
      return settings;
    } catch (error) {
      reportStorageError(error, "leer los ajustes de Papá / Mamá");
      return defaultParentSettings();
    }
  }

  function saveParentSettings(settings) {
    const normalized = normalizeParentSettings(settings);
    if (!isParentSettingsPlayable(normalized)) {
      return false;
    }
    try {
      window.localStorage.setItem(parentSettingsStorageKey, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent("english-time:parent-settings-changed"));
      return true;
    } catch (error) {
      reportStorageError(error, "guardar los ajustes de Papá / Mamá");
      return false;
    }
  }

  function isParentSectionEnabled(section) {
    return readParentSettings().enabledSections.includes(section);
  }

  function isParentActivityEnabled(activity) {
    return readParentSettings().enabledActivities.includes(activity);
  }

  function reportStorageError(error, operation) {
    console.error(`No se pudo ${operation} en el almacenamiento del navegador.`, error);
    window.dispatchEvent(new CustomEvent("english-time:storage-error", {
      detail: { error, operation }
    }));
  }

  function loadPracticeState() {
    const readState = (storageName, key, operation) => {
      try {
        const storage = window[storageName];
        const parsed = JSON.parse(storage.getItem(key) || "{}");
        const state = {
          required: {},
          progress: {},
          completedPractices: [],
          completedGames: [],
          completedGameModes: {},
          practiceUnlockedGames: [],
          retryRequiredGames: [],
          updatedAt: nonNegativeInteger(parsed.updatedAt, 0)
        };
        if (parsed.required && typeof parsed.required === "object") {
          Object.entries(parsed.required).forEach(([gameId, section]) => {
            if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId) && practiceSections.includes(section)) {
              state.required[canonicalGameId(gameId)] = section;
            }
          });
        }
        if (parsed.progress && typeof parsed.progress === "object") {
          Object.entries(parsed.progress).forEach(([section, itemIds]) => {
            if (practiceSections.includes(section) && Array.isArray(itemIds)) {
              state.progress[section] = [...new Set(itemIds.filter((itemId) => (
                typeof itemId === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(itemId)
              )))];
            }
          });
        }
        if (Array.isArray(parsed.completedPractices)) {
          state.completedPractices = [...new Set(parsed.completedPractices
            .filter((section) => practiceSections.includes(section)))];
        }
        if (Array.isArray(parsed.completedGames)) {
          state.completedGames = [...new Set(parsed.completedGames
            .filter((gameId) => typeof gameId === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId))
            .map(canonicalGameId))];
        }
        if (parsed.completedGameModes && typeof parsed.completedGameModes === "object") {
          Object.entries(parsed.completedGameModes).forEach(([gameId, modes]) => {
            if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId) && Array.isArray(modes)) {
              state.completedGameModes[canonicalGameId(gameId)] = [...new Set(modes
                .filter((mode) => ["normal", "random", "hard"].includes(mode)))];
            }
          });
        }
        if (Array.isArray(parsed.practiceUnlockedGames)) {
          state.practiceUnlockedGames = [...new Set(parsed.practiceUnlockedGames
            .filter((gameId) => typeof gameId === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId))
            .map(canonicalGameId))];
        }
        if (Array.isArray(parsed.retryRequiredGames)) {
          state.retryRequiredGames = [...new Set(parsed.retryRequiredGames
            .filter((gameId) => typeof gameId === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId))
            .map(canonicalGameId))];
        }
        return state;
      } catch (error) {
        reportStorageError(error, operation);
        return null;
      }
    };
    const localState = readState("localStorage", practiceStorageKey, "leer el progreso de práctica");
    const backupState = readState("sessionStorage", practiceBackupStorageKey, "leer el respaldo de práctica");
    if (!localState) {
      return backupState || {
        required: {},
        progress: {},
        completedPractices: [],
        completedGames: [],
        completedGameModes: {},
        practiceUnlockedGames: [],
        retryRequiredGames: [],
        updatedAt: 0
      };
    }
    if (backupState && backupState.updatedAt > localState.updatedAt) {
      return backupState;
    }
    return localState;
  }

  function savePracticeState() {
    practiceState.updatedAt = Math.max(Date.now(), practiceState.updatedAt + 1);
    const serialized = JSON.stringify(practiceState);
    let saved = false;
    try {
      window.sessionStorage.setItem(practiceBackupStorageKey, serialized);
      saved = true;
    } catch (error) {
      reportStorageError(error, "guardar el respaldo de práctica");
    }
    try {
      window.localStorage.setItem(practiceStorageKey, serialized);
      saved = true;
    } catch (error) {
      reportStorageError(error, "guardar el progreso de práctica");
    }
    return saved;
  }

  function shuffle(items) {
    const result = items.slice();
    for (let position = result.length - 1; position > 0; position -= 1) {
      const swapPosition = Math.floor(Math.random() * (position + 1));
      [result[position], result[swapPosition]] = [result[swapPosition], result[position]];
    }
    return result;
  }

  function createGameSession() {
    let mode = "normal";
    let mistakes = 0;
    let audioPlayed = false;
    return Object.freeze({
      start(selectedMode) {
        mode = ["random", "hard"].includes(selectedMode) ? selectedMode : "normal";
        mistakes = 0;
        audioPlayed = false;
        window.dispatchEvent(new CustomEvent("english-time:mistakes-changed", {
          detail: { remaining: 2 }
        }));
      },
      beginQuestion() {
        audioPlayed = false;
      },
      markAudioPlayed() {
        audioPlayed = true;
      },
      canAnswer() {
        return audioPlayed || mode === "hard";
      },
      recordAnswer(isCorrect) {
        if (!isCorrect) {
          mistakes += 1;
        }
        window.dispatchEvent(new CustomEvent("english-time:mistakes-changed", {
          detail: { remaining: Math.max(0, 2 - mistakes) }
        }));
        return { mistakes, lost: mistakes >= 2 };
      },
      get mode() {
        return mode;
      }
    });
  }

  function requirePractice(gameId, section, retryRequired = false) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId) || !practiceSections.includes(section)) {
      throw new TypeError("El juego y la sección de práctica deben ser válidos.");
    }
    const sectionWasRequired = Object.values(practiceState.required).includes(section);
    practiceState.required[gameId] = section;
    practiceState.retryRequiredGames = practiceState.retryRequiredGames.filter((id) => id !== gameId);
    if (retryRequired === true) {
      practiceState.retryRequiredGames.push(gameId);
    }
    practiceState.practiceUnlockedGames = practiceState.practiceUnlockedGames.filter((id) => id !== gameId);
    if (!sectionWasRequired) {
      practiceState.progress[section] = [];
    }
    return savePracticeState();
  }

  function hasPracticeRequirement(section) {
    return Object.values(practiceState.required).includes(section);
  }

  function isPracticeCompleted(section) {
    if (!practiceSections.includes(section)) {
      return false;
    }
    return practiceState.completedPractices.includes(section);
  }

  function hasGamePracticeRequirement(gameId) {
    return Object.prototype.hasOwnProperty.call(practiceState.required, gameId);
  }

  function isPracticeRetryRequired(gameId) {
    return practiceState.retryRequiredGames.includes(gameId);
  }

  function clearPracticeRequirement(gameId) {
    if (!hasGamePracticeRequirement(gameId)) {
      return false;
    }
    delete practiceState.required[gameId];
    practiceState.retryRequiredGames = practiceState.retryRequiredGames.filter((id) => id !== gameId);
    return savePracticeState();
  }

  function isGamePracticeUnlocked(gameId) {
    return practiceState.practiceUnlockedGames.includes(gameId);
  }

  function isGameCompleted(gameId) {
    return practiceState.completedGames.includes(gameId);
  }

  function isGameCompletedInMode(gameId, mode = "normal") {
    if (!isGameCompleted(gameId)) {
      return false;
    }
    const selectedMode = ["random", "hard"].includes(mode) ? mode : "normal";
    const recordedModes = practiceState.completedGameModes[gameId];
    if (Array.isArray(recordedModes)) {
      return recordedModes.includes(selectedMode);
    }
    return selectedMode === "normal";
  }

  function markGameCompleted(gameId, mode = "normal") {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId)) {
      throw new TypeError("El ID del minijuego debe ser válido.");
    }
    const selectedMode = ["random", "hard"].includes(mode) ? mode : "normal";
    const newlyCompleted = !isGameCompleted(gameId);
    if (newlyCompleted) {
      practiceState.completedGames.push(gameId);
    }
    const recordedModes = Array.isArray(practiceState.completedGameModes[gameId])
      ? practiceState.completedGameModes[gameId]
      : [];
    const modeAdded = !recordedModes.includes(selectedMode);
    if (modeAdded) {
      practiceState.completedGameModes[gameId] = [...recordedModes, selectedMode];
    }
    practiceState.practiceUnlockedGames = practiceState.practiceUnlockedGames.filter((id) => id !== gameId);
    practiceState.retryRequiredGames = practiceState.retryRequiredGames.filter((id) => id !== gameId);
    if (newlyCompleted || modeAdded) {
      savePracticeState();
      window.dispatchEvent(new CustomEvent("english-time:game-progress-changed", {
        detail: { gameId, completed: newlyCompleted, mode: selectedMode }
      }));
    }
    return newlyCompleted;
  }

  function resetGameProgress() {
    practiceState.required = {};
    practiceState.progress = {};
    practiceState.completedPractices = [];
    practiceState.completedGames = [];
    practiceState.completedGameModes = {};
    practiceState.practiceUnlockedGames = [];
    practiceState.retryRequiredGames = [];
    savePracticeState();
    window.dispatchEvent(new CustomEvent("english-time:game-progress-changed", {
      detail: { reset: true }
    }));
  }

  function getPracticeProgress(section, itemIds) {
    const progress = new Set(practiceState.progress[section] || []);
    if (Array.isArray(itemIds)) {
      const expectedItems = new Set(itemIds);
      return [...progress].filter((itemId) => expectedItems.has(itemId)).length;
    }
    return progress.size;
  }

  function recordPractice(section, itemId, itemIds) {
    if (!hasPracticeRequirement(section)) {
      return false;
    }
    if (!practiceSections.includes(section)
      || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(itemId)
      || !Array.isArray(itemIds)
      || !itemIds.length
      || itemIds.some((id) => typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))
      || !itemIds.includes(itemId)) {
      throw new TypeError("El progreso de práctica debe incluir una sección y un elemento válidos.");
    }
    const expectedItems = new Set(itemIds);
    const previousProgress = practiceState.progress[section] || [];
    const reviewed = new Set(previousProgress.filter((id) => expectedItems.has(id)));
    reviewed.add(itemId);
    practiceState.progress[section] = [...reviewed];
    let unlockedGames = [];
    if ([...expectedItems].every((id) => reviewed.has(id))) {
      practiceState.completedPractices = [...new Set([
        ...practiceState.completedPractices,
        section
      ])];
      unlockedGames = Object.entries(practiceState.required)
        .filter(([, requiredSection]) => requiredSection === section)
        .map(([gameId]) => gameId);
      unlockedGames.forEach((gameId) => delete practiceState.required[gameId]);
      practiceState.retryRequiredGames = practiceState.retryRequiredGames.filter(
        (gameId) => !unlockedGames.includes(gameId)
      );
      practiceState.practiceUnlockedGames = [...new Set([...practiceState.practiceUnlockedGames, ...unlockedGames])];
      delete practiceState.progress[section];
    }
    savePracticeState();
    if (unlockedGames.length) {
      window.dispatchEvent(new CustomEvent("english-time:practice-unlocked", {
        detail: { section, gameIds: unlockedGames }
      }));
      return true;
    }
    return false;
  }

  function readSettings() {
    let stored;
    try {
      stored = window.localStorage.getItem(storageKey);
    } catch (error) {
      reportStorageError(error, "leer");
      return normalizedSettings(window.EnglishTimeRewardConfig);
    }

    if (!stored) {
      return normalizedSettings(window.EnglishTimeRewardConfig);
    }

    try {
      const parsed = JSON.parse(stored);
      const settings = normalizedSettings(parsed);
      if (!parsed.asteroid) {
        settings.asteroid = normalizedSettings(window.EnglishTimeRewardConfig).asteroid;
      }
      settings.availableMinutes = nonNegativeInteger(parsed.availableMinutes, 0);
      let needsMigration = false;
      if (parsed.feedbackAudios
        && typeof parsed.feedbackAudios === "object"
        && !["correct", "incorrect", "win", "fail"].some((id) => (
          Object.prototype.hasOwnProperty.call(parsed.feedbackAudios, id)
        ))) {
        needsMigration = true;
      }
      if (!parsed.gameMinutesConfigured) {
        const configuredGames = normalizedSettings(window.EnglishTimeRewardConfig).gameMinutes;
        Object.entries(configuredGames).forEach(([gameId, minutes]) => {
          if (!Object.prototype.hasOwnProperty.call(settings.gameMinutes, gameId)) {
            settings.gameMinutes[gameId] = minutes;
          }
        });
        needsMigration = true;
      }
      if (nonNegativeInteger(parsed.gameMinutesMigrationVersion, 1) < gameMinutesMigrationVersion) {
        const configuredGames = normalizedSettings(window.EnglishTimeRewardConfig).gameMinutes;
        Object.entries(configuredGames).forEach(([gameId, minutes]) => {
          if (!Object.prototype.hasOwnProperty.call(settings.gameMinutes, gameId)) {
            settings.gameMinutes[gameId] = minutes;
          }
        });
        needsMigration = true;
      }
      if (needsMigration) {
        saveSettings(settings);
      }
      return settings;
    } catch (error) {
      reportStorageError(error, "leer");
      return normalizedSettings(window.EnglishTimeRewardConfig);
    }
  }

  function saveSettings(settings) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        ...settings,
        gameMinutesMigrationVersion,
        gameMinutesConfigured: true
      }));
      window.dispatchEvent(new CustomEvent("english-time:settings-changed"));
      return true;
    } catch (error) {
      reportStorageError(error, "guardar");
      return false;
    }
  }

  function saveConfiguration(settings) {
    const config = normalizedSettings(settings);
    window.EnglishTimeRewardConfig = config;
    return {
      config,
      saved: saveSettings({
        ...config,
        availableMinutes: nonNegativeInteger(settings.availableMinutes, 0)
      })
    };
  }

  function stopFeedback() {
    if (!activeFeedback) {
      return;
    }
    activeFeedback.pause();
    activeFeedback = null;
  }

  function playFeedback(eventId) {
    if (!feedbackIds.includes(eventId)) {
      return Promise.resolve(false);
    }
    const path = readSettings().feedbackAudios[eventId];
    if (!path) {
      return Promise.resolve(false);
    }

    stopFeedback();
    const candidates = getAudioCandidates(path);
    if (!candidates.length) {
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      let candidateIndex = 0;
      const tryCandidate = () => {
        if (candidateIndex >= candidates.length) {
          if (activeFeedback) {
            activeFeedback.pause();
            activeFeedback = null;
          }
          resolve(false);
          return;
        }
        const candidate = candidates[candidateIndex];
        candidateIndex += 1;
        const audio = new Audio(candidate);
        activeFeedback = audio;
        let finished = false;
        const finish = (played) => {
          if (finished) {
            return;
          }
          finished = true;
          if (played) {
            resolve(true);
          } else {
            tryCandidate();
          }
        };
        audio.addEventListener("ended", () => {
          if (activeFeedback === audio) {
            activeFeedback = null;
          }
          finish(true);
        }, { once: true });
        audio.addEventListener("error", () => {
          if (activeFeedback === audio) {
            activeFeedback = null;
          }
          finish(false);
        }, { once: true });
        try {
          const playRequest = audio.play();
          if (playRequest && typeof playRequest.then === "function") {
            playRequest.then(() => finish(true), () => finish(false));
          }
        } catch (error) {
          finish(false);
        }
      };
      tryCandidate();
    });
  }

  function playFallbackBlockedTone() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      return Promise.resolve(false);
    }

    let context;
    try {
      context = new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(235, now);
      oscillator.frequency.exponentialRampToValueAtTime(155, now + 0.16);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.addEventListener("ended", () => context.close(), { once: true });
      oscillator.start(now);
      oscillator.stop(now + 0.19);
      return Promise.resolve(context.resume()).then(() => true).catch((error) => {
        console.error("No se pudo reproducir el aviso de bloqueo.", error);
        context.close();
        return false;
      });
    } catch (error) {
      if (context) {
        context.close();
      }
      console.error("No se pudo reproducir el aviso de bloqueo.", error);
      return Promise.resolve(false);
    }
  }

  function playBlockedFeedback() {
    return playFeedback("incorrect").then((played) => (
      played ? true : playFallbackBlockedTone()
    ));
  }

  function publishOutcome(detail) {
    window.dispatchEvent(new CustomEvent("english-time:game-outcome", { detail }));
    return detail;
  }

  function clearAnswerFeedback() {
    if (answerFeedbackTimer !== null) {
      window.clearTimeout(answerFeedbackTimer);
      answerFeedbackTimer = null;
    }
    answerFeedbackOptions.forEach((option) => {
      option.classList.remove("is-correct", "is-incorrect");
    });
    answerFeedbackOptions = [];
  }

  function showAnswerFeedback(selectedOption, correctOption, onComplete, options = {}) {
    clearAnswerFeedback();
    const isCorrect = selectedOption === correctOption;
    selectedOption.classList.add(isCorrect ? "is-correct" : "is-incorrect");
    if (!isCorrect) {
      correctOption.classList.add("is-correct");
    }
    answerFeedbackOptions = [...new Set([selectedOption, correctOption])];
    const playIncorrect = options.playIncorrect !== false;
    if (isCorrect || playIncorrect) {
      recordAnswer(isCorrect);
    }
    answerFeedbackTimer = window.setTimeout(() => {
      clearAnswerFeedback();
      onComplete();
    }, !isCorrect && playIncorrect ? 1000 : 750);
  }

  function getRewardMinutes(gameId, mode = "normal", settingsOverride) {
    const settings = settingsOverride || readSettings();
    const baseMinutes = nonNegativeInteger(settings.gameMinutes[gameId], settings.defaultMinutes);
    const selectedMode = ["random", "hard"].includes(mode) ? mode : "normal";
    const multiplier = selectedMode === "random" ? 2 : selectedMode === "hard" ? 3 : 1;
    return baseMinutes * multiplier;
  }

  function grantMinutes(minutes) {
    if (!Number.isInteger(minutes) || minutes < 1) {
      return false;
    }
    const settings = readSettings();
    settings.availableMinutes += minutes;
    return saveSettings(settings) ? settings.availableMinutes : false;
  }

  function award(gameId, onRestart, mode = "normal") {
    const selectedMode = ["random", "hard"].includes(mode) ? mode : "normal";
    const settings = readSettings();
    const minutes = getRewardMinutes(gameId, selectedMode, settings);
    settings.availableMinutes += minutes;
    saveSettings(settings);
    playFeedback("win");
    return publishOutcome({
      won: true,
      gameId,
      minutes,
      availableMinutes: settings.availableMinutes,
      mode: selectedMode,
      onRestart
    });
  }

  function offerRetry(onRestart, explanation, gameId, mode = "normal") {
    playFeedback("fail");
    const selectedMode = ["random", "hard"].includes(mode) ? mode : "normal";
    return publishOutcome({ won: false, onRestart, explanation, gameId, mode: selectedMode });
  }

  function recordAnswer(isCorrect) {
    return playFeedback(isCorrect ? "correct" : "incorrect");
  }

  function resetAvailableMinutes() {
    const settings = readSettings();
    settings.availableMinutes = 0;
    return saveSettings(settings);
  }

  function spendMinutes(minutes) {
    if (!Number.isInteger(minutes) || minutes < 1) {
      throw new TypeError("Los minutos que se descuentan deben ser un entero positivo.");
    }
    const settings = readSettings();
    if (settings.availableMinutes < minutes) {
      return false;
    }
    settings.availableMinutes -= minutes;
    return saveSettings(settings);
  }

  window.EnglishTimeRewards = Object.freeze({
    feedbackIds: Object.freeze(feedbackIds.slice()),
    readSettings,
    readParentSettings,
    saveParentSettings,
    isParentSectionEnabled,
    isParentActivityEnabled,
    saveSettings,
    saveConfiguration,
    shuffle,
    createGameSession,
    requirePractice,
    hasPracticeRequirement,
    isPracticeCompleted,
    hasGamePracticeRequirement,
    isPracticeRetryRequired,
    clearPracticeRequirement,
    isGamePracticeUnlocked,
    getPracticeProgress,
    recordPractice,
    isGameCompleted,
    isGameCompletedInMode,
    markGameCompleted,
    resetGameProgress,
    stopFeedback,
    playFeedback,
    playBlockedFeedback,
    recordAnswer,
    showAnswerFeedback,
    clearAnswerFeedback,
    getRewardMinutes,
    grantMinutes,
    award,
    offerRetry,
    spendMinutes,
    resetAvailableMinutes,
    canonicalizeAudioPath,
    getAudioCandidates
  });
})();
