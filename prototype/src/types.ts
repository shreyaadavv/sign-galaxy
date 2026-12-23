export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface TemplateFrame {
  /** Time offset in milliseconds from start of sign */
  t: number;
  /** Each hand has 21 landmarks normalised relative to shoulder midpoint & shoulder width */
  hands: Point3D[][];
}

export interface SignTemplate {
  id: string;
  word: string;
  isPlaceholder: boolean;
  disclaimer: string;
  handsCount: 1 | 2;
  durationMs: number;
  frames: TemplateFrame[];
}

export interface PoseShoulders {
  leftShoulder: Point3D | null;
  rightShoulder: Point3D | null;
  midpoint: Point3D;
  width: number;
}

export interface AttemptResult {
  passed: boolean;
  score: number; // 0 to 100
  distance: number;
  feedback: string;
}
