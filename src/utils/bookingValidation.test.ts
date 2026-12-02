import { describe, it, expect } from 'vitest';
import { checkBookingAvailability, type BookingRequest } from './bookingValidation';
import type { Room } from '../types';

describe('Smart Campus Room Booking Validation (AC1 - AC5)', () => {
  // Default fixture: one existing booking 10:00 - 11:00 (minutes from start of day)
  const defaultStart = 600;
  const defaultEnd = 660;

  const baseInput: BookingRequest = {
    roomId: 'room-1',
    start: 660,
    end: 720,
    currentTime: 540, // 09:00
  };

  const baseRoom: Room = {
    id: 'room-1',
    name: 'Room 1',
    building: 'A',
    floor: 1,
    capacity: 30,
    type: 'Lecture Hall' as const,
    status: 'Available' as const,
    blocked: false,
    equipment: ['projector', 'whiteboard'],
  };

  const existingBookings = [
    { id: '1', roomId: 'room-1', start: defaultStart, end: defaultEnd },
  ];

  // --- AC4 & AC1: Boundary and Overlap tests (T01 - T05, T08 - T12) ---
  it('T01: touching interval after existing booking should be Available (AC4)', () => {
    const input = { ...baseInput, start: 660, end: 720 };
    const originalBookingsJson = JSON.stringify(existingBookings);
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(true);
    // AC5: input data must remain unchanged
    expect(JSON.stringify(existingBookings)).toBe(originalBookingsJson);
  });

  it('T02: booking starting at current time should be Rejected (AC1)', () => {
    const input = { ...baseInput, start: 540, end: 570, currentTime: 540 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  it('T03: zero duration interval should be Rejected (AC1)', () => {
    const input = { ...baseInput, start: 720, end: 720 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  it('T04: reversed interval (start > end) should be Rejected (AC1)', () => {
    const input = { ...baseInput, start: 750, end: 720 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  it('T05: interval exceeding 1440 minutes (past day end) should be Rejected (AC1)', () => {
    const input = { ...baseInput, start: 1380, end: 1441 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  // --- AC2: Duration Limits (T06 - T07) ---
  it('T06: exactly 120 minutes duration should be Allowed (AC2)', () => {
    const input = { ...baseInput, start: 720, end: 840 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(true);
  });

  it('T07: 121 minutes duration should be Rejected (AC2)', () => {
    const input = { ...baseInput, start: 720, end: 841 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  // Issue #2: the decision alone is not enough - the message has to say what to change.
  it('T07b: the 121-minute rejection explains the limit and the required reduction (Issue #1)', () => {
    const input = { ...baseInput, start: 720, end: 841 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    const message = result.reasons.join(' ');

    expect(result.available).toBe(false);
    expect(message).toContain('at most 120 minutes');
    expect(message).toContain('2 hours');
    expect(message).toContain('Your request is 121 minutes');
    expect(message).toContain('shorten it by 1 minute or more');
  });

  it('T07c: the same message scales to a larger overrun without changing the decision (Issue #2)', () => {
    const input = { ...baseInput, start: 720, end: 1020 }; // 300 minutes
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    const message = result.reasons.join(' ');

    expect(result.available).toBe(false);
    expect(message).toContain('Your request is 300 minutes');
    expect(message).toContain('shorten it by 180 minutes or more');
  });

  // --- Overlaps (T08 - T12) ---
  it('T08: touching interval before existing booking should be Allowed (AC4)', () => {
    const input = { ...baseInput, start: 540, end: 600, currentTime: 480 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(true);
  });

  it('T09: partial overlap with existing booking should be Rejected (AC4)', () => {
    const input = { ...baseInput, start: 630, end: 690 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  it('T10: interval fully containing existing booking should be Rejected (AC4)', () => {
    const input = { ...baseInput, start: 570, end: 690 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  it('T11: interval inside existing booking should be Rejected (AC4)', () => {
    const input = { ...baseInput, start: 615, end: 645 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  it('T12: identical interval to existing booking should be Rejected (AC4)', () => {
    const input = { ...baseInput, start: 600, end: 660 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  // --- AC3: Blocked Room ---
  it('T13: request for a blocked room should be Rejected (AC3)', () => {
    const input = { ...baseInput, start: 660, end: 720 };
    const blockedRoom = { ...baseRoom, blocked: true };
    const result = checkBookingAvailability(input, blockedRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  it('T14: valid interval with empty bookings list should be Allowed (AC4)', () => {
    const input = { ...baseInput, start: 630, end: 690 };
    const result = checkBookingAvailability(input, baseRoom, []);
    expect(result.available).toBe(true);
  });

  // --- Extra Justified Cases (T15 - T17) ---
  it('T15: negative start time should be Rejected (AC1)', () => {
    const input = { ...baseInput, start: -10, end: 60 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  it('T16: start time before current time should be Rejected (AC1)', () => {
    const input = { ...baseInput, start: 480, end: 530, currentTime: 540 };
    const result = checkBookingAvailability(input, baseRoom, existingBookings);
    expect(result.available).toBe(false);
  });

  it('T17: AC5 data preservation check - input array must remain unchanged', () => {
    const originalArray = [{ id: '99', roomId: 'room-1', start: 100, end: 200 }];
    const copy = JSON.stringify(originalArray);
    checkBookingAvailability({ ...baseInput, start: 300, end: 360 }, baseRoom, originalArray);
    expect(JSON.stringify(originalArray)).toBe(copy);
  });

  // Practice #08 / Task #01: T17 cannot detect an in-place sort, because a
  // single-element array looks identical after sorting. T18 uses two bookings
  // in descending order, so any mutation of the caller's array is visible.
  it('T18: AC5 data preservation with several out-of-order bookings', () => {
    const multiBookings = [
      { id: '101', roomId: 'room-1', start: 720, end: 780 },
      { id: '102', roomId: 'room-1', start: 540, end: 600 },
    ];
    const snapshot = JSON.stringify(multiBookings);

    const result = checkBookingAvailability(
      { ...baseInput, start: 960, end: 1020 },
      baseRoom,
      multiBookings,
    );

    expect(result.available).toBe(true);
    expect(JSON.stringify(multiBookings)).toBe(snapshot);
  });
});


