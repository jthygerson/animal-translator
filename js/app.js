/**
 * app.js
 * Main orchestrator — wires UI events to modules.
 */

import MicManager from './mic-manager.js';
import AudioRecorder from './audio-recorder.js';
import AudioAnalyser from './audio-analyser.js';
import { ANIMALS, MOODS, RHYTHM_LABELS, translate } from './translation-engine.js';
import Settings from './settings.js';
import History from './history.js';
import { setAvatar } from './animal-avatars.js';
import { generateShareImage } from './share-image.js';

// ── DOM refs ────────────────────────────────────
const $ = (id) => document.getElementById(id);

const splash = $('splash-screen');
const btnStart = $('btn-start');
const app = $('app');
const btnTheme = $('btn-theme');
const themeIcon = $('theme-icon');
const btnSettings = $('btn-settings');
const animalBar = $('animal-bar');
const canvas = $('visualiser');
const btnRecord = $('btn-record');
const recorderStatus = $('recorder-status');
const recorderTimer = $('recorder-timer');
const playbackSection = $('playback-section');
const btnPlay = $('btn-play');
const btnRerecord = $('btn-rerecord');
const btnTranslate = $('btn-translate');
const resultSection = $('result-section');
const resultAvatar = $('result-avatar');
const resultText = $('result-text');
const resultConfidence = $('result-confidence');
const resultMood = $('result-mood');
const resultRhythm = $('result-rhythm');
const resultTextContainer = $('result-text-container');
const btnClearHistory = $('btn-clear-history');
const btnShare = $('btn-share');
const btnShareImage = $('btn-share-image');

// Settings modal
const settingsModal = $('settings-modal');
const btnCloseSettings = $('btn-close-settings');
const micSelect = $('mic-select');
const animalSelect = $('animal-select');
const maxDurationInput = $('max-duration');

// Permission overlay
const permOverlay = $('permission-overlay');
const btnGrantMic = $('btn-grant-mic');
const permDeniedMsg = $('permission-denied-msg');

// ── State ────────────────────────────────────────
let audioBlob = null;
let timerInterval = null;
let recordStartTime = null;
let audioElement = null;
let lastTranslation = null; // Store last result for share-as-image

// ── Init ─────────────────────────────────────────
Settings.init();
updateThemeIcon();
buildAnimalBar();
buildAnimalSelect();
AudioAnalyser.drawIdle(canvas);
History.render();

// ── Splash ───────────────────────────────────────
btnStart.addEventListener('click', async () => {
    splash.classList.add('fade-out');
    setTimeout(() => {
        splash.classList.add('hidden');
        app.classList.remove('hidden');
        showPermissionPrompt();
    }, 600);
});

// ── Permission ───────────────────────────────────
async function showPermissionPrompt() {
    // Check if we already have permission
    try {
        const stream = await MicManager.requestPermission(MicManager.getSavedDeviceId());
        MicManager.stopStream();
        permOverlay.classList.add('hidden');
        await populateMicDropdown();
        return;
    } catch {
        // Need to ask
        permOverlay.classList.remove('hidden');
    }
}

btnGrantMic.addEventListener('click', async () => {
    try {
        await MicManager.requestPermission();
        MicManager.stopStream();
        permOverlay.classList.add('hidden');
        permDeniedMsg.classList.add('hidden');
        await populateMicDropdown();
    } catch {
        permDeniedMsg.classList.remove('hidden');
    }
});

// Close permission overlay if clicking outside modal
permOverlay.addEventListener('click', (e) => {
    if (e.target === permOverlay) permOverlay.classList.add('hidden');
});

// ── Mic dropdown ─────────────────────────────────
async function populateMicDropdown() {
    const devices = await MicManager.enumerateDevices();
    const savedId = MicManager.getSavedDeviceId();
    micSelect.innerHTML = devices.map((d, i) => {
        const label = d.label || `Microphone ${i + 1}`;
        const selected = d.deviceId === savedId ? 'selected' : '';
        return `<option value="${d.deviceId}" ${selected}>${label}</option>`;
    }).join('');

    MicManager.onDeviceChange((freshDevices) => {
        micSelect.innerHTML = freshDevices.map((d, i) => {
            const label = d.label || `Microphone ${i + 1}`;
            return `<option value="${d.deviceId}">${label}</option>`;
        }).join('');
    });
}

micSelect.addEventListener('change', () => {
    MicManager.saveDeviceId(micSelect.value);
});

