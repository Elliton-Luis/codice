import { COLLECTIONS, MODES } from './game/catalog.js';
import { MatchController } from './match-controller.js';
import { createQuestionBank } from './questions/question-bank.js';
import { createDifficultyScreen } from './screens/difficulty-screen.js';
import { createErrorScreen } from './screens/error-screen.js';
import { createGameOverScreen } from './screens/game-over-screen.js';
import { createHelpScreen } from './screens/help-screen.js';
import { createHomeScreen } from './screens/home-screen.js';
import { QuizScreen } from './screens/quiz-screen.js';
import { createStatsScreen } from './screens/stats-screen.js';
import { createTimeScreen } from './screens/time-screen.js';
import { watchWindow } from './screens/fit-to-screen.js';
import { createTopicScreen } from './screens/topic-screen.js';
import { placeOrnaments } from './ornaments/ornaments.js';
import { registerOffline } from './offline/register.js';
import { createProgress } from './storage/progress.js';

const LOAD_TIMEOUT_MS = 10000;
const random = () => Math.random();

async function fetchJson(path) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LOAD_TIMEOUT_MS);
    try {
        const response = await fetch(path, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status} em ${path}`);
        return await response.json();
    } finally {
        clearTimeout(timeout);
    }
}

function readLocalStorage() {
    try {
        return window.localStorage;
    } catch {
        // Navegador com armazenamento bloqueado: o progresso fica em memória.
        return null;
    }
}

placeOrnaments();

const progress = createProgress(readLocalStorage());
const selection = { collection: null, category: null, mode: null };
const goHome = () => screens.home.show();

const screens = {
    home: createHomeScreen({
        onCollection: openCollection,
        onHelp: () => screens.help.show(),
        onStats: () => screens.stats.show()
    }),
    topics: createTopicScreen({ onCategory: chooseCategory, onBack: goHome }),
    difficulty: createDifficultyScreen({ progress, onMode: chooseMode, onBack: () => openTopics() || goHome() }),
    time: createTimeScreen({
        progress,
        onTime: seconds => controller.start({ ...selection, seconds }),
        onBack: () => screens.difficulty.show(selection.category)
    }),
    help: createHelpScreen({ onBack: goHome }),
    stats: createStatsScreen({ progress, onBack: goHome }),
    error: createErrorScreen({ onRetry: () => controller.restart(), onExit: goHome }),
    quiz: new QuizScreen({
        random,
        onAnswer: index => controller.answer(index),
        onNext: () => controller.next(),
        onGiveUp: () => controller.giveUp()
    }),
    gameOver: createGameOverScreen({
        onRestart: () => controller.restart(),
        onReview: () => controller.review(),
        onExit: goHome
    })
};

const controller = new MatchController({
    bank: createQuestionBank({ fetchJson }),
    progress,
    screens,
    now: () => Date.now(),
    random
});

function openCollection(collection) {
    selection.collection = collection;
    if (!openTopics()) chooseCategory(COLLECTIONS[collection].categories[0]);
}

// Uma janela com um tema só não tem tela de temas.
function openTopics() {
    if (COLLECTIONS[selection.collection].categories.length < 2) return false;
    screens.topics.show(selection.collection);
    return true;
}

function chooseCategory(category) {
    selection.category = category;
    screens.difficulty.show(category);
}

function chooseMode(mode) {
    selection.mode = mode;
    if (MODES[mode].timed) screens.time.show(selection.category, mode);
    else controller.start({ ...selection, seconds: null });
}

watchWindow();
goHome();
registerOffline();
