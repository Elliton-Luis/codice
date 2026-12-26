import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../../scripts/serve.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
let server;

before(async () => { server = await startServer({ port: 0 }); });
after(async () => { await server.close(); });

function getRaw(rawPath) {
    const { hostname, port } = new URL(server.url);
    return new Promise((resolve, reject) => {
        http.get({ hostname, port, path: rawPath }, (response) => {
            let body = '';
            response.on('data', (chunk) => { body += chunk; });
            response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body }));
        }).on('error', reject);
    });
}

test('cuidados: escuta em 127.0.0.1 com porta livre', () => {
    const { hostname, port } = new URL(server.url);
    assert.equal(hostname, '127.0.0.1');
    assert.ok(Number(port) > 0);
});

describe('cuidados: Content-Type por extensão', () => {
    const cases = [
        ['/index.html', /^text\/html/],
        ['/src/main.js', /^(text|application)\/javascript/],
        ['/styles/base.css', /^text\/css/],
        ['/fonts/alegreya-sans-400.woff2', /^font\/woff2/],
        ['/img/arch.svg', /^image\/svg\+xml/],
        ['/questions/antigo/easy.json', /^application\/json/],
        ['/img/screenshots/tema.png', /^image\/png/],
        ['/img/cruz.jpg', /^image\/jpeg/],
        ['/tests/fixtures/sample.webmanifest', /^application\/manifest\+json/],
    ];
    for (const [url, type] of cases) {
        test(`cuidados: ${url}`, async () => {
            const response = await getRaw(url);
            assert.equal(response.status, 200);
            assert.match(response.headers['content-type'], type);
        });
    }
});

describe('cuidados: recusa caminho fora da raiz', () => {
    let folder;
    let outside;
    before(() => {
        folder = mkdtempSync(path.join(tmpdir(), 'codice-outside-'));
        writeFileSync(path.join(folder, 'outside.json'), '"conteudo-de-fora"');
        outside = path.relative(ROOT, path.join(folder, 'outside.json')).split(path.sep);
    });
    after(() => rmSync(folder, { recursive: true, force: true }));

    for (const separator of ['/', '%2f', '%5c', '\\']) {
        test(`cuidados: subida com separador ${separator}`, async () => {
            const response = await getRaw('/' + outside.join(separator));
            assert.notEqual(response.status, 200);
            assert.doesNotMatch(response.body, /conteudo-de-fora/);
        });
    }

    test('cuidados: caminho com escape inválido não derruba o servidor', async () => {
        const broken = await getRaw('/%E0%A4%A');
        assert.notEqual(broken.status, 200);
        assert.equal((await getRaw('/index.html')).status, 200);
    });
});
