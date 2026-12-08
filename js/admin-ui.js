// Controladores de formularios, navegación y arquitectura del administrador.
(() => {
  function createController({
    catalog,
    diagnostics,
    navigation,
    resources,
    rewards,
    showMessage,
    store
  }) {
    const {
      asteroidAudioDefinitions,
      categories,
      feedbackDetails,
      gameCatalog,
      items,
      reusableResourceTopics,
      words: WORDS
    } = catalog;
    const categoryName = document.getElementById("category-name");
    const progressLabel = document.getElementById("progress-label");
    const progressFill = document.getElementById("progress-fill");
    const wordName = document.getElementById("word-name");
    const wordTranslation = document.getElementById("word-translation");
    const imageFilename = document.getElementById("image-filename");
    const audioFilename = document.getElementById("audio-filename");
    const imageInput = document.getElementById("image-input");
    const imageStatus = document.getElementById("image-status");
    const downloadAudioButton = document.getElementById("download-audio");
    const folderStatus = document.getElementById("folder-status");
    const recordButton = document.getElementById("record-audio");
    const stopButton = document.getElementById("stop-audio");
    const saveImageButton = document.getElementById("save-image");
    const saveAudioButton = document.getElementById("save-audio");
    const saveAudioNextButton = document.getElementById("save-audio-next");
    const numberJumpControls = document.getElementById("number-jump-controls");
    const numberJumpInput = document.getElementById("number-jump-input");
    const numberJumpButton = document.getElementById("number-jump-button");
    const categoryJump = document.getElementById("category-jump");
    const gameRewardsList = document.getElementById("game-rewards-list");
    const defaultRewardMinutes = document.getElementById("default-reward-minutes");
    const availableMinutes = document.getElementById("available-minutes");
    const rewardsStatus = document.getElementById("rewards-status");
    const resourceInventory = document.getElementById("resource-inventory");
    const resourceAssetSummary = document.getElementById("resource-asset-summary");
    const promptBuilderForm = document.getElementById("prompt-builder-form");
    const promptGameName = document.getElementById("prompt-game-name");
    const promptResourceTopic = document.getElementById("prompt-resource-topic");
    const promptMechanic = document.getElementById("prompt-mechanic");
    const promptRoundSize = document.getElementById("prompt-round-size");
    const promptRepeatGap = document.getElementById("prompt-repeat-gap");
    const promptObjective = document.getElementById("prompt-objective");
    const promptPoolSummary = document.getElementById("prompt-pool-summary");
    const promptOutput = document.getElementById("prompt-output");
    const copyGamePrompt = document.getElementById("copy-game-prompt");
    const promptBuilderStatus = document.getElementById("prompt-builder-status");

    function initialize() {
        function createGameRewardRow(gameId, minutes) {
          const row = document.createElement("div");
          row.className = "game-reward-row";
          row.innerHTML = `
            <label class="game-id-field">
              <span>ID del minijuego</span>
              <input class="game-id-input" type="text" inputmode="latin" autocomplete="off" placeholder="ej. memory" value="${gameId}">
            </label>
            <label class="game-minutes-field">
              <span>Trofeo</span>
              <span class="number-control"><input class="game-minutes-input" type="number" min="0" step="1" value="${minutes}"><span>min</span></span>
            </label>
            <button class="remove-game-reward" type="button" aria-label="Quitar minijuego">×</button>`;
          return row;
        }

        function renderRewardSettings() {
          store.refreshSettings();
          defaultRewardMinutes.value = String(store.settings.defaultMinutes);
          availableMinutes.textContent = `${store.settings.availableMinutes} min`;
          gameRewardsList.replaceChildren();

          const gameEntries = Object.entries(store.settings.gameMinutes);
          if (gameEntries.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-games";
            empty.textContent = "Aún no hay minijuegos configurados; se usará el valor por defecto.";
            gameRewardsList.append(empty);
            return;
          }

          gameEntries.forEach(([gameId, minutes]) => {
            gameRewardsList.append(createGameRewardRow(gameId, minutes));
          });
        }

        async function saveRewardSettings() {
          const defaultMinutes = Number(defaultRewardMinutes.value);
          if (!Number.isInteger(defaultMinutes) || defaultMinutes < 0) {
            rewardsStatus.textContent = "Escribe un número entero de minutos igual o mayor que 0.";
            rewardsStatus.classList.add("is-error");
            return;
          }

          const gameMinutes = {};
          for (const row of gameRewardsList.querySelectorAll(".game-reward-row")) {
            const gameId = row.querySelector(".game-id-input").value.trim();
            const minutes = Number(row.querySelector(".game-minutes-input").value);
            if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId)) {
              rewardsStatus.textContent = "Usa un ID en minúsculas, con letras, números y guiones; por ejemplo, memory.";
              rewardsStatus.classList.add("is-error");
              return;
            }
            if (!Number.isInteger(minutes) || minutes < 0) {
              rewardsStatus.textContent = `Indica los minutos válidos para ${gameId}.`;
              rewardsStatus.classList.add("is-error");
              return;
            }
            if (Object.prototype.hasOwnProperty.call(gameMinutes, gameId)) {
              rewardsStatus.textContent = `El ID ${gameId} está repetido.`;
              rewardsStatus.classList.add("is-error");
              return;
            }
            gameMinutes[gameId] = minutes;
          }

          store.settings.defaultMinutes = defaultMinutes;
          store.settings.gameMinutes = gameMinutes;
          try {
            const savedDirectly = await resources.saveRewardConfigFile();
            rewardsStatus.textContent = savedDirectly
              ? "Recompensas guardadas en el proyecto y en este navegador."
              : "Configuración descargada como rewards-config.js; muévela a js/.";
            rewardsStatus.classList.remove("is-error");
            showMessage(savedDirectly
              ? "Configuración de recompensas guardada."
              : "Mueve rewards-config.js a js/ y vuelve a desplegar la carpeta.", false);
          } catch (error) {
            rewardsStatus.textContent = `No se pudieron guardar los ajustes: ${error.message}`;
            rewardsStatus.classList.add("is-error");
          }
        }

        function renderItem() {
          resources.resetCurrentItem();

          const item = items[navigation.currentIndex];
          const isNumber = item.category === "Numbers";
          const imageField = document.querySelector(".image-field");
          if (imageField) imageField.hidden = isNumber;
          if (numberJumpControls) numberJumpControls.hidden = !isNumber;
          if (numberJumpInput && isNumber) numberJumpInput.value = String(item.value);
          categoryName.textContent = item.category;
          if (categoryJump) {
            const categoryKey = categories.find((category) => category.label === item.category)?.key || "";
            categoryJump.value = categoryKey;
          }
          progressLabel.textContent = `${navigation.currentIndex + 1} / ${items.length}`;
          progressFill.style.width = `${((navigation.currentIndex + 1) / items.length) * 100}%`;
          wordName.textContent = item.texto;
          wordTranslation.textContent = `${item.es} · ${item.pt}`;
          imageFilename.textContent = isNumber ? "Sin imagen" : item.imagen;
          audioFilename.textContent = item.audio;
          document.getElementById("previous-item").disabled = navigation.currentIndex === 0;
          document.getElementById("next-item").disabled = navigation.currentIndex === items.length - 1;
          showMessage("", false);
          resources.checkCurrentFiles();
        }

        function populatePromptResourceTopics() {
          if (!promptResourceTopic) {
            return;
          }
          const allOption = promptResourceTopic.querySelector('option[value="all"]');
          promptResourceTopic.replaceChildren();
          if (allOption) {
            promptResourceTopic.append(allOption);
          } else {
            const option = document.createElement("option");
            option.value = "all";
            option.textContent = "Combinación entre todos los temas";
            promptResourceTopic.append(option);
          }
          reusableResourceTopics.forEach((topic) => {
            const option = document.createElement("option");
            option.value = topic.id;
            option.textContent = topic.title;
            promptResourceTopic.append(option);
          });
        }

        function getPromptResourcePool(topicId) {
          if (topicId === "all") {
            return reusableResourceTopics.flatMap((topic) => (
              topic.items.map((item) => ({ ...item, topicId: topic.id, topicTitle: topic.title }))
            ));
          }
          const topic = reusableResourceTopics.find((candidate) => candidate.id === topicId);
          return topic ? topic.items.map((item) => ({
            ...item,
            topicId: topic.id,
            topicTitle: topic.title
          })) : [];
        }

        function connectionHint(topicId) {
          if (topicId === "greetings") {
            return "Saludos, momento del día, encuentro/despedida";
          }
          if (topicId === "days") {
            return "Orden de la semana, días escolares y fin de semana";
          }
          if (topicId === "months") {
            return "Orden mensual y estaciones del hemisferio norte";
          }
          if (topicId === "alphabet") {
            return "Letra y palabra visual de ejemplo";
          }
          if (topicId === "numbers") {
            return "Orden numérico del 1 al 1000 y pronunciación inglesa";
          }
          return "Conexiones entre temas";
        }

        function renderResourceInventory() {
          if (!resourceInventory || !resourceAssetSummary) {
            return;
          }
          resourceInventory.replaceChildren();
          reusableResourceTopics.forEach((topic) => {
            const card = document.createElement("article");
            card.className = "resource-inventory-card";
            const heading = document.createElement("h4");
            heading.textContent = topic.title;
            const count = document.createElement("strong");
            count.textContent = String(topic.items.length);
            const countLabel = document.createElement("p");
            countLabel.textContent = topic.id === "alphabet"
              ? "letras disponibles"
              : topic.id === "numbers" ? "números disponibles" : "palabras disponibles";
            const examples = document.createElement("ul");
            topic.items.slice(0, 6).forEach((item) => {
              const example = document.createElement("li");
              if (topic.id === "alphabet" && item.metadata.example) {
                example.textContent = `${item.text} · ${item.metadata.example}`;
              } else if (item.es || item.pt) {
                example.textContent = `${item.text}${item.es ? ` · ES ${item.es}` : ""}${item.pt ? ` · PT ${item.pt}` : ""}`;
              } else {
                example.textContent = item.text;
              }
              examples.append(example);
            });
            const connection = document.createElement("p");
            connection.textContent = `Conecta: ${connectionHint(topic.id)}`;
            card.append(heading, count, countLabel, examples, connection);
            resourceInventory.append(card);
          });

          const allItems = reusableResourceTopics.flatMap((topic) => topic.items);
          const imageCount = allItems.filter((item) => item.image).length;
          const wordAudioCount = allItems.filter((item) => item.audio).length;
          const letterAudioCount = WORDS.alphabet ? WORDS.alphabet.length : 0;
          const feedbackCount = feedbackDetails ? 6 : 0;
          const asteroidEffectCount = asteroidAudioDefinitions.length;
          const gameCount = gameCatalog.games.length;

          const summaryItems = [
            { label: "Catálogo", value: `${allItems.length} estímulos · ${gameCount} juegos` },
            { label: "Vocabulario", value: `${imageCount} imágenes · ${wordAudioCount} audios` },
            { label: "Atajos existentes", value: `${letterAudioCount} letras · ${asteroidEffectCount} efectos · ${feedbackCount} slots de feedback` }
          ];
          resourceAssetSummary.replaceChildren();
          summaryItems.forEach((summary) => {
            const chip = document.createElement("div");
            chip.className = "resource-asset-chip";
            const label = document.createElement("strong");
            label.textContent = `${summary.label}: `;
            chip.append(label, document.createTextNode(summary.value));
            resourceAssetSummary.append(chip);
          });
        }

        function updatePromptPoolSummary() {
          if (!promptPoolSummary) {
            return;
          }
          const pool = getPromptResourcePool(promptResourceTopic.value);
          const roundSize = Math.max(3, Math.min(12, Number(promptRoundSize.value) || 6));
          const repeatGap = Math.max(2, Math.min(12, Number(promptRepeatGap.value) || 4));
          promptPoolSummary.textContent =
            `${pool.length} ítems reutilizables · rondas de ${roundSize} · mínimo de ${repeatGap} ítems entre repeticiones`;
        }

        function invalidateGeneratedPrompt() {
          if (!promptOutput) {
            return;
          }
          promptOutput.value = "";
          copyGamePrompt.disabled = true;
          promptBuilderStatus.textContent = "Genera el prompt de nuevo después de cambiar los ajustes.";
          promptBuilderStatus.classList.remove("is-error");
        }

        function formatPromptResource(item) {
          if (item.topicId === "alphabet") {
            const letter = item.text.toLowerCase();
            const example = item.metadata.example || "";
            return `- ${item.text} (id: ${item.id}; example: ${example}; audio: audio/letters/${letter}.wav; sin traducción propia ni imagen nueva)`;
          }
          if (item.topicId === "numbers") {
            return `- ${item.text} (id: ${item.id}; ES: ${item.es}; PT: ${item.pt}; image: sin imagen nueva; audio: ${item.audio})`;
          }
          const es = item.es || "sin traducción ES registrada";
          const pt = item.pt || "sem tradução PT registrada";
          const image = item.image || "sin imagen registrada";
          const audio = item.audio || "sin audio registrado";
          return `- ${item.text} (id: ${item.id}; ES: ${es}; PT: ${pt}; image: ${item.image ? image : "reutilizar recurso existente o fallback visual"}; audio: ${item.audio ? audio : "usar voz inglesa o recurso existente"})`;
        }

        function mechanicPromptText(mechanic) {
          if (mechanic === "sort-and-connect") {
            return "Ordenar objetos por una relación definida y explicar visualmente la conexión al completar cada conjunto.";
          }
          if (mechanic === "visual-detective") {
            return "Presentar pistas visuales o sonoras y pedir al jugador que identifique el ítem correcto entre distractores.";
          }
          if (mechanic === "cross-topic-match") {
            return "Cruzar dos temas existentes (por ejemplo, saludo/momento del día, mes/estación o letra/palabra de ejemplo) sin crear conceptos ni archivos externos.";
          }
          if (mechanic === "alphabet-shot") {
            return "Escuchar o mostrar una letra y pedir que identifique/dispare el objetivo correcto con variantes visuales existentes.";
          }
          return "Escuchar el estímulo en inglés y emparejarlo con imagen, texto o traducción breve en la ayuda.";
        }

        function buildGamePrompt() {
          const gameName = promptGameName.value.trim() || "English Connection";
          const topicId = promptResourceTopic.value;
          const pool = getPromptResourcePool(topicId);
          const roundSize = Math.max(3, Math.min(12, Number(promptRoundSize.value) || 6));
          const repeatGap = Math.max(2, Math.min(12, Number(promptRepeatGap.value) || 4));
          const objective = promptObjective.value.trim();
          const selectedTopic = topicId === "all"
            ? "todos los temas del catálogo"
            : reusableResourceTopics.find((topic) => topic.id === topicId)?.title || topicId;
          const poolText = pool.map(formatPromptResource).join("\n");
          const objectiveText = objective
            ? `\nObjetivo adicional del administrador:\n${objective}\n`
            : "";

          return `Crea o adapta un minijuego para el proyecto web existente "English Time!" llamado "${gameName}".

      Contexto y restricción principal:
      - Trabaja únicamente sobre archivos y estructuras existentes. No inventes archivos, rutas, funciones ni archivos de activos nuevos.
      - No reescribas js/asteroid-game.js. Puedes integrarlo desde sus APIs existentes si la mecánica lo requiere, pero sin tocarlo desde cero.
      - Antes de editar, usa EnglishTimeGameCatalog de js/data.js y busca patrones equivalentes. No dupliques tablas, sesiones, recompensas, feedback, bloqueo ni traducción.
      - Reutiliza primero audios, imágenes y vocabulario del inventario indicado abajo. Si falta una ruta, conserva un fallback de texto/voz/silencio existente; no crees ni recomiendes activos artificiales.

      Inventario seleccionado:
      - Tema o combinación: ${selectedTopic}
      - Rondas de ${roundSize} ítems.
      - Ítems disponibles:
      ${poolText || "- No hay ítems registrados para este tema."}

      Mecánica solicitada:
      ${mechanicPromptText(promptMechanic.value)}
      ${objectiveText}
      Contrato obligatorio del juego:
      - Expón start(mode, variant) y stop().
      - start(mode, variant) debe preparar una ronda limpia y admitir modo normal, random/difícil según el patrón compartido.
      - stop() debe cancelar timers, audio activo, listeners temporales y animaciones propios sin dejar estado activo.
      - Usa EnglishTimeRewards.createGameSession() para la sesión y el seguimiento de errores.
      - Usa EnglishTimeApp.playWord(item, onComplete, onStarted, options) o EnglishTimeApp.playLetter(letter, onComplete, onStarted, options) cuando corresponda.
      - Usa EnglishTimeRewards.showAnswerFeedback(selectedOption, correctOption, onComplete, options) para acierto/error.
      - Usa EnglishTimeRewards.award(gameId, onRestart, mode) y EnglishTimeRewards.offerRetry(onRestart, explanation, gameId).
      - Los resultados deben publicar el evento english-time:game-outcome con el mismo contrato compartido.

      Criterio lingüístico:
      - Estímulos, títulos, instrucciones principales del juego y respuestas correctas permanecen en inglés.
      - ES/PT solo deben aparecer como ayudas breves de significado, nunca como sustituto del inglés de la actividad.
      - Usa EnglishTimeApp.translate y textos naturales en español y portugués para ayuda visual, controles familiares y textos parentales.
      - Incluye una manera clara de evitar texto largo en la tablet.

      Variedad y anti-repetición:
      - Construye una cola/baraja por sesión a partir del inventario anterior.
      - No repitas el mismo ítem consecutivamente ni dentro de ${repeatGap} presentaciones.
      - Mezcla los ítems sin monopolizar la ronda por una palabra, letra o tema. Una sesión con 10 rondas debe preferir al menos 7 ítems distintos cuando el inventario lo permita.
      - Solo crea opciones distractoras a partir de ítems existentes y conexiones reales; no uses palabras inventadas.
      - Si se elige "todos los temas", favorece conexiones semánticas y alterna temas en lugar de mostrar listas aleatorias sin relación.

      Integración visual y técnica:
      - Conecta el juego al catálogo EnglishTimeGameCatalog y al flujo de inicio/dificultad existente.
      - Reutiliza el selector de dificultad, recompensas por gameId, controles familiares, bloqueo y progreso ya existentes.
      - Mantén el diseño PWA adaptable: tablet vertical con scroll, escritorio, teclado y botones táctiles de tamaño útil.
      - No agregues dependencias ni nuevas rutas. Reutiliza los módulos importados por index.html/admin.html.
      - Conserva comportamiento seguro si falta imagen o audio: muestra texto/emoji existente y continúa.

      Verificación final:
      - Prueba start normal/random/hard, stop, reinicio, acierto, dos errores, reintento y premio.
      - Prueba ausencia de imagen/audio, cambio de tamaño a tablet vertical y escritorio, y navegación por teclado.
      - Enumera exactamente los archivos existentes que cambiaste y explica qué recursos reutilizaste.
      - No reescribas js/asteroid-game.js ni cambies el catálogo/los helpers compartidos salvo que sea necesario y se haga una sola fuente.`;
        }

        function generateGamePrompt(event) {
          event.preventDefault();
          const roundSize = Math.max(3, Math.min(12, Number(promptRoundSize.value) || 6));
          const repeatGap = Math.max(2, Math.min(12, Number(promptRepeatGap.value) || 4));
          promptRoundSize.value = String(roundSize);
          promptRepeatGap.value = String(repeatGap);
          promptOutput.value = buildGamePrompt();
          copyGamePrompt.disabled = false;
          promptBuilderStatus.textContent =
            `Prompt generado con ${getPromptResourcePool(promptResourceTopic.value).length} ítems reutilizables.`;
          promptBuilderStatus.classList.remove("is-error");
        }

        async function copyGeneratedPrompt() {
          if (!promptOutput.value) {
            promptBuilderStatus.textContent = "Genera el prompt antes de copiar.";
            promptBuilderStatus.classList.add("is-error");
            return;
          }
          try {
            if (navigator.clipboard && window.isSecureContext) {
              await navigator.clipboard.writeText(promptOutput.value);
            } else {
              promptOutput.focus();
              promptOutput.select();
              const copied = document.execCommand("copy");
              if (!copied) {
                throw new Error("El navegador no permitió copiar.");
              }
            }
            promptBuilderStatus.textContent = "Prompt copiado al portapapeles.";
            promptBuilderStatus.classList.remove("is-error");
          } catch (error) {
            promptBuilderStatus.textContent =
              `No se pudo copiar automáticamente: ${error.message} Selecciona el texto y usa Copiar.`;
            promptBuilderStatus.classList.add("is-error");
          }
        }

        imageInput.addEventListener("change", () => {
          const selectedImage = imageInput.files[0] || null;
          resources.selectImage(selectedImage);
          if (selectedImage) {
            imageStatus.textContent = "Lista para guardar como PNG";
          }
        });

        document.getElementById("choose-folder").addEventListener("click", resources.chooseProjectFolder);
        recordButton.addEventListener("click", resources.startRecording);
        stopButton.addEventListener("click", () => resources.stopRecording());
        saveImageButton.addEventListener("click", resources.saveSelectedImage);
        saveAudioButton.addEventListener("click", resources.saveRecordedAudio);
        downloadAudioButton.addEventListener("click", resources.downloadRecordedAudio);
        document.getElementById("save-rewards").addEventListener("click", saveRewardSettings);
        document.getElementById("save-asteroid-settings").addEventListener("click", resources.saveAsteroidSettings);
        document.getElementById("add-game-reward").addEventListener("click", () => {
          const empty = gameRewardsList.querySelector(".empty-games");
          if (empty) {
            empty.remove();
          }
          const row = createGameRewardRow("", defaultRewardMinutes.value || 2);
          gameRewardsList.append(row);
          row.querySelector(".game-id-input").focus();
        });
        gameRewardsList.addEventListener("click", (event) => {
          const removeButton = event.target.closest(".remove-game-reward");
          if (!removeButton) {
            return;
          }
          removeButton.closest(".game-reward-row").remove();
          if (!gameRewardsList.querySelector(".game-reward-row")) {
            const empty = document.createElement("p");
            empty.className = "empty-games";
            empty.textContent = "Aún no hay minijuegos configurados; se usará el valor por defecto.";
            gameRewardsList.append(empty);
          }
        });
        document.getElementById("reset-minutes").addEventListener("click", () => {
          if (!window.confirm("¿Reiniciar a 0 los minutos acumulados?")) {
            return;
          }
          if (window.EnglishTimeRewards.resetAvailableMinutes()) {
            renderRewardSettings();
            rewardsStatus.textContent = "Saldo reiniciado.";
            rewardsStatus.classList.remove("is-error");
          }
        });
        document.getElementById("previous-item").addEventListener("click", () => {
          if (navigation.currentIndex > 0) {
            navigation.currentIndex -= 1;
            renderItem();
          }
        });
        document.getElementById("next-item").addEventListener("click", () => {
          if (navigation.currentIndex < items.length - 1) {
            navigation.currentIndex += 1;
            renderItem();
          }
        });
        if (categoryJump) {
          categoryJump.replaceChildren();
          categories.forEach((category) => {
            const option = document.createElement("option");
            option.value = category.key;
            option.textContent = category.label;
            categoryJump.append(option);
          });
          categoryJump.addEventListener("change", () => {
            const category = categories.find((candidate) => candidate.key === categoryJump.value);
            if (!category) {
              return;
            }
            const nextIndex = items.findIndex((item) => item.category === category.label);
            if (nextIndex >= 0) {
              navigation.currentIndex = nextIndex;
              renderItem();
            }
          });
        }
        if (numberJumpButton) {
          numberJumpButton.addEventListener("click", () => {
            const value = Number(numberJumpInput.value);
            if (!Number.isInteger(value) || value < 0 || value > 1000) {
              showMessage("Escribe un número entre 0 y 1000.", true);
              numberJumpInput.focus();
              return;
            }
            const nextIndex = items.findIndex((item) => item.category === "Numbers" && item.value === value);
            if (nextIndex >= 0) {
              navigation.currentIndex = nextIndex;
              renderItem();
            }
          });
        }
        if (numberJumpInput) {
          numberJumpInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              numberJumpButton.click();
            }
          });
        }
        if (saveAudioNextButton) {
          saveAudioNextButton.addEventListener("click", async () => {
            if (!resources.hasRecordedAudio()) {
              showMessage("Graba o selecciona el audio antes de usar Guardar y siguiente.", true);
              return;
            }
            saveAudioNextButton.disabled = true;
            const saved = await resources.saveRecordedAudio();
            if (saved && navigation.currentIndex < items.length - 1) {
              navigation.currentIndex += 1;
              renderItem();
            }
          });
        }
        document.addEventListener("keydown", (event) => {
          if (event.target instanceof HTMLInputElement
            || event.target instanceof HTMLTextAreaElement
            || event.target instanceof HTMLSelectElement
            || event.altKey
            || event.ctrlKey
            || event.metaKey) {
            return;
          }
          if (event.key === "ArrowLeft" && navigation.currentIndex > 0) {
            event.preventDefault();
            navigation.currentIndex -= 1;
            renderItem();
          } else if (event.key === "ArrowRight" && navigation.currentIndex < items.length - 1) {
            event.preventDefault();
            navigation.currentIndex += 1;
            renderItem();
          }
        });
        populatePromptResourceTopics();
        renderResourceInventory();
        updatePromptPoolSummary();
        promptOutput.value = buildGamePrompt();
        copyGamePrompt.disabled = false;
        promptBuilderStatus.textContent = "Plantilla inicial lista para copiar.";
        promptBuilderForm.addEventListener("submit", generateGamePrompt);
        copyGamePrompt.addEventListener("click", copyGeneratedPrompt);
        promptResourceTopic.addEventListener("change", () => {
          updatePromptPoolSummary();
          invalidateGeneratedPrompt();
        });
        promptMechanic.addEventListener("change", invalidateGeneratedPrompt);
        promptGameName.addEventListener("input", invalidateGeneratedPrompt);
        promptRoundSize.addEventListener("input", () => {
          updatePromptPoolSummary();
          invalidateGeneratedPrompt();
        });
        promptRepeatGap.addEventListener("input", () => {
          updatePromptPoolSummary();
          invalidateGeneratedPrompt();
        });
        promptObjective.addEventListener("input", invalidateGeneratedPrompt);

        if (!("showDirectoryPicker" in window)) {
          folderStatus.textContent = "Guardado directo no disponible en este navegador; se usarán descargas.";
        }
        document.querySelectorAll(".admin-panel").forEach((panel) => {
          panel.addEventListener("toggle", () => resources.releaseRecordingSession(false));
        });
        window.addEventListener("pagehide", () => resources.releaseRecordingSession(true));
        window.addEventListener("english-time:storage-error", (event) => {
          const error = event.detail && event.detail.error;
          showMessage(`No se pudo acceder a los ajustes persistentes: ${error ? error.message : "error de almacenamiento"}`, true);
        });
        const numberCount = WORDS.numbers ? WORDS.numbers.length : 0;
        document.getElementById("word-resource-count").textContent =
          `${items.length} recursos · ${numberCount} números · imagen y pronunciación`;
        diagnostics.registerAdminServiceWorker();
        diagnostics.initializeAudioDiagnostic();
        resources.initializeBatchAudioRepair();
        resources.initializeFeedback();
        renderRewardSettings();
        resources.renderAsteroidSettings();
        renderItem();
    }

    return Object.freeze({
      initialize
    });
  }

  window.EnglishTimeAdminUI = Object.freeze({
    createController
  });
})();
