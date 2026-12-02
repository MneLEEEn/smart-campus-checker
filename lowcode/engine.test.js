/**
 * T1-T8 of Practice #12, executed against the low-code spec.
 *
 * The tests do not import any rule code: they load the same JSON the page loads
 * and call the generic evaluator, which is the point of the low-code track.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { runCheck } from './runtime/engine.js';

const here = dirname(fileURLToPath(import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(here, 'spec', name), 'utf8'));

const room = read('room.json');
const rules = read('rules.json');
const spec = { ...room, rules };

const request = (overrides = {}) => ({
  startTime: '13:00',
  duration: 60,
  roomStatus: 'open',
  ...overrides,
});

describe('low-code engine - T1..T8', () => {
  it('T1 valid free interval -> Available', () => {
    const result = runCheck(spec, request());
    expect(result.available).toBe(true);
    expect(result.reasonCode).toBe('AVAILABLE');
    expect(result.message).toContain('free');
  });

  it('T2 overlap with an existing booking -> Unavailable', () => {
    const result = runCheck(spec, request({ startTime: '09:30' }));
    expect(result.available).toBe(false);
    expect(result.reasonCode).toBe('OVERLAP');
  });

  it('T3 blocked room -> Unavailable', () => {
    const result = runCheck(spec, request({ roomStatus: 'blocked' }));
    expect(result.available).toBe(false);
    expect(result.reasonCode).toBe('BLOCKED');
  });

  it('T4 duration = 0 -> validation error', () => {
    const result = runCheck(spec, request({ duration: 0 }));
    expect(result.ok).toBe(false);
    expect(result.rule).toBe('V4');
    expect(result.errors[0]).toMatch(/greater than zero/i);
  });

  it('T5 duration = 121 -> validation error', () => {
    const result = runCheck(spec, request({ duration: 121 }));
    expect(result.ok).toBe(false);
    expect(result.rule).toBe('V5');
    expect(result.errors[0]).toMatch(/120/);
  });

  it('T6 past start time -> validation error', () => {
    const result = runCheck(spec, request({ startTime: '07:00' }));
    expect(result.ok).toBe(false);
    expect(result.rule).toBe('V6');
  });

  it('T7 adjacent non-overlapping interval -> Available', () => {
    // 10:00-11:00 touches the 09:00-10:00 booking and the 11:00-12:30 booking.
    const result = runCheck(spec, request({ startTime: '10:00', duration: 60 }));
    expect(result.available).toBe(true);
    expect(result.reasonCode).toBe('AVAILABLE');
  });

  it('T8 booking data unchanged after checks', () => {
    const before = JSON.stringify(spec.bookings);
    runCheck(spec, request({ startTime: '09:30' }));
    runCheck(spec, request({ roomStatus: 'blocked' }));
    runCheck(spec, request({ duration: 121 }));
    expect(JSON.stringify(spec.bookings)).toBe(before);
    expect(spec.bookings).toHaveLength(2);
  });
});
