import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { validateBanks } from '../../src/questions/validate-questions.js';

function makeQuestion(changes = {}) {
    return {
        id: 7,
        question: 'Quem construiu a arca?',
        options: ['Noé filho', 'Abraão pai', 'Moisés rei', 'Davi pastor'],
        answer: 0,
        explanation: 'Gênesis conta.',
        reference: 'Gn 6',
        ...changes,
    };
}

function check(...questions) {
    return validateBanks([{ category: 'biblia', level: 'easy', questions }]);
}

function assertSingleError(result, ...fragments) {
    assert.ok(result.errors.length >= 1, 'esperava um erro');
    for (const fragment of fragments) {
        assert.ok(result.errors.some((message) => message.includes(fragment)), `${fragment}: ${result.errors}`);
    }
}

test('comp. 17: pergunta válida não gera erro nem aviso', () => {
    assert.deepEqual(check(makeQuestion()), { errors: [], warnings: [] });
});

describe('comp. 17: banco vazio ou que não é lista é erro', () => {
    for (const questions of [[], {}, 'texto', null]) {
        test(`comp. 17: banco ${JSON.stringify(questions)}`, () => {
            const result = validateBanks([{ category: 'biblia', level: 'easy', questions }]);
            assertSingleError(result, 'biblia', 'easy');
        });
    }
});

describe('comp. 17: campo ausente ou vazio é erro', () => {
    for (const field of ['id', 'question', 'options', 'answer', 'explanation', 'reference']) {
        test(`comp. 17: sem ${field}`, () => {
            const question = makeQuestion();
            delete question[field];
            assertSingleError(check(question), 'biblia', 'easy');
        });
    }
    for (const field of ['question', 'explanation', 'reference']) {
        test(`comp. 17: ${field} vazio`, () => {
            assertSingleError(check(makeQuestion({ [field]: '' })), 'biblia', 'easy', '7');
        });
    }
});

describe('comp. 17: options, answer e id inválidos são erro com categoria, nível e id', () => {
    const cases = [
        ['3 opções', { options: ['a', 'b', 'c'] }],
        ['5 opções', { options: ['a', 'b', 'c', 'd', 'e'] }],
        ['opção que não é texto', { options: ['a', 'b', 'c', 4] }],
        ['opção vazia', { options: ['a', 'b', 'c', ''] }],
        ['opções iguais sem contar maiúsculas', { options: ['Noé', 'NOÉ', 'c', 'd'] }],
        ['opções iguais sem contar acentos', { options: ['Noé', 'Noe', 'c', 'd'] }],
        ['opções iguais sem contar espaços nas pontas', { options: ['Noé', '  Noé ', 'c', 'd'] }],
        ['opções iguais sem contar espaços repetidos', { options: ['São Paulo', 'São    Paulo', 'c', 'd'] }],
        ['answer -1', { answer: -1 }],
        ['answer 4', { answer: 4 }],
        ['answer 1.5', { answer: 1.5 }],
        ['answer texto', { answer: '1' }],
    ];
    for (const [name, changes] of cases) {
        test(`comp. 17: ${name}`, () => {
            assertSingleError(check(makeQuestion(changes)), 'biblia', 'easy', '7');
        });
    }
    for (const id of [0, -3, 2.5, '9']) {
        test(`comp. 17: id ${JSON.stringify(id)}`, () => {
            assertSingleError(check(makeQuestion({ id })), 'biblia', 'easy', String(id));
        });
    }
    for (const answer of [0, 3]) {
        test(`comp. 17: answer ${answer} é aceito`, () => {
            assert.deepEqual(check(makeQuestion({ answer })).errors, []);
        });
    }
});

test('comp. 17: id repetido em outro banco é erro', () => {
    const result = validateBanks([
        { category: 'biblia', level: 'easy', questions: [makeQuestion({ id: 41 })] },
        { category: 'santos', level: 'hard', questions: [makeQuestion({ id: 41, question: 'Outra?' })] },
    ]);
    assertSingleError(result, '41');
});

test('comp. 17: pergunta igual em outro banco é erro, mesmo sem acentos e maiúsculas', () => {
    const result = validateBanks([
        { category: 'biblia', level: 'easy', questions: [makeQuestion({ id: 41, question: 'Quem é Noé?' })] },
        { category: 'santos', level: 'hard', questions: [makeQuestion({ id: 42, question: '  quem   e NOE? ' })] },
    ]);
    assertSingleError(result, '42');
});

test('comp. 17: categoria que não existe não é conferida', () => {
    const result = validateBanks([{ category: 'tema-novo', level: 'easy', questions: [makeQuestion()] }]);
    assert.deepEqual(result.errors, []);
});

test('comp. 18: certa com 1,5 vez a maior errada é aviso', () => {
    const result = check(makeQuestion({ options: ['a'.repeat(15), 'b'.repeat(10), 'c', 'd'] }));
    assert.equal(result.errors.length, 0);
    assert.equal(result.warnings.length, 1);
});

test('comp. 18: certa abaixo de 1,5 vez a maior errada não é aviso', () => {
    const result = check(makeQuestion({ options: ['a'.repeat(14), 'b'.repeat(10), 'c', 'd'] }));
    assert.deepEqual(result.warnings, []);
});
