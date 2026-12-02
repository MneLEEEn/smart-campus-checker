/**
 * Practice #12 - T1..T8 executed against the code-based rule engine.
 *
 * Same fixtures as the low-code spec: Engineering 101 with a 09:00-10:00 and an
 * 11:00-12:30 booking, and the clock fixed at 08:00.
 */

import { describe, it, expect } from 'vitest';
import { sampleRooms, sampleBookings } from '../data/rooms';
import { checkBookingAvailability, reasonCodeFor } from '../utils/bookingValidation';
import { timeToMinutes } from '../utils/time';

const room = sampleRooms.find((item) => item.name === 'Engineering 101')!;
const blockedRoom = sampleRooms.find((item) => item.blocked)!;
const NOW = timeToMinutes('08:00');

function check(startLabel: string, durationMinutes: number, target = room) {
  const start = timeToMinutes(startLabel);
  return checkBookingAvailability(
    { roomId: target.id, start, end: start + durationMinutes, currentTime: NOW },
    target,
    sampleBookings,
  );
}

function code(startLabel: string, durationMinutes: number, target = room) {
  const start = timeToMinutes(startLabel);
  return reasonCodeFor(
    { roomId: target.id, start, end: start + durationMinutes, currentTime: NOW },
    target,
    sampleBookings,
  );
}

describe('code-based engine - T1..T8', () => {
  it('T1 valid free interval -> Available', () => {
    const result = check('13:00', 60);
    expect(result.available).toBe(true);
    expect(code('13:00', 60)).toBe('AVAILABLE');
  });

  it('T2 overlap with an existing booking -> Unavailable', () => {
    const result = check('09:30', 60);
    expect(result.available).toBe(false);
    expect(result.reasons.join(' ')).toMatch(/overlap/i);
    expect(code('09:30', 60)).toBe('OVERLAP');
  });

  it('T3 blocked room -> Unavailable', () => {
    const result = check('13:00', 60, blockedRoom);
    expect(result.available).toBe(false);
    expect(result.reasons.join(' ')).toMatch(/blocked/i);
    expect(code('13:00', 60, blockedRoom)).toBe('BLOCKED');
  });

  it('T4 duration = 0 -> validation error', () => {
    const result = check('13:00', 0);
    expect(result.available).toBe(false);
    expect(result.reasons.join(' ')).toMatch(/before end time/i);
    expect(code('13:00', 0)).toBe('INVALID_INTERVAL');
  });

  it('T5 duration = 121 -> validation error', () => {
    const result = check('13:00', 121);
    expect(result.available).toBe(false);
    expect(result.reasons.join(' ')).toMatch(/120|two hours/i);
    expect(code('13:00', 121)).toBe('TOO_LONG');
  });

  it('T6 past start time -> validation error', () => {
    const result = check('07:00', 60);
    expect(result.available).toBe(false);
    expect(result.reasons.join(' ')).toMatch(/current time|past/i);
    expect(code('07:00', 60)).toBe('PAST_TIME');
  });

  it('T7 adjacent non-overlapping interval -> Available', () => {
    // 10:00-11:00 touches both bookings and must still be allowed.
    const result = check('10:00', 60);
    expect(result.available).toBe(true);
    expect(code('10:00', 60)).toBe('AVAILABLE');
  });

  it('T8 booking data unchanged after checks', () => {
    const before = JSON.stringify(sampleBookings);
    check('09:30', 60);
    check('13:00', 60, blockedRoom);
    check('13:00', 121);
    expect(JSON.stringify(sampleBookings)).toBe(before);
    expect(sampleBookings).toHaveLength(8);
  });
});
