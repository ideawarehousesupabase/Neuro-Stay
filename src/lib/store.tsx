import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  initialAlerts,
  initialAssignments,
  initialGuests,
  initialRooms,
  type Alert,
  type Assignment,
  type GuestProfile,
  type Room,
} from "./mock-data";

type Feedback = {
  id: string;
  guestId: string;
  guestName: string;
  comfort: number;
  suitable: boolean;
  discomfort: boolean;
  noiseIssue: boolean;
  lightingIssue: boolean;
  needsReassign: boolean;
  comments?: string;
  timestamp: string;
};

type Ctx = {
  guests: GuestProfile[];
  rooms: Room[];
  alerts: Alert[];
  assignments: Assignment[];
  feedback: Feedback[];
  selectedGuestId: string | null;
  addGuest: (g: Omit<GuestProfile, "id">) => GuestProfile;
  selectGuest: (id: string | null) => void;
  addAssignment: (a: Omit<Assignment, "id" | "timestamp" | "status">) => Assignment;
  reassign: (id: string, newRoom: string, score: number, reasons: string[]) => void;
  resolveAlert: (id: string) => void;
  addFeedback: (f: Omit<Feedback, "id" | "timestamp">) => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [guests, setGuests] = useState<GuestProfile[]>(initialGuests);
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [selectedGuestId, setSelectedGuestId] = useState<string | null>(null);

  const value = useMemo<Ctx>(
    () => ({
      guests,
      rooms,
      alerts,
      assignments,
      feedback,
      selectedGuestId,
      addGuest: (g) => {
        const guest = { ...g, id: `g${Date.now()}` };
        setGuests((s) => [guest, ...s]);
        setSelectedGuestId(guest.id);
        return guest;
      },
      selectGuest: (id) => setSelectedGuestId(id),
      addAssignment: (a) => {
        const assignment: Assignment = {
          ...a,
          id: `as${Date.now()}`,
          timestamp: new Date().toLocaleString(),
          status: "Confirmed",
        };
        setAssignments((s) => [assignment, ...s]);
        setRooms((rs) =>
          rs.map((r) => (r.number === a.roomNumber ? { ...r, occupancy: "Occupied" } : r))
        );
        return assignment;
      },
      reassign: (id, newRoom, score, reasons) => {
        setAssignments((s) =>
          s.map((a) =>
            a.id === id
              ? {
                  ...a,
                  roomNumber: newRoom,
                  matchScore: score,
                  reasons,
                  status: "Reassigned",
                  timestamp: new Date().toLocaleString(),
                }
              : a
          )
        );
      },
      resolveAlert: (id) =>
        setAlerts((s) => s.map((a) => (a.id === id ? { ...a, status: "Resolved" } : a))),
      addFeedback: (f) =>
        setFeedback((s) => [
          { ...f, id: `fb${Date.now()}`, timestamp: new Date().toLocaleString() },
          ...s,
        ]),
    }),
    [guests, rooms, alerts, assignments, feedback, selectedGuestId]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
