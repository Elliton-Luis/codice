import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgress } from '../../src/storage/progress.js';

function makeStorage(initial = {}) {
    const values = new Map(Object.entries(initial).map(([key, value]) => [
        key, typeof value === 'string' ? value : JSON.stringify(value),
    ]));
    return {
        values,
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => { values.set(key, String(value)); },
        removeItem: (key) => { values.delete(key); },
        read: (key) => JSON.parse(values.get(key)),
    };
}

const fail = () => { throw new Error('bloqueado'); };

test('comp. 20: recordAnswer soma no formato atual de quizStats', () => {
    const storage = makeStorage({ quizStats: { 'biblia|facil': { answered: 4, correct: 3 } } });
    const progress = createProgress(storage);
    progress.recordAnswer('biblia', 'facil', true);
    progress.recordAnswer('biblia', 'facil', false);
    progress.recordAnswer('santos', 'lite', false);
    const expected = { 'biblia|facil': { answered: 6, correct: 4 }, 'santos|lite': { answered: 1, correct: 0 } };
    assert.deepEqual(storage.read('quizStats'), expected);
    assert.deepEqual(progress.stats(), expected);
});

test('comp. 20: saveRecord grava em codiceRecords, com o tempo, e sem tempo no lite', () => {
    const storage = makeStorage();
    const progress = createProgress(storage);
    progress.saveRecord('biblia', 'facil', 30, 12);
    progress.saveRecord('biblia', 'lite', undefined, 40);
    assert.deepEqual(storage.read('codiceRecords'), { 'biblia|facil|30': 12, 'biblia|lite': 40 });
});

test('comp. 20: quizWinstreaks nunca é alterada', () => {
    const storage = makeStorage({ quizWinstreaks: { 'biblia|lite': 5, 'biblia|facil': 5 } });
    const before = storage.values.get('quizWinstreaks');
    const progress = createProgress(storage);
    progress.saveRecord('biblia', 'lite', undefined, 9);
    progress.saveRecord('biblia', 'facil', 30, 9);
    assert.equal(storage.values.get('quizWinstreaks'), before);
});

describe('comp. 21: recorde novo e antigo', () => {
    const storage = () => makeStorage({
        quizWinstreaks: { 'biblia|lite': 9, 'santos|lite': 2, 'biblia|facil': 20 },
        codiceRecords: { 'biblia|lite': 4, 'santos|lite': 6, 'biblia|facil|30': 7, 'biblia|facil|45': 11 },
    });

    test('comp. 21: no lite, record é o maior entre o novo e o antigo', () => {
        const progress = createProgress(storage());
        assert.equal(progress.record('biblia', 'lite'), 9);
        assert.equal(progress.record('santos', 'lite', 30), 6);
    });

    test('comp. 21: nos outros modos, record é o daquele tempo e ignora o antigo', () => {
        const progress = createProgress(storage());
        assert.equal(progress.record('biblia', 'facil', 30), 7);
        assert.equal(progress.record('biblia', 'facil', 45), 11);
        assert.equal(progress.record('biblia', 'facil', 60), 0);
    });

    test('comp. 21: bestRecord é o melhor de todos os tempos e do antigo', () => {
        const progress = createProgress(storage());
        assert.equal(progress.bestRecord('biblia', 'facil'), 20);
        assert.equal(progress.bestRecord('biblia', 'lite'), 9);
        assert.equal(progress.bestRecord('igreja', 'facil'), 0);
    });

    test('comp. 21: bestRecord sem antigo usa o maior tempo e não mistura modo nem categoria', () => {
        const progress = createProgress(makeStorage({
            codiceRecords: { 'biblia|facil|30': 3, 'biblia|facil|600': 8, 'biblia|medio|30': 50, 'santos|facil|30': 60 },
        }));
        assert.equal(progress.bestRecord('biblia', 'facil'), 8);
    });
});

describe('comp. 22: saveRecord só grava se passou do recorde', () => {
    const cases = [[4, false, 5], [5, false, 5], [6, true, 6]];
    for (const [correct, saved, record] of cases) {
        test(`comp. 22: ${correct} acertos com recorde 5`, () => {
            const storage = makeStorage({ codiceRecords: { 'biblia|facil|30': 5 } });
            const progress = createProgress(storage);
            assert.equal(progress.saveRecord('biblia', 'facil', 30, correct), saved);
            assert.equal(progress.record('biblia', 'facil', 30), record);
            assert.equal(storage.read('codiceRecords')['biblia|facil|30'], record);
        });
    }

    test('comp. 22: 0 acertos sem recorde não grava', () => {
        const storage = makeStorage();
        assert.equal(createProgress(storage).saveRecord('biblia', 'facil', 30, 0), false);
        assert.equal(storage.values.has('codiceRecords'), false);
    });

    test('comp. 22: no lite, o recorde antigo também precisa ser passado', () => {
        const progress = createProgress(makeStorage({ quizWinstreaks: { 'biblia|lite': 9 } }));
        assert.equal(progress.saveRecord('biblia', 'lite', undefined, 9), false);
        assert.equal(progress.saveRecord('biblia', 'lite', undefined, 10), true);
    });
});

