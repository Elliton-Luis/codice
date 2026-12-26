import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const stripComments = (code) => code.replace(/\/\*[\s\S]*?\*\/|(?<![:'"`])\/\/.*$/gm, '');
const sourceFiles = () => readdirSync(path.join(ROOT, 'src'), { recursive: true })
    .map((file) => `src/${file.replaceAll('\\', '/')}`)
    .filter((file) => file.endsWith('.js'));

test('Nunca: src/game não usa document, window, localStorage, Date.now nem Math.random', () => {
    const files = sourceFiles().filter((file) => file.startsWith('src/game/'));
    assert.ok(files.length >= 4);
    for (const file of files) {
        assert.doesNotMatch(stripComments(read(file)), /\b(document|window|localStorage)\b|Date\.now|Math\.random/, file);
    }
});

test('comp. 38: nenhum outro arquivo lista as categorias', () => {
    const files = [...sourceFiles().filter((file) => file !== 'src/game/catalog.js'), 'index.html', 'styles/base.css', 'styles/screens.css', 'styles/quiz.css', 'styles/print.css'];
    const listing = /concilios|\bsantos\b['"]|(biblia|igreja)-btn|(data-category|value)=["'](biblia|santos|igreja)|['"](biblia|santos|igreja)['"]/;
    for (const file of files) assert.doesNotMatch(stripComments(read(file)), listing, file);
});

test('comp. 36: a URL do html2canvas existe uma só vez, com versão fixa', () => {
    const urls = [...sourceFiles(), 'index.html']
        .flatMap((file) => read(file).match(/https?:\/\/[^\s'"`]*html2canvas[^\s'"`]*/g) ?? []);
    assert.equal(urls.length, 1, urls.join());
    assert.match(urls[0], /@\d+\.\d+\.\d+\//);
});

describe('tabela de peças: package.json', () => {
    const load = () => JSON.parse(read('package.json'));

    test('scripts, módulo ES e única dependência', () => {
        const manifest = load();
        assert.equal(manifest.type, 'module');
        assert.equal(manifest.private, true);
        assert.equal(manifest.scripts['test:unit'], 'node --test "tests/unit/*.test.js"');
        assert.equal(manifest.scripts['test:screen'], 'node --test "tests/screen/*.test.js"');
        for (const script of ['start', 'test', 'check:questions']) assert.ok(manifest.scripts[script], script);
        assert.equal(manifest.scripts.build, undefined);
        assert.equal(manifest.dependencies, undefined);
        assert.deepEqual(Object.keys(manifest.devDependencies), ['playwright-core']);
    });

    test('arquivos antigos apagados, sem pasta public e com node_modules ignorado', () => {
        for (const file of ['app.js', 'questions.json', 'public']) {
            assert.equal(existsSync(path.join(ROOT, file)), false, file);
        }
        assert.match(read('.gitignore'), /^node_modules\/?$/m);
    });
});
