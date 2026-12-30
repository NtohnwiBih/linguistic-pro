"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCheck, Sparkles, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import lingi from "@/assets/lingi.asset.json";
import lingo from "@/assets/lingi-bg.asset.json";

export function LingiPortrait({ className = "" }: { className?: string }) {
  return (
    <img
      src={lingi.url}
      alt="Lingi, your friendly learning companion"
      width={1024}
      height={1024}
      fetchPriority="high"
      className={`lingi-portrait ${className}`}
    />
  );
}

export function LingiBPortrait({ className = "" }: { className?: string }) {
  return (
    <img
      src={lingo.url}
      alt="Lingi, your friendly learning companion"
      width={1024}
      height={1024}
      fetchPriority="high"
      className={`lingi-portrait ${className}`}
    />
  );
}

export function LingiWelcome() {
  return (
    <section className="lingi-welcome" aria-label="A message from Lingi">
      <div className="lingi-welcome-art">
        <LingiBPortrait />
        <span className="lingi-art-caption">YOUR LITTLE CHEERLEADER</span>
      </div>
      <div className="lingi-welcome-copy">
        <span className="lingi-kicker">
          <Sparkles size={14} /> A LITTLE HELP FROM LINGI <span>AI companion · Preview</span>
        </span>
        <h2>Hey Jamie, look at you grow!</h2>
        <p>
          You’re up <strong>0.5 bands</strong> this month. Let’s give your writing a little love
          next — your ideas deserve to shine.
        </p>
        <div className="lingi-welcome-bottom">
          <Link href="/practice">
            Let’s work on writing <ArrowRight size={16} />
          </Link>
          <span>Small steps. Big high-fives.</span>
        </div>
      </div>
    </section>
  );
}

export function LingiInbox({ onClose }: { onClose: () => void }) {
  const [read, setRead] = useState(false);
  return (
    <div className="lingi-inbox">
      <div className="lingi-inbox-heading">
        <LingiPortrait />
        <div>
          <strong>A little note from Lingi</strong>
          <span>Sample updates · {read ? "All caught up" : "3 new notes"}</span>
        </div>
        <button className="icon-button" aria-label="Close Lingi notifications" onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <div className="lingi-notes">
        <Link
          className={read ? "lingi-note read" : "lingi-note"}
          href="/insights"
          onClick={onClose}
        >
          <span className="lingi-note-icon mint">↗</span>
          <div>
            <strong>That’s a half-band leap!</strong>
            <p>Your sample overall score is up 0.5 this month. You’re moving forward.</p>
            <small>Progress update · Just now</small>
          </div>
        </Link>
        <Link
          className={read ? "lingi-note read" : "lingi-note"}
          href="/practice"
          onClick={onClose}
        >
          <span className="lingi-note-icon peach">✎</span>
          <div>
            <strong>A little writing love?</strong>
            <p>Try a Writing Task 2 session. Clearer structure is your next stepping stone.</p>
            <small>Your next step · Today</small>
          </div>
        </Link>
        <Link className={read ? "lingi-note read" : "lingi-note"} href="/plan" onClick={onClose}>
          <span className="lingi-note-icon lavender">✦</span>
          <div>
            <strong>Seven days of showing up!</strong>
            <p>Your sample streak deserves a high-five. Keep your rhythm going.</p>
            <small>Streak celebration · Today</small>
          </div>
        </Link>
      </div>
      <button className="lingi-read-button" onClick={() => setRead(true)} disabled={read}>
        <CheckCheck size={16} />
        {read ? "All caught up!" : "Mark all as read"}
      </button>
      <p className="lingi-preview-note">Illustrative notifications, not live AI updates.</p>
    </div>
  );
}

export function LingiGuide() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="lingi-launcher" aria-label="Open Lingi guide">
          <LingiPortrait />
          <span>
            Hi, I’m Lingi <Sparkles size={13} />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="lingi-guide" side="top" align="end" sideOffset={12}>
        <LingiPortrait />
        <span className="lingi-kicker">YOUR LEARNING COMPANION</span>
        <h3>A little nudge, a big difference.</h3>
        <p>
          Your sample scores show writing needs the most care. Start with one clear topic sentence
          and one specific example.
        </p>
        <Link href="/practice" className="primary-button">
          Practice with me <ArrowRight size={16} />
        </Link>
        <small>UI preview · Sample guidance, not live AI</small>
      </PopoverContent>
    </Popover>
  );
}
