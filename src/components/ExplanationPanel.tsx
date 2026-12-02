import { useState } from 'react';
import { Sparkles, Info, AlertTriangle } from 'lucide-react';
import type { ExplanationInput, ExplanationResult } from '../domain/explanationContract';
import { mockExplanationAdapter, type ExplanationAdapter } from '../services/explanationAdapter';
import { explainAvailability } from '../services/explainAvailability';

interface ExplanationPanelProps {
  input: ExplanationInput;
  adapter?: ExplanationAdapter;
}

const SOURCE_LABEL: Record<string, string> = {
  mock: 'Mock adapter',
  model: 'Model adapter',
  fallback: 'Fallback text',
};

export default function ExplanationPanel({ input, adapter = mockExplanationAdapter }: ExplanationPanelProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [result, setResult] = useState<ExplanationResult | null>(null);

  const handleExplain = async () => {
    setState('loading');
    const next = await explainAvailability(input, adapter, { timeoutMs: 8000 });
    setResult(next);
    setState('done');
  };

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={handleExplain}
        disabled={state === 'loading'}
        data-testid="explain-button"
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-sky-400 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Sparkles className="h-3.5 w-3.5" />
        {state === 'loading' ? 'Explaining…' : 'Explain availability'}
      </button>

      {state === 'done' && result && (
        <div
          data-testid="explanation-panel"
          className="mt-2 rounded-lg border border-sky-200 bg-sky-50 p-3"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-sky-600" />
            <p className="text-xs font-bold tracking-wide text-sky-800 uppercase">
              Generated explanation
            </p>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200">
              {SOURCE_LABEL[result.source] ?? result.source}
            </span>
          </div>

          <p data-testid="explanation-text" className="mt-2 text-sm text-sky-900">
            {result.ok ? result.explanation : result.fallback}
          </p>

          {!result.ok && (
            <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-700">
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
              Explanation unavailable - showing the standard reason instead.
            </p>
          )}

          <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
            <Info className="mt-0.5 h-3 w-3 shrink-0" />
            The availability status above is the confirmed result.
          </p>
        </div>
      )}
    </div>
  );
}
