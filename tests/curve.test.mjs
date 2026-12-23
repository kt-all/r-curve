import { test } from 'node:test';
import assert from 'node:assert/strict';
import { axisTicks, parse, review, csv } from '../docs/curve.mjs';

test('accepts a pasted column, signed R values and common separators', () => {
  assert.deepEqual(parse(' .5R, −1\n+2r; 0\t -0.75'), [0.5, -1, 2, 0, -0.75]);
});

test('counts flat trades in the denominator', () => {
  const stats = review('-1, +2, 0, +1.5');
  assert.equal(stats.total, 2.5);
  assert.equal(stats.average, 0.625);
  assert.equal(stats.winRate, 0.5);
  assert.deepEqual([stats.wins, stats.losses, stats.flat], [2, 1, 1]);
});

test('measures drawdown from zero, then from each new peak', () => {
  const stats = review('-1 -1 4 -0.5 -2 5');
  assert.deepEqual(stats.points.map(p => p.drawdown), [0, -1, -2, 0, -0.5, -2.5, 0]);
  assert.equal(stats.maxDrawdown, -2.5);
});

test('handles a single trade, a flat line and decimal cancellation', () => {
  assert.equal(review('-1').maxDrawdown, -1);
  assert.equal(review('0 0 0').winRate, 0);
  assert.equal(review('0.1 0.2 -0.3').total, 0);
  assert.equal(review('1 2').maxDrawdown, 0);
});

test('rejects invalid entries without silently dropping trades', () => {
  for (const input of ['', 'R', 'Infinity', '1e10', '0x10', '1.99999', '10001', '1,wrong,2', '1 '.repeat(5001)]) {
    assert.throws(() => parse(input));
  }
  assert.throws(() => parse('1 2 ?'), /trade 3/);
});

test('exports numbers only and omits the initial baseline', () => {
  assert.equal(csv(review('+1.2R, -1').points),
    'Trade,Result (R),Cumulative (R),Drawdown (R)\n1,1.2,1.2,0\n2,-1,0.2,-1\n');
});

test('keeps chart ticks distinct at four decimal places', () => {
  for (const [low, high, expected] of [
    [0, 0, [0]],
    [0, 0.0001, [0.0001, 0]],
    [-0.0001, 0, [0, -0.0001]],
    [-0.0001, 0.0001, [0.0001, 0, -0.0001]],
    [-0.0003, 0, [0, -0.0001, -0.0002, -0.0003]],
    [-1, 1, [1, 0.5, 0, -0.5, -1]],
  ]) {
    const ticks = axisTicks(low, high);
    assert.deepEqual(ticks.map(n => Number(n.toFixed(4))), expected);
  }
});
