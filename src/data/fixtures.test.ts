/**
 * Regression tests for the two confirmed findings of the Assignment #06 review.
 *
 * F1 - the room-identity guard was duplicated in two places.
 * F2 - the fixtures were exported as mutable arrays, so "bookings unchanged" was a
 *      convention rather than a guarantee.
 */

import { describe, it, expect } from 'vitest';
import { hasRoomMismatch, checkBookingAvailability, reasonCodeFor } from '../utils/bookingValidation';
import { sampleBookings, sampleRooms } from '../data/rooms';

const room = sampleRooms.find((item) => item.name === 'Engineering 101')!;
const other = sampleRooms.find((item) => item.name === 'Science 310')!;

describe('F1 - one room-identity predicate', () => {
  it('flags a mismatch for both the checker and the reason code', () => {
    const request = { roomId: room.id, start: 780, end: 840, currentTime: 480 };
    expect(hasRoomMismatch(request, other)).toBe(true);
    expect(checkBookingAvailability(request, other, sampleBookings).available).toBe(false);
    expect(reasonCodeFor(request, other, sampleBookings)).toBe('ROOM_MISMATCH');
  });

  it('does not flag a matching room or a missing room object', () => {
    const request = { roomId: room.id, start: 780, end: 840, currentTime: 480 };
    expect(hasRoomMismatch(request, room)).toBe(false);
    expect(hasRoomMismatch(request, undefined)).toBe(false);
    expect(checkBookingAvailability(request, room, sampleBookings).available).toBe(true);
    expect(reasonCodeFor(request, room, sampleBookings)).toBe('AVAILABLE');
  });
});

describe('F2 - fixtures are frozen', () => {
  it('freezes the arrays and their entries', () => {
    expect(Object.isFrozen(sampleRooms)).toBe(true);
    expect(Object.isFrozen(sampleBookings)).toBe(true);
    expect(Object.isFrozen(sampleBookings[0])).toBe(true);
    expect(Object.isFrozen(sampleRooms[0])).toBe(true);
  });

  it('rejects an attempt to change the booking data', () => {
    expect(() => (sampleBookings as unknown as unknown[]).push({})).toThrow();
    expect(() => {
      (sampleBookings[0] as { end: number }).end = 0;
    }).toThrow();
    expect(sampleBookings).toHaveLength(8);
  });
});
