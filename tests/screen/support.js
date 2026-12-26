import { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { startServer } from '../../scripts/serve.js';

let browser;
let server;
const contexts = [];

export function useBrowser() {
    before(async () => {
        server = await startServer({ port: 0 });
        browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
    });
    after(async () => {
        await browser?.close();
        await server?.close();
    });
}

export const EASY_POINTS = { easy: 100, medium: 200, hard: 300 };

export function makeQuestions(level, count = 6) {
    return Array.from({ length: count }, (unused, position) => {
        const id = EASY_POINTS[level] + position;
        const answer = position % 4;
        const options = ['Errada um', 'Errada dois', 'Errada tres'];
        options.splice(answer, 0, 'Certa');
        return {
            id, question: `Pergunta ${level} ${id}?`, options, answer,
            explanation: `Explicacao ${id}`, reference: `Referencia ${id}`,
        };
    });
}

export function fulfillBank(route, questions) {
    const level = route.request().url().match(/(easy|medium|hard)\.json/)[1];
    return route.fulfill({ json: questions?.[level] ?? makeQuestions(level) });
}

export async function openGame(t, { storage = {}, questions, bankRoute, viewport, setup } = {}) {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: viewport ?? { width: 1280, height: 800 } });
    t.after(() => context.close());
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    await page.clock.install({ time: new Date('2026-01-01T10:00:00') });
    await page.clock.pauseAt(new Date('2026-01-01T10:00:05'));
    await page.addInitScript((values) => {
        const realDateNow = Date.now.bind(Date);
        const realPerformanceNow = performance.now.bind(performance);
        window.skewMilliseconds = 0;
        Date.now = () => realDateNow() + window.skewMilliseconds;
        performance.now = () => realPerformanceNow() + window.skewMilliseconds;
        if (sessionStorage.getItem('seeded')) return;
        sessionStorage.setItem('seeded', '1');
        for (const [key, value] of Object.entries(values)) localStorage.setItem(key, JSON.stringify(value));
    }, storage);
    const bankRequests = [];
    await page.route('**/questions/**/*.json', (route) => {
        bankRequests.push(new URL(route.request().url()).pathname);
        return bankRoute ? bankRoute(route) : fulfillBank(route, questions);
    });
    await setup?.(page);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(server.url, { timeout: 20000 });
    await page.locator('#category-selection .collection-btn').first().waitFor();
    return { page, bankRequests, errors };
}

const MODE_BUTTONS = { facil: '.easy-btn', medio: '.medium-btn', dificil: '.hard-btn', hardcore: '.hardcore-btn', lite: '.fun-btn' };

export async function chooseMode(page, mode = 'facil', category = 'biblia') {
    await page.click(`.collection-btn[data-collection="${category}"]`);
    await page.click(MODE_BUTTONS[mode]);
}

export const timeButton = (page, seconds) => page.locator('.time-btn', { hasText: `${seconds} segundos` });

export async function startMatch(page, { mode = 'facil', seconds = 30 } = {}) {
    await chooseMode(page, mode);
    if (mode !== 'lite') await timeButton(page, seconds).click();
    await page.locator('#question-text').filter({ hasText: 'Pergunta' }).waitFor();
    if (mode === 'hardcore') await page.clock.runFor(300);
}

export const alternative = (page, text) => page.locator('#alternatives-container .alternative-btn', { hasText: text }).first();

export async function answer(page, right = true) {
    await alternative(page, right ? 'Certa' : 'Errada um').click();
}

export async function playRounds(page, results) {
    for (const right of results) {
        await answer(page, right);
        await page.click('#next-question-btn');
    }
}

export const text = async (page, selector) => (await page.locator(selector).textContent()).trim();
export const visible = (page, selector) => page.locator(selector).isVisible();
export const stored = (page, key) => page.evaluate((name) => JSON.parse(localStorage.getItem(name)), key);

export async function assertText(page, selector, expected) {
    await page.locator(selector).filter({ hasText: expected }).waitFor();
    assert.equal(await text(page, selector), expected);
}
