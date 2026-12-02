import type { Room, Booking } from '../types';
import { minutesToLabel } from './time';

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

export function checkBookingAvailability(
  request: BookingRequest,
  room: Room | undefined,
  bookings: Booking[],
): BookingCheckResult {
  const reasons: string[] = [];
  const { start, end, currentTime } = request;

  // AC3: blocked room — independent of the interval
  if (room?.blocked) {
    reasons.push('This room is blocked for maintenance and cannot be booked.');
  }

  // AC1: 0 ≤ start < end ≤ 1440 and start must be after current time
  if (start < 0) {
    reasons.push('Start time cannot be before 00:00.');
  }
  if (end > 1440) {
    reasons.push('End time cannot be after 24:00.');
  }
  if (start >= end) {
    reasons.push('Start time must be before end time.');
  }
  if (start <= currentTime) {
    reasons.push(`Start time must be after the current time (${minutesToLabel(currentTime)}).`);
  }

  const intervalValid = start >= 0 && end <= 1440 && start < end && start > currentTime;

  if (intervalValid) {
    // AC2: booking must not exceed 120 minutes
    const duration = end - start;
    if (duration > 120) {
      reasons.push(`Booking exceeds the 120-minute limit (requested ${duration} minutes).`);
    }

    // AC4: no overlap with existing bookings
    bookings.sort((a, b) => a.start - b.start);
    const roomBookings = bookings.filter((b) => b.roomId === request.roomId);
    for (const b of roomBookings) {
      if (start <= b.end && end >= b.start) {
        reasons.push(`Overlaps an existing booking (${minutesToLabel(b.start)} – ${minutesToLabel(b.end)}).`);
      }
    }
  }

  return { available: reasons.length === 0, reasons };
}
