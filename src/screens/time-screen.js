import { CATEGORIES, CUSTOM_TIME_LIMITS, MODES } from '../game/catalog.js';
import { fitScreen } from './fit-to-screen.js';
import { formatRecordLabel, showButtonRecord } from './record-text.js';
import { showScreen } from './screen-switch.js';

export function createTimeScreen({ progress, onTime, onBack }) {
    const prompt = document.getElementById('time-prompt');
    const buttons = document.querySelectorAll('.time-btn');
    const customBox = document.getElementById('custom-time-input');
    const customField = document.getElementById('custom-time-value');
    const confirmButton = document.getElementById('confirm-custom-time');

    function chooseTime(value) {
        if (value !== 'custom') {
            onTime(Number(value));
            return;
        }
        customBox.classList.remove('hidden');
        fitScreen();
        customField.focus();
    }

    const confirmCustomTime = () => submitCustomTime(customField, onTime);

    buttons.forEach(button => button.addEventListener('click', () => chooseTime(button.dataset.time)));
    confirmButton.addEventListener('click', confirmCustomTime);
    customField.addEventListener('keydown', event => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        confirmCustomTime();
    });
    document.getElementById('change-difficulty-btn').addEventListener('click', onBack);

    function show(category, mode) {
        prompt.textContent = `${CATEGORIES[category].label} · ${MODES[mode].label}`;
        customBox.classList.add('hidden');
        customField.value = '';
        buttons.forEach(button => {
            if (button.dataset.time === 'custom') return;
            const record = progress.record(category, mode, Number(button.dataset.time));
            showButtonRecord(button, record > 0 ? formatRecordLabel(record) : '');
        });
        showScreen('time');
    }

    return { show };
}

function submitCustomTime(field, onTime) {
    const seconds = parseCustomTime(field.value);
    if (seconds === null) {
        alert(`Por favor, insira um valor entre ${CUSTOM_TIME_LIMITS.min} e ${CUSTOM_TIME_LIMITS.max} segundos.`);
        field.focus();
        return;
    }
    onTime(seconds);
}

function parseCustomTime(text) {
    if (!/^\d+$/.test(text)) return null;
    const seconds = Number(text);
    return seconds >= CUSTOM_TIME_LIMITS.min && seconds <= CUSTOM_TIME_LIMITS.max ? seconds : null;
}
