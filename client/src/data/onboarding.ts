export interface OnboardingOption {
  id: string;
  label: string;
  weeklyNote?: string;
}

export interface OnboardingQuestion {
  id: 'source' | 'reason' | 'level' | 'dailyGoal';
  bubble: string;
  skippable?: boolean;
  options: OnboardingOption[];
}

export const INTRO_BUBBLES = [
  "Hi! I'm your space guide. I'm here to help you explore Indian Sign Language, one planet at a time.",
  "Before we launch into your first lesson, tell me a tiny bit about yourself. Everything here is 100% visual — no sound needed!",
];

export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: 'source',
    bubble: 'How did you find Sign Galaxy?',
    skippable: true,
    options: [
      { id: 'friend', label: 'Friend or family' },
      { id: 'school', label: 'School or college' },
      { id: 'social', label: 'Social media or video' },
      { id: 'search', label: 'Web search' },
    ],
  },
  {
    id: 'reason',
    bubble: 'Why are you learning sign language?',
    options: [
      { id: 'family', label: 'Talk with Deaf family or friends' },
      { id: 'work', label: 'Work, teaching, or volunteering' },
      { id: 'curious', label: 'Curious to learn a new language' },
      { id: 'accessibility', label: 'Make spaces more inclusive' },
    ],
  },
  {
    id: 'level',
    bubble: 'How much Indian Sign Language do you know right now?',
    options: [
      { id: 'zero', label: 'Brand new — starting from zero' },
      { id: 'few', label: 'I know a few basic signs' },
      { id: 'some', label: 'I can have short conversations' },
    ],
  },
  {
    id: 'dailyGoal',
    bubble: 'Pick a daily goal that feels comfortable:',
    options: [
      {
        id: '5min',
        label: '5 mins / day · Casual',
        weeklyNote: 'In 1 week: ~15 everyday signs + 1 mini-constellation.',
      },
      {
        id: '10min',
        label: '10 mins / day · Steady',
        weeklyNote: 'In 1 week: ~30 signs + your first ISL sentence challenge.',
      },
      {
        id: '15min',
        label: '15 mins / day · Explorer',
        weeklyNote: 'In 1 week: ~45 signs + 2 full planets explored.',
      },
    ],
  },
];
