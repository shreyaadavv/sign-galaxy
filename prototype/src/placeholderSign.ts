import type { Point3D, SignTemplate, TemplateFrame } from './types';

/**
 * Generates an open-hand landmark pose in shoulder-normalised coordinates.
 * (0, 0) = shoulder midpoint; 1.0 unit = shoulder width.
 */
function buildOpenHand(centerX: number, centerY: number, tilt: number): Point3D[] {
  // Approximate 21 MediaPipe hand landmarks relative to wrist (index 0)
  const base: [number, number][] = [
    [0, 0], // 0: wrist
    [-0.08, -0.06], [-0.14, -0.14], [-0.19, -0.22], [-0.23, -0.28], // 1-4: thumb
    [-0.07, -0.20], [-0.08, -0.32], [-0.08, -0.41], [-0.08, -0.49], // 5-8: index
    [-0.01, -0.22], [-0.01, -0.35], [-0.01, -0.45], [-0.01, -0.53], // 9-12: middle
    [0.05, -0.20], [0.06, -0.32], [0.06, -0.41], [0.06, -0.48], // 13-16: ring
    [0.11, -0.16], [0.13, -0.26], [0.14, -0.33], [0.15, -0.40], // 17-20: pinky
  ];

  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);

  return base.map(([lx, ly]) => ({
    x: centerX + lx * cos - ly * sin,
    y: centerY + lx * sin + ly * cos,
    z: 0,
  }));
}

const frames: TemplateFrame[] = Array.from({ length: 30 }, (_, i) => {
  const progress = i / 29;
  const wave = Math.sin(progress * Math.PI * 2);
  return {
    t: i * 50, // 1500ms total
    hands: [buildOpenHand(0.45 + wave * 0.12, -0.15, wave * 0.25)],
  };
});

export const PLACEHOLDER_WAVE_SIGN: SignTemplate = {
  id: 'placeholder-wave-test',
  word: 'WAVE_TEST',
  isPlaceholder: true,
  disclaimer:
    'PLACEHOLDER TEST SIGN — NOT REAL ISL. Record your own 1-word template below to test with a real sign.',
  handsCount: 1,
  durationMs: 1500,
  frames,
};
