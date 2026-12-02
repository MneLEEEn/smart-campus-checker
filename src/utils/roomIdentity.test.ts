import { describe, it, expect } from 'vitest';
import { checkBookingAvailability } from './bookingValidation';
import type { Room, Booking } from '../types';

const roomA: Room = {
  id: 'room-a',
  name: 'Room A',
  building: 'Block A',
  floor: 1,
  capacity: 30,
  type: 'Lab',
  status: 'Available',
  blocked: false,
  equipment: ['projector'],
};

const roomB: Room = {
  id: 'room-b',
  name: 'Room B (blocked)',
  building: 'Block B',
  floor: 2,
  capacity: 20,
  type: 'Study Room',
  status: 'Reserved',
  blocked: true,
  equipment: [],
};

const bookings: Booking[] = [{ id: 'b1', roomId: 'room-a', start: 540, end: 600 }];

describe('room identity guard (R-01)', () => {
  it('refuses to decide when the room object belongs to another room', () => {
    const result = checkBookingAvailability(
      { roomId: 'room-a', start: 600, end: 660, currentTime: 480 },
      roomB,
      bookings,
    );
    expect(result.available).toBe(false);
    expect(result.reasons.join(' ')).toMatch(/match/i);
  });

  it('still decides normally when the room object matches the request', () => {
    const result = checkBookingAvailability(
      { roomId: 'room-a', start: 600, end: 660, currentTime: 480 },
      roomA,
      bookings,
    );
    expect(result.available).toBe(true);
  });

  it('still works when no room object is supplied', () => {
    const result = checkBookingAvailability(
      { roomId: 'room-a', start: 540, end: 600, currentTime: 480 },
      undefined,
      bookings,
    );
    expect(result.available).toBe(false);
    expect(result.reasons.join(' ')).toMatch(/overlap/i);
  });
});
