import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/layout/Shell";
import { rankRooms } from "@/lib/matching";
import { CheckCircle2, RefreshCw, ShieldAlert, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/assignments")({
  component: AssignmentsPage,
});

function AssignmentsPage() {
  const { assignments, guests, rooms, reassign } = useStore();
  const [fallbackFor, setFallbackFor] = useState<string | null>(null);

  if (assignments.length === 0) {
    return (
      <div>
        <PageHeader title="Room Assignments" />
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            No assignments yet.{" "}
            <Link to="/matching" className="text-primary underline">
              Run room matching
            </Link>
            .
          </CardContent>
        </Card>
      </div>
    );
  }

  const fallbackAssignment = assignments.find((a) => a.id === fallbackFor);
  const fallbackGuest =
    fallbackAssignment && guests.find((g) => g.id === fallbackAssignment.guestId);
  const fallbackOptions =
    fallbackGuest &&
    rankRooms(
      rooms.filter((r) => r.number !== fallbackAssignment!.roomNumber),
      fallbackGuest
    ).slice(0, 3);

  return (
    <div>
      <PageHeader
        title="Room Assignments"
        subtitle="Confirmed sensory matches with simulated PMS sync."
      />

      <div className="grid gap-4">
        {assignments.map((a) => (
          <Card key={a.id} className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-display text-lg font-semibold">{a.guestName}</p>
                    <Badge
                      variant="outline"
                      className={
                        a.status === "Confirmed"
                          ? "border-success/40 bg-success/10 text-success"
                          : "border-warning/40 bg-warning/15 text-warning"
                      }
                    >
                      {a.status}
                    </Badge>
                    <Badge variant="outline" className="border-info/40 bg-info/10 text-info">
                      <CheckCircle2 className="mr-1 h-3 w-3" /> Simulated PMS Updated
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Room <span className="font-semibold text-foreground">#{a.roomNumber}</span> ·
                    Match{" "}
                    <span className="font-semibold text-foreground">{a.matchScore}%</span> ·{" "}
                    {a.timestamp}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {a.reasons.map((r) => (
                      <Badge key={r} variant="secondary" className="text-[11px]">
                        {r}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/feedback">Capture feedback</Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-warning/40 text-warning hover:bg-warning/10"
                    onClick={() => setFallbackFor(a.id)}
                  >
                    <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                    Trigger fallback reassignment
                  </Button>
                </div>
              </div>

              {fallbackFor === a.id && fallbackOptions && (
                <div className="mt-5 rounded-xl border bg-accent/30 p-4">
                  <div className="flex items-start gap-2">
                    <ShieldAlert className="mt-0.5 h-5 w-5 text-warning" />
                    <div>
                      <p className="font-medium">Assigned room no longer optimal</p>
                      <p className="text-xs text-muted-foreground">
                        Detected disruption: elevator maintenance and corridor noise spike near
                        room {a.roomNumber}. Re-scoring inventory…
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    {fallbackOptions.map((m, i) => (
                      <div
                        key={m.room.number}
                        className={`rounded-lg border bg-card p-3 ${
                          i === 0 ? "ring-2 ring-primary/40" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-display font-semibold">Room {m.room.number}</p>
                          <Badge className="brand-gradient text-primary-foreground border-0">
                            {m.score}%
                          </Badge>
                        </div>
                        <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                          {m.reasons.slice(0, 2).map((r) => (
                            <li key={r}>• {r}</li>
                          ))}
                        </ul>
                        <Button
                          size="sm"
                          className="mt-3 w-full"
                          variant={i === 0 ? "default" : "outline"}
                          onClick={() => {
                            reassign(a.id, m.room.number, m.score, m.reasons);
                            toast.success(`Reassigned to room ${m.room.number}`);
                            setFallbackFor(null);
                          }}
                        >
                          Reassign <ArrowRight className="ml-1 h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
