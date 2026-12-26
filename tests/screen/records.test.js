import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
    useBrowser, openGame, startMatch, chooseMode, timeButton, answer, playRounds,
    visible, stored, assertText,
} from './support.js';

useBrowser();

const NEW = '#game-over-new-record';
const OLD = '#game-over-record';

async function assertOnly(page, shown, expected) {
    await assertText(page, shown, expected);
    assert.equal(await visible(page, shown === NEW ? OLD : NEW), false);
}

describe('comp. 26: recorde no fim da partida', () => {
    test('comp. 26: recorde novo vale na desistência, é gravado e cita o tempo', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await playRounds(page, [true, true]);
        await page.click('#give-up-btn');
        await assertOnly(page, NEW, 'Novo recorde em Bíblia · Fácil · 30s: 2 acertos!');
        assert.equal((await stored(page, 'codiceRecords'))['biblia|facil|30'], 2);
    });

    test('comp. 26: recorde novo de 1 acerto usa o singular e o tempo escolhido', async (t) => {
        const { page } = await openGame(t, { storage: { codiceRecords: { 'biblia|facil|30': 5 } } });
        await startMatch(page, { seconds: 45 });
        await playRounds(page, [true]);
        await page.clock.runFor(60000);
        await assertOnly(page, NEW, 'Novo recorde em Bíblia · Fácil · 45s: 1 acerto!');
        assert.deepEqual(await stored(page, 'codiceRecords'), { 'biblia|facil|30': 5, 'biblia|facil|45': 1 });
    });

    test('comp. 26: sem recorde novo, mostra o recorde daquele tempo, também na derrota', async (t) => {
        const storage = { codiceRecords: { 'biblia|facil|30': 5, 'biblia|facil|60': 20 }, quizWinstreaks: { 'biblia|facil': 30 } };
        const { page } = await openGame(t, { storage });
        await startMatch(page);
        await playRounds(page, [true]);
        await page.click('#give-up-btn');
        await assertText(page, '#game-over-result', 'Você perdeu!');
        await assertOnly(page, OLD, 'Seu recorde em Bíblia · Fácil · 30s: 5 acertos');
    });

    test('comp. 26: sem recorde e sem acertos, não mostra nenhum dos dois', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await page.click('#give-up-btn');
        assert.equal(await visible(page, NEW), false);
        assert.equal(await visible(page, OLD), false);
        assert.equal((await stored(page, 'codiceRecords'))?.['biblia|facil|30'], undefined);
    });

    test('comp. 26: no hardcore o erro também grava o recorde', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page, { mode: 'hardcore' });
        await answer(page, true);
        await page.clock.runFor(300);
        await answer(page, false);
        await assertOnly(page, NEW, 'Novo recorde em Bíblia · Hardcore · 30s: 1 acerto!');
    });

    test('comp. 26: no Sem Pressão o texto não cita tempo', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page, { mode: 'lite' });
        await playRounds(page, [true]);
        await page.click('#give-up-btn');
        await assertOnly(page, NEW, 'Novo recorde em Bíblia · Sem Pressão: 1 acerto!');
        await page.click('#restart-btn');
        await page.click('#give-up-btn');
        await assertOnly(page, OLD, 'Seu recorde em Bíblia · Sem Pressão: 1 acerto');
    });

    test('comp. 3, 5 e 26: a etiqueta usa o recorde do tempo escolhido', async (t) => {
        const storage = { codiceRecords: { 'biblia|facil|30': 2, 'biblia|facil|45': 20 } };
        const { page } = await openGame(t, { storage });
        await startMatch(page);
        assert.equal(await visible(page, '#record-tag'), false);
        await playRounds(page, [true]);
        await assertText(page, '#record-tag', 'Falta 1 resposta para o seu recorde!');
        await playRounds(page, [true]);
        await assertText(page, '#record-tag', 'Você igualou seu recorde!');
        await playRounds(page, [true]);
        await assertText(page, '#record-tag', 'Você bateu seu recorde! Continue assim!');
    });
});

describe('comp. 27: recorde nos botões', () => {
    const storage = {
        quizWinstreaks: { 'biblia|facil': 7 },
        codiceRecords: { 'biblia|facil|30': 1, 'biblia|facil|60': 3, 'biblia|lite': 1 },
    };
    const recordText = async (button) => (await button.locator('.difficulty-record').allTextContents()).join('').trim();

    test('comp. 27: botão de dificuldade mostra o melhor recorde', async (t) => {
        const { page } = await openGame(t, { storage });
        await page.click('.collection-btn[data-collection="biblia"]');
        assert.equal(await recordText(page.locator('.easy-btn')), 'Recorde: 7 acertos');
        assert.equal(await recordText(page.locator('.fun-btn')), 'Recorde: 1 acerto');
        assert.equal(await recordText(page.locator('.hard-btn')), 'Sem recorde ainda');
    });

    test('comp. 27: botão de tempo mostra o recorde daquele tempo, ou nada', async (t) => {
        const { page } = await openGame(t, { storage });
        await chooseMode(page, 'facil');
        assert.equal(await recordText(timeButton(page, 30)), 'Recorde: 1 acerto');
        assert.equal(await recordText(timeButton(page, 45)), '');
        assert.equal(await recordText(timeButton(page, 60)), 'Recorde: 3 acertos');
        await page.click('#change-difficulty-btn');
        await page.click('.medium-btn');
        for (const seconds of [30, 45, 60]) assert.equal(await recordText(timeButton(page, seconds)), '');
    });
});

test('comp. 24: com localStorage bloqueado o jogo funciona e guarda em memória', async (t) => {
    const block = (page) => page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('bloqueado'); } });
    });
    const { page, errors } = await openGame(t, { setup: block });
    await startMatch(page);
    await playRounds(page, [true]);
    await page.click('#give-up-btn');
    await assertText(page, NEW, 'Novo recorde em Bíblia · Fácil · 30s: 1 acerto!');
    await page.click('#exit-btn');
    await page.click('#stats-btn');
    await assertText(page, '#stats-total-answered', '1');
    assert.deepEqual(errors, []);
});
