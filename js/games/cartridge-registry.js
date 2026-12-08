(() => {
  const catalog = window.EnglishTimeGameCatalog;
  if (!catalog) {
    throw new Error("EnglishTimeGameCatalog must load before the cartridge registry.");
  }

  const resultStatuses = Object.freeze(["won", "lost", "aborted", "error"]);
  const modeIds = Object.freeze(["normal", "random", "hard"]);

  function normalizeMode(mode) {
    return modeIds.includes(mode) ? mode : "normal";
  }

  function normalizeResult(value = {}, fallback = {}) {
    const source = value && value.detail && typeof value.detail === "object"
      ? value.detail
      : (value && typeof value === "object" ? value : {});
    let status = resultStatuses.includes(source.status) ? source.status : "";
    if (!status) {
      status = source.error
        ? "error"
        : source.aborted === true
          ? "aborted"
          : source.won === true
            ? "won"
            : source.won === false
              ? "lost"
              : "error";
    }
    const metrics = {
      ...(source.metrics && typeof source.metrics === "object" ? source.metrics : {})
    };
    ["minutes", "availableMinutes", "explanation", "score"].forEach((key) => {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        metrics[key] = source[key];
      }
    });
    return Object.freeze({
      status,
      gameId: source.gameId || fallback.gameId || null,
      mode: normalizeMode(source.mode || fallback.mode),
      metrics: Object.freeze(metrics)
    });
  }

  function normalizeInput(input, cartridge) {
    const source = typeof input === "string"
      ? { mode: input }
      : (input && typeof input === "object" ? input : {});
    const requestedMode = normalizeMode(source.mode);
    const mode = cartridge.supportedModes.includes(requestedMode)
      ? requestedMode
      : "normal";
    const services = source.services || {
      app: window.EnglishTimeApp || null,
      rewards: window.EnglishTimeRewards || null
    };
    const options = source.options && typeof source.options === "object"
      ? { ...source.options }
      : {};
    return Object.freeze({
      root: source.root || cartridge.root,
      topic: source.topic || cartridge.topic,
      dataset: source.dataset || cartridge.dataset,
      mode,
      services,
      options: Object.freeze(options),
      variant: Object.prototype.hasOwnProperty.call(source, "variant")
        ? source.variant
        : cartridge.variant
    });
  }

  const contract = Object.freeze({
    version: 1,
    resultStatuses,
    modes: modeIds,
    normalizeInput,
    normalizeResult
  });

  const records = new Map();

  function requiredElement(id, gameId) {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(`Missing cartridge element #${id} for ${gameId}.`);
    }
    return element;
  }

  function createLegacyCartridge(definition) {
    const game = catalog.games.find((candidate) => candidate.id === definition.id);
    if (!game) {
      throw new Error(`Unknown cartridge game ${definition.id}.`);
    }
    const legacyModule = window[definition.moduleName];
    if (!legacyModule
      || typeof legacyModule.start !== "function"
      || typeof legacyModule.stop !== "function") {
      throw new Error(`Legacy module ${definition.moduleName} is not available.`);
    }
    const topicDefinition = catalog.topics.find(
      (candidate) => candidate.id === game.practiceSection
    );
    if (!topicDefinition) {
      throw new Error(`Unknown topic ${game.practiceSection} for ${definition.id}.`);
    }
    if (!topicDefinition.gameIds.includes(game.id)) {
      throw new Error(`Cartridge ${game.id} is not registered in topic ${topicDefinition.id}.`);
    }
    const root = requiredElement(definition.containerId, definition.id);
    const button = requiredElement(definition.buttonId, definition.id);
    const focusTarget = requiredElement(definition.focusTargetId, definition.id);
    const supportedModes = Object.freeze(definition.supportedModes.slice());
    const capabilities = Object.freeze({
      legacyGlobal: true,
      abort: true,
      pause: false,
      resume: false,
      ...definition.capabilities
    });
    let mountedInput = null;

    const cartridge = {
      id: definition.id,
      kind: "legacy-dom",
      moduleName: definition.moduleName,
      cleanupKey: definition.moduleName,
      module: legacyModule,
      root,
      container: root,
      button,
      focusTarget,
      topic: topicDefinition.id,
      topicDefinition,
      game,
      dataset: WORDS[topicDefinition.id] || Object.freeze([]),
      variant: game.variant,
      supportedModes,
      capabilities,
      supportsMode(mode) {
        return supportedModes.includes(mode);
      },
      mount(input) {
        mountedInput = contract.normalizeInput(input, cartridge);
        return mountedInput;
      },
      start(input, legacyVariant) {
        const source = typeof input === "string"
          ? { mode: input, variant: legacyVariant }
          : (input || mountedInput || {});
        const normalizedInput = contract.normalizeInput(source, cartridge);
        mountedInput = normalizedInput;
        legacyModule.start(normalizedInput.mode, normalizedInput.variant);
        return normalizedInput;
      },
      stop() {
        legacyModule.stop();
        mountedInput = null;
      },
      abort() {
        legacyModule.stop();
        mountedInput = null;
      },
      destroy() {
        legacyModule.stop();
        mountedInput = null;
      },
      get mountedInput() {
        return mountedInput;
      }
    };
    return Object.freeze(cartridge);
  }

  function register(definition) {
    if (!definition || typeof definition.id !== "string" || !definition.id) {
      throw new TypeError("A cartridge id is required.");
    }
    if (records.has(definition.id)) {
      throw new Error(`Cartridge ${definition.id} is already registered.`);
    }
    if (typeof definition.factory !== "function") {
      throw new TypeError(`Cartridge ${definition.id} requires a factory.`);
    }
    const stableDefinition = Object.freeze({
      ...definition,
      supportedModes: Object.freeze(
        (definition.supportedModes || modeIds).slice()
      ),
      capabilities: Object.freeze({ ...(definition.capabilities || {}) })
    });
    const cartridge = stableDefinition.factory(stableDefinition);
    if (!cartridge
      || typeof cartridge.start !== "function"
      || typeof cartridge.stop !== "function") {
      throw new TypeError(`Cartridge ${definition.id} must expose start and stop.`);
    }
    records.set(definition.id, Object.freeze({
      id: definition.id,
      definition: stableDefinition,
      cartridge
    }));
    return cartridge;
  }

  const legacyDefinitions = [
    {
      id: "greetings-mini-games",
      moduleName: "MissingDataGame",
      containerId: "detective-page",
      buttonId: "sound-match-button",
      focusTargetId: "detective-title",
      supportedModes: ["normal", "random"],
      capabilities: { audio: true, choices: true, aliases: true }
    },
    {
      id: "escanner-del-reloj",
      moduleName: "ClockScannerGame",
      containerId: "clock-scanner-page",
      buttonId: "clock-scanner-button",
      focusTargetId: "clock-scanner-scene",
      supportedModes: ["normal", "random", "hard"],
      capabilities: { audio: true, visualCue: true, choices: true }
    },
    {
      id: "mochila-o-pelota",
      moduleName: "BackpackBallGame",
      containerId: "backpack-game-page",
      buttonId: "backpack-game-button",
      focusTargetId: "backpack-day-card",
      supportedModes: ["normal", "random"],
      capabilities: { audio: true, dragDrop: true }
    },
    {
      id: "weekdays-detective",
      moduleName: "MissingDataGame",
      containerId: "detective-page",
      buttonId: "days-detective-button",
      focusTargetId: "detective-title",
      supportedModes: ["normal", "random", "hard"],
      capabilities: { audio: true, choices: true, aliases: true }
    },
    {
      id: "ascensor-de-las-estaciones",
      moduleName: "SeasonsElevatorGame",
      containerId: "seasons-elevator-page",
      buttonId: "seasons-elevator-button",
      focusTargetId: "seasons-month-card",
      supportedModes: ["normal", "random"],
      capabilities: { audio: true, dragDrop: true }
    },
    {
      id: "months-detective",
      moduleName: "MissingDataGame",
      containerId: "detective-page",
      buttonId: "months-detective-button",
      focusTargetId: "detective-title",
      supportedModes: ["normal", "random", "hard"],
      capabilities: { audio: true, choices: true, aliases: true }
    },
    {
      id: "alphabet-listen-and-find",
      moduleName: "AlphabetGames",
      containerId: "alphabet-game-page",
      buttonId: "alphabet-listen-button",
      focusTargetId: "alphabet-game-title",
      supportedModes: ["normal", "random"],
      capabilities: { audio: true, choices: true }
    },
    {
      id: "alphabet-letter-blaster",
      moduleName: "AlphabetGames",
      containerId: "alphabet-game-page",
      buttonId: "alphabet-letter-blaster-button",
      focusTargetId: "alphabet-game-title",
      supportedModes: ["normal", "random"],
      capabilities: { audio: true, animatedTargets: true }
    },
    {
      id: "numbers-place-the-number",
      moduleName: "MissingDataGame",
      containerId: "detective-page",
      buttonId: "numbers-place-button",
      focusTargetId: "detective-title",
      supportedModes: ["normal", "random", "hard"],
      capabilities: { audio: true, choices: true, aliases: true }
    },
    {
      id: "numbers-match",
      moduleName: "MissingDataGame",
      containerId: "detective-page",
      buttonId: "numbers-match-button",
      focusTargetId: "detective-title",
      supportedModes: ["normal", "random", "hard"],
      capabilities: { text: true, choices: true, aliases: true }
    }
  ];

  legacyDefinitions.forEach((definition) => {
    register({ ...definition, factory: createLegacyCartridge });
  });

  function validateCatalog() {
    const missing = catalog.games
      .filter((game) => !records.has(game.id))
      .map((game) => game.id);
    if (missing.length) {
      throw new Error(`Missing catalog cartridges: ${missing.join(", ")}.`);
    }
    return Object.freeze({
      gameIds: Object.freeze(catalog.games.map((game) => game.id))
    });
  }

  window.EnglishTimeCartridgeContract = contract;
  window.EnglishTimeGameRegistry = Object.freeze({
    contract,
    register,
    get(id) {
      const record = records.get(id);
      return record ? record.cartridge : null;
    },
    require(id) {
      const record = records.get(id);
      if (!record) {
        throw new Error(`Cartridge ${id} is not registered.`);
      }
      return record.cartridge;
    },
    all() {
      return [...records.values()].map((record) => record.cartridge);
    },
    definitions() {
      return [...records.values()].map((record) => record.definition);
    },
    ids() {
      return [...records.keys()];
    },
    validateCatalog
  });
})();
