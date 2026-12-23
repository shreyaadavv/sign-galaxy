import bcrypt from 'bcryptjs';
import { Lesson } from './models/Lesson.js';
import { Sign, type ISignTemplateFrame } from './models/Sign.js';
import { Unit } from './models/Unit.js';
import { User } from './models/User.js';

function buildPlaceholderTemplate(
  motion: 'wave' | 'chin' | 'lift' | 'circle' | 'point'
): ISignTemplateFrame[] {
  const baseHand: [number, number][] = [
    [0, 0],
    [-0.08, -0.06], [-0.14, -0.14], [-0.19, -0.22], [-0.23, -0.28],
    [-0.07, -0.20], [-0.08, -0.32], [-0.08, -0.41], [-0.08, -0.49],
    [-0.01, -0.22], [-0.01, -0.35], [-0.01, -0.45], [-0.01, -0.53],
    [0.05, -0.20], [0.06, -0.32], [0.06, -0.41], [0.06, -0.48],
    [0.11, -0.16], [0.13, -0.26], [0.14, -0.33], [0.15, -0.40],
  ];

  return Array.from({ length: 24 }, (_, i) => {
    const p = i / 23;
    const osc = Math.sin(p * Math.PI * 2);
    let cx = 0.42;
    let cy = -0.15;
    let tilt = 0;

    if (motion === 'wave') {
      cx = 0.45 + osc * 0.14;
      tilt = osc * 0.25;
    } else if (motion === 'chin') {
      cx = 0.05 + p * 0.12;
      cy = -0.28 + p * 0.18;
    } else if (motion === 'lift') {
      cx = 0.25;
      cy = 0.05 - Math.abs(osc) * 0.22;
    } else if (motion === 'circle') {
      cx = 0.28 + Math.cos(p * Math.PI * 2) * 0.12;
      cy = -0.12 + Math.sin(p * Math.PI * 2) * 0.12;
    } else {
      cx = 0.35;
      cy = -0.22 + osc * 0.06;
    }

    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    return {
      t: i * 60,
      hands: [
        baseHand.map(([lx, ly]) => ({
          x: cx + lx * cos - ly * sin,
          y: cy + lx * sin + ly * cos,
          z: 0,
        })),
      ],
    };
  });
}

const SEED_SIGNS = [
  { slug: 'hello', word: 'HELLO', meaning: 'Greeting someone warmly', category: 'greetings', motion: 'wave' as const },
  { slug: 'thank-you', word: 'THANK YOU', meaning: 'Showing gratitude', category: 'greetings', motion: 'chin' as const },
  { slug: 'please', word: 'PLEASE', meaning: 'Polite request', category: 'greetings', motion: 'circle' as const },
  { slug: 'sorry', word: 'SORRY', meaning: 'Apologising', category: 'greetings', motion: 'circle' as const },
  { slug: 'i-me', word: 'I / ME', meaning: 'Referring to yourself', category: 'pronouns', motion: 'point' as const },
  { slug: 'you', word: 'YOU', meaning: 'Referring to the listener', category: 'pronouns', motion: 'point' as const },
  { slug: 'water', word: 'WATER', meaning: 'Drinking water', category: 'daily', motion: 'chin' as const },
  { slug: 'food', word: 'FOOD', meaning: 'Eating a meal', category: 'daily', motion: 'chin' as const },
  { slug: 'home', word: 'HOME', meaning: 'House or family home', category: 'daily', motion: 'lift' as const },
  { slug: 'help', word: 'HELP', meaning: 'Asking for or offering support', category: 'emergency', motion: 'lift' as const },
  { slug: 'yes', word: 'YES', meaning: 'Agreeing or confirming', category: 'basics', motion: 'point' as const },
  { slug: 'no', word: 'NO', meaning: 'Disagreeing or declining', category: 'basics', motion: 'wave' as const },
  { slug: 'good', word: 'GOOD', meaning: 'Positive / well', category: 'basics', motion: 'chin' as const },
  { slug: 'family', word: 'FAMILY', meaning: 'Parents, siblings, relatives', category: 'people', motion: 'circle' as const },
  { slug: 'friend', word: 'FRIEND', meaning: 'A close companion', category: 'people', motion: 'lift' as const },
  { slug: 'doctor', word: 'DOCTOR', meaning: 'Medical doctor', category: 'emergency', motion: 'point' as const },
  { slug: 'hospital', word: 'HOSPITAL', meaning: 'Medical clinic or hospital', category: 'emergency', motion: 'lift' as const },
  { slug: 'stop', word: 'STOP', meaning: 'Pause or halt immediately', category: 'emergency', motion: 'lift' as const },
];

