import { CATEGORIES, COLLECTIONS } from '../game/catalog.js';
import { showScreen } from './screen-switch.js';
import { createWindowButton } from './window-button.js';

export function createTopicScreen({ onCategory, onBack }) {
    document.getElementById('topic-back-btn').addEventListener('click', onBack);

    function show(collectionId) {
        const { label, categories } = COLLECTIONS[collectionId];
        document.getElementById('topic-title').textContent = label;
        document.getElementById('topic-windows').replaceChildren(...categories.map(id => {
            const button = createWindowButton(CATEGORIES[id], { className: 'category-btn', onClick: () => onCategory(id) });
            button.dataset.category = id;
            return button;
        }));
        showScreen('topics');
    }

    return { show };
}
