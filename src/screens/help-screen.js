import { COLLECTIONS } from '../game/catalog.js';
import { showScreen } from './screen-switch.js';

export function createHelpScreen({ onBack }) {
    fillCategoryNames(document.getElementById('help-category-names'));
    document.getElementById('help-back-btn').addEventListener('click', onBack);

    return { show: () => showScreen('help') };
}

function fillCategoryNames(container) {
    const labels = Object.values(COLLECTIONS).map(collection => collection.label);
    labels.forEach((label, index) => {
        const name = document.createElement('b');
        name.textContent = label;
        if (index > 0) container.append(index === labels.length - 1 ? ' ou ' : ', ');
        container.append(name);
    });
}
