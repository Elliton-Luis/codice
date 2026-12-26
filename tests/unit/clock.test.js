import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClock } from '../../src/game/clock.js';

function makeClock(seconds) {
    const time = { milliseconds: 1_000_000 };
    const clock = createClock({ seconds, now: () => time.milliseconds });
    return { clock, advance: (amount) => { time.milliseconds += amount; } };
}

test('comp. 6: remaining arredonda para cima', () => {
    const { clock, advance } = makeClock(10);
    assert.equal(clock.remaining(), 10);
    advance(1);
    assert.equal(clock.remaining(), 10);
    advance(999);
    assert.equal(clock.remaining(), 9);
});

test('comp. 6: um salto de 20 s no relógio tira 20 s do jogador', () => {
    const { clock, advance } = makeClock(30);
    advance(20_000);
    assert.equal(clock.remaining(), 10);
});

test('comp. 6: remaining nunca fica abaixo de 0', () => {
    const { clock, advance } = makeClock(10);
    advance(60_000);
    assert.equal(clock.remaining(), 0);
});

test('comp. 7: pause congela o tempo com a fração e resume continua do mesmo ponto', () => {
    const { clock, advance } = makeClock(10);
    advance(2500);
    clock.pause();
    advance(100_000);
    assert.equal(clock.remaining(), 8);
    clock.resume();
    advance(499);
    assert.equal(clock.remaining(), 8);
    advance(1);
    assert.equal(clock.remaining(), 7);
});

test('comp. 7: pausar duas vezes não devolve nem tira tempo', () => {
    const { clock, advance } = makeClock(10);
    advance(2000);
    clock.pause();
    advance(3000);
    clock.pause();
    advance(3000);
    clock.resume();
    assert.equal(clock.remaining(), 8);
});

test('comp. 7: retomar sem pausa não muda o tempo', () => {
    const { clock, advance } = makeClock(10);
    advance(4000);
    clock.resume();
    assert.equal(clock.remaining(), 6);
    advance(1000);
    assert.equal(clock.remaining(), 5);
});

test('comp. 7: add soma com o relógio em andamento', () => {
    const { clock, advance } = makeClock(10);
    advance(4000);
    clock.add(3);
    assert.equal(clock.remaining(), 9);
});

test('comp. 7: add soma com o relógio pausado e o tempo continua parado', () => {
    const { clock, advance } = makeClock(10);
    clock.pause();
    clock.add(2);
    advance(5000);
    assert.equal(clock.remaining(), 12);
});
