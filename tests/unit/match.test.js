import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createMatch } from '../../src/game/match.js';

const RIGHT = 2;
const WRONG = 0;

function makeQuestions(count, level = 'easy', firstId = 1) {
    return Array.from({ length: count }, (unused, position) => ({
        id: firstId + position,
        question: `Pergunta ${firstId + position}?`,
        options: ['a', 'b', 'c', 'd'],
        answer: RIGHT,
        explanation: 'Porque sim.',
        reference: 'Gn 1',
        level,
    }));
}

function seededRandom(seed) {
    let state = seed;
    return () => {
        state = (state * 48271) % 2147483647;
        return (state - 1) / 2147483646;
    };
}

function start(mode, questions, seed = 7) {
    return createMatch({ mode, questions, random: seededRandom(seed) });
}

function playIds(match, rounds) {
    return Array.from({ length: rounds }, () => {
        const { id } = match.current();
        match.answer(RIGHT);
        match.next();
        return id;
    });
}

test('comp. 8: uma partida nova começa zerada', () => {
    assert.deepEqual(start('facil', makeQuestions(3)).state(), {
        correct: 0, incorrect: 0, answered: 0, finished: false, completed: false, forcedLoss: false,
    });
});

test('comp. 8: o índice certo soma em correct e answered e devolve o bônus', () => {
    const match = start('facil', makeQuestions(3));
    assert.deepEqual(match.answer(RIGHT), { correct: true, bonus: 3 });
    assert.equal(match.state().correct, 1);
    assert.equal(match.state().incorrect, 0);
    assert.equal(match.state().answered, 1);
});

test('comp. 8: outro índice soma em incorrect e answered, sem bônus', () => {
    const match = start('facil', makeQuestions(3));
    assert.deepEqual(match.answer(WRONG), { correct: false, bonus: 0 });
    assert.equal(match.state().correct, 0);
    assert.equal(match.state().incorrect, 1);
    assert.equal(match.state().answered, 1);
});

test('comp. 9 e Nunca: a segunda resposta à mesma pergunta não conta', () => {
    const match = start('facil', makeQuestions(3));
    match.answer(RIGHT);
    const before = match.state();
    assert.equal(match.answer(RIGHT), null);
    assert.equal(match.answer(WRONG), null);
    assert.deepEqual(match.state(), before);
});

test('comp. 9 e 13: depois do fim, answer, next e finish não mudam nada', () => {
    const match = start('facil', makeQuestions(3));
    match.finish({ forcedLoss: false });
    const before = match.state();
    assert.equal(match.answer(RIGHT), null);
    match.next();
    match.finish({ forcedLoss: true });
    assert.deepEqual(match.state(), before);
    assert.equal(match.current(), null);
    assert.equal(before.finished, true);
    assert.equal(before.forcedLoss, false);
});

test('comp. 13: next antes de responder não troca a pergunta', () => {
    const match = start('facil', makeQuestions(5));
    const first = match.current().id;
    match.next();
    match.next();
    assert.equal(match.current().id, first);
    assert.equal(match.state().answered, 0);
});

test('comp. 13: createMatch não altera a lista recebida', () => {
    const questions = makeQuestions(8);
    const copy = structuredClone(questions);
    playIds(createMatch({ mode: 'facil', questions, random: seededRandom(3) }), 20);
    assert.deepEqual(questions, copy);
});

test('comp. 10: no hardcore o erro termina a partida com derrota forçada', () => {
    const match = start('hardcore', makeQuestions(3, 'hard'));
    match.answer(WRONG);
    assert.equal(match.state().finished, true);
    assert.equal(match.state().forcedLoss, true);
    assert.equal(match.current(), null);
});

test('comp. 10: no hardcore o acerto passa sozinho para a próxima pergunta', () => {
    const match = start('hardcore', makeQuestions(3, 'hard'));
    const first = match.current().id;
    match.answer(RIGHT);
    assert.notEqual(match.current().id, first);
    assert.equal(match.state().finished, false);
});

test('comp. 2 e 10: no hardcore só o quinto acerto dá 3 s', () => {
    const match = start('hardcore', makeQuestions(8, 'hard'));
    const bonuses = Array.from({ length: 5 }, () => match.answer(RIGHT).bonus);
    assert.deepEqual(bonuses, [0, 0, 0, 0, 3]);
});

describe('comp. 11: o banco não repete e reembaralha sem repetir a última', () => {
    for (const mode of ['facil', 'medio', 'dificil', 'hardcore']) {
        test(`comp. 11: ${mode} com várias sementes`, () => {
            for (const seed of [1, 2, 3, 5, 8, 13, 21, 34, 55, 89]) {
                const ids = playIds(start(mode, makeQuestions(3), seed), 12);
                for (const from of [0, 3, 6, 9]) {
                    assert.deepEqual(ids.slice(from, from + 3).sort(), [1, 2, 3], `semente ${seed}: ${ids}`);
                }
                ids.slice(1).forEach((id, position) => {
                    assert.notEqual(id, ids[position], `semente ${seed}: ${ids}`);
                });
            }
        });
    }

    for (const value of [0, 0.5, 0.999999]) {
        test(`comp. 11: sorteio fixo ${value} não repete a última no reembaralho`, () => {
            const ids = playIds(createMatch({ mode: 'facil', questions: makeQuestions(3), random: () => value }), 9);
            assert.notEqual(ids[3], ids[2]);
            assert.notEqual(ids[6], ids[5]);
        });
    }

    test('comp. 11: banco de 1 pergunta repete a mesma sem travar', () => {
        assert.deepEqual(playIds(start('facil', makeQuestions(1)), 3), [1, 1, 1]);
    });
});

describe('comp. 12: Sem Pressão', () => {
    const mixed = () => [
        ...makeQuestions(3, 'hard', 300),
        ...makeQuestions(4, 'easy', 100),
        ...makeQuestions(3, 'medium', 200),
    ];
    const expectedLevels = [...Array(4).fill('easy'), ...Array(3).fill('medium'), ...Array(3).fill('hard')];

    function playLite(seed) {
        const match = start('lite', mixed(), seed);
        const seen = expectedLevels.map(() => {
            const { id, level } = match.current();
            match.answer(RIGHT);
            match.next();
            return { id, level };
        });
        return { match, seen };
    }

    test('comp. 12: sai na ordem easy, medium, hard, sem repetir', () => {
        const { seen } = playLite(11);
        assert.deepEqual(seen.map((item) => item.level), expectedLevels);
        assert.equal(new Set(seen.map((item) => item.id)).size, 10);
    });

    test('comp. 12: embaralha dentro do nível', () => {
        const orders = [1, 2, 3, 5, 8].map((seed) => playLite(seed).seen.map((item) => item.id).join());
        assert.ok(new Set(orders).size > 1, orders.join(' | '));
    });

    test('comp. 12: depois da última, next termina como completa e sem derrota forçada', () => {
        const { match } = playLite(11);
        assert.equal(match.current(), null);
        assert.deepEqual(match.state(), {
            correct: 10, incorrect: 0, answered: 10, finished: true, completed: true, forcedLoss: false,
        });
    });

    test('comp. 12: finalizar antes do fim não marca como completa', () => {
        const match = start('lite', mixed());
        match.finish({ forcedLoss: false });
        assert.equal(match.state().completed, false);
        assert.equal(match.state().finished, true);
    });
});
