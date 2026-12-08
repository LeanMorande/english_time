(() => {
  const registry = window.EnglishTimeGameRegistry;
  const contract = window.EnglishTimeCartridgeContract;
  if (!registry || !contract) {
    throw new Error("The cartridge registry must load before the Asteroid adapter.");
  }

  const cartridgeId = "asteroid";
  const preservedStopReasons = new Set([
    "start",
    "asteroid-time-challenge-error",
    "asteroid-boost-challenge-error",
    "asteroid-challenge-result",
    "asteroid-challenge-back"
  ]);

  function requiredElement(id) {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(`Missing cartridge element #${id} for ${cartridgeId}.`);
    }
    return element;
  }

  function createAsteroidCartridge(definition) {
    const root = requiredElement(definition.containerId);
    const container = requiredElement(definition.engineContainerId);
    const button = requiredElement(definition.buttonId);
    let mountedInput = null;
    let api = null;

    function getEngine() {
      return window.AsteroidGame || null;
    }

    function isAvailable() {
      const engine = getEngine();
      return Boolean(
        engine
        && typeof engine.init === "function"
        && typeof engine.destroy === "function"
      );
    }

    function destroy() {
      const engine = getEngine();
      if (engine && engine.ready && typeof engine.destroy === "function") {
        engine.destroy();
      }
      api = null;
      mountedInput = null;
    }

    const cartridge = {
      id: definition.id,
      kind: "protected-engine",
      moduleName: "AsteroidGame",
      cleanupKey: "asteroid",
      root,
      container,
      button,
      focusTarget: container,
      topic: null,
      topicDefinition: null,
      game: null,
      dataset: Object.freeze([]),
      variant: null,
      supportedModes: definition.supportedModes,
      capabilities: definition.capabilities,
      isAvailable,
      supportsMode(mode) {
        return definition.supportedModes.includes(mode);
      },
      mount(input) {
        mountedInput = contract.normalizeInput(input, cartridge);
        return mountedInput;
      },
      start(input) {
        const normalizedInput = contract.normalizeInput(
          input || mountedInput || {},
          cartridge
        );
        const engine = getEngine();
        if (!isAvailable()) {
          throw new Error("Asteroid engine is unavailable.");
        }
        const options = normalizedInput.options;
        if (typeof engine.font !== "function" && typeof engine._font === "function") {
          engine.font = engine._font;
        }
        if (!engine.ready || !engine.api) {
          engine.init(
            options.container || container,
            options.callbacks || {},
            options.config || {}
          );
        } else if (options.restart === true || engine.state === "gameover") {
          engine.api.start();
        }
        api = engine.api || null;
        mountedInput = normalizedInput;
        if (!api) {
          throw new Error("Asteroid engine did not expose an API.");
        }
        return api;
      },
      stop(context = {}) {
        const engine = getEngine();
        const reason = context && context.reason ? context.reason : "navigation";
        if (engine && engine.ready && preservedStopReasons.has(reason)) {
          return;
        }
        destroy();
      },
      abort(context = {}) {
        cartridge.stop(context);
      },
      destroy,
      playEffect(key, onError, audioMap, volume) {
        const engine = getEngine();
        if (!engine || typeof engine.playEffect !== "function") {
          return false;
        }
        return engine.playEffect(key, onError, audioMap, volume);
      },
      get api() {
        const engine = getEngine();
        return engine && engine.api ? engine.api : api;
      },
      get module() {
        return getEngine();
      },
      get ready() {
        const engine = getEngine();
        return Boolean(engine && engine.ready && (engine.api || api));
      },
      get state() {
        const engine = getEngine();
        return engine ? engine.state : "unavailable";
      },
      get mountedInput() {
        return mountedInput;
      }
    };
    return Object.freeze(cartridge);
  }

  registry.register({
    id: cartridgeId,
    containerId: "asteroid-game-page",
    engineContainerId: "asteroid-game-container",
    buttonId: "asteroid-game-button",
    focusTargetId: "asteroid-game-container",
    supportedModes: ["normal"],
    capabilities: {
      audio: true,
      canvas: true,
      challenges: true,
      pause: true,
      resume: true,
      protectedEngine: true
    },
    factory: createAsteroidCartridge
  });

  window.EnglishTimeAsteroidCartridge = registry.require(cartridgeId);
})();
