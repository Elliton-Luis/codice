import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { useBrowser, openGame, startMatch, answer, playRounds, stored, text, visible, assertText } from './support.js';

useBrowser();

describe('rever erros', () => {
    test('traz só as perguntas erradas, sem tempo, recorde nem estatística', async (t) => {
        const { page, errors } = await openGame(t);
        await startMatch(page);
        await answer(page, true);
        await page.click('#next-question-btn');
        const wrong = await text(page, '#question-text');
        await playRounds(page, [false]);
        await page.click('#give-up-btn');
        await assertText(page, '#review-btn', 'Rever 1 erro');
        const before = [await stored(page, 'quizStats'), await stored(page, 'codiceRecords')];
        await page.click('#review-btn');
        await assertText(page, '#question-text', wrong);
        assert.equal(await visible(page, '.timer'), false);
        await playRounds(page, [true]);
        await assertText(page, '#game-over-message', 'Agora você sabe todas!');
        assert.equal(await visible(page, '#review-btn'), false);
        assert.deepEqual([await stored(page, 'quizStats'), await stored(page, 'codiceRecords')], before);
        await page.click('#restart-btn');
        await assertText(page, '#cronometer-display', '30s');
        assert.deepEqual(errors, []);
    });

    test('errar de novo na revisão deixa rever outra vez', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await playRounds(page, [false, false]);
        await page.click('#give-up-btn');
        await assertText(page, '#review-btn', 'Rever 2 erros');
        await page.click('#review-btn');
        await playRounds(page, [false, true]);
        await assertText(page, '#game-over-message', 'Fim da revisão!');
        await assertText(page, '#review-btn', 'Rever 1 erro');
    });

    test('o hardcore também deixa rever, e sem erros o botão não aparece', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page, { mode: 'hardcore' });
        await answer(page, false);
        await page.click('#review-btn');
        await answer(page, true);
        assert.equal(await visible(page, '#explanation'), true);
        await page.click('#next-question-btn');
        assert.equal(await visible(page, '#review-btn'), false);
    });
});
