import type { Room, Booking } from '../types';

const roomsData: Room[] = [
  { id: 'r1',  name: 'Engineering 101',   building: 'Engineering Block', floor: 1, capacity: 120, type: 'Lecture Hall',  status: 'Available', blocked: false, equipment: ['projector', 'whiteboard'] },
  { id: 'r2',  name: 'Engineering 204',   building: 'Engineering Block', floor: 2, capacity: 60,  type: 'Lab',           status: 'Occupied',  blocked: false, equipment: ['whiteboard', 'computers'] },
  { id: 'r3',  name: 'Science 310',       building: 'Science Block',     floor: 3, capacity: 40,  type: 'Seminar Room',  status: 'Available', blocked: false, equipment: ['projector', 'whiteboard'] },
  { id: 'r4',  name: 'Main Auditorium',   building: 'Main Building',     floor: 1, capacity: 300, type: 'Auditorium',    status: 'Reserved',  blocked: false, equipment: ['projector', 'video-conference'] },
  { id: 'r5',  name: 'Library Study A',   building: 'Library',           floor: 2, capacity: 12,  type: 'Study Room',    status: 'Available', blocked: false, equipment: ['whiteboard'] },
  { id: 'r6',  name: 'Library Study B',   building: 'Library',           floor: 2, capacity: 8,   type: 'Study Room',    status: 'Occupied',  blocked: false, equipment: [] },
  { id: 'r7',  name: 'CS Lab 1',          building: 'IT Block',          floor: 1, capacity: 50,  type: 'Lab',           status: 'Available', blocked: false, equipment: ['projector', 'whiteboard', 'computers'] },
  { id: 'r8',  name: 'CS Lab 2',          building: 'IT Block',          floor: 1, capacity: 50,  type: 'Lab',           status: 'Occupied',  blocked: false, equipment: ['projector', 'whiteboard', 'computers'] },
  { id: 'r9',  name: 'Business 105',      building: 'Business Block',    floor: 1, capacity: 80,  type: 'Lecture Hall',  status: 'Available', blocked: false, equipment: ['projector', 'whiteboard'] },
  { id: 'r10', name: 'Business 210',      building: 'Business Block',    floor: 2, capacity: 35,  type: 'Seminar Room',  status: 'Reserved',  blocked: false, equipment: ['projector', 'whiteboard'] },
  { id: 'r11', name: 'Arts Studio 3',     building: 'Arts Block',        floor: 3, capacity: 25,  type: 'Seminar Room',  status: 'Available', blocked: false, equipment: ['whiteboard'] },
  { id: 'r12', name: 'Robotics Lab',      building: 'Engineering Block', floor: 4, capacity: 30,  type: 'Lab',           status: 'Reserved',  blocked: true,  equipment: ['projector', 'whiteboard', 'computers'] },
];

const bookingsData: Booking[] = [
  { id: 'b1',  roomId: 'r1',  start: 540,  end: 600  },
  { id: 'b2',  roomId: 'r1',  start: 660,  end: 750  },
  { id: 'b3',  roomId: 'r3',  start: 480,  end: 540  },
  { id: 'b4',  roomId: 'r7',  start: 600,  end: 720  },
  { id: 'b5',  roomId: 'r9',  start: 840,  end: 930  },
  { id: 'b6',  roomId: 'r2',  start: 540,  end: 660  },
  { id: 'b7',  roomId: 'r5',  start: 720,  end: 780  },
  { id: 'b8',  roomId: 'r11', start: 900,  end: 960  },
];

// FIX (Assignment #06, review finding F2): the fixtures are the acceptance contract.
// Freezing them turns "nobody mutates the sample data" from a convention into a
// runtime guarantee, so a test or a component cannot change AC5 by accident.
roomsData.forEach((room) => Object.freeze(room));
bookingsData.forEach((booking) => Object.freeze(booking));

export const sampleRooms: Room[] = Object.freeze(roomsData) as unknown as Room[];
export const sampleBookings: Booking[] = Object.freeze(bookingsData) as unknown as Booking[];