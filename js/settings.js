/**
 * settings.js
 * Animal selection, mic picker, theme toggle, localStorage sync.
 */

import { ANIMALS } from './translation-engine.js';

const STORAGE_KEYS = {
    animal: 'at_selected_animal',
    theme: 'at_theme',
    maxDuration: 'at_max_duration',
};

const Settings = (() => {
    let _animal = localStorage.getItem(STORAGE_KEYS.animal) || 'dog';
    let _theme = localStorage.getItem(STORAGE_KEYS.theme) || 'dark';
    let _maxDuration = parseInt(localStorage.getItem(STORAGE_KEYS.maxDuration) || '10', 10);

    function getAnimal() { return _animal; }
    function setAnimal(id) {
        _animal = id;
        localStorage.setItem(STORAGE_KEYS.animal, id);
    }

    function getAnimalMeta() {
        return ANIMALS.find(a => a.id === _animal) || ANIMALS[0];
    }

    function getTheme() { return _theme; }
    function setTheme(t) {
        _theme = t;
        localStorage.setItem(STORAGE_KEYS.theme, t);
        document.documentElement.setAttribute('data-theme', t);
    }
    function toggleTheme() {
        setTheme(_theme === 'dark' ? 'light' : 'dark');
        return _theme;
    }

    function getMaxDuration() { return _maxDuration; }
    function setMaxDuration(s) {
        _maxDuration = Math.max(3, Math.min(30, s));
        localStorage.setItem(STORAGE_KEYS.maxDuration, _maxDuration);
    }

    // Apply saved theme on load
    function init() {
        document.documentElement.setAttribute('data-theme', _theme);
    }

    return {
        getAnimal, setAnimal, getAnimalMeta,
        getTheme, setTheme, toggleTheme,
        getMaxDuration, setMaxDuration,
        init, ANIMALS,
    };
})();

export default Settings;
