"use client";
import { Link } from "@/i18n/navigation";
import { Sun, Moon, Monitor, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useIsClient } from "@/hooks/use-is-client";
import { useLearnerStore } from "@/stores/learner-store";
import { ROUTES } from "@/lib/routes";
type ThemeChoice = "system" | "light" | "dark";
const themes: { value: ThemeChoice; title: string; icon: typeof Sun }[] = [
  { value: "system", title: "System", icon: Monitor },
  { value: "light", title: "Light", icon: Sun },
  { value: "dark", title: "Dark", icon: Moon },
];
export function SettingsView() {
  const { theme, setTheme } = useTheme();
  const isClient = useIsClient();
  const activeTheme = isClient ? theme : undefined;
  const profile = useLearnerStore((s) => s.profile);
  const user = useLearnerStore((s) => s.user);
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Settings</h1>
      <p className="mt-2 text-sm text-muted-foreground">Make linguisticPro feel like you.</p>
      <div className="mt-10 max-w-2xl divide-y divide-border">
        <section className="pb-8">
          <h2 className="text-lg font-semibold">Appearance</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            System follows your device’s appearance.
          </p>
          <div role="group" aria-label="Appearance" className="mt-5 grid grid-cols-3 gap-3">
            {themes.map(({ value, title, icon: Icon }) => (
              <Button
                key={value}
                variant="soft"
                aria-pressed={activeTheme === value}
                onClick={() => setTheme(value)}
                className={cn(
                  "h-24 flex-col gap-3",
                  activeTheme === value &&
                    "border-primary bg-primary-soft text-primary ring-2 ring-ring/20",
                )}
              >
                <Icon className="size-6" />
                {title}
              </Button>
            ))}
          </div>
        </section>
        <section className="py-8">
          <h2 className="text-lg font-semibold">Your profile</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted-foreground">Name</dt>
              <dd>{user?.name}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="break-all">{user?.email}</dd>
            </div>
          </dl>
        </section>
        <section className="py-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Study preferences</h2>
            <Button asChild variant="quiet">
              <Link href={ROUTES.onboarding}>
                Edit
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Exam</dt>
              <dd>IELTS {profile.ieltsType === "general" ? "General Training" : "Academic"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Target band</dt>
              <dd>{profile.targetBand?.toFixed(1) ?? "Not set"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Daily goal</dt>
              <dd>{profile.minutesPerDay} minutes</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Study days</dt>
              <dd className="text-right">{profile.days.join(", ")}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}
