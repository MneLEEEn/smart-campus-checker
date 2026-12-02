/**
 * Contract for the optional "Explain availability" feature.
 *
 * The deterministic checker stays authoritative: this module only describes an
 * explanation request/response and validates it. It never decides availability.
 */

export type ReasonCode =
  | 'AVAILABLE'
  | 'OVERLAP'
  | 'BLOCKED'
  | 'TOO_LONG'
  | 'INVALID_INTERVAL'
  | 'PAST_TIME'
  | 'ROOM_MISMATCH';

export interface ExplanationInput {
  roomLabel: string;
  startLabel: string;
  endLabel: string;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}

export type ExplanationSource = 'mock' | 'model' | 'fallback';

export interface ExplanationSuccess {
  ok: true;
  explanation: string;
  source: Exclude<ExplanationSource, 'fallback'>;
}

export interface ExplanationFailure {
  ok: false;
  fallback: string;
  source: 'fallback';
  error: string;
}

export type ExplanationResult = ExplanationSuccess | ExplanationFailure;

export interface ValidationSuccess {
  ok: true;
  value: ExplanationInput;
}

export interface ValidationFailure {
  ok: false;
  errors: string[];
}

export type ValidationResult = ValidationSuccess | ValidationFailure;

export const MAX_ROOM_LABEL_CHARS = 80;
export const MAX_EXPLANATION_CHARS = 300;
export const MAX_EXPLANATION_SENTENCES = 2;
export const TIME_LABEL_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const REASON_CODES: readonly ReasonCode[] = [
  'AVAILABLE',
  'OVERLAP',
  'BLOCKED',
  'TOO_LONG',
  'INVALID_INTERVAL',
  'PAST_TIME',
  'ROOM_MISMATCH',
];

export function isReasonCode(value: unknown): value is ReasonCode {
  return typeof value === 'string' && (REASON_CODES as readonly string[]).includes(value);
}

/**
 * Rejects empty, malformed and overly long input before any adapter is called.
 */
export function validateExplanationInput(input: Partial<ExplanationInput>): ValidationResult {
  const errors: string[] = [];

  const roomLabel = (input.roomLabel ?? '').trim();
  if (!roomLabel) {
    errors.push('Room label is required.');
  } else if (roomLabel.length > MAX_ROOM_LABEL_CHARS) {
    errors.push(`Room label must be at most ${MAX_ROOM_LABEL_CHARS} characters.`);
  }

  const startLabel = (input.startLabel ?? '').trim();
  const endLabel = (input.endLabel ?? '').trim();
  if (!startLabel || !TIME_LABEL_PATTERN.test(startLabel)) {
    errors.push('Start time must look like HH:MM.');
  }
  if (!endLabel || !TIME_LABEL_PATTERN.test(endLabel)) {
    errors.push('End time must look like HH:MM.');
  }

  if (typeof input.isAvailable !== 'boolean') {
    errors.push('Availability flag is required.');
  }
  if (!isReasonCode(input.reasonCode)) {
    errors.push('Reason code is not recognised.');
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      roomLabel,
      startLabel,
      endLabel,
      isAvailable: input.isAvailable as boolean,
      reasonCode: input.reasonCode as ReasonCode,
    },
  };
}

export function countSentences(text: string): number {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0).length;
}

/**
 * Output validation: length and format limits from the feature contract.
 */
export function isValidExplanation(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.length > MAX_EXPLANATION_CHARS) return false;
  if (countSentences(trimmed) > MAX_EXPLANATION_SENTENCES) return false;
  if (/[\r\n]/.test(trimmed)) return false;
  return true;
}

function normalizeToken(token: string): string {
  return token.trim().replace(/\s+/g, '').toLowerCase();
}

function timeTokens(text: string): string[] {
  const matches = text.match(/\b\d{1,2}(?::\d{2})?\s?(?:am|pm)?\b/gi) ?? [];
  return matches.map(normalizeToken);
}

/**
 * The explanation may only reuse facts that were passed in: no new times, no
 * names, no booking details invented by the model.
 */
export function usesOnlyKnownFacts(text: string, input: ExplanationInput): boolean {
  const allowed = new Set(
    ([input.startLabel, input.endLabel, input.roomLabel].join(' ').match(
      /\b\d{1,2}(?::\d{2})?\s?(?:am|pm)?\b/gi,
    ) ?? []).map(normalizeToken),
  );
  return timeTokens(text).every((token) => allowed.has(token));
}

/**
 * Deterministic text used when the adapter fails or times out. It restates the
 * confirmed result, so the user still sees a meaningful answer.
 */
export function buildFallbackExplanation(input: ExplanationInput): string {
  const status = input.isAvailable ? 'available' : 'unavailable';
  return (
    `The room is ${status} for ${input.startLabel} to ${input.endLabel}. ` +
    `The availability status above is the confirmed result (reason: ${input.reasonCode}).`
  );
}
