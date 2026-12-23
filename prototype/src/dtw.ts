import type { AttemptResult, Point3D, TemplateFrame } from './types';

function dist3D(a: Point3D, b: Point3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Normalise a 21-point hand around its wrist (index 0) and scale by palm size
 * (wrist to middle-finger MCP, index 9) so hand shape comparison is invariant
 * to user distance and hand size.
 */
export function normaliseHandShape(hand: Point3D[]): Point3D[] {
  if (hand.length < 21) return hand;
  const wrist = hand[0];
  const palmScale = Math.max(dist3D(wrist, hand[9]), 0.02);
  return hand.map((p) => ({
    x: (p.x - wrist.x) / palmScale,
    y: (p.y - wrist.y) / palmScale,
    z: (p.z - wrist.z) / palmScale,
  }));
}

/**
 * Mean Euclidean distance between two 21-landmark hands.
 */
export function handDistance(a: Point3D[], b: Point3D[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return Infinity;
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += dist3D(a[i], b[i]);
  }
  return sum / len;
}

/**
 * Dynamic Time Warping distance between two sequences of 21-point hands.
 * Returns normalised cost (total cost / warping path length).
 */
export function computeDTW(seqA: Point3D[][], seqB: Point3D[][]): number {
  const n = seqA.length;
  const m = seqB.length;
  if (n === 0 || m === 0) return Infinity;

  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    Array(m + 1).fill(Infinity)
  );
  const steps: number[][] = Array.from({ length: n + 1 }, () =>
    Array(m + 1).fill(0)
  );
  dp[0][0] = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = handDistance(seqA[i - 1], seqB[j - 1]);
      const prevChoices = [
        { val: dp[i - 1][j], s: steps[i - 1][j] },
        { val: dp[i][j - 1], s: steps[i][j - 1] },
        { val: dp[i - 1][j - 1], s: steps[i - 1][j - 1] },
      ];
      let best = prevChoices[0];
      if (prevChoices[1].val < best.val) best = prevChoices[1];
      if (prevChoices[2].val < best.val) best = prevChoices[2];

      dp[i][j] = cost + best.val;
      steps[i][j] = best.s + 1;
    }
  }

  return dp[n][m] / Math.max(steps[n][m], 1);
}

/**
 * Evaluate a user's recorded frames against a sign template.
 * Uses both hand shape DTW and wrist position relative to shoulders.
 */
export function evaluateAttempt(
  userFrames: TemplateFrame[],
  templateFrames: TemplateFrame[],
  passThreshold = 0.55
): AttemptResult {
  const userPrimary = userFrames
    .filter((f) => f.hands.length > 0)
    .map((f) => f.hands[0]);
  const tmplPrimary = templateFrames
    .filter((f) => f.hands.length > 0)
    .map((f) => f.hands[0]);

  if (userPrimary.length < 5) {
    return {
      passed: false,
      score: 0,
      distance: Infinity,
      feedback: 'Hand was not clearly visible in frame. Keep your hand in front of the camera.',
    };
  }

  if (tmplPrimary.length === 0) {
    return {
      passed: false,
      score: 0,
      distance: Infinity,
      feedback: 'Template has no hand frames.',
    };
  }

  // 1. Hand shape DTW (wrist-normalised)
  const userShapes = userPrimary.map(normaliseHandShape);
  const tmplShapes = tmplPrimary.map(normaliseHandShape);
  const shapeDist = computeDTW(userShapes, tmplShapes);

  // 2. Wrist trajectory DTW (already shoulder-normalised in TemplateFrame)
  const userWrists = userPrimary.map((h) => [h[0]]);
  const tmplWrists = tmplPrimary.map((h) => [h[0]]);
  const posDist = computeDTW(userWrists, tmplWrists);

  const combinedDistance = shapeDist * 0.6 + posDist * 0.4;
  const score = Math.max(0, Math.min(100, Math.round((1 - combinedDistance / 1.2) * 100)));
  const passed = combinedDistance <= passThreshold;

  let feedback = 'Great match!';
  if (!passed) {
    if (shapeDist > passThreshold * 1.1 && posDist <= passThreshold) {
      feedback = 'Position looks good, but check your hand shape (fingers/thumb).';
    } else if (posDist > passThreshold * 1.1 && shapeDist <= passThreshold) {
      feedback = 'Hand shape is close — check where your hand is relative to your shoulders.';
    } else {
      feedback = 'Try matching the ghost hand pace and shape a little closer.';
    }
  }

  return {
    passed,
    score,
    distance: Number(combinedDistance.toFixed(3)),
    feedback,
  };
}
