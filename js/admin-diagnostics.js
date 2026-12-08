// Diagnóstico de audio, caché y Service Worker del administrador.
(() => {
  function createController({ words: WORDS, rewards, showMessage }) {
    const runAudioTestButton = document.getElementById("run-audio-test");
    const copyAudioReportButton = document.getElementById("copy-audio-report");
    const audioTestStatus = document.getElementById("audio-test-status");
    const audioTestReport = document.getElementById("audio-test-report");
    let latestAudioReport = "";
    let settings = rewards.readSettings();

      function waitForAudioTestMs(milliseconds) {
        return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
      }

      function readyStateName(readyState) {
        return [
          "HAVE_NOTHING",
          "HAVE_METADATA",
          "HAVE_CURRENT_DATA",
          "HAVE_FUTURE_DATA",
          "HAVE_ENOUGH_DATA"
        ][readyState] || "UNKNOWN";
      }

      function detectAudioExtension(url) {
        try {
          const pathname = new URL(url, window.location.href).pathname;
          const filename = pathname.split("/").pop() || "";
          const dotIndex = filename.lastIndexOf(".");
          return dotIndex >= 0 ? filename.slice(dotIndex + 1).toLowerCase() : "unknown";
        } catch (error) {
          return "unknown";
        }
      }

      function resolveAudioUrl(path) {
        try {
          return new URL(path, window.location.href).href;
        } catch (error) {
          return String(path || "");
        }
      }

      function describeError(error) {
        if (!error) {
          return "none";
        }
        const name = typeof error.name === "string" ? error.name : "Error";
        const messageText = typeof error.message === "string" ? error.message : String(error);
        return `${name}: ${messageText}`;
      }

      function describeMediaError(mediaError) {
        if (!mediaError) {
          return "none";
        }
        const codeNames = {
          1: "MEDIA_ERR_ABORTED",
          2: "MEDIA_ERR_NETWORK",
          3: "MEDIA_ERR_DECODE",
          4: "MEDIA_ERR_SRC_NOT_SUPPORTED"
        };
        const codeName = codeNames[mediaError.code] || "MEDIA_ERR_UNKNOWN";
        const messageText = typeof mediaError.message === "string" && mediaError.message
          ? `; message=${mediaError.message}`
          : "";
        return `code=${mediaError.code} (${codeName})${messageText}`;
      }

      async function inspectAudioCache(url) {
        if (!("caches" in window)) {
          return { supported: false, matched: false };
        }
        try {
          const names = await window.caches.keys();
          for (const name of names) {
            const cache = await window.caches.open(name);
            const match = await cache.match(url, { ignoreSearch: true });
            if (match) {
              return {
                supported: true,
                matched: true,
                cacheName: name,
                status: match.status,
                contentType: match.headers.get("content-type") || ""
              };
            }
          }
          return { supported: true, matched: false };
        } catch (error) {
          return {
            supported: true,
            matched: false,
            error: describeError(error)
          };
        }
      }

      async function fetchAudioCandidate(url) {
        const cacheBefore = await inspectAudioCache(url);
        try {
          const response = await fetch(url, {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store"
          });
          let bytes = null;
          try {
            const buffer = await response.clone().arrayBuffer();
            bytes = buffer.byteLength;
          } catch (error) {
            bytes = null;
          }
          const cacheAfter = await inspectAudioCache(url);
          return {
            ok: response.ok,
            status: response.status,
            statusText: response.statusText || "",
            contentType: response.headers.get("content-type") || "",
            responseUrl: response.url || url,
            bytes,
            cacheBefore,
            cacheAfter
          };
        } catch (error) {
          const cacheAfter = await inspectAudioCache(url);
          return {
            ok: false,
            status: null,
            statusText: "FETCH_ERROR",
            contentType: "",
            responseUrl: url,
            bytes: null,
            error: describeError(error),
            cacheBefore,
            cacheAfter
          };
        }
      }

      async function testAudioCandidate(candidatePath) {
        const url = resolveAudioUrl(candidatePath);
        const audio = new Audio(url);
        audio.preload = "auto";
        audio.volume = 0.65;
        audio.muted = false;
        audio.loop = false;

        let loadedMetadata = false;
        let loadedData = false;
        let canPlay = false;
        let playingStarted = false;
        let ended = false;
        let loadState = "loading";
        let loadException = null;

        const loadPromise = new Promise((resolve) => {
          let settled = false;
          const finish = (state) => {
            if (settled) {
              return;
            }
            settled = true;
            loadState = state;
            resolve(loadState);
          };
          audio.addEventListener("loadedmetadata", () => {
            loadedMetadata = true;
          }, { once: true });
          audio.addEventListener("loadeddata", () => {
            loadedData = true;
          }, { once: true });
          audio.addEventListener("canplay", () => {
            canPlay = true;
            finish("canplay");
          }, { once: true });
          audio.addEventListener("playing", () => {
            playingStarted = true;
            finish("playing");
          }, { once: true });
          audio.addEventListener("ended", () => {
            ended = true;
            finish("ended");
          }, { once: true });
          audio.addEventListener("error", () => {
            finish("mediaerror");
          }, { once: true });
          window.setTimeout(() => finish("timeout"), 2200);
        });

        let resolvePlay;
        let playTimeout;
        const playPromise = new Promise((resolve) => {
          resolvePlay = resolve;
          let settled = false;
          const finish = (status, error) => {
            if (settled) {
              return;
            }
            settled = true;
            if (playTimeout) {
              window.clearTimeout(playTimeout);
            }
            resolve({
              status,
              error: error ? describeError(error) : "none",
              rejectedName: error && typeof error.name === "string" ? error.name : "",
              rejectedMessage: error && typeof error.message === "string" ? error.message : ""
            });
          };

          try {
            audio.load();
          } catch (error) {
            loadException = describeError(error);
          }

          try {
            const playRequest = audio.play();
            if (playRequest && typeof playRequest.then === "function") {
              playRequest.then(
                () => finish("RESOLVED"),
                (error) => finish("REJECTED", error)
              );
            } else {
              finish("RESOLVED");
            }
          } catch (error) {
            finish("REJECTED", error);
          }
          playTimeout = window.setTimeout(() => finish("TIMEOUT"), 2500);
        });

        const fetchPromise = fetchAudioCandidate(url);
        const [playInfo, fetchInfo, loadInfo] = await Promise.all([
          playPromise,
          fetchPromise,
          loadPromise
        ]);
        if (playInfo.status === "RESOLVED") {
          await waitForAudioTestMs(650);
        }
        try {
          if (!audio.paused) {
            audio.pause();
          }
        } catch (error) {
          // El reporte conservará el resultado de play() aunque pause() no esté disponible.
        }

        const mediaError = audio.error
          ? { code: audio.error.code, message: audio.error.message || "" }
          : null;
        const cacheMatched = Boolean(
          fetchInfo.cacheAfter && fetchInfo.cacheAfter.matched
          || fetchInfo.cacheBefore && fetchInfo.cacheBefore.matched
        );
        const successful = playInfo.status === "RESOLVED"
          && (fetchInfo.ok || cacheMatched);

        return {
          candidatePath,
          url,
          extension: detectAudioExtension(url),
          readyState: audio.readyState,
          readyStateName: readyStateName(audio.readyState),
          loadState: loadInfo,
          loadedMetadata,
          loadedData,
          canPlay,
          playingStarted,
          ended,
          loadException,
          fetch: fetchInfo,
          play: playInfo,
          mediaError,
          cacheMatched,
          successful
        };
      }

      async function testRawAudioPath(path) {
        if (!path) {
          return {
            successful: false,
            resolvedUrl: "",
            attempts: [],
            reason: "NOT_CONFIGURED"
          };
        }
        const candidates = window.EnglishTimeRewards
          && typeof window.EnglishTimeRewards.getAudioCandidates === "function"
          ? window.EnglishTimeRewards.getAudioCandidates(path)
          : [path];
        const attempts = [];
        for (const candidate of candidates) {
          const attempt = await testAudioCandidate(candidate);
          attempts.push(attempt);
          if (attempt.successful) {
            return {
              successful: true,
              resolvedUrl: attempt.url,
              attempt,
              attempts
            };
          }
        }
        return {
          successful: false,
          resolvedUrl: candidates.length ? resolveAudioUrl(candidates[0]) : resolveAudioUrl(path),
          attempts,
          reason: attempts.length ? "ALL_CANDIDATES_FAILED" : "NO_CANDIDATES"
        };
      }

      async function testSpeechFallback(text) {
        if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
          return {
            successful: false,
            status: "UNAVAILABLE",
            detail: "speechSynthesis/SpeechSynthesisUtterance unavailable"
          };
        }

        return new Promise((resolve) => {
          let settled = false;
          let started = false;
          let ended = false;
          let errorMessage = "";
          const finish = (status, detail) => {
            if (settled) {
              return;
            }
            settled = true;
            resolve({
              successful: status === "RESOLVED",
              status,
              detail,
              started,
              ended,
              errorMessage,
              speechSynthesis: {
                speaking: window.speechSynthesis.speaking,
                pending: window.speechSynthesis.pending,
                paused: window.speechSynthesis.paused
              }
            });
          };

          try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = "en-US";
            utterance.rate = 0.88;
            utterance.addEventListener("start", () => {
              started = true;
            }, { once: true });
            utterance.addEventListener("end", () => {
              ended = true;
              finish("RESOLVED", `spoken="${text}"`);
            }, { once: true });
            utterance.addEventListener("error", (event) => {
              errorMessage = event && event.error ? event.error : "speech synthesis error";
              finish("REJECTED", `spoken="${text}"`);
            }, { once: true });
            window.speechSynthesis.speak(utterance);
            window.setTimeout(() => {
              finish(
                started ? "RESOLVED" : "TIMEOUT",
                started ? `voice started="${text}"` : `voice timeout="${text}"`
              );
            }, 3000);
          } catch (error) {
            finish("REJECTED", describeError(error));
          }
        });
      }

      function beginAudioContextDiagnostic() {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
          return {
            available: false,
            state: "unavailable",
            resumePromise: Promise.resolve("unavailable"),
            close: () => {}
          };
        }
        try {
          const context = new AudioContextClass();
          const initialState = context.state || "unknown";
          let resumeInfo = "resume() called";
          let resumePromise;
          if (typeof context.resume === "function") {
            resumePromise = context.resume()
              .then(() => "RESOLVED")
              .catch((error) => `REJECTED: ${describeError(error)}`);
          } else {
            resumePromise = Promise.resolve("resume() unavailable");
          }
          return {
            available: true,
            context,
            initialState,
            state: context.state || "unknown",
            resumeInfo,
            resumePromise,
            close: () => {
              if (typeof context.close === "function" && context.state !== "closed") {
                try {
                  const closing = context.close();
                  if (closing && typeof closing.catch === "function") {
                    closing.catch(() => {});
                  }
                } catch (error) {
                  // El estado del contexto ya quedó registrado en el reporte.
                }
              }
            }
          };
        } catch (error) {
          return {
            available: true,
            initialState: "constructor error",
            state: "constructor error",
            resumeInfo: `REJECTED: ${describeError(error)}`,
            resumePromise: Promise.resolve(`REJECTED: ${describeError(error)}`),
            close: () => {}
          };
        }
      }

      async function collectAudioTestEnvironment() {
        let registration = null;
        let registrationError = "";
        if ("serviceWorker" in navigator) {
          try {
            registration = await navigator.serviceWorker.getRegistration("./");
          } catch (error) {
            registrationError = describeError(error);
          }
        }

        let cacheNames = [];
        let cacheError = "";
        if ("caches" in window) {
          try {
            cacheNames = await window.caches.keys();
          } catch (error) {
            cacheError = describeError(error);
          }
        }
        const versionMatch = cacheNames
          .map((name) => /^english-time-static-(.+)$/.exec(name))
          .filter((match) => match)
          .sort((left, right) => right[1].localeCompare(left[1], undefined, { numeric: true }))
          [0];
        const standaloneMatch = typeof window.matchMedia === "function"
          && window.matchMedia("(display-mode: standalone)").matches;
        const iosStandalone = navigator.standalone === true;
        const displayMode = standaloneMatch || iosStandalone ? "standalone" : "browser";
        const ua = navigator.userAgent || "";
        const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
        const uaData = navigator.userActivation
          ? {
              isActive: navigator.userActivation.isActive,
              hasBeenActive: navigator.userActivation.hasBeenActive
            }
          : null;
        const network = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

        const active = registration && registration.active
          ? {
              scriptURL: registration.active.scriptURL,
              state: registration.active.state
            }
          : null;
        const waiting = registration && registration.waiting
          ? {
              scriptURL: registration.waiting.scriptURL,
              state: registration.waiting.state
            }
          : null;
        const installing = registration && registration.installing
          ? {
              scriptURL: registration.installing.scriptURL,
              state: registration.installing.state
            }
          : null;

        return {
          standaloneMatch,
          iosStandalone,
          displayMode,
          mobileUa,
          ua,
          uaData,
          maxTouchPoints: navigator.maxTouchPoints || 0,
          platform: navigator.platform || "",
          online: navigator.onLine,
          networkType: network && network.effectiveType ? network.effectiveType : "unknown",
          secureContext: window.isSecureContext === true,
          serviceWorkerSupported: "serviceWorker" in navigator,
          controller: navigator.serviceWorker && navigator.serviceWorker.controller
            ? {
                scriptURL: navigator.serviceWorker.controller.scriptURL,
                state: navigator.serviceWorker.controller.state
              }
            : null,
          registrationScope: registration ? registration.scope : "",
          registrationUpdateViaCache: registration ? registration.updateViaCache : "",
          registrationError,
          active,
          waiting,
          installing,
          cacheNames,
          cacheError,
          detectedVersion: versionMatch ? versionMatch[1] : "not-detected",
          speechSynthesisAvailable: "speechSynthesis" in window,
          speechSynthesisUtteranceAvailable: "SpeechSynthesisUtterance" in window,
          speechSpeaking: "speechSynthesis" in window ? window.speechSynthesis.speaking : false,
          speechPending: "speechSynthesis" in window ? window.speechSynthesis.pending : false,
          speechPaused: "speechSynthesis" in window ? window.speechSynthesis.paused : false
        };
      }

      function getAudioTestSamples() {
        settings = window.EnglishTimeRewards.readSettings();
        const greeting = WORDS.greetings.find((item) => item.id === "hello");
        const day = WORDS.days.find((item) => item.id === "monday");
        const month = WORDS.months.find((item) => item.id === "january");
        const alphabet = WORDS.alphabet.find((item) => item.id === "letter-a");
        const letterAPath = settings.asteroid.audioMap["letterA"]
          || (alphabet && alphabet.audio)
          || "audio/letters/a.wav";

        return [
          {
            key: "greetings.hello",
            label: "Greetings · Hello",
            path: greeting && greeting.audio ? greeting.audio : "audio/greetings/hello.wav",
            speechText: "Hello"
          },
          {
            key: "days.monday",
            label: "Days · Monday",
            path: day && day.audio ? day.audio : "audio/days/monday.wav",
            speechText: "Monday"
          },
          {
            key: "months.january",
            label: "Months · January",
            path: month && month.audio ? month.audio : "audio/months/january.wav",
            speechText: "January"
          },
          {
            key: "alphabet.A",
            label: "Alphabet · A",
            path: letterAPath,
            speechText: "A"
          },
          {
            key: "numbers.unit-7",
            label: "Numbers unitario · 7",
            path: "audio/numbers/7.wav",
            speechText: "seven"
          },
          {
            key: "numbers.compound-42",
            label: "Numbers compuesto · 42",
            path: "audio/numbers/42.wav",
            compoundParts: ["audio/numbers/40.wav", "audio/numbers/2.wav"],
            speechText: "forty two"
          },
          {
            key: "feedback.correct",
            label: "Feedback · Correct",
            path: settings.feedbackAudios.correct || ""
          },
          {
            key: "asteroid.laser",
            label: "Asteroid effect · Laser",
            path: settings.asteroid.audioMap.laser || ""
          },
          {
            key: "feedback.dashboard-music",
            label: "Dashboard music",
            path: settings.feedbackAudios["dashboard-music"] || ""
          }
        ];
      }

      async function testOneAudioSample(sample) {
        if (Array.isArray(sample.compoundParts)) {
          const direct = await testRawAudioPath(sample.path);
          if (direct.successful) {
            return {
              ...sample,
              status: "OK",
              fallback: "none · direct",
              direct,
              resolvedUrl: direct.resolvedUrl
            };
          }

          const parts = [];
          for (const partPath of sample.compoundParts) {
            parts.push(await testRawAudioPath(partPath));
          }
          if (parts.every((part) => part.successful)) {
            return {
              ...sample,
              status: "FALLBACK",
              fallback: "compound parts · 40.wav + 2.wav",
              direct,
              parts,
              resolvedUrl: parts.map((part) => part.resolvedUrl).join(" -> ")
            };
          }

          const speech = await testSpeechFallback(sample.speechText);
          return {
            ...sample,
            status: speech.successful ? "FALLBACK" : "ERROR",
            fallback: speech.successful
              ? `browser speech · ${sample.speechText}`
              : `browser speech failed · ${speech.status}`,
            direct,
            parts,
            speech,
            resolvedUrl: "no media file successfully played"
          };
        }

        const direct = await testRawAudioPath(sample.path);
        if (direct.successful) {
          return {
            ...sample,
            status: "OK",
            fallback: "none · direct",
            direct,
            resolvedUrl: direct.resolvedUrl
          };
        }

        if (sample.speechText) {
          const speech = await testSpeechFallback(sample.speechText);
          return {
            ...sample,
            status: speech.successful ? "FALLBACK" : "ERROR",
            fallback: speech.successful
              ? `browser speech · ${sample.speechText}`
              : `browser speech failed · ${speech.status}`,
            direct,
            speech,
            resolvedUrl: direct.resolvedUrl
          };
        }

        return {
          ...sample,
          status: "ERROR",
          fallback: direct.reason === "NOT_CONFIGURED"
            ? "none · audio not configured"
            : "none · no browser voice configured for this sample",
          direct,
          resolvedUrl: direct.resolvedUrl
        };
      }

      function formatCacheInfo(cacheInfo) {
        if (!cacheInfo) {
          return "unknown";
        }
        if (!cacheInfo.supported) {
          return "Cache API unavailable";
        }
        if (cacheInfo.error) {
          return `check error=${cacheInfo.error}`;
        }
        if (!cacheInfo.matched) {
          return "no match";
        }
        return `matched cache=${cacheInfo.cacheName}; status=${cacheInfo.status}; content-type=${cacheInfo.contentType || "unknown"}`;
      }

      function formatFetchInfo(fetchInfo) {
        if (!fetchInfo) {
          return "not attempted";
        }
        if (fetchInfo.statusText === "FETCH_ERROR") {
          return `ERROR ${fetchInfo.error || "fetch failed"}; bytes=unknown`;
        }
        const bytes = fetchInfo.bytes === null ? "unknown" : String(fetchInfo.bytes);
        const statusText = fetchInfo.statusText ? ` ${fetchInfo.statusText}` : "";
        return `${fetchInfo.ok ? "OK" : "ERROR"} HTTP=${fetchInfo.status}${statusText}; content-type=${fetchInfo.contentType || "unknown"}; bytes=${bytes}; responseUrl=${fetchInfo.responseUrl}`;
      }

      function formatCandidateAttempt(attempt) {
        const mediaError = describeMediaError(attempt.mediaError);
        const cacheBefore = formatCacheInfo(attempt.fetch.cacheBefore);
        const cacheAfter = formatCacheInfo(attempt.fetch.cacheAfter);
        return [
          `    candidateUrl=${attempt.url}`,
          `    extension=${attempt.extension}`,
          `    readyState=${attempt.readyState} (${attempt.readyStateName})`,
          `    load=${attempt.loadState}; loadedmetadata=${attempt.loadedMetadata}; loadeddata=${attempt.loadedData}; canplay=${attempt.canPlay}; playing=${attempt.playingStarted}; ended=${attempt.ended}`,
          `    loadException=${attempt.loadException || "none"}`,
          `    fetch=${formatFetchInfo(attempt.fetch)}`,
          `    cacheBefore=${cacheBefore}`,
          `    cacheAfter=${cacheAfter}`,
          `    play()=${attempt.play.status}; playDetail=${attempt.play.error}; MediaError=${mediaError}`
        ].join("\n");
      }

      function formatSpeechInfo(speech) {
        if (!speech) {
          return "not attempted";
        }
        const synthesis = speech.speechSynthesis
          ? `speaking=${speech.speechSynthesis.speaking}; pending=${speech.speechSynthesis.pending}; paused=${speech.speechSynthesis.paused}`
          : "no synthesis state";
        return `${speech.status}; detail=${speech.detail}; started=${speech.started}; ended=${speech.ended}; error=${speech.errorMessage || "none"}; ${synthesis}`;
      }

      function formatAudioTestSample(sample, index) {
        const lines = [
          `[${index + 1}] ${sample.label}`,
          `key/ID=${sample.key}`,
          `sourcePath=${sample.path || "(not configured)"}`,
          `finalResolvedUrl=${sample.resolvedUrl || "(none)"}`,
          `fallback/voice=${sample.fallback}`
        ];

        const directAttempts = sample.direct && sample.direct.attempts
          ? sample.direct.attempts
          : [];
        let summaryAttempt = null;
        if (sample.direct && sample.direct.attempt) {
          summaryAttempt = sample.direct.attempt;
        } else if (Array.isArray(sample.parts)) {
          const successfulPart = sample.parts.find((part) => part.attempt);
          if (successfulPart) {
            summaryAttempt = successfulPart.attempt;
          }
        }
        if (!summaryAttempt && directAttempts.length) {
          summaryAttempt = directAttempts[0];
        }
        if (summaryAttempt) {
          lines.push(
            `extension=${summaryAttempt.extension}`,
            `readyState=${summaryAttempt.readyState} (${summaryAttempt.readyStateName})`,
            `fetch=${formatFetchInfo(summaryAttempt.fetch)}`,
            `play()=${summaryAttempt.play.status}; playDetail=${summaryAttempt.play.error}; MediaError=${describeMediaError(summaryAttempt.mediaError)}`
          );
        } else {
          lines.push(
            "extension=not-detected",
            "readyState=not-probed",
            `fetch=${sample.direct && sample.direct.reason === "NOT_CONFIGURED" ? "NOT_CONFIGURED" : "not-attempted"}`,
            "play()=not-attempted; MediaError=none"
          );
        }

        if (directAttempts.length) {
          lines.push("directCandidates:");
          directAttempts.forEach((attempt) => {
            lines.push(formatCandidateAttempt(attempt));
          });
        } else if (sample.direct && sample.direct.reason) {
          lines.push(`directCandidates=none (${sample.direct.reason})`);
        }

        if (Array.isArray(sample.parts)) {
          lines.push("compoundParts:");
          sample.parts.forEach((part, partIndex) => {
            lines.push(`  part[${partIndex + 1}] sourcePath=${sample.compoundParts[partIndex]}`);
            if (part.attempts && part.attempts.length) {
              part.attempts.forEach((attempt) => {
                lines.push(formatCandidateAttempt(attempt));
              });
            } else {
              lines.push(`  partResult=${part.reason || "NOT_CONFIGURED"}`);
            }
          });
        }

        if (sample.speech) {
          lines.push(`browserVoice=${formatSpeechInfo(sample.speech)}`);
        }

        lines.push(`result=${sample.status}`);
        return lines.join("\n");
      }

      function buildAudioTestReport(environment, contextInfo, resumeResult, results) {
        const counts = results.reduce((summary, result) => {
          summary[result.status] = (summary[result.status] || 0) + 1;
          return summary;
        }, { OK: 0, ERROR: 0, FALLBACK: 0 });
        const overall = counts.ERROR > 0
          ? "ERROR"
          : counts.FALLBACK > 0
            ? "FALLBACK"
            : "OK";
        const now = new Date();
        const cacheVersion = environment.detectedVersion === "not-detected"
          ? "not-detected"
          : environment.detectedVersion;
        const contextState = contextInfo && contextInfo.context
          ? contextInfo.context.state
          : contextInfo && contextInfo.state
            ? contextInfo.state
            : "unavailable";

        const lines = [
          "=== English Time! AUDIO DIAGNOSTIC REPORT ===",
          `timestampISO=${now.toISOString()}`,
          `timestampLocal=${now.toLocaleString()}`,
          "",
          "[DEPLOYMENT]",
          `location.href=${window.location.href}`,
          `origin=${window.location.origin}`,
          `protocol=${window.location.protocol}`,
          `secureContext=${environment.secureContext}`,
          `PWA/displayMode=${environment.displayMode}; standaloneMatch=${environment.standaloneMatch}; iOSStandalone=${environment.iosStandalone}`,
          `mobileUserAgent=${environment.mobileUa}; UA=${environment.ua}`,
          `platform=${environment.platform}; maxTouchPoints=${environment.maxTouchPoints}`,
          `online=${environment.online}; effectiveNetworkType=${environment.networkType}`,
          `navigator.userActivation=${environment.uaData ? `isActive=${environment.uaData.isActive}; hasBeenActive=${environment.uaData.hasBeenActive}` : "not exposed"}`,
          "",
          "[SERVICE_WORKER_AND_CACHE]",
          `serviceWorkerSupported=${environment.serviceWorkerSupported}`,
          `controller=${environment.controller ? `${environment.controller.scriptURL} (${environment.controller.state})` : "none"}`,
          `registrationScope=${environment.registrationScope || "none"}`,
          `registrationUpdateViaCache=${environment.registrationUpdateViaCache || "unknown"}`,
          `registrationError=${environment.registrationError || "none"}`,
          `active=${environment.active ? `${environment.active.scriptURL} (${environment.active.state})` : "none"}`,
          `waiting=${environment.waiting ? `${environment.waiting.scriptURL} (${environment.waiting.state})` : "none"}`,
          `installing=${environment.installing ? `${environment.installing.scriptURL} (${environment.installing.state})` : "none"}`,
          `detectedCacheVersion=${cacheVersion}`,
          `cacheNames=${environment.cacheNames.length ? environment.cacheNames.join(" | ") : "none"}`,
          `cacheError=${environment.cacheError || "none"}`,
          "",
          "[GLOBAL_AUDIO_STATE]",
          "mute=dashboard music app state is not exposed/persisted on Admin; test Audio elements use muted=false",
          `AudioContextAvailable=${contextInfo.available}; initialState=${contextInfo.initialState || "unknown"}; resume=${resumeResult}; finalState=${contextState}`,
          `speechSynthesisAvailable=${environment.speechSynthesisAvailable}; SpeechSynthesisUtteranceAvailable=${environment.speechSynthesisUtteranceAvailable}`,
          `speechSynthesisState=speaking=${environment.speechSpeaking}; pending=${environment.speechPending}; paused=${environment.speechPaused}`,
          `summary=OVERALL ${overall}; OK=${counts.OK}; FALLBACK=${counts.FALLBACK}; ERROR=${counts.ERROR}`,
          "",
          "[SAMPLES]"
        ];

        results.forEach((sample, index) => {
          lines.push(formatAudioTestSample(sample, index));
          lines.push("");
        });

        lines.push("[END_REPORT]");
        return lines.join("\n");
      }

      function registerAdminServiceWorker() {
        if (!("serviceWorker" in navigator) || window.location.protocol === "file:") {
          return;
        }
        const adminReloadKey = "english-time-admin-pwa-reloaded-v1";
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          try {
            if (!window.sessionStorage.getItem(adminReloadKey)) {
              window.sessionStorage.setItem(adminReloadKey, "1");
              window.location.reload();
            }
          } catch (error) {
            window.location.reload();
          }
        });
        navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
          .then((registration) => {
            const activateWaitingWorker = () => {
              if (registration.waiting
                && navigator.serviceWorker.controller
                && typeof registration.waiting.postMessage === "function") {
                registration.waiting.postMessage({ type: "SKIP_WAITING" });
              }
            };
            activateWaitingWorker();
            registration.addEventListener("updatefound", () => {
              const installingWorker = registration.installing;
              if (!installingWorker) {
                return;
              }
              installingWorker.addEventListener("statechange", () => {
                if (installingWorker.state === "installed"
                  && navigator.serviceWorker.controller) {
                  activateWaitingWorker();
                }
              });
            });
            return registration.update();
          })
          .catch((error) => {
            showMessage(`No se pudo registrar el Service Worker para el test: ${describeError(error)}`, true);
          });
      }

      async function copyAudioTestReport() {
        if (!latestAudioReport) {
          audioTestStatus.textContent = "Ejecuta el test antes de copiar.";
          audioTestStatus.classList.add("is-error");
          return;
        }

        let copied = false;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            await navigator.clipboard.writeText(latestAudioReport);
            copied = true;
          }
        } catch (error) {
          copied = false;
        }

        if (!copied) {
          try {
            audioTestReport.focus();
            audioTestReport.select();
            audioTestReport.setSelectionRange(0, audioTestReport.value.length);
            copied = document.execCommand("copy");
          } catch (error) {
            copied = false;
          }
        }

        audioTestStatus.classList.toggle("is-error", !copied);
        audioTestStatus.textContent = copied
          ? "Reporte copiado. Ya puedes pegarlo."
          : "No se pudo copiar automáticamente. Mantén pulsado el texto del reporte y elige Copiar.";
      }

      async function runQuickAudioTest() {
        runAudioTestButton.disabled = true;
        copyAudioReportButton.disabled = true;
        audioTestStatus.classList.remove("is-error");
        audioTestStatus.textContent = "Preparando AudioContext y primeras muestras…";
        audioTestReport.value = "";
        latestAudioReport = "";

        const contextInfo = beginAudioContextDiagnostic();
        const samples = getAudioTestSamples();
        const results = [];

        try {
          for (let index = 0; index < samples.length; index += 1) {
            audioTestStatus.textContent = `Probando ${index + 1}/${samples.length}: ${samples[index].label}`;
            const result = await testOneAudioSample(samples[index]);
            results.push(result);
          }

          const environment = await collectAudioTestEnvironment();
          let resumeResult = "not awaited";
          try {
            resumeResult = await contextInfo.resumePromise;
          } catch (error) {
            resumeResult = `REJECTED: ${describeError(error)}`;
          }

          latestAudioReport = buildAudioTestReport(
            environment,
            contextInfo,
            resumeResult,
            results
          );
          if (contextInfo.close) {
            contextInfo.close();
          }
          audioTestReport.value = latestAudioReport;
          const counts = results.reduce((summary, result) => {
            summary[result.status] = (summary[result.status] || 0) + 1;
            return summary;
          }, { OK: 0, FALLBACK: 0, ERROR: 0 });
          const overall = counts.ERROR > 0
            ? "ERROR"
            : counts.FALLBACK > 0
              ? "FALLBACK"
              : "OK";
          audioTestStatus.classList.toggle("is-error", overall === "ERROR");
          audioTestStatus.textContent =
            `Test terminado: ${overall} · OK=${counts.OK} · FALLBACK=${counts.FALLBACK} · ERROR=${counts.ERROR}.`;
          copyAudioReportButton.disabled = false;
        } catch (error) {
          const errorMessage = `El test rápido se interrumpió: ${describeError(error)}`;
          audioTestStatus.textContent = errorMessage;
          audioTestStatus.classList.add("is-error");
          latestAudioReport = [
            "=== English Time! AUDIO DIAGNOSTIC REPORT ===",
            `timestampISO=${new Date().toISOString()}`,
            `location.href=${window.location.href}`,
            `origin=${window.location.origin}`,
            `fatalError=${errorMessage}`
          ].join("\n");
          audioTestReport.value = latestAudioReport;
          copyAudioReportButton.disabled = false;
        } finally {
          runAudioTestButton.disabled = false;
        }
      }

      function initializeAudioDiagnostic() {
        if (!runAudioTestButton || !copyAudioReportButton
          || !audioTestStatus || !audioTestReport) {
          return;
        }
        runAudioTestButton.addEventListener("click", runQuickAudioTest);
        copyAudioReportButton.addEventListener("click", copyAudioTestReport);
      }

    return Object.freeze({
      describeError,
      initializeAudioDiagnostic,
      registerAdminServiceWorker
    });
  }

  window.EnglishTimeAdminDiagnostics = Object.freeze({
    createController
  });
})();
