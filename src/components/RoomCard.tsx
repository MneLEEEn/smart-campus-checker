import { Users, MapPin, Monitor, Projector, PenLine, Check, Clock, Lock, Ban, Video } from 'lucide-react';
import type { AvailabilityStatus, Equipment, Room } from '../types';

interface RoomCardProps {
  room: Room;
}

const statusConfig: Record<AvailabilityStatus, {
  badge: string;
  dot: string;
  ring: string;
  icon: typeof Check;
}> = {
  Available: { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500', ring: 'hover:ring-emerald-300', icon: Check },
  Occupied:   { badge: 'bg-rose-50 text-rose-700 border-rose-200',           dot: 'bg-rose-500',    ring: 'hover:ring-rose-300',    icon: Lock },
  Reserved:   { badge: 'bg-amber-50 text-amber-700 border-amber-200',        dot: 'bg-amber-500',   ring: 'hover:ring-amber-300',   icon: Clock },
};

export const equipmentLabels: Record<Equipment, string> = {
  projector: 'Projector',
  whiteboard: 'Whiteboard',
  computers: 'Computers',
  'video-conference': 'Video conference',
};

const equipmentIcons: Record<Equipment, typeof Projector> = {
  projector: Projector,
  whiteboard: PenLine,
  computers: Monitor,
  'video-conference': Video,
};

export default function RoomCard({ room }: RoomCardProps) {
  const cfg = statusConfig[room.status];
  const StatusIcon = cfg.icon;

  return (
    <div className={`group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:ring-2 ${cfg.ring}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-slate-900 truncate">{room.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{room.building} · Floor {room.floor}</span>
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${cfg.badge}`}>
            <StatusIcon className="h-3 w-3" />
            {room.status}
          </span>
          {room.blocked && (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
              <Ban className="h-3 w-3" />
              Blocked
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-4 w-4 text-slate-400" />
          {room.capacity} seats
        </span>
        <span className="text-slate-300">·</span>
        <span className="font-medium text-slate-500">{room.type}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {room.equipment.length === 0 && (
          <span className="text-xs text-slate-400">No equipment listed</span>
        )}
        {room.equipment.map((item) => {
          const Icon = equipmentIcons[item];
          return (
            <span
              key={item}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-xs text-slate-600"
            >
              <Icon className="h-3.5 w-3.5" />
              {equipmentLabels[item]}
            </span>
          );
        })}
      </div>
    </div>
  );
}
