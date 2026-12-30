"use client";

import { useState } from "react";
import { ArrowRight, Check, Languages, Plus } from "lucide-react";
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
import { me } from "@/lib/admin/data";
import { findWorkspace, type Workspace } from "@/lib/admin/workspaces";
import { cn } from "@/lib/utils";
import { useAdmin } from "./admin-context";
import { Field, StatusBadge, card, eyebrow } from "./ui";

const option = "relative w-full rounded-[13px] border bg-card p-3.5 text-left transition-colors";
const on = "border-primary ring-1 ring-primary";
const off = "border-border hover:border-primary/40";
const add =
  "flex w-full items-center gap-2 rounded-[13px] border border-dashed border-border p-3.5 text-left text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground";

/** The step every admin role passes before the dashboard: pick a language, then one of its tests. */
export function WorkspacePicker({
  current,
  onOpen,
  onCancel,
}: {
  current: Workspace | null;
  onOpen: (ws: Workspace) => void;
  onCancel?: (() => void) | undefined;
}) {
  const { languages, addLanguage, addTest } = useAdmin();
  const [adding, setAdding] = useState<"language" | "test" | null>(null);
  const [draft, setDraft] = useState({ name: "", extra: "" });
  const [languageId, setLanguageId] = useState(current?.language.id ?? null);
  const [testId, setTestId] = useState(current?.test.id ?? null);
  const language = languages.find((l) => l.id === languageId);
  const taken = (adding === "language" ? languages : (language?.tests ?? [])).some(
    (x) => x.name.toLowerCase() === draft.name.trim().toLowerCase(),
  );
  const openAdd = (kind: "language" | "test") => {
    setDraft({ name: "", extra: "" });
    setAdding(kind);
  };
  const chosen = findWorkspace(languages, languageId, testId);

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-2xl">
        <p className="wordmark !text-[21px]">
          linguistic<span>Pro</span>
          <span className="wordmark-dot">.</span>
        </p>
        <section className={cn(card, "mt-5 p-5 sm:p-7")}>
          <p className={eyebrow}>Admin dashboard · {me.role}</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-[28px]">
            Which test are you working on?
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Choose a language and a test. Everything in the dashboard, from learners to revenue, is
            shown for that test only. You can switch at any time.
          </p>

          <h2 className={cn(eyebrow, "mt-6")}>1 · Language</h2>
          <div
            role="radiogroup"
            aria-label="Language"
            className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {languages.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={l.id === languageId}
                onClick={() => {
                  setLanguageId(l.id);
                  setTestId(l.tests.length === 1 ? l.tests[0]!.id : null);
                }}
                className={cn(option, l.id === languageId ? on : off)}
              >
                <span className="block text-sm font-semibold">{l.name}</span>
                <span className="block text-[11px] text-muted-foreground">
                  {l.native} · {l.tests.length === 1 ? "1 test" : `${l.tests.length} tests`}
                </span>
                {l.id === languageId && (
                  <Check className="absolute right-3 top-3 size-4 text-primary" />
                )}
              </button>
            ))}
            <button type="button" className={add} onClick={() => openAdd("language")}>
              <Plus className="size-4 shrink-0" /> Add a language
            </button>
          </div>

          <h2 className={cn(eyebrow, "mt-6")}>2 · Test</h2>
          {language ? (
            <div role="radiogroup" aria-label="Test" className="mt-2 grid gap-2">
              {language.tests.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={t.id === testId}
                  onClick={() => setTestId(t.id)}
                  className={cn(
                    option,
                    "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3",
                    t.id === testId ? on : off,
                  )}
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{t.name}</span>
                    <span className="block text-[11px] leading-relaxed text-muted-foreground">
                      {t.full}
                    </span>
                  </span>
                  <StatusBadge
                    status={t.launched ? "Live" : "Not launched"}
                    tone={t.launched ? "mint" : "neutral"}
                    dot={t.launched}
                  />
                </button>
              ))}
              <button type="button" className={add} onClick={() => openAdd("test")}>
                <Plus className="size-4 shrink-0" /> Add a test for {language.name}
              </button>
            </div>
          ) : (
            <p className="mt-2 flex items-center gap-2 rounded-[13px] border border-dashed border-border p-4 text-xs text-muted-foreground">
              <Languages className="size-4 shrink-0" /> Choose a language to see its tests.
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {onCancel && (
              <Button variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button disabled={!chosen} onClick={() => chosen && onOpen(chosen)}>
              {chosen ? `Open ${chosen.language.name} · ${chosen.test.name}` : "Open dashboard"}{" "}
              <ArrowRight />
            </Button>
          </div>
        </section>
      </div>

      <Dialog open={adding !== null} onOpenChange={(open) => !open && setAdding(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {adding === "language" ? "Add a language" : `Add a test for ${language?.name ?? ""}`}
            </DialogTitle>
            <DialogDescription>
              {adding === "language"
                ? "Add its tests next. The language appears in this list for the whole team."
                : "It starts as not launched, with its own empty dashboard, until it has learners and content."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <Field
              label={adding === "language" ? "Language" : "Test name"}
              {...(taken ? { hint: "That name is already in the list." } : {})}
            >
              <Input
                value={draft.name}
                placeholder={adding === "language" ? "Italian" : "CILS"}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </Field>
            <Field
              label={
                adding === "language" ? "Name in that language (optional)" : "Full name (optional)"
              }
            >
              <Input
                value={draft.extra}
                placeholder={
                  adding === "language"
                    ? "Italiano"
                    : "Certificazione di Italiano come Lingua Straniera"
                }
                onChange={(e) => setDraft({ ...draft, extra: e.target.value })}
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdding(null)}>
              Cancel
            </Button>
            <Button
              disabled={!/[\p{L}\p{N}]/u.test(draft.name) || taken}
              onClick={() => {
                if (adding === "language") addLanguage(draft.name, draft.extra);
                else if (language) addTest(language.id, draft.name, draft.extra);
                toast.success(`${draft.name.trim()} added`, {
                  description: "Saved in this preview only.",
                });
                setAdding(null);
              }}
            >
              {adding === "language" ? "Add language" : "Add test"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
