import { describe, it, expect } from 'vitest';
import type { Room } from '../types';
import {
  filterRooms,
  hasAllEquipment,
  isNarrowed,
  matchesCapacity,
} from './roomFilters';

const room = (overrides: Partial<Room>): Room => ({
  id: 'r-x',
  name: 'Room X',
  building: 'Block A',
  floor: 1,
  capacity: 30,
  type: 'Lab',
  status: 'Available',
  blocked: false,
  equipment: [],
  ...overrides,
});

const catalog: Room[] = [
  room({ id: 'r1', name: 'Engineering 101', building: 'Engineering Block', capacity: 120, equipment: ['projector', 'whiteboard'] }),
  room({ id: 'r2', name: 'CS Lab 1', building: 'IT Block', capacity: 50, type: 'Lab', equipment: ['projector', 'whiteboard', 'computers'] }),
  room({ id: 'r3', name: 'Library Study A', building: 'Library', capacity: 12, type: 'Study Room', equipment: ['whiteboard'] }),
  room({ id: 'r4', name: 'Main Auditorium', building: 'Main Building', capacity: 300, type: 'Auditorium', status: 'Reserved', equipment: ['projector', 'video-conference'] }),
];

describe('roomFilters (F1, F2, F5)', () => {
  it('F1: a room with exactly the requested capacity qualifies', () => {
    const target = room({ capacity: 40 });
    expect(matchesCapacity(target, 40)).toBe(true);
    expect(filterRooms([target], { attendees: 40 })).toHaveLength(1);
  });

  it('F1: one seat too few is rejected', () => {
    const target = room({ capacity: 39 });
    expect(matchesCapacity(target, 40)).toBe(false);
    expect(filterRooms([target], { attendees: 40 })).toHaveLength(0);
  });

  it('F1: no attendee requirement keeps every room', () => {
    expect(filterRooms(catalog, {})).toHaveLength(catalog.length);
    expect(filterRooms(catalog, { attendees: 0 })).toHaveLength(catalog.length);
  });

  it('F2: every selected item must be present, not just one', () => {
    expect(hasAllEquipment(room({ equipment: ['projector', 'whiteboard'] }), ['projector'])).toBe(true);
    expect(
      hasAllEquipment(room({ equipment: ['projector'] }), ['projector', 'whiteboard']),
    ).toBe(false);
  });

  it('F2: an empty requirement matches a room without equipment', () => {
    expect(hasAllEquipment(room({ equipment: [] }), [])).toBe(true);
    expect(filterRooms(catalog, { requiredEquipment: [] })).toHaveLength(catalog.length);
  });

  it('F1 + F2 combined narrows to one room', () => {
    const result = filterRooms(catalog, {
      attendees: 60,
      requiredEquipment: ['projector', 'video-conference'],
    });
    expect(result.map((r) => r.id)).toEqual(['r4']);
  });

  it('F5: an impossible combination returns an empty list, not a fallback', () => {
    const result = filterRooms(catalog, {
      attendees: 500,
      requiredEquipment: ['computers'],
    });
    expect(result).toEqual([]);
    expect(isNarrowed({ attendees: 500 })).toBe(true);
  });

  it('F5: the default criteria are not "narrowed", so an empty catalog is distinguishable', () => {
    expect(isNarrowed({})).toBe(false);
    expect(isNarrowed({ requiredEquipment: ['projector'] })).toBe(true);
  });

  it('keeps the existing browse filters working together', () => {
    const result = filterRooms(catalog, { building: 'IT Block', type: 'Lab', status: 'Available' });
    expect(result.map((r) => r.id)).toEqual(['r2']);
    expect(filterRooms(catalog, { query: 'library' }).map((r) => r.id)).toEqual(['r3']);
  });

  it('never mutates the catalog and returns a new array', () => {
    const snapshot = JSON.stringify(catalog);
    const result = filterRooms(catalog, { attendees: 100 });
    expect(result).not.toBe(catalog);
    expect(JSON.stringify(catalog)).toBe(snapshot);
  });
});
