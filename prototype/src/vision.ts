import {
  FilesetResolver,
  HandLandmarker,
  PoseLandmarker,
} from '@mediapipe/tasks-vision';
import type { Point3D, PoseShoulders } from './types';

const WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm';
const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

export interface VisionDetector {
  handLandmarker: HandLandmarker;
  poseLandmarker: PoseLandmarker;
}

export async function initVision(): Promise<VisionDetector> {
  const vision = await FilesetResolver.forVisionTasks(WASM_URL);

  const [handLandmarker, poseLandmarker] = await Promise.all([
    HandLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    }),
    PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    }),
  ]);

  return { handLandmarker, poseLandmarker };
}

export function extractShoulders(
  poseLandmarks: Point3D[] | undefined,
  prev: PoseShoulders
): PoseShoulders {
  if (!poseLandmarks || poseLandmarks.length < 13) {
    return prev;
  }
  const left = poseLandmarks[11];
  const right = poseLandmarks[12];
  if (!left || !right) return prev;

  const rawMid: Point3D = {
    x: (left.x + right.x) / 2,
    y: (left.y + right.y) / 2,
    z: (left.z + right.z) / 2,
  };
  const dx = left.x - right.x;
  const dy = left.y - right.y;
  const rawWidth = Math.max(Math.sqrt(dx * dx + dy * dy), 0.12);

  // Smooth shoulder anchor with exponential moving average so ghost hands stay steady
  const alpha = 0.25;
  return {
    leftShoulder: left,
    rightShoulder: right,
    midpoint: {
      x: prev.midpoint.x * (1 - alpha) + rawMid.x * alpha,
      y: prev.midpoint.y * (1 - alpha) + rawMid.y * alpha,
      z: prev.midpoint.z * (1 - alpha) + rawMid.z * alpha,
    },
    width: prev.width * (1 - alpha) + rawWidth * alpha,
  };
}

/**
 * Convert raw MediaPipe hand landmarks into shoulder-normalised coordinates.
 */
export function normaliseHandsToShoulders(
  hands: Point3D[][],
  shoulders: PoseShoulders
): Point3D[][] {
  const { midpoint, width } = shoulders;
  return hands.map((hand) =>
    hand.map((p) => ({
      x: (p.x - midpoint.x) / width,
      y: (p.y - midpoint.y) / width,
      z: (p.z - midpoint.z) / width,
    }))
  );
}
