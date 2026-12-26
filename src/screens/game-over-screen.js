import { CATEGORIES, MODES } from '../game/catalog.js';
import { hasWon } from '../game/rules.js';
import { formatHits } from './record-text.js';
import { showScreen } from './screen-switch.js';

export function createGameOverScreen({ onRestart, onReview, onExit }) {
    const messageText = document.getElementById('game-over-message');
    const newRecordText = document.getElementById('game-over-new-record');
    const recordText = document.getElementById('game-over-record');
    const resultText = document.getElementById('game-over-result');
    const reviewButton = document.getElementById('review-btn');
    reviewButton.addEventListener('click', onReview);
    document.getElementById('restart-btn').addEventListener('click', onRestart);
    document.getElementById('exit-btn').addEventListener('click', onExit);

    function showRecord({ category, mode, seconds }, { record, isNewRecord }) {
        const time = MODES[mode].timed ? ` · ${seconds}s` : '';
        const title = `${CATEGORIES[category].label} · ${MODES[mode].label}${time}`;
        newRecordText.classList.toggle('hidden', !isNewRecord);
        newRecordText.textContent = isNewRecord ? `Novo recorde em ${title}: ${formatHits(record)}!` : '';
        const showOld = !isNewRecord && record > 0;
        recordText.classList.toggle('hidden', !showOld);
        recordText.textContent = showOld ? `Seu recorde em ${title}: ${formatHits(record)}` : '';
    }

    function showResult(mode, state) {
        const { correct, incorrect } = state;
        messageText.textContent = state.completed ? 'Você completou todas as perguntas!' : 'Fim do jogo!';
        messageText.classList.toggle('hidden', MODES[mode].timed);
        document.getElementById('game-over-summary').textContent = `${formatHits(correct)} e ${formatErrors(incorrect)}`;
        resultText.classList.remove('win', 'lose');
        resultText.classList.toggle('hidden', !MODES[mode].timed);
        if (!MODES[mode].timed) return;
        const won = hasWon(state);
        resultText.textContent = won ? 'Você venceu!' : 'Você perdeu!';
        resultText.classList.add(won ? 'win' : 'lose');
    }

    function showReviewButton(mistakes) {
        reviewButton.classList.toggle('hidden', mistakes === 0);
        reviewButton.textContent = `Rever ${formatErrors(mistakes)}`;
    }

    function show({ config, state, record, isNewRecord, mistakes }) {
        showResult(config.mode, state);
        showRecord(config, { record, isNewRecord });
        showReviewButton(mistakes);
        showScreen('gameOver');
    }

    function showReview({ state, mistakes }) {
        showResult('lite', state);
        const learnedAll = state.completed && mistakes === 0;
        messageText.textContent = learnedAll ? 'Agora você sabe todas!' : 'Fim da revisão!';
        newRecordText.classList.add('hidden');
        recordText.classList.add('hidden');
        showReviewButton(mistakes);
        showScreen('gameOver');
    }

    return { show, showReview };
}

function formatErrors(count) {
    return count === 1 ? '1 erro' : `${count} erros`;
}
