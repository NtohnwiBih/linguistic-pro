"use client";

import { useState, type ReactNode } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { countries, initials, me } from "@/lib/admin/data";
import { cn } from "@/lib/utils";
import { useAdmin } from "../admin-context";
import { ConfirmDialog, Field, FilterSelect, PageHeader, Panel, StatusBadge } from "../ui";

const LANGUAGES = [
  "English",
  "Vietnamese",
  "Hindi",
  "Portuguese (Brazil)",
  "Indonesian",
  "Arabic",
  "Turkish",
  "Simplified Chinese",
  "Bengali",
  "Urdu",
];
const ALERTS: [string, string][] = [
  ["New registrations summary", "A daily digest of sign-ups."],
  ["Subscription events", "Upgrades, cancellations and failed renewals."],
  ["Failed email deliveries", "When a template's bounce rate passes 2%."],
  ["Security alerts", "Blocked sign-ins and new admin devices."],
  ["System errors", "Critical errors and degraded services."],
  ["Product updates", "Release notes when a new version ships."],
];
const SWATCHES = [
  ["Forest", "oklch(0.37 0.055 163)"],
  ["Mint", "oklch(0.91 0.07 156)"],
  ["Sky", "oklch(0.92 0.055 239)"],
  ["Peach", "oklch(0.93 0.07 65)"],
  ["Lavender", "oklch(0.92 0.065 299)"],
];

