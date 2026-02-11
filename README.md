# 🐾 Animal Translator

> Hear what they're *really* saying.

A fun, premium web app that "translates" animal sounds into human language. Record audio from your mic, pick an animal, and discover what they're thinking — powered by audio analysis with rhythm detection and animated SVG avatars.

![Dark Theme](https://img.shields.io/badge/theme-dark%20%2F%20light-7c5cfc)
![Animals](https://img.shields.io/badge/animals-10-ff7eb3)
![Docker](https://img.shields.io/badge/docker-ready-2496ED)

## ✨ Features

- **10 Animated Animals** — Dog, Cat, Bird, Horse, Cow, Frog, Pig, Elephant, Lion, Sheep — each with unique SVG avatars and personality-driven phrase pools
- **Audio Analysis** — Real-time waveform visualisation, RMS amplitude, zero-crossing rate, dominant frequency detection, and **rhythm/tempo detection** (BPM, onset counting, pattern classification)
- **Mood & Rhythm Indicators** — Translations show mood (Calm 😴 / Chatty 😊 / Excited 🤯) and rhythm pattern (Steady 🎵 / Rhythmic 🥁 / Irregular 🎶 / Erratic ⚡)
- **Share as Image** — Generate beautiful, branded PNG cards from translations using the Canvas API
- **Persistent History** — Translation history saved to localStorage (up to 50 entries)
- **Safari / iOS Hardened** — Resilient audio recording and decoding across Chrome, Firefox, and Safari (including iOS)
- **Dark / Light Theme** — Toggle between themes with smooth transitions
- **Fully Accessible** — Keyboard navigation, ARIA labels, screen-reader-friendly

## 🚀 Quick Start

### Local Development
```bash
# Serve with any static file server
python3 -m http.server 8765
# Then open http://localhost:8765
```

### Docker
```bash
# Build & run
docker compose up --build -d
# Open http://localhost:8080

# Stop
docker compose down
```

## 🏗️ Architecture

```
animal-translator/
├── index.html              # Main HTML structure
├── styles.css              # Design system & all styles
├── js/
│   ├── app.js              # Main orchestrator
│   ├── animal-avatars.js   # Animated SVG avatar system
│   ├── audio-analyser.js   # Waveform viz + feature extraction + rhythm detection
│   ├── audio-recorder.js   # MediaRecorder wrapper (Safari-hardened)
│   ├── history.js          # Persistent translation history
│   ├── mic-manager.js      # Mic permissions & device management
│   ├── settings.js         # Theme, animal, duration preferences
│   ├── share-image.js      # Canvas-based image card generation
│   └── translation-engine.js # Phrase pools + energy/rhythm classification
├── Dockerfile              # nginx-alpine production image
├── docker-compose.yml      # One-command Docker launch
├── nginx.conf              # Production nginx config
└── .dockerignore
```

## 🎨 Tech Stack

- **Zero dependencies** — Pure HTML, CSS, and vanilla JavaScript (ES modules)
- **Web Audio API** — Real-time analysis and feature extraction
- **MediaRecorder API** — Cross-browser audio capture
- **Canvas API** — Shareable image generation
- **nginx-alpine** — ~10MB Docker production image

## 📱 Browser Support

| Browser | Status |
|---------|--------|
| Chrome / Edge | ✅ Full support |
| Firefox | ✅ Full support |
| Safari (macOS) | ✅ Full support |
| Safari (iOS) | ✅ Hardened support |

## 📄 License

MIT
