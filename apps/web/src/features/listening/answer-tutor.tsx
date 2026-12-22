"use client";

import { useRef, useState } from 'react';
import { MessageCircleQuestion, Send, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getAnswerKey, getQuestionPrompts, type TestId } from './answer-key';

export function AnswerTutor({ question, answer, onBack, testId = '01' }: { question: number; answer: string; onBack: () => void; testId?: TestId }) {
  const [ask, setAsk] = useState('');
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const stop = useRef<AbortController | null>(null);
  async function send() {
    setReply(''); setError(''); setLoading(true);
    const controller = new AbortController(); stop.current = controller;
    try {
      const res = await fetch('/api/explain-answer', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question, answer, ask, testId }), signal: controller.signal });
      if (!res.ok || !res.body) { setError(await res.text() || 'The tutor could not answer right now.'); return; }
      const reader = res.body.getReader(); const decoder = new TextDecoder();
      for (;;) { const { done, value } = await reader.read(); if (done) break; setReply(r => r + decoder.decode(value, { stream: true })); }
    } catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setError('Connection lost. Please ask again.'); }
    finally { setLoading(false); stop.current = null; }
  }
  return <div className="grid gap-4">
    <div className="rounded-md border border-border bg-muted p-4 text-sm"><p className="font-semibold">Question {question}</p><p className="text-muted-foreground mt-1">{getQuestionPrompts(testId)[question]}</p><p className="mt-3">Your answer: <span className="text-destructive font-medium">{answer.trim() || 'Unanswered'}</span></p><p>Correct answer: <span className="text-primary font-medium">{getAnswerKey(testId)[question]?.[0]}</span></p></div>
    <label className="text-sm font-medium" htmlFor="tutor-ask">Ask the tutor about this answer</label>
    <textarea id="tutor-ask" className="min-h-20 rounded-md border border-input bg-background p-3 text-sm" maxLength={600} placeholder="e.g. Where in the recording is the answer? Why isn't my spelling accepted?" value={ask} onChange={e => setAsk(e.target.value)} />
    <div className="flex justify-between gap-3"><Button variant="outline" onClick={onBack}>Back to answers</Button>{loading ? <Button variant="outline" onClick={() => stop.current?.abort()}><Square />Stop</Button> : <Button onClick={send}><Send />{reply ? 'Ask again' : 'Explain'}</Button>}</div>
    {(reply || loading) && <div className="rounded-md border border-border bg-card p-4 text-sm leading-6 whitespace-pre-wrap" aria-live="polite"><p className="flex items-center gap-2 font-medium mb-2"><MessageCircleQuestion className="size-4 text-primary" />Tutor explanation</p>{reply || 'Listening back through the passage…'}</div>}
    {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
  </div>;
}
