export type Sensitivity = "Low" | "Medium" | "High";

export type GuestProfile = {
  id: string;
  fullName: string;
  bookingId: string;
  checkIn: string;
  checkOut: string;
  partySize: number;
  noise: Sensitivity;
  light: Sensitivity;
  crowd: Sensitivity;
  sleep: boolean;
  routine: Sensitivity;
  awayFromElevator: boolean;
  lowTraffic: boolean;
  floorPref: "Lower" | "Higher" | "Any";
  quietZone: boolean;
  minimalHousekeeping: boolean;
  notes?: string;
};

export type Room = {
  number: string;
  floor: number;
  occupancy: "Available" | "Occupied" | "Cleaning";
  noiseScore: number; // 0-100 (lower = quieter)
  lightExposure: number; // 0-100
  elevatorProximity: number; // 0-100 (lower = farther)
  corridorTraffic: number; // 0-100
  maintenanceRisk: number; // 0-100
  housekeepingActivity: number; // 0-100
  tags: string[];
};

export type Alert = {
  id: string;
  title: string;
  severity: "Low" | "Medium" | "High";
  affectedRooms: string[];
  timestamp: string;
  status: "Active" | "Resolved";
  description: string;
};

export type Assignment = {
  id: string;
  guestId: string;
  guestName: string;
  roomNumber: string;
  matchScore: number;
  reasons: string[];
  timestamp: string;
  status: "Confirmed" | "Reassigned";
};

const tagsFromRoom = (r: Omit<Room, "tags">): string[] => {
  const t: string[] = [];
  if (r.noiseScore < 30) t.push("Quiet Zone");
  if (r.lightExposure > 70) t.push("Bright Room");
  if (r.elevatorProximity > 70) t.push("Near Elevator");
  if (r.corridorTraffic < 30) t.push("Low Traffic");
  if (r.maintenanceRisk > 60) t.push("Maintenance Risk");
  if (r.floor >= 5 && r.corridorTraffic < 40) t.push("High Privacy");
  return t;
};

const r = (
  number: string,
  floor: number,
  occupancy: Room["occupancy"],
  noise: number,
  light: number,
  elev: number,
  traffic: number,
  maint: number,
  hk: number
): Room => {
  const base = {
    number,
    floor,
    occupancy,
    noiseScore: noise,
    lightExposure: light,
    elevatorProximity: elev,
    corridorTraffic: traffic,
    maintenanceRisk: maint,
    housekeepingActivity: hk,
  };
  return { ...base, tags: tagsFromRoom(base) };
};

export const initialRooms: Room[] = [
  r("201", 2, "Available", 22, 45, 30, 25, 10, 30),
  r("202", 2, "Occupied", 55, 80, 75, 65, 20, 55),
  r("203", 2, "Available", 28, 50, 35, 30, 15, 40),
  r("204", 2, "Available", 65, 70, 85, 75, 70, 60),
  r("301", 3, "Available", 18, 35, 25, 20, 65, 25),
  r("302", 3, "Occupied", 35, 60, 50, 45, 15, 50),
  r("303", 3, "Available", 24, 40, 30, 28, 12, 35),
  r("304", 3, "Cleaning", 70, 75, 80, 70, 60, 75),
  r("401", 4, "Available", 20, 38, 22, 18, 8, 28),
  r("402", 4, "Available", 30, 55, 45, 40, 20, 70),
  r("403", 4, "Occupied", 45, 65, 60, 55, 25, 65),
  r("404", 4, "Available", 26, 42, 28, 22, 14, 32),
  r("501", 5, "Available", 16, 32, 18, 15, 6, 22),
  r("502", 5, "Available", 19, 36, 20, 18, 8, 26),
  r("503", 5, "Occupied", 38, 58, 48, 42, 18, 48),
  r("504", 5, "Available", 22, 40, 24, 20, 10, 30),
];

export const initialAlerts: Alert[] = [
  {
    id: "al1",
    title: "Elevator maintenance near 301–304",
    severity: "High",
    affectedRooms: ["301", "302", "303", "304"],
    timestamp: "10 min ago",
    status: "Active",
    description: "Scheduled maintenance creating mechanical noise on east column.",
  },
  {
    id: "al2",
    title: "Wedding event noise — west wing",
    severity: "Medium",
    affectedRooms: ["202", "203", "204"],
    timestamp: "32 min ago",
    status: "Active",
    description: "Live band, ballroom B. Sound spill projected through 23:00.",
  },
  {
    id: "al3",
    title: "Housekeeping congestion — floor 4",
    severity: "Low",
    affectedRooms: ["401", "402", "403", "404"],
    timestamp: "1 hr ago",
    status: "Active",
    description: "Cart-train deep-cleaning rotation in progress.",
  },
  {
    id: "al4",
    title: "HVAC service — rooms 503",
    severity: "Medium",
    affectedRooms: ["503"],
    timestamp: "2 hr ago",
    status: "Resolved",
    description: "Condenser swap completed, ambient noise normalized.",
  },
];

export const initialGuests: GuestProfile[] = [
  {
    id: "g1",
    fullName: "Amelia Hartwell",
    bookingId: "BK-48201",
    checkIn: "2026-05-28",
    checkOut: "2026-05-31",
    partySize: 1,
    noise: "High",
    light: "High",
    crowd: "High",
    sleep: true,
    routine: "High",
    awayFromElevator: true,
    lowTraffic: true,
    floorPref: "Higher",
    quietZone: true,
    minimalHousekeeping: true,
    notes: "Neurodivergent guest, prefers low-stimulus environment.",
  },
  {
    id: "g2",
    fullName: "Daniel Okafor",
    bookingId: "BK-48207",
    checkIn: "2026-05-28",
    checkOut: "2026-05-30",
    partySize: 2,
    noise: "Medium",
    light: "Low",
    crowd: "Medium",
    sleep: false,
    routine: "Medium",
    awayFromElevator: false,
    lowTraffic: true,
    floorPref: "Any",
    quietZone: false,
    minimalHousekeeping: false,
  },
];

export const initialAssignments: Assignment[] = [];

export const recentActivity = [
  { id: "1", text: "Room 501 assigned to Amelia Hartwell", time: "2 min ago", kind: "match" as const },
  { id: "2", text: "Alert created: Elevator maintenance 301–304", time: "10 min ago", kind: "alert" as const },
  { id: "3", text: "New guest profile: Daniel Okafor", time: "24 min ago", kind: "guest" as const },
  { id: "4", text: "Room 304 marked for cleaning", time: "41 min ago", kind: "room" as const },
  { id: "5", text: "Feedback received from booking BK-48109", time: "1 hr ago", kind: "feedback" as const },
];
