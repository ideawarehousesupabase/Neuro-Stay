import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/layout/Shell";
import { UserPlus, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/guests/")({
  component: GuestsList,
});

function sensTone(s: "Low" | "Medium" | "High") {
  return s === "High"
    ? "border-destructive/40 bg-destructive/10 text-destructive"
    : s === "Medium"
    ? "border-warning/40 bg-warning/15 text-warning"
    : "border-success/40 bg-success/10 text-success";
}

function GuestsList() {
  const { guests, selectGuest } = useStore();
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title="Guest Profiles"
        subtitle="Sensory preference vectors captured at booking or check-in."
        actions={
          <Button asChild className="brand-gradient text-primary-foreground">
            <Link to="/guests/new">
              <UserPlus className="mr-1.5 h-4 w-4" /> Add Guest Profile
            </Link>
          </Button>
        }
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {guests.map((g) => (
          <Card key={g.id} className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-display text-lg font-semibold">{g.fullName}</p>
                  <p className="text-xs text-muted-foreground">
                    {g.bookingId} · {g.checkIn} → {g.checkOut} · {g.partySize} guest
                    {g.partySize > 1 ? "s" : ""}
                  </p>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {g.floorPref} floor
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                {[
                  ["Noise", g.noise],
                  ["Light", g.light],
                  ["Crowd", g.crowd],
                  ["Routine", g.routine],
                ].map(([k, v]) => (
                  <div key={k as string} className="flex items-center justify-between rounded-md border px-2 py-1.5">
                    <span className="text-muted-foreground">{k}</span>
                    <Badge variant="outline" className={sensTone(v as any)}>
                      {v}
                    </Badge>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {g.quietZone && <Badge variant="secondary">Quiet zone</Badge>}
                {g.awayFromElevator && <Badge variant="secondary">Away from elevator</Badge>}
                {g.lowTraffic && <Badge variant="secondary">Low traffic</Badge>}
                {g.minimalHousekeeping && <Badge variant="secondary">Minimal HK</Badge>}
                {g.sleep && <Badge variant="secondary">Sleep sensitive</Badge>}
              </div>

              {g.notes && (
                <p className="mt-3 line-clamp-2 rounded-md bg-muted/50 p-2 text-xs text-muted-foreground">
                  {g.notes}
                </p>
              )}

              <Button
                size="sm"
                className="mt-4 w-full"
                onClick={() => {
                  selectGuest(g.id);
                  navigate({ to: "/matching" });
                }}
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Run matching
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
