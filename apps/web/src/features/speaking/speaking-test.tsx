"use client";

import { Link } from '@/i18n/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCheck, ChevronRight, Clock3, Leaf, Mic, Square, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatTime } from '@/features/listening/rules';
import { cueCard, partTwoFollowUps, longTurnPhase, questionsFor, recordedCount, speakingParts, speakingQuestions, type SpeakingPart } from './speaking-rules';

export function SpeakingTest() {
  const [part, setPart] = useState<SpeakingPart>(1);
  const [review, setReview] = useState(false);
  const [recordings, setRecordings] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string | null>(null);
  const [micError, setMicError] = useState('');
  const [longStart, setLongStart] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const recorder = useRef<MediaRecorder | null>(null);
  const done = recordedCount(recordings);
  const info = speakingParts[part - 1] ?? speakingParts[0];
  const elapsed = longStart === null ? 0 : Math.floor((now - longStart) / 1000);
  const turn = longTurnPhase(elapsed);

  useEffect(() => {
    if (longStart === null || turn.phase === 'done') return;
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [longStart, turn.phase]);
  useEffect(() => { if (longStart !== null && turn.phase === 'talk' && !active && !recordings['2-1']) void start('2-1'); }, [turn.phase]);
  useEffect(() => { if (turn.phase === 'done' && active === '2-1') stop(); }, [turn.phase]);
  useEffect(() => () => { recorder.current?.stream.getTracks().forEach(t => t.stop()); }, []);
  useEffect(() => {
    if (!done) return;
    const protect = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', protect);
    return () => window.removeEventListener('beforeunload', protect);
  }, [done]);

  async function start(id: string) {
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        setRecordings(r => ({ ...r, [id]: url }));
        setActive(null);
      };
      recorder.current = rec;
      rec.start();
      setActive(id);
    } catch {
      setMicError('Microphone access is needed to record. Allow it in your browser and try again.');
    }
  }
  function stop() { if (recorder.current?.state === 'recording') recorder.current.stop(); }
  function remove(id: string) { setRecordings(r => { const n = { ...r }; if (n[id]) URL.revokeObjectURL(n[id]); delete n[id]; return n; }); }
  function go(p: SpeakingPart) { if (active) stop(); setPart(p); setReview(false); window.scrollTo({ top: 0 }); }
  function allowLeave(e: React.MouseEvent<HTMLAnchorElement>) { if (done && !window.confirm('Leave the speaking test? Your recordings will be cleared.')) e.preventDefault(); }

  function Recorder({ id }: { id: string }) {
    const url = recordings[id];
    const isActive = active === id;
    return <div className="flex flex-wrap items-center gap-2 mt-3">
      {isActive ? <Button size="sm" variant="destructive" onClick={stop}><Square />Stop recording</Button>
        : <Button size="sm" variant={url ? 'outline' : 'default'} disabled={Boolean(active) || (id === '2-1' && turn.phase === 'prep' && longStart !== null)} onClick={() => start(id)}><Mic />{url ? 'Record again' : 'Record answer'}</Button>}
      {isActive && <span className="text-xs text-destructive flex items-center gap-1.5" role="status"><span className="size-2 rounded-full bg-destructive animate-pulse" />Recording…</span>}
      {url && !isActive && <><audio controls src={url} className="h-9 max-w-full" aria-label="Your recording" /><Button size="sm" variant="ghost" aria-label="Delete recording" onClick={() => remove(id)}><Trash2 /></Button></>}
    </div>;
  }

  return <div className="min-h-screen">
    <main className="exam-container pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6"><div><h1 className="text-[28px] font-semibold">IELTS Speaking</h1><p className="text-sm text-muted-foreground mt-2">3 parts · self-recorded practice · IELTS interview: 11–14 minutes</p></div><div className="flex gap-2" role="tablist" aria-label="Speaking parts">{speakingParts.map(p => <Button key={p.part} role="tab" aria-selected={part === p.part && !review} size="sm" variant={part === p.part && !review ? 'default' : 'outline'} onClick={() => go(p.part)}>Part {p.part}</Button>)}</div></div>
      <p className="text-xs text-muted-foreground leading-5 border-l-2 border-border pl-3 mb-6">Independent IELTS-style speaking practice, not an official Speaking interview. In IELTS, an examiner leads an 11–14-minute interview: Part 1 lasts 4–5 minutes, Part 2 lasts 3–4 minutes including preparation and follow-up, and Part 3 lasts 4–5 minutes. Here you control navigation and re-recording.</p>
      {micError && <p role="alert" className="text-sm text-destructive mb-4">{micError}</p>}
      {review ? <section aria-labelledby="speaking-review" className="border-t border-border pt-7">
        <Button variant="ghost" size="sm" className="px-0 mb-4" onClick={() => go(3)}><ArrowLeft />Back to test</Button>
        <CheckCheck className="size-8 text-primary mb-3" /><h2 id="speaking-review" className="text-2xl font-semibold">Review your speaking</h2>
        <p className="text-sm text-muted-foreground mt-2">Listen back to your answers. Recordings stay on this device and are cleared when you leave. No band score is assigned. IELTS examiners assess Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, and Pronunciation.</p>
        <div className="mt-8 grid gap-8">{speakingParts.map(p => <div key={p.part} className="border-t border-border pt-5"><h3 className="font-semibold">Part {p.part} · {p.title}</h3>{questionsFor(p.part).map(q => <div key={q.id} className="mt-4 min-w-0"><p className="text-sm">{q.text}</p>{recordings[q.id] ? <audio controls src={recordings[q.id]} className="h-9 mt-2 max-w-full" /> : <p className="text-xs text-warning mt-1">Not recorded</p>}</div>)}</div>)}</div>
      </section> : <section className="border-t border-border pt-7" aria-labelledby="part-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="part-heading" className="text-sm font-semibold">PART {part} · {info?.title.toUpperCase()}</h2><span className="text-xs text-muted-foreground">{info?.minutes}</span></div>
        <p className="text-sm text-muted-foreground mt-2">{info?.intro}</p>
        {part === 2 ? <div className="mt-6 max-w-2xl">
          <article className="border border-border rounded-md p-5 bg-card"><h3 className="font-semibold">{cueCard.topic}</h3><p className="text-sm mt-3">You should say:</p><ul className="text-sm list-disc pl-5 mt-1 space-y-1">{cueCard.points.map(pt => <li key={pt}>{pt}</li>)}</ul><p className="text-sm mt-1">{cueCard.finalPoint}</p></article>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {longStart === null ? <Button onClick={() => { setLongStart(Date.now()); setNow(Date.now()); }}><Clock3 />Start 1-minute preparation</Button>
              : <p className="text-sm font-medium flex items-center gap-2" role="timer" aria-live="polite"><Clock3 className="size-4" />{turn.phase === 'prep' ? `Preparation · ${formatTime(turn.left)}` : turn.phase === 'talk' ? `Speaking · ${formatTime(turn.left)} left` : 'Long turn finished'}</p>}
            {longStart !== null && turn.phase === 'prep' && <Button variant="outline" size="sm" onClick={() => setLongStart(Date.now() - 60000)}>Start speaking now</Button>}
          </div>
          <p className="text-xs text-muted-foreground mt-3">Recording starts automatically when preparation ends and stops after two minutes. You can make notes on paper while you prepare.</p>
          <Recorder id="2-1" />
          <div className="border-t border-border mt-6 pt-4"><h3 className="text-sm font-semibold">After the long turn</h3><p className="text-xs text-muted-foreground mt-2">The examiner asks one or two brief questions on the same topic. Practise answering these aloud.</p><ul className="list-disc pl-5 mt-3 space-y-2 text-sm">{partTwoFollowUps.map(q => <li key={q}>{q}</li>)}</ul></div>
        </div> : <ol className="mt-6 grid gap-6 max-w-2xl">{questionsFor(part).map((q, i) => <li key={q.id} className="border-t border-border pt-4 first:border-0 first:pt-0"><p className="text-sm"><span className="text-muted-foreground mr-2">{i + 1}.</span>{q.text}</p><Recorder id={q.id} /></li>)}</ol>}
        <div className="border-t border-border flex flex-wrap justify-between gap-3 mt-8 pt-5">
          {part > 1 ? <Button variant="outline" onClick={() => go((part - 1) as SpeakingPart)}><ArrowLeft />Previous part</Button> : <span />}
          {part < 3 ? <Button variant="outline" onClick={() => go((part + 1) as SpeakingPart)}>Next part<ArrowRight /></Button> : <Button onClick={() => { if (active) stop(); setReview(true); window.scrollTo({ top: 0 }); }}><CheckCheck />Finish and review</Button>}
        </div>
      </section>}
    </main>
  </div>;
}
