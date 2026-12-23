import './style.css';
import { evaluateAttempt } from './dtw';
import { drawGhostHands, drawLiveHands, drawShoulderGuide } from './ghostHands';
import { PLACEHOLDER_WAVE_SIGN } from './placeholderSign';
import type { PoseShoulders, SignTemplate, TemplateFrame } from './types';
import {
  extractShoulders,
  initVision,
  normaliseHandsToShoulders,
  type VisionDetector,
} from './vision';

const STORAGE_KEY = 'sign_galaxy_phase0_custom_template';

const permissionCard = document.getElementById('permission-card')!;
const cameraStage = document.getElementById('camera-stage')!;
const btnEnableCam = document.getElementById('btn-enable-cam') as HTMLButtonElement;
const camError = document.getElementById('cam-error')!;
const video = document.getElementById('webcam') as HTMLVideoElement;
const canvas = document.getElementById('overlay') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

const poseStatus = document.getElementById('pose-status')!;
const handStatus = document.getElementById('hand-status')!;
const placeholderBanner = document.getElementById('placeholder-banner')!;
const activeWordEl = document.getElementById('active-word')!;
const countdownEl = document.getElementById('countdown-overlay')!;
const resultBanner = document.getElementById('result-banner')!;

const btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
const btnSlow = document.getElementById('btn-slow') as HTMLButtonElement;
const btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
const btnYourTurn = document.getElementById('btn-your-turn') as HTMLButtonElement;
const customWordInput = document.getElementById('custom-word-input') as HTMLInputElement;
const btnRecordTemplate = document.getElementById('btn-record-template') as HTMLButtonElement;
const btnResetPlaceholder = document.getElementById('btn-reset-placeholder') as HTMLButtonElement;

let detector: VisionDetector | null = null;
let activeTemplate: SignTemplate = loadSavedTemplate() ?? PLACEHOLDER_WAVE_SIGN;
let slowMotion = false;
let showGuide = true;
let ghostStartTime = performance.now();

type Mode = 'idle' | 'countdown' | 'attempt' | 'recording_template';
let mode: Mode = 'idle';
let capturedFrames: TemplateFrame[] = [];
let captureStartTime = 0;

let shoulders: PoseShoulders = {
  leftShoulder: null,
  rightShoulder: null,
  midpoint: { x: 0.5, y: 0.55, z: 0 },
  width: 0.35,
};

function loadSavedTemplate(): SignTemplate | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SignTemplate) : null;
  } catch {
    return null;
  }
}

function updateActiveTemplateUI(): void {
  activeWordEl.textContent = activeTemplate.word;
  if (activeTemplate.isPlaceholder) {
    placeholderBanner.textContent = activeTemplate.disclaimer;
    placeholderBanner.classList.remove('hidden');
  } else {
    placeholderBanner.textContent = `Custom recorded template active: "${activeTemplate.word}" (on-device only)`;
    placeholderBanner.classList.remove('hidden');
  }
  ghostStartTime = performance.now();
}

updateActiveTemplateUI();

btnEnableCam.addEventListener('click', async () => {
  btnEnableCam.disabled = true;
  btnEnableCam.textContent = 'Loading MediaPipe Pose & Hands...';
  camError.classList.add('hidden');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();

    detector = await initVision();

    permissionCard.classList.add('hidden');
    cameraStage.classList.remove('hidden');
    ghostStartTime = performance.now();
    requestAnimationFrame(loop);
  } catch (err) {
    btnEnableCam.disabled = false;
    btnEnableCam.textContent = 'Allow Camera & Start';
    camError.textContent = `Could not start camera or MediaPipe: ${(err as Error).message}`;
    camError.classList.remove('hidden');
  }
});

btnReplay.addEventListener('click', () => {
  ghostStartTime = performance.now();
});

btnSlow.addEventListener('click', () => {
  slowMotion = !slowMotion;
  btnSlow.textContent = `Slow Motion: ${slowMotion ? 'ON (0.5x)' : 'OFF'}`;
  btnSlow.classList.toggle('btn-active', slowMotion);
  ghostStartTime = performance.now();
});

btnGuide.addEventListener('click', () => {
  showGuide = !showGuide;
  btnGuide.textContent = `Guide: ${showGuide ? 'ON' : 'OFF'}`;
  btnGuide.classList.toggle('btn-active', showGuide);
});

async function runCountdown(seconds = 3): Promise<void> {
  mode = 'countdown';
  countdownEl.classList.remove('hidden');
  for (let s = seconds; s >= 1; s--) {
    countdownEl.textContent = String(s);
    await new Promise((r) => setTimeout(r, 750));
  }
  countdownEl.classList.add('hidden');
}

