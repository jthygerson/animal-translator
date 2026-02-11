/**
 * audio-analyser.js
 * Real-time waveform visualisation & post-capture feature extraction.
 * Now includes rhythm/tempo detection and Safari-safe decoding.
 */

const AudioAnalyser = (() => {
    let audioCtx = null;
    let analyser = null;
    let source = null;
    let animFrameId = null;

    /** Create or reuse an AudioContext (handles Safari prefix) */
    function getContext() {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            audioCtx = new Ctx();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
        return audioCtx;
    }

    /** Connect a MediaStream and start drawing to a canvas */
    function connectAndVisualize(stream, canvas) {
        const ctx = getContext();
        analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        source = ctx.createMediaStreamSource(stream);
        source.connect(analyser);

        drawWaveform(canvas);
    }

    /** Animate the waveform onto the canvas */
    function drawWaveform(canvas) {
        const canvasCtx = canvas.getContext('2d');
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        function draw() {
            animFrameId = requestAnimationFrame(draw);
            analyser.getByteTimeDomainData(dataArray);

            const w = canvas.width = canvas.offsetWidth * devicePixelRatio;
            const h = canvas.height = canvas.offsetHeight * devicePixelRatio;
            canvasCtx.clearRect(0, 0, w, h);

            // Gradient line
            const grad = canvasCtx.createLinearGradient(0, 0, w, 0);
            grad.addColorStop(0, '#7c5cfc');
            grad.addColorStop(0.5, '#ff7eb3');
            grad.addColorStop(1, '#7c5cfc');

            canvasCtx.lineWidth = 2 * devicePixelRatio;
            canvasCtx.strokeStyle = grad;
            canvasCtx.beginPath();

            const sliceWidth = w / bufferLength;
            let x = 0;
            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = (v * h) / 2;
                if (i === 0) canvasCtx.moveTo(x, y);
                else canvasCtx.lineTo(x, y);
                x += sliceWidth;
            }
            canvasCtx.lineTo(w, h / 2);
            canvasCtx.stroke();
        }

        draw();
    }

    /** Draw an idle flat line */
    function drawIdle(canvas) {
        const canvasCtx = canvas.getContext('2d');
        const w = canvas.width = canvas.offsetWidth * devicePixelRatio;
        const h = canvas.height = canvas.offsetHeight * devicePixelRatio;
        canvasCtx.clearRect(0, 0, w, h);
        canvasCtx.strokeStyle = '#6a6a8a';
        canvasCtx.lineWidth = 1.5 * devicePixelRatio;
        canvasCtx.setLineDash([4 * devicePixelRatio, 6 * devicePixelRatio]);
        canvasCtx.beginPath();
        canvasCtx.moveTo(0, h / 2);
        canvasCtx.lineTo(w, h / 2);
        canvasCtx.stroke();
        canvasCtx.setLineDash([]);
    }

    /** Stop visualisation loop */
    function stopVisualization() {
        if (animFrameId) cancelAnimationFrame(animFrameId);
        animFrameId = null;
        if (source) { source.disconnect(); source = null; }
    }

    /**
     * Safari-safe decodeAudioData wrapper.
     * Safari's older versions use callback-style, not promise-style.
     */
    function safeDecode(ctx, arrayBuffer) {
        return new Promise((resolve, reject) => {
            // Try promise style first
            try {
                const result = ctx.decodeAudioData(arrayBuffer, resolve, reject);
                // Some browsers return a promise
                if (result && typeof result.then === 'function') {
                    result.then(resolve).catch(reject);
                }
            } catch (err) {
                reject(err);
            }
        });
    }

    /**
     * Detect rhythm / tempo (BPM) from audio data using onset detection.
     * Uses energy-based onset detection with autocorrelation for tempo.
     */
    function detectRhythm(data, sampleRate) {
        // --- Onset detection using energy envelope ---
        const hopSize = Math.floor(sampleRate * 0.01);  // 10ms hops
        const frameSize = Math.floor(sampleRate * 0.02); // 20ms frames
        const numFrames = Math.floor((data.length - frameSize) / hopSize);

        if (numFrames < 10) {
            return { bpm: 0, rhythmStrength: 0, onsetCount: 0, rhythmPattern: 'steady' };
        }

        // Compute energy per frame
        const energy = new Float32Array(numFrames);
        for (let f = 0; f < numFrames; f++) {
            let sum = 0;
            const start = f * hopSize;
            for (let i = start; i < start + frameSize && i < data.length; i++) {
                sum += data[i] * data[i];
            }
            energy[f] = sum / frameSize;
        }

        // Spectral flux (onset detection function)
        const flux = new Float32Array(numFrames);
        for (let f = 1; f < numFrames; f++) {
            const diff = energy[f] - energy[f - 1];
            flux[f] = diff > 0 ? diff : 0; // half-wave rectification
        }

        // Adaptive threshold for onset picking
        const windowSize = Math.min(10, Math.floor(numFrames / 3));
        const onsets = [];
        for (let f = windowSize; f < numFrames - windowSize; f++) {
            let localMean = 0;
            for (let w = f - windowSize; w <= f + windowSize; w++) {
                localMean += flux[w];
            }
            localMean /= (2 * windowSize + 1);
            const threshold = localMean * 1.5 + 0.0001;

            if (flux[f] > threshold && flux[f] >= flux[f - 1] && flux[f] >= flux[f + 1]) {
                onsets.push(f);
            }
        }

        const onsetCount = onsets.length;

        // --- Tempo estimation via inter-onset intervals ---
        let bpm = 0;
        let rhythmStrength = 0;

        if (onsets.length >= 2) {
            // Compute IOIs (inter-onset intervals) in seconds
            const iois = [];
            for (let i = 1; i < onsets.length; i++) {
                const ioiSeconds = (onsets[i] - onsets[i - 1]) * hopSize / sampleRate;
                if (ioiSeconds > 0.1 && ioiSeconds < 2.0) { // reasonable range
                    iois.push(ioiSeconds);
                }
            }

            if (iois.length >= 2) {
                // Median IOI for robustness
                iois.sort((a, b) => a - b);
                const medianIOI = iois[Math.floor(iois.length / 2)];
                bpm = Math.round(60 / medianIOI);

                // Clamp to reasonable BPM range
                while (bpm > 200) bpm = Math.round(bpm / 2);
                while (bpm < 40 && bpm > 0) bpm *= 2;

                // Rhythm strength: how consistent are the IOIs?
                const meanIOI = iois.reduce((s, v) => s + v, 0) / iois.length;
                const variance = iois.reduce((s, v) => s + (v - meanIOI) ** 2, 0) / iois.length;
                const cv = Math.sqrt(variance) / meanIOI; // coefficient of variation
                rhythmStrength = Math.max(0, Math.min(1, 1 - cv));
            }
        }

        // Classify rhythm pattern
        let rhythmPattern = 'steady';
        if (bpm === 0 || onsetCount <= 1) {
            rhythmPattern = 'steady';
        } else if (rhythmStrength > 0.7) {
            rhythmPattern = 'rhythmic';  // regular beat
        } else if (rhythmStrength > 0.35) {
            rhythmPattern = 'irregular'; // some pattern but inconsistent
        } else {
            rhythmPattern = 'erratic';   // chaotic
        }

        return { bpm, rhythmStrength, onsetCount, rhythmPattern };
    }

    /**
     * Extract features from an audio Blob.
     * Returns { rms, zeroCrossings, dominantFreq, duration, rhythm }
     */
    async function extractFeatures(blob) {
        const ctx = getContext();
        const arrayBuffer = await blob.arrayBuffer();

        let audioBuffer;
        try {
            audioBuffer = await safeDecode(ctx, arrayBuffer);
        } catch (decodeErr) {
            console.warn('Primary decode failed, trying fresh context:', decodeErr);
            // Safari sometimes fails on reused contexts — create a fresh offline one
            const freshCtx = new (window.AudioContext || window.webkitAudioContext)();
            try {
                audioBuffer = await safeDecode(freshCtx, arrayBuffer);
            } finally {
                freshCtx.close().catch(() => { });
            }
        }

        const data = audioBuffer.getChannelData(0);
        const sampleRate = audioBuffer.sampleRate;
        const duration = audioBuffer.duration;

        // RMS amplitude
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) sumSq += data[i] * data[i];
        const rms = Math.sqrt(sumSq / data.length);

        // Zero-crossing rate
        let crossings = 0;
        for (let i = 1; i < data.length; i++) {
            if ((data[i] >= 0 && data[i - 1] < 0) || (data[i] < 0 && data[i - 1] >= 0)) {
                crossings++;
            }
        }
        const zeroCrossings = crossings / duration;

        // Dominant frequency via FFT
        const fftSize = 4096;
        let dominantFreq = 0;

        try {
            const offCtx = new OfflineAudioContext(1, audioBuffer.length, sampleRate);
            const offSource = offCtx.createBufferSource();
            offSource.buffer = audioBuffer;
            const offAnalyser = offCtx.createAnalyser();
            offAnalyser.fftSize = fftSize;
            offSource.connect(offAnalyser);
            offAnalyser.connect(offCtx.destination);
            offSource.start(0);

            await offCtx.startRendering();
            const freqBins = new Float32Array(offAnalyser.frequencyBinCount);
            offAnalyser.getFloatFrequencyData(freqBins);

            let maxVal = -Infinity;
            let maxIdx = 0;
            for (let i = 0; i < freqBins.length; i++) {
                if (freqBins[i] > maxVal) {
                    maxVal = freqBins[i];
                    maxIdx = i;
                }
            }
            dominantFreq = (maxIdx * sampleRate) / fftSize;
        } catch (fftErr) {
            // Safari fallback: simple zero-crossing based frequency estimate
            console.warn('FFT failed, using ZCR estimate:', fftErr);
            dominantFreq = zeroCrossings / 2;
        }

        // Rhythm detection
        const rhythm = detectRhythm(data, sampleRate);

        return { rms, zeroCrossings, dominantFreq, duration, rhythm };
    }

    return {
        connectAndVisualize,
        stopVisualization,
        drawIdle,
        extractFeatures,
    };
})();

export default AudioAnalyser;