function ToggleRow({
  label,
  text,
  checked,
  onChange,
}: {
  label: string;
  text: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-3 last:border-0">
      <div className="min-w-0">
        <p className="text-xs font-medium">{label}</p>
        <p className="text-[11px] leading-relaxed text-muted-foreground">{text}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

export function SettingsView() {
  const { log } = useAdmin();
  const [form, setForm] = useState({
    platformName: "LinguisticPro",
    tagline: "Small steps. Extraordinary possibilities.",
    supportEmail: "support@linguisticpro.example",
    timezone: "UTC",
    defaultLanguage: "English",
    defaultTest: "IELTS Academic",
    minBand: "4.0",
    maxBand: "9.0",
    mockLength: "2 h 45 min (full exam)",
    currency: "USD",
    trialDays: "7",
    grace: "3 days",
    senderName: "Lingi at LinguisticPro",
    senderEmail: "hello@linguisticpro.example",
    replyTo: "support@linguisticpro.example",
    maintenanceMessage:
      "We're making a few improvements and will be back shortly. Your progress is safe.",
    retention: "24 months",
    name: me.name,
    email: me.email,
  });
  const [languages, setLanguages] = useState([
    "English",
    "Vietnamese",
    "Hindi",
    "Portuguese (Brazil)",
  ]);
  const [alerts, setAlerts] = useState<Record<string, boolean>>(
    Object.fromEntries(ALERTS.map(([label], i) => [label, i !== 0 && i !== 5])),
  );
  const [flags, setFlags] = useState({
    general: true,
    academic: true,
    regional: true,
    annualDiscount: true,
    autoRenewEmail: true,
    twoStep: true,
    analyticsConsent: true,
    selfDelete: true,
    digest: false,
  });
  const [regional, setRegional] = useState(
    countries.slice(0, 6).map((c) => ({ name: c.name, price: c.price })),
  );
  const [maintenance, setMaintenance] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));
  const text = (key: keyof typeof form, type = "text") => (
    <Input type={type} value={form[key]} onChange={(e) => set(key)(e.target.value)} />
  );
  const flag = (key: keyof typeof flags) => (on: boolean) => setFlags((f) => ({ ...f, [key]: on }));
  const save = (section: string) => {
    log({ type: "Settings", action: "Updated settings", resource: section });
    toast.success(`${section} saved`, {
      description: "Kept for this visit only; nothing is stored.",
    });
  };
  const saveBar = (section: string) => (
    <div className="mt-5 flex justify-end border-t border-border pt-4">
      <Button size="sm" onClick={() => save(section)}>
        <Save /> Save changes
      </Button>
    </div>
  );

  return (
    <>
      <PageHeader
        kicker="Settings"
        title="Make the platform your own"
        description="Platform configuration, branding, pricing, email and your own profile. Changes stay in this preview."
      >
        {maintenance && <StatusBadge status="Maintenance mode is on" tone="peach" />}
      </PageHeader>
      <Tabs defaultValue="general">
        <TabsList className="mb-4 flex h-auto w-full justify-start overflow-x-auto">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="learning">Languages and IELTS</TabsTrigger>
          <TabsTrigger value="pricing">Pricing and subscriptions</TabsTrigger>
          <TabsTrigger value="email">Email and notifications</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          <TabsTrigger value="privacy">Privacy and accounts</TabsTrigger>
          <TabsTrigger value="profile">My profile</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="grid gap-4 lg:grid-cols-2">
          <Panel title="General platform settings" description="Basics shown across the product.">
            <Grid>
              <Field label="Platform name">{text("platformName")}</Field>
              <Field label="Support email">{text("supportEmail", "email")}</Field>
              <Field label="Tagline">{text("tagline")}</Field>
              <Field label="Default time zone">
                <FilterSelect
                  label="Default time zone"
                  className="w-full bg-background"
                  value={form.timezone}
                  onChange={set("timezone")}
                  options={[
                    "UTC",
                    "Asia/Kolkata",
                    "Asia/Ho_Chi_Minh",
                    "Africa/Lagos",
                    "America/Sao_Paulo",
                  ]}
                />
              </Field>
            </Grid>
            {saveBar("General settings")}
          </Panel>
          <Panel title="Branding" description="The LinguisticPro look learners already know.">
            <div className="rounded-[13px] bg-secondary/60 p-5">
              <span className="wordmark">
                {form.platformName.slice(0, -3).toLowerCase()}
                <span>{form.platformName.slice(-3)}</span>
                <span className="wordmark-dot">.</span>
              </span>
              <p className="mt-1 text-xs text-muted-foreground">{form.tagline}</p>
            </div>
            <p className="mb-2 mt-4 text-xs font-medium">Brand colours</p>
            <ul className="flex flex-wrap gap-3">
              {SWATCHES.map(([name, color]) => (
                <li key={name} className="text-center text-[11px] text-muted-foreground">
                  <span
                    className="mb-1 block size-11 rounded-[10px] border border-border"
                    style={{ background: color }}
                  />
                  {name}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              Headings use Manrope and text uses DM Sans, matching the learner app.
            </p>
          </Panel>
        </TabsContent>

        <TabsContent value="learning" className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Supported languages"
            description="Languages learners can choose for the interface and explanations."
          >
            <ul className="grid gap-2 sm:grid-cols-2">
              {LANGUAGES.map((l) => {
                const on = languages.includes(l);
                return (
                  <li key={l}>
                    <label
                      className={cn(
                        "flex min-h-11 items-center gap-2.5 rounded-lg border px-3 text-xs",
                        on ? "border-primary/40 bg-secondary/60" : "border-border",
                      )}
                    >
                      <Checkbox
                        checked={on}
                        disabled={l === form.defaultLanguage}
                        onCheckedChange={(v) =>
                          setLanguages((list) =>
                            v === true ? [...list, l] : list.filter((x) => x !== l),
                          )
                        }
                      />
                      {l}
                      {l === form.defaultLanguage && (
                        <span className="ml-auto text-[11px] text-muted-foreground">Default</span>
                      )}
                    </label>
                  </li>
                );
              })}
            </ul>
            {saveBar("Supported languages")}
          </Panel>
          <Panel
            title="IELTS test configuration"
            description="Which tests are offered and how scores are shown."
          >
            <ToggleRow
              label="IELTS Academic"
              text="Offer Academic practice and mock exams."
              checked={flags.academic}
              onChange={flag("academic")}
            />
            <ToggleRow
              label="IELTS General Training"
              text="Offer General Training practice and mock exams."
              checked={flags.general}
              onChange={flag("general")}
            />
            <div className="mt-4">
              <Grid>
                <Field label="Default test for new learners">
                  <FilterSelect
                    label="Default test"
                    className="w-full bg-background"
                    value={form.defaultTest}
                    onChange={set("defaultTest")}
                    options={["IELTS Academic", "IELTS General Training"]}
                  />
                </Field>
                <Field label="Mock exam length">
                  <FilterSelect
                    label="Mock exam length"
                    className="w-full bg-background"
                    value={form.mockLength}
                    onChange={set("mockLength")}
                    options={["2 h 45 min (full exam)", "1 h 20 min (short form)"]}
                  />
                </Field>
                <Field label="Lowest target band">
                  <FilterSelect
                    label="Lowest target band"
                    className="w-full bg-background"
                    value={form.minBand}
                    onChange={set("minBand")}
                    options={["4.0", "4.5", "5.0", "5.5"]}
                  />
                </Field>
                <Field label="Highest target band">
                  <FilterSelect
                    label="Highest target band"
                    className="w-full bg-background"
                    value={form.maxBand}
                    onChange={set("maxBand")}
                    options={["8.0", "8.5", "9.0"]}
                  />
                </Field>
              </Grid>
            </div>
            {saveBar("IELTS test configuration")}
          </Panel>
        </TabsContent>

        <TabsContent value="pricing" className="grid gap-4 lg:grid-cols-2">
          <Panel title="Subscription settings" description="Rules that apply to every paid plan.">
            <Grid>
              <Field label="Billing currency">
                <FilterSelect
                  label="Billing currency"
                  className="w-full bg-background"
                  value={form.currency}
                  onChange={set("currency")}
                  options={["USD", "EUR", "GBP"]}
                />
              </Field>
              <Field label="Free trial length (days)">{text("trialDays", "number")}</Field>
              <Field label="Grace period after a failed payment">
                <FilterSelect
                  label="Grace period"
                  className="w-full bg-background"
                  value={form.grace}
                  onChange={set("grace")}
                  options={["None", "3 days", "7 days", "14 days"]}
                />
              </Field>
            </Grid>
            <div className="mt-3">
              <ToggleRow
                label="Annual plan discount"
                text="Show the saving next to the Annual plan."
                checked={flags.annualDiscount}
                onChange={flag("annualDiscount")}
              />
              <ToggleRow
                label="Renewal reminder email"
                text="Email learners 7 days before a plan renews."
                checked={flags.autoRenewEmail}
                onChange={flag("autoRenewEmail")}
              />
            </div>
            {saveBar("Subscription settings")}
          </Panel>
          <Panel
            title="Regional pricing configuration"
            description="Monthly price in US dollars for your largest markets."
          >
            <ToggleRow
              label="Use regional pricing"
              text="Charge the regional price instead of the standard $14."
              checked={flags.regional}
              onChange={flag("regional")}
            />
            <ul className={cn("mt-2 divide-y divide-border", !flags.regional && "opacity-50")}>
              {regional.map((r) => (
                <li
                  key={r.name}
                  className="grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-3 py-2 text-xs"
                >
                  <label htmlFor={`price-${r.name}`} className="truncate font-medium">
                    {r.name}
                  </label>
                  <Input
                    id={`price-${r.name}`}
                    type="number"
                    min={1}
                    disabled={!flags.regional}
                    value={r.price}
                    onChange={(e) =>
                      setRegional((list) =>
                        list.map((x) =>
                          x.name === r.name
                            ? { ...x, price: Math.max(1, Number(e.target.value)) }
                            : x,
                        ),
                      )
                    }
                  />
                </li>
              ))}
            </ul>
            {saveBar("Regional pricing")}
          </Panel>
        </TabsContent>

        <TabsContent value="email" className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Email sender configuration"
            description="Who emails appear to come from. Display only in this preview."
          >
            <Grid>
              <Field label="Sender name">{text("senderName")}</Field>
              <Field label="Sender address">{text("senderEmail", "email")}</Field>
              <Field label="Reply-to address">{text("replyTo", "email")}</Field>
            </Grid>
            {saveBar("Email sender")}
          </Panel>
          <Panel
            title="Notification preferences"
            description="Which alerts the admin team receives."
          >
            {ALERTS.map(([label, textValue]) => (
              <ToggleRow
                key={label}
                label={label}
                text={textValue}
                checked={alerts[label] ?? false}
                onChange={(on) => setAlerts((a) => ({ ...a, [label]: on }))}
              />
            ))}
            <ToggleRow
              label="Weekly email digest"
              text="One summary email every Monday instead of separate alerts."
              checked={flags.digest}
              onChange={flag("digest")}
            />
            {saveBar("Notification preferences")}
          </Panel>
        </TabsContent>

        <TabsContent value="maintenance">
          <Panel
            title="Maintenance mode"
            description="Shows learners a calm holding page while you work on the platform."
          >
            <div
              className={cn(
                "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-[13px] p-4",
                maintenance ? "bg-peach" : "bg-secondary/60",
              )}
            >
              <div>
                <p className="text-sm font-semibold">
                  {maintenance ? "Maintenance mode is on" : "The platform is open to learners"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {maintenance
                    ? "Learners see the message below. Admins can still sign in."
                    : "Turn this on to pause access for learners."}
                </p>
              </div>
              <Switch
                checked={maintenance}
                aria-label="Maintenance mode"
                onCheckedChange={(on) => {
                  if (on) setConfirm(true);
                  else {
                    setMaintenance(false);
                    log({
                      type: "Settings",
                      action: "Toggled maintenance mode",
                      resource: "Platform",
                      before: "On",
                      after: "Off",
                    });
                    toast.success("Maintenance mode turned off");
                  }
                }}
              />
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <Field label="Message for learners">
                <Textarea
                  rows={4}
                  value={form.maintenanceMessage}
                  onChange={(e) => set("maintenanceMessage")(e.target.value)}
                />
              </Field>
              <div>
                <p className="mb-1.5 text-xs font-medium">Preview</p>
                <div className="rounded-[13px] border border-border bg-background p-5 text-center">
                  <span className="wordmark !text-xl">
                    linguistic<span>Pro</span>
                    <span className="wordmark-dot">.</span>
                  </span>
                  <p className="mt-3 font-heading text-base font-bold">Back in a moment</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {form.maintenanceMessage}
                  </p>
                </div>
              </div>
            </div>
            {saveBar("Maintenance message")}
          </Panel>
        </TabsContent>

        <TabsContent value="privacy" className="grid gap-4 lg:grid-cols-2">
          <Panel title="Privacy" description="How learner data is handled.">
            <Field label="Keep data from inactive accounts for">
              <FilterSelect
                label="Data retention"
                className="w-full bg-background"
                value={form.retention}
                onChange={set("retention")}
                options={["12 months", "24 months", "36 months", "Until deleted"]}
              />
            </Field>
            <div className="mt-3">
              <ToggleRow
                label="Ask for analytics consent"
                text="Show a consent choice before collecting usage analytics."
                checked={flags.analyticsConsent}
                onChange={flag("analyticsConsent")}
              />
              <ToggleRow
                label="Learners can delete their account"
                text="Adds a delete option in the learner's settings."
                checked={flags.selfDelete}
                onChange={flag("selfDelete")}
              />
            </div>
            {saveBar("Privacy settings")}
          </Panel>
          <Panel
            title="Account security"
            description="Rules for people who sign in to this dashboard."
          >
            <ToggleRow
              label="Require two-step verification"
              text="Every admin and developer confirms sign-in with a second step."
              checked={flags.twoStep}
              onChange={flag("twoStep")}
            />
            <p className="mt-3 text-xs text-muted-foreground">
              Sign-in is not connected in this preview, so these rules are shown for layout only.
            </p>
            {saveBar("Account security")}
          </Panel>
        </TabsContent>

        <TabsContent value="profile">
          <Panel title="Admin profile" description="Your own details.">
            <div className="mb-5 flex items-center gap-4">
              <span className="grid size-14 place-items-center rounded-full bg-secondary font-heading text-lg font-bold text-primary">
                {initials(form.name || me.name)}
              </span>
              <div>
                <p className="text-sm font-semibold">{form.name || me.name}</p>
                <StatusBadge status={me.role} dot={false} />
              </div>
            </div>
            <Grid>
              <Field label="Full name">{text("name")}</Field>
              <Field label="Email">{text("email", "email")}</Field>
            </Grid>
            {saveBar("Admin profile")}
          </Panel>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Turn on maintenance mode?"
        description="Learners will be unable to practise until you turn it off. In this preview nothing actually changes for learners."
        confirmLabel="Turn on maintenance mode"
        onConfirm={() => {
          setMaintenance(true);
          log({
            type: "Settings",
            action: "Toggled maintenance mode",
            resource: "Platform",
            before: "Off",
            after: "On",
          });
          toast.success("Maintenance mode turned on");
          setConfirm(false);
        }}
      />
    </>
  );
}
