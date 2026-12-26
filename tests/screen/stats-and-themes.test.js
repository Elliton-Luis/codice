import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { TEST_CATALOG, useBrowser, useCatalog, openGame, assertText, text, visible, stored } from './support.js';

useBrowser();

const storage = {
    quizStats: { 'biblia|facil': { answered: 10, correct: 5 }, 'santos|medio': { answered: 4, correct: 4 } },
    quizWinstreaks: { 'biblia|facil': 7, 'santos|medio': 9 },
    codiceRecords: { 'biblia|facil|30': 12 },
};

async function openStats(t, options = {}) {
    const opened = await openGame(t, { storage, ...options });
    await opened.page.click('#stats-btn');
    return opened;
}

const uncheckAll = async (page, selector) => {
    for (const box of await page.locator(selector).all()) await box.uncheck();
};

test('comp. 32: totais e Maior Recorde usam o melhor recorde dos filtros', async (t) => {
    const { page } = await openStats(t);
    assert.equal(await page.locator('#stats-table-body tr').count(), 2);
    await assertText(page, '#stats-total-answered', '14');
    await assertText(page, '#stats-total-correct', '9');
    await assertText(page, '.stats-max-streak', 'Maior Recorde: 12');
    await page.locator('.filter-category[value="biblia"]').uncheck();
    await assertText(page, '#stats-max-streak', '9');
});

for (const group of ['.filter-category', '.filter-difficulty']) {
    test(`comp. 32: nenhum ${group} marcado dá tabela vazia e totais 0`, async (t) => {
        const { page } = await openStats(t);
        await uncheckAll(page, group);
        assert.equal(await page.locator('#stats-table-body tr').count(), 0);
        await assertText(page, '#stats-total-answered', '0');
        await assertText(page, '#stats-total-correct', '0');
        await assertText(page, '#stats-max-streak', '0');
        await assertText(page, '#stats-hit-rate', 'Aproveitamento: 0%');
    });
}

describe('comp. 36: html2canvas sob demanda', () => {
    const DOWNLOAD_FAILURE = 'Não foi possível gerar a imagem. Verifique sua conexão com a internet.';
    const FAKE_LIBRARY = `window.html2canvas = () => {
        window.renderCalls = (window.renderCalls || 0) + 1;
        if (window.renderFails) return Promise.reject(new Error('falhou'));
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 2;
        return Promise.resolve(canvas);
    };`;

    // O dublê não tem o hash real: registra o integrity pedido e não o aplica.
    const watchIntegrity = () => {
        window.integrityValues = [];
        Object.defineProperty(HTMLScriptElement.prototype, 'integrity', {
            get() { return window.integrityValues.at(-1) ?? ''; },
            set(value) { window.integrityValues.push(value); },
        });
        const original = Element.prototype.setAttribute;
        HTMLScriptElement.prototype.setAttribute = function setAttribute(name, value) {
            if (name === 'integrity') window.integrityValues.push(value);
            else original.call(this, name, value);
        };
    };

    async function openExport(t, respond) {
        const downloads = [];
        const alerts = [];
        const setup = async (page) => {
            await page.addInitScript(watchIntegrity);
            await page.route(/html2canvas/, (route) => {
                downloads.push(route.request().url());
                return respond(route, downloads.length);
            });
            page.on('dialog', (dialog) => { alerts.push(dialog.message()); return dialog.accept(); });
        };
        const { page } = await openStats(t, { setup });
        return { page, downloads, alerts };
    }

    const serveFake = (route) => route.fulfill({
        body: FAKE_LIBRARY, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' },
    });

    test('comp. 32 e 36: só baixa no clique, com integrity e crossorigin, e mantém o nome do arquivo', async (t) => {
        const { page, downloads, alerts } = await openExport(t, serveFake);
        assert.equal(downloads.length, 0);
        const download = page.waitForEvent('download');
        await page.click('#export-btn');
        assert.equal((await download).suggestedFilename(), 'quiz-biblia-estatisticas.png');
        assert.equal(downloads.length, 1);
        assert.match((await page.evaluate(() => window.integrityValues))[0], /^sha(256|384|512)-/);
        const crossOrigin = await page.locator('script[src*="html2canvas"]').getAttribute('crossorigin');
        assert.notEqual(crossOrigin, null);
        assert.equal((await text(page, '#print-stat-streak')).replace(/\s+/g, ' '), '12 Maior Recorde');
        assert.deepEqual(alerts, []);
    });

    test('comp. 36: falha ao baixar avisa e o próximo clique tenta outra vez', async (t) => {
        const { page, downloads, alerts } = await openExport(t, (route, attempt) => (attempt === 1 ? route.abort() : serveFake(route)));
        const firstAlert = page.waitForEvent('dialog');
        await page.click('#export-btn');
        await firstAlert;
        const download = page.waitForEvent('download');
        await page.click('#export-btn');
        await download;
        assert.deepEqual(alerts, [DOWNLOAD_FAILURE]);
        assert.equal(downloads.length, 2);
    });

    test('comp. 36: falha ao gerar avisa e o próximo clique tenta outra vez', async (t) => {
        const { page, alerts } = await openExport(t, serveFake);
        await page.evaluate(() => { window.renderFails = true; });
        const firstAlert = page.waitForEvent('dialog');
        await page.click('#export-btn');
        await firstAlert;
        const secondAlert = page.waitForEvent('dialog');
        await page.click('#export-btn');
        await secondAlert;
        assert.deepEqual(alerts, ['Não foi possível gerar a imagem.', 'Não foi possível gerar a imagem.']);
        assert.equal(await page.evaluate(() => window.renderCalls), 2);
    });
});

