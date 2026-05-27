import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import type { GuestProfile, Sensitivity } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/guests/new")({
  component: NewGuest,
});

const SENS: Sensitivity[] = ["Low", "Medium", "High"];

function SensitivitySelect({
  value,
  onChange,
}: {
  value: Sensitivity;
  onChange: (v: Sensitivity) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Sensitivity)}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SENS.map((s) => (
          <SelectItem key={s} value={s}>
            {s}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function NewGuest() {
  const { addGuest } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState<Omit<GuestProfile, "id">>({
    fullName: "",
    bookingId: `BK-${Math.floor(40000 + Math.random() * 9999)}`,
    checkIn: "2026-05-28",
    checkOut: "2026-05-30",
    partySize: 1,
    noise: "Medium",
    light: "Medium",
    crowd: "Medium",
    sleep: false,
    routine: "Medium",
    awayFromElevator: false,
    lowTraffic: false,
    floorPref: "Any",
    quietZone: false,
    minimalHousekeeping: false,
    notes: "",
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      toast.error("Guest name is required");
      return;
    }
    addGuest(form);
    toast.success("Guest profile created");
    navigate({ to: "/matching" });
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="New Guest Profile"
        subtitle="Capture the guest's sensory preference vector. Used for compatibility matching."
      />

      <form onSubmit={submit} className="space-y-6">
        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader>
            <CardTitle className="text-base">Guest Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label>Full Name</Label>
              <Input
                value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)}
                placeholder="e.g. Mira Solberg"
              />
            </div>
            <div>
              <Label>Booking ID</Label>
              <Input value={form.bookingId} onChange={(e) => set("bookingId", e.target.value)} />
            </div>
            <div>
              <Label>Party Size</Label>
              <Input
                type="number"
                min={1}
                value={form.partySize}
                onChange={(e) => set("partySize", Number(e.target.value))}
              />
            </div>
            <div>
              <Label>Check-in</Label>
              <Input type="date" value={form.checkIn} onChange={(e) => set("checkIn", e.target.value)} />
            </div>
            <div>
              <Label>Check-out</Label>
              <Input type="date" value={form.checkOut} onChange={(e) => set("checkOut", e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader>
            <CardTitle className="text-base">Sensory Preferences</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <Label>Noise Sensitivity</Label>
              <SensitivitySelect value={form.noise} onChange={(v) => set("noise", v)} />
            </div>
            <div>
              <Label>Light Sensitivity</Label>
              <SensitivitySelect value={form.light} onChange={(v) => set("light", v)} />
            </div>
            <div>
              <Label>Crowd Sensitivity</Label>
              <SensitivitySelect value={form.crowd} onChange={(v) => set("crowd", v)} />
            </div>
            <div>
              <Label>Routine Stability Preference</Label>
              <SensitivitySelect value={form.routine} onChange={(v) => set("routine", v)} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3 md:col-span-2">
              <div>
                <p className="text-sm font-medium">Sleep sensitivity</p>
                <p className="text-xs text-muted-foreground">Easily disrupted by ambient activity</p>
              </div>
              <Switch checked={form.sleep} onCheckedChange={(v) => set("sleep", v)} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader>
            <CardTitle className="text-base">Room Preferences</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {[
              ["awayFromElevator", "Away from elevator"],
              ["lowTraffic", "Low traffic corridor"],
              ["quietZone", "Quiet zone preferred"],
              ["minimalHousekeeping", "Minimal housekeeping disturbance"],
            ].map(([k, label]) => (
              <div key={k} className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">{label}</span>
                <Switch
                  checked={Boolean(form[k as keyof typeof form])}
                  onCheckedChange={(v) => set(k as any, v as any)}
                />
              </div>
            ))}
            <div className="md:col-span-2">
              <Label>Floor preference</Label>
              <Select
                value={form.floorPref}
                onValueChange={(v) => set("floorPref", v as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Lower">Lower floor</SelectItem>
                  <SelectItem value="Higher">Higher floor</SelectItem>
                  <SelectItem value="Any">Any</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader>
            <CardTitle className="text-base">Additional Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              rows={4}
              value={form.notes ?? ""}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Any contextual notes from booking, concierge, or prior stays…"
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/guests" })}>
            Cancel
          </Button>
          <Button type="submit" className="brand-gradient text-primary-foreground">
            Save & Match Rooms
          </Button>
        </div>
      </form>
    </div>
  );
}
