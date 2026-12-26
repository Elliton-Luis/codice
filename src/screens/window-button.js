import { createStainedWindow } from '../ornaments/ornaments.js';

// Janela de vitral clicável, usada na tela inicial e na tela de temas.
export function createWindowButton({ label, description, color, symbol }, { className, onClick }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `window-btn ${className}`;
    button.dataset.pageItem = '';
    button.append(createStainedWindow({ color, symbol }), createSpan('category-name', label), createSpan('category-desc', description));
    button.addEventListener('click', onClick);
    return button;
}

function createSpan(className, text) {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text;
    return span;
}
