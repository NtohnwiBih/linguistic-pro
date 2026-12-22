"use client";

import { Link } from '@/i18n/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCheck, ChevronRight, Clock3, Flag, Headphones, Info, Leaf, Pause, Play, RotateCcw, ShieldCheck, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { AnswerTutor } from './answer-tutor';
import { isCorrect, type TestId } from './answer-key';
import { TestTwoQuestions } from './test-two-questions';
import { testTwoTitles, testTwoInstructions } from './test-two-data';
import { TEST_ONE_TRACKS } from './audio-tracks';
import { Questions, partTitles, recordingInstructions } from './questions';
import { canPause, canReplay, CHECK_SECONDS, EXAM_SECONDS, formatTime, listeningAnswerError, questionPart, type Mode } from './rules';

export function ListeningTest({ testId = '01', testTracks = TEST_ONE_TRACKS }: { testId?: TestId; testTracks?: string[] }) {
  const titles = testId === '02' ? testTwoTitles : partTitles;
  const instructions = testId === '02' ? testTwoInstructions : recordingInstructions;
  const QuestionPaper = testId === '02' ? TestTwoQuestions : Questions;
  const [part, setPart] = useState(0);
  const [active, setActive] = useState(1);
  const [answers, setAnswers] = useState<Record<number,string>>({});
  const [flags, setFlags] = useState<number[]>([]);
  const [mode, setMode] = useState<Mode>('practice');
  const [modeDialog, setModeDialog] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [checking, setChecking] = useState(false);
  const [used, setUsed] = useState<number[]>([]);
  const [seconds, setSeconds] = useState(EXAM_SECONDS);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [audioError, setAudioError] = useState('');
  const [review, setReview] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [tutorFor, setTutorFor] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [audioPart, setAudioPart] = useState(0);
  const score = Array.from({length:40},(_,i)=>i+1).filter(n => isCorrect(n, answers[n], testId)).length;
  const answered = Object.values(answers).filter(a => a.trim()).length;
  const invalid = Object.entries(answers).filter(([n,v]) => listeningAnswerError(Number(n), v));
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const ready = () => {
      if (Number.isFinite(el.duration)) setDuration(el.duration);
      el.volume = volume / 100;
    };
    ready();
    el.addEventListener('durationchange', ready);
    return () => el.removeEventListener('durationchange', ready);
  }, [audioPart, volume]);
  useEffect(() => {
    const el = audio.current;
    if (!el || mode !== 'mock' || !started || used.includes(audioPart) || submitted || seconds === 0) return;
    let cancelled = false;
    el.play().then(() => {
      if (cancelled) return;
      setPlaying(true);
      setUsed(u => u.includes(audioPart) ? u : [...u, audioPart]);
    }).catch(() => { if (!cancelled) setAudioError('Select play to continue with the next recording.'); });
    return () => { cancelled = true; };
  }, [audioPart, mode, started, submitted]);
  useEffect(() => {
    if (!started || submitted || (mode === 'practice' && !playing && !checking)) return;
    const interval = window.setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(interval);
  }, [started, submitted, mode, playing, checking]);
  useEffect(() => {
    if (seconds === 0) { setReview(true); audio.current?.pause(); setPlaying(false); }
  }, [seconds]);
  const locked = submitted || seconds === 0;
  async function playAudio() {
    const el = audio.current;
    if (!el || locked || checking) return;
    if (playing) { if (canPause(mode)) { el.pause(); setPlaying(false); } return; }
    if (mode === 'mock' && used.includes(audioPart)) return;
    try { await el.play(); setPlaying(true); setUsed(u => u.includes(audioPart) ? u : [...u, audioPart]); setStarted(true); setAudioError(''); }
    catch { setAudioError('The recording could not play. Please try again.'); }
  }
  function navigate(p: number, question = p * 10 + 1) {
    setActive(question);
    if (p !== part) {
      if (mode === 'practice') { audio.current?.pause(); setPlaying(false); setPosition(0); setDuration(0); setAudioPart(p); }
      setPart(p);
    }
    window.setTimeout(() => { document.getElementById(`question-${question}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 100);
  }
  function startMock() { audio.current?.pause(); setPlaying(false); setMode('mock'); setAudioPart(0); setPart(0); setActive(1); setAnswers({}); setFlags([]); setUsed([]); setSeconds(EXAM_SECONDS); setStarted(false); setChecking(false); setPosition(0); setModeDialog(false); }
  function submit() { audio.current?.pause(); setPlaying(false); setSubmitted(true); setReview(false); }
  return <div className="min-h-screen">
    <main className="exam-container pt-7 pb-5">
      <div className="flex flex-wrap items-center justify-between gap-5 mb-7"><div><div className="flex items-center flex-wrap gap-3"><h1 className="text-[28px] font-semibold">IELTS Listening</h1><span className="text-[11px] font-medium text-primary bg-success-soft px-2.5 py-1 rounded flex gap-1.5 items-center"><span className="size-1.5 rounded-full bg-primary" />{mode === 'practice' ? 'Practice mode' : 'Mock conditions · sample'}</span></div><p className="text-sm text-muted-foreground mt-2">Practice Test {testId} <span className="mx-2 text-border">|</span> 4 parts <span className="mx-2">·</span> 40 questions</p></div><div className="flex gap-5 items-center"><Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => mode === 'practice' ? setModeDialog(true) : setMode('practice')} disabled={started || submitted}><ShieldCheck />{mode === 'practice' ? 'Switch to mock exam' : 'Switch to practice'}</Button><div className="border border-border rounded-md bg-card flex gap-3 items-center px-4 py-2.5"><Clock3 className={`size-5 ${seconds < 120 ? 'text-destructive' : 'text-muted-foreground'}`} /><div><p className="text-[10px] text-muted-foreground">{checking ? 'CHECK YOUR ANSWERS' : 'TIME REMAINING'}</p><p className="text-lg font-semibold tabular-nums leading-6">{formatTime(seconds)}</p></div></div></div></div>
      <p className="text-xs text-muted-foreground leading-5 border-l-2 border-border pl-3 mb-6">Independent IELTS-style practice, not an official IELTS test. These recordings are shortened samples, not a full-length Listening exam. Practice allows replay; mock conditions play each recording once, followed by two minutes to check answers. Results are practice marks, not an IELTS band score.</p>
      {tutorFor !== null ? <section className="max-w-3xl" aria-labelledby="tutor-title"><Button variant="ghost" size="sm" className="text-muted-foreground mb-4 px-0" onClick={() => { setTutorFor(null); setReview(true); }}><ArrowLeft />Back to your answers</Button><h2 id="tutor-title" className="text-2xl font-semibold">Ask about Question {tutorFor}</h2><p className="text-sm text-muted-foreground mt-2 mb-6">The tutor explains the passage and the reasoning behind the answer.</p><AnswerTutor testId={testId} key={`${testId}-${tutorFor}`} question={tutorFor} answer={answers[tutorFor] ?? ''} onBack={() => { setTutorFor(null); setReview(true); }} /></section> : <>{submitted ? <section className="py-14 text-center border-y border-border"><CheckCheck className="size-12 text-primary mx-auto mb-5" /><h2 className="text-2xl font-semibold">Test submitted</h2><p className="text-muted-foreground mt-3">You completed {answered} of 40 questions.</p><p className="text-sm text-muted-foreground mt-2">Score: {score} / 40. Open your answers to ask the tutor about any you missed.</p><Button className="mt-5" variant="outline" onClick={() => setReview(true)}>View your answers</Button></section> : null}
      <div className="exam-layout mt-2"><div>
        <div className="flex items-center justify-between mb-5"><div className="flex items-center gap-3"><span className="flex items-center justify-center size-9 rounded-md bg-accent text-primary"><Headphones className="size-5" /></span><div><h2 className="font-semibold text-lg">Part {part + 1}</h2><p className="text-xs text-muted-foreground">{titles[part]}</p></div></div><span className="text-xs text-muted-foreground">Questions {part * 10 + 1}–{part * 10 + 10}</span></div>
        <div className="audio-panel"><div className="flex items-center justify-between mb-4"><span className="text-sm font-medium">Part {audioPart + 1} recording</span><span className="text-[11px] text-muted-foreground flex gap-1.5 items-center"><Headphones className="size-3" />Sample audio</span></div>{!testTracks[audioPart] && <p className="text-xs text-muted-foreground mb-3">The recording for this part is being prepared.</p>}<audio ref={audio} key={audioPart} src={testTracks[audioPart] || undefined} preload="metadata" onLoadedMetadata={e => { setDuration(e.currentTarget.duration); e.currentTarget.volume = volume / 100; }} onTimeUpdate={e => setPosition(e.currentTarget.currentTime)} onEnded={() => { setPlaying(false); if (mode === 'mock' && audioPart < 3) { setAudioPart(audioPart + 1); setPart(audioPart + 1); setActive((audioPart + 1) * 10 + 1); setPosition(0); setDuration(0); } else if (mode === 'mock' && audioPart === 3) { setChecking(true); setSeconds(CHECK_SECONDS); } }} onError={() => setAudioError('Recording unavailable. Please check your connection.')} />
          <div className="flex items-center gap-4"><Button size="icon" className="size-11 rounded-full shrink-0" onClick={playAudio} aria-label={playing ? 'Pause recording' : 'Play recording'} disabled={!testTracks[audioPart] || locked || checking || (mode === 'mock' && (playing || used.includes(audioPart)))}>{playing ? <Pause className="fill-current" /> : <Play className="fill-current" />}</Button><div className="flex-1 min-w-0"><div className="audio-wave" aria-label="Recording progress">{Array.from({length:90}, (_,i) => <span key={i} className={duration && i / 90 < position / duration ? 'heard' : ''} />)}</div><div className="flex justify-between mt-1 text-[10px] tabular-nums text-muted-foreground"><span>{formatTime(position)}</span><span>{formatTime(duration)}</span></div></div><div className="flex gap-2 items-center"><Volume2 className="size-4 text-muted-foreground" /><input className="w-16 sm:w-20" type="range" min="0" max="100" value={volume} aria-label="Volume" onChange={e => { const v = Number(e.target.value); setVolume(v); if (audio.current) audio.current.volume = v / 100; }} /></div><Button variant="ghost" size="icon" title="Replay recording" aria-label="Replay recording" className="text-muted-foreground" disabled={!canReplay(mode) || locked} onClick={() => { if (audio.current) { audio.current.currentTime = 0; setPosition(0); } }}><RotateCcw /></Button></div><p className="text-[11px] text-muted-foreground mt-3">{mode === 'practice' ? 'You can pause and replay the recording in practice mode.' : 'The recording plays once. Pausing and replay are not available.'}</p>{audioError && <p role="alert" className="text-destructive text-xs mt-2">{audioError}</p>}</div>
        <div className="flex items-start gap-2.5 text-xs leading-5 text-muted-foreground mt-5"><Info className="size-4 shrink-0 mt-0.5 text-primary" /><p>{instructions[part]}<br /><span className="text-foreground">First, you have some time to look at Questions {part * 10 + 1}–{part * 10 + 10}.</span></p></div>
        <div className="exam-paper"><QuestionPaper part={part} answers={answers} flags={flags} onAnswer={(n,v) => setAnswers(a => ({...a, [n]: v}))} onFlag={n => setFlags(f => f.includes(n) ? f.filter(x => x !== n) : [...f,n])} onFocus={setActive} disabled={locked} /></div>
        <div className="flex items-center justify-between gap-3 mt-6"><Button variant="outline" disabled={part === 0} onClick={() => navigate(part - 1)}><ArrowLeft />Previous part</Button><span className="text-xs text-muted-foreground hidden sm:block">Part {part + 1} of 4</span>{part < 3 ? <Button onClick={() => navigate(part + 1)}>Next part<ArrowRight /></Button> : <Button onClick={() => setReview(true)}>Review answers<CheckCheck /></Button>}</div>
      </div>
      <aside className="exam-sidebar"><div className="navigator"><h2 className="font-semibold text-sm">Question navigator</h2><p className="text-xs text-muted-foreground mt-1.5">{answered} of 40 answered</p><div className="progress-track mt-4 mb-5"><progress value={answered} max={40} aria-label="Questions answered" /></div><div className="navigator-parts">{Array.from({length:4}, (_,p) => <div key={p} className="mb-5"><div className="flex justify-between text-xs mb-2.5"><span className={p === part ? 'text-primary font-semibold' : 'font-medium'}>Part {p+1}</span><span className="text-muted-foreground">{p*10+1}–{p*10+10}</span></div><div className="question-grid">{Array.from({length:10},(_,i) => { const n = p*10+i+1; return <Button key={n} variant="ghost" className={`question-cell ${answers[n]?.trim() ? 'answered' : ''} ${active === n ? 'current' : ''} ${flags.includes(n) ? 'flagged' : ''}`} aria-label={`Go to question ${n}${answers[n]?.trim() ? ', answered' : ', unanswered'}${flags.includes(n) ? ', flagged' : ''}`} onClick={() => navigate(questionPart(n),n)}>{n}</Button>; })}</div></div>)}</div><div className="flex flex-wrap gap-3 border-t border-border pt-4 text-[10px] text-muted-foreground"><span className="flex items-center gap-1.5"><i className="legend-dot answered" />Answered</span><span className="flex items-center gap-1.5"><i className="legend-dot" />Unanswered</span><span className="flex items-center gap-1.5"><i className="legend-dot flagged" />Flagged</span></div><Button variant="outline" className="w-full mt-5" onClick={() => setReview(true)}><CheckCheck />Review answers</Button></div><div className="exam-tips"><p className="flex gap-2 items-center text-foreground font-medium mb-2"><Flag className="size-3.5" />A little reminder</p><p>Pay attention to the word limit for each question. Spelling matters.</p><p className="mt-2">You can flag any question to come back to it later.</p></div><p className="flex justify-center items-center gap-1.5 text-[10px] text-muted-foreground mt-5"><Check className="size-3 text-primary" />Answers kept during this session</p></aside></div></>}
      <footer className="exam-footer flex items-center justify-between gap-4"><span className="text-[11px] text-muted-foreground">Take it one question at a time.</span><Button variant="outline" onClick={() => setReview(true)} disabled={submitted}>Finish test<ArrowRight /></Button></footer>
    </main>
    <Dialog open={modeDialog} onOpenChange={setModeDialog}><DialogContent><DialogTitle>Start a mock examination?</DialogTitle><DialogDescription>You will have 30 minutes for listening and 2 minutes to check your answers. Each recording plays once, without pausing. The two-minute checking period begins when the last recording ends. These shortened sample recordings are not a full-length examination. Switching clears your current answers.</DialogDescription><DialogFooter><Button variant="outline" onClick={() => setModeDialog(false)}>Keep practising</Button><Button onClick={startMock}>Start mock exam<ArrowRight /></Button></DialogFooter></DialogContent></Dialog>
    <Dialog open={review} onOpenChange={setReview}><DialogContent className="max-w-2xl"><DialogTitle>{submitted ? 'Your submitted answers' : 'Review your answers'}</DialogTitle><DialogDescription>{submitted ? `${score} correct · ${40 - score} missed · ` : ''}{answered} answered · {40 - answered} unanswered · {flags.length} flagged{invalid.length ? ` · ${invalid.length} over the word limit` : ''}</DialogDescription><div className="review-grid">{Array.from({length:40},(_,i) => { const n=i+1; return <div key={n} className="review-entry"><div className="flex items-center justify-between"><span className="font-semibold">{n}</span>{flags.includes(n) && <Flag className="size-3 text-warning" />}</div><p className={`review-answer mt-1 ${submitted ? (isCorrect(n, answers[n], testId) ? 'text-primary' : 'text-destructive') : 'text-muted-foreground'}`}>{answers[n] || 'Unanswered'}</p>{submitted && !isCorrect(n, answers[n], testId) && <Button variant="link" size="sm" className="h-6 px-0 text-[11px]" onClick={() => { setReview(false); setTutorFor(n); window.scrollTo({ top: 0 }); }}>Ask why</Button>}{!submitted && <Button variant="link" size="sm" className="h-6 px-0 text-[11px]" onClick={() => {setReview(false); navigate(questionPart(n),n);}}>Review</Button>}</div>; })}</div>{invalid.length > 0 && <p className="text-xs text-destructive" role="alert">Word limits exceeded in Questions {invalid.map(([n]) => n).join(', ')}{seconds > 0 ? '. You can submit, but these answers receive no mark.' : '. Time has ended; answers cannot be changed.'}</p>}<DialogFooter><Button variant="outline" onClick={() => setReview(false)}>{submitted ? 'Close' : 'Back to test'}</Button>{!submitted && <Button onClick={submit}>Submit answers<CheckCheck /></Button>}</DialogFooter></DialogContent></Dialog>
  </div>;
}