export async function seedDatabase(): Promise<void> {
  const unitCount = await Unit.countDocuments();
  if (unitCount === 0) {
    await Unit.insertMany([
      {
        slug: 'unit-1-orbit',
        title: 'First Contact',
        planetName: 'Aurora Orbit',
        description: 'Greetings and polite everyday words.',
        accentColor: '#FFDD76',
        order: 1,
      },
      {
        slug: 'unit-2-needs',
        title: 'Daily Essentials',
        planetName: 'Copper Crater',
        description: 'Water, food, home, and simple ISL sentences.',
        accentColor: '#4FD1B5',
        order: 2,
      },
      {
        slug: 'unit-3-care',
        title: 'People & Care',
        planetName: 'Mars Beacon',
        description: 'Family, friends, and urgent help phrases.',
        accentColor: '#FF7A66',
        order: 3,
      },
    ]);
  }

  const lessonCount = await Lesson.countDocuments();
  if (lessonCount === 0) {
    await Lesson.insertMany([
      {
        slug: 'lesson-1-greetings',
        unitSlug: 'unit-1-orbit',
        title: 'Greetings & Politeness',
        order: 1,
        signSlugs: ['hello', 'thank-you', 'please', 'sorry'],
        sentenceChallenge: {
          englishMeaning: 'Hello, thank you!',
          islOrderWords: ['HELLO', 'THANK YOU'],
          signSlugs: ['hello', 'thank-you'],
        },
      },
      {
        slug: 'lesson-2-responses',
        unitSlug: 'unit-1-orbit',
        title: 'Yes, No & Good',
        order: 2,
        signSlugs: ['yes', 'no', 'good', 'i-me'],
        sentenceChallenge: {
          englishMeaning: 'I am good',
          islOrderWords: ['I / ME', 'GOOD'],
          signSlugs: ['i-me', 'good'],
        },
      },
      {
        slug: 'lesson-3-essentials',
        unitSlug: 'unit-2-needs',
        title: 'Water, Food & Home',
        order: 1,
        signSlugs: ['i-me', 'water', 'food', 'home'],
        sentenceChallenge: {
          englishMeaning: 'I need water please',
          islOrderWords: ['I / ME', 'WATER', 'PLEASE'],
          signSlugs: ['i-me', 'water', 'please'],
        },
      },
      {
        slug: 'lesson-4-care',
        unitSlug: 'unit-3-care',
        title: 'Family & Help',
        order: 1,
        signSlugs: ['family', 'friend', 'help', 'doctor'],
        sentenceChallenge: {
          englishMeaning: 'Please help my friend',
          islOrderWords: ['FRIEND', 'HELP', 'PLEASE'],
          signSlugs: ['friend', 'help', 'please'],
        },
      },
    ]);
  }

  const signCount = await Sign.countDocuments();
  if (signCount === 0) {
    await Sign.insertMany(
      SEED_SIGNS.map((s) => ({
        slug: s.slug,
        word: s.word,
        meaning: s.meaning,
        category: s.category,
        handsCount: 1,
        durationMs: 1440,
        isPlaceholder: true,
        videoUrl: null,
        template: buildPlaceholderTemplate(s.motion),
        createdBy: 'seed',
      }))
    );
  }

  // Ensure a demo admin exists only in dev/in-memory if needed
  const adminEmail = 'admin@signgalaxy.local';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin && process.env.USE_IN_MEMORY_DB === 'true') {
    const hash = await bcrypt.hash('AdminGalaxy123!', 10);
    await User.create({
      name: 'Sign Galaxy Admin',
      email: adminEmail,
      passwordHash: hash,
      role: 'admin',
    });
  }
}
