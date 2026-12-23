import type { AttemptResult, Point3D, SignRecord, TemplateFrame } from './types';

function dist3D(a: Point3D, b: Point3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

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

export function handDistance(a: Point3D[], b: Point3D[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return Infinity;
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += dist3D(a[i], b[i]);
  }
  return sum / len;
}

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
      let bestVal = dp[i - 1][j];
      let bestStep = steps[i - 1][j];
      if (dp[i][j - 1] < bestVal) {
        bestVal = dp[i][j - 1];
        bestStep = steps[i][j - 1];
      }
      if (dp[i - 1][j - 1] < bestVal) {
        bestVal = dp[i - 1][j - 1];
        bestStep = steps[i - 1][j - 1];
      }
      dp[i][j] = cost + bestVal;
      steps[i][j] = bestStep + 1;
    }
  }

  return dp[n][m] / Math.max(steps[n][m], 1);
}

export function evaluateAttempt(
  userFrames: TemplateFrame[],
  templateFrames: TemplateFrame[],
  passThreshold = 0.58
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
      feedback: 'Keep your hand clearly inside the camera frame.',
    };
  }
  if (tmplPrimary.length === 0) {
    return {
      passed: false,
      score: 0,
      distance: Infinity,
      feedback: 'Sign template is empty.',
    };
  }

  const shapeDist = computeDTW(
    userPrimary.map(normaliseHandShape),
    tmplPrimary.map(normaliseHandShape)
  );
  const posDist = computeDTW(
    userPrimary.map((h) => [h[0]]),
    tmplPrimary.map((h) => [h[0]])
  );

  const combined = shapeDist * 0.6 + posDist * 0.4;
  const score = Math.max(0, Math.min(100, Math.round((1 - combined / 1.2) * 100)));
  const passed = combined <= passThreshold;

  let feedback = 'Great match!';
  if (!passed) {
    if (shapeDist > passThreshold * 1.1 && posDist <= passThreshold) {
      feedback = 'Hand position is good — check your finger/thumb shape.';
    } else if (posDist > passThreshold * 1.1 && shapeDist <= passThreshold) {
      feedback = 'Hand shape is close — adjust hand position relative to your shoulders.';
    } else {
      feedback = 'Try matching the ghost hand movement and hand shape a bit closer.';
    }
  }

  return { passed, score, distance: Number(combined.toFixed(3)), feedback };
}

/**
 * Classifies a single paused sign segment against supported signs.
 * Returns null if no sign passes the confidence threshold (never guesses).
 */
export function recogniseBestSign(
  userFrames: TemplateFrame[],
  signs: SignRecord[],
  threshold = 0.56
): { sign: SignRecord; score: number } | null {
  let best: { sign: SignRecord; score: number; distance: number } | null = null;
  for (const sign of signs) {
    if (!sign.template || sign.template.length === 0) continue;
    const res = evaluateAttempt(userFrames, sign.template, threshold);
    if (res.passed && (!best || res.distance < best.distance)) {
      best = { sign, score: res.score, distance: res.distance };
    }
  }
  return best ? { sign: best.sign, score: best.score } : null;
}
