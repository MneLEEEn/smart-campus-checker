// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ExplanationPanel from './ExplanationPanel';
import { mockExplanationAdapter, type ExplanationAdapter } from '../services/explanationAdapter';
import type { ExplanationInput } from '../domain/explanationContract';

const input: ExplanationInput = {
  roomLabel: 'Engineering 101',
  startLabel: '09:00',
  endLabel: '10:00',
  isAvailable: false,
  reasonCode: 'OVERLAP',
};

describe('ExplanationPanel', () => {
  it('does not render a panel before the user asks for an explanation', () => {
    render(<ExplanationPanel input={input} adapter={mockExplanationAdapter} />);
    expect(screen.getByTestId('explain-button')).toBeDefined();
    expect(screen.queryByTestId('explanation-panel')).toBeNull();
  });

  it('shows a labelled generated explanation with the mock badge', async () => {
    render(<ExplanationPanel input={input} adapter={mockExplanationAdapter} />);
    fireEvent.click(screen.getByTestId('explain-button'));
    await waitFor(() => expect(screen.getByTestId('explanation-panel')).toBeDefined());
    expect(screen.getByText('Generated explanation')).toBeDefined();
    expect(screen.getByText('Mock adapter')).toBeDefined();
    expect(screen.getByTestId('explanation-text').textContent).toMatch(/another booking/i);
    expect(screen.getAllByText(/confirmed result/i).length).toBeGreaterThan(0);
  });

  it('shows the fallback note when the adapter fails', async () => {
    const failing: ExplanationAdapter = {
      name: 'failing',
      explain: async () => {
        throw new Error('api down');
      },
    };
    render(<ExplanationPanel input={input} adapter={failing} />);
    fireEvent.click(screen.getByTestId('explain-button'));
    await waitFor(() => expect(screen.getByTestId('explanation-panel')).toBeDefined());
    expect(screen.getByText(/Explanation unavailable/i)).toBeDefined();
    expect(screen.getByText('Fallback text')).toBeDefined();
  });
});
