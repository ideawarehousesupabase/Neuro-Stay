import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/layout/Shell";
import { rankRooms, type MatchResult } from "@/lib/matching";
import { CheckCircle2, AlertTriangle, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/matching")({
  component: MatchingPage,
});

function scoreTone(s: number) {
  if (s >= 85) return "text-success";
  if (s >= 65) return "text-info";
  if (s >= 45) return "text-warning";
  return "text-destructive";
}

function MatchingPage() {
  const { guests, rooms, selectedGuestId, selectGuest, addAssignment } = useStore();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState<MatchResult | null>(null);

  const guest = guests.find((g) => g.id === selectedGuestId) ?? guests[0];
  const ranked = useMemo(
    () => (guest ? rankRooms(rooms, guest).slice(0, 5) : []),
    [rooms, guest]
  );

  if (!guest) {
    return (
      <div>
        <PageHeader title="Matching Engine" />
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            No guest profiles yet.{" "}
            <Link to="/guests/new" className="text-primary underline">
              Create one
            </Link>
            .
          </CardContent>
        </Card>
      </div>
    );
  }

  const confirmAssign = () => {
    if (!confirm) return;
    const a = addAssignment({
      guestId: guest.id,
      guestName: guest.fullName,
      roomNumber: confirm.room.number,
      matchScore: confirm.score,
      reasons: confirm.reasons,
    });
    toast.success(`Room ${a.roomNumber} assigned to ${a.guestName}`);
    setConfirm(null);
    navigate({ to: "/assignments" });
  };

  return (
    <div>
      <PageHeader
        title="Room Matching Engine"
        subtitle="Sensory compatibility scoring across the live room inventory."
        actions={
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Guest</span>
            <Select value={guest.id} onValueChange={(v) => selectGuest(v)}>
              <SelectTrigger className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {guests.map((g) => (
                  <SelectItem key={g.id} value={g.id}>
                    {g.fullName} — {g.bookingId}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <Card className="mb-5 border-border/70 shadow-[var(--shadow-soft)] subtle-gradient">
        <CardContent className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Guest preference vector
              </p>
              <p className="mt-1 font-display text-lg font-semibold">{guest.fullName}</p>
              <p className="text-xs text-muted-foreground">
                {guest.bookingId} · {guest.checkIn} → {guest.checkOut}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="secondary">Noise: {guest.noise}</Badge>
              <Badge variant="secondary">Light: {guest.light}</Badge>
              <Badge variant="secondary">Crowd: {guest.crowd}</Badge>
              <Badge variant="secondary">Routine: {guest.routine}</Badge>
              {guest.quietZone && <Badge variant="secondary">Quiet zone</Badge>}
              {guest.awayFromElevator && <Badge variant="secondary">Away from elevator</Badge>}
              {guest.minimalHousekeeping && <Badge variant="secondary">Min HK</Badge>}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {ranked.map((m, i) => (
          <Card
            key={m.room.number}
            className={`border-border/70 shadow-[var(--shadow-soft)] ${
              i === 0 ? "ring-2 ring-primary/40" : ""
            }`}
          >
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-16 w-16 flex-col items-center justify-center rounded-xl border bg-card ${scoreTone(
                      m.score
                    )}`}
                  >
                    <span className="font-display text-2xl font-bold leading-none">
                      {m.score}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider">match</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-display text-lg font-semibold">Room {m.room.number}</p>
                      {i === 0 && (
                        <Badge className="brand-gradient text-primary-foreground border-0">
                          <Sparkles className="mr-1 h-3 w-3" /> Top Match
                        </Badge>
                      )}
                      <Badge variant="outline">{m.room.occupancy}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Floor {m.room.floor} · {m.room.tags.slice(0, 3).join(" · ")}
                    </p>
                    <div className="mt-3 grid gap-2 md:grid-cols-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-success">
                          Match reasons
                        </p>
                        <ul className="mt-1 space-y-1">
                          {m.reasons.length === 0 && (
                            <li className="text-xs text-muted-foreground">—</li>
                          )}
                          {m.reasons.map((r) => (
                            <li key={r} className="flex items-start gap-1.5 text-xs">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-success" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-warning">
                          Potential risks
                        </p>
                        <ul className="mt-1 space-y-1">
                          {m.risks.length === 0 && (
                            <li className="text-xs text-muted-foreground">None detected</li>
                          )}
                          {m.risks.map((r) => (
                            <li key={r} className="flex items-start gap-1.5 text-xs">
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 text-warning" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                <Button
                  disabled={m.room.occupancy !== "Available"}
                  className="brand-gradient text-primary-foreground"
                  onClick={() => setConfirm(m)}
                >
                  Assign Room <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm room assignment</DialogTitle>
          </DialogHeader>
          {confirm && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between rounded-lg border p-3">
                <span className="text-muted-foreground">Guest</span>
                <span className="font-medium">{guest.fullName}</span>
              </div>
              <div className="flex justify-between rounded-lg border p-3">
                <span className="text-muted-foreground">Room</span>
                <span className="font-medium">#{confirm.room.number} · Floor {confirm.room.floor}</span>
              </div>
              <div className="flex justify-between rounded-lg border p-3">
                <span className="text-muted-foreground">Compatibility</span>
                <span className={`font-semibold ${scoreTone(confirm.score)}`}>{confirm.score}%</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button className="brand-gradient text-primary-foreground" onClick={confirmAssign}>
              Confirm Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
