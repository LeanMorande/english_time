// Reproducción, pronunciación y música compartidas de English Time.
(() => {
  const i18n = window.EnglishTimeI18n;
  if (!i18n) {
    throw new Error("js/i18n.js must load before js/audio.js.");
  }

  const dashboardMusicVolume = 0.4;
  const homePage = document.getElementById("home-page");
  const sectionPage = document.getElementById("section-page");
  const detailOverlay = document.getElementById("detail-overlay");
  const dashboardMusicToggle = document.getElementById("dashboard-music-toggle");
  const dashboardMusicIcon = document.getElementById("dashboard-music-icon");
  const dashboardMusicStatus = document.getElementById("dashboard-music-status");
  const languageSelector = document.getElementById("language-selector");
  const parentSettingsTrigger = document.getElementById("parent-settings-trigger");

  let activeAudio = null;
  let playbackId = 0;
  let playbackGapTimer = null;
  let dashboardMusicAudio = null;
  let dashboardMusicPath = "";
  let dashboardMusicCandidates = [];
  let dashboardMusicCandidateIndex = 0;
  let dashboardMusicMuted = false;
  let dashboardMusicNeedsGesture = false;
  let dashboardMusicPlayRequest = 0;
  let dashboardMusicFadeTimer = 0;
  let pendingAudioGestureRetry = null;
  let controlsBound = false;
  let dashboardMusicAreaActive = () => (
    !homePage.hidden || (!sectionPage.hidden && detailOverlay.hidden)
  );
  let dashboardMusicSuspended = () => false;

  const translate = i18n.translate;

  function setLocalizedText(element, text, variables = {}) {
    i18n.setLocalizedText(element, text, variables);
  }

  function isAudioPlaybackPolicyError(error) {
    return Boolean(error && (
      error.name === "NotAllowedError"
      || error.name === "AbortError"
    ));
  }

  function getAudioCandidates(path) {
    if (window.EnglishTimeRewards
      && typeof window.EnglishTimeRewards.getAudioCandidates === "function") {
      return window.EnglishTimeRewards.getAudioCandidates(path);
    }
    return typeof path === "string" && path ? [path] : [];
  }

  function updateDashboardMusicControl() {
    const available = Boolean(dashboardMusicAudio);
    dashboardMusicToggle.hidden = homePage.hidden;
    languageSelector.hidden = homePage.hidden;
    parentSettingsTrigger.hidden = homePage.hidden;
    dashboardMusicToggle.disabled = !available;
    dashboardMusicToggle.classList.toggle("is-muted", dashboardMusicMuted || !available);
    dashboardMusicToggle.setAttribute("aria-pressed", String(available && !dashboardMusicMuted));
    dashboardMusicIcon.textContent = dashboardMusicMuted || !available ? "🔇" : "♫";
    dashboardMusicToggle.setAttribute(
      "aria-label",
      !available
        ? translate("Configura música de fondo en Admin")
        : dashboardMusicNeedsGesture
          ? translate("Reproducir música de fondo")
          : dashboardMusicMuted
            ? translate("Activar música de fondo")
            : translate("Silenciar música de fondo")
    );
    dashboardMusicToggle.title = dashboardMusicToggle.getAttribute("aria-label");
  }

  function cancelDashboardMusicFade() {
    if (dashboardMusicFadeTimer) {
      window.clearInterval(dashboardMusicFadeTimer);
      dashboardMusicFadeTimer = 0;
      if (dashboardMusicAudio) {
        dashboardMusicAudio.volume = dashboardMusicVolume;
      }
    }
  }

  function pauseDashboardMusic() {
    cancelDashboardMusicFade();
    dashboardMusicPlayRequest += 1;
    if (dashboardMusicAudio && !dashboardMusicAudio.paused) {
      dashboardMusicAudio.pause();
    }
  }

  function fadeOutDashboardMusic() {
    const audio = dashboardMusicAudio;
    if (!audio || dashboardMusicMuted || audio.paused) {
      return;
    }
    if (dashboardMusicFadeTimer) {
      window.clearInterval(dashboardMusicFadeTimer);
    }
    const startVolume = audio.volume;
    const startedAt = Date.now();
    dashboardMusicFadeTimer = window.setInterval(() => {
      if (audio !== dashboardMusicAudio || dashboardMusicMuted) {
        cancelDashboardMusicFade();
        return;
      }
      const progress = Math.min((Date.now() - startedAt) / 2000, 1);
      audio.volume = startVolume * (1 - progress);
      if (progress === 1) {
        window.clearInterval(dashboardMusicFadeTimer);
        dashboardMusicFadeTimer = 0;
        dashboardMusicPlayRequest += 1;
        audio.pause();
        audio.volume = dashboardMusicVolume;
      }
    }, 40);
  }

  function startDashboardMusic(restart = false) {
    const audio = dashboardMusicAudio;
    if (!audio || !dashboardMusicAreaActive() || dashboardMusicMuted) {
      return;
    }
    cancelDashboardMusicFade();
    if (restart) {
      audio.currentTime = 0;
      audio.volume = dashboardMusicVolume;
    }
    if (!audio.paused) {
      return;
    }
    const requestId = ++dashboardMusicPlayRequest;
    try {
      const playback = audio.play();
      if (!playback || typeof playback.then !== "function") {
        dashboardMusicNeedsGesture = false;
        dashboardMusicStatus.hidden = true;
        updateDashboardMusicControl();
        return;
      }
      playback.then(() => {
        if (requestId !== dashboardMusicPlayRequest || audio !== dashboardMusicAudio) {
          return;
        }
        dashboardMusicNeedsGesture = false;
        dashboardMusicStatus.hidden = true;
        updateDashboardMusicControl();
      }).catch((error) => {
        if (requestId !== dashboardMusicPlayRequest || audio !== dashboardMusicAudio) {
          return;
        }
        dashboardMusicNeedsGesture = isAudioPlaybackPolicyError(error);
        dashboardMusicStatus.hidden = true;
        updateDashboardMusicControl();
        if (!dashboardMusicNeedsGesture && error && error.name !== "AbortError") {
          console.error("No se pudo reproducir la música del dashboard.", error);
        }
        if (dashboardMusicNeedsGesture) {
          pendingAudioGestureRetry = () => startDashboardMusic(restart);
        }
      });
    } catch (error) {
      dashboardMusicNeedsGesture = isAudioPlaybackPolicyError(error);
      dashboardMusicStatus.hidden = true;
      updateDashboardMusicControl();
      if (!dashboardMusicNeedsGesture) {
        console.error("No se pudo reproducir la música del dashboard.", error);
      } else {
        pendingAudioGestureRetry = () => startDashboardMusic(restart);
      }
    }
  }

  function fadeInDashboardMusic(durationMs) {
    const audio = dashboardMusicAudio;
    if (!audio || !dashboardMusicAreaActive() || dashboardMusicMuted) {
      return;
    }
    cancelDashboardMusicFade();
    audio.volume = 0;
    startDashboardMusic();
    const startedAt = Date.now();
    dashboardMusicFadeTimer = window.setInterval(() => {
      if (audio !== dashboardMusicAudio
        || dashboardMusicMuted
        || !dashboardMusicAreaActive()) {
        cancelDashboardMusicFade();
        return;
      }
      const progress = Math.min((Date.now() - startedAt) / durationMs, 1);
      audio.volume = dashboardMusicVolume * progress;
      if (progress === 1) {
        window.clearInterval(dashboardMusicFadeTimer);
        dashboardMusicFadeTimer = 0;
      }
    }, 40);
  }

  function tryNextDashboardCandidate(failedAudio) {
    if (!dashboardMusicCandidates.length || dashboardMusicAudio !== failedAudio) {
      return;
    }
    dashboardMusicCandidateIndex += 1;
    if (dashboardMusicCandidateIndex >= dashboardMusicCandidates.length) {
      setLocalizedText(
        dashboardMusicStatus,
        "No se pudo cargar la música. Comprueba el archivo configurado en Admin."
      );
      dashboardMusicStatus.hidden = false;
      updateDashboardMusicControl();
      console.error("No se pudo cargar la música del dashboard.", failedAudio.error);
      return;
    }
    const nextAudio = new Audio(dashboardMusicCandidates[dashboardMusicCandidateIndex]);
    nextAudio.loop = true;
    nextAudio.volume = dashboardMusicVolume;
    nextAudio.preload = "auto";
    nextAudio.addEventListener("error", () => {
      tryNextDashboardCandidate(nextAudio);
    }, { once: true });
    pauseDashboardMusic();
    dashboardMusicAudio = nextAudio;
    startDashboardMusic(true);
  }

  function syncDashboardMusic(restart = false) {
    const settings = window.EnglishTimeRewards.readSettings();
    const path = settings.feedbackAudios["dashboard-music"] || "";
    if (path !== dashboardMusicPath) {
      pauseDashboardMusic();
      dashboardMusicPath = path;
      dashboardMusicCandidates = getAudioCandidates(path);
      dashboardMusicCandidateIndex = 0;
      dashboardMusicAudio = dashboardMusicCandidates.length
        ? new Audio(dashboardMusicCandidates[0])
        : null;
      dashboardMusicNeedsGesture = false;
      dashboardMusicStatus.hidden = true;
      if (dashboardMusicAudio) {
        dashboardMusicAudio.loop = true;
        dashboardMusicAudio.volume = dashboardMusicVolume;
        dashboardMusicAudio.preload = "auto";
        const audio = dashboardMusicAudio;
        audio.addEventListener("error", () => {
          tryNextDashboardCandidate(audio);
        }, { once: true });
      }
    }

    updateDashboardMusicControl();
    if (dashboardMusicSuspended()) {
      pauseDashboardMusic();
    } else if (!dashboardMusicAreaActive() || dashboardMusicMuted || !dashboardMusicAudio) {
      if (!dashboardMusicMuted && dashboardMusicAudio && dashboardMusicFadeTimer) {
        return;
      }
      pauseDashboardMusic();
    } else if (restart || dashboardMusicAudio.paused || dashboardMusicFadeTimer) {
      startDashboardMusic(restart);
    }
  }

  function toggleDashboardMusic() {
    if (!dashboardMusicAudio) {
      return;
    }
    if (dashboardMusicMuted) {
      dashboardMusicMuted = false;
      syncDashboardMusic();
      if (pendingAudioGestureRetry) {
        const retry = pendingAudioGestureRetry;
        pendingAudioGestureRetry = null;
        retry();
      }
      return;
    }
    if (dashboardMusicNeedsGesture) {
      dashboardMusicNeedsGesture = false;
      startDashboardMusic(true);
      updateDashboardMusicControl();
      if (pendingAudioGestureRetry) {
        const retry = pendingAudioGestureRetry;
        pendingAudioGestureRetry = null;
        retry();
      }
      return;
    }
    dashboardMusicMuted = true;
    pauseDashboardMusic();
    updateDashboardMusicControl();
  }

  function retryPendingAudioGesture() {
    if (!pendingAudioGestureRetry) {
      return false;
    }
    const retry = pendingAudioGestureRetry;
    pendingAudioGestureRetry = null;
    retry();
    return true;
  }

  function isDashboardMusicEnabled() {
    return Boolean(dashboardMusicAudio && !dashboardMusicMuted);
  }

  function configure(options = {}) {
    if (typeof options.isDashboardMusicArea === "function") {
      dashboardMusicAreaActive = options.isDashboardMusicArea;
    }
    if (typeof options.isDashboardMusicSuspended === "function") {
      dashboardMusicSuspended = options.isDashboardMusicSuspended;
    }
    if (controlsBound) {
      return;
    }
    controlsBound = true;
    dashboardMusicToggle.addEventListener("click", toggleDashboardMusic);
    document.addEventListener("pointerdown", () => {
      retryPendingAudioGesture();
    }, { passive: true });
  }

  // Detiene tanto el archivo de audio como cualquier pronunciación anterior.
  function stopPlayback() {
    playbackId += 1;
    if (playbackGapTimer) {
      window.clearTimeout(playbackGapTimer);
      playbackGapTimer = null;
    }
    if (activeAudio) {
      activeAudio.onerror = null;
      activeAudio.onended = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakWord(text, onComplete, onStarted) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      if (onComplete) {
        onComplete(false);
      }
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.88;
    if (onStarted) {
      utterance.addEventListener("start", onStarted, { once: true });
    }
    if (onComplete) {
      utterance.addEventListener("end", () => onComplete(true), { once: true });
      utterance.addEventListener("error", () => onComplete(false), { once: true });
    }
    window.speechSynthesis.speak(utterance);
  }

  function playSpeech(text, onComplete, onStarted) {
    stopPlayback();
    const thisPlayback = playbackId;
    speakWord(text, (played) => {
      if (thisPlayback === playbackId && onComplete) {
        onComplete(played);
      }
    }, () => {
      if (thisPlayback === playbackId && onStarted) {
        onStarted();
      }
    });
  }

  function numberAudioPartValues(value) {
    const safeValue = Number(value);
    if (!Number.isInteger(safeValue) || safeValue < 0 || safeValue > 1000) {
      return [];
    }
    if (safeValue <= 100 || safeValue === 1000) {
      return [safeValue];
    }
    if (safeValue % 100 === 0) {
      return [safeValue];
    }
    const hundreds = Math.floor(safeValue / 100) * 100;
    const remainder = safeValue % 100;
    return remainder ? [hundreds, remainder] : [safeValue];
  }

  function numberAudioLabel(value) {
    const item = WORDS.numbers.find((candidate) => candidate.value === value);
    if (item) {
      return item.texto;
    }
    if (value === 1000) {
      return "One thousand";
    }
    if (value === 100) {
      return "One hundred";
    }
    if (value > 100 && value < 1000) {
      const hundreds = Math.floor(value / 100) * 100;
      const remainder = value % 100;
      const hundredItem = WORDS.numbers.find((candidate) => candidate.value === hundreds);
      const remainderItem = WORDS.numbers.find((candidate) => candidate.value === remainder);
      if (hundredItem && remainderItem) {
        return `${hundredItem.texto} ${remainderItem.texto}`.toLowerCase();
      }
    }
    return String(value);
  }

  function playNumber(value, onComplete, onStarted, options = {}) {
    stopPlayback();
    const safeValue = Number(value);
    if (!Number.isInteger(safeValue) || safeValue < 0 || safeValue > 1000) {
      if (onComplete) {
        onComplete(false);
      }
      return;
    }

    const thisPlayback = playbackId;
    let completed = false;
    let started = false;
    let directFallbackUsed = false;

    const markStarted = () => {
      if (started || thisPlayback !== playbackId) {
        return;
      }
      started = true;
      if (onStarted) {
        onStarted();
      }
    };

    const complete = (played) => {
      if (completed || thisPlayback !== playbackId) {
        return;
      }
      completed = true;
      if (played) {
        markStarted();
      }
      if (onComplete) {
        onComplete(played);
      }
    };

    const speechFallback = (text) => {
      if (options.allowSpeechFallback === false) {
        complete(false);
        return;
      }
      speakWord(text, (played) => {
        if (thisPlayback !== playbackId) {
          return;
        }
        complete(played);
      }, markStarted);
    };

    const chainParts = (partValues) => {
      let partIndex = 0;

      const playPart = () => {
        if (thisPlayback !== playbackId) {
          return;
        }
        if (partIndex >= partValues.length) {
          complete(true);
          return;
        }

        const partValue = partValues[partIndex];
        const partPath = `audio/numbers/${partValue}.wav`;
        const partCandidates = getAudioCandidates(partPath);
        let partCandidateIndex = 0;
        let partAudio = null;
        let partFallbackUsed = false;

        const partFallback = () => {
          if (partFallbackUsed || thisPlayback !== playbackId) {
            return;
          }
          partFallbackUsed = true;
          if (activeAudio === partAudio) {
            activeAudio = null;
          }
          if (options.allowSpeechFallback === false) {
            complete(false);
            return;
          }
          speakWord(numberAudioLabel(partValue), (played) => {
            if (thisPlayback !== playbackId) {
              return;
            }
            if (!played) {
              complete(false);
              return;
            }
            partIndex += 1;
            playbackGapTimer = window.setTimeout(() => {
              playbackGapTimer = null;
              playPart();
            }, 35);
          }, markStarted);
        };

        const tryPartCandidate = () => {
          if (thisPlayback !== playbackId) {
            return;
          }
          if (partCandidateIndex >= partCandidates.length) {
            partFallback();
            return;
          }
          const candidate = partCandidates[partCandidateIndex];
          partCandidateIndex += 1;
          partAudio = new Audio(candidate);
          activeAudio = partAudio;
          const audio = partAudio;
          const tryNext = () => {
            if (activeAudio === audio) {
              activeAudio = null;
            }
            tryPartCandidate();
          };
          audio.addEventListener("error", tryNext, { once: true });
          audio.addEventListener("playing", markStarted, { once: true });
          audio.addEventListener("ended", () => {
            if (activeAudio === audio) {
              activeAudio = null;
            }
            partIndex += 1;
            playbackGapTimer = window.setTimeout(() => {
              playbackGapTimer = null;
              playPart();
            }, 35);
          }, { once: true });
          try {
            const playRequest = audio.play();
            if (playRequest && typeof playRequest.then === "function") {
              playRequest.then(markStarted, tryNext);
            }
          } catch (error) {
            console.error(`No se pudo reproducir el número ${partValue}.`, error);
            tryNext();
          }
        };
        tryPartCandidate();
      };

      playPart();
    };

    const directPath = `audio/numbers/${safeValue}.wav`;
    const directCandidates = getAudioCandidates(directPath);
    let directCandidateIndex = 0;
    let directAudio = null;
    let directLastError = null;

    const directFallback = (error) => {
      if (directFallbackUsed || thisPlayback !== playbackId) {
        return;
      }
      if (isAudioPlaybackPolicyError(error)) {
        pendingAudioGestureRetry = () => {
          if (thisPlayback !== playbackId) {
            return;
          }
          try {
            const retryRequest = directAudio && directAudio.play();
            if (retryRequest && typeof retryRequest.then === "function") {
              retryRequest.then(markStarted, directFallback);
            }
          } catch (retryError) {
            directFallback(retryError);
          }
        };
        return;
      }
      directFallbackUsed = true;
      if (activeAudio === directAudio) {
        activeAudio = null;
      }
      const parts = numberAudioPartValues(safeValue);
      if (parts.length > 1) {
        chainParts(parts);
        return;
      }
      speechFallback(numberAudioLabel(safeValue));
    };

    const tryDirectCandidate = () => {
      if (thisPlayback !== playbackId) {
        return;
      }
      if (directCandidateIndex >= directCandidates.length) {
        directFallback(directLastError);
        return;
      }
      const candidate = directCandidates[directCandidateIndex];
      directCandidateIndex += 1;
      directAudio = new Audio(candidate);
      activeAudio = directAudio;
      const audio = directAudio;
      const tryNext = (error) => {
        directLastError = error || null;
        if (activeAudio === audio) {
          activeAudio = null;
        }
        if (isAudioPlaybackPolicyError(error)) {
          directFallback(error);
          return;
        }
        tryDirectCandidate();
      };
      audio.addEventListener("error", () => {
        tryNext(audio.error || new Error("Media could not be loaded"));
      }, { once: true });
      audio.addEventListener("playing", markStarted, { once: true });
      audio.addEventListener("ended", () => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        complete(true);
      }, { once: true });
      try {
        const playRequest = audio.play();
        if (playRequest && typeof playRequest.then === "function") {
          playRequest.then(markStarted, tryNext);
        }
      } catch (error) {
        console.error(`No se pudo reproducir el número ${safeValue}.`, error);
        tryNext(error);
      }
    };
    tryDirectCandidate();
  }

  // Si no se solicita fallback, el juego informa que falta la grabación en vez de hablarla.
  function playWord(item, onComplete, onStarted, options = {}) {
    stopPlayback();
    const thisPlayback = playbackId;
    const audioPath = typeof item.audio === "string" && item.audio
      ? item.audio
      : typeof item.id === "string" && item.id
        ? `audio/${item.id}.wav`
        : "";
    if (!audioPath) {
      if (onComplete) {
        onComplete(false);
      }
      return;
    }
    let fallbackUsed = false;
    let completed = false;
    let started = false;
    const candidates = getAudioCandidates(audioPath);
    let candidateIndex = 0;
    let candidateAudio = null;
    const markStarted = () => {
      if (started || thisPlayback !== playbackId) {
        return;
      }
      started = true;
      if (onStarted) {
        onStarted();
      }
    };
    const complete = (played) => {
      if (completed || thisPlayback !== playbackId) {
        return;
      }
      completed = true;
      if (played) {
        markStarted();
      }
      if (onComplete) {
        onComplete(played);
      }
    };

    const useSpeechFallback = () => {
      if (fallbackUsed || thisPlayback !== playbackId) {
        return;
      }

      fallbackUsed = true;
      activeAudio = null;
      if (options.allowSpeechFallback === false) {
        complete(false);
        return;
      }
      speakWord(item.texto, complete, markStarted);
    };

    const tryNextCandidate = () => {
      if (thisPlayback !== playbackId) {
        return;
      }
      if (candidateIndex >= candidates.length) {
        useSpeechFallback();
        return;
      }
      const candidate = candidates[candidateIndex];
      candidateIndex += 1;
      candidateAudio = new Audio(candidate);
      activeAudio = candidateAudio;
      const audio = candidateAudio;
      const tryNext = () => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        tryNextCandidate();
      };
      audio.addEventListener("error", tryNext, { once: true });
      audio.addEventListener("playing", markStarted, { once: true });
      audio.addEventListener("ended", () => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        complete(true);
      }, { once: true });
      try {
        const playRequest = audio.play();
        if (playRequest && typeof playRequest.then === "function") {
          playRequest.then(markStarted, tryNext);
        }
      } catch (error) {
        console.error(`No se pudo reproducir el audio de ${item.texto}.`, error);
        tryNext();
      }
    };
    tryNextCandidate();
  }

  function playLetter(letter, onComplete, onStarted, options = {}) {
    const normalizedLetter = String(letter).trim().toUpperCase();
    if (!/^[A-Z]$/.test(normalizedLetter)) {
      stopPlayback();
      if (onComplete) {
        onComplete(false);
      }
      return;
    }
    const dataLetter = WORDS.alphabet.find((item) => item.texto === normalizedLetter);
    const audioMap = window.EnglishTimeRewards.readSettings().asteroid.audioMap;
    const audio = typeof audioMap[`letter${normalizedLetter}`] === "string"
      ? audioMap[`letter${normalizedLetter}`]
      : dataLetter && typeof dataLetter.audio === "string"
        ? dataLetter.audio
        : `audio/letters/${normalizedLetter.toLowerCase()}.wav`;
    if (audio) {
      playWord({ texto: normalizedLetter, audio }, onComplete, onStarted, options);
      return;
    }

    if (options.allowSpeechFallback === false) {
      stopPlayback();
      if (onComplete) {
        onComplete(false);
      }
      return;
    }
    playSpeech(letter, onComplete, onStarted);
  }

  window.EnglishTimeAudio = Object.freeze({
    configure,
    fadeInDashboardMusic,
    fadeOutDashboardMusic,
    cancelDashboardMusicFade,
    isDashboardMusicEnabled,
    pauseDashboardMusic,
    playLetter,
    playNumber,
    playSpeech,
    playWord,
    retryPendingAudioGesture,
    startDashboardMusic,
    stopPlayback,
    syncDashboardMusic,
    updateDashboardMusicControl
  });
})();
