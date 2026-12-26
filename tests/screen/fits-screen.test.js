import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useBrowser, openGame, startMatch, answer } from './support.js';

useBrowser();

const LONG = 'palavra '.repeat(32).trim();
const longQuestions = [{
    id: 1, question: `Pergunta ${LONG}?`, options: ['Certa', 'Errada um', 'Errada dois', 'Errada tres'].map((text) => `${text} ${LONG.slice(0, 60)}`),
    answer: 0, explanation: LONG, reference: LONG.slice(0, 140),
}];

const overflow = (page) => page.evaluate(() => {
    const outside = [...document.querySelectorAll('.frame button, .frame p, .frame h2')].filter((node) => {
        const box = node.getBoundingClientRect();
        return box.width > 0 && (box.left < -1 || box.top < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1);
    }).map((node) => node.id || node.className);
    window.scrollTo(0, 300);
    if (window.scrollY > 0) outside.push('scroll');
    return outside;
});

for (const [width, height] of [[320, 480], [390, 844], [667, 375], [1366, 768], [640, 260], [360, 520]]) {
    test(`tudo cabe sem scroll em ${width}x${height}`, async (t) => {
        const { page } = await openGame(t, { realCatalog: true, viewport: { width, height }, questions: { easy: longQuestions } });
        assert.deepEqual(await overflow(page), [], 'início');
        for (const name of ['help', 'stats']) {
            await page.click(`#${name}-btn`);
            assert.deepEqual(await overflow(page), [], name);
            await page.click(`#${name}-back-btn`);
        }
        await page.click('.collection-btn[data-collection="biblia"]');
        assert.deepEqual(await overflow(page), [], 'temas');
        await page.click('#topic-back-btn');
        await startMatch(page);
        assert.deepEqual(await overflow(page), [], 'pergunta');
        await answer(page, true);
        assert.deepEqual(await overflow(page), [], 'explicação');
        await page.click('#give-up-btn');
        assert.deepEqual(await overflow(page), [], 'fim');
    });
}
