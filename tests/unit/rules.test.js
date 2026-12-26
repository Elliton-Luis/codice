import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { hasWon, bonusSeconds, recordNotice } from '../../src/game/rules.js';

describe('comp. 1: hasWon', () => {
    const cases = [
        [0, 0, false, false],
        [1, 0, false, true],
        [2, 1, false, true],
        [1, 1, false, false],
        [4, 2, false, true],
        [3, 2, false, false],
        [10, 0, true, false],
    ];
    for (const [correct, incorrect, forcedLoss, expected] of cases) {
        test(`comp. 1: ${correct} acertos, ${incorrect} erros, derrota forçada ${forcedLoss} -> ${expected}`, () => {
            assert.equal(hasWon({ correct, incorrect, forcedLoss }), expected);
        });
    }
});

describe('comp. 2: bonusSeconds', () => {
    const cases = [
        ['facil', 1, 3], ['medio', 1, 2], ['dificil', 1, 1], ['lite', 5, 0],
        ['hardcore', 0, 0], ['hardcore', 4, 0], ['hardcore', 5, 3], ['hardcore', 6, 0], ['hardcore', 10, 3],
    ];
    for (const [mode, correct, expected] of cases) {
        test(`comp. 2: ${mode} com ${correct} acertos dá ${expected}`, () => {
            assert.equal(bonusSeconds({ mode, correct }), expected);
        });
    }
});

describe('comp. 3, 4 e 5: recordNotice', () => {
    const cases = [
        ['comp. 3: sem recorde', 0, 5, null],
        ['comp. 3: sem acertos', 2, 0, null],
        ['comp. 3: faltam 4', 10, 6, null],
        ['comp. 4: faltam 3', 10, 7, { text: 'Faltam 3 respostas para o seu recorde!', beaten: false }],
        ['comp. 4: faltam 2', 10, 8, { text: 'Faltam 2 respostas para o seu recorde!', beaten: false }],
        ['comp. 4: falta 1', 10, 9, { text: 'Falta 1 resposta para o seu recorde!', beaten: false }],
        ['comp. 5: igualou', 10, 10, { text: 'Você igualou seu recorde!', beaten: false }],
        ['comp. 5: bateu', 10, 11, { text: 'Você bateu seu recorde! Continue assim!', beaten: true }],
    ];
    for (const [name, record, correct, expected] of cases) {
        test(name, () => {
            assert.deepEqual(recordNotice({ record, correct }), expected);
        });
    }
});
