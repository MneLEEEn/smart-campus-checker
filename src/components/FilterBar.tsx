import { Search, SlidersHorizontal, Users } from 'lucide-react';
import type { AvailabilityStatus, Equipment, RoomType } from '../types';
import { equipmentLabels } from './RoomCard';

interface FilterBarProps {
  query: string;
  onQueryChange: (v: string) => void;
  building: string;
  onBuildingChange: (v: string) => void;
  type: RoomType | 'All';
  onTypeChange: (v: RoomType | 'All') => void;
  status: AvailabilityStatus | 'All';
  onStatusChange: (v: AvailabilityStatus | 'All') => void;
  attendees: number;
  onAttendeesChange: (v: number) => void;
  requiredEquipment: Equipment[];
  onToggleEquipment: (item: Equipment) => void;
  buildings: string[];
  types: RoomType[];
}

const allTypes: (RoomType | 'All')[] = ['All', 'Lecture Hall', 'Lab', 'Seminar Room', 'Auditorium', 'Study Room'];
const allStatuses: (AvailabilityStatus | 'All')[] = ['All', 'Available', 'Occupied', 'Reserved'];
const allEquipment: Equipment[] = ['projector', 'whiteboard', 'computers', 'video-conference'];

const selectClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-colors focus:border-sky-400 focus:ring-2 focus:ring-sky-100';

export default function FilterBar(props: FilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={props.query}
            onChange={(e) => props.onQueryChange(e.target.value)}
            placeholder="Search by room name or building…"
            aria-label="Search rooms"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-700 outline-none transition-colors placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500" htmlFor="filter-building">Building</label>
            <select id="filter-building" className={selectClass} value={props.building} onChange={(e) => props.onBuildingChange(e.target.value)}>
              <option value="All">All buildings</option>
              {props.buildings.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500" htmlFor="filter-type">Room Type</label>
            <select id="filter-type" className={selectClass} value={props.type} onChange={(e) => props.onTypeChange(e.target.value as RoomType | 'All')}>
              {allTypes.map((t) => (
                <option key={t} value={t}>{t === 'All' ? 'All types' : t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500" htmlFor="filter-status">Availability</label>
            <select id="filter-status" className={selectClass} value={props.status} onChange={(e) => props.onStatusChange(e.target.value as AvailabilityStatus | 'All')}>
              {allStatuses.map((s) => (
                <option key={s} value={s}>{s === 'All' ? 'All statuses' : s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-500" htmlFor="filter-attendees">
              <Users className="h-3 w-3" />
              Attendees
            </label>
            <input
              id="filter-attendees"
              type="number"
              min={0}
              max={300}
              step={5}
              value={props.attendees}
              onChange={(e) => props.onAttendeesChange(Math.max(0, Number(e.target.value) || 0))}
              className={selectClass}
            />
          </div>
        </div>

        <div>
          <p className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-500">
            <SlidersHorizontal className="h-3 w-3" />
            Required equipment (all selected items must be present)
          </p>
          <div className="flex flex-wrap gap-2">
            {allEquipment.map((item) => {
              const active = props.requiredEquipment.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => props.onToggleEquipment(item)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-sky-300 bg-sky-50 text-sky-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-600'
                  }`}
                >
                  {equipmentLabels[item]}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
