import type { GuestProfile, Room } from "./mock-data";

const sensVal = (s: "Low" | "Medium" | "High") =>
  s === "Low" ? 25 : s === "Medium" ? 55 : 85;

export type MatchResult = {
  room: Room;
  score: number;
  reasons: string[];
  risks: string[];
};

export function scoreRoomForGuest(room: Room, guest: GuestProfile): MatchResult {
  const reasons: string[] = [];
  const risks: string[] = [];
  let score = 100;

  const noiseTol = sensVal(guest.noise);
  const noiseDelta = Math.max(0, room.noiseScore - (100 - noiseTol));
  score -= noiseDelta * 0.45;
  if (room.noiseScore < 30) reasons.push("Low noise match");
  else if (noiseDelta > 15) risks.push("Noise above guest tolerance");

  const lightTol = sensVal(guest.light);
  const lightDelta = Math.max(0, room.lightExposure - (100 - lightTol));
  score -= lightDelta * 0.3;
  if (room.lightExposure < 45 && guest.light === "High") reasons.push("Soft lighting environment");
  else if (lightDelta > 20) risks.push("Minor lighting mismatch");

  if (guest.awayFromElevator) {
    if (room.elevatorProximity < 35) reasons.push("Away from elevator");
    else if (room.elevatorProximity > 60) {
      risks.push("Close to elevator");
      score -= 8;
    }
  }

  if (guest.lowTraffic) {
    if (room.corridorTraffic < 35) reasons.push("Low corridor traffic");
    else if (room.corridorTraffic > 55) {
      risks.push("Busy corridor");
      score -= 6;
    }
  }

  if (guest.quietZone && room.tags.includes("Quiet Zone")) reasons.push("Designated quiet zone");

  if (guest.minimalHousekeeping) {
    if (room.housekeepingActivity > 60) {
      risks.push("Frequent housekeeping rotation");
      score -= 5;
    } else reasons.push("Minimal housekeeping rhythm");
  }

  if (guest.floorPref === "Higher" && room.floor >= 4) reasons.push("Higher floor as preferred");
  if (guest.floorPref === "Lower" && room.floor <= 2) reasons.push("Lower floor as preferred");
  if (guest.floorPref === "Higher" && room.floor <= 2) { risks.push("Lower floor than preferred"); score -= 4; }

  if (room.maintenanceRisk > 55) { risks.push("Elevated maintenance risk"); score -= 7; }

  if (room.occupancy !== "Available") { risks.push(`Currently ${room.occupancy.toLowerCase()}`); score -= 25; }

  score = Math.max(0, Math.min(100, Math.round(score)));
  return { room, score, reasons: reasons.slice(0, 4), risks: risks.slice(0, 3) };
}

export function rankRooms(rooms: Room[], guest: GuestProfile): MatchResult[] {
  return rooms.map((r) => scoreRoomForGuest(r, guest)).sort((a, b) => b.score - a.score);
}
