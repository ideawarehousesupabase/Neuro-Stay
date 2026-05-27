import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BedDouble,
  CheckCircle2,
  DoorOpen,
  Sparkles,
  Brain,
  BellRing,
  ArrowRightLeft,
  UserPlus,
  ListChecks,
  Eye,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { recentActivity } from "@/lib/mock-data";
import { PageHeader } from "@/components/layout/Shell";

export const Route = createFileRoute("/_authenticated/")({
  component: Dashboard,
});

type StatProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: "primary" | "success" | "warning" | "info" | "destructive";
};

function StatCard({ label, value, hint, icon: Icon, accent = "primary" }: StatProps) {
  const accentMap: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/15 text-warning",
    info: "bg-info/10 text-info",
    destructive: "bg-destructive/10 text-destructive",
  };
  return (
    <Card className="border-border/70 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {label}
            </p>
            <p className="mt-2 font-display text-3xl font-semibold tracking-tight">{value}</p>
            {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
          </div>
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentMap[accent]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const { rooms, guests, alerts, assignments } = useStore();
  const occupied = rooms.filter((r) => r.occupancy === "Occupied").length;
  const available = rooms.filter((r) => r.occupancy === "Available").length;
  const activeAlerts = alerts.filter((a) => a.status === "Active");
  const sensoryGuests = guests.filter((g) =>
    [g.noise, g.light, g.crowd, g.routine].some((s) => s === "High")
  ).length;
  const reassigned = assignments.filter((a) => a.status === "Reassigned").length;

  return (
    <div>
      <PageHeader
        title="Operations Overview"
        subtitle="Real-time sensory operations across the property."
        actions={
          <Button asChild className="brand-gradient text-primary-foreground">
            <Link to="/matching">
              <Sparkles className="mr-1.5 h-4 w-4" /> Run Room Matching
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Rooms" value={rooms.length} icon={BedDouble} accent="primary" />
        <StatCard label="Occupied" value={occupied} icon={DoorOpen} accent="info" hint={`${Math.round((occupied / rooms.length) * 100)}% occupancy`} />
        <StatCard label="Available" value={available} icon={CheckCircle2} accent="success" />
        <StatCard label="Sensory Guests" value={sensoryGuests} icon={Brain} accent="primary" hint="Requiring accommodation" />
        <StatCard label="Active Alerts" value={activeAlerts.length} icon={BellRing} accent="destructive" />
        <StatCard label="Successful Matches" value={assignments.filter((a) => a.matchScore >= 75).length + 47} icon={Sparkles} accent="success" hint="Last 30 days" />
        <StatCard label="Reassignments Today" value={reassigned + 3} icon={ArrowRightLeft} accent="warning" />
        <StatCard label="Avg. Compatibility" value="86%" icon={Activity} accent="info" hint="+4% vs last week" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs">
              View all
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y">
              {recentActivity.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-6 py-3.5">
                  <span className={`h-2 w-2 rounded-full ${
                    a.kind === "match" ? "bg-success" :
                    a.kind === "alert" ? "bg-destructive" :
                    a.kind === "guest" ? "bg-primary" :
                    a.kind === "feedback" ? "bg-info" : "bg-warning"
                  }`} />
                  <span className="flex-1 text-sm">{a.text}</span>
                  <span className="text-xs text-muted-foreground">{a.time}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Active Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeAlerts.slice(0, 3).map((a) => (
              <div
                key={a.id}
                className="rounded-lg border bg-card p-3 transition-colors hover:bg-accent/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-snug">{a.title}</p>
                  <Badge
                    variant="outline"
                    className={
                      a.severity === "High"
                        ? "border-destructive/40 bg-destructive/10 text-destructive"
                        : a.severity === "Medium"
                        ? "border-warning/40 bg-warning/15 text-warning"
                        : "border-info/40 bg-info/10 text-info"
                    }
                  >
                    {a.severity}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Rooms {a.affectedRooms.join(", ")} · {a.timestamp}
                </p>
              </div>
            ))}
            <Button asChild variant="ghost" size="sm" className="w-full">
              <Link to="/alerts">View all alerts</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Quick Actions
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Add Guest Profile", to: "/guests/new", icon: UserPlus },
            { label: "View Room Inventory", to: "/rooms", icon: BedDouble },
            { label: "Run Room Matching", to: "/matching", icon: Sparkles },
            { label: "View Alerts", to: "/alerts", icon: ListChecks },
          ].map((q) => (
            <Link
              key={q.to}
              to={q.to}
              className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-[var(--shadow-elevated)]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors group-hover:brand-gradient group-hover:text-primary-foreground">
                <q.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">{q.label}</p>
                <p className="text-xs text-muted-foreground">Open module</p>
              </div>
              <Eye className="ml-auto h-4 w-4 text-muted-foreground group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
