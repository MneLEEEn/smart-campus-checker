import { Check, Lock, Clock, DoorOpen } from 'lucide-react';
import type { Room } from '../types';

interface StatsBarProps {
  rooms: Room[];
}

export default function StatsBar({ rooms }: StatsBarProps) {
  const total = rooms.length;
  const available = rooms.filter((r) => r.status === 'Available').length;
  const occupied = rooms.filter((r) => r.status === 'Occupied').length;
  const reserved = rooms.filter((r) => r.status === 'Reserved').length;

  const stats = [
    { label: 'Total Rooms',  value: total,     icon: DoorOpen, color: 'text-sky-600',    bg: 'bg-sky-50' },
    { label: 'Available',    value: available, icon: Check,     color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Occupied',     value: occupied,  icon: Lock,      color: 'text-rose-600',   bg: 'bg-rose-50' },
    { label: 'Reserved',     value: reserved,  icon: Clock,     color: 'text-amber-600',  bg: 'bg-amber-50' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.bg}`}>
                <Icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 leading-none">{s.value}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{s.label}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
