import { describe, expect, it } from 'vitest';
import { evaluateAttempt, recogniseBestSign } from './dtwMatcher';
import type { Point3D, SignRecord, TemplateFrame } from './types';

function makeHand(offsetX: number, scale = 1): Point3D[] {
  return Array.from({ length: 21 }, (_, i) => ({
    x: offsetX + (i % 5) * 0.02 * scale,
    y: Math.floor(i / 5) * 0.03 * scale,
    z: 0,
  }));
}

const sampleFrames: TemplateFrame[] = Array.from({ length: 12 }, (_, i) => ({
  t: i * 80,
  hands: [makeHand(0.3 + i * 0.01)],
}));

describe('Client DTW & sign classifier', () => {
  it('passes exact template and rejects missing hands', () => {
    expect(evaluateAttempt(sampleFrames, sampleFrames).passed).toBe(true);
    expect(evaluateAttempt([], sampleFrames).passed).toBe(false);
  });

  it('recogniseBestSign returns null when no sign matches', () => {
    const signs: SignRecord[] = [
      {
        slug: 'hello',
        word: 'HELLO',
        meaning: 'Greeting',
        category: 'greetings',
        handsCount: 1,
        durationMs: 1200,
        isPlaceholder: true,
        videoUrl: null,
        template: sampleFrames,
      },
    ];
    const far: TemplateFrame[] = Array.from({ length: 10 }, (_, i) => ({
      t: i * 80,
      hands: [makeHand(-2.5)],
    }));
    expect(recogniseBestSign(far, signs)).toBeNull();
    expect(recogniseBestSign(sampleFrames, signs)?.sign.word).toBe('HELLO');
  });
});
