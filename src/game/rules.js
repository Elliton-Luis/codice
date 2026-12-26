const RECORD_NOTICE_DISTANCE = 3;
const BONUS_BY_MODE = { facil: 3, medio: 2, dificil: 1 };
const HARDCORE_BONUS = { every: 5, seconds: 3 };

export function shuffle(items, random) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

export function hasWon({ correct, incorrect, forcedLoss }) {
    return !forcedLoss && correct >= 1 && correct >= 2 * incorrect;
}

export function bonusSeconds({ mode, correct }) {
    if (mode !== 'hardcore') return BONUS_BY_MODE[mode] ?? 0;
    return correct > 0 && correct % HARDCORE_BONUS.every === 0 ? HARDCORE_BONUS.seconds : 0;
}

export function recordNotice({ record, correct }) {
    const missing = record - correct;
    if (record === 0 || correct === 0 || missing > RECORD_NOTICE_DISTANCE) return null;
    if (missing < 0) return { text: 'Você bateu seu recorde! Continue assim!', beaten: true };
    if (missing === 0) return { text: 'Você igualou seu recorde!', beaten: false };
    const text = missing === 1
        ? 'Falta 1 resposta para o seu recorde!'
        : `Faltam ${missing} respostas para o seu recorde!`;
    return { text, beaten: false };
}

export function computeTotals({ stats, categoryKeys, modeKeysOf }) {
    const rows = categoryKeys.flatMap(category => modeKeysOf(category).map(mode => {
        const { answered, correct } = stats[`${category}|${mode}`] ?? { answered: 0, correct: 0 };
        return { category, mode, answered, correct, rate: hitRate(correct, answered) };
    }));
    const totalAnswered = rows.reduce((sum, row) => sum + row.answered, 0);
    const totalCorrect = rows.reduce((sum, row) => sum + row.correct, 0);
    return { rows, totalAnswered, totalCorrect, totalRate: hitRate(totalCorrect, totalAnswered) };
}

function hitRate(correct, answered) {
    return answered > 0 ? Math.round((correct / answered) * 100) : 0;
}
