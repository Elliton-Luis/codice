import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useBrowser, openGame, startMatch, chooseMode, timeButton, fulfillBank, visible, assertText, text } from './support.js';

useBrowser();

const FAILURE = 'Não foi possível carregar as perguntas. Verifique sua conexão e tente de novo.';

function heldBank() {
    const held = [];
    return { held, route: (route) => { held.push(route); }, release: () => Promise.all(held.map((route) => fulfillBank(route))) };
}

async function waitForHeld(held) {
    for (let attempt = 0; attempt < 100 && held.length === 0; attempt += 1) {
        await new Promise((resolve) => setImmediate(resolve));
        await new Promise((resolve) => setTimeout(resolve, 10));
    }
    assert.ok(held.length > 0, 'o banco não foi pedido');
}

async function assertLoadError(page) {
    await page.locator('#error-screen').waitFor();
    assert.ok((await text(page, '#error-screen')).includes(FAILURE));
    await assertText(page, '#retry-btn', 'Tentar de novo');
    await assertText(page, '#error-exit-btn', 'Sair para o início');
}

test('comp. 28 e corrida: cliques repetidos iniciam uma só partida e o tempo só corre com a pergunta', async (t) => {
    const bank = heldBank();
    const { page, bankRequests } = await openGame(t, { bankRoute: bank.route });
    await chooseMode(page);
    await timeButton(page, 30).evaluate((button) => { button.click(); button.click(); });
    await page.getByText('Carregando perguntas...').waitFor();
    await waitForHeld(bank.held);
    await page.clock.runFor(5000);
    await bank.release();
    await page.locator('#question-text', { hasText: 'Pergunta' }).waitFor();
    await assertText(page, '#cronometer-display', '30s');
    assert.equal(bankRequests.length, 1);
    assert.equal(await page.getByText('Carregando perguntas...').isVisible(), false);
    await page.clock.runFor(3000);
    await assertText(page, '#cronometer-display', '27s');
});

test('comp. 28: cliques repetidos no Sem Pressão baixam cada nível uma vez', async (t) => {
    const bank = heldBank();
    const { page, bankRequests } = await openGame(t, { bankRoute: bank.route });
    await page.click('.collection-btn[data-collection="biblia"]');
    await page.locator('.fun-btn').evaluate((button) => { button.click(); button.click(); });
    await waitForHeld(bank.held);
    await page.clock.runFor(100);
    assert.equal(bankRequests.length, 3);
});

test('comp. 28 e 29: banco que não chega em 10 s mostra o erro, e a resposta tardia não inicia nada', async (t) => {
    const bank = heldBank();
    const { page, errors } = await openGame(t, { bankRoute: bank.route });
    await chooseMode(page);
    await timeButton(page, 30).click();
    await waitForHeld(bank.held);
    await page.clock.runFor(9900);
    assert.equal(await visible(page, '#error-screen'), false);
    await page.clock.runFor(200);
    await assertLoadError(page);
    await bank.release().catch(() => {});
    await page.clock.runFor(1000);
    assert.equal(await visible(page, '#quiz-card'), false);
    assert.equal(await visible(page, '#error-screen'), true);
    assert.deepEqual(errors, []);
});

test('comp. 29: a tela inicial abre sem a rede das perguntas', async (t) => {
    const { page, bankRequests } = await openGame(t, { bankRoute: (route) => route.abort() });
    assert.equal(await page.locator('#category-selection .collection-btn').count(), 4);
    assert.equal(bankRequests.length, 0);
});

for (const [name, fail] of [
    ['erro de rede', (route) => route.abort()],
    ['erro 500', (route) => route.fulfill({ status: 500, body: 'erro' })],
    ['conteúdo que não é lista', (route) => route.fulfill({ json: { total: 0 } })],
    ['lista vazia', (route) => route.fulfill({ json: [] })],
]) {
    test(`comp. 29: ${name} mostra a tela de erro`, async (t) => {
        const { page } = await openGame(t, { bankRoute: fail });
        await chooseMode(page);
        await timeButton(page, 30).click();
        await assertLoadError(page);
    });
}

test('comp. 29 e 15: Tentar de novo baixa outra vez e inicia a partida', async (t) => {
    let broken = true;
    const { page, bankRequests } = await openGame(t, { bankRoute: (route) => (broken ? route.abort() : fulfillBank(route)) });
    await chooseMode(page);
    await timeButton(page, 45).click();
    await assertLoadError(page);
    broken = false;
    await page.click('#retry-btn');
    await page.locator('#question-text', { hasText: 'Pergunta' }).waitFor();
    await assertText(page, '#cronometer-display', '45s');
    assert.equal(await visible(page, '#error-screen'), false);
    assert.equal(bankRequests.length, 2);
});

test('comp. 29: Sair para o início volta às categorias', async (t) => {
    const { page } = await openGame(t, { bankRoute: (route) => route.abort() });
    await chooseMode(page);
    await timeButton(page, 30).click();
    await assertLoadError(page);
    await page.click('#error-exit-btn');
    assert.equal(await visible(page, '#category-selection'), true);
    assert.equal(await visible(page, '#error-screen'), false);
});

test('comp. 15: jogar de novo não baixa o banco outra vez', async (t) => {
    const { page, bankRequests } = await openGame(t);
    await startMatch(page);
    await page.click('#give-up-btn');
    await page.click('#restart-btn');
    await page.locator('#question-text', { hasText: 'Pergunta' }).waitFor();
    assert.equal(bankRequests.length, 1);
});
