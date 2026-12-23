import { describe, expect, it } from 'vitest';
import { INTRO_BUBBLES, ONBOARDING_QUESTIONS } from './onboarding';
import { STARTER_LESSON_QUESTIONS } from './starterLesson';

describe('Phase 3 onboarding & starter lesson data', () => {
  it('has 2 intro bubbles and 4 onboarding questions', () => {
    expect(INTRO_BUBBLES).toHaveLength(2);
    expect(ONBOARDING_QUESTIONS).toHaveLength(4);
    expect(ONBOARDING_QUESTIONS[0].skippable).toBe(true);
  });

  it('has 3 starter lesson questions with 3 options each and a valid correctOptionId', () => {
    expect(STARTER_LESSON_QUESTIONS).toHaveLength(3);
    for (const q of STARTER_LESSON_QUESTIONS) {
      expect(q.options).toHaveLength(3);
      const ids = q.options.map((o) => o.id);
      expect(ids).toContain(q.correctOptionId);
    }
  });
});
