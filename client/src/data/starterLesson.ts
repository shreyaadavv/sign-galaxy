export interface PlaceholderVideoOption {
  id: string;
  label: string;
  /** Visual cue description shown on the clearly-labelled placeholder card */
  placeholderCue: string;
  accent: string;
  motionType: 'wave' | 'chin' | 'palm' | 'circle';
}

export interface StarterQuestion {
  id: string;
  promptWord: string;
  correctOptionId: string;
  options: PlaceholderVideoOption[];
}

export const STARTER_LESSON_QUESTIONS: StarterQuestion[] = [
  {
    id: 'q1-hello',
    promptWord: 'HELLO',
    correctOptionId: 'opt-hello',
    options: [
      {
        id: 'opt-hello',
        label: 'Clip A',
        placeholderCue: 'Placeholder Motion: Open hand wave near brow',
        accent: '#FFDD76',
        motionType: 'wave',
      },
      {
        id: 'opt-water',
        label: 'Clip B',
        placeholderCue: 'Placeholder Motion: Fingers tap near chin',
        accent: '#4FD1B5',
        motionType: 'chin',
      },
      {
        id: 'opt-help',
        label: 'Clip C',
        placeholderCue: 'Placeholder Motion: Flat palm lift',
        accent: '#EABCA6',
        motionType: 'palm',
      },
    ],
  },
  {
    id: 'q2-thank-you',
    promptWord: 'THANK YOU',
    correctOptionId: 'opt-thanks',
    options: [
      {
        id: 'opt-circle',
        label: 'Clip A',
        placeholderCue: 'Placeholder Motion: Circular hand sweep',
        accent: '#EABCA6',
        motionType: 'circle',
      },
      {
        id: 'opt-thanks',
        label: 'Clip B',
        placeholderCue: 'Placeholder Motion: Hand moves forward from chin',
        accent: '#FFDD76',
        motionType: 'chin',
      },
      {
        id: 'opt-wave2',
        label: 'Clip C',
        placeholderCue: 'Placeholder Motion: Side-to-side wave',
        accent: '#4FD1B5',
        motionType: 'wave',
      },
    ],
  },
  {
    id: 'q3-help',
    promptWord: 'HELP',
    correctOptionId: 'opt-help2',
    options: [
      {
        id: 'opt-help2',
        label: 'Clip A',
        placeholderCue: 'Placeholder Motion: Supportive palm lift',
        accent: '#FFDD76',
        motionType: 'palm',
      },
      {
        id: 'opt-circle2',
        label: 'Clip B',
        placeholderCue: 'Placeholder Motion: Circular hand sweep',
        accent: '#4FD1B5',
        motionType: 'circle',
      },
      {
        id: 'opt-wave3',
        label: 'Clip C',
        placeholderCue: 'Placeholder Motion: Side-to-side wave',
        accent: '#EABCA6',
        motionType: 'wave',
      },
    ],
  },
];
