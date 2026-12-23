import { describe, expect, it } from 'vitest';
import { EXPRESSIONS, isValidMood } from './expressions';

describe('Robot expressions catalog', () => {
  it('contains all 20 unique moods from PROJECT.md', () => {
    expect(EXPRESSIONS).toHaveLength(20);
    const unique = new Set(EXPRESSIONS.map((e) => e.name));
    expect(unique.size).toBe(20);
  });

  it('validates mood names correctly', () => {
    expect(isValidMood('idle')).toBe(true);
    expect(isValidMood('superstar')).toBe(true);
    expect(isValidMood('sleepy')).toBe(true);
    expect(isValidMood('unknown_mood')).toBe(false);
  });
});
