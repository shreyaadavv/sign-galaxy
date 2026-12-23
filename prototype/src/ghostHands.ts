import type { Point3D, PoseShoulders, TemplateFrame } from './types';

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // index
  [0, 9], [9, 10], [10, 11], [11, 12],  // middle
  [0, 13], [13, 14], [14, 15], [15, 16],// ring
  [0, 17], [17, 18], [18, 19], [19, 20],// pinky
  [5, 9], [9, 13], [13, 17],            // palm
];

/**
 * Draw shoulder anchor points from MediaPipe Pose so the user can see
 * how ghost hands align to their shoulders.
 */
export function drawShoulderGuide(
  ctx: CanvasRenderingContext2D,
  shoulders: PoseShoulders,
  w: number,
  h: number
): void {
  const { leftShoulder, rightShoulder, midpoint } = shoulders;
  if (!leftShoulder || !rightShoulder) return;

  ctx.save();
  ctx.strokeStyle = 'rgba(234, 188, 166, 0.55)'; // copper
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(leftShoulder.x * w, leftShoulder.y * h);
  ctx.lineTo(rightShoulder.x * w, rightShoulder.y * h);
  ctx.stroke();

  ctx.fillStyle = '#EABCA6';
  for (const pt of [leftShoulder, rightShoulder, midpoint]) {
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draw live tracked user hands in aurora teal (#4FD1B5).
 */
export function drawLiveHands(
  ctx: CanvasRenderingContext2D,
  hands: Point3D[][],
  w: number,
  h: number
): void {
  ctx.save();
  ctx.strokeStyle = '#4FD1B5';
  ctx.fillStyle = '#F8F8FA';
  ctx.lineWidth = 2.5;

  for (const hand of hands) {
    for (const [a, b] of HAND_CONNECTIONS) {
      const p1 = hand[a];
      const p2 = hand[b];
      if (!p1 || !p2) continue;
      ctx.beginPath();
      ctx.moveTo(p1.x * w, p1.y * h);
      ctx.lineTo(p2.x * w, p2.y * h);
      ctx.stroke();
    }
    for (const pt of hand) {
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draw shoulder-aligned Ghost Hands from a TemplateFrame onto the canvas.
 */
export function drawGhostHands(
  ctx: CanvasRenderingContext2D,
  frame: TemplateFrame,
  shoulders: PoseShoulders,
  w: number,
  h: number,
  faint = false
): void {
  const alpha = faint ? 0.28 : 0.88;
  const { midpoint, width } = shoulders;

  ctx.save();
  ctx.strokeStyle = `rgba(255, 221, 118, ${alpha})`; // visor yellow
  ctx.fillStyle = `rgba(255, 221, 118, ${alpha})`;
  ctx.lineWidth = faint ? 4 : 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const normHand of frame.hands) {
    const mapped = normHand.map((p) => ({
      x: (midpoint.x + p.x * width) * w,
      y: (midpoint.y + p.y * width) * h,
    }));

    for (const [a, b] of HAND_CONNECTIONS) {
      const p1 = mapped[a];
      const p2 = mapped[b];
      if (!p1 || !p2) continue;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    for (let i = 0; i < mapped.length; i++) {
      const pt = mapped[i];
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, i === 0 ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
