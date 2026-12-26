import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, COLLECTIONS, MODES, availableModes } from '../../src/game/catalog.js';
import { validateCatalog } from '../../src/game/validate-catalog.js';

const ALL_LEVELS = ['easy', 'medium', 'hard'];

test('comp. 38: CATEGORIES tem os temas, na ordem, com textos e cores atuais', () => {
    assert.deepEqual(Object.keys(CATEGORIES), ['biblia', 'santos', 'concilios', 'heresias', 'historia_toda', 'igreja']);
    const expected = {
        biblia: ['Bíblia', 'Livros, personagens e passagens', '#B07A22'],
        santos: ['Santos', 'Vidas, virtudes e martírios', '#2C6491'],
        concilios: ['Concílios', 'Definições e decisões da Igreja', '#98263A'],
        igreja: ['Igreja', 'Missa, sacramentos e estrutura', '#357351'],
    };
    for (const [key, [label, description, color]] of Object.entries(expected)) {
        const category = CATEGORIES[key];
        assert.equal(category.label, label);
        assert.equal(category.description, description);
        assert.equal(category.color.toUpperCase(), color);
        assert.deepEqual(category.levels, ALL_LEVELS);
    }
});

test('comp. 39: MODES tem os 5 modos com rótulo, níveis e cronômetro', () => {
    assert.deepEqual(Object.keys(MODES), ['facil', 'medio', 'dificil', 'hardcore', 'lite']);
    assert.deepEqual(MODES.facil, { label: 'Fácil', levels: ['easy'], timed: true });
    assert.deepEqual(MODES.medio, { label: 'Médio', levels: ['medium'], timed: true });
    assert.deepEqual(MODES.dificil, { label: 'Difícil', levels: ['hard'], timed: true });
    assert.deepEqual(MODES.hardcore, { label: 'Hardcore', levels: ['hard'], timed: true });
    assert.deepEqual(MODES.lite, { label: 'Sem Pressão', levels: ALL_LEVELS, timed: false });
});

describe('comp. 39: availableModes segue os níveis declarados', () => {
    const cases = [
        [ALL_LEVELS, ['facil', 'medio', 'dificil', 'hardcore', 'lite']],
        [['easy'], ['facil', 'lite']],
        [['medium'], ['medio', 'lite']],
        [['hard'], ['dificil', 'hardcore', 'lite']],
        [['hard', 'easy'], ['facil', 'dificil', 'hardcore', 'lite']],
        [[], []],
    ];
    for (const [levels, modes] of cases) {
        test(`comp. 39: níveis [${levels}]`, () => {
            assert.deepEqual(availableModes('tema', { tema: { levels } }), modes);
        });
    }

    test('comp. 39: categoria desconhecida devolve []', () => {
        assert.deepEqual(availableModes('nao-existe'), []);
    });
});

describe('temas em dois níveis', () => {
    const themes = {
        toda: { label: 'Toda', includes: ['antigo', 'novo'] },
        antigo: { label: 'Antigo', levels: ['easy'] },
        novo: { label: 'Novo', levels: ['hard'] },
    };

    test('o catálogo do jogo está certo', () => {
        assert.deepEqual(validateCatalog(CATEGORIES, COLLECTIONS), []);
    });

    test('o tema "toda" junta os modos dos temas que inclui', () => {
        assert.deepEqual(availableModes('toda', themes), ['facil', 'dificil', 'hardcore', 'lite']);
    });

    test('uma janela com vários temas exige o tema "toda" primeiro', () => {
        assert.deepEqual(validateCatalog(themes, { biblia: { categories: ['toda', 'antigo', 'novo'] } }), []);
        assert.equal(validateCatalog(themes, { biblia: { categories: ['antigo', 'novo', 'toda'] } }).length, 1);
    });

    test('um tema fora das janelas é erro', () => {
        assert.match(validateCatalog(themes, { biblia: { categories: ['toda', 'antigo'] } })[0], /novo/);
    });
});
