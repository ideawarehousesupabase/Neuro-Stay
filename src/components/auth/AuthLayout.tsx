import type { ReactNode } from "react";
import { Brain } from "lucide-react";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 50% at 20% 0%, color-mix(in oklab, var(--primary) 14%, transparent), transparent), radial-gradient(50% 40% at 100% 100%, color-mix(in oklab, var(--primary) 10%, transparent), transparent)",
        }}
      />
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-4 py-10 lg:px-8">
        <div className="grid w-full gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="hidden flex-col justify-between lg:flex">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl brand-gradient text-primary-foreground shadow-sm">
                <Brain className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <p className="font-display text-base font-semibold">NeuroStay</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Engine
                </p>
              </div>
            </div>
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                Sensory-aware hospitality, engineered.
              </h2>
              <p className="mt-3 max-w-md text-sm text-muted-foreground">
                Match every guest to the room that fits how they experience the world —
                noise, light, routine, traffic, all in one operational view.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Real-time room
                  matching engine
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Guest sensory
                  profiles
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Operations &
                  analytics
                </li>
              </ul>
            </div>
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} NeuroStay. Prototype build.
            </p>
          </div>

          <div className="flex items-center">
            <div className="w-full">
              <div className="mb-6 flex items-center gap-2 lg:hidden">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg brand-gradient text-primary-foreground shadow-sm">
                  <Brain className="h-5 w-5" />
                </div>
                <span className="font-display text-sm font-semibold">NeuroStay Engine</span>
              </div>
              <div className="rounded-2xl border bg-card p-6 shadow-[var(--shadow-elevated)] sm:p-8">
                <h1 className="font-display text-2xl font-semibold tracking-tight">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
                )}
                <div className="mt-6">{children}</div>
              </div>
              {footer && (
                <p className="mt-4 text-center text-sm text-muted-foreground">{footer}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
