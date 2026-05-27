import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/layout/Shell";
import { Search } from "lucide-react";
import type { Room } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/rooms")({
  component: RoomsPage,
});

function statusTone(s: Room["occupancy"]) {
  return s === "Available"
    ? "border-success/40 bg-success/10 text-success"
    : s === "Occupied"
    ? "border-info/40 bg-info/10 text-info"
    : "border-warning/40 bg-warning/15 text-warning";
}

function MetricBar({ label, value, invert }: { label: string; value: number; invert?: boolean }) {
  const good = invert ? value < 35 : value > 65;
  const bad = invert ? value > 65 : value < 35;
  const tone = good ? "bg-success" : bad ? "bg-destructive" : "bg-warning";
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value}</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className={`h-full ${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function RoomsPage() {
  const { rooms } = useStore();
  const [q, setQ] = useState("");
  const [floor, setFloor] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [active, setActive] = useState<Room | null>(null);

  const filtered = useMemo(
    () =>
      rooms.filter((r) => {
        if (q && !r.number.includes(q)) return false;
        if (floor !== "all" && String(r.floor) !== floor) return false;
        if (status !== "all" && r.occupancy !== status) return false;
        return true;
      }),
    [rooms, q, floor, status]
  );

  return (
    <div>
      <PageHeader
        title="Sensory Room Fingerprint"
        subtitle="Every room profiled by ambient noise, light, traffic, and operational risk."
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search room #"
            className="pl-9 w-56"
          />
        </div>
        <Select value={floor} onValueChange={setFloor}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Floor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All floors</SelectItem>
            {[2, 3, 4, 5].map((f) => (
              <SelectItem key={f} value={String(f)}>
                Floor {f}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any status</SelectItem>
            <SelectItem value="Available">Available</SelectItem>
            <SelectItem value="Occupied">Occupied</SelectItem>
            <SelectItem value="Cleaning">Cleaning</SelectItem>
          </SelectContent>
        </Select>
        <p className="ml-auto text-sm text-muted-foreground">{filtered.length} rooms</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((r) => (
          <Card
            key={r.number}
            className="border-border/70 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow cursor-pointer"
            onClick={() => setActive(r)}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-display text-xl font-semibold">Room {r.number}</p>
                  <p className="text-xs text-muted-foreground">Floor {r.floor}</p>
                </div>
                <Badge variant="outline" className={statusTone(r.occupancy)}>
                  {r.occupancy}
                </Badge>
              </div>
              <div className="mt-4 space-y-2.5">
                <MetricBar label="Noise" value={r.noiseScore} invert />
                <MetricBar label="Light exposure" value={r.lightExposure} />
                <MetricBar label="Corridor traffic" value={r.corridorTraffic} invert />
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {r.tags.map((t) => (
                  <Badge key={t} variant="secondary" className="text-[10px]">
                    {t}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-lg">
          {active && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Room {active.number}
                  <Badge variant="outline" className={statusTone(active.occupancy)}>
                    {active.occupancy}
                  </Badge>
                </DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                Floor {active.floor} · Live sensory fingerprint
              </p>
              <div className="mt-4 grid gap-3">
                {[
                  ["Noise score", active.noiseScore],
                  ["Light exposure", active.lightExposure],
                  ["Elevator proximity", active.elevatorProximity],
                  ["Corridor traffic", active.corridorTraffic],
                  ["Maintenance risk", active.maintenanceRisk],
                  ["Housekeeping activity", active.housekeepingActivity],
                ].map(([k, v]) => (
                  <div key={k as string}>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{k}</span>
                      <span className="font-medium">{v}/100</span>
                    </div>
                    <Progress value={v as number} className="h-1.5" />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {active.tags.map((t) => (
                  <Badge key={t} variant="secondary">
                    {t}
                  </Badge>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <Button variant="outline" onClick={() => setActive(null)}>
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
