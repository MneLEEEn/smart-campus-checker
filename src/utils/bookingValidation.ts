import type { Room, Booking } from '../types';
import type { ReasonCode } from '../domain/explanationContract';
import { minutesToLabel } from './time';
import {
  exceedsMaxDuration,
  findOverlaps,
  isRoomBlocked,
  isWellFormed,
  startsInFuture,
  MAX_DURATION_MINUTES,
  MINUTES_IN_DAY,
  type Interval,
  type Violation,
} from '../domain/bookingRules';

export interface BookingRequest {
  roomId: string;
  start: number;
  end: number;
  currentTime: number;
}

export interface BookingCheckResult {
  available: boolean;
  reasons: string[];
}

/**
 * Collects the violated rules in reporting order. The rules themselves live in
 * src/domain/bookingRules.ts; this function only decides which rules apply.
 */
function evaluate(
  request: BookingRequest,
  room: Room | undefined,
  bookings: Booking[],
): Violation[] {
  const { start, end, currentTime } = request;
  const interval: Interval = { start, end };
  const violations: Violation[] = [];

  // AC3: a blocked room fails regardless of the interval
  if (isRoomBlocked(room)) {
    violations.push({ code: 'ROOM_BLOCKED' });
  }

  // AC1: interval sanity, then "not in the past"
  if (start < 0) {
    violations.push({ code: 'START_BEFORE_DAY' });
  }
  if (end > MINUTES_IN_DAY) {
    violations.push({ code: 'END_AFTER_DAY' });
  }
  if (start >= end) {
    violations.push({ code: 'END_NOT_AFTER_START' });
  }
  if (start <= currentTime) {
    violations.push({ code: 'START_NOT_IN_FUTURE', currentTime });
  }

  // AC2 and AC4 are only meaningful for a sane, future interval
  if (isWellFormed(interval) && startsInFuture(interval, currentTime)) {
    if (exceedsMaxDuration(interval)) {
      violations.push({ code: 'TOO_LONG', duration: end - start });
    }
    for (const booking of findOverlaps(interval, bookings, request.roomId)) {
      violations.push({ code: 'OVERLAP', booking });
    }
  }

  return violations;
}

/** Turns rule codes into the English copy the UI renders. */
function describe(violation: Violation): string {
  switch (violation.code) {
    case 'ROOM_BLOCKED':
      return 'This room is blocked for maintenance and cannot be booked.';
    case 'START_BEFORE_DAY':
      return 'Start time cannot be before 00:00.';
    case 'END_AFTER_DAY':
      return 'End time cannot be after 24:00.';
    case 'END_NOT_AFTER_START':
      return 'Start time must be before end time.';
    case 'START_NOT_IN_FUTURE':
      return `Start time must be after the current time (${minutesToLabel(violation.currentTime ?? 0)}).`;
    case 'TOO_LONG': {
      // Issue #1: state the limit, the requested duration and the required reduction,
      // so a 121-minute request tells the student exactly what to change.
      const requested = violation.duration ?? 0;
      const excess = Math.max(0, requested - MAX_DURATION_MINUTES);
      const unit = excess === 1 ? 'minute' : 'minutes';
      return (
        `A booking can be at most ${MAX_DURATION_MINUTES} minutes (2 hours). ` +
        `Your request is ${requested} minutes - shorten it by ${excess} ${unit} or more.`
      );
    }
    case 'OVERLAP': {
      const booking = violation.booking;
      return `Overlaps an existing booking (${minutesToLabel(booking?.start ?? 0)} – ${minutesToLabel(booking?.end ?? 0)}).`;
    }
  }
}

/**
 * The blocked flag comes from `room`, the bookings come from `request.roomId`.
 * A single predicate keeps the checker and the reason-code mapper in sync: if one
 * of them ever changes the rule, this is the only place to edit.
 */
export function hasRoomMismatch(request: BookingRequest, room: Room | undefined): boolean {
  return Boolean(room && room.id !== request.roomId);
}

export function checkBookingAvailability(
  request: BookingRequest,
  room: Room | undefined,
  bookings: Booking[],
): BookingCheckResult {
  if (hasRoomMismatch(request, room)) {
    return {
      available: false,
      reasons: ['Room data does not match the request. Reload the page and try again.'],
    };
  }

  const violations = evaluate(request, room, bookings);
  return {
    available: violations.length === 0,
    reasons: violations.map(describe),
  };
}

/**
 * Maps the deterministic decision to a single reason code for the explanation
 * feature. The rules stay authoritative; this is only a label.
 */
export function reasonCodeFor(
  request: BookingRequest,
  room: Room | undefined,
  bookings: Booking[],
): ReasonCode {
  if (hasRoomMismatch(request, room)) {
    return 'ROOM_MISMATCH';
  }

  const codes = evaluate(request, room, bookings).map((violation) => violation.code);
  if (codes.length === 0) return 'AVAILABLE';
  if (codes.includes('ROOM_BLOCKED')) return 'BLOCKED';
  if (codes.includes('OVERLAP')) return 'OVERLAP';
  if (codes.includes('TOO_LONG')) return 'TOO_LONG';
  if (codes.includes('START_NOT_IN_FUTURE')) return 'PAST_TIME';
  return 'INVALID_INTERVAL';
}
