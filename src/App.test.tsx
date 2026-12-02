// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import App from './App';

afterEach(cleanup);

const roomCount = () => screen.getByTestId('room-count').textContent ?? '';

describe('Smart Campus UI behaviour (integration, F1–F5)', () => {
  it('lists the whole catalog by default (at least four fictional rooms)', () => {
    render(<App />);
    expect(roomCount()).toContain('12');
    expect(screen.getByText('Engineering 101')).toBeTruthy();
    expect(screen.getByText('Main Auditorium')).toBeTruthy();
  });

  it('F2: the equipment filter keeps only rooms that have ALL selected items', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Computers' }));
    expect(roomCount()).toContain('4');
    expect(screen.queryByText('Engineering 101')).toBeNull();
    expect(screen.getByText('CS Lab 1')).toBeTruthy();
  });

  it('F1: the attendees filter hides rooms that are too small', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Attendees'), { target: { value: '100' } });
    expect(roomCount()).toContain('2');
    expect(screen.getByText('Engineering 101')).toBeTruthy();
    expect(screen.queryByText('Library Study A')).toBeNull();
  });

  it('F5: an impossible filter shows the empty state and blocks the checker gracefully', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Attendees'), { target: { value: '500' } });
    expect(roomCount()).toContain('0');
    expect(screen.getByText('No rooms match your filters.')).toBeTruthy();
    expect(screen.getByText('No room matches the current filters')).toBeTruthy();
  });

  it('F4: changing the selected room refreshes an existing availability result', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Check Availability/i }));
    const first = screen.getByTestId('availability-result');
    expect(first.textContent).toContain('Unavailable');

    fireEvent.change(screen.getByLabelText(/Room \(/), { target: { value: 'r3' } });

    const second = screen.getByTestId('availability-result');
    expect(second.textContent).toContain('Available');
    expect(second.textContent).not.toContain('Unavailable');
  });

  it('F3: a blocked room is never reported as available', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText(/Room \(/), { target: { value: 'r12' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Availability/i }));
    const result = screen.getByTestId('availability-result');
    expect(result.textContent).toContain('Unavailable');
    expect(result.textContent).toContain('blocked');
  });
});
