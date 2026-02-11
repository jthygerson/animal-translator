/**
 * mic-manager.js
 * Handles microphone permissions, device enumeration, and stream lifecycle.
 */

const MicManager = (() => {
  let currentStream = null;
  let devices = [];

  /** Request microphone permission and return the stream (Safari-resilient) */
  async function requestPermission(deviceId) {
    // Try with specific device first
    if (deviceId) {
      try {
        const constraints = { audio: { deviceId: { exact: deviceId } }, video: false };
        currentStream = await navigator.mediaDevices.getUserMedia(constraints);
        return currentStream;
      } catch (exactErr) {
        // iOS Safari often rejects exact constraints — fall back to preferred
        console.warn('Exact deviceId failed, trying preferred:', exactErr.name);
        try {
          const constraints = { audio: { deviceId: { ideal: deviceId } }, video: false };
          currentStream = await navigator.mediaDevices.getUserMedia(constraints);
          return currentStream;
        } catch {
          // Fall through to generic
        }
      }
    }
    // Generic fallback
    try {
      currentStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      return currentStream;
    } catch (err) {
      console.error('Mic permission error:', err);
      throw err;
    }
  }

  /** Enumerate audio input devices */
  async function enumerateDevices() {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      devices = allDevices.filter(d => d.kind === 'audioinput');
      return devices;
    } catch (err) {
      console.error('Device enumeration error:', err);
      return [];
    }
  }

  /** Listen for device changes (with polling fallback for Safari) */
  function onDeviceChange(callback) {
    if (navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', async () => {
        devices = await enumerateDevices();
        callback(devices);
      });
    }
    // Safari fallback: poll every 3 seconds
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    if (isSafari) {
      setInterval(async () => {
        const fresh = await enumerateDevices();
        if (fresh.length !== devices.length) {
          devices = fresh;
          callback(devices);
        }
      }, 3000);
    }
  }

  /** Stop all tracks on the current stream */
  function stopStream() {
    if (currentStream) {
      currentStream.getTracks().forEach(t => t.stop());
      currentStream = null;
    }
  }

  /** Get the saved device ID from localStorage */
  function getSavedDeviceId() {
    return localStorage.getItem('at_mic_device_id') || null;
  }

  /** Save the chosen device ID */
  function saveDeviceId(id) {
    localStorage.setItem('at_mic_device_id', id);
  }

  return {
    requestPermission,
    enumerateDevices,
    onDeviceChange,
    stopStream,
    getSavedDeviceId,
    saveDeviceId,
    getStream: () => currentStream,
    getDevices: () => devices,
  };
})();

export default MicManager;
