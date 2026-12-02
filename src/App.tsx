import { useMemo, useState } from 'react';
import { Building2, RotateCcw, LayoutGrid } from 'lucide-react';
import type { AvailabilityStatus, Equipment, RoomType } from './types';
import { sampleRooms, sampleBookings } from './data/rooms';
import RoomCard from './components/RoomCard';
import FilterBar from './components/FilterBar';
import StatsBar from './components/StatsBar';
import BookingChecker from './components/BookingChecker';
import { filterRooms, isNarrowed } from './domain/roomFilters';

const roomTypes: RoomType[] = ['Lecture Hall', 'Lab', 'Seminar Room', 'Auditorium', 'Study Room'];

export default function App() {
  const [query, setQuery] = useState('');
  const [building, setBuilding] = useState('All');
  const [type, setType] = useState<RoomType | 'All'>('All');
  const [status, setStatus] = useState<AvailabilityStatus | 'All'>('All');
  const [attendees, setAttendees] = useState(0);
  const [requiredEquipment, setRequiredEquipment] = useState<Equipment[]>([]);

  const buildings = useMemo(
    () => Array.from(new Set(sampleRooms.map((r) => r.building))).sort(),
    [],
  );

  const criteria = useMemo(
    () => ({ query, building, type, status, attendees, requiredEquipment }),
    [query, building, type, status, attendees, requiredEquipment],
  );

  const filteredRooms = useMemo(() => filterRooms(sampleRooms, criteria), [criteria]);
  const narrowed = isNarrowed(criteria);

  const resetFilters = () => {
    setQuery('');
    setBuilding('All');
    setType('All');
    setStatus('All');
    setAttendees(0);
    setRequiredEquipment([]);
  };

  const toggleEquipment = (item: Equipment) => {
    setRequiredEquipment((current) =>
      current.includes(item) ? current.filter((i) => i !== item) : [...current, item],
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900 sm:text-xl">Smart Campus</h1>
                <p className="text-xs text-slate-500 sm:text-sm">Room Availability Checker</p>
              </div>
            </div>
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Booking Checker — implements AC1–AC6 for the rooms that match the filters */}
        <BookingChecker rooms={filteredRooms} bookings={sampleBookings} />

        {/* Stats */}
        <div className="mt-8">
          <StatsBar rooms={sampleRooms} />
        </div>

        {/* Browse section */}
        <div className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-slate-400" />
            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Browse All Rooms</h2>
          </div>
          <FilterBar
            query={query}
            onQueryChange={setQuery}
            building={building}
            onBuildingChange={setBuilding}
            type={type}
            onTypeChange={setType}
            status={status}
            onStatusChange={setStatus}
            attendees={attendees}
            onAttendeesChange={setAttendees}
            requiredEquipment={requiredEquipment}
            onToggleEquipment={toggleEquipment}
            buildings={buildings}
            types={roomTypes}
          />
        </div>

        {/* Room grid */}
        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-slate-500" data-testid="room-count">
              Showing <span className="font-semibold text-slate-700">{filteredRooms.length}</span> of {sampleRooms.length} rooms
            </p>
          </div>

          {filteredRooms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <p className="text-slate-500">No rooms match your filters.</p>
              <p className="mt-1 text-sm text-slate-400">
                {narrowed
                  ? 'Try a smaller group, fewer required items, or another building.'
                  : 'The catalog is empty.'}
              </p>
              <button onClick={resetFilters} className="mt-4 text-sm font-medium text-sky-600 hover:text-sky-700">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>

        <footer className="mt-10 border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
          Fictional sample data for demonstration purposes only.
        </footer>
      </main>
    </div>
  );
}

