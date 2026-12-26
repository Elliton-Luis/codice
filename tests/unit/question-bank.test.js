import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuestionBank } from '../../src/questions/question-bank.js';

const CATEGORIES = {
    tema: { label: 'Tema', levels: ['easy', 'medium', 'hard'] },
    curto: { label: 'Curto', levels: ['medium'] },
};

function makeBank(respond = () => null) {
    const paths = [];
    const fetchJson = async (path) => {
        paths.push(path);
        const forced = respond(path, paths.filter((seen) => seen === path).length);
        if (forced instanceof Error) throw forced;
        return forced ?? [{ id: paths.length, question: path }];
    };
    return { bank: createQuestionBank({ fetchJson, categories: CATEGORIES }), paths };
}

test('o tema "toda" baixa os arquivos dos temas incluídos e marca a origem', async () => {
    const paths = [];
    const categories = { toda: { includes: ['tema', 'curto'] }, ...CATEGORIES };
    const fetchJson = async (path) => { paths.push(path); return [{ id: 1 }]; };
    const questions = await createQuestionBank({ fetchJson, categories }).load('toda', 'medio');
    assert.deepEqual(paths, ['questions/tema/medium.json', 'questions/curto/medium.json']);
    assert.deepEqual(questions.map((item) => item.category), ['tema', 'curto']);
});

describe('comp. 14: load baixa só os níveis do modo', () => {
    const cases = [['facil', 'easy'], ['medio', 'medium'], ['dificil', 'hard'], ['hardcore', 'hard']];
    for (const [mode, level] of cases) {
        test(`comp. 14: ${mode} baixa só ${level}`, async () => {
            const { bank, paths } = makeBank();
            const questions = await bank.load('tema', mode);
            assert.deepEqual(paths, [`questions/tema/${level}.json`]);
            assert.deepEqual(questions.map((item) => item.level), [level]);
        });
    }

    test('comp. 14: lite baixa todos os níveis declarados e marca cada pergunta', async () => {
        const { bank, paths } = makeBank();
        const questions = await bank.load('tema', 'lite');
        assert.deepEqual([...paths].sort(), [
            'questions/tema/easy.json', 'questions/tema/hard.json', 'questions/tema/medium.json',
        ]);
        assert.deepEqual(questions.map((item) => item.level).sort(), ['easy', 'hard', 'medium']);
        for (const item of questions) assert.equal(item.question, `questions/tema/${item.level}.json`);
    });

    test('comp. 39: lite baixa só os níveis que a categoria declara', async () => {
        const { bank, paths } = makeBank();
        await bank.load('curto', 'lite');
        assert.deepEqual(paths, ['questions/curto/medium.json']);
    });
});

describe('comp. 15: cache e nova tentativa', () => {
    test('comp. 15: um arquivo já baixado não é baixado de novo', async () => {
        const { bank, paths } = makeBank();
        await bank.load('tema', 'facil');
        await bank.load('tema', 'facil');
        await bank.load('tema', 'lite');
        assert.equal(paths.filter((path) => path.endsWith('easy.json')).length, 1);
        assert.equal(paths.length, 3);
    });

    const failures = [
        ['falha de rede', new Error('sem rede')],
        ['objeto no lugar de lista', { total: 1 }],
        ['texto no lugar de lista', 'oi'],
        ['nível vazio', []],
    ];
    for (const [name, content] of failures) {
        test(`comp. 15: ${name} rejeita e a próxima chamada tenta outra vez`, async () => {
            const { bank, paths } = makeBank((path, attempt) => (attempt === 1 ? content : null));
            await assert.rejects(bank.load('tema', 'facil'));
            const questions = await bank.load('tema', 'facil');
            assert.equal(questions.length, 1);
            assert.equal(paths.length, 2);
        });
    }

    test('comp. 15: no lite, um só nível vazio rejeita a carga inteira', async () => {
        const { bank } = makeBank((path) => (path.endsWith('hard.json') ? [] : null));
        await assert.rejects(bank.load('tema', 'lite'));
    });
});
