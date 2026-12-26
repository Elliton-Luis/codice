import { LEVELS } from './catalog.js';
import { bonusSeconds, shuffle } from './rules.js';

export function createMatch({ mode, questions, random }) {
    const match = {
        mode,
        questions,
        random,
        queue: mode === 'lite' ? orderByLevel(questions, random) : shuffle(questions, random),
        position: 0,
        answeredCurrent: false,
        score: { correct: 0, incorrect: 0, finished: false, completed: false, forcedLoss: false }
    };

    return {
        current: () => currentQuestion(match),
        answer: index => answerQuestion(match, index),
        next: () => {
            if (match.answeredCurrent && !match.score.finished) advance(match);
        },
        finish: options => finishMatch(match, options),
        state: () => ({ ...match.score, answered: match.score.correct + match.score.incorrect })
    };
}

function currentQuestion({ score, queue, position }) {
    return score.finished ? null : queue[position] ?? null;
}

function finishMatch({ score }, { forcedLoss = false } = {}) {
    if (score.finished) return;
    score.finished = true;
    score.forcedLoss = forcedLoss;
}

function advance(match) {
    match.answeredCurrent = false;
    match.position++;
    if (match.position < match.queue.length) return;
    if (match.mode === 'lite') {
        match.score.completed = true;
        finishMatch(match);
        return;
    }
    match.queue = reshuffle(match.questions, match.queue[match.queue.length - 1], match.random);
    match.position = 0;
}

function answerQuestion(match, index) {
    const question = currentQuestion(match);
    if (!question || match.answeredCurrent) return null;
    const { mode, score } = match;
    const correct = index === question.answer;
    match.answeredCurrent = true;
    score[correct ? 'correct' : 'incorrect']++;
    const bonus = correct ? bonusSeconds({ mode, correct: score.correct }) : 0;
    if (mode === 'hardcore') {
        if (correct) advance(match);
        else finishMatch(match, { forcedLoss: true });
    }
    return { correct, bonus };
}

function orderByLevel(questions, random) {
    return LEVELS.flatMap(level => shuffle(questions.filter(question => question.level === level), random));
}

function reshuffle(questions, lastQuestion, random) {
    const queue = shuffle(questions, random);
    if (queue.length > 1 && queue[0] === lastQuestion) {
        const other = 1 + Math.floor(random() * (queue.length - 1));
        [queue[0], queue[other]] = [queue[other], queue[0]];
    }
    return queue;
}