// ── Animal bar ───────────────────────────────────
function buildAnimalBar() {
    animalBar.innerHTML = ANIMALS.map(a => `
    <button class="animal-chip ${a.id === Settings.getAnimal() ? 'active' : ''}"
            data-animal="${a.id}" aria-label="Select ${a.name}">
      <span class="animal-chip-emoji">${a.emoji}</span>
      <span>${a.name}</span>
    </button>
  `).join('');

    animalBar.addEventListener('click', (e) => {
        const chip = e.target.closest('.animal-chip');
        if (!chip) return;
        Settings.setAnimal(chip.dataset.animal);
        animalBar.querySelectorAll('.animal-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        // Sync settings dropdown
        animalSelect.value = chip.dataset.animal;
    });
}

function buildAnimalSelect() {
    animalSelect.innerHTML = ANIMALS.map(a =>
        `<option value="${a.id}" ${a.id === Settings.getAnimal() ? 'selected' : ''}>${a.emoji} ${a.name}</option>`
    ).join('');

    animalSelect.addEventListener('change', () => {
        Settings.setAnimal(animalSelect.value);
        animalBar.querySelectorAll('.animal-chip').forEach(c => {
            c.classList.toggle('active', c.dataset.animal === animalSelect.value);
        });
    });
}

// ── Theme toggle ─────────────────────────────────
btnTheme.addEventListener('click', () => {
    Settings.toggleTheme();
    updateThemeIcon();
});

function updateThemeIcon() {
    themeIcon.textContent = Settings.getTheme() === 'dark' ? '🌙' : '☀️';
}

// ── Settings modal ───────────────────────────────
btnSettings.addEventListener('click', () => settingsModal.classList.remove('hidden'));
btnCloseSettings.addEventListener('click', () => settingsModal.classList.add('hidden'));
settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.classList.add('hidden');
});

// ── Keyboard accessibility ───────────────────────
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (!settingsModal.classList.contains('hidden')) settingsModal.classList.add('hidden');
        if (!permOverlay.classList.contains('hidden')) permOverlay.classList.add('hidden');
    }
});

maxDurationInput.value = Settings.getMaxDuration();
maxDurationInput.addEventListener('change', () => {
    Settings.setMaxDuration(parseInt(maxDurationInput.value, 10));
});

// ── Recording ────────────────────────────────────
btnRecord.addEventListener('click', async () => {
    if (AudioRecorder.isRecording()) {
        stopRecording();
    } else {
        startRecording();
    }
});

async function startRecording() {
    // Reset previous state
    audioBlob = null;
    playbackSection.classList.add('hidden');
    resultSection.classList.add('hidden');

    try {
        const deviceId = MicManager.getSavedDeviceId() || micSelect.value || undefined;
        const stream = await MicManager.requestPermission(deviceId);

        AudioRecorder.start(stream);
        AudioAnalyser.connectAndVisualize(stream, canvas);

        btnRecord.classList.add('recording');
        recorderStatus.textContent = 'Recording...';
        recorderTimer.classList.remove('hidden');

        // Timer
        recordStartTime = Date.now();
        timerInterval = setInterval(() => {
            const elapsed = (Date.now() - recordStartTime) / 1000;
            const mins = Math.floor(elapsed / 60);
            const secs = Math.floor(elapsed % 60);
            recorderTimer.textContent = `${mins}:${String(secs).padStart(2, '0')}`;

            // Auto-stop at max duration
            if (elapsed >= Settings.getMaxDuration()) {
                stopRecording();
            }
        }, 200);

    } catch (err) {
        console.error('Recording error:', err);
        recorderStatus.textContent = 'Could not access microphone';
    }
}

async function stopRecording() {
    clearInterval(timerInterval);
    audioBlob = await AudioRecorder.stop();
    AudioAnalyser.stopVisualization();
    MicManager.stopStream();

    btnRecord.classList.remove('recording');
    recorderStatus.textContent = 'Tap to record';
    recorderTimer.classList.add('hidden');

    AudioAnalyser.drawIdle(canvas);

    if (audioBlob) {
        playbackSection.classList.remove('hidden');
    }
}

// ── Playback ─────────────────────────────────────
btnPlay.addEventListener('click', () => {
    if (!audioBlob) return;
    if (audioElement) { audioElement.pause(); }
    audioElement = new Audio(URL.createObjectURL(audioBlob));
    audioElement.play();
    btnPlay.textContent = '⏸ Playing...';
    audioElement.onended = () => { btnPlay.textContent = '▶ Play'; };
});

btnRerecord.addEventListener('click', () => {
    audioBlob = null;
    playbackSection.classList.add('hidden');
    resultSection.classList.add('hidden');
    AudioAnalyser.drawIdle(canvas);
    recorderStatus.textContent = 'Tap to record';
});