describe('comp. 23: valor corrompido conta como ausente', () => {
    for (const raw of ['{quebrado', '[1,2]', 'null', '7', '"texto"', '']) {
        test(`comp. 23: chave inteira igual a ${JSON.stringify(raw)}`, () => {
            const progress = createProgress(makeStorage({ quizStats: raw, codiceRecords: raw, quizWinstreaks: raw }));
            assert.deepEqual(progress.stats(), {});
            assert.equal(progress.bestRecord('biblia', 'facil'), 0);
            progress.recordAnswer('biblia', 'facil', true);
            assert.equal(progress.saveRecord('biblia', 'facil', 30, 2), true);
            assert.deepEqual(progress.stats(), { 'biblia|facil': { answered: 1, correct: 1 } });
            assert.equal(progress.record('biblia', 'facil', 30), 2);
        });
    }

    test('comp. 23: recorde negativo ou texto não estraga os bons', () => {
        const progress = createProgress(makeStorage({
            codiceRecords: { 'biblia|facil|30': -4, 'biblia|facil|45': '99', 'biblia|facil|60': 6 },
            quizWinstreaks: { 'biblia|facil': 'muito', 'santos|facil': 3 },
        }));
        assert.equal(progress.record('biblia', 'facil', 30), 0);
        assert.equal(progress.record('biblia', 'facil', 45), 0);
        assert.equal(progress.bestRecord('biblia', 'facil'), 6);
        assert.equal(progress.bestRecord('santos', 'facil'), 3);
    });

    test('comp. 23: estatística corrompida não estraga as boas', () => {
        const progress = createProgress(makeStorage({
            quizStats: {
                'biblia|facil': { answered: 'x', correct: -1 },
                'santos|facil': { answered: 5, correct: 2 },
                'igreja|facil': 'oi',
            },
        }));
        assert.deepEqual(progress.stats()['santos|facil'], { answered: 5, correct: 2 });
        progress.recordAnswer('biblia', 'facil', true);
        progress.recordAnswer('igreja', 'facil', false);
        assert.deepEqual(progress.stats()['biblia|facil'], { answered: 1, correct: 1 });
        assert.deepEqual(progress.stats()['igreja|facil'], { answered: 1, correct: 0 });
    });
});

describe('comp. 24: sem storage, o progresso fica em memória', () => {
    const storages = [
        ['null', () => null],
        ['lança em tudo', () => ({ getItem: fail, setItem: fail, removeItem: fail })],
        ['lança só ao gravar', () => ({ getItem: () => null, setItem: fail, removeItem: fail })],
    ];
    for (const [name, makeBroken] of storages) {
        test(`comp. 24 e 25: storage ${name}`, () => {
            const progress = createProgress(makeBroken());
            progress.recordAnswer('biblia', 'facil', true);
            progress.recordAnswer('biblia', 'facil', false);
            assert.equal(progress.saveRecord('biblia', 'facil', 30, 3), true);
            assert.deepEqual(progress.stats(), { 'biblia|facil': { answered: 2, correct: 1 } });
            assert.equal(progress.record('biblia', 'facil', 30), 3);
            assert.equal(progress.bestRecord('biblia', 'facil'), 3);
            progress.reset();
            assert.deepEqual(progress.stats(), {});
            assert.equal(progress.bestRecord('biblia', 'facil'), 0);
        });
    }

    test('comp. 24: gravação que falha não perde o que já estava salvo', () => {
        const storage = makeStorage({ codiceRecords: { 'santos|facil|30': 4 } });
        storage.setItem = fail;
        const progress = createProgress(storage);
        progress.saveRecord('biblia', 'facil', 30, 2);
        assert.equal(progress.record('santos', 'facil', 30), 4);
        assert.equal(progress.record('biblia', 'facil', 30), 2);
    });
});

test('comp. 25: reset apaga as três chaves e não toca em outras', () => {
    const storage = makeStorage({
        quizStats: { 'biblia|facil': { answered: 1, correct: 1 } },
        quizWinstreaks: { 'biblia|facil': 9 },
        codiceRecords: { 'biblia|facil|30': 2 },
        outraChave: '1',
    });
    const progress = createProgress(storage);
    progress.reset();
    assert.deepEqual([...storage.values.keys()], ['outraChave']);
    assert.deepEqual(progress.stats(), {});
    assert.equal(progress.bestRecord('biblia', 'facil'), 0);
});