test('comp. 37: a ajuda explica etiqueta, recorde por tempo e total de acertos', async (t) => {
    const { page } = await openGame(t);
    await page.click('#help-btn');
    const help = (await text(page, '#help-screen')).replace(/\s+/g, ' ');
    assert.match(help, /etiqueta[^.]*dificuldade/i);
    assert.match(help, /cada tempo/i);
    assert.match(help, /total de acertos/i);
    assert.doesNotMatch(help, /winstreak/i);
    for (const label of ['Bíblia', 'Santos', 'Concílios', 'Igreja']) assert.ok(help.includes(label), label);
});

describe('comp. 38 e 39: um tema novo entra só pelo catálogo', () => {
    const addTheme = (page) => useCatalog(page, `${TEST_CATALOG}
CATEGORIES.teste = { label: 'Tema de Teste', description: 'Só para o teste', color: '#102030', symbol: 'cross', levels: ['easy'] };
COLLECTIONS.teste = { label: 'Tema de Teste', description: 'Só para o teste', color: '#102030', symbol: 'cross', categories: ['teste'] };`);

    test('comp. 38: botão, filtro, linhas e ajuda saem de CATEGORIES, com a cor do tema', async (t) => {
        const { page } = await openGame(t, { setup: addTheme });
        const button = page.locator('.collection-btn[data-collection="teste"]');
        assert.equal((await button.locator('.category-name').textContent()).trim(), 'Tema de Teste');
        assert.equal((await button.locator('.category-desc').textContent()).trim(), 'Só para o teste');
        assert.equal(await button.locator('.stained-window rect').getAttribute('fill'), '#102030');
        await page.click('#help-btn');
        assert.ok((await text(page, '#help-screen')).includes('Tema de Teste'));
        await page.click('#help-back-btn');
        await page.click('#stats-btn');
        assert.equal(await page.locator('.filter-category[value="teste"]').count(), 1);
        assert.equal(await page.locator('#stats-table-body tr').count(), 0);
    });

    test('comp. 39: a tela de dificuldade esconde os modos sem nível e o lite baixa só o declarado', async (t) => {
        const { page, bankRequests } = await openGame(t, { setup: addTheme });
        await page.click('.collection-btn[data-collection="teste"]');
        const shown = {};
        for (const name of ['easy', 'medium', 'hard', 'hardcore', 'fun']) shown[name] = await visible(page, `.${name}-btn`);
        assert.deepEqual(shown, { easy: true, medium: false, hard: false, hardcore: false, fun: true });
        await page.click('.fun-btn');
        await page.locator('#question-text', { hasText: 'Pergunta' }).waitFor();
        assert.deepEqual(bankRequests, ['/questions/teste/easy.json']);
        await page.click('#give-up-btn');
        await page.click('#exit-btn');
        await page.click('.collection-btn[data-collection="biblia"]');
        assert.equal(await visible(page, '.hardcore-btn'), true);
    });
});

test('comp. 25: Zerar Tudo apaga as três chaves e a tela', async (t) => {
    const { page } = await openStats(t);
    await page.click('#reset-stats-btn');
    await page.click('#reset-confirm-btn');
    await assertText(page, '#stats-total-answered', '0');
    await assertText(page, '#stats-max-streak', '0');
    for (const key of ['quizStats', 'quizWinstreaks', 'codiceRecords']) assert.equal(await stored(page, key), null, key);
});

test('janela com vários temas: "toda" vem junto, e a estatística conta no tema de origem', async (t) => {
    const setup = (page) => useCatalog(page, `${TEST_CATALOG}
CATEGORIES.tudo = { label: 'Tudo', description: '', color: '#102030', symbol: 'cross', includes: ['santos', 'igreja'] };
COLLECTIONS.santos.categories = ['tudo', 'santos', 'igreja'];`);
    const { page, bankRequests } = await openGame(t, { setup });
    await page.click('.collection-btn[data-collection="santos"]');
    assert.equal(await page.locator('#topic-windows .category-btn').count(), 3);
    await page.click('.category-btn[data-category="tudo"]');
    await page.click('#change-category-btn');
    await page.click('.category-btn[data-category="tudo"]');
    await page.click('.fun-btn');
    await page.locator('.alternative-btn').first().click();
    assert.equal(bankRequests.length, 6);
    const [key] = Object.keys(await stored(page, 'quizStats'));
    assert.match(key, /^(santos|igreja)\|lite$/);
});

test('respostas antigas de um tema dividido continuam nas estatísticas', async (t) => {
    const { page } = await openStats(t, { realCatalog: true });
    assert.equal(await page.locator('.filter-category[value="biblia"]').count(), 1);
    assert.equal(await page.locator('.filter-category[value="igreja"]').count(), 0);
    await assertText(page, '#stats-total-answered', '14');
    await assertText(page, '#stats-max-streak', '12');
});
