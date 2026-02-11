/**
 * history.js
 * Persistent translation history backed by localStorage.
 */

const STORAGE_KEY = 'at_history';
const MAX_ENTRIES = 50;

const History = (() => {
  let entries = loadFromStorage();

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
    } catch { /* quota exceeded – silently ignore */ }
  }

  /**
   * Add a translation entry.
   * @param {{ emoji: string, animalName: string, text: string, duration: number, confidence: number, mood: string, moodEmoji: string }} entry
   */
  function add(entry) {
    entries.unshift({
      ...entry,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    if (entries.length > MAX_ENTRIES) entries = entries.slice(0, MAX_ENTRIES);
    persist();
    render();
  }

  function clear() {
    entries = [];
    persist();
    render();
  }

  function render() {
    const list = document.getElementById('history-list');
    const empty = document.getElementById('history-empty');

    if (entries.length === 0) {
      list.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    list.innerHTML = entries.map(e => `
      <li class="history-item">
        <span class="history-item-emoji">${e.emoji}</span>
        <div class="history-item-body">
          <div class="history-item-text">${e.text}</div>
          <div class="history-item-meta">${e.animalName} · ${e.moodEmoji || ''} ${e.mood || ''} · ${e.duration.toFixed(1)}s · ${e.confidence}% · ${e.timestamp}</div>
        </div>
      </li>
    `).join('');
  }

  return { add, clear, render };
})();

export default History;
