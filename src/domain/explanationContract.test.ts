import { describe, it, expect } from 'vitest';
import {
  buildFallbackExplanation,
  countSentences,
  isValidExplanation,
  MAX_EXPLANATION_CHARS,
  MAX_ROOM_LABEL_CHARS,
  usesOnlyKnownFacts,
  validateExplanationInput,
  type ExplanationInput,
} from './explanationContract';

const base: ExplanationInput = {
  roomLabel: 'Engineering 101',
  startLabel: '09:00',
  endLabel: '10:00',
  isAvailable: true,
  reasonCode: 'AVAILABLE',
};

describe('explanation contract (input validation)', () => {
  it('accepts a well-formed request', () => {
    const result = validateExplanationInput(base);
    expect(result.ok).toBe(true);
  });

  it('rejects an empty room label', () => {
    const result = validateExplanationInput({ ...base, roomLabel: '   ' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toMatch(/room label/i);
  });

  it('rejects an overly long room label', () => {
    const result = validateExplanationInput({ ...base, roomLabel: 'x'.repeat(MAX_ROOM_LABEL_CHARS + 1) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toMatch(/at most/i);
  });

  it('rejects malformed times', () => {
    const result = validateExplanationInput({ ...base, startLabel: '9am' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toMatch(/HH:MM/);
  });

  it('rejects an unknown reason code', () => {
    const result = validateExplanationInput({ ...base, reasonCode: 'WHATEVER' as never });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toMatch(/reason code/i);
  });
});

describe('explanation contract (output validation)', () => {
  it('accepts two short sentences', () => {
    expect(isValidExplanation('The room is free. No booking overlaps.')).toBe(true);
    expect(countSentences('The room is free. No booking overlaps.')).toBe(2);
  });

  it('rejects three sentences', () => {
    expect(isValidExplanation('One. Two. Three.')).toBe(false);
  });

  it('rejects text longer than the limit', () => {
    expect(isValidExplanation('a'.repeat(MAX_EXPLANATION_CHARS + 1))).toBe(false);
  });

  it('rejects multi-line text', () => {
    expect(isValidExplanation('Line one.\nLine two.')).toBe(false);
  });

  it('detects invented times that were not in the input', () => {
    expect(usesOnlyKnownFacts('Free from 09:00 to 10:00.', base)).toBe(true);
    expect(usesOnlyKnownFacts('Free from 14:30 to 16:00.', base)).toBe(false);
  });

  it('fallback restates the confirmed status and reason', () => {
    const text = buildFallbackExplanation({ ...base, isAvailable: false, reasonCode: 'OVERLAP' });
    expect(text).toMatch(/unavailable/i);
    expect(text).toMatch(/OVERLAP/);
    expect(isValidExplanation(text)).toBe(true);
  });
});
