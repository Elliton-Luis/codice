import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
    useBrowser, openGame, startMatch, chooseMode, timeButton, alternative, answer, playRounds,
    makeQuestions, text, visible, stored, assertText,
} from './support.js';

useBrowser();

const timer = '#cronometer-display';
const gameOver = '#game-over-screen';

const expireAndClick = (page, selector, textContent) => page.evaluate(([css, wanted]) => {
    window.skewMilliseconds += 31000;
    [...document.querySelectorAll(css)].find((node) => node.textContent.includes(wanted)).click();
}, [selector, textContent]);

test('comp. 41: alternativas saem embaralhadas e o índice original é o que vale', async (t) => {
    const { page } = await openGame(t);
    await startMatch(page, { mode: 'lite' });
    const orders = [];
    for (let round = 0; round < 8; round += 1) {
        orders.push((await page.locator('#alternatives-container .alternative-btn').allTextContents()).join());
        await answer(page, true);
        await assertText(page, '#feedback-message', 'Correto!');
        await page.click('#next-question-btn');
    }
    const originals = [0, 1, 2, 3, 4, 5].map((position) => {
        const options = ['Errada um', 'Errada dois', 'Errada tres'];
        options.splice(position % 4, 0, 'Certa');
        return options.join();
    });
    assert.ok(orders.some((order) => !originals.includes(order)), orders.join(' | '));
});

test('Nunca: texto de pergunta, alternativa e explicação não vira HTML', async (t) => {
    const markup = '<img src=x onerror="window.injected=1">';
    const hostile = [{
        id: 1, question: `Pergunta ${markup}`, options: [`Certa ${markup}`, 'b', 'c', 'd'], answer: 0,
        explanation: markup, reference: markup,
    }];
    const { page } = await openGame(t, { questions: { easy: hostile } });
    await startMatch(page);
    assert.equal(await text(page, '#question-text'), `Pergunta ${markup}`);
    await answer(page, true);
    assert.equal(await page.locator('#quiz-card img').count(), 0);
    assert.ok((await text(page, '#explanation')).includes(markup));
    assert.ok((await text(page, '#reference')).includes(markup));
    assert.equal(await page.evaluate(() => window.injected), undefined);
});

test('comp. 30: o tempo para durante a explicação e volta na pergunta nova', async (t) => {
    const { page } = await openGame(t);
    await startMatch(page);
    await page.clock.runFor(5000);
    await assertText(page, timer, '25s');
    await answer(page, false);
    await page.clock.runFor(60000);
    assert.equal(await visible(page, gameOver), false);
    await page.click('#next-question-btn');
    await assertText(page, timer, '25s');
    await page.clock.runFor(2000);
    await assertText(page, timer, '23s');
});

test('comp. 2 e 30: o acerto soma o bônus do modo no cronômetro', async (t) => {
    const { page } = await openGame(t);
    await startMatch(page);
    await page.clock.runFor(5000);
    await answer(page, true);
    await page.click('#next-question-btn');
    await assertText(page, timer, '28s');
});

test('comp. 30: no hardcore o tempo nunca para', async (t) => {
    const { page } = await openGame(t);
    await startMatch(page, { mode: 'hardcore' });
    await answer(page, true);
    assert.equal(await visible(page, '#feedback-container'), false);
    await page.clock.runFor(40000);
    assert.equal(await visible(page, gameOver), true);
});

test('comp. 6 e 30: aba que dorme 40 s termina a partida', async (t) => {
    const { page } = await openGame(t);
    await startMatch(page);
    await page.clock.fastForward(40000);
    await page.locator(gameOver).waitFor();
});

describe('comp. 1, 26 e 30: como a partida termina', () => {
    test('comp. 30: tempo zerado não força a derrota', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await playRounds(page, [true, true, false]);
        await page.clock.runFor(60000);
        await assertText(page, '#game-over-result', 'Você venceu!');
        await assertText(page, '#game-over-summary', '2 acertos e 1 erro');
        assert.equal(await visible(page, '#game-over-message'), false);
    });

    test('comp. 1: tempo zerado sem acertos é derrota', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await page.clock.runFor(31000);
        await assertText(page, '#game-over-result', 'Você perdeu!');
    });

    test('comp. 30: Desistir força a derrota', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await playRounds(page, [true, true]);
        await page.click('#give-up-btn');
        await assertText(page, '#game-over-result', 'Você perdeu!');
    });

    test('comp. 12 e 26: Finalizar no Sem Pressão não mostra vitória nem derrota', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page, { mode: 'lite' });
        assert.equal(await visible(page, '.timer'), false);
        await assertText(page, '#give-up-btn', 'Finalizar');
        await answer(page, false);
        await page.click('#give-up-btn');
        assert.equal(await visible(page, gameOver), true);
        assert.equal(await visible(page, '#game-over-result'), false);
        await assertText(page, '#game-over-message', 'Fim do jogo!');
    });

    test('comp. 12: a última pergunta do Sem Pressão completa a partida, na ordem dos níveis', async (t) => {
        const questions = { easy: makeQuestions('easy', 1), medium: makeQuestions('medium', 1), hard: makeQuestions('hard', 1) };
        const { page } = await openGame(t, { questions });
        await startMatch(page, { mode: 'lite' });
        for (const [level, label] of [['easy', 'Fácil'], ['medium', 'Médio'], ['hard', 'Difícil']]) {
            await page.locator('#question-text', { hasText: `Pergunta ${level}` }).waitFor();
            await assertText(page, '#difficulty-tag', label);
            await playRounds(page, [true]);
        }
        await assertText(page, '#game-over-message', 'Você completou todas as perguntas!');
    });
});

