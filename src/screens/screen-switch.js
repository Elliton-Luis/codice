import { fitScreen, goToFirstPage } from './fit-to-screen.js';

const SCREEN_IDS = {
    home: 'category-selection',
    topics: 'topic-selection',
    difficulty: 'difficulty-selection',
    time: 'time-selection',
    help: 'help-screen',
    stats: 'stats-screen',
    loading: 'loading-message',
    error: 'error-screen',
    quiz: 'quiz-card',
    gameOver: 'game-over-screen'
};

// Único ponto de troca de tela.
export function showScreen(name) {
    for (const [screen, id] of Object.entries(SCREEN_IDS)) {
        document.getElementById(id).classList.toggle('hidden', screen !== name);
    }
    if (name !== 'quiz') {
        document.querySelector('.timer').classList.add('hidden');
        document.querySelector('.score').classList.add('hidden');
    }
    const screen = document.getElementById(SCREEN_IDS[name]);
    goToFirstPage(screen);
    fitScreen(screen);
}
