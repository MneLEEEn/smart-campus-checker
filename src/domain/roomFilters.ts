import type {
  AvailabilityStatus,
  Equipment,
  Room,
  RoomType,
} from '../types';

/** Everything the catalog can be narrowed by (F1, F2 and the existing browse filters). */
export interface RoomCriteria {
  /** Number of people who need seats (F1). */
  attendees?: number;
  /** Items that must all be present (F2) — an AND filter, not OR. */
  requiredEquipment?: Equipment[];
  query?: string;
  building?: string;
  type?: RoomType | 'All';
  status?: AvailabilityStatus | 'All';
}

/** F1: a room qualifies when its capacity is greater than or equal to the request. */
export function matchesCapacity(room: Room, attendees: number | undefined): boolean {
  if (attendees === undefined || attendees <= 0) return true;
  return room.capacity >= attendees;
}

/** F2: every required item must be present; an empty requirement matches everything. */
export function hasAllEquipment(room: Room, required: Equipment[] | undefined): boolean {
  if (!required || required.length === 0) return true;
  return required.every((item) => room.equipment.includes(item));
}

function matchesQuery(room: Room, query: string | undefined): boolean {
  if (!query) return true;
  const needle = query.toLowerCase();
  return (
    room.name.toLowerCase().includes(needle) ||
    room.building.toLowerCase().includes(needle)
  );
}

/**
 * The single filtering decision used by the UI. Pure: it never mutates the catalog
 * and returns a new array, so the same function can be tested without React.
 */
export function filterRooms(rooms: Room[], criteria: RoomCriteria = {}): Room[] {
  return rooms.filter(
    (room) =>
      matchesCapacity(room, criteria.attendees) &&
      hasAllEquipment(room, criteria.requiredEquipment) &&
      matchesQuery(room, criteria.query) &&
      (!criteria.building || criteria.building === 'All' || room.building === criteria.building) &&
      (!criteria.type || criteria.type === 'All' || room.type === criteria.type) &&
      (!criteria.status || criteria.status === 'All' || room.status === criteria.status),
  );
}

/** True when the criteria are narrow enough that an empty result is a real answer, not a default. */
export function isNarrowed(criteria: RoomCriteria): boolean {
  return Boolean(
    criteria.query ||
      (criteria.attendees ?? 0) > 0 ||
      (criteria.requiredEquipment?.length ?? 0) > 0 ||
      (criteria.building && criteria.building !== 'All') ||
      (criteria.type && criteria.type !== 'All') ||
      (criteria.status && criteria.status !== 'All'),
  );
}
