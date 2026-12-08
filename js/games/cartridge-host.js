(() => {
  const registry = window.EnglishTimeGameRegistry;
  const contract = window.EnglishTimeCartridgeContract;
  if (!registry || !contract) {
    throw new Error("The cartridge registry must load before the game host.");
  }
  registry.validateCatalog();

  let activeId = null;
  let lastInput = null;
  let lastResult = null;

  function normalizeOutcome(value, fallback = {}) {
    const result = contract.normalizeResult(value, {
      gameId: fallback.gameId || activeId,
      mode: fallback.mode || (lastInput && lastInput.mode)
    });
    lastResult = result;
    return result;
  }

  function publishResult(value, fallback = {}) {
    const result = normalizeOutcome(value, fallback);
    window.dispatchEvent(new CustomEvent("english-time:cartridge-result", {
      detail: result
    }));
    return result;
  }

  function stopAll(reason = "navigation") {
    const cleanupKeys = new Set();
    let firstError = null;
    registry.all().forEach((cartridge) => {
      const cleanupKey = cartridge.cleanupKey || cartridge.id;
      if (cleanupKeys.has(cleanupKey)) {
        return;
      }
      cleanupKeys.add(cleanupKey);
      try {
        cartridge.stop({ reason, host: api });
      } catch (error) {
        console.error(`Could not stop cartridge ${cartridge.id}.`, error);
        firstError = firstError || error;
      }
    });
    activeId = null;
    lastInput = null;
    if (firstError) {
      throw firstError;
    }
  }

  function start(input = {}) {
    const source = input && typeof input === "object" ? input : {};
    const gameId = source.gameId || source.id;
    const cartridge = registry.require(gameId);
    stopAll("start");
    const normalizedInput = contract.normalizeInput(source, cartridge);
    activeId = gameId;
    lastInput = normalizedInput;
    try {
      if (typeof cartridge.mount === "function") {
        cartridge.mount(normalizedInput);
      }
      cartridge.start(normalizedInput);
      lastResult = null;
      return cartridge;
    } catch (error) {
      activeId = null;
      lastInput = null;
      publishResult({
        status: "error",
        gameId,
        mode: normalizedInput.mode,
        metrics: { error: error && error.message ? error.message : String(error) }
      });
      throw error;
    }
  }

  function abort(reason = "host-abort") {
    const gameId = activeId;
    const mode = lastInput && lastInput.mode;
    stopAll(reason);
    return publishResult({
      status: "aborted",
      gameId,
      mode,
      metrics: { reason }
    });
  }

  function legacyOutcome(event) {
    publishResult(event.detail);
  }

  const api = Object.freeze({
    start,
    stopAll,
    abort,
    normalizeOutcome,
    get activeId() {
      return activeId;
    },
    get activeInput() {
      return lastInput;
    },
    get lastResult() {
      return lastResult;
    },
    get registry() {
      return registry;
    }
  });

  window.addEventListener("english-time:game-outcome", legacyOutcome);
  window.EnglishTimeGameHost = api;
  window.EnglishTimeCartridgeHost = api;
})();
