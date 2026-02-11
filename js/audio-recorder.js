/**
 * audio-recorder.js
 * Start/stop MediaRecorder, produce audio blobs.
 * Safari/iOS hardened — handles codec quirks and error recovery.
 */

const AudioRecorder = (() => {
    let mediaRecorder = null;
    let chunks = [];
    let onStopCallback = null;
    let onErrorCallback = null;
    let activeMimeType = '';

    /** Detect iOS Safari */
    function isIOSSafari() {
        const ua = navigator.userAgent;
        const isIOS = /iPad|iPhone|iPod/.test(ua) ||
            (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        const isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(ua);
        return isIOS && isSafari;
    }

    /** Pick a supported MIME type across browsers (Safari-aware ordering) */
    function getSupportedMimeType() {
        // Safari on iOS prefers mp4; Chrome/Firefox prefer webm
        const types = isIOSSafari()
            ? [
                'audio/mp4',
                'audio/aac',
                'audio/webm;codecs=opus',
                'audio/webm',
            ]
            : [
                'audio/webm;codecs=opus',
                'audio/webm',
                'audio/mp4',
                'audio/ogg;codecs=opus',
            ];

        for (const t of types) {
            try {
                if (MediaRecorder.isTypeSupported(t)) return t;
            } catch {
                // Some browsers throw on isTypeSupported
                continue;
            }
        }
        return ''; // browser default
    }

    /** Start recording from a MediaStream */
    function start(stream) {
        chunks = [];
        activeMimeType = getSupportedMimeType();
        const options = activeMimeType ? { mimeType: activeMimeType } : {};

        try {
            mediaRecorder = new MediaRecorder(stream, options);
        } catch {
            // Fallback: no options at all (let browser decide)
            mediaRecorder = new MediaRecorder(stream);
            activeMimeType = '';
        }

        mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, {
                type: activeMimeType || mediaRecorder.mimeType || 'audio/webm'
            });
            if (onStopCallback) onStopCallback(blob);
        };

        mediaRecorder.onerror = (e) => {
            console.error('MediaRecorder error:', e.error || e);
            if (onErrorCallback) onErrorCallback(e.error || e);
            // Try to salvage what we have
            if (chunks.length > 0 && onStopCallback) {
                const blob = new Blob(chunks, {
                    type: activeMimeType || 'audio/webm'
                });
                onStopCallback(blob);
            }
        };

        // iOS Safari needs timeslice for reliable data
        const timeslice = isIOSSafari() ? 1000 : undefined;
        mediaRecorder.start(timeslice);
    }

    /** Stop recording, returns a Promise that resolves to the audio Blob */
    function stop() {
        return new Promise((resolve, reject) => {
            onStopCallback = resolve;
            onErrorCallback = reject;
            if (mediaRecorder && mediaRecorder.state !== 'inactive') {
                mediaRecorder.stop();
            } else {
                resolve(null);
            }
        });
    }

    function isRecording() {
        return mediaRecorder && mediaRecorder.state === 'recording';
    }

    function getMimeType() {
        return activeMimeType;
    }

    return { start, stop, isRecording, getMimeType, isIOSSafari };
})();

export default AudioRecorder;
