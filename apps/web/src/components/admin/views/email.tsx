"use client";

import { useRef, useState } from "react";
import {
  Bold,
  Heading1,
  Italic,
  Link2,
  MailCheck,
  MailX,
  Monitor,
  MousePointerClick,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  SquareMousePointer,
  MailOpen,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { NOW, ago, compact, fmtDate, getSeries, me, num, pct } from "@/lib/admin/data";
import {
  VARIABLES,
  campaigns,
  renderEmail,
  seedTemplates,
  type Campaign,
  type Template,
} from "@/lib/admin/email";
import { cn } from "@/lib/utils";
import { useAdmin } from "../admin-context";
import { TrendChart } from "../charts";
import {
  BarList,
  DataTable,
  Field,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  StatusBadge,
  type Column,
} from "../ui";

const GROUPS = ["Authentication", "Marketing and engagement"] as const;
const rate = (a: number, b: number) => (b ? (a / b) * 100 : 0);

export function EmailView() {
  const { users, range, log } = useAdmin();
  const [templates, setTemplates] = useState(seedTemplates);
  const [selectedId, setSelectedId] = useState(seedTemplates[0]?.id ?? "");
  const [draft, setDraft] = useState<Template | null>(null);
  const [device, setDevice] = useState("desktop");
  const [sampleId, setSampleId] = useState(users[0]?.id ?? "");
  const [testOpen, setTestOpen] = useState(false);
  const [testTo, setTestTo] = useState(me.email);
  const [type, setType] = useState("All types");
  const area = useRef<HTMLTextAreaElement>(null);

  const saved = templates.find((x) => x.id === selectedId) ?? templates[0];
  if (!saved) return null;
  const current = draft?.id === saved.id ? draft : saved;
  const dirty = current !== saved;
  const edit = (patch: Partial<Template>) => setDraft({ ...current, ...patch });
  const sample = users.find((u) => u.id === sampleId) ?? users[0];
  const first = sample?.name.split(" ")[0] ?? "Jamie";
  const values = {
    first_name: first,
    email: sample?.email ?? "jamie@example.com",
    verification_link: "https://linguisticpro.example/verify/sample",
    reset_link: "https://linguisticpro.example/reset/sample",
    target_band: sample?.target.toFixed(1) ?? "7.5",
    streak_days: String(sample?.streak || 7),
    plan_name: sample && sample.plan !== "Free" ? sample.plan : "Monthly",
  };
  const fill = (text: string) =>
    text.replace(
      /\{\{(\w+)\}\}/g,
      (match, key: string) => (values as Record<string, string>)[key] ?? match,
    );

  const insert = (before: string, after = "") => {
    const el = area.current;
    const start = el?.selectionStart ?? current.body.length;
    const end = el?.selectionEnd ?? current.body.length;
    const picked = current.body.slice(start, end);
    edit({
      body: current.body.slice(0, start) + before + picked + after + current.body.slice(end),
    });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + before.length, start + before.length + picked.length);
    });
  };
  const save = (status: Template["status"]) => {
    const next = { ...current, status, updated: NOW };
    setTemplates((list) => list.map((x) => (x.id === next.id ? next : x)));
    setDraft(null);
    log({
      type: "Email",
      action: status === "Live" ? "Published template" : "Saved template draft",
      resource: current.name,
      before: `Subject: ${saved.subject}`,
      after: `Subject: ${current.subject}`,
    });
    toast.success(status === "Live" ? "Template published" : "Draft saved", {
      description: `${current.name} · saved in this preview only.`,
    });
  };

  const sentCampaigns = campaigns.filter((c) => c.sent > 0);
  const total = (key: "sent" | "delivered" | "opened" | "clicked" | "bounced" | "failed") =>
    sentCampaigns.reduce((s, c) => s + c[key], 0);
  const delivery = getSeries(range).map((p) => {
    const sent = Math.round(p.dau * 0.9);
    return {
      label: p.label,
      sent,
      delivered: Math.round(sent * 0.984),
      opened: Math.round(sent * 0.41),
    };
  });
  const campaignColumns: Column<Campaign>[] = [
    {
      key: "name",
      header: "Campaign",
      sort: (c) => c.name,
      cell: (c) => (
        <span className="block min-w-0">
          <span className="block font-medium">{c.name}</span>
          <span className="text-[11px] text-muted-foreground">{c.audience}</span>
        </span>
      ),
    },
    { key: "type", header: "Type", cell: (c) => c.type, sort: (c) => c.type, from: "lg" },
    {
      key: "ts",
      header: "Date",
      cell: (c) => (c.status === "Draft" ? "Not scheduled" : fmtDate(c.ts)),
      sort: (c) => c.ts,
      from: "md",
    },
    {
      key: "sent",
      header: "Sent",
      cell: (c) => num(c.sent),
      sort: (c) => c.sent,
      align: "right",
      from: "sm",
    },
    {
      key: "delivered",
      header: "Delivered",
      cell: (c) => num(c.delivered),
      sort: (c) => c.delivered,
      align: "right",
      from: "xl",
    },
    {
      key: "open",
      header: "Open rate",
      cell: (c) => (c.sent ? pct(rate(c.opened, c.delivered)) : "–"),
      sort: (c) => rate(c.opened, c.delivered),
      align: "right",
    },
    {
      key: "ctr",
      header: "Click rate",
      cell: (c) => (c.sent ? pct(rate(c.clicked, c.delivered)) : "–"),
      sort: (c) => rate(c.clicked, c.delivered),
      align: "right",
      from: "md",
    },
    {
      key: "bounce",
      header: "Bounce",
      cell: (c) => (c.sent ? pct(rate(c.bounced, c.sent)) : "–"),
      sort: (c) => rate(c.bounced, c.sent),
      align: "right",
      from: "lg",
    },
    {
      key: "failed",
      header: "Failed",
      cell: (c) => num(c.failed),
      sort: (c) => c.failed,
      align: "right",
      from: "xl",
    },
    {
      key: "status",
      header: "Status",
      cell: (c) => <StatusBadge status={c.status} />,
      sort: (c) => c.status,
    },
  ];
  const types = ["All types", ...Array.from(new Set(campaigns.map((c) => c.type)))];

  return (
    <>
      <PageHeader
        kicker="Email and communications"
        title="Every email, in your voice"
        description="Edit and preview the emails learners receive, then review how campaigns were delivered. Nothing is sent from this preview."
      />
      <Tabs defaultValue="templates">
        <TabsList className="mb-4 flex h-auto w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="campaigns">Campaign history</TabsTrigger>
          <TabsTrigger value="delivery">Delivery analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          <div className="grid gap-4 lg:grid-cols-[250px_minmax(0,1fr)]">
            <Panel className="hidden self-start lg:block" title="Templates">
              {GROUPS.map((group) => (
                <div key={group} className="mb-4 last:mb-0">
                  <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[1.4px] text-muted-foreground">
                    {group}
                  </h3>
                  <ul className="space-y-0.5">
                    {templates
                      .filter((x) => x.group === group)
                      .map((x) => (
                        <li key={x.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(x.id)}
                            aria-current={x.id === saved.id}
                            className={cn(
                              "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-secondary/60",
                              x.id === saved.id && "bg-secondary font-medium text-primary",
                            )}
                          >
                            <span className="truncate">{x.name}</span>
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                x.status === "Live" ? "bg-positive" : "bg-warning",
                              )}
                              title={x.status}
                            />
                          </button>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </Panel>
            <div className="min-w-0 space-y-4">
              <div className="lg:hidden">
                <FilterSelect
                  label="Template"
                  className="h-11 w-full text-sm"
                  value={saved.name}
                  onChange={(name) =>
                    setSelectedId(templates.find((x) => x.name === name)?.id ?? saved.id)
                  }
                  options={templates.map((x) => x.name)}
                />
              </div>
              <div className="grid gap-4 xl:grid-cols-2">
                <Panel
                  title={current.name}
                  description={`${current.group} · updated ${ago(current.updated)}`}
                  action={
                    <>
                      <StatusBadge
                        status={dirty ? "Unsaved changes" : current.status}
                        {...(dirty ? { tone: "peach" as const } : {})}
                      />
                    </>
                  }
                >
                  <div className="grid gap-4">
                    <Field label="Subject">
                      <Input
                        value={current.subject}
                        onChange={(e) => edit({ subject: e.target.value })}
                      />
                    </Field>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Sender name">
                        <Input
                          value={current.senderName}
                          onChange={(e) => edit({ senderName: e.target.value })}
                        />
                      </Field>
                      <Field label="Sender address">
                        <Input
                          type="email"
                          value={current.senderEmail}
                          onChange={(e) => edit({ senderEmail: e.target.value })}
                        />
                      </Field>
                    </div>
                    <div className="grid gap-1.5">
                      <span className="text-xs font-medium">Message (HTML)</span>
                      <div className="overflow-hidden rounded-lg border border-input">
                        <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/60 p-1.5">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Bold"
                            onClick={() => insert("<strong>", "</strong>")}
                          >
                            <Bold />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Italic"
                            onClick={() => insert("<em>", "</em>")}
                          >
                            <Italic />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Heading"
                            onClick={() => insert("<h2>", "</h2>")}
                          >
                            <Heading1 />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Link"
                            onClick={() =>
                              insert('<a href="https://linguisticpro.example">', "</a>")
                            }
                          >
                            <Link2 />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Button"
                            onClick={() =>
                              insert(
                                '<p><a class="button" href="https://linguisticpro.example">',
                                "Button label</a></p>",
                              )
                            }
                          >
                            <SquareMousePointer />
                          </Button>
                        </div>
                        <Textarea
                          ref={area}
                          value={current.body}
                          onChange={(e) => edit({ body: e.target.value })}
                          aria-label="Message HTML"
                          spellCheck={false}
                          className="min-h-56 resize-y rounded-none border-0 font-mono text-[13px] leading-relaxed shadow-none focus-visible:ring-0"
                        />
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-medium">Insert a variable</span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {VARIABLES.map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => insert(v)}
                            className="rounded-md bg-secondary px-2 py-1.5 font-mono text-[11px] text-primary hover:bg-mint"
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                      <Button
                        size="sm"
                        onClick={() => save("Live")}
                        disabled={!dirty && current.status === "Live"}
                      >
                        <MailCheck /> Publish
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => save("Draft")}>
                        <Save /> Save as draft
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setTestOpen(true)}>
                        <Send /> Send test
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={!dirty}
                        onClick={() => setDraft(null)}
                      >
                        <Undo2 /> Discard changes
                      </Button>
                    </div>
                  </div>
                </Panel>
                <Panel
                  title="Preview"
                  description="Filled in with a sample learner's details."
                  action={
                    <ToggleGroup
                      type="single"
                      size="sm"
                      value={device}
                      onValueChange={(v) => v && setDevice(v)}
                      aria-label="Preview size"
                    >
                      <ToggleGroupItem value="desktop" aria-label="Desktop preview">
                        <Monitor />
                      </ToggleGroupItem>
                      <ToggleGroupItem value="mobile" aria-label="Mobile preview">
                        <Smartphone />
                      </ToggleGroupItem>
                    </ToggleGroup>
                  }
                >
                  <div className="mb-3">
                    <FilterSelect
                      label="Sample learner"
                      className="w-full"
                      value={sample?.name ?? ""}
                      onChange={(name) =>
                        setSampleId(users.find((u) => u.name === name)?.id ?? sampleId)
                      }
                      options={users.slice(0, 8).map((u) => u.name)}
                    />
                  </div>
                  <div className="rounded-xl border border-border bg-muted/50 p-3">
                    <dl className="mb-3 grid gap-1 text-xs">
                      <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2">
                        <dt className="text-muted-foreground">From</dt>
                        <dd className="truncate">
                          {current.senderName} &lt;{current.senderEmail}&gt;
                        </dd>
                      </div>
                      <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2">
                        <dt className="text-muted-foreground">To</dt>
                        <dd className="truncate">{values.email}</dd>
                      </div>
                      <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2">
                        <dt className="text-muted-foreground">Subject</dt>
                        <dd className="font-medium">{fill(current.subject)}</dd>
                      </div>
                    </dl>
                    <iframe
                      title={`${current.name} preview`}
                      sandbox=""
                      srcDoc={renderEmail(current.body, values)}
                      className={cn(
                        "mx-auto block h-[460px] w-full rounded-lg border border-border bg-card transition-[max-width]",
                        device === "mobile" ? "max-w-[340px]" : "max-w-full",
                      )}
                    />
                  </div>
                </Panel>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="campaigns">
          <Panel
            title="Campaign history"
            description="Sent, scheduled and draft campaigns with their delivery results."
          >
            <DataTable
              rows={type === "All types" ? campaigns : campaigns.filter((c) => c.type === type)}
              columns={campaignColumns}
              getId={(c) => c.id}
              searchText={(c) => `${c.name} ${c.audience} ${c.type}`}
              searchPlaceholder="Search campaigns"
              defaultSort={{ key: "ts", dir: "desc" }}
              toolbar={
                <FilterSelect
                  label="Campaign type"
                  value={type}
                  onChange={setType}
                  options={types}
                />
              }
            />
          </Panel>
        </TabsContent>

        <TabsContent value="delivery">
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Kpi icon={Send} label="Sent" value={compact(total("sent"))} />
            <Kpi
              icon={MailCheck}
              tone="blue"
              label="Delivered"
              value={compact(total("delivered"))}
              note={pct(rate(total("delivered"), total("sent")))}
            />
            <Kpi
              icon={MailOpen}
              tone="lavender"
              label="Open rate"
              value={pct(rate(total("opened"), total("delivered")))}
              delta={1.8}
              note="points"
            />
            <Kpi
              icon={MousePointerClick}
              tone="peach"
              label="Click-through rate"
              value={pct(rate(total("clicked"), total("delivered")))}
              delta={0.6}
              note="points"
            />
            <Kpi
              icon={RotateCcw}
              tone="peach"
              label="Bounce rate"
              value={pct(rate(total("bounced"), total("sent")), 2)}
              delta={0.2}
              invert
              note="points"
            />
            <Kpi
              icon={MailX}
              tone="rose"
              label="Failed deliveries"
              value={num(total("failed"))}
              hint="Messages the provider could not hand over after all retries."
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              title="Delivery over time"
              description="All emails, including transactional messages."
            >
              <TrendChart
                data={delivery}
                series={[
                  { key: "sent", label: "Sent", color: "var(--chart-5)" },
                  { key: "delivered", label: "Delivered", color: "var(--chart-1)" },
                  { key: "opened", label: "Opened", color: "var(--chart-4)" },
                ]}
              />
            </Panel>
            <Panel title="Open rate by campaign" description="Sent campaigns, best first.">
              <BarList
                tone="lavender"
                items={[...sentCampaigns]
                  .sort((a, b) => rate(b.opened, b.delivered) - rate(a.opened, a.delivered))
                  .slice(0, 7)
                  .map((c) => ({
                    label: c.name,
                    value: rate(c.opened, c.delivered),
                    display: pct(rate(c.opened, c.delivered)),
                  }))}
              />
            </Panel>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={testOpen} onOpenChange={setTestOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send a test email</DialogTitle>
            <DialogDescription>
              “{current.name}” would be sent with {first}'s sample details. This preview does not
              send real email.
            </DialogDescription>
          </DialogHeader>
          <Field label="Send to">
            <Input type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} />
          </Field>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTestOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!/^\S+@\S+\.\S+$/.test(testTo)}
              onClick={() => {
                log({ type: "Email", action: "Sent test email", resource: current.name });
                toast.success("Test email simulated", {
                  description: `Nothing was sent to ${testTo}.`,
                });
                setTestOpen(false);
              }}
            >
              <Send /> Send test
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
