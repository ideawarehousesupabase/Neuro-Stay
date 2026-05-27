import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/layout/Shell";
import { BellRing, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/alerts")({
  component: AlertsPage,
});

function severityTone(s: "Low" | "Medium" | "High") {
  return s === "High"
    ? "border-destructive/40 bg-destructive/10 text-destructive"
    : s === "Medium"
    ? "border-warning/40 bg-warning/15 text-warning"
    : "border-info/40 bg-info/10 text-info";
}

function AlertsPage() {
  const { alerts, resolveAlert } = useStore();
  return (
    <div>
      <PageHeader
        title="Sensory Risk Alerts"
        subtitle="Real-time operational disruptions impacting sensory-sensitive guests."
      />

      <div className="space-y-3">
        {alerts.map((a) => (
          <Card
            key={a.id}
            className={`border-l-4 shadow-[var(--shadow-soft)] ${
              a.status === "Resolved"
                ? "border-l-success/60 opacity-70"
                : a.severity === "High"
                ? "border-l-destructive"
                : a.severity === "Medium"
                ? "border-l-warning"
                : "border-l-info"
            }`}
          >
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      a.status === "Resolved"
                        ? "bg-success/10 text-success"
                        : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {a.status === "Resolved" ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <BellRing className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-display font-semibold">{a.title}</p>
                      <Badge variant="outline" className={severityTone(a.severity)}>
                        {a.severity}
                      </Badge>
                      <Badge variant="outline">{a.status}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Affected rooms: {a.affectedRooms.join(", ")} · {a.timestamp}
                    </p>
                  </div>
                </div>
                {a.status === "Active" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      resolveAlert(a.id);
                      toast.success("Alert resolved");
                    }}
                  >
                    Mark resolved
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
