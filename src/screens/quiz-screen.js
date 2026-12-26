import { LEVEL_LABELS } from '../game/catalog.js';
import { shuffle } from '../game/rules.js';
import { fitScreen } from './fit-to-screen.js';
import { showScreen } from './screen-switch.js';
import { createTimerDisplay } from './timer-display.js';

export class QuizScreen {
    #questionText = document.getElementById('question-text');
    #alternatives = document.getElementById('alternatives-container');
    #feedback = document.getElementById('feedback-container');
    #nextButton = document.getElementById('next-question-btn');
    #giveUpButton = document.getElementById('give-up-btn');
    #recordTag = document.getElementById('record-tag');
    #difficultyTag = document.getElementById('difficulty-tag');
    #timer = createTimerDisplay();
    #random;
    #onAnswer;

    constructor({ random, onAnswer, onNext, onGiveUp }) {
        this.#random = random;
        this.#onAnswer = onAnswer;
        this.#nextButton.addEventListener('click', onNext);
        this.#giveUpButton.addEventListener('click', onGiveUp);
    }

    open({ timed, seconds }) {
        showScreen('quiz');
        document.querySelector('.score').classList.remove('hidden');
        this.showScore({ correct: 0, incorrect: 0 });
        this.showRecordNotice(null);
        this.#giveUpButton.textContent = timed ? 'Desistir' : 'Finalizar';
        this.#timer.reset({ timed, seconds });
    }

    showQuestion(question, { showLevel }) {
        this.#questionText.textContent = question.question;
        const items = question.options.map((text, index) => ({ text, index }));
        const buttons = shuffle(items, this.#random).map(item => this.#createAlternative(item));
        this.#alternatives.replaceChildren(...buttons);
        this.#feedback.classList.add('hidden');
        this.#alternatives.classList.remove('hidden');
        this.#difficultyTag.className = `difficulty-tag difficulty-tag-${question.level}`;
        this.#difficultyTag.classList.toggle('hidden', !showLevel);
        this.#difficultyTag.textContent = LEVEL_LABELS[question.level] ?? '';
        this.#questionText.classList.remove('hidden');
        fitScreen();
        this.#questionText.focus();
    }

    showFeedback(question, chosenIndex, correct) {
        for (const button of this.#alternatives.children) {
            const index = Number(button.dataset.originalIndex);
            button.disabled = true;
            if (index === question.answer) button.classList.add('correct');
            else if (index === chosenIndex) button.classList.add('incorrect');
        }
        const message = document.getElementById('feedback-message');
        message.textContent = correct ? 'Correto!' : 'Incorreto!';
        message.className = `feedback-message ${correct ? 'correct' : 'incorrect'}`;
        document.getElementById('correct-answer').textContent = question.options[question.answer];
        document.getElementById('explanation').textContent = question.explanation;
        document.getElementById('reference').textContent = question.reference;
        this.#feedback.classList.remove('hidden');
        this.#alternatives.classList.add('hidden');
        this.#questionText.classList.add('hidden');
        fitScreen();
        this.#nextButton.focus();
    }

    showScore({ correct, incorrect }) {
        document.getElementById('correct-score').textContent = correct;
        document.getElementById('incorrect-score').textContent = incorrect;
    }

    showRecordNotice(notice) {
        this.#recordTag.classList.toggle('hidden', !notice);
        this.#recordTag.classList.toggle('record-beaten', Boolean(notice?.beaten));
        this.#recordTag.textContent = notice?.text ?? '';
    }

    showTime(seconds) {
        this.#timer.showTime(seconds);
    }

    showBonus(seconds) {
        this.#timer.showBonus(seconds);
    }

    #createAlternative({ text, index }) {
        const button = document.createElement('button');
        button.className = 'alternative-btn';
        button.textContent = text;
        button.dataset.originalIndex = index;
        button.addEventListener('click', () => this.#onAnswer(index));
        return button;
    }
}
