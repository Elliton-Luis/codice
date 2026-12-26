import { MODES } from './game/catalog.js';
import { createClock } from './game/clock.js';
import { createMatch } from './game/match.js';
import { recordNotice } from './game/rules.js';
import { showScreen } from './screens/screen-switch.js';

const TICK_MS = 200;
const HARDCORE_CLICK_GUARD_MS = 300;

// Conduz uma partida: carrega o banco, liga o cronômetro e grava o progresso.
export class MatchController {
    #bank;
    #progress;
    #screens;
    #now;
    #random;
    #config = null;
    #mode = null;
    #mistakes = [];
    #reviewing = false;
    #match = null;
    #clock = null;
    #tickId = null;
    #loading = false;
    #shownAt = 0;

    constructor({ bank, progress, screens, now, random }) {
        this.#bank = bank;
        this.#progress = progress;
        this.#screens = screens;
        this.#now = now;
        this.#random = random;
    }

    async start(config) {
        if (this.#loading) return;
        this.#loading = true;
        this.#config = config;
        this.#stopClock();
        showScreen('loading');
        try {
            this.#begin(await this.#bank.load(config.category, config.mode));
        } catch (error) {
            console.error('Erro ao carregar perguntas:', error);
            this.#screens.error.show();
        } finally {
            this.#loading = false;
        }
    }

    restart() {
        return this.start(this.#config);
    }

    // Traz de volta só o que a pessoa errou: sem tempo, sem recorde e sem estatística.
    review() {
        if (this.#mistakes.length > 0) this.#begin(this.#mistakes, { reviewing: true });
    }

    answer(index) {
        if (!this.#match) return;
        if (this.#timeIsUp()) {
            this.#conclude(false);
            return;
        }
        const hardcore = this.#mode === 'hardcore';
        if (hardcore && this.#now() - this.#shownAt < HARDCORE_CLICK_GUARD_MS) return;
        const question = this.#match.current();
        const result = this.#match.answer(index);
        if (!result) return;
        if (!result.correct && !this.#mistakes.includes(question)) this.#mistakes.push(question);
        this.#applyResult(result, question.category);
        if (!hardcore) {
            this.#clock?.pause();
            this.#screens.quiz.showFeedback(question, index, result.correct);
        } else if (this.#match.state().finished) {
            this.#conclude(true);
        } else {
            this.#showQuestion();
        }
    }

    next() {
        if (!this.#match) return;
        this.#match.next();
        if (this.#match.state().finished) {
            this.#conclude(false);
            return;
        }
        this.#clock?.resume();
        this.#showQuestion();
    }

    giveUp() {
        if (!this.#match) return;
        // Se o tempo já acabou no relógio, vale o fim por tempo.
        this.#conclude(MODES[this.#mode].timed && !this.#timeIsUp());
    }

    #begin(questions, { reviewing = false } = {}) {
        const { seconds } = this.#config;
        this.#reviewing = reviewing;
        this.#mode = reviewing ? 'lite' : this.#config.mode;
        this.#mistakes = [];
        const { timed } = MODES[this.#mode];
        this.#match = createMatch({ mode: this.#mode, questions, random: this.#random });
        this.#screens.quiz.open({ timed, seconds });
        this.#showQuestion();
        if (!timed) return;
        this.#clock = createClock({ seconds, now: this.#now });
        this.#tickId = setInterval(() => this.#tick(), TICK_MS);
    }

    #stopClock() {
        clearInterval(this.#tickId);
        this.#clock = null;
    }

    #tick() {
        this.#screens.quiz.showTime(this.#clock.remaining());
        if (this.#timeIsUp()) this.#conclude(false);
    }

    #timeIsUp() {
        return this.#clock !== null && this.#clock.remaining() === 0;
    }

    #showQuestion() {
        this.#shownAt = this.#now();
        this.#screens.quiz.showQuestion(this.#match.current(), { showLevel: this.#mode === 'lite' });
    }

    #applyResult({ correct, bonus }, sourceCategory) {
        if (this.#reviewing) {
            this.#screens.quiz.showScore(this.#match.state());
            return;
        }
        const { category, mode, seconds } = this.#config;
        // A estatística conta no tema de origem; o recorde, no tema escolhido.
        this.#progress.recordAnswer(sourceCategory, mode, correct);
        if (bonus > 0) {
            this.#clock.add(bonus);
            this.#screens.quiz.showBonus(bonus);
            this.#screens.quiz.showTime(this.#clock.remaining());
        }
        const state = this.#match.state();
        this.#screens.quiz.showScore(state);
        const record = this.#progress.record(category, mode, seconds);
        this.#screens.quiz.showRecordNotice(recordNotice({ record, correct: state.correct }));
    }

    // `#match = null` garante que a partida termina uma única vez.
    #conclude(forcedLoss) {
        this.#stopClock();
        this.#match.finish({ forcedLoss });
        const state = this.#match.state();
        this.#match = null;
        const mistakes = this.#mistakes.length;
        if (this.#reviewing) {
            this.#screens.gameOver.showReview({ state, mistakes });
            return;
        }
        const { category, mode, seconds } = this.#config;
        const isNewRecord = this.#progress.saveRecord(category, mode, seconds, state.correct);
        const record = this.#progress.record(category, mode, seconds);
        this.#screens.gameOver.show({ config: this.#config, state, record, isNewRecord, mistakes });
    }
}
