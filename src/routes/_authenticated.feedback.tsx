import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/layout/Shell";
import { Star, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/feedback")({
  component: FeedbackPage,
});

function FeedbackPage() {
  const { guests, addFeedback, feedback } = useStore();
  const [guestId, setGuestId] = useState<string>(guests[0]?.id ?? "");
  const [comfort, setComfort] = useState(4);
  const [suitable, setSuitable] = useState(true);
  const [discomfort, setDiscomfort] = useState(false);
  const [noiseIssue, setNoiseIssue] = useState(false);
  const [lightingIssue, setLightingIssue] = useState(false);
  const [needsReassign, setNeedsReassign] = useState(false);
  const [comments, setComments] = useState("");
  const [done, setDone] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const g = guests.find((x) => x.id === guestId);
    if (!g) return;
    addFeedback({
      guestId,
      guestName: g.fullName,
      comfort,
      suitable,
      discomfort,
      noiseIssue,
      lightingIssue,
      needsReassign,
      comments,
    });
    toast.success("Feedback recorded — learning memory updated");
    setDone(true);
    setComments("");
  };

  return (
    <div className="max-w-5xl">
      <PageHeader
        title="Post-Stay Feedback"
        subtitle="Stay outcomes feed the learning memory and recalibrate room profiles."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader>
            <CardTitle className="text-base">Capture stay outcome</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-5">
              <div>
                <Label>Guest</Label>
                <Select value={guestId} onValueChange={setGuestId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select guest" />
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

              <div>
                <Label>Comfort Rating</Label>
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setComfort(n)}
                      className="rounded-md p-1.5 transition-colors hover:bg-accent"
                    >
                      <Star
                        className={`h-7 w-7 ${
                          n <= comfort
                            ? "fill-warning text-warning"
                            : "text-muted-foreground/40"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {[
                  ["Room was suitable", suitable, setSuitable],
                  ["Sensory discomfort experienced", discomfort, setDiscomfort],
                  ["Noise issue reported", noiseIssue, setNoiseIssue],
                  ["Lighting issue reported", lightingIssue, setLightingIssue],
                  ["Needs room reassignment", needsReassign, setNeedsReassign],
                ].map(([label, val, setter]: any) => (
                  <div key={label} className="flex items-center justify-between rounded-lg border p-3">
                    <span className="text-sm">{label}</span>
                    <Switch checked={val} onCheckedChange={setter} />
                  </div>
                ))}
              </div>

              <div>
                <Label>Additional comments</Label>
                <Textarea
                  rows={4}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Anything the guest noted, or staff observation…"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" className="brand-gradient text-primary-foreground">
                  Submit Feedback
                </Button>
              </div>

              {done && (
                <div className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/10 p-3 text-sm text-success">
                  <CheckCircle2 className="h-4 w-4" />
                  Feedback captured. Room profile recalibration scheduled.
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader>
            <CardTitle className="text-base">Recent feedback</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {feedback.length === 0 && (
              <p className="text-sm text-muted-foreground">No feedback yet.</p>
            )}
            {feedback.map((f) => (
              <div key={f.id} className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{f.guestName}</p>
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < f.comfort ? "fill-warning text-warning" : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{f.timestamp}</p>
                {f.comments && <p className="mt-2 text-xs">{f.comments}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
