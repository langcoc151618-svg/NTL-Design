import test from 'node:test';
import assert from 'node:assert/strict';
import { LiquidFluidField } from './liquidFluidField.ts';

test('LiquidFluidField starts settled at rest with neutral encoded RGBA', () => {
  const field = new LiquidFluidField({ cols: 64, rows: 24 });
  assert.equal(field.isSettled(), true);
  assert.equal(field.peakEnergy, 0);

  // Neutral velocity encodes to ~128 in R and G, 0 in B (curl) and A (energy)
  const centerIdx = (12 * 64 + 32) * 4;
  assert.ok(Math.abs(field.rgba[centerIdx] - 128) <= 1);
  assert.ok(Math.abs(field.rgba[centerIdx + 1] - 128) <= 1);
  assert.equal(field.rgba[centerIdx + 2], 0);
  assert.equal(field.rgba[centerIdx + 3], 0);
});

test('LiquidFluidField splat injects directional velocity, curl, and energy that decay smoothly to rest', () => {
  const field = new LiquidFluidField({ cols: 64, rows: 24 });
  field.splat(0.5, 0.5, 0.06, -0.02, 0.1, 4.0, 0.8);
  field.step(1 / 60);

  assert.equal(field.isSettled(), false);
  assert.ok(field.peakEnergy > 0.15, `expected peakEnergy > 0.15, got ${field.peakEnergy}`);

  const center = 12 * 64 + 32;
  assert.ok(field.vx[center] > 0.05, `expected positive vx at splat center, got ${field.vx[center]}`);
  assert.ok(field.energy[center] > 0.1, `expected positive energy at splat center, got ${field.energy[center]}`);

  const initialPeak = field.peakEnergy;
  for (let i = 0; i < 40; i++) {
    field.step(1 / 60);
  }
  assert.ok(field.peakEnergy < initialPeak, 'fluid energy should decay over time');

  for (let i = 0; i < 180; i++) {
    field.step(1 / 60);
  }
  assert.equal(field.isSettled(), true, `expected settled field after decay, got ${field.peakEnergy}`);
});

test('LiquidFluidField burst creates swirl energy and reset clears immediately', () => {
  const field = new LiquidFluidField({ cols: 48, rows: 20 });
  field.burst(0.45, 0.5, 0.12, 3.8, 1.2);
  field.step(1 / 60);

  assert.ok(field.peakEnergy > 0.25);
  field.reset();
  assert.equal(field.peakEnergy, 0);
  assert.equal(field.isSettled(), true);
});