// ── Translate ────────────────────────────────────
btnTranslate.addEventListener('click', async () => {
    if (!audioBlob) return;

    btnTranslate.textContent = '🔮 Analysing...';
    btnTranslate.disabled = true;

    // Show skeleton loading state with avatar
    const animal = Settings.getAnimalMeta();
    setAvatar(resultAvatar, animal.id, 'talking');
    resultText.textContent = '';
    resultMood.textContent = '';
    resultRhythm.textContent = '';
    resultConfidence.textContent = '';
    resultSection.classList.remove('hidden');
    resultSection.querySelector('.result-card').classList.add('skeleton-loading');

    try {
        const features = await AudioAnalyser.extractFeatures(audioBlob);
        const result = translate(animal.id, features);
        const mood = MOODS[result.energy];
        const rhythmInfo = RHYTHM_LABELS[result.rhythm.rhythmPattern] || RHYTHM_LABELS.steady;

        // Remove skeleton
        resultSection.querySelector('.result-card').classList.remove('skeleton-loading');

        // Show animated avatar in excited/talking state
        const avatarState = result.energy === 'high' ? 'excited' : 'talking';
        setAvatar(resultAvatar, animal.id, avatarState);

        // Show result with typewriter effect
        resultMood.textContent = `${mood.emoji} ${mood.label}`;
        resultRhythm.textContent = `${rhythmInfo.emoji} ${rhythmInfo.label}${result.rhythm.bpm > 0 ? ` · ${result.rhythm.bpm} BPM` : ''}`;
        resultConfidence.textContent = `${result.confidence}% confidence`;

        // Typewriter animation
        typewriterEffect(resultText, result.text, 30);

        // Store for share-as-image
        lastTranslation = {
            animalEmoji: animal.emoji,
            animalName: animal.name,
            animalId: animal.id,
            text: result.text,
            mood: mood.label,
            moodEmoji: mood.emoji,
            confidence: result.confidence,
            rhythm: rhythmInfo,
            bpm: result.rhythm.bpm,
        };

        // Add to history
        History.add({
            emoji: animal.emoji,
            animalName: animal.name,
            text: result.text,
            duration: features.duration,
            confidence: result.confidence,
            mood: mood.label,
            moodEmoji: mood.emoji,
            rhythm: rhythmInfo.label,
        });

    } catch (err) {
        console.error('Translation error:', err);
        resultSection.querySelector('.result-card').classList.remove('skeleton-loading');
        setAvatar(resultAvatar, animal.id, 'idle');
        resultText.textContent = 'Hmm, couldn\'t decode that. Try recording again!';
        resultMood.textContent = '';
        resultRhythm.textContent = '';
    }

    btnTranslate.textContent = '🔮 Translate';
    btnTranslate.disabled = false;
});

// ── Typewriter effect ────────────────────────────
function typewriterEffect(element, text, speed = 30) {
    element.textContent = '';
    let i = 0;
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}

// ── Share / Copy Text ────────────────────────────
btnShare.addEventListener('click', async () => {
    const text = resultText.textContent;
    if (!text) return;
    const animal = Settings.getAnimalMeta();
    const shareText = `${animal.emoji} My ${animal.name.toLowerCase()} says: "${text}" — Animal Translator`;

    if (navigator.share) {
        try {
            await navigator.share({ text: shareText });
            return;
        } catch { /* user cancelled or share unavailable */ }
    }

    // Fallback: copy to clipboard
    try {
        await navigator.clipboard.writeText(shareText);
        btnShare.textContent = '✅ Copied!';
        setTimeout(() => { btnShare.textContent = '📋 Copy Text'; }, 2000);
    } catch {
        btnShare.textContent = '❌ Failed';
        setTimeout(() => { btnShare.textContent = '📋 Copy Text'; }, 2000);
    }
});

// ── Share as Image ───────────────────────────────
btnShareImage.addEventListener('click', async () => {
    if (!lastTranslation) return;

    btnShareImage.textContent = '⏳ Generating...';
    btnShareImage.disabled = true;

    try {
        const imageBlob = await generateShareImage(lastTranslation);

        // Try native share with image (mobile)
        if (navigator.share && navigator.canShare) {
            const file = new File([imageBlob], 'animal-translation.png', { type: 'image/png' });
            const shareData = { files: [file], title: 'Animal Translation' };
            if (navigator.canShare(shareData)) {
                try {
                    await navigator.share(shareData);
                    btnShareImage.textContent = '🖼️ Share as Image';
                    btnShareImage.disabled = false;
                    return;
                } catch { /* Fall through to download */ }
            }
        }

        // Fallback: download the image
        const url = URL.createObjectURL(imageBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'animal-translation.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        btnShareImage.textContent = '✅ Downloaded!';
        setTimeout(() => { btnShareImage.textContent = '🖼️ Share as Image'; }, 2000);

    } catch (err) {
        console.error('Share image error:', err);
        btnShareImage.textContent = '❌ Failed';
        setTimeout(() => { btnShareImage.textContent = '🖼️ Share as Image'; }, 2000);
    }

    btnShareImage.disabled = false;
});

// ── History ──────────────────────────────────────
btnClearHistory.addEventListener('click', () => History.clear());

// ── Window resize: redraw idle canvas ────────────
window.addEventListener('resize', () => {
    if (!AudioRecorder.isRecording()) AudioAnalyser.drawIdle(canvas);
});
