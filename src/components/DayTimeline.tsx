import type { Booking } from '../types';
import { minutesToLabel } from '../utils/time';

interface DayTimelineProps {
  bookings: Booking[];
  candidate: { start: number; end: number } | null;
  blocked: boolean;
}

const hourMarks = [0, 360, 720, 1080, 1440];

export default function DayTimeline({ bookings, candidate, blocked }: DayTimelineProps) {
  return (
    <div>
      <div className="relative h-10 w-full overflow-hidden rounded-lg bg-slate-100 ring-1 ring-inset ring-slate-200">
        {blocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-200/80 text-xs font-medium text-slate-500">
            Blocked
          </div>
        )}
        {!blocked && bookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-0 h-full bg-rose-300/80"
            style={{
              left: `${(b.start / 1440) * 100}%`,
              width: `${((b.end - b.start) / 1440) * 100}%`,
            }}
            title={`${minutesToLabel(b.start)} – ${minutesToLabel(b.end)}`}
          />
        ))}
        {!blocked && candidate && candidate.start < candidate.end && (
          <div
            className="absolute top-0 h-full border-2 border-sky-500 bg-sky-400/30"
            style={{
              left: `${(Math.max(0, candidate.start) / 1440) * 100}%`,
              width: `${(Math.min(1440, candidate.end) - Math.max(0, candidate.start)) / 1440 * 100}%`,
            }}
          />
        )}
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] font-medium text-slate-400">
        {hourMarks.map((m) => (
          <span key={m}>{minutesToLabel(m)}</span>
        ))}
      </div>
    </div>
  );
}
