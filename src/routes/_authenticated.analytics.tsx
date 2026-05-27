import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/Shell";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, TrendingDown, Sparkles, MessageSquareHeart, Activity, BellRing } from "lucide-react";

export const Route = createFileRoute("/_authenticated/analytics")({
  component: Analytics,
});

const assignmentTrend = [
  { d: "Mon", v: 22 }, { d: "Tue", v: 28 }, { d: "Wed", v: 31 },
  { d: "Thu", v: 27 }, { d: "Fri", v: 38 }, { d: "Sat", v: 44 }, { d: "Sun", v: 41 },
];
const complaintTrend = [
  { d: "W1", before: 24, after: 18 },
  { d: "W2", before: 26, after: 14 },
  { d: "W3", before: 22, after: 11 },
  { d: "W4", before: 28, after: 9 },
  { d: "W5", before: 25, after: 7 },
  { d: "W6", before: 27, after: 6 },
];
const satisfactionTrend = [
  { d: "Jan", v: 78 }, { d: "Feb", v: 80 }, { d: "Mar", v: 83 },
  { d: "Apr", v: 86 }, { d: "May", v: 89 }, { d: "Jun", v: 91 },
];
const reassignTrend = [
  { d: "Mon", v: 6 }, { d: "Tue", v: 4 }, { d: "Wed", v: 5 },
  { d: "Thu", v: 3 }, { d: "Fri", v: 4 }, { d: "Sat", v: 2 }, { d: "Sun", v: 2 },
];

function Kpi({
  label,
  value,
  delta,
  positive,
  icon: Icon,
}: {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card className="border-border/70 shadow-[var(--shadow-soft)]">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {label}
            </p>
            <p className="mt-2 font-display text-2xl font-semibold">{value}</p>
            <p
              className={`mt-1 flex items-center gap-1 text-xs font-medium ${
                positive ? "text-success" : "text-destructive"
              }`}
            >
              {positive ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              {delta}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const tooltipStyle = {
  backgroundColor: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: 8,
  fontSize: 12,
};

function Analytics() {
  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Operational impact of sensory-aware room assignment."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Kpi label="Successful matches" value="312" delta="+18% MoM" positive icon={Sparkles} />
        <Kpi label="Complaint reduction" value="−74%" delta="vs baseline" positive icon={TrendingDown} />
        <Kpi label="Room swaps" value="−61%" delta="vs last quarter" positive icon={Activity} />
        <Kpi label="Guest satisfaction" value="91/100" delta="+9 pts YoY" positive icon={MessageSquareHeart} />
        <Kpi label="Avg. compatibility" value="86%" delta="+4% WoW" positive icon={Sparkles} />
        <Kpi label="Alerts resolved" value="47" delta="98% within SLA" positive icon={BellRing} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Room assignments — last 7 days</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={assignmentTrend} margin={{ left: -10, right: 10, top: 10 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="d" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="var(--color-chart-1)"
                  strokeWidth={2.5}
                  fill="url(#g1)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Complaints — before vs after NeuroStay</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={complaintTrend} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="d" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="before" fill="var(--color-chart-5)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="after" fill="var(--color-chart-3)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Guest satisfaction trend</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={satisfactionTrend} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="d" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis domain={[70, 100]} stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="var(--color-chart-2)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "var(--color-chart-2)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Room reassignments — last 7 days</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reassignTrend} margin={{ left: -10, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="d" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="v" fill="var(--color-chart-4)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
