import { describe, it, expect } from 'vitest';
import { mockExplanationAdapter, requestExplanation, type ExplanationAdapter } from './explanationAdapter';
import { explainAvailability } from './explainAvailability';
import { isValidExplanation, type ExplanationInput } from '../domain/explanationContract';

const available: ExplanationInput = {
  roomLabel: 'Engineering 101',
  startLabel: '09:00',
  endLabel: '10:00',
  isAvailable: true,
  reasonCode: 'AVAILABLE',
};

const overlap: ExplanationInput = { ...available, isAvailable: false, reasonCode: 'OVERLAP' };
const blocked: ExplanationInput = { ...available, isAvailable: false, reasonCode: 'BLOCKED' };

describe('mock adapter', () => {
  it('explains an available slot without inventing facts', async () => {
    const result = await explainAvailability(available, mockExplanationAdapter);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.source).toBe('mock');
      expect(result.explanation).toMatch(/free/i);
      expect(isValidExplanation(result.explanation)).toBe(true);
    }
  });

  it('explains an overlap', async () => {
    const result = await explainAvailability(overlap, mockExplanationAdapter);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.explanation).toMatch(/another booking/i);
  });

  it('explains a blocked room', async () => {
    const result = await explainAvailability(blocked, mockExplanationAdapter);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.explanation).toMatch(/maintenance/i);
  });
});

describe('failure handling', () => {
  it('falls back when the adapter times out', async () => {
    const slow: ExplanationAdapter = {
      name: 'slow',
      explain: () => new Promise<string>(() => undefined),
    };
    const result = await explainAvailability(overlap, slow, { timeoutMs: 20 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/timeout/i);
      expect(result.fallback).toMatch(/unavailable/i);
    }
  });

  it('falls back when the adapter throws', async () => {
    const broken: ExplanationAdapter = {
      name: 'broken',
      explain: async () => {
        throw new Error('network down');
      },
    };
    const result = await explainAvailability(overlap, broken);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/network down/);
      expect(isValidExplanation(result.fallback)).toBe(true);
    }
  });

  it('rejects an explanation that breaks the output contract', async () => {
    const verbose: ExplanationAdapter = {
      name: 'verbose',
      explain: async () => 'One. Two. Three.',
    };
    const result = await explainAvailability(available, verbose);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/output contract/i);
  });

  it('rejects an explanation that invents a time', async () => {
    const inventing: ExplanationAdapter = {
      name: 'inventing',
      explain: async () => 'Free from 14:30 to 16:00.',
    };
    const result = await explainAvailability(available, inventing);
    expect(result.ok).toBe(false);
  });

  it('rejects invalid input before calling the adapter', async () => {
    let called = false;
    const spy: ExplanationAdapter = {
      name: 'spy',
      explain: async () => {
        called = true;
        return 'never';
      },
    };
    const result = await explainAvailability({ ...available, roomLabel: '' }, spy);
    expect(result.ok).toBe(false);
    expect(called).toBe(false);
  });
});

describe('timeout helper', () => {
  it('returns the adapter answer when it is fast enough', async () => {
    const text = await requestExplanation(mockExplanationAdapter, available, { timeoutMs: 1000 });
    expect(text).toMatch(/Engineering 101/);
  });
});
