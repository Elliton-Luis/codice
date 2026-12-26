import { availableModes, CATEGORIES, MODES } from '../game/catalog.js';
import { computeTotals } from '../game/rules.js';
import { createResetModal } from './reset-modal.js';
import { fitScreen } from './fit-to-screen.js';
import { showScreen } from './screen-switch.js';
import { exportStats } from './stats-export.js';

export function createStatsScreen({ progress, onBack }) {
    fillCategoryFilters(document.getElementById('category-filters'), progress.stats());
    const filters = document.querySelectorAll('.filter-category, .filter-difficulty');

    const render = () => {
        renderStats(selectedTotals(progress));
        fitScreen();
    };

    function resetProgress() {
        progress.reset();
        render();
    }

    filters.forEach(input => input.addEventListener('change', render));
    document.getElementById('stats-back-btn').addEventListener('click', onBack);
    document.getElementById('export-btn').addEventListener('click', () => exportStats(selectedTotals(progress)));
    createResetModal({ onConfirm: resetProgress });

    return {
        show() {
            renderStats(selectedTotals(progress));
            showScreen('stats');
        }
    };
}

function selectedTotals(progress) {
    const checked = selector => [...document.querySelectorAll(`${selector}:checked`)].map(input => input.value);
    const modes = checked('.filter-difficulty');
    const modeKeysOf = category => availableModes(category).filter(mode => modes.includes(mode));
    const totals = computeTotals({ stats: progress.stats(), categoryKeys: checked('.filter-category'), modeKeysOf });
    const records = totals.rows.map(row => progress.bestRecord(row.category, row.mode));
    const rows = totals.rows.map(row => ({
        ...row,
        categoryLabel: CATEGORIES[row.category].label,
        modeLabel: MODES[row.mode].label
    }));
    return { ...totals, rows, maxRecord: Math.max(0, ...records) };
}

function renderStats({ rows, totalAnswered, totalCorrect, totalRate, maxRecord }) {
    document.getElementById('stats-table-body').replaceChildren(...rows.filter(row => row.answered > 0).map(createTableRow));
    document.getElementById('stats-total-answered').textContent = totalAnswered;
    document.getElementById('stats-total-correct').textContent = totalCorrect;
    document.getElementById('stats-hit-rate').textContent = `Aproveitamento: ${totalRate}%`;
    document.getElementById('stats-max-streak').textContent = maxRecord;
}

function fillCategoryFilters(container, stats) {
    for (const [key, { label, levels }] of Object.entries(CATEGORIES)) {
        // As respostas de um tema "toda" contam nos temas que ele inclui.
        // Ele só aparece se tiver respostas antigas, de antes da divisão em temas.
        const hasOldAnswers = Object.keys(stats).some(saved => saved.startsWith(`${key}|`));
        if (!levels && !hasOldAnswers) continue;
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.className = 'filter-category';
        input.value = key;
        input.checked = true;
        const option = document.createElement('label');
        option.className = 'filter-option';
        option.append(input, ` ${label}`);
        container.append(option);
    }
}

function createTableRow({ categoryLabel, modeLabel, answered, correct, rate }) {
    const row = document.createElement('tr');
    for (const value of [categoryLabel, modeLabel, answered, correct, `${rate}%`]) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
    }
    row.dataset.pageItem = '';
    row.firstElementChild.className = 'stats-label';
    return row;
}
