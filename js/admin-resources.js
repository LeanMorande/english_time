// Gestión de archivos, validación, grabación y audios del administrador.
(() => {
  function createController({
    catalog,
    diagnostics,
    navigation,
    showMessage,
    store
  }) {
    const {
      alphabetAudioDefinitions,
      asteroidAudioDefinitions,
      asteroidGameDefinitions,
      feedbackDetails,
      items
    } = catalog;
    const describeError = diagnostics.describeError;
    const audioVoiceMarginBeforeMs = 120;
    const audioVoiceMarginAfterMs = 160;
    const audioFadeInMs = 12;
    const audioFadeOutMs = 16;
    const imageInput = document.getElementById("image-input");
    const imageOutput = document.getElementById("image-output");
    const imagePlaceholder = document.getElementById("image-placeholder");
    const imageStatus = document.getElementById("image-status");
    const audioPreview = document.getElementById("audio-preview");
    const audioStatus = document.getElementById("audio-status");
    const downloadAudioButton = document.getElementById("download-audio");
    const folderStatus = document.getElementById("folder-status");
    const recordButton = document.getElementById("record-audio");
    const stopButton = document.getElementById("stop-audio");
    const recordIndicator = document.getElementById("record-indicator");
    const wordRecordingControls = {
      recordButton,
      stopButton,
      indicator: recordIndicator,
      status: audioStatus
    };
    const saveImageButton = document.getElementById("save-image");
    const saveAudioButton = document.getElementById("save-audio");
    const saveAudioNextButton = document.getElementById("save-audio-next");
    const feedbackItems = [...document.querySelectorAll(".feedback-item")];
    const asteroidAudioSettings = document.getElementById("asteroid-audio-settings");
    const alphabetAudioSettings = document.getElementById("alphabet-audio-settings");
    const asteroidRequiredGames = document.getElementById("asteroid-required-games");
    const asteroidSettingsStatus = document.getElementById("asteroid-settings-status");
    const asteroidDirectAccess = document.getElementById("asteroid-direct-access");
    const scanBatchAudioButton = document.getElementById("scan-batch-audio");
    const applyBatchAudioButton = document.getElementById("apply-batch-audio");
    const copyBatchAudioReportButton = document.getElementById("copy-batch-audio-report");
    const batchAudioStatus = document.getElementById("batch-audio-status");
    const batchAudioReport = document.getElementById("batch-audio-report");
    let latestBatchAudioReport = "";
    let batchAudioPlan = [];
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
    const selectedFeedbackAudio = new Map();
    const feedbackPreviewUrls = new Map();
    const selectedAsteroidAudio = new Map();
    const asteroidPreviewUrls = new Map();

    function getCurrentItem() {
      return items[navigation.currentIndex];
    }

    function saveRewardConfigFile() {
      return store.saveConfigFile(saveFile);
    }

    function saveAsteroidConfiguration() {
      return store.saveQueuedConfig(saveFile);
    }

    function selectImage(file) {
      selectedImage = file;
      saveImageButton.disabled = !selectedImage;
      if (selectedImage) {
        setImagePreview(selectedImage);
      }
    }

    function hasRecordedAudio() {
      return Boolean(recordedAudio);
    }

    function stopRecording() {
      stopSharedRecording(wordRecordingControls);
    }

    function resetCurrentItem() {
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
    }

      async function decodeBatchAudioInfo(file) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) {
          throw new Error("Este navegador no puede analizar archivos WAV.");
        }
        const context = new AudioContext();
        try {
          const buffer = await context.decodeAudioData(await file.arrayBuffer());
          const frameSize = Math.max(1, Math.floor(buffer.sampleRate * 0.005));
          let peak = 0;
          for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
            const samples = buffer.getChannelData(channel);
            for (let index = 0; index < samples.length; index += 1) {
              peak = Math.max(peak, Math.abs(samples[index]));
            }
          }
          const threshold = Math.max(0.0025, Math.min(0.012, peak * 0.045));
          let firstActive = -1;
          let lastActive = -1;
          let sustainedFrames = 0;
          for (let frame = 0; frame < buffer.length; frame += frameSize) {
            const end = Math.min(buffer.length, frame + frameSize);
            let sumSquares = 0;
            let sampleCount = 0;
            for (let sample = frame; sample < end; sample += 1) {
              let framePeak = 0;
              for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
                framePeak = Math.max(framePeak, Math.abs(buffer.getChannelData(channel)[sample]));
              }
              sumSquares += framePeak * framePeak;
              sampleCount += 1;
            }
            const rms = Math.sqrt(sumSquares / Math.max(1, sampleCount));
            if (rms >= threshold) {
              sustainedFrames += 1;
              if (sustainedFrames >= 3) {
                if (firstActive < 0) firstActive = Math.max(0, frame - (2 * frameSize));
                lastActive = end;
              }
            } else {
              sustainedFrames = 0;
            }
          }
          const durationMs = buffer.duration * 1000;
          const voiceStartMs = firstActive >= 0
            ? firstActive / buffer.sampleRate * 1000
            : 0;
          const voiceEndMs = lastActive >= 0
            ? lastActive / buffer.sampleRate * 1000
            : durationMs;
          return {
            durationMs,
            voiceStartMs,
            voiceEndMs,
            leadPaddingMs: voiceStartMs,
            tailPaddingMs: Math.max(0, durationMs - voiceEndMs),
            detected: firstActive >= 0
          };
        } finally {
          await context.close();
        }
      }

      async function getBatchBackupFile(path) {
        if (!projectDirectory) {
          return null;
        }
        const filename = path.split("/").pop();
        const backupCategory = backupCategoryForPath(path);
        const backupPath = `audio/backup/${backupCategory}/${filename}`;
        try {
          const handle = await getProjectFile(backupPath, false);
          return await handle.getFile();
        } catch (error) {
          if (error.name === "NotFoundError") {
            return null;
          }
          throw error;
        }
      }

      function uniqueBatchAudioItems() {
        const unique = new Map();
        items.forEach((item) => {
          if (item.category !== "Greetings"
            && item.category !== "Days"
            && item.category !== "Months"
            && item.category !== "Alphabet"
            && item.category !== "Numbers") {
            return;
          }
          if (typeof item.audio === "string" && item.audio) {
            unique.set(item.audio, item);
          }
        });
        return [...unique.values()];
      }

      async function scanBatchAudioRepair() {
        if (!projectDirectory) {
          batchAudioStatus.textContent = "Elige primero la carpeta del proyecto.";
          batchAudioStatus.classList.add("is-error");
          return;
        }

        scanBatchAudioButton.disabled = true;
        applyBatchAudioButton.disabled = true;
        copyBatchAudioReportButton.disabled = true;
        batchAudioStatus.classList.remove("is-error");
        batchAudioStatus.textContent = "Analizando audios de palabras…";
        batchAudioReport.value = "";
        latestBatchAudioReport = "";
        batchAudioPlan = [];

        const now = new Date();
        const lines = [
          "=== English Time! BATCH AUDIO REPAIR REPORT ===",
          `timestampISO=${now.toISOString()}`,
          `project=connected`,
          "",
          "[SCAN]"
        ];
        const candidates = uniqueBatchAudioItems();

        for (let index = 0; index < candidates.length; index += 1) {
          const item = candidates[index];
          batchAudioStatus.textContent =
            `Analizando ${index + 1}/${candidates.length}: ${item.texto}`;
          try {
            const activeHandle = await getProjectFile(item.audio, false);
            const activeFile = await activeHandle.getFile();
            const activeInfo = await decodeBatchAudioInfo(activeFile);
            const backupFile = await getBatchBackupFile(item.audio);
            let backupInfo = null;
            let restoreBackup = false;
            if (backupFile) {
              backupInfo = await decodeBatchAudioInfo(backupFile);
              const category = backupCategoryForPath(item.audio);
              restoreBackup = (category === "greetings" || category === "months")
                && backupInfo.durationMs >= activeInfo.durationMs + 200;
            }
            const action = restoreBackup
              ? "RESTORE_BACKUP_AND_TRIM"
              : "TRIM_IN_PLACE";
            batchAudioPlan.push({
              item,
              path: item.audio,
              activeFile,
              backupFile,
              activeInfo,
              backupInfo,
              restoreBackup,
              action
            });
            lines.push(
              `${item.category || "Word"} | ${item.texto} | ${item.audio}`,
              `  activeDurationMs=${Math.round(activeInfo.durationMs)}; voiceStartMs=${Math.round(activeInfo.voiceStartMs)}; voiceEndMs=${Math.round(activeInfo.voiceEndMs)}; lead=${Math.round(activeInfo.leadPaddingMs)}ms; tail=${Math.round(activeInfo.tailPaddingMs)}ms`,
              backupInfo
                ? `  backupDurationMs=${Math.round(backupInfo.durationMs)}; action=${action}`
                : `  backup=none; action=${action}`
            );
          } catch (error) {
            if (error.name === "NotFoundError") {
              lines.push(`${item.category || "Word"} | ${item.texto} | ${item.audio}`);
              lines.push("  active=missing; action=SKIP");
            } else {
              lines.push(`${item.category || "Word"} | ${item.texto} | ${item.audio}`);
              lines.push(`  analysis=ERROR ${describeError(error)}; action=SKIP`);
            }
          }
        }

        lines.push(
          "",
          `[PLAN] candidates=${batchAudioPlan.length}`,
          ...batchAudioPlan.map((entry) =>
            `- ${entry.path}: ${entry.action}`
          ),
          "[END_REPORT]"
        );
        latestBatchAudioReport = lines.join("\n");
        batchAudioReport.value = latestBatchAudioReport;
        batchAudioStatus.classList.remove("is-error");
        batchAudioStatus.textContent =
          `Análisis terminado: ${batchAudioPlan.length} archivos existentes listos para reparación.`;
        applyBatchAudioButton.disabled = batchAudioPlan.length === 0;
        copyBatchAudioReportButton.disabled = false;
        scanBatchAudioButton.disabled = false;
      }

      async function applyBatchAudioRepair() {
        if (!projectDirectory) {
          batchAudioStatus.textContent = "Elige primero la carpeta del proyecto.";
          batchAudioStatus.classList.add("is-error");
          return;
        }
        if (!batchAudioPlan.length) {
          batchAudioStatus.textContent = "Primero ejecuta Analizar lote.";
          batchAudioStatus.classList.add("is-error");
          return;
        }
        if (!window.confirm(
          "¿Aplicar el recorte en serie a los audios existentes de palabras?\n"
          + "Los archivos originales se conservarán en audio/backup/ cuando aún no tengan respaldo."
        )) {
          return;
        }

        applyBatchAudioButton.disabled = true;
        scanBatchAudioButton.disabled = true;
        copyBatchAudioReportButton.disabled = true;
        batchAudioStatus.classList.remove("is-error");
        const lines = [
          latestBatchAudioReport,
          "",
          "[APPLY]"
        ];
        let applied = 0;
        let skipped = 0;

        for (let index = 0; index < batchAudioPlan.length; index += 1) {
          const entry = batchAudioPlan[index];
          batchAudioStatus.textContent =
            `Reparando ${index + 1}/${batchAudioPlan.length}: ${entry.item.texto}`;
          try {
            const sourceFile = entry.restoreBackup ? entry.backupFile : entry.activeFile;
            if (!sourceFile) {
              throw new Error("No existe la fuente seleccionada.");
            }
            const beforeInfo = await decodeBatchAudioInfo(sourceFile);
            const processed = await trimRecording(sourceFile);
            const wavFile = new File(
              [processed.blob],
              entry.path.split("/").pop(),
              { type: "audio/wav" }
            );
            const savedDirectly = await saveFile(entry.path, wavFile);
            const afterInfo = await decodeBatchAudioInfo(wavFile);
            lines.push(
              `${entry.path}: ${entry.action}; before=${Math.round(beforeInfo.durationMs)}ms; after=${Math.round(afterInfo.durationMs)}ms; savedDirect=${savedDirectly}`
            );
            applied += 1;
          } catch (error) {
            lines.push(`${entry.path}: SKIPPED_ERROR ${describeError(error)}`);
            skipped += 1;
          }
        }

        lines.push(
          `summary=APPLIED ${applied}; SKIPPED ${skipped}`,
          "[END_REPORT]"
        );
        latestBatchAudioReport = lines.join("\n");
        batchAudioReport.value = latestBatchAudioReport;
        batchAudioStatus.classList.toggle("is-error", skipped > 0);
        batchAudioStatus.textContent =
          `Lote terminado: aplicados=${applied}; omitidos=${skipped}.`;
        applyBatchAudioButton.disabled = false;
        scanBatchAudioButton.disabled = false;
        copyBatchAudioReportButton.disabled = false;
      }

      async function copyBatchAudioReport() {
        if (!latestBatchAudioReport) {
          batchAudioStatus.textContent = "Primero ejecuta Analizar lote.";
          batchAudioStatus.classList.add("is-error");
          return;
        }
        let copied = false;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            await navigator.clipboard.writeText(latestBatchAudioReport);
            copied = true;
          }
        } catch (error) {
          copied = false;
        }
        if (!copied) {
          batchAudioReport.focus();
          batchAudioReport.select();
          batchAudioReport.setSelectionRange(0, batchAudioReport.value.length);
          copied = document.execCommand("copy");
        }
        batchAudioStatus.classList.toggle("is-error", !copied);
        batchAudioStatus.textContent = copied
          ? "Informe del lote copiado."
          : "No se pudo copiar automáticamente; mantén pulsado el informe y elige Copiar.";
      }

      function initializeBatchAudioRepair() {
        if (!scanBatchAudioButton || !applyBatchAudioButton
          || !copyBatchAudioReportButton || !batchAudioStatus || !batchAudioReport) {
          return;
        }
        scanBatchAudioButton.addEventListener("click", scanBatchAudioRepair);
        applyBatchAudioButton.addEventListener("click", applyBatchAudioRepair);
        copyBatchAudioReportButton.addEventListener("click", copyBatchAudioReport);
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
          const path = store.settings.asteroid.audioMap[definition.id];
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

      function recordingFile(blob) {
        return new File([blob], "recording.wav", { type: "audio/wav" });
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

      function encodeWav(buffer) {
        const channelCount = 1;
        const bytesPerSample = 2;
        const dataSize = buffer.length * channelCount * bytesPerSample;
        const output = new ArrayBuffer(44 + dataSize);
        const view = new DataView(output);
        const writeText = (offset, text) => {
          for (let index = 0; index < text.length; index += 1) {
            view.setUint8(offset + index, text.charCodeAt(index));
          }
        };

        writeText(0, "RIFF");
        view.setUint32(4, 36 + dataSize, true);
        writeText(8, "WAVE");
        writeText(12, "fmt ");
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, channelCount, true);
        view.setUint32(24, buffer.sampleRate, true);
        view.setUint32(28, buffer.sampleRate * channelCount * bytesPerSample, true);
        view.setUint16(32, channelCount * bytesPerSample, true);
        view.setUint16(34, bytesPerSample * 8, true);
        writeText(36, "data");
        view.setUint32(40, dataSize, true);

        for (let sampleIndex = 0; sampleIndex < buffer.length; sampleIndex += 1) {
          let sample = 0;
          for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
            sample += buffer.getChannelData(channel)[sampleIndex];
          }
          sample = Math.max(-1, Math.min(1, sample / buffer.numberOfChannels));
          const pcm = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
          view.setInt16(44 + sampleIndex * bytesPerSample, pcm, true);
        }
        return new Blob([output], { type: "audio/wav" });
      }

      async function audioFileAsWav(file) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) {
          throw new Error("Este navegador no puede convertir el audio seleccionado a WAV.");
        }
        const context = new AudioContext();
        try {
          const decoded = await context.decodeAudioData(await file.arrayBuffer());
          normalizeBuffer(decoded);
          applyMicroFades(decoded);
          const wav = encodeWav(decoded);
          const baseName = file.name.replace(/\.[^.]+$/, "") || "audio";
          return new File([wav], `${baseName}.wav`, { type: "audio/wav" });
        } finally {
          await context.close();
        }
      }

      async function trimRecording(blob) {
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
            blob: encodeWav(result.buffer),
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

        const mimeType = [
          "audio/webm;codecs=opus",
          "audio/webm",
          "audio/mp4;codecs=mp4a.40.2",
          "audio/mp4"
        ].find((type) => MediaRecorder.isTypeSupported(type));

        controls.recordButton.disabled = true;
        try {
          const stream = await recordingStream();
          if (!recordingPanelOpen()) {
            stopTracks();
            throw new Error("Mantén abierto el panel de grabación para usar el micrófono.");
          }
          const recorder = mimeType
            ? new MediaRecorder(stream, { mimeType })
            : new MediaRecorder(stream);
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
            const capture = new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" });
            if (capture.size === 0) {
              showMessage("La grabación quedó vacía. Inténtalo otra vez.", true);
              return;
            }
            try {
              const processed = await trimRecording(capture);
              await onRecording(recordingFile(processed.blob), processed.note);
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
          const assignedPath = store.settings.feedbackAudios[eventId];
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
            const activePath = store.settings.feedbackAudios[eventId];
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
              const activePath = store.settings.feedbackAudios[eventId];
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
                const activePath = store.settings.feedbackAudios[eventId];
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
        const activePath = store.settings.feedbackAudios[eventId];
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
          const activePath = store.settings.asteroid.audioMap[definition.id];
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
            const activePath = store.settings.asteroid.audioMap[definition.id];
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
            const activePath = store.settings.asteroid.audioMap[definition.id];
            status.textContent = `Grabación de sesión procesada (${note}); pruébala. Audio activo: ${activePath || "ninguno"}.`;
          }, controls);
        });

        clear.addEventListener("click", async () => {
          if (activeRecordingControls === controls) discardRecording();
          delete store.settings.asteroid.audioMap[definition.id];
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
            const savedSettings = window.EnglishTimeRewards.saveConfiguration(store.settings);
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
        store.refreshSettings();
        asteroidDirectAccess.checked = store.settings.asteroid.allowDirectAccess;
        asteroidAudioSettings.replaceChildren();
        asteroidAudioDefinitions.forEach((definition) => {
          asteroidAudioSettings.append(
            createAsteroidAudioItem(definition, store.settings.asteroid.audioMap[definition.id])
          );
        });
        alphabetAudioSettings.replaceChildren();
        alphabetAudioDefinitions.forEach((definition) => {
          alphabetAudioSettings.append(
            createAsteroidAudioItem(definition, store.settings.asteroid.audioMap[definition.id])
          );
        });

        asteroidRequiredGames.replaceChildren();
        asteroidGameDefinitions.forEach((game) => {
          const label = document.createElement("label");
          label.className = "asteroid-required-game";
          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.value = game.id;
          checkbox.checked = store.settings.asteroid.requiredGames.includes(game.id);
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
            throw new Error("Selecciona minijuegos de al menos dos columnas para desbloquear Asteroid.");
          }
          const currentAudioPaths = [...selectedAsteroidAudio.keys()]
            .map((id) => store.settings.asteroid.audioMap[id])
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
            const wavFile = await audioFileAsWav(file);
            const path = asteroidAudioPath(definition, wavFile);
            const savedDirectly = await saveFile(path, wavFile);
            asteroidAudioSavedDirectly = asteroidAudioSavedDirectly && savedDirectly;
            store.settings.asteroid.audioMap[id] = path;
          }
          store.settings.asteroid.requiredGames = requiredGames;
          store.settings.asteroid.allowDirectAccess = asteroidDirectAccess.checked;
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
            ? "Ajustes de Asteroid guardados."
            : "Mueve rewards-config.js a js/, los efectos a audio/asteroid/ y las letras a audio/letters/; luego vuelve a desplegar.", false);
          renderAsteroidSettings();
          await checkAsteroidFiles();
        } catch (error) {
          asteroidSettingsStatus.textContent = `No se pudieron guardar los ajustes: ${error.message}`;
          asteroidSettingsStatus.classList.add("is-error");
          showMessage(`No se pudieron guardar los ajustes de Asteroid: ${error.message}`, true);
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
          const wavFile = await audioFileAsWav(file);
          const path = `audio/feedback/${eventId}.wav`;
          if (store.settings.feedbackAudios[eventId]
            && !window.confirm(`Ya hay un audio activo en ${store.settings.feedbackAudios[eventId]}. ¿Quieres reemplazarlo?`)) {
            saveButton.disabled = false;
            return;
          }
          const savedDirectly = await saveFile(path, wavFile);
          store.settings.feedbackAudios[eventId] = path;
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
        const previousPath = store.settings.feedbackAudios[eventId];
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
        store.settings.feedbackAudios[eventId] = null;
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
          store.settings.feedbackAudios[eventId] = previousPath;
          audio.src = feedbackPreviewUrls.get(eventId) || previousPath;
          audio.hidden = false;
          audio.load();
          status.textContent = `No se pudo limpiar el audio: ${error.message}`;
          status.classList.add("is-error");
          clearButton.disabled = false;
          showMessage(`No se pudo limpiar el audio de feedback: ${error.message}`, true);
        }
      }

      async function checkCurrentFiles() {
        const item = getCurrentItem();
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
              if (getCurrentItem() === item) {
                setImagePreview(file);
                imageStatus.textContent = "Imagen guardada";
              }
            }, () => {
              if (getCurrentItem() === item) {
                imageStatus.textContent = "Falta la imagen";
              }
            });
          } else {
            clearImagePreview();
          }
          await checkStoredFile(item.audio, (file) => {
            if (getCurrentItem() === item) {
              wordAudioExists = true;
              setAudioPreview(file);
              audioStatus.textContent = `Activo desde el archivo ${item.audio}`;
            }
          }, () => {
            if (getCurrentItem() === item) {
              wordAudioExists = false;
              audioStatus.textContent = `Sin archivo activo en ${item.audio}`;
            }
          });
        } catch (error) {
          if (getCurrentItem() === item) {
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
          const path = store.settings.feedbackAudios[eventId];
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
          if (batchAudioStatus) {
            batchAudioStatus.textContent =
              "Carpeta conectada. Ejecuta Analizar lote antes de aplicar.";
            batchAudioStatus.classList.remove("is-error");
          }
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
            ? `Procesada (${note}); grabación en sesión. El audio activo ${getCurrentItem().audio} no se ha modificado.`
            : `Procesada (${note}); grabación en sesión, aún no guardada en ${getCurrentItem().audio}.`;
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

      async function saveSelectedImage() {
        if (!selectedImage) {
          return;
        }

        saveImageButton.disabled = true;
        try {
          const png = await imageAsPng(selectedImage);
          const savedDirectly = await saveFile(getCurrentItem().imagen, png);
          setImagePreview(png);
          imageStatus.textContent = savedDirectly ? "Imagen PNG guardada" : "Descargada; muévela a img/";
          showMessage(savedDirectly ? "Imagen guardada en img/." : `Descargada como ${getCurrentItem().imagen.split("/").pop()}; muévela a img/.`, false);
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
          const path = getCurrentItem().audio;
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
        const path = getCurrentItem().audio;
        downloadFile(path, recordedAudio);
        showMessage(`Respaldo descargado como ${path.split("/").pop()}.`, false);
      }

    return Object.freeze({
      checkCurrentFiles,
      chooseProjectFolder,
      downloadRecordedAudio,
      hasRecordedAudio,
      initializeBatchAudioRepair,
      initializeFeedback,
      releaseRecordingSession,
      renderAsteroidSettings,
      resetCurrentItem,
      saveAsteroidSettings,
      saveRecordedAudio,
      saveRewardConfigFile,
      saveSelectedImage,
      selectImage,
      startRecording,
      stopRecording
    });
  }

  window.EnglishTimeAdminResources = Object.freeze({
    createController
  });
})();
