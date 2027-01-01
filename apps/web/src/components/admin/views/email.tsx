"use client";

import { useEffect, useRef, useState } from "react";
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
import { NOW, ago, compact, fmtDate, num, pct } from "@/lib/admin/data";
import {
  VARIABLES,
  bodyOf,
  templateKey,
  renderEmail,
  seedTemplates,
  type Campaign,
  type Template,
} from "@/lib/admin/email";
import {
  createTemplate,
  deleteTemplate,
  getTemplate,
  listTemplates,
  saveTemplate,
  testSendTemplate,
} from "@/lib/api/admin";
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
import { useEmailAnalytics } from "../use-email-analytics";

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
  const [type, setType] = useState("All types");
  const area = useRef<HTMLTextAreaElement>(null);

  /** Template id on this screen → id in the database, for those already saved. */
  const [remote, setRemote] = useState<Record<string, string>>({});

  useEffect(() => {
    async function load() {
      const rows = await listTemplates();
      const ids: Record<string, string> = {};
      const list = await Promise.all(
        seedTemplates.map(async (seed): Promise<Template> => {
          const row = rows.find((r) => r.key === templateKey(seed.id));
          if (!row) return { ...seed, status: "Draft" };
          const full = await getTemplate(row.id);
          ids[seed.id] = row.id;
          return {
            ...seed,
            name: full.name,
            subject: full.subject,
            body: bodyOf(full.html),
            senderName: full.senderName,
            senderEmail: full.senderEmail,
            status: full.isActive ? "Live" : "Draft",
            updated: Date.parse(full.updatedAt),
          };
        }),
      );
      const builtIn = new Set(seedTemplates.map((s) => templateKey(s.id)));
      const custom = await Promise.all(
        rows
          .filter((row) => !builtIn.has(row.key))
          .map(async (row): Promise<Template> => {
            const full = await getTemplate(row.id);
            ids[row.key] = row.id;
            return {
              id: row.key,
              group: "Marketing and engagement",
              name: full.name,
              subject: full.subject,
              senderName: full.senderName,
              senderEmail: full.senderEmail,
              body: bodyOf(full.html),
              status: full.isActive ? "Live" : "Draft",
              updated: Date.parse(full.updatedAt),
            };
          }),
      );
      setRemote(ids);
      setTemplates([...list, ...custom]);
    }
    load().catch((cause: Error) =>
      toast.error("Could not load templates", { description: cause.message }),
    );
  }, []);

  const [newName, setNewName] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");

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
  const save = async (status: Template["status"]) => {
    const input = {
      key: templateKey(current.id),
      name: current.name,
      subject: current.subject,
      html: renderEmail(current.body, {}),
      js: "",
      senderName: current.senderName,
      senderEmail: current.senderEmail,
      isActive: status === "Live",
    };
    try {
      const id = remote[current.id];
      const stored = id ? await saveTemplate(id, input) : await createTemplate(input);
      setRemote((ids) => ({ ...ids, [current.id]: stored.id }));
    } catch (cause) {
      toast.error("Template not saved", { description: (cause as Error).message });
      return;
    }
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
      description: current.name,
    });
  };

  const add = () => {
    const name = newName.trim();
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (id.length < 2 || templates.some((x) => x.id === id || templateKey(x.id) === id)) {
      toast.error("Choose a different name");
      return;
    }
    const blank: Template = {
      id,
      group: "Marketing and engagement",
      name,
      subject: name,
      senderName: "",
      senderEmail: "",
      body: "<p>Hi {{first_name}},</p>",
      status: "Draft",
      updated: NOW,
    };
    setTemplates((list) => [...list, blank]);
    setSelectedId(id);
    setNewName("");
  };

  /** Built-in templates go back to their default text; custom ones disappear. */
  const remove = async () => {
    const id = remote[current.id];
    if (confirmDelete !== current.id) return setConfirmDelete(current.id);
    try {
      if (id) await deleteTemplate(id);
    } catch (cause) {
      toast.error("Template not deleted", { description: (cause as Error).message });
      return;
    }
    const seed = seedTemplates.find((x) => x.id === current.id);
    setTemplates((list) =>
      seed
        ? list.map((x) => (x.id === seed.id ? { ...seed, status: "Draft" } : x))
        : list.filter((x) => x.id !== current.id),
    );
    setRemote(({ [current.id]: _removed, ...rest }) => rest);
    if (!seed) setSelectedId(seedTemplates[0]!.id);
    setDraft(null);
    setConfirmDelete("");
    toast.success("Template deleted", { description: current.name });
  };

  const { campaigns, delivery } = useEmailAnalytics(range);
  const sentCampaigns = campaigns.filter((c) => c.sent > 0);
  const total = (key: "sent" | "delivered" | "opened" | "clicked" | "bounced" | "failed") =>
    sentCampaigns.reduce((s, c) => s + c[key], 0);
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
        description="Edit and preview the emails learners receive, then review how campaigns were delivered. Templates are saved to the server; delivery figures come from real sends."
      />
      <Tabs defaultValue="templates">
        <TabsList className="mb-4 flex h-auto w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="campaigns">Campaign history</TabsTrigger>
          <TabsTrigger value="delivery">Delivery analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          <form
            className="mb-4 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              add();
            }}
          >
            <input
              aria-label="New template name"
              placeholder="New template name"
              className="h-9 w-64 max-w-full rounded-md border bg-background px-3 text-sm"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
            />
            <Button size="sm" type="submit" variant="outline">
              Add template
            </Button>
          </form>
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
                      {(remote[current.id] || !seedTemplates.some((x) => x.id === current.id)) && (
                        <Button size="sm" variant="ghost" onClick={remove}>
                          {confirmDelete === current.id ? "Click again to delete" : "Delete"}
                        </Button>
                      )}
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
            />
            <Kpi
              icon={MousePointerClick}
              tone="peach"
              label="Click-through rate"
              value={pct(rate(total("clicked"), total("delivered")))}
            />
            <Kpi
              icon={RotateCcw}
              tone="peach"
              label="Bounce rate"
              value={pct(rate(total("bounced"), total("sent")), 2)}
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
              The saved version of “{current.name}” is sent to your own admin email, with sample details.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setTestOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!remote[current.id] || dirty}
              onClick={async () => {
                try {
                  const { sentTo } = await testSendTemplate(remote[current.id] ?? "");
                  toast.success("Test email sent", { description: sentTo });
                  setTestOpen(false);
                } catch (cause) {
                  toast.error("Test email failed", { description: (cause as Error).message });
                }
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