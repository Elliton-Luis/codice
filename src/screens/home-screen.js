import { COLLECTIONS } from '../game/catalog.js';
import { showScreen } from './screen-switch.js';
import { createWindowButton } from './window-button.js';

export function createHomeScreen({ onCollection, onHelp, onStats }) {
    const windows = Object.entries(COLLECTIONS).map(([id, collection]) => {
        const button = createWindowButton(collection, { className: 'collection-btn', onClick: () => onCollection(id) });
        button.dataset.collection = id;
        return button;
    });
    document.getElementById('collection-windows').replaceChildren(...windows);
    document.getElementById('help-btn').addEventListener('click', onHelp);
    document.getElementById('stats-btn').addEventListener('click', onStats);

    return { show: () => showScreen('home') };
}
