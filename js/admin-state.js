// Catálogo compartido, estado y exportación de configuración del administrador.
(() => {
  function createCatalog({ words, gameCatalog }) {
    const categories = gameCatalog.topics
      .filter((topic) => topic.adminResourceLabel)
      .map((topic) => ({ key: topic.id, label: topic.adminResourceLabel }));
    const items = categories.flatMap((category) =>
      words[category.key].map((item) => ({ ...item, category: category.label }))
    );
    const feedbackDetails = {
      correct: { label: "Opción correcta", idealSeconds: 1 },
      incorrect: { label: "Opción incorrecta", idealSeconds: 1 },
      win: { label: "Logro conseguido", idealSeconds: 3 },
      fail: { label: "Reintentar", idealSeconds: 3 },
      unlock: { label: "Desbloqueo", idealSeconds: 1 },
      "dashboard-music": { label: "Música del dashboard", idealSeconds: 180 }
    };
    const asteroidAudioDefinitions = [
      { id: "laser", label: "Laser", icon: "🔫" },
      { id: "explosion", label: "Explosión", icon: "💥" },
      { id: "thrust", label: "Propulsión", icon: "🚀" },
      { id: "powerup", label: "Potenciador", icon: "✨" },
      { id: "gameOver", label: "Fin de partida", icon: "🎮" }
    ];
    const alphabetAudioDefinitions = Array.from({ length: 26 }, (_, index) => {
      const letter = String.fromCharCode(65 + index);
      return { id: `letter${letter}`, label: `Letter ${letter}`, icon: letter };
    });
    const asteroidGameDefinitions = gameCatalog.games.map((game) => ({
      id: game.id,
      label: game.title,
      column: game.practiceSection
    }));
    const reusableResourceTopics = gameCatalog.topics.map((topic) => ({
      id: topic.id,
      title: topic.title,
      items: (words[topic.id] || []).map((item) => ({
        id: item.id,
        text: item.texto,
        es: item.es || "",
        pt: item.pt || "",
        image: item.imagen || "",
        audio: item.audio || "",
        metadata: item
      }))
    }));

    return Object.freeze({
      alphabetAudioDefinitions,
      asteroidAudioDefinitions,
      asteroidGameDefinitions,
      categories,
      feedbackDetails,
      gameCatalog,
      items,
      reusableResourceTopics,
      words
    });
  }

  function createStore({ rewards }) {
    let settings = rewards.readSettings();
    let configSaveQueue = Promise.resolve();

    function refreshSettings() {
      settings = rewards.readSettings();
      return settings;
    }

    async function saveConfigFile(saveFile) {
      const savedSettings = rewards.saveConfiguration(settings);
      const configSource = {
        defaultMinutes: savedSettings.config.defaultMinutes,
        gameMinutes: savedSettings.config.gameMinutes,
        feedbackAudios: savedSettings.config.feedbackAudios,
        asteroid: savedSettings.config.asteroid
      };
      const source = `// Ajustes globales exportados desde Admin.\nwindow.EnglishTimeRewardConfig = ${JSON.stringify(configSource, null, 2)};\n`;
      const savedDirectly = await saveFile(
        "js/rewards-config.js",
        new Blob([source], { type: "text/javascript" })
      );
      if (!savedSettings.saved) {
        throw new Error("No se pudo guardar la configuración en el almacenamiento del navegador.");
      }
      return savedDirectly;
    }

    function saveQueuedConfig(saveFile) {
      const savePromise = configSaveQueue.then(() => saveConfigFile(saveFile));
      configSaveQueue = savePromise.then(() => undefined, () => undefined);
      return savePromise;
    }

    return Object.freeze({
      get settings() {
        return settings;
      },
      refreshSettings,
      saveConfigFile,
      saveQueuedConfig
    });
  }

  window.EnglishTimeAdminState = Object.freeze({
    createCatalog,
    createStore
  });
})();
