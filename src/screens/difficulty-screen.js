import { availableModes, CATEGORIES } from '../game/catalog.js';
import { formatRecordLabel, showButtonRecord } from './record-text.js';
import { showScreen } from './screen-switch.js';

const MODE_BY_DIFFICULTY = { EASY: 'facil', MEDIUM: 'medio', HARD: 'dificil', LITE: 'lite' };

export function createDifficultyScreen({ progress, onMode, onBack }) {
    const prompt = document.getElementById('difficulty-prompt');
    const buttons = document.querySelectorAll('.difficulty-btn');
    buttons.forEach(button => button.addEventListener('click', () => onMode(modeOf(button))));
    document.getElementById('change-category-btn').addEventListener('click', onBack);

    function show(category) {
        prompt.textContent = CATEGORIES[category].label;
        const modes = availableModes(category);
        buttons.forEach(button => {
            const mode = modeOf(button);
            button.classList.toggle('hidden', !modes.includes(mode));
            showButtonRecord(button, formatRecordLabel(progress.bestRecord(category, mode)));
        });
        showScreen('difficulty');
    }

    return { show };
}

function modeOf(button) {
    return button.dataset.hardcore === 'true' ? 'hardcore' : MODE_BY_DIFFICULTY[button.dataset.difficulty];
}
