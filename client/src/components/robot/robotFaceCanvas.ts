import type { MoodName } from './expressions';

export interface FaceDrawParams {
  mood: MoodName;
  time: number;
  blink: number; // 0 = open, 1 = closed
  lookX: number; // -1 to 1
  lookY: number; // -1 to 1
  mouthOpen?: number; // 0 to 1
}

const GLOW = '#FFDD76';
const SPARKLE = '#F8F8FA';
const SCREEN_BG = '#0A0D20';
const TEAR = '#4FD1B5';
const HEART = '#FF7A66';

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 5
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.45);
  ctx.bezierCurveTo(cx - size * 1.1, cy - size * 0.15, cx - size * 0.55, cy - size * 0.95, cx, cy - size * 0.35);
  ctx.bezierCurveTo(cx + size * 0.55, cy - size * 0.95, cx + size * 1.1, cy - size * 0.15, cx, cy + size * 0.45);
  ctx.closePath();
  ctx.fill();
}

function drawGlossyEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lookX: number,
  lookY: number,
  bigSparkle = false
) {
  // Main glowing eye
  ctx.fillStyle = GLOW;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark pupil tracking cursor
  const px = cx + lookX * (rx * 0.25);
  const py = cy + lookY * (ry * 0.22);
  ctx.fillStyle = '#141838';
  ctx.beginPath();
  ctx.ellipse(px, py, rx * 0.46, ry * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3 white glossy sparkle highlights
  ctx.fillStyle = SPARKLE;
  ctx.beginPath();
  ctx.arc(px - rx * 0.22, py - ry * 0.24, bigSparkle ? 6 : 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(px + rx * 0.2, py + ry * 0.16, bigSparkle ? 3.2 : 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(px + rx * 0.08, py - ry * 0.34, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawBrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  tiltRad: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad);
  ctx.strokeStyle = GLOW;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(w / 2, 0);
  ctx.stroke();
  ctx.restore();
}

function drawEyeForMood(
  ctx: CanvasRenderingContext2D,
  side: 'L' | 'R',
  cx: number,
  cy: number,
  params: FaceDrawParams
) {
  const { mood, time, blink, lookX, lookY } = params;
  const isClosed = blink > 0.75;

  if (isClosed || mood === 'noting' || mood === 'sleepy' || (mood === 'wink' && side === 'R')) {
    ctx.strokeStyle = GLOW;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'noting' || mood === 'wink') {
      // Happy upward arc
      ctx.arc(cx, cy + 6, 20, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      // Gentle closed lid
      ctx.arc(cx, cy - 6, 20, Math.PI * 0.15, Math.PI * 0.85);
    }
    ctx.stroke();
    return;
  }

  switch (mood) {
    case 'excited':
      drawGlossyEye(ctx, cx, cy, 24, 28, lookX, lookY, true);
      ctx.fillStyle = SPARKLE;
      drawStar(ctx, cx + 10, cy - 12, 7, 3, 4);
      break;
    case 'superstar':
      ctx.fillStyle = GLOW;
      drawStar(ctx, cx, cy, 26, 11, 5);
      ctx.fillStyle = SPARKLE;
      ctx.beginPath();
      ctx.arc(cx - 6, cy - 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'scanning':
      ctx.strokeStyle = TEAR;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = GLOW;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 10 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'cheer':
      ctx.strokeStyle = GLOW;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy + 10, 22, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      break;
    case 'oops':
      ctx.strokeStyle = GLOW;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.5; a += 0.25) {
        const r = a * 1.5;
        const x = cx + Math.cos(a + time * 6) * r;
        const y = cy + Math.sin(a + time * 6) * r;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    case 'sad':
      drawGlossyEye(ctx, cx, cy + 4, 21, 22, lookX, lookY - 0.3);
      ctx.fillStyle = TEAR;
      ctx.beginPath();
      ctx.arc(cx + (side === 'L' ? -12 : 12), cy + 24, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'confused':
      drawGlossyEye(
        ctx,
        cx,
        cy,
        side === 'L' ? 24 : 16,
        side === 'L' ? 26 : 16,
        lookX,
        lookY
      );
      break;
    case 'surprised':
      drawGlossyEye(ctx, cx, cy, 25, 29, 0, 0, true);
      break;
    case 'cheeky':
      drawGlossyEye(ctx, cx, cy, 22, 22, lookX, lookY);
      // Half-closed top eyelid
      ctx.fillStyle = SCREEN_BG;
      ctx.fillRect(cx - 26, cy - 26, 52, 20);
      ctx.strokeStyle = GLOW;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy - 6);
      ctx.lineTo(cx + 22, cy - 6);
      ctx.stroke();
      break;
    case 'love':
      ctx.fillStyle = HEART;
      drawHeart(ctx, cx, cy + 4, 24);
      ctx.fillStyle = SPARKLE;
      ctx.beginPath();
      ctx.arc(cx - 8, cy - 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'thinking':
      drawGlossyEye(ctx, cx, cy, 21, 23, 0.35, -0.75);
      break;
    default:
      drawGlossyEye(ctx, cx, cy, 22, 25, lookX, lookY, mood === 'hello');
      break;
  }
}

export function drawRobotFace(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: FaceDrawParams
): void {
  ctx.fillStyle = SCREEN_BG;
  ctx.fillRect(0, 0, w, h);

  const eyeL = { x: w * 0.33, y: h * 0.44 };
  const eyeR = { x: w * 0.67, y: h * 0.44 };

  // Eyebrows
  if (params.mood === 'curious') {
    drawBrow(ctx, eyeL.x, eyeL.y - 38, 36, -0.2);
    drawBrow(ctx, eyeR.x, eyeR.y - 30, 36, 0.05);
  } else if (params.mood === 'sad' || params.mood === 'encourage') {
    drawBrow(ctx, eyeL.x, eyeL.y - 34, 34, -0.22);
    drawBrow(ctx, eyeR.x, eyeR.y - 34, 34, 0.22);
  } else if (params.mood === 'cheeky') {
    drawBrow(ctx, eyeL.x, eyeL.y - 34, 34, 0.14);
    drawBrow(ctx, eyeR.x, eyeR.y - 34, 34, -0.14);
  }

  drawEyeForMood(ctx, 'L', eyeL.x, eyeL.y, params);
  drawEyeForMood(ctx, 'R', eyeR.x, eyeR.y, params);

  // Mouth
  const mx = w * 0.5;
  const my = h * 0.74;
  ctx.strokeStyle = GLOW;
  ctx.fillStyle = GLOW;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';

  const openAmt = params.mouthOpen ?? 0;
  if (openAmt > 0.15) {
    ctx.beginPath();
    ctx.ellipse(mx, my, 20, 8 + openAmt * 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (params.mood === 'hello' || params.mood === 'cheer' || params.mood === 'excited') {
    ctx.beginPath();
    ctx.arc(mx, my - 4, 24, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.closePath();
    ctx.fill();
  } else if (params.mood === 'surprised') {
    ctx.beginPath();
    ctx.ellipse(mx, my + 2, 13, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (params.mood === 'sad') {
    ctx.beginPath();
    ctx.arc(mx, my + 16, 20, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (params.mood === 'thinking' || params.mood === 'scanning' || params.mood === 'sleepy') {
    ctx.beginPath();
    ctx.moveTo(mx - 12, my);
    ctx.lineTo(mx + 12, my);
    ctx.stroke();
  } else if (params.mood === 'confused' || params.mood === 'oops') {
    ctx.beginPath();
    ctx.moveTo(mx - 18, my);
    ctx.quadraticCurveTo(mx - 8, my - 8, mx, my);
    ctx.quadraticCurveTo(mx + 8, my + 8, mx + 18, my);
    ctx.stroke();
  } else {
    // Warm friendly smile
    ctx.beginPath();
    ctx.arc(mx, my - 6, 22, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Extra floating glyphs on face screen
  if (params.mood === 'confused') {
    ctx.fillStyle = TEAR;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('?', w * 0.84, h * 0.28);
  } else if (params.mood === 'sleepy') {
    ctx.fillStyle = '#EABCA6';
    ctx.font = 'bold 28px system-ui, sans-serif';
    const drift = Math.sin(params.time * 2) * 5;
    ctx.fillText('z', w * 0.83, h * 0.3 + drift);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('z', w * 0.89, h * 0.2 + drift);
  }
}
