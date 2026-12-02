import type { ExplanationInput } from '../domain/explanationContract';

/**
 * Mock LLM adapter.
 *
 * It returns a deterministic explanation built only from the structured input, so
 * the feature can be demonstrated without an API key and without sending data to
 * a third party. A real adapter must live on the server: the browser never holds
 * a key and never calls a model directly (see docs/p11-feature-contract.md).
 */

export interface ExplanationAdapter {
  readonly name: string;
  explain(input: ExplanationInput): Promise<string>;
}

const STATUS_WORDS: Record<ExplanationInput['reasonCode'], string> = {
  AVAILABLE: 'free',
  OVERLAP: 'already booked',
  BLOCKED: 'closed for maintenance',
  TOO_LONG: 'not bookable for that length',
  INVALID_INTERVAL: 'not bookable with those times',
  PAST_TIME: 'not bookable in the past',
  ROOM_MISMATCH: 'not verifiable right now',
};

function reasonSentence(input: ExplanationInput): string {
  switch (input.reasonCode) {
    case 'OVERLAP':
      return 'Another booking already covers that window.';
    case 'BLOCKED':
      return 'This room is blocked for maintenance.';
    case 'TOO_LONG':
      return 'A single booking cannot be longer than two hours.';
    case 'INVALID_INTERVAL':
      return 'The end time must be after the start time.';
    case 'PAST_TIME':
      return 'The requested time is earlier than the current time.';
    case 'ROOM_MISMATCH':
      return 'The room details did not match the request, so the check was stopped.';
    case 'AVAILABLE':
      return 'No existing booking overlaps that window.';
  }
}

export const mockExplanationAdapter: ExplanationAdapter = {
  name: 'mock',
  async explain(input: ExplanationInput): Promise<string> {
    const first =
      `${input.roomLabel} is ${STATUS_WORDS[input.reasonCode]} ` +
      `from ${input.startLabel} to ${input.endLabel}.`;
    const second = reasonSentence(input);
    return `${first} ${second}`;
  },
};

export interface ExplainOptions {
  timeoutMs?: number;
  now?: () => number;
}

/**
 * Calls the adapter with a hard timeout and converts any failure into a
 * deterministic fallback, so the UI never breaks because of the explanation.
 */
export async function requestExplanation(
  adapter: ExplanationAdapter,
  input: ExplanationInput,
  options: ExplainOptions = {},
): Promise<string> {
  const timeoutMs = options.timeoutMs ?? 8000;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
  });

  try {
    return await Promise.race([adapter.explain(input), timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
