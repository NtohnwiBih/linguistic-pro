"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  ListChecks,
  MoreHorizontal,
  Trash2,
  TriangleAlert,
  Upload,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { NOW, fmtDate, me } from "@/lib/admin/data";
import {
  SECTIONS,
  TEMPLATE_CSV,
  parseQuestions,
  seedQuestionSets,
  type QuestionSet,
  type UploadedQuestion,
} from "@/lib/admin/questions";
import { k } from "@/lib/admin/roles";
import { useAdmin } from "../admin-context";
import {
  ConfirmDialog,
  Field,
  FilterSelect,
  Kpi,
  PageHeader,
  Panel,
  StatusBadge,
  DataTable,
  type Column,
} from "../ui";

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([TEMPLATE_CSV], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "practice-test-questions-template.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function QuestionPreview({ q }: { q: UploadedQuestion }) {
  return (
    <li className="rounded-[13px] border border-border bg-background p-3 text-xs">
      <p className="font-medium">
        <span className="mr-1.5 text-muted-foreground">{q.n}.</span>
        {q.prompt}
      </p>
      {q.type === "choice" ? (
        <ul className="mt-2 grid gap-1">
          {q.options.map((o, i) => {
            const letter = String.fromCharCode(65 + i);
            return (
              <li
                key={letter}
                className={
                  letter === q.answer ? "font-medium text-positive" : "text-muted-foreground"
                }
              >
                {letter}. {o} {letter === q.answer && "· correct"}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-positive">Accepted: {q.answer.split("|").join(" or ")}</p>
      )}
      <p className="mt-2 text-muted-foreground">
        <span className="font-medium text-foreground">Why:</span> {q.explanation}
      </p>
      {q.tip && (
        <p className="mt-1 text-muted-foreground">
          <span className="font-medium text-foreground">Tip:</span> {q.tip}
        </p>
      )}
    </li>
  );
}

export function QuestionsView() {
  const { log, workspace, roles } = useAdmin();
  const testName = workspace?.test.name ?? "Test";
  const [sets, setSets] = useState<QuestionSet[]>(() =>
    workspace?.test.launched ? seedQuestionSets : [],
  );
  const [status, setStatus] = useState("Any status");
  const [section, setSection] = useState("All sections");
  const [uploading, setUploading] = useState(false);
  const [draft, setDraft] = useState({ title: "", section: "Listening", text: "", file: "" });
  const [viewing, setViewing] = useState<QuestionSet | null>(null);
  const [removing, setRemoving] = useState<QuestionSet | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Who may upload and publish comes from the Content permissions on the Roles screen.
  const mine = roles.find((r) => r.name === me.role);
  const canUpload = mine?.grants[k("Content", "Create")] === true;
  const canPublish = mine?.grants[k("Content", "Edit")] === true;
  const uploaders = roles
    .filter((r) => r.grants[k("Content", "Create")] && r.grants[k("Content", "Edit")])
    .map((r) => r.name);

  const parsed = parseQuestions(draft.text);
  const live = sets.filter((s) => s.status === "Published");
  const shown = sets.filter(
    (s) =>
      (status === "Any status" || s.status === status) &&
      (section === "All sections" || s.section === section),
  );

  const setStatusOf = (set: QuestionSet, next: QuestionSet["status"]) => {
    setSets((list) =>
      list.map((s) => (s.id === set.id ? { ...s, status: next, updated: NOW } : s)),
    );
    setViewing((v) => (v?.id === set.id ? { ...v, status: next } : v));
    log({
      type: "Content",
      action:
        next === "Published"
          ? "Published practice test questions"
          : "Unpublished practice test questions",
      resource: set.title,
      before: set.status,
      after: next,
    });
    toast.success(next === "Published" ? "Published to learners" : "Hidden from learners", {
      description: `${set.title} · ${set.questions.length} questions`,
    });
  };
  const save = (next: QuestionSet["status"]) => {
    const set: QuestionSet = {
      id: `up-${sets.length}-${parsed.questions.length}`,
      title: draft.title.trim(),
      section: draft.section,
      status: next,
      questions: parsed.questions,
      by: me.name,
      updated: NOW,
    };
    setSets((list) => [set, ...list]);
    log({
      type: "Content",
      action: "Uploaded practice test questions",
      resource: set.title,
      after: `${set.questions.length} questions · ${next}`,
    });
    toast.success(
      next === "Published" ? "Questions published to learners" : "Questions saved as a draft",
      { description: `${set.title} · ${set.questions.length} questions` },
    );
    setUploading(false);
    setDraft({ title: "", section: "Listening", text: "", file: "" });
  };

  const columns: Column<QuestionSet>[] = [
    {
      key: "title",
      header: "Question set",
      sort: (s) => s.title,
      cell: (s) => (
        <span className="block min-w-0">
          <span className="block font-medium">{s.title}</span>
          <span className="text-[11px] text-muted-foreground md:hidden">
            {s.section} · {s.questions.length} questions
          </span>
        </span>
      ),
    },
    {
      key: "section",
      header: "Section",
      cell: (s) => s.section,
      sort: (s) => s.section,
      from: "md",
    },
    {
      key: "count",
      header: "Questions",
      cell: (s) => s.questions.length,
      sort: (s) => s.questions.length,
      align: "right",
      from: "md",
    },
    { key: "by", header: "Uploaded by", cell: (s) => s.by, sort: (s) => s.by, from: "lg" },
    {
      key: "updated",
      header: "Updated",
      cell: (s) => fmtDate(s.updated),
      sort: (s) => s.updated,
      from: "sm",
    },
    {
      key: "status",
      header: "Status",
      cell: (s) => <StatusBadge status={s.status} tone={s.status === "Draft" ? "peach" : "mint"} />,
      sort: (s) => s.status,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (s) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${s.title}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setViewing(s)}>
              <FileText /> Review questions
            </DropdownMenuItem>
            {canPublish &&
              (s.status === "Published" ? (
                <DropdownMenuItem onSelect={() => setStatusOf(s, "Draft")}>
                  <EyeOff /> Unpublish
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onSelect={() => setStatusOf(s, "Published")}>
                  <Eye /> Publish
                </DropdownMenuItem>
              ))}
            {canPublish && <DropdownMenuSeparator />}
            {canPublish && (
              <DropdownMenuItem className="text-destructive" onSelect={() => setRemoving(s)}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        kicker="Practice test questions"
        title={`Questions for ${testName} practice tests`}
        description="Upload a sheet of questions, check them, then publish them to learners."
      >
        <Button variant="outline" size="sm" onClick={downloadTemplate}>
          <Download /> Download template
        </Button>
        <Button size="sm" disabled={!canUpload} onClick={() => setUploading(true)}>
          <Upload /> Upload questions
        </Button>
      </PageHeader>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi icon={ListChecks} label="Question sets" value={String(sets.length)} />
        <Kpi icon={CheckCircle2} tone="blue" label="Published sets" value={String(live.length)} />
        <Kpi
          icon={FileText}
          tone="lavender"
          label="Questions live"
          value={String(live.reduce((n, s) => n + s.questions.length, 0))}
        />
        <Kpi
          icon={FileSpreadsheet}
          tone="peach"
          label="Drafts to review"
          value={String(sets.length - live.length)}
        />
      </div>
      <p className="mb-4 rounded-[13px] border border-border bg-secondary px-4 py-3 text-xs text-primary">
        {uploaders.length
          ? `${uploaders.join(" and ")} can upload and publish questions.`
          : "No role can upload questions yet."}{" "}
        You are signed in as {me.role}.{" "}
        {!canUpload && "Your role can review questions but not upload them."} This is set by the
        Content permissions on the Roles screen.
      </p>
      <Panel
        title="Question sets"
        description={`Each set is one section of a ${testName} practice test.`}
      >
        <DataTable
          rows={shown}
          columns={columns}
          getId={(s) => s.id}
          pageSize={8}
          searchText={(s) => `${s.title} ${s.section} ${s.by}`}
          searchPlaceholder="Search question sets"
          defaultSort={{ key: "updated", dir: "desc" }}
          emptyTitle="No question sets yet"
          emptyText={`Upload the first questions for ${testName} to get started.`}
          toolbar={
            <>
              <FilterSelect
                label="Section"
                value={section}
                onChange={setSection}
                options={["All sections", ...SECTIONS]}
              />
              <FilterSelect
                label="Status"
                value={status}
                onChange={setStatus}
                options={["Any status", "Published", "Draft"]}
              />
            </>
          }
        />
      </Panel>

      <Dialog open={uploading} onOpenChange={setUploading}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Upload practice test questions</DialogTitle>
            <DialogDescription>
              Use the template's columns. One row is one question, for {testName}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
              <Field label="Set name">
                <Input
                  value={draft.title}
                  placeholder="Reading practice test 2"
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                />
              </Field>
              <Field label="Section">
                <FilterSelect
                  label="Section"
                  className="w-full min-w-0 bg-background"
                  value={draft.section}
                  onChange={(v) => setDraft({ ...draft, section: v })}
                  options={[...SECTIONS]}
                />
              </Field>
            </div>
            <Field
              label="Question sheet (CSV)"
              hint={
                draft.file
                  ? `Loaded ${draft.file}`
                  : "Spreadsheets can be saved as CSV from Excel or Google Sheets."
              }
            >
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileInput}
                  type="file"
                  accept=".csv,text/csv"
                  aria-label="Question sheet file"
                  className="sr-only"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const text = await file.text();
                    setDraft((d) => ({
                      ...d,
                      text,
                      file: file.name,
                      title: d.title || file.name.replace(/\.csv$/i, ""),
                    }));
                    e.target.value = "";
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInput.current?.click()}
                >
                  <Upload /> Choose file
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDraft({ ...draft, text: TEMPLATE_CSV, file: "" })}
                >
                  Fill with the example
                </Button>
              </div>
            </Field>
            <Field label="Or paste the rows here">
              <Textarea
                aria-label="Question rows"
                rows={5}
                className="font-mono text-xs"
                value={draft.text}
                placeholder="type,prompt,option_a,option_b,option_c,option_d,answer,explanation,tip"
                onChange={(e) => setDraft({ ...draft, text: e.target.value, file: "" })}
              />
            </Field>
            {draft.text.trim() && (
              <div className="grid gap-3" role="status">
                <p className="text-sm font-medium">
                  {parsed.questions.length}{" "}
                  {parsed.questions.length === 1 ? "question" : "questions"} ready
                  {parsed.errors.length > 0 &&
                    ` · ${parsed.errors.length} ${parsed.errors.length === 1 ? "row needs" : "rows need"} fixing`}
                </p>
                {parsed.errors.length > 0 && (
                  <ul className="grid gap-1 rounded-[13px] border border-border bg-rose p-3 text-xs text-ink-rose">
                    {parsed.errors.map((e) => (
                      <li
                        key={`${e.row}-${e.message}`}
                        className="grid grid-cols-[auto_minmax(0,1fr)] gap-2"
                      >
                        <TriangleAlert className="mt-0.5 size-3.5" />{" "}
                        <span>
                          Row {e.row}: {e.message}
                        </span>
                      </li>
                    ))}
                    <li className="pl-5.5 text-ink-rose/80">
                      Rows with problems are left out. Fix the sheet and upload it again to include
                      them.
                    </li>
                  </ul>
                )}
                {parsed.questions.length > 0 && (
                  <ul className="grid max-h-64 gap-2 overflow-y-auto">
                    {parsed.questions.map((q) => (
                      <QuestionPreview key={q.n} q={q} />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={!draft.title.trim() || !parsed.questions.length}
              onClick={() => save("Draft")}
            >
              Save as draft
            </Button>
            <Button
              disabled={!canPublish || !draft.title.trim() || !parsed.questions.length}
              onClick={() => save("Published")}
            >
              Publish now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={viewing !== null} onOpenChange={(o) => !o && setViewing(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {viewing && (
            <>
              <SheetHeader className="text-left">
                <StatusBadge
                  status={viewing.status}
                  tone={viewing.status === "Draft" ? "peach" : "mint"}
                />
                <SheetTitle className="pt-2">{viewing.title}</SheetTitle>
                <SheetDescription>
                  {viewing.section} · {viewing.questions.length} questions · uploaded by{" "}
                  {viewing.by}
                </SheetDescription>
              </SheetHeader>
              <div className="grid gap-3 px-4 pb-6">
                {canPublish && (
                  <Button
                    size="sm"
                    variant={viewing.status === "Published" ? "outline" : "default"}
                    onClick={() =>
                      setStatusOf(viewing, viewing.status === "Published" ? "Draft" : "Published")
                    }
                  >
                    {viewing.status === "Published" ? (
                      <>
                        <EyeOff /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye /> Publish to learners
                      </>
                    )}
                  </Button>
                )}
                <ul className="grid gap-2">
                  {viewing.questions.map((q) => (
                    <QuestionPreview key={q.n} q={q} />
                  ))}
                </ul>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Delete this question set?"
        description={`“${removing?.title ?? ""}” and its ${removing?.questions.length ?? 0} questions will be removed${removing?.status === "Published" ? " from learners' practice tests" : ""}. This can't be undone.`}
        confirmLabel="Delete question set"
        onConfirm={() => {
          if (!removing) return;
          setSets((list) => list.filter((s) => s.id !== removing.id));
          log({
            type: "Content",
            action: "Deleted practice test questions",
            resource: removing.title,
            before: removing.status,
          });
          toast.success("Question set deleted", { description: removing.title });
          setRemoving(null);
        }}
      />
    </>
  );
}
