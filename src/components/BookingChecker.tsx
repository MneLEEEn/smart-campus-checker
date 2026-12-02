import { useState, useMemo, useEffect } from 'react';
import { CalendarCheck, CheckCircle2, XCircle, Clock, Ban, Users } from 'lucide-react';
import type { Room, Booking } from '../types';
import { timeToMinutes, minutesToLabel, minutesToTime } from '../utils/time';
import { checkBookingAvailability, reasonCodeFor, type BookingCheckResult } from '../utils/bookingValidation';
import { bookingsForRoom } from '../domain/bookingRules';
import DayTimeline from './DayTimeline';
import ExplanationPanel from './ExplanationPanel';

interface BookingCheckerProps {
  rooms: Room[];
  bookings: Booking[];
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition-colors focus:border-sky-400 focus:ring-2 focus:ring-sky-100';
const labelClass = 'mb-1.5 block text-xs font-semibold text-slate-500 uppercase tracking-wide';

export default function BookingChecker({ rooms, bookings }: BookingCheckerProps) {
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? '');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [currentTime, setCurrentTime] = useState('08:00');
  const [hasChecked, setHasChecked] = useState(false);

  // When a filter removes the selected room, fall back to the first remaining one.
  useEffect(() => {
    if (rooms.length > 0 && !rooms.some((room) => room.id === roomId)) {
      setRoomId(rooms[0].id);
    }
  }, [rooms, roomId]);

  const selectedRoom = useMemo(() => rooms.find((r) => r.id === roomId), [rooms, roomId]);
  const roomBookings = useMemo(() => bookingsForRoom(bookings, roomId), [bookings, roomId]);

  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);
  const currentMin = timeToMinutes(currentTime);

  // F4: the result is derived from the current room and times, so changing the room
  // (or a filter that swaps the room) refreshes the banner instead of leaving it stale.
  const result: BookingCheckResult | null = useMemo(() => {
    if (!hasChecked || !selectedRoom) return null;
    return checkBookingAvailability(
      { roomId, start: startMin, end: endMin, currentTime: currentMin },
      selectedRoom,
      bookings,
    );
  }, [hasChecked, roomId, startMin, endMin, currentMin, selectedRoom, bookings]);

  const applyDuration = (minutes: number) => {
    setEndTime(minutesToTime(startMin + minutes));
  };

  if (rooms.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm font-semibold text-slate-700">No room matches the current filters</p>
        <p className="mt-1 text-sm text-slate-500">
          Relax the attendees or equipment filters to choose a room and check its availability.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
          <CalendarCheck className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Check Room Availability</h2>
          <p className="text-xs text-slate-500">Test a booking request against campus rules</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-4">
          <label className={labelClass} htmlFor="room-select">
            Room ({rooms.length} matching)
          </label>
          <select
            id="room-select"
            className={inputClass}
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} — {r.building} · {r.capacity} seats{r.blocked ? ' (Blocked)' : ''}
              </option>
            ))}
          </select>
          {selectedRoom && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Users className="h-3.5 w-3.5" />
              {selectedRoom.capacity} seats ·{' '}
              {selectedRoom.equipment.length > 0
                ? selectedRoom.equipment.join(', ')
                : 'no equipment listed'}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor="start-time">Start Time</label>
          <input id="start-time" type="time" className={inputClass} value={startTime} onChange={(e) => setStartTime(e.target.value)} />
        </div>

        <div>
          <label className={labelClass} htmlFor="end-time">End Time</label>
          <input id="end-time" type="time" className={inputClass} value={endTime} onChange={(e) => setEndTime(e.target.value)} />
        </div>

        <div>
          <label className={labelClass} htmlFor="current-time">
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> Current Time</span>
          </label>
          <input id="current-time" type="time" className={inputClass} value={currentTime} onChange={(e) => setCurrentTime(e.target.value)} />
        </div>

        <div className="flex flex-col justify-end">
          <label className={labelClass}>Quick Duration</label>
          <div className="flex flex-wrap gap-2">
            {[30, 60, 90, 120].map((d) => (
              <button
                key={d}
                onClick={() => applyDuration(d)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
              >
                {d}m
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-5">
        <p className="mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">
          Day Overview — {selectedRoom?.name}
        </p>
        <DayTimeline
          bookings={roomBookings}
          candidate={{ start: startMin, end: endMin }}
          blocked={selectedRoom?.blocked ?? false}
        />
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-rose-300/80" /> Existing bookings
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border-2 border-sky-500 bg-sky-400/30" /> Your request
          </span>
        </div>
      </div>

      {/* Action button */}
      <button
        onClick={() => setHasChecked(true)}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-700 sm:w-auto"
      >
        <CalendarCheck className="h-4 w-4" />
        Check Availability
      </button>

      {/* Result — AC5: decision without modifying booking data */}
      {result && (
        <div
          data-testid="availability-result"
          className={`mt-4 rounded-xl border p-4 ${
            result.available
              ? 'border-emerald-200 bg-emerald-50'
              : 'border-rose-200 bg-rose-50'
          }`}
        >
          <div className="flex items-start gap-3">
            {result.available ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
            )}
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-bold ${result.available ? 'text-emerald-700' : 'text-rose-700'}`}>
                {result.available ? 'Available' : 'Unavailable'}
              </p>
              {result.available ? (
                <p className="mt-1 text-sm text-emerald-600">
                  {selectedRoom?.name} is available from {minutesToLabel(startMin)} to {minutesToLabel(endMin)}.
                  No existing bookings were modified.
                </p>
              ) : (
                <ul className="mt-1.5 space-y-1">
                  {result.reasons.map((reason, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-rose-600">
                      <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Optional explanation (Practice #11). Text only: the decision above stays authoritative. */}
      {result && selectedRoom && (
        <ExplanationPanel
          input={{
            roomLabel: selectedRoom.name,
            startLabel: minutesToLabel(startMin),
            endLabel: minutesToLabel(endMin),
            isAvailable: result.available,
            reasonCode: reasonCodeFor(
              { roomId, start: startMin, end: endMin, currentTime: currentMin },
              selectedRoom,
              bookings,
            ),
          }}
        />
      )}

      {/* Existing bookings list */}
      {roomBookings.length > 0 && !selectedRoom?.blocked && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Existing Bookings
          </p>
          <div className="flex flex-wrap gap-2">
            {roomBookings.map((b) => (
              <span
                key={b.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600"
              >
                <Clock className="h-3 w-3 text-slate-400" />
                {minutesToLabel(b.start)} – {minutesToLabel(b.end)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