btnYourTurn.addEventListener('click', async () => {
  if (mode !== 'idle') return;
  resultBanner.classList.add('hidden');
  btnYourTurn.disabled = true;

  await runCountdown(3);

  capturedFrames = [];
  captureStartTime = performance.now();
  ghostStartTime = performance.now();
  mode = 'attempt';

  const duration = Math.max(activeTemplate.durationMs + 400, 1800);
  setTimeout(() => {
    if (mode !== 'attempt') return;
    mode = 'idle';
    btnYourTurn.disabled = false;

    const result = evaluateAttempt(capturedFrames, activeTemplate.frames);
    resultBanner.textContent = `${result.passed ? 'PASS' : 'TRY AGAIN'} — Score: ${result.score}% (DTW: ${result.distance}) — ${result.feedback}`;
    resultBanner.className = `result-banner ${result.passed ? 'pass' : 'fail'}`;
  }, duration);
});

btnRecordTemplate.addEventListener('click', async () => {
  if (mode !== 'idle') return;
  const word = (customWordInput.value || 'CUSTOM_SIGN').trim().toUpperCase();
  resultBanner.classList.add('hidden');
  btnRecordTemplate.disabled = true;

  await runCountdown(3);

  capturedFrames = [];
  captureStartTime = performance.now();
  mode = 'recording_template';

  setTimeout(() => {
    mode = 'idle';
    btnRecordTemplate.disabled = false;

    const validFrames = capturedFrames.filter((f) => f.hands.length > 0);
    if (validFrames.length < 6) {
      resultBanner.textContent =
        'Not enough hand frames captured. Keep your hand visible and try recording again.';
      resultBanner.className = 'result-banner fail';
      return;
    }

    const custom: SignTemplate = {
      id: `custom-${Date.now()}`,
      word,
      isPlaceholder: false,
      disclaimer: 'User-recorded local template.',
      handsCount: 1,
      durationMs: 1600,
      frames: validFrames,
    };
    activeTemplate = custom;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
    updateActiveTemplateUI();

    resultBanner.textContent = `Saved "${word}" (${validFrames.length} frames). Now click "Your Turn" to test it!`;
    resultBanner.className = 'result-banner pass';
  }, 1600);
});

btnResetPlaceholder.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  activeTemplate = PLACEHOLDER_WAVE_SIGN;
  updateActiveTemplateUI();
  resultBanner.classList.add('hidden');
});

function getGhostFrameAt(now: number): TemplateFrame | null {
  const frames = activeTemplate.frames;
  if (frames.length === 0) return null;
  const speed = slowMotion ? 0.5 : 1;
  const elapsed = (now - ghostStartTime) * speed;
  const loopMs = activeTemplate.durationMs || 1500;
  const t = elapsed % loopMs;
  const idx = Math.min(
    frames.length - 1,
    Math.floor((t / loopMs) * frames.length)
  );
  return frames[idx];
}

function loop(now: number): void {
  if (!detector || video.readyState < 2) {
    requestAnimationFrame(loop);
    return;
  }

  if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
  }

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const handRes = detector.handLandmarker.detectForVideo(video, now);
  const poseRes = detector.poseLandmarker.detectForVideo(video, now);

  shoulders = extractShoulders(poseRes.landmarks?.[0], shoulders);
  const hasPose = Boolean(shoulders.leftShoulder && shoulders.rightShoulder);
  poseStatus.textContent = hasPose ? 'Pose: shoulders locked' : 'Pose: step back slightly';
  poseStatus.classList.toggle('ok', hasPose);

  const liveHands = handRes.landmarks ?? [];
  handStatus.textContent = `Hands: ${liveHands.length}`;
  handStatus.classList.toggle('ok', liveHands.length > 0);

  if (hasPose) {
    drawShoulderGuide(ctx, shoulders, w, h);
  }

  if (showGuide && mode !== 'recording_template') {
    const ghostFrame = getGhostFrameAt(now);
    if (ghostFrame) {
      drawGhostHands(ctx, ghostFrame, shoulders, w, h, mode === 'attempt');
    }
  }

  if (liveHands.length > 0) {
    drawLiveHands(ctx, liveHands, w, h);
  }

  if (mode === 'attempt' || mode === 'recording_template') {
    capturedFrames.push({
      t: now - captureStartTime,
      hands: normaliseHandsToShoulders(liveHands, shoulders),
    });
  }

  requestAnimationFrame(loop);
}
