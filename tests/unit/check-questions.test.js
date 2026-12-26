import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES } from '../../src/game/catalog.js';

const THEMES = Object.keys(CATEGORIES).filter((id) => CATEGORIES[id].levels);
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SCRIPT = path.join(ROOT, 'scripts', 'check-questions.js');

function run(args, cwd = ROOT) {
    const result = spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: 'utf8' });
    return { status: result.status, output: result.stdout + result.stderr };
}

function withBanks(t, change = () => {}) {
    const folder = mkdtempSync(path.join(tmpdir(), 'codice-banks-'));
    t.after(() => rmSync(folder, { recursive: true, force: true }));
    let id = 0;
    for (const category of THEMES) {
        mkdirSync(path.join(folder, category));
        for (const level of ['easy', 'medium', 'hard']) {
            const count = category === THEMES[0] && level === 'easy' ? 7 : 1;
            const questions = Array.from({ length: count }, () => {
                id += 1;
                return {
                    id, question: `Pergunta ${id}?`, options: ['um', 'dois', 'tres', 'seis'],
                    answer: 0, explanation: 'x', reference: 'y',
                };
            });
            writeFileSync(path.join(folder, category, `${level}.json`), JSON.stringify(questions));
        }
    }
    change(folder);
    return folder;
}

const validQuestion = (changes) => JSON.stringify([{
    id: 900, question: 'Extra?', options: ['um', 'dois', 'tres', 'seis'],
    answer: 0, explanation: 'x', reference: 'y', ...changes,
}]);

test('comp. 19: bancos corretos saem com 0 e mostram o total por banco', (t) => {
    const { status, output } = run([withBanks(t)]);
    assert.equal(status, 0, output);
    assert.match(output, /antigo.*easy.*\b7\b/);
});

describe('comp. 19: problema sai com 1', () => {
    const cases = [
        ['erro de validação', (folder) => writeFileSync(path.join(folder, 'martires', 'hard.json'), validQuestion({ answer: 9 }))],
        ['falta um arquivo de nível declarado', (folder) => rmSync(path.join(folder, 'missa', 'medium.json'))],
        ['JSON inválido', (folder) => writeFileSync(path.join(folder, 'concilios', 'easy.json'), '[{')],
    ];
    for (const [name, change] of cases) {
        test(`comp. 19: ${name}`, (t) => {
            const { status, output } = run([withBanks(t, change)]);
            assert.equal(status, 1, output);
        });
    }
});

test('comp. 19: aviso aparece e não muda o código de saída', (t) => {
    const folder = withBanks(t, (base) => writeFileSync(
        path.join(base, 'martires', 'hard.json'),
        validQuestion({ options: ['uma resposta certa muito longa', 'um', 'dois', 'tres'] }),
    ));
    const { status, output } = run([folder]);
    assert.equal(status, 0, output);
    assert.match(output, /900/);
});

test('comp. 19: sem argumento, acha questions/ de qualquer pasta atual', () => {
    const fromRoot = run([]);
    const fromElsewhere = run([], tmpdir());
    assert.deepEqual(fromElsewhere, fromRoot);
    assert.match(fromElsewhere.output, /antigo.*easy/);
});
