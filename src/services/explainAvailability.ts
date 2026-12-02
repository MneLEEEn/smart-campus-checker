import {
  buildFallbackExplanation,
  isValidExplanation,
  usesOnlyKnownFacts,
  validateExplanationInput,
  type ExplanationInput,
  type ExplanationResult,
} from '../domain/explanationContract';
import {
  requestExplanation,
  type ExplainOptions,
  type ExplanationAdapter,
} from './explanationAdapter';

/**
 * Orchestrates the explanation feature:
 * validate input -> adapter (mock or server) -> validate output -> fallback.
 *
 * The function never returns or changes availability; it only produces text.
 */
export async function explainAvailability(
  raw: Partial<ExplanationInput>,
  adapter: ExplanationAdapter,
  options: ExplainOptions & { fallbackInput?: ExplanationInput } = {},
): Promise<ExplanationResult> {
  const validation = validateExplanationInput(raw);

  if (!validation.ok) {
    const safe = options.fallbackInput ?? {
      roomLabel: (raw.roomLabel ?? 'The selected room').trim() || 'The selected room',
      startLabel: raw.startLabel ?? '--:--',
      endLabel: raw.endLabel ?? '--:--',
      isAvailable: raw.isAvailable ?? false,
      reasonCode: 'INVALID_INTERVAL' as const,
    };
    return {
      ok: false,
      source: 'fallback',
      error: validation.errors.join(' '),
      fallback: buildFallbackExplanation(safe),
    };
  }

  const input = validation.value;

  try {
    const text = await requestExplanation(adapter, input, options);
    const trimmed = text.trim();

    if (!isValidExplanation(trimmed) || !usesOnlyKnownFacts(trimmed, input)) {
      return {
        ok: false,
        source: 'fallback',
        error: 'The explanation did not meet the output contract.',
        fallback: buildFallbackExplanation(input),
      };
    }

    return { ok: true, source: adapter.name === 'mock' ? 'mock' : 'model', explanation: trimmed };
  } catch (error) {
    return {
      ok: false,
      source: 'fallback',
      error: error instanceof Error ? error.message : 'unknown adapter error',
      fallback: buildFallbackExplanation(input),
    };
  }
}
