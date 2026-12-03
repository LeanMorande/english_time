// Herramienta temporal para grabar audio y guardar los recursos de cada palabra.
(() => {
  const audioVoiceMarginBeforeMs = 120;
  const audioVoiceMarginAfterMs = 160;
  const audioFadeInMs = 12;
  const audioFadeOutMs = 16;
  const gameCatalog = window.EnglishTimeGameCatalog;
  const categories = gameCatalog.topics
    .filter((topic) => topic.adminResourceLabel)
    .map((topic) => ({ key: topic.id, label: topic.adminResourceLabel }));
  const items = categories.flatMap((category) =>
    WORDS[category.key].map((item) => ({ ...item, category: category.label }))
  );
  const feedbackDetails = {
    correct: { label: "Opción correcta", idealSeconds: 1 },
    incorrect: { label: "Opción incorrecta", idealSeconds: 1 },
    win: { label: "Logro conseguido", idealSeconds: 3 },
    fail: { label: "Reintentar", idealSeconds: 3 },
    unlock: { label: "Desbloqueo", idealSeconds: 1 },
    "dashboard-music": { label: "Música del dashboard", idealSeconds: 180 }
  };

  const categoryName = document.getElementById("category-name");
  const progressLabel = document.getElementById("progress-label");
  const progressFill = document.getElementById("progress-fill");
  const wordName = document.getElementById("word-name");
  const wordTranslation = document.getElementById("word-translation");
  const imageFilename = document.getElementById("image-filename");
  const audioFilename = document.getElementById("audio-filename");
  const imageInput = document.getElementById("image-input");
  const imageOutput = document.getElementById("image-output");
  const imagePlaceholder = document.getElementById("image-placeholder");
  const imageStatus = document.getElementById("image-status");
  const audioPreview = document.getElementById("audio-preview");
  const audioStatus = document.getElementById("audio-status");
  const downloadAudioButton = document.getElementById("download-audio");
  const folderStatus = document.getElementById("folder-status");
  const message = document.getElementById("admin-message");
  const recordButton = document.getElementById("record-audio");
  const stopButton = document.getElementById("stop-audio");
  const recordIndicator = document.getElementById("record-indicator");
  const wordRecordingControls = {
    recordButton, stopButton, indicator: recordIndicator, status: audioStatus
  };
  const saveImageButton = document.getElementById("save-image");
  const saveAudioButton = document.getElementById("save-audio");
  const saveAudioNextButton = document.getElementById("save-audio-next");
  const numberJumpControls = document.getElementById("number-jump-controls");
  const numberJumpInput = document.getElementById("number-jump-input");
  const numberJumpButton = document.getElementById("number-jump-button");
  const categoryJump = document.getElementById("category-jump");
  const feedbackItems = [...document.querySelectorAll(".feedback-item")];
  const gameRewardsList = document.getElementById("game-rewards-list");
  const defaultRewardMinutes = document.getElementById("default-reward-minutes");
  const availableMinutes = document.getElementById("available-minutes");
  const rewardsStatus = document.getElementById("rewards-status");
  const asteroidAudioSettings = document.getElementById("asteroid-audio-settings");
  const alphabetAudioSettings = document.getElementById("alphabet-audio-settings");
  const asteroidRequiredGames = document.getElementById("asteroid-required-games");
  const asteroidSettingsStatus = document.getElementById("asteroid-settings-status");
  const asteroidDirectAccess = document.getElementById("asteroid-direct-access");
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
  const diagnosticRunButton = document.getElementById("run-diagnostics");
  const copyDiagnosticReport = document.getElementById("copy-diagnostic-report");
  const diagnosticStatus = document.getElementById("diagnostic-status");
  const diagnosticReport = document.getElementById("diagnostic-report");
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
    items: (WORDS[topic.id] || []).map((item) => ({
      id: item.id,
      text: item.texto,
      es: item.es || "",
      pt: item.pt || "",
      image: item.imagen || "",
      audio: item.audio || "",
      metadata: item
    }))
  }));

  let currentIndex = 0;
  let projectDirectory = null;
  let selectedImage = null;
  let recordedAudio = null;
  let imagePreviewUrl = "";
  let audioPreviewUrl = "";
  let mediaRecorder = null;
  let activeStream = null;
  let streamRequest = null;
  let activeRecordingControls = null;
  let wordAudioExists = false;
  let recordingId = 0;
  let asteroidConfigSaveQueue = Promise.resolve();
  let settings = window.EnglishTimeRewards.readSettings();
  const selectedFeedbackAudio = new Map();
  const feedbackPreviewUrls = new Map();
  const selectedAsteroidAudio = new Map();
  const asteroidPreviewUrls = new Map();

  function showMessage(text, isError) {
    message.textContent = text;
    message.classList.toggle("is-error", Boolean(isError));
  }

  function formatErrorDetail(error) {
    if (!error) {
      return "sin detalle";
    }
    if (typeof error === "string") {
      return error;
    }
    const name = typeof error.name === "string" ? error.name : "";
    const detail = typeof error.message === "string" ? error.message : "";
    return [name, detail].filter(Boolean).join(": ") || "sin detalle";
  }

  function getOrientationLabel() {
    return window.innerWidth >= window.innerHeight ? "landscape" : "portrait";
  }

  function getPwaModeLabel() {
    const installedDisplayMode = ["standalone", "fullscreen", "minimal-ui"].some((mode) => (
      window.matchMedia && window.matchMedia(`(display-mode: ${mode})`).matches
    ));
    if (navigator.standalone === true || installedDisplayMode) {
      return "PWA instalada";
    }
    return "Navegador";
  }

  function getSelectedLanguageLabel() {
    let selected = "";
    try {
      selected = window.localStorage.getItem("english-time-language-v1") || "";
    } catch (error) {
      console.warn("No se pudo leer el idioma guardado para el diagnostico.", error);
    }
    if (selected === "pt") {
      return "PT";
    }
    if (selected === "es") {
      return "ES";
    }
    const browserLanguage = navigator.language || (navigator.languages && navigator.languages[0]) || "";
    return browserLanguage.toLowerCase().startsWith("pt") ? "PT" : "ES";
  }

  async function probeHttp(path) {
    try {
      const response = await fetch(path, { cache: "no-store" });
      const contentType = response.headers.get("content-type") || "";
      return {
        ok: response.ok,
        status: response.status,
        detail: response.ok
          ? contentType
          : `HTTP ${response.status}${contentType ? ` · ${contentType}` : ""}`
      };
    } catch (error) {
      return {
        ok: false,
        status: "sin respuesta",
        detail: `HTTP/fetch falló: ${formatErrorDetail(error)}`
      };
    }
  }

  async function probeAudioPath(path, timeoutMs = 3500) {
    if (!path) {
      return {
        ok: false,
        route: "",
        resolvedRoute: "",
        loaded: false,
        reproduced: false,
        httpDetail: "Ruta no configurada",
        errorDetail: "Sin ruta",
        httpStatus: "sin ruta"
      };
    }
    const resolvedRoute = new URL(path, window.location.href).href;
    const httpPromise = probeHttp(resolvedRoute);
    const audio = new Audio(resolvedRoute);
    audio.preload = "auto";
    audio.volume = 0.2;
    let loaded = false;
    let reproduced = false;
    let errorDetail = "";

    audio.addEventListener("loadedmetadata", () => {
      loaded = true;
    }, { once: true });
    audio.addEventListener("canplay", () => {
      loaded = true;
    }, { once: true });
    audio.addEventListener("playing", () => {
      reproduced = true;
    }, { once: true });
    audio.addEventListener("error", () => {
      if (audio.error) {
        errorDetail = `MediaError ${audio.error.code}${audio.error.message ? `: ${audio.error.message}` : ""}`;
      } else {
        errorDetail = "Error de reproducción multimedia";
      }
    }, { once: true });

    let playbackResult = { kind: "timeout" };
    try {
      audio.load();
      const playRequest = audio.play();
      if (playRequest && typeof playRequest.then === "function") {
        playbackResult = await Promise.race([
          playRequest.then(
            () => ({ kind: "resolved" }),
            (error) => ({ kind: "rejected", error: formatErrorDetail(error) })
          ),
          new Promise((resolve) => window.setTimeout(() => resolve({ kind: "timeout" }), timeoutMs))
        ]);
      } else {
        playbackResult = { kind: "resolved" };
      }
    } catch (error) {
      playbackResult = { kind: "rejected", error: formatErrorDetail(error) };
    }

    await new Promise((resolve) => window.setTimeout(resolve, 180));
    const http = await httpPromise;
    loaded = loaded || audio.readyState >= 2;
    reproduced = reproduced || (!audio.paused && playbackResult.kind === "resolved");
    if (!errorDetail && playbackResult.kind === "rejected") {
      errorDetail = playbackResult.error;
    } else if (!errorDetail && playbackResult.kind === "timeout") {
      errorDetail = "La reproducción no respondió dentro del límite";
    }
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch (error) {
      errorDetail = errorDetail || formatErrorDetail(error);
    }
    return {
      ok: http.ok && loaded && reproduced,
      route: path,
      resolvedRoute,
      loaded,
      reproduced,
      httpDetail: http.detail,
      errorDetail,
      httpStatus: http.status
    };
  }

  function probeSpeech(text) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      return Promise.resolve({
        ok: false,
        detail: "speechSynthesis no disponible",
        voiceCount: 0,
        started: false,
        ended: false
      });
    }
    return new Promise((resolve) => {
      let started = false;
      let ended = false;
      let errorDetail = "";
      const voices = typeof window.speechSynthesis.getVoices === "function"
        ? window.speechSynthesis.getVoices()
        : [];
      const englishVoice = voices.find((voice) => /^en(-|$)/i.test(voice.lang || ""));
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.88;
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      let settled = false;
      const finish = () => {
        if (settled) {
          return;
        }
        settled = true;
        window.clearTimeout(timeoutId);
        resolve({
          ok: started || ended,
          detail: errorDetail
            || (ended ? "inicio y final confirmados" : started ? "inicio confirmado" : "no confirmó reproducción"),
          voiceCount: voices.length,
          englishVoice: englishVoice ? `${englishVoice.name} (${englishVoice.lang})` : "",
          started,
          ended
        });
      };
      utterance.addEventListener("start", () => {
        started = true;
      }, { once: true });
      utterance.addEventListener("end", () => {
        ended = true;
        window.setTimeout(finish, 80);
      }, { once: true });
      utterance.addEventListener("error", (event) => {
        errorDetail = `SpeechSynthesisError${event && event.error ? `: ${event.error}` : ""}`;
        finish();
      }, { once: true });
      const timeoutId = window.setTimeout(finish, 2600);
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      } catch (error) {
        errorDetail = formatErrorDetail(error);
        finish();
      }
    });
  }

  function formatAudioProbe(probe) {
    const parts = [
      `ruta=${probe.route || "(sin ruta)"}`,
      `HTTP=${probe.httpStatus}`,
      `carga=${probe.loaded ? "cargada" : "no cargada"}`,
      `reproduccion=${probe.reproduced ? "iniciada" : "no iniciada"}`
    ];
    if (probe.errorDetail) {
      parts.push(`detalle=${probe.errorDetail}`);
    }
    if (probe.httpDetail) {
      parts.push(`respuesta=${probe.httpDetail}`);
    }
    return parts.join(" · ");
  }

  async function testAudioSample(label, path, fallbackText, compoundParts = []) {
    if (!path) {
      if (fallbackText) {
        const speech = await probeSpeech(fallbackText);
        return `${label}: FALLÓ SIN RUTA · ruta=(sin ruta) · voz=${speech.detail} · voces=${speech.voiceCount}`;
      }
      return `${label}: FALLÓ SIN RUTA · ruta=(sin ruta)`;
    }
    const direct = await probeAudioPath(path);
    if (direct.ok) {
      return `${label}: OK ARCHIVO · ${formatAudioProbe(direct)}`;
    }
    if (compoundParts.length) {
      const parts = [];
      let allPartsLoaded = true;
      for (const partPath of compoundParts) {
        const part = await probeAudioPath(partPath);
        parts.push(part);
        allPartsLoaded = allPartsLoaded && part.ok;
      }
      if (allPartsLoaded) {
        return `${label}: FALLBACK ENCADENADO · compuesto=${direct.route} falló (HTTP=${direct.httpStatus} · ${direct.errorDetail || direct.httpDetail}) · partes=${parts.map((part) => part.route).join("+")} OK`;
      }
    }
    if (fallbackText) {
      const speech = await probeSpeech(fallbackText);
      if (speech.ok) {
        return `${label}: FALLBACK VOZ ROBÓTICA · archivo=${direct.route} falló (HTTP=${direct.httpStatus} · ${direct.errorDetail || direct.httpDetail}) · voz=${speech.detail}${speech.englishVoice ? ` · voz inglesa=${speech.englishVoice}` : ""} · voces=${speech.voiceCount}`;
      }
      return `${label}: FALLÓ · ${formatAudioProbe(direct)} · voz=${speech.detail} · voces=${speech.voiceCount}`;
    }
    return `${label}: FALLÓ · ${formatAudioProbe(direct)}`;
  }

  async function getServiceWorkerReport() {
    if (!("serviceWorker" in navigator)) {
      return "Service Worker=no disponible";
    }
    const parts = [];
    try {
      const registrations = typeof navigator.serviceWorker.getRegistrations === "function"
        ? await navigator.serviceWorker.getRegistrations()
        : [];
      if (!registrations.length) {
        parts.push("registro=sin registro activo");
      } else {
        const registrationDetails = registrations.map((registration) => {
          const states = [
            registration.active ? `active=${registration.active.state}` : "active=ninguno",
            registration.waiting ? `waiting=${registration.waiting.state}` : "waiting=ninguno",
            registration.installing ? `installing=${registration.installing.state}` : "installing=ninguno"
          ];
          return `scope=${registration.scope} · ${states.join(" · ")}`;
        });
        parts.push(`registro=${registrationDetails.join(" | ")}`);
      }
    } catch (error) {
      parts.push(`registro=error: ${formatErrorDetail(error)}`);
    }
    parts.push(
      navigator.serviceWorker.controller
        ? `controlador=${navigator.serviceWorker.controller.state}`
        : "controlador=ninguno"
    );
    let cacheNames = [];
    try {
      cacheNames = await caches.keys();
    } catch (error) {
      parts.push(`cache=error: ${formatErrorDetail(error)}`);
    }
    if (!cacheNames.length) {
      parts.push("caches=ninguno");
    } else {
      parts.push(`caches=${cacheNames.sort().join(", ")}`);
    }
    return `Service Worker · ${parts.join(" · ")}`;
  }

  function getAdminLayoutReport() {
    const reportLines = [];
    const headerElements = [
      ["marca", document.querySelector(".admin-brand")],
      ["encabezado", document.querySelector(".admin-heading")],
      ["volver", document.querySelector(".admin-home-link")]
    ].map(([label, element]) => {
      if (!element) {
        return null;
      }
      const rect = element.getBoundingClientRect();
      return rect.width || rect.height ? { label, rect } : null;
    }).filter(Boolean);
    const overlaps = [];
    for (let index = 0; index < headerElements.length; index += 1) {
      for (let compareIndex = index + 1; compareIndex < headerElements.length; compareIndex += 1) {
        const left = headerElements[index];
        const right = headerElements[compareIndex];
        if (left.rect.left < right.rect.right
          && left.rect.right > right.rect.left
          && left.rect.top < right.rect.bottom
          && left.rect.bottom > right.rect.top) {
          overlaps.push(`${left.label} con ${right.label}`);
        }
      }
    }
    reportLines.push(overlaps.length
      ? `UI/Admin cabecera: solapamiento detectado · ${overlaps.join(", ")}`
      : "UI/Admin cabecera: sin solapamientos detectados");

    const overflowElements = [
      ["admin-main", document.querySelector(".admin-main")],
      ["admin-intro", document.querySelector(".admin-intro")],
      ["diagnostico", document.querySelector(".diagnostics-panel")],
      ["reporte", document.getElementById("diagnostic-report")]
    ].filter(([, element]) => element).filter(([, element]) => (
      element.scrollWidth > element.clientWidth + 1
    ));
    reportLines.push(overflowElements.length
      ? `UI/Admin bloques: desborde detectado · ${overflowElements.map(([label]) => label).join(", ")}`
      : "UI/Admin bloques: sin desbordes detectados");

    if (document.documentElement.scrollWidth > window.innerWidth + 1) {
      reportLines.push(`UI/Admin documento: desborde horizontal · ${document.documentElement.scrollWidth}px > ${window.innerWidth}px`);
    } else {
      reportLines.push("UI/Admin documento: sin desborde horizontal");
    }

    let mainSnapshot = null;
    try {
      mainSnapshot = JSON.parse(window.sessionStorage.getItem("english-time-main-layout-v1") || "null");
    } catch (error) {
      mainSnapshot = null;
    }
    if (mainSnapshot) {
      const mainHeader = mainSnapshot.headerOverlaps && mainSnapshot.headerOverlaps.length
        ? `solapamientos · ${mainSnapshot.headerOverlaps.join(", ")}`
        : "sin solapamientos";
      const mainOverflow = mainSnapshot.overflowElements && mainSnapshot.overflowElements.length
        ? `desbordes · ${mainSnapshot.overflowElements.map((entry) => entry.label).join(", ")}`
        : "sin desbordes";
      reportLines.push(`UI/App anterior: ${mainHeader} · ${mainOverflow}`);
      reportLines.push(`UI/App anterior tamaño: ${mainSnapshot.innerWidth}x${mainSnapshot.innerHeight} · DPR ${mainSnapshot.devicePixelRatio} · documentWidth=${mainSnapshot.documentScrollWidth}px`);
    } else {
      reportLines.push("UI/App anterior: no disponible (abre Admin desde ENGLISH TIME para guardar la captura)");
    }
    return reportLines;
  }

  function getProgressReport() {
    const settings = window.EnglishTimeRewards.readSettings();
    const snapshot = window.EnglishTimeRewards.getPracticeStateSnapshot();
    const parentSettings = window.EnglishTimeRewards.readParentSettings();
    const topicNames = Object.fromEntries(
      (window.EnglishTimeGameCatalog.topics || []).map((topic) => [topic.id, topic.title])
    );
    const gameNames = Object.fromEntries(
      (window.EnglishTimeGameCatalog.games || []).map((game) => [game.id, game.title])
    );
    const completedPractices = snapshot.completedPractices.map((section) => topicNames[section] || section);
    const completedGames = snapshot.completedGames.map((gameId) => gameNames[gameId] || gameId);
    const unlockedGames = snapshot.practiceUnlockedGames.map((gameId) => gameNames[gameId] || gameId);
    const retryGames = snapshot.retryRequiredGames.map((gameId) => gameNames[gameId] || gameId);
    const requiredGames = Object.entries(snapshot.required).map(([gameId, section]) => (
      `${gameNames[gameId] || gameId} -> ${topicNames[section] || section}`
    ));
    const progressEntries = Object.entries(snapshot.progress).map(([section, itemIds]) => (
      `${topicNames[section] || section}: ${itemIds.length} item(s)`
    ));
    let selectedTopic = "";
    try {
      selectedTopic = window.localStorage.getItem("english-time-selected-topic-v1") || "";
    } catch (error) {
      selectedTopic = "";
    }
    const lines = [
      `Progreso/minutos disponibles=${settings.availableMinutes}`,
      `Progreso/minutos base=${settings.defaultMinutes}`,
      `Progreso/prácticas completadas=${completedPractices.length ? completedPractices.join(", ") : "ninguna"}`,
      `Progreso/juegos completados=${completedGames.length ? completedGames.join(", ") : "ninguno"}`,
      `Progreso/juegos desbloqueados por práctica=${unlockedGames.length ? unlockedGames.join(", ") : "ninguno"}`,
      `Progreso/juegos que requieren reintento=${retryGames.length ? retryGames.join(", ") : "ninguno"}`,
      `Progreso/requisitos actuales=${requiredGames.length ? requiredGames.join(" | ") : "ninguno"}`,
      `Progreso/progreso parcial=${progressEntries.length ? progressEntries.join(" | ") : "ninguno"}`,
      `Progreso/tema seleccionado=${selectedTopic || "ninguno"}`,
      `Progreso/actualizado=${snapshot.updatedAt ? new Date(snapshot.updatedAt).toISOString() : "sin fecha"}`,
      `Progreso/ajustes familiares=temas habilitados ${parentSettings.enabledSections.length}/${(window.EnglishTimeGameCatalog.topics || []).length}; temas requeridos ${parentSettings.requiredTopicCount}`
    ];
    return lines;
  }

  async function buildDiagnosticReport() {
    const muteEnabled = window.EnglishTimeRewards.readDashboardMuteState();
    const settings = window.EnglishTimeRewards.readSettings();
    const language = getSelectedLanguageLabel();
    const pwaMode = getPwaModeLabel();
    const lines = [
      "ENGLISH TIME - REPORTE DE DIAGNÓSTICO",
      `Fecha=${new Date().toISOString()}`,
      "",
      "ENTORNO Y PANTALLA",
      `userAgent=${navigator.userAgent}`,
      `plataforma=${navigator.platform || "no disponible"}`,
      `pantalla=${window.innerWidth}x${window.innerHeight}`,
      `devicePixelRatio=${window.devicePixelRatio || 1}`,
      `orientacion=${getOrientationLabel()}`,
      `idioma=${language}`,
      `modo=${pwaMode}`
    ];

    lines.push("", "SERVICE WORKER Y CACHÉ");
    lines.push(await getServiceWorkerReport());

    lines.push("", "AUDIO");
    lines.push(`Mute/música=${muteEnabled ? "silenciado" : "activo o no silenciado"} · volumen dashboard=${muteEnabled ? "0%" : "40%"}`);
    const voiceProbe = await probeSpeech("Hello");
    lines.push(
      `SpeechSynthesis=${"speechSynthesis" in window ? "disponible" : "no disponible"} · prueba=${voiceProbe.detail} · voces=${voiceProbe.voiceCount}${voiceProbe.englishVoice ? ` · voz inglesa=${voiceProbe.englishVoice}` : ""}`
    );

    const musicPath = settings.feedbackAudios["dashboard-music"] || "";
    lines.push(await testAudioSample("Música de fondo", musicPath, "", []));
    const greeting = WORDS.greetings.find((item) => item.id === "hello");
    lines.push(await testAudioSample("Greetings/Hello", greeting ? greeting.audio : "audio/hello.webm", "Hello"));
    const monday = WORDS.days.find((item) => item.id === "monday");
    lines.push(await testAudioSample("Days/Monday", monday ? monday.audio : "audio/monday.webm", "Monday"));
    const letterA = WORDS.alphabet.find((item) => item.texto === "A");
    const letterAPath = settings.asteroid.audioMap.letterA
      || (letterA ? letterA.audio : "audio/letters/a.webm");
    lines.push(await testAudioSample("Alphabet/A", letterAPath, "A"));
    const numberSeven = WORDS.numbers.find((item) => item.value === 7);
    lines.push(await testAudioSample("Numbers unitario/7", numberSeven ? numberSeven.audio : "audio/numbers/7.webm", "Seven"));
    const numberFortyTwo = WORDS.numbers.find((item) => item.value === 42);
    lines.push(await testAudioSample(
      "Numbers compuesto/42",
      numberFortyTwo ? numberFortyTwo.audio : "audio/numbers/42.webm",
      "Forty two",
      ["audio/numbers/40.webm", "audio/numbers/2.webm"]
    ));

    lines.push("", "PROGRESO Y CONFIGURACIÓN");
    lines.push(...getProgressReport());

    lines.push("", "UI Y DESBORDES");
    lines.push(...getAdminLayoutReport());
    return lines.join("\n");
  }

  async function copyDiagnosticReportToClipboard() {
    if (!diagnosticReport.value) {
      return;
    }
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(diagnosticReport.value);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }
    if (!copied) {
      diagnosticReport.focus();
      diagnosticReport.select();
      try {
        copied = typeof document.execCommand === "function"
          && document.execCommand("copy");
      } catch (error) {
        copied = false;
      }
    }
    diagnosticStatus.textContent = copied
      ? "Reporte copiado al portapapeles."
      : "No se pudo copiar automáticamente. Selecciona el texto y cópialo manualmente.";
    diagnosticStatus.classList.toggle("is-error", !copied);
  }

  function revokePreview(url) {
    if (url) {
      URL.revokeObjectURL(url);
    }
  }

  async function checkAsteroidFiles() {
    if (!projectDirectory) {
      return;
    }
    for (const definition of [...asteroidAudioDefinitions, ...alphabetAudioDefinitions]) {
      const path = settings.asteroid.audioMap[definition.id];
      if (!path) {
        continue;
      }
      const container = definition.id.startsWith("letter") ? alphabetAudioSettings : asteroidAudioSettings;
      const status = container.querySelector(
        `[data-audio-id="${definition.id}"] .feedback-status`
      );
      const slotState = container.querySelector(
        `[data-audio-id="${definition.id}"] .audio-slot-state`
      );
      try {
        await getProjectFile(path, false);
        status.textContent = `Activo desde el archivo ${path}`;
        status.classList.remove("is-error");
        slotState.classList.remove("is-error");
        slotState.classList.add("is-active");
        slotState.textContent = "Activo · archivo";
      } catch (error) {
        if (error.name === "NotFoundError") {
          status.textContent = `Configurado, pero falta el archivo ${path}`;
          status.classList.add("is-error");
          slotState.classList.add("is-error");
          slotState.classList.remove("is-active");
          slotState.textContent = "Revisar";
        } else {
          throw error;
        }
      }
    }
  }

  function clearImagePreview() {
    revokePreview(imagePreviewUrl);
    imagePreviewUrl = "";
    imageOutput.removeAttribute("src");
    imageOutput.hidden = true;
    imagePlaceholder.hidden = false;
  }

  function setImagePreview(blob) {
    clearImagePreview();
    imagePreviewUrl = URL.createObjectURL(blob);
    imageOutput.src = imagePreviewUrl;
    imageOutput.hidden = false;
    imagePlaceholder.hidden = true;
  }

  function clearAudioPreview() {
    audioPreview.pause();
    audioPreview.removeAttribute("src");
    audioPreview.load();
    revokePreview(audioPreviewUrl);
    audioPreviewUrl = "";
    audioPreview.hidden = true;
  }

  function setAudioPreview(blob) {
    clearAudioPreview();
    audioPreviewUrl = URL.createObjectURL(blob);
    audioPreview.src = audioPreviewUrl;
    audioPreview.hidden = false;
    audioPreview.load();
  }

  function stopTracks() {
    if (activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
      activeStream = null;
    }
  }

  function recordingPanelOpen() {
    return [...document.querySelectorAll(".admin-panel[open]")].some((panel) => (
      panel.contains(recordButton)
      || panel.contains(asteroidAudioSettings)
      || panel.querySelector('[data-feedback="unlock"]')
    ));
  }

  function releaseRecordingSession(force) {
    if (!force && recordingPanelOpen()) return;
    if (activeRecordingControls) discardRecording();
    stopTracks();
  }

  function discardRecording() {
    recordingId += 1;
    if (activeRecordingControls) updateRecordingControls(false, activeRecordingControls);
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
    mediaRecorder = null;
    activeRecordingControls = null;
    stopButton.hidden = true;
    recordIndicator.hidden = true;
    recordButton.disabled = false;
  }

  function updateRecordingControls(isRecording, controls) {
    if (controls.stopButton) {
      controls.recordButton.disabled = isRecording;
      controls.stopButton.hidden = !isRecording;
    } else {
      controls.recordButton.disabled = false;
      controls.recordButton.textContent = isRecording ? "Detener" : "Grabar";
    }
    controls.indicator.hidden = !isRecording;
  }

  function recordingFile(blob, mimeType) {
    return new File([blob], "recording.webm", { type: mimeType });
  }

  function normalizeBuffer(buffer) {
    let peak = 0;
    let sumSquares = 0;
    let sampleCount = 0;
    for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
      const samples = buffer.getChannelData(channel);
      for (let index = 0; index < samples.length; index += 1) {
        const amplitude = Math.abs(samples[index]);
        peak = Math.max(peak, amplitude);
        sumSquares += samples[index] * samples[index];
        sampleCount += 1;
      }
    }
    if (peak === 0) {
      return;
    }

    const rms = sampleCount ? Math.sqrt(sumSquares / sampleCount) : 0;
    const targetRms = Math.pow(10, -18 / 20);
    const targetPeak = Math.pow(10, -3 / 20);
    const rmsGain = rms > 0 ? targetRms / rms : 1;
    const gain = Math.min(rmsGain, targetPeak / peak, 4);
    for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
      const samples = buffer.getChannelData(channel);
      for (let index = 0; index < samples.length; index += 1) {
        samples[index] = Math.max(-1, Math.min(1, samples[index] * gain));
      }
    }
  }

  function applyMicroFades(buffer) {
    const fadeInFrames = Math.min(
      buffer.length,
      Math.max(1, Math.floor(buffer.sampleRate * audioFadeInMs / 1000))
    );
    const fadeOutFrames = Math.min(
      buffer.length,
      Math.max(1, Math.floor(buffer.sampleRate * audioFadeOutMs / 1000))
    );
    for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
      const samples = buffer.getChannelData(channel);
      for (let index = 0; index < buffer.length; index += 1) {
        let gain = 1;
        if (index < fadeInFrames) {
          gain = fadeInFrames === 1 ? 1 : index / (fadeInFrames - 1);
        }
        const fromEnd = buffer.length - 1 - index;
        if (fromEnd < fadeOutFrames) {
          const outGain = fadeOutFrames === 1 ? 1 : fromEnd / (fadeOutFrames - 1);
          gain = Math.min(gain, outGain);
        }
        samples[index] *= gain;
      }
    }
  }

  async function cleanRecording(trimmed) {
    const OfflineAudioContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const notes = [];
    let cleaned = trimmed;
    if (OfflineAudioContext) {
      try {
        const offline = new OfflineAudioContext(
          trimmed.numberOfChannels,
          trimmed.length,
          trimmed.sampleRate
        );
        const source = offline.createBufferSource();
        source.buffer = trimmed;
        let lastNode = source;

        if (typeof offline.createBiquadFilter === "function") {
          const highPass = offline.createBiquadFilter();
          highPass.type = "highpass";
          highPass.frequency.value = 80;
          highPass.Q.value = 0.707;
          lastNode.connect(highPass);
          lastNode = highPass;
          notes.push("pasa-altos suave");
        } else {
          notes.push("sin filtro pasa-altos");
        }

        if (typeof offline.createDynamicsCompressor === "function") {
          const compressor = offline.createDynamicsCompressor();
          compressor.threshold.value = -24;
          compressor.knee.value = 18;
          compressor.ratio.value = 3;
          compressor.attack.value = 0.008;
          compressor.release.value = 0.18;
          lastNode.connect(compressor);
          lastNode = compressor;
          notes.push("compresión moderada");
        } else {
          notes.push("sin compresor");
        }

        lastNode.connect(offline.destination);
        source.start(0);
        cleaned = await offline.startRendering();
      } catch (error) {
        notes.length = 0;
        notes.push("procesamiento no disponible; respaldo recortado sin efectos");
        cleaned = trimmed;
      }
    } else {
      notes.push("procesamiento no disponible; respaldo recortado sin efectos");
    }

    normalizeBuffer(cleaned);
    applyMicroFades(cleaned);
    notes.push(
      `colchón de borde ${audioVoiceMarginBeforeMs}/${audioVoiceMarginAfterMs} ms, volumen nivelado y bordes suavizados`
    );
    return {
      buffer: cleaned,
      note: notes.join(", ")
    };
  }

  async function encodeBuffer(context, buffer, mimeType) {
    const destination = context.createMediaStreamDestination();
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(destination);
    await context.resume();
    try {
      return await new Promise((resolve, reject) => {
        const recorder = new MediaRecorder(destination.stream, { mimeType });
        const chunks = [];
        recorder.addEventListener("dataavailable", (event) => {
          if (event.data.size > 0) chunks.push(event.data);
        });
        recorder.addEventListener("error", (event) => {
          reject(event.error || new Error("No se pudo codificar el audio procesado."));
        }, { once: true });
        recorder.addEventListener("stop", () => {
          if (chunks.length) resolve(new Blob(chunks, { type: mimeType }));
          else reject(new Error("No se pudo codificar el audio procesado."));
        }, { once: true });
        source.addEventListener("ended", () => {
          if (recorder.state === "recording") recorder.stop();
        }, { once: true });
        recorder.start();
        source.start();
      });
    } finally {
      destination.stream.getTracks().forEach((track) => track.stop());
    }
  }

  async function trimRecording(blob, mimeType) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      throw new Error("Este navegador no permite recortar el audio grabado.");
    }

    const context = new AudioContext();
    try {
      const decoded = await context.decodeAudioData(await blob.arrayBuffer());
      const frameSize = Math.max(1, Math.floor(decoded.sampleRate * 0.005));
      let firstActive = -1;
      let lastActive = -1;
      let peak = 0;
      for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
        const samples = decoded.getChannelData(channel);
        for (let index = 0; index < decoded.length; index += 1) {
          peak = Math.max(peak, Math.abs(samples[index]));
        }
      }
      if (peak < 0.001) {
        throw new Error("No se detectó voz; comprueba el micrófono e inténtalo otra vez.");
      }
      const threshold = Math.max(0.0025, Math.min(0.012, peak * 0.045));
      for (let frame = 0; frame < decoded.length; frame += frameSize) {
        const end = Math.min(decoded.length, frame + frameSize);
        let sumSquares = 0;
        let sampleCount = 0;
        for (let sample = frame; sample < end; sample += 1) {
          let framePeak = 0;
          for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
            framePeak = Math.max(framePeak, Math.abs(decoded.getChannelData(channel)[sample]));
          }
          sumSquares += framePeak * framePeak;
          sampleCount += 1;
        }
        if (Math.sqrt(sumSquares / Math.max(1, sampleCount)) >= threshold) {
          if (firstActive < 0) firstActive = frame;
          lastActive = end;
        }
      }
      if (firstActive < 0) {
        throw new Error("No se detectó voz; comprueba el micrófono e inténtalo otra vez.");
      }

      const marginBefore = Math.floor(decoded.sampleRate * audioVoiceMarginBeforeMs / 1000);
      const marginAfter = Math.floor(decoded.sampleRate * audioVoiceMarginAfterMs / 1000);
      const start = Math.max(0, firstActive - marginBefore);
      const end = Math.min(decoded.length, lastActive + marginAfter);
      const trimmed = context.createBuffer(decoded.numberOfChannels, end - start, decoded.sampleRate);
      for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
        trimmed.getChannelData(channel).set(decoded.getChannelData(channel).subarray(start, end));
      }
      const result = await cleanRecording(trimmed);
      return {
        blob: await encodeBuffer(context, result.buffer, mimeType),
        note: result.note
      };
    } finally {
      await context.close();
    }
  }

  async function recordingStream() {
    if (activeStream && activeStream.getTracks().some((track) => track.readyState === "live")) {
      return activeStream;
    }
    if (!streamRequest) {
      streamRequest = navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        activeStream = stream;
        return stream;
      }).finally(() => {
        streamRequest = null;
      });
    }
    return streamRequest;
  }

  async function startSharedRecording(onRecording, controls) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !("MediaRecorder" in window)) {
      showMessage("Este navegador no permite grabar audio. Prueba con Chrome o Edge actualizado.", true);
      return;
    }
    if ((mediaRecorder && mediaRecorder.state === "recording") || streamRequest) {
      showMessage("Detén la grabación actual antes de iniciar otra.", true);
      return;
    }

    const mimeType = ["audio/webm;codecs=opus", "audio/webm"]
      .find((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) {
      showMessage("El navegador no puede grabar en WebM. Prueba con Chrome o Edge actualizado.", true);
      return;
    }

    controls.recordButton.disabled = true;
    try {
      const stream = await recordingStream();
      if (!recordingPanelOpen()) {
        stopTracks();
        throw new Error("Mantén abierto el panel de grabación para usar el micrófono.");
      }
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorder = recorder;
      activeRecordingControls = controls;
      const thisRecording = ++recordingId;
      const chunks = [];
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      });
      recorder.addEventListener("stop", async () => {
        if (thisRecording !== recordingId) return;
        mediaRecorder = null;
        activeRecordingControls = null;
        updateRecordingControls(false, controls);
        const capture = new Blob(chunks, { type: mimeType });
        if (capture.size === 0) {
          showMessage("La grabación quedó vacía. Inténtalo otra vez.", true);
          return;
        }
        try {
          const processed = await trimRecording(capture, mimeType);
          await onRecording(recordingFile(processed.blob, mimeType), processed.note);
        } catch (error) {
          if (controls.status) {
            controls.status.textContent = error.message;
            controls.status.classList.add("is-error");
          }
          showMessage(`No se pudo procesar la grabación: ${error.message}`, true);
        }
      }, { once: true });
      recorder.addEventListener("error", (event) => {
        if (thisRecording !== recordingId) return;
        mediaRecorder = null;
        activeRecordingControls = null;
        updateRecordingControls(false, controls);
        const error = event.error || new Error("error del micrófono");
        showMessage(`Falló la grabación: ${error.message}`, true);
      }, { once: true });
      recorder.start();
      updateRecordingControls(true, controls);
      showMessage("Grabando. Pulsa Detener cuando termines.", false);
    } catch (error) {
      updateRecordingControls(false, controls);
      showMessage(`No se pudo acceder al micrófono: ${error.message}`, true);
    }
  }

  function stopSharedRecording(controls) {
    if (mediaRecorder && mediaRecorder.state === "recording"
      && (!controls || controls === activeRecordingControls)) {
      mediaRecorder.stop();
    }
  }

  async function getProjectFile(path, createFolders) {
    const segments = path.split("/");
    const filename = segments.pop();
    let directory = projectDirectory;
    for (const segment of segments) {
      directory = await directory.getDirectoryHandle(segment, { create: Boolean(createFolders) });
    }
    return directory.getFileHandle(filename, { create: Boolean(createFolders) });
  }

  function backupCategoryForPath(path) {
    const segments = path.split("/");
    if (segments[1] === "numbers") return "numbers";
    if (segments[1] === "letters") return "letters";
    if (segments[1] === "feedback") return "feedback";
    if (segments[1] === "asteroid") return "asteroid";
    const item = items.find((candidate) => candidate.audio === path);
    if (!item) return "words";
    if (item.category === "Greetings") return "greetings";
    if (item.category === "Days of the week") return "days";
    if (item.category === "Months") return "months";
    if (item.category === "Alphabet") return "letters";
    if (item.category === "Numbers") return "numbers";
    return "words";
  }

  async function backupExistingProjectAudio(path) {
    if (!projectDirectory || !path.startsWith("audio/")) {
      return false;
    }
    let activeHandle;
    try {
      activeHandle = await getProjectFile(path, false);
    } catch (error) {
      if (error.name === "NotFoundError") return false;
      throw error;
    }
    const filename = path.split("/").pop();
    const backupPath = `audio/backup/${backupCategoryForPath(path)}/${filename}`;
    try {
      await getProjectFile(backupPath, false);
      return true;
    } catch (error) {
      if (error.name !== "NotFoundError") {
        throw error;
      }
    }
    const activeFile = await activeHandle.getFile();
    const backupHandle = await getProjectFile(backupPath, true);
    const writable = await backupHandle.createWritable();
    try {
      await writable.write(activeFile);
    } finally {
      await writable.close();
    }
    return true;
  }

  async function checkStoredFile(path, onFound, onMissing) {
    try {
      const handle = await getProjectFile(path, false);
      const file = await handle.getFile();
      onFound(file);
    } catch (error) {
      if (error.name === "NotFoundError") {
        onMissing();
        return;
      }
      throw error;
    }
  }

  function updateFeedbackStatus(item, prefix) {
    const audio = item.querySelector(".feedback-preview");
    const status = item.querySelector(".feedback-status");
    if (Number.isFinite(audio.duration)) {
      const idealSeconds = feedbackDetails[item.dataset.feedback].idealSeconds;
      const lengthNote = audio.duration > idealSeconds * 1.5 ? " · más largo de lo recomendado" : "";
      status.textContent = `${prefix} · ${audio.duration.toFixed(1)} s${lengthNote}`;
    } else {
      status.textContent = prefix;
    }
  }

  function initializeFeedback() {
    feedbackItems.forEach((item) => {
      const eventId = item.dataset.feedback;
      const audio = item.querySelector(".feedback-preview");
      const input = item.querySelector(".feedback-input");
      const saveButton = item.querySelector(".feedback-save");
      const testButton = item.querySelector(".feedback-test");
      const clearButton = item.querySelector(".feedback-clear");
      const status = item.querySelector(".feedback-status");
      const assignedPath = settings.feedbackAudios[eventId];
      if (clearButton) {
        clearButton.disabled = !assignedPath;
        clearButton.addEventListener("click", () => clearFeedbackAudio(item));
      }
      const recordingControls = eventId === "unlock" ? {
        recordButton: item.querySelector(".unlock-record-button"),
        stopButton: item.querySelector(".unlock-stop-button"),
        downloadButton: item.querySelector(".unlock-download-button"),
        indicator: item.querySelector(".unlock-record-indicator"),
        status
      } : null;

      audio.addEventListener("loadedmetadata", () => {
        const activePath = settings.feedbackAudios[eventId];
        const prefix = selectedFeedbackAudio.has(eventId)
          ? `Pendiente en sesión; audio activo: ${activePath || "ninguno"}`
          : `Activo desde el archivo ${activePath || "sin asignar"}`;
        updateFeedbackStatus(item, prefix);
      });
      audio.addEventListener("error", () => {
        if (audio.getAttribute("src")) {
          status.textContent = selectedFeedbackAudio.has(eventId)
            ? "No se pudo previsualizar; comprueba el formato o prueba en Chrome/Edge."
            : "No se pudo abrir; comprueba el archivo en audio/feedback/";
          status.classList.add("is-error");
        }
      });

      if (assignedPath) {
        audio.src = assignedPath;
        audio.hidden = false;
        audio.load();
        status.textContent = `Configurado en ${assignedPath}; comprueba la carpeta del proyecto`;
      }

      input.addEventListener("change", () => {
        const file = input.files[0];
        if (!file) {
          return;
        }
        setFeedbackAudio(item, file);
      });

      testButton.addEventListener("click", async () => {
        if (!audio.getAttribute("src")) {
          status.textContent = "Selecciona un audio antes de probarlo.";
          return;
        }
        try {
          audio.pause();
          audio.currentTime = 0;
          await audio.play();
          status.classList.remove("is-error");
          const activePath = settings.feedbackAudios[eventId];
          const prefix = selectedFeedbackAudio.has(eventId)
            ? `Prueba en curso; pendiente en sesión. Audio activo: ${activePath || "ninguno"}`
            : `Prueba en curso; audio activo: ${activePath || "ninguno"}`;
          updateFeedbackStatus(item, prefix);
        } catch (error) {
          status.textContent = `No se pudo reproducir: ${error.message}`;
          status.classList.add("is-error");
        }
      });

      saveButton.addEventListener("click", () => saveFeedbackAudio(item));
      if (recordingControls) {
        recordingControls.recordButton.addEventListener("click", () => {
          startSharedRecording((file, note) => {
            setFeedbackAudio(item, file);
            const activePath = settings.feedbackAudios[eventId];
            status.textContent = `Grabación de sesión procesada (${note}); pruébala. Audio activo: ${activePath || "ninguno"}.`;
          }, recordingControls);
        });
        recordingControls.stopButton.addEventListener("click", () => {
          stopSharedRecording(recordingControls);
        });
        recordingControls.downloadButton.addEventListener("click", () => {
          const file = selectedFeedbackAudio.get(eventId);
          if (file) downloadFile(`audio/feedback/${eventId}.${audioExtension(file)}`, file);
        });
      }
    });
  }

  function setFeedbackAudio(item, file) {
    const eventId = item.dataset.feedback;
    const audio = item.querySelector(".feedback-preview");
    const saveButton = item.querySelector(".feedback-save");
    const status = item.querySelector(".feedback-status");
    selectedFeedbackAudio.set(eventId, file);
    revokePreview(feedbackPreviewUrls.get(eventId));
    const previewUrl = URL.createObjectURL(file);
    feedbackPreviewUrls.set(eventId, previewUrl);
    audio.src = previewUrl;
    audio.hidden = false;
    audio.load();
    saveButton.disabled = false;
    status.classList.remove("is-error");
    const activePath = settings.feedbackAudios[eventId];
    status.textContent = activePath
      ? `Pendiente en sesión; el audio activo sigue en ${activePath}`
      : `Pendiente en sesión; aún no hay audio activo (${file.name})`;
    if (eventId === "unlock") {
      item.querySelector(".unlock-download-button").disabled = false;
    }
  }

  function createAsteroidAudioItem(definition, assignedPath) {
    const item = document.createElement("section");
    item.className = `feedback-item asteroid-audio-item${definition.id.startsWith("letter") ? " letter-audio-item" : ""}`;
    item.dataset.audioId = definition.id;

    const title = document.createElement("div");
    title.className = "feedback-title";
    const icon = document.createElement("span");
    icon.textContent = definition.icon;
    icon.setAttribute("aria-hidden", "true");
    const label = document.createElement("h3");
    label.textContent = definition.label;
    const slotState = document.createElement("span");
    slotState.className = "audio-slot-state";
    slotState.textContent = assignedPath ? "Configurado" : "Sin audio";
    title.append(icon, label, slotState);

    const audio = document.createElement("audio");
    audio.className = "feedback-preview";
    audio.preload = "none";
    audio.hidden = !assignedPath;
    const status = document.createElement("p");
    status.className = "feedback-status";
    status.textContent = assignedPath
      ? `Configurado en ${assignedPath}; comprueba la carpeta del proyecto`
      : "Opcional · sin audio";
    const input = document.createElement("input");
    input.className = "feedback-input asteroid-audio-input";
    input.type = "file";
    input.accept = "audio/*,.webm,.ogg,.mp3,.m4a,.mp4,.wav,.aac";
    input.id = `asteroid-audio-${definition.id}`;
    const actions = document.createElement("div");
    actions.className = "feedback-actions";
    const choose = document.createElement("label");
    choose.className = "file-label";
    choose.htmlFor = input.id;
    choose.textContent = "Elegir audio";
    const test = document.createElement("button");
    test.className = "secondary-button asteroid-audio-test";
    test.type = "button";
    test.textContent = "Probar";
    const clear = document.createElement("button");
    clear.className = "secondary-button asteroid-audio-clear";
    clear.type = "button";
    clear.textContent = "Quitar";
    const download = document.createElement("button");
    download.className = "secondary-button asteroid-audio-download";
    download.type = "button";
    download.textContent = "Descargar";
    download.disabled = true;
    const record = document.createElement("button");
    record.className = "record-button asteroid-audio-record";
    record.type = "button";
    record.textContent = "Grabar";
    const indicator = document.createElement("span");
    indicator.className = "asteroid-audio-recording";
    indicator.textContent = "Grabando…";
    indicator.hidden = true;
    actions.append(choose, test, record, clear, download);
    item.append(title, audio, input, actions, indicator, status);
    const controls = { recordButton: record, indicator, status };

    if (assignedPath) {
      audio.src = assignedPath;
      audio.addEventListener("error", () => {
        status.textContent = `No se pudo abrir ${assignedPath}; comprueba el archivo.`;
        status.classList.add("is-error");
        setSlotState("error", "Revisar");
      });
    }

    const setSlotState = (state, text) => {
      slotState.classList.toggle("is-active", state === "active");
      slotState.classList.toggle("is-pending", state === "pending");
      slotState.classList.toggle("is-error", state === "error");
      slotState.textContent = text;
    };

    const setSelectedAudio = (file) => {
      selectedAsteroidAudio.set(definition.id, file);
      const oldUrl = asteroidPreviewUrls.get(definition.id);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      const previewUrl = URL.createObjectURL(file);
      asteroidPreviewUrls.set(definition.id, previewUrl);
      audio.src = previewUrl;
      audio.hidden = false;
      audio.load();
      status.classList.remove("is-error");
      const activePath = settings.asteroid.audioMap[definition.id];
      status.textContent = activePath
        ? `Pendiente en sesión; el audio activo sigue en ${activePath}`
        : `Pendiente en sesión (${file.name}); aún no hay audio activo`;
      download.disabled = false;
      setSlotState("pending", "Pendiente · sesión");
    };

    input.addEventListener("change", () => {
      const file = input.files[0];
      if (!file) {
        return;
      }
      setSelectedAudio(file);
    });

    test.addEventListener("click", async () => {
      if (!audio.getAttribute("src")) {
        status.textContent = "Selecciona un audio antes de probarlo.";
        return;
      }
      try {
        audio.pause();
        audio.currentTime = 0;
        await audio.play();
        status.classList.remove("is-error");
        const activePath = settings.asteroid.audioMap[definition.id];
        status.textContent = selectedAsteroidAudio.has(definition.id)
          ? `Prueba en curso; pendiente en sesión. Audio activo: ${activePath || "ninguno"}`
          : `Prueba en curso; audio activo: ${activePath || "ninguno"}`;
      } catch (error) {
        status.textContent = `No se pudo reproducir: ${error.message}`;
        status.classList.add("is-error");
      }
    });

    download.addEventListener("click", () => {
      const file = selectedAsteroidAudio.get(definition.id);
      if (file) downloadFile(asteroidAudioPath(definition, file), file);
    });

    record.addEventListener("click", () => {
      if (activeRecordingControls === controls) {
        stopSharedRecording(controls);
        return;
      }
      startSharedRecording((file, note) => {
        setSelectedAudio(file);
        const activePath = settings.asteroid.audioMap[definition.id];
        status.textContent = `Grabación de sesión procesada (${note}); pruébala. Audio activo: ${activePath || "ninguno"}.`;
      }, controls);
    });

    clear.addEventListener("click", async () => {
      if (activeRecordingControls === controls) discardRecording();
      delete settings.asteroid.audioMap[definition.id];
      selectedAsteroidAudio.delete(definition.id);
      const previewUrl = asteroidPreviewUrls.get(definition.id);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        asteroidPreviewUrls.delete(definition.id);
      }
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio.hidden = true;
      input.value = "";
      status.classList.remove("is-error");
      download.disabled = true;
      status.textContent = assignedPath
        ? `Quitado de la asignación; el archivo ${assignedPath} no se borró.`
        : "Opcional · sin audio";
      setSlotState("empty", assignedPath ? "Quitado" : "Sin audio");
      try {
        const savedSettings = window.EnglishTimeRewards.saveConfiguration(settings);
        if (!savedSettings.saved) {
          throw new Error("No se pudo guardar la configuración en el navegador.");
        }
        if (projectDirectory) {
          await saveAsteroidConfiguration();
        }
      } catch (error) {
        status.textContent = `No se pudo quitar el audio: ${error.message}`;
        status.classList.add("is-error");
        setSlotState("error", "Error");
        showMessage(`No se pudo quitar el audio: ${error.message}`, true);
      }
    });
    return item;
  }

  function renderAsteroidSettings() {
    asteroidPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    asteroidPreviewUrls.clear();
    settings = window.EnglishTimeRewards.readSettings();
    asteroidDirectAccess.checked = settings.asteroid.allowDirectAccess;
    asteroidAudioSettings.replaceChildren();
    asteroidAudioDefinitions.forEach((definition) => {
      asteroidAudioSettings.append(
        createAsteroidAudioItem(definition, settings.asteroid.audioMap[definition.id])
      );
    });
    alphabetAudioSettings.replaceChildren();
    alphabetAudioDefinitions.forEach((definition) => {
      alphabetAudioSettings.append(
        createAsteroidAudioItem(definition, settings.asteroid.audioMap[definition.id])
      );
    });

    asteroidRequiredGames.replaceChildren();
    asteroidGameDefinitions.forEach((game) => {
      const label = document.createElement("label");
      label.className = "asteroid-required-game";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = game.id;
      checkbox.checked = settings.asteroid.requiredGames.includes(game.id);
      const name = document.createElement("span");
      name.textContent = game.label;
      label.append(checkbox, name);
      asteroidRequiredGames.append(label);
    });
  }

  async function saveAsteroidSettings() {
    const saveButton = document.getElementById("save-asteroid-settings");
    saveButton.disabled = true;
    asteroidSettingsStatus.textContent = "Guardando ajustes…";
    asteroidSettingsStatus.classList.remove("is-error");
    try {
      const requiredGames = [...asteroidRequiredGames.querySelectorAll("input:checked")]
        .map((input) => input.value);
      const configuredColumns = [...new Set(asteroidGameDefinitions
        .filter((game) => requiredGames.includes(game.id))
        .map((game) => game.column))];
      if (!asteroidDirectAccess.checked && configuredColumns.length < 2) {
        throw new Error("Selecciona minijuegos de al menos dos columnas para desbloquear Asteroids.");
      }
      const currentAudioPaths = [...selectedAsteroidAudio.keys()]
        .map((id) => settings.asteroid.audioMap[id])
        .filter(Boolean);
      if (currentAudioPaths.length
        && !window.confirm(`Ya hay audio activo en ${currentAudioPaths.join(", ")}. ¿Quieres cambiar esas asignaciones?`)) {
        asteroidSettingsStatus.textContent = "No se cambió ningún audio activo.";
        return;
      }
      let asteroidAudioSavedDirectly = true;
      for (const [id, file] of selectedAsteroidAudio) {
        const definition = [...asteroidAudioDefinitions, ...alphabetAudioDefinitions]
          .find((item) => item.id === id);
        const path = asteroidAudioPath(definition, file);
        const savedDirectly = await saveFile(path, file);
        asteroidAudioSavedDirectly = asteroidAudioSavedDirectly && savedDirectly;
        settings.asteroid.audioMap[id] = path;
      }
      settings.asteroid.requiredGames = requiredGames;
      settings.asteroid.allowDirectAccess = asteroidDirectAccess.checked;
      const savedDirectly = await saveAsteroidConfiguration();
      selectedAsteroidAudio.forEach((file, id) => {
        const url = asteroidPreviewUrls.get(id);
        if (url) {
          URL.revokeObjectURL(url);
          asteroidPreviewUrls.delete(id);
        }
        selectedAsteroidAudio.delete(id);
      });
      asteroidSettingsStatus.textContent = savedDirectly && asteroidAudioSavedDirectly
        ? "Ajustes guardados en el proyecto y en este navegador."
        : "Descarga rewards-config.js y mueve los audios descargados a audio/asteroid/ o audio/letters/ antes de desplegar.";
      showMessage(savedDirectly && asteroidAudioSavedDirectly
        ? "Ajustes de Asteroids guardados."
        : "Mueve rewards-config.js a js/, los efectos a audio/asteroid/ y las letras a audio/letters/; luego vuelve a desplegar.", false);
      renderAsteroidSettings();
      await checkAsteroidFiles();
    } catch (error) {
      asteroidSettingsStatus.textContent = `No se pudieron guardar los ajustes: ${error.message}`;
      asteroidSettingsStatus.classList.add("is-error");
      showMessage(`No se pudieron guardar los ajustes de Asteroids: ${error.message}`, true);
    } finally {
      saveButton.disabled = false;
    }
  }

  function audioExtension(file) {
    const allowed = ["webm", "ogg", "mp3", "m4a", "mp4", "wav", "aac"];
    const extension = file.name.split(".").pop().toLowerCase();
    if (allowed.includes(extension)) {
      return extension;
    }

    const mimeExtensions = {
      "audio/webm": "webm",
      "audio/ogg": "ogg",
      "audio/mpeg": "mp3",
      "audio/mp4": "m4a",
      "audio/wav": "wav",
      "audio/aac": "aac"
    };
    const inferred = mimeExtensions[file.type];
    if (inferred) {
      return inferred;
    }
    throw new Error("Formato no compatible. Usa WebM, OGG, MP3, M4A, WAV o AAC.");
  }

  function asteroidAudioPath(definition, file) {
    const folder = definition.id.startsWith("letter") ? "letters" : "asteroid";
    const filename = definition.id.startsWith("letter")
      ? definition.id.slice(-1).toLowerCase()
      : definition.id;
    return `audio/${folder}/${filename}.${audioExtension(file)}`;
  }

  async function saveFeedbackAudio(item) {
    const eventId = item.dataset.feedback;
    const file = selectedFeedbackAudio.get(eventId);
    if (!file) {
      return;
    }

    const saveButton = item.querySelector(".feedback-save");
    const status = item.querySelector(".feedback-status");
    saveButton.disabled = true;
    try {
      const path = `audio/feedback/${eventId}.${audioExtension(file)}`;
      if (settings.feedbackAudios[eventId]
        && !window.confirm(`Ya hay un audio activo en ${settings.feedbackAudios[eventId]}. ¿Quieres reemplazarlo?`)) {
        saveButton.disabled = false;
        return;
      }
      const savedDirectly = await saveFile(path, file);
      settings.feedbackAudios[eventId] = path;
      const configSavedDirectly = await saveRewardConfigFile();

      if (savedDirectly && configSavedDirectly) {
        const audio = item.querySelector(".feedback-preview");
        const oldUrl = feedbackPreviewUrls.get(eventId);
        if (oldUrl) {
          URL.revokeObjectURL(oldUrl);
          feedbackPreviewUrls.delete(eventId);
        }
        audio.src = path;
        audio.load();
        status.textContent = `Activo desde el archivo ${path}`;
        showMessage(`Audio de ${feedbackDetails[eventId].label.toLowerCase()} guardado.`, false);
      } else {
        status.textContent = `Descarga lista; mueve el audio a ${path} y rewards-config.js a js/.`;
        showMessage(`Mueve el audio a ${path} y rewards-config.js a js/; luego la configuración viajará con la app.`, false);
      }
      status.classList.remove("is-error");
      selectedFeedbackAudio.delete(eventId);
      const clearButton = item.querySelector(".feedback-clear");
      if (clearButton) {
        clearButton.disabled = false;
      }
      if (eventId === "unlock") {
        item.querySelector(".unlock-download-button").disabled = true;
      }
    } catch (error) {
      status.textContent = error.message;
      status.classList.add("is-error");
      saveButton.disabled = false;
      showMessage(`No se pudo guardar el audio de feedback: ${error.message}`, true);
    }
  }

  async function clearFeedbackAudio(item) {
    const eventId = item.dataset.feedback;
    const previousPath = settings.feedbackAudios[eventId];
    if (!previousPath) {
      return;
    }
    if (!window.confirm(`Se quitará la asignación de ${previousPath}. El archivo no se borrará. ¿Continuar?`)) {
      return;
    }

    const audio = item.querySelector(".feedback-preview");
    const status = item.querySelector(".feedback-status");
    const clearButton = item.querySelector(".feedback-clear");
    clearButton.disabled = true;
    settings.feedbackAudios[eventId] = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio.hidden = true;
    try {
      const savedDirectly = await saveRewardConfigFile();
      const previewUrl = feedbackPreviewUrls.get(eventId);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        feedbackPreviewUrls.delete(eventId);
      }
      selectedFeedbackAudio.delete(eventId);
      item.querySelector(".feedback-input").value = "";
      status.classList.remove("is-error");
      status.textContent = savedDirectly
        ? "Asignación quitada. El archivo se conserva en audio/feedback/."
        : "Configuración descargada sin la asignación; reemplaza js/rewards-config.js. El archivo se conserva.";
      showMessage("Asignación de música retirada; no se borró ningún archivo.", false);
    } catch (error) {
      settings.feedbackAudios[eventId] = previousPath;
      audio.src = feedbackPreviewUrls.get(eventId) || previousPath;
      audio.hidden = false;
      audio.load();
      status.textContent = `No se pudo limpiar el audio: ${error.message}`;
      status.classList.add("is-error");
      clearButton.disabled = false;
      showMessage(`No se pudo limpiar el audio de feedback: ${error.message}`, true);
    }
  }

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
    settings = window.EnglishTimeRewards.readSettings();
    defaultRewardMinutes.value = String(settings.defaultMinutes);
    availableMinutes.textContent = `${settings.availableMinutes} min`;
    gameRewardsList.replaceChildren();

    const gameEntries = Object.entries(settings.gameMinutes);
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

    settings.defaultMinutes = defaultMinutes;
    settings.gameMinutes = gameMinutes;
    try {
      const savedDirectly = await saveRewardConfigFile();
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
  async function checkCurrentFiles() {
    const item = items[currentIndex];
    if (!projectDirectory) {
      imageStatus.textContent = item.imagen
        ? "Elige la carpeta del proyecto para comprobarlo"
        : "No requiere imagen";
      audioStatus.textContent = `Ruta del audio: ${item.audio}`;
      return;
    }

    imageStatus.textContent = item.imagen ? "Comprobando…" : "No requiere imagen";
    audioStatus.textContent = "Comprobando…";
    wordAudioExists = false;
    try {
      if (item.imagen) {
        await checkStoredFile(item.imagen, (file) => {
          if (items[currentIndex] === item) {
            setImagePreview(file);
            imageStatus.textContent = "Imagen guardada";
          }
        }, () => {
          if (items[currentIndex] === item) {
            imageStatus.textContent = "Falta la imagen";
          }
        });
      } else {
        clearImagePreview();
      }
      await checkStoredFile(item.audio, (file) => {
        if (items[currentIndex] === item) {
          wordAudioExists = true;
          setAudioPreview(file);
          audioStatus.textContent = `Activo desde el archivo ${item.audio}`;
        }
      }, () => {
        if (items[currentIndex] === item) {
          wordAudioExists = false;
          audioStatus.textContent = `Sin archivo activo en ${item.audio}`;
        }
      });
    } catch (error) {
      if (items[currentIndex] === item) {
        showMessage(`No se pudieron comprobar los archivos: ${error.message}`, true);
      }
    }
  }

  async function checkFeedbackFiles() {
    if (!projectDirectory) {
      return;
    }

    for (const item of feedbackItems) {
      const eventId = item.dataset.feedback;
      const path = settings.feedbackAudios[eventId];
      if (!path) {
        continue;
      }
      const status = item.querySelector(".feedback-status");
      try {
        await getProjectFile(path, false);
        if (selectedFeedbackAudio.has(eventId)) continue;
        status.textContent = `Activo desde el archivo ${path}`;
        status.classList.remove("is-error");
      } catch (error) {
        if (error.name === "NotFoundError") {
          status.textContent = `Configurado, pero falta ${path}`;
          status.classList.add("is-error");
        } else {
          throw error;
        }
      }
    }
  }

  function renderItem() {
    discardRecording();
    selectedImage = null;
    recordedAudio = null;
    wordAudioExists = false;
    imageInput.value = "";
    saveImageButton.disabled = true;
    saveAudioButton.disabled = true;
    if (saveAudioNextButton) saveAudioNextButton.disabled = true;
    downloadAudioButton.disabled = true;
    clearImagePreview();
    clearAudioPreview();

    const item = items[currentIndex];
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
    progressLabel.textContent = `${currentIndex + 1} / ${items.length}`;
    progressFill.style.width = `${((currentIndex + 1) / items.length) * 100}%`;
    wordName.textContent = item.texto;
    wordTranslation.textContent = `${item.es} · ${item.pt}`;
    imageFilename.textContent = isNumber ? "Sin imagen" : item.imagen;
    audioFilename.textContent = item.audio;
    document.getElementById("previous-item").disabled = currentIndex === 0;
    document.getElementById("next-item").disabled = currentIndex === items.length - 1;
    showMessage("", false);
    checkCurrentFiles();
  }

  async function chooseProjectFolder() {
    if (!("showDirectoryPicker" in window)) {
      folderStatus.textContent = "Este navegador no permite guardado directo; se descargarán los archivos.";
      return;
    }

    try {
      const selectedDirectory = await window.showDirectoryPicker({ mode: "readwrite" });
      await selectedDirectory.getFileHandle("index.html");
      await selectedDirectory.getDirectoryHandle("audio");
      await selectedDirectory.getDirectoryHandle("img");
      projectDirectory = selectedDirectory;
      folderStatus.textContent = "Carpeta del proyecto conectada; se guardará directamente.";
      await checkCurrentFiles();
      await checkFeedbackFiles();
      await checkAsteroidFiles();
    } catch (error) {
      if (error.name !== "AbortError") {
        showMessage(`No se pudo abrir la carpeta del proyecto: ${error.message}`, true);
      }
    }
  }

  function startRecording() {
    startSharedRecording((file, note) => {
      recordedAudio = file;
      setAudioPreview(file);
      saveAudioButton.disabled = false;
      if (saveAudioNextButton) saveAudioNextButton.disabled = false;
      downloadAudioButton.disabled = false;
      audioStatus.textContent = wordAudioExists
        ? `Procesada (${note}); grabación en sesión. El audio activo ${items[currentIndex].audio} no se ha modificado.`
        : `Procesada (${note}); grabación en sesión, aún no guardada en ${items[currentIndex].audio}.`;
      showMessage("Prueba la grabación. Solo se guardará en la ruta al pulsar Guardar.", false);
    }, wordRecordingControls);
  }

  async function imageAsPng(file) {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      throw new Error("No se pudo preparar la imagen.");
    }

    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("No se pudo convertir la imagen a PNG."));
        }
      }, "image/png");
    });
  }

  function downloadFile(path, blob) {
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = path.split("/").pop();
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function saveFile(path, blob) {
    if (!projectDirectory) {
      downloadFile(path, blob);
      return false;
    }

    if (path.startsWith("audio/")) {
      await backupExistingProjectAudio(path);
    }
    const file = await getProjectFile(path, true);
    const writable = await file.createWritable();
    await writable.write(blob);
    await writable.close();
    return true;
  }

  async function saveRewardConfigFile() {
    const savedSettings = window.EnglishTimeRewards.saveConfiguration(settings);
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

  function saveAsteroidConfiguration() {
    const savePromise = asteroidConfigSaveQueue.then(() => saveRewardConfigFile());
    asteroidConfigSaveQueue = savePromise.then(() => undefined, () => undefined);
    return savePromise;
  }

  async function saveSelectedImage() {
    if (!selectedImage) {
      return;
    }

    saveImageButton.disabled = true;
    try {
      const png = await imageAsPng(selectedImage);
      const savedDirectly = await saveFile(items[currentIndex].imagen, png);
      setImagePreview(png);
      imageStatus.textContent = savedDirectly ? "Imagen PNG guardada" : "Descargada; muévela a img/";
      showMessage(savedDirectly ? "Imagen guardada en img/." : `Descargada como ${items[currentIndex].imagen.split("/").pop()}; muévela a img/.`, false);
    } catch (error) {
      showMessage(`No se pudo guardar la imagen: ${error.message}`, true);
      saveImageButton.disabled = false;
    }
  }

  async function saveRecordedAudio() {
    if (!recordedAudio) {
      return false;
    }

    saveAudioButton.disabled = true;
    if (saveAudioNextButton) saveAudioNextButton.disabled = true;
    try {
      const path = items[currentIndex].audio;
      if (projectDirectory) {
        try {
          await getProjectFile(path, false);
          wordAudioExists = true;
        } catch (error) {
          if (error.name === "NotFoundError") {
            wordAudioExists = false;
          } else {
            throw error;
          }
        }
      }
      if (wordAudioExists && !window.confirm(`Ya existe un audio activo en ${path}. ¿Quieres reemplazarlo?`)) {
        saveAudioButton.disabled = false;
        if (saveAudioNextButton) saveAudioNextButton.disabled = false;
        return false;
      }
      const savedDirectly = await saveFile(path, recordedAudio);
      if (savedDirectly) {
        wordAudioExists = true;
        audioStatus.textContent = `Activo desde el archivo ${path}`;
        showMessage(`Audio guardado en ${path}.`, false);
      } else {
        audioStatus.textContent = `Descarga creada; el archivo activo no cambió. Mueve ${path.split("/").pop()} a ${path}.`;
        showMessage(`Descargado como ${path.split("/").pop()}; muévelo a ${path}.`, false);
      }
      saveAudioButton.disabled = false;
      if (saveAudioNextButton) saveAudioNextButton.disabled = false;
      return true;
    } catch (error) {
      showMessage(`No se pudo guardar el audio: ${error.message}`, true);
      saveAudioButton.disabled = false;
      if (saveAudioNextButton) saveAudioNextButton.disabled = false;
      return false;
    }
  }

  function downloadRecordedAudio() {
    if (!recordedAudio) {
      return;
    }
    const path = items[currentIndex].audio;
    downloadFile(path, recordedAudio);
    showMessage(`Respaldo descargado como ${path.split("/").pop()}.`, false);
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
      return `- ${item.text} (id: ${item.id}; example: ${example}; audio: audio/letters/${letter}.webm; sin traducción propia ni imagen nueva)`;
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
    selectedImage = imageInput.files[0] || null;
    saveImageButton.disabled = !selectedImage;
    if (selectedImage) {
      setImagePreview(selectedImage);
      imageStatus.textContent = "Lista para guardar como PNG";
    }
  });

  document.getElementById("choose-folder").addEventListener("click", chooseProjectFolder);
  recordButton.addEventListener("click", startRecording);
  stopButton.addEventListener("click", () => stopSharedRecording(wordRecordingControls));
  saveImageButton.addEventListener("click", saveSelectedImage);
  saveAudioButton.addEventListener("click", saveRecordedAudio);
  downloadAudioButton.addEventListener("click", downloadRecordedAudio);
  document.getElementById("save-rewards").addEventListener("click", saveRewardSettings);
  document.getElementById("save-asteroid-settings").addEventListener("click", saveAsteroidSettings);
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
    if (currentIndex > 0) {
      currentIndex -= 1;
      renderItem();
    }
  });
  document.getElementById("next-item").addEventListener("click", () => {
    if (currentIndex < items.length - 1) {
      currentIndex += 1;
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
        currentIndex = nextIndex;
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
        currentIndex = nextIndex;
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
      if (!recordedAudio) {
        showMessage("Graba o selecciona el audio antes de usar Guardar y siguiente.", true);
        return;
      }
      saveAudioNextButton.disabled = true;
      const saved = await saveRecordedAudio();
      if (saved && currentIndex < items.length - 1) {
        currentIndex += 1;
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
    if (event.key === "ArrowLeft" && currentIndex > 0) {
      event.preventDefault();
      currentIndex -= 1;
      renderItem();
    } else if (event.key === "ArrowRight" && currentIndex < items.length - 1) {
      event.preventDefault();
      currentIndex += 1;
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
    panel.addEventListener("toggle", () => releaseRecordingSession(false));
  });
  window.addEventListener("pagehide", () => releaseRecordingSession(true));
  window.addEventListener("english-time:storage-error", (event) => {
    const error = event.detail && event.detail.error;
    showMessage(`No se pudo acceder a los ajustes persistentes: ${error ? error.message : "error de almacenamiento"}`, true);
  });
  if (diagnosticRunButton) {
    diagnosticRunButton.addEventListener("click", async () => {
      diagnosticRunButton.disabled = true;
      copyDiagnosticReport.disabled = true;
      diagnosticStatus.textContent = "Ejecutando pruebas de audio, caché y interfaz…";
      diagnosticStatus.classList.remove("is-error");
      diagnosticReport.value = "";
      try {
        const report = await buildDiagnosticReport();
        diagnosticReport.value = report;
        copyDiagnosticReport.disabled = false;
        diagnosticStatus.textContent = "Diagnóstico completado. Puedes copiar el reporte.";
      } catch (error) {
        const detail = formatErrorDetail(error);
        diagnosticStatus.textContent = `No se pudo completar el diagnóstico: ${detail}`;
        diagnosticStatus.classList.add("is-error");
      } finally {
        diagnosticRunButton.disabled = false;
      }
    });
  }
  if (copyDiagnosticReport) {
    copyDiagnosticReport.addEventListener("click", copyDiagnosticReportToClipboard);
  }
  const numberCount = WORDS.numbers ? WORDS.numbers.length : 0;
  document.getElementById("word-resource-count").textContent =
    `${items.length} recursos · ${numberCount} números · imagen y pronunciación`;
  initializeFeedback();
  renderRewardSettings();
  renderAsteroidSettings();
  renderItem();
})();
