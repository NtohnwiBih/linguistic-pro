"use client";

import { Link } from '@/i18n/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCheck, ChevronRight, Clock3, Download, FileText, Flag, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatTime } from '@/features/listening/rules';
import { TransportChart } from './transport-chart';
import { countWritingWords, remainingWritingSeconds, WRITING_SECONDS, writingDownload, writingLocked, writingTasks, type WritingAnswers, type WritingTaskId } from './writing-rules';

export function WritingTest() {
  const [taskId, setTaskId] = useState<WritingTaskId>(1);
  const [answers, setAnswers] = useState<WritingAnswers>({ 1: '', 2: '' });
  const [flags, setFlags] = useState<WritingTaskId[]>([]);
  const [seconds, setSeconds] = useState(WRITING_SECONDS);
  const [review, setReview] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const task = taskId === 1 ? writingTasks[0] : writingTasks[1];
  const words = countWritingWords(answers[taskId]);
  const locked = writingLocked(seconds, submitted);
  const hasAnswers = Boolean(answers[1].trim() || answers[2].trim());

  useEffect(() => {
    if (submitted || seconds === 0) return;
    const timer = window.setInterval(() => setSeconds(remainingWritingSeconds), 1000);
    return () => window.clearInterval(timer);
  }, [submitted, seconds === 0]);
  useEffect(() => { if (seconds === 0) setReview(true); }, [seconds]);
  useEffect(() => {
    if (!hasAnswers || submitted) return;
    const protect = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', protect);
    return () => window.removeEventListener('beforeunload', protect);
  }, [hasAnswers, submitted]);

  function allowLeave(event: React.MouseEvent<HTMLAnchorElement>) {
    if (hasAnswers && !submitted && !window.confirm('Leave the writing test? Your responses will be cleared.')) event.preventDefault();
  }
  function editTask(id: WritingTaskId) { setTaskId(id); setReview(false); window.scrollTo({ top: 0 }); }
  function download() {
    const url = URL.createObjectURL(new Blob([writingDownload(answers)], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'linguisticPro-writing-test-01.txt';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div className="min-h-screen">
    <main className="exam-container pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6"><div><h1 className="text-[28px] font-semibold">IELTS Writing</h1><p className="text-sm text-muted-foreground mt-2">Academic · 2 tasks · 60 minutes</p></div><div className="flex gap-2" role="tablist" aria-label="Writing tasks">{writingTasks.map(t => <Button key={t.id} role="tab" id={`writing-tab-${t.id}`} aria-selected={taskId === t.id && !review} aria-controls="writing-task-panel" size="sm" variant={taskId === t.id && !review ? 'default' : 'outline'} onClick={() => editTask(t.id)}>Task {t.id}{answers[t.id].trim() && <FileText className="size-3" />}{flags.includes(t.id) && <Flag className="size-3" />}</Button>)}</div></div>
      <p className="text-xs text-muted-foreground leading-5 border-l-2 border-border pl-3 mb-6">Independent Academic IELTS-style practice with original tasks, not an official IELTS test. Complete both tasks in 60 minutes. Write full, connected sentences in an academic or semi-formal style, not notes or bullet points. Task 2 carries twice the weight of Task 1.</p>
      {review ? <section aria-labelledby="writing-review-title" className="border-t border-border pt-7">
        {!submitted && seconds > 0 && <Button variant="ghost" size="sm" className="px-0 mb-4" onClick={() => setReview(false)}><ArrowLeft />Back to test</Button>}
        <div className="flex flex-wrap justify-between items-start gap-4"><div><CheckCheck className="size-8 text-primary mb-3" /><h2 id="writing-review-title" className="text-2xl font-semibold">{submitted ? 'Test submitted' : seconds === 0 ? 'Time is up' : 'Review your writing'}</h2><p className="text-sm text-muted-foreground mt-2">{submitted ? 'Your responses are ready to download. No band score has been assigned.' : seconds === 0 ? 'Your responses are now locked. Review them before submitting.' : 'Check both responses before submitting. IELTS examiners assess Task Achievement (Task 1) / Task Response (Task 2), Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy. No automated band score is assigned here.'}</p></div><Button variant="outline" onClick={download}><Download />Download responses</Button></div>
        <div className="grid gap-8 mt-8 md:grid-cols-2">{writingTasks.map(t => { const count = countWritingWords(answers[t.id]); return <article key={t.id} className="min-w-0 border-t border-border pt-5"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Writing Task {t.id}</h3><span className={`text-xs ${count < t.minimum ? 'text-warning' : 'text-primary'}`}>{count} / {t.minimum} words minimum</span></div><p className="text-xs text-muted-foreground mt-2">{t.title}{flags.includes(t.id) ? ' · Flagged for review' : ''}</p><p className="whitespace-pre-wrap break-words text-sm leading-7 mt-5">{answers[t.id].trim() || 'No response written.'}</p>{count < t.minimum && <p className="text-xs text-warning mt-4">{t.minimum - count} words below the required minimum. In IELTS, an under-length response may be penalised.</p>}{!locked && <Button variant="link" size="sm" className="px-0 mt-3" onClick={() => editTask(t.id)}>Edit Task {t.id}<ArrowRight /></Button>}</article>; })}</div>
        {!submitted && <div className="border-t border-border mt-8 pt-6 flex justify-end"><Button onClick={() => { setSubmitted(true); window.scrollTo({ top: 0 }); }}>Submit writing<CheckCheck /></Button></div>}
      </section> : <>
        {submitted && <div role="status" className="border-y border-border py-4 mb-6 text-sm flex items-center gap-2"><CheckCheck className="size-4 text-primary" />Submitted · Responses are read-only.</div>}
        <div className="writing-split" role="tabpanel" id="writing-task-panel" aria-labelledby={`writing-tab-${taskId}`}>
          <article className="min-w-0" aria-labelledby="writing-task-heading"><div className="flex items-center justify-between gap-3"><h2 id="writing-task-heading" className="text-sm font-semibold">WRITING TASK {task.id}</h2><span className="text-xs text-muted-foreground">About {task.minutes} minutes</span></div><h3 className="text-xl font-semibold mt-5">{task.title}</h3><p className="text-sm leading-7 mt-4">{task.prompt}</p><p className="text-sm leading-7 mt-4 font-medium">{task.instruction}</p><p className="text-sm mt-4">Write at least <strong>{task.minimum} words.</strong></p>{taskId === 1 ? <TransportChart /> : <p className="border-t border-border mt-7 pt-5 text-xs text-muted-foreground leading-6">Task 2 contributes twice as much as Task 1 to the overall Writing score.</p>}</article>
          <section className="writing-editor" aria-labelledby="response-label"><div className="flex justify-between items-center gap-3 mb-4"><label id="response-label" htmlFor="writing-response" className="text-sm font-semibold">Your response</label><Button variant="ghost" size="sm" aria-pressed={flags.includes(taskId)} className={flags.includes(taskId) ? 'text-warning' : 'text-muted-foreground'} onClick={() => setFlags(f => f.includes(taskId) ? f.filter(id => id !== taskId) : [...f, taskId])}><Flag />{flags.includes(taskId) ? 'Flagged' : 'Flag for review'}</Button></div><Textarea id="writing-response" value={answers[taskId]} readOnly={locked} spellCheck={false} className="writing-response" placeholder={`Write your ${task.kind.toLowerCase()} here…`} onChange={e => { if (!locked) setAnswers(a => ({ ...a, [taskId]: e.target.value })); }} /><div className="flex justify-between gap-3 items-center mt-4 text-xs"><span aria-live="polite" className={words >= task.minimum ? 'text-primary font-medium' : 'text-muted-foreground'}>{words} words</span><span className="text-muted-foreground">Minimum {task.minimum} words</span></div><progress className="writing-progress mt-3" value={Math.min(words, task.minimum)} max={task.minimum} aria-label={`Task ${taskId} word count progress`} /></section>
        </div>
        <div className="border-t border-border flex flex-wrap justify-between gap-3 mt-7 pt-5"><Button variant="outline" onClick={() => editTask(taskId === 1 ? 2 : 1)}>{taskId === 2 && <ArrowLeft />}{taskId === 1 ? 'Next task' : 'Previous task'}{taskId === 1 && <ArrowRight />}</Button><Button variant="outline" onClick={() => { setReview(true); window.scrollTo({ top: 0 }); }}><CheckCheck />{submitted ? 'View responses' : 'Review writing'}</Button></div>
      </>}
    </main>
  </div>;
}