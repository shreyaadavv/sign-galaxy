export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface TemplateFrame {
  t: number;
  hands: Point3D[][];
}

export interface SignRecord {
  slug: string;
  word: string;
  meaning: string;
  category: string;
  handsCount: 1 | 2;
  durationMs: number;
  isPlaceholder: boolean;
  videoUrl: string | null;
  template: TemplateFrame[];
}

export interface PoseShoulders {
  leftShoulder: Point3D | null;
  rightShoulder: Point3D | null;
  midpoint: Point3D;
  width: number;
}

export interface AttemptResult {
  passed: boolean;
  score: number;
  distance: number;
  feedback: string;
}
