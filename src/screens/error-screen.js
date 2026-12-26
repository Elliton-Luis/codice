import { showScreen } from './screen-switch.js';

export function createErrorScreen({ onRetry, onExit }) {
    document.getElementById('retry-btn').addEventListener('click', onRetry);
    document.getElementById('error-exit-btn').addEventListener('click', onExit);

    return { show: () => showScreen('error') };
}
