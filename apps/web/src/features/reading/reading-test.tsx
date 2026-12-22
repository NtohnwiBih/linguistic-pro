"use client";

import { Link } from '@/i18n/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCheck, ChevronRight, Clock3, Flag, Info, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { formatTime } from '@/features/listening/rules';
import { passages, type Group } from './reading-data';
import { isReadingCorrect, overWordLimit, passageOf, READING_SECONDS, readingScore } from './reading-rules';

const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const fixedChoices: Partial<Record<Group['type'], string[]>> = { tfng: ['TRUE', 'FALSE', 'NOT GIVEN'], ynng: ['YES', 'NO', 'NOT GIVEN'] };

export function ReadingTest() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flags, setFlags] = useState<number[]>([]);
  const [seconds, setSeconds] = useState(READING_SECONDS);
  const [review, setReview] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const passage = passages[index] ?? passages[0]!;
  const locked = submitted || seconds === 0;
  const answered = Object.values(answers).filter(a => a.trim()).length;
  const invalid = overWordLimit(answers);
  const score = readingScore(answers);
  const first = index === 0 ? 1 : index === 1 ? 14 : 27;
  const last = index === 0 ? 13 : index === 1 ? 26 : 40;

  useEffect(() => {
    if (submitted) return;
    const t = window.setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [submitted]);
  useEffect(() => { if (seconds === 0) setReview(true); }, [seconds]);

  const set = (n: number, v: string) => setAnswers(a => ({ ...a, [n]: v }));
  function go(n: number) {
    setIndex(passageOf(n));
    window.setTimeout(() => document.getElementById(`rq-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
  }
  const flagButton = (n: number) => <button type="button" onClick={() => setFlags(f => f.includes(n) ? f.filter(x => x !== n) : [...f, n])} aria-label={`Flag question ${n}`} aria-pressed={flags.includes(n)} className={`shrink-0 p-1 rounded ${flags.includes(n) ? 'text-warning' : 'text-muted-foreground/60 hover:text-muted-foreground'}`}><Flag className="size-3.5" /></button>;
  const num = (n: number) => <span className="reading-num">{n}</span>;
  const status = (n: number) => submitted ? <span className={`text-[11px] ml-2 ${isReadingCorrect(n, answers[n]) ? 'text-primary' : 'text-destructive'}`}>{isReadingCorrect(n, answers[n]) ? 'Correct' : 'Incorrect'}</span> : null;

  function renderGroup(g: Group) {
    const choices = fixedChoices[g.type];
    return <section key={g.range} className="mb-9">
      <h3 className="font-semibold text-sm">Questions {g.range}</h3>
      <p className="text-sm mt-1.5">{g.instruction}</p>
      {g.note && <p className="text-xs text-muted-foreground mt-1.5 leading-5">{g.note}</p>}
      {g.options && <div className="border border-border rounded-md bg-muted/40 px-4 py-3 mt-4 text-sm space-y-1">{g.options.map(o => <p key={o}>{o}</p>)}</div>}
      <div className="mt-4 space-y-4">{g.items.map(item => {
        const n = item.n;
        if (choices) return <div key={n} id={`rq-${n}`} className="flex gap-3 items-start">{num(n)}<div className="flex-1 min-w-0"><p className="text-sm leading-6">{item.text}{status(n)}</p><div className="flex flex-wrap gap-2 mt-2" role="radiogroup" aria-label={`Question ${n}`}>{choices.map(c => <button key={c} type="button" role="radio" aria-checked={answers[n] === c} disabled={locked} onClick={() => set(n, c)} className={`reading-choice ${answers[n] === c ? 'selected' : ''}`}>{c}</button>)}</div></div>{flagButton(n)}</div>;
        if (g.type === 'choice') return <div key={n} id={`rq-${n}`} className="flex gap-3 items-start">{num(n)}<fieldset className="flex-1 min-w-0" disabled={locked}><legend className="text-sm leading-6">{item.text}{status(n)}</legend><div className="mt-2 space-y-1.5">{item.options?.map((o, i) => { const l = letters[i] ?? ''; return <label key={l} className="flex gap-2.5 items-start text-sm cursor-pointer"><input type="radio" className="mt-1 accent-primary" name={`rq-${n}`} checked={answers[n] === l} onChange={() => set(n, l)} /><span><b className="font-semibold mr-1.5">{l}</b>{o}</span></label>; })}</div></fieldset>{flagButton(n)}</div>;
        if (g.type === 'heading' || g.type === 'ending') {
          const opts = (g.options ?? []).map(o => o.split(/\s{2}/)[0] ?? o);
          return <div key={n} id={`rq-${n}`} className="flex gap-3 items-center">{num(n)}<label className="flex-1 min-w-0 text-sm flex flex-wrap items-center gap-3"><span>{item.text}</span><select className="reading-select" disabled={locked} value={answers[n] ?? ''} onChange={e => set(n, e.target.value)} aria-label={`Question ${n}`}><option value="">Select</option>{opts.map(o => <option key={o} value={o}>{o}</option>)}</select>{status(n)}</label>{flagButton(n)}</div>;
        }
        const [before, after] = item.text.split('____');
        const over = invalid.includes(n);
        return <div key={n} id={`rq-${n}`} className="flex gap-3 items-start">{num(n)}<div className="flex-1 min-w-0"><p className="text-sm leading-8">{before}<input className={`reading-gap ${over ? 'invalid' : ''}`} aria-label={`Question ${n}`} disabled={locked} value={answers[n] ?? ''} onChange={e => set(n, e.target.value)} />{after}{status(n)}</p>{over && <p className="text-[11px] text-destructive" role="alert">Use no more than {g.wordLimit} words.</p>}</div>{flagButton(n)}</div>;
      })}</div>
    </section>;
  }

  return <div className="min-h-screen">
     <main className="exam-container pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6"><div><h1 className="text-[28px] font-semibold">IELTS Reading</h1><p className="text-sm text-muted-foreground mt-2">Academic · 3 passages · 40 questions · 60 minutes</p></div><div className="flex gap-1.5" role="tablist" aria-label="Passages">{passages.map((p, i) => <Button key={p.title} role="tab" aria-selected={i === index} variant={i === index ? 'default' : 'outline'} size="sm" onClick={() => setIndex(i)}>Passage {i + 1}</Button>)}</div></div>
      <p className="text-xs text-muted-foreground leading-5 border-l-2 border-border pl-3 mb-6">Independent Academic IELTS-style practice with original passages, not an official IELTS test. You have 60 minutes for all three passages, including checking; there is no extra transfer time. Each correct answer earns one mark. Answers over the stated word limit receive no mark.</p>
      {submitted && <section className="py-8 mb-6 text-center border-y border-border"><CheckCheck className="size-10 text-primary mx-auto mb-3" /><h2 className="text-xl font-semibold">Test submitted</h2><p className="text-sm text-muted-foreground mt-2">Score: {score} / 40. Correct and incorrect answers are marked beside each question.</p></section>}
      <div className="reading-split">
        <article className="reading-pane" aria-labelledby="passage-title">
          <p className="text-xs text-muted-foreground flex gap-2 items-start leading-5"><Info className="size-4 shrink-0 text-primary" />{passage.intro}</p>
          <h2 id="passage-title" className="text-xl font-semibold mt-5 mb-4">{passage.title}</h2>
          <div className="space-y-4 text-[15px] leading-7">{passage.paragraphs.map((p, i) => <p key={i} className={p.label ? 'flex gap-3' : ''}>{p.label && <b className="font-semibold shrink-0">{p.label}</b>}<span>{p.text}</span></p>)}</div>
        </article>
        <div className="reading-pane">{passage.groups.map(renderGroup)}</div>
      </div>
      <div className="flex items-center justify-between gap-3 mt-6"><Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}><ArrowLeft />Previous passage</Button><span className="text-xs text-muted-foreground hidden sm:block">Questions {first}–{last}</span>{index < 2 ? <Button onClick={() => setIndex(index + 1)}>Next passage<ArrowRight /></Button> : <Button onClick={() => setReview(true)}>Review answers<CheckCheck /></Button>}</div>
      <nav aria-label="Question navigator" className="reading-nav mt-6"><div className="flex justify-between text-xs mb-3"><span className="font-medium">Question navigator</span><span className="text-muted-foreground">{answered} of 40 answered</span></div><div className="reading-nav-grid">{Array.from({ length: 40 }, (_, i) => { const n = i + 1; return <Button key={n} variant="ghost" onClick={() => go(n)} className={`question-cell ${answers[n]?.trim() ? 'answered' : ''} ${flags.includes(n) ? 'flagged' : ''} ${passageOf(n) === index ? 'current-part' : ''}`} aria-label={`Go to question ${n}${answers[n]?.trim() ? ', answered' : ', unanswered'}${flags.includes(n) ? ', flagged' : ''}`}>{n}</Button>; })}</div></nav>
    </main>
    <Dialog open={review} onOpenChange={setReview}><DialogContent className="max-w-2xl"><DialogTitle>{submitted ? 'Your submitted answers' : seconds === 0 ? 'Time is up' : 'Review your answers'}</DialogTitle><DialogDescription>{submitted ? `${score} correct · ` : ''}{answered} answered · {40 - answered} unanswered · {flags.length} flagged{invalid.length ? ` · ${invalid.length} over the word limit` : ''}</DialogDescription><div className="review-grid">{Array.from({ length: 40 }, (_, i) => { const n = i + 1; return <div key={n} className="review-entry"><div className="flex items-center justify-between"><span className="font-semibold">{n}</span>{flags.includes(n) && <Flag className="size-3 text-warning" />}</div><p className={`review-answer mt-1 ${submitted ? (isReadingCorrect(n, answers[n]) ? 'text-primary' : 'text-destructive') : 'text-muted-foreground'}`}>{answers[n] || 'Unanswered'}</p>{!submitted && <Button variant="link" size="sm" className="h-6 px-0 text-[11px]" onClick={() => { setReview(false); go(n); }}>Review</Button>}</div>; })}</div>{invalid.length > 0 && !submitted && <p className="text-xs text-destructive" role="alert">{seconds > 0 ? `Word limits exceeded in Questions ${invalid.join(', ')}. You can submit, but these answers receive no mark.` : `Word limits exceeded in Questions ${invalid.join(', ')}.`}</p>}<DialogFooter><Button variant="outline" onClick={() => setReview(false)}>{submitted ? 'Close' : 'Back to test'}</Button>{!submitted && <Button onClick={() => { setSubmitted(true); setReview(false); window.scrollTo({ top: 0 }); }}>Submit answers<CheckCheck /></Button>}</DialogFooter></DialogContent></Dialog>
  </div>;
}
