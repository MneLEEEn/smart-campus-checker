export type RoomType = 'Lecture Hall' | 'Lab' | 'Seminar Room' | 'Auditorium' | 'Study Room';

export type AvailabilityStatus = 'Available' | 'Occupied' | 'Reserved';

/** Everything a room can be equipped with. The catalog stores a list, not booleans. */
export type Equipment = 'projector' | 'whiteboard' | 'computers' | 'video-conference';

export interface Room {
  id: string;
  name: string;
  building: string;
  floor: number;
  capacity: number;
  type: RoomType;
  status: AvailabilityStatus;
  blocked: boolean;
  equipment: Equipment[];
}

export interface Booking {
  id: string;
  roomId: string;
  start: number;
  end: number;
}
