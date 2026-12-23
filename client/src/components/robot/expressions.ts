export type MoodName =
  | 'idle'
  | 'hello'
  | 'excited'
  | 'curious'
  | 'listening'
  | 'noting'
  | 'thinking'
  | 'scanning'
  | 'cheer'
  | 'superstar'
  | 'proud'
  | 'encourage'
  | 'oops'
  | 'sad'
  | 'confused'
  | 'surprised'
  | 'cheeky'
  | 'wink'
  | 'love'
  | 'sleepy';

export interface ExpressionSpec {
  name: MoodName;
  trigger: string;
  face: string;
  body: string;
}

export const EXPRESSIONS: ExpressionSpec[] = [
  { name: 'idle', trigger: 'default', face: 'soft eyes, blinks', body: 'float' },
  { name: 'hello', trigger: 'greeting', face: 'big sparkly eyes, open smile', body: 'wave' },
  { name: 'excited', trigger: 'start of journey', face: 'huge star sparkles', body: 'bounce' },
  { name: 'curious', trigger: 'question shown', face: 'one brow up', body: 'head tilt' },
  { name: 'listening', trigger: 'user choosing', face: 'pupils follow pointer', body: 'lean in' },
  { name: 'noting', trigger: 'answer saved', face: 'happy closed eyes', body: 'writes on a small tablet' },
  { name: 'thinking', trigger: 'processing', face: 'eyes up, small mouth', body: 'slow sway' },
  { name: 'scanning', trigger: 'camera on', face: 'ring-shaped eyes', body: 'still' },
  { name: 'cheer', trigger: 'correct', face: 'arched eyes, wide grin', body: 'spin, arms up' },
  { name: 'superstar', trigger: 'streak', face: 'star eyes', body: 'loop in the air' },
  { name: 'proud', trigger: 'unit done', face: 'closed smile', body: 'chest out' },
  { name: 'encourage', trigger: 'wrong answer', face: 'soft eyes', body: 'arm forward' },
  { name: 'oops', trigger: 'error', face: 'swirl eyes', body: 'wobble' },
  { name: 'sad', trigger: 'leaving a lesson', face: 'teary sparkle eyes, frown', body: 'droop' },
  { name: 'confused', trigger: 'sign not recognised', face: 'uneven eyes, "?"', body: 'shrug' },
  { name: 'surprised', trigger: 'reward', face: 'round eyes, "o" mouth', body: 'jump back' },
  { name: 'cheeky', trigger: 'playful line', face: 'half-closed eyes', body: 'confident tilt' },
  { name: 'wink', trigger: 'tip', face: 'one eye closed', body: 'point' },
  { name: 'love', trigger: 'favourite or thanks', face: 'heart eyes', body: 'gentle hug motion' },
  { name: 'sleepy', trigger: 'inactivity', face: 'closed eyes, "z"', body: 'slow bob' },
];

const MOOD_SET = new Set<string>(EXPRESSIONS.map((e) => e.name));

export function isValidMood(name: string): name is MoodName {
  return MOOD_SET.has(name);
}