describe('corridas em par e Nunca', () => {
    test('comp. 30: resposta com o tempo já acabado não conta', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await expireAndClick(page, '.alternative-btn', 'Certa');
        await page.locator(gameOver).waitFor();
        await assertText(page, '#game-over-summary', '0 acertos e 0 erros');
        assert.equal((await stored(page, 'quizStats'))?.['biblia|facil'], undefined);
    });

    test('corrida: Desistir depois do tempo zerado não muda o resultado', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await playRounds(page, [true, true]);
        await page.clock.runFor(60000);
        await page.locator(gameOver).waitFor();
        await page.evaluate(() => document.getElementById('give-up-btn').click());
        await assertText(page, '#game-over-result', 'Você venceu!');
    });

    test('corrida: tempo zerado depois de Desistir não muda o resultado', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await playRounds(page, [true, true]);
        await page.click('#give-up-btn');
        await page.clock.runFor(60000);
        await assertText(page, '#game-over-result', 'Você perdeu!');
    });

    test('Nunca: clique duplo na alternativa conta uma só estatística', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await alternative(page, 'Certa').evaluate((button) => { button.click(); button.click(); });
        assert.deepEqual((await stored(page, 'quizStats'))['biblia|facil'], { answered: 1, correct: 1 });
        await assertText(page, '#correct-score', '1');
    });

    test('Nunca: o cronômetro da partida anterior não afeta a nova', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page);
        await page.clock.runFor(20500);
        await page.click('#give-up-btn');
        await page.click('#restart-btn');
        await assertText(page, timer, '30s');
        await page.clock.runFor(5000);
        await assertText(page, timer, '25s');
        await page.click('#give-up-btn');
        await page.click('#exit-btn');
        await startMatch(page, { seconds: 60 });
        await page.clock.runFor(31000);
        await assertText(page, timer, '29s');
        assert.equal(await visible(page, gameOver), false);
    });
});

describe('comp. 42: clique duplo no hardcore', () => {
    test('comp. 42: clique antes de 300 ms é ignorado e depois vale', async (t) => {
        const { page } = await openGame(t);
        await chooseMode(page, 'hardcore');
        await timeButton(page, 30).click();
        await page.locator('#question-text', { hasText: 'Pergunta' }).waitFor();
        await page.clock.runFor(299);
        await alternative(page, 'Errada um').evaluate((button) => button.click());
        assert.equal(await visible(page, gameOver), false);
        await page.clock.runFor(1);
        await alternative(page, 'Errada um').click();
        await page.locator(gameOver).waitFor();
    });

    test('comp. 42: o segundo clique logo após o acerto não encerra a partida', async (t) => {
        const { page } = await openGame(t);
        await startMatch(page, { mode: 'hardcore' });
        await answer(page, true);
        await alternative(page, 'Errada um').evaluate((button) => button.click());
        assert.equal(await visible(page, gameOver), false);
        await assertText(page, '#incorrect-score', '0');
    });
});

describe('comp. 31: tempo personalizado', () => {
    async function openCustom(t) {
        const opened = await openGame(t);
        await chooseMode(opened.page);
        await opened.page.click('.time-btn[data-time="custom"]');
        return opened.page;
    }

    for (const value of ['', '12.5', '1e2', '9', '601']) {
        test(`comp. 31: ${JSON.stringify(value)} mostra o alerta e não inicia`, async (t) => {
            const page = await openCustom(t);
            const messages = [];
            page.on('dialog', (dialog) => { messages.push(dialog.message()); return dialog.accept(); });
            await page.fill('#custom-time-value', value);
            await page.click('#confirm-custom-time');
            assert.deepEqual(messages, ['Por favor, insira um valor entre 10 e 600 segundos.']);
            assert.equal(await visible(page, '#quiz-card'), false);
        });
    }

    for (const value of ['10', '600']) {
        test(`comp. 31: ${value} confirmado com Enter inicia`, async (t) => {
            const page = await openCustom(t);
            await page.fill('#custom-time-value', value);
            await page.press('#custom-time-value', 'Enter');
            await assertText(page, timer, `${value}s`);
        });
    }

    test('comp. 33: o campo só aparece depois de Personalizado', async (t) => {
        const { page } = await openGame(t);
        await chooseMode(page);
        assert.equal(await visible(page, '#custom-time-input'), false);
        await page.click('.time-btn[data-time="custom"]');
        assert.equal(await visible(page, '#custom-time-input'), true);
    });
});
