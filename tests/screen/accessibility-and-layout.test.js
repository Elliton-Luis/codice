import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { useBrowser, openGame, startMatch, answer, visible } from './support.js';

useBrowser();

const focusedId = (page) => page.evaluate(() => document.activeElement?.id);

test('comp. 35: o foco vai para Próxima Pergunta e depois para a pergunta nova', async (t) => {
    const { page } = await openGame(t);
    await startMatch(page);
    await answer(page, true);
    assert.equal(await focusedId(page), 'next-question-btn');
    await page.keyboard.press('Enter');
    assert.equal(await focusedId(page), 'question-text');
    assert.equal(await page.getAttribute('#question-text', 'tabindex'), '-1');
    assert.equal(await page.getAttribute('#feedback-message', 'aria-live'), 'polite');
});

describe('comp. 35: modal de zerar', () => {
    async function openModal(t) {
        const { page } = await openGame(t);
        await page.click('#stats-btn');
        await page.click('#reset-stats-btn');
        return page;
    }

    test('comp. 35: é um diálogo com nome e abre com o foco em Cancelar', async (t) => {
        const page = await openModal(t);
        assert.equal(await page.getByRole('dialog', { name: /\S/ }).count(), 1);
        assert.equal(await page.getAttribute('#reset-modal', 'role'), 'dialog');
        assert.equal(await page.getAttribute('#reset-modal', 'aria-modal'), 'true');
        assert.equal(await focusedId(page), 'reset-cancel-btn');
    });

    for (const key of ['Tab', 'Shift+Tab']) {
        test(`comp. 35: ${key} não sai do modal`, async (t) => {
            const page = await openModal(t);
            for (let press = 0; press < 5; press += 1) {
                await page.keyboard.press(key);
                assert.ok(['reset-cancel-btn', 'reset-confirm-btn'].includes(await focusedId(page)));
            }
        });
    }

    for (const [name, close] of [
        ['Esc', (page) => page.keyboard.press('Escape')],
        ['Cancelar', (page) => page.click('#reset-cancel-btn')],
    ]) {
        test(`comp. 35: ${name} fecha e devolve o foco a Zerar Tudo`, async (t) => {
            const page = await openModal(t);
            await close(page);
            assert.equal(await visible(page, '#reset-modal'), false);
            assert.equal(await focusedId(page), 'reset-stats-btn');
        });
    }
});

test('comp. 33: a classe hidden esconde qualquer elemento', async (t) => {
    const { page } = await openGame(t);
    const stillShown = await page.evaluate(() => [...document.body.querySelectorAll('*:not(script)')]
        .filter((node) => {
            const had = node.classList.contains('hidden');
            node.classList.add('hidden');
            const shown = getComputedStyle(node).display !== 'none';
            if (!had) node.classList.remove('hidden');
            return shown;
        })
        .map((node) => `${node.tagName}#${node.id}.${node.getAttribute('class')}`));
    assert.deepEqual(stillShown, []);
});

for (const width of [360, 600]) {
    test(`comp. 34: em ${width}px o botão Sem Pressão tem a largura dos outros`, async (t) => {
        const { page } = await openGame(t, { viewport: { width, height: 800 } });
        await page.click('.collection-btn[data-collection="biblia"]');
        const widthOf = async (selector) => (await page.locator(selector).boundingBox()).width;
        const expected = await widthOf('.easy-btn');
        for (const selector of ['.medium-btn', '.hard-btn', '.hardcore-btn', '.fun-btn']) {
            assert.ok(Math.abs((await widthOf(selector)) - expected) < 1, selector);
        }
    });
}
