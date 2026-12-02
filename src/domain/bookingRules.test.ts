import { describe, expect, it } from 'vitest';
import {
  bookingsForRoom,
  exceedsMaxDuration,
  findOverlaps,
  isRoomBlocked,
  isWellFormed,
  overlaps,
  startsInFuture,
  MAX_DURATION_MINUTES,
  MINUTES_IN_DAY,
} from './bookingRules';
import type { Booking } from '../types';

const at = (start: number, end: number, roomId = 'room-1'): Booking => ({
  id: `${roomId}-${start}-${end}`,
  roomId,
  start,
  end,
});

describe('bookingRules (pure predicates)', () => {
  it('treats a shared endpoint as "not overlapping" in both directions (AC4)', () => {
    expect(overlaps({ start: 660, end: 720 }, at(600, 660))).toBe(false);
    expect(overlaps({ start: 540, end: 600 }, at(600, 660))).toBe(false);
  });

  it('detects a real overlap (AC4)', () => {
    expect(overlaps({ start: 630, end: 690 }, at(600, 660))).toBe(true);
    expect(overlaps({ start: 600, end: 660 }, at(600, 660))).toBe(true);
    expect(overlaps({ start: 570, end: 690 }, at(600, 660))).toBe(true);
  });

  it('flags a degenerate interval as overlapping, so AC1 must reject it first', () => {
    // 630-630 touches the inside of 600-660; the rule is geometric and does not
    // special-case empty intervals. The composer rejects start >= end before it
    // ever asks about overlaps, which is why T03 still passes.
    expect(overlaps({ start: 630, end: 630 }, at(600, 660))).toBe(true);
    expect(isWellFormed({ start: 630, end: 630 })).toBe(false);
  });

  it('accepts exactly the maximum duration and rejects one more minute (AC2)', () => {
    expect(exceedsMaxDuration({ start: 720, end: 720 + MAX_DURATION_MINUTES })).toBe(false);
    expect(exceedsMaxDuration({ start: 720, end: 721 + MAX_DURATION_MINUTES })).toBe(true);
  });

  it('rejects intervals that are empty, reversed or outside the day (AC1)', () => {
    expect(isWellFormed({ start: 720, end: 720 })).toBe(false);
    expect(isWellFormed({ start: 750, end: 720 })).toBe(false);
    expect(isWellFormed({ start: -10, end: 60 })).toBe(false);
    expect(isWellFormed({ start: 1380, end: MINUTES_IN_DAY + 1 })).toBe(false);
    expect(isWellFormed({ start: 0, end: MINUTES_IN_DAY })).toBe(true);
  });

  it('requires a start strictly after the current time (AC1)', () => {
    expect(startsInFuture({ start: 540, end: 600 }, 540)).toBe(false);
    expect(startsInFuture({ start: 541, end: 600 }, 540)).toBe(true);
  });

  it('keeps bookings scoped to the requested room (AC4)', () => {
    const bookings = [at(600, 660, 'room-1'), at(600, 660, 'room-2')];
    expect(bookingsForRoom(bookings, 'room-2')).toHaveLength(1);
    expect(findOverlaps({ start: 600, end: 660 }, bookings, 'room-2')).toHaveLength(1);
    expect(findOverlaps({ start: 600, end: 660 }, bookings, 'room-3')).toHaveLength(0);
  });

  it('reports a blocked room regardless of the interval (AC3)', () => {
    expect(isRoomBlocked({ blocked: true })).toBe(true);
    expect(isRoomBlocked({ blocked: false })).toBe(false);
    expect(isRoomBlocked(undefined)).toBe(false);
  });
});
