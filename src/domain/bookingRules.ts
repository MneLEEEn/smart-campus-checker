import type { Booking } from '../types';

/** Longest booking the campus allows (AC2). */
export const MAX_DURATION_MINUTES = 120;

/** Minutes in one campus day, 00:00 - 24:00 (AC1). */
export const MINUTES_IN_DAY = 1440;

export interface Interval {
  start: number;
  end: number;
}

export interface RoomState {
  blocked?: boolean;
}

/** Why a request was rejected. Messages are built once, in the composer. */
export type RuleCode =
  | 'ROOM_BLOCKED'
  | 'START_BEFORE_DAY'
  | 'END_AFTER_DAY'
  | 'END_NOT_AFTER_START'
  | 'START_NOT_IN_FUTURE'
  | 'TOO_LONG'
  | 'OVERLAP';

export interface Violation {
  code: RuleCode;
  /** Set for OVERLAP: the booking the request collides with. */
  booking?: Booking;
  /** Set for TOO_LONG: the requested duration in minutes. */
  duration?: number;
  /** Set for START_NOT_IN_FUTURE: the clock the request was checked against. */
  currentTime?: number;
}

/** The interval itself is sane: inside the day and not empty or reversed. */
export function isWellFormed(interval: Interval): boolean {
  return (
    interval.start >= 0 &&
    interval.end <= MINUTES_IN_DAY &&
    interval.start < interval.end
  );
}

/** AC1: a request must start strictly after the current time. */
export function startsInFuture(interval: Interval, currentTime: number): boolean {
  return interval.start > currentTime;
}

/** AC4: half-open intervals, so a shared endpoint is not an overlap. */
export function overlaps(interval: Interval, booking: Booking): boolean {
  return interval.start < booking.end && interval.end > booking.start;
}

/** Bookings that belong to the room being checked. */
export function bookingsForRoom(bookings: Booking[], roomId: string): Booking[] {
  return bookings.filter((booking) => booking.roomId === roomId);
}

export function findOverlaps(interval: Interval, bookings: Booking[], roomId: string): Booking[] {
  return bookingsForRoom(bookings, roomId).filter((booking) => overlaps(interval, booking));
}

/** AC2: the requested duration must not exceed the campus limit. */
export function exceedsMaxDuration(interval: Interval): boolean {
  return interval.end - interval.start > MAX_DURATION_MINUTES;
}

/** AC3: a blocked room cannot be booked at all. */
export function isRoomBlocked(room?: RoomState): boolean {
  return room?.blocked === true;
}
