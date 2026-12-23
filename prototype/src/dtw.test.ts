import { describe, expect, it } from 'vitest';
import { computeDTW, evaluateAttempt, normaliseHandShape } from './dtw';
import { PLACEHOLDER_WAVE_SIGN } from './placeholderSign';
import type { Point3D, TemplateFrame } from './types';

function makeHand(offsetX = 0, scale = 1): Point3D[] {
  return Array.from({ length: 21 }, (_, i) => ({
    x: offsetX + (i % 5) * 0.02 * scale,
    y: Math.floor(i / 5) * 0.03 * scale,
    z: 0,
  }));
}

describe('Phase 0 DTW & normalisation', () => {
  it('normaliseHandShape is invariant to translation and scale', () => {
    const a = normaliseHandShape(makeHand(0, 1));
    const b = normaliseHandShape(makeHand(0.4, 2.5));
    expect(computeDTW([a], [b])).toBeCloseTo(0, 5);
  });

  it('evaluateAttempt passes when repeating the placeholder sign', () => {
    const result = evaluateAttempt(
      PLACEHOLDER_WAVE_SIGN.frames,
      PLACEHOLDER_WAVE_SIGN.frames
    );
    expect(result.passed).toBe(true);
    expect(result.score).toBe(100);
  });

  it('evaluateAttempt fails when hand is missing or completely different', () => {
    const emptyResult = evaluateAttempt([], PLACEHOLDER_WAVE_SIGN.frames);
    expect(emptyResult.passed).toBe(false);

    const farFrames: TemplateFrame[] = Array.from({ length: 12 }, (_, idx) => ({
      t: idx * 80,
      hands: [makeHand(-1.5, 1)],
    }));
    const diffResult = evaluateAttempt(farFrames, PLACEHOLDER_WAVE_SIGN.frames);
    expect(diffResult.passed).toBe(false);
  });
});
