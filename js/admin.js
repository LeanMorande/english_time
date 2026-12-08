// Coordinador compatible del panel de administración de English Time.
(() => {
  const stateModule = window.EnglishTimeAdminState;
  const diagnosticsModule = window.EnglishTimeAdminDiagnostics;
  const resourcesModule = window.EnglishTimeAdminResources;
  const uiModule = window.EnglishTimeAdminUI;
  if (!stateModule || !diagnosticsModule || !resourcesModule || !uiModule) {
    throw new Error("Los módulos del administrador deben cargarse antes de js/admin.js.");
  }

  const gameCatalog = window.EnglishTimeGameCatalog;
  const rewards = window.EnglishTimeRewards;
  if (!gameCatalog || !rewards || typeof WORDS !== "object") {
    throw new Error("Los datos y recompensas deben cargarse antes del administrador.");
  }

  const message = document.getElementById("admin-message");
  const catalog = stateModule.createCatalog({ words: WORDS, gameCatalog });
  const store = stateModule.createStore({ rewards });
  const navigation = { currentIndex: 0 };

  function showMessage(text, isError) {
    message.textContent = text;
    message.classList.toggle("is-error", Boolean(isError));
  }

  const diagnostics = diagnosticsModule.createController({
    words: WORDS,
    rewards,
    showMessage
  });
  const resources = resourcesModule.createController({
    catalog,
    diagnostics,
    navigation,
    showMessage,
    store
  });
  const ui = uiModule.createController({
    catalog,
    diagnostics,
    navigation,
    resources,
    rewards,
    showMessage,
    store
  });

  ui.initialize();
})();